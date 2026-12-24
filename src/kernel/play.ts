// <imports> written by `npm run imports`: do not edit this block
import { LOAN_AMOUNT, MAX_ACTIVE_LOANS, MAX_INVENTORY, MINIMUM_WAGER } from '../game/data/regions-challenges-goods';
import { simpleLoanRepaymentAmount } from '../game/data/types';
import { REGION_MIN_CONTROL_STAKE } from '../game/assistants/command-center';
import { scaleAdverseEventMultiplier, scaleFavourableEventMultiplier } from '../game/rules/challenge-decisions';
import { fmtMoney } from '../game/data/foundations-v99';
import { V101_FATIGUE_MAX, V101_FATIGUE_PER_CHALLENGE, V101_PRESSURE_UNITS_MAX } from '../game/rules/pay-and-challenge-balance';
import { V101_WORK_WAGE } from '../game/advice/advice-you-can-trust';
import { v101RegionDataFor } from '../game/rules/content-and-daily';
import {
  RULE_FARE_FAST, RULE_FARE_NEAR, ruleChance, ruleExperience, ruleExtraAction, ruleExtraActionTires, ruleFareFar, ruleFareForPerson, ruleFareNear,
  ruleOversupply, rulePayShare, rulePrize, rulePurchase, ruleSale,
} from './arithmetic';
import { KERNEL_ANY_WEATHER, kernelSeasonOn, type KernelTables } from './tables';
import {
  type KernelGoal, type KernelLoan, kernelRise, type KernelSeat, type KernelSide, type KernelState, type KernelTalents, PERK_EXPERT, PERK_FAST,
  PERK_FREE_TRY, PERK_GENIUS, PERK_GLOBE, PERK_LUCKY, PERK_MASTERMIND, PERK_NEGOTIATOR, PERK_PATHFINDER, PERK_QUICK, PERK_TREASURE,
} from './state';
import { kernelAsked, kernelDecision, type KernelDeed, kernelDeedCash, kernelDeedIdle, kernelDoDeed } from './decisions';
import { KERNEL_PUSH, KERNEL_PUSH_MOST, KERNEL_PUSH_UNITS } from './night';
// </imports>
// What a side may do, what it would cost and bring, and doing it. Every seat goes through here: the human's buttons, the
// rival, the Co-Pilot, the forecast and the replay. A quote and the move it describes use the same functions, so they
// cannot disagree.

export type KernelMove =
  | { readonly t: 'challenge'; readonly site: number; readonly stake: number; /** The character's own ability, used on this attempt. */ readonly ability?: boolean; /** The Tourist's second chance. */ readonly retry?: boolean; /** Match shape: the trailing side rolls once more when the first roll fails. */ readonly spare?: boolean }
  | { readonly t: 'travel'; readonly to: number }
  | { readonly t: 'sell'; readonly good: number; readonly units: number }
  | { readonly t: 'buy'; readonly good: number; readonly units: number }
  | { readonly t: 'work' }
  | { readonly t: 'craft'; readonly recipe: number }
  | { readonly t: 'stake'; readonly region: number; readonly amount: number }
  | { readonly t: 'cashout'; readonly region: number }
  /** Contested matches: pays for one more influence in the region where the side stands, or buys its business. `invest` is also the older rule's way to buy one, from anywhere. */
  | { readonly t: 'back'; readonly region: number }
  | { readonly t: 'invest'; readonly region: number }
  /** The answer to today's decision: the number of an option. */
  | { readonly t: 'decide'; readonly option: number }
  | { readonly t: 'borrow' }
  | { readonly t: 'repay'; readonly loan: number }
  | { readonly t: 'extra'; readonly actions?: number };

/** What a die is rolled for. The live match, a replay and a forecast each bring their own dice. */
export type KernelRoll = 'attempt' | 'find' | 'craft' | 'free' | 'market' | 'sky' | 'loan';
export type KernelDice = (roll: KernelRoll, seat: KernelSeat) => number;

/** What a move did. Plain data: the messages, the ledger, the journal and the accounts are all written from it. */
export interface KernelOutcome {
  readonly ok: boolean;
  /** Why it was refused. A refused move changes nothing and rolls no die. */
  readonly why?: string;
  readonly seat: KernelSeat;
  readonly move: KernelMove;
  /** Change of cash, and the change expected before the dice were rolled. */
  cash: number;
  expected: number;
  /** Actions it used. */
  actions: number;
  /** A free attempt, a second chance or the Efficiency Expert's luck: no action was used, and why. */
  free?: 'free-try' | 'retry' | 'expert' | 'tourism' | 'stride';
  chance?: number;
  /** Where the dice fell, 0 to 1: below the chance is a win. */
  roll?: number;
  won?: boolean;
  /** The underdog's second roll was used. */
  spare?: boolean;
  prize?: number;
  xp?: number;
  levels?: number;
  masteries?: readonly string[];
  streak?: number;
  times?: number;
  /** Goods gained and lost, by number, in the order they came and went. */
  gained?: readonly number[];
  lost?: readonly (readonly [number, number])[];
  /** Goods found that did not fit any more. */
  left?: readonly number[];
  unitPrices?: readonly number[];
  /** Who holds the region after a stake, or after more influence: null = nobody. */
  holder?: KernelSeat | null;
  /** This move made the side the holder of the region (contested rules). */
  took?: boolean;
}

export const KERNEL_SPACE = MAX_INVENTORY;
export const kernelHas = (side: KernelSide, perk: number): boolean => (side.perks & perk) !== 0;

