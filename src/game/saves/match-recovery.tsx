// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { type NotificationType } from '../core/helpers';
import { type SaveGameData } from './save-load-replay';
import { isTeamModeSelection } from '../rules/actions-and-reducer';
import { savedFacts } from './saved-facts';
import { prepareSaveLoadTransaction, type SaveHealthReport, v95Now } from './stability-and-release-checks';
import { fmtMoney, v99BrowserStorage, type V99StorageLike } from '../data/foundations-v99';
import { isSpectatorMatch, readMatchEnd } from '../rival/match-flow';
import { type LeaveMatchPrompt, loadedMatchScreen, matchProgressMarker, rememberEmergencySave, V99_EMERGENCY_SAVE, v99IsPlainObject } from './session-safety';
import { type Mornings } from './mornings';
import { knownRead } from '../play/atlas-known';
// </imports>
// ============================================================================
// SECTION 20AV: V9.9 MATCH RECOVERY — AUTOSAVE AND RESUME (on by default since V11.3)
// ----------------------------------------------------------------------------
// A recovery copy of the match, kept in this browser at each turn, and a "Resume match" entry on the main menu.
// Gating: matchRecoveryEnabled (default ON since V11.3, profile-scoped; read with `=== true`). Off: nothing is written to
// storage and the menu is unchanged. A resumed match goes through the normal load transaction
// (prepareSaveLoadTransaction → applyLoadedState), never straight into the reducers.
//
// What is stored: the bundle the manual save builds (buildSaveData — no second save format), written compactly, with
// one small header line in front of it (what the menu card shows; the header never enters the match). Two storage
// keys hold the two newest copies of one match; a write always goes to the key that does NOT hold the newest complete
// copy, so a write that is cut short can only cost the older of the two. No room for two copies → one copy is kept
// (replaced in place); no room for one → autosave pauses for the session and the player is told once.
// When it is written: a moment after the turn comes back to the player (and at match start), a moment after each
// thing the player does on that turn — whether it moves the position (an action, cash, a trip, goods) or only the
// match state behind it (a decision that costs nothing) — so a page that dies during the rival's long turn costs
// nothing the player did; and, always, when the page is hidden or closed or "Leave match" is opened during the
// player's turn. Never during the rival's turn, never for the guided first match, never during an isolated replay,
// never from a reducer or a render. The copies are cleared when the match ends, when the setting is switched off, and
// replaced when another match is started or loaded over them.
// What the copy can miss (W4B): the autosave watches the match state a save holds by identity — the game state, the
// player, the rival, the actors, the teams, the automations and, since W4B, the settings and the "Don't ask me again"
// choices held in the save. A choice made while a rival is moving is never the player's "unstored" state (the hook
// cannot tell it from what the rival changes), so it reaches a copy only when the turn is back: the State Capacity
// delivery approach is therefore offered on the player's turn only (matchChoiceWaitsForTurn); any other panel that
// still accepts a choice during the rival's turn has this limit — a page that dies in those seconds loses that choice.
// Determinism: nothing here draws randomness or touches match state; the clock is read only to say how old a copy is.
// Wiring in AustraliaGame: useV99MatchRecovery (one call), the card in renderMenu, one line in the Save / Load
// dialog, the "Leave match" wording and one condition in the leave-site warning.
// Suite v99mr (runV99MatchRecoverySelfTests).
// ============================================================================

// ---- The stored copy ---------------------------------------------------------------------------------------------------
/** The two storage keys of the recovery copies ("current" and "previous" — which is which is decided by their headers). */
export const MATCH_RECOVERY_SLOT_KEYS: readonly string[] = ['aussie-adventure.v99.recovery.a', 'aussie-adventure.v99.recovery.b'];
export const MATCH_RECOVERY_RECORD_VERSION = 1;
/** The description an autosave bundle carries (a manual save says "Manual Save Day N" or the player's own words). */
export const MATCH_RECOVERY_DESCRIPTION = 'Autosave';
/** A first line longer than this is not a header (a save pasted into the slot by hand has no header line). */
const MATCH_RECOVERY_HEADER_MAX_CHARS = 2000;
/** How long after the turn came back, or after the player did something, the copy is made — so that what follows from it has landed. */
export const MATCH_RECOVERY_TURN_DELAY_MS = 300;
/** In the AI-vs-AI simulation the next AI starts after 180 ms at the earliest: the copy has to be made before that. */
export const MATCH_RECOVERY_SPECTATOR_DELAY_MS = 100;
/** How often the menu card's "saved … ago" is refreshed. */
export const MATCH_RECOVERY_CARD_REFRESH_MS = 30000;

/** What the menu card says about a stored match. Display only. */
export interface MatchRecoverySummary {
  day: number;
  totalDays: number;
  cash: number;
  /** The game mode the match was started in ('ai', 'single', 'team_human_ai_vs_ai_ai' …). */
  mode: string;
  playerName: string;
  region: string;
  /** False when the copy was made while a rival was moving (only a save put there by hand can be). */
  yourTurn: boolean;
  /** 1-based chapter number when the match is a campaign chapter in progress, else null. */
  campaignChapter: number | null;
}

/** The header line of a stored copy. `savedAt` is the bundle's own timestamp; it is shown, never loaded into the match. */
export interface MatchRecoveryHeader {
  version: 1;
  /** Counts the copies of one match: the higher number is the newer copy. */
  seq: number;
  savedAt: number;
  /** Which match the copy belongs to. Copies of another match are not kept beside it. */
  matchId: string;
  /** The length of the save text that follows the header; a shorter text is an incomplete write. */
  bytes: number;
  /** Where the match stood (see recoveryPositionMarker). */
  marker: string;
  summary: MatchRecoverySummary;
}

/** The parts of the match state the recovery helpers look at. */
export interface RecoveryGameStateView { gameMode?: unknown; selectedMode?: unknown; day?: unknown; turnCounter?: unknown; currentTurn?: unknown; currentActorId?: unknown; isAiThinking?: unknown; matchEnd?: unknown }
/** The parts of the player the recovery helpers look at. */
export interface RecoveryPlayerView { money?: unknown; actionsUsedThisTurn?: unknown; currentRegion?: unknown; inventory?: unknown }

/** The menu's name for a game mode. */
export function recoveryModeLabel(mode: unknown): string {
  switch (mode) {
    case 'single': return 'Single Player';
    case 'ai': return 'AI Opponent';
    case 'grand_tour': return 'Grand Tour Rival Race';
    case 'team_human_ai_vs_ai_ai': return 'Team: Human + AI vs AI + AI';
    case 'team_ai_vs_ai': return 'Team: AI + AI vs AI + AI';
    case 'scenario': return 'Scenario';
    default: return 'Match';
  }
}

/** Whether the turn is with the player in this match state (in the AI-vs-AI simulation it never is). */
export function recoveryIsPlayersTurn(gs: RecoveryGameStateView): boolean {
  if (gs.isAiThinking === true || gs.selectedMode === 'team_ai_vs_ai') return false;
  if (isTeamModeSelection(typeof gs.selectedMode === 'string' ? gs.selectedMode : null)) return gs.currentActorId === 'player';
  return gs.currentTurn !== 'ai';
}

/**
 * Where a match stands, as one comparable value: the progress marker of SECTION 20AT (turn, day, actions used, cash)
 * plus the region, the number of goods carried and whose turn it is. Two equal markers mean "nothing was played in
 * between", which is what decides whether the stored copy still covers the position.
 */
export function recoveryPositionMarker(gs: RecoveryGameStateView, player?: RecoveryPlayerView | null): string {
  const carried = player && Array.isArray(player.inventory) ? player.inventory.length : 0;
  const region = player && typeof player.currentRegion === 'string' ? player.currentRegion : '';
  return `${matchProgressMarker(gs, player)}:${region}:${carried}:${String(gs.currentTurn ?? '')}:${String(gs.currentActorId ?? '')}`;
}

/**
 * What the menu card says about a save bundle, or null when the bundle is not a match in progress (not a save, no
 * day, already on its result screen, or carrying an end record). Reads defensively: the input may be anything.
 */
