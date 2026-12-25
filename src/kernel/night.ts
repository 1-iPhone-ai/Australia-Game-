// <imports> written by `npm run imports`: do not edit this block
import {
  AI_STIPEND_AMOUNT, AI_STIPEND_COOLDOWN, BANKRUPTCY_STREAK_DAYS, BANKRUPTCY_THRESHOLD, COMEBACK_EVENT_CHANCE, LOAN_AMOUNT, MAX_ACTIVE_LOANS,
  OVERRIDE_FATIGUE_DECAY, REGION_CONTROL_MAJORITY,
} from '../game/data/regions-challenges-goods';
import { applySimpleLoanTick } from '../game/data/types';
import { MERCY_RATIO, MERCY_STREAK_DAYS } from '../game/rival/match-flow';
import { V99_LIQUIDATION_PRICE_SHARE, V99_SUPPLY_RECOVERY_KEEP } from '../game/screens/play-screen-v99';
import { type KernelEvent, kernelSeasonOn, type KernelTables } from './tables';
import { kernelChapterOn, type KernelEnding, type KernelGoal, type KernelLoan, type KernelSeat, type KernelSide, type KernelState, PERK_MOGUL } from './state';
import { kernelAskLater } from './decisions';
import { kernelAssetNight, kernelBusinessPay, type KernelDice, kernelGoalValue, kernelGrip, kernelHolder, kernelIncome, kernelWorth } from './play';
// </imports>
// The night: the calendar moves on, the market and the weather change, interest is due, and the match may end. The steps
// run in the order the live match has always used, because each one reads what the one before it left behind.

export interface KernelNight {
  readonly day: number;
  /** The new season, when it turned. */
  season?: number;
  weather: number;
  trend: string;
  /** A regional event that began. */
  event?: KernelEvent;
  /** Per seat, in the order it happened. */
  readonly sides: readonly [KernelNightSide, KernelNightSide];
  /** What each side's regions and businesses paid. It is part of the income. */
  land?: readonly [number, number];
  /** What the bank took back from each side, because the days of a loan were over. */
  bank?: readonly [number, number];
  ending: KernelEnding | null;
}
export interface KernelNightSide {
  /** Change of cash over the night. */
  cash: number;
  interest: number;
  income: number;
  borrowed: number;
  /** Goods sold for less than they are worth, to keep the side above $50. */
  forced: number;
  brokeNights: number;
}

/** One day of the market: the trend changes every third day, every price moves a little and is pulled towards its usual level. */
export function kernelMarketDay(newDay: number, trend: string, prices: readonly number[], base: readonly number[], roll: () => number, push: readonly number[]): { trend: string; prices: number[] } {
  let next = trend;
  if (!trend || (newDay - 1) % 3 === 0) {
    const r = roll();
    next = r < 0.4 ? 'stable' : r < 0.65 ? 'rising' : r < 0.9 ? 'falling' : 'volatile';
  }
  const out: number[] = [];
  for (let g = 0; g < prices.length; g++) {
    const usual = base[g], now = prices[g], centred = roll() * 2 - 1, spread = 0.15 * usual;
    const move = next === 'rising' ? (centred + 0.5) * spread : next === 'falling' ? (centred - 0.5) * spread : next === 'volatile' ? centred * (spread * 1.5) : centred * (spread * 0.5);
    const price = now + 0.12 * (usual - now) + move + push[g] * usual;
    out.push(Math.max(Math.round(0.4 * usual), Math.min(Math.round(2 * usual), Math.round(price))));
  }
  return { trend: next, prices: out };
}

/** A big sale (three units of one good or more) presses its price down by 3% of the usual price that night, and by a fifth less every night after. */
export const KERNEL_PUSH_UNITS = 3;
export const KERNEL_PUSH = 0.03;
export const KERNEL_PUSH_MOST = 0.06;
const KERNEL_PUSH_KEEP = 0.8;

/** Units the market still remembers a day later: seven tenths, whole units. */
function kernelForget(units: number[]): void {
  for (let g = 0; g < units.length; g++) if (units[g] !== 0) units[g] = Math.floor(Math.max(0, units[g]) * V99_SUPPLY_RECOVERY_KEEP);
}

/** Interest on every loan: 25% of what was borrowed, paid from cash; what cash cannot cover is added to the loan. Returns what was paid. */
function kernelInterest(side: KernelSide): number {
  if (side.loans.length === 0) return 0;
  const before = side.cash;
  const next = applySimpleLoanTick({ money: side.cash, loans: side.loans as KernelLoan[] }, side.mods.interest);
  side.cash = next.money;
  side.loans = next.loans as KernelLoan[];
  return before - next.money;
}

