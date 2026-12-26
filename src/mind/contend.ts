// <imports> written by `npm run imports`: do not edit this block
import { V101_WORK_WAGE } from '../game/advice/advice-you-can-trust';
import { kernelChapterOn, kernelCopy, kernelNightsLeft, kernelRise, type KernelSeat, type KernelState } from '../kernel/state';
import { kernelAsked, kernelDecision, kernelDeedCash, kernelDoDeed } from '../kernel/decisions';
import {
  kernelActionsLeft, kernelBackedToday, kernelBackingPrice, kernelBusinessPay, kernelBusinessPrice, kernelExtraPrice, kernelFare, kernelHolder,
  kernelIncome, type KernelMove, kernelMoveActions, kernelMoveCost, kernelRefusal, kernelStakeLimit, kernelStakeToTake,
} from '../kernel/play';
import { kernelExpect, kernelMeanFind, type KernelSpread } from '../kernel/expect';
import { mindHoldWorth, mindRegionStake } from './goal';
import {
  MIND_STEADY, mindBet, mindChallenge, mindForage, mindGain, mindOffer, mindOfferKind, type MindStyle, mindSurvey, mindTries, mindTrip, mindWins,
  mindWorth,
} from './forage';
import { mindAsset } from './assets';
// </imports>
// What the map is worth under contested rules: influence and the income of a region, sites the other side is about to
// take, and the businesses that only one side can own. The fast player (forage.ts) adds it to what a move pays.

/** How much a contested player cares about the map. Found by playing the settings against each other (tools/lab). */
export interface MindReach {
  /** Weight of the income a region would bring, for both sides together. */
  readonly land: number;
  /** How unsure a lead is: at once, and per night to come. */
  readonly haze: number;
  readonly drift: number;
  /** Share of the value that stays when a chapter turns. */
  readonly carry: number;
  /** What it is worth to take a site before the other side does: a share of what it would bring them, and of what it brings you. */
  readonly deny: number;
  readonly rush: number;
  /** How far it trusts its guess about the other side's next moves (0 = does not look). */
  readonly trust: number;
  /** How much more early cash is worth than late cash, because it can still be put to work (0 = not at all, 1 = as measured). */
  readonly early: number;
  /** How many of the largest stakes it keeps in hand when it puts money into the map. */
  readonly purse: number;
  /** On a contested map moving on costs more than the fare and time is short: it stays until what is left brings less than this share of the best elsewhere (not in a match for points, where fresh sites are the goal), and buys an action that brings this share of what a style asks for. */
  readonly settle: number;
  readonly keen: number;
}
export const MIND_REACH: MindReach = { land: 1, haze: 0.4, drift: 0.4, carry: 0.9, deny: 0.2, rush: 0.15, trust: 0.6, early: 2, purse: 1.5, settle: 0.7, keen: 0.65 };
/** Looks only at its own purse. */
export const MIND_SOLITARY: MindReach = { land: 1, haze: 0.4, drift: 0.4, carry: 0.9, deny: 0, rush: 0, trust: 0, early: 2, purse: 1.5, settle: 0.7, keen: 0.65 };
/** What a dollar of each season is worth beyond its own value at the end (played out with one and the same match, with and without it). */
const MIND_EARLY = [1, 0.35, 0.02, 0];
/** What a dollar that comes in chapter `then` is worth beside one in hand now. */
const mindDollar = (reach: MindReach, now: number, then: number): number => (1 + reach.early * (MIND_EARLY[then] ?? 0)) / (1 + reach.early * (MIND_EARLY[now] ?? 0));
const mindNights = { rules: null as KernelState['rules'] | null, day: 0, chapter: 0, early: 0, sum: 0 };
/** What a dollar on every night from tonight to the end is worth now. The last answer is kept: it changes only with the day. */
function mindNightly(s: KernelState, reach: MindReach): number {
  const last = mindNights;
  if (last.rules === s.rules && last.day === s.day && last.chapter === s.chapter && last.early === reach.early) return last.sum;
  let sum = 0;
  for (let day = s.day; day < s.rules.totalDays; day++) sum += mindDollar(reach, s.chapter, kernelChapterOn(s.rules, day));
  last.rules = s.rules; last.day = s.day; last.chapter = s.chapter; last.early = reach.early; last.sum = sum;
  return sum;
}