/** Cash, goods at today's prices, investments and equipment, minus every loan. */
export function kernelWorth(s: KernelState, seat: KernelSeat, prices: readonly number[] = s.prices): number {
  const side = s.sides[seat], t = s.rules.tables;
  let worth = side.cash + side.otherWorth;
  for (let g = 0; g < side.goods.length; g++) if (side.goods[g] > 0) worth += side.goods[g] * (g < t.priced ? prices[g] : t.basePrice[g]);
  for (const loan of side.loans) worth -= loan.amount;
  if (s.rules.contest) for (let r = 0; r < s.owners.length; r++) if (s.owners[r] === seat) worth += s.levels[r] * kernelBusinessPrice(s, r);
  return worth;
}

/** 1 = behind and helped, 2 = far ahead and slowed, 0 = neither. Only a match that opted into adaptive handicaps has any. */
export function kernelHandicap(s: KernelState, seat: KernelSeat): number {
  if (!s.rules.handicap) return 0;
  const mine = kernelWorth(s, seat), theirs = kernelWorth(s, seat === 0 ? 1 : 0);
  if (mine < theirs) return 1;
  const human = seat === 0 ? mine : theirs, rival = seat === 0 ? theirs : mine;
  const ratio = rival > 0 ? human / rival : 1;
  return mine > theirs && (seat === 0 ? ratio > 2 : ratio < 0.5) ? 2 : 0;
}

/** How firmly a side holds a region by influence: 1 = holds it, 0 = does not. A projection also knows leads like 1.6: "holds it with 60%". */
export function kernelGrip(s: KernelState, seat: KernelSeat, region: number): number {
  const need = s.rules.contest!.lead, lead = s.sides[seat].influence[region] - s.sides[seat === 0 ? 1 : 0].influence[region];
  return lead >= need ? 1 : lead <= need - 1 ? 0 : lead - need + 1;
}
/** What a region pays its holder tonight. */
export function kernelIncome(s: KernelState, region: number): number {
  const c = s.rules.contest;
  if (!c) return 0;
  // Before a chapter begins nobody knows its star region: a projection counts the average of all.
  return kernelRise(s.rules, c.income, s.chapter) * (region === s.star ? c.star : s.star < 0 && c.star > 1 ? 1 + (c.star - 1) / s.rules.tables.regions.length : 1);
}
/** Whether a side has backed a region today. */
export const kernelBackedToday = (side: KernelSide, region: number): boolean => ((side.backed ?? 0) & (1 << region)) !== 0;
/** What backing a region costs. */
export const kernelBackingPrice = (s: KernelState, seat: KernelSeat): number => (s.rules.contest ? Math.round(kernelRise(s.rules, s.rules.contest.backing, s.chapter) * s.sides[seat].who.talents.claim) : 0);
/** What a region's business costs and pays a night. */
export const kernelBusinessPrice = (s: KernelState, region: number, seat: KernelSeat | -1 = -1): number => Math.round(s.rules.tables.business[region].cost * (s.rules.contest?.ownerPrice ?? 1) * (seat === -1 ? 1 : s.sides[seat].who.talents.trade));
export const kernelBusinessPay = (s: KernelState, region: number, seat: KernelSeat | -1 = -1): number => !s.rules.contest && seat !== -1 ? Math.round(kernelAssetPay(s, seat, region)) : Math.round(s.rules.tables.business[region].pay * (s.rules.contest?.ownerPay ?? 1) * (seat === -1 ? 1 : s.sides[seat].who.talents.yield));

// ---- Businesses under the older rule ------------------------------------------------------------------------------------
// Each side may own one in every region, for good. They pay every night: more with the days, the owner's level, the season and bad weather.

export const kernelOwnsAsset = (side: KernelSide, region: number): boolean => ((side.assets ?? 0) & (1 << region)) !== 0;
const KERNEL_ASSET_GROWTH = 0.005, KERNEL_ASSET_LEVEL = 0.04, KERNEL_ASSET_TRADER = 1.2;
const kernelAssetSkill = (side: KernelSide): number => (1 + Math.max(0, side.level - 1) * KERNEL_ASSET_LEVEL) * (side.who.name === 'Businessman' ? KERNEL_ASSET_TRADER : 1);
const kernelAssetDay = (t: KernelTables, day: number): number => (1 + day * KERNEL_ASSET_GROWTH) * t.seasonPay[kernelSeasonOn(day)];
/** What a side's businesses paid in the night that led to this day, at its weather. */
export function kernelAssetNight(s: KernelState, seat: KernelSeat): number {
  const side = s.sides[seat], t = s.rules.tables;
  if (!side.assets) return 0;
  let base = 0;
  for (let r = 0; r < t.regions.length; r++) if (side.assets & (1 << r)) base += t.business[r].pay;
  return base * kernelAssetSkill(side) * kernelAssetDay(t, s.day) * (t.weatherPay[s.weather] ?? t.weatherPay[KERNEL_ANY_WEATHER]);
}
/** What one business would pay this side tonight, in average weather. */
export const kernelAssetPay = (s: KernelState, seat: KernelSeat, region: number): number => s.rules.tables.business[region].pay * kernelAssetSkill(s.sides[seat]) * kernelAssetDay(s.rules.tables, s.day + 1) * s.rules.tables.weatherPay[KERNEL_ANY_WEATHER];
const kernelAssetSums = new Map<number, Float64Array>();
/** All that one business would pay this side from tonight to the end of the match, on average. */
export function kernelAssetYield(s: KernelState, seat: KernelSeat, region: number): number {
  const t = s.rules.tables, { totalDays } = s.rules;
  let sums = kernelAssetSums.get(totalDays);
  if (!sums) {
    sums = new Float64Array(totalDays + 1);
    for (let day = totalDays - 1; day >= 0; day--) sums[day] = sums[day + 1] + kernelAssetDay(t, day + 1) * t.weatherPay[KERNEL_ANY_WEATHER];
    kernelAssetSums.set(totalDays, sums);
  }
  return s.day >= totalDays ? 0 : t.business[region].pay * kernelAssetSkill(s.sides[seat]) * sums[s.day];
}

