// <imports> written by `npm run imports`: do not edit this block
import { LOAN_AMOUNT, LOAN_INTEREST_RATE, MINIMUM_WAGER } from '../game/data/regions-challenges-goods';
import { V101_WORK_WAGE } from '../game/advice/advice-you-can-trust';
import { rulePayShare } from '../kernel/arithmetic';
import { type KernelSeat, type KernelSide, type KernelState, PERK_FREE_TRY } from '../kernel/state';
import {
  kernelActionsLeft, kernelAttempt, kernelChance, kernelChances, kernelExtraPrice, kernelFare, kernelLoanDue, type KernelMove, kernelRefusal,
  kernelStakeLimit,
} from '../kernel/play';
import { kernelMeanFind, kernelMeanMastery, kernelMeanPrize, kernelMeanStreak } from '../kernel/expect';
import { mindPointWorth, mindRegionOffer, mindRegionStake } from './goal';
import { mindAsset } from './assets';
import { MIND_REACH, mindDecide, type MindReach, mindStillThere, mindSurveyMap } from './contend';
import { MIND_TUNE } from './tour';
import { type MindRoad, mindRoadTo } from './memory';
import { mindPlans } from './rival';
// </imports>
// A fast, sensible player: it always takes the move that brings the most per action, counting what waits elsewhere.
// Forecasts use it for both sides, because a forecast has to play thousands of moves; the planner (plan.ts) looks further.

/** How a player plays. The same few numbers describe a cautious human, a bold rival and every difficulty. */
export interface MindStyle {
  /** Share of the ideal stake that is dared (1 = the stake that grows cash fastest). */
  readonly nerve: number;
  /** The least and the most of the cash that goes on one challenge. */
  readonly low: number;
  readonly high: number;
  /** Buys an extra action when it brings this many times its price (0 = never). */
  readonly extra: number;
  /** Random error of its judgement, as a share of a move's value. */
  readonly blur: number;
  /** The most it ever stakes. */
  readonly cap: number;
  /** The most it puts on a certain win, where nothing is at risk (`cap`, when left out). */
  readonly sure?: number;
  /** Leaves a region when what is left there brings less than this share of the best average elsewhere. */
  readonly leave: number;
  /** A region it does not leave before nothing pays there any more. */
  readonly home?: number;
  /** A region it never travels to. */
  readonly avoid?: number;
  /** On a contested map: how much regions and businesses count for it (1, when left out: what they bring; 0: it puts nothing into them). */
  readonly land?: number;
  /** In a match for regions: takes the one where it stands as soon as it can pay, instead of waiting for a good moment. */
  readonly grabs?: boolean;
  /** Under the older rule of businesses: buys them when they pay for themselves (yes, when left out). */
  readonly builds?: boolean;
  /** A habit that decides where its trips go. */
  readonly road?: MindRoad;
  /** How much it likes to be in each region (1 = no more than what waits there). */
  readonly taste?: readonly number[];
}
export const MIND_STEADY: MindStyle = { nerve: 1, low: 0.12, high: 0.5, extra: 1.25, blur: 0, cap: 2000, leave: 1 };

/** A match on averages may have a part of an action left (free actions by chance); less than this is none. In a real match actions are whole numbers. */
export const MIND_REST = 0.05;

/**
 * The loan to pay back now, or null. A loan costs a quarter of itself every night, so it goes as soon as as much again stays in
 * hand; on the last day, when nothing else can be done, as soon as it can be paid at all.
 */
export function mindRepay(s: KernelState, seat: KernelSeat): KernelMove | null {
  const side = s.sides[seat];
  if (side.loans.length === 0) return null;
  let at = -1, due = Infinity;
  side.loans.forEach((loan, i) => { const cost = kernelLoanDue(loan); if (cost < due) { due = cost; at = i; } });
  const over = s.day >= s.rules.totalDays - 1 && kernelActionsLeft(s, seat) < 1;
  return at >= 0 && side.cash >= (over ? due : due * 2) ? { t: 'repay', loan: at } : null;
}

