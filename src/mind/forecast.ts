// <imports> written by `npm run imports`: do not edit this block
import { V115_RULES_VERSION } from '../game/data/foundations-v115';
import { kernelCopy, type KernelSeat, type KernelState } from '../kernel/state';
import { kernelActionsLeft, kernelGoalValue } from '../kernel/play';
import { kernelPrint, type KernelStep } from '../kernel/journal';
import { type KernelReader } from '../kernel/chronicle';
import { mindFights, mindGroundSigns } from './ground';
import { MIND_STEADY, type MindStyle } from './forage';
import { mindOnTheseAssets } from './assets';
import { MIND_DECIDE, mindAbilityWorth, mindMapPays, mindTriesLeft } from './contend';
import { mindCourse, type MindCourse, mindLater, type MindLater, mindNormal, mindToday, type MindToday } from './outlook';
import { mindOnTheseTerms } from './gear';
import { MindJudge } from './judge';
import { MindDays, mindMorning, type MindMorning, MindPace, MindTrail } from './pace';
import { MIND_NO_NEWS, type MindFinish, MindNews, type MindPlanner } from './news';
import { mindPlans } from './rival';
// </imports>
// The one forecast. Every screen, every answer and every comparison that looks ahead reads it, so they cannot disagree.
//
// It says what happens "if both of you play on as you have so far". The rest of the match is worked out on averages
// (outlook.ts). Nobody plays exactly like that average player, so what each side still has to win is scaled by its pace: how
// much of it this kind of player really makes. For the rival that depends on the difficulty the player chose. For the player
// it follows from how good the moves of the finished days were (judge.ts), without counting luck.
//
// The days after today are worked out once, in the morning; during the day only what today still brings is worked out again, and
// a move that was planned anyway is no news (news.ts). So the chance moves with what happens, not with every new route the
// planner thinks of.
//
// It knows only what is on the table: the position, the difficulty and the moves both sides have made. It draws nothing from
// the match's dice and never sees the rival's plan, memory or mood. The numbers below come from tools/lab/calibrate.mjs, which
// plays with ten kinds of people: careful ones, bold ones, some that travel little, some that misjudge what they see.

export type MindLevel = 'easy' | 'medium' | 'hard' | 'expert';
export const mindLevel = (level: unknown): MindLevel => (level === 'easy' || level === 'hard' || level === 'expert' ? level : 'medium');

const MIND_PEOPLE = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];
/**
 * What a match was started with decides which numbers fit it. Against V11.0's rival: classic = the characters of V11.4 and before, balanced = those since V11.5.
 * contested = V11.5's contested map and rival. Against the rival of V12.0: apart = Classic rules, where the sides do not meet, meeting = the contested map.
 */