export function describeRecoveryBundle(bundle: unknown): MatchRecoverySummary | null {
  if (!v99IsPlainObject(bundle) || !v99IsPlainObject(bundle.gameState) || !v99IsPlainObject(bundle.player)) return null;
  const gs = bundle.gameState;
  const player = bundle.player;
  const settings = v99IsPlainObject(bundle.gameSettings) ? bundle.gameSettings : {};
  const day = Math.floor(Number(gs.day));
  if (!Number.isFinite(day) || day < 1) return null;
  const total = Math.floor(Number(settings.totalDays));
  if (loadedMatchScreen(gs.gameMode, day, total) !== 'game' || readMatchEnd(gs) !== null) return null;
  const cash = Number(player.money);
  const campaign = v99IsPlainObject(bundle.campaign) ? bundle.campaign : null;
  const chapterIndex = campaign && campaign.chapterStatus === 'playing' ? Math.floor(Number(campaign.chapterIndex)) : NaN;
  return {
    day,
    totalDays: Number.isFinite(total) && total > 0 ? total : day,
    cash: Number.isFinite(cash) ? cash : 0,
    mode: typeof gs.selectedMode === 'string' && gs.selectedMode !== '' ? gs.selectedMode : 'single',
    playerName: typeof player.name === 'string' && player.name.trim() !== '' ? player.name.trim().slice(0, 40) : 'Player',
    region: typeof player.currentRegion === 'string' ? player.currentRegion.slice(0, 24) : '',
    yourTurn: recoveryIsPlayersTurn(gs),
    campaignChapter: Number.isFinite(chapterIndex) && chapterIndex >= 0 ? chapterIndex + 1 : null,
  };
}

/** A stored summary read back: every field of the right kind, or null. */
export function sanitizeRecoverySummary(raw: unknown): MatchRecoverySummary | null {
  if (!v99IsPlainObject(raw)) return null;
  const whole = (v: unknown, min: number): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= min ? Math.floor(v) : null);
  const day = whole(raw.day, 1);
  const totalDays = whole(raw.totalDays, 1);
  if (day === null || totalDays === null || typeof raw.cash !== 'number' || !Number.isFinite(raw.cash)) return null;
  if (typeof raw.mode !== 'string' || typeof raw.playerName !== 'string' || typeof raw.region !== 'string' || typeof raw.yourTurn !== 'boolean') return null;
  const chapter = raw.campaignChapter === null || raw.campaignChapter === undefined ? null : whole(raw.campaignChapter, 1);
  return { day, totalDays, cash: raw.cash, mode: raw.mode.slice(0, 40), playerName: raw.playerName.slice(0, 40), region: raw.region.slice(0, 24), yourTurn: raw.yourTurn, campaignChapter: chapter };
}

/** A stored header read back: the right version and every field of the right kind, or null (the text then counts as a bare save). */
export function sanitizeRecoveryHeader(raw: unknown): MatchRecoveryHeader | null {
  if (!v99IsPlainObject(raw) || raw.version !== MATCH_RECOVERY_RECORD_VERSION) return null;
  const whole = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : null);
  const seq = whole(raw.seq);
  const savedAt = whole(raw.savedAt);
  const bytes = whole(raw.bytes);
  const summary = sanitizeRecoverySummary(raw.summary);
  if (seq === null || savedAt === null || bytes === null || summary === null) return null;
  if (typeof raw.matchId !== 'string' || raw.matchId === '' || raw.matchId.length > 64 || typeof raw.marker !== 'string') return null;
  return { version: 1, seq, savedAt, matchId: raw.matchId, bytes, marker: raw.marker.slice(0, 200), summary };
}

/**
 * The text one storage key holds for `bundle`: the header line, a line break, then the save exactly as a manual save
 * writes it, only without the indentation (JSON never contains a raw line break, so the first one ends the header).
 * null when the bundle is not a match in progress or cannot be written as JSON.
 */
export function buildRecoverySlotText(bundle: SaveGameData, seq: number, matchId: string): { text: string; header: MatchRecoveryHeader } | null {
  const summary = describeRecoveryBundle(bundle);
  if (!summary) return null;
  let body = '';
  try {
    const text = JSON.stringify(savedFacts(bundle));
    if (typeof text !== 'string') return null;
    body = text;
  } catch { return null; }
  const stamp = Number(bundle.metadata ? bundle.metadata.timestamp : NaN);
  const header: MatchRecoveryHeader = {
    version: 1,
    seq: Math.max(0, Math.floor(seq)),
    savedAt: Number.isFinite(stamp) && stamp > 0 ? Math.floor(stamp) : 0,
    matchId,
    bytes: body.length,
    marker: recoveryPositionMarker(bundle.gameState, bundle.player),
    summary,
  };
  return { text: `${JSON.stringify(header)}\n${body}`, header };
}

/** Splits a stored text into its header and the save text. A text without a header line (a save put there by hand) is all save text. */
export function parseRecoverySlotText(text: unknown): { header: MatchRecoveryHeader | null; body: string } | null {
  if (typeof text !== 'string' || text === '') return null;
  const lineEnd = text.indexOf('\n');
  if (lineEnd > 0 && lineEnd <= MATCH_RECOVERY_HEADER_MAX_CHARS) {
    let raw: unknown = null;
    try { raw = JSON.parse(text.slice(0, lineEnd)); } catch { raw = null; }
    const header = sanitizeRecoveryHeader(raw);
    if (header) return { header, body: text.slice(lineEnd + 1) };
  }
  return { header: null, body: text };
}

/** One stored copy. `intact` is false when the save text is shorter or longer than its header says (an incomplete write). */
export interface MatchRecoverySlot { key: string; header: MatchRecoveryHeader | null; body: string; intact: boolean }

/** Newest first: within one match by its counter, across matches by time; a copy with a header before a bare save. */
function compareRecoverySlots(a: MatchRecoverySlot, b: MatchRecoverySlot): number {
  if (a.header && b.header) return a.header.matchId === b.header.matchId ? b.header.seq - a.header.seq : b.header.savedAt - a.header.savedAt;
  if (a.header) return -1;
  if (b.header) return 1;
  return 0;
}

/** The stored copies, newest first. Blocked storage, a throwing storage and empty keys all read as "no copy". Only the header line is parsed. */
export function readRecoverySlots(storage: V99StorageLike | null): MatchRecoverySlot[] {
  if (!storage) return [];
  const slots: MatchRecoverySlot[] = [];
  MATCH_RECOVERY_SLOT_KEYS.forEach(key => {
    let text: string | null = null;
    try { text = storage.getItem(key); } catch { text = null; }
    const parsed = parseRecoverySlotText(text);
    if (parsed) slots.push({ key, header: parsed.header, body: parsed.body, intact: parsed.header === null || parsed.header.bytes === parsed.body.length });
  });
  return slots.sort(compareRecoverySlots);
}

/** What the main menu knows about the stored match without loading it. */
export interface MatchRecoveryCard {
  /** False when something is stored but none of it can be read (the card then only offers Discard). */
  usable: boolean;
  savedAt: number;
  summary: MatchRecoverySummary | null;
  /** True when the newest copy was unusable and this describes the one before it. */
  olderCopy: boolean;
  copies: number;
}

/**
 * The menu card for what is stored, or null when nothing is. Cheap: a copy this version wrote is described by its
 * header line alone; only a bare save (no header) is parsed to describe it. The full check happens on Resume.
 */
export function describeRecoverySlots(storage: V99StorageLike | null): MatchRecoveryCard | null {
  const slots = readRecoverySlots(storage);
  if (slots.length === 0) return null;
  for (let index = 0; index < slots.length; index++) {
    const slot = slots[index];
    if (slot.header) {
      if (slot.intact) return { usable: true, savedAt: slot.header.savedAt, summary: slot.header.summary, olderCopy: index > 0, copies: slots.length };
      continue;
    }
    let parsed: unknown = null;
    try { parsed = JSON.parse(slot.body); } catch { parsed = null; }
    const summary = describeRecoveryBundle(parsed);
    if (!summary) continue;
    const stamp = v99IsPlainObject(parsed) && v99IsPlainObject(parsed.metadata) ? Number(parsed.metadata.timestamp) : NaN;
    return { usable: true, savedAt: Number.isFinite(stamp) && stamp > 0 ? Math.floor(stamp) : 0, summary, olderCopy: index > 0, copies: slots.length };
  }
  return { usable: false, savedAt: 0, summary: null, olderCopy: false, copies: slots.length };
}

