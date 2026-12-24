// <imports> written by `npm run imports`: do not edit this block
import { type AtlasTone } from '../../atlas/types';
import { kernelCopy, type KernelState } from '../../kernel/state';
import { type KernelMove, type KernelOutcome } from '../../kernel/play';
import { type KernelJournal, KernelReplayer } from '../../kernel/journal';
import { kernelNightStory, kernelStory } from '../../kernel/story';
import { atlasNamed } from '../play/atlas-view';
import { gameWords } from './game-pages';
// </imports>
// ============================================================================
// WHAT HAPPENED, DAY BY DAY (V12.0)
// ============================================================================
// The match's own journal, played again and told in sentences: who did what, and what each night changed. Nothing is kept
// for it and nothing is worked out anew, so the log of a loaded match is as complete as that of one played in one go.
// ============================================================================

/** One line of the log. `region` = where it happened, for a press on it. */
export interface DayLogLine { readonly text: string; readonly tone: AtlasTone | null; readonly region: number | null }
export interface DayLogDay { readonly day: number; readonly sky: string; readonly lines: readonly DayLogLine[]; readonly night: readonly string[] }

const dayLogPlace = (s: KernelState, move: KernelMove): number | null =>
  move.t === 'challenge' ? s.rules.tables.sites[move.site].region : move.t === 'travel' ? move.to : move.t === 'stake' || move.t === 'back' || move.t === 'invest' || move.t === 'cashout' ? move.region : null;

/** Every day of the match, the newest first; the day that is being played has no night yet. */
export function dayLogOf(journal: KernelJournal, rival: string): DayLogDay[] {
  const walk = new KernelReplayer(journal), days: DayLogDay[] = [], sky = (s: KernelState): string => s.rules.tables.weathers[s.weather];
  let lines: DayLogLine[] = [], now = { day: walk.state.day, sky: sky(walk.state) }, before = kernelCopy(walk.state);
  walk.play(journal, ({ state, outcome, night }) => {
    if (night) {
      const story = kernelNightStory(before, state, night, rival || 'The rival').slice(1).map(note => gameWords(note.text));
      days.push({ ...now, lines, night: story.map(line => atlasNamed(state, line)) });
      lines = []; now = { day: state.day, sky: sky(state) };
    } else if (outcome?.ok) {
      const mine = outcome.seat === 0, text = dayLogLine(before, state, outcome, mine ? null : rival);
      if (text !== null) lines.push({ text, tone: mine ? 'you' : 'foe', region: dayLogPlace(state, outcome.move) });
    }
    before = kernelCopy(state);
  });
  return [...(lines.length > 0 || days.length === 0 ? [{ ...now, lines, night: [] }] : []), ...days.reverse()];
}

/** One move, told by the rulebook's own message: the first sentence names the deed and the money, the others what came of it. */
function dayLogLine(before: KernelState, after: KernelState, out: KernelOutcome, rival: string | null): string | null {
  const notes = kernelStory(before, after, out, rival).filter(note => rival === null || note.kind === 'rival' || note.kind === 'warning');
  return notes.length === 0 ? null : atlasNamed(after, notes.map(note => gameWords(note.text)).join(' '));
}