/** The ability a site asks for (Mastermind adds two to each). */
export function kernelStat(side: KernelSide, stat: number): number {
  const more = kernelHas(side, PERK_MASTERMIND) ? 2 : 0, a = side.stats;
  if (stat < 4) return a[stat] + more || 3;
  return ((a[0] + more || 3) + (a[1] + more || 3) + (a[2] + more || 3) + (a[3] + more || 3)) / 4;
}

/** The chance of winning at a site today, before any one-off ability. */
export function kernelChance(s: KernelState, seat: KernelSeat, site: number, handicap = kernelHandicap(s, seat)): number {
  const t = s.rules.tables, side = s.sides[seat], c = t.sites[site], m = side.mods;
  let event = 0;
  for (let i = 0; i < s.events.length; i++) event += s.events[i].chance[site];
  return ruleChance(kernelStat(side, c.stat), c.difficulty, side.who.talents.chance, side.level, t.weatherChance[s.weather][site], t.seasonChance[s.season][site], event,
    handicap === 1 ? 0.1 : 0, handicap === 2 ? 0.05 : 0, side.tired, m.jitters, m.gearChance ? m.gearChance[c.type] || 0 : 0, s.rules.ceiling,
    s.rules.contest && s.rules.contest.lead > 0 ? s.rules.contest.ground * (kernelGrip(s, seat, c.region) - kernelGrip(s, seat === 0 ? 1 : 0, c.region)) : 0);
}

const kernelStatsNow = new Float64Array(5), kernelGroundNow = new Float64Array(32);
/** kernelChance for every site that is not closed, at once: planners ask for all of them before every move they think of. */
export function kernelChances(s: KernelState, seat: KernelSeat, into: Float64Array): void {
  const { rules, events } = s, { tables: t, contest, ceiling } = rules, side = s.sides[seat], { closed, level, tired, mods: { jitters, gearChance } } = side, talent = side.who.talents.chance, hand = kernelHandicap(s, seat);
  const weather = t.weatherChance[s.weather], season = t.seasonChance[s.season], land = contest !== null && contest.lead > 0, other: KernelSeat = seat === 0 ? 1 : 0, underdog = hand === 1 ? 0.1 : 0, leader = hand === 2 ? 0.05 : 0;
  for (let i = 0; i < 5; i++) kernelStatsNow[i] = kernelStat(side, i);
  for (let r = 0; r < t.regions.length; r++) kernelGroundNow[r] = land ? contest.ground * (kernelGrip(s, seat, r) - kernelGrip(s, other, r)) : 0;
  for (let k = 0; k < t.sites.length; k++) {
    if (closed[k] >= 1) continue;
    const c = t.sites[k]; let event = 0;
    for (let i = 0; i < events.length; i++) event += events[i].chance[k];
    into[k] = ruleChance(kernelStatsNow[c.stat], c.difficulty, talent, level, weather[k], season[k], event, underdog, leader, tired, jitters, gearChance ? gearChance[c.type] || 0 : 0, ceiling, kernelGroundNow[c.region]);
  }
}

/** The chance of one attempt when the character's own ability is in play: a sure thing for the Scientist at an easy site, a better second try for the Tourist. */
export const kernelAttempt = (who: KernelTalents, shown: number, difficulty: number, ability: boolean, again: boolean): number =>
  !ability && !again ? shown : ability && who.sure >= difficulty ? 1 : who.second > 0 ? Math.min(0.95, shown + who.second) : shown;

/** What a win at a site pays for this stake, at this chance. */
export function kernelPrize(s: KernelState, seat: KernelSeat, site: number, stake: number, chance: number, handicap = kernelHandicap(s, seat)): number {
  const side = s.sides[seat];
  return rulePrize(stake, s.rules.tables.sites[site].reward, s.rules.payCurve ? rulePayShare(chance) : 1, side.who.talents.prize, handicap === 2,
    kernelHas(side, PERK_LUCKY), side.streak, side.wins[site] + 1);
}

/** The largest stake a site takes. */
export const kernelStakeLimit = (s: KernelState, seat: KernelSeat, site: number): number => s.rules.contest ? kernelRise(s.rules, s.rules.contest.cap, s.chapter) : s.rules.stakeCap ?? Math.min(2000, 500 + Math.floor(s.sides[seat].level) * 50 + s.rules.tables.sites[site].difficulty * 100);

/** What the trip to a region costs today. */
export function kernelFare(s: KernelState, seat: KernelSeat, to: number, handicap = kernelHandicap(s, seat)): number {
  const t = s.rules.tables, side = s.sides[seat], m = side.mods, near = t.near[side.region][to];
  if (near && kernelHas(side, PERK_PATHFINDER)) return 0;
  const local = near || t.island[to];
  if (!local && kernelHas(side, PERK_FAST)) return m.fare < 1 ? Math.floor(RULE_FARE_FAST * m.fare) : RULE_FARE_FAST;
  let events = 1;
  for (const e of s.events) if (e.region === to && e.fare !== 1) events *= m.reputation ? scaleAdverseEventMultiplier(e.fare, m.reputation[to]) : e.fare;
  const personal = ruleFareForPerson(near ? RULE_FARE_NEAR : t.farFare[to], side.who.talents.fare, kernelHas(side, PERK_GLOBE), kernelHas(side, PERK_NEGOTIATOR));
  const conditions = t.weatherFare[s.weather] * t.seasonFare[s.season] * events;
  const fare = local ? ruleFareNear(personal, conditions, m.standingFare ? m.standingFare[to] : 1, m.gearFare) : ruleFareFar(personal, conditions, m.gearFare, handicap === 1, handicap === 2);
  return m.fare < 1 ? Math.floor(fare * m.fare) : fare;
}

