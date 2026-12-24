// <imports> written by `npm run imports`: do not edit this block
import { BANKRUPTCY_STREAK_DAYS, BANKRUPTCY_THRESHOLD, LOAN_AMOUNT, LOAN_INTEREST_RATE, MAX_ACTIVE_LOANS, MINIMUM_WAGER } from '../game/data/regions-challenges-goods';
import { kernelSeasonOn } from '../kernel/tables';
import { kernelCopy, type KernelState } from '../kernel/state';
import {
  KERNEL_SPACE, kernelActionsLeft, kernelAssetYield, kernelAttempt, kernelBackedToday, kernelBackingPrice, kernelBusinessPay, kernelChance,
  kernelExtraPrice, kernelFare, kernelGoalValue, kernelHolder, kernelIncome, kernelLoanDue, type KernelMove, kernelMoveCost, kernelPrize, kernelPurchase,
  kernelRefusal, kernelSale, kernelStakeLimit, kernelStakeToTake, kernelWorth,
} from '../kernel/play';
import { kernelForcedSale } from '../kernel/night';
import { kernelExpectNight } from '../kernel/expect';
import { mindIf } from './forecast';
// </imports>
// THE SAFETY CHECK (P12). One look at a move right before it is made, whoever makes it: what is left tonight if it goes wrong, whether
// there is a way on from there, whether it can still pay for itself, and what was promised. It forbids nothing, writes nothing and needs no
// luck: the same position and the same move always get the same answer. The words for it stand in game/play/atlas-guard.ts.

/** What was agreed on outside the rulebook: goods a contract still needs, nights to spend somewhere (`left` = nights until it ends, tonight included), money that was promised for a region (`until` = the last evening), something that can be handed in now and is lost after tonight. */
export type GuardPromise =
  | { readonly kind: 'goods'; readonly title: string; readonly good: number; readonly units: number }
  | { readonly kind: 'stay'; readonly title: string; readonly region: number; readonly nights: number; readonly left: number }
  | { readonly kind: 'pay'; readonly title: string; readonly region: number; readonly amount: number; readonly until: number }
  | { readonly kind: 'due'; readonly title: string; readonly key: string; readonly button: string };

export type GuardWhy = 'ends' | 'promise' | 'broke' | 'stuck' | 'odds' | 'late' | 'land' | 'gives' | 'idle' | 'vain' | 'unsold' | 'unused' | 'debt' | 'needed' | 'night' | 'loan' | 'shut' | 'far' | 'goods' | 'full';

export interface Guard {
  /** 'ask' = the player could be ruined, stranded, break a promise, or loses for certain. 'note' = a cost that is easy to miss. */
  readonly level: 'note' | 'ask';
  readonly why: GuardWhy;
  /** How likely it goes wrong, 0 to 1. */
  readonly risk: number;
  /** What is left tonight if it does. */
  readonly cash: number;
  /** What it costs, and what comes back for it by the end. */
  readonly price: number;
  readonly back: number;
  readonly region: number;
  /** The day something opens there again (-1 = something is open now, 0 = nothing opens any more), or how many nights are left. */
  readonly day: number;
  readonly promise: GuardPromise | null;
}

/** What the check has to know beyond the rulebook. `land` = holding regions counts for something; `final` = where the final of a tour waits, or -1. */
export interface GuardMore { readonly promises: readonly GuardPromise[]; readonly land: boolean; readonly final: number }
/** And at the end of a day. `asks` = the game asks "End the day?" itself while actions are left, so a line can stand in that question. */
export interface GuardEvening { readonly promises: readonly GuardPromise[]; readonly asks?: boolean }

/**
 * Knobs. A broke night less likely than `rare` is an ordinary risk; from `likely` on it is worth a question. More than `much` of the money on less than
 * `even` odds, from `stake` on, is asked about when it leaves less than `low`. A certain loss counts from `loss` on and is worth a question from this
 * `share` of the cash on, on the last day from `late` on, because nothing can be earned back. `plenty` = enough to play on; a way that costs `dear` or
 * more is a dear one. Where the lines are was measured: three readers who had not seen the check judged 264 situations (docs/evaluation/SAFETY_CHECK.md).
 */
