// <imports> written by `npm run imports`: do not edit this block
import { kernelCopy, type KernelState } from '../kernel/state';
import { kernelGoalValue, type KernelMove, kernelPlay } from '../kernel/play';
import { type KernelStep } from '../kernel/journal';
import { type KernelReader } from '../kernel/chronicle';
import { kernelExpect, type KernelSpread } from '../kernel/expect';
import { MIND_STEADY, mindForage, type MindStyle } from './forage';
import { mindLater, type MindLater, mindNormal, mindToday, type MindToday } from './outlook';
// </imports>
// The one forecast. Every screen, every answer and every comparison that looks ahead reads it, so they cannot disagree.
//
// It says what happens "if both of you play on as you have so far". The rest of the match is worked out on averages
// (outlook.ts). Nobody plays exactly like that average player, so what each side still has to win is scaled by its pace: how
// much of it this kind of player really makes. For the rival that depends on the difficulty the player chose. For the player
// it is learned while the match goes on, from the days already played and without counting luck.
//
// The days after today are worked out once, in the morning; during the day only what today still brings is worked out again.
// So the chance moves with what happens, not with every new route the planner thinks of.
//
// It knows only what is on the table: the position, the difficulty and the moves both sides have made. It draws nothing from
// the match's dice and never sees the rival's plan, memory or mood. The numbers below come from tools/lab/calibrate.mjs.

export type MindLevel = 'easy' | 'medium' | 'hard' | 'expert';
export const mindLevel = (level: unknown): MindLevel => (level === 'easy' || level === 'hard' || level === 'expert' ? level : 'medium');

const MIND_PEOPLE = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];
interface MindPace {
  /** Of what is worked out for the days after today, the share that somebody makes who plays as the adviser says. */
  readonly you: readonly number[];
  readonly rival: Readonly<Record<MindLevel, readonly number[]>>;
  /** What somebody who plays as the adviser says makes of a day, beside the steady player of MindHabits. */
  readonly day: readonly number[];
}
/** In the order of MIND_PEOPLE. Money and net worth share the first table. */
export const MIND_PACES: Readonly<Record<'cash' | 'points', MindPace>> = {
  cash: { you: [0.96, 1.14, 1.13, 1.11], rival: { easy: [0.62, 0.69, 0.75, 0.61], medium: [0.82, 0.93, 0.93, 0.78], hard: [0.84, 0.99, 1.06, 0.86], expert: [0.83, 1.04, 1.03, 0.85] }, day: [0.85, 0.91, 0.92, 0.98] },
  points: { you: [1.06, 1.08, 1.12, 1.12], rival: { easy: [0.57, 0.55, 0.6, 0.59], medium: [0.69, 0.63, 0.66, 0.69], hard: [0.7, 0.66, 0.67, 0.72], expert: [0.69, 0.65, 0.69, 0.73] }, day: [0.87, 0.98, 0.98, 0.91] }
};
/**
 * How far a result lies from the forecast. `dice`: how much more the dice count than they do in a run on averages.
 * `play`: how far a player's gains stray from the pace of the kind, as a share of them; `daily`: how far one day's gains stray
 * from that player's usual day. `stranger`: the doubt about somebody whose play is not known yet; after `known` days half of it is left.
 * `fade`: people learn, so what a day says about its player counts a tenth less every day after it.
 */
export const MIND_WIDTH = { dice: 1, play: 0.09, daily: 0.3, stranger: 0.5, known: 1, fade: 0.9 };
/**
 * A match for regions is not a race but a contest over eight things, so it has numbers of its own. A stranger is taken to be
 * `trust` as good as the adviser until about `known` dollars of play have been seen, and to win regions as planned until about
 * `planned` regions should have come; older days fade. `spread`: how far the last lead lies from the forecast, in regions, and
 * `doubt` the same as a share of what is still to be won.
 */
export const MIND_LAND = { trust: 0.8, known: 1000, planned: 2, fade: 0.9, spread: 2, doubt: 0.4 };
/** How the rival of V11.0 plays for regions: it takes each one it can pay for as soon as it stands there, and has little left to earn with. */
export const MIND_GRABBER: MindStyle = { ...MIND_STEADY, extra: 0, cap: 350, grabs: true };
/** 8 of 10 results of a normal spread lie within this many spreads of the middle. */
const MIND_EIGHT_IN_TEN = 1.2816;

export interface MindForecast {
  /** The player's chance to win, 0 to 1. Null in a match without a rival. */
  readonly chance: number | null;
  /** What each side has now, and is likely to have in the end, on the goal of the match. */
  readonly now: readonly [number, number];
  readonly end: readonly [number, number];
  /** What each side is likely to have at the end of every day still to come, today first. The last one is `end`. */
  readonly sides: ReadonlyArray<readonly [number, number]>;
  /** The lead (alone: the own value) on the same evenings: low, likely, high. 8 of 10 results land between low and high. */
  readonly ahead: ReadonlyArray<readonly [number, number, number]>;
}