const kernelEventsNow: number[] = [];
const kernelSellerNow: number[] = [];
/** What one unit of a good brings here and now when `sold` units already went to the market. */
export function kernelUnitSale(s: KernelState, seat: KernelSeat, good: number, sold: number, list = good < s.rules.tables.priced ? s.prices[good] : s.rules.tables.basePrice[good], handicap = kernelHandicap(s, seat)): number {
  const t = s.rules.tables, side = s.sides[seat], m = side.mods;
  kernelEventsNow.length = 0;
  for (const e of s.events) if (e.price[good]) kernelEventsNow.push(m.reputation && e.region === side.region ? scaleFavourableEventMultiplier(e.price[good], m.reputation[side.region]) : e.price[good]);
  kernelSellerNow.length = 0;
  if (handicap === 1) kernelSellerNow.push(1.15);
  if (handicap === 2) kernelSellerNow.push(0.95);
  if (side.who.talents.sale !== 1) kernelSellerNow.push(side.who.talents.sale);
  if (t.crafted[good]) for (const share of side.who.craftSale) kernelSellerNow.push(share);
  if (kernelHas(side, PERK_GENIUS)) kernelSellerNow.push(1.15);
  if (m.rumours < 1) kernelSellerNow.push(m.rumours);
  return ruleSale(list, t.demand[side.region][good], ruleOversupply(sold), kernelEventsNow, t.seasonPrice[s.season][good], kernelSellerNow);
}

/** What selling several units brings, unit by unit: each one lowers the price of the next. */
export function kernelSale(s: KernelState, seat: KernelSeat, good: number, units: number): number[] {
  const out: number[] = [];
  const handicap = kernelHandicap(s, seat);
  for (let k = 0; k < units; k++) out.push(kernelUnitSale(s, seat, good, s.sold[good] + k, undefined, handicap));
  return out;
}

/** What buying several units costs, unit by unit: each one makes the next dearer. */
export function kernelPurchase(s: KernelState, seat: KernelSeat, good: number, units: number): number[] {
  const t = s.rules.tables, side = s.sides[seat];
  const list = good < t.priced ? Math.max(t.basePrice[good], s.prices[good] > 0 ? s.prices[good] : t.basePrice[good]) : t.basePrice[good];
  const handicap = kernelHandicap(s, seat) === 1 ? 1 : 0;
  // The buyer pays what a sale by the same person would bring, so buying and selling on the spot never makes money. Sabotage only lowers a sale and is left out.
  const gross = kernelUnitSale(side.mods.rumours < 1 ? { ...s, sides: seat === 0 ? [{ ...side, mods: { ...side.mods, rumours: 1 } }, s.sides[1]] : [s.sides[0], { ...side, mods: { ...side.mods, rumours: 1 } }] } : s, seat, good, 0, list, handicap);
  const tariff = side.mods.tariff ? side.mods.tariff[side.region] : 0.1;
  const out: number[] = [];
  for (let k = 0; k < units; k++) out.push(rulePurchase(gross, tariff, s.bought[good] + k));
  return out;
}

/** What one more action costs a side right now. */
export const kernelExtraPrice = (s: KernelState, seat: KernelSeat): number =>
  s.rules.contest?.extra ? ruleExtraAction(kernelRise(s.rules, s.rules.contest.extra, s.chapter), s.sides[seat].bought, 0) : ruleExtraAction(s.rules.extraPrice, s.sides[seat].bought, s.sides[seat].cash);

/** Actions a side has left this turn. */
export const kernelActionsLeft = (s: KernelState, seat: KernelSeat): number => (s.rules.limited ? Math.max(0, s.rules.actions[seat] + s.sides[seat].granted - s.sides[seat].used) : Infinity);

/** The seat that holds a region with its stake, or null. */
export function kernelHolder(s: KernelState, region: number): KernelSeat | null {
  if (s.rules.contest && s.rules.contest.lead > 0) return kernelGrip(s, 0, region) >= 1 ? 0 : kernelGrip(s, 1, region) >= 1 ? 1 : null;
  const n = s.rules.tables.regions.length, a = s.stakes[region], b = s.stakes[n + region];
  if (a === b || Math.max(a, b) < REGION_MIN_CONTROL_STAKE) return null;
  return a > b ? 0 : 1;
}

/** The smallest stake that takes a region (1 = the side already holds it). */
export function kernelStakeToTake(s: KernelState, seat: KernelSeat, region: number): number {
  if (kernelHolder(s, region) === seat) return 1;
  const n = s.rules.tables.regions.length, high = Math.max(s.stakes[region], s.stakes[n + region]), retake = s.rules.contest ? s.rules.contest.retake : 1;
  return Math.max(1, Math.max(REGION_MIN_CONTROL_STAKE, high > 0 ? Math.max(high + 1, Math.ceil(high * retake)) : 1) - s.stakes[seat * n + region]);
}

/** Money needed to close a loan today. */
export const kernelLoanDue = (loan: KernelLoan): number => simpleLoanRepaymentAmount(loan);

/** Everything still owed. */
export const kernelDebt = (side: KernelSide): number => { let debt = side.otherDebt; for (const loan of side.loans) debt += loan.amount; return debt; };

