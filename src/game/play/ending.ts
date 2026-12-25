// <imports> written by `npm run imports`: do not edit this block
import { kernelCopy, type KernelState } from '../../kernel/state';
import { kernelEndTurn, type KernelMove, type KernelOutcome } from '../../kernel/play';
import { type KernelBy, type KernelJournal, KernelReplayer } from '../../kernel/journal';
import { kernelExpect, type KernelSpread } from '../../kernel/expect';
import { mindForecast, type MindForecast, MindHabits, type MindLevel } from '../../mind/forecast';
import { atlasStakes } from './atlas-quotes';
import { atlasBest, type AtlasForesight, atlasSameMove } from './atlas-view';
import { atlasAdvice, atlasAsked } from './atlas-contest';
// </imports>
// What a finished match teaches: on which day it turned, and which of the player's own moves cost most.
//
// Both are read from the match's journal with the forecast the player saw while playing. It names a chance for every morning; the day on which the match
// turned lies between two of them. It is looked for in hindsight, with the player's strength as the whole match showed it: on the first days the chance
// also moves because the forecast is still getting to know the player, and that is no event of the match. And the forecast says what a move was worth at the moment it was made, on average and before any dice fell: the lead it expects at
// the end without the move, less the lead it expects after it. That is asked only of moves the adviser would not have made, so advice that was followed
// never counts against anybody. These costs are estimates. They stand beside the bars of "Why did you win?", which add up to the real gap, and are no part
// of them. The journal is played again on a copy, so the match itself is never touched.

/**
 * The day on which the match turned, with the player's chance as it was shown on that morning and on the next (1 or 0 = after the last day). `behind` = until
 * then the other side was the favourite, `last` = it was the last day that was played, `quiet` = the winner was the favourite all along, and no day changed much; `clear` = the chance that was shown moved for what happened on that day, and not because the
 * forecast had just got to know the player.
 */
export interface EndingTurn { readonly day: number; readonly from: number; readonly to: number; readonly behind: boolean; readonly last: boolean; readonly quiet: boolean; readonly clear: boolean }

/** Somebody whose chance never fell below this was never really behind. */
const ENDING_BEHIND = 0.42;
/** A day that moved the chance by less than this changed little. */
const ENDING_STEP = 0.1;
/**
 * `chances` = the player's chance on every morning. Returns the number of the day in that list, from 0 on. The winner's way up began on the last of its worst mornings and was over when it was the favourite for
 * good; the largest step on that way that lasted is where the match turned. Whoever was never behind has no such way: then it is the largest such step of the match. A single morning can be out of line with its
 * neighbours, because the forecast had found another plan for the days to come: so the way is read from the middle one of three neighbouring mornings, and a step counts for no more than the three mornings after it
 * differ from the three up to it.
 */
export function endingTurn(chances: readonly number[], won: boolean): { readonly at: number; readonly step: number; readonly behind: boolean; readonly quiet: boolean } | null {
  if (chances.length === 0) return null;
  const up = [...chances.map(chance => (won ? chance : 1 - chance)), 1], behind = up.some(chance => chance < ENDING_BEHIND), mean = (from: number, to: number): number => { const list = up.slice(Math.max(0, from), to); return list.reduce((sum, one) => sum + one, 0) / list.length; };
  const calm = up.map((chance, day) => (day === 0 || day === up.length - 1 ? chance : [up[day - 1], chance, up[day + 1]].sort((a, b) => a - b)[1])), lasting = (day: number): number => Math.min(up[day + 1] - up[day], mean(day + 1, day + 4) - mean(day - 2, day + 1));
  let settled = 0, low = 0;
  calm.forEach((chance, day) => { if (chance < 0.5) settled = day + 1; });
  for (let day = 0; day < settled; day++) if (calm[day] <= calm[low]) low = day;
  const [first, last] = behind && settled > 0 ? [low, settled] : [0, up.length - 1];
  let at = first;
  for (let i = first; i < last; i++) if (lasting(i) > lasting(at)) at = i;
  const step = up[at + 1] - up[at];
  return { at, step, behind, quiet: step < ENDING_STEP && up.every(chance => chance >= 0.5) };
}

