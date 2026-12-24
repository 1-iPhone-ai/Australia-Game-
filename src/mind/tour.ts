// <imports> written by `npm run imports`: do not edit this block
import { V101_WORK_WAGE } from '../game/advice/advice-you-can-trust';
import { KERNEL_ANY_WEATHER, kernelSeasonOn } from '../kernel/tables';
import { kernelChapterOn, kernelCopy, type KernelSeat, type KernelSide, type KernelState, PERK_FREE_TRY } from '../kernel/state';
import { kernelActionsLeft, kernelExtraPrice, kernelFare, type KernelMove } from '../kernel/play';
import { kernelMeanFind } from '../kernel/expect';
import {
  MIND_REST, MIND_STEADY, mindBorrow, mindChallenge, mindForage, mindOffer, mindOfferMove, mindRepay, type MindStyle, mindSurvey, mindTries, mindTrip,
  mindWorth,
} from './forage';
import { mindAsset } from './assets';
import { MIND_REACH, MIND_SOLITARY, type MindReach, mindStillThere, mindSurveyMap } from './contend';
// </imports>
// The planner. It works out the best tour through the country for the rest of the season: which regions, in which order,
// and which sites there. The answer hangs on one number, the price of an action: what the last action of the season still
// brings. A site is worth an attempt when it brings more than that; a region is worth the trip when its sites together do.
// What lies further ahead counts for less, because the other side is travelling too.

export interface MindTour {
  /** The regions to visit, in order, after the one where the side stands. */
  readonly stops: readonly number[];
  /** What the last action of the season still brings. */
  readonly price: number;
  /** What the tour brings beyond that price. */
  readonly value: number;
}

/** Knobs for the lab. */
export const MIND_TUNE = { budget: 1.4, fade: 0.01, fadeShared: 0.03, press: 0, broke: 100 };

/** The rest of a season is looked at in steps of two actions; `at step × region` says what a region still offers then. */
const MIND_STEPS = 16, MIND_STEP = 2;
const mindSurplus = new Float64Array(16 * MIND_STEPS), mindUses = new Float64Array(16 * MIND_STEPS), mindFind = new Float64Array(16), mindFares = new Float64Array(256);
let mindDpValue = new Float64Array(0), mindDpUsed = new Float64Array(0), mindDpFrom = new Int16Array(0);

/** Actions a side has until the sites reopen (or the match ends), today's included. */
export function mindActionsAhead(s: KernelState, seat: KernelSeat): number {
  let days = 0;
  while (s.day + days + 1 < s.rules.totalDays && kernelSeasonOn(s.day + days + 1) === kernelSeasonOn(s.day)) days++;
  return Math.max(0, kernelActionsLeft(s, seat)) + days * s.rules.actions[seat];
}

const mindStepAt = (used: number): number => Math.min(MIND_STEPS - 1, Math.floor(used / MIND_STEP));

