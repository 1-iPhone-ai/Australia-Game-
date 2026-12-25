// <imports> written by `npm run imports`: do not edit this block
import { type AtlasLesson, type AtlasUi } from '../../atlas/types';
import { kernelSeasonOn } from '../../kernel/tables';
import { type KernelState } from '../../kernel/state';
import { kernelActionsLeft, type KernelMove } from '../../kernel/play';
import { type KernelChronicle } from '../../kernel/chronicle';
import { atlasCash, atlasMany } from './atlas-quotes';
import { atlasGoalWords } from './atlas-view';
// </imports>
// ============================================================================
// THE FIRST MATCH: ONE IDEA A DAY
// ============================================================================
// A new player's first match teaches by being played. One line above the panel names the idea of the day and the control
// it is about gets a ring; doing it is the whole lesson. Nothing is locked, nothing has to be closed, and an idea that is
// passed over makes room for the next one in the morning; it comes round again once every other idea has had its day. What
// the player has found out alone is not taught any more.
// The first goal is out of reach on the first two days and about even for somebody who picks sites by feeling: of 60
// simulated first weeks, 37% to 63% reach it, depending on how carefully the player chooses, and 78% with the adviser.
// ============================================================================

export type FirstLesson = 'try' | 'rival' | 'go' | 'sell' | 'ask' | 'plan';
/** The order in which they come. */
export const FIRST_LESSONS: readonly FirstLesson[] = ['try', 'rival', 'go', 'sell', 'ask', 'plan'];
export const FIRST_GOAL = { cash: 6000, byDay: 7 } as const;

export interface FirstLessons {
  readonly version: 1;
  /** What the player has done so far, taught or not. */
  readonly done: readonly FirstLesson[];
  /** The ideas that have had their day, the last one at the end. */
  readonly taught: readonly FirstLesson[];
  /** The day the last idea belongs to. */
  readonly day: number;
  /** The day on which the first goal was reached. */
  readonly reached: number | null;
  readonly over: boolean;
}
export const firstLessonsBegin = (): FirstLessons => ({ version: 1, done: [], taught: [], day: 0, reached: null, over: false });

/** From a save: anything that is not the lessons of a first match is dropped. */
export function firstLessonsClean(raw: unknown): FirstLessons | undefined {
  if (typeof raw !== 'object' || raw === null || (raw as { version?: unknown }).version !== 1) return undefined;
  const { done, taught, day, reached, over } = raw as Record<string, unknown>, known = (list: unknown): FirstLesson[] => FIRST_LESSONS.filter(one => Array.isArray(list) && list.includes(one)), whole = (n: unknown): number | null => (Number.isInteger(n) && (n as number) >= 0 ? n as number : null);
  return { version: 1, done: known(done), taught: known(taught), day: whole(day) ?? 0, reached: whole(reached), over: over === true };
}

/** What the player has done by now: the moves of the match, and what is open on the screen. */
export function firstLessonsSeen(past: Pick<KernelChronicle, 'moves'>, ui: AtlasUi): readonly FirstLesson[] {
  const made = (t: KernelMove['t']): boolean => past.moves.some(({ out }) => out.seat === 0 && out.move.t === t);
  return FIRST_LESSONS.filter(one => ({
    try: () => made('challenge'), go: () => made('travel'), sell: () => made('sell'), plan: () => ui.tab === 'plan',
    rival: () => ui.layer === 'rival' || ui.question === 'foe', ask: () => ui.tab === 'adviser' && ui.question !== null
  })[one]());
}

