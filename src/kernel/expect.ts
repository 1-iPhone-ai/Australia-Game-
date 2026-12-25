// <imports> written by `npm run imports`: do not edit this block
import { LOAN_AMOUNT, LOAN_INTEREST_RATE, OVERRIDE_FATIGUE_DECAY } from '../game/data/regions-challenges-goods';
import { V99_SUPPLY_RECOVERY_KEEP } from '../game/screens/play-screen-v99';
import { V101_FATIGUE_MAX, V101_FATIGUE_PER_CHALLENGE } from '../game/rules/pay-and-challenge-balance';
import { V101_WORK_WAGE } from '../game/advice/advice-you-can-trust';
import { RULE_MASTERY_PAY, RULE_MASTERY_XP, RULE_STREAK_PAY, RULE_STREAK_XP, ruleExtraActionTires, rulePayShare } from './arithmetic';
import { KERNEL_ANY_WEATHER, type KernelEvent, kernelSeasonOn } from './tables';
import {
  kernelChapterOn, type KernelRun, type KernelSeat, type KernelSide, type KernelState, PERK_EXPERT, PERK_GENIUS, PERK_LUCKY, PERK_MOGUL, PERK_QUICK,
  PERK_TREASURE,
} from './state';
import { kernelDecision, kernelDoDeed } from './decisions';
import {
  kernelActionsLeft, kernelAssetNight, kernelAttempt, kernelBackingPrice, kernelBuyBusiness, kernelChance, kernelExtraPrice, kernelFare, kernelGoalValue,
  kernelHolder, kernelLoanDue, type KernelMove, kernelMoveActions, kernelPurchase, kernelSale, kernelUnitSale,
} from './play';
import { kernelFaded, kernelLandPay, kernelLeads } from './night';
// </imports>
// The rules without dice: what a move or a night brings on average. A plan is judged on these averages, because one
// lucky throw says nothing about a plan. The state keeps its shape; cash, experience, wins and closed sites become
// fractions ("won with 60%"), and `spread` adds up how far the real result may lie from the average.

/** The variance that the moves so far have built up, per side, in what the match is decided on: points in a match for points, otherwise cash. */
export interface KernelSpread { readonly v: [number, number]; /** Counts on no action that is only free by chance. */ readonly strict?: boolean }

const kernelBetween = (table: readonly number[], at: number): number => {
  const x = Math.max(0, Math.min(table.length - 1, at)), low = Math.floor(x), high = Math.min(table.length - 1, low + 1);
  return table[low] + (table[high] - table[low]) * (x - low);
};

const kernelRunOf = (chance: readonly number[]): KernelRun => {
  let pay = 0, lucky = 0, xp = 0;
  for (let n = 0; n <= 10; n++) { const p = chance[n]; if (p === 0) continue; pay += p * RULE_STREAK_PAY[Math.min(10, n + 1)]; lucky += p * Math.min(0.5, n * 0.1); xp += p * RULE_STREAK_XP[Math.min(10, n + 1)]; }
  return { chance, pay, lucky, xp };
};
/** A known streak. */
const KERNEL_RUNS: readonly KernelRun[] = Array.from({ length: 11 }, (_, n) => kernelRunOf(Array.from({ length: 11 }, (_x, i) => (i === n ? 1 : 0))));
const kernelRun = (side: KernelSide): KernelRun => side.run ?? KERNEL_RUNS[Math.max(0, Math.min(10, Math.floor(side.streak)))];
/** The streak after an attempt that happens with chance `open` and is won with chance `p`. */
function kernelRunAfter(run: KernelRun, open: number, p: number): KernelRun {
  const next = new Array<number>(11), was = run.chance;
  next[0] = (1 - open) * was[0] + open * (1 - p);
  for (let n = 1; n <= 10; n++) next[n] = (1 - open) * was[n] + open * p * was[n - 1];
  next[10] += open * p * was[10];
  return kernelRunOf(next);
}

/** What the streak and the wins at a site add to a prize, when both are only probable. */
export const kernelMeanStreak = (side: KernelSide): number => { const run = kernelRun(side); return 1 + (side.perks & PERK_LUCKY ? run.lucky : run.pay); };
export const kernelMeanMastery = (side: KernelSide, site: number): number => (side.wins[site] === 0 ? 1 : 1 + kernelBetween(RULE_MASTERY_PAY, side.wins[site] + 1));
/** rulePrize without rounding, for a streak and a mastery that are only probable. */
export function kernelMeanPrize(s: KernelState, seat: KernelSeat, site: number, stake: number, chance: number, handicap = 0): number {
  const side = s.sides[seat], who = side.who;
  let pay = stake * s.rules.tables.sites[site].reward * (s.rules.payCurve ? rulePayShare(chance) : 1);
  pay *= who.talents.prize;
  if (handicap === 2) pay *= 0.9;
  pay *= kernelMeanStreak(side);
  return pay * kernelMeanMastery(side, site);
}

