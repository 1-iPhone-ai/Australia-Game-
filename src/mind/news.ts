// <imports> written by `npm run imports`: do not edit this block
import { kernelCopy, type KernelState } from '../kernel/state';
import { kernelAttempt, kernelChance, type KernelMove, kernelPlay } from '../kernel/play';
import { kernelPrint } from '../kernel/journal';
import { kernelExpect, type KernelSpread } from '../kernel/expect';
import { type MindCourse } from './outlook';
import { mindAbout } from './pace';
// </imports>
// What is news in a forecast, and what is not.
//
// The forecast counts on a plan for the rest of today (outlook.ts), and after every move of the player that plan is made anew. When the
// player makes the very move it counted on, nothing has happened that it did not know: only how the dice fell is news. Yet the new plan
// makes a little more or a little less of the day than the old one did, and so the chance to win could fall because somebody had done
// what the adviser said. What a planned move changes on average is therefore left out until the next morning, when both sides have played
// and everything is worked out again. A move the plan did not count on changes the forecast by what it changes.
//
// Measured with tools/lab/steady.mjs (how often the chance falls after good advice) and tools/lab/evening.mjs (whether it is still true then).

/** What a course comes to on the last evening: what each side has, how far the lead may stray from that (squared), and which way a level match leans. */
export interface MindFinish { readonly side: readonly [number, number]; readonly stray: number; readonly lean: number }
export const MIND_NO_NEWS: MindFinish = { side: [0, 0], stray: 0, lean: 0 };
/** How both sides go on from a position, and what that comes to. */
export type MindPlanner = (s: KernelState) => { readonly course: MindCourse; readonly end: MindFinish };

/**
 * In a match for regions one that is taken now counts for more than one the plan takes a little later, though the other side answers both
 * in the same night. So this much of what any other move changes on average waits for the next morning, too.
 */
const MIND_LATER = 0.7;
/** On the last day the day itself tells what the plan was worth, so nothing is left out any more. Only on a contested map does a region that was just won still have the other side's answer before it. */
const mindWaits = (s: KernelState): boolean => s.day + 1 < s.rules.totalDays || (s.rules.contest !== null && s.rules.goal === 'regions');

// ---- Positions that are only imagined --------------------------------------------------------------------------------

/** Where an imagined position came from, and by which move. `mean` = the move was counted on average, neither won nor lost. */
interface MindOrigin { readonly from: KernelState; readonly move: KernelMove; readonly mean: boolean }
const MIND_ORIGINS = new WeakMap<KernelState, MindOrigin>();
const mindImagined = (to: KernelState, from: KernelState, move: KernelMove, mean: boolean): KernelState => { MIND_ORIGINS.set(to, { from, move, mean }); return to; };

/** A short name for a position together with the way it was imagined: two of the same name have the same forecast. */
export function mindNameOf(s: KernelState): string {
  const came = MIND_ORIGINS.get(s);
  return came ? `${kernelPrint(s)}<${JSON.stringify(came.move)}${came.mean ? '~' : ''}<${mindNameOf(came.from)}` : kernelPrint(s);
}

/** The match after an attempt that goes the given way: for "if it works" and "if not". Nothing is rolled, and no other luck is counted. */
export function mindIf(s: KernelState, move: KernelMove, works: boolean): KernelState | null {
  const c = kernelCopy(s), out = kernelPlay(c, 0, move, roll => (works && (roll === 'attempt' || roll === 'craft') ? 0 : 0.999999));
  return out.ok ? mindImagined(c, s, move, false) : null;
}
/** The match after a move of the player on average. Its forecast is the one that is shown after the move, as far as the dice do not change it. */
export function mindOnAverage(s: KernelState, move: KernelMove, spread: KernelSpread = { v: [0, 0], strict: true }): KernelState {
  const c = kernelCopy(s); kernelExpect(c, 0, move, spread);
  return mindImagined(c, s, move, true);
}

/** How likely a move of the player works. Only an attempt can fail. */
function mindWorks(s: KernelState, move: KernelMove): number {
  if (move.t !== 'challenge') return 1;
  const { talents } = s.sides[0].who, once = kernelAttempt(talents, kernelChance(s, 0, move.site), s.rules.tables.sites[move.site].difficulty, move.ability === true && talents.second !== 0, move.retry === true);
  return move.spare ? once + (1 - once) * once : once;
}

// ---- The player's day ------------------------------------------------------------------------------------------------

