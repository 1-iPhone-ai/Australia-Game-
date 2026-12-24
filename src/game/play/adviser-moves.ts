// <imports> written by `npm run imports`: do not edit this block
import { type ContextualRecommendation } from '../data/types';
import { type CoPilotActionCandidate, type CoPilotCandidateEvaluationResult } from '../assistants/co-pilot';
import { V101_WORK_WAGE } from '../advice/advice-you-can-trust';
import { kernelRecord } from '../../kernel/tables';
import { kernelCopy, type KernelState } from '../../kernel/state';
import { type KernelMove, kernelMoveActions, kernelMoveCost } from '../../kernel/play';
import { kernelExpect } from '../../kernel/expect';
import { KERNEL_ACTION_TYPES, kernelMovesFor } from './kernel-match';
import { type KernelPlay } from './kernel-play';
import { atlasCash, atlasDeal, atlasMany, atlasMoves, atlasOffer, atlasStakes } from './atlas-quotes';
import { atlasBest, atlasChoices, atlasMoveOf, atlasReason, atlasSameMove } from './atlas-view';
import { matchOutlook } from './match-outlook';
import { atlasRivalOf } from './atlas-host';
// </imports>
// ============================================================================
// THE ADVISER'S MOVES ON THE OLDER PAGES
// ============================================================================
// The play card, the Co-Pilot's windows, the Ask drawer and the background analysis all draw and press "candidates". In a
// match that the Atlas can show, the first ones are the adviser's own moves, so every page recommends the same thing. Each
// carries the key of its move and the deal it was drawn with; pressing it plays exactly that, or nothing.
// ============================================================================

/** The move behind a card, and what the card promised when it was drawn. */
export interface AdviserPromise { readonly key: string; readonly deal: string }

export interface AdviserCandidate extends CoPilotActionCandidate {
  readonly rulebook: AdviserPromise;
  /** What the adviser would do now. The others are worth it, too. */
  readonly leads: boolean;
}
/** Whether an older window's candidate is one of the adviser's moves. */
export const adviserMoveOf = (candidate: unknown): AdviserCandidate | null => (typeof kernelRecord(kernelRecord(candidate).rulebook).key === 'string' ? (candidate as AdviserCandidate) : null);

/** Under which heading the older pages file a move. */
const ADVISER_SHELVES: Readonly<Partial<Record<KernelMove['t'], readonly [category: string, index: number, name: string]>>> = {
  challenge: ['challenges', 5, 'Challenge / Quest Execution'], travel: ['travel', 1, 'Movement / Travel'], sell: ['resource_trading', 4, 'Resource Management / Trade'],
  work: ['resource_trading', 4, 'Resource Management / Trade'], stake: ['region_control', 9, 'Policy / Governance'], repay: ['loans_and_credit', 3, 'Financial / Banking'], borrow: ['loans_and_credit', 3, 'Financial / Banking']
};
const ADVISER_SHELF = ['turn_management', 12, 'Turn Management'] as const;

/** The move in the older engine's words, for the parts that try a candidate out or read its target. */
function adviserOrder(s: KernelState, move: KernelMove): { readonly targetId?: string; readonly data: Readonly<Record<string, unknown>> } {
  const t = s.rules.tables;
  switch (move.t) {
    case 'challenge': {
      const { name, type, difficulty, reward, region } = t.sites[move.site];
      return { targetId: name, data: { challengeName: name, challenge: { name, type, difficulty, reward }, wager: move.stake, region: t.regions[region], resolveRoll: true } };
    }
    case 'travel': return { targetId: t.regions[move.to], data: { destinationRegion: t.regions[move.to], region: t.regions[move.to] } };
    case 'stake': return { targetId: t.regions[move.region], data: { region: t.regions[move.region], amount: move.amount } };
    case 'sell': return { targetId: t.goods[move.good], data: { item: t.goods[move.good], quantity: move.units } };
    case 'work': return { data: { wage: V101_WORK_WAGE, amount: V101_WORK_WAGE } };
    default: return { data: {} };
  }
}