type MindEra = 'classic' | 'balanced' | 'contested' | 'apart' | 'meeting';
const mindEra = (s: KernelState): MindEra => (mindPlans(s) ? (s.rules.contest ? 'meeting' : 'apart') : s.rules.contest ? 'contested' : s.rules.version >= V115_RULES_VERSION ? 'balanced' : 'classic');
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
  /** Where the sides meet, what the player still wins depends on who stands against it: so many times its pace on each level. */
  readonly hold?: Readonly<Record<MindLevel, number>>;
  /** Since V12.0: how well somebody plays who does what the adviser says (pace.ts, MindTrail), on the scale of `stranger`. More than 1: the adviser makes more of its days than these averages say. Without it nobody asks. */
  readonly led?: number;
}
/** Money and net worth share the first set of each kind. */
export const MIND_RACES: Readonly<Record<MindEra, Readonly<Record<'cash' | 'points', MindRace>>>> = {
  classic: {
    cash: { you: [0.85, 1.03, 1.04, 1.03], rival: { easy: [0.47, 0.68, 0.76, 0.56], medium: [0.67, 0.94, 0.98, 0.77], hard: [0.69, 1.03, 1.03, 0.84], expert: [0.68, 1.05, 1.06, 0.85] }, lapse: 1, bend: 0.85, leaves: 0, stranger: 1, known: 1.5, dice: 0.7, play: 0.06, daily: 0.3, doubt: 0.3 },
    points: { you: [1.01, 0.97, 0.99, 1.05], rival: { easy: [0.43, 0.47, 0.49, 0.49], medium: [0.52, 0.54, 0.59, 0.58], hard: [0.55, 0.55, 0.6, 0.61], expert: [0.54, 0.54, 0.62, 0.63] }, lapse: 0.8, bend: 1, leaves: 0.6, stranger: 0.85, known: 0.2, dice: 2.1, play: 0.03, daily: 0.3, doubt: 0.5 }
  },
  balanced: {
    cash: { you: [0.91, 1.01, 1.08, 1.05], rival: { easy: [0.61, 0.66, 0.85, 0.7], medium: [0.86, 0.9, 1, 0.93], hard: [0.9, 0.98, 1.02, 1], expert: [0.88, 0.98, 1.07, 1] }, lapse: 0.8, bend: 1, leaves: 0.15, stranger: 0.95, known: 0.4, dice: 1, play: 0.03, daily: 0.3, doubt: 0.4 },
    points: { you: [0.98, 0.97, 1.01, 1], rival: { easy: [0.49, 0.47, 0.6, 0.55], medium: [0.61, 0.56, 0.64, 0.62], hard: [0.63, 0.55, 0.65, 0.62], expert: [0.64, 0.54, 0.66, 0.66] }, lapse: 0.6, bend: 0.85, leaves: 0.6, stranger: 0.85, known: 0.1, dice: 1, play: 0.1, daily: 0.3, doubt: 0.5 }
  },
  contested: {
    cash: { you: [1.18, 1.15, 1.42, 1.3], rival: { easy: [0.32, 0.34, 0.35, 0.32], medium: [0.86, 0.95, 1.02, 0.93], hard: [0.98, 1.02, 1.21, 1.07], expert: [0.97, 1.03, 1.21, 1.07] }, lapse: 1.7, bend: 1.2, leaves: 1, stranger: 0.85, known: 1.5, dice: 1.7, play: 0.14, daily: 0.1, doubt: 0.65 },
    points: { you: [1.05, 1.02, 1.15, 1.09], rival: { easy: [0.87, 0.81, 0.95, 0.92], medium: [0.95, 0.82, 1.03, 0.98], hard: [1.12, 1.19, 1.21, 1.2], expert: [1.14, 1.21, 1.25, 1.18] }, lapse: 2.4, bend: 1.4, leaves: 0.8, stranger: 0.9, known: 2.5, dice: 0.7, play: 0.1, daily: 0.3, doubt: 0.5 }
  },
  apart: {
    cash: { you: [0.93, 1.06, 1.1, 1.05], rival: { easy: [0.62, 0.7, 0.76, 0.8], medium: [0.89, 1.02, 0.87, 1.06], hard: [0.94, 1.07, 1.12, 1.06], expert: [0.96, 1.12, 1.21, 1.11] }, lapse: 0.8, bend: 0.85, leaves: 0, stranger: 0.95, known: 0.2, dice: 0.4, play: 0.1, daily: 0.3, doubt: 0.4, led: 1.1 },
    points: { you: [1.04, 1.09, 1.23, 1.18], rival: { easy: [0.6, 0.52, 0.62, 0.66], medium: [0.96, 0.91, 0.96, 1.01], hard: [1, 0.99, 1.06, 1.08], expert: [1, 1.04, 1.19, 1.11] }, lapse: 1.03, bend: 1.28, leaves: 0.09, stranger: 0.76, known: 0.98, dice: 0.44, play: 0.01, daily: 0.25, doubt: 0.27 }
  },
  meeting: {
    cash: { you: [1.02, 1.1, 1.15, 1.18], hold: { easy: 1.5, medium: 1, hard: 0.97, expert: 0.94 }, rival: { easy: [0.34, 0.41, 0.5, 0.49], medium: [0.83, 1.12, 1.12, 0.91], hard: [0.88, 1.15, 1.12, 1.02], expert: [1.12, 1.19, 1.24, 1.1] }, lapse: 1.43, bend: 1.4, leaves: 0.69, stranger: 0.92, known: 0.62, dice: 0.89, play: 0.18, daily: 0.17, doubt: 0.89, led: 1.12 },
    points: { you: [1.07, 1.12, 1.25, 1.39], hold: { easy: 1.18, medium: 1, hard: 0.94, expert: 0.92 }, rival: { easy: [0.4, 0.38, 0.52, 0.44], medium: [0.82, 0.74, 0.84, 1], hard: [1.13, 0.95, 1.04, 1.11], expert: [1.04, 1.06, 1.27, 1.23] }, lapse: 1.42, bend: 1.36, leaves: 0.42, stranger: 0.72, known: 1.42, dice: 1.91, play: 0.06, daily: 0.35, doubt: 0.45, led: 1.07 }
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
  /** Since V12.0, where money holds the regions: how many regions of lead at the end tonight's signs are worth (mindGroundSigns: the fuller purse, regions that are dear to take, the way to an early win as it is and cubed). */
  readonly ground?: readonly number[];
  /** Since V12.0: how well somebody plays who does what the adviser says, as above. */
  readonly led?: number;
}
/** Regions held by the money staked on them (classic, balanced, apart) or by influence (contested, meeting). */
export const MIND_LANDS: Readonly<Record<MindEra, MindLand>> = {
  classic: { level: { easy: 3, medium: 4, hard: 4.75, expert: 5 }, skill: 8.5, plan: 0.25, near: 0.08, long: 20, bend: 1.08, spread: 1.48, grow: 0.23, most: 2.9, stranger: 0.92, known: 0.05, doubt: 4.1 },
  balanced: { level: { easy: 3.75, medium: 4.5, hard: 4.75, expert: 4.5 }, skill: 10, plan: 0.25, near: 0, long: 24, bend: 1.45, spread: 1.29, grow: 0.62, most: 2.7, stranger: 0.84, known: 0.25, doubt: 3.5 },
  contested: { level: { easy: 5.38, medium: 6.63, hard: -0.37, expert: -0.5 }, skill: 23.88, plan: 1.02, near: 0.21, long: 26, bend: 2.01, spread: 0.65, grow: 0.5, most: 3.45, stranger: 0.87, known: 0.1, doubt: 5 },
  apart: { level: { easy: 2.75, medium: 0.95, hard: -0.36, expert: -2.56 }, skill: 13.62, plan: 0.55, near: 0.54, long: 36.79, bend: 0.53, spread: 1.02, grow: 0.44, most: 2.55, stranger: 0.88, known: 1.27, doubt: 2.65, ground: [0.13, 0.32, 1.23, -0.37], led: 1.15 },
  meeting: { level: { easy: 8, medium: 0.25, hard: -0.5, expert: -1.5 }, skill: 22.75, plan: 1.05, near: 0.34, long: 29, bend: 0.83, spread: 0.76, grow: 0.44, most: 2.5, stranger: 0.86, known: 0.5, doubt: 5.1, led: 1.1 }
};
/** The row that belongs to a match. */
const mindRowOf = (s: KernelState): MindRace | MindLand => (s.rules.goal === 'regions' ? MIND_LANDS[mindEra(s)] : MIND_RACES[mindEra(s)][s.rules.goal === 'challenges' ? 'points' : 'cash']);
/** People learn, so what a day says about its player counts a tenth less every day after it. */
const MIND_FADE = 0.9;
/** How the rival of V11.0 plays for regions: it takes each one it can pay for as soon as it stands there, and has little left to earn with. */
export const MIND_GRABBER: MindStyle = { ...MIND_STEADY, extra: 0, cap: 350, grabs: true };
/** Since V12.0 Medium does so, too, under Classic rules, but goes on earning like the others. */
const MIND_TAKER: MindStyle = { ...MIND_STEADY, grabs: true };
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
  /** What the player alone is likely to have in the end: low, likely, high, again for 8 of 10 results. Missing in a match for regions, where what one side holds the other does not. */
  readonly own?: readonly [number, number, number];
}