/** A decision of the player's that the adviser would have taken differently. */
export interface EndingChoice {
  readonly day: number;
  /** The match right before it. */
  readonly before: KernelState;
  /** What the player did, and what the adviser would have done. Null = ended the day. */
  readonly move: KernelMove | null;
  readonly best: KernelMove | null;
  /** What that cost by the forecast of that moment, in what the match is decided on. Below 0 = it was better than the adviser's. */
  readonly cost: number;
}
export interface EndingMove { readonly out: KernelOutcome; readonly after: KernelState }
/** What has been read so far. */
export interface EndingTold {
  readonly turn: EndingTurn | null;
  /** The player's chance on every morning, as it was shown, and as it looks in hindsight. */
  readonly chances: readonly number[];
  readonly hindsight: readonly number[];
  /** What both sides did on the day on which the match turned. */
  readonly moves: readonly EndingMove[];
  /** How many decisions the player took by hand, how many of them the adviser would have taken as well, and how many the Co-Pilot took. */
  readonly own: number;
  readonly same: number;
  readonly piloted: number;
  readonly others: readonly EndingChoice[];
  /** Every decision has been looked at. */
  readonly done: boolean;
}

/** They take no action, and whoever sells when the adviser would does the same, whatever goes first. */
const ENDING_FREE = new Set<KernelMove['t']>(['sell', 'repay', 'borrow']);
const ENDING_SPREAD: KernelSpread = { v: [0, 0], strict: true };
/** What the adviser said at that moment. Where a region asked for a decision it compares forecasts, as the player saw them. */
const endingSaid = (s: KernelState, foresee: AtlasForesight): KernelMove | null => (atlasAsked(s) ? atlasAdvice({ s, stake: null, ahead: foresee(s), foresee }) : atlasBest(s, atlasStakes(s, null).bet));
/** What the adviser would have done with an action: its sales, loans and repayments before that are carried out on a copy. */
function endingBest(s: KernelState, foresee: AtlasForesight): KernelMove | null {
  const c = kernelCopy(s);
  for (let n = 0; n < 12; n++) {
    const best = endingSaid(c, foresee);
    if (best === null || !ENDING_FREE.has(best.t)) return best;
    kernelExpect(c, 0, best, ENDING_SPREAD);
  }
  return null;
}
/** What a move would have been worth on average. */
function endingAfter(s: KernelState, move: KernelMove): KernelState { const c = kernelCopy(s); kernelExpect(c, 0, move, ENDING_SPREAD); return c; }

/** The same moment after the player has ended the day. */
function endingRest(s: KernelState): KernelState { const c = kernelCopy(s); kernelEndTurn(c, 0); c.turn = 1; return c; }

interface EndingDay {
  readonly morning: KernelState;
  readonly habits: MindHabits;
  /** What the player did, each with the match right before it. Null = ended the day. */
  readonly steps: Array<{ readonly before: KernelState; readonly move: KernelMove | null; readonly by: KernelBy | null }>;
  /** What both sides did. */
  readonly moves: EndingMove[];
}

/** Reads a finished match against a rival. `read()` works in small steps, so that a page can go on in between: first the mornings, then the player's decisions. It yields true when there is something new to tell. */
export class EndingReading {
  told: EndingTold = { turn: null, chances: [], hindsight: [], moves: [], own: 0, same: 0, piloted: 0, others: [], done: false };
  constructor(private readonly journal: KernelJournal, private readonly level: MindLevel) {}