/** The best tour when an action costs `price`. Fills mindSurplus and mindUses; returns the best end state. */
function mindTourAt(s: KernelState, side: KernelSide, price: number, budget: number, trip: number, reach: MindReach | null): { value: number; used: number; end: number } {
  const t = s.rules.tables, n = t.regions.length, here = side.region, keep = 1 - (reach ? MIND_TUNE.fadeShared : MIND_TUNE.fade), steps = Math.min(MIND_STEPS, Math.ceil(budget / MIND_STEP) + 1);
  for (let step = 0, rest = 1; step < steps; step++, rest *= Math.pow(keep, MIND_STEP)) for (let r = 0; r < n; r++) {
    let sum = 0, uses = 0;
    for (const k of t.sitesIn[r]) { const v = mindWorth[k] * rest * (reach ? mindStillThere(k, step * MIND_STEP, reach) : 1); if (v > price) { sum += (v - price) * mindTries[k]; uses += mindTries[k]; } }
    if (mindOffer[r] * rest > price) { sum += mindOffer[r] * rest - price; uses++; }
    mindSurplus[step * n + r] = sum; mindUses[step * n + r] = uses;
  }
  const size = 1 << n;
  if (mindDpValue.length < size * n) { mindDpValue = new Float64Array(size * n); mindDpUsed = new Float64Array(size * n); mindDpFrom = new Int16Array(size * n); }
  mindDpValue.fill(-Infinity, 0, size * n);
  let best = 0, end = -1, used = mindUses[here];
  const start = 1 << here, first = mindStepAt(mindUses[here] + trip);
  for (let r = 0; r < n; r++) {
    if (r === here || mindFares[here * n + r] > side.cash) continue;
    const at = (start | (1 << r)) * n + r;
    mindDpValue[at] = mindFind[r] - mindFares[here * n + r] - price * trip + mindSurplus[first * n + r];
    mindDpUsed[at] = mindUses[here] + trip + mindUses[first * n + r];
    mindDpFrom[at] = -1;
  }
  for (let set = 0; set < size; set++) {
    if (!(set & start)) continue;
    for (let r = 0; r < n; r++) {
      const at = set * n + r, value = mindDpValue[at];
      if (value === -Infinity) continue;
      if (value > best) { best = value; end = at; used = mindDpUsed[at]; }
      if (mindDpUsed[at] >= budget) continue;
      const step = mindStepAt(mindDpUsed[at] + 1);
      for (let q = 0; q < n; q++) {
        if (set & (1 << q)) continue;
        const to = (set | (1 << q)) * n + q, v = value + mindFind[q] - mindFares[r * n + q] - price + mindSurplus[step * n + q];
        if (v > mindDpValue[to]) { mindDpValue[to] = v; mindDpUsed[to] = mindDpUsed[at] + 1 + mindUses[step * n + q]; mindDpFrom[to] = r; }
      }
    }
  }
  return { value: best + mindSurplus[here], used, end };
}

/** Finds the price of an action and the tour that goes with it. The survey lists must be filled. */
function mindFindTour(s: KernelState, seat: KernelSeat, budget: number, trip: number, reach: MindReach | null, avoid = -1): MindTour {
  const t = s.rules.tables, side = s.sides[seat], n = t.regions.length, home = side.region;
  for (let r = 0; r < n; r++) mindFind[r] = kernelMeanFind(s, seat, r);
  for (let from = 0; from < n; from++) { side.region = from; for (let to = 0; to < n; to++) mindFares[from * n + to] = from === to ? 0 : kernelFare(s, seat, to); }
  side.region = home;
  if (avoid >= 0) for (let from = 0; from < n; from++) mindFares[from * n + avoid] = Infinity;
  let low: number = V101_WORK_WAGE, high = 0;
  for (let k = 0; k < t.sites.length; k++) if (mindWorth[k] > high) high = mindWorth[k];
  for (let r = 0; r < n; r++) if (mindOffer[r] > high) high = mindOffer[r];
  let found = mindTourAt(s, side, low, budget, trip, reach), price = low;
  if (found.used > budget) {
    for (let i = 0; i < 8; i++) {
      const middle = (low + high) / 2, tour = mindTourAt(s, side, middle, budget, trip, reach);
      if (tour.used > budget) low = middle; else high = middle;
    }
    price = high; found = mindTourAt(s, side, price, budget, trip, reach);
  }
  const stops: number[] = [];
  for (let at = found.end; at >= 0;) { const r = at % n, set = (at - r) / n, from = mindDpFrom[at]; stops.unshift(r); if (from < 0) break; at = (set & ~(1 << r)) * n + from; }
  return { stops, price, value: found.value };
}

/**
 * What a side can expect of `actions` more actions of the season that `day` belongs to, with every site open, in weather of every
 * kind: the best tour, its fares paid, in dollars (points counted in money). `grown` = the levels it will have gained by then.
 * Smooth, so two of them can be compared: the tour is valued together with the price of its actions, which does not jump when
 * another road becomes the best.
 */