/** In how many of your actions the other side will probably have taken each site (0 = not expected), what the site would bring them, and what a win and a backing are worth in each region. */
const mindEta = new Float64Array(64), mindLoss = new Float64Array(64), mindOne = new Float64Array(16), mindBacked = new Float64Array(16);
const MIND_SIGHT = 6;
/** What backing each region and buying its business is worth, less the price, also where the cash is short. */
export const mindBack = new Float64Array(16), mindInvest = new Float64Array(16);

/** Is a site still open after `actions` more of your actions? */
export const mindStillThere = (site: number, actions: number, reach: MindReach): number => (mindEta[site] > 0 && mindEta[site] < actions ? 1 - reach.trust * 0.7 : 1);

/** What a win brings on the goal of the match: money, or points counted in money. */
const mindReward = (s: KernelState, site: number): number => (s.rules.goal === 'challenges' ? mindWorth[site] : mindGain[site]);

/** Guesses the other side's next moves from what everybody can see: where it stands, its cash, its record. */
function mindForesee(s: KernelState, seat: KernelSeat, style: MindStyle): void {
  const other = seat === 0 ? 1 : 0, now = Math.max(0, kernelActionsLeft(s, seat)), pace = s.rules.actions[seat];
  const c = kernelCopy(s), spread: KernelSpread = { v: [0, 0] }, them = c.sides[other], eta = new Float64Array(64), loss = new Float64Array(64);
  them.used = 0; them.granted = 0; them.bought = 0; them.trips = 0; them.backed = undefined; them.abilityLeft = them.who.abilityUses;
  mindEta.fill(0);
  for (let n = 0, done = 0; done < MIND_SIGHT && n < 24; n++) {
    if (kernelActionsLeft(c, other) < 1) { them.used = 0; them.trips = 0; them.backed = undefined; }
    const move = mindForage(c, other, style, undefined, MIND_SOLITARY);
    if (!move) break;
    if (move.t === 'challenge' && eta[move.site] === 0) { eta[move.site] = now + Math.floor(done / s.rules.actions[other]) * pace + 0.5; loss[move.site] = mindReward(s, move.site); }
    if (kernelMoveActions(c, other, move) > 0) done++;
    kernelExpect(c, other, move, spread);
  }
  mindEta.set(eta); mindLoss.set(loss);
}

/** The income a region brings over the rest of the chapter for a lead: what it pays you, minus what it pays the other side. */
const mindHold = (lead: number, need: number, width: number): number => 1 / (1 + Math.exp((need - 0.5 - lead) / width)) - 1 / (1 + Math.exp((need - 0.5 + lead) / width));

/**
 * What `up` more influence changes about who holds a region: until the season turns, and after it, when `keep` of the lead is left.
 * A planner asks before every move it thinks of, and mostly nothing has changed there: the last answer for each region, side and size is kept.
 */
interface MindShift { lead: number; up: number; need: number; width: number; keep: number; now: number; later: number }
const mindShifts: MindShift[] = Array.from({ length: 256 }, () => ({ lead: NaN, up: NaN, need: NaN, width: NaN, keep: NaN, now: 0, later: 0 }));
function mindShift(region: number, seat: KernelSeat, lead: number, up: number, need: number, width: number, keep: number): MindShift {
  const kept = mindShifts[((region & 31) << 3) | (seat << 2) | (up & 3)];
  if (kept.lead === lead && kept.up === up && kept.width === width && kept.need === need && kept.keep === keep) return kept;
  kept.lead = lead; kept.up = up; kept.need = need; kept.width = width; kept.keep = keep;
  kept.now = mindHold(lead + up, need, width) - mindHold(lead, need, width);
  kept.later = mindHold((lead + up) * keep, need, 0.8) - mindHold(lead * keep, need, 0.8);
  return kept;
}

/** What more influence is worth: a function of the region and of how much more (below 0: the other side gains it). */
function mindGround(s: KernelState, seat: KernelSeat, reach: MindReach): (region: number, up: number) => number {
  const c = s.rules.contest!, nights = kernelNightsLeft(s.rules, s.day), width = reach.haze + reach.drift * Math.sqrt(nights), other = seat === 0 ? 1 : 0;
  const more = s.day + nights < s.rules.totalDays, held = reach.land * mindHoldWorth(s, seat); // a match for regions counts who holds them on the last evening
  const later = more ? (reach.land * kernelRise(s.rules, c.income, s.chapter + 1) * 7 * mindDollar(reach, s.chapter, s.chapter + 1) + held) * reach.carry : 0;
  return (r, up) => {
    const pay = reach.land * (kernelIncome(s, r) * nights) + (more ? 0 : held), shift = mindShift(r, seat, s.sides[seat].influence[r] - s.sides[other].influence[r], up, c.lead, width, c.keep);
    return pay * shift.now + (later > 0 ? later * shift.later : 0);
  };
}
/**
 * What the map as it stands pays each side until every evening to come, added up (the first entry = tonight, nothing yet). A region
 * held by influence counts by how firmly it is held, and after the chapter turns by what is left of that.
 */
