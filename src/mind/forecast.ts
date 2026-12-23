// <imports> written by `npm run imports`: do not edit this block
import { V115_RULES_VERSION } from '../game/data/foundations-v115';
import { kernelCopy, type KernelSeat, type KernelState } from '../kernel/state';
import { kernelActionsLeft, kernelGoalValue, type KernelMove, kernelPlay } from '../kernel/play';
import { kernelPrint, type KernelStep } from '../kernel/journal';
import { type KernelReader } from '../kernel/chronicle';
import { MIND_GOAL } from './goal';
import { MIND_STEADY, type MindStyle } from './forage';
import { MIND_DECIDE, mindAbilityWorth, mindMapPays, mindTriesLeft } from './contend';
import { mindCourse, type MindCourse, mindLater, type MindLater, mindNormal, mindToday, type MindToday } from './outlook';
import { MindJudge } from './judge';
// </imports>
// The one forecast. Every screen, every answer and every comparison that looks ahead reads it, so they cannot disagree.
//
// It says what happens "if both of you play on as you have so far". The rest of the match is worked out on averages
// (outlook.ts). Nobody plays exactly like that average player, so what each side still has to win is scaled by its pace: how
// much of it this kind of player really makes. For the rival that depends on the difficulty the player chose. For the player
// it follows from how good the moves of the finished days were (judge.ts), without counting luck.
//
// The days after today are worked out once, in the morning; during the day only what today still brings is worked out again.
// So the chance moves with what happens, not with every new route the planner thinks of.
//
// It knows only what is on the table: the position, the difficulty and the moves both sides have made. It draws nothing from
// the match's dice and never sees the rival's plan, memory or mood. The numbers below come from tools/lab/calibrate.mjs, which
// plays with ten kinds of people: careful ones, bold ones, some that travel little, some that misjudge what they see.

export type MindLevel = 'easy' | 'medium' | 'hard' | 'expert';
export const mindLevel = (level: unknown): MindLevel => (level === 'easy' || level === 'hard' || level === 'expert' ? level : 'medium');

const MIND_PEOPLE = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];
/** What a match was started with decides which numbers fit it: the characters of V11.4 and before, those since V11.5, or those of the contested rules with the rival's own brain. */
type MindEra = 'classic' | 'balanced' | 'contested';
const mindEra = (s: KernelState): MindEra => (s.rules.contest ? 'contested' : s.rules.version >= V115_RULES_VERSION ? 'balanced' : 'classic');
type MindPair = readonly [number, number];