/** How the other side is expected to go on. In a Classic match for regions the older rivals, and of the new ones Easy and Medium, take every region they can pay for as soon as they stand there; the others earn first. */
export const mindFoe = (s: KernelState, level: MindLevel): MindStyle => (s.rules.goal !== 'regions' || s.rules.contest ? MIND_STEADY : level === 'easy' || mindEra(s) !== 'apart' ? MIND_GRABBER : level === 'medium' ? MIND_TAKER : MIND_STEADY);

/**
 * What a forecast knows beyond the position: how well the player has played so far, and this morning's outlook. Mostly every move
 * is judged by itself (judge.ts). In a Classic match for points the finished days say more (pace.ts): there it is the number of
 * sites a day that counts, and somebody who sees one step ahead makes good moves but far fewer points. On a contested map, where
 * a careful player makes good moves and still leaves the land to the other side, whole days are compared as well.
 */
export class MindHabits implements KernelReader {
  /** The days finished so far; older ones count less. */
  days = 0;
  /** What the player made of those days, or of the moves on them, beside the best that was to be had, 0 to 1. It stays the same all day, so the chance after a move is the one that was shown for it. */
  get quality(): number { return this.told ??= this.whole.share(MIND_FADE); }
  set quality(told: number) { this.told = told; }
  /** Null = the days have not been compared yet. */
  private told: number | null = 1;
  private readonly judge = new MindJudge();
  private readonly pace = new MindPace();
  private readonly whole = new MindDays();
  /** How sure it is that the player does what the adviser says. Like the quality it is the same all day. Matches that began before V12.0 do not ask. */
  get follows(): number { return this.led ??= this.trail.follows(MIND_FADE); }
  set follows(sure: number) { this.led = sure; }
  private led: number | null = 0;
  private readonly trail = new MindTrail();
  private trails = false;
  /** This morning, for the comparisons of whole days. */
  private at: MindMorning | null = null;
  private by: 'moves' | 'points' | 'days' = 'moves';
  private morning: KernelState | null = null;
  private usual: MindCourse | null = null;
  private foe: MindStyle = MIND_STEADY;
  private level: MindLevel | null = null;
  /** What of today's moves is news, and what the plan had counted on. */
  news = new MindNews();
  /** Everything as it was known on the day before, with that day's plan and moves: for a chance that was on the screen last evening. Null on the first day. */
  yesterday: MindHabits | null = null;