/**
 * A loan, for a side with nothing to sell and too little cash to play with. On the same matches with and without it (tools/lab/broke.mjs)
 * it wins 1.8 ±0.4 of 100 matches more below $100; from $140 up it brings nothing. On the last day it has to pay at once.
 * On a contested map (since V12.0) it is no way to play on: without it the adviser won as often (-0.7 ±1.3 of 100 matches), and all twelve
 * bankruptcies in 432 matches had begun with one. There it is only the last way to stay in the match (mindStaysIn, plan.ts).
 */
export function mindBorrow(s: KernelState, seat: KernelSeat): KernelMove | null {
  const side = s.sides[seat];
  if (s.rules.noLoans || (s.rules.contest && mindPlans(s)) || side.cash >= MIND_TUNE.broke || side.loans.length > 0 || kernelActionsLeft(s, seat) < 1) return null;
  if (s.day < s.rules.totalDays - 1) return { t: 'borrow' };
  const stake = LOAN_AMOUNT / 2, pays = s.rules.tables.sitesIn[side.region].some(site => { const p = kernelChance(s, seat, site); return side.closed[site] < 0.5 && p * kernelMeanPrize(s, seat, site, stake, p) - (1 - p) * stake > LOAN_AMOUNT * LOAN_INTEREST_RATE; });
  return pays ? { t: 'borrow' } : null;
}

/** The second try at the site that was just lost, for a character that has one and when it pays. It takes no action, so it goes first. */
export function mindAgain(s: KernelState, seat: KernelSeat): KernelMove | null {
  const side = s.sides[seat], site = side.retry ? side.retry.site : -1;
  if (site < 0) return null;
  const stake = Math.min(side.retry!.stake, Math.floor(side.cash), kernelStakeLimit(s, seat, site)), shown = kernelChance(s, seat, site), again: KernelMove = { t: 'challenge', site, stake, retry: true };
  if (stake < MINIMUM_WAGER || kernelRefusal(s, seat, again) !== null) return null;
  const p = kernelAttempt(side.who.talents, shown, s.rules.tables.sites[site].difficulty, false, true);
  return p * kernelMeanPrize(s, seat, site, stake, shown) > (1 - p) * stake ? again : null;
}

/** A share of the cash that grows with the odds, in round tens. `most` = the most that can be staked, `pays` = what a dollar brings when it wins. */
function mindShare(cash: number, most: number, pays: number, chance: number, style: MindStyle): number {
  if (most < MINIMUM_WAGER) return 0;
  const ideal = chance - (1 - chance) / Math.max(0.05, pays); // Kelly: the share of the cash that makes it grow fastest
  const share = Math.max(style.low, Math.min(style.high, ideal * style.nerve));
  return Math.max(MINIMUM_WAGER, Math.floor(Math.min(most, cash * share) / 10) * 10);
}
/** The stake a player of this style puts on a challenge. */
export const mindStake = (s: KernelState, seat: KernelSeat, site: number, chance: number, style: MindStyle): number => {
  const { cash } = s.sides[seat]; return mindShare(cash, Math.min(style.cap, cash, kernelStakeLimit(s, seat, site)), kernelMeanPrize(s, seat, site, 1, chance), chance, style);
};

/** Per site: what one attempt brings, the stake, how many attempts it takes on average until it is won, and the chance that one attempt closes it. */
export const mindGain = new Float64Array(64), mindBet = new Float64Array(64), mindTries = new Float64Array(64), mindWins = new Float64Array(64);
/** What an attempt is worth with everything it does to the map and for the goal of the match, and what a region offers besides its sites. In a classic match for money an attempt is worth what it brings, and a region offers nothing else. */
export const mindWorth = new Float64Array(64), mindOffer = new Float64Array(16);
export const mindOfferKind: Array<'back' | 'invest' | 'stake' | null> = [];

