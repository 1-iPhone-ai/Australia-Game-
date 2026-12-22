// <imports> written by `npm run imports`: do not edit this block
import { kernelCopy, type KernelSeat, type KernelState } from '../kernel/state';
import { kernelGoalValue, type KernelMove } from '../kernel/play';
import { kernelExpect, kernelExpectNight, type KernelSpread } from '../kernel/expect';
import { MIND_STEADY, mindForage, type MindStyle } from './forage';
import { mindTour } from './tour';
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
}
/** The same for the days after today, added up: one entry per evening, from tonight (nothing yet) to the last. */
export interface MindLater { readonly gains: ReadonlyArray<readonly [number, number]>; readonly dice: ReadonlyArray<readonly [number, number]> }

/**
 * The ways to travel: a region is left when it offers less than this share of the best average elsewhere. Some soon move on,
 * some stay until little is left. A forecast averages them, because one detour more or less must not tip the numbers.
 */
const MIND_WAYS = [1, 0.85, 0.7, 0.55];

function mindDay(s: KernelState, seat: KernelSeat, next: () => KernelMove | null, spread: KernelSpread): void {
  for (let n = 0; n < 60; n++) { const move = next(); if (move === null) return; kernelExpect(s, seat, move, spread); }
}

/** Finishes today on averages: the player as the adviser says, the other side in the style of `foe`. `s` is used up (pass a copy). */
export function mindToday(s: KernelState, style: MindStyle = MIND_STEADY, foe: MindStyle = MIND_STEADY): MindToday {
  const goal = s.rules.goal, now = [kernelGoalValue(s, 0, goal), kernelGoalValue(s, 1, goal)], spread: KernelSpread = { v: [0, 0], strict: true };
  if (s.turn === 0) { mindDay(s, 0, () => mindTour(s, 0, style), spread); s.turn = 1; }
  const evening = kernelCopy(s);
  if (s.rules.duel) mindDay(s, 1, () => mindForage(s, 1, foe), spread);
  return { gain: [kernelGoalValue(s, 0, goal) - now[0], kernelGoalValue(s, 1, goal) - now[1]], dice: spread.v, evening };
}

/** Plays from the evening of today to the end of the match, in every way to travel, and averages what each side adds. */
export function mindLater(evening: KernelState, style: MindStyle = MIND_STEADY, foe: MindStyle = MIND_STEADY): MindLater {
  const goal = evening.rules.goal, seats: readonly KernelSeat[] = evening.rules.duel ? [0, 1] : [0], part = 1 / MIND_WAYS.length;
  const gains: Array<[number, number]> = [[0, 0]], dice: Array<[number, number]> = [[0, 0]];
  for (const way of MIND_WAYS) {
    const c = kernelCopy(evening), styles = [{ ...style, leave: style.leave * way }, { ...foe, leave: foe.leave * way }], spread: KernelSpread = { v: [0, 0] };
    if (seats.length > 1) mindDay(c, 1, () => mindForage(c, 1, styles[1]), { v: [0, 0] });
    const from = [kernelGoalValue(c, 0, goal), kernelGoalValue(c, 1, goal)];
    for (let day = 1; c.day + 1 < c.rules.totalDays; day++) {
      kernelExpectNight(c);
      for (const seat of seats) mindDay(c, seat, () => mindForage(c, seat, styles[seat]), spread);
      if (gains.length === day) { gains.push([0, 0]); dice.push([0, 0]); }
      for (const seat of seats) { gains[day][seat] += part * (kernelGoalValue(c, seat, goal) - from[seat]); dice[day][seat] += part * spread.v[seat]; }
    }
  }
  return { gains, dice };
}

/** The chance that a normally distributed number with mean `x` and spread 1 lies above zero. */
export function mindNormal(x: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989422804014327 * Math.exp(-x * x / 2);
  const tail = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return x >= 0 ? 1 - tail : tail;
}