/** Sells the dearest goods first, at three quarters of their price, until the side has $50 again. */
export function kernelForcedSale(s: KernelState, side: KernelSide, prices: readonly number[]): number {
  if (side.cash >= BANKRUPTCY_THRESHOLD || side.held === 0) return 0;
  const t = s.rules.tables;
  const order: Array<{ good: number; value: number }> = [];
  for (let g = 0; g < side.goods.length; g++) if (side.goods[g] > 0) order.push({ good: g, value: Math.floor((g < t.priced && prices[g] > 0 ? prices[g] : t.basePrice[g]) * V99_LIQUIDATION_PRICE_SHARE) });
  order.sort((a, b) => b.value - a.value || (t.goods[a.good] < t.goods[b.good] ? -1 : 1));
  let got = 0;
  for (const { good, value } of order) while (side.goods[good] > 0 && side.cash + got < BANKRUPTCY_THRESHOLD) { side.goods[good]--; side.held--; got += value; }
  side.cash += got;
  return got;
}

/** Far enough ahead to win early, if it stays so for MERCY_STREAK_DAYS nights in a row. */
export const kernelLeads = (goal: KernelGoal, mine: number, theirs: number): boolean =>
  goal === 'regions' ? mine >= Math.max(REGION_CONTROL_MAJORITY, theirs + 4)
    : goal === 'challenges' ? theirs > 0 && mine / theirs >= MERCY_RATIO
      : mine > 0 && mine >= MERCY_RATIO * Math.max(theirs, 1);

/** Who is ahead when the match is counted, goal by goal; the human's seat wins a complete tie. */
export function kernelCount(s: KernelState, prices: readonly number[] = s.prices): { winner: KernelSeat; decidedBy: KernelGoal } {
  for (const goal of s.rules.ties) {
    const a = kernelGoalValue(s, 0, goal, prices), b = kernelGoalValue(s, 1, goal, prices);
    if (a !== b) return { winner: a > b ? 0 : 1, decidedBy: goal };
  }
  return { winner: 0, decidedBy: s.rules.goal };
}

const kernelRollWeather = (t: KernelTables, roll: () => number): number => Math.min(t.weathers.length - 1, Math.floor(roll() * t.weathers.length));
/** One day in five an event begins, unless three are running. */
function kernelRollEvent(t: KernelTables, running: readonly KernelEvent[], roll: () => number): KernelEvent | null {
  if (!(roll() < 0.2) || running.length >= 3) return null;
  const open = t.events.filter(e => !running.some(active => active.id === e.id));
  return open.length > 0 ? open[Math.min(open.length - 1, Math.floor(roll() * open.length))] : null;
}

/** Both sides see the next days coming: moves the outlook on by a day and rolls the day that comes into view. */
export function kernelLookUp(s: KernelState, roll: () => number): void {
  const t = s.rules.tables, ahead = s.skies.slice(1);
  while (ahead.length < s.rules.forecast) {
    // Events that will still be running, or will have begun, when that day comes.
    const running = [...s.events.filter(e => e.left > ahead.length + 1), ...ahead.flatMap((sky, i) => (sky.event && sky.event.left > ahead.length - i ? [sky.event] : []))];
    ahead.push({ weather: kernelRollWeather(t, roll), event: kernelRollEvent(t, running, roll) });
  }
  s.skies = ahead;
}

/** What each side's regions and businesses pay tonight. In a projection "held with 60%" pays 60%. */
export function kernelLandPay(s: KernelState): [number, number] {
  const c = s.rules.contest!, out: [number, number] = [0, 0];
  for (let r = 0; r < s.owners.length; r++) {
    const owner = s.owners[r];
    if (owner >= 0) out[owner] += s.levels[r] * kernelBusinessPay(s, r, owner as KernelSeat);
    const pay = kernelIncome(s, r);
    if (c.lead > 0) { out[0] += pay * kernelGrip(s, 0, r); out[1] += pay * kernelGrip(s, 1, r); }
    else { const holder = kernelHolder(s, r); if (holder !== null) out[holder] += pay; }
  }
  return out;
}

/** What a new chapter leaves of influence: whole points, rounded down. In a projection "3.4 points" are three, or with 40% four. */
export function kernelFaded(points: number, keep: number): number {
  const left = (n: number): number => Math.floor(n * keep + 1e-9), whole = Math.floor(points), part = points - whole; // the tiny part: two thirds of 3 are 2
  return part === 0 ? left(whole) : left(whole) + part * (left(whole + 1) - left(whole));
}
/** The part of all influence that a new chapter takes, in words: "half", "a third". */
export const kernelFadingShare = (keep: number): string => (Math.abs(keep - 0.5) < 0.01 ? 'half' : Math.abs(keep - 2 / 3) < 0.01 ? 'a third' : `${Math.round(100 * (1 - keep))}%`);