const mindChances = new Float64Array(64);
/** Fills the lists for every site a side could go for now. */
export function mindSurvey(s: KernelState, seat: KernelSeat, style: MindStyle, sure: number, noise?: () => number): void {
  const t = s.rules.tables, side = s.sides[seat], { cash, who: { talents } } = side, streak = kernelMeanStreak(side), curved = s.rules.payCurve, limit = s.rules.contest ? kernelStakeLimit(s, seat, 0) : -1; // on a contested map every site has the same
  kernelChances(s, seat, mindChances);
  for (let k = 0; k < t.sites.length; k++) {
    const open = 1 - side.closed[k];
    mindGain[k] = 0; mindTries[k] = 0; mindWins[k] = 0; mindWorth[k] = 0;
    if (open < 0.05) continue;
    const shown = mindChances[k], most = Math.min(style.cap, cash, limit < 0 ? kernelStakeLimit(s, seat, k) : limit), { reward, difficulty } = t.sites[k], part = curved ? rulePayShare(shown) : 1, mastery = kernelMeanMastery(side, k);
    const stake = mindShare(cash, most, reward * part * talents.prize * streak * mastery, shown, style); // the prize for a dollar: kernelMeanPrize, factor by factor
    if (stake <= 0) continue;
    const p = difficulty <= sure ? 1 : shown, bet = p === 1 ? Math.floor((style.sure === undefined ? most : Math.min(style.sure, cash, limit < 0 ? kernelStakeLimit(s, seat, k) : limit)) / 10) * 10 : stake;
    const prize = bet * reward * part * talents.prize * streak * mastery;
    let gain = p * prize - (1 - p) * bet, wins = p;
    if (talents.second >= 0 && side.abilityLeft > 0) { const again = Math.min(0.95, shown + talents.second), use = Math.min(1, side.abilityLeft) * (1 - p); gain += use * (again * prize - (1 - again) * bet); wins += use * again; }
    mindTries[k] = open / wins;
    mindWins[k] = wins;
    mindBet[k] = bet;
    const slip = noise && style.blur > 0 ? 1 + style.blur * (noise() * 2 - 1) : 1;
    mindGain[k] = Math.max(0, gain) * slip;
    mindWorth[k] = s.rules.goal === 'challenges' ? Math.max(0, gain + wins * mindPointWorth(s, k)) * slip : mindGain[k];
  }
  const held = s.rules.goal === 'regions' && !s.rules.contest;
  for (let r = 0; r < t.regions.length; r++) { mindOffer[r] = held ? mindRegionOffer(s, seat, r, style.grabs) * (noise && style.blur > 0 ? 1 + style.blur * (noise() * 2 - 1) : 1) : 0; mindOfferKind[r] = mindOffer[r] > 0 ? 'stake' : null; }
}

/** The move behind what a region offers. */
export function mindOfferMove(s: KernelState, seat: KernelSeat, region: number): KernelMove | null {
  const kind = mindOfferKind[region];
  return kind === null || kind === undefined ? null : kind === 'stake' ? { t: 'stake', region, amount: mindRegionStake(s, seat, region) } : { t: kind, region };
}

export const mindChallenge = (s: KernelState, side: KernelSide, site: number, sure: number): KernelMove =>
  s.rules.tables.sites[site].difficulty <= sure ? { t: 'challenge', site, stake: mindBet[site], ability: true } : { t: 'challenge', site, stake: mindBet[site] };

/**
 * The next move of a sensible player, or null to end the turn. `noise` (0 to 1 random numbers) blurs its judgement for
 * styles that make mistakes; without it the choice depends on the state alone. Under contested rules it also counts what
 * a move does to the map (contend.ts); `reach` says how much it cares.
 */