export type MatchRecoveryWriteReason = 'ok' | 'no_storage' | 'not_a_live_match' | 'storage_full';

/** What a write did. `generations` = how many copies of this match are stored afterwards; `retried` = two did not fit, one is kept. */
export interface MatchRecoveryWriteResult { ok: boolean; reason: MatchRecoveryWriteReason; header: MatchRecoveryHeader | null; generations: number; retried: boolean; chars: number; /** V12.0: what was stored. */ text?: string }

/**
 * Stores `bundle` as the newest copy of match `matchId`. Never throws.
 * - The text goes to the key that does not hold this match's newest COMPLETE copy; that copy becomes the previous
 *   generation. (A newest copy that was cut short protects nothing: it is the one that gets replaced, and the complete
 *   copy before it is kept.) Copies of another match (a new match was started or loaded over it) are removed once the
 *   new copy is in place.
 * - When the browser refuses (quota), it is tried once more, smaller: the other copy is given up and the newest
 *   complete one is replaced in place — one generation instead of two. The content is never trimmed, so what is loaded
 *   is always exactly what a manual save would have held.
 * - When that fails too, nothing more is tried: this match's newest complete earlier copy is still there, untouched.
 */
export function writeRecoveryCopy(storage: V99StorageLike | null, bundle: SaveGameData, matchId: string): MatchRecoveryWriteResult {
  const failed = (reason: MatchRecoveryWriteReason, chars: number, retried: boolean): MatchRecoveryWriteResult => ({ ok: false, reason, header: null, generations: 0, retried, chars });
  if (!storage) return failed('no_storage', 0, false);
  const slots = readRecoverySlots(storage);
  const own = slots.filter(slot => slot.header !== null && slot.header.matchId === matchId);
  // The copy a write must not touch is the newest one that is complete (`own` is newest first).
  const newest = own.find(slot => slot.intact) ?? null;
  const built = buildRecoverySlotText(bundle, own.reduce((highest, slot) => Math.max(highest, slot.header ? slot.header.seq : 0), 0) + 1, matchId);
  if (!built) return failed('not_a_live_match', 0, false);
  const chars = built.text.length;
  const put = (key: string): boolean => {
    try {
      storage.setItem(key, built.text);
      const back = storage.getItem(key);
      return typeof back === 'string' && back.length === chars;
    } catch { return false; }
  };
  const drop = (key: string): void => { try { storage.removeItem(key); } catch { /* a blocked storage keeps what it has */ } };
  const target = MATCH_RECOVERY_SLOT_KEYS.find(key => !newest || key !== newest.key) ?? MATCH_RECOVERY_SLOT_KEYS[0];
  if (put(target)) {
    slots.forEach(slot => { if (slot.key !== target && (slot.header === null || slot.header.matchId !== matchId)) drop(slot.key); });
    return { ok: true, reason: 'ok', header: built.header, generations: newest ? 2 : 1, retried: false, chars, text: built.text };
  }
  MATCH_RECOVERY_SLOT_KEYS.forEach(key => { if (!newest || key !== newest.key) drop(key); });
  if (put(newest ? newest.key : target)) return { ok: true, reason: 'ok', header: built.header, generations: 1, retried: true, chars, text: built.text };
  return failed('storage_full', chars, true);
}

/** What Resume found. `generation` says which copy was usable; `problems` names why a newer one was not. */
export interface MatchRecoveryLoadResult { ok: boolean; data: SaveGameData | null; report: SaveHealthReport | null; header: MatchRecoveryHeader | null; generation: 'current' | 'previous' | null; problems: string[]; /** The storage key of the copy that was opened. */ key: string | null }

/**
 * The stored match, checked exactly as a save file is (prepareSaveLoadTransaction): the newest copy, or — when that
 * one is incomplete, unreadable or not a match in progress — the one before it. Nothing is changed by reading.
 */
export function loadRecoveryCopy(storage: V99StorageLike | null): MatchRecoveryLoadResult {
  const problems: string[] = [];
  const slots = readRecoverySlots(storage);
  for (let index = 0; index < slots.length; index++) {
    const slot = slots[index];
    const label = index === 0 ? 'newest copy' : 'earlier copy';
    if (!slot.intact) { problems.push(`${label}: incomplete (${slot.body.length} of ${slot.header ? slot.header.bytes : 0} characters)`); continue; }
    let tx: ReturnType<typeof prepareSaveLoadTransaction> | null = null;
    try { tx = prepareSaveLoadTransaction(slot.body); } catch { tx = null; }
    if (!tx || !tx.ok || !tx.data) { problems.push(`${label}: ${tx && tx.report.fatalErrors.length > 0 ? tx.report.fatalErrors[0] : 'not a readable save'}`); continue; }
    if (!describeRecoveryBundle(tx.data)) { problems.push(`${label}: that match is already over`); continue; }
    return { ok: true, data: tx.data, report: tx.report, header: slot.header, generation: index === 0 ? 'current' : 'previous', problems, key: slot.key };
  }
  return { ok: false, data: null, report: null, header: null, generation: null, problems, key: null };
}

/**
 * Removes the stored copies (and nothing else). False when storage is blocked. Never throws.
 * Without `matchId`: both copies, whatever they hold (Discard, the setting switched off). With it: only the copies of
 * that match ('' = saves without a header) — a match that ends removes its own copies, not those another tab of
 * the game wrote for another match.
 */
export function clearRecoveryCopies(storage: V99StorageLike | null, matchId?: string): boolean {
  if (!storage) return false;
  let cleared = true;
  const remove = (key: string): void => { try { storage.removeItem(key); } catch { cleared = false; } };
  if (matchId === undefined) MATCH_RECOVERY_SLOT_KEYS.forEach(remove);
  else readRecoverySlots(storage).forEach(slot => { if ((slot.header ? slot.header.matchId : '') === matchId) remove(slot.key); });
  return cleared;
}

/**
 * After Resume had to open the earlier copy: the newer one that could not be used is removed, so that the copy that
 * did open is the one the next write keeps — whatever was wrong with the other (cut short, garbled, already over).
 */
export function dropRecoveryCopiesExcept(storage: V99StorageLike | null, keepKey: string | null): void {
  if (!storage || keepKey === null) return;
  MATCH_RECOVERY_SLOT_KEYS.forEach(key => { if (key !== keepKey) { try { storage.removeItem(key); } catch { /* a blocked storage keeps what it has */ } } });
}

// ---- When a copy may be written ----------------------------------------------------------------------------------------
/** Everything the "may a copy be written now?" decision looks at. */
export interface RecoveryWriteView {
  enabled: boolean;
  /** Autosave was paused for this session after the browser refused to store a copy. */
  sessionDisabled: boolean;
  replayActive: boolean;
  firstRunActive: boolean;
  matchEnded: boolean;
  gameMode: unknown;
  selectedMode: unknown;
  currentTurn: unknown;
  currentActorId: unknown;
  isAiThinking: boolean;
}

/**
 * A copy is written only on the player's own turn of a running match (SECTION 20AT explains why a save made during
 * the rival's turn is not a clean place to resume from): never while any AI is moving, never on the menu or the
 * result screen, never for a match that carries an end record, never during an isolated replay, and not for the
 * guided first match (it starts by itself at every launch until it is finished, so it could not be resumed anyway).
 * In the AI-vs-AI simulation, where the player never has a turn, the moment between two AI turns counts.
 */
export function recoveryWriteAllowed(view: RecoveryWriteView): boolean {
  if (view.enabled !== true || view.sessionDisabled || view.replayActive || view.firstRunActive) return false;
  if (view.gameMode !== 'game' || view.matchEnded || view.isAiThinking) return false;
  if (view.selectedMode === 'team_ai_vs_ai') return true;
  if (isTeamModeSelection(typeof view.selectedMode === 'string' ? view.selectedMode : null)) return view.currentActorId === 'player';
  return view.currentTurn !== 'ai';
}