  start(s: KernelState | null): void {
    const { morning, usual } = this;
    this.days = 0; this.quality = 1; this.follows = 0; this.morning = null; this.yesterday = null; this.news.dawn(null);
    this.judge.clear(); this.pace.clear(); this.whole.clear(); this.trail.clear(); this.trails = s !== null && s.rules.duel && mindRowOf(s).led !== undefined;
    this.by = s === null ? 'moves' : s.rules.contest ? (mindPlans(s) && s.rules.goal !== 'regions' ? 'days' : 'moves') : s.rules.goal === 'challenges' ? 'points' : 'moves';
    if (s) this.dawn(s);
    // The first move of a match begins its journal, and with it all this. Its morning is the one that was planned before the move: nobody thinks it through twice.
    if (s && morning && usual && kernelPrint(morning) === kernelPrint(s)) this.usual = usual;
  }

  read({ state, outcome: out, entry, night }: KernelStep): void {
    const { by } = this;
    if (state.turn === 0 && !night) this.news.goesOn(state, out?.ok ? out.move : null);
    if (out?.ok && out.seat === 0) { if (this.trails) this.trail.weigh(out.move); if (by === 'days') this.whole.weigh(out.move); else if (by === 'points') this.pace.weigh(out.move); else { this.judge.weigh(state, out); this.judge.look(state); } }
    if (entry[0] === 'e' && entry[1] === 0) { if (this.at && this.usual) Object.assign(this.at, { evening: this.usual.today.evening, first: this.usual.today.first }); if (by === 'points') this.pace.dusk(); else if (by === 'moves') this.judge.rest(kernelActionsLeft(state, 0)); }
    if (!night) return;
    this.yesterday = this.kept(); this.news = new MindNews();
    if (this.trails) this.trail.dusk(); if (by === 'days') this.whole.dusk(); // not before: until the night the player is known as in the morning
    this.days = this.days * MIND_FADE + 1; this.led = this.trails ? null : 0;
    if (by === 'days') this.told = null;
    else { const seen = by === 'points' ? this.pace : this.judge; this.told = seen.best > 0 ? Math.max(0, Math.min(1, seen.made / seen.best)) : 1; seen.fade(MIND_FADE); }
    this.dawn(state);
  }

  private dawn(s: KernelState): void { const at = this.at = mindMorning(s); this.morning = at.s; this.usual = null; this.news.dawn(at.s); if (this.trails) this.trail.dawn(at); if (this.by === 'days') this.whole.dawn(at); else if (this.by === 'points') this.pace.dawn(s); else this.judge.look(s); }
  /** Everything as it is now. What nobody has asked for yet is worked out when somebody does. */
  private kept(): MindHabits { const at = new MindHabits(), { days, told, led, morning, usual, foe, level, news } = this; Object.assign(at, { days, told, led, morning, usual, foe, level, news, whole: this.whole.still(), trail: this.trail.still() }); return at; }
  /** This morning, and the player as known now (or as told), for somebody who looks back: what comes later does not change it. */
  still(days = this.days, quality = this.quality, follows = this.follows): MindHabits { const at = new MindHabits(); Object.assign(at, { days, quality, follows, morning: this.morning, usual: this.usual, foe: this.foe }); at.news.dawn(this.morning); return at; }
  /** Before the first move there is no journal: the match as it stands is its own morning. */
  begins(s: KernelState): void { if (!this.morning || kernelPrint(this.morning) !== kernelPrint(s)) this.dawn(s); }

