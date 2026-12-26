// <imports> written by `npm run imports`: do not edit this block
import { kernelCopy, type KernelSeat, type KernelState } from '../kernel/state';
import { kernelGoalValue, type KernelMove } from '../kernel/play';
import { kernelLandPay } from '../kernel/night';
import { kernelExpect, kernelExpectNight, type KernelSpread } from '../kernel/expect';
import { mindLooksAhead } from './ground';
import { MIND_STEADY, mindForage, type MindStyle } from './forage';
import { MIND_SOLITARY } from './contend';
import { mindTour } from './tour';
import { MIND_FAR, mindLook } from './plan';
// </imports>
// What a match is heading for. The rest of the match is played on averages (expect.ts) by sensible players, and the
// spread of the dice is added up on the way. Not one random number is drawn: the same position always gets the same answer.
// How well these two people really play is forecast.ts's business.

/** What the rest of today brings. */
export interface MindToday {
  /** What each side adds to its value on the match goal, and how far the dice may carry it from that (a variance, in the same unit). */
  readonly gain: readonly [number, number];
  readonly dice: readonly [number, number];
  /** The match when the player's own turn is over. */
  readonly evening: KernelState;
  /** And when the other side has finished the day too: on a contested map in every way to travel, by the older rules in one. */
  readonly dusks: readonly KernelState[];
  /** What the player's day goes on with (mindOwnDay). */
  readonly first: KernelMove | null;
  /** The very next move of this plan: selling, loans and second tries count here, too. */
  readonly next: KernelMove | null;
}
/** The same for the days after today, added up: one entry per evening, from tonight (nothing yet) to the last. `owned` = the businesses each side has bought by the end (one bit per region), where they can be bought. */
export interface MindLater { readonly gains: ReadonlyArray<readonly [number, number]>; readonly dice: ReadonlyArray<readonly [number, number]>; readonly owned?: readonly [number, number] }

/**
 * The ways to travel: a region is left when it offers less than this share of the best average elsewhere. Some soon move on,
 * some stay until little is left. A forecast averages them, because one detour more or less must not tip the numbers.
 */
const MIND_WAYS = [1, 0.85, 0.7, 0.55];

/** How soft the count of regions held by influence is: at once, and more for every evening until it is made. */
const MIND_FIRM = { haze: 0.35, drift: 0.12 };
/**
 * What a side has on the goal of the match `evenings` from now. A region held by influence is counted by how firmly it is held:
 * a lead that is just enough may be gone by then, and one that is just short may do.
 */
export function mindValue(s: KernelState, seat: KernelSeat, evenings: number): number {
  const c = s.rules.contest;
  if (s.rules.goal !== 'regions' || !c || c.lead <= 0) return kernelGoalValue(s, seat, s.rules.goal);
  const mine = s.sides[seat].influence, theirs = s.sides[seat === 0 ? 1 : 0].influence, width = MIND_FIRM.haze + MIND_FIRM.drift * Math.sqrt(evenings);
  let held = 0;
  for (let r = 0; r < s.rules.tables.regions.length; r++) held += 1 / (1 + Math.exp((c.lead - 0.5 - mine[r] + theirs[r]) / width));
  return held;
}

/** The rest of the match as both sides play it. */
export interface MindCourse { readonly today: MindToday; readonly later: MindLater }

/** Selling, loans, one more action and a second try prepare or repeat something: they are nobody's first idea of the day. */
export const mindAside = (move: KernelMove): boolean => move.t === 'sell' || move.t === 'repay' || move.t === 'borrow' || move.t === 'extra' || (move.t === 'challenge' && move.retry === true);
/** One side's day. Gives its first idea back. */
function mindDay(s: KernelState, seat: KernelSeat, next: () => KernelMove | null, spread: KernelSpread, made?: (move: KernelMove) => void): KernelMove | null {
  let first: KernelMove | null = null;
  for (let n = 0; n < 60; n++) { const move = next(); if (move === null) break; if (first === null && !mindAside(move)) first = move; made?.(move); kernelExpect(s, seat, move, spread); }
  return first;
}
/** The steady player of a forecast. On a contested map it counts what the land pays, but does not try to read the other side's mind: that would cost six times as long. */
export const mindSteadily = (s: KernelState, seat: KernelSeat, style?: MindStyle): KernelMove | null => mindForage(s, seat, style, undefined, MIND_SOLITARY);

/** What regions and businesses bring in the very last night still counts, so a forecast that reaches the last evening takes it along. */
export function mindLastNight(s: KernelState): void {
  if (s.rules.contest && s.day + 1 >= s.rules.totalDays) kernelLandPay(s).forEach((pay, seat) => { s.sides[seat].cash += pay; });
}

/**
 * Finishes the player's own day on averages, as the adviser of this match says. Where it looks ahead (mindLooksAhead),
 * its next move comes first, and then the day goes on as it expects it to when it weighs that move. Another way to play (`style`) is
 * played as it is described. Gives the first idea of the day back (mindAside), null when there was none; `made` hears of every move.
 */
