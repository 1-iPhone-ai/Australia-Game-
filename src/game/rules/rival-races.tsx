// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { AI_SAFETY_BUFFER, REGIONS } from '../data/regions-challenges-goods';
import { computeTravelCostCore, type RegionDeposits } from '../data/types';
import { AI_TUNING_LAB_DEFAULT_PLAN } from '../advice/ask-the-game';
import { getRegionControlSnapshot, getRequiredDepositToControl, REGION_MIN_CONTROL_STAKE } from '../assistants/command-center';
import { fmtMoney } from '../data/foundations-v99';
import { RIVAL_OWNER_KEY } from '../rival/match-flow';
// </imports>
// ============================================================================
// SECTION 20AZ: V10.0 RIVAL RACES — HEAD-TO-HEAD RACES FOR A PRIZE (new feature, off by default)
// ----------------------------------------------------------------------------
// Why: a match was two players playing solitaire side by side — nothing either side did changed what the other could
// do, and one action (a challenge) out-earned everything else, so travel, region control and selling rarely mattered.
// A race is a public, time-boxed objective both sides chase at once: the first to complete it takes the prize.
//   • Kinds: win a challenge in a named state; take control of a named region; set foot in two regions you have never
//     visited; win three challenges; grow your cash by a sum. Region, kind and numbers come from the match's seed and
//     the race's number (a private hash — no gameplay RNG stream is drawn, so switching races on changes no dice).
//   • One race at a time: the first opens on day 2, each runs for three days (never past the last day played), the
//     next opens the day after one ends. Progress is read from what the match already records (the challenge log,
//     region deposits, visited regions, cash) — nothing new is tracked per action.
//   • The rival races too: while a race is open its chooser favours the moves that advance it (and may stake a race
//     region even on a money goal). The prize is paid when the race is won; an unwon race simply closes.
// Gating: rivalRacesEnabled (match rule, default OFF, read with `=== true`), AI Opponent mode only. Off: nothing is
// built, shown, saved or paid, and the rival chooses exactly as it did.
// Persistence: gameState.rivalRaces (optional; missing = no race has run — every save made before V10.0).
// Suite v100rr (runV100RivalRacesSelfTests).
// ============================================================================

export type RivalRaceKind = 'region_challenge' | 'stake_region' | 'new_ground' | 'challenge_sprint' | 'cash_sprint';
export type RivalRaceSide = 'player' | 'rival';
export const RIVAL_RACE_KINDS: readonly RivalRaceKind[] = ['region_challenge', 'stake_region', 'new_ground', 'challenge_sprint', 'cash_sprint'];

/** Where one side stood when the race opened (progress is measured from here). */
export interface RivalRaceBaseline { challengesWon: number; visited: string[]; money: number }

export interface RivalRace {
  id: string;
  index: number;
  kind: RivalRaceKind;
  title: string;
  regionId: string | null;
  /** 1 for a region race; the count for a sprint or new ground; dollars for a cash race. */
  target: number;
  prize: number;
  openedDay: number;
  /** The last day the race can be won (inclusive). */
  closesDay: number;
  baseline: { player: RivalRaceBaseline; rival: RivalRaceBaseline };
}

export interface RivalRaceResult { id: string; kind: RivalRaceKind; title: string; winner: RivalRaceSide | null; prize: number; day: number }

export interface RivalRacesState {
  version: 1;
  /** How many races this match has opened. */
  nextIndex: number;
  /** The day the next race may open (when none is active). */
  nextOpenDay: number;
  active: RivalRace | null;
  /** Finished races, newest last (bounded). */
  results: RivalRaceResult[];
}

export const RIVAL_RACE_FIRST_DAY = 2;
/** A race runs on the day it opens and the two after it. */
export const RIVAL_RACE_DURATION_DAYS = 3;
export const RIVAL_RACE_RESULTS_CAP = 12;
export const RIVAL_RACE_NEW_GROUND_TARGET = 2;
export const RIVAL_RACE_SPRINT_TARGET = 3;
export const RIVAL_RACE_PRIZE_MIN = 300;
export const RIVAL_RACE_PRIZE_MAX = 6000;
export const RIVAL_RACE_CASH_MIN = 1500;
export const RIVAL_RACE_CASH_MAX = 20000;
const RIVAL_RACE_PRIZE_FACTOR: Readonly<Record<RivalRaceKind, number>> = { region_challenge: 1, stake_region: 1.3, new_ground: 1, challenge_sprint: 1.2, cash_sprint: 1 };
/** A region race pays at least this multiple of the cheaper fare there (plus the stake for a stake race). */
export const RIVAL_RACE_TRIP_PRIZE_FACTOR = 1.5;