/** A side's value on a match goal. `prices` are the prices net worth is counted at. */
export function kernelGoalValue(s: KernelState, seat: KernelSeat, goal: KernelGoal, prices: readonly number[] = s.prices): number {
  const side = s.sides[seat];
  if (goal === 'money') return Math.max(0, side.cash - kernelDebt(side));
  if (goal === 'netWorth') return kernelWorth(s, seat, prices);
  if (goal === 'challenges') return side.points;
  let held = 0;
  for (let r = 0; r < s.rules.tables.regions.length; r++) if (kernelHolder(s, r) === seat) held++;
  return held;
}

/** Actions a move takes, before the free attempts. */
export function kernelMoveActions(s: KernelState, seat: KernelSeat, move: KernelMove): number {
  const c = s.rules.costs[seat], side = s.sides[seat];
  if (!s.rules.limited) return 0;
  switch (move.t) {
    case 'challenge': return move.retry || (kernelHas(side, PERK_FREE_TRY) && !side.freeTryUsed) ? 0 : c.challenge;
    case 'travel': return side.who.talents.stride && side.trips === 0 ? 0 : c.travel;
    case 'sell': return c.sell;
    case 'buy': return c.buy;
    case 'work': return c.work;
    case 'craft': { const r = s.rules.tables.recipes[move.recipe]; return r.tourism && side.who.freeTourismCraft ? 0 : c.craft * r.time; }
    case 'invest': return s.rules.contest ? c.stake : s.rules.assets?.[seat] ?? 0;
    case 'stake': case 'cashout': case 'back': return c.stake;
    case 'decide': return kernelDeed(s, move.option)?.actions === -1 ? 1 : 0;
    default: return 0;
  }
}

/** The cash that must be in hand for a move: the stake, the fare, the price. */
export function kernelMoveCost(s: KernelState, seat: KernelSeat, move: KernelMove): number {
  switch (move.t) {
    case 'challenge': return move.stake;
    case 'travel': return kernelFare(s, seat, move.to);
    case 'buy': return kernelPurchase(s, seat, move.good, move.units).reduce((a, b) => a + b, 0);
    case 'stake': return move.amount;
    case 'back': return kernelBackingPrice(s, seat);
    case 'invest': return kernelBusinessPrice(s, move.region, seat);
    case 'decide': { const deed = kernelDeed(s, move.option); return deed ? Math.max(0, -kernelDeedCash(s, deed)) : 0; }
    case 'repay': return kernelLoanDue(s.sides[seat].loans[move.loan]);
    case 'extra': return kernelExtraPrice(s, seat);
    default: return 0;
  }
}

/** An option of today's decision, or undefined. */
const kernelDeed = (s: KernelState, option: number): KernelDeed | undefined => { const asked = kernelAsked(s); return asked ? kernelDecision(asked).options[option]?.deed : undefined; };

