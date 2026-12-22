// <imports> written by `npm run imports`: do not edit this block
import { type CanonicalGameState, type GameAction } from '../data/types';
import { globalRngRegistry } from '../core/helpers';
import { v99StampGrandTourWin } from '../advice/trustworthy-advice';
import { isKernelMatch } from '../data/foundations-v113';
import { kernelRecord } from '../../kernel/tables';
import { kernelCopy, kernelRead, type KernelSeat, type KernelSource, type KernelState } from '../../kernel/state';
import { kernelActionsLeft, type KernelDice, kernelEndTurn, type KernelMove, type KernelOutcome, kernelPlay } from '../../kernel/play';
import { kernelNight } from '../../kernel/night';
import { KernelFutureDice, kernelMix } from '../../kernel/dice';
import { kernelMatchPatch, kernelSidePatch } from '../../kernel/live';
import { kernelPrint } from '../../kernel/journal';
import { kernelMovesFor } from './kernel-match';
// </imports>
// ============================================================================
// V11.3 THE SHARED RULEBOOK INSIDE THE OLDER ENGINE
// ============================================================================
// reduceGameAction works on a copy of the whole match: previews, the LAB and the trial runs of the assistants use it. It
// had its own version of the core rules (no level-ups, no goods on arrival, no closed challenges). In a match on the
// shared rulebook its core moves are the rulebook's; every optional system keeps its own case there.
// ============================================================================

/** Which seat an actor of a one-player match has, or null. */
function kernelSeatOf(actorId: string, player: Readonly<Record<string, unknown>>, ai: Readonly<Record<string, unknown>>): KernelSeat | null {
  return actorId === 'player' || actorId === player.id ? 0 : actorId === 'ai' || actorId === ai.id ? 1 : null;
}

/** Writes changed fields into every copy the canonical state keeps of an actor. */
function kernelWriteActor(next: CanonicalGameState, seat: KernelSeat, id: unknown, patch: Readonly<Record<string, unknown>>, actor?: unknown): void {
  if (Object.keys(patch).length === 0) return;
  const everyone = (next.actorsById || {}) as Record<string, unknown>;
  const copies = new Set<unknown>([actor, seat === 0 ? next.player : next.aiPlayer, everyone[seat === 0 ? 'player' : 'ai'], ...Object.values(everyone).filter(a => id !== undefined && kernelRecord(a).id === id)]);
  copies.forEach(copy => { if (copy && typeof copy === 'object') Object.assign(copy, patch); });
}

/**
 * Dice of its own for a move that is only tried out. They come from the match's seed and from everything that lies on the
 * table: trying a move twice gives the same answer, and the dice the match will really roll are neither seen nor used.
 */
function kernelTrialDice(s: KernelState, seat: KernelSeat): KernelDice {
  const print = kernelPrint(s), part = (from: number, to?: number): number => parseInt(print.slice(from, to), 36);
  const dice = new KernelFutureDice(kernelMix(globalRngRegistry.masterSeed, part(0, 6), part(-6), 0));
  dice.at(s.day, seat, 0);
  return dice.roll;
}

/** What an order of the older engine says about its move, under the names the rulebook looks for. */
const kernelOrder = (given: Readonly<Record<string, unknown>>, action: { readonly targetRegion?: unknown; readonly item?: unknown; readonly price?: unknown; readonly investmentAmount?: unknown }): Record<string, unknown> => ({
  ...given, region: action.targetRegion || given.region, resource: given.resource || given.item || action.item, wager: given.wager ?? action.price,
  amount: action.investmentAmount ?? given.amount ?? action.price, recipeId: given.recipeId || action.item
});

/** Plays moves on `s` with trial dice, up to the first one that is refused, and returns the last one played. An outcome that was `decided` outside is taken as it is. */
function kernelTryMoves(s: KernelState, seat: KernelSeat, moves: readonly KernelMove[], decided: boolean | null, gained: number[] = []): KernelOutcome | null {
  const rolled = kernelTrialDice(s, seat), dice: KernelDice = decided === null ? rolled : (roll, side) => (roll === 'attempt' ? (decided ? 0 : 0.999999) : roll === 'free' ? 0.999999 : rolled(roll, side));
  let played: KernelOutcome | null = null;
  for (const move of moves) {
    const out = kernelPlay(s, seat, move, dice);
    if (!out.ok) break;
    played = out;
    gained.push(...(out.gained ?? []));
  }
  return played;
}

/** What one side has, in the words the older advisers compare. */
export interface KernelGlance {
  readonly cash: number; readonly actions: number; readonly region: string; readonly carried: number;
  readonly goods: Readonly<Record<string, number>>; readonly stakes: Readonly<Record<string, number>>;
}
function kernelGlance(s: KernelState, seat: KernelSeat): KernelGlance {
  const t = s.rules.tables, side = s.sides[seat], named = (names: readonly string[], count: (i: number) => number): Record<string, number> => Object.fromEntries(names.map((name, i) => [name, count(i)] as const).filter(([, n]) => n !== 0));
  return { cash: side.cash, actions: kernelActionsLeft(s, seat), region: t.regions[side.region] ?? '', carried: side.held, goods: named(t.goods, i => side.goods[i]), stakes: named(t.regions, i => s.stakes[seat * t.regions.length + i]) };
}