/** One value per hand-back to the player: the copy at the start of a turn is made once per key. The simulation gets one per day. */
export function recoveryTurnKey(epoch: number, gs: RecoveryGameStateView): string {
  return `${epoch}:${Number(gs.day) || 0}:${gs.selectedMode === 'team_ai_vs_ai' ? 'day' : Number(gs.turnCounter) || 0}`;
}

/** What one session knows about its autosave. Lives in a ref of the game component; a self-test makes its own. */
export interface MatchRecoverySession {
  /** The browser refused a copy: nothing more is written until the setting is switched off and on again. */
  disabled: boolean;
  /** The player has been told about the pause. */
  notified: boolean;
  /** `${epoch}|${recoveryPositionMarker}` of the position the newest stored copy holds ('' = none from this session). */
  lastMarker: string;
  /** The same marker for the latest position seen on the player's own turn: equal to lastMarker = everything the player did is stored. */
  playerMarker: string;
  /**
   * Match state changed on the player's turn since the newest copy was made without moving the position marker (a
   * decision that costs no cash and no action, a card that was dismissed): the copy does not hold it yet.
   */
  dirty: boolean;
  /** The simulation's "already copied today" key (see recoveryTurnKey). */
  lastTurnKey: string;
  /** The match epoch `matchId` belongs to (-1 = no copy was written or adopted for a match of this session). */
  lineageEpoch: number;
  matchId: string;
  day: number | null;
  savedAt: number | null;
  generations: number;
}

export function createMatchRecoverySession(): MatchRecoverySession {
  return { disabled: false, notified: false, lastMarker: '', playerMarker: '', dirty: false, lastTurnKey: '', lineageEpoch: -1, matchId: '', day: null, savedAt: null, generations: 0 };
}

/** Forgets the stored copy (it was cleared or discarded); the pause state stays. */
export function forgetRecoveryCopy(session: MatchRecoverySession): void {
  session.lastMarker = '';
  session.playerMarker = '';
  session.dirty = false;
  session.lastTurnKey = '';
  session.lineageEpoch = -1;
  session.matchId = '';
  session.day = null;
  session.savedAt = null;
  session.generations = 0;
}

/**
 * The setting was switched off: the stored copies are removed and forgotten. (Otherwise the match could be played to
 * its end unrecorded and still come back as "Resume match" when the setting is switched on again.) True when a copy
 * was stored — the caller then says so once.
 */
export function switchOffMatchRecovery(session: MatchRecoverySession, storage: V99StorageLike | null): boolean {
  const had = readRecoverySlots(storage).length > 0;
  clearRecoveryCopies(storage);
  forgetRecoveryCopy(session);
  return had;
}

/** What the player is told when switching the setting off removed a stored match. */
export function describeRecoverySwitchedOff(inMatch: boolean): string {
  return inMatch
    ? 'Autosave is off: the copy of this match was removed from this browser. Use Save / Load to keep the match.'
    : 'Autosave is off: the autosaved match was removed from this browser.';
}

/** The message shown once when autosave pauses. */
export function describeRecoveryPaused(reason: MatchRecoveryWriteReason, keptDay: number | null): string {
  if (reason === 'no_storage') return '⚠️ Autosave cannot work here: this browser does not let the game store data. Use Save / Load to download a save file instead.';
  return `⚠️ Autosave is paused: this browser has no room left for the recovery copy.${keptDay !== null ? ` The copy from day ${keptDay} is kept.` : ''} Use Save / Load to download a save file.`;
}

export interface RecoveryFlushInput {
  view: RecoveryWriteView;
  /** The match epoch (a new match or a load moves it). */
  epoch: number;
  /** recoveryPositionMarker of the live match. */
  marker: string;
  /**
   * Store this moment even when the position marker did not move (the page is being hidden or closed, "Leave match"
   * was opened): what the player is then told — "exactly as it stands" — has to be true of everything, not only of
   * what the marker sees.
   */
  force?: boolean;
  /** Asked for only when a copy is really written — with the setting off, storage is never touched. */
  storage: () => V99StorageLike | null;
  /** Builds the save bundle (the manual save's own builder). Called only when a copy is really written. */
  build: () => SaveGameData | null;
}

export interface RecoveryFlushOutcome {
  /**
   * Nothing the player did would be lost by leaving now: the stored copy holds this very position — or, while a rival
   * is moving, the player's turn exactly as they left it (only the rival's unfinished turn is played again).
   */
  covered: boolean;
  wrote: boolean;
  result: MatchRecoveryWriteResult | null;
  /** A message for the player (only the first time autosave pauses). */
  notice: string | null;
}

/**
 * One autosave attempt. Writes when a copy may be written now and the position moved since the last copy, or match
 * state changed behind an unmoved position (`session.dirty`), or the caller asks for this moment to be stored
 * (`force`); otherwise it only answers whether the stored copy covers the current position. A refused write pauses
 * autosave for the session (the caller shows `notice` once). Never throws.
 */
export function flushMatchRecovery(session: MatchRecoverySession, input: RecoveryFlushInput): RecoveryFlushOutcome {
  const marker = `${input.epoch}|${input.marker}`;
  const idle = (covered: boolean): RecoveryFlushOutcome => ({ covered, wrote: false, result: null, notice: null });
  if (input.view.enabled !== true) return idle(false);
  if (!recoveryWriteAllowed({ ...input.view, sessionDisabled: session.disabled })) {
    const coverage = recoveryCoverageOf(session, input.epoch, marker, false);
    return idle(coverage === 'exact' || coverage === 'turn');
  }
  session.playerMarker = marker;
  if (session.lastMarker === marker && !session.dirty && input.force !== true) return idle(true);
  let bundle: SaveGameData | null = null;
  try { bundle = input.build(); } catch { bundle = null; }
  if (!bundle) return idle(false);
  if (session.lineageEpoch !== input.epoch || session.matchId === '') {
    const stamp = Number(bundle.metadata ? bundle.metadata.timestamp : NaN);
    session.lineageEpoch = input.epoch;
    session.matchId = `${Number.isFinite(stamp) && stamp > 0 ? Math.floor(stamp).toString(36) : '0'}-${input.epoch}`;
    session.day = null;
    session.savedAt = null;
    session.generations = 0;
  }
  let storage: V99StorageLike | null = null;
  try { storage = input.storage(); } catch { storage = null; }
  const result = writeRecoveryCopy(storage, bundle, session.matchId);
  if (result.ok && result.header) {
    session.lastMarker = marker;
    session.dirty = false;
    session.day = result.header.summary.day;
    session.savedAt = result.header.savedAt;
    session.generations = result.generations;
    return { covered: true, wrote: true, result, notice: null };
  }
  if (result.reason === 'not_a_live_match') return { covered: false, wrote: false, result, notice: null };
  session.disabled = true;
  const notice = session.notified ? null : describeRecoveryPaused(result.reason, session.day);
  session.notified = true;
  return { covered: false, wrote: false, result, notice };
}

/** After Resume: the session carries on the stored match's line of copies, and the loaded position counts as stored. */
export function adoptRecoveryLineage(session: MatchRecoverySession, header: MatchRecoveryHeader | null, epoch: number, data: SaveGameData): void {
  session.lineageEpoch = epoch;
  session.matchId = header ? header.matchId : '';
  session.lastMarker = `${epoch}|${recoveryPositionMarker(data.gameState, data.player)}`;
  session.playerMarker = recoveryIsPlayersTurn(data.gameState) ? session.lastMarker : '';
  session.dirty = false;
  session.lastTurnKey = recoveryTurnKey(epoch, data.gameState);
  session.day = Number(data.gameState.day) || null;
  session.savedAt = header ? header.savedAt : null;
  session.generations = header ? 1 : 0;
}

// ---- What the player is told -------------------------------------------------------------------------------------------
/** "3 minutes ago" for the menu card. `now` is passed in (display only — the clock never reaches the match). */
export function describeRecoveryAge(savedAt: number, now: number): string {
  if (!Number.isFinite(savedAt) || savedAt <= 0 || !Number.isFinite(now)) return 'at an unknown time';
  const seconds = Math.floor((now - savedAt) / 1000);
  if (seconds < 60) return 'just now';
  const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'} ago`;
  if (seconds < 3600) return count(Math.floor(seconds / 60), 'minute');
  if (seconds < 86400) return count(Math.floor(seconds / 3600), 'hour');
  return count(Math.floor(seconds / 86400), 'day');
}