  /** Whether this is the morning itself: nothing has happened on this day yet. */
  untouched(s: KernelState): boolean { return this.morning !== null && kernelPrint(this.morning) === kernelPrint(s); }
  /** The course of the match as it looked this morning, or null when `s` belongs to another day. */
  course(s: KernelState, level: MindLevel): MindCourse | null {
    if (!this.morning || this.morning.day !== s.day || this.morning.over) return null;
    const foe = mindFoe(s, level);
    if (this.foe !== foe) { this.foe = foe; this.usual = null; }
    if (this.level !== level) { this.level = level; this.news.forget(); }
    return this.usual ??= mindCourse(this.morning, MIND_STEADY, foe);
  }
}

/** Somebody who is known to play as the adviser says: what a start is worth in good hands. */
export function mindFollower(): MindHabits { const habits = new MindHabits(); habits.days = 1e6; habits.quality = habits.follows = 1; return habits; }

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
  /** How sure it is that the player does what the adviser says, 0 to 1. */
  readonly follows: number;
  /** What the map says besides the count, in a match for regions that are held by money (mindGroundSigns). */
  readonly ground?: readonly number[];
}
/** One evening: what each side is likely to have, and how far the lead may stray from that. */
export interface MindEvening { readonly side: MindPair; readonly wide: number; /** The same for what the player has, whatever the other side does. */ readonly mine?: number; /** In a match for regions the lead as it was worked out: a side cannot hold more of them than there are. */ readonly lead?: number }

/** Which way a level match leans: how much more one side has of the next thing that counts, beside how much of that may still change. */
const mindLean = ({ spare: [mine, theirs], evenings }: Pick<MindFacts, 'spare' | 'evenings'>): number => (mine - theirs) / Math.max(1, Math.abs(mine) + Math.abs(theirs)) / (0.1 * Math.sqrt(evenings));
/** The chance to win. Regions and points are whole numbers and can end level: then the side that is ahead on the next thing that counts wins. */
export function mindToWin(lead: number, wide: number, whole: boolean, f: Pick<MindFacts, 'spare' | 'evenings'>, lean = 0): number {
  const spread = Math.max(1e-6, wide);
  if (!whole) return mindNormal(lead / spread);
  const tie = mindNormal(mindLean(f) + lean);
  return (1 - tie) * mindNormal((lead - 0.5) / spread) + tie * mindNormal((lead + 0.5) / spread);
}

/** What is known about the player, 1 = plays as the adviser says: a guess about a stranger that gives way to what was seen, and to what followers reach as far as the player is one. */
const mindTrust = (f: MindFacts, stranger: number, known: number, seen: number, led?: number): number => { const own = stranger + (f.days > 0 ? f.days / (f.days + known) * (seen - stranger) : 0); return led === undefined ? own : own + f.follows * (led - own); };
/** How much of the doubt about a stranger is left. */
const mindDoubt = (f: MindFacts, known: number, led?: number): number => known / (known + f.days) * (led === undefined ? 1 : 1 - f.follows);

/** Money, net worth and points: both sides add to what they have, each at its own pace. */
export function mindRace(N: MindRace, f: MindFacts): MindEvening {
  const skill = mindTrust(f, N.stranger, N.known, Math.max(0.05, 1 - N.lapse * (1 - Math.max(0.05, f.quality)) ** N.bend), N.led), pace = skill * mindRow(N.you, f.who[0]) * (N.hold?.[f.level] ?? 1);
  const his = f.duel ? mindRow(N.rival[f.level], f.who[1]) * (1 + N.leaves * (1 - skill)) : 0, first = skill * f.today[0], own = pace * f.later[0], other = his * (f.today[1] + f.later[1]);
  const dice = skill ** 2 * f.dice[0] + pace ** 2 * f.laterDice[0] + his ** 2 * (f.dice[1] + f.laterDice[1]);
  const stray = N.play ** 2 * (own ** 2 + other ** 2) + N.daily ** 2 * ((first + own) ** 2 + other ** 2) / f.evenings + N.doubt ** 2 * f.later[0] ** 2 * mindDoubt(f, N.known, N.led);
  const doubt = N.doubt ** 2 * f.later[0] ** 2 * mindDoubt(f, N.known, N.led), mine = N.dice * (skill ** 2 * f.dice[0] + pace ** 2 * f.laterDice[0]) + N.play ** 2 * own ** 2 + N.daily ** 2 * (first + own) ** 2 / f.evenings + doubt;
  return { side: [f.now[0] + first + own, f.now[1] + other], wide: Math.sqrt(N.dice * dice + stray), mine: Math.sqrt(mine) };
}

