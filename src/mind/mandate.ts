// <imports> written by `npm run imports`: do not edit this block
import { MINIMUM_WAGER } from '../game/data/regions-challenges-goods';
import { fmtMoney } from '../game/data/foundations-v99';
import { kernelNumber, kernelRecord } from '../kernel/tables';
import { kernelCopy, type KernelState } from '../kernel/state';
import {
  kernelActionsLeft, kernelAttempt, kernelChance, kernelHolder, kernelLoanDue, type KernelMove, kernelMoveCost, kernelRefusal, kernelStakeLimit,
  kernelStakeToTake,
} from '../kernel/play';
import { MIND_TUNE } from './tour';
// </imports>
// ============================================================================
// A MANDATE
// ============================================================================
// What the player allows somebody to do in their place: a task, until when, the limits, and what ends it early. Whoever
// plays under it sees the match through `mandateView`: the cash that has to stay is not there, and an action or a loan that
// is not allowed is not for sale. So every planner of the game keeps to the limits while it thinks. `mandateRefuses` looks
// at the finished move once more, right before it is made. Everything here is pure and the same for the screen
// (atlas-pilot.ts) and the lab (tools/lab/pilot.mjs).
// ============================================================================

/** play = everything the adviser would do. region = the same days, but one region comes first. money = only sales, loans and wages, at the end of the player's own days. steps = the steps of a plan the player approved, one after the other. */
export type MandateTask = 'play' | 'region' | 'money' | 'steps';

/** A step of a plan as it was approved: the move, and the terms that stood beside it. `all` = everything in the bag is sold, whatever it is by then. */
export interface MandateStep { readonly move: KernelMove; readonly title: string; readonly chance: number; readonly cost: number; readonly all?: true }

/** What ends a mandate early. A 0 = never. */
export interface MandateStops {
  /** The cash is below this. */
  readonly cash: number;
  /** The chance to win is this much lower than it was at the start (0.05 = five points). */
  readonly chance: number;
  /** The rival took a region that was the player's. */
  readonly land: boolean;
}

export interface Mandate {
  readonly version: 1;
  readonly task: MandateTask;
  /** The region to win, or -1. */
  readonly region: number;
  /** The last day it plays. */
  readonly until: number;
  /** The most that goes on one attempt. */
  readonly stake: number;
  /** Cash that stays in hand. */
  readonly keep: number;
  /** The most a region may cost altogether, or 0 for no limit of its own. */
  readonly budget: number;
  /** How many extra actions a day it may buy, or how many a day it may use for wages (money). */
  readonly actions: number;
  readonly borrow: boolean;
  readonly stops: MandateStops;
  readonly steps?: readonly MandateStep[];
}

/** How the match stood when it began. */
export interface MandateStart {
  readonly day: number;
  readonly cash: number;
  readonly chance: number | null;
  /** The regions the player held. */
  readonly lands: readonly number[];
  /** Moves of the match until then: everything after them that the Co-Pilot made belongs to this mandate. */
  readonly moves: number;
}

/** Why it handed back. time, cash, chance, land: a limit. done: the region is won, or every step is made. stuck: a step or the task is not possible any more. final: only the final of a tour is left. over: the match ended. you: the player took over. loaded: the match was opened again. */
export type MandateWhy = 'time' | 'cash' | 'chance' | 'land' | 'done' | 'stuck' | 'final' | 'over' | 'you' | 'loaded' | 'guard';
export interface MandateEnd { readonly why: MandateWhy; readonly day: number; readonly region?: number; readonly step?: number; readonly text?: string }
export interface MandateRun { readonly mandate: Mandate; readonly start: MandateStart; readonly over: MandateEnd | null }

/** Whether holding regions counts for something in this match. */
export const mandateLands = (s: KernelState): boolean => s.rules.contest !== null || s.rules.goal === 'regions';

export const mandateBegin = (s: KernelState, mandate: Mandate, chance: number | null, moves: number): MandateRun => ({
  mandate, over: null, start: { day: s.day, cash: Math.floor(s.sides[0].cash), chance, moves, lands: s.rules.tables.regions.map((_, r) => r).filter(r => kernelHolder(s, r) === 0) }
});

/** A stake limit that limits nothing: it stakes what the adviser would. */
export const MANDATE_OPEN = 1e9;

