// <imports> written by `npm run imports`: do not edit this block
import { kernelCopy, type KernelState } from '../kernel/state';
import { kernelGoalValue, type KernelMove, kernelPlay } from '../kernel/play';
import { type KernelStep } from '../kernel/journal';
import { type KernelReader } from '../kernel/chronicle';
import { kernelExpect, type KernelSpread } from '../kernel/expect';
import { MIND_STEADY, mindForage, type MindStyle } from './forage';
import { mindLater, type MindLater, mindNormal, mindToday } from './outlook';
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
/** In the order of MIND_PEOPLE. */
export const MIND_PACES: Readonly<Record<'cash' | 'points' | 'regions', MindPace>> = {
  cash: { you: [0.96, 1.15, 1.13, 1.11], rival: { easy: [0.49, 0.53, 0.66, 0.46], medium: [0.6, 0.66, 0.71, 0.56], hard: [0.63, 0.65, 0.74, 0.67], expert: [0.57, 0.69, 0.72, 0.54] }, day: [0.85, 0.91, 0.93, 0.97] },
  points: { you: [1, 1, 1, 1], rival: { easy: [0.6, 0.6, 0.6, 0.6], medium: [0.7, 0.7, 0.7, 0.7], hard: [0.7, 0.7, 0.7, 0.7], expert: [0.7, 0.7, 0.7, 0.7] }, day: [1, 1, 1, 1] },
  regions: { you: [1, 1, 1, 1], rival: { easy: [1, 1, 1, 1], medium: [1, 1, 1, 1], hard: [1, 1, 1, 1], expert: [1, 1, 1, 1] }, day: [1, 1, 1, 1] }
};
/**
 * How far a result lies from the forecast. `dice`: the dice count this much more than they do in a run on averages.
 * `play`: how far a player's gains stray from the pace of the kind, as a share of them. `stranger`: the same doubt about
 * somebody whose play is not known yet; after `known` days half of it is left.
 */
export const MIND_WIDTH = { dice: 1.7, play: 0.13, stranger: 0.35, known: 1.5 };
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

/**
 * What a forecast knows beyond the position: how the player has played so far, and this morning's outlook. The days are
 * compared with a steady player who starts every one of them in the same place, and luck is taken out.
 */
export class MindHabits implements KernelReader {
  days = 0;
  made = 0;
  could = 0;
  private from = 0;
  private steady = 0;
  private luck = 0;
  private morning: KernelState | null = null;
  private evening: KernelState | null = null;
  private usual: MindLater | null = null;

  start(s: KernelState | null): void { this.days = this.made = this.could = 0; this.morning = null; if (s) this.dawn(s); }

  read(step: KernelStep, luck: number): void {
    if (step.outcome?.seat === 0) this.luck += luck;
    if (!step.night) return;
    this.days++;
    this.made += kernelGoalValue(step.state, 0, step.state.rules.goal) - this.from - this.luck;
    this.could += this.steady;
    this.dawn(step.state);
  }

  /** The days after today as they looked this morning, or null when `s` belongs to another day. */
  later(s: KernelState, style: MindStyle): MindLater | null {
    if (!this.morning || this.morning.day !== s.day || this.morning.over) return null;
    this.evening ??= mindToday(kernelCopy(this.morning)).evening;
    return style === MIND_STEADY ? this.usual ??= mindLater(this.evening) : mindLater(this.evening, style);
  }

  /** A new morning: what would a steady player make of this day? */
  private dawn(s: KernelState): void {
    const goal = s.rules.goal, c = kernelCopy(s), spread: KernelSpread = { v: [0, 0] };
    this.luck = 0;
    this.morning = kernelCopy(s); this.evening = this.usual = null;
    this.from = kernelGoalValue(s, 0, goal);
    if (s.over) { this.steady = 0; return; }
    for (let n = 0; n < 60; n++) { const move = mindForage(c, 0); if (move === null) break; kernelExpect(c, 0, move, spread); }
    this.steady = kernelGoalValue(c, 0, goal) - this.from;
  }
}

const mindRow = (row: readonly number[], name: string): number => row[MIND_PEOPLE.indexOf(name)] ?? row.reduce((sum, x) => sum + x, 0) / row.length;

/** How well the player has played, from 0 to 1 = as well as somebody who follows the adviser. Somebody unknown is taken for one who does. */
function mindSkill(habits: MindHabits | null, day: number, least: number): number {
  if (!habits || habits.could <= least) return 1;
  const seen = Math.max(0, Math.min(1, habits.made / habits.could / day));
  return 1 + habits.days / (habits.days + MIND_WIDTH.known) * (seen - 1);
}

/** What this match is heading for. `style` = how the player goes on from here, for comparing plans; without it as the adviser would. */
export function mindForecast(s: KernelState, level: MindLevel, habits: MindHabits | null = null, style: MindStyle = MIND_STEADY): MindForecast {
  const goal = s.rules.goal, duel = s.rules.duel, now: readonly [number, number] = [kernelGoalValue(s, 0, goal), kernelGoalValue(s, 1, goal)];
  if (s.over) return { chance: duel ? (s.over.winner === 0 ? 1 : 0) : null, now, end: now, sides: [], ahead: [] };
  const kind = goal === 'regions' ? 'regions' : goal === 'challenges' ? 'points' : 'cash', paces = MIND_PACES[kind], [you, foe] = s.sides;
  const skill = kind === 'regions' ? 1 : mindSkill(habits, mindRow(paces.day, you.who.name), kind === 'points' ? 0.5 : 50);
  const pace = skill * mindRow(paces.you, you.who.name), his = duel ? mindRow(paces.rival[level], foe.who.name) : 0;
  const today = mindToday(kernelCopy(s), style), later = habits?.later(s, style) ?? mindLater(today.evening, style);
  const doubt = MIND_WIDTH.play ** 2, unknown = MIND_WIDTH.stranger ** 2 * MIND_WIDTH.known / (MIND_WIDTH.known + (habits?.days ?? 0));
  const days = later.gains.map(([mine, theirs], i) => {
    const own = pace * mine, other = his * (today.gain[1] + theirs), dice = skill ** 2 * today.dice[0] + pace ** 2 * later.dice[i][0] + his ** 2 * (today.dice[1] + later.dice[i][1]);
    const side: readonly [number, number] = [now[0] + skill * today.gain[0] + own, now[1] + other];
    return { side, lead: duel ? side[0] - side[1] : side[0], wide: Math.sqrt(MIND_WIDTH.dice * dice + doubt * (own ** 2 + other ** 2) + unknown * mine ** 2) };
  });
  const last = days[days.length - 1];
  return {
    chance: duel ? mindNormal(last.lead / Math.max(1e-6, last.wide)) : null, now, end: last.side, sides: days.map(day => day.side),
    ahead: days.map(({ lead, wide }) => [lead - MIND_EIGHT_IN_TEN * wide, lead, lead + MIND_EIGHT_IN_TEN * wide] as const)
  };
}

/** The match after an attempt that goes the given way: for "if it works" and "if not". Nothing is rolled. */
export function mindIf(s: KernelState, move: KernelMove, works: boolean): KernelState | null {
  const c = kernelCopy(s), out = kernelPlay(c, 0, move, () => (works ? 0 : 0.999999));
  return out.ok ? c : null;
}
