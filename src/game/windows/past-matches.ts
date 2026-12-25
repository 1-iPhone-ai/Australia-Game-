// <imports> written by `npm run imports`: do not edit this block
import {
  CAMPAIGN_CHAPTER_COUNT, type CampaignChapterResult, type CampaignChapterStatus, campaignEndingLabel, campaignNextStep, type CampaignNextStep,
  campaignPendingOffer, type CampaignState,
} from '../saves/campaign';
import { type MatchEndCause, matchLengthInDays } from '../rival/match-flow';
import {
  buildMatchJournalMenuView, describeMatchJournalRecord, formatMatchJournalScore, matchJournalDifficultyLabel, type MatchJournalEntry,
  matchJournalEntryDateLabel, type MatchJournalMenuView, type MatchJournalMetric, matchJournalOutcomeLabel, type MatchJournalRecord,
  matchJournalReplayStart, type MatchJournalStart, summariseMatchJournal,
} from '../screens/match-journal';
import { type V101DailyRules } from '../rules/content-and-daily';
import { CONTESTED_RULES_VERSION, V115_RULES_VERSION } from '../data/foundations-v115';
import { V120_CONTESTED_RULES_VERSION, V120_RULES_VERSION } from '../data/foundations-v120';
import { type AtlasPage, type AtlasRow } from '../../atlas/types';
import { atlasMany } from '../play/atlas-quotes';
import { SETUP_KINDS, SETUP_MODES } from '../setup/match-setup';
// </imports>
// ============================================================================
// PAST MATCHES AND THE CAMPAIGN, AS PLAIN DATA (V12.0)
// ============================================================================
// Two windows of the start page. Past matches: the results kept on this device, the best of each kind, the match of the
// day, and any kept match once more. The campaign: where it stands and the one step that comes next. Both are there only
// while their setting is on. Keys: again:<id>, daily, all, clear; campaign:new, campaign:go, campaign:pick:<option>.
// ============================================================================

export interface PastMatchesScene {
  readonly record: MatchJournalRecord;
  /** Today as the journal writes it: 2026-12-24. */
  readonly today: string | null;
  readonly goal: MatchJournalMetric;
  readonly scenarios: number;
  /** The set rules of today's match, or null when it is played by the player's own. */
  readonly daily: V101DailyRules | null;
}
const PAST_GOALS: Readonly<Record<MatchJournalMetric, string>> = { money: 'most cash', netWorth: 'highest net worth', regions: 'most regions', challenges: 'most points', stamps: 'most stamps' };
const PAST_ENDS: Readonly<Partial<Record<MatchEndCause, string>>> = { player_bankrupt: 'You ran out of money.', rival_bankrupt: 'The rival ran out of money.', mercy_player: 'It ended early: you were far ahead.', mercy_rival: 'It ended early: the rival was far ahead.' };
const PAST_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const pastBig = (text: string): string => text.replace(/^./, first => first.toUpperCase());
/** "today", "20 December", or with the year when it was another one; '' when no date was kept. */
export function pastDate(key: string, today: string | null): string {
  const [, year, month, day] = /^(\d{4})-(\d\d)-(\d\d)$/.exec(key) ?? [];
  return year === undefined ? '' : key === today ? 'today' : `${Number(day)} ${PAST_MONTHS[Number(month) - 1]}${today?.startsWith(year) ? '' : ` ${year}`}`;
}
/** What was played, against whom, how strong it was, and as whom: "Against the Explorer, medium, as the Tourist". */
function pastSetup(e: MatchJournalEntry): string {
  const kind = SETUP_KINDS.find(one => SETUP_MODES[one.kind] === e.mode)?.title ?? 'Match', rival = e.rival ? `the ${e.rival}` : '', watched = e.mode === 'team_ai_vs_ai';
  return [
    e.mode === 'scenario' && e.scenarioTitle ? `Scenario “${e.scenarioTitle}”` : rival === '' ? kind : e.mode === 'ai' ? `Against ${rival}` : `${kind} against ${rival}`, e.campaign ? 'a chapter of the campaign' : '',
    (e.rules ?? 0) >= CONTESTED_RULES_VERSION ? 'Contested Australia' : '', e.mode === 'single' || e.mode === 'scenario' || e.difficulty === '' ? '' : matchJournalDifficultyLabel(e.difficulty).toLowerCase(), e.character === '' || watched ? '' : `as the ${e.character}`
  ].filter(part => part !== '').join(', ');
}
/** "$21,000 to $18,000", "8 to 3 stamps", or the score alone when there was no rival. */
function pastPoints(goal: MatchJournalMetric, mine: number, theirs: number | null): string {
  if (goal === 'money' || goal === 'netWorth') return [mine, ...(theirs === null ? [] : [theirs])].map(n => formatMatchJournalScore(goal, n)).join(' to ');
  const what = goal === 'challenges' ? 'points' : goal;
  return theirs === null ? atlasMany(Math.round(mine), what.slice(0, -1)) : `${Math.round(mine)} to ${Math.round(theirs)} ${what}`;
}
const pastScore = (e: MatchJournalEntry): string => (e.scenarioId ? (e.outcome === 'win' ? `goals met on day ${e.daysPlayed}` : 'goals not met') : pastPoints(e.winMetric, e.playerScore, e.rivalScore));
/** Results by other rules than today's are kept apart, and say so. */
function pastRules(e: MatchJournalEntry): string {
  const rules = e.rules ?? 0, now = e.mode === 'ai' ? (rules >= CONTESTED_RULES_VERSION ? V120_CONTESTED_RULES_VERSION : V120_RULES_VERSION) : e.mode === 'single' || e.mode === 'grand_tour' || e.mode === 'scenario' ? V115_RULES_VERSION : 0;
  return rules >= now ? '' : rules >= V115_RULES_VERSION ? ', by the rules of V11.5' : ', by earlier rules';
}
const pastView = (scene: PastMatchesScene): MatchJournalMenuView => buildMatchJournalMenuView(scene.record, { todayKey: scene.today, winMetric: scene.goal, scenarioCompletions: scene.scenarios, dailyRules: scene.daily });