/** What the task may still cost: its budget with what its moves brought (`gained`, negative when they cost). */
const mandateLeft = (m: Mandate, gained: number): number => (m.budget > 0 ? Math.max(0, m.budget + Math.min(0, gained)) : Infinity);

/** The match as somebody sees it who plays under this mandate. */
export function mandateView(s: KernelState, m: Mandate): KernelState {
  const c = kernelCopy(s), side = c.sides[0], { cash } = side, may = c.rules.extraAllowed && m.actions > 0;
  side.cash = Math.max(0, cash - m.keep);
  if (side.retry && (side.retry.stake > m.stake || side.retry.stake > side.cash)) side.retry = null; // its stake is fixed: too high for this mandate, or not there
  return { ...c, rules: { ...c.rules, extraAllowed: may, extraMax: may ? Math.min(c.rules.extraMax, m.actions) : c.rules.extraMax, ...(m.borrow && cash < MIND_TUNE.broke ? {} : { noLoans: true }) } };
}

const MANDATE_MONEY: ReadonlySet<KernelMove['t']> = new Set<KernelMove['t']>(['sell', 'repay', 'work']);

/** Why this move is outside the mandate or not possible now, or null. Asked right before every move, whoever thought of it. */
export function mandateRefuses(s: KernelState, m: Mandate, gained: number, move: KernelMove): string | null {
  const refused = kernelRefusal(s, 0, move);
  if (refused !== null) return refused;
  if (m.task === 'steps') return null; // each step carries its own terms (mandateHolds)
  if (m.task === 'money' && !MANDATE_MONEY.has(move.t)) return 'That is not part of the task.';
  if (move.t === 'borrow') return m.borrow ? null : 'It may not borrow.';
  if (move.t === 'extra' && s.sides[0].bought >= m.actions) return m.actions > 0 ? `No more than ${m.actions} extra ${m.actions === 1 ? 'action' : 'actions'} a day.` : 'It may not buy actions.';
  if (move.t === 'challenge' && move.stake > m.stake) return `The stake is above ${fmtMoney(m.stake)}.`;
  const cost = kernelMoveCost(s, 0, move);
  if (cost > 0 && s.sides[0].cash - cost < m.keep) return `That would break into the ${fmtMoney(m.keep)} that stay in hand.`;
  if (m.task === 'region' && cost > mandateLeft(m, gained)) return `That is more than the ${fmtMoney(m.budget)} the region may cost.`;
  return null;
}

/** By how much the odds of an approved step may have fallen: an attempt more or less tires by one point. */
export const MANDATE_SLACK = 0.03;
/** An approved step that needs no more doing: the site is won, there is no failed attempt to try again, nothing to sell, or the player is there. */
export function mandateMade(s: KernelState, { move, all }: MandateStep): boolean {
  const side = s.sides[0];
  if (all) return !side.goods.some(units => units >= 1);
  if (move.t === 'travel') return side.region === move.to;
  return move.t === 'challenge' && (move.retry ? side.retry?.site !== move.site || side.abilityLeft < 1 : side.closed[move.site] >= 1 && side.region === s.rules.tables.sites[move.site].region && (!s.rules.contest?.shared || side.wins[move.site] > 0));
}
/** Why an approved step does not hold any more, or null. The terms it was approved with are the limit, never another move in its place. */
export function mandateHolds(s: KernelState, step: MandateStep): string | null {
  if (step.all) return null;
  const { move } = step, refused = kernelRefusal(s, 0, move);
  if (refused !== null) return refused;
  const cost = kernelMoveCost(s, 0, move);
  if (cost > step.cost) return `It costs ${fmtMoney(cost)} now, not ${fmtMoney(step.cost)}.`;
  if (move.t !== 'challenge') return null;
  const chance = kernelAttempt(s.sides[0].who.talents, kernelChance(s, 0, move.site), s.rules.tables.sites[move.site].difficulty, move.ability === true, move.retry === true);
  return chance < step.chance - MANDATE_SLACK ? `Its chance is ${Math.round(chance * 100)}% now, not ${Math.round(step.chance * 100)}%.` : null;
}