export const GUARD = { rare: 0.25, likely: 0.45, much: 0.5, even: 0.495, stake: 150, loss: 100, share: 0.18, late: 0.12, low: 150, bag: 20, plenty: 300, dear: 400 };

/** What the bag would bring here and now; with promises only what nobody waits for. */
export function guardBag(s: KernelState, promises: readonly GuardPromise[] = []): number {
  const { goods } = s.sides[0]; let sum = 0;
  for (let g = 0; g < goods.length; g++) {
    const units = Math.floor(goods[g]) - promises.reduce((n, p) => (p.kind === 'goods' && p.good === g ? n + p.units : n), 0);
    if (units >= 1) for (const price of kernelSale(s, 0, g, units)) sum += price;
  }
  return sum;
}
/** A copy of the match tomorrow morning if nothing else happened today: interest, what land and businesses pay, and the forced sale of goods below $50. */
export function guardTonight(s: KernelState): KernelState {
  const c = kernelCopy(s), prices = s.prices.slice();
  kernelExpectNight(c);
  kernelForcedSale(c, c.sides[0], prices);
  return c;
}
const guardCash = (s: KernelState): number => guardTonight(s).sides[0].cash;
const guardOpen = (s: KernelState, region: number): boolean => s.rules.tables.sitesIn[region].some(k => !s.sides[0].closed[k]);
/** The day on which closed sites open again, or 0 = not in this match any more. */
function guardOpens(s: KernelState): number { for (let day = s.day + 1; day < s.rules.totalDays; day++) if (kernelSeasonOn(day) !== kernelSeasonOn(day - 1)) return day; return 0; }

/** The lead on the goal of the match tomorrow morning, if nothing else happened today. */
const guardLead = (s: KernelState): number => { const c = guardTonight(s); return kernelGoalValue(c, 0, s.rules.goal) - kernelGoalValue(c, 1, s.rules.goal); };
const guardLast = (s: KernelState): boolean => s.day >= s.rules.totalDays - 1;
const guardMoney = (s: KernelState): boolean => s.rules.goal === 'money' || s.rules.goal === 'netWorth';
/** On the last day: whether so much money may decide who wins, with a chance of one in ten or more. The rival still plays that day, so its cash can go up or down by about its stakes. */
function guardDecides(s: KernelState, loss: number): boolean {
  const swing = s.rules.actions[1] * kernelStakeLimit(s, 1, 0);
  return guardLast(s) && guardMoney(s) && loss >= 0.2 * swing && Math.abs(guardLead(s)) <= loss + swing;
}
/** Whether money that is gone for certain is worth a question: a good part of what there is, or what may decide the match. */
const guardHeavy = (s: KernelState, loss: number): boolean => loss >= (guardLast(s) ? GUARD.late : GUARD.share) * s.sides[0].cash || guardDecides(s, loss);
/** What a trip on the last day can still bring: the best open sites there, one for every action that is left, and more actions as long as one pays for itself. */
function guardStill(s: KernelState, buys = true): number {
  const side = s.sides[0], cash = side.cash + guardBag(s), list = s.rules.tables.sitesIn[side.region].filter(k => !side.closed[k]).map(k => {
    const stake = Math.min(cash, kernelStakeLimit(s, 0, k)), chance = kernelChance(s, 0, k);
    return stake < MINIMUM_WAGER ? 0 : chance * kernelPrize(s, 0, k, stake, chance) - (1 - chance) * stake;
  }).sort((a, b) => b - a), free = Math.floor(kernelActionsLeft(s, 0));
  return list.reduce((sum, worth, i) => sum + Math.max(0, i < free ? worth : i === free && buys && s.rules.extraAllowed ? worth - kernelExtraPrice(s, 0) : 0), 0);
}