function kernelMeanGrow(side: KernelSide, raw: number): void {
  side.xp += raw * (1 + side.mods.gearXp) * side.who.talents.xp * (side.perks & PERK_QUICK ? 1.5 : 1);
  if (side.xp < side.level * 100) return;
  let levels = 0;
  while (side.xp >= side.level * 100) { side.xp -= side.level * 100; side.level++; levels++; }
  side.stats = [side.stats[0] + levels, side.stats[1] + levels, side.stats[2] + levels, side.stats[3] + levels];
  for (const m of side.who.masteries) if (side.level >= m[0]) side.perks |= m[1];
}

/** What a find in a region sells for on average, at today's prices, where it is found. */
export function kernelMeanFind(s: KernelState, seat: KernelSeat, region: number): number {
  const t = s.rules.tables, side = s.sides[seat], found = t.found[region];
  if (found.length === 0) return 0;
  let sum = 0;
  for (const good of found) sum += good < t.priced ? s.prices[good] : t.basePrice[good];
  const seller = side.who.talents.sale * (side.perks & PERK_GENIUS ? 1.15 : 1);
  return (sum / found.length) * (1 + side.who.talents.find + (side.perks & PERK_TREASURE ? 0.25 : 0)) * seller * 0.97;
}

/** Carries a move out on average. Finds are sold at once, as every sensible player does. `s` is changed in place. */
export function kernelExpect(s: KernelState, seat: KernelSeat, move: KernelMove, spread: KernelSpread): void {
  const t = s.rules.tables, side = s.sides[seat];
  const actions = kernelMoveActions(s, seat, move), costs = side.perks & PERK_EXPERT && !spread.strict ? 1 - side.who.talents.expert : 1;
  if (move.t === 'challenge') {
    const site = t.sites[move.site], shown = kernelChance(s, seat, move.site);
    const prize = kernelMeanPrize(s, seat, move.site, move.stake, shown);
    const who = side.who.talents;
    let p = kernelAttempt(who, shown, site.difficulty, move.ability === true, false);
    let gain = p * prize - (1 - p) * move.stake, wide = p * (1 - p) * (prize + move.stake) * (prize + move.stake);
    if (move.ability) side.abilityLeft--;
    else if (who.second >= 0 && side.abilityLeft > 0) { // the second chance after a loss
      const again = Math.min(0.95, shown + who.second), use = side.abilityLeft > 1 ? 1 : side.abilityLeft;
      gain += use * (1 - p) * (again * prize - (1 - again) * move.stake);
      wide *= 1 - 0.3 * use;
      side.abilityLeft -= use * (1 - p);
      p += use * (1 - p) * again;
    }
    // Whoever loses tries again, so a site takes 1/p attempts on average and every one of them is worth the full amount: "60% closed" means that 40% of those attempts are left, not that the next one is worth less.
    // Somebody whose actions are sometimes free has fractions of an action left on average; such a rest buys that part of an attempt.
    const left = s.rules.limited && actions > 0 ? kernelActionsLeft(s, seat) : 1, share = left < 1 ? Math.max(0, left) : 1, open = share * Math.min(1, (1 - side.closed[move.site]) / p);
    side.cash = Math.max(0, side.cash + open * gain);
    spread.v[seat] += open * (s.rules.goal === 'challenges' ? p * (1 - p) * site.points * site.points : wide);
    side.tired = Math.min(Math.max(side.tired, V101_FATIGUE_MAX), side.tired + V101_FATIGUE_PER_CHALLENGE * open);
    kernelMeanGrow(side, open * p * site.difficulty * 20 * (1 + kernelRun(side).xp) * (1 + kernelBetween(RULE_MASTERY_XP, side.wins[move.site] + 1)));
    side.wins[move.site] += open * p;
    side.closed[move.site] += open * p;
    if (s.rules.contest) { if (s.rules.contest.shared) s.sides[seat === 0 ? 1 : 0].closed[move.site] = side.closed[move.site]; if (s.rules.contest.lead > 0) side.influence[site.region] += open * p; }
    side.points += open * p * site.points;
    side.run = kernelRunAfter(kernelRun(side), open, p);
    if (actions === 0 && s.rules.limited) side.freeTryUsed = true; else side.used += share * actions * costs;
    return;
  }
  side.used += actions * costs;
  switch (move.t) {
    case 'travel':
      side.cash = Math.max(0, side.cash - kernelFare(s, seat, move.to)) + kernelMeanFind(s, seat, move.to);
      side.region = move.to;
      side.visited |= 1 << move.to;
      side.trips++;
      break;
    case 'sell':
      for (const price of kernelSale(s, seat, move.good, move.units)) side.cash += price;
      side.goods[move.good] -= move.units; side.held -= move.units; s.sold[move.good] += move.units;
      break;
    case 'buy':
      for (const price of kernelPurchase(s, seat, move.good, move.units)) side.cash -= price;
      side.goods[move.good] += move.units; side.held += move.units; s.bought[move.good] += move.units;
      break;
    case 'work': side.cash += V101_WORK_WAGE; break;
    case 'craft': {
      const r = t.recipes[move.recipe], p = Math.min(1, side.who.craftChance);
      for (const [good, count] of r.inputs) { side.goods[good] -= count; side.held -= count; }
      side.cash += p * kernelUnitSale(s, seat, r.output, s.sold[r.output]);
      break;
    }
    case 'stake': {
      const foe = (seat === 0 ? 1 : 0) * t.regions.length + move.region;
      if (s.rules.contest && kernelHolder(s, move.region) === (seat === 0 ? 1 : 0)) s.stakes[foe] = Math.floor(s.stakes[foe] / 2);
      side.cash -= move.amount; s.stakes[seat * t.regions.length + move.region] += move.amount;
      break;
    }
    case 'decide': kernelDoDeed(s, seat, kernelDecision(s.asked!).options[move.option].deed, s.asked!); side.answer = move.option; break;
    case 'borrow': side.loans = [...side.loans, { id: '', amount: LOAN_AMOUNT, accrued: 0 }]; side.cash += LOAN_AMOUNT; break;
    case 'repay': side.cash -= kernelLoanDue(side.loans[move.loan]); side.loans = side.loans.filter((_, i) => i !== move.loan); break;
    case 'extra': side.cash = Math.max(0, side.cash - kernelExtraPrice(s, seat)); side.granted += move.actions ?? 1; side.tired += ruleExtraActionTires(side.bought); side.bought++; break;
    case 'back': side.cash -= kernelBackingPrice(s, seat); side.backed = (side.backed ?? 0) | (1 << move.region); side.influence[move.region] += s.rules.contest!.push; break;
    case 'invest': kernelBuyBusiness(s, seat, move.region); break;
    case 'cashout': { const at = seat * t.regions.length + move.region; side.cash += s.stakes[at] * 0.5; s.stakes[at] = 0; break; }
  }
}