/** Whether something ends the mandate now. `chance` is only asked for when it matters. */
export function mandateEnds(s: KernelState, { mandate: m, start }: MandateRun, chance: () => number | null): MandateEnd | null {
  const end = (why: MandateWhy, more: Partial<MandateEnd> = {}): MandateEnd => ({ why, day: s.day, ...more });
  if (s.over) return end('over');
  if (m.task === 'region' && kernelHolder(s, m.region) === 0) return end('done', { region: m.region });
  if (s.day > m.until) return end('time');
  if (m.stops.cash > 0 && s.sides[0].cash < m.stops.cash) return end('cash');
  const lost = m.stops.land ? start.lands.find(r => kernelHolder(s, r) === 1) : undefined;
  if (lost !== undefined) return end('land', { region: lost });
  if (m.stops.chance > 0 && start.chance !== null) { const now = chance(); if (now !== null && now < start.chance - m.stops.chance + 1e-9) return end('chance'); }
  return null;
}

/** What comes next: a move, the end of the day, or it hands back. */
export type MandateNext = { readonly do: 'move'; readonly move: KernelMove; readonly step?: number } | { readonly do: 'day' } | { readonly do: 'back'; readonly end: MandateEnd };

/** The planner behind a mandate: what the adviser would do in this view of the match, with no more than `most` on one attempt. 'final' = only the final of a tour is left. */
export type MandateThinks = (view: KernelState, most: number, home?: number) => KernelMove | 'final' | null;

/**
 * The next thing under this mandate. `gained` = what its moves brought so far, `made` = how many of its steps are made.
 * A planner that comes up with something outside the limits is not followed: then it is wages, or the end of the day.
 */
export function mandateNext(s: KernelState, run: MandateRun, gained: number, made: number, chance: () => number | null, thinks: MandateThinks): MandateNext {
  const { mandate: m } = run, end = mandateEnds(s, run, chance);
  if (end) return { do: 'back', end };
  if (m.task === 'steps') {
    const steps = m.steps ?? []; let at = made;
    while (at < steps.length && mandateMade(s, steps[at])) at++;
    if (at >= steps.length) return { do: 'back', end: { why: 'done', day: s.day } };
    const text = mandateHolds(s, steps[at]);
    return text === null ? { do: 'move', move: steps[at].move, step: at } : { do: 'back', end: { why: 'stuck', day: s.day, step: at, text } };
  }
  const land = m.task === 'region' ? mandateLandMove(s, m, gained) : null;
  if (land !== null && typeof land === 'string') return { do: 'back', end: { why: 'stuck', day: s.day, region: m.region, text: land } };
  const move = land ?? thinks(mandateView(s, m), m.stake, m.task === 'region' && s.sides[0].region === m.region ? m.region : undefined);
  if (move === 'final') return { do: 'back', end: { why: 'final', day: s.day } };
  if (move && mandateRefuses(s, m, gained, move) === null) return { do: 'move', move };
  return move && mandateRefuses(s, m, gained, { t: 'work' }) === null ? { do: 'move', move: { t: 'work' } } : { do: 'day' };
}

/** The move that brings one region closer, null when nothing does today, or a sentence when it cannot be won within the limits. */
function mandateLandMove(s: KernelState, m: Mandate, gained: number): KernelMove | string | null {
  const { region } = m, side = s.sides[0], may = (move: KernelMove): boolean => mandateRefuses(s, m, gained, move) === null, there = side.region === region;
  if (!s.rules.contest) {
    const need = Math.ceil(kernelStakeToTake(s, 0, region) / 10) * 10;
    if (need > mandateLeft(m, gained)) return `It takes ${fmtMoney(need)} now. ${gained < 0 ? `${fmtMoney(mandateLeft(m, gained))} of your ${fmtMoney(m.budget)} are left` : `Your limit is ${fmtMoney(m.budget)}`}.`;
    const takes: KernelMove = { t: 'stake', region, amount: need };
    if (there) return may(takes) ? takes : null;
    // It goes there once the stake can be paid after the fare: until then the days are for earning.
    const trip: KernelMove = { t: 'travel', to: region };
    return may(trip) && side.cash - kernelMoveCost(s, 0, trip) - need >= m.keep && kernelMoveCost(s, 0, trip) + need <= mandateLeft(m, gained) ? trip : null;
  }
  if (!there) { const trip: KernelMove = { t: 'travel', to: region }; return may(trip) ? trip : null; }
  const back: KernelMove = { t: 'back', region };
  if (may(back)) return back;
  // A win counts for the region, too: the likeliest one first.
  let best: KernelMove | null = null, top = 0;
  for (const site of s.rules.tables.sitesIn[region]) {
    if (side.closed[site] >= 0.5) continue;
    const sure = side.abilityLeft >= 1 && side.who.talents.sure >= s.rules.tables.sites[site].difficulty, shown = kernelChance(s, 0, site), chance = sure ? 1 : shown;
    const stake = Math.max(MINIMUM_WAGER, Math.floor(Math.min(m.stake, mandateLeft(m, gained), (side.cash - m.keep) * (sure ? 1 : 0.45), kernelStakeLimit(s, 0, site)) / 10) * 10), move: KernelMove = { t: 'challenge', site, stake, ...(sure ? { ability: true } : {}) };
    if (chance > top && chance >= 0.4 && may(move)) { best = move; top = chance; }
  }
  return best;
}