/** What a step of influence in a region can be worth by the end: what the region pays, where the step takes it, takes it from the rival, or strengthens a lead that one backing would wipe out. */
function guardLand(s: KernelState, region: number, step: number): number {
  const { contest } = s.rules;
  if (!contest || contest.lead <= 0) return 0;
  const lead = s.sides[0].influence[region] - s.sides[1].influence[region], holder = kernelHolder(s, region);
  return (holder === 0 ? lead <= contest.push : lead + step >= contest.lead || (holder === 1 && lead + step > -contest.lead)) ? kernelIncome(s, region) * (s.rules.totalDays - s.day) : 0;
}
/** The most that one action can bring with what is in hand: a win at any open site (on the last day only here), with what it does to its region, or backing the region. */
function guardMost(s: KernelState): number {
  const side = s.sides[0], t = s.rules.tables, cash = side.cash + guardBag(s); let most = 50;
  if (cash >= MINIMUM_WAGER) for (const k of s.day >= s.rules.totalDays - 1 ? t.sitesIn[side.region] : t.sites.keys()) if (!side.closed[k]) most = Math.max(most, kernelPrize(s, 0, k, Math.min(cash, kernelStakeLimit(s, 0, k)), kernelChance(s, 0, k)) + guardLand(s, t.sites[k].region, 1));
  if (s.rules.contest && cash >= kernelBackingPrice(s, 0) && !kernelBackedToday(side, side.region)) most = Math.max(most, guardLand(s, side.region, s.rules.contest.push));
  return most;
}
/** What one action here brings on average on the last day: the best open site with what a win does to its region tonight, or backing the region. */
function guardMean(s: KernelState): number {
  const side = s.sides[0], t = s.rules.tables, cash = side.cash + guardBag(s), here = side.region; let mean = 50;
  if (cash >= MINIMUM_WAGER) for (const k of t.sitesIn[here]) if (!side.closed[k]) {
    const stake = Math.min(cash, kernelStakeLimit(s, 0, k)), chance = kernelChance(s, 0, k);
    mean = Math.max(mean, chance * (kernelPrize(s, 0, k, stake, chance) + guardLand(s, here, 1)) - (1 - chance) * stake);
  }
  if (s.rules.contest && cash >= kernelBackingPrice(s, 0) && !kernelBackedToday(side, here)) mean = Math.max(mean, guardLand(s, here, s.rules.contest.push) - kernelBackingPrice(s, 0));
  return mean;
}
/** Whether one action here could still count on the last day: for the cash, for points, or for who holds how many regions. */
function guardCounts(s: KernelState): boolean {
  const side = s.sides[0], { goal } = s.rules, here = side.region;
  // Taking a region away from the rival counts like taking one: the match compares both numbers. When they are the same, the cash decides.
  const lead = (x: KernelState): number => kernelGoalValue(x, 0, goal) - kernelGoalValue(x, 1, goal), was = lead(s);
  if ((goal === 'money' || goal === 'netWorth' || was === 0) && guardStill(s, false) >= GUARD.loss) return true;
  if (goal !== 'regions') return goal === 'challenges' && side.cash + guardBag(s) >= MINIMUM_WAGER && guardOpen(s, here);
  const tries: KernelMove[] = !s.rules.contest ? [{ t: 'stake', region: here, amount: kernelStakeToTake(s, 0, here) }] : [{ t: 'back', region: here }, ...s.rules.tables.sitesIn[here].filter(k => !side.closed[k]).map((site): KernelMove => ({ t: 'challenge', site, stake: MINIMUM_WAGER }))];
  return tries.some(move => { const next = mindIf(s, move, true); return next !== null && lead(next) > was; });
}
/** Whether anything can still be done on the last day that counts, here or after one more trip. `buys` = with actions that can still be bought, too; without it only here, with those that are left. */
function guardUseful(s: KernelState, buys = false): boolean {
  const ready = (x: KernelState | null): KernelState | null => (x === null || kernelActionsLeft(x, 0) >= 1 || !buys ? x : mindIf(x, { t: 'extra' }, true)), now = ready(s);
  if (now === null || kernelActionsLeft(now, 0) < 1) return false;
  return guardCounts(now) || (buys && s.rules.tables.regions.some((_, to) => { const there = to === s.sides[0].region ? null : ready(mindIf(now, { t: 'travel', to }, true)); return there !== null && guardCounts(there); }));
}
/** Whether one more action, bought on the last day of a match that money does not decide, can do nothing that counts any more. */
export function guardVain(s: KernelState): boolean {
  if (s.day < s.rules.totalDays - 1 || s.rules.goal === 'money' || s.rules.goal === 'netWorth') return false;
  const next = mindIf(s, { t: 'extra' }, true);
  return next !== null && !guardUseful(next, true);
}