/** What a move lacks besides actions, in one sentence, or null. */
export function kernelMissing(s: KernelState, seat: KernelSeat, move: KernelMove): string | null {
  const t = s.rules.tables, side = s.sides[seat];
  if (s.over) return 'The match is over.';
  switch (move.t) {
    case 'challenge': {
      const c = t.sites[move.site];
      if (!c) return 'There is no such challenge.';
      if (c.region !== side.region) return `${c.name} is in ${kernelRegionName(t, c.region)}.`;
      if (side.closed[move.site] > 0.99) return `${c.name} is already won this season.`; // 0 or 1 in a match; a share of the way there in an average (expect.ts)
      if (move.retry && (!side.retry || side.retry.site !== move.site || side.abilityLeft < 1)) return 'There is no attempt to try again.';
      if (move.ability && side.abilityLeft < 1) return `${side.who.ability} is used up for today.`;
      if (!(move.stake >= MINIMUM_WAGER)) return `The smallest stake is ${fmtMoney(MINIMUM_WAGER)}.`;
      if (move.stake > side.cash) return `A stake of ${fmtMoney(move.stake)} needs that much cash; ${kernelCashOf(side, seat)}.`;
      return move.stake > kernelStakeLimit(s, seat, move.site) ? `The largest stake here is ${fmtMoney(kernelStakeLimit(s, seat, move.site))}.` : null;
    }
    case 'travel': {
      if (!t.regions[move.to]) return 'There is no such region.';
      if (move.to === side.region) return `Already in ${kernelRegionName(t, move.to)}.`;
      if (side.mods.grounded) return 'Sabotage blocks travel today.';
      const fare = kernelFare(s, seat, move.to);
      return fare > side.cash ? `The trip costs ${fmtMoney(fare)}; ${kernelCashOf(side, seat)}.` : null;
    }
    case 'sell': return move.units < 1 || !(side.goods[move.good] >= move.units) ? `There is not that much ${t.goods[move.good] ?? 'of this'} to sell.` : null;
    case 'buy': {
      if (!(move.good >= 0 && move.good < t.goods.length) || t.crafted[move.good] || move.units < 1) return 'The market does not sell that.';
      if (side.held + move.units > KERNEL_SPACE) return `There is room for ${Math.max(0, KERNEL_SPACE - side.held)} more.`;
      const cost = kernelPurchase(s, seat, move.good, move.units).reduce((a, b) => a + b, 0);
      return cost > side.cash ? `That costs ${fmtMoney(cost)}; ${kernelCashOf(side, seat)}.` : null;
    }
    case 'work': return null;
    case 'craft': {
      const r = t.recipes[move.recipe];
      if (!r) return 'There is no such recipe.';
      for (const [good, count] of r.inputs) if (side.goods[good] < count) return `Needs ${count} × ${t.goods[good]}.`;
      return side.held - r.consumed + (side.who.craftBack > 0 ? 2 : 1) > KERNEL_SPACE ? 'No room for the result.' : null;
    }
    case 'back': case 'invest': {
      const c = s.rules.contest, there = move.region === side.region;
      if (!c && move.t === 'invest' && s.rules.assets && t.business[move.region]?.cost > 0) {
        if (kernelOwnsAsset(side, move.region)) return `${seat === 0 ? 'You own' : `${side.who.name} owns`} ${t.business[move.region].name} already.`;
        const price = kernelBusinessPrice(s, move.region, seat);
        return price > side.cash ? `That costs ${fmtMoney(price)}; ${kernelCashOf(side, seat)}.` : null;
      }
      if (!c || (move.t === 'back' ? c.lead <= 0 : c.owners <= 0)) return 'These rules have no such move.';
      if (!there) return `This is done on the spot: travel to ${kernelRegionName(t, move.region)} first.`;
      if (move.t === 'back' && c.once && kernelBackedToday(side, move.region)) return `${seat === 0 ? 'You have' : `${side.who.name} has`} backed ${kernelRegionName(t, move.region)} today. Once a day is the most.`;
      if (move.t === 'invest' && s.owners[move.region] === (seat === 0 ? 1 : 0)) return `${t.business[move.region].name} belongs to the other side.`;
      if (move.t === 'invest' && s.levels[move.region] >= c.owners) return `${t.business[move.region].name} is fully built.`;
      const price = move.t === 'back' ? kernelBackingPrice(s, seat) : kernelBusinessPrice(s, move.region, seat);
      return price > side.cash ? `That costs ${fmtMoney(price)}; ${kernelCashOf(side, seat)}.` : null;
    }
    case 'stake': {
      if (s.rules.contest && s.rules.contest.lead > 0) return 'In this match influence decides who holds a region: win challenges there, or back it.';
      if (s.rules.talks) return KERNEL_TALKS;
      if (move.region !== side.region) return `A stake is placed on the spot: travel to ${kernelRegionName(t, move.region)} first.`;
      if (!(move.amount >= 1)) return 'Name an amount.';
      if (move.amount > side.cash) return `A stake of ${fmtMoney(move.amount)} needs that much cash; ${kernelCashOf(side, seat)}.`;
      const need = kernelStakeToTake(s, seat, move.region);
      return move.amount < need ? `Taking ${kernelRegionName(t, move.region)} needs at least ${fmtMoney(need)}.` : null;
    }
    case 'decide': {
      const asked = kernelAsked(s), deed = kernelDeed(s, move.option);
      if (!asked) return 'There is nothing to decide today.';
      if (!deed) return 'There is no such option.';
      if (side.answer !== undefined) return `${seat === 0 ? 'You have' : `${side.who.name} has`} decided already.`;
      const price = -kernelDeedCash(s, deed);
      return price > side.cash ? `That costs ${fmtMoney(price)}; ${kernelCashOf(side, seat)}.` : kernelDeedIdle(s, seat, deed, asked);
    }
    case 'cashout': return s.rules.talks ? KERNEL_TALKS : !s.rules.cashOut ? 'Cashing out is switched off in this match.' : kernelHolder(s, move.region) !== seat ? 'Only a region you hold can be cashed out.' : null;
    case 'borrow': return s.rules.noLoans ? 'No loans now.' : side.loans.length >= MAX_ACTIVE_LOANS ? `No more than ${MAX_ACTIVE_LOANS} loans at a time.` : null;
    case 'repay': {
      const loan = side.loans[move.loan];
      if (!loan) return 'There is no such loan.';
      return kernelLoanDue(loan) > side.cash ? `Repaying it takes ${fmtMoney(kernelLoanDue(loan))}; ${kernelCashOf(side, seat)}.` : null;
    }
    case 'extra': {
      if (!s.rules.extraAllowed || !s.rules.limited) return 'Extra actions are switched off in this match.';
      if (side.bought >= s.rules.extraMax) return `No more than ${s.rules.extraMax} extra actions a day.`;
      const price = kernelExtraPrice(s, seat);
      return price > side.cash ? `One more action costs ${fmtMoney(price)}; ${kernelCashOf(side, seat)}.` : null;
    }
  }
}

/** True when the only thing a move lacks is an action: the player may buy one more. */
export const kernelNeedsAction = (s: KernelState, seat: KernelSeat, move: KernelMove): boolean => kernelMoveActions(s, seat, move) > kernelActionsLeft(s, seat) && kernelMissing(s, seat, move) === null;

const kernelCashOf = (side: KernelSide, seat: KernelSeat): string => `${seat === 0 ? 'you have' : 'it has'} ${fmtMoney(Math.floor(side.cash))}`;
/** Why a move is not possible right now, in one sentence, or null when it is. */
const KERNEL_TALKS = 'Negotiation mode is on: regions change hands by agreement, not by stakes.';
export function kernelRefusal(s: KernelState, seat: KernelSeat, move: KernelMove): string | null {
  const missing = kernelMissing(s, seat, move);
  if (missing !== null) return missing;
  const actions = kernelMoveActions(s, seat, move), left = kernelActionsLeft(s, seat);
  return actions <= left ? null : left === 0 ? 'No actions left today.' : `This needs ${actions} actions; ${left} left today.`;
}

export const kernelRegionName = (t: KernelTables, region: number): string => v101RegionDataFor(t.regions[region]).name;

