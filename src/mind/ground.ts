// <imports> written by `npm run imports`: do not edit this block
import { MERCY_STREAK_DAYS } from '../game/rival/match-flow';
import { type KernelSeat, type KernelState } from '../kernel/state';
import { kernelHolder, type KernelMove, kernelStakeToTake } from '../kernel/play';
import { kernelLeads } from '../kernel/night';
import { mindPlans } from './rival';
// </imports>
// Matches for regions under Classic rules, where money takes a region and a larger stake takes it back. One region more in
// the middle of the match says little about its end, a full purse says more; towards the end it is the other way round. And
// whoever leads by far for five nights in a row wins early, so that count matters from the first night on. How much each of
// these weighs was learned from 5,400 simulated matches that were played to their end (tools/lab/ground.mjs).

/** Both sides reach for the same regions with money. The other side answers every evening, so whoever plays well looks some evenings ahead here, as on a contested map. Matches that began before V12.0 keep their planner. */
export const mindFights = (s: KernelState): boolean => s.rules.goal === 'regions' && !s.rules.contest && !s.rules.talks && s.rules.duel && mindPlans(s);
/** Where the adviser looks some evenings ahead, instead of planning a tour in which nobody disturbs it. */
export const mindLooksAhead = (s: KernelState): boolean => (s.rules.contest !== null && mindPlans(s)) || mindFights(s);

/** How close a side is to winning early after tonight, as the regions stand now: 0 = not at all, 1 = it wins tonight. */
function mindEarly(s: KernelState, seat: KernelSeat, held: readonly number[]): number {
  const count = s.sides[seat].aheadNights + 1;
  return s.rules.mercy && kernelLeads('regions', held[seat], held[1 - seat]) && s.day + MERCY_STREAK_DAYS - count < s.rules.totalDays ? Math.min(1, count / MERCY_STREAK_DAYS) : 0;
}

/** What an evening says about the end, seen from the human's side: who holds more, who has more cash, whose regions are dear for the other to take, and who is on the way to an early win (as it is, and cubed: the last nights count most). */
export function mindGroundSigns(s: KernelState): number[] {
  const cash = [s.sides[0].cash, s.sides[1].cash], held = [0, 0], firm = [0, 0];
  for (let r = 0; r < s.rules.tables.regions.length; r++) {
    const holder = kernelHolder(s, r); if (holder === null) continue;
    const price = kernelStakeToTake(s, (1 - holder) as KernelSeat, r); held[holder]++; firm[holder] += price / (price + 0.25 * (cash[1 - holder] + 300));
  }
  const mine = mindEarly(s, 0, held), theirs = mindEarly(s, 1, held);
  return [(held[0] - held[1]) / 4, Math.log((cash[0] + 300) / (cash[1] + 300)), firm[0] - firm[1], mine - theirs, mine ** 3 - theirs ** 3];
}

/** What the signs weigh on these days of a match of 29 days; the days between are in between. A shorter match is counted from its end. */
const MIND_GROUND_DAYS = [1, 8, 15, 22, 26, 28, 29];
const MIND_GROUND: readonly (readonly number[])[] = [
  [0.483, 0.802, 0.265, -0.105, -0.085], [0.303, 0.782, 0.502, 0.968, 1.227], [0.384, 0.69, 0.552, 0.582, 2.481], [0.655, 0.862, 0.835, -0.599, 2.173],
  [2.218, 1.191, 0.745, 0.928, 0.771], [4.056, 1.053, 0.692, 0.309, 0.219], [6.605, 0.336, 0.818, 0.006, 0.006]
];
/** How the match stands for a side on such an evening: the log-odds that it wins. */
export function mindGroundScore(s: KernelState, seat: KernelSeat): number {
  const days = MIND_GROUND_DAYS, day = Math.max(1, Math.min(days[days.length - 1], s.day + 30 - s.rules.totalDays)); let k = 0;
  while (k + 2 < days.length && days[k + 1] < day) k++;
  const part = (day - days[k]) / (days[k + 1] - days[k]), sum = mindGroundSigns(s).reduce((all, sign, i) => all + sign * (MIND_GROUND[k][i] * (1 - part) + MIND_GROUND[k + 1][i] * part), 0);
  return seat === 0 ? sum : -sum;
}

/** Stakes worth a look where a side stands: the least that takes the region, and more, so that taking it back costs the other side a part of its cash, or more than all of it. */
export function mindGroundStakes(s: KernelState, seat: KernelSeat): KernelMove[] {
  const region = s.sides[seat].region; if (!mindFights(s) || kernelHolder(s, region) === seat) return [];
  const ten = (n: number): number => Math.ceil(n / 10) * 10, least = ten(kernelStakeToTake(s, seat, region)), theirs = s.sides[1 - seat].cash;
  return [...new Set([least, least + 300, least + ten(theirs * 0.1), least + ten(theirs * 0.3), least + ten(theirs)])].filter(amount => amount <= s.sides[seat].cash).map(amount => ({ t: 'stake', region, amount }));
}