/** The cash after every open site of a region was tried once, on average, always with two fifths of what is in hand. */
function guardEarns(s: KernelState, region: number, means: number, all: boolean): number {
  const side = s.sides[0], t = s.rules.tables; let cash = means;
  for (const k of t.sitesIn[region]) {
    if ((side.closed[k] && !all) || cash < MINIMUM_WAGER) continue;
    const stake = Math.max(MINIMUM_WAGER, Math.min(cash * 0.4, kernelStakeLimit(s, 0, k))), chance = kernelChance(s, 0, k);
    cash += chance * kernelPrize(s, 0, k, stake, chance) - (1 - chance) * stake;
  }
  return cash;
}

const GUARD_ORDER: readonly GuardWhy[] = ['ends', 'promise', 'broke', 'stuck', 'odds', 'late', 'gives', 'land', 'idle', 'vain', 'unsold', 'debt', 'unused', 'needed', 'night', 'shut', 'far', 'goods', 'loan', 'full'];
/** Everything that is wrong with it, the worst first: questions before notes. */
const guardSorted = (found: readonly Guard[]): readonly Guard[] => [...found].sort((a, b) => Number(b.level === 'ask') - Number(a.level === 'ask') || GUARD_ORDER.indexOf(a.why) - GUARD_ORDER.indexOf(b.why));
const guardOf = (level: Guard['level'], why: GuardWhy, own: Partial<Guard> = {}): Guard => ({ level, why, risk: 1, cash: 0, price: 0, back: 0, region: -1, day: 0, promise: null, ...own });

/**
 * A first or second broke night costs nothing yet. It is an ordinary risk while it is unlikely, a line when it may well happen, and a question when it
 * probably takes everything, or when it is certain and leaves no way on: two loans that go on costing, or a place where nothing is open.
 */
function guardBroke(after: KernelState, price: number, risk: number, owed: boolean): Guard['level'] | null {
  if (risk < GUARD.rare) return null;
  const side = after.sides[0], on = guardOpen(after, side.region) || guardOpens(after) === after.day + 1;
  return price >= GUARD.stake && !owed && (risk < 1 ? risk >= GUARD.likely : side.loans.length >= 2 || !on) ? 'ask' : 'note';
}

/** What costs `price`, or loses it with a chance of `risk`: a move, a loan of the bank, equipment, double or nothing. `after` = the match if it goes wrong; `owed` = the money pays a debt back, so it is not gone. */
export function mindGuardPaid(s: KernelState, after: KernelState, price: number, risk: number, promises: readonly GuardPromise[] = [], owed = false): readonly Guard[] {
  const found: Guard[] = [], then = guardTonight(after), { cash } = then.sides[0], last = s.day >= s.rules.totalDays - 1, before = guardCash(s);
  const third = price > 0 && s.sides[0].brokeNights >= BANKRUPTCY_STREAK_DAYS - 1 && before >= BANKRUPTCY_THRESHOLD && cash < BANKRUPTCY_THRESHOLD;
  if (risk <= 0) return found; // it cannot go wrong
  if (third) found.push(guardOf('ask', 'ends', { risk, cash, price }));
  else if (price > 0 && !last && before >= BANKRUPTCY_THRESHOLD && cash < BANKRUPTCY_THRESHOLD) {
    const level = guardBroke(after, price, risk, owed), { region } = after.sides[0], shut = !guardOpen(after, region);
    if (level) found.push(guardOf(level, 'broke', { risk, cash, price, ...(shut && level === 'ask' ? { region, day: guardOpens(after) } : {}) }));
  }
  // Money that is promised for today has to be there now, with the goods nobody waits for; for a later day tonight's income helps.
  for (const promise of promises) if (promise.kind === 'pay') {
    const due = promise.until <= s.day, means = (x: KernelState): number => { const y = due ? x : guardTonight(x); return y.sides[0].cash + guardBag(y, promises); };
    if (means(s) >= promise.amount && means(after) < promise.amount) found.push(guardOf(due ? 'ask' : 'note', 'promise', { risk, cash, price, promise }));
  }
  // Below $50 the bag is sold tonight, whoever waits for what is in it.
  for (const promise of promises) if (promise.kind === 'goods' && Math.floor(after.sides[0].goods[promise.good]) > Math.floor(then.sides[0].goods[promise.good]) && then.sides[0].goods[promise.good] < promise.units) found.push(guardOf('ask', 'promise', { risk, cash, price, promise }));
  return guardSorted(found);
}

