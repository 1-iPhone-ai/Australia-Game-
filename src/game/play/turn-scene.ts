// <imports> written by `npm run imports`: do not edit this block
import { type RivalTurnPace } from '../data/foundations-v99';
import { RIVAL_TURN_FAST_FACTOR, type RivalTurnWaitControl, type RivalTurnWaitKind } from '../rival/match-flow';
import { type KernelMove } from '../../kernel/play';
// </imports>

// ============================================================================
// SECTION 24N: THE RIVAL'S TURN AS A SHORT SCENE (V12.0)
// ============================================================================
// V11.0 waited the same fixed times after every step of the rival, eight seconds on an ordinary day and more on a busy one. On the map the turn is a scene
// of two to four seconds: what shows there (an attempt, a trip, a region backed) gets time to be seen, what only changes a purse or a bag goes by quickly,
// and all pauses of one turn share one budget, so a busy day is told faster, not longer. The rival decides the same at every pace: nothing here draws a number.

export const TURN_SCENE = {
  /** All pauses of a turn together, in milliseconds at the calm pace. */
  whole: 3200,
  /** Before the first move and after the last one. */
  begin: 250, end: 350,
  /** After a move that shows on the map, and after one that does not. */
  move: 800, small: 140,
  /** No pause takes more than this share of what is left: the pauses grow shorter and never use it up. */
  share: 0.4
} as const;
const TURN_SCENE_SMALL: ReadonlySet<KernelMove['t']> = new Set(['sell', 'buy', 'craft', 'work', 'borrow', 'repay', 'extra']);

export class TurnScene {
  private left = 0;
  private heard: KernelMove['t'] | null = null;
  /** The rival made this move. What the rulebook does not know (sabotage, the final of a tour) is not heard, and is something to see. */
  hear(move: KernelMove['t']): void { this.heard = move; }
  /** How long the map rests at this step, at the calm pace. */
  pause(kind: RivalTurnWaitKind): number {
    const { whole, begin, end, move, small, share } = TURN_SCENE, { heard } = this;
    if (kind === 'schedule') { this.left = whole - begin - end; this.heard = null; return begin; }
    if (kind !== 'settle') return kind === 'finalize' ? end : 0;
    const rest = Math.round(Math.min(heard !== null && TURN_SCENE_SMALL.has(heard) ? small : move, Math.max(0, this.left) * share));
    this.left -= rest; this.heard = null;
    return rest;
  }
}

/** The pause at the player's pace. */
export function turnScenePaced(rest: number, pace: RivalTurnPace): number { return pace === 'normal' ? rest : pace === 'fast' ? Math.round(rest * RIVAL_TURN_FAST_FACTOR) : 0; }
/** One wait of the rival's turn on the map: the pause, then until the match has settled (the older page's fixed times were long enough for that). */
export async function turnSceneWait(rest: number, control: RivalTurnWaitControl): Promise<void> {
  const ms = turnScenePaced(rest, control.pace());
  if (ms > 0) await control.sleep(ms);
  await control.settle();
}
