// <imports> written by `npm run imports`: do not edit this block
import { type KernelSeat, type KernelState } from '../kernel/state';
import { kernelHolder, kernelStakeToTake } from '../kernel/play';
import { mindPlans } from './rival';
// </imports>
// What a match counts. The planners reckon in money; here a challenge point and a region get a price, so that the same
// planners play for the most points or the most regions too. Under the goals money and net worth nothing is added.

/**
 * Knobs for the lab: what a point is worth, and which share of its cash a side gives for a region on the first and on the last day.
 * `reserve` and `lure`: what a side that grabs regions keeps, and what a region elsewhere adds to a trip for it.
 */
export const MIND_GOAL = { point: 2000, early: 0.06, late: 0.8, most: 0.4, all: 0.7, end: 0.25, reserve: 600, lure: 300 };

/** How far the match has gone: 0 on the first day, 1 on the last one that is played. */
const mindProgress = (s: KernelState): number => Math.max(0, Math.min(1, (s.day - 1) / Math.max(1, s.rules.totalDays - 2)));

/** What the match goal adds to winning a site. */
export const mindPointWorth = (s: KernelState, site: number): number => (s.rules.goal === 'challenges' ? s.rules.tables.sites[site].points * MIND_GOAL.point : 0);

/** What it is worth to hold one more region at the end, where influence decides who holds it: a share of the cash that grows towards the last day. 0 in a match that does not count regions. */
export const mindHoldWorth = (s: KernelState, seat: KernelSeat): number => (s.rules.goal === 'regions' ? s.sides[seat].cash * (MIND_GOAL.early + (MIND_GOAL.late - MIND_GOAL.early) * mindProgress(s) ** 2) : 0);

/** The stake that takes a region, in tens; in a match for regions with something on top on the last days, because the other side may still answer. */
export function mindRegionStake(s: KernelState, seat: KernelSeat, region: number): number {
  const cash = s.sides[seat].cash, price = Math.ceil(kernelStakeToTake(s, seat, region) / 10) * 10, late = s.rules.goal === 'regions' ? Math.max(0, mindProgress(s) * 5 - 4) : 0;
  return Math.min(Math.floor(cash), price + Math.max(0, Math.floor((cash - price) * MIND_GOAL.end * late / 10) * 10));
}

/** Tonight the regions are counted: cash is only the way to them. Matches that began before V12.0 keep their planner. */
const mindLastCall = (s: KernelState): boolean => s.day >= s.rules.totalDays - 1 && mindPlans(s);
/** The most a side gives for one region now. One that grabs keeps a reserve; one that weighs gives a share of its cash that grows towards the end, and all of it on the last day. */
export const mindRegionLimit = (s: KernelState, seat: KernelSeat, grabs = false): number =>
  s.rules.talks ? 0 : mindLastCall(s) ? s.sides[seat].cash : (grabs ? s.sides[seat].cash - MIND_GOAL.reserve : s.sides[seat].cash * (MIND_GOAL.most + (MIND_GOAL.all - MIND_GOAL.most) * mindProgress(s) ** 2));

/**
 * What each region offers a side that plays for regions: a region nobody holds counts once, one of the other side twice, because it also
 * loses it. A side that grabs does not wait or weigh: it takes the region where it stands as soon as it can pay.
 */
export function mindRegionOffer(s: KernelState, seat: KernelSeat, region: number, grabs = false): number {
  const cash = s.sides[seat].cash, holder = kernelHolder(s, region), late = mindProgress(s) ** 2;
  if (holder === seat) return 0;
  const price = kernelStakeToTake(s, seat, region);
  if (price > mindRegionLimit(s, seat, grabs)) return 0;
  if (grabs) return region === s.sides[seat].region ? 1e6 : MIND_GOAL.lure;
  if (mindLastCall(s)) return (holder === null ? 1 : 2) * Math.max(1000, cash);
  return Math.max(0, (holder === null ? 1 : 2) * cash * (MIND_GOAL.early + (MIND_GOAL.late - MIND_GOAL.early) * late) - price);
}
