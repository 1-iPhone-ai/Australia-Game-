// <imports> written by `npm run imports`: do not edit this block
import { AI_SAFETY_BUFFER, MINIMUM_WAGER } from '../game/data/regions-challenges-goods';
import { type KernelSeat, type KernelState } from '../kernel/state';
import { kernelChance, kernelFare, kernelHolder, kernelPrize, kernelStakeToTake } from '../kernel/play';
import { type MindLevel } from './forecast';
// </imports>
// Where the other side goes next, read from what everybody can see: where it stands, its cash, what a trip costs, which
// sites are open for it there and what they are worth, where it has been, and what is found on the way. How much each of
// these counts was measured on matches already played (tools/lab/heading.mjs), so a "40%" comes true four times in ten.

export interface MindHeading { readonly region: number; readonly chance: number }
/** One region the side could go to, and what speaks for it: see MIND_TRIP. */
export interface MindTripFacts { readonly region: number; readonly values: readonly number[] }

/** How much counts at each level: the fare (per $100), open sites, having been there, the price of what is found (per $100), the best site (per $100), a region that can be taken in a match for regions. */
export const MIND_TRIP: Readonly<Record<MindLevel, readonly number[]>> = {
  easy: [-0.94, 0.61, -1.15, 0.75, 0, 0.11], medium: [-2.45, 0.58, -2.65, 1.75, 0.98, 0], hard: [-3.17, 0.41, -3.04, 2.2, 2.7, 0.93], expert: [-1.7, 0.28, 0.62, 0.42, 1.43, 0]
};
/** How many of its trips go anywhere, whatever speaks for it. */
const MIND_SLIP: Readonly<Record<MindLevel, number>> = { easy: 0.03, medium: 0.03, hard: 0.02, expert: 0.01 };
/** How often another trip follows at all with 1, 2 and 3 days left: in a match for money, and in one for points or regions. */
const MIND_TRIPS_LEFT = [[0, 0.62, 0.92], [0.58, 0.85, 0.95]];

/** `reopened`: as if every site were open again, as on the morning after the season turns. */
export function mindTripFacts(s: KernelState, seat: KernelSeat, reopened = false): MindTripFacts[] {
  const { tables: t, goal } = s.rules, side = s.sides[seat], cash = Math.floor(side.cash), list: MindTripFacts[] = [];
  for (let region = 0; region < t.regions.length; region++) {
    if (region === side.region) continue;
    const fare = kernelFare(s, seat, region); if (fare > cash) continue;
    let open = 0, best = 0;
    for (const site of t.sitesIn[region]) {
      if (side.closed[site] && !reopened) continue;
      open++; const chance = kernelChance(s, seat, site), stake = Math.max(MINIMUM_WAGER, Math.min(350, cash - fare));
      best = Math.max(best, chance * kernelPrize(s, seat, site, stake, chance) - (1 - chance) * stake);
    }
    const found = t.found[region], price = found.reduce((sum, good) => sum + (good < t.priced ? s.prices[good] : t.basePrice[good]), 0) / Math.max(1, found.length);
    const take = goal === 'regions' && kernelHolder(s, region) !== seat && cash - fare - kernelStakeToTake(s, seat, region) >= AI_SAFETY_BUFFER ? 1 : 0;
    list.push({ region, values: [fare / 100, open, (side.visited >> region) & 1, price / 100, best / 100, take] });
  }
  return list;
}

/** How likely each region is: the better it looks the likelier, but a part of the trips goes anywhere. */
function mindShares(facts: readonly MindTripFacts[], level: MindLevel): number[] {
  const weigh = facts.map(({ values }) => values.reduce((sum, x, i) => sum + x * MIND_TRIP[level][i], 0)), top = Math.max(...weigh), heat = weigh.map(x => Math.exp(x - top)), all = heat.reduce((a, b) => a + b, 0);
  return heat.map(x => (1 - MIND_SLIP[level]) * x / all + MIND_SLIP[level] / facts.length);
}

/** The likeliest next stops, best first. Never more than 90%: measured, the surest guesses come true about nine times in ten. */
export function mindHeading(s: KernelState, seat: KernelSeat, level: MindLevel = 'medium'): MindHeading[] {
  if (s.over) return [];
  const left = s.rules.totalDays - s.day, any = MIND_TRIPS_LEFT[s.rules.goal === 'money' || s.rules.goal === 'netWorth' ? 0 : 1][left - 1] ?? 1;
  // On the last day of a season half of the trips only start the next morning, when every site is open again.
  const facts = mindTripFacts(s, seat), today = mindShares(facts, level), tomorrow = s.day % 7 === 0 && left > 1 ? mindShares(mindTripFacts(s, seat, true), level) : today;
  return facts.map(({ region }, i) => ({ region, chance: Math.min(0.9, any * (today[i] + tomorrow[i]) / 2) })).filter(x => x.chance >= 0.08).sort((a, b) => b.chance - a.chance || a.region - b.region).slice(0, 3);
}