export function createRivalRacesState(): RivalRacesState {
  return { version: 1, nextIndex: 0, nextOpenDay: RIVAL_RACE_FIRST_DAY, active: null, results: [] };
}

const rrIsRecord = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const rrInt = (v: unknown, d: number, min: number, max: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, Math.floor(v))) : d);
const rrIsKind = (v: unknown): v is RivalRaceKind => typeof v === 'string' && (RIVAL_RACE_KINDS as readonly string[]).includes(v);
const rrIsSide = (v: unknown): v is RivalRaceSide => v === 'player' || v === 'rival';
const rrRegion = (v: unknown): string | null => (typeof v === 'string' && Object.prototype.hasOwnProperty.call(REGIONS, v) ? v : null);
/** A region's name and how many challenges it lists, read without trusting REGIONS' loose typing. */
function rrRegionInfo(code: string | null): { name: string; challengeCount: number } | null {
  if (!code || !Object.prototype.hasOwnProperty.call(REGIONS, code)) return null;
  const r: unknown = REGIONS[code];
  if (!rrIsRecord(r)) return null;
  return { name: typeof r.name === 'string' ? r.name : code, challengeCount: Array.isArray(r.challenges) ? r.challenges.length : 0 };
}

function rrBaseline(raw: unknown): RivalRaceBaseline {
  const r = rrIsRecord(raw) ? raw : {};
  const visited = Array.isArray(r.visited) ? r.visited.filter((x): x is string => typeof x === 'string' && Object.prototype.hasOwnProperty.call(REGIONS, x)).slice(0, 32) : [];
  return { challengesWon: rrInt(r.challengesWon, 0, 0, 100000), visited: Array.from(new Set(visited)), money: typeof r.money === 'number' && Number.isFinite(r.money) ? Math.round(r.money) : 0 };
}

function rrRace(raw: unknown): RivalRace | null {
  if (!rrIsRecord(raw) || !rrIsKind(raw.kind)) return null;
  const kind = raw.kind;
  const regionId = rrRegion(raw.regionId);
  if ((kind === 'region_challenge' || kind === 'stake_region') && !regionId) return null;
  const openedDay = rrInt(raw.openedDay, 1, 1, 100000);
  const baseline = rrIsRecord(raw.baseline) ? raw.baseline : {};
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id.slice(0, 40) : `race_${rrInt(raw.index, 0, 0, 100000)}`,
    index: rrInt(raw.index, 0, 0, 100000),
    kind,
    title: typeof raw.title === 'string' ? raw.title.slice(0, 160) : '',
    regionId,
    target: Math.max(1, rrInt(raw.target, 1, 1, 10000000)),
    prize: rrInt(raw.prize, RIVAL_RACE_PRIZE_MIN, 0, RIVAL_RACE_PRIZE_MAX),
    openedDay,
    closesDay: Math.max(openedDay, rrInt(raw.closesDay, openedDay, 1, 100000)),
    baseline: { player: rrBaseline(baseline.player), rival: rrBaseline(baseline.rival) }
  };
}

/** Saves: absent before V10.0 (→ null). A malformed race is dropped; malformed results are skipped. */
export function sanitizeRivalRacesState(raw: unknown): RivalRacesState | null {
  if (!rrIsRecord(raw) || raw.version !== 1) return null;
  const results: RivalRaceResult[] = (Array.isArray(raw.results) ? raw.results : []).filter(rrIsRecord).filter(r => rrIsKind(r.kind)).slice(-RIVAL_RACE_RESULTS_CAP).map(r => ({
    id: typeof r.id === 'string' ? r.id.slice(0, 40) : 'race',
    kind: r.kind as RivalRaceKind,
    title: typeof r.title === 'string' ? r.title.slice(0, 160) : '',
    winner: rrIsSide(r.winner) ? r.winner : null,
    prize: rrInt(r.prize, 0, 0, RIVAL_RACE_PRIZE_MAX),
    day: rrInt(r.day, 1, 1, 100000)
  }));
  return {
    version: 1,
    nextIndex: rrInt(raw.nextIndex, 0, 0, 100000),
    nextOpenDay: rrInt(raw.nextOpenDay, RIVAL_RACE_FIRST_DAY, 1, 100000),
    active: rrRace(raw.active),
    results
  };
}

