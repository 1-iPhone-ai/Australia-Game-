// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useRef, useState } from 'react';
import { useCallback } from '../core/use-callback';
import { EXTERNAL_TERRITORIES, REGIONS } from '../data/regions-challenges-goods';
import { classifyNotificationPriority } from '../assistants/guardian';
import { v9NotificationClass } from '../advice/cohesion';
import { fmtMoney, v99BrowserStorage, v99ReadJson, v99StableStringify, type V99StorageLike, v99WriteJson } from '../data/foundations-v99';
import { V99_END_TURN_LAYOUT_EVENT, V99_TURN_ROW_SELECTOR, v99SyncToastLaneTop, v99ToastMustStay } from './play-screen-v99';
import { useV101FrameMeasure } from '../core/engine-integrity';
// </imports>
// ============================================================================
// SECTION 20AX: V9.9 TURN DIGEST — SINCE YOUR LAST TURN (new feature, off by default)
// ----------------------------------------------------------------------------
// One "Since your last turn" card that summarises what the rival did and what changed in the world, in place of a
// pile of separate toasts.
// Gating: turnDigestEnabled (default OFF, profile-scoped; read with `=== true`). Off: no digest is built or shown
// and every notification appears exactly as it did before. The digest only reports; it never changes the match.
// TD1 — how it works: buildTurnDigest (pure) turns two pictures of the match (V99DigestSnapshot: the last one taken
// on the player's turn and the one at the moment the turn is back) plus the notifications raised in between into
// one V99TurnDigest: per other actor its real cash change and what its result sentences say happened, how the gap
// on the win metric moved, at most three world lines, what is waiting on the player, and which routine notifications
// the card stands in for. v99AdvanceDigestTracker (pure) is the state machine that watches a match render by render;
// useV99TurnDigest runs it for the main component, which makes three small calls: the hook (next to v9Cohesion), one
// filter line in the toast lane (v99DigestFilterToasts) and the card under the turn row (V99TurnDigestCard).
// Nothing is saved with the match: the tracker lives in a ref and is rebuilt from scratch after a load. The only
// thing stored is the player's choice of a folded or open card, on this device (V99_TURN_DIGEST_STORAGE_KEY).
// Folded notifications stay in the notification list, the Notification History and saves exactly as before.
// Suite v99td (runV99TurnDigestSelfTests).
// ============================================================================

// ---- TD1: what the digest reads ------------------------------------------------------------------------------------------
// Between the player's End Turn and the moment the turn comes back the game already records everything the digest
// needs: every notification (the rival's result sentences carry the real amounts — "completed Visit Uluru and won
// $1100!"), each actor's cash and region, the score on the win metric, the day, the weather, the market trend and
// the prices of the goods the player holds. The digest is built from those and from nothing else: the net cash change
// is the difference of two real balances, never a sum of parsed sentences, and a turn the tracker did not watch from
// its start (a save loaded in the middle of the rival's turn, the setting switched on mid-turn) gets no digest at all.
// Nothing here writes game state, draws randomness or reads the clock.

/** The fields of a notification the digest reads (the game's Notification satisfies it). */
export interface V99DigestNote {
  id: string;
  type?: string;
  notificationType?: string;
  message?: string;
  title?: string;
  severity?: string;
  persistent?: boolean;
  guardianRiskId?: string;
  guardianEvaluationId?: string;
}

export type V99DigestSide = 'rival' | 'ally';
/** One of the other actors who take turns in this match (never the player; none in Single Player). */
export interface V99DigestActorSnapshot { id: string; name: string; side: V99DigestSide; cash: number; region: string }
export type V99DigestScoreUnit = 'money' | 'regions' | 'pts' | 'stamps';
/** Both sides' value on the win metric — the two numbers the match header shows. `team` = they are team totals. */
export interface V99DigestScore { mine: number; rival: number; unit: V99DigestScoreUnit; team: boolean }
/** Where the match stands at one moment, as far as the digest is concerned. */
export interface V99DigestSnapshot {
  day: number;
  weather: string;
  marketTrend: string;
  /** The player's cash. */
  cash: number;
  actors: V99DigestActorSnapshot[];
  /** null where there is no opponent to compare with (Single Player). */
  score: V99DigestScore | null;
  /** List price of each kind of good the player holds. */
  prices: { [resource: string]: number };
}

export const V99_DIGEST_MAX_ACTOR_LINES = 3;
export const V99_DIGEST_MAX_OUTCOMES = 4;
export const V99_DIGEST_MAX_WORLD_LINES = 3;
export const V99_DIGEST_MAX_WAITING_LINES = 3;
export const V99_DIGEST_LINE_MAX_CHARS = 120;
/** A held good's price move is worth a line from $5 and 5 % of the old price. */
export const V99_DIGEST_PRICE_MOVE_MIN = 5;
export const V99_DIGEST_PRICE_MOVE_SHARE = 0.05;

/** "+$1,850" / "−$500" / "±$0" — the same text on every machine. */
export function v99DigestSigned(amount: number): string {
  const v = Number.isFinite(amount) ? Math.round(amount) : 0;
  return v === 0 ? '±$0' : `${v > 0 ? '+' : '−'}${fmtMoney(Math.abs(v))}`;
}

/** A score gap in the unit of the win metric: "$2,138", "2 regions", "1 region", "40 pts", "3 stamps". */
export function v99DigestScoreText(value: number, unit: V99DigestScoreUnit): string {
  const v = Number.isFinite(value) ? Math.round(Math.abs(value)) : 0;
  if (unit === 'money') return fmtMoney(v);
  if (unit === 'pts') return `${v} pts`;
  return `${v} ${unit === 'regions' ? (v === 1 ? 'region' : 'regions') : (v === 1 ? 'stamp' : 'stamps')}`;
}

