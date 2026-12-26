// <imports> written by `npm run imports`: do not edit this block
import { type AtlasAnswer, type AtlasBlock, type AtlasMove } from '../../atlas/types';
import { atlasSiteAs } from '../../atlas/geo';
import { type KernelSeat, type KernelState } from '../../kernel/state';
import { kernelActionsLeft, kernelGoalValue, type KernelMove } from '../../kernel/play';
import { atlasCash, atlasMany } from './atlas-quotes';
import { atlasAbout, atlasChance, atlasGoods, atlasRegionName, type AtlasScene, atlasSum, atlasTurnLines } from './atlas-view';
import { atlasOptionName } from './atlas-contest';
import { type EndingTold } from './ending';
// </imports>
// The finished match on the map: on which day it turned, what the player's own way cost, and the mornings from which it can be played on. All of it is read
// after the match (ending.ts) and told in the past tense. What the choices cost is an estimate, says so, and is no part of the bars, which add up to the real gap.

/** What is known about a finished match so far. */
export interface AtlasEnded {
  /** It is still being read. */
  readonly reading: boolean;
  /** Null = there is nothing to read: nobody played against the player, or goals and not the scores decided. */
  readonly told: EndingTold | null;
  /** The days whose mornings this browser still has: the match can be played on from there. Null = not looked up yet. */
  readonly kept: readonly number[] | null;
  /** The morning from which this match was played on itself, if it was. */
  readonly from: number | null;
}

/** Below this a decision is not worth telling, and the sum of all of them is "not much". */
const endingSmall = (s: KernelState): number => (s.rules.goal === 'regions' || s.rules.goal === 'challenges' ? 0.5 : 100);
const endingLittle = (s: KernelState): number => (s.rules.goal === 'regions' || s.rules.goal === 'challenges' ? 1 : Math.max(300, 0.03 * Math.max(0, kernelGoalValue(s, 0, s.rules.goal))));
const endingSum = (told: EndingTold): number => atlasSum(told.others.map(choice => choice.cost));
/** Tried on whole matches, the sum of these estimates comes close to what a way of playing really costs, except where regions are counted: there it came to half of it or less, and only single choices are told. */
const endingSums = (s: KernelState): boolean => s.rules.goal !== 'regions';

/** On which day the match turned, in one or two sentences. `reading` and nothing found yet: that it is being looked for. '' = there is nothing to tell. */
export function endingReason({ s, rival, ending }: Pick<AtlasScene, 's' | 'rival' | 'ending'>): string {
  const told = ending?.told, turn = told?.turn;
  if (!ending || !told) return '';
  if (!turn) return ending.reading ? 'I am reading the match once more to find the day on which it turned.' : '';
  const { day, from, to, clear } = turn, won = s.over?.winner === 0, who = won ? 'You were' : `${rival} was`;
  if (turn.quiet) return `${who} the favourite from the first morning to the last.`;
  if (turn.behind) return turn.last ? `It was decided on the last day: that morning your chance to win was ${atlasChance(from)}.` : `It turned on day ${day}${clear ? `: your chance to win was ${atlasChance(from)} that morning and ${atlasChance(to)} the next` : ''}.`;
  return `${who} never really behind. The biggest step was ${turn.last ? `the last day: that morning your chance to win was ${atlasChance(from)}` : `day ${day}${clear ? `: your chance ${won ? 'rose' : 'fell'} from ${atlasChance(from)} to ${atlasChance(to)}` : ''}`}.`;
}

/** The morning on which playing on begins: the last one kept at or before the day on which the match turned, else the first one there is. */
export function endingOn({ ending }: Pick<AtlasScene, 'ending'>): AtlasMove | null {
  if (!ending || !ending.told) return null;
  const { told: { turn }, kept, reading } = ending;
  if (kept === null || (reading && !turn)) return { key: 'play-on:0', title: 'Play on', blocked: 'Still reading the match.' };
  const day = turn ? kept.filter(one => one <= turn.day).pop() ?? kept[0] : undefined;
  return day === undefined ? null : endingFrom(day);
}
const endingFrom = (day: number): AtlasMove => ({ key: `play-on:${day}`, title: `Play on from day ${day}`, spoken: `Play the same match on from the morning of day ${day}` });
/** The same for the day that is being looked at, in the bar below the map. */
export const endingHere = ({ ending, that }: Pick<AtlasScene, 'ending' | 'that'>): AtlasMove | null => (that && ending?.kept?.includes(that.day) ? { ...endingFrom(that.day), title: 'Play on', detail: 'from here' } : null);
/** A match that was itself played on from an earlier morning. */
export const endingAgain = ({ ending }: Pick<AtlasScene, 'ending'>): string => (typeof ending?.from === 'number' ? `You played on from day ${ending.from}, so this match counts in no record.` : '');

/** The day on which it turned, with what both sides did, and what the player's own way came to. */
export function endingBlocks(scene: AtlasScene): AtlasBlock[] {
  const { s, rival, ending } = scene, told = ending?.told;
  if (!told?.turn) return [];
  const { day } = told.turn, of = (seat: KernelSeat, who: string): string[] => atlasTurnLines(told.moves.filter(({ out }) => out.seat === seat), who), lines = [...of(0, 'You'), ...of(1, rival)], look: AtlasMove = { key: `day:${day}`, title: `Look at day ${day}` };
  return [
    ...(told.turn.quiet ? [] : [{ kind: 'title' as const, text: told.turn.behind ? `Day ${day}, the day it turned` : `Day ${day}, the biggest step` },
      lines.length > 0 ? { kind: 'log' as const, rows: lines } : { kind: 'text' as const, text: 'Nobody made a move that day.' }, { kind: 'moves' as const, rows: [{ ...look, style: 'plain' as const }] }]),
    ...(told.done && told.own > 0 ? [{ kind: 'title' as const, text: 'Your own choices' }, { kind: 'text' as const, text: endingChoices(s, told) }] : [])
  ];
}
function endingChoices(s: KernelState, told: EndingTold): string {
  const n = told.others.length, all = atlasMany(told.own, 'decision'), sum = endingSum(told);
  if (n === 0) return `All of your ${all} were what the adviser would have done. The rest was luck, and how the other side played.`;
  return `${n} of your ${all} were not the adviser’s. ${!endingSums(s) ? 'Ask “What could I have done better?” for the ones that cost most.' : `${sum < endingLittle(s) ? 'By its forecast they were as good as its own.' : `By its forecast they cost you about ${atlasAbout(s, sum)}.`} That is an estimate, and no part of the bars.`}`;
}