// ---- What a race reads ----------------------------------------------------------------------------------------------------
/** One side as the race sees it now. `debt` is what it owes on loans (a cash race counts cash net of it). */
export interface RivalRaceSideSnapshot { id: string; name: string; money: number; region: string; visited: readonly string[]; debt?: number }

/** Cash net of loans — what a cash race measures (borrowing is not "growing your cash"). */
export function rivalRaceNetCash(s: { money: number; debt?: number }): number {
  return Math.round((Number(s.money) || 0) - Math.max(0, Number(s.debt) || 0));
}

/** What an actor owes: every simple and advanced loan's outstanding amount. */
export function rivalRaceDebtOf(actor: unknown): number {
  if (!rrIsRecord(actor)) return 0;
  const sum = (list: unknown) => (Array.isArray(list) ? list.reduce((t: number, l: unknown) => t + (rrIsRecord(l) && typeof l.amount === 'number' && Number.isFinite(l.amount) ? Math.max(0, l.amount) : 0), 0) : 0);
  return Math.round(sum(actor.loans) + sum(actor.advancedLoans));
}

export interface RivalRaceInputs {
  day: number;
  /** The last day of the match that is played (matchLengthInDays). No race runs past it. */
  lastDay: number;
  /** The match's seed (resolveEffectiveMatchSeed): kinds, regions and numbers derive from it. */
  seed: number;
  player: RivalRaceSideSnapshot;
  rival: RivalRaceSideSnapshot;
  completions: ReadonlyArray<{ playerId?: unknown; region?: unknown; turn?: unknown }>;
  deposits: Readonly<Record<string, Readonly<Record<string, number>>>>;
  /** Whose turn it is: the side that just moved wins a tie (both sides cannot normally finish in the same turn). */
  turnSide: RivalRaceSide;
  /** False when the match refuses region deposits (negotiation mode): then no stake race is planned. Missing = true. */
  staking?: boolean;
}

/** A number in [0, 1) from the seed, the race number and a purpose — the same every time, and no RNG stream is drawn. */
export function rivalRaceHash(seed: number, index: number, salt: string): number {
  const text = `race:${Math.floor(Number(seed) || 0)}:${Math.floor(Number(index) || 0)}:${salt}`;
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}

const rrRoundTo = (n: number, step: number) => Math.round(n / step) * step;
const rrRegionName = (code: string | null) => rrRegionInfo(code)?.name || 'a region';

/** Challenges a side has won so far, all match (the challenge log; the player logs as 'player', the rival as 'ai'). */
export function rivalRaceChallengeCount(completions: RivalRaceInputs['completions'], actorId: string, fromDay: number, regionId: string | null = null): number {
  return completions.filter(c => c && c.playerId === actorId && Number(c.turn) >= fromDay && (regionId === null || c.region === regionId)).length;
}

/** The region's controller ('player', 'ai', a team id) or null. */
export function rivalRaceController(deposits: RivalRaceInputs['deposits'], regionId: string): string | null {
  return getRegionControlSnapshot({ ...(deposits[regionId] || {}) }).controllerId;
}

/**
 * The race to open as race number `index`, or null when fewer than two days are left to run one. Feasible kinds only:
 * a region race needs a region neither side stands in (a stake race: one nobody controls); new ground needs two
 * unvisited regions for each side. The previous race's kind is avoided when another one fits.
 */