export function mindMapPays(s: KernelState, evenings: number): Array<[number, number]> {
  const c = s.rules.contest!, all = s.rules.tables.regions.length, ends = kernelNightsLeft(s.rules, s.day), { haze, drift, carry } = MIND_SOLITARY, sums: Array<[number, number]> = [[0, 0]];
  const hold = (lead: number, width: number): number => 1 / (1 + Math.exp((c.lead - 0.5 - lead) / width)), next = kernelRise(s.rules, c.income, s.chapter + 1);
  const lands = Array.from({ length: all }, (_, r) => { // what does not change from night to night
    const owner = s.owners[r], lead = s.sides[0].influence[r] - s.sides[1].influence[r], turns = c.lead > 0 && evenings - 1 > ends;
    return { owner, lead, pay: kernelIncome(s, r), holder: c.lead > 0 ? null : kernelHolder(s, r), shop: owner >= 0 && s.levels[r] > 0 ? kernelBusinessPay(s, r, owner as KernelSeat) * s.levels[r] : 0, later: turns ? carry * next * hold(lead * c.keep, 0.8) : 0, laterTheirs: turns ? carry * next * hold(-lead * c.keep, 0.8) : 0 };
  });
  for (let night = 1; night < evenings; night++) {
    const sum: [number, number] = [...sums[night - 1]], width = haze + drift * Math.sqrt(night);
    for (const { owner, lead, pay, holder, shop, later, laterTheirs } of lands) {
      if (shop !== 0) sum[owner] += shop;
      if (holder !== null) sum[holder] += pay * MIND_KEEPS;
      if (c.lead > 0 && night <= ends) { sum[0] += pay * hold(lead, width); sum[1] += pay * hold(-lead, width); }
      if (c.lead > 0 && night > ends && night <= ends + 7) { sum[0] += later; sum[1] += laterTheirs; }
    }
    sums.push(sum);
  }
  return sums;
}
/** What a win and a backing are worth in every region. */
function mindLandValues(s: KernelState, seat: KernelSeat, reach: MindReach): void {
  const c = s.rules.contest!, n = s.rules.tables.regions.length;
  if (c.lead <= 0) { mindOne.fill(0); mindBacked.fill(0); return; }
  const gain = mindGround(s, seat, reach);
  for (let r = 0; r < n; r++) { mindOne[r] = gain(r, 1); mindBacked[r] = c.push === 1 ? mindOne[r] : gain(r, c.push); }
}

/** The share of the nights to come that a region held by money is counted on: the other side may outbid you. */
const MIND_KEEPS = 0.6;
/** Where money decides who holds a region and the region pays every night: what taking it brings until the end, twice when the other side loses it. */
function mindClaim(s: KernelState, seat: KernelSeat, r: number): number {
  const holder = kernelHolder(s, r), each = kernelIncome(s, r) * (s.rules.totalDays - s.day) * MIND_KEEPS + mindHoldWorth(s, seat);
  return holder === seat ? 0 : (holder === null ? 1 : 2) * each - kernelStakeToTake(s, seat, r);
}

/**
 * How a player weighs the options of a decision (measured with tools/lab/decide.mjs): what an action is worth, as a share of the best that
 * can be done with it; how many of the next actions feel that a region gets easier or is nearer; how much of the other side's gain
 * from the same change counts against it; and which share of all later actions goes on challenges, on the best `sites` of the country.
 */
export const MIND_DECIDE = { action: 0.8, ahead: 3, other: 0.5, tries: 0.47, sites: 10 };