/** One of the player's positions of today, the move that led there (null = something outside the rulebook), and what its forecast leaves out. */
interface MindStep { readonly s: KernelState; readonly move: KernelMove | null; print?: string; silent?: MindFinish }
const mindPrintOf = (step: MindStep): string => step.print ??= kernelPrint(step.s);
/** A forecast of today as far as the next one asks for it: what it comes to, and the move it counted on. */
export interface MindReckoned { readonly end: MindFinish; readonly next: KernelMove | null }

export class MindNews {
  /** This morning first. */
  private readonly line: MindStep[] = [];
  private readonly told = new Map<string, MindReckoned>();
  /** The last few courses as a whole, for screens that ask for the same positions again and again. */
  private readonly courses: Array<{ readonly print: string; readonly course: MindCourse }> = [];

  /** A day begins; null = there is no match. */
  dawn(morning: KernelState | null): void { this.line.length = 0; if (morning) this.line.push({ s: morning, move: null }); this.forget(); }
  /** The match stands like this now: after the player's move, or after something else on the player's turn. */
  goesOn(s: KernelState, move: KernelMove | null): void { this.line.push({ s: kernelCopy(s), move }); }
  /** The forecasts themselves have to be worked out anew. */
  forget(): void { this.told.clear(); this.courses.length = 0; for (const step of this.line) step.silent = undefined; }

  /** How both sides go on from here, worked out once for a position. */
  course(s: KernelState, plan: MindPlanner, print = kernelPrint(s)): MindCourse {
    const known = this.courses.find(one => one.print === print); if (known) return known.course;
    const { course, end } = plan(s);
    this.told.set(print, { end, next: course.today.next });
    this.courses.push({ print, course }); if (this.courses.length > 6) this.courses.shift();
    return course;
  }
  private tell(s: KernelState, plan: MindPlanner): MindReckoned {
    const print = kernelPrint(s); if (!this.told.has(print)) this.course(s, plan, print);
    return this.told.get(print)!;
  }

  /** What the forecast of this position leaves out. An imagined position goes by the move that made it, every other one by where the match stands. */
  silent(s: KernelState, plan: MindPlanner): MindFinish {
    if (!mindWaits(s)) return MIND_NO_NEWS;
    const print = kernelPrint(s), came = MIND_ORIGINS.get(s); let i = this.line.length - 1;
    while (i >= 0 && mindPrintOf(this.line[i]) !== print) i--;
    return i < 0 && came ? this.step(came, s, this.silent(came.from, plan), plan) : this.at(i < 0 ? this.line.length - 1 : i, plan);
  }
  private at(i: number, plan: MindPlanner): MindFinish {
    if (i <= 0) return MIND_NO_NEWS;
    const { s, move, silent } = this.line[i]; if (silent) return silent;
    const was = this.at(i - 1, plan);
    return this.line[i].silent = move ? this.step({ from: this.line[i - 1].s, move, mean: false }, s, was, plan) : was;
  }
  /** One move further: what was expected before it, less what it comes to on average. */
  private step({ from, move, mean }: MindOrigin, to: KernelState, was: MindFinish, plan: MindPlanner): MindFinish {
    if (move.t === 'decide' || move.t === 'craft') return was; // the answers to a regional decision are weighed against each other as they stand; what somebody makes is in no plan
    const { end, next } = this.tell(from, plan), planned = next !== null && mindAbout(next) === mindAbout(move);
    if (!planned && from.rules.goal !== 'regions') return was;
    const counted = planned && JSON.stringify(next) !== JSON.stringify(move) ? next : move, part = planned ? 1 : MIND_LATER, comes = (x: KernelState | null): MindFinish => this.tell(x ?? to, plan).end;
    const p = mindWorks(from, counted); let then: MindFinish;
    if (p >= 1) then = comes(counted === move ? to : mindIf(from, counted, true)); // sure; what a trip finds is small luck, and that waits, too
    else if (mean) then = comes(mindOnAverage(from, counted));
    else {
      const up = comes(mindIf(from, counted, true)), down = comes(mindIf(from, counted, false)), mix = (a: number, b: number): number => a + p * (b - a);
      // Once an attempt is made its dice are settled, so the doubt about them is gone for good. A win never counts for less than a loss.
      then = up.side[0] - up.side[1] > down.side[0] - down.side[1] ? { side: [mix(down.side[0], up.side[0]), mix(down.side[1], up.side[1])], stray: end.stray, lean: mix(down.lean, up.lean) } : { ...comes(to), stray: end.stray };
    }
    return { side: [was.side[0] + part * (end.side[0] - then.side[0]), was.side[1] + part * (end.side[1] - then.side[1])], stray: was.stray + part * (end.stray - then.stray), lean: was.lean + part * (end.lean - then.lean) };
  }
}