export function planRivalRace(index: number, inputs: RivalRaceInputs, previousKind: RivalRaceKind | null = null): RivalRace | null {
  const day = Math.max(1, Math.floor(inputs.day));
  const closesDay = Math.min(day + RIVAL_RACE_DURATION_DAYS - 1, Math.floor(inputs.lastDay));
  if (closesDay - day < 1) return null;
  const codes = Object.keys(REGIONS).sort();
  const standing = new Set([inputs.player.region, inputs.rival.region]);
  const challengeRegions = codes.filter(c => !standing.has(c) && (rrRegionInfo(c)?.challengeCount || 0) > 0);
  const freeRegions = codes.filter(c => !standing.has(c) && rivalRaceController(inputs.deposits, c) === null);
  const unvisited = (s: RivalRaceSideSnapshot) => codes.filter(c => !s.visited.includes(c)).length;
  const feasible = RIVAL_RACE_KINDS.filter(kind => {
    if (kind === 'region_challenge') return challengeRegions.length > 0;
    if (kind === 'stake_region') return inputs.staking !== false && freeRegions.length > 0;
    if (kind === 'new_ground') return unvisited(inputs.player) >= RIVAL_RACE_NEW_GROUND_TARGET && unvisited(inputs.rival) >= RIVAL_RACE_NEW_GROUND_TARGET;
    return true;
  });
  const choices = feasible.length > 1 && previousKind ? feasible.filter(k => k !== previousKind) : feasible;
  const kind = choices[Math.min(choices.length - 1, Math.floor(rivalRaceHash(inputs.seed, index, 'kind') * choices.length))];
  const pickRegion = (list: string[]) => list[Math.min(list.length - 1, Math.floor(rivalRaceHash(inputs.seed, index, 'region') * list.length))] || null;
  const regionId = kind === 'region_challenge' ? pickRegion(challengeRegions) : kind === 'stake_region' ? pickRegion(freeRegions) : null;
  const richer = Math.max(Number(inputs.player.money) || 0, Number(inputs.rival.money) || 0);
  const average = ((Number(inputs.player.money) || 0) + (Number(inputs.rival.money) || 0)) / 2;
  // A region race must be worth the trip: at least 1.5× the cheaper side's fare there (plus a stake's price for a stake race).
  const fare = regionId ? Math.min(...[inputs.player.region, inputs.rival.region].map(from => computeTravelCostCore({ from, to: regionId }))) : 0;
  const tripFloor = regionId ? (fare + (kind === 'stake_region' ? REGION_MIN_CONTROL_STAKE : 0)) * RIVAL_RACE_TRIP_PRIZE_FACTOR : 0;
  const prize = Math.max(RIVAL_RACE_PRIZE_MIN, Math.min(RIVAL_RACE_PRIZE_MAX, rrRoundTo(Math.max(400, average * 0.15, tripFloor) * RIVAL_RACE_PRIZE_FACTOR[kind], 50)));
  const target = kind === 'new_ground' ? RIVAL_RACE_NEW_GROUND_TARGET
    : kind === 'challenge_sprint' ? RIVAL_RACE_SPRINT_TARGET
      : kind === 'cash_sprint' ? Math.max(RIVAL_RACE_CASH_MIN, Math.min(RIVAL_RACE_CASH_MAX, rrRoundTo(richer * 0.3, 500)))
        : 1;
  const title = kind === 'region_challenge' ? `First to win a challenge in ${rrRegionName(regionId)}`
    : kind === 'stake_region' ? `First to take control of ${rrRegionName(regionId)}`
      : kind === 'new_ground' ? `First to set foot in ${target} regions they have never visited`
        : kind === 'challenge_sprint' ? `First to win ${target} challenges`
          : `First to grow their cash by ${fmtMoney(target)} (loans not counted)`;
  const baseline = (s: RivalRaceSideSnapshot): RivalRaceBaseline => ({
    challengesWon: rivalRaceChallengeCount(inputs.completions, s.id, 1),
    visited: Array.from(new Set(s.visited.filter(c => Object.prototype.hasOwnProperty.call(REGIONS, c)))),
    money: rivalRaceNetCash(s)
  });
  return {
    id: `race_${index}`, index, kind, title, regionId, target, prize, openedDay: day, closesDay,
    baseline: { player: baseline(inputs.player), rival: baseline(inputs.rival) }
  };
}

/** How far one side has got in a race: `value` of `target`. */
export interface RivalRaceProgress { value: number; target: number; done: boolean }