  *read(): Generator<boolean, void> {
    const walk = new KernelReplayer(this.journal), reader = new MindHabits(), days: EndingDay[] = [], chances: number[] = [];
    const see = (s: KernelState, habits: MindHabits): MindForecast => mindForecast(s, this.level, habits);
    // What the days ahead bring is taken from that morning's plan. In a Classic match for money it is planned again after every move: how much there is to stake then decides nearly everything.
    const { contest, goal } = walk.state.rules, again = !contest && (goal === 'money' || goal === 'netWorth'), then = (s: KernelState, habits: MindHabits): MindForecast => mindForecast(s, this.level, habits, undefined, again);
    const dawn = (): void => { const morning = kernelCopy(walk.state); chances.push(see(morning, reader).chance ?? 0.5); days.push({ morning, habits: reader.still(), steps: [], moves: [] }); };
    reader.start(walk.state); dawn(); yield false;
    let before = days[0].morning;
    while (!walk.state.over) {
      const today = days[days.length - 1], length = days.length;
      walk.play(this.journal, step => {
        reader.read(step);
        const { outcome, entry, state } = step;
        if (outcome?.ok && outcome.seat === 0) today.steps.push({ before, move: outcome.move, by: entry[0] === 'm' ? entry[1] : null }); else if (entry[0] === 'e' && entry[1] === 0) today.steps.push({ before, move: null, by: null });
        if (step.night) { if (!state.over) dawn(); return true; }
        before = kernelCopy(state);
        if (outcome?.ok) today.moves.push({ out: outcome, after: before });
        return false;
      });
      if (!walk.state.over && days.length === length) return; // a journal without an end: there is nothing to tell
      if (days.length > length) before = days[length].morning;
      yield false;
    }
    const won = walk.state.over.winner === 0, known = days.slice(1).map(({ habits }) => habits.quality), mean = (list: readonly number[], none: number): number => (list.length > 0 ? list.reduce((sum, one) => sum + one, 0) / list.length : none), strength = mean(known, 1), followed = mean(days.slice(1).map(({ habits }) => habits.follows), 0), hindsight = days.map(({ morning, habits }) => see(morning, habits.still(reader.days, strength, followed)).chance ?? 0.5);
    const turned = endingTurn(hindsight, won), day = turned ? days[turned.at] : undefined;
    const from = turned ? chances[turned.at] : 0, to = (turned ? chances[turned.at + 1] : undefined) ?? (won ? 1 : 0), shown = won ? to - from : from - to;
    this.told = { ...this.told, chances, hindsight, moves: day?.moves ?? [], turn: turned && day ? { day: day.morning.day, from, to, behind: turned.behind, quiet: turned.quiet, last: turned.at === days.length - 1, clear: shown >= 0.03 && Math.abs(shown - turned.step) < ENDING_STEP } : null }; yield true;
    const others: EndingChoice[] = []; let own = 0, same = 0, piloted = 0;
    for (const { morning: { day }, habits, steps } of days) {
      const well = habits.still(1e6, 1, 1), lead = (s: KernelState): number => { const { end } = then(s, well); return end[0] - end[1]; }; // as somebody would finish who goes on as the adviser says
      const foresee: AtlasForesight = s => see(s, habits);
      let sold = false, maker: KernelBy = 'hand';
      for (const { before: s, move, by } of steps) {
        const more = sold && move?.t === 'sell'; sold = move?.t === 'sell'; maker = by ?? maker;
        if (more) continue; // selling comes in many parts: it is one decision
        if (maker === 'copilot') { if (move) piloted++; continue; }
        const best = move && ENDING_FREE.has(move.t) ? endingSaid(s, foresee) : endingBest(s, foresee); yield false;
        if (move === null && best === null) continue; // nothing was left to decide
        own++;
        if (move && best && (atlasSameMove(best, move) || (ENDING_FREE.has(best.t) && best.t === move.t))) { same++; continue; }
        const from = lead(s); yield false;
        others.push({ day, before: s, move, best, cost: from - lead(move ? endingAfter(s, move) : endingRest(s)) }); yield false;
      }
    }
    this.told = { ...this.told, own, same, piloted, others, done: true }; yield true;
  }
}