/** The wording of the "Resume match" card. */
export interface MatchRecoveryCardView { title: string; headline: string; detail: string; note: string | null; usable: boolean }

export function buildRecoveryCardView(card: MatchRecoveryCard, now: number): MatchRecoveryCardView {
  const s = card.summary;
  if (!card.usable || !s) {
    return { title: 'Autosaved match', headline: 'An autosaved match is stored in this browser, but it cannot be read.', detail: 'Discard it to remove it.', note: null, usable: false };
  }
  const chapter = s.campaignChapter !== null ? ` · Campaign chapter ${s.campaignChapter}` : '';
  const where = s.region !== '' ? ` in ${s.region}` : '';
  const turn = s.yourTurn || s.mode === 'team_ai_vs_ai' ? '' : " · saved during a rival's turn";
  return {
    title: 'Resume match',
    headline: `Day ${s.day} of ${s.totalDays} · ${fmtMoney(s.cash)} · ${recoveryModeLabel(s.mode)}${chapter}`,
    detail: `${s.playerName}${where} · autosaved ${describeRecoveryAge(card.savedAt, now)}${turn}`,
    note: card.olderCopy ? 'The newest copy could not be read; this is the one before it.' : null,
    usable: true,
  };
}

/** Shown when Resume found nothing usable. */
export function describeRecoveryLoadFailure(problems: readonly string[]): string {
  return `The autosaved match could not be opened${problems.length > 0 ? ` (${problems.slice(0, 2).join('; ')})` : ''}. Discard it, or load a save file with Save / Load.`;
}

/**
 * How well the stored copy covers the match right now: 'exact' this very position; 'turn' the player's turn exactly
 * as they left it (a rival is moving — only its unfinished turn would be played again); 'earlier' an older position,
 * or this position without the last thing the player decided; 'none' nothing of this match.
 */
export type RecoveryCoverage = 'exact' | 'turn' | 'earlier' | 'none';

/**
 * The coverage for a session. `marker` is `${epoch}|${recoveryPositionMarker}` of the live match; `writable` says a
 * copy may be written right now (it then will be, before anything is lost — when the page closes, when "Leave match"
 * opens — see RecoveryFlushInput.force), which makes the coverage exact. A copy that does not hold everything yet
 * (`session.dirty`) never counts as 'exact' or 'turn' by itself.
 */
export function recoveryCoverageOf(session: MatchRecoverySession, epoch: number, marker: string, writable: boolean): RecoveryCoverage {
  const mine = session.lineageEpoch === epoch && session.lastMarker !== '';
  if (!session.disabled && (writable || (mine && !session.dirty && session.lastMarker === marker))) return 'exact';
  if (!session.disabled && mine && !session.dirty && session.lastMarker === session.playerMarker) return 'turn';
  return mine && session.day !== null ? 'earlier' : 'none';
}

/**
 * The "Leave match" wording with autosave on. 'exact' and 'turn': nothing the player did is lost by leaving — the line
 * about losing progress is replaced and the leave button says so. 'earlier' (the last thing the player did was not
 * stored yet, or autosave is paused): one line says which day the copy is from. 'none': the prompt is returned as it is.
 */
export function describeLeaveMatchWithRecovery(prompt: LeaveMatchPrompt, coverage: RecoveryCoverage, copyDay: number | null): LeaveMatchPrompt {
  if (coverage === 'none') return prompt;
  const lines = prompt.lines.slice();
  if (coverage === 'exact' || coverage === 'turn') {
    const kept = coverage === 'exact'
      ? 'Autosave keeps this match in this browser exactly as it stands: Resume match on the main menu brings you back. A save file is only needed to keep it somewhere else.'
      : `Autosave keeps your turn${copyDay !== null ? ` on day ${copyDay}` : ''} in this browser exactly as you left it: Resume match on the main menu carries on from there, and the rival plays its turn again. A save file is only needed to keep it somewhere else.`;
    if (lines.length > 1) lines[1] = kept; else lines.push(kept);
    // A campaign chapter: "Continue Campaign starts it again, or load your save …" — with autosave it is Resume match that carries on.
    const worded = lines.map(line => line.replace(', or load your save to carry on from here.', '; Resume match carries on from here instead.'));
    return { ...prompt, lines: worded, leaveLabel: 'Leave (the autosave keeps it)' };
  }
  lines.splice(Math.min(2, lines.length), 0, `Autosave has a copy from ${copyDay !== null ? `your turn on day ${copyDay}` : 'your last turn'}: Resume match on the main menu carries on from there.`);
  return { ...prompt, lines };
}

/** Where the autosave stands, for the Save / Load dialog. */
export interface MatchRecoveryStatus { state: 'off' | 'waiting' | 'saved' | 'paused'; day: number | null; savedAt: number | null; generations: number }

export function recoveryStatusOf(session: MatchRecoverySession, enabled: boolean, epoch: number): MatchRecoveryStatus {
  const mine = session.lineageEpoch === epoch && session.day !== null;
  const day = mine ? session.day : null;
  const savedAt = mine ? session.savedAt : null;
  if (!enabled) return { state: 'off', day: null, savedAt: null, generations: 0 };
  if (session.disabled) return { state: 'paused', day, savedAt, generations: mine ? session.generations : 0 };
  return { state: mine ? 'saved' : 'waiting', day, savedAt, generations: mine ? session.generations : 0 };
}

/** The one autosave line of the Save / Load dialog: `text`, then (when off) a button, then `tail`. */
export interface AutosaveLineView { text: string; actionLabel: string | null; tail: string; tone: 'off' | 'on' | 'paused' }

export function describeAutosaveLine(status: MatchRecoveryStatus, inMatch: boolean, now: number): AutosaveLineView {
  if (status.state === 'off') return { text: 'Autosave is off —', actionLabel: 'turn it on', tail: 'to keep a copy of your match in this browser and resume it after a reload or a crash.', tone: 'off' };
  if (status.state === 'paused') {
    return { text: `⚠️ Autosave is paused: this browser would not store the copy.${status.day !== null ? ` The copy from day ${status.day} is kept.` : ''} Download a save file to be safe.`, actionLabel: null, tail: '', tone: 'paused' };
  }
  if (!inMatch) return { text: '✅ Autosave is on — a match in progress is offered as "Resume match" on the main menu.', actionLabel: null, tail: '', tone: 'on' };
  if (status.day === null) return { text: '✅ Autosave is on — a copy is made at the start of each of your turns.', actionLabel: null, tail: '', tone: 'on' };
  return { text: `✅ Autosave is on — latest copy: day ${status.day}${status.savedAt !== null ? `, ${describeRecoveryAge(status.savedAt, now)}` : ''}.`, actionLabel: null, tail: '', tone: 'on' };
}

/**
 * The sentence the AI-memory settings use to say how a match is saved. With autosave off it is the V9.8 sentence,
 * word for word; with autosave on it no longer claims that a manual download is the only way.
 */
export function describeMatchSavesNote(autosaveOn: boolean): string {
  return autosaveOn
    ? 'A match is kept in this browser by Autosave & Resume (Settings → New in V9.9); a save file remains a manual JSON download and load.'
    : 'Match saves remain a manual JSON download and load.';
}