/** A notification's sentence without the icon in front of it ("🤖 Scientist AI's turn begins" → "Scientist AI's turn begins"). */
export function v99DigestPlainText(message: string | null | undefined): string {
  return String(message || '').replace(/^[^A-Za-z0-9$"'“(]+/, '').replace(/\s+/g, ' ').trim();
}

function v99DigestClip(text: string, max: number = V99_DIGEST_LINE_MAX_CHARS): string {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

function v99DigestAmount(digits: string): number {
  const n = Number(String(digits).replace(/,/g, ''));
  return Number.isFinite(n) ? n : 0;
}

// ---- TD1: what one notification is to the digest ---------------------------------------------------------------------------
/**
 * 'boundary' — turn bookkeeping ("Your turn ended", "X's turn begins", "X ended their turn", "Day N begins").
 * 'actor'    — another actor's result sentence (what happened, with its real amount).
 * 'weather' / 'trend' / 'event' — the day's world lines (an event, a national event, a new season).
 * 'attention' — anything the player may have to act on; never folded, listed under "waiting on you".
 * 'other'    — everything else; never folded, not listed (it stays a toast exactly as without the digest).
 */
export type V99DigestNoteKind = 'boundary' | 'actor' | 'weather' | 'trend' | 'event' | 'attention' | 'other';
export interface V99DigestNoteClass { kind: V99DigestNoteKind; actorIndex: number; text: string }

/**
 * True for a notification the digest must never take off the screen: Guardian / rescue / emergency notices and
 * anything waiting for a decision (v99ToastMustStay), errors and warnings, what the notification rules call critical
 * or important, the mercy-rule countdown, the "three days to play", final-day and Final Stretch notices, an open
 * decision and a sabotage that is active on the player.
 */
export function v99DigestNeverFolds(note: V99DigestNote | null | undefined): boolean {
  if (!note) return true;
  if (v99ToastMustStay(note)) return true;
  if (note.type === 'error' || note.type === 'warning') return true;
  const priority = classifyNotificationPriority(note);
  if (priority === 'critical' || priority === 'important') return true;
  const text = v99DigestPlainText(note.message);
  return /\bmercy rule\b|\bdays? to play\b|\bfinal day\b|\bfinal stretch\b/i.test(text) || /^decision\b/i.test(text) || /\bis active on you\b/i.test(text);
}

/** Which of `actorNames` a sentence is about (-1 = none), and the sentence after the name. Longest name first. */
export function v99DigestActorOf(text: string, isAiType: boolean, actorNames: readonly string[]): { index: number; rest: string } {
  const order = actorNames.map((name, index) => ({ name: String(name || '').trim(), index })).filter(a => a.name.length > 0).sort((a, b) => b.name.length - a.name.length || a.index - b.index);
  const after = (at: number, name: string) => text.slice(at + name.length).replace(/^[:,]?\s+/, '');
  for (const a of order) {
    if (text.startsWith(a.name) && /^($|[:,]?\s|'s\b)/.test(text.slice(a.name.length))) return { index: a.index, rest: after(0, a.name) };
  }
  if (isAiType) {
    for (const a of order) {
      const at = text.indexOf(` ${a.name} `);
      if (at >= 0) return { index: a.index, rest: after(at + 1, a.name) };
    }
  }
  return { index: -1, rest: text };
}

export function v99ClassifyDigestNote(note: V99DigestNote | null | undefined, actorNames: readonly string[]): V99DigestNoteClass {
  const text = v99DigestPlainText(note ? note.message : '');
  if (!note || v99DigestNeverFolds(note)) return { kind: 'attention', actorIndex: -1, text };
  if (/^your turn ended\.?$/i.test(text) || /^day \d+ begins\.?$/i.test(text)) return { kind: 'boundary', actorIndex: -1, text };
  const who = v99DigestActorOf(text, note.type === 'ai', actorNames);
  if (/\bturn begins\.?$/i.test(text) || /\bended their turn\b/i.test(text) || /\bis thinking\b/i.test(text)) return { kind: 'boundary', actorIndex: who.index, text };
  if (who.index >= 0 && (note.type === 'ai' || note.type === 'levelup')) return { kind: 'actor', actorIndex: who.index, text: who.rest };
  if (/^weather:/i.test(text)) return { kind: 'weather', actorIndex: -1, text };
  if (/^market trend:/i.test(text)) return { kind: 'trend', actorIndex: -1, text };
  if (note.type === 'event' || /^season changed to\b/i.test(text)) return { kind: 'event', actorIndex: -1, text };
  return { kind: 'other', actorIndex: -1, text };
}

// ---- TD1: what an actor's sentence says happened -------------------------------------------------------------------------
export type V99DigestOutcomeKind = 'won' | 'lost' | 'sold' | 'bought' | 'moved' | 'made' | 'progress' | 'other';
/** One thing that happened. `amount` is the cash the sentence itself states (signed; 0 when it states none). */
export interface V99DigestOutcome { kind: V99DigestOutcomeKind; amount: number; text: string }

/**
 * Reads the result sentence the game wrote after an action was carried out (the part after the actor's name).
 * null = nothing happened (an attempt that was refused, "is thinking…"). An unknown sentence is kept word for word.
 */
export function v99ParseDigestOutcome(rest: string | null | undefined): V99DigestOutcome | null {
  const r = String(rest || '').trim();
  if (!r) return null;
  let m: RegExpMatchArray | null;
  if ((m = r.match(/^completed (.+?) and won \$([\d,]+)/i))) return { kind: 'won', amount: v99DigestAmount(m[2]), text: `won ${fmtMoney(v99DigestAmount(m[2]))} at ${m[1]}` };
  if ((m = r.match(/^failed (.+?) and lost \$([\d,]+)/i))) return { kind: 'lost', amount: -v99DigestAmount(m[2]), text: `lost ${fmtMoney(v99DigestAmount(m[2]))} at ${m[1]}` };
  if ((m = r.match(/^sold (.+?) for \$([\d,]+)/i))) return { kind: 'sold', amount: v99DigestAmount(m[2]), text: `sold ${m[1]} for ${fmtMoney(v99DigestAmount(m[2]))}` };
  if ((m = r.match(/^used the Resource Market: (.+?) for \$([\d,]+)/i))) return { kind: 'bought', amount: -v99DigestAmount(m[2]), text: `bought ${m[1]} for ${fmtMoney(v99DigestAmount(m[2]))}` };
  if ((m = r.match(/^earned \$([\d,]+) from (.+?)[.!]?$/i))) return { kind: 'other', amount: v99DigestAmount(m[1]), text: `earned ${fmtMoney(v99DigestAmount(m[1]))} from ${m[2]}` };
  if ((m = r.match(/^liquidated inventory for \$([\d,]+)/i))) return { kind: 'sold', amount: v99DigestAmount(m[1]), text: `sold off its goods for ${fmtMoney(v99DigestAmount(m[1]))}` };
  if ((m = r.match(/^received \$([\d,]+)/i))) return { kind: 'other', amount: v99DigestAmount(m[1]), text: `received ${fmtMoney(v99DigestAmount(m[1]))}` };
  if ((m = r.match(/^(?:grabbed|took) an emergency (?:\$([\d,]+) loan|loan \(\$([\d,]+)\))/i))) return { kind: 'other', amount: v99DigestAmount(m[1] || m[2]), text: `took a ${fmtMoney(v99DigestAmount(m[1] || m[2]))} emergency loan` };
  if ((m = r.match(/^traveled to (.+?)(?: and found (.+?))?(?: \((.*?)\))?[.!]?$/i))) return { kind: 'moved', amount: 0, text: `moved to ${m[1]}${m[2] ? ` (found ${m[2]})` : ''}` };
  // V9.9 (SECTION 20AX, W4B): the rival's region moves and its paid-for actions state an amount too (it stakes regions in every regions match started on V9.9).
  if ((m = r.match(/^deposited \$([\d,]+) in ([^.(]+?)\.?(?:\s*\(.*\))?$/i))) return { kind: 'other', amount: -v99DigestAmount(m[1]), text: `staked ${fmtMoney(v99DigestAmount(m[1]))} in ${m[2]}` };
  if ((m = r.match(/^cashed out (.+?) for \$([\d,]+)/i))) return { kind: 'other', amount: v99DigestAmount(m[2]), text: `cashed out ${m[1]} for ${fmtMoney(v99DigestAmount(m[2]))}` };
  if ((m = r.match(/^paid \$([\d,]+) for extra actions/i))) return { kind: 'other', amount: -v99DigestAmount(m[1]), text: `paid ${fmtMoney(v99DigestAmount(m[1]))} for extra actions` };
  if (/^(can't|cannot|couldn't) afford\b|^doesn't have\b|^has no\b|^is thinking\b|^performed action instantly\b|^'s turn begins\b|^ended their turn\b/i.test(r)) return null;
  if (/^couldn't travel\b/i.test(r)) return { kind: 'other', amount: 0, text: 'could not travel (sabotaged)' };
  if (/^'s crafting failed\b/i.test(r)) return { kind: 'other', amount: 0, text: 'lost materials in a failed craft' };
  if ((m = r.match(/^crafted (.+?)[.!]?(?: \(.*\))?$/i))) return { kind: 'made', amount: 0, text: `crafted ${m[1]}` };
  if ((m = r.match(/^leveled up to level (\d+)/i))) return { kind: 'progress', amount: 0, text: `reached level ${m[1]}` };
  if ((m = r.match(/^unlocked mastery: (.+?)[.!]?$/i))) return { kind: 'progress', amount: 0, text: `unlocked ${m[1]}` };
  if ((m = r.match(/^reached (.+?) tier for (.+?)[.!]?$/i))) return { kind: 'progress', amount: 0, text: `reached ${m[1]} tier at ${m[2]}` };
  if ((m = r.match(/^used (.+?)!/i))) return { kind: 'other', amount: 0, text: `used ${m[1]}` };
  return { kind: 'other', amount: 0, text: v99DigestClip(r.replace(/^'s\s+/, '').replace(/[.!]+$/, ''), 80) };
}

// ---- TD1: the digest -------------------------------------------------------------------------------------------------------
export interface V99DigestActorLine {
  actorId: string;
  name: string;
  side: V99DigestSide;
  /** null when the actor was not in the "before" picture (nothing is guessed). */
  cashBefore: number | null;
  cashAfter: number;
  cashDelta: number | null;
  /** The line that moved the most cash ("won $1,100 at Visit Uluru"), else where it went, else the first thing it did. */
  best: string | null;
  /** What happened, in order, at most V99_DIGEST_MAX_OUTCOMES — always with the best line among them (v99DigestShownOutcomes). */
  outcomes: string[];
  moreOutcomes: number;
  /** How many things it did. */
  moves: number;
  /** True when it did nothing and nothing about it changed. */
  idle: boolean;
  /** "+$600 ($2,538 → $3,138)" / "cash unchanged at $1,588" / "made no moves — cash unchanged at $1,588". */
  summary: string;
}
export interface V99DigestScoreLine { text: string; gapBefore: number; gapAfter: number; trend: 'better' | 'worse' | 'same' }
export interface V99TurnDigest {
  dayFrom: number;
  dayTo: number;
  actors: V99DigestActorLine[];
  /** Actors beyond the cap (team modes). */
  moreActors: number;
  score: V99DigestScoreLine | null;
  /** The player's own cash since they ended their turn (interest, upkeep, income), when it moved. */
  self: { cashDelta: number; text: string } | null;
  /** At most V99_DIGEST_MAX_WORLD_LINES lines that change a number the player can act on today. */
  world: string[];
  /** What stayed as it was ("weather still Sunny, market still stable") — said so a folded toast is never simply gone. */
  steady: string | null;
  waiting: string[];
  moreWaiting: number;
  /** Every notification of the window, in order. */
  noteIds: string[];
  noteCount: number;
  /** The routine ones the card stands in for: they are not drawn as toasts (they stay in the History and in saves). */
  foldedIds: string[];
  foldedCount: number;
  /** One line for the collapsed card. */
  headline: string;
}

export interface V99TurnDigestInput {
  before: V99DigestSnapshot;
  after: V99DigestSnapshot;
  notes: readonly V99DigestNote[];
  /** Open decisions and things about to expire, in the game's own words (v99DigestWaitingLines). */
  waiting: readonly string[];
}

function v99DigestGapWords(gap: number, unit: V99DigestScoreUnit, team: boolean, past: boolean): string {
  const who = team ? 'Your team' : 'You';
  if (gap === 0) return past ? 'it was level' : 'The scores are level';
  const amount = v99DigestScoreText(gap, unit);
  if (past) return `${who.toLowerCase()} ${gap > 0 ? 'led' : 'trailed'} by ${amount}`;
  return `${who} ${gap > 0 ? (team ? 'leads' : 'lead') : (team ? 'trails' : 'trail')} by ${amount}`;
}

/** How the gap on the win metric moved between the two pictures; null without an opponent on both sides. */
export function v99DigestScoreLine(before: V99DigestScore | null, after: V99DigestScore | null): V99DigestScoreLine | null {
  if (!before || !after || before.unit !== after.unit) return null;
  const gapBefore = Math.round(before.mine - before.rival), gapAfter = Math.round(after.mine - after.rival);
  const trend = gapAfter > gapBefore ? 'better' : gapAfter < gapBefore ? 'worse' : 'same';
  const now = v99DigestGapWords(gapAfter, after.unit, after.team, false);
  return { gapBefore, gapAfter, trend, text: trend === 'same' ? `${now} (unchanged)` : `${now} (${v99DigestGapWords(gapBefore, before.unit, before.team, true)})` };
}

/**
 * The outcomes an actor's line shows, in the order they happened. Over the cap the best line keeps its place, then
 * what names the player ("accepted your proposal for …"), then the earliest of the rest.
 */
export function v99DigestShownOutcomes(outcomes: readonly V99DigestOutcome[], best: V99DigestOutcome | null, max: number = V99_DIGEST_MAX_OUTCOMES): V99DigestOutcome[] {
  if (outcomes.length <= max) return [...outcomes];
  const keep: { [index: number]: true } = {};
  let kept = 0;
  const take = (i: number) => { if (i >= 0 && kept < max && keep[i] !== true) { keep[i] = true; kept += 1; } };
  if (best) take(outcomes.indexOf(best));
  outcomes.forEach((o, i) => { if (/\byour?\b/i.test(o.text)) take(i); });
  outcomes.forEach((_, i) => take(i));
  return outcomes.filter((_, i) => keep[i] === true);
}

/** Loose comparison key for "is this the same thing said twice": lower-case words, without the framing words. */
function v99DigestKey(text: string): string {
  return v99DigestPlainText(text).toLowerCase().replace(/[^a-z0-9$ ]/g, ' ').split(' ').filter(w => w && !['decision', 'waiting', 'unresolved', 'the', 'a', 'an'].includes(w)).join(' ');
}

/**
 * Builds the "Since your last turn" digest. Pure and deterministic: the same input gives the same digest, word for
 * word. Returns null when there is nothing to say — no notifications, nobody acted, nothing changed, nothing waiting.
 */
export function buildTurnDigest(input: V99TurnDigestInput | null | undefined): V99TurnDigest | null {
  if (!input || !input.before || !input.after) return null;
  const { before, after } = input;
  const notes = (input.notes || []).filter(n => n && typeof n.id === 'string');
  const names = after.actors.map(a => a.name);
  const classed = notes.map(note => ({ note, cls: v99ClassifyDigestNote(note, names) }));
  const folded: string[] = [];
  classed.forEach(c => { if (c.cls.kind === 'boundary' || c.cls.kind === 'actor') folded.push(c.note.id); });

  // ---- the other actors: real balances before and after, and what their result sentences say happened
  const actorLines: V99DigestActorLine[] = after.actors.map((actor, index) => {
    const was = before.actors.find(a => a.id === actor.id) || null;
    const cashAfter = Math.round(actor.cash);
    const cashBefore = was ? Math.round(was.cash) : null;
    const cashDelta = cashBefore === null ? null : cashAfter - cashBefore;
    const outcomes = classed.filter(c => c.cls.kind === 'actor' && c.cls.actorIndex === index).map(c => v99ParseDigestOutcome(c.cls.text)).filter((o): o is V99DigestOutcome => o !== null);
    const movedRegion = was !== null && was.region !== actor.region && actor.region ? actor.region : null;
    if (movedRegion && !outcomes.some(o => o.kind === 'moved')) outcomes.push({ kind: 'moved', amount: 0, text: `moved to ${movedRegion}` });
    const byCash = outcomes.filter(o => o.amount !== 0).reduce<V99DigestOutcome | null>((top, o) => (top === null || Math.abs(o.amount) > Math.abs(top.amount) ? o : top), null);
    const lastMove = outcomes.filter(o => o.kind === 'moved').slice(-1)[0] || null;
    const best = byCash || lastMove || outcomes[0] || null;
    const idle = outcomes.length === 0 && (cashDelta === null || cashDelta === 0) && movedRegion === null;
    const cashText = cashDelta === null ? `cash ${fmtMoney(cashAfter)}`
      : cashDelta === 0 ? `cash unchanged at ${fmtMoney(cashAfter)}`
        : `${v99DigestSigned(cashDelta)} (${fmtMoney(cashBefore)} → ${fmtMoney(cashAfter)})`;
    return {
      actorId: actor.id, name: actor.name, side: actor.side, cashBefore, cashAfter, cashDelta,
      best: best ? best.text : null,
      outcomes: v99DigestShownOutcomes(outcomes, best).map(o => o.text),
      moreOutcomes: Math.max(0, outcomes.length - V99_DIGEST_MAX_OUTCOMES),
      moves: outcomes.filter(o => o.kind !== 'progress').length,
      idle,
      summary: idle ? `made no moves — ${cashText}` : cashText
    };
  });
  const actors = actorLines.slice(0, V99_DIGEST_MAX_ACTOR_LINES);
  const moreActors = Math.max(0, actorLines.length - V99_DIGEST_MAX_ACTOR_LINES);

  const score = v99DigestScoreLine(before.score, after.score);
  const selfDelta = Math.round(after.cash) - Math.round(before.cash);
  const self = selfDelta !== 0 ? { cashDelta: selfDelta, text: `Your cash: ${v99DigestSigned(selfDelta)} since you ended your turn (${fmtMoney(before.cash)} → ${fmtMoney(after.cash)})` } : null;

  // ---- the world: only what changed a number the player can act on today, most important first
  const candidates: Array<{ text: string; ids: string[] }> = [];
  // W4A (f3-05): what must stay on screen but asks nothing (a crisis event, a countdown, mercy-rule progress) leads the
  // world lines as a heads-up — it used to be listed under "Waiting on you". Its toast is not folded (ids: []).
  const headsUp: string[] = [];
  classed.filter(c => c.cls.kind === 'attention' && c.cls.text && !v99DigestNeedsAnswer(c.note)).forEach(c => { const text = v99DigestClipAtSentence(c.cls.text); if (text && !headsUp.includes(text)) headsUp.push(text); });
  const headsUpShown = headsUp.slice(0, V99_DIGEST_MAX_HEADS_UP_LINES);
  classed.filter(c => c.cls.kind === 'event').forEach(c => candidates.push({ text: v99DigestClip(c.cls.text), ids: [c.note.id] }));
  const weatherNotes = classed.filter(c => c.cls.kind === 'weather');
  const trendNotes = classed.filter(c => c.cls.kind === 'trend');
  const weatherChanged = Boolean(after.weather) && after.weather !== before.weather;
  const trendChanged = Boolean(after.marketTrend) && after.marketTrend !== before.marketTrend;
  if (weatherChanged) {
    const said = weatherNotes.length ? weatherNotes[weatherNotes.length - 1].cls.text : `Weather: ${after.weather}`;
    candidates.push({ text: v99DigestClip(`${said}${before.weather ? ` (was ${before.weather})` : ''}`), ids: weatherNotes.map(c => c.note.id) });
  }
  const priceMove = Object.keys(after.prices).sort().reduce<{ resource: string; was: number; now: number } | null>((top, resource) => {
    const was = before.prices[resource], now = after.prices[resource];
    if (typeof was !== 'number' || typeof now !== 'number' || !Number.isFinite(was) || !Number.isFinite(now)) return top;
    const move = Math.abs(Math.round(now) - Math.round(was));
    if (move < Math.max(V99_DIGEST_PRICE_MOVE_MIN, Math.abs(was) * V99_DIGEST_PRICE_MOVE_SHARE)) return top;
    return top === null || move > Math.abs(Math.round(top.now) - Math.round(top.was)) ? { resource, was, now } : top;
  }, null);
  if (priceMove) candidates.push({ text: `${priceMove.resource} you hold: ${fmtMoney(priceMove.was)} → ${fmtMoney(priceMove.now)} each (${v99DigestSigned(priceMove.now - priceMove.was)})`, ids: [] });
  if (trendChanged) candidates.push({ text: `Market trend: ${after.marketTrend}${before.marketTrend ? ` (was ${before.marketTrend})` : ''}`, ids: trendNotes.map(c => c.note.id) });
  const shown = candidates.slice(0, V99_DIGEST_MAX_WORLD_LINES);
  shown.forEach(c => c.ids.forEach(id => folded.push(id)));
  const steadyParts: string[] = [];
  if (!weatherChanged && after.weather && weatherNotes.length) { steadyParts.push(`weather still ${after.weather}`); weatherNotes.forEach(c => folded.push(c.note.id)); }
  if (!trendChanged && after.marketTrend && trendNotes.length) { steadyParts.push(`market still ${after.marketTrend}`); trendNotes.forEach(c => folded.push(c.note.id)); }

  // ---- waiting on the player: the game's open decisions first, then what was raised for their attention
  const waitingAll: string[] = [];
  const addWaiting = (line: string) => {
    const text = v99DigestClipAtSentence(v99DigestPlainText(line)); // W4A (f3-05): never cut mid-sentence
    const key = v99DigestKey(text);
    if (!text || !key) return;
    if (waitingAll.some(w => { const k = v99DigestKey(w); return k === key || k.includes(key) || key.includes(k); })) return;
    waitingAll.push(text);
  };
  (input.waiting || []).forEach(addWaiting);
  classed.filter(c => c.cls.kind === 'attention' && v99DigestNeedsAnswer(c.note)).forEach(c => addWaiting(c.cls.text)); // W4A (f3-05): only what can be answered waits on the player
  const waiting = waitingAll.slice(0, V99_DIGEST_MAX_WAITING_LINES);
  const moreWaiting = Math.max(0, waitingAll.length - V99_DIGEST_MAX_WAITING_LINES);

  const dayChanged = after.day !== before.day;
  const nothing = notes.length === 0 && !dayChanged && actorLines.every(a => a.idle) && (score === null || score.trend === 'same') && self === null && shown.length === 0 && waitingAll.length === 0 && headsUpShown.length === 0;
  if (nothing) return null;

  const foldedIds = notes.map(n => n.id).filter(id => folded.includes(id));   // each once, in the order they were raised
  const headlineParts: string[] = [];
  if (actors.length === 1) headlineParts.push(`${actors[0].name} ${actors[0].idle ? 'made no moves' : `${actors[0].cashDelta === null ? '' : `${v99DigestSigned(actors[0].cashDelta)}`}${actors[0].best ? ` — ${actors[0].best}` : ''}`.trim()}`.trim());
  else if (actors.length > 1) headlineParts.push(`${actors.map(a => `${a.name} ${a.cashDelta === null ? fmtMoney(a.cashAfter) : v99DigestSigned(a.cashDelta)}`).join(', ')}${moreActors > 0 ? ` +${moreActors} more` : ''}`);
  if (score) headlineParts.push(score.text.replace(/ \(.*\)$/, ''));
  if (waitingAll.length) headlineParts.push(waitingAll.length === 1 ? `Waiting on you: ${waitingAll[0]}` : `${waitingAll.length} waiting on you`);
  const worldLines = [...headsUpShown, ...shown.map(c => c.text)];
  if (worldLines.length) headlineParts.push(worldLines.length === 1 ? worldLines[0] : `${worldLines[0]} (+${worldLines.length - 1} more)`);
  if (!headlineParts.length) headlineParts.push(self ? self.text : 'Nothing changed that affects today');

  return {
    dayFrom: before.day, dayTo: after.day,
    actors, moreActors, score, self,
    world: worldLines,
    steady: steadyParts.length ? `No change: ${steadyParts.join(', ')}` : null,
    waiting, moreWaiting,
    noteIds: notes.map(n => n.id), noteCount: notes.length,
    foldedIds, foldedCount: foldedIds.length,
    headline: headlineParts.join(' · ')
  };
}

// ---- TD1: watching the time between two of the player's turns ------------------------------------------------------------
// The tracker is a small state machine fed with one observation per render while the setting is on. It remembers the
// last picture of the match taken on the player's turn ("before"), collects every notification raised after that
// turn ended — as they appear, because short-lived ones are deleted from the list seconds later — and, when the turn
// comes back, builds the digest from the two pictures and the collected notifications. It keeps the digest up to
// date while the player has not acted yet (day-start lines keep arriving for a moment after the turn returns) and
// drops it at the player's first action. Advancing it twice with the same observation changes nothing.

/** What the player has done with the current turn, for "has the player acted since the turn came back?". */
export interface V99DigestActivity { used: number; region: string; goods: number; loans: number; cash: number }

/**
 * True once the player has used an action, moved, or changed their goods, loans or cash since `atReturn`. Cash is in
 * the list because an action can be free (Action Limits off, a free Challenge Master attempt): it still wins or loses money.
 */
export function v99DigestPlayerActed(atReturn: V99DigestActivity, now: V99DigestActivity): boolean {
  return now.used > atReturn.used || now.region !== atReturn.region || now.goods !== atReturn.goods || now.loans !== atReturn.loans || now.cash !== atReturn.cash;
}

/**
 * True while the night is still landing on a card that is already showing: the day's action reset, or a day-start
 * line ("Day N begins", the weather, the market trend, an event) arriving a moment after the hand-over. What changes
 * together with those is the night's doing, not the player's first action.
 */
export function v99DigestNightStillLanding(atReturn: V99DigestActivity, now: V99DigestActivity, fresh: readonly V99DigestNote[], actorNames: readonly string[]): boolean {
  if (now.used < atReturn.used) return true;
  return fresh.some(n => { const kind = v99ClassifyDigestNote(n, actorNames).kind; return kind === 'boundary' || kind === 'weather' || kind === 'trend' || kind === 'event'; });
}

/** True for the line the game raises when the player ends their own turn (handleEndTurn always raises it). */
export function v99DigestIsOwnTurnEnd(note: V99DigestNote | null | undefined): boolean {
  return Boolean(note) && /^your turn ended\.?$/i.test(v99DigestPlainText(note ? note.message : ''));
}

export interface V99DigestObservation {
  /** The match epoch: changes with every new match and every load. */
  epoch: number;
  /** Changes at every turn boundary of the match and never inside a turn (day and turn counter). */
  turnKey: string;
  humanTurn: boolean;
  activity: V99DigestActivity;
  snapshot: V99DigestSnapshot;
  notes: readonly V99DigestNote[];
  waiting: readonly string[];
}

export type V99DigestPhase = 'human' | 'away' | 'blind';
export interface V99DigestTracker {
  epoch: number;
  /** 'human' = the player's turn; 'away' = someone else's, watched from its start; 'blind' = someone else's, not watched from its start. */
  phase: V99DigestPhase;
  turnKey: string;
  /** The last picture taken on the player's turn. */
  lastHuman: V99DigestSnapshot | null;
  lastNotes: readonly V99DigestNote[];
  lastWaiting: readonly string[];
  seen: { [id: string]: true };
  /** The notifications of the window that is forming (away) or showing (human). */
  notes: V99DigestNote[];
  /** The "before" picture of the window that is showing; null = no window is showing. */
  before: V99DigestSnapshot | null;
  /** Identifies the showing window (for "dismissed"). */
  windowKey: string;
  activity: V99DigestActivity;
  /** Folded for good: turn bookkeeping and the other actors' sentences, and everything a closed card stood in for. */
  sticky: { [id: string]: true };
  /** Notification ids the toast lane does not draw: `sticky` plus what the showing digest stands in for. */
  folded: { [id: string]: true };
  digest: V99TurnDigest | null;
}

function v99DigestIds(notes: readonly { id?: string }[]): { [id: string]: true } {
  const out: { [id: string]: true } = {};
  notes.forEach(n => { if (n && typeof n.id === 'string') out[n.id] = true; });
  return out;
}

/** `prev` plus `add`, without the ids whose notification no longer exists. The same object back when nothing changes. */
function v99DigestFoldSet(prev: { [id: string]: true }, add: readonly string[], alive: { [id: string]: true }): { [id: string]: true } {
  const prevIds = Object.keys(prev);
  const keep = prevIds.filter(id => alive[id] === true);
  const extra = add.filter(id => alive[id] === true && prev[id] !== true);
  if (extra.length === 0 && keep.length === prevIds.length) return prev;
  const out: { [id: string]: true } = {};
  keep.forEach(id => { out[id] = true; });
  extra.forEach(id => { out[id] = true; });
  return out;
}

/** The routine turn bookkeeping and the other actors' result sentences are folded the moment they are raised. */
function v99DigestFoldNow(notes: readonly V99DigestNote[], actorNames: readonly string[]): string[] {
  return notes.filter(n => { const kind = v99ClassifyDigestNote(n, actorNames).kind; return kind === 'boundary' || kind === 'actor'; }).map(n => n.id);
}

/** The window's notifications plus the new ones, each id once (a render that is repeated must not count a line twice). */
function v99DigestAppend(notes: V99DigestNote[], fresh: readonly V99DigestNote[]): V99DigestNote[] {
  if (fresh.length === 0) return notes;
  const have = v99DigestIds(notes);
  const add = fresh.filter(n => have[n.id] !== true);
  return add.length ? [...notes, ...add] : notes;
}

function v99DigestSameLines(a: readonly string[], b: readonly string[]): boolean {
  return a === b || (a.length === b.length && a.every((line, i) => line === b[i]));
}

/**
 * One step of the tracker. `obs` is null whenever the digest must not run (setting off, no live match): the tracker
 * is then dropped, so nothing is kept from a match that is not being watched. Pure; returns `prev` itself when the
 * observation changes nothing.
 */
export function v99AdvanceDigestTracker(prev: V99DigestTracker | null, obs: V99DigestObservation | null): V99DigestTracker | null {
  if (!obs) return null;
  if (!prev || prev.epoch !== obs.epoch || (prev.lastHuman !== null && obs.snapshot.day < prev.lastHuman.day)) {
    // A match (or a loaded save) seen for the first time: everything already in the list is history, and a turn that
    // is under way for someone else was not watched from its start — it gets no digest.
    return {
      epoch: obs.epoch, phase: obs.humanTurn ? 'human' : 'blind', turnKey: obs.turnKey,
      lastHuman: obs.humanTurn ? obs.snapshot : null, lastNotes: obs.notes, lastWaiting: obs.waiting, seen: v99DigestIds(obs.notes),
      notes: [], before: null, windowKey: '', activity: obs.activity, sticky: {}, folded: {}, digest: null
    };
  }
  const names = obs.snapshot.actors.map(a => a.name);
  const sameList = prev.lastNotes === obs.notes;
  const sameWaiting = v99DigestSameLines(prev.lastWaiting, obs.waiting);
  const seen = sameList ? prev.seen : v99DigestIds(obs.notes);
  const fresh = sameList ? [] : obs.notes.filter(n => n && typeof n.id === 'string' && prev.seen[n.id] !== true);
  const base: V99DigestTracker = { ...prev, turnKey: obs.turnKey, lastNotes: obs.notes, lastWaiting: sameWaiting ? prev.lastWaiting : obs.waiting, seen };
  const unchanged = sameList && sameWaiting && prev.turnKey === obs.turnKey;

  /** No window: the lane leaves out exactly what is folded for good. */
  const plain = (sticky: { [id: string]: true }, more: Partial<V99DigestTracker>): V99DigestTracker => ({ ...base, notes: [], before: null, windowKey: '', digest: null, sticky, folded: sticky, ...more });
  const openWindow = (before: V99DigestSnapshot, notes: V99DigestNote[], sticky: { [id: string]: true }): V99DigestTracker => {
    const digest = buildTurnDigest({ before, after: obs.snapshot, notes, waiting: obs.waiting });
    if (!digest) return plain(sticky, { phase: 'human', lastHuman: obs.snapshot, activity: obs.activity });
    return { ...base, phase: 'human', lastHuman: obs.snapshot, notes, before, windowKey: `${obs.epoch}:${obs.turnKey}`, activity: obs.activity, sticky, folded: v99DigestFoldSet(sticky, digest.foldedIds, seen), digest };
  };

  if (prev.phase === 'blind') {
    if (!obs.humanTurn) return unchanged ? prev : plain(v99DigestFoldSet(prev.sticky, [], seen), {});
    return plain(v99DigestFoldSet(prev.sticky, [], seen), { phase: 'human', lastHuman: obs.snapshot, activity: obs.activity });
  }

  if (prev.phase === 'away') {
    const notes = v99DigestAppend(prev.notes, fresh);
    const sticky = v99DigestFoldSet(prev.sticky, v99DigestFoldNow(fresh, names), seen);
    if (obs.humanTurn && prev.lastHuman) return openWindow(prev.lastHuman, notes, sticky);
    if (obs.humanTurn) return plain(sticky, { phase: 'human', lastHuman: obs.snapshot, activity: obs.activity });
    return unchanged && notes === prev.notes && sticky === prev.sticky ? prev : { ...base, notes, sticky, folded: sticky };
  }

  // prev.phase === 'human'
  if (!obs.humanTurn) {
    // The player's turn has just ended: a new window starts with whatever was raised together with the hand-over.
    return plain(v99DigestFoldSet(prev.folded, v99DigestFoldNow(fresh, names), seen), { phase: 'away', notes: fresh });
  }
  if (prev.turnKey !== obs.turnKey && prev.lastHuman && (prev.before === null || fresh.some(v99DigestIsOwnTurnEnd))) {
    // A whole turn boundary passed between two renders (Single Player's End Turn, an instant rival): the window is
    // exactly what was raised since the last look. While a card is showing, only the player's own End Turn starts a
    // new window — a turn key that moves again without it is the same night still landing, and the card keeps the
    // picture from before the others played (it must not restart from the picture taken after them).
    return openWindow(prev.lastHuman, fresh, v99DigestFoldSet(prev.folded, v99DigestFoldNow(fresh, names), seen));
  }
  if (prev.before !== null) {
    const landing = v99DigestNightStillLanding(prev.activity, obs.activity, fresh, names);
    if (!landing && v99DigestPlayerActed(prev.activity, obs.activity)) {
      // The player's first action: the card has done its job. What it folded stays folded; new toasts are the player's own.
      return plain(v99DigestFoldSet(prev.folded, [], seen), { lastHuman: obs.snapshot, activity: obs.activity });
    }
    const activity = landing ? obs.activity : prev.activity;   // the night landed after the hand-over: the player's first action is measured from here
    if (unchanged && fresh.length === 0 && prev.lastHuman === obs.snapshot && activity === prev.activity) return prev;
    const notes = v99DigestAppend(prev.notes, fresh);
    const sticky = v99DigestFoldSet(prev.sticky, v99DigestFoldNow(fresh, names), seen);
    const built = buildTurnDigest({ before: prev.before, after: obs.snapshot, notes, waiting: obs.waiting });
    if (!built) return plain(sticky, { lastHuman: obs.snapshot, activity });
    const digest = prev.digest && v99StableStringify(built) === v99StableStringify(prev.digest) ? prev.digest : built;
    // A line that lost its place in the digest to a later one gets its toast back: the lane leaves out only what the card says now.
    return { ...base, lastHuman: obs.snapshot, notes, activity, digest, sticky, folded: v99DigestFoldSet(sticky, digest.foldedIds, seen) };
  }
  if (unchanged && prev.lastHuman === obs.snapshot) return prev;
  const sticky = v99DigestFoldSet(prev.sticky, [], seen);
  return { ...base, lastHuman: obs.snapshot, activity: obs.activity, sticky, folded: sticky };
}

/** The toast lane's filter: drops what the digest folded. Returns the same array when nothing in it is folded. */
export function v99DigestFilterToasts<T extends { id?: string }>(list: T[], folded: { readonly [id: string]: true } | null | undefined): T[] {
  if (!folded) return list;
  return list.some(n => n && typeof n.id === 'string' && folded[n.id] === true) ? list.filter(n => !(n && typeof n.id === 'string' && folded[n.id] === true)) : list;
}

/** How many of the digest's notifications the Notification History still holds (short-lived ones leave it after a few seconds). */
export function v99DigestHistoryCount(digest: V99TurnDigest | null | undefined, notifications: readonly { id?: string }[] | null | undefined): number {
  if (!digest || !notifications) return 0;
  const ids = v99DigestIds(digest.noteIds.map(id => ({ id })));
  return notifications.reduce((count, n) => count + (n && typeof n.id === 'string' && ids[n.id] === true ? 1 : 0), 0);
}

// ---- TD1: reading the match for the tracker (called from the main component) ----------------------------------------------
export const V99_DIGEST_NO_LINES: readonly string[] = [];

/** The region's display name (states, territories and the island trips). */
export function v99DigestRegionName(code: unknown): string {
  const key = typeof code === 'string' ? code : '';
  if (!key) return '';
  const region = (REGIONS as { readonly [code: string]: { name?: unknown } | undefined })[key] || (EXTERNAL_TERRITORIES as { readonly [code: string]: { name?: unknown } | undefined })[key];
  return region && typeof region.name === 'string' && region.name ? region.name : key;
}

export interface V99DigestActorSource { id?: unknown; name?: unknown; money?: unknown; currentRegion?: unknown; teamId?: unknown; inventory?: unknown; actionsUsedThisTurn?: unknown; loans?: unknown; advancedLoans?: unknown }
export interface V99DigestSnapshotSource {
  /** gameState.selectedMode */
  mode: unknown;
  day: unknown;
  weather: unknown;
  marketTrend: unknown;
  prices: unknown;
  human: V99DigestActorSource | null | undefined;
  actors: { readonly [id: string]: V99DigestActorSource | null | undefined } | null | undefined;
  /** The two values the match header compares, or null (Single Player). Called once; a throw reads as "no score". */
  score: (() => V99DigestScore | null) | null;
}

const v99DigestNumber = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);

/** Who else takes turns in a match of this mode: nobody in Single Player, the rival in the solo modes, everyone else in team modes. */
export function v99DigestOtherActorIds(mode: unknown, actorIds: readonly string[], humanId: string): string[] {
  const m = typeof mode === 'string' ? mode : '';
  if (m === 'single' || m === '') return [];
  if (m.startsWith('team')) return actorIds.filter(id => id !== humanId);
  return actorIds.filter(id => id === 'ai');
}

/** The picture of the match the digest compares. */
export function v99DigestSnapshotOf(src: V99DigestSnapshotSource): V99DigestSnapshot {
  const human = src.human || {};
  const humanId = typeof human.id === 'string' && human.id ? human.id : 'player';
  const all = src.actors || {};
  const actors: V99DigestActorSnapshot[] = v99DigestOtherActorIds(src.mode, Object.keys(all), humanId).map(id => {
    const a = all[id] || {};
    const sameTeam = typeof a.teamId === 'string' && a.teamId !== '' && a.teamId === human.teamId;
    return { id, name: typeof a.name === 'string' && a.name ? a.name : id, side: sameTeam ? 'ally' as const : 'rival' as const, cash: Math.round(v99DigestNumber(a.money)), region: v99DigestRegionName(a.currentRegion) };
  });
  const priceBook = src.prices && typeof src.prices === 'object' ? src.prices as { readonly [resource: string]: unknown } : {};
  const prices: { [resource: string]: number } = {};
  (Array.isArray(human.inventory) ? human.inventory : []).forEach(item => {
    if (typeof item === 'string' && typeof priceBook[item] === 'number' && Number.isFinite(priceBook[item] as number)) prices[item] = Math.round(priceBook[item] as number);
  });
  let score: V99DigestScore | null = null;
  if (src.score && actors.length > 0) { try { score = src.score(); } catch { score = null; } }
  if (score && !(Number.isFinite(score.mine) && Number.isFinite(score.rival))) score = null;
  return {
    day: Math.max(0, Math.floor(v99DigestNumber(src.day))),
    weather: typeof src.weather === 'string' ? src.weather : '',
    marketTrend: typeof src.marketTrend === 'string' ? src.marketTrend : '',
    cash: Math.round(v99DigestNumber(human.money)),
    actors, score, prices
  };
}

/** The unit the win metric is counted in ('stamps' in Grand Tour, where the header shows passport stamps). */
export function v99DigestScoreUnitOf(metric: unknown, grandTour: boolean): V99DigestScoreUnit {
  if (grandTour) return 'stamps';
  return metric === 'regions' ? 'regions' : metric === 'challenges' ? 'pts' : 'money';
}

export function v99DigestActivityOf(human: V99DigestActorSource | null | undefined): V99DigestActivity {
  const h = human || {};
  const count = (v: unknown) => (Array.isArray(v) ? v.length : 0);
  return { used: Math.max(0, Math.floor(v99DigestNumber(h.actionsUsedThisTurn))), region: typeof h.currentRegion === 'string' ? h.currentRegion : '', goods: count(h.inventory), loans: count(h.loans) + count(h.advancedLoans), cash: Math.round(v99DigestNumber(h.money)) };
}

/** The play screen's open decision and the things due now or next turn, as lines for the digest. */
export function v99DigestWaitingLines(c: { decision?: { title?: string } | null; upcoming?: ReadonlyArray<{ turnsLeft: number; text: string }> | null } | null | undefined): readonly string[] {
  if (!c) return V99_DIGEST_NO_LINES;
  const lines: string[] = [];
  if (c.decision && c.decision.title) lines.push(`Decision waiting: ${c.decision.title}`);
  (c.upcoming || []).filter(u => u && u.turnsLeft <= 1 && u.text).slice(0, 2).forEach(u => lines.push(`${u.text} — ${u.turnsLeft <= 0 ? 'expires this turn' : 'due next turn'}`));
  return lines.length ? lines : V99_DIGEST_NO_LINES;
}

// ---- TD1: the player's choice of a folded or open card (this device) -------------------------------------------------------
export const V99_TURN_DIGEST_STORAGE_KEY = 'aussie-adventure.v99.turn-digest';
/** Below this window height — or this width — the card starts as one line, so the advice and its buttons keep their place on a small screen. */
export const V99_DIGEST_COMPACT_BELOW_PX = 800;
export const V99_DIGEST_COMPACT_BELOW_WIDTH_PX = 640;

/** The stored choice: true = one line, false = open, null = never chosen (or storage blocked / unreadable). */
export function readTurnDigestCollapsed(storage: V99StorageLike | null): boolean | null {
  const raw = v99ReadJson(storage, V99_TURN_DIGEST_STORAGE_KEY);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const record = raw as { readonly version?: unknown; readonly collapsed?: unknown };
  return record.version === 1 && typeof record.collapsed === 'boolean' ? record.collapsed : null;
}
export function writeTurnDigestCollapsed(storage: V99StorageLike | null, collapsed: boolean): boolean {
  return v99WriteJson(storage, V99_TURN_DIGEST_STORAGE_KEY, { version: 1, collapsed: collapsed === true });
}
/** The player's choice when there is one; otherwise one line on a short or narrow window and open on a roomy one. */
export function v99DigestStartsCollapsed(choice: boolean | null | undefined, viewportHeight: number, viewportWidth: number = Number.POSITIVE_INFINITY): boolean {
  if (typeof choice === 'boolean') return choice;
  const below = (size: number, limit: number) => Number.isFinite(size) && size > 0 && size < limit;
  return below(viewportHeight, V99_DIGEST_COMPACT_BELOW_PX) || below(viewportWidth, V99_DIGEST_COMPACT_BELOW_WIDTH_PX);
}

// ---- TD1: the hook the main component calls --------------------------------------------------------------------------------
export interface V99TurnDigestView {
  /** The digest to draw now, or null (setting off, not the player's turn, nothing to say, acted, dismissed). */
  digest: V99TurnDigest | null;
  /** What the toast lane leaves out, or null when the digest is not running. */
  folded: { readonly [id: string]: true } | null;
  collapsed: boolean;
  onToggle: () => void;
  onDismiss: () => void;
}

/**
 * Runs the tracker for the main component. `observation` is null while the setting is off or no match is live: then
 * nothing is kept and the view is empty. The tracker advances during render (it is idempotent, so a repeated render
 * changes nothing) — the toast lane and the card drawn by the same render therefore always agree, and no toast
 * flashes for a frame before it is folded.
 */
export function useV99TurnDigest(observation: V99DigestObservation | null): V99TurnDigestView {
  const trackerRef = useRef<V99DigestTracker | null>(null);
  const storedRef = useRef<boolean | null | undefined>(undefined);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const [choice, setChoice] = useState<boolean | null>(null);
  trackerRef.current = observation ? v99AdvanceDigestTracker(trackerRef.current, observation) : null;
  const tracker = trackerRef.current;
  const windowKey = tracker ? tracker.windowKey : '';
  const digest = tracker && tracker.digest && windowKey !== dismissed ? tracker.digest : null;
  if (digest && storedRef.current === undefined) storedRef.current = readTurnDigestCollapsed(v99BrowserStorage());
  const collapsed = digest !== null && v99DigestStartsCollapsed(choice !== null ? choice : storedRef.current, typeof window !== 'undefined' ? window.innerHeight : 0, typeof window !== 'undefined' ? window.innerWidth : 0);
  const collapsedRef = useRef(collapsed);
  collapsedRef.current = collapsed;
  const onToggle = useCallback(() => {
    const next = !collapsedRef.current;
    setChoice(next);
    writeTurnDigestCollapsed(v99BrowserStorage(), next);   // false (storage blocked) only means the choice lasts for this session
  }, []);
  const onDismiss = useCallback(() => { setDismissed(trackerRef.current ? trackerRef.current.windowKey : null); }, []);
  return { digest, folded: tracker ? tracker.folded : null, collapsed, onToggle, onDismiss };
}

// ---- TD1: the card ---------------------------------------------------------------------------------------------------------
export interface V99TurnDigestCardProps {
  digest: V99TurnDigest;
  theme: { card: string; border: string; shadow: string; buttonSecondary: string };
  collapsed: boolean;
  /** How many of the digest's notifications the Notification History holds right now. */
  historyCount: number;
  onToggle: () => void;
  onDismiss: () => void;
  onShowAll: () => void;
  /**
   * Where a toast lane that does not start below the card can cover it (v99DigestLaneSide). The card keeps that side
   * clear from tablet width up and writes its one-line summary on its own wrapping line, so no toast hides a word;
   * with the lane at the right or in the middle its buttons also sit at the left. Missing / 'none' = the lane starts
   * below the card: full width, summary on the title line, buttons right-aligned.
   */
  laneSide?: V99DigestLaneSide;
  sectionRef?: React.Ref<HTMLElement>;
}

/** The side of the card a toast lane can cover: 'none' when the lane starts below the card or sits at the bottom. */
export type V99DigestLaneSide = 'none' | 'left' | 'right' | 'center';
/**
 * The toast lane starts below the card only in the docked layout with self-clearing toasts (SECTION 20AU measures it
 * from the card). In the classic play-screen layout and with classic sticky toasts it starts at a fixed height near
 * the top of the window, beside the card: `position` (the notification setting; unknown = top-right, as the lane
 * itself reads it) then says which side it takes.
 */
export function v99DigestLaneSide(position: string | null | undefined, classicLayout: boolean, classicSticky: boolean): V99DigestLaneSide {
  if (!classicLayout && !classicSticky) return 'none';
  const pos = position || 'top-right';
  if (pos.startsWith('bottom')) return 'none';
  return pos === 'top-left' ? 'left' : pos === 'top-center' ? 'center' : 'right';
}
/** The room the card leaves for that lane: the lane is at most 24rem wide (V99_TOAST_LANE_WIDTH_CLASS) plus its gap. */
export function v99DigestLaneClearClass(side: V99DigestLaneSide | null | undefined): string {
  return side === 'right' ? 'md:pr-[25rem]' : side === 'left' ? 'md:pl-[25rem]' : side === 'center' ? 'lg:pr-[calc(50%+13rem)]' : '';
}

export const V99_TURN_DIGEST_TITLE = 'Since your last turn';
export function v99DigestShowAllLabel(historyCount: number): string {
  const n = Number.isFinite(historyCount) ? Math.max(0, Math.floor(historyCount)) : 0;
  return n > 0 ? `Show all ${n} notification${n === 1 ? '' : 's'}` : 'Open Notification History';
}
export function v99DigestFoldedLabel(foldedCount: number): string {
  const n = Number.isFinite(foldedCount) ? Math.max(0, Math.floor(foldedCount)) : 0;
  return n === 0 ? '' : `${n} routine notice${n === 1 ? '' : 's'} folded in here`;
}
export function v99DigestDaysLabel(dayFrom: number, dayTo: number): string {
  return dayFrom === dayTo ? `Day ${dayTo}` : `Day ${dayFrom} → Day ${dayTo}`;
}

/** The card without its measuring (no hooks): one line when collapsed, a short two-column body when open. */
export function V99TurnDigestCardView({ digest, theme, collapsed, historyCount, onToggle, onDismiss, onShowAll, laneSide = 'none', sectionRef }: V99TurnDigestCardProps) {
  const laneClear = v99DigestLaneClearClass(laneSide);
  const controlsFirst = laneSide === 'right' || laneSide === 'center';
  const smallButton = `${theme.buttonSecondary} px-2 py-0.5 rounded text-xs min-h-[32px] sm:min-h-0`;
  const folded = v99DigestFoldedLabel(digest.foldedCount);
  const quiet = digest.actors.length === 0 && !digest.score && !digest.self && digest.world.length === 0 && digest.waiting.length === 0;
  const controls = (
    <span className={`${controlsFirst ? '' : 'ml-auto justify-end '}flex flex-wrap items-center gap-1.5 shrink-0`} data-testid="v99-turn-digest-controls">
      <button type="button" className="underline decoration-dotted px-1 min-h-[32px] sm:min-h-0" onClick={onShowAll} title={folded ? `${folded} — they are all in the Notification History` : 'Open the Notification History'} data-testid="v99-turn-digest-show-all">{v99DigestShowAllLabel(historyCount)}</button>
      <button type="button" className={smallButton} onClick={onToggle} aria-expanded={!collapsed} aria-controls="v99-turn-digest-body" data-testid="v99-turn-digest-toggle">{collapsed ? 'Details ▾' : 'Fold ▴'}</button>
      <button type="button" className={smallButton} onClick={onDismiss} aria-label="Dismiss the turn digest" title="Dismiss — it also goes away with your first action" data-testid="v99-turn-digest-dismiss">✕</button>
    </span>
  );
  return (
    <section ref={sectionRef} aria-labelledby="v99-turn-digest-h" className={`${theme.card} ${theme.border} border rounded-xl px-3 py-1.5 ${laneClear ? `${laneClear} ` : ''}${theme.shadow} text-xs`} data-testid="v99-turn-digest" data-collapsed={collapsed ? 'true' : 'false'} data-lane-side={laneSide}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <h2 id="v99-turn-digest-h" className="font-bold text-sm shrink-0">📰 {V99_TURN_DIGEST_TITLE}</h2>
        <span className="opacity-70 shrink-0" data-testid="v99-turn-digest-days">{v99DigestDaysLabel(digest.dayFrom, digest.dayTo)}</span>
        {/* The toasts this card stands in for are no longer announced one by one: a screen reader hears the one-line summary instead. */}
        {!collapsed && <span className="sr-only" role="status">{digest.headline}</span>}
        {controlsFirst && controls}
        {collapsed
          ? <span className={laneSide === 'none' ? 'order-last sm:order-none basis-full sm:basis-0 sm:flex-1 min-w-0 sm:truncate' : 'order-last basis-full min-w-0'} role="status" title={digest.headline} data-testid="v99-turn-digest-headline">{digest.headline}</span>
          : <span className="hidden sm:block sm:flex-1" aria-hidden="true" />}
        {!controlsFirst && controls}
      </div>
      {!collapsed && (
        <div id="v99-turn-digest-body" className="mt-1 mb-0.5 grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-1 leading-snug" data-testid="v99-turn-digest-body">
          <div className="space-y-0.5 min-w-0">
            {digest.actors.map(a => (
              <div key={a.actorId} data-testid="v99-turn-digest-actor" data-actor={a.actorId}>
                <span aria-hidden="true">{a.side === 'ally' ? '🤝' : '🤖'} </span>
                <span className="font-semibold">{a.name}</span>{a.side === 'ally' ? <span className="opacity-70"> (ally)</span> : null}: <span className="font-semibold" data-testid="v99-turn-digest-cash">{a.summary}</span>
                {a.outcomes.length > 0 && <span className="opacity-90"> · {a.outcomes.join(' · ')}{a.moreOutcomes > 0 ? ` · +${a.moreOutcomes} more` : ''}</span>}
              </div>
            ))}
            {digest.moreActors > 0 && <div className="opacity-70">+{digest.moreActors} more took their turn — see the Notification History</div>}
            {digest.score && <div data-testid="v99-turn-digest-score" data-trend={digest.score.trend}><span aria-hidden="true">⚖️ </span>{digest.score.text}</div>}
            {digest.self && <div data-testid="v99-turn-digest-self"><span aria-hidden="true">💰 </span>{digest.self.text}</div>}
            {quiet && <div className="opacity-80" data-testid="v99-turn-digest-quiet">Nothing happened that changes your options today.</div>}
          </div>
          <div className="space-y-0.5 min-w-0">
            {digest.world.map((line, i) => <div key={`w${i}`} data-testid="v99-turn-digest-world"><span aria-hidden="true">🌏 </span>{line}</div>)}
            {digest.waiting.map((line, i) => <div key={`q${i}`} className="font-semibold" data-testid="v99-turn-digest-waiting"><span aria-hidden="true">⏳ </span>{line}</div>)}
            {digest.moreWaiting > 0 && <div className="opacity-70">+{digest.moreWaiting} more waiting on you</div>}
            {(digest.steady || folded) && <div className="opacity-70" data-testid="v99-turn-digest-steady">{[digest.steady, folded].filter(Boolean).join(' · ')}</div>}
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * The card on the play screen. Besides drawing V99TurnDigestCardView it keeps the toast lane below itself: the lane
 * starts under the turn row (SECTION 20AU measures the row), and this card sits exactly there — so, while it is
 * shown, it re-measures with the same function from its own bottom edge, and hands the measurement back to the row
 * when it goes away. In the classic layout (no turn row) the lane is not measured at all; there the card keeps the
 * lane's side clear instead (laneSide).
 */
export function V99TurnDigestCard(props: V99TurnDigestCardProps) {
  const ref = useRef<HTMLElement | null>(null);
  useV101FrameMeasure(() => { if (ref.current && v99DigestTurnRow()) v99SyncToastLaneTop(ref.current); }); // V10.1 (SECTION 20BK): measured once on mount and then at most once per frame (it was a layout effect with no dependency list: a forced layout after every render)
  useEffect(() => {
    const sync = () => { if (ref.current && v99DigestTurnRow()) v99SyncToastLaneTop(ref.current); };
    window.addEventListener('resize', sync);
    window.addEventListener(V99_END_TURN_LAYOUT_EVENT, sync); // the row re-drew by itself (its End Turn came or went)
    // The row re-measures for itself whenever it draws (its tools open, it wraps); a size change of either is answered here.
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null;
    const row = v99DigestTurnRow();
    if (observer && ref.current) { observer.observe(ref.current); if (row) observer.observe(row); }
    return () => {
      window.removeEventListener('resize', sync);
      window.removeEventListener(V99_END_TURN_LAYOUT_EVENT, sync);
      if (observer) observer.disconnect();
      v99SyncToastLaneTop(v99DigestTurnRow());
    };
  }, []);
  return <V99TurnDigestCardView {...props} sectionRef={ref} />;
}
/** The turn row of the play screen, when one is drawn (never in the classic layout). */
function v99DigestTurnRow(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  const row = document.querySelector(V99_TURN_ROW_SELECTOR);
  return row instanceof HTMLElement ? row : null;
}

// ---- Self-tests (v99td) ----------------------------------------------------------------------------------------------------
// V10.1 (SECTION 20BI): ---- W4A (final review, f3-05): "Waiting on you" is for what can be answered -----------------------------------------------------
/** True for a notice the player can answer (an open decision, a request waiting for approval). A crisis event, a countdown or mercy-rule progress is a heads-up, not something waiting. */
export function v99DigestNeedsAnswer(note: V99DigestNote | null | undefined): boolean {
  if (!note) return false;
  const text = v99DigestPlainText(note.message);
  return /^decision\b/i.test(text) || v9NotificationClass(note) === 'decision_required' || /\b(awaiting your|waiting for your|needs your|your approval)\b/i.test(text);
}
/** At most this many heads-up lines lead the world lines (their toasts stay on screen anyway). */
export const V99_DIGEST_MAX_HEADS_UP_LINES = 2;
/** Clips a line at the end of a sentence when it has one inside the limit (never mid-sentence: "…the match ends as a win in…"); otherwise as v99DigestClip. */
export function v99DigestClipAtSentence(text: string, max: number = V99_DIGEST_LINE_MAX_CHARS): string {
  if (text.length <= max) return text;
  const head = text.slice(0, max);
  const end = Math.max(head.lastIndexOf('. '), head.lastIndexOf('! '), head.lastIndexOf('? '));
  return end >= 30 ? head.slice(0, end + 1) : v99DigestClip(text, max);
}