/** The lessons after what has happened. The same object when nothing changed. */
export function firstLessonsAfter(was: FirstLessons, seen: readonly FirstLesson[], s: KernelState): FirstLessons {
  if (was.over) return was;
  const done = FIRST_LESSONS.filter(one => was.done.includes(one) || seen.includes(one)), reached = was.reached ?? (firstGoalCounts(s) && s.day <= FIRST_GOAL.byDay && s.sides[0].cash >= FIRST_GOAL.cash ? s.day : null);
  const fits = (one: FirstLesson): boolean => (one === 'sell' ? s.sides[0].goods.some(units => units >= 1) : one === 'rival' ? s.rules.duel : true);
  const open = FIRST_LESSONS.filter(one => !done.includes(one) && fits(one)), over = s.over !== null || s.day > FIRST_GOAL.byDay + 1;
  const next = s.day === was.day || s.day > FIRST_GOAL.byDay ? undefined : open.find(one => !was.taught.includes(one)) ?? (s.day < FIRST_GOAL.byDay ? was.taught.find(one => open.includes(one)) : undefined);
  if (!next && !over && done.length === was.done.length && reached === was.reached) return was;
  return { version: 1, done, taught: next ? [...was.taught.filter(one => one !== next), next] : was.taught, day: next ? s.day : was.day, reached, over };
}
const firstGoalCounts = (s: KernelState): boolean => s.rules.goal === 'money' || s.rules.goal === 'netWorth';

const firstWords = (one: FirstLesson, s: KernelState, rival: string): AtlasLesson => ({
  try: { title: `Most ${atlasGoalWords(s)} after ${s.rules.totalDays - 1} days wins`, text: 'Every site is a bet, and the bar is your chance. Win the prize, or lose your stake. Try one.', point: 'try' as const },
  rival: { title: `See what ${rival} is up to`, text: `Press ${rival} above the map: it shows where ${rival} stands and where the next trip may lead.`, point: 'rival' as const },
  go: { title: 'Go somewhere else', text: 'A site you have won stays closed until the season turns. Choose a region on the map: its panel has the sites and the fare.', point: 'go' as const },
  sell: { title: 'Sell what you found', text: 'Every trip brings a local good. “Sell everything” stands below the sites of the region you are in; some regions pay more than others.', point: 'sell' as const },
  ask: { title: 'Ask the Adviser', text: 'It names the best move and the reason. Ask anything: “Why am I behind?”, “Is it worth going to Perth?”', point: 'ask' as const },
  plan: { title: 'Look ahead', text: 'The Plan tab shows your next days, and what else you could do with them.', point: 'plan' as const }
})[one];

/** What the line above the panel says now, or null once the first week is over. */
export function firstLessonNow(state: FirstLessons, s: KernelState, rival: string, wait: string): AtlasLesson | null {
  if (state.over || s.over) return null;
  const { cash } = s.sides[0], counts = firstGoalCounts(s), left = s.rules.totalDays - s.day, foe = rival === '' ? '' : ` to finish ahead of ${rival}`;
  if (s.day > FIRST_GOAL.byDay) {
    const how = !counts ? '' : state.reached !== null ? `You reached the first goal on day ${state.reached}. ` : `The first goal was ${atlasCash(FIRST_GOAL.cash)}; you have ${atlasCash(Math.floor(cash))}. `;
    return { title: 'Your first week is over', text: `${how}You have ${atlasMany(left, 'day')} left${foe}, and the Adviser is always there.` };
  }
  const goal = !counts ? undefined : state.reached !== null ? { text: `First goal reached on day ${state.reached}: ${atlasCash(FIRST_GOAL.cash)}`, share: 1 } : { text: `First goal: ${atlasCash(FIRST_GOAL.cash)} by day ${FIRST_GOAL.byDay}`, share: Math.max(0, Math.min(1, cash / FIRST_GOAL.cash)) };
  const today = state.day === s.day ? state.taught[state.taught.length - 1] : undefined, open = today !== undefined && !state.done.includes(today) ? firstWords(today, s, rival) : null;
  // A free second try takes no action and stands on the main button: the day is not over yet.
  const evening = s.day === 1 && wait === '' && kernelActionsLeft(s, 0) < 1 && s.sides[0].retry === null ? { title: 'End the day', text: `Your actions are used. ${rival === '' ? 'The night brings new prices and new weather.' : `${rival} plays next, then a new day begins.`}`, point: 'end' as const } : null;
  const autumn = s.day === FIRST_GOAL.byDay ? { title: `${s.rules.tables.seasons[kernelSeasonOn(s.day + 1)]} begins tomorrow`, text: 'Then every site is open again, and the chances change with the season.' } : null;
  return { ...(open ?? evening ?? autumn ?? {}), ...(goal ? { goal } : {}) };
}