/** A new chapter of a contested match: part of all influence is gone, another region pays most, and a new decision waits. (The sites reopen with the calendar's season, so on the last day of a full match everything is open once more.) */
export function kernelTurnChapter(s: KernelState, chapter: number, roll: () => number): void {
  const c = s.rules.contest!, n = s.rules.tables.regions.length;
  for (const side of s.sides) for (let r = 0; r < n; r++) side.influence[r] = kernelFaded(side.influence[r], c.keep);
  if (c.star > 1) { const was = s.star; s.star = Math.min(n - 1, Math.floor(roll() * n)); if (s.star === was) s.star = (s.star + 1) % n; }
  s.chapter = chapter;
  kernelAskLater(s, roll);
}

/** What a contested match rolls before its first day: the region that pays most, the first decision, and the first outlook. */
export function kernelOpen(s: KernelState, dice: KernelDice): void {
  const roll = (): number => dice('sky', 0), n = s.rules.tables.regions.length;
  if (s.rules.contest && s.rules.contest.star > 1) s.star = Math.min(n - 1, Math.floor(roll() * n));
  kernelAskLater(s, roll);
  if (s.rules.forecast > 0) { s.skies = [{ weather: 0, event: null }]; kernelLookUp(s, roll); }
}

/** What an optional system pays or takes at night, after the loan interest: cash, and the new worth and debt it stands for. */
export interface KernelExtra { readonly cash: number; readonly worth: number; readonly debt: number; /** What of the cash the side's businesses paid, and what the bank took back (left out when nothing). */ readonly paid?: number; readonly bank?: number }
export type KernelExtras = (s: KernelState, night: KernelNight) => readonly [KernelExtra, KernelExtra] | null;

