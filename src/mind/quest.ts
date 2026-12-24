// <imports> written by `npm run imports`: do not edit this block
import { type KernelSeat, type KernelState } from '../kernel/state';
import { kernelActionsLeft, kernelAssetYield, kernelExtraPrice, kernelFare, kernelHolder, kernelLoanDue, type KernelMove, kernelStakeToTake, kernelWorth } from '../kernel/play';
import { MIND_STEADY, type MindStyle } from './forage';
import { MIND_ASSET, mindBestAsset } from './assets';
import { mindTour } from './tour';
// </imports>
// The planner of a scenario. Its goals have to be met together on one evening: cash or net worth, regions held at once, sites won, no
// debt. Money comes first, because everything else is paid from it; the regions are taken in one round when what is left is enough.

/** What is asked for, as far as the rulebook knows it. 0 = not asked for. `named` = one bit for every region that has to be among those held, `spare` = for every region that is only an extra. */
export interface MindQuest { readonly cash: number; readonly worth: number; readonly lands: number; readonly named: number; readonly spare: number; readonly debt: boolean; readonly day: number; /** How many businesses have to be owned (the older rule). */ readonly assets: number }
export const MIND_NO_QUEST: MindQuest = { cash: 0, worth: 0, lands: 0, named: 0, spare: 0, debt: false, day: 0, assets: 0 };

/** Knobs for the lab: what stays in hand when regions are paid for or a debt is settled, and beside it when an action is bought. `rich` = an extra region is taken by the way when there is this many times its price. `near` = net worth this close to the goal is reached before another business pays for its action. */
export const MIND_ROUND = { keep: 300, spare: 400, rich: 6, near: 1500 };

export const mindBits = (set: number): number => { let n = 0; for (let x = set; x > 0; x &= x - 1) n++; return n; };
const mindRoundFares = new Float64Array(64), mindRoundPrice = new Float64Array(8), mindRoundCost = new Float64Array(256 * 8), mindRoundFrom = new Int8Array(256 * 8);
/** The cheapest round that ends with enough regions held: the regions to take, in order, and what fares and stakes cost together. */
export function mindRound(s: KernelState, seat: KernelSeat, { lands, named }: Pick<MindQuest, 'lands' | 'named'>): { readonly stops: readonly number[]; readonly price: number } {
  const n = 8, side = s.sides[seat], here = side.region;
  let held = 0;
  for (let r = 0; r < n; r++) if (kernelHolder(s, r) === seat) held |= 1 << r;
  const must = named & ~held, take = Math.max(mindBits(must), lands - mindBits(held));
  if (take <= 0 || s.rules.talks) return { stops: [], price: 0 }; // regions that change hands by agreement are not for sale
  for (let from = 0; from < n; from++) { side.region = from; for (let to = 0; to < n; to++) mindRoundFares[from * n + to] = from === to ? 0 : kernelFare(s, seat, to); }
  side.region = here;
  for (let r = 0; r < n; r++) mindRoundPrice[r] = held & (1 << r) ? Infinity : Math.ceil(kernelStakeToTake(s, seat, r) / 10) * 10;
  mindRoundCost.fill(Infinity);
  let best = -1, last = -1, least = Infinity;
  for (let set = 1; set < 256; set++) {
    const size = mindBits(set);
    if (size > take || (set & held) !== 0) continue;
    for (let r = 0; r < n; r++) {
      if (!(set & (1 << r))) continue;
      const rest = set & ~(1 << r);
      let cost = rest === 0 ? mindRoundFares[here * n + r] : Infinity, from = -1;
      if (rest !== 0) for (let q = 0; q < n; q++) if (rest & (1 << q)) { const way = mindRoundCost[rest * n + q] + mindRoundFares[q * n + r]; if (way < cost) { cost = way; from = q; } }
      mindRoundCost[set * n + r] = cost + mindRoundPrice[r]; mindRoundFrom[set * n + r] = from;
      if (size === take && (set & must) === must && mindRoundCost[set * n + r] < least) { least = mindRoundCost[set * n + r]; best = set; last = r; }
    }
  }
  const stops: number[] = [];
  for (let set = best, at = last; at >= 0 && set > 0;) { stops.unshift(at); const from = mindRoundFrom[set * n + at]; set &= ~(1 << at); at = from; }
  return { stops, price: least };
}