/** What a side owns when the match counts regions: its money, and what it has staked. */
const mindWealth = (s: KernelState): number => s.sides[0].cash + s.stakes.slice(0, s.rules.tables.regions.length).reduce((sum, stake) => sum + stake, 0);
const mindFoe = (s: KernelState): MindStyle => (s.rules.goal === 'regions' && !s.rules.contest ? MIND_GRABBER : MIND_STEADY);

/**
 * What a forecast knows beyond the position: how the player has played so far, and this morning's outlook. The days are
 * compared with a steady player who starts every one of them in the same place, and luck is taken out.
 */
export class MindHabits implements KernelReader {
  days = 0;
  /** What the player made of the days so far, and what the steady player would have: on the goal of the match; money and stakes when it counts regions. */
  made = 0;
  could = 0;
  /** The regions held on every morning. */
  private readonly held: number[] = [];
  private from = 0;
  private steady = 0;
  private luck = 0;
  private first: KernelState | null = null;
  private path: readonly number[] | null = null;
  private morning: KernelState | null = null;
  private evening: KernelState | null = null;
  private usual: MindLater | null = null;

  start(s: KernelState | null): void {
    this.days = this.made = this.could = this.held.length = 0;
    this.morning = this.path = null;
    this.first = s && kernelCopy(s);
    if (s) this.dawn(s);
  }

  read(step: KernelStep, luck: number): void {
    const land = step.state.rules.goal === 'regions', out = step.outcome;
    if (out?.seat === 0) this.luck += land ? (out.move.t === 'challenge' && out.ok ? out.cash - out.expected : 0) : luck;
    if (!step.night) return;
    const gain = (land ? mindWealth(step.state) : kernelGoalValue(step.state, 0, step.state.rules.goal)) - this.from - this.luck, fade = land ? MIND_LAND.fade : MIND_WIDTH.fade;
    this.days = this.days * fade + 1;
    if (!land || this.steady > 100) { this.made = this.made * fade + gain; this.could = this.could * fade + this.steady; } // a day meant for buying regions says little about earning
    else { this.made *= fade; this.could *= fade; }
    this.dawn(step.state);
  }

  /** The days after today as they looked this morning, or null when `s` belongs to another day. */
  later(s: KernelState, style: MindStyle): MindLater | null {
    if (!this.morning || this.morning.day !== s.day || this.morning.over) return null;
    this.evening ??= mindToday(kernelCopy(this.morning)).evening;
    return style === MIND_STEADY ? this.usual ??= mindLater(this.evening, style, mindFoe(s)) : mindLater(this.evening, style, mindFoe(s));
  }

  /** In a match for regions: how much of the adviser's plan the player carries out, 0 to 1, from the money earned and from the regions won lately. */
  land(): number {
    const L = MIND_LAND, sure = this.could / (this.could + L.known), earns = this.could > 50 ? Math.max(0, Math.min(1, this.made / this.could / 0.95)) : L.trust;
    let won = 0, meant = 0;
    if (this.days > 0 && this.first) {
      if (!this.path) { const today = mindToday(kernelCopy(this.first), MIND_STEADY, MIND_GRABBER), had = this.held[0] + today.gain[0]; this.path = [this.held[0], ...mindLater(today.evening, MIND_STEADY, MIND_GRABBER).gains.map(gain => had + gain[0])]; }
      for (let i = 1; i < this.held.length; i++) { won = won * L.fade + this.held[i] - this.held[i - 1]; meant = meant * L.fade + Math.max(0, (this.path[i] ?? 0) - (this.path[i - 1] ?? 0)); }
    }
    const share = meant > 0.02 ? Math.max(0, Math.min(1, won / meant)) : 1;
    return (sure * earns + (1 - sure) * L.trust) ** 2 * (1 + meant / (meant + L.planned) * (share - 1));
  }

  /** A new morning: what would a steady player make of this day? */
  private dawn(s: KernelState): void {
    const goal = s.rules.goal, land = goal === 'regions', worth = (x: KernelState): number => (land ? mindWealth(x) : kernelGoalValue(x, 0, goal)), c = kernelCopy(s), spread: KernelSpread = { v: [0, 0] };
    this.luck = 0;
    this.morning = kernelCopy(s); this.evening = this.usual = null;
    this.from = worth(s);
    if (land) this.held.push(kernelGoalValue(s, 0, goal));
    if (s.over) { this.steady = 0; return; }
    for (let n = 0; n < 60; n++) { const move = mindForage(c, 0); if (move === null) break; kernelExpect(c, 0, move, spread); }
    this.steady = worth(c) - this.from;
  }
}

const mindRow = (row: readonly number[], name: string): number => row[MIND_PEOPLE.indexOf(name)] ?? row.reduce((sum, x) => sum + x, 0) / row.length;