/** The best a side can make of an action now: what is open here, or what a trip leads to. Uses the lists of the survey. */
function mindBestAverage(s: KernelState, seat: KernelSeat, style: MindStyle, reach: MindReach): number {
  const side = s.sides[seat], trip = side.who.talents.stride && side.trips < 1 ? 0 : 1;
  mindSurvey(s, seat, style, side.abilityLeft >= 1 ? side.who.talents.sure : 0);
  mindSurveyMap(s, seat, style, { ...reach, deny: 0, rush: 0, trust: 0 });
  let best = Math.max(V101_WORK_WAGE, mindTrip(s, seat, side.region, 0, 0, 3, null));
  for (let r = 0; r < s.rules.tables.regions.length; r++) {
    const fare = r === side.region ? Infinity : kernelFare(s, seat, r);
    if (fare <= side.cash) best = Math.max(best, mindTrip(s, seat, r, kernelMeanFind(s, seat, r) - fare, trip, 3, null));
  }
  return best;
}

/** What better abilities bring in one later attempt, in dollars or in points: the sites a side would choose from, when all are open, before and after. */
export function mindAbilityWorth(s: KernelState, seat: KernelSeat, style: MindStyle, more: readonly number[], points = false): number {
  const c = kernelCopy(s), side = c.sides[seat], sure = side.who.talents.sure, { sites } = c.rules.tables;
  const best = (): number => {
    mindSurvey(c, seat, style, sure); mindSurveyMap(c, seat, style, MIND_SOLITARY);
    return sites.map((_, k) => k).sort((x, y) => mindWorth[y] - mindWorth[x]).slice(0, MIND_DECIDE.sites).reduce((sum, k) => sum + (points ? mindWins[k] * sites[k].points : mindWorth[k]), 0) / MIND_DECIDE.sites;
  };
  side.closed.fill(0);
  const before = best();
  side.stats = side.stats.map((value, i) => value + more[i]);
  return best() - before;
}

/** The actions still to come, each counted as many times as the stakes will have grown by then. Points do not grow with the stakes. */
export function mindTriesLeft(s: KernelState, seat: KernelSeat): number {
  const cap = s.rules.goal === 'challenges' ? [1] : s.rules.contest!.cap, now = kernelRise(s.rules, cap, s.chapter);
  let left = s.rules.limited ? kernelActionsLeft(s, seat) : s.rules.actions[seat]; // without a limit today counts like every other day
  for (let day = s.day + 1; day < s.rules.totalDays; day++) left += s.rules.actions[seat] * kernelRise(s.rules, cap, kernelChapterOn(s.rules, day)) / now;
  return left;
}

