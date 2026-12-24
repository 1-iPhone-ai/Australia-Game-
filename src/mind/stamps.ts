// <imports> written by `npm run imports`: do not edit this block
import { MINIMUM_WAGER } from '../game/data/regions-challenges-goods';
import { ruleChance } from '../kernel/arithmetic';
import { type KernelSeat, type KernelState, PERK_FREE_TRY } from '../kernel/state';
import { kernelActionsLeft, kernelExtraPrice, kernelFare, kernelHandicap, type KernelMove, kernelStat } from '../kernel/play';
import { MIND_STEADY, mindBorrow, mindChallenge, mindForage, mindGain, mindRepay, type MindStyle, mindSurvey, mindTries, mindWins } from './forage';
// </imports>
// The planner of a Grand Tour. There a match is a race: the first win in every region brings its stamp, and with all of them the
// final opens in one region. Money is only the means: it pays the fares, and what is left over buys time.

/** What a side still needs: one bit for every region without its stamp, and the region where the final waits. */
export interface MindPassport { readonly missing: number; readonly final: number }

/** The chance to win the final: it asks for all four abilities at difficulty 4, and neither weather nor season nor events reach it. */
export function mindFinalChance(s: KernelState, seat: KernelSeat): number {
  const side = s.sides[seat], hand = kernelHandicap(s, seat);
  return ruleChance(kernelStat(side, 4), 4, side.who.talents.chance, side.level, 0, 0, 0, hand === 1 ? 0.1 : 0, hand === 2 ? 0.05 : 0, side.tired, side.mods.jitters, side.mods.gearChance?.finale || 0, s.rules.ceiling, 0);
}

/** Knobs for the lab. `cash` = how many dollars of a win count as much as the whole chance to win; `keep` = what stays in hand, beside the fares, when an action is bought. */
export const MIND_STAMPS = { cash: 6000, keep: 400, each: 100 };

const mindWayCost = new Float64Array(256 * 8), mindWayNext = new Int8Array(256 * 8), mindWayFares = new Float64Array(64);
/** The cheapest way through every region that is missing, the final last: the regions in order. Fares are today's. */
export function mindStampWay(s: KernelState, seat: KernelSeat, { missing, final }: MindPassport): { readonly stops: readonly number[]; readonly fares: number } {
  const n = 8, side = s.sides[seat], here = side.region, all = missing & ~(1 << final) & ~(1 << here) & 255;
  for (let from = 0; from < n; from++) { side.region = from; for (let to = 0; to < n; to++) mindWayFares[from * n + to] = from === to ? 0 : kernelFare(s, seat, to); }
  side.region = here;
  // `rest` = regions still to visit, from the last one back to the first: the price of the best way on from region r.
  for (let rest = 0; rest < 256; rest++) {
    if ((rest & all) !== rest) continue;
    for (let r = 0; r < n; r++) {
      let least = rest === 0 ? mindWayFares[r * n + final] : Infinity, next = rest === 0 && r !== final ? final : -1;
      for (let q = 0; q < n; q++) { if (!(rest & (1 << q)) || q === r) continue; const cost = mindWayFares[r * n + q] + mindWayCost[(rest & ~(1 << q)) * n + q]; if (cost < least) { least = cost; next = q; } }
      mindWayCost[rest * n + r] = least; mindWayNext[rest * n + r] = next;
    }
  }
  const stops: number[] = [];
  for (let rest = all, at = here; ;) { const next = mindWayNext[rest * n + at]; if (next < 0) break; stops.push(next); rest &= ~(1 << next); at = next; if (at === final && rest === 0) break; }
  return { stops, fares: mindWayCost[all * n + here] };
}

/** The site of this region that brings its stamp soonest, or -1. The survey lists must be filled. */
function mindStampSite(s: KernelState, region: number): number {
  let best = -1, most = 0;
  for (const k of s.rules.tables.sitesIn[region]) { const value = mindTries[k] > 0 ? mindWins[k] + mindGain[k] / MIND_STAMPS.cash : 0; if (value > most) { most = value; best = k; } }
  return best;
}

/** The next move of the race, 'final' for the final itself, or null to end the turn. */
export function mindStamps(s: KernelState, seat: KernelSeat, pass: MindPassport, style: MindStyle = MIND_STEADY): KernelMove | 'final' | null {
  const t = s.rules.tables, side = s.sides[seat], here = side.region;
  for (let g = 0; g < side.goods.length; g++) if (side.goods[g] >= 1) return { t: 'sell', good: g, units: Math.floor(side.goods[g]) };
  const owed = mindRepay(s, seat) ?? mindBorrow(s, seat);
  if (owed) return owed;
  const left = kernelActionsLeft(s, seat), freeTry = (side.perks & PERK_FREE_TRY) !== 0 && !side.freeTryUsed && s.rules.limited, freeTrip = side.who.talents.stride && side.trips < 1;
  const sure = side.abilityLeft >= 1 ? side.who.talents.sure : 0, way = mindStampWay(s, seat, pass), next = way.stops[0] ?? -1, fare = next < 0 ? 0 : kernelFare(s, seat, next), needs = (pass.missing >> here) & 1;
  mindSurvey(s, seat, style, sure);
  if (left < 1) {
    if (needs && freeTry) { const site = mindStampSite(s, here); if (site >= 0) return mindChallenge(s, side, site, sure); }
    if (!needs && freeTrip && next >= 0 && !side.mods.grounded && side.cash >= fare + MINIMUM_WAGER) return { t: 'travel', to: next };
    const price = kernelExtraPrice(s, seat), buys = style.extra > 0 && s.rules.extraAllowed && s.rules.limited && side.bought < s.rules.extraMax;
    return buys && side.cash - price >= MIND_STAMPS.keep + way.fares + MIND_STAMPS.each * way.stops.length ? { t: 'extra' } : null;
  }
  if (needs) { const site = mindStampSite(s, here); if (site >= 0) return mindChallenge(s, side, site, sure); }
  if (pass.missing === 0 && here === pass.final) return side.cash >= MINIMUM_WAGER ? 'final' : mindForage(s, seat, { ...style, home: here, builds: false });
  if (next >= 0 && !side.mods.grounded && side.cash >= fare + MINIMUM_WAGER) return { t: 'travel', to: next };
  // Not enough for the fare, or kept here for today: whatever pays here, and the trip when there is enough.
  const pays = mindForage(s, seat, { ...style, home: here, builds: false });
  return pays && pays.t === 'travel' ? { t: 'work' } : pays;
}
