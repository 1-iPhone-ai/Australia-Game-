// <imports> written by `npm run imports`: do not edit this block
import { type RngStreamName } from '../game/data/types';
import { type GameplayRngRegistry } from '../game/core/helpers';
import { type KernelDice, type KernelRoll } from './play';
// </imports>
// Dice. The live match rolls the match's own streams; a forecast rolls dice of its own, so looking ahead can neither
// see nor change what the match will roll.

/** Which stream of the match each roll uses. The rival's luck has its own stream, so how long it thinks never changes what happens to it. */
export const KERNEL_STREAMS: readonly [Readonly<Record<KernelRoll, RngStreamName>>, Readonly<Record<KernelRoll, RngStreamName>>] = [
  { attempt: 'Combat', find: 'Mining', craft: 'Crafting', free: 'Mastery', market: 'Markets', sky: 'RandomEvents', loan: 'Replay' },
  { attempt: 'RivalLuck', find: 'RivalLuck', craft: 'RivalLuck', free: 'Mastery', market: 'Markets', sky: 'RandomEvents', loan: 'Replay' }
];

/** The dice of a real match (or of a replay, which passes a registry rebuilt from the match seed). */
export const kernelMatchDice = (registry: Pick<GameplayRngRegistry, 'draw'>): KernelDice => (roll, seat) => registry.draw(KERNEL_STREAMS[seat][roll]);

/** Mixes whole numbers into a well-spread 32-bit number. */
export function kernelMix(a: number, b: number, c: number, d: number): number {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13) ^ b, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 16) ^ c, 0x27d4eb2f);
  h = Math.imul(h ^ (h >>> 15) ^ d, 0x165667b1);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Dice for playing ahead. Two plans compared in the same `future` meet the same weather and the same luck: the dice of a
 * day, a side and an action depend only on those numbers, not on how many dice were rolled before.
 */
export class KernelFutureDice {
  private state = 0;
  constructor(private readonly seed: number, private future = 0) {}
  /** Starts another imagined future. */
  open(future: number): void { this.future = future; this.at(0, 0, 0); }
  /** Moves to the dice of one action (`slot`) of one side on one day; the night uses side 2. */
  at(day: number, side: number, slot: number): void { this.state = kernelMix(this.seed, this.future, day, side * 64 + slot); }
  readonly roll: KernelDice = () => {
    this.state = (this.state + 0x6d2b79f5) | 0;
    let x = this.state;
    x = Math.imul(x ^ (x >>> 15), 1 | x);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