export function mindOwnDay(s: KernelState, style: MindStyle = MIND_STEADY, spread: KernelSpread = { v: [0, 0], strict: true }, made?: (move: KernelMove) => void): KernelMove | null {
  if (style !== MIND_STEADY || !mindLooksAhead(s)) return mindDay(s, 0, () => (s.rules.contest ? mindForage(s, 0, style) : mindTour(s, 0, style)), spread, made);
  let first: KernelMove | null = null;
  for (let n = 0; n < 30; n++) { // selling and loans are no real choice: they come before it
    const move = mindLook(s, 0, MIND_FAR, style); if (move === null) return first;
    if (!mindAside(move)) first = move;
    made?.(move); kernelExpect(s, 0, move, spread); if (move.t !== 'sell' && move.t !== 'repay' && move.t !== 'borrow') break;
  }
  const rest = mindDay(s, 0, () => mindSteadily(s, 0, style), spread, made);
  return first ?? rest;
}

/** Finishes today on averages: the player as the adviser says, the other side in the style of `foe`. `s` is used up (pass a copy). */
export function mindToday(s: KernelState, style: MindStyle = MIND_STEADY, foe: MindStyle = MIND_STEADY): MindToday {
  const goal = s.rules.goal, now = [kernelGoalValue(s, 0, goal), kernelGoalValue(s, 1, goal)], spread: KernelSpread = { v: [0, 0], strict: true };
  let next: KernelMove | null = null;
  const first = s.turn === 0 ? mindOwnDay(s, style, spread, move => { next ??= move; }) : null; s.turn = 1;
  // On a contested map every move of the player can send the other side somewhere else today, so its ways are averaged from tonight on.
  const ways = s.rules.contest && s.rules.duel ? MIND_WAYS : [1], part = 1 / ways.length, gain: [number, number] = [-now[0], -now[1]], dice: [number, number] = [spread.v[0], 0];
  const dusks = ways.map(way => {
    const c = kernelCopy(s), own: KernelSpread = { v: [0, 0], strict: true };
    if (s.rules.duel) mindDay(c, 1, () => mindSteadily(c, 1, { ...foe, leave: foe.leave * way }), own);
    mindLastNight(c);
    gain[0] += part * mindValue(c, 0, 1); gain[1] += part * mindValue(c, 1, 1); dice[1] += part * own.v[1];
    return c;
  });
  return { gain, dice, evening: s, dusks, first, next };
}

/** Plays from the end of today to the end of the match, in every way to travel, and averages what each side adds. */
export function mindLater({ evening, dusks }: MindToday, style: MindStyle = MIND_STEADY, foe: MindStyle = MIND_STEADY): MindLater {
  const seats: readonly KernelSeat[] = evening.rules.duel ? [0, 1] : [0], part = 1 / MIND_WAYS.length;
  const gains: Array<[number, number]> = [[0, 0]], dice: Array<[number, number]> = [[0, 0]];
  let owned: MindLater['owned'];
  for (const [i, way] of MIND_WAYS.entries()) {
    const done = dusks.length > 1, c = kernelCopy(done ? dusks[i] : evening), styles = [{ ...style, leave: style.leave * way }, { ...foe, leave: foe.leave * way }], spread: KernelSpread = { v: [0, 0] };
    if (seats.length > 1 && !done) mindDay(c, 1, () => mindSteadily(c, 1, styles[1]), { v: [0, 0] });
    const from = [mindValue(c, 0, 1), mindValue(c, 1, 1)];
    for (let day = 1; c.day + 1 < c.rules.totalDays; day++) {
      kernelExpectNight(c);
      for (const seat of seats) mindDay(c, seat, () => mindSteadily(c, seat, styles[seat]), spread);
      mindLastNight(c);
      if (gains.length === day) { gains.push([0, 0]); dice.push([0, 0]); }
      for (const seat of seats) { gains[day][seat] += part * (mindValue(c, seat, day + 1) - from[seat]); dice[day][seat] += part * spread.v[seat]; }
    }
    if (i === 0 && c.rules.assets) owned = [c.sides[0].assets ?? 0, c.sides[1].assets ?? 0];
  }
  return { gains, dice, ...(owned ? { owned } : {}) };
}

/** The rest of the match from a position on (`s` is not changed). */
export function mindCourse(s: KernelState, style: MindStyle = MIND_STEADY, foe: MindStyle = MIND_STEADY): MindCourse {
  const today = mindToday(kernelCopy(s), style, foe);
  return { today, later: mindLater(today, style, foe) };
}

/** The chance that a normally distributed number with mean `x` and spread 1 lies above zero. */
export function mindNormal(x: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989422804014327 * Math.exp(-x * x / 2);
  const tail = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return x >= 0 ? 1 - tail : tail;
}
