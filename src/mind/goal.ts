// <imports> written by `npm run imports`: do not edit this block
import { type KernelSeat, type KernelState } from '../kernel/state';
import { kernelHolder, kernelStakeToTake } from '../kernel/play';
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

/**
 * What each region offers a side that plays for regions: a region nobody holds counts once, one of the other side twice, because it also
 * loses it. A side that grabs does not wait or weigh: it takes the region where it stands as soon as it can pay.
 */
export function mindRegionOffer(s: KernelState, seat: KernelSeat, region: number, grabs = false): number {
  const cash = s.sides[seat].cash, holder = kernelHolder(s, region), late = mindProgress(s) ** 2;
  if (holder === seat) return 0;
  if (grabs) return cash - kernelStakeToTake(s, seat, region) < MIND_GOAL.reserve ? 0 : region === s.sides[seat].region ? 1e6 : MIND_GOAL.lure;
  const price = kernelStakeToTake(s, seat, region), dares = MIND_GOAL.most + (MIND_GOAL.all - MIND_GOAL.most) * late;
  if (price > cash * dares) return 0;
  return Math.max(0, (holder === null ? 1 : 2) * cash * (MIND_GOAL.early + (MIND_GOAL.late - MIND_GOAL.early) * late) - price);
}