/** One of the adviser's moves as a recommendation of the older pages. `worth` puts it in order: the adviser's choice is 100. */
function adviserCard(s: KernelState, move: KernelMove, why: string, worth: number, leads: boolean): ContextualRecommendation | null {
  const shown = atlasMoveOf(s, move, ''), moves = atlasMoves(s, shown.key);
  if (shown.blocked !== undefined || !moves) return null;
  const after = kernelCopy(s), actions = moves.reduce((sum, one) => sum + kernelMoveActions(s, 0, one), 0), cost = moves.reduce((sum, one) => sum + kernelMoveCost(s, 0, one), 0);
  for (const one of moves) kernelExpect(after, 0, one, { v: [0, 0], strict: true });
  const [category, categoryIndex, categoryName] = ADVISER_SHELVES[move.t] ?? ADVISER_SHELF, { targetId, data } = adviserOrder(s, move), actionType = KERNEL_ACTION_TYPES[move.t];
  const chance = move.t === 'challenge' ? atlasOffer(s, move.site, move.stake).chance : 1, detail = shown.detail ?? '';
  const candidate: AdviserCandidate = {
    id: `adviser_${shown.key.replace(/[^a-z0-9]+/gi, '_')}`, category, categoryIndex, categoryName, title: shown.title, description: why, actionType, apCost: actions, costEstimate: cost,
    expectedOutcome: move.t === 'challenge' && chance < 1 ? `${detail}; you lose ${atlasCash(move.stake)} if it fails` : detail,
    utilityScore: worth, riskFactor: Math.round((1 - chance) * 100), rewardScore: Math.round(chance * 100), longTermScore: worth,
    expectedStateDelta: { cashDelta: Math.round(after.sides[0].cash - s.sides[0].cash), apDelta: actions > 0 ? -actions : 0 }, isValid: true, adviceReason: why,
    ...(targetId === undefined ? {} : { targetId }), parameters: { ...data, rulebook: shown.key }, rulebook: { key: shown.key, deal: atlasDeal(s, shown.key) }, leads
  };
  return { id: candidate.id, title: candidate.title, reason: why, costLabel: [cost > 0 ? atlasCash(cost) : '', atlasMany(actions, 'action')].filter(Boolean).join(' • '), actionType, apCost: actions, costEstimate: cost, candidate, whyPoints: [why], relevanceScore: worth, objectiveAlignment: 0, settled: worth };
}

/** What the adviser would do now, and what else pays, best first. `stake` = the stake the player chose, or null; `best` = the adviser's choice, when it is known. Empty = end the day. */
export function adviserMoves(s: KernelState, rival: string, stake: number | null, best = atlasBest(s, atlasStakes(s, stake).bet)): readonly ContextualRecommendation[] {
  if (s.over) return [];
  const { bet } = atlasStakes(s, stake), choices = atlasChoices(s, bet, rival), top = choices.find(({ move }) => best !== null && atlasSameMove(move, best))?.rate ?? choices[0]?.rate ?? 1;
  const list = best ? [adviserCard(s, best, atlasReason({ s, rival }, best), 100, true)] : [];
  for (const { move, rate, text } of choices) if (best === null || !atlasSameMove(move, best)) list.push(adviserCard(s, move, `${text}.`.replace(/\.\.$/, '.'), Math.max(1, Math.min(95, Math.round((rate / top) * 100))), false));
  return list.filter((card): card is ContextualRecommendation => card !== null);
}

/**
 * What the Co-Pilot chooses from in a contested match, whose rules its own brain does not know: the adviser's move, then the others
 * that pay. A stake counts as spent for the limits the player set it. When the adviser's move would break into the cash it must
 * `keep`, what the adviser would do without that cash comes first: it goes on with the rest, and works for wages if need be,
 * instead of standing still. No valid entry = the day is over for it.
 */