/** What each option of today's decision is worth to a side, in dollars; null where it is not possible, or would leave too little cash to play with. */
export function mindOptions(s: KernelState, seat: KernelSeat, style: MindStyle = MIND_STEADY, reach: MindReach = MIND_SOLITARY): Array<number | null> {
  const asked = kernelAsked(s), other: KernelSeat = seat === 0 ? 1 : 0, side = s.sides[seat];
  if (!asked) return [];
  const cares = style.land ?? 1, land = mindGround(s, seat, cares === 1 ? reach : { ...reach, land: reach.land * cares }), byStake = s.rules.contest!.lead <= 0;
  const best = mindBestAverage(s, seat, style, reach), theirs = s.rules.duel ? mindBestAverage(s, other, MIND_STEADY, reach) : 0, spare = side.cash - reach.purse * kernelStakeLimit(s, seat, 0);
  const left = Math.max(0, s.rules.totalDays - 1 - s.day) * s.rules.actions[seat] + kernelActionsLeft(s, seat);
  return kernelDecision(asked).options.map(({ deed }, option) => {
    const move: KernelMove = { t: 'decide', option }, price = kernelMoveCost(s, seat, move);
    if (kernelRefusal(s, seat, move) !== null || (price > 0 && price > spare)) return null;
    let worth = kernelDeedCash(s, deed) + (deed.actions ?? 0) * best * MIND_DECIDE.action;
    const c = kernelCopy(s);
    kernelDoDeed(c, seat, deed, asked);
    if (byStake) for (const r of [asked.region, asked.other]) {
      const was = r < 0 ? null : kernelHolder(s, r), is = r < 0 ? null : kernelHolder(c, r);
      if (was !== is) worth += cares * ((is === seat ? 1 : is === other ? -1 : 0) - (was === seat ? 1 : was === other ? -1 : 0)) * kernelIncome(s, r) * (s.rules.totalDays - s.day) * MIND_KEEPS;
    } else {
      const up = (deed.here ?? 0) - (deed.theirsHere ?? 0), there = (deed.there ?? 0) - (deed.theirsThere ?? 0);
      if (up !== 0) worth += land(asked.region, up);
      if (there !== 0) worth += land(asked.other, there);
      if (deed.star) worth += mindStarWorth(s, c, seat, reach.land * cares);
    }
    if (deed.stats) worth += mindAbilityWorth(s, seat, style, deed.stats) * MIND_DECIDE.tries * mindTriesLeft(s, seat);
    if (deed.event !== undefined || deed.ride) {
      c.sides[seat].cash = side.cash; c.sides[seat].granted = side.granted; // the money and the action are counted above
      worth += (mindBestAverage(c, seat, style, reach) - best) * Math.min(MIND_DECIDE.ahead, left);
      if (s.rules.duel && deed.event !== undefined) worth -= MIND_DECIDE.other * Math.max(0, mindBestAverage(c, other, MIND_STEADY, reach) - theirs) * MIND_DECIDE.ahead;
    }
    return worth;
  });
}
/** What it is worth that another region pays most until the chapter turns. */
function mindStarWorth(s: KernelState, c: KernelState, seat: KernelSeat, weight: number): number {
  const need = s.rules.contest!.lead, nights = kernelNightsLeft(s.rules, s.day), width = MIND_REACH.haze + MIND_REACH.drift * Math.sqrt(nights), other = seat === 0 ? 1 : 0;
  let worth = 0;
  for (let r = 0; r < s.rules.tables.regions.length; r++) if (kernelIncome(c, r) !== kernelIncome(s, r)) worth += weight * nights * (kernelIncome(c, r) - kernelIncome(s, r)) * mindHold(s.sides[seat].influence[r] - s.sides[other].influence[r], need, width);
  return worth;
}
/** The answer to today's decision, or null when there is nothing to answer. `noise` blurs the judgement of styles that make mistakes. */
export function mindDecide(s: KernelState, seat: KernelSeat, style: MindStyle = MIND_STEADY, noise?: () => number, reach: MindReach = MIND_SOLITARY): KernelMove | null {
  if (!s.asked || s.asked.day !== s.day || s.sides[seat].answer !== undefined) return null;
  let best: KernelMove | null = null, top = 0;
  mindOptions(s, seat, style, reach).forEach((worth, option) => {
    const value = worth === null ? 0 : worth * (noise && style.blur > 0 ? 1 + style.blur * (noise() * 2 - 1) : 1);
    if (value > top) { top = value; best = { t: 'decide', option }; }
  });
  return best;
}

/** Adds the map to the survey: what an attempt is worth with everything it changes, and what else each region offers. */
export function mindSurveyMap(s: KernelState, seat: KernelSeat, style: MindStyle, reach: MindReach): void {
  const t = s.rules.tables, c = s.rules.contest!, side = s.sides[seat];
  if (reach.trust > 0) { // the guess about the other side uses the same lists, so this side's survey is put back afterwards
    const gain = mindGain.slice(), bet = mindBet.slice(), tries = mindTries.slice(), wins = mindWins.slice(), worth = mindWorth.slice();
    mindForesee(s, seat, style.land === undefined ? style : { ...style, land: undefined });
    mindGain.set(gain); mindBet.set(bet); mindTries.set(tries); mindWins.set(wins); mindWorth.set(worth);
  } else mindEta.fill(0);
  const cares = style.land ?? 1;
  mindLandValues(s, seat, cares === 1 ? reach : { ...reach, land: reach.land * cares });
  for (let k = 0; k < t.sites.length; k++) {
    if (mindWins[k] === 0) { mindWorth[k] = 0; continue; }
    const first = mindEta[k] > 0 && c.shared ? reach.trust * mindWins[k] * (reach.deny * mindLoss[k] + reach.rush * mindReward(s, k)) : 0;
    mindWorth[k] = Math.max(0, mindWorth[k] + mindWins[k] * mindOne[t.sites[k].region] + first);
  }
  const nights = mindNightly(s, reach), spare = side.cash - reach.purse * kernelStakeLimit(s, seat, 0), backing = kernelBackingPrice(s, seat);
  for (let r = 0; r < t.regions.length; r++) {
    const price = s.levels[r] < c.owners && (s.owners[r] === -1 || s.owners[r] === seat) ? kernelBusinessPrice(s, r, seat) : Infinity;
    mindInvest[r] = price < Infinity ? kernelBusinessPay(s, r, seat) * nights - price : 0;
    mindBack[r] = c.lead > 0 ? mindBacked[r] - backing : 0;
    const invest = price <= spare ? mindInvest[r] : 0, back = backing <= spare && !(c.once && kernelBackedToday(side, r)) ? mindBack[r] : 0;
    const claim = c.lead <= 0 && kernelStakeToTake(s, seat, r) <= spare ? mindClaim(s, seat, r) : 0;
    mindOffer[r] = cares <= 0 ? 0 : Math.max(0, invest, back, claim);
    mindOfferKind[r] = mindOffer[r] <= 0 ? null : claim >= mindOffer[r] ? 'stake' : invest >= back ? 'invest' : 'back';
  }
}