export function mindSeason(s: KernelState, seat: KernelSeat, style: MindStyle, day: number, actions: number, grown = 0): number {
  const c = kernelCopy(s), side = c.sides[seat], reach = c.rules.contest ? MIND_SOLITARY : null;
  c.season = kernelSeasonOn(day); c.chapter = kernelChapterOn(c.rules, day); c.weather = KERNEL_ANY_WEATHER; c.events = []; side.closed.fill(0); side.tired = 0; side.mods = side.mods.later ?? side.mods; side.level += grown; side.stats = side.stats.map(value => value + grown);
  mindSurvey(c, seat, style, 0);
  if (reach) mindSurveyMap(c, seat, style, reach);
  const tour = mindFindTour(c, seat, actions, 1, reach);
  return tour.value + tour.price * actions;
}

/** The planner's next move, or null to end the turn. */
export function mindTour(s: KernelState, seat: KernelSeat, style: MindStyle = MIND_STEADY, reach: MindReach = MIND_REACH): KernelMove | null {
  const t = s.rules.tables, contest = s.rules.contest !== null, side = s.sides[seat], here = side.region;
  for (let g = 0; g < side.goods.length; g++) if (side.goods[g] >= 1) return { t: 'sell', good: g, units: Math.floor(side.goods[g]) };
  const owed = mindRepay(s, seat) ?? mindBorrow(s, seat) ?? mindAsset(s, seat, style);
  if (owed) return owed;
  if (side.mods.grounded) return mindForage(s, seat, style, undefined, reach); // sabotage keeps it here today: whatever pays in this region
  const left = kernelActionsLeft(s, seat), freeTry = (side.perks & PERK_FREE_TRY) !== 0 && !side.freeTryUsed && s.rules.limited;
  const mayBuy = style.extra > 0 && s.rules.extraAllowed && side.bought < s.rules.extraMax;
  const trip = side.who.talents.stride && side.trips < 1 ? 0 : 1;
  if (left < MIND_REST && !freeTry && trip > 0 && !mayBuy) return null;
  const sure = side.abilityLeft >= 1 ? side.who.talents.sure : 0;
  mindSurvey(s, seat, style, sure);
  if (contest) mindSurveyMap(s, seat, style, reach);
  const tour = mindFindTour(s, seat, mindActionsAhead(s, seat) * MIND_TUNE.budget, trip, contest ? reach : null, style.avoid);
  let best = -1, stay = 0, offer: KernelMove | null = null;
  for (const k of t.sitesIn[here]) { const gain = mindWorth[k] * Math.min(1, mindTries[k]); if (gain > stay) { stay = gain; best = k; } }
  if (mindOffer[here] > stay) { stay = mindOffer[here]; offer = mindOfferMove(s, seat, here); }
  const act = (): KernelMove => offer ?? mindChallenge(s, side, best, sure);
  if (left < 1) {
    if (freeTry && best >= 0) return mindChallenge(s, side, best, sure);
    if (left >= MIND_REST && offer === null && stay > V101_WORK_WAGE) return mindChallenge(s, side, best, sure);
    if (trip === 0 && stay <= tour.price && tour.stops.length > 0) return { t: 'travel', to: tour.stops[0] };
    const price = kernelExtraPrice(s, seat);
    return mayBuy && stay > price * style.extra && side.cash > price * 4 ? { t: 'extra' } : null;
  }
  // The other side may be heading for something better than what is left here: `press` looks at the first stop's average too.
  const hurry = MIND_TUNE.press > 0 && tour.stops.length > 0 ? mindTrip(s, seat, tour.stops[0], mindFind[tour.stops[0]] - mindFares[here * t.regions.length + tour.stops[0]], trip, 9, contest ? reach : null) : 0;
  if (stay > 0 && (stay >= tour.price + MIND_TUNE.press * Math.max(0, hurry - tour.price) || tour.stops.length === 0 || here === style.home) && stay > V101_WORK_WAGE) return act();
  if (tour.stops.length > 0) return { t: 'travel', to: tour.stops[0] };
  // No tour at that price: the sites that are left are worth the same everywhere. Then the best single trip decides.
  return stay > V101_WORK_WAGE ? act() : mindForage(s, seat, style, undefined, reach);
}
