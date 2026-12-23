// <imports> written by `npm run imports`: do not edit this block
import { kernelCopy, type KernelState } from '../kernel/state';
import { kernelGoalValue, type KernelMove, kernelMoveCost } from '../kernel/play';
import { kernelExpect, type KernelSpread } from '../kernel/expect';
import { mindOwnDay } from './outlook';
// </imports>
// How much of the adviser's day somebody makes in a match for points. Every finished day of the player is compared with the day
// the adviser would have had from the same morning, both on averages: the player's own moves are carried out on a copy of the
// morning, without dice. So two or three days tell a player who hurries from one good site to the next from one who takes what
// is near, although each single move of both may look sensible (judge.ts sees only single moves).

const mindMeasure = (s: KernelState): number => kernelGoalValue(s, 0, 'challenges');

export class MindPace {
  /** What the finished days brought on averages, and what the adviser's would have brought. */
  made = 0;
  best = 0;
  private day: KernelState | null = null;
  private readonly spread: KernelSpread = { v: [0, 0], strict: true };
  private morning = 0;
  private plan = 0;

  clear(): void { this.made = this.best = 0; this.day = null; }
  /** Later days say more: everything so far counts a little less. */
  fade(share: number): void { this.made *= share; this.best *= share; }

  /** A day begins (`s` is not changed). */
  dawn(s: KernelState): void {
    this.day = null;
    if (s.over || s.turn !== 0) return;
    const plan = kernelCopy(s); mindOwnDay(plan);
    this.day = kernelCopy(s); this.morning = mindMeasure(s); this.plan = mindMeasure(plan) - this.morning;
  }

  /** The player has made this move. A second try is part of the first one: on averages both have been counted. */
  weigh(move: KernelMove): void {
    if (!this.day || (move.t === 'challenge' && move.retry)) return;
    const side = this.day.sides[0];
    side.cash = Math.max(side.cash, kernelMoveCost(this.day, 0, move)); // the real match may have had more money, for example after a lucky win
    kernelExpect(this.day, 0, move, this.spread);
  }

  /** The player has ended the day. */
  dusk(): void {
    if (!this.day) return;
    this.made += mindMeasure(this.day) - this.morning; this.best += this.plan;
    this.day = null;
  }
}