/** One press on a button: one move, or several that are one decision. */
export function mindGuard(s: KernelState, moves: readonly KernelMove[], { promises, land, final }: GuardMore): readonly Guard[] {
  const { rules } = s, t = rules.tables, last = guardLast(s), cash = guardMoney(s), found: Guard[] = [], add = (level: Guard['level'], why: GuardWhy, own: Partial<Guard> = {}): void => { found.push(guardOf(level, why, own)); };
  let now = s, risk = 0, price = 0;
  for (const move of moves) {
    const side = now.sides[0], next = mindIf(now, move, false), cost = kernelMoveCost(now, 0, move);
    if (!next) break; // the rulebook refuses it and says why
    price += cost;
    if (move.t !== 'challenge' && cost > 0) risk = 1;
    switch (move.t) {
      case 'challenge': {
        const site = t.sites[move.site], chance = kernelAttempt(side.who.talents, kernelChance(now, 0, move.site), site.difficulty, Boolean(move.ability), Boolean(move.retry));
        risk = Math.max(risk, 1 - chance);
        // Losing a stake is part of playing. Nearly everything on poor odds is not, unless the land or the bag makes up for it tonight.
        if (!last && chance < GUARD.even && move.stake >= GUARD.stake && move.stake > GUARD.much * (side.cash + guardBag(now))) { const night = guardTonight(next); if (night.sides[0].cash + guardBag(night) < GUARD.low) add('ask', 'odds', { risk: 1 - chance, cash: side.cash - move.stake, price: move.stake, back: side.cash }); }
        break;
      }
      case 'travel': {
        const there = next.sides[0], to = move.to, bag = guardBag(next), night = last ? next : guardTonight(next), tonight = night.sides[0].cash, free = kernelActionsLeft(next, 0) > 0, means = Math.max(free ? there.cash + bag : 0, last ? 0 : tonight + guardBag(night)), opens = guardOpens(now), open = guardOpen(next, to) || opens === s.day + 1 || final === to;
        const useful = final === to || promises.some(p => (p.kind === 'stay' && p.region === to) || p.kind === 'due');
        // Nights promised here: a question when tonight is needed, a line when no other night is to spare or the way back is dear.
        for (const promise of promises) if (promise.kind === 'stay' && promise.region === side.region && to !== side.region) {
          const spare = promise.left - 1 - promise.nights;
          if (spare <= 0 || kernelFare(next, 0, side.region) >= GUARD.dear) add(spare < 0 ? 'ask' : 'note', 'promise', { region: to, price: cost, promise });
        }
        if (last) {
          const lost = cost - (bag - guardBag(now)), loss = lost - guardStill(next);
          if (final !== to && (cash ? loss >= GUARD.loss : guardUseful(now) && !guardUseful(next, true))) add(cash && !guardHeavy(now, loss) ? 'note' : 'ask', 'idle', { region: to, price: cost });
          else if (final !== to && (cash ? lost - guardStill(next, false) >= GUARD.loss : guardUseful(now) && !guardUseful(next))) add('note', 'idle', { region: to, price: cost, back: kernelExtraPrice(next, 0) }); // only with one more action
          break;
        }
        const out = Math.min(...t.regions.map((_, r) => (r === to ? Infinity : kernelFare(next, 0, r))));
        if (means < MINIMUM_WAGER) add('ask', 'stuck', { region: to, cash: means, price: cost });
        else if (means < out + MINIMUM_WAGER && !open) add('ask', 'stuck', { region: to, cash: means, price: cost, back: out, day: opens });
        else if (means < out && open) { if (s.day < rules.totalDays - 2 && (out >= GUARD.dear || guardEarns(next, to, means, opens === s.day + 1) < out)) add('ask', 'stuck', { region: to, cash: means, price: cost, back: out, day: -1 }); }
        else if (!open && !useful) add('note', 'shut', { region: to, price: cost, day: opens });
        else if (out >= GUARD.dear && means < out + MINIMUM_WAGER && s.day < rules.totalDays - 2) add('note', 'far', { region: to, cash: means, price: cost, back: out, day: -1 }); // enough for the way on only when nothing is staked
        if (side.held + (side.who.talents.find >= 1 ? 2 : 1) > KERNEL_SPACE) add('note', 'full', { region: to });
        break;
      }
      case 'invest': {
        const nights = rules.totalDays - s.day, back = rules.contest ? kernelBusinessPay(now, move.region, 0) * nights : kernelAssetYield(now, 0, move.region);
        // Where points or regions decide, money is only a means: what matters is that enough is left to play on.
        if (rules.goal !== 'netWorth' && cost - back >= GUARD.loss) add((cash ? guardHeavy(now, cost - back) : next.sides[0].cash + guardBag(next) < GUARD.plenty) ? 'ask' : 'note', 'late', { region: move.region, price: cost, back, day: nights });
        break;
      }
      case 'stake': if (!land) add(guardHeavy(now, move.amount) ? 'ask' : 'note', 'land', { region: move.region, price: move.amount }); break;
      case 'back': if (last && cash && cost > 0) { const less = guardLead(now) - guardLead(next); if (less >= GUARD.loss) add(guardHeavy(now, less) ? 'ask' : 'note', 'late', { region: move.region, price: cost, back: Math.max(0, cost - less), day: 1 }); } break;
      case 'borrow': if ((side.cash >= GUARD.plenty || (last && cash)) && !promises.some(p => p.kind === 'pay' && side.cash + guardBag(now, promises) < p.amount)) { // unless a promised payment needs it
        const nights = rules.totalDays - s.day, one = LOAN_AMOUNT * LOAN_INTEREST_RATE, bill = one * next.sides[0].loans.length, lasts = Math.floor(next.sides[0].cash / bill), heavy = !last && lasts < Math.min(3, nights);
        add('note', 'loan', heavy ? { cash: next.sides[0].cash, price: bill, day: lasts } : { price: one, back: one * nights, day: nights });
      } break;
      case 'extra': {
        // On the last day nothing comes after it, so the average tells what it is worth. Before that only what it can never bring is held against it.
        const rest = next.sides[0].cash, most = guardMost(next), worth = last ? guardMean(next) : most, poor = rest + guardBag(next) < MINIMUM_WAGER, empty = guardVain(now);
        // Where money does not decide, an action too many on the last evening hurts nobody: that is worth a line.
        if (cash ? cost - worth >= GUARD.loss : poor || empty) add((cash ? poor || guardHeavy(now, cost - worth) : !empty) ? 'ask' : 'note', 'vain', { cash: rest, price: cost, back: poor ? 0 : worth, day: empty ? 1 : 0, risk: most < cost ? 1 : 0.5 });
        break;
      }
      case 'repay': if (last && !cash) { // debts do not count there, and every attempt that is left needs a stake
        const free = Math.floor(kernelActionsLeft(next, 0)), means = next.sides[0].cash + guardBag(next), tries = rules.goal === 'challenges' && guardOpen(next, side.region) ? free * MINIMUM_WAGER : 0;
        if (free >= 1 && (means < tries || (guardUseful(now) && !guardUseful(next)))) add('note', 'needed', { cash: next.sides[0].cash, price: cost, day: rules.goal === 'challenges' ? Math.floor(means / MINIMUM_WAGER) : 0, back: free });
      } break;
      case 'cashout': {
        const held = kernelHolder(now, move.region) === 0, count = kernelGoalValue(next, 0, 'regions');
        if (held && land && kernelHolder(next, move.region) !== 0 && guardCash(now) >= BANKRUPTCY_THRESHOLD) add('ask', 'gives', { region: move.region, back: count });
        break;
      }
      case 'buy': if (!promises.some(p => p.kind === 'goods' && p.good === move.good)) {
        const worth = guardBag(next) - guardBag(now), ending = s.day >= rules.totalDays - 2 && rules.goal === 'money';
        if (ending || cost - worth >= GUARD.loss) add(guardHeavy(now, cost - worth) ? 'ask' : 'note', 'goods', { price: cost, back: ending ? 0 : worth });
      } break;
      default:
    }
    now = next;
  }
  if (now === s) return [];
  // The last action of a day that ends somewhere else than was promised.
  if (moves.every(move => move.t !== 'travel') && kernelActionsLeft(s, 0) > 0 && kernelActionsLeft(now, 0) < 1) for (const promise of promises) if (promise.kind === 'stay' && promise.region !== s.sides[0].region && promise.nights > promise.left - 1) add('ask', 'promise', { region: promise.region, promise, day: 1 });
  for (const promise of promises) if (promise.kind === 'goods') {
    const had = Math.floor(s.sides[0].goods[promise.good]), has = Math.floor(now.sides[0].goods[promise.good]);
    if (has < had && has < promise.units && guardMeets(s, promise.good, promise.units)) add('ask', 'promise', { promise, back: had - has });
  }
  // The last action of the day goes into wages that tonight's interest takes again.
  if (s.sides[0].brokeNights >= BANKRUPTCY_STREAK_DAYS - 1 && moves.every(move => move.t === 'work') && kernelActionsLeft(now, 0) < 1) { const cash = guardCash(now); if (cash < BANKRUPTCY_THRESHOLD) add('ask', 'ends', { cash, back: now.sides[0].cash - s.sides[0].cash }); }
  found.push(...mindGuardPaid(s, now, price, risk, promises, moves.every(move => move.t === 'repay')));
  return guardSorted(found);
}

