// <imports> written by `npm run imports`: do not edit this block
import { MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { type KernelState } from '../../kernel/state';
import {
  kernelActionsLeft, kernelAttempt, kernelChance, type KernelMove, kernelMoveActions, kernelMoveCost, kernelPrize, kernelRefusal, kernelSale,
  kernelStakeLimit,
} from '../../kernel/play';
import { mindFights } from '../../mind/ground';
import { mindPlans } from '../../mind/rival';
import { atlasNamed } from './atlas-view';
// </imports>
// ============================================================================
// THE ATLAS AND THE RULEBOOK: WHAT EACH BUTTON DOES, AND WHAT IT WILL COST
// ============================================================================
// Every button of the Atlas has a key such as "try:12:350": the move, amount included. The key is written from the
// rulebook's quote and read back into the same move, so what runs is what the screen showed. atlasDeal() is that quote
// in one line; the play screen compares it once more at the moment of the press.
// ============================================================================

/** The invisible joiner after the minus sign keeps a line from ending between the sign and the amount. */
export const ATLAS_MINUS = '−\u2060';
/** Money as the Atlas writes it: "$1,204", "−$300". */
export const atlasCash = (n: number): string => `${Math.round(n) < 0 ? ATLAS_MINUS : ''}$${Math.abs(Math.round(n)).toLocaleString('en-AU')}`;
/** A difference in money: "+$1,204", "−$300". */
export const atlasPlus = (n: number): string => `${Math.round(n) < 0 ? ATLAS_MINUS : '+'}$${Math.abs(Math.round(n)).toLocaleString('en-AU')}`;
export const atlasMany = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
/** "Wool, Opal and Wine" */
export const atlasList = (names: readonly string[]): string => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

/** The match goal in its own unit: dollars, regions or points. */
export function atlasValue(s: KernelState, value: number, sign = false): string {
  if (s.rules.goal === 'money' || s.rules.goal === 'netWorth') return sign ? atlasPlus(value) : atlasCash(value);
  const text = atlasMany(Math.abs(Math.round(value)), s.rules.goal === 'regions' ? 'region' : 'point');
  return !sign || Math.round(value) === 0 ? text : `${value < 0 ? ATLAS_MINUS : '+'}${text}`;
}

// ---- The stake -------------------------------------------------------------------------------------------------------

export const atlasTens = (n: number): number => Math.floor(n / 10) * 10;

/** New Classic matches for regions or for points: money does not count at the end there, it is only what the next stake and the next trip are paid with. Since V12.0. */
export const atlasWeighs = (s: KernelState): boolean => mindFights(s) || (mindPlans(s) && !s.rules.contest && s.rules.goal === 'challenges');

export interface AtlasStakes {
  /** The amounts to choose from (three, or two while the limit is low), and the one that is marked. */
  readonly options: readonly number[];
  readonly value: number;
  /** What one attempt puts at risk: the marked amount as far as the cash goes. Until the player has chosen, never more than half of the cash. */
  readonly bet: number;
}
/**
 * `most` = no attempt may take more, whatever the buttons say: the limit of a mandate.
 * Where money is only the means (atlasWeighs), the highest amount is marked as long as the player has chosen nothing, and an attempt takes up to half of the
 * cash. With the next lower button instead, the adviser won 1 to 4 matches of 100 less in Classic matches for regions, where the cash of today is the stake on
 * a region tomorrow (tools/lab, 720 matches each against Medium, Hard and Expert), and up to 1 of 100 less in those for points (2,880 matches a character).
 * In matches for money the lower button does no harm (11,520 matches).
 */
export function atlasStakes(s: KernelState, chosen: number | null, most = Infinity): AtlasStakes {
  const limit = Math.max(...s.rules.tables.sites.map((_, k) => kernelStakeLimit(s, 0, k))), cash = s.sides[0].cash;
  const options = (limit < 500 ? [0.5, 1] : [0.4, 0.7, 1]).map(share => Math.max(MINIMUM_WAGER, atlasTens(limit * share)));
  if (chosen !== null && options.includes(chosen)) return { options, value: chosen, bet: Math.max(MINIMUM_WAGER, Math.min(chosen, atlasTens(cash), most)) };
  const weighs = atlasWeighs(s), some = atlasTens(cash * (weighs ? 0.5 : 0.45)), fits = options.filter(option => weighs || option <= some), value = fits.length > 0 ? fits[fits.length - 1] : options[0];
  return { options, value, bet: Math.max(MINIMUM_WAGER, Math.min(value, some, most)) };
}

/**
 * What goes on a certain win. Nothing is at risk there, so it takes as much as there is, unless the player has chosen less than the amount that is marked:
 * with the marked amount alone the adviser won about 1.5 matches of 100 less for the Scientist (tools/lab, 1,800 matches). Since V12.0.
 */
export const atlasSureStake = (s: KernelState, bet: number): number => (mindPlans(s) && bet >= atlasStakes(s, null).bet ? Math.max(bet, atlasTens(s.sides[0].cash)) : bet);

/** One attempt at a site, exactly as it would be played now. */
export interface AtlasOffer {
  readonly site: number;
  readonly move: Extract<KernelMove, { t: 'challenge' }>;
  readonly chance: number;
  readonly prize: number;
  /** What it brings on average. */
  readonly worth: number;
  /** What is special about it: an ability that helps, a free attempt. */
  readonly note: string;
}

/** `bet` comes from atlasStakes(); a site takes no more than its own limit. */
export function atlasOffer(s: KernelState, site: number, bet: number): AtlasOffer {
  const side = s.sides[0], who = side.who, { difficulty } = s.rules.tables.sites[site], able = side.abilityLeft >= 1;
  const again = able && side.retry !== null && side.retry.site === site, sure = able && !again && who.talents.sure > 0 && who.talents.sure >= difficulty;
  const stake = Math.max(MINIMUM_WAGER, Math.min(again ? Math.min(side.retry!.stake, Math.floor(side.cash)) : sure ? atlasSureStake(s, bet) : bet, kernelStakeLimit(s, 0, site)));
  const move: AtlasOffer['move'] = { t: 'challenge', site, stake, ...(sure ? { ability: true } : {}), ...(again ? { retry: true } : {}) };
  const shown = kernelChance(s, 0, site), chance = kernelAttempt(who.talents, shown, difficulty, sure, again), prize = kernelPrize(s, 0, site, stake, shown);
  const note = again ? `${who.ability}: one more try${who.talents.second > 0 ? ', better odds' : ''}, no action.` : sure ? `${who.ability} makes it certain, ${side.abilityLeft > 1 ? `${side.abilityLeft} left today` : 'once a day'}.${stake > bet ? ` Nothing is at risk, so it takes ${atlasCash(stake)}.` : ''}`
    : s.rules.limited && kernelMoveActions(s, 0, move) === 0 ? 'This attempt takes no action.' : '';
  return { site, move, chance, prize, worth: chance * prize - (1 - chance) * stake, note };
}

// ---- Keys --------------------------------------------------------------------------------------------------------------

export function atlasKey(move: KernelMove): string {
  switch (move.t) {
    case 'challenge': return `try:${move.site}:${move.stake}${move.ability ? ':sure' : ''}${move.retry ? ':again' : ''}`;
    case 'travel': return `travel:${move.to}`;
    case 'sell': case 'buy': return `${move.t}:${move.good}:${move.units}`;
    case 'craft': return `craft:${move.recipe}`;
    case 'stake': return `stake:${move.region}:${move.amount}`;
    case 'cashout': case 'back': case 'invest': return `${move.t}:${move.region}`;
    case 'repay': return `repay:${move.loan}`;
    case 'decide': return `decide:${move.option}`;
    default: return move.t;
  }
}

/** Everything in the bag, as sales. */
export const atlasSales = (s: KernelState): KernelMove[] => s.sides[0].goods.flatMap((units, good): KernelMove[] => (units >= 1 ? [{ t: 'sell', good, units: Math.floor(units) }] : []));

/** What a recipe still needs, as purchases, or null when the market does not sell all of it. */
export function atlasShopping(s: KernelState, recipe: number): KernelMove[] | null {
  const t = s.rules.tables, need = t.recipes[recipe].inputs.map(([good, count]) => [good, Math.max(0, count - s.sides[0].goods[good])] as const).filter(([, count]) => count > 0);
  return need.some(([good]) => t.crafted[good]) ? null : need.map(([good, units]) => ({ t: 'buy', good, units }));
}

/** The moves behind a key, or null when it names none. */
export function atlasMoves(s: KernelState, key: string): KernelMove[] | null {
  const [kind, first, second, ...more] = key.split(':'), a = Number(first), b = Number(second), whole = (...n: number[]): boolean => n.every(x => Number.isInteger(x) && x >= 0);
  switch (kind) {
    case 'try': return whole(a, b) ? [{ t: 'challenge', site: a, stake: b, ...(more.includes('sure') ? { ability: true } : {}), ...(more.includes('again') ? { retry: true } : {}) }] : null;
    case 'travel': return whole(a) ? [{ t: 'travel', to: a }] : null;
    case 'sell': return first === 'all' ? atlasSales(s) : whole(a, b) ? [{ t: 'sell', good: a, units: b }] : null;
    case 'buy': return whole(a, b) ? [{ t: 'buy', good: a, units: b }] : null;
    case 'shop': return whole(a) && s.rules.tables.recipes[a] ? atlasShopping(s, a) : null;
    case 'craft': return whole(a) ? [{ t: 'craft', recipe: a }] : null;
    case 'stake': return whole(a, b) ? [{ t: 'stake', region: a, amount: b }] : null;
    case 'cashout': case 'back': case 'invest': return whole(a) ? [{ t: kind, region: a }] : null;
    case 'repay': return whole(a) ? [{ t: 'repay', loan: a }] : null;
    case 'decide': return whole(a) ? [{ t: 'decide', option: a }] : null;
    case 'work': case 'borrow': case 'extra': return [{ t: kind }];
    default: return null;
  }
}

/** Why the moves behind a button cannot be made now, or undefined. */
export function atlasBlocked(s: KernelState, moves: readonly KernelMove[], wait: string): string | undefined {
  if (s.over) return 'The match is over';
  if (wait !== '') return wait;
  if (moves.length === 0) return 'There is nothing to do here';
  const actions = moves.reduce((sum, move) => sum + kernelMoveActions(s, 0, move), 0), cost = moves.reduce((sum, move) => sum + kernelMoveCost(s, 0, move), 0);
  if (moves.length > 1 && actions > kernelActionsLeft(s, 0)) return `This needs ${atlasMany(actions, 'action')}; ${kernelActionsLeft(s, 0)} left today`;
  if (moves.length > 1 && cost > s.sides[0].cash) return `That costs ${atlasCash(cost)}; you have ${atlasCash(Math.floor(s.sides[0].cash))}`;
  for (const move of moves) { const why = kernelRefusal(s, 0, move); if (why !== null) return atlasNamed(s, why).replace(/\.$/, ''); }
  return undefined;
}

/** What a key promises: price, odds, prize, actions. Two states in which it is the same text offer the same deal. */
export function atlasDeal(s: KernelState, key: string): string {
  const moves = atlasMoves(s, key);
  if (!moves) return 'none';
  return JSON.stringify(moves.map(move => {
    const why = kernelRefusal(s, 0, move);
    if (why !== null) return why;
    const shown = move.t === 'challenge' ? kernelChance(s, 0, move.site) : 0;
    const chance = move.t === 'challenge' ? kernelAttempt(s.sides[0].who.talents, shown, s.rules.tables.sites[move.site].difficulty, move.ability === true, move.retry === true) : 1;
    if (move.t === 'decide') return [s.asked!.kind, s.asked!.region, s.asked!.other, move.option, kernelMoveCost(s, 0, move)]; // what it does stands in the rulebook
    const brings = move.t === 'challenge' ? kernelPrize(s, 0, move.site, move.stake, shown) : move.t === 'sell' ? kernelSale(s, 0, move.good, move.units).reduce((sum, price) => sum + price, 0) : 0;
    return [kernelMoveCost(s, 0, move), kernelMoveActions(s, 0, move), Math.round(chance * 1000), brings];
  }));
}