export function adviserForCoPilot(game: KernelPlay, keep = 0): CoPilotCandidateEvaluationResult {
  const s = game.look(), best = game.advice(), dear = best !== null && keep > 0 && kernelMoveCost(s, 0, best) > Math.max(0, s.sides[0].cash - keep), rest = dear ? game.adviceWithout(keep) : null;
  const list = [...(rest ? [adviserCard(s, rest, atlasReason({ s, rival: atlasRivalOf(s) }, rest), 100, false)] : []), ...(best ? adviserMoves(s, atlasRivalOf(s), null, best) : [])].filter((card): card is ContextualRecommendation => card !== null);
  const candidates = list.map(({ candidate }) => { const move = atlasMoves(s, String(kernelRecord(candidate.parameters).rulebook))?.[0]; return move?.t === 'challenge' ? { ...candidate, costEstimate: move.stake } : candidate; });
  if (candidates.length === 0) candidates.push({ id: 'adviser_rest', category: 'turn_management', categoryIndex: 12, categoryName: 'Turn Management', title: 'End the day', description: '', actionType: 'end_turn', apCost: 0, costEstimate: 0, expectedOutcome: '', utilityScore: 0, riskFactor: 0, rewardScore: 0, longTermScore: 0, expectedStateDelta: { cashDelta: 0, apDelta: 0 }, isValid: false, invalidationReason: 'Nothing left today is worth its price.' });
  return { candidates, topRecommendation: candidates[0].isValid ? candidates[0] : null, saferAlternative: null, bestLongTermAlternative: null, aggressiveAlternative: null, categoriesEvaluatedCount: new Set(candidates.map(candidate => candidate.categoryIndex)).size };
}

/**
 * The adviser's list with the moves of the optional systems (contracts, shops, projects) in between, each in its own order: the
 * adviser's choice and its first alternative, then one of each. Moves of the rulebook that another engine valued are left out.
 */
export function adviserRanked(s: KernelState, own: readonly ContextualRecommendation[], others: readonly ContextualRecommendation[]): ContextualRecommendation[] {
  const outside = others.filter(({ candidate }) => !adviserKnows(s, candidate)), list: ContextualRecommendation[] = [...own.slice(0, 2)], rest = own.slice(2);
  for (let i = 0; i < Math.max(outside.length, rest.length); i++) {
    if (outside[i]) list.push({ ...outside[i], settled: Math.max(0.5, (list[list.length - 1]?.settled ?? 50) - 0.5) });
    if (rest[i]) list.push({ ...rest[i], settled: Math.min(rest[i].settled ?? 0, (list[list.length - 1]?.settled ?? 50) - 0.5) });
  }
  return list;
}

/** Whether a candidate of the older engine is a move of the shared rulebook: then the adviser has weighed it already. */
export function adviserKnows(s: KernelState, candidate: { readonly actionType?: unknown; readonly targetId?: unknown; readonly parameters?: unknown }): boolean {
  return kernelMovesFor(s, 0, String(candidate.actionType ?? ''), { ...(typeof candidate.targetId === 'string' ? { targetId: candidate.targetId } : {}), ...kernelRecord(candidate.parameters) }) !== null;
}

/** "Why?" pressed on one of the adviser's moves: the reason with what it does to the win chance, where the match is heading, and the next best move. */
export function adviserWhy(game: KernelPlay, candidate: AdviserCandidate, others: readonly { readonly label: string; readonly reasons: readonly string[] }[]): string[] {
  const s = game.look(), move = atlasMoves(s, candidate.rulebook.key)?.[0], outlook = matchOutlook(game, false), next = others[0];
  const reason = move ? atlasReason({ s, rival: atlasRivalOf(s), ahead: game.outlook(), foresee: (then, style, anew) => game.foresee(then, style, anew) }, move) : candidate.description;
  return [
    reason,
    ...(outlook ? [`${outlook.standing}${outlook.chance === '' || /win chance/i.test(reason) ? '' : ` Win chance: ${outlook.chance}.`} ${outlook.finish}`] : []),
    ...(next ? [`${candidate.leads ? 'Next best' : 'The adviser would rather'}: ${next.label}. ${next.reasons[0] ?? ''}`.trim()] : [])
  ];
}