/** Regions: the lead on the last evening, and how far it may stray. */
export function mindLand(N: MindLand, f: MindFacts): { readonly lead: number; readonly wide: number } {
  const lead = f.now[0] - f.now[1], plan = lead + f.today[0] - f.today[1] + f.later[0] - f.later[1], open = Math.min(1, f.evenings / N.long) ** N.bend;
  const end = open * (N.level[f.level] + N.skill * (mindTrust(f, N.stranger, N.known, f.quality, N.led) - 1) + N.plan * plan) + (1 - open) * ((1 - N.near) * lead + N.near * plan);
  const signs = N.ground && f.ground ? open * N.ground[0] * f.ground[1] + N.ground[1] * f.ground[2] + N.ground[2] * f.ground[3] + N.ground[3] * f.ground[4] : 0;
  return { lead: end + signs, wide: Math.hypot(Math.min(N.most, N.spread * f.evenings ** N.grow), N.doubt * Math.sqrt(open * mindDoubt(f, N.known, N.led))) };
}

/** Both sides' value on what is counted when the goal itself ends level. Money that lies in a business or in goods is cash again by then, except on the last evening. */
function mindSpare(s: KernelState): MindPair {
  const next = s.rules.ties.find(goal => goal !== s.rules.goal) ?? 'money', count = next === 'money' && s.day + 1 < s.rules.totalDays ? 'netWorth' : next;
  return [kernelGoalValue(s, 0, count), kernelGoalValue(s, 1, count)];
}

/** What a side has besides the goal (who wins a level match, what the ground says) is read from tonight as it is planned, not from the purse of the moment: money the plan spends today anyway must not count as lost at the moment it is spent. */
function mindTonight({ dusks }: MindToday, read: (s: KernelState) => readonly number[]): readonly number[] {
  const all = dusks.map(read);
  return all[0].map((_, i) => all.reduce((sum, list) => sum + list[i], 0) / all.length);
}
/** What is known about every evening from tonight (0) to the last. */
function mindKnown(s: KernelState, level: MindLevel, habits: MindHabits | null, { today, later }: MindCourse): (evening: number) => MindFacts {
  const { goal, duel } = s.rules, now: MindPair = [kernelGoalValue(s, 0, goal), kernelGoalValue(s, 1, goal)], who: MindFacts['who'] = [s.sides[0].who.name, s.sides[1].who.name];
  const [mine, theirs] = mindTonight(today, mindSpare), ground = mindFights(s) ? mindTonight(today, mindGroundSigns) : null;
  return i => ({ who, level, duel, now, today: today.gain, dice: today.dice, later: later.gains[i], laterDice: later.dice[i], spare: [mine, theirs], evenings: i + 1, days: habits?.days ?? 0, quality: habits?.quality ?? 1, follows: habits?.follows ?? 0, ...(ground ? { ground } : {}) });
}
/** What this course comes to on the last evening. */
function mindFinish(s: KernelState, level: MindLevel, habits: MindHabits | null, course: MindCourse): MindFinish {
  const N = mindRowOf(s), last = mindKnown(s, level, habits, course)(course.later.gains.length - 1), lean = mindLean(last);
  if ('you' in N) { const { side, wide } = mindRace(N, last); return { side, stray: wide * wide, lean }; }
  const { lead, wide } = mindLand(N, last), [mine, theirs] = [0, 1].map(k => last.now[k] + last.today[k] + last.later[k]); return { side: s.rules.duel ? [(mine + theirs + lead) / 2, (mine + theirs - lead) / 2] : [mine, 0], stray: wide * wide, lean };
}

