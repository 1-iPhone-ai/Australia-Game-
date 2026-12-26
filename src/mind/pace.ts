// <imports> written by `npm run imports`: do not edit this block
import { kernelCopy, type KernelState } from '../kernel/state';
import { kernelGoalValue, type KernelMove, kernelMoveCost } from '../kernel/play';
import { kernelExpect, type KernelSpread } from '../kernel/expect';
import { mindAside, mindOwnDay } from './outlook';
import { mindEvening } from './plan';
// </imports>
// How much of the adviser's day somebody makes in a match for points. Every finished day of the player is compared with the day
// the adviser would have had from the same morning, both on averages: the player's own moves are carried out on a copy of the
// morning, without dice. So two or three days tell a player who hurries from one good site to the next from one who takes what
// is near, although each single move of both may look sensible (judge.ts sees only single moves).

/** So many days are looked back on. */
const MIND_SPAN = 8;

const mindMeasure = (s: KernelState): number => kernelGoalValue(s, 0, 'challenges');
/** The player's moves on averages, on a copy of the morning. A second try is part of the first one: on averages both have been counted. */
function mindRedo(day: KernelState, move: KernelMove, spread: KernelSpread): void {
  if (move.t === 'challenge' && move.retry) return;
  const side = day.sides[0];
  side.cash = Math.max(side.cash, kernelMoveCost(day, 0, move)); // the real match may have had more money, for example after a lucky win
  kernelExpect(day, 0, move, spread);
}

export class MindPace {
  /** What the finished days brought on averages, and what the adviser's would have brought. */
  made = 0;
  best = 0;
  private day: KernelState | null = null;
  private readonly spread: KernelSpread = { v: [0, 0], strict: true };
  private morning = 0;
  private plan = 0;

  clear(): void { this.made = this.best = 0; this.day = null; }
  /** Later days say more: everything so far counts a little less. */
  fade(share: number): void { this.made *= share; this.best *= share; }

  /** A day begins (`s` is not changed). */
  dawn(s: KernelState): void {
    this.day = null;
    if (s.over || s.turn !== 0) return;
    const plan = kernelCopy(s); mindOwnDay(plan);
    this.day = kernelCopy(s); this.morning = mindMeasure(s); this.plan = mindMeasure(plan) - this.morning;
  }

  /** The player has made this move. */
  weigh(move: KernelMove): void {
    if (this.day) mindRedo(this.day, move, this.spread);
  }

  /** The player has ended the day. */
  dusk(): void {
    if (!this.day) return;
    this.made += mindMeasure(this.day) - this.morning; this.best += this.plan;
    this.day = null;
  }
}

/**
 * A morning, for everything that looks back on that day, and the adviser's day from it: how it ends on averages, and what it begins with. Whoever has
 * worked that out already leaves it here; otherwise it is worked out when somebody asks, which takes a few milliseconds.
 */
export interface MindMorning { readonly s: KernelState; evening: KernelState | null; first: KernelMove | null }
/** `s` is not changed. */
export const mindMorning = (s: KernelState): MindMorning => ({ s: kernelCopy(s), evening: null, first: null });
function mindPlanned(at: MindMorning): KernelState {
  if (at.evening === null) { const c = kernelCopy(at.s); at.first = mindOwnDay(c); at.evening = c; }
  return at.evening;
}
const mindNoDay = ({ s }: MindMorning): boolean => s.over !== null || s.turn !== 0;

/** What the player did first on a day, in the words of mindAbout; null = nothing. */
interface MindFirst { readonly at: MindMorning; own: string | null }
/** What a move is about, without its amount: people who follow the adviser still choose their own stakes. */
export const mindAbout = (move: KernelMove): string => `${move.t} ${'site' in move ? move.site : 'to' in move ? move.to : 'region' in move ? move.region : 'recipe' in move ? move.recipe : 'good' in move ? move.good : ''}`;
/**
 * Does the player do what the adviser says? Good players of every kind make good days, so the days alone do not tell; but the first idea of a day does, because
 * in the morning the adviser's is the same for everybody. On a contested map somebody who follows has it on 90 mornings of 100, everybody else on 23; in a
 * Classic match, where there is less to choose from, on 98 and 53 (tools/lab/calibrate.mjs, ten kinds of players, 8,000 matches). One player in ten is taken
 * for a follower before anything was seen. `same` and `other` are what a morning adds to the odds. What it is used for: the `led` of the forecast's tables.
 */