/**
 * A player who sees one step: what this move brings at once, and for a trip a share of the best thing waiting there. The yardstick for
 * every planner. `noise` blurs its judgement; `claims` says in which regions it puts money into the map (all, when left out).
 */
export function mindOneStep(s: KernelState, seat: KernelSeat, style: MindStyle = MIND_STEADY, noise?: () => number, claims: (region: number) => boolean = () => true): KernelMove | null {
  const t = s.rules.tables, c = s.rules.contest, side = s.sides[seat], here = side.region, last = s.day >= s.rules.totalDays - 1 && kernelActionsLeft(s, seat) <= 1;
  for (let g = 0; g < side.goods.length; g++) if (side.goods[g] >= 1) return { t: 'sell', good: g, units: Math.floor(side.goods[g]) };
  const choice = mindDecide(s, seat, style, noise) ?? mindAsset(s, seat, style, noise);
  if (choice) return choice;
  const left = kernelActionsLeft(s, seat);
  if (left < 1 && (!s.rules.extraAllowed || side.bought >= s.rules.extraMax)) return null;
  const sure = side.abilityLeft >= 1 ? side.who.talents.sure : 0;
  mindSurvey(s, seat, style, sure, noise);
  const nights = c ? kernelNightsLeft(s.rules, s.day) : 0, all = s.rules.totalDays - s.day, spare = side.cash - MIND_SOLITARY.purse * kernelStakeLimit(s, seat, 0), backing = kernelBackingPrice(s, seat);
  const held = mindHoldWorth(s, seat);
  const tip = (r: number, more = 1): number => { // what more influence changes tonight and every night of this chapter
    if (!c || c.lead <= 0) return 0;
    const lead = side.influence[r] - s.sides[seat === 0 ? 1 : 0].influence[r];
    return (kernelIncome(s, r) * nights + held) * ((lead + more >= c.lead && lead < c.lead ? 1 : 0) + (lead <= -c.lead && lead + more > -c.lead ? 1 : 0));
  };
  const site = (k: number): number => (mindWins[k] > 0 ? (c ? mindReward(s, k) : mindGain[k]) + mindWins[k] * tip(t.sites[k].region) : 0);
  let move: KernelMove = { t: 'work' }, value: number = V101_WORK_WAGE;
  for (const k of t.sitesIn[here]) if (site(k) > value) { value = site(k); move = mindChallenge(s, side, k, sure); }
  if (left < 1) { const price = kernelExtraPrice(s, seat); return style.extra > 0 && value > price * style.extra && side.cash > price * 4 ? { t: 'extra' } : null; }
  if (c && claims(here) && s.levels[here] < c.owners && (s.owners[here] === -1 || s.owners[here] === seat) && kernelBusinessPrice(s, here, seat) <= spare) { const v = kernelBusinessPay(s, here, seat) * all - kernelBusinessPrice(s, here, seat); if (v > value) { value = v; move = { t: 'invest', region: here }; } }
  if (c && c.lead > 0 && claims(here) && backing <= spare && !(c.once && kernelBackedToday(side, here))) { const v = tip(here, c.push) - backing; if (v > value) { value = v; move = { t: 'back', region: here }; } }
  if (c && c.lead <= 0 && claims(here) && kernelStakeToTake(s, seat, here) <= spare) { const v = mindClaim(s, seat, here); if (v > value) { value = v; move = { t: 'stake', region: here, amount: mindRegionStake(s, seat, here) }; } }
  for (let r = 0; r < t.regions.length; r++) {
    if (r === here || side.mods.grounded) continue;
    const fare = kernelFare(s, seat, r);
    if (fare > side.cash) continue;
    let top = 0;
    if (!last) for (const k of t.sitesIn[r]) top = Math.max(top, site(k));
    const v = kernelMeanFind(s, seat, r) - fare + 0.8 * top;
    if (v > value) { value = v; move = { t: 'travel', to: r }; }
  }
  return move;
}