/** Whether goods that somebody waits for can still be there in time: on the last day the missing ones have to be bought today, with all the money and every loan there is. */
function guardMeets(s: KernelState, good: number, units: number): boolean {
  const side = s.sides[0], missing = units - Math.floor(side.goods[good]);
  if (missing <= 0 || !guardLast(s)) return true;
  const means = side.cash + LOAN_AMOUNT * Math.max(0, MAX_ACTIVE_LOANS - side.loans.length);
  return kernelActionsLeft(s, 0) >= 1 && kernelPurchase(s, 0, good, missing).reduce((sum, price) => sum + price, 0) <= means;
}

/** The match with so much less cash. */
export function guardWithout(s: KernelState, cash: number): KernelState { const c = kernelCopy(s); c.sides[0].cash = Math.max(0, c.sides[0].cash - cash); return c; }

/** The match with everything sold that is in the bag, here and now. */
function guardSold(s: KernelState): KernelState { const c = kernelCopy(s), side = c.sides[0]; side.cash += guardBag(s); side.goods.fill(0); side.held = 0; return c; }
/** Whether the player can still be in a region tonight, with an action that is left or can be bought. */
function guardReaches(s: KernelState, to: number): boolean {
  if (kernelActionsLeft(s, 0) >= 1) return kernelRefusal(s, 0, { t: 'travel', to }) === null;
  const more = kernelRefusal(s, 0, { t: 'extra' }) === null ? mindIf(s, { t: 'extra' }, true) : null;
  return more !== null && kernelRefusal(more, 0, { t: 'travel', to }) === null;
}