/** The order "look after my money": what is left to do before the player's day ends. `worked` = wages it took today already, `kept` = units of a good that the player still needs. Null = nothing more. */
export function mandateMoney(s: KernelState, m: Mandate, worked: number, kept: (good: number) => number = () => 0): KernelMove | null {
  const side = s.sides[0], may = (move: KernelMove): boolean => mandateRefuses(s, m, 0, move) === null;
  if (s.over || s.turn !== 0 || s.day > m.until) return null;
  for (let good = 0; good < side.goods.length; good++) { const units = Math.floor(side.goods[good]) - kept(good); if (units >= 1 && may({ t: 'sell', good, units })) return { t: 'sell', good, units }; }
  const owed = side.loans.map((loan, i) => [kernelLoanDue(loan), i] as const).sort((a, b) => a[0] - b[0])[0];
  if (owed && may({ t: 'repay', loan: owed[1] })) return { t: 'repay', loan: owed[1] };
  return worked < m.actions && kernelActionsLeft(s, 0) >= 1 && may({ t: 'work' }) ? { t: 'work' } : null;
}

// ---- As it is kept with the match --------------------------------------------------------------------------------------

/** `run` = what plays or played last; `order` = the standing order "look after my money". */
export interface Delegation { readonly run: MandateRun | null; readonly order: Mandate | null }

const MANDATE_TASKS: readonly string[] = ['play', 'region', 'money', 'steps'];
const MANDATE_WHYS: readonly string[] = ['time', 'cash', 'chance', 'land', 'done', 'stuck', 'final', 'over', 'you', 'loaded', 'guard'];
function mandateClean(raw: unknown): Mandate | null {
  const m = kernelRecord(raw), stops = kernelRecord(m.stops), n = (x: unknown, most = 1e9): number => Math.max(0, Math.min(most, kernelNumber(x)));
  if (m.version !== 1 || !MANDATE_TASKS.includes(String(m.task))) return null;
  return {
    version: 1, task: m.task as MandateTask, region: Number.isInteger(m.region) && kernelNumber(m.region) >= 0 && kernelNumber(m.region) < 20 ? kernelNumber(m.region) : -1, until: n(m.until, 1000), stake: n(m.stake), keep: n(m.keep), budget: n(m.budget),
    actions: Math.floor(n(m.actions, 99)), borrow: m.borrow === true, stops: { cash: n(stops.cash), chance: n(stops.chance, 1), land: stops.land === true }
  }; // the steps of an approved plan are not kept: after loading they would be approved anew anyway
}
/** What a save brought along. Whoever was playing has handed back: the match is the player's when it opens. */
export function delegationClean(raw: unknown): Delegation | undefined {
  const all = kernelRecord(raw), run = kernelRecord(all.run), start = kernelRecord(run.start), over = kernelRecord(run.over), mandate = mandateClean(run.mandate), order = mandateClean(all.order);
  if (!mandate && !order) return undefined;
  const day = kernelNumber(start.day, 1);
  return {
    order: order?.task === 'money' ? order : null,
    run: mandate && {
      mandate, start: { day, cash: kernelNumber(start.cash), chance: typeof start.chance === 'number' ? start.chance : null, lands: Array.isArray(start.lands) ? start.lands.filter((r): r is number => Number.isInteger(r)) : [], moves: kernelNumber(start.moves) },
      over: MANDATE_WHYS.includes(String(over.why)) ? { why: over.why as MandateWhy, day: kernelNumber(over.day, day), ...(Number.isInteger(over.region) ? { region: kernelNumber(over.region) } : {}), ...(typeof over.text === 'string' ? { text: over.text.slice(0, 200) } : {}) } : { why: 'loaded', day }
    }
  };
}
