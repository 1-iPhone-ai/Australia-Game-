// <imports> written by `npm run imports`: do not edit this block
import { type KernelSeat, type KernelState } from '../kernel/state';
import { kernelActionsLeft, kernelAssetYield, kernelBusinessPrice, type KernelMove, kernelOwnsAsset } from '../kernel/play';
import { type MindStyle } from './forage';
import { type MindLater } from './outlook';
// </imports>
// Businesses under the older rule. Each pays its owner every night until the end, wherever the owner is. Stakes are limited, so cash
// beyond what they need lies idle: a business is worth buying as long as enough nights are left for it to earn more than its price.

/** Knobs for the lab. `keep` = what stays in hand for stakes and fares; `least` = what a purchase has to bring beyond its price, because the action would bring something elsewhere too; `slips` = how often a player who slips thinks of it. */
export const MIND_ASSET = { keep: 1500, least: 600, slips: 0.25 };

/** What buying a region's business adds until the end, on average. Where net worth counts its price is not lost. */
export const mindAssetWorth = (s: KernelState, seat: KernelSeat, region: number): number => kernelAssetYield(s, seat, region) - (s.rules.goal === 'netWorth' ? 0 : kernelBusinessPrice(s, region, seat));

/** The best business a side can buy now with enough left in hand, or -1. */
export function mindBestAsset(s: KernelState, seat: KernelSeat, worth: (region: number) => number, least: number): number {
  const { assets, tables } = s.rules, side = s.sides[seat];
  if (!assets || kernelActionsLeft(s, seat) < assets[seat]) return -1;
  let best = -1, most = least;
  for (let r = 0; r < tables.regions.length; r++) {
    const price = tables.business[r].cost;
    if (price <= 0 || kernelOwnsAsset(side, r) || side.cash - price < MIND_ASSET.keep) continue;
    const value = worth(r);
    if (value > most) { most = value; best = r; }
  }
  return best;
}

/**
 * This morning's days after today with the businesses owned tonight, where they are not the ones it had planned for tonight. A business that
 * was planned for today and is not bought is bought tomorrow (a player who buys none never does); one that was bought early is not paid
 * for again; one that was not planned at all pays on top.
 */
export function mindOnTheseAssets(later: MindLater, then: KernelState, tonight: KernelState, builds: boolean): MindLater {
  const { goal, tables, assets, totalDays } = tonight.rules;
  if (!assets || (goal !== 'money' && goal !== 'netWorth')) return later;
  const nights = Math.max(1, totalDays - then.day), shifts = ([0, 1] as const).map((seat): readonly [number, number] => {
    const was = then.sides[seat].assets ?? 0, is = tonight.sides[seat].assets ?? 0, ends = later.owned?.[seat] ?? 0;
    let once = 0, nightly = 0;
    for (let r = 0; was !== is && r < tables.regions.length; r++) {
      const bit = 1 << r;
      if ((was & bit) === (is & bit)) continue;
      const pay = kernelAssetYield(then, seat, r) / nights, price = goal === 'money' ? kernelBusinessPrice(then, r, seat) : 0;
      if ((was & bit) === 0) { if ((ends & bit) !== 0) once += price + pay; else nightly += pay; } else if (seat === 0 && !builds) nightly -= pay; else once -= price + pay;
    }
    return [once, nightly];
  });
  return shifts.every(([once, nightly]) => once === 0 && nightly === 0) ? later : { ...later, gains: later.gains.map((gain, i) => (i === 0 ? gain : [0, 1].map(k => gain[k] + shifts[k][0] + shifts[k][1] * i) as [number, number])) };
}

/** The business to buy now, or null. In a match for points money is only the means, so nothing is put away there. */
export function mindAsset(s: KernelState, seat: KernelSeat, style: MindStyle, noise?: () => number): KernelMove | null {
  if (!s.rules.assets || s.rules.goal === 'challenges' || style.builds === false) return null;
  const region = mindBestAsset(s, seat, r => mindAssetWorth(s, seat, r), MIND_ASSET.least);
  return region < 0 || (noise !== undefined && style.blur > 0 && noise() >= MIND_ASSET.slips) ? null : { t: 'invest', region };
}