export function rivalRaceProgress(race: RivalRace, side: RivalRaceSide, inputs: Pick<RivalRaceInputs, 'player' | 'rival' | 'completions' | 'deposits'>): RivalRaceProgress {
  const snap = side === 'player' ? inputs.player : inputs.rival;
  const base = race.baseline[side];
  let value = 0;
  if (race.kind === 'region_challenge') value = rivalRaceChallengeCount(inputs.completions, snap.id, race.openedDay, race.regionId) > 0 ? 1 : 0;
  else if (race.kind === 'stake_region') value = race.regionId && rivalRaceController(inputs.deposits, race.regionId) === snap.id ? 1 : 0;
  else if (race.kind === 'new_ground') value = snap.visited.filter(c => !base.visited.includes(c)).length;
  else if (race.kind === 'challenge_sprint') value = rivalRaceChallengeCount(inputs.completions, snap.id, race.openedDay);
  else value = Math.max(0, rivalRaceNetCash(snap) - base.money);
  return { value, target: race.target, done: value >= race.target };
}

export type RivalRaceEvent =
  | { kind: 'opened'; race: RivalRace }
  | { kind: 'won'; race: RivalRace; winner: RivalRaceSide }
  | { kind: 'closed'; race: RivalRace };

/**
 * One evaluation (pure): resolves the open race (a winner, or closed unwon after its last day), then opens the next one
 * when its day has come. Returns the same state object when nothing changed.
 */
export function stepRivalRaces(stateIn: RivalRacesState | null, inputs: RivalRaceInputs): { state: RivalRacesState; events: RivalRaceEvent[] } {
  const start = stateIn || createRivalRacesState();
  let state = start;
  const events: RivalRaceEvent[] = [];
  const day = Math.max(1, Math.floor(inputs.day));
  const active = state.active;
  if (active && day > active.closesDay) {
    // The race closed at the end of its last day: anything reached after it (overnight income on the next morning) is too late.
    state = { ...state, active: null, nextOpenDay: day, results: [...state.results, { id: active.id, kind: active.kind, title: active.title, winner: null, prize: active.prize, day: active.closesDay }].slice(-RIVAL_RACE_RESULTS_CAP) };
    events.push({ kind: 'closed', race: active });
  } else if (active) {
    const mine = rivalRaceProgress(active, 'player', inputs).done;
    const theirs = rivalRaceProgress(active, 'rival', inputs).done;
    if (mine || theirs) {
      const winner: RivalRaceSide = mine && theirs ? inputs.turnSide : mine ? 'player' : 'rival';
      state = { ...state, active: null, nextOpenDay: day + 1, results: [...state.results, { id: active.id, kind: active.kind, title: active.title, winner, prize: active.prize, day }].slice(-RIVAL_RACE_RESULTS_CAP) };
      events.push({ kind: 'won', race: active, winner });
    }
  }
  if (!state.active && day >= state.nextOpenDay) {
    const previous = state.results.length ? state.results[state.results.length - 1].kind : null;
    const race = planRivalRace(state.nextIndex, inputs, previous);
    if (race) {
      state = { ...state, active: race, nextIndex: state.nextIndex + 1 };
      events.push({ kind: 'opened', race });
    }
  }
  return { state: state === start && stateIn ? stateIn : state, events };
}

/** The line a race event is announced with. */
export function rivalRaceEventMessage(event: RivalRaceEvent, names: { player: string; rival: string }): string {
  if (event.kind === 'opened') return `🏁 Race on! ${event.race.title} — prize ${fmtMoney(event.race.prize)}, open until the end of day ${event.race.closesDay}. ${names.rival} is racing too.`;
  if (event.kind === 'won') return event.winner === 'player'
    ? `🏁 You won the race: ${event.race.title.replace(/^First to /, '')} — +${fmtMoney(event.race.prize)}!`
    : `🏁 ${names.rival} won the race: ${event.race.title.replace(/^First to /, '')} (+${fmtMoney(event.race.prize)} to them).`;
  return `🏁 Nobody finished the race in time: ${event.race.title.replace(/^First to /, '')}. The prize goes unclaimed.`;
}

/** A progress read-out for one side ("1/2", "+$600 of $1,500", "in control" / "not yet"). */
export function rivalRaceProgressText(race: RivalRace, p: RivalRaceProgress): string {
  if (race.kind === 'cash_sprint') return `+${fmtMoney(p.value)} of ${fmtMoney(p.target)}`;
  if (race.kind === 'region_challenge') return p.done ? 'done' : 'not yet';
  if (race.kind === 'stake_region') return p.done ? 'in control' : 'not yet';
  return `${Math.min(p.value, p.target)}/${p.target}`;
}