/** Turns the day. `s` is changed in place. */
export function kernelNight(s: KernelState, dice: KernelDice, extras?: KernelExtras): KernelNight {
  const t = s.rules.tables, day = s.day + 1, oldPrices = s.prices, season = kernelSeasonOn(day);
  const sky = (): number => dice('sky', 0);
  const contest = s.rules.contest, land = contest ? kernelLandPay(s) : null;
  const notes = s.sides.map(side => ({ cash: -side.cash, interest: 0, income: 0, borrowed: 0, forced: 0, brokeNights: 0 })) as [KernelNightSide, KernelNightSide];
  const night: KernelNight = { day, weather: 0, trend: s.trend, sides: notes, ending: null };
  s.day = day;
  kernelForget(s.sold);
  kernelForget(s.bought);
  for (const side of s.sides) {
    side.used = 0; side.granted = 0; side.bought = 0; side.freeTryUsed = false; side.trips = 0; side.backed = undefined; side.answer = undefined; side.retry = null;
    side.tired *= OVERRIDE_FATIGUE_DECAY;
    if (side.mods.later) side.mods = side.mods.later;
  }
  s.sides[1].abilityLeft = s.sides[1].who.abilityUses;
  if (season !== s.season) night.season = season;
  const chapter = kernelChapterOn(s.rules, day), known = s.skies[0];
  if (season !== s.season) for (const side of s.sides) for (let k = 0; k < side.closed.length; k++) side.closed[k] = 0;
  if (contest && chapter !== s.chapter) kernelTurnChapter(s, chapter, sky);
  s.chapter = chapter;
  s.season = season;
  s.weather = known ? known.weather : kernelRollWeather(t, sky);
  night.weather = s.weather;
  const market = kernelMarketDay(day, s.trend, s.prices, t.basePrice, () => dice('market', 0), s.push);
  s.trend = market.trend; s.prices = market.prices; night.trend = market.trend;
  for (let g = 0; g < s.push.length; g++) if (s.push[g] !== 0) s.push[g] = Math.abs(s.push[g]) < 0.004 ? 0 : s.push[g] * KERNEL_PUSH_KEEP;
  const events = s.events.filter(e => e.left > 1).map(e => ({ ...e, left: e.left - 1 }));
  const event = known ? known.event : kernelRollEvent(t, events, sky);
  if (event && events.length < 3) { events.push(event); night.event = event; }
  s.events = events;
  if (s.rules.forecast > 0) kernelLookUp(s, sky);
  const [me, rival] = s.sides, [mine, theirs] = notes;
  mine.interest = kernelInterest(me);
  theirs.interest = kernelInterest(rival);
  const more = extras?.(s, night);
  const paid = more ? [more[0].paid ?? 0, more[1].paid ?? 0] as const : !extras && s.rules.assets ? [Math.round(kernelAssetNight(s, 0)), Math.round(kernelAssetNight(s, 1))] as const : null; // the live match pays its businesses together with its other optional systems
  if (paid && !more) { me.cash += paid[0]; rival.cash += paid[1]; }
  if (paid && paid[0] + paid[1] > 0) { night.land = paid; mine.income += paid[0]; theirs.income += paid[1]; }
  if (more && (more[0].bank ?? 0) + (more[1].bank ?? 0) > 0) night.bank = [more[0].bank ?? 0, more[1].bank ?? 0];
  if (more) for (const seat of [0, 1] as const) { s.sides[seat].cash = Math.max(0, s.sides[seat].cash + more[seat].cash); s.sides[seat].otherWorth = more[seat].worth; s.sides[seat].otherDebt = more[seat].debt; }
  if (me.perks & PERK_MOGUL) { me.cash += 100; mine.income += 100; }
  if (rival.perks & PERK_MOGUL) { rival.cash += 100; theirs.income += 100; }
  if (land) { night.land = land; me.cash += land[0]; mine.income += land[0]; rival.cash += land[1]; theirs.income += land[1]; }
  const lend = (id: string): void => { rival.loans = [...rival.loans, { id, amount: LOAN_AMOUNT, accrued: 0 }]; rival.cash += LOAN_AMOUNT; theirs.borrowed += LOAN_AMOUNT; };
  if (rival.cash < BANKRUPTCY_THRESHOLD && rival.loans.length < MAX_ACTIVE_LOANS) lend(Math.floor(dice('loan', 1) * 1e12).toString());
  mine.forced = kernelForcedSale(s, me, oldPrices);
  theirs.forced = kernelForcedSale(s, rival, oldPrices);
  rival.fundWait = Math.max(0, rival.fundWait - 1);
  if (rival.cash < 100 && rival.fundWait <= 0) {
    if (s.rules.handicap) { rival.cash += AI_STIPEND_AMOUNT; theirs.income += AI_STIPEND_AMOUNT; rival.fundWait = AI_STIPEND_COOLDOWN; }
    else if (rival.loans.length < MAX_ACTIVE_LOANS) { lend(`ai_loan_${day}_${rival.loans.length}`); rival.fundWait = AI_STIPEND_COOLDOWN; }
  }
  if (s.rules.handicap) kernelCatchUp(s, oldPrices, sky, notes);
  for (const seat of [0, 1] as const) {
    const side = s.sides[seat];
    side.brokeNights = side.cash < BANKRUPTCY_THRESHOLD ? side.brokeNights + 1 : 0;
    notes[seat].brokeNights = side.brokeNights;
    notes[seat].cash += side.cash;
  }
  s.turn = 0;
  if (me.brokeNights >= BANKRUPTCY_STREAK_DAYS) return kernelClose(s, night, { reason: 'broke', winner: 1, decidedBy: null });
  if (s.rules.duel && rival.brokeNights >= BANKRUPTCY_STREAK_DAYS) return kernelClose(s, night, { reason: 'broke', winner: 0, decidedBy: null });
  if (s.rules.mercy) {
    const a = kernelGoalValue(s, 0, s.rules.goal, oldPrices), b = kernelGoalValue(s, 1, s.rules.goal, oldPrices);
    me.aheadNights = kernelLeads(s.rules.goal, a, b) ? me.aheadNights + 1 : 0;
    rival.aheadNights = kernelLeads(s.rules.goal, b, a) ? rival.aheadNights + 1 : 0;
    if (day < s.rules.totalDays) {
      if (me.aheadNights >= MERCY_STREAK_DAYS) return kernelClose(s, night, { reason: 'mercy', winner: 0, decidedBy: null });
      if (rival.aheadNights >= MERCY_STREAK_DAYS) return kernelClose(s, night, { reason: 'mercy', winner: 1, decidedBy: null });
    }
  } else { me.aheadNights = 0; rival.aheadNights = 0; }
  if (day >= s.rules.totalDays) return kernelClose(s, night, { reason: 'days', ...kernelCount(s, oldPrices) });
  return night;
}

function kernelClose(s: KernelState, night: KernelNight, ending: KernelEnding): KernelNight {
  s.over = ending;
  night.ending = ending;
  return night;
}

/** The adaptive handicap's nightly help for the side far behind (opt-in). The old code also wrote of a tax on a runaway leader, but tested for it only when nobody was far behind, so it never happened. */
function kernelCatchUp(s: KernelState, prices: readonly number[], roll: () => number, notes: readonly [KernelNightSide, KernelNightSide]): void {
  const mine = kernelWorth(s, 0, prices), theirs = kernelWorth(s, 1, prices);
  const behind = mine < theirs * 0.5, rivalBehind = theirs < mine * 0.5;
  if (behind && roll() < COMEBACK_EVENT_CHANCE) { s.sides[0].cash += 300; notes[0].income += 300; }
  else if (rivalBehind && roll() < COMEBACK_EVENT_CHANCE) { s.sides[1].cash += 300; notes[1].income += 300; }
}