/** Whether cash or net worth would still be missing after spending this much. */
const mindShort = (s: KernelState, seat: KernelSeat, quest: MindQuest, spend: number): boolean => {
  const side = s.sides[seat];
  return side.cash - spend < quest.cash || (quest.worth > 0 && kernelWorth(s, seat) - spend < quest.worth);
};

/** The round through the regions that are missing, when it is time for it: it can be paid and the money goals stay met, or the days run out. Null = not now. */
export function mindRoundNow(s: KernelState, seat: KernelSeat, quest: MindQuest): { readonly stops: readonly number[]; readonly price: number } | null {
  const round = mindRound(s, seat, quest), { stops, price } = round, days = s.rules.totalDays - s.day, needs = 2 * stops.length - Number(stops[0] === s.sides[seat].region);
  if (stops.length === 0) return null;
  const late = days <= Math.ceil(needs / Math.max(1, s.rules.actions[seat])) + 1;
  return s.sides[seat].cash >= price + (late ? 0 : MIND_ROUND.keep) && (late || !mindShort(s, seat, quest, price)) ? round : null;
}

/**
 * The business to buy on the way to the goals, or -1. One that is asked for is bought as soon as it can be paid, the cheapest first. Where
 * net worth is the goal its price is not lost and it pays every night, so it only has to earn more than its action; cash that is asked
 * for has to come in beside it. For cash alone a business comes too late.
 */
function mindQuestAsset(s: KernelState, seat: KernelSeat, quest: MindQuest): number {
  const side = s.sides[seat], { business } = s.rules.tables;
  if (!s.rules.assets) return -1;
  if (quest.assets > mindBits(side.assets ?? 0)) return mindBestAsset(s, seat, r => 1e6 - business[r].cost, 0);
  const missing = quest.worth - kernelWorth(s, seat);
  return missing <= MIND_ROUND.near || quest.lands > 0 || quest.named > 0 ? -1 : mindBestAsset(s, seat, r => (quest.cash + side.otherWorth + business[r].cost <= quest.worth ? kernelAssetYield(s, seat, r) : 0), MIND_ASSET.least);
}

/** The next move towards the goals, or null to end the turn. */
export function mindQuest(s: KernelState, seat: KernelSeat, quest: MindQuest, style: MindStyle = MIND_STEADY): KernelMove | null {
  const plain = s.rules.goal === 'money' ? s : { ...s, rules: { ...s.rules, goal: 'money' as const } }, side = s.sides[seat], here = side.region, left = kernelActionsLeft(s, seat);
  for (let g = 0; g < side.goods.length; g++) if (side.goods[g] >= 1 && (quest.lands > 0 || quest.cash > 0)) return { t: 'sell', good: g, units: Math.floor(side.goods[g]) };
  const days = s.rules.totalDays - s.day;
  if (quest.debt && side.loans.length > 0) {
    // A goal of its own: settled as soon as enough stays to go on, and in any case when nothing else is missing.
    let least = -1, due = Infinity;
    side.loans.forEach((loan, i) => { const owed = kernelLoanDue(loan); if (owed < due) { due = owed; least = i; } });
    if (side.cash >= due + (mindShort(s, seat, quest, 0) && days > 2 ? MIND_ROUND.keep : 0)) return { t: 'repay', loan: least };
  }
  const take = Math.ceil(kernelStakeToTake(s, seat, here) / 10) * 10, round = mindRoundNow(s, seat, quest);
  if (round && !(side.mods.grounded && round.stops[0] !== here)) {
    const { stops, price } = round;
    if (left < 1) {
      const extra = kernelExtraPrice(s, seat), buys = style.extra > 0 && s.rules.extraAllowed && s.rules.limited && side.bought < s.rules.extraMax && s.day >= quest.day - 1;
      return buys && side.cash - extra >= price + MIND_ROUND.spare && !mindShort(s, seat, quest, price + extra) ? { t: 'extra' } : null;
    }
    return stops[0] === here ? { t: 'stake', region: here, amount: take } : { t: 'travel', to: stops[0] };
  }
  if (!s.rules.talks && (quest.spare >> here) & 1 && left >= 1 && kernelHolder(s, here) !== seat && side.cash >= MIND_ROUND.rich * take) return { t: 'stake', region: here, amount: take };
  const asset = mindQuestAsset(s, seat, quest);
  return asset >= 0 ? { t: 'invest', region: asset } : mindTour(plain, seat, { ...style, builds: false });
}