// ---- The rival races too ------------------------------------------------------------------------------------------------
export const RIVAL_RACE_TRAVEL_BOOST = 2;
export const RIVAL_RACE_CHALLENGE_BOOST = 1.6;
export const RIVAL_RACE_SPRINT_BOOST = 1.35;
export const RIVAL_RACE_CASH_BOOST = 1.15;
export const RIVAL_RACE_NEW_GROUND_BOOST = 1.8;

export interface RivalRaceChooserContext {
  race: RivalRace | null;
  /** False when region deposits are refused (negotiation mode): no stake is offered. Missing = true. */
  staking?: boolean;
  ownerKey: string;
  region: string;
  money: number;
  visited: readonly string[];
  deposits: RivalRaceInputs['deposits'];
}

/**
 * Reshapes the rival's candidates while a race is open: the moves that advance it score higher, and on a stake race
 * the rival standing in the race region is offered the stake that takes control (when it keeps its safety buffer).
 * No race (or a race it already holds) = the same array back, untouched.
 */
export function rivalRaceRefine<T extends { type?: unknown; data?: unknown; score: number }>(candidates: T[], ctx: RivalRaceChooserContext): T[] {
  const race = ctx.race;
  if (!race || !candidates.length) return candidates;
  const dataOf = (c: T): Record<string, unknown> => (rrIsRecord(c.data) ? c.data : {});
  const travelTo = (c: T) => (c.type === 'travel' ? String(dataOf(c).region || '') : '');
  const boost = (c: T, factor: number): T => ({ ...c, score: (Number(c.score) || 0) * factor });
  const top = candidates.reduce((best, c) => Math.max(best, Number(c.score) || 0), 0);
  // The trip to a race region: doubled, and — when the prize is worth more than the fare (plus a stake's price) — at
  // least as attractive as the best move it has, so the rival really sets off (a far region used to lose to any challenge).
  const raceTrip = (c: T, extraCost: number): T => {
    const fare = Math.max(0, Number(dataOf(c).cost) || 0);
    const doubled = (Number(c.score) || 0) * RIVAL_RACE_TRAVEL_BOOST;
    return { ...c, score: race.prize > fare + extraCost ? Math.max(doubled, top * 1.05 + 1) : doubled };
  };
  if (race.kind === 'region_challenge' && race.regionId) {
    return candidates.map(c => (travelTo(c) === race.regionId ? raceTrip(c, 0) : c.type === 'challenge' && ctx.region === race.regionId ? boost(c, RIVAL_RACE_CHALLENGE_BOOST) : c));
  }
  if (race.kind === 'stake_region' && race.regionId) {
    if (ctx.staking === false || rivalRaceController(ctx.deposits, race.regionId) === ctx.ownerKey) return candidates;
    if (ctx.region !== race.regionId) {
      const stakeThere: RegionDeposits = {};
      Object.keys(ctx.deposits).forEach(code => { stakeThere[code] = { ...ctx.deposits[code] }; });
      const stake = getRequiredDepositToControl(stakeThere, race.regionId, ctx.ownerKey);
      return candidates.map(c => (travelTo(c) === race.regionId ? raceTrip(c, Math.max(0, stake)) : c));
    }
    const deposits: RegionDeposits = {};
    Object.keys(ctx.deposits).forEach(code => { deposits[code] = { ...ctx.deposits[code] }; });
    const required = getRequiredDepositToControl(deposits, race.regionId, ctx.ownerKey);
    if (!(required > 0) || ctx.money - required < AI_SAFETY_BUFFER) return candidates;
    const claim = { type: 'region_deposit', description: `Deposit ${fmtMoney(required)} in ${rrRegionName(race.regionId)}`, data: { region: race.regionId, amount: required, reason: 'to win the race' }, score: top * 1.2 + 1, plan: AI_TUNING_LAB_DEFAULT_PLAN } as unknown as T;
    return [...candidates.filter(c => c.type !== 'region_deposit'), claim];
  }
  if (race.kind === 'new_ground') {
    // Trips to new places score higher; and — as a region race's trip — the best of them is lifted above every other move
    // when the prize still covers the fares left to pay (that trip's fare once per place still needed). A Hard or Expert
    // rival's challenges used to outscore any boosted trip, so it never contested these races.
    const fresh = (c: T) => { const r = travelTo(c); return Boolean(r) && !ctx.visited.includes(r); };
    const before = race.baseline.rival.visited;
    const remaining = Math.max(1, race.target - ctx.visited.filter(code => !before.includes(code)).length);
    const boosted = candidates.map(c => (fresh(c) ? boost(c, RIVAL_RACE_NEW_GROUND_BOOST) : c));
    let pick = -1;
    boosted.forEach((c, i) => {
      if (!fresh(c) || !(race.prize > Math.max(0, Number(dataOf(c).cost) || 0) * remaining)) return;
      if (pick < 0 || (Number(c.score) || 0) > (Number(boosted[pick].score) || 0)) pick = i;
    });
    return pick < 0 ? boosted : boosted.map((c, i) => (i === pick ? { ...c, score: Math.max(Number(c.score) || 0, top * 1.05 + 1) } : c));
  }
  if (race.kind === 'challenge_sprint') return candidates.map(c => (c.type === 'challenge' ? boost(c, RIVAL_RACE_SPRINT_BOOST) : c));
  return candidates.map(c => (c.type === 'challenge' || c.type === 'sell' ? boost(c, RIVAL_RACE_CASH_BOOST) : c));
}