/** A match for money, net worth or points is a race: both sides add to what they have. Lists are in the order of MIND_PEOPLE. */
export interface MindRace {
  /** Of what is worked out for the days after today, the share that somebody makes who plays as the adviser says, and the rival on each level. */
  readonly you: readonly number[];
  readonly rival: Readonly<Record<MindLevel, readonly number[]>>;
  /** Somebody whose moves are worth the share q of the best ones makes 1 - lapse * (1 - q) ** bend of that. */
  readonly lapse: number;
  readonly bend: number;
  /** What a weaker player leaves lying helps the rival: its pace grows by this share of what the player falls short. */
  readonly leaves: number;
  /** How well somebody plays whose moves are not known yet; after `known` days half of that guess is left. */
  readonly stranger: number;
  readonly known: number;
  /**
   * How far a result lies from the forecast. `dice`: how much more the dice count than they do in a run on averages. `play`: how
   * far gains stray from the pace of the kind, as a share of them; `daily`: how far one day's gains stray from the usual day.
   * `doubt`: the same as `play` for somebody who is not known yet.
   */
  readonly dice: number;
  readonly play: number;
  readonly daily: number;
  readonly doubt: number;
}
/** Money and net worth share the first set of each kind. */
export const MIND_RACES: Readonly<Record<MindEra, Readonly<Record<'cash' | 'points', MindRace>>>> = {
  classic: {
    cash: { you: [0.85, 1.03, 1.04, 1.03], rival: { easy: [0.47, 0.68, 0.76, 0.56], medium: [0.67, 0.94, 0.98, 0.77], hard: [0.69, 1.03, 1.03, 0.84], expert: [0.68, 1.05, 1.06, 0.85] }, lapse: 1, bend: 0.85, leaves: 0, stranger: 1, known: 1.5, dice: 0.7, play: 0.06, daily: 0.3, doubt: 0.3 },
    points: { you: [0.94, 0.85, 0.89, 0.97], rival: { easy: [0.48, 0.51, 0.56, 0.54], medium: [0.58, 0.6, 0.65, 0.65], hard: [0.59, 0.61, 0.64, 0.67], expert: [0.59, 0.59, 0.65, 0.68] }, lapse: 2, bend: 1.2, leaves: 0.45, stranger: 1, known: 0.7, dice: 2.1, play: 0.14, daily: 0.3, doubt: 0.3 }
  },
  balanced: {
    cash: { you: [0.91, 1.01, 1.08, 1.05], rival: { easy: [0.61, 0.66, 0.85, 0.7], medium: [0.86, 0.9, 1, 0.93], hard: [0.9, 0.98, 1.02, 1], expert: [0.88, 0.98, 1.07, 1] }, lapse: 0.8, bend: 1, leaves: 0.15, stranger: 0.95, known: 0.4, dice: 1, play: 0.03, daily: 0.3, doubt: 0.4 },
    points: { you: [0.9, 0.86, 0.94, 0.98], rival: { easy: [0.57, 0.48, 0.65, 0.59], medium: [0.68, 0.59, 0.69, 0.69], hard: [0.68, 0.59, 0.7, 0.71], expert: [0.69, 0.59, 0.7, 0.72] }, lapse: 1.7, bend: 1.2, leaves: 0.3, stranger: 1, known: 0.4, dice: 2.1, play: 0.1, daily: 0.3, doubt: 0.4 }
  },
  contested: {
    cash: { you: [0.89, 0.94, 1.05, 0.99], rival: { easy: [0.23, 0.24, 0.28, 0.25], medium: [0.76, 0.84, 1.02, 0.85], hard: [0.9, 0.99, 1.02, 0.99], expert: [0.91, 0.98, 1.04, 0.97] }, lapse: 1.2, bend: 1.4, leaves: 0.45, stranger: 0.9, known: 1, dice: 1, play: 0.1, daily: 0.3, doubt: 0.5 },
    points: { you: [1.01, 1.07, 1.16, 1.13], rival: { easy: [0.83, 1.02, 1.01, 0.99], medium: [1, 1.05, 1.16, 1.13], hard: [1.09, 1.06, 1.2, 1.22], expert: [1.11, 1.12, 1.26, 1.21] }, lapse: 2, bend: 1.2, leaves: 0.3, stranger: 0.95, known: 0.7, dice: 1, play: 0.1, daily: 0.3, doubt: 0.5 }
  }
};
/**
 * A match for regions is no race but a contest over eight things. Until its last weeks today's count says little: the lead at
 * the end follows from the rival's level, from how well the player plays (`skill` regions lie between perfect moves and worthless
 * ones) and in part from the plan on averages. From `long` days before the end on, what is held now counts more every evening.
 * `spread` * evenings ** `grow`, at most `most` = how far the lead strays from that, in regions; `doubt` = about a stranger.
 */
export interface MindLand {
  readonly level: Readonly<Record<MindLevel, number>>;
  readonly skill: number;
  readonly plan: number;
  readonly near: number;
  readonly long: number;
  readonly bend: number;
  readonly spread: number;
  readonly grow: number;
  readonly most: number;
  readonly stranger: number;
  readonly known: number;
  readonly doubt: number;
}
/** Regions held by the money staked on them (classic, balanced) or by influence (contested). */
export const MIND_LANDS: Readonly<Record<MindEra, MindLand>> = {
  classic: { level: { easy: 4, medium: 5, hard: 5.5, expert: 6 }, skill: 8.5, plan: 0.2, near: 0, long: 29, bend: 0.7, spread: 1.4, grow: 0.26, most: 2.7, stranger: 1, known: 0.3, doubt: 5.3 },
  balanced: { level: { easy: 5, medium: 5.75, hard: 5.75, expert: 5.75 }, skill: 10.75, plan: 0.15, near: 0, long: 29, bend: 0.7, spread: 1.36, grow: 0.35, most: 2.3, stranger: 0.88, known: 0.8, doubt: 4.7 },
  contested: { level: { easy: 5, medium: 3.88, hard: -0.37, expert: -0.87 }, skill: 17.88, plan: 0.93, near: 0.19, long: 13, bend: 1.26, spread: 0.74, grow: 0.53, most: 2.95, stranger: 0.88, known: 0.05, doubt: 3.6 }
};
/** People learn, so what a day says about its player counts a tenth less every day after it. */
const MIND_FADE = 0.9;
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