export function mindForage(s: KernelState, seat: KernelSeat, style: MindStyle = MIND_STEADY, noise?: () => number, reach: MindReach = MIND_REACH): KernelMove | null {
  const t = s.rules.tables, contest = s.rules.contest, side = s.sides[seat], here = side.region, lastDay = s.day >= s.rules.totalDays - 1;
  for (let g = 0; g < side.goods.length; g++) if (side.goods[g] >= 1) return { t: 'sell', good: g, units: Math.floor(side.goods[g]) };
  const owed = mindRepay(s, seat) ?? mindBorrow(s, seat);
  if (owed) return owed;
  const choice = mindDecide(s, seat, style, noise, reach) ?? mindAsset(s, seat, style, noise);
  if (choice) return choice;
  const left = kernelActionsLeft(s, seat), freeTry = (side.perks & PERK_FREE_TRY) !== 0 && !side.freeTryUsed && s.rules.limited;
  const mayBuy = style.extra > 0 && s.rules.extraAllowed && side.bought < s.rules.extraMax;
  const trip = side.who.talents.stride && side.trips < 1 ? 0 : 1; // the Explorer's first trip of the day takes no action
  if (left < MIND_REST && !freeTry && trip > 0 && !mayBuy) return null;
  const sure = side.abilityLeft >= 1 ? side.who.talents.sure : 0;
  mindSurvey(s, seat, style, sure, noise);
  if (contest) mindSurveyMap(s, seat, style, reach);
  let best = -1, stay = 0, offer: KernelMove | null = null;
  for (const k of t.sitesIn[here]) { const gain = mindWorth[k] * Math.min(1, mindTries[k]); if (gain > stay) { stay = gain; best = k; } }
  if (mindOffer[here] > stay) { stay = mindOffer[here]; offer = mindOfferMove(s, seat, here); }
  const more = left - trip + (lastDay ? 0 : (s.rules.totalDays - 1 - s.day) * s.rules.actions[seat]); // actions that remain after a trip
  let go = -1, rate = 0;
  if (more > 0 && (left >= 1 || trip === 0) && !side.mods.grounded) for (let r = 0; r < t.regions.length; r++) { // sabotage may keep it here today
    if (r === here || r === style.avoid) continue;
    const fare = kernelFare(s, seat, r);
    if (fare > side.cash) continue;
    const value = mindTrip(s, seat, r, kernelMeanFind(s, seat, r) - fare, trip, more, contest ? reach : null) * (style.taste ? style.taste[r] / style.taste[here] : 1);
    if (value > rate) { rate = value; go = r; }
  }
  if (style.road && go >= 0) { const to = mindRoadTo(s, seat, style.road); if (to >= 0) go = to; }
  const act = (): KernelMove => offer ?? mindChallenge(s, side, best, sure);
  if (left < 1) { // out of actions: a free attempt, a free trip, one more action, or the end of the day
    if (freeTry && best >= 0) return mindChallenge(s, side, best, sure);
    if (left >= MIND_REST && offer === null && stay > V101_WORK_WAGE) return mindChallenge(s, side, best, sure);
    if (trip === 0 && go >= 0 && rate > stay) return { t: 'travel', to: go };
    const price = kernelExtraPrice(s, seat);
    return mayBuy && stay > price * style.extra * (contest ? reach.keen : 1) && side.cash > price * 4 ? { t: 'extra' } : null;
  }
  if (stay > 0 && (stay >= rate * style.leave * (contest && s.rules.goal !== 'challenges' ? reach.settle : 1) || here === style.home)) return act();
  if (go >= 0 && rate > V101_WORK_WAGE) return { t: 'travel', to: go };
  return stay > V101_WORK_WAGE ? act() : { t: 'work' };
}

/** The best average per action a trip leads to: the trip itself, then what the region offers from the best down, as long as the next thing lifts the average. */
export function mindTrip(s: KernelState, seat: KernelSeat, region: number, start: number, trip: number, room: number, reach: MindReach | null): number {
  let sum = start, count = trip, last = Infinity, used = -1, offer = mindOffer[region];
  while (room > 0) {
    let top = -1, value = 0;
    for (const k of s.rules.tables.sitesIn[region]) {
      const v = reach ? mindWorth[k] * mindStillThere(k, count, reach) : mindWorth[k];
      if (v > value && (v < last || (v === last && k > used))) { value = v; top = k; }
    }
    const next = offer > 0 && offer >= value ? offer : value;
    if (next <= 0 || (count > 0 && next <= sum / count)) break;
    if (next === offer) { sum += offer; count++; room--; offer = 0; continue; }
    const tries = Math.min(room, mindTries[top]);
    sum += value * tries; count += tries; room -= tries; last = value; used = top;
  }
  return count > 0 ? sum / count : 0;
}