/** Whether races run in this match: the setting, AI Opponent mode, a match in play. */
export function rivalRacesActive(settings: { rivalRacesEnabled?: unknown } | null | undefined, gameState: { selectedMode?: unknown; gameMode?: unknown } | null | undefined): boolean {
  return settings?.rivalRacesEnabled === true && gameState?.selectedMode === 'ai' && gameState?.gameMode === 'game';
}

/** Region deposits as the races read them (only whole, positive numbers). */
export function rivalRaceDeposits(raw: unknown): Record<string, Record<string, number>> {
  const out: Record<string, Record<string, number>> = {};
  if (!rrIsRecord(raw)) return out;
  Object.keys(raw).forEach(code => {
    const entry = raw[code];
    if (!rrIsRecord(entry)) return;
    const clean: Record<string, number> = {};
    Object.keys(entry).forEach(owner => { const v = entry[owner]; if (typeof v === 'number' && Number.isFinite(v) && v > 0) clean[owner] = v; });
    out[code] = clean;
  });
  return out;
}

/**
 * What the rival's chooser needs to race, read from the live match — or null when races are not running or no race is
 * open (then the chooser is untouched). `aiState` is the rival actor as makeAiDecision receives it.
 */
export function v100RivalRaceChooserContext(gameState: unknown, aiState: unknown, settings: { rivalRacesEnabled?: unknown; negotiationMode?: unknown } | null | undefined): RivalRaceChooserContext | null {
  if (!rrIsRecord(gameState) || !rivalRacesActive(settings, gameState)) return null;
  const races = sanitizeRivalRacesState(gameState.rivalRaces);
  if (!races || !races.active) return null;
  const ai = rrIsRecord(aiState) ? aiState : {};
  return {
    race: races.active,
    staking: settings?.negotiationMode !== true,
    ownerKey: RIVAL_OWNER_KEY,
    region: typeof ai.currentRegion === 'string' ? ai.currentRegion : '',
    money: typeof ai.money === 'number' && Number.isFinite(ai.money) ? ai.money : 0,
    visited: Array.isArray(ai.visitedRegions) ? ai.visitedRegions.filter((x): x is string => typeof x === 'string') : [],
    deposits: rivalRaceDeposits(gameState.regionDeposits)
  };
}

/** The debrief's line about the match's races ("Rival Races: you won 3 (+$2,400), Scientist AI won 1 (+$650), 1 went unclaimed."), or null when none finished. */
export function rivalRaceDebriefLine(raw: unknown, rivalName: string): string | null {
  const st = sanitizeRivalRacesState(raw);
  if (!st || !st.results.length) return null;
  const mine = st.results.filter(r => r.winner === 'player');
  const theirs = st.results.filter(r => r.winner === 'rival');
  const open = st.results.length - mine.length - theirs.length;
  const sum = (list: RivalRaceResult[]) => fmtMoney(list.reduce((t, r) => t + r.prize, 0));
  const parts = [`you won ${mine.length}${mine.length ? ` (+${sum(mine)})` : ''}`, `${rivalName || 'the rival'} won ${theirs.length}${theirs.length ? ` (+${sum(theirs)})` : ''}`];
  if (open > 0) parts.push(`${open} went unclaimed`);
  return `Rival Races: ${parts.join(', ')}.`;
}

