// <imports> written by `npm run imports`: do not edit this block
import { STREAK_BONUSES } from '../game/data/regions-challenges-goods';
import { V101_BUY_PRESSURE_CAP, V101_BUY_PRESSURE_PER_UNIT, V101_PAYOUT_FLOOR, V101_PAYOUT_KNEE, V101_PAYOUT_SLOPE } from '../game/rules/pay-and-challenge-balance';
// </imports>
// The arithmetic of the game: one function per rule, plain numbers in, plain numbers out.
//
// The older helpers (computeChallengeSuccessChanceCore, computeChallengeRewardCore, computeTravelCostCore and
// v99ComputeSellPrice) hand their numbers to these functions, and so do the live match, the forecast, the rival and the
// Co-Pilot. A rule therefore exists once. The order of the terms and the rounding after each step belong to the rule:
// another order changes the last dollar, and with it every recorded match.

/** Share added for `wins` wins in a row (index 0 to 10; 10 stands for ten and more), read from the streak table. */
const streakShare = (field: 'rewardBonus' | 'xpBonus'): readonly number[] =>
  Array.from({ length: 11 }, (_, wins) => Object.entries(STREAK_BONUSES).reduce((share, [need, tier]) => (wins >= Number(need) ? Math.max(share, tier[field]) : share), 0));
export const RULE_STREAK_PAY = streakShare('rewardBonus');
export const RULE_STREAK_XP = streakShare('xpBonus');
/** Pay and experience added when the same challenge is won again (index = how often it was won, this win included; 4 and more count as 4). */
export const RULE_MASTERY_PAY: readonly number[] = [0, 0, 0.25, 0.5, 1];
export const RULE_MASTERY_XP: readonly number[] = [0, 0, 0.5, 1, 2];

/** The chance of winning a challenge, from 10% to the match's ceiling. `ground` is the contested-rules edge in a held region (0 elsewhere). */
export function ruleChance(stat: number, difficulty: number, talent: number, level: number, weather: number, season: number, event: number, underdog: number, leader: number, tired: number, sabotage: number, gear: number, ceiling: number, ground: number): number {
  const raw = 0.5 + stat * 0.05 - difficulty * 0.1 + talent + level * 0.02 + weather + season + event + underdog - leader - tired - sabotage + gear + ground;
  return Math.min(ceiling, Math.max(0.1, raw));
}

/** The share of a challenge's multiplier a win pays: all of it up to a 50% chance, then less, down to 45%. */
export function rulePayShare(chance: number): number {
  const p = Math.max(0, Math.min(1, chance));
  return p <= V101_PAYOUT_KNEE ? 1 : Math.max(V101_PAYOUT_FLOOR, 1 - (p - V101_PAYOUT_KNEE) * V101_PAYOUT_SLOPE);
}

/** What a win pays on top of the stake. `own` = the character's factor on winnings, `streak` = wins in a row before this one, `times` = how often this challenge is won, this win included. */
export function rulePrize(stake: number, multiplier: number, share: number, own: number, leader: boolean, lucky: boolean, streak: number, times: number): number {
  let pay = share !== 1 && share > 0 ? Math.floor(stake * multiplier * share) : Math.floor(stake * multiplier);
  if (own !== 1) pay = Math.floor(pay * own);
  if (leader) pay = Math.floor(pay * 0.9);
  if (lucky) {
    if (streak > 0) pay = Math.floor(pay * (1 + Math.min(0.5, streak * 0.1)));
  } else {
    const more = RULE_STREAK_PAY[Math.min(10, streak + 1)];
    if (more) pay = Math.floor(pay * (1 + more));
  }
  const again = RULE_MASTERY_PAY[Math.min(4, times)];
  return again > 0 ? Math.floor(pay * (1 + again)) : pay;
}

/** Experience before the character's own bonus: 20 per level of difficulty, more for a streak and for a challenge won before. */
export function ruleExperience(difficulty: number, underdog: boolean, streakAfter: number, times: number): number {
  let xp = difficulty * 20;
  if (underdog) xp = Math.floor(xp * 1.25);
  const streak = RULE_STREAK_XP[Math.min(10, Math.max(0, streakAfter))];
  if (streak) xp = Math.floor(xp * (1 + streak));
  const again = RULE_MASTERY_XP[Math.min(4, times)];
  return again > 0 ? Math.floor(xp * (1 + again)) : xp;
}

/** A trip's price before the character's discounts. */
export const RULE_FARE_NEAR = 200;
export const RULE_FARE_FAR = 500;
export const RULE_FARE_TASMANIA = 800;
export const RULE_FARE_FAST = 300;

/** The character's own discount on a fare. */
export function ruleFareForPerson(base: number, own: number, globeTrotter: boolean, negotiator: boolean): number {
  let fare = base;
  fare *= own;
  if (globeTrotter) fare *= 0.85;
  if (negotiator) fare *= 0.8;
  return fare;
}

/** A trip next door, or to an island territory: the personal fare under today's conditions. */
export function ruleFareNear(personal: number, conditions: number, standing: number, gear: number): number {
  const fare = personal * conditions * standing;
  return Math.floor(gear > 0 ? fare * (1 - gear) : fare);
}

/** A long trip on the mainland or to Tasmania. */
export function ruleFareFar(personal: number, conditions: number, gear: number, underdog: boolean, leader: boolean): number {
  let fare = personal * conditions;
  if (gear > 0) fare *= 1 - gear;
  if (underdog) fare *= 0.75;
  if (leader) fare *= 1.05;
  return Math.floor(fare);
}

/** How much of the price is left when `sold` units already went to the market: 1% less for each, at most 25% less. */
export function ruleOversupply(sold: number): number {
  return 1 - Math.min(0.25, sold * 0.01);
}

/** What one unit sells for: the list price, then each condition in turn, rounded down after every step (1 = no effect). */
export function ruleSale(list: number, demand: number, oversupply: number, events: readonly number[], season: number, seller: readonly number[]): number {
  let price = Math.floor(Math.floor(list * demand) * oversupply);
  for (let i = 0; i < events.length; i++) price = Math.floor(price * events[i]);
  if (season !== 1) price = Math.floor(price * season);
  for (let i = 0; i < seller.length; i++) price = Math.floor(price * seller[i]);
  return price;
}

/** What the next unit costs when `bought` units were bought before it: 1% dearer each, at most 25%. */
export function rulePurchase(gross: number, tariff: number, bought: number): number {
  return Math.round(gross * (1 + tariff) * (1 + Math.min(V101_BUY_PRESSURE_CAP, V101_BUY_PRESSURE_PER_UNIT * Math.max(0, bought + 1))));
}

/** One more action today: 500, half as much again for each one already bought, and more for the very rich. */
export function ruleExtraAction(base: number, bought: number, wealth: number): number {
  return Math.round(base * Math.pow(1.5, bought) * Math.max(1, Math.floor(wealth / 50000)));
}

/** What an extra action adds to tiredness: nothing for the first, 3 points for the second, 5 for any later one. */
export function ruleExtraActionTires(bought: number): number {
  return bought === 0 ? 0 : bought === 1 ? 0.03 : 0.05;
}