export interface KernelTrial { readonly actionType: string; readonly parameters?: Readonly<Record<string, unknown>>; readonly targetId?: string; readonly costEstimate?: number }
/**
 * What moves would do, one after the other, tried on the rulebook's own small copy: nothing of the match is copied or
 * touched. The same answer as reduceGameAction gives, without its work. Null = not for the rulebook (an older match, a team
 * match, an optional system): the older engine has to try it.
 */
export function kernelTry(live: KernelSource, actorId: string, steps: readonly KernelTrial[], decided: boolean | null): { readonly before: KernelGlance; readonly after: KernelGlance } | null {
  if (!isKernelMatch(live.gameState)) return null;
  const seat = kernelSeatOf(actorId, kernelRecord(live.player), kernelRecord(live.ai));
  if (seat === null) return null;
  const s = kernelRead(live), before = kernelGlance(s, seat);
  for (const { actionType, parameters: given = {}, targetId, costEstimate } of steps) {
    const cost = given.cost || costEstimate, to = given.region || given.targetRegion || given.destinationRegion || given.destination || targetId;
    const moves = kernelMovesFor(s, seat, actionType, kernelOrder(given, { targetRegion: to, item: given.item || given.resource || targetId, price: given.price || cost, investmentAmount: given.investmentAmount || cost }));
    if (!moves) return null;
    kernelTryMoves(s, seat, moves, decided);
  }
  return { before, after: kernelGlance(s, seat) };
}

/**
 * Plays an action on `next`, the engine's own copy, which is changed in place. True = played, false = refused, null = not
 * for the rulebook (an older match, a team match, an optional system): the engine's own case goes on.
 */
export function kernelReduce(next: CanonicalGameState, startedFrom: unknown, action: GameAction, actor: unknown, actorId: string, settings: unknown): boolean | null {
  const world = kernelRecord(next.gameState);
  if (!actor || !isKernelMatch(world)) return null;
  const mine = kernelRecord(next.player), theirs = kernelRecord(next.aiPlayer), seat = kernelSeatOf(actorId, mine, theirs), me = kernelRecord(actor);
  if (seat === null) return null;
  const live: KernelSource = { gameState: world, player: seat === 0 ? me : mine, ai: seat === 1 ? me : theirs, settings }, before = kernelRead(live), given = kernelRecord(action.parameters);
  const moves = kernelMovesFor(before, seat, String(action.type), kernelOrder(given, action));
  if (!moves) return null;
  const after = kernelCopy(before), gained: number[] = [], played = kernelTryMoves(after, seat, moves, typeof given.isWin === 'boolean' && given.resolveRoll !== true ? given.isWin : null, gained);
  if (!played) return false;
  const t = after.rules.tables, other: KernelSeat = seat === 0 ? 1 : 0;
  kernelWriteActor(next, seat, me.id, kernelSidePatch(me, before.sides[seat], after.sides[seat], t, gained), actor);
  kernelWriteActor(next, other, kernelRecord(seat === 0 ? theirs : mine).id, kernelSidePatch(seat === 0 ? theirs : mine, before.sides[other], after.sides[other], t));
  const match = kernelMatchPatch(world, before, after);
  Object.assign(world, match);
  Object.assign(next, match);
  if (played.move.t === 'challenge' && played.won) v99StampGrandTourWin(next, startedFrom, me, t.sites[played.move.site].name);
  return true;
}

/**
 * The end of a side's turn in a match without a screen, and the night after the second one. The state is the caller's own
 * and is changed in place. Nothing happens in an older match: its day is the caller's to turn.
 */
export function kernelReduceTurnEnd(state: CanonicalGameState, seat: KernelSeat, settings: unknown): void {
  const world = kernelRecord(state.gameState);
  if (!isKernelMatch(world)) return;
  const live: KernelSource = { gameState: world, player: state.player, ai: state.aiPlayer, settings }, before = kernelRead(live), after = kernelCopy(before);
  after.turn = seat;
  kernelEndTurn(after, seat);
  if (seat === 1) kernelNight(after, kernelTrialDice(before, seat));
  const t = after.rules.tables, match = kernelMatchPatch(world, before, after);
  kernelWriteActor(state, 0, kernelRecord(state.player).id, kernelSidePatch(kernelRecord(state.player), before.sides[0], after.sides[0], t));
  kernelWriteActor(state, 1, kernelRecord(state.aiPlayer).id, kernelSidePatch(kernelRecord(state.aiPlayer), before.sides[1], after.sides[1], t));
  Object.assign(world, match);
  Object.assign(state, match);
}