export const MIND_LEAD = { prior: Math.log(0.1 / 0.9), contested: { same: Math.log(0.9 / 0.23), other: Math.log(0.1 / 0.77) }, classic: { same: Math.log(0.98 / 0.53), other: Math.log(0.02 / 0.47) } };
export class MindTrail {
  private day: MindFirst | null = null;
  constructor(private readonly days: MindFirst[] = []) {}
  /** What it knows now, for later. */
  still(): MindTrail { return new MindTrail([...this.days]); }

  clear(): void { this.days.length = 0; this.day = null; }
  /** A day begins. */
  dawn(at: MindMorning): void { this.day = mindNoDay(at) ? null : { at, own: null }; }
  /** The player has made this move. */
  weigh(move: KernelMove): void { if (this.day && this.day.own === null && !mindAside(move) && move.t !== 'decide') this.day.own = mindAbout(move); }
  /** The day is over, its night has come. */
  dusk(): void { if (!this.day) return; this.days.push(this.day); this.day = null; if (this.days.length > MIND_SPAN) this.days.shift(); }

  /** How sure it is that the player goes on as the adviser says: 0 = as for a stranger, 1 = certain. A day counts `fade` times as much as the one after it. */
  follows(fade: number): number {
    let odds = 0;
    for (const { at, own } of this.days) {
      mindPlanned(at); const { same, other } = at.s.rules.contest ? MIND_LEAD.contested : MIND_LEAD.classic, plan = at.first;
      odds = odds * fade + (plan?.t === 'decide' ? 0 : (plan === null ? null : mindAbout(plan)) === own ? same : other); // a regional decision is weighed in another way, so such a day says nothing
    }
    const at = (x: number): number => 1 / (1 + Math.exp(-x)), none = at(MIND_LEAD.prior);
    return Math.max(0, (at(MIND_LEAD.prior + odds) - none) / (1 - none));
  }
}

/** A day of the player: the morning, what was done, and what the player's day and the adviser's were worth. */
interface MindDone { readonly at: MindMorning; readonly moves: KernelMove[]; worth: readonly [number, number] | null }

/**
 * The same on a contested map where money or points decide. There a day has many sides: attempts, influence, businesses, and what the
 * other side is kept from. So whole evenings are compared, as the planner values them (plan.ts). A day is only kept, and compared
 * when somebody asks.
 */
export class MindDays {
  private day: MindDone | null = null;
  constructor(private readonly done: MindDone[] = []) {}
  /** What it knows now, for later. */
  still(): MindDays { return new MindDays([...this.done]); }

  clear(): void { this.done.length = 0; this.day = null; }
  /** A day begins. */
  dawn(at: MindMorning): void { this.day = mindNoDay(at) ? null : { at, moves: [], worth: null }; }
  /** The player has made this move. */
  weigh(move: KernelMove): void { this.day?.moves.push(move); }
  /** The day is over, its night has come. */
  dusk(): void {
    if (!this.day) return;
    this.done.push(this.day); this.day = null;
    if (this.done.length > MIND_SPAN) this.done.shift();
  }

  /** What the player made of the last days beside the adviser, 0 to 1. A day counts `fade` times as much as the one after it. */
  share(fade: number): number {
    let made = 0, best = 0;
    for (const day of this.done) { const [own, plan] = day.worth ??= this.compare(day); made = made * fade + own; best = best * fade + plan; }
    return best > 0 ? Math.max(0, Math.min(1, made / best)) : 1;
  }
  private compare({ at, moves }: MindDone): readonly [number, number] {
    const own = kernelCopy(at.s), spread: KernelSpread = { v: [0, 0], strict: true }, from = mindEvening(at.s, 0);
    for (const move of moves) mindRedo(own, move, spread);
    return [mindEvening(own, 0) - from, mindEvening(mindPlanned(at), 0) - from];
  }
}