// ---- Components ----------------------------------------------------------------------------------------------------------
/** The "Resume match" card of the main menu. Hook-free (the wrapper below holds the "really discard?" step), so a test can press its buttons. */
export function V99ResumeMatchCardBody(props: { view: MatchRecoveryCardView; isDark: boolean; confirmingDiscard: boolean; onResume: () => void; onAskDiscard: () => void; onDiscard: () => void; onKeep: () => void }): React.ReactElement {
  const { view, isDark } = props;
  const quiet = isDark ? 'bg-gray-700/80 hover:bg-gray-600 text-gray-200 border border-gray-600' : 'bg-white/80 hover:bg-white text-gray-700 border border-gray-200 shadow-sm';
  return (
    <div data-testid="v99-resume-card" role="region" aria-label={view.title} className="mb-6 rounded-xl border border-emerald-400 bg-emerald-500/10 px-4 py-3 text-left">
      <div className="flex items-center justify-between gap-2">
        <span className="font-bold">▶️ {view.title}</span>
      </div>
      <div className="text-sm font-semibold mt-1" data-testid="v99-resume-headline">{view.headline}</div>
      <div className="text-xs opacity-80 mt-1" data-testid="v99-resume-detail">{view.detail}</div>
      {view.note && <div className="text-xs text-yellow-500 mt-1" data-testid="v99-resume-note">{view.note}</div>}
      {props.confirmingDiscard ? (
        <div className="mt-3 flex flex-wrap items-center gap-2" data-testid="v99-resume-confirm">
          <span className="text-sm flex-1">Discard this autosaved match? It cannot be brought back.</span>
          <button type="button" onClick={props.onDiscard} data-testid="v99-resume-discard-confirm" className="px-3 py-2 rounded-lg text-sm font-semibold bg-red-600 hover:bg-red-500 text-white">Yes, discard</button>
          <button type="button" onClick={props.onKeep} data-testid="v99-resume-discard-keep" className={`px-3 py-2 rounded-lg text-sm font-semibold ${quiet}`}>Keep it</button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {view.usable && <button type="button" onClick={props.onResume} data-testid="v99-resume-match" className="flex-1 py-3 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-500">Resume</button>}
          <button type="button" onClick={props.onAskDiscard} data-testid="v99-resume-discard" className={`px-3 py-2 rounded-lg text-sm font-semibold ${quiet}`}>Discard</button>
        </div>
      )}
    </div>
  );
}

/** The card with its "really discard?" step. */
export const V99ResumeMatchCard: React.FC<{ view: MatchRecoveryCardView; isDark: boolean; onResume: () => void; onDiscard: () => void }> = ({ view, isDark, onResume, onDiscard }) => {
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);
  // The card sits below the character and mode choices: when it appears, bring it into view once (no animation).
  const anchorRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const node = anchorRef.current;
    if (node && typeof node.scrollIntoView === 'function') node.scrollIntoView({ block: 'center' });
  }, []);
  return (
    <div ref={anchorRef}>
      <V99ResumeMatchCardBody view={view} isDark={isDark} confirmingDiscard={confirmingDiscard} onResume={onResume}
        onAskDiscard={() => setConfirmingDiscard(true)} onDiscard={() => { setConfirmingDiscard(false); onDiscard(); }} onKeep={() => setConfirmingDiscard(false)} />
    </div>
  );
};

/** The autosave line of the Save / Load dialog. Hook-free. */
export function V99AutosaveLine(props: { view: AutosaveLineView; onEnable: () => void }): React.ReactElement {
  const { view } = props;
  return (
    <p className="text-xs opacity-75 text-center" data-testid="v99-autosave-line" data-tone={view.tone}>
      {view.text}
      {view.actionLabel !== null && <>{' '}<button type="button" onClick={props.onEnable} data-testid="v99-autosave-enable" className="underline font-semibold">{view.actionLabel}</button>{' '}{view.tail}</>}
    </p>
  );
}

// ---- The live wiring (one hook, called once by AustraliaGame) -----------------------------------------------------------
/** Why a copy is being written: the position moved on the player's turn, the page is being hidden, the page is being left, "Leave match" was opened. */
export type RecoveryFlushReason = 'turn' | 'hidden' | 'unload' | 'leave';

/** The flush a component starts with (before the hook has installed the real one): writes nothing, covers nothing. */
export function matchRecoveryNoFlush(_reason: RecoveryFlushReason): boolean {
  return false;
}

/** What the autosave last cost, for a diagnostics read-out and for measuring (written only by the mounted game). */
export interface MatchRecoveryStats { writes: number; /** Of `writes`: copies made although the position marker had not moved (state changed behind it, or the moment was asked for). */ stateWrites: number; failures: number; lastReason: string; lastBuildMs: number; lastStoreMs: number; lastChars: number; lastGenerations: number }
export const V99_MATCH_RECOVERY_STATS: MatchRecoveryStats = { writes: 0, stateWrites: 0, failures: 0, lastReason: '', lastBuildMs: 0, lastStoreMs: 0, lastChars: 0, lastGenerations: 0 };

/**
 * The match state whose identity the autosave watches. The reducers and setters hand out a new object whenever
 * something changes, so "the same objects as when the copy was made" means the copy holds all of it — which the
 * position marker alone cannot say (a decision that costs nothing moves no part of the marker).
 */
export interface RecoveryStateParts { gameState: unknown; player: unknown; parts: readonly unknown[] }

export function sameRecoveryState(a: RecoveryStateParts | null, b: RecoveryStateParts | null): boolean {
  if (a === null || b === null) return a === b;
  return a.gameState === b.gameState && a.player === b.player && a.parts.length === b.parts.length && a.parts.every((part, index) => part === b.parts[index]);
}

/**
 * On the player's turn, match state that is not what the newest copy was made from has yet to be stored (the caller
 * then marks the session dirty). Never during a rival's turn (what a rival changes is not the player's to lose — its
 * turn is played again), and not in the simulation, where nobody decides anything and one copy a day is the rule.
 */
export function recoveryStateIsUnstored(view: RecoveryWriteView, copied: RecoveryStateParts | null, live: RecoveryStateParts): boolean {
  if (view.selectedMode === 'team_ai_vs_ai' || !recoveryWriteAllowed(view)) return false;
  return !sameRecoveryState(copied, live);
}

/**
 * Whether a flush stores this moment whatever the position marker says (RecoveryFlushInput.force): always when the
 * page is hidden or closed or "Leave match" is opened — except when the newest copy was built by this very builder.
 * (buildSaveData is memoised on everything a save holds, so the same builder would build the very same bundle; a
 * closing page asks two or three times in a row.) The copy a moment after a move ('turn') is never forced.
 */
export function recoveryFlushIsForced(reason: RecoveryFlushReason, copiedBuilder: unknown, builder: unknown): boolean {
  return reason !== 'turn' && (copiedBuilder === null || copiedBuilder !== builder);
}

/** What AustraliaGame hands the hook on every render. */
export interface V99MatchRecoveryHost {
  enabled: boolean;
  gameState: RecoveryGameStateView;
  player: RecoveryPlayerView;
  /** The other match state a save holds (the rival, the actors, the teams, the player's automations, the settings and the "Don't ask me again" choices — recoveryMatchParts): watched by identity, like gameState and player. */
  matchParts: readonly unknown[];
  replayActive: boolean;
  firstRunActive: boolean;
  /** A Rematch is passing through the menu for one unpainted render: the stored match is not looked up then. */
  rematchPending: boolean;
  leaveDialogOpen: boolean;
  epochRef: { readonly current: number };
  aiThinkingRef: { readonly current: boolean };
  /** Always the latest buildSaveData (the manual save's builder). */
  buildSaveDataRef: { readonly current: (description?: string) => SaveGameData };
  applyLoadedState: (data: SaveGameData, said?: string) => boolean;
  adoptLoadedCampaign: (data: SaveGameData) => void;
  /** V12.0: every morning of the match is kept beside the autosave (mornings.ts). */
  mornings: Pick<Mornings, 'note' | 'clear'>;
  notify: (message: string, type?: 'info' | 'success' | 'warning' | 'error', persistent?: boolean, subtype?: NotificationType) => void;
  /** Gives the messages a Resume raised the loaded match's day (they are raised while the menu's state is still current). */
  stampLoadMessages: (day: number) => void;
  /** Receives the flush, so code declared earlier in the component (the leave-site warning) can call it. */
  flushRef: { current: (reason: RecoveryFlushReason) => boolean };
}

export interface V99MatchRecoveryApi {
  /** The menu card, or null (setting off, not on the menu, or nothing stored). */
  card: MatchRecoveryCardView | null;
  /** The same as data, and the moment it was looked at (V12.0: the setup words it itself). */
  found: MatchRecoveryCard | null;
  now: number;
  status: MatchRecoveryStatus;
  coverage: RecoveryCoverage;
  resume: () => void;
  discard: () => void;
  /** V12.0: takes a match up again on the morning this text holds. False = it could not be opened, and nothing has changed. */
  playOn: (day: number, text: string) => boolean;
}