/** Every evening from tonight to the last. `silent` = what is no news and left out (news.ts): all of it on the last evening, and the nearer an evening is, the less, because tonight is nearly known. */
function mindEvenings(s: KernelState, level: MindLevel, habits: MindHabits | null, course: MindCourse, { side: [mine, theirs], stray }: MindFinish): MindEvening[] {
  const { today, later } = course, { goal, duel } = s.rules, now: MindPair = [kernelGoalValue(s, 0, goal), kernelGoalValue(s, 1, goal)], days = later.gains.length, facts = mindKnown(s, level, habits, course), N = mindRowOf(s);
  const far = (wide: number, part: number): number => Math.sqrt(Math.max(1e-12, wide * wide + part * stray));
  if ('you' in N) return later.gains.map((_, i) => { const part = (i + 1) / days, evening = mindRace(N, facts(i)); return { ...evening, side: [evening.side[0] + part * mine, evening.side[1] + part * theirs], wide: far(evening.wide, part) }; });
  const all = s.rules.tables.regions.length, lead = now[0] - now[1], last = facts(days - 1), then = mindLand(N, last), end = { lead: then.lead + mine - theirs, wide: far(then.wide, 1) }, held = [0, 1].map(k => now[k] + last.today[k] + last.later[k]);
  if (!duel) return later.gains.map((gain, i) => ({ side: [Math.max(0, Math.min(all, now[0] + today.gain[0] + gain[0] + mine * (i + 1) / days)), 0], wide: Math.min(N.most, N.spread * (i + 1) ** N.grow) }));
  return later.gains.map((_, i) => { // what one side does not hold, the other one may
    const part = (i + 1) / days, mid = lead + (end.lead - lead) * part, both = Math.min(all, (now[0] + now[1]) * (1 - part) + (held[0] + held[1] + mine + theirs) * part), own = Math.max(0, Math.min(all, (both + mid) / 2)), side: MindPair = [own, Math.max(0, Math.min(all - own, own - mid))];
    return i === days - 1 ? { side, wide: end.wide, lead: end.lead } : { side, wide: Math.min(end.wide, N.spread * (i + 1) ** N.grow + (end.wide - Math.min(N.most, N.spread * days ** N.grow)) * part) };
  });
}

/**
 * In a contested match for points the other side's plan for today strays at most this share from what it was this morning (counted as
 * this many points at least): every site the player wins sends it down another road, and measured on matches played on, that says
 * nothing about who will win.
 */
const MIND_SWAY = 0.2, MIND_DAY = 3;
/** Abilities a decision has given: what a side has beyond its start and its levels. */
const mindSchooled = (s: KernelState, seat: KernelSeat): readonly number[] => s.sides[seat].stats.map((value, i) => value - s.sides[seat].who.stats[i] - s.sides[seat].level + 1);
/** This morning's days after today, with what has changed on a contested map since: whatever stands otherwise tonight than was planned then pays otherwise from tonight on. */
function mindOnThisMap(later: MindLater, then: readonly KernelState[], tonight: readonly KernelState[]): MindLater {
  const [planned] = then, [now] = tonight, last = later.gains.length - 1, inMoney = now.rules.goal !== 'challenges';
  const pays = (list: readonly KernelState[]): ReadonlyArray<readonly [number, number]> => { const all = list.map(s => mindMapPays(s, last + 1)), mean = (i: number, k: 0 | 1): number => all.reduce((sum, sums) => sum + sums[i][k], 0) / all.length; return all[0].map((_, i) => [mean(i, 0), mean(i, 1)] as const); };
  const was = inMoney ? pays(then) : null, is = inMoney ? pays(tonight) : null;
  const learned = ([0, 1] as const).map((seat): number => {
    const before = mindSchooled(planned, seat), more = mindSchooled(now, seat).map((value, i) => value - before[i]);
    return more.every(value => value === 0) ? 0 : mindAbilityWorth(planned, seat, MIND_STEADY, more, !inMoney) * MIND_DECIDE.tries * mindTriesLeft(planned, seat);
  });
  return { dice: later.dice, gains: later.gains.map((gain, i) => [0, 1].map(k => gain[k] + (is && was ? is[i][k] - was[i][k] : 0) + (last > 0 ? learned[k] * i / last : 0)) as [number, number]) };
}
/**
 * How both sides go on from here. The days after today are the ones this morning's plan comes to: a new plan after every move would
 * take other roads and tip the numbers for no reason. In a contested match for money the map is counted as it stands tonight, so
 * something that can only help never seems to hurt; in a match for regions the count itself says what has changed. Equipment and
 * sabotage since this morning are counted by themselves (gear.ts), and so are businesses that were bought otherwise than planned (assets.ts).
 */
