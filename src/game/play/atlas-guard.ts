// <imports> written by `npm run imports`: do not edit this block
import { BANKRUPTCY_THRESHOLD, LOAN_AMOUNT, MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { type AtlasMove } from '../../atlas/types';
import { atlasPercent } from '../../atlas/layout';
import { type KernelState } from '../../kernel/state';
import { kernelLoanDue, type KernelMove, kernelMoveActions } from '../../kernel/play';
import { mindIf } from '../../mind/news';
import { mandateLands } from '../../mind/mandate';
import { type Guard, guardBag, type GuardMore, type GuardPromise, guardTonight, type GuardWhy } from '../../mind/guard';
import { atlasBlocked, atlasCash, atlasKey, atlasMany, atlasTens } from './atlas-quotes';
import { atlasGoalWords, atlasMoveOf, atlasRegionName } from './atlas-view';
import { type AtlasAim, atlasMissing, atlasWantsLand } from './atlas-aim';
// </imports>
// THE SAFETY CHECK IN WORDS. mind/guard.ts finds what is wrong with a move. Here it becomes one question with the real numbers, a safer move and "Do
// it anyway", or one line beside the button. The forecast adds one more reason to ask: a press that costs a good part of the win chance.

/** How often the player wants to be asked. 'quiet' = only what could cost the match, 'careful' = every cost that is easy to miss, too. */
export type GuardCare = 'off' | 'quiet' | 'careful';
export function isGuardCare(value: unknown): value is GuardCare { return value === 'off' || value === 'quiet' || value === 'careful'; }
export function guardCare(value: unknown): GuardCare { return isGuardCare(value) ? value : 'quiet'; }
/** A press that takes so much of the win chance is asked about. */
export const GUARD_FALL: Readonly<Record<GuardCare, number>> = { off: 2, quiet: 0.1, careful: 0.05 };

/** What the check has to know of a match beyond its rulebook. */
export const guardMore = (s: KernelState, aim: AtlasAim | null | undefined, promises: readonly GuardPromise[]): GuardMore => ({ promises, land: mandateLands(s) || atlasWantsLand(aim), final: aim?.tour && atlasMissing(aim.tour) === 0 ? aim.tour.final : -1 });

export interface GuardQuestion {
  readonly title: string;
  readonly text: string;
  readonly safer: AtlasMove | null;
  /** The button that leaves everything as it is, where there is no safer move. */
  readonly stay: string;
}

const guardFails = (g: Guard): string => (g.risk < 1 ? `If it fails (${atlasPercent(g.risk)}), you` : 'You');
/** What is wrong, as a title and one or two sentences. */
export function guardSays(s: KernelState, g: Guard): { readonly title: string; readonly text: string } {
  const left = atlasCash(Math.max(0, Math.floor(g.cash))), price = atlasCash(Math.round(g.price)), name = g.region >= 0 ? atlasRegionName(s, g.region) : '', p = g.promise;
  switch (g.why) {
    case 'ends': if (g.back > 0) return { title: 'The match would end tonight', text: `Tonight’s interest takes the ${atlasCash(g.back)} again. It stays your third night in a row below ${atlasCash(BANKRUPTCY_THRESHOLD)}, and that loses the match.` };
      return { title: 'The match would end tonight', text: g.price > 0 ? `${guardFails(g)} have ${left} tonight, the third night in a row below ${atlasCash(BANKRUPTCY_THRESHOLD)}. That loses the match.` : `It is your third night in a row below ${atlasCash(BANKRUPTCY_THRESHOLD)}. That loses the match.` };
    case 'broke': return { title: g.risk < 1 ? 'This could leave you broke' : 'This leaves you broke', text: `${guardFails(g)} have ${left} tonight. That is too little for another stake, and three nights below ${atlasCash(BANKRUPTCY_THRESHOLD)} end the match.${g.region >= 0 ? ` ${guardShut(g, name)}` : ''}` };
    case 'odds': return { title: 'A lot of money on poor odds', text: `You would stake ${price} of your ${atlasCash(Math.floor(g.back))}, and it fails ${atlasPercent(g.risk)} of the time.` };
    case 'stuck': return { title: 'You would be stuck there', text: g.back === 0 ? `The trip leaves you ${left} in ${name}: too little for a stake or for another trip.`
      : g.day < 0 ? `The trip leaves you ${left} in ${name}, and the way on costs at least ${atlasCash(Math.round(g.back))}.` : `${guardShut(g, name)} ${left} does not pay for the way on, which costs at least ${atlasCash(Math.round(g.back))}.` };
    case 'late': return { title: 'It cannot pay for itself any more', text: `It costs ${price} and brings ${g.back < 1 ? 'nothing back' : `${atlasCash(Math.round(g.back))} back`} in the ${atlasMany(g.day, 'night')} that ${g.day === 1 ? 'is' : 'are'} left.` };
    case 'land': return { title: 'Regions do not count in this match', text: `It is decided by ${atlasGoalWords(s)}. The ${price} would be gone; giving ${name} up again brings half of it back.` };
    case 'gives': return { title: `You would give up ${name}`, text: `This match is decided by regions, and you would hold ${g.back} without it.` };
    case 'idle': if (g.back > 0) return { title: 'You need one more action there', text: s.rules.goal === 'money' || s.rules.goal === 'netWorth' ? `The trip costs ${price}. Only with one more action, for ${atlasCash(g.back)}, could you win that back today.` : `Only with one more action, for ${atlasCash(g.back)}, could you still do something in ${name} that counts today.` };
      return { title: 'Nothing is left to do there', text: s.rules.goal === 'money' || s.rules.goal === 'netWorth' ? `The trip costs ${price}, and nothing you can still do in ${name} today brings that back.` : `You can do nothing in ${name} today that still counts, and the match ends tonight.` };
    case 'vain': return g.back < 1 ? { title: 'Too little would be left', text: `The action costs ${price}. The ${left} that are left are too little for a stake.` } : g.day > 0 ? { title: 'Nothing is left to do', text: 'The match ends tonight, and one more action can do nothing that still counts.' }
      : g.risk < 1 ? { title: 'It costs more than it brings', text: `The action costs ${price}. With the ${left} that are left, one action here brings about ${atlasCash(atlasTens(g.back))} on average.` }
      : { title: 'It cannot pay for itself', text: `The action costs ${price}. With the ${left} that are left, one action wins ${atlasCash(Math.floor(g.back))} at the very best.` };
    case 'unused': return { title: 'The match ends tonight', text: Number.isFinite(g.day) ? `You still have ${atlasMany(g.day, 'action')}, and there is something here worth using ${g.day === 1 ? 'it' : 'them'} for.` : 'You can still act, and there is something here worth doing.' };
    case 'unsold': return { title: 'You still carry goods', text: s.rules.goal === 'money' ? `Goods count nothing when the match is over. Sold here, they bring ${atlasCash(Math.round(g.back))}.` : `Sold here, they bring ${atlasCash(Math.round(g.price))}: ${atlasCash(Math.round(g.back))} more than they count in your net worth.` };
    case 'needed': return { title: 'You still need this money', text: `Debts do not count in this match. ${g.day > 0 ? `The ${left} that are left pay for ${atlasMany(g.day, 'more attempt')}, and you have ${atlasMany(g.back, 'action')}.` : `The ${left} that are left are too little for anything here that still counts.`}` };
    case 'night': return g.back > 0 ? { title: 'Tonight your goods are sold cheaply', text: `Below ${atlasCash(BANKRUPTCY_THRESHOLD)} the night sells what you carry for three quarters of its price. Sold here today, it brings the whole price.` } : g.price > 0 ? { title: 'Little is left tonight', text: `Your loans take ${price} tonight. That leaves ${left}.` }
      : { title: 'Tonight you are broke', text: `You will have ${left}. That is night ${g.day} of the three below ${atlasCash(BANKRUPTCY_THRESHOLD)} in a row that end the match.` };
    case 'far': return { title: 'The way on is dear', text: `The trip leaves you ${left} in ${name}, and the way on costs at least ${atlasCash(Math.round(g.back))}.` };
    case 'loan': return g.cash > 0 ? { title: 'Too many loans at once', text: `Together they take ${price} every night. The ${left} you would have pay for ${g.day < 1 ? 'not even one night' : atlasMany(g.day, 'night')}.` } : { title: 'A loan costs money every night', text: `It costs ${price} every night: ${atlasCash(Math.round(g.back))} by the end if you keep it.` };
    case 'debt': if (g.price > 0) return { title: 'You do not need this loan any more', text: `${g.day > 1 ? 'Your loans cost' : 'Your loan costs'} ${price} every night. You have ${atlasCash(Math.floor(s.sides[0].cash))}, and ${atlasCash(g.back)} would pay ${g.day > 1 ? 'them' : 'it'} back.` };
      return { title: 'Pay back first?', text: g.day > 1 ? `Your loans cost interest once more tonight. If you pay ${g.day === 2 && s.sides[0].loans.length === 2 ? 'both' : `${g.day} of them`} back now, you end with ${atlasCash(Math.round(g.back))} more.` : `Your loan costs interest once more tonight. If you pay it back now, you end with ${atlasCash(Math.round(g.back))} more.` };
    case 'shut': return { title: 'Nothing is open there', text: guardShut(g, name) };
    case 'goods': return g.back > 0 ? { title: 'Goods sell for less than they cost', text: `They cost ${price} and would bring ${atlasCash(Math.round(g.back))} today.` } : { title: 'Goods count nothing at the end', text: 'They sell for less than you pay for them, and they have to be sold before the match is over.' };
    case 'full': return { title: 'Your bag is full', text: `What you find in ${name} has no room in it. Selling takes no action.` };
    case 'promise': switch (p?.kind) {
      case 'goods': return g.price === 0 && g.day > 0 ? { title: 'Tonight promised goods are sold', text: `With ${left} in hand, the night sells what you carry until there are ${atlasCash(BANKRUPTCY_THRESHOLD)} again. “${p.title}” still needs ${p.units} ${s.rules.tables.goods[p.good]}.` } : { title: 'You promised these goods', text: `“${p.title}” still needs ${p.units} ${s.rules.tables.goods[p.good]}, and it ends without a payment if you cannot hand them over.` };
      case 'stay': return s.sides[0].region === p.region ? { title: `You promised to stay in ${atlasRegionName(s, p.region)}`, text: `“${p.title}” needs ${atlasMany(p.nights, 'more night')} there and ends in ${atlasMany(p.left, 'night')}. ${g.level === 'note' ? 'Come back in time' : 'If you leave now, it cannot be finished'}.` }
        : g.day < 0 ? { title: `You promised to stay in ${atlasRegionName(s, p.region)}`, text: `“${p.title}” needs ${atlasMany(p.nights, 'more night')} there and ends in ${atlasMany(p.left, 'night')}. Tomorrow is the last day to go there in time.` }
        : { title: g.day > 0 ? 'Your last action today' : `You promised to be in ${atlasRegionName(s, p.region)}`, text: `“${p.title}” needs ${atlasMany(p.nights, 'more night')} there and ends in ${atlasMany(p.left, 'night')}. If you sleep elsewhere tonight, it cannot be finished.` };
      case 'pay': if (g.level === 'note' && g.price === 0) return { title: `You promised ${atlasCash(p.amount)} for ${atlasRegionName(s, p.region)}`, text: `Tonight is the last evening for the ${atlasCash(p.amount)} you promised for ${atlasRegionName(s, p.region)}, and you have ${left}.` }; return { title: `You promised ${atlasCash(p.amount)} for ${atlasRegionName(s, p.region)}`, text: g.price > 0 ? `${guardFails(g)} could not pay it any more: ${left} would be left tonight.` : 'This is the last evening for it. Without the payment the region does not change hands.' };
      case 'due': return { title: 'A contract ends tonight', text: `“${p.title}” can still be finished now. After tonight it is over, without a payment.` };
      default: return { title: '', text: '' };
    }
  }
}
const guardShut = (g: Guard, name: string): string => (g.day > 0 ? `Nothing is open for you in ${name} before day ${g.day}.` : `Nothing opens for you in ${name} any more.`);

/** The one line beside a button. */
export function guardNote(s: KernelState, found: readonly Guard[]): string {
  const g = found[0];
  return g ? guardSays(s, g).text : '';
}

/** What to do instead: a smaller stake, the goods that nobody waits for, the button that saves the day, or the adviser's move. */
export function guardSafer(s: KernelState, g: Guard, moves: readonly KernelMove[], best: KernelMove | null): AtlasMove | null {
  const side = s.sides[0], move = moves[moves.length - 1] as KernelMove | undefined, button = (one: KernelMove, title: string): AtlasMove | null => (atlasBlocked(s, [one], '') === undefined ? { key: atlasKey(one), title } : null);
  if ((g.why === 'broke' || g.why === 'odds' || g.why === 'ends') && move?.t === 'challenge') {
    const spare = side.cash - Math.max(0, side.cash - guardTonight(s).sides[0].cash), stake = atlasTens(Math.min(move.stake - 10, spare * 0.4, spare - 100));
    if (stake >= MINIMUM_WAGER) return button({ ...move, stake }, `Stake ${atlasCash(stake)} instead`);
  }
  if (g.promise?.kind === 'due') return { key: g.promise.key, title: g.promise.button };
  if (g.promise?.kind === 'goods') { const rest = Math.floor(side.goods[g.promise.good]) - g.promise.units; return move?.t === 'sell' && rest > 0 ? button({ t: 'sell', good: g.promise.good, units: rest }, `Sell the other ${rest}`) : null; }
  if (g.promise?.kind === 'stay' && side.region !== g.promise.region) return button({ t: 'travel', to: g.promise.region }, `Travel to ${atlasRegionName(s, g.promise.region)}`);
  if (g.promise !== null) return null;
  if (g.why === 'unsold') return { key: 'sell:all', title: 'Sell everything' };
  if (g.why === 'debt') { const loan = side.loans.reduce((low, one, i) => (kernelLoanDue(one) < kernelLoanDue(side.loans[low]) ? i : low), 0); return button({ t: 'repay', loan }, `Pay back ${atlasCash(Math.round(kernelLoanDue(side.loans[loan])))}`); }
  if (g.why === 'night') return guardBag(s) > 0 ? { key: 'sell:all', title: 'Sell everything' } : button({ t: 'work' }, 'Work for wages');
  if (g.why === 'full') return { key: 'sell:all', title: 'Sell everything' };
  if (g.why === 'ends' && (moves.length === 0 || move?.t === 'work')) { // wages when they are enough: a loan costs money every night
    const paid = mindIf(s, { t: 'work' }, true), work = button({ t: 'work' }, 'Work for wages'), borrow = button({ t: 'borrow' }, `Borrow ${atlasCash(LOAN_AMOUNT)}`);
    if (move) return borrow;
    return paid && guardTonight(paid).sides[0].cash >= BANKRUPTCY_THRESHOLD ? work ?? borrow : borrow ?? work;
  }
  if (g.why === 'gives' || g.why === 'land' || !best || (g.why === 'unused' && kernelMoveActions(s, 0, best) < 1) || moves.some(one => atlasKey(one) === atlasKey(best))) return null;
  return guardInstead(s, best);
}
/** The adviser's move in the place of the one that was pressed, with its odds or its price. */
function guardInstead(s: KernelState, best: KernelMove): AtlasMove {
  const { key, title, detail } = atlasMoveOf(s, best, '');
  return { key, title: `${title} instead`, detail: `${detail ?? ''}${best.t === 'challenge' ? `, ${atlasCash(best.stake)} at stake` : ''}` };
}
const GUARD_STAY: Partial<Record<GuardWhy, string>> = { stuck: 'Stay here', shut: 'Stay here', idle: 'Stay here', late: 'Keep the money', vain: 'Keep the money', land: 'Keep the money', gives: 'Keep the region', far: 'Stay here', broke: 'Keep the money', goods: 'Keep the money', loan: 'No loan', unused: 'Play on', needed: 'Keep the money' };

/** The question before a press, or null. `fall` = how much of the win chance goes with it on average. */
export function guardQuestion(s: KernelState, found: readonly Guard[], care: GuardCare, moves: readonly KernelMove[], best: KernelMove | null, chances: readonly [number, number] | null = null): GuardQuestion | null {
  if (care === 'off') return null;
  const g = found.find(one => one.level === 'ask' || care === 'careful');
  if (g) return { ...guardSays(s, g), safer: guardSafer(s, g, moves, best), stay: g.promise ? 'Keep the promise' : GUARD_STAY[g.why] ?? 'Not now' };
  if (!chances || chances[0] - chances[1] < GUARD_FALL[care]) return null;
  return { title: 'This costs you a lot', text: `Your win chance would fall from ${atlasPercent(chances[0])} to about ${atlasPercent(chances[1])}.`, safer: best && !moves.some(one => atlasKey(one) === atlasKey(best)) ? guardInstead(s, best) : null, stay: 'Not now' };
}