function kernelGrow(side: KernelSide, raw: number, out: KernelOutcome): void {
  const gain = Math.floor(raw * (1 + side.mods.gearXp) * side.who.talents.xp * (kernelHas(side, PERK_QUICK) ? 1.5 : 1));
  out.xp = gain;
  side.xp += gain;
  let levels = 0;
  while (side.xp >= side.level * 100) { side.xp -= side.level * 100; side.level++; levels++; }
  out.levels = levels;
  if (levels > 0) side.stats = [side.stats[0] + levels, side.stats[1] + levels, side.stats[2] + levels, side.stats[3] + levels];
  let learned: string[] | undefined;
  for (const [level, bit, name] of side.who.masteries) if (side.level >= level && !(side.perks & bit)) { side.perks |= bit; (learned ??= []).push(name); }
  if (learned) out.masteries = learned;
}

const kernelPick = (dice: KernelDice, roll: KernelRoll, seat: KernelSeat, from: readonly number[]): number => from[Math.min(from.length - 1, Math.floor(dice(roll, seat) * from.length))];

/** Uses up a move's actions; the Efficiency Expert sometimes gets one back. */
function kernelSpend(side: KernelSide, seat: KernelSeat, actions: number, dice: KernelDice, out: KernelOutcome): void {
  let spent = 0;
  for (let i = 0; i < actions; i++) if (kernelHas(side, PERK_EXPERT) && dice('free', seat) < side.who.talents.expert) out.free = 'expert'; else spent++;
  side.used += spent;
  out.actions = spent;
}

/**
 * Carries a move out. `s` is changed in place (copy it first to try something); a refused move changes nothing and rolls
 * no die. The order of the dice is part of the rules: a replay rolls them in the same order.
 */
export function kernelPlay(s: KernelState, seat: KernelSeat, move: KernelMove, dice: KernelDice): KernelOutcome {
  const why = kernelRefusal(s, seat, move);
  if (why !== null) return { ok: false, why, seat, move, cash: 0, expected: 0, actions: 0 };
  return kernelCarryOut(s, seat, move, dice);
}

/** Pays for a business and takes it over: the region's only one, or, under the older rule, one of the side's own. */
export function kernelBuyBusiness(s: KernelState, seat: KernelSeat, region: number): void {
  const side = s.sides[seat], price = kernelBusinessPrice(s, region, seat);
  side.cash -= price;
  if (s.rules.contest) { s.owners[region] = seat; s.levels[region]++; } else { side.assets = (side.assets ?? 0) | (1 << region); side.otherWorth += price; }
}