/** `who` = the character chosen at the setup. `all` = every kept match, otherwise the last five. */
export function pageOfPastMatches(scene: PastMatchesScene, who: string, all: boolean): AtlasPage {
  const { record, today, scenarios, daily } = scene, found = summariseMatchJournal(record), view = pastView(scene), shown = all ? [...record.entries].reverse() : found.lastFive;
  const matches = shown.map((e): AtlasRow => {
    const date = pastDate(matchJournalEntryDateLabel(e, null), today), kept = matchJournalReplayStart(e);
    return {
      key: String(e.id), label: `${matchJournalOutcomeLabel(e.outcome)}, ${pastScore(e)}`,
      text: [`${pastSetup(e)}.`, e.scenarioId ? '' : `${atlasMany(e.daysPlayed, 'day')}.`, e.playedOn === undefined ? '' : `Played on from day ${e.playedOn}, so it counts in no record.`, (e.endCause && PAST_ENDS[e.endCause]) ?? '', date === '' ? '' : `${pastBig(date)}.`, e.seed === null ? '' : `Match number ${e.seed}.`].filter(part => part !== '').join(' '),
      ...(kept ? { move: { key: `again:${e.id}`, title: 'Play again', spoken: `Play match number ${e.seed} again` } } : {})
    };
  });
  const bests = found.bests.map(({ key, best, plays }): AtlasRow => ({
    key, label: pastPoints(best.winMetric, best.playerScore, null),
    text: `${pastSetup(best)}. ${pastBig([PAST_GOALS[best.winMetric], best.matchLength > 0 ? atlasMany(best.matchLength, 'day') : '', best.actionsPerDay !== undefined && best.actionsPerDay !== 3 ? `${atlasMany(best.actionsPerDay, 'action')} a day` : ''].filter(part => part !== '').join(', '))}${pastRules(best)}.${plays > 1 ? ` The best of ${plays}.` : ''}`
  }));
  const rules = daily && view.daily?.pinned ? `${daily.character}, ${atlasMany(matchLengthInDays(daily.totalDays), 'day')}, ${PAST_GOALS[daily.winCondition]}, ${matchJournalDifficultyLabel(daily.difficulty).toLowerCase()} rival: the same for everybody. Your own rules come back afterwards.` : `The same match number for everybody. You play it as the ${who}, by Classic rules, against a medium rival.`;
  return {
    name: 'past-matches', title: 'Past matches',
    parts: [
      { key: 'record', blocks: [{ kind: 'text', text: view.empty ? 'Finish a match and its result stands here, with your best ones and the number to play it again.' : `${pastBig(describeMatchJournalRecord(found).replaceAll(' · ', ', '))}.` }, ...(view.readOnly ? [{ kind: 'text' as const, text: 'This list was written by a newer version of the game. It is shown as it is, and new results are not added.' }] : [])] },
      ...(view.daily ? [{ key: 'daily', title: 'Match of the day', blocks: [{ kind: 'facts' as const, rows: [{ key: 'daily', label: pastDate(view.daily.dateKey, null), text: `${rules} ${view.daily.status.replace('on another win condition', 'with another goal')}`, move: { key: 'daily', title: 'Play it', spoken: 'Play the match of the day' } }] }] }] : []),
      ...(matches.length > 0 ? [{ key: 'matches', title: all ? 'All matches' : 'Last matches', blocks: [{ kind: 'facts' as const, rows: matches }, { kind: 'text' as const, text: '“Play again” deals the same match: character, rival, weather, events and dice. Length and goal are the ones you have set now.' }, ...(record.entries.length > found.lastFive.length ? [{ kind: 'moves' as const, rows: [{ key: 'all', title: all ? 'Show the last five' : `Show all ${record.entries.length}`, style: 'plain' as const }] }] : [])] }] : []),
      ...(bests.length > 0 ? [{ key: 'bests', title: 'Your best', fold: bests.length > 4, blocks: [{ kind: 'facts' as const, rows: bests }] }] : []),
      { key: 'device', blocks: [{ kind: 'text', text: `${scenarios > 0 ? `${atlasMany(scenarios, 'scenario')} completed. ` : ''}All of this is kept on this device only.` }] }
    ],
    actions: view.empty ? [] : [{ key: 'clear', title: 'Clear the list' }]
  };
}

