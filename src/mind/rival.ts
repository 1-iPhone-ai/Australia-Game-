// <imports> written by `npm run imports`: do not edit this block
import { type KernelSeat, type KernelState } from '../kernel/state';
import { type KernelMove } from '../kernel/play';
import { MIND_STEADY, mindAgain, mindBorrow, mindForage, mindRepay, type MindStyle } from './forage';
import { MIND_REACH, MIND_SOLITARY, mindOneStep, type MindReach } from './contend';
import { type MindLevel } from './forecast';
// </imports>
// The rival under contested rules. Its level says how far it sees, never what it knows: every level reads the same public
// facts as the player and plays by the same rules. Only the easy one slips.

interface MindRivalLevel {
  /** one = weighs the next move alone; far = counts what waits elsewhere, move by move, to the end of the match. */
  readonly sees: 'one' | 'far';
  readonly style: MindStyle;
  readonly reach: MindReach;
  /** Keeps out of the regions the other side holds or is about to hold. */
  readonly shy: boolean;
}
export const MIND_RIVALS: Readonly<Record<MindLevel, MindRivalLevel>> = {
  easy: { sees: 'one', style: { ...MIND_STEADY, nerve: 0.5, low: 0.08, high: 0.3, extra: 0, blur: 0.6 }, reach: MIND_SOLITARY, shy: true },
  medium: { sees: 'one', style: MIND_STEADY, reach: MIND_SOLITARY, shy: false },
  hard: { sees: 'far', style: MIND_STEADY, reach: MIND_SOLITARY, shy: false },
  expert: { sees: 'far', style: MIND_STEADY, reach: MIND_REACH, shy: false }
};

/** The rival's next move, or null to end its turn. `noise` (0 to 1 random numbers) is only asked for by a level that slips. */
export function mindRival(s: KernelState, seat: KernelSeat, level: MindLevel, noise: () => number): KernelMove | null {
  const { sees, style, reach, shy } = MIND_RIVALS[level], side = s.sides[seat], other = s.sides[seat === 0 ? 1 : 0], again = mindAgain(s, seat);
  if (again) return again;
  if (sees === 'far') return mindForage(s, seat, style, style.blur > 0 ? noise : undefined, reach);
  const owed = mindRepay(s, seat) ?? mindBorrow(s, seat);
  return owed ?? mindOneStep(s, seat, style, style.blur > 0 ? noise : undefined, shy ? r => other.influence[r] <= side.influence[r] : undefined);
}