const mindFoe = (s: KernelState): MindStyle => (s.rules.goal === 'regions' && !s.rules.contest ? MIND_GRABBER : MIND_STEADY);

/** What a forecast knows beyond the position: how good the player's moves have been so far, and this morning's outlook. */
export class MindHabits implements KernelReader {
  /** The days finished so far; older ones count less. */
  days = 0;
  /** What the player's moves on those days were worth beside the best ones at hand, 0 to 1. It stays the same all day, so the chance after a move is the one that was shown for it. */
  quality = 1;
  private readonly judge = new MindJudge();
  private morning: KernelState | null = null;
  private usual: MindCourse | null = null;

  start(s: KernelState | null): void {
    this.days = 0; this.quality = 1; this.morning = null;
    this.judge.clear();
    if (s) this.dawn(s);
  }

  read({ state, outcome: out, entry, night }: KernelStep): void {
    if (out?.ok && out.seat === 0) { this.judge.weigh(state, out); this.judge.look(state); }
    if (entry[0] === 'e' && entry[1] === 0) this.judge.rest(kernelActionsLeft(state, 0));
    if (!night) return;
    this.days = this.days * MIND_FADE + 1;
    this.quality = this.judge.best > 0 ? Math.max(0, Math.min(1, this.judge.made / this.judge.best)) : 1;
    this.judge.fade(MIND_FADE);
    this.dawn(state);
  }

  private dawn(s: KernelState): void { this.morning = kernelCopy(s); this.usual = null; this.judge.look(s); }
  /** Before the first move there is no journal: the match as it stands is its own morning. */
  begins(s: KernelState): void { if (!this.morning || kernelPrint(this.morning) !== kernelPrint(s)) this.dawn(s); }

  /** The course of the match as it looked this morning, or null when `s` belongs to another day. */
  course(s: KernelState): MindCourse | null {
    if (!this.morning || this.morning.day !== s.day || this.morning.over) return null;
    return this.usual ??= mindCourse(this.morning, MIND_STEADY, mindFoe(s));
  }
}

const mindRow = (row: readonly number[], name: string): number => row[MIND_PEOPLE.indexOf(name)] ?? row.reduce((sum, x) => sum + x, 0) / row.length;

/** Everything the forecast of one evening is made from. The lab fits the numbers above on lists of these. */
export interface MindFacts {
  readonly who: readonly [string, string];
  readonly level: MindLevel;
  readonly duel: boolean;
  /** Both sides' value now, what today still brings them, and what the days after it add until that evening: each with the variance of the dice. */
  readonly now: MindPair;
  readonly today: MindPair;
  readonly dice: MindPair;
  readonly later: MindPair;
  readonly laterDice: MindPair;
  /** What decides when the match ends level: both sides' value on the next thing that counts, mostly their cash. */
  readonly spare: MindPair;
  /** Evenings until then, tonight included. */
  readonly evenings: number;
  /** Days of the player's moves that were seen (older ones count less), and how good they were. */
  readonly days: number;
  readonly quality: number;
}
/** One evening: what each side is likely to have, and how far the lead may stray from that. */
export interface MindEvening { readonly side: MindPair; readonly wide: number }

/** The chance to win. Regions and points are whole numbers and can end level: then the side that is ahead on the next thing that counts wins, and now it is ahead by this much of it. */
export function mindToWin(lead: number, wide: number, whole: boolean, f: Pick<MindFacts, 'spare' | 'evenings'>): number {
  const spread = Math.max(1e-6, wide), [mine, theirs] = f.spare;
  if (!whole) return mindNormal(lead / spread);
  const tie = mindNormal((mine - theirs) / Math.max(1, Math.abs(mine) + Math.abs(theirs)) / (0.1 * Math.sqrt(f.evenings)));
  return (1 - tie) * mindNormal((lead - 0.5) / spread) + tie * mindNormal((lead + 0.5) / spread);
}