/** What a press on one of the window's buttons starts, or null when there is no such match. A match of the day without a character of its own is played by the chosen one. */
export function pastMatchStart(scene: PastMatchesScene, key: string, who: string): MatchJournalStart | null {
  if (key === 'daily') { const start = pastView(scene).daily?.start ?? null; return start && start.character === null ? { ...start, character: who } : start; }
  const entry = scene.record.entries.find(one => `again:${one.id}` === key);
  return entry ? matchJournalReplayStart(entry) : null;
}

const CAMPAIGN_STEPS: Readonly<Record<CampaignNextStep, (n: number) => string>> = { begin: n => `Start chapter ${n}`, restart: n => `Start chapter ${n} again`, advance: n => `On to chapter ${n + 1}`, finish: () => 'See how it ends', choose: () => '', none: () => '' };
/** The menu's line under "Campaign". */
export const campaignLine = (campaign: CampaignState | null): string => (campaign === null ? `${CAMPAIGN_CHAPTER_COUNT} matches in a row` : campaign.chapterStatus === 'complete' ? 'Finished' : `Chapter ${campaign.chapterIndex + 1} of ${CAMPAIGN_CHAPTER_COUNT}`);
/** Where the campaign stands. Null = none has been started. */
export function pageOfCampaign(campaign: CampaignState | null): AtlasPage {
  const rules = `${CAMPAIGN_CHAPTER_COUNT} matches in a row, by Classic rules against a medium rival, with the length and the goal you have set. The results are kept side by side.`;
  if (!campaign) return { name: 'campaign', title: 'Campaign', parts: [{ key: 'about', blocks: [{ kind: 'text', text: rules }] }], actions: [{ key: 'campaign:new', title: 'Start a campaign', style: 'main', first: true }] };
  const n = campaign.chapterIndex + 1, step = campaignNextStep(campaign), offer = campaignPendingOffer(campaign), last = campaign.chapterResults.find(one => one.chapterIndex === campaign.chapterIndex), won = campaign.chapterResults.filter(one => one.outcome === 'won').length;
  const told = (one: CampaignChapterResult): string => `${one.outcome === 'won' ? 'won' : 'lost'}, ${pastPoints(one.scoreMetric, one.playerScore, one.rivalScore)}`;
  const stands: Readonly<Record<CampaignChapterStatus, string>> = {
    briefing: `Chapter ${n} is ready.`, playing: `Chapter ${n} was started and not finished. If its match is waiting on the start page, resume it there; the button here starts it again on day 1.`, debrief: last ? `Chapter ${n}: ${told(last)}.` : `Chapter ${n} is over.`,
    branching: n < CAMPAIGN_CHAPTER_COUNT ? `The next one is chapter ${n + 1}.` : 'That was the last chapter.', complete: `The campaign is over: ${campaignEndingLabel(campaign.endingId)}.`
  };
  const go = CAMPAIGN_STEPS[step](n);
  return {
    name: 'campaign', title: 'Campaign',
    parts: [
      { key: 'stands', title: `Chapter ${n} of ${CAMPAIGN_CHAPTER_COUNT}`, blocks: [{ kind: 'text', text: stands[campaign.chapterStatus] }] },
      ...(offer.kind === 'offer' ? [{ key: 'choice', title: 'How does it go on?', blocks: [{ kind: 'moves' as const, rows: offer.optionIds.map(id => ({ key: `campaign:pick:${id}`, title: pastBig(id.replace(/[_-]+/g, ' ')) })) }] }] : []),
      ...(campaign.chapterResults.length > 0 ? [{ key: 'results', title: `So far: ${won} won, ${campaign.chapterResults.length - won} lost`, blocks: [{ kind: 'facts' as const, rows: campaign.chapterResults.map((one): AtlasRow => ({ key: String(one.chapterIndex), label: `Chapter ${one.chapterIndex + 1}`, text: `${pastBig(told(one))}. ${atlasMany(one.daysPlayed, 'day')}.` })) }] }] : []),
      { key: 'about', blocks: [{ kind: 'text', text: rules }] }
    ],
    actions: [...(go === '' ? [] : [{ key: 'campaign:go', title: go, style: 'main' as const, first: true }]), { key: 'campaign:new', title: 'New campaign' }]
  };
}
