// <imports> written by `npm run imports`: do not edit this block
import { type AIAction } from '../advice/ask-the-game';
import { fmtMoney } from '../data/foundations-v99';
import { readRulesVersion } from '../data/foundations-v100';
import { isKernelMatch } from '../data/foundations-v113';
import { isContestedMatch, V115_RULES_VERSION } from '../data/foundations-v115';
import { v120PlanningRival } from '../data/foundations-v120';
import { type KernelState } from '../../kernel/state';
import { kernelDecision, kernelDecisionText } from '../../kernel/decisions';
import { kernelAttempt, kernelBusinessPay, kernelChance, kernelIncome, type KernelMove, kernelRegionName } from '../../kernel/play';
import { mindAgain } from '../../mind/forage';
import { type MindLevel } from '../../mind/forecast';
import { type MindNotes } from '../../mind/notes';
import { mindPlans, mindRival, mindRivalMove } from '../../mind/rival';
import { KERNEL_ACTION_TYPES } from './kernel-match';
// </imports>
// The rival's own brain in the live match (src/mind/rival.ts). In a match started on V12.0 it makes every move, and before it
// only under the contested rules. In the other matches started on V11.5 the chooser of V11.0 goes on deciding, and the rival's
// character has its ability as the player's has: the Tourist's second try, the Scientist's sure win.

/** Why, in the words of the Rival Recap: the facts the move stands on. */
function kernelRivalWhy(s: KernelState, move: KernelMove): string {
  const t = s.rules.tables, side = s.sides[1], many = (n: number, one: string): string => `${n} ${one}${n === 1 ? '' : 's'}`;
  switch (move.t) {
    case 'challenge': { const chance = kernelAttempt(side.who.talents, kernelChance(s, 1, move.site), t.sites[move.site].difficulty, move.ability === true, move.retry === true); return `${Math.round(chance * 100)}% odds, ${fmtMoney(move.stake)} stake${move.retry ? ', its second try' : ''}`; }
    case 'travel': return `${many(t.sitesIn[move.to].filter(site => !side.closed[site]).length, 'open site')} there`;
    case 'sell': return 'goods bring money only when they are sold';
    case 'back': return `influence holds a region; it pays ${fmtMoney(kernelIncome(s, move.region))} a night`;
    case 'invest': return `it pays ${fmtMoney(kernelBusinessPay(s, move.region, 1))} a night`;
    case 'extra': return 'more to win here than it has actions for';
    case 'decide': return 'the option that is worth most to it';
    case 'borrow': return 'too little cash to play with';
    case 'repay': return 'the loan costs a quarter of itself every night';
    default: return 'nothing better was open';
  }
}

/** A move of the rulebook in the terms of the turn loop, the rival's memory and the Rival Recap. `data.move` is what is played. */
export function kernelRivalAction(s: KernelState, move: KernelMove): AIAction {
  const t = s.rules.tables, name = (region: number): string => kernelRegionName(t, region), at = t.regions[s.sides[1].region], why = kernelRivalWhy(s, move);
  const say = (description: string, data: Readonly<Record<string, unknown>> = {}): AIAction => ({ type: KERNEL_ACTION_TYPES[move.t] as AIAction['type'], description, data: { move, why, region: at, ...data } });
  switch (move.t) {
    case 'challenge': { const site = t.sites[move.site]; return say(`Attempt ${site.name}`, { challenge: { name: site.name, difficulty: site.difficulty, reward: site.reward }, wager: move.stake }); }
    case 'travel': return say(`Travel to ${name(move.to)}`, { region: t.regions[move.to] });
    case 'sell': return say(`Sell ${t.goods[move.good]}`, { resource: t.goods[move.good], quantity: move.units });
    case 'back': return say(`Back ${name(move.region)}`);
    case 'invest': return say(`${s.levels[move.region] > 0 ? 'Expand' : 'Buy'} ${t.business[move.region].name}`);
    case 'extra': return say('Pay for one more action');
    case 'decide': { const asked = s.asked!, { title, options } = kernelDecision(asked); return say(`${title}: ${kernelDecisionText(options[move.option].label, asked, name)}`, { option: move.option }); }
    case 'borrow': return say('Take a loan');
    case 'repay': return say('Repay a loan');
    case 'work': return say('Work for wages');
    default: return say('Make a move');
  }
}

/** The rival's next move by its own brain. Null = it ends its turn; undefined = the chooser of V11.0 decides. `notes` = what it has noted down of this match. */
export function kernelRivalDecision(s: KernelState, level: MindLevel, noise: () => number, notes: MindNotes | null = null): AIAction | null | undefined {
  if (s.rules.version < V115_RULES_VERSION) return undefined;
  const own = s.rules.contest !== null || mindPlans(s), move = mindPlans(s) ? mindRivalMove(s, 1, level, notes, noise) : s.rules.contest ? mindRival(s, 1, level, noise) : mindAgain(s, 1);
  return move ? kernelRivalAction(s, move) : own ? null : undefined;
}
/** True when the rival's own brain makes every move of this match: always under the contested rules, and in every match started on V12.0. */
export const kernelRivalPlans = (gameState: unknown): boolean => isContestedMatch(gameState) || (isKernelMatch(gameState) && v120PlanningRival(readRulesVersion(gameState) ?? 0));
/** True when what the rival says comes from its own notes: on a contested map since V12.0. The older remarks are silent there. */
export const kernelRivalSpeaks = (gameState: unknown): boolean => isContestedMatch(gameState) && kernelRivalPlans(gameState) && v120PlanningRival(readRulesVersion(gameState) ?? 0);
/** Moves outside the rulebook that only V11.0's chooser knows. A rival that thinks for itself leaves them to it where the player has switched their rules on. */
export const KERNEL_RIVAL_EXTRAS: ReadonlySet<string> = new Set(['invest', 'buy_equipment', 'sabotage']);
export const kernelRivalHasExtras = (settings: { readonly investmentsEnabled?: unknown; readonly equipmentShopEnabled?: unknown; readonly sabotageEnabled?: unknown }): boolean => Boolean(settings.investmentsEnabled || settings.equipmentShopEnabled || settings.sabotageEnabled);