/** What is known about the player, 1 = plays as the adviser says: a guess about a stranger that gives way to what was seen. */
const mindTrust = (f: MindFacts, stranger: number, known: number, seen: number): number => stranger + (f.days > 0 ? f.days / (f.days + known) * (seen - stranger) : 0);

/** Money, net worth and points: both sides add to what they have, each at its own pace. */
export function mindRace(N: MindRace, f: MindFacts): MindEvening {
  const skill = mindTrust(f, N.stranger, N.known, Math.max(0.05, 1 - N.lapse * (1 - Math.max(0.05, f.quality)) ** N.bend)), pace = skill * mindRow(N.you, f.who[0]);
  const his = f.duel ? mindRow(N.rival[f.level], f.who[1]) * (1 + N.leaves * (1 - skill)) : 0, first = skill * f.today[0], own = pace * f.later[0], other = his * (f.today[1] + f.later[1]);
  const dice = skill ** 2 * f.dice[0] + pace ** 2 * f.laterDice[0] + his ** 2 * (f.dice[1] + f.laterDice[1]);
  const stray = N.play ** 2 * (own ** 2 + other ** 2) + N.daily ** 2 * ((first + own) ** 2 + other ** 2) / f.evenings + N.doubt ** 2 * f.later[0] ** 2 * N.known / (N.known + f.days);
  return { side: [f.now[0] + first + own, f.now[1] + other], wide: Math.sqrt(N.dice * dice + stray) };
}

/** Regions: the lead on the last evening, and how far it may stray. */
export function mindLand(N: MindLand, f: MindFacts): { readonly lead: number; readonly wide: number } {
  const lead = f.now[0] - f.now[1], plan = lead + f.today[0] - f.today[1] + f.later[0] - f.later[1], open = Math.min(1, f.evenings / N.long) ** N.bend;
  const end = open * (N.level[f.level] + N.skill * (mindTrust(f, N.stranger, N.known, f.quality) - 1) + N.plan * plan) + (1 - open) * ((1 - N.near) * lead + N.near * plan);
  return { lead: end, wide: Math.hypot(Math.min(N.most, N.spread * f.evenings ** N.grow), N.doubt * Math.sqrt(open * N.known / (N.known + f.days))) };
}

/** Both sides' value on what is counted when the goal itself ends level. Money that lies in a business or in goods is cash again by then, except on the last evening. */
function mindSpare(s: KernelState): MindPair {
  const next = s.rules.ties.find(goal => goal !== s.rules.goal) ?? 'money', count = next === 'money' && s.day + 1 < s.rules.totalDays ? 'netWorth' : next;
  return [kernelGoalValue(s, 0, count), kernelGoalValue(s, 1, count)];
}

/** Every evening from tonight to the last. */
function mindEvenings(s: KernelState, level: MindLevel, habits: MindHabits | null, today: MindToday, later: MindLater): MindEvening[] {
  const { goal, duel } = s.rules, now: MindPair = [kernelGoalValue(s, 0, goal), kernelGoalValue(s, 1, goal)], days = later.gains.length, who: MindFacts['who'] = [s.sides[0].who.name, s.sides[1].who.name];
  const facts = (i: number): MindFacts => ({ who, level, duel, now, today: today.gain, dice: today.dice, later: later.gains[i], laterDice: later.dice[i], spare: mindSpare(s), evenings: i + 1, days: habits?.days ?? 0, quality: habits?.quality ?? 1 });
  if (goal !== 'regions') { const N = MIND_RACES[mindEra(s)][goal === 'challenges' ? 'points' : 'cash']; return later.gains.map((_, i) => mindRace(N, facts(i))); }
  const N = MIND_LANDS[mindEra(s)], all = s.rules.tables.regions.length, lead = now[0] - now[1], last = facts(days - 1), end = mindLand(N, last), held = [0, 1].map(k => now[k] + last.today[k] + last.later[k]);
  if (!duel) return later.gains.map((gain, i) => ({ side: [Math.min(all, now[0] + today.gain[0] + gain[0]), 0], wide: Math.min(N.most, N.spread * (i + 1) ** N.grow) }));
  return later.gains.map((_, i) => { // what one side does not hold, the other one may
    const part = (i + 1) / days, mid = lead + (end.lead - lead) * part, both = Math.min(all, (now[0] + now[1]) * (1 - part) + (held[0] + held[1]) * part), mine = Math.max(0, Math.min(all, (both + mid) / 2));
    return { side: [mine, Math.max(0, Math.min(all - mine, mine - mid))], wide: i === days - 1 ? end.wide : Math.min(end.wide, N.spread * (i + 1) ** N.grow + (end.wide - Math.min(N.most, N.spread * days ** N.grow)) * part) };
  });
}