/** The end of the player's day, with everything as it is now. */
export function mindGuardEvening(s: KernelState, { promises, asks = true }: GuardEvening): readonly Guard[] {
  const { rules } = s, side = s.sides[0], last = guardLast(s), found: Guard[] = [], night = guardTonight(s), cash = night.sides[0].cash;
  // After the last night nobody reads a line any more. It stands in the game's own question, or it becomes one, or it is not worth a word.
  const unread = last && !(asks && kernelActionsLeft(s, 0) >= 1), level = (loss: number): Guard['level'] | null => (guardHeavy(s, loss) ? 'ask' : !unread ? 'note' : loss >= GUARD.loss && loss >= 0.02 * side.cash ? 'ask' : null);
  if (cash < BANKRUPTCY_THRESHOLD && side.brokeNights >= BANKRUPTCY_STREAK_DAYS - 1) found.push(guardOf('ask', 'ends', { cash }));
  else if (cash < BANKRUPTCY_THRESHOLD && !last) found.push(guardOf('note', 'night', { cash, day: side.brokeNights + 1 })); // only the third one in a row costs the match
  else if (cash < GUARD.low && side.loans.length > 0 && !last && side.cash > cash) found.push(guardOf('note', 'night', { cash, price: side.cash - cash, day: 0 }));
  // With a loan running, selling first is worth a word only where it leaves more: interest that cannot be paid is forgiven, and goods sold beforehand would only feed it.
  else if (!last && side.held > night.sides[0].held && (side.loans.length === 0 || kernelWorth(guardTonight(guardSold(s)), 0) > kernelWorth(night, 0))) found.push(guardOf('note', 'night', { cash: side.cash, day: 0, back: side.held - night.sides[0].held }));
  for (const promise of promises) {
    if (promise.kind === 'due') found.push(guardOf('ask', 'promise', { promise }));
    if (promise.kind === 'stay' && promise.region !== side.region && promise.nights <= promise.left && promise.nights > promise.left - 1) found.push(guardOf(guardReaches(s, promise.region) ? 'ask' : 'note', 'promise', { promise, region: promise.region }));
    else if (promise.kind === 'stay' && promise.region !== side.region && promise.nights === promise.left - 1) found.push(guardOf('note', 'promise', { promise, region: promise.region, day: -1 })); // tonight takes the last night to spare
    if (promise.kind === 'pay' && promise.until <= s.day) found.push(guardOf(side.cash + guardBag(s, promises) >= promise.amount ? 'ask' : 'note', 'promise', { promise, region: promise.region, cash: side.cash, day: 1 }));
    if (promise.kind === 'goods' && Math.floor(side.goods[promise.good]) > Math.floor(night.sides[0].goods[promise.good]) && night.sides[0].goods[promise.good] < promise.units) found.push(guardOf('ask', 'promise', { promise, cash: side.cash, day: 1 }));
  }
  // Loans that cost interest every night although there is enough for a whole day of full stakes without them.
  const idle = side.loans.filter(loan => kernelLoanDue(loan) <= LOAN_AMOUNT), due = idle.length * LOAN_AMOUNT;
  if (!last && idle.length > 0 && side.cash - due >= rules.actions[0] * kernelStakeLimit(s, 0, 0)) found.push(guardOf('note', 'debt', { price: idle.length * LOAN_AMOUNT * LOAN_INTEREST_RATE, back: due, day: idle.length }));
  if (last && guardUseful(s)) found.push(guardOf(unread ? 'ask' : 'note', 'unused', { day: Math.floor(kernelActionsLeft(s, 0)) }));
  if (last && guardMoney(s)) { // for net worth goods count with their plain price, and somebody may sell for more
    const price = guardBag(s), back = kernelGoalValue(guardSold(s), 0, rules.goal) - kernelGoalValue(s, 0, rules.goal), tell = back >= (rules.goal === 'money' ? GUARD.bag : GUARD.loss) ? level(back) : null;
    if (tell) found.push(guardOf(tell, 'unsold', { back, price }));
  }
  if (last && guardMoney(s) && side.loans.length > 0) {
    const worth = (x: KernelState): number => kernelGoalValue(guardTonight(x), 0, rules.goal), without = worth(s); let now = s, best = 0, loans = 0; // one loan after the other, as long as each of them saves something
    for (;;) { const next = side.loans.map((_, i) => (i < now.sides[0].loans.length ? mindIf(now, { t: 'repay', loan: i }, true) : null)).filter(x => x !== null).sort((a, b) => worth(b) - worth(a))[0]; if (!next || worth(next) - without < best + MINIMUM_WAGER) break; best = worth(next) - without; loans += 1; now = next; }
    const tell = loans > 0 ? level(best) : null;
    if (tell) found.push(guardOf(tell, 'debt', { back: best, day: loans }));
  }
  return guardSorted(found);
}