/**
 * One line on how to take part, in the words the screen uses (the region panel's "Deposit Money", challenges, trips).
 * The Recommended Action does not weigh races, so the card says what counts.
 */
export function rivalRaceHowTo(race: RivalRace): string {
  const where = rrRegionName(race.regionId);
  if (race.kind === 'region_challenge') return `How: travel to ${where} and win any challenge there.`;
  if (race.kind === 'stake_region') return `How: in ${where}, use Deposit Money in the region panel. The highest total controls it.`;
  if (race.kind === 'new_ground') return 'How: travel to regions you had not visited when the race opened. Each one counts once.';
  if (race.kind === 'challenge_sprint') return 'How: win challenges in any region. Only wins count.';
  return 'How: grow your cash. Winnings and sales count, spending lowers it, and loans are not counted.';
}

// ---- The card ---------------------------------------------------------------------------------------------------------------
export interface RivalRaceCardView {
  race: RivalRace | null;
  you: RivalRaceProgress | null;
  them: RivalRaceProgress | null;
  rivalName: string;
  day: number;
  last: RivalRaceResult | null;
  nextOpenDay: number;
  lastDay: number;
}

export function buildRivalRaceCardView(state: RivalRacesState | null, inputs: RivalRaceInputs): RivalRaceCardView {
  const st = state || createRivalRacesState();
  const race = st.active;
  return {
    race,
    you: race ? rivalRaceProgress(race, 'player', inputs) : null,
    them: race ? rivalRaceProgress(race, 'rival', inputs) : null,
    rivalName: inputs.rival.name || 'Rival',
    day: inputs.day,
    last: st.results.length ? st.results[st.results.length - 1] : null,
    nextOpenDay: st.nextOpenDay,
    lastDay: inputs.lastDay
  };
}

export function RivalRaceCard({ view, theme }: { view: RivalRaceCardView; theme: { card: string; border: string } }): React.ReactElement | null {
  const { race } = view;
  if (!race) {
    if (!view.last && view.nextOpenDay > view.lastDay) return null;
    const lastLine = view.last
      ? (view.last.winner === 'player' ? `Last race: you won ${fmtMoney(view.last.prize)}.` : view.last.winner === 'rival' ? `Last race: ${view.rivalName} won it.` : 'Last race: nobody finished in time.')
      : null;
    const next = view.nextOpenDay <= view.lastDay ? (view.nextOpenDay <= view.day ? 'The next race opens shortly.' : `The next race opens on day ${view.nextOpenDay}.`) : 'No more races this match.';
    return (
      <section className={`${theme.card} ${theme.border} border rounded-xl px-4 py-2 text-xs opacity-90`} aria-label="Rival races" data-testid="v100-race-idle">
        🏁 {lastLine ? `${lastLine} ` : ''}{next}
      </section>
    );
  }
  const left = Math.max(0, race.closesDay - view.day);
  const when = left === 0 ? 'closes at the end of today' : `closes at the end of day ${race.closesDay} (${left} more day${left === 1 ? '' : 's'})`;
  const you = view.you ? rivalRaceProgressText(race, view.you) : '—';
  const them = view.them ? rivalRaceProgressText(race, view.them) : '—';
  return (
    <section className={`${theme.card} border-2 border-amber-500/70 rounded-xl px-4 py-3 space-y-1`} aria-label="Rival race" data-testid="v100-race">
      {/* The prize sits beside the title, on the left: the top-right corner is where notifications land. */}
      <div className="text-[11px] font-bold uppercase tracking-wider opacity-80">🏁 Rival race · {when}</div>
      <div className="font-bold">{race.title} <span className="text-amber-500 font-extrabold whitespace-nowrap">· Prize {fmtMoney(race.prize)}</span></div>
      <div className="text-xs opacity-80" data-testid="v100-race-how">{rivalRaceHowTo(race)}</div>
      <div className="text-xs flex flex-wrap gap-x-4 gap-y-1" data-testid="v100-race-progress">
        <span><span className="font-semibold">You:</span> {you}</span>
        <span><span className="font-semibold">{view.rivalName}:</span> {them}</span>
      </div>
    </section>
  );
}

// ---- Self-tests (v100fx: SECTION 20AY, v100rr: SECTION 20AZ) ------------------------------------------------------------------