/** How well the player has played, from 0 to 1 = as well as somebody who follows the adviser. Somebody unknown is taken for one who does. */
function mindSkill(habits: MindHabits | null, day: number, least: number): number {
  if (!habits || habits.could <= least) return 1;
  const seen = Math.max(0, Math.min(1, habits.made / habits.could / day));
  return 1 + habits.days / (habits.days + MIND_WIDTH.known) * (seen - 1);
}

/** One evening: what each side is likely to have, and how far the lead may stray from that. */
interface MindEvening { readonly side: readonly [number, number]; readonly wide: number }

/** Money, net worth and points: both sides add to what they have, each at its own pace. */
function mindRace(s: KernelState, level: MindLevel, habits: MindHabits | null, today: MindToday, later: MindLater): MindEvening[] {
  const points = s.rules.goal === 'challenges', paces = MIND_PACES[points ? 'points' : 'cash'], goal = s.rules.goal, now = [kernelGoalValue(s, 0, goal), kernelGoalValue(s, 1, goal)];
  const skill = mindSkill(habits, mindRow(paces.day, s.sides[0].who.name), points ? 0.5 : 50), pace = skill * mindRow(paces.you, s.sides[0].who.name), his = s.rules.duel ? mindRow(paces.rival[level], s.sides[1].who.name) : 0;
  const doubt = MIND_WIDTH.play ** 2, daily = MIND_WIDTH.daily ** 2, unknown = MIND_WIDTH.stranger ** 2 * MIND_WIDTH.known / (MIND_WIDTH.known + (habits?.days ?? 0));
  return later.gains.map(([mine, theirs], i) => {
    const first = skill * today.gain[0], own = pace * mine, other = his * (today.gain[1] + theirs), dice = skill ** 2 * today.dice[0] + pace ** 2 * later.dice[i][0] + his ** 2 * (today.dice[1] + later.dice[i][1]);
    const stray = doubt * (own ** 2 + other ** 2) + daily * ((first + own) ** 2 + other ** 2) / (i + 1) + unknown * mine ** 2;
    return { side: [now[0] + first + own, now[1] + other], wide: Math.sqrt(MIND_WIDTH.dice * dice + stray) };
  });
}

/** Regions: what one side does not take, the other one gets. */
function mindContest(s: KernelState, habits: MindHabits | null, today: MindToday, later: MindLater): MindEvening[] {
  const all = s.rules.tables.regions.length, now = [kernelGoalValue(s, 0, 'regions'), kernelGoalValue(s, 1, 'regions')], skill = habits ? habits.land() : MIND_LAND.trust ** 2, days = later.gains.length;
  return later.gains.map((gains, i) => {
    const [plan, theirs] = [0, 1].map(k => now[k] + today.gain[k] + gains[k]), more = Math.max(0, plan - now[0]), mine = now[0] + skill * more + Math.min(0, plan - now[0]);
    return { side: [mine, Math.max(0, Math.min(all - mine, theirs + plan - mine))], wide: Math.sqrt(MIND_LAND.spread ** 2 * (i + 1) / days + (MIND_LAND.doubt * more) ** 2) };
  });
}

/** What this match is heading for. `style` = how the player goes on from here, for comparing plans; without it as the adviser would. `anew` = the days after today are worked out from this very position instead of this morning's. */
export function mindForecast(s: KernelState, level: MindLevel, habits: MindHabits | null = null, style: MindStyle = MIND_STEADY, anew = false): MindForecast {
  const { goal, duel, contest } = s.rules, now: readonly [number, number] = [kernelGoalValue(s, 0, goal), kernelGoalValue(s, 1, goal)];
  if (s.over) return { chance: duel ? (s.over.winner === 0 ? 1 : 0) : null, now, end: now, sides: [], ahead: [] };
  const today = mindToday(kernelCopy(s), style, mindFoe(s)), later = (anew ? null : habits?.later(s, style)) ?? mindLater(today.evening, style, mindFoe(s));
  const days = goal === 'regions' && !contest ? mindContest(s, habits, today, later) : mindRace(s, level, habits, today, later), last = days[days.length - 1], lead = ({ side }: MindEvening): number => side[0] - (duel ? side[1] : 0);
  return {
    chance: duel ? mindNormal(lead(last) / Math.max(1e-6, last.wide)) : null, now, end: last.side, sides: days.map(day => day.side),
    ahead: days.map(day => [lead(day) - MIND_EIGHT_IN_TEN * day.wide, lead(day), lead(day) + MIND_EIGHT_IN_TEN * day.wide] as const)
  };
}

/** The match after an attempt that goes the given way: for "if it works" and "if not". Nothing is rolled. */
export function mindIf(s: KernelState, move: KernelMove, works: boolean): KernelState | null {
  const c = kernelCopy(s), out = kernelPlay(c, 0, move, () => (works ? 0 : 0.999999));
  return out.ok ? c : null;
}