function mindGoingOn(s: KernelState, level: MindLevel, usual: MindCourse | null, habits: MindHabits | null, style: MindStyle, anew: boolean): MindCourse {
  const foe = mindFoe(s, level);
  if (!usual || anew) return mindCourse(s, style, foe);
  if (style === MIND_STEADY && habits?.untouched(s)) return usual;
  const told = mindToday(kernelCopy(s), style, foe), later = style === MIND_STEADY ? usual.later : mindLater(usual.today, style, foe), was = usual.today.gain[1], most = MIND_SWAY * Math.max(MIND_DAY, Math.abs(was));
  const calm = s.rules.contest && s.rules.goal === 'challenges' && s.sides[1].used === 0 && s.day + 1 < s.rules.totalDays;
  const today: MindToday = calm ? { ...told, gain: [told.gain[0], was + most * Math.tanh((told.gain[1] - was) / most)] } : told;
  return { today, later: mindOnTheseTerms(s.rules.contest && s.rules.goal !== 'regions' ? mindOnThisMap(later, usual.today.dusks, today.dusks) : mindOnTheseAssets(later, usual.today.dusks[0], today.dusks[0], style.builds !== false), usual.today.evening, today.evening) };
}

/**
 * On a contested map a plan that looks better than the adviser's own is believed only this far. Played on to the end, such plans were
 * really better in 5 of 25 positions and brought three points less on average; plans that look worse are worse. By the older rules the
 * comparison holds as it is.
 */
const MIND_BELIEVED = 0.2;
const mindBetween = (a: MindPair, b: MindPair, part: number): MindPair => [a[0] + part * (b[0] - a[0]), a[1] + part * (b[1] - a[1])];

/** What this match is heading for. `style` = how the player goes on from here, for comparing plans; without it as the adviser would. `anew` = the days after today are worked out from this very position instead of this morning's. */
export function mindForecast(s: KernelState, level: MindLevel, habits: MindHabits | null = null, style: MindStyle = MIND_STEADY, anew = false): MindForecast {
  const { goal, duel } = s.rules, now: readonly [number, number] = [kernelGoalValue(s, 0, goal), kernelGoalValue(s, 1, goal)];
  if (s.over) return { chance: duel ? (s.over.winner === 0 ? 1 : 0) : null, now, end: now, sides: [], ahead: [] };
  const usual = habits?.course(s, level) ?? null, news = usual && habits && !anew ? habits.news : null, steady: MindPlanner = x => { const course = mindGoingOn(x, level, usual, habits, MIND_STEADY, false); return { course, end: mindFinish(x, level, habits, course) }; };
  const course = news && style === MIND_STEADY ? news.course(s, steady) : mindGoingOn(s, level, usual, habits, style, anew), silent = news ? news.silent(s, steady) : MIND_NO_NEWS, lead = ({ side }: MindEvening): number => side[0] - (duel ? side[1] : 0);
  const chance = (list: readonly MindEvening[], today: MindToday): number | null => { if (!duel) return null; const [mine, theirs] = mindTonight(today, mindSpare), last = list[list.length - 1]; return mindToWin(last.lead ?? lead(last), last.wide, goal === 'regions' || goal === 'challenges', { spare: [mine, theirs], evenings: list.length }, silent.lean); };
  let days = mindEvenings(s, level, habits, course, silent);
  if (s.rules.contest && duel && news && style !== MIND_STEADY) {
    const { today, later } = news.course(s, steady);
    if (chance(days, course.today)! > chance(mindEvenings(s, level, habits, { today, later }, silent), today)!) {
      const part = <T extends { readonly gain: MindPair; readonly dice: MindPair }>(a: T, b: T): T => ({ ...a, gain: mindBetween(a.gain, b.gain, MIND_BELIEVED), dice: mindBetween(a.dice, b.dice, MIND_BELIEVED) });
      const all = (a: readonly MindPair[], b: readonly MindPair[]): MindPair[] => a.map((pair, i) => mindBetween(pair, b[i], MIND_BELIEVED));
      days = mindEvenings(s, level, habits, { today: part(today, course.today), later: { gains: all(later.gains, course.later.gains), dice: all(later.dice, course.later.dice) } }, silent);
    }
  }
  const last = days[days.length - 1];
  return {
    chance: chance(days, course.today), now, end: last.side, sides: days.map(day => day.side),
    ahead: days.map(day => [lead(day) - MIND_EIGHT_IN_TEN * day.wide, lead(day), lead(day) + MIND_EIGHT_IN_TEN * day.wide] as const),
    ...(last.mine === undefined ? {} : { own: [last.side[0] - MIND_EIGHT_IN_TEN * last.mine, last.side[0], last.side[0] + MIND_EIGHT_IN_TEN * last.mine] as const })
  };
}