/** Abilities a decision has given: what a side has beyond its start and its levels. */
const mindSchooled = (s: KernelState, seat: KernelSeat): readonly number[] => s.sides[seat].stats.map((value, i) => value - s.sides[seat].who.stats[i] - s.sides[seat].level + 1);
/** This morning's days after today, with what has changed on a contested map since: whatever stands otherwise tonight than was planned then pays otherwise from tonight on. */
function mindOnThisMap(later: MindLater, planned: KernelState, now: KernelState): MindLater {
  const last = later.gains.length - 1, inMoney = now.rules.goal !== 'challenges', was = inMoney ? mindMapPays(planned, last + 1) : null, is = inMoney ? mindMapPays(now, last + 1) : null;
  const learned = ([0, 1] as const).map((seat): number => {
    const before = mindSchooled(planned, seat), more = mindSchooled(now, seat).map((value, i) => value - before[i]);
    return more.every(value => value === 0) ? 0 : mindAbilityWorth(planned, seat, MIND_STEADY, more) * MIND_DECIDE.tries * mindTriesLeft(planned, seat) / (inMoney ? 1 : MIND_GOAL.point);
  });
  return { dice: later.dice, gains: later.gains.map((gain, i) => [0, 1].map(k => gain[k] + (is && was ? is[i][k] - was[i][k] : 0) + (last > 0 ? learned[k] * i / last : 0)) as [number, number]) };
}
/**
 * How both sides go on from here. The days after today are the ones this morning's plan comes to: a new plan after every move would
 * take other roads and tip the numbers for no reason. In a contested match for money the map is counted as it stands tonight, so
 * something that can only help never seems to hurt; in a match for regions the count itself says what has changed.
 */
function mindGoingOn(s: KernelState, usual: MindCourse | null, style: MindStyle, anew: boolean): MindCourse {
  const foe = mindFoe(s);
  if (!usual || anew) return mindCourse(s, style, foe);
  const today = mindToday(kernelCopy(s), style, foe), later = style === MIND_STEADY ? usual.later : mindLater(usual.today.evening, style, foe);
  return { today, later: s.rules.contest && s.rules.goal !== 'regions' ? mindOnThisMap(later, usual.today.dusk, today.dusk) : later };
}

/** What this match is heading for. `style` = how the player goes on from here, for comparing plans; without it as the adviser would. `anew` = the days after today are worked out from this very position instead of this morning's. */
export function mindForecast(s: KernelState, level: MindLevel, habits: MindHabits | null = null, style: MindStyle = MIND_STEADY, anew = false): MindForecast {
  const { goal, duel } = s.rules, now: readonly [number, number] = [kernelGoalValue(s, 0, goal), kernelGoalValue(s, 1, goal)];
  if (s.over) return { chance: duel ? (s.over.winner === 0 ? 1 : 0) : null, now, end: now, sides: [], ahead: [] };
  const { today, later } = mindGoingOn(s, habits?.course(s) ?? null, style, anew), lead = ({ side }: MindEvening): number => side[0] - (duel ? side[1] : 0);
  const days = mindEvenings(s, level, habits, today, later), last = days[days.length - 1];
  return {
    chance: duel ? mindToWin(lead(last), last.wide, goal === 'regions' || goal === 'challenges', { spare: mindSpare(s), evenings: days.length }) : null, now, end: last.side, sides: days.map(day => day.side),
    ahead: days.map(day => [lead(day) - MIND_EIGHT_IN_TEN * day.wide, lead(day), lead(day) + MIND_EIGHT_IN_TEN * day.wide] as const)
  };
}

/** The match after an attempt that goes the given way: for "if it works" and "if not". Nothing is rolled. */
export function mindIf(s: KernelState, move: KernelMove, works: boolean): KernelState | null {
  const c = kernelCopy(s), out = kernelPlay(c, 0, move, () => (works ? 0 : 0.999999));
  return out.ok ? c : null;
}