/** What somebody did ("went to Victoria"), or would have done (`done`: "gone to Victoria"). Null = ended the day. */
export function endingDeed(s: KernelState, move: KernelMove | null, done = false): string {
  const t = s.rules.tables, there = (r: number): string => atlasRegionName(s, r), left = kernelActionsLeft(s, 0);
  switch (move?.t) {
    case undefined: return `ended the day${left > 0 && Number.isFinite(left) ? ` with ${atlasMany(left, 'action')} left` : ''}`;
    case 'challenge': return `tried ${atlasSiteAs(t.sites[move.site].name)} for ${atlasCash(move.stake)}`;
    case 'travel': return `${done ? 'gone' : 'went'} to ${there(move.to)}`;
    case 'sell': return 'sold goods';
    case 'buy': return `bought ${atlasGoods(s, [[move.good, move.units]])}`;
    case 'craft': return `made ${t.goods[t.recipes[move.recipe].output]}`;
    case 'work': return 'worked for wages';
    case 'stake': return `staked ${atlasCash(move.amount)} on ${there(move.region)}`;
    case 'cashout': return `${done ? 'given' : 'gave'} up ${there(move.region)}`;
    case 'back': return `backed ${there(move.region)}`;
    case 'invest': return `bought ${t.business[move.region].name}`;
    case 'decide': return `${done ? 'chosen' : 'chose'} “${atlasOptionName(s, move.option)}”`;
    case 'borrow': return `${done ? 'taken' : 'took'} a loan`;
    case 'repay': return 'paid back a loan';
    case 'extra': return 'paid for one more action';
  }
}

/** "What could I have done better?": measured with the forecast of that moment, so nothing that was only bad luck counts, and no advice that was followed. */
export function endingLesson({ s, rival, ending }: Pick<AtlasScene, 's' | 'rival' | 'ending'>): AtlasAnswer {
  const told = ending?.told;
  if (!told || !told.done) return { title: ending?.reading ? 'I am still going through your decisions.' : 'There is nothing to compare in this match.', blocks: [{ kind: 'text', text: ending?.reading ? 'I compare each of them with what the adviser would have done at that moment. The answer comes here by itself.' : 'The adviser’s choices are compared with yours in matches against a rival that are decided by the score.' }] };
  const { own, others, piloted } = told, n = others.length, sum = endingSum(told), much = sum >= endingLittle(s), worst = [...others].sort((a, b) => b.cost - a.cost).filter(choice => choice.cost >= endingSmall(s)).slice(0, 3);
  const pilot = piloted > 0 ? ` The ${atlasMany(piloted, 'move')} of the Co-Pilot ${piloted === 1 ? 'is' : 'are'} left out.` : '';
  if (own === 0) return { title: piloted > 0 ? 'The Co-Pilot played this match.' : 'You made no decision in this match.', blocks: [{ kind: 'text', text: piloted > 0 ? 'It does what the adviser says, within your limits, so there is no decision of yours to compare.' : 'So there is nothing to compare with the adviser.' }] };
  if (n === 0) return { title: 'Nothing, by the adviser’s own measure.', blocks: [{ kind: 'text', text: `All of your ${atlasMany(own, 'decision')} were what the adviser would have done. The rest was luck, and how ${rival} played.${pilot}` }] };
  return {
    title: !endingSums(s) ? (worst.length > 0 ? `Day ${worst[0].day} cost you most, by the adviser’s forecast.` : 'Nothing that the adviser would have done much better.') : much ? `Following the adviser would have been worth about ${atlasAbout(s, sum)} more.` : 'Not much: on the whole your own ideas were as good as the adviser’s.',
    blocks: [
      { kind: 'text', text: `${n} of your ${atlasMany(own, 'decision')} were not what it would have done.${worst.length === 0 ? '' : worst.length === 1 ? ' This one cost most:' : ` These ${worst.length === 2 ? 'two' : 'three'} cost most:`}${worst.length === 0 ? pilot : ''}` },
      ...(worst.length > 0 ? [{ kind: 'facts' as const, rows: worst.map(({ day, before, move, best, cost }, i) => ({ key: `${day} ${i}`, label: `Day ${day}`, text: `You ${endingDeed(before, move)}. The adviser would have ${endingDeed(before, best, true)}. About ${atlasAbout(before, cost)} less.`, move: { key: `day:${day}`, title: 'Look', spoken: `Look at day ${day}` } })) }] : []),
      { kind: 'text', text: `These are estimates: what each choice was worth on average when you made it, before any dice fell. Some of them may have turned out well.${worst.length === 0 ? '' : pilot}` }
    ]
  };
}

/** What the day on the screen was for the match, beside its scores. */
export function endingWas({ ending, that }: Pick<AtlasScene, 'ending' | 'that'>): string {
  const turn = ending?.told?.turn;
  return !that || turn?.day !== that.day || turn.quiet ? '' : turn.behind ? ' The match turned on this day.' : ' It was the biggest step of the match.';
}