/**
 * Match Recovery, live. With the setting off every effect returns at its first line: storage is neither read nor
 * written and no listener is registered. With it on:
 * - a moment after the turn is back with the player (and at match start), and a moment after each thing the player
 *   does on that turn — whether it moves the position marker or only the match state behind it — a copy is written;
 * - when the page is hidden or closed on the player's turn, that moment is written (unless the newest copy was built
 *   from this very state);
 * - when "Leave match" is opened the same happens, so the question can say truthfully what is kept;
 * - on the main menu the stored match is looked up once (header line only) for the "Resume match" card;
 * - when the autosaved match reaches its result screen its copies are removed; when the setting is switched off, all are.
 * Resume loads through prepareSaveLoadTransaction → applyLoadedState, then lets the campaign adopt a chapter bundle.
 */
export function useV99MatchRecovery(host: V99MatchRecoveryHost): V99MatchRecoveryApi {
  const hostRef = useRef(host);
  hostRef.current = host;
  const sessionRef = useRef<MatchRecoverySession | null>(null);
  if (sessionRef.current === null) sessionRef.current = createMatchRecoverySession();
  const session = sessionRef.current;
  const [, setRevision] = useState(0);
  const [cardRevision, setCardRevision] = useState(0);
  const [card, setCard] = useState<{ card: MatchRecoveryCard; now: number } | null>(null);
  // The match epoch is a ref: a load at the very same day and turn would otherwise not be noticed.
  const [epochSeen, setEpochSeen] = useState(host.epochRef.current);
  useEffect(() => { if (hostRef.current.epochRef.current !== epochSeen) setEpochSeen(hostRef.current.epochRef.current); });
  // What the newest copy of this session was made from: the match state objects and the builder (buildSaveData is
  // memoised on everything a save holds, so "the same builder" means "the very same bundle").
  const copiedRef = useRef<{ state: RecoveryStateParts; build: unknown } | null>(null);
  const stateOf = (h: V99MatchRecoveryHost): RecoveryStateParts => ({ gameState: h.gameState, player: h.player, parts: h.matchParts });
  // A value that moves whenever the watched match state does (the timing effect below depends on it).
  const stateSeenRef = useRef<{ state: RecoveryStateParts; revision: number } | null>(null);
  if (stateSeenRef.current === null || !sameRecoveryState(stateSeenRef.current.state, stateOf(host))) stateSeenRef.current = { state: stateOf(host), revision: (stateSeenRef.current ? stateSeenRef.current.revision : 0) + 1 };
  // (Not in the simulation: its one copy a day is timed between two AI turns and must not be put off by every change.)
  const stateRevision = host.gameState.selectedMode === 'team_ai_vs_ai' ? 0 : stateSeenRef.current.revision;

  const gs = host.gameState;
  const matchEnded = readMatchEnd(gs) !== null;
  const viewOf = (h: V99MatchRecoveryHost): RecoveryWriteView => ({
    enabled: h.enabled, sessionDisabled: session.disabled, replayActive: h.replayActive, firstRunActive: h.firstRunActive,
    matchEnded: readMatchEnd(h.gameState) !== null, gameMode: h.gameState.gameMode, selectedMode: h.gameState.selectedMode,
    currentTurn: h.gameState.currentTurn, currentActorId: h.gameState.currentActorId,
    isAiThinking: h.gameState.isAiThinking === true || h.aiThinkingRef.current === true,
  });
  /** On the player's turn: match state that is not what the newest copy was made from has yet to be stored. */
  const noteState = (h: V99MatchRecoveryHost, view: RecoveryWriteView): void => {
    if (recoveryStateIsUnstored(view, copiedRef.current ? copiedRef.current.state : null, stateOf(h))) session.dirty = true;
  };

  const flush = (reason: RecoveryFlushReason): boolean => {
    const h = hostRef.current;
    if (!h.enabled) return false;
    let buildMs = 0;
    const started = v95Now();
    const shownBefore = `${session.disabled}:${session.lineageEpoch}:${session.day}:${session.generations}`;
    const view = viewOf(h);
    noteState(h, view);
    const builder = h.buildSaveDataRef.current;
    const marker = recoveryPositionMarker(h.gameState, h.player);
    const unmoved = session.lastMarker === `${h.epochRef.current}|${marker}`;
    const outcome = flushMatchRecovery(session, {
      view,
      epoch: h.epochRef.current,
      marker,
      // Hidden, closed, "Leave match": this moment is stored whatever the marker says — unless the newest copy was
      // built by this very builder (nothing a save holds has changed; a closing page asks twice in a row).
      force: recoveryFlushIsForced(reason, copiedRef.current ? copiedRef.current.build : null, builder),
      storage: v99BrowserStorage,
      build: () => {
        const t0 = v95Now();
        const bundle = builder(MATCH_RECOVERY_DESCRIPTION);
        buildMs = v95Now() - t0;
        rememberEmergencySave(V99_EMERGENCY_SAVE, bundle); // the error screen's copy is this same bundle
        return bundle;
      },
    });
    if (outcome.wrote) { copiedRef.current = { state: stateOf(h), build: builder }; void h.mornings.note(outcome.result?.text ?? ''); }
    if (outcome.result) {
      const stats = V99_MATCH_RECOVERY_STATS;
      if (outcome.wrote) { stats.writes += 1; if (unmoved) stats.stateWrites += 1; } else stats.failures += 1;
      stats.lastReason = `${reason}:${outcome.result.reason}${outcome.result.retried ? ':one-generation' : ''}`;
      stats.lastBuildMs = Math.round(buildMs * 100) / 100;
      stats.lastStoreMs = Math.round((v95Now() - started - buildMs) * 100) / 100;
      stats.lastChars = outcome.result.chars;
      stats.lastGenerations = outcome.result.generations;
    }
    // Redraw only when what the Save / Load line and the leave question show has changed (not after every copy).
    if (shownBefore !== `${session.disabled}:${session.lineageEpoch}:${session.day}:${session.generations}`) setRevision(v => v + 1);
    if (outcome.notice) h.notify(outcome.notice, 'warning', true, 'system');
    return outcome.covered;
  };
  host.flushRef.current = flush;

  // Switching the setting on (again) lifts a pause: the browser may have room now.
  useEffect(() => {
    if (!host.enabled) return;
    if (session.disabled || session.notified) { session.disabled = false; session.notified = false; setRevision(v => v + 1); }
  }, [host.enabled]); // eslint-disable-line react-hooks/exhaustive-deps

  // Switching the setting off removes the stored copies: with the setting off nothing is recorded, so a copy left
  // behind would go stale — and a match finished in the meantime would be offered as "Resume match" later.
  const wasEnabledRef = useRef(host.enabled);
  useEffect(() => {
    const was = wasEnabledRef.current;
    wasEnabledRef.current = host.enabled;
    if (!was || host.enabled) return;
    copiedRef.current = null;
    void hostRef.current.mornings.clear();
    // Said as a kept warning: a plain info line is filtered out of the lane in the quieter guidance modes, and this one
    // answers what the player just did in the settings window (it is drawn over it — see v99ToastShowsOverModal).
    if (switchOffMatchRecovery(session, v99BrowserStorage())) hostRef.current.notify(describeRecoverySwitchedOff(hostRef.current.gameState.gameMode === 'game'), 'warning', true, 'system');
    setRevision(v => v + 1);
  }, [host.enabled]); // eslint-disable-line react-hooks/exhaustive-deps

  // The copy at the start of a turn (and of the match) and after each thing the player does: a moment after the
  // position moved — or the match state behind an unmoved position did (a decision that costs nothing) — on the
  // player's turn only. (The simulation, where every moment is an AI's, gets one copy per day.)
  const position = recoveryPositionMarker(gs, host.player);
  useEffect(() => {
    if (!host.enabled) return undefined;
    const h = hostRef.current;
    const view = viewOf(h);
    // Scheduled on what the state says; the "AI is moving" ref (the team layer sets no state for it) is checked again
    // when the moment has passed — flushMatchRecovery writes nothing while any AI moves.
    if (!recoveryWriteAllowed({ ...view, isAiThinking: h.gameState.isAiThinking === true })) return undefined;
    const epoch = h.epochRef.current;
    const here = `${epoch}|${position}`;
    if (recoveryWriteAllowed(view)) session.playerMarker = here;
    noteState(h, view);
    const simulation = gs.selectedMode === 'team_ai_vs_ai';
    const key = recoveryTurnKey(epoch, h.gameState);
    if ((session.lastMarker === here && !session.dirty) || (simulation && session.lastTurnKey === key)) return undefined;
    const timer = setTimeout(() => {
      const live = hostRef.current;
      if (live.epochRef.current !== epoch) return;
      if (live.flushRef.current('turn')) session.lastTurnKey = key;
    }, simulation ? MATCH_RECOVERY_SPECTATOR_DELAY_MS : MATCH_RECOVERY_TURN_DELAY_MS);
    return () => clearTimeout(timer);
  }, [host.enabled, epochSeen, position, stateRevision, gs.gameMode, gs.selectedMode, gs.isAiThinking, host.replayActive, host.firstRunActive, matchEnded]); // eslint-disable-line react-hooks/exhaustive-deps

  // The page is hidden or closed: keep this moment (only on the player's turn — see recoveryWriteAllowed).
  useEffect(() => {
    if (!host.enabled || gs.gameMode !== 'game' || typeof window === 'undefined' || typeof document === 'undefined') return undefined;
    const onVisibility = () => { if (document.visibilityState === 'hidden') hostRef.current.flushRef.current('hidden'); };
    const onPageHide = () => { hostRef.current.flushRef.current('hidden'); };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    return () => { document.removeEventListener('visibilitychange', onVisibility); window.removeEventListener('pagehide', onPageHide); };
  }, [host.enabled, gs.gameMode]);

  // "Leave match" was opened: keep this position, so the question can say what leaving costs.
  useEffect(() => {
    if (host.enabled && host.leaveDialogOpen) hostRef.current.flushRef.current('leave');
  }, [host.enabled, host.leaveDialogOpen]);

  // The autosaved match is over: a finished match is not offered as "in progress". Only this match's own copies are
  // removed (the game open in a second tab may have stored another match since).
  useEffect(() => {
    if (!host.enabled || (gs.gameMode !== 'end' && !matchEnded)) return;
    if (session.lineageEpoch !== hostRef.current.epochRef.current) return;
    clearRecoveryCopies(v99BrowserStorage(), session.matchId);
    forgetRecoveryCopy(session);
    copiedRef.current = null;
    setRevision(v => v + 1);
  }, [host.enabled, gs.gameMode, matchEnded]); // eslint-disable-line react-hooks/exhaustive-deps

  // The main menu looks the stored match up (before the menu is painted, so the card does not pop in afterwards).
  useLayoutEffect(() => {
    if (!host.enabled || gs.gameMode !== 'menu' || host.rematchPending) { if (card !== null) setCard(null); return undefined; }
    const found = describeRecoverySlots(v99BrowserStorage());
    setCard(found ? { card: found, now: Date.now() } : null);
    if (!found || typeof window === 'undefined') return undefined;
    const timer = window.setInterval(() => setCard(previous => (previous ? { card: previous.card, now: Date.now() } : previous)), MATCH_RECOVERY_CARD_REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [host.enabled, gs.gameMode, host.rematchPending, cardRevision]);

  const resume = () => {
    const h = hostRef.current;
    if (!h.enabled) return;
    const storage = v99BrowserStorage();
    const found = loadRecoveryCopy(storage);
    if (!found.ok || !found.data) {
      h.notify(describeRecoveryLoadFailure(found.problems), 'error', true, 'system');
      setCardRevision(v => v + 1);
      return;
    }
    if (!h.applyLoadedState(found.data)) return;
    h.adoptLoadedCampaign(found.data);
    adoptRecoveryLineage(session, found.header, h.epochRef.current, found.data);
    copiedRef.current = null; // the loaded match is stored again once it has settled (the load path recomputes derived state)
    if (found.generation === 'previous') {
      dropRecoveryCopiesExcept(storage, found.key); // the copy that opened is now the one to keep
      h.notify('The newest autosave could not be read, so the one before it was opened.', 'warning', true, 'system');
      h.stampLoadMessages(Number(found.data.gameState.day) || 1);
    }
    setRevision(v => v + 1);
  };
  const discard = () => {
    const h = hostRef.current;
    if (!h.enabled) return;
    clearRecoveryCopies(v99BrowserStorage());
    void h.mornings.clear();
    forgetRecoveryCopy(session);
    copiedRef.current = null;
    setCardRevision(v => v + 1);
    h.notify('Autosaved match discarded.', 'info');
  };
  const playOn = (day: number, text: string): boolean => {
    const h = hostRef.current, body = parseRecoverySlotText(text)?.body ?? '';
    let tx: ReturnType<typeof prepareSaveLoadTransaction> | null = null;
    try { tx = prepareSaveLoadTransaction(body); } catch { tx = null; }
    if (!tx || !tx.ok || !tx.data || !describeRecoveryBundle(tx.data)) return false;
    const again: Readonly<Record<string, unknown>> = { playedOn: day, ...(knownRead().known === null ? { knows: undefined } : {}) }; // what was forgotten since stays forgotten
    const data: SaveGameData = { ...tx.data, gameState: { ...tx.data.gameState, ...again } };
    if (!h.applyLoadedState(data, `Back on the morning of day ${day}. From here on everything is open again.`)) return false;
    h.adoptLoadedCampaign(data);
    forgetRecoveryCopy(session); copiedRef.current = null; // its first autosave is a new match's: the one that was finished has none any more
    setRevision(v => v + 1);
    return true;
  };

  const epochNow = host.epochRef.current;
  const status = recoveryStatusOf(session, host.enabled, epochNow);
  const coverage: RecoveryCoverage = host.enabled && gs.gameMode === 'game' ? recoveryCoverageOf(session, epochNow, `${epochNow}|${position}`, recoveryWriteAllowed(viewOf(host))) : 'none';
  return { card: host.enabled && card ? buildRecoveryCardView(card.card, card.now) : null, found: host.enabled && card ? card.card : null, now: card?.now ?? 0, status, coverage, resume, discard, playOn };
}

// ---- Self-tests (v99mr) ---------------------------------------------------------------------------------------------------
// V10.1 (SECTION 20BI): ---- W4A (final review, f2-02): no autosave line while the feature is off ----------------------------------------------------
/** The Save / Load dialog shows its autosave line only while Autosave & Resume is on (off = the V9.8 dialog; the switch is in Settings, New in V9.9). */
export function autosaveLineShown(status: { state?: unknown } | null | undefined): boolean {
  return Boolean(status) && status?.state !== 'off';
}

// ---- Package W4B1 (leftover 3) -----------------------------------------------------------------------------------------
/**
 * The match state a save holds besides the game state and the player, for V99MatchRecoveryHost.matchParts. The settings
 * and the "Don't ask me again" choices are part of it: a choice that changed only them (the guided-help level, a
 * confirmation switched off) moved nothing the autosave watched, so it was missing from the copy while the game said
 * the turn was covered.
 */
export function recoveryMatchParts(i: { aiPlayer: unknown; actorsById: unknown; teamsById: unknown; humanAutomations: unknown; gameSettings: unknown; dontAskAgain: unknown }): readonly unknown[] {
  return [i.aiPlayer, i.actorsById, i.teamsById, i.humanAutomations, i.gameSettings, i.dontAskAgain];
}

/**
 * True while a choice in a side panel has to wait for the player's turn: a live match the player plays in, and somebody
 * else is moving. (A choice made then would change the match during the rival's turn and would not be in the autosave
 * until the turn is back.) Never in a match the player only watches — there is no turn to wait for.
 */
export function matchChoiceWaitsForTurn(gameMode: unknown, selectedMode: unknown, humanTurn: boolean): boolean {
  return gameMode === 'game' && !isSpectatorMatch(selectedMode) && !humanTurn;
}