/** The night on average: no new event, the average weather, prices on their way back to normal. */
export function kernelExpectNight(s: KernelState): void {
  const t = s.rules.tables, day = s.day + 1, season = kernelSeasonOn(day), contest = s.rules.contest, land = contest ? kernelLandPay(s) : null;
  const chapter = kernelChapterOn(s.rules, day), turned = contest !== null && chapter !== s.chapter, sky = s.skies[0];
  s.day = day;
  s.weather = sky ? sky.weather : KERNEL_ANY_WEATHER;
  if (s.skies.length > 0) s.skies = s.skies.slice(1);
  for (let g = 0; g < t.priced; g++) s.prices[g] += 0.12 * (t.basePrice[g] - s.prices[g]);
  for (let g = 0; g < s.sold.length; g++) { if (s.sold[g] !== 0) s.sold[g] = Math.floor(s.sold[g] * V99_SUPPLY_RECOVERY_KEEP); if (s.bought[g] !== 0) s.bought[g] = Math.floor(s.bought[g] * V99_SUPPLY_RECOVERY_KEEP); }
  if (s.events.length > 0) { const left: KernelEvent[] = []; for (const e of s.events) if (e.left > 1) left.push({ ...e, left: e.left - 1 }); s.events = left; }
  if (sky && sky.event && s.events.length < 3) s.events = [...s.events, sky.event];
  for (const side of s.sides) {
    side.used = 0; side.granted = 0; side.bought = 0; side.freeTryUsed = false; side.trips = 0; side.backed = undefined; side.answer = undefined; side.tired *= OVERRIDE_FATIGUE_DECAY; side.abilityLeft = side.who.abilityUses;
    if (side.mods.later) side.mods = side.mods.later; // sabotage wears off
    if (season !== s.season) for (let k = 0; k < side.closed.length; k++) side.closed[k] = 0;
    if (turned) for (let r = 0; r < side.influence.length; r++) side.influence[r] = kernelFaded(side.influence[r], contest!.keep);
    if (side.loans.length > 0) {
      side.cash = Math.max(0, side.cash - side.loans.reduce((sum, l) => sum + (l.principal ?? l.amount), 0) * LOAN_INTEREST_RATE * side.mods.interest);
      side.loans = side.loans.map(l => (l.accrued > 0 ? l : { ...l, accrued: (l.principal ?? l.amount) * LOAN_INTEREST_RATE })); // from now on it can be paid back without another night's interest
    }
    if (side.perks & PERK_MOGUL) side.cash += 100;
  }
  if (s.rules.mercy && s.rules.goal === 'regions') { // the nights a side has been far ahead: the planners look at this count (mind/ground.ts)
    const held = [kernelGoalValue(s, 0, 'regions'), kernelGoalValue(s, 1, 'regions')];
    s.sides.forEach((side, k) => { side.aheadNights = kernelLeads('regions', held[k], held[1 - k]) ? side.aheadNights + 1 : 0; });
  }
  if (land) { s.sides[0].cash += land[0]; s.sides[1].cash += land[1]; }
  if (turned) { s.star = -1; s.asked = undefined; } // nobody knows yet which region will pay most, and what will be asked
  s.chapter = chapter;
  s.season = season;
  if (s.rules.assets) { s.sides[0].cash += kernelAssetNight(s, 0); s.sides[1].cash += kernelAssetNight(s, 1); }
}