/** kernelPlay without the check, for callers that only offer possible moves (the forecast plays thousands a second). */
export function kernelCarryOut(s: KernelState, seat: KernelSeat, move: KernelMove, dice: KernelDice): KernelOutcome {
  const t = s.rules.tables, side = s.sides[seat], out: KernelOutcome = { ok: true, seat, move, cash: 0, expected: 0, actions: 0 };
  const before = side.cash, actions = kernelMoveActions(s, seat, move);
  switch (move.t) {
    case 'challenge': {
      const site = t.sites[move.site], handicap = kernelHandicap(s, seat), shown = kernelChance(s, seat, move.site, handicap);
      const prize = kernelPrize(s, seat, move.site, move.stake, shown, handicap);
      // The ability changes the chance, not the pay: "Calculate Odds" makes an easy challenge certain, "Tourist Luck" adds 20 points to the second try.
      const able = move.ability === true && side.who.talents.second !== 0; // a second try at the same odds waits for a loss: there is nothing in it for a first attempt
      const chance = kernelAttempt(side.who.talents, shown, site.difficulty, able, move.retry === true);
      let roll = dice('attempt', seat);
      if (roll >= chance && move.spare) { out.spare = true; roll = dice('attempt', seat); }
      const won = roll < chance;
      out.chance = chance; out.roll = roll; out.won = won; out.prize = prize;
      const wins = move.spare ? chance + (1 - chance) * chance : chance;
      out.expected = wins * prize - (1 - wins) * move.stake;
      side.tired = side.tired >= V101_FATIGUE_MAX ? side.tired : Math.min(V101_FATIGUE_MAX, side.tired + V101_FATIGUE_PER_CHALLENGE);
      if (actions === 0 && s.rules.limited) { if (move.retry) out.free = 'retry'; else { out.free = 'free-try'; side.freeTryUsed = true; } } else kernelSpend(side, seat, actions, dice, out);
      if (move.retry || able) side.abilityLeft--;
      if (won) {
        side.cash += prize;
        side.wins[move.site]++;
        side.closed[move.site] = 1;
        if (s.rules.contest?.shared) s.sides[seat === 0 ? 1 : 0].closed[move.site] = 1;
        if (s.rules.contest && s.rules.contest.lead > 0) kernelGainGrip(s, seat, site.region, 1, out);
        side.points += site.points;
        side.streak++;
        side.retry = null;
        out.times = side.wins[move.site];
        kernelGrow(side, ruleExperience(site.difficulty, handicap === 1, side.streak, side.wins[move.site]), out);
      } else {
        side.cash = Math.max(0, side.cash - move.stake);
        side.streak = 0;
        side.retry = side.who.talents.second >= 0 && side.abilityLeft > 0 && !able && !move.retry ? { site: move.site, stake: move.stake } : null;
      }
      out.streak = side.streak;
      break;
    }
    case 'travel': {
      const fare = kernelFare(s, seat, move.to), found = t.found[move.to];
      side.cash = Math.max(0, side.cash - fare);
      side.region = move.to;
      side.visited |= 1 << move.to;
      if (actions === 0 && s.rules.limited) out.free = 'stride';
      side.trips++;
      out.expected = -fare;
      if (found.length > 0) {
        const picked = [kernelPick(dice, 'find', seat, found)];
        if (side.who.talents.find > 0 && dice('find', seat) < side.who.talents.find) picked.push(kernelPick(dice, 'find', seat, found));
        if (kernelHas(side, PERK_TREASURE) && dice('find', seat) < 0.25) picked.push(t.rare[move.to] >= 0 ? t.rare[move.to] : kernelPick(dice, 'find', seat, found));
        const room = Math.max(0, KERNEL_SPACE - side.held);
        out.gained = picked.slice(0, room);
        if (picked.length > room) out.left = picked.slice(room);
        for (const good of out.gained) side.goods[good]++;
        side.held += out.gained.length;
      }
      kernelSpend(side, seat, actions, dice, out);
      break;
    }
    case 'sell': {
      const prices = kernelSale(s, seat, move.good, move.units);
      for (const price of prices) side.cash += price;
      side.goods[move.good] -= move.units;
      side.held -= move.units;
      s.sold[move.good] += move.units;
      if (move.units >= KERNEL_PUSH_UNITS && move.good < t.priced) s.push[move.good] = Math.max(-KERNEL_PUSH_MOST, s.push[move.good] - KERNEL_PUSH);
      out.unitPrices = prices;
      out.lost = [[move.good, move.units]];
      out.expected = side.cash - before;
      kernelSpend(side, seat, actions, dice, out);
      break;
    }
    case 'buy': {
      const prices = kernelPurchase(s, seat, move.good, move.units);
      for (const price of prices) side.cash -= price;
      side.goods[move.good] += move.units;
      side.held += move.units;
      s.bought[move.good] = Math.min(V101_PRESSURE_UNITS_MAX, s.bought[move.good] + move.units);
      out.unitPrices = prices;
      out.gained = prices.map(() => move.good);
      out.expected = side.cash - before;
      kernelSpend(side, seat, actions, dice, out);
      break;
    }
    case 'work':
      side.cash += V101_WORK_WAGE;
      out.expected = V101_WORK_WAGE;
      kernelSpend(side, seat, actions, dice, out);
      break;
    case 'craft': {
      const recipe = t.recipes[move.recipe];
      for (const [good, count] of recipe.inputs) side.goods[good] -= count;
      side.held -= recipe.consumed;
      out.lost = recipe.inputs;
      out.chance = Math.min(1, side.who.craftChance);
      out.won = dice('craft', seat) < side.who.craftChance;
      if (out.won) {
        const gained = [recipe.output];
        if (side.who.craftBack > 0 && dice('craft', seat) < side.who.craftBack) gained.push(kernelPick(dice, 'craft', seat, recipe.inputs.map(([good]) => good)));
        for (const good of gained) side.goods[good]++;
        side.held += gained.length;
        out.gained = gained;
      }
      if (recipe.tourism && side.who.freeTourismCraft) out.free = 'tourism';
      kernelSpend(side, seat, actions, dice, out);
      break;
    }
    case 'stake':
      side.cash -= move.amount;
      if (s.rules.contest && kernelHolder(s, move.region) === (seat === 0 ? 1 : 0)) { const at = (seat === 0 ? 1 : 0) * t.regions.length + move.region; s.stakes[at] = Math.floor(s.stakes[at] / 2); }
      s.stakes[seat * t.regions.length + move.region] += move.amount;
      out.expected = -move.amount;
      out.holder = kernelHolder(s, move.region);
      kernelSpend(side, seat, actions, dice, out);
      break;
    case 'back':
      side.cash -= kernelBackingPrice(s, seat);
      side.backed = (side.backed ?? 0) | (1 << move.region);
      kernelGainGrip(s, seat, move.region, s.rules.contest!.push, out);
      out.expected = side.cash - before;
      kernelSpend(side, seat, actions, dice, out);
      break;
    case 'invest':
      kernelBuyBusiness(s, seat, move.region);
      out.expected = side.cash - before;
      kernelSpend(side, seat, actions, dice, out);
      break;
    case 'decide':
      kernelDoDeed(s, seat, kernelDeed(s, move.option)!, s.asked!);
      side.answer = move.option;
      out.expected = side.cash - before;
      kernelSpend(side, seat, actions, dice, out);
      break;
    case 'cashout': {
      const at = seat * t.regions.length + move.region;
      side.cash += Math.floor(s.stakes[at] * 0.5);
      s.stakes[at] = 0;
      out.expected = side.cash - before;
      out.holder = kernelHolder(s, move.region);
      kernelSpend(side, seat, actions, dice, out);
      break;
    }
    case 'borrow':
      side.loans = [...side.loans, { id: Math.floor(dice('loan', seat) * 1e12).toString(), amount: LOAN_AMOUNT, accrued: 0 }];
      side.cash += LOAN_AMOUNT;
      break;
    case 'repay':
      side.cash -= kernelLoanDue(side.loans[move.loan]);
      side.loans = side.loans.filter((_, i) => i !== move.loan);
      out.expected = side.cash - before;
      break;
    case 'extra':
      side.cash = Math.max(0, side.cash - kernelExtraPrice(s, seat));
      side.granted += move.actions ?? 1;
      side.tired += ruleExtraActionTires(side.bought);
      side.bought++;
      out.expected = side.cash - before;
      break;
  }
  out.cash = side.cash - before;
  return out;
}

/** More influence for a side in a region, and what that changes on the map. */
function kernelGainGrip(s: KernelState, seat: KernelSeat, region: number, points: number, out: KernelOutcome): void {
  const had = kernelHolder(s, region);
  s.sides[seat].influence[region] += points;
  out.holder = kernelHolder(s, region);
  if (out.holder === seat && had !== seat) out.took = true;
}

/** Ends a side's turn: its one-day advantages start again. */
export function kernelEndTurn(s: KernelState, seat: KernelSeat): void {
  const side = s.sides[seat];
  side.retry = null;
  if (seat === 0) side.abilityLeft = side.who.abilityUses;
  s.turn = seat === 0 ? 1 : 0;
}
