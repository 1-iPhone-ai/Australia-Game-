// <imports> written by `npm run imports`: do not edit this block
import { type KernelSeat, type KernelState } from '../kernel/state';
import { kernelGoalValue } from '../kernel/play';
import { kernelExpect, kernelExpectNight, type KernelSpread } from '../kernel/expect';
import { MIND_STEADY, mindForage, type MindStyle } from './forage';
// </imports>
// What a match is heading for. The rest of the match is played once on averages (expect.ts) by two sensible players;
// the spread of the dice is added up on the way. That gives the lead to expect and how far off it may be, without a
// single random number: the same position always gets the same answer, and a better position never gets a worse one by chance.

export interface MindProjection {
  /** Each side's value on the match goal when the days are over. */
  readonly end: readonly [number, number];
  /** How far the difference may lie from that (one standard deviation). */
  readonly spread: number;
  /** The human's lead at the end of each day, today first. */
  readonly path: readonly number[];
}

/** Plays the match to its end on averages. `s` is used up (pass a copy). */
export function mindProject(s: KernelState, styles: readonly [MindStyle, MindStyle] = [MIND_STEADY, MIND_STEADY], first: KernelSeat = s.turn): MindProjection {
  const spread: KernelSpread = { v: [0, 0] }, path: number[] = [], goal = s.rules.goal;
  for (let seat = first as number; !s.over; seat = 0) {
    for (; seat < 2; seat++) for (let n = 0; n < 60; n++) {
      const move = mindForage(s, seat as KernelSeat, styles[seat]);
      if (move === null) break;
      kernelExpect(s, seat as KernelSeat, move, spread);
    }
    path.push(kernelGoalValue(s, 0, goal) - kernelGoalValue(s, 1, goal));
    if (s.day + 1 >= s.rules.totalDays) break;
    kernelExpectNight(s);
  }
  return { end: [kernelGoalValue(s, 0, goal), kernelGoalValue(s, 1, goal)], spread: Math.sqrt(spread.v[0] + spread.v[1]), path };
}

/** The chance that a normally distributed lead ends above zero. */
export function mindNormal(x: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989422804014327 * Math.exp(-x * x / 2);
  const tail = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return x >= 0 ? 1 - tail : tail;
}
