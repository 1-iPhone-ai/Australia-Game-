// <imports> written by `npm run imports`: do not edit this block
import { AI_DIFFICULTY_PROFILES, REGIONS } from '../data/regions-challenges-goods';
import { type SaveGameData } from '../saves/save-load-replay';
import { type SaveHealthReport } from '../saves/stability-and-release-checks';
import { fmtMoney, saveUpgradeNoticeDue } from '../data/foundations-v99';
import { savePreviewChallengeLine } from '../rival/match-flow';
import { describeSaveRepairs, type LeaveMatchPrompt } from '../saves/session-safety';
import { confirmationInitialFocus } from '../screens/play-screen-v99';
import { type AtlasBlock, type AtlasMove, type AtlasPage, type AtlasPagePart, type AtlasRow } from '../../atlas/types';
import { type DayLogDay } from './day-log';
// </imports>
// ============================================================================
// THE GAME'S WINDOWS AS PLAIN DATA (V12.0)
// ============================================================================
// Questions, leaving, saving and loading, the help, the news and the days played. Each function returns what stands in
// the window; the keys of the buttons are the names the game listens to. None of them changes anything.
// ============================================================================

/** A text of the game without the little pictures in front of its sentences, and with the rival's name as the map has it. */
export const gameWords = (text: string): string => text.replace(/[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\u{FE0F}\u{200D}]+\s*/gu, '').replace(/\b(Tourist|Businessman|Explorer|Scientist) AI\b/g, '$1').trim();
const pageText = (text: string): AtlasBlock[] => gameWords(text).split(/\n+/).map(line => line.trim()).filter(line => line !== '').map((line): AtlasBlock => ({ kind: 'text', text: line }));
const pageRow = (key: string, label: string, text: string): AtlasRow => ({ key, label, text });

// ---- Questions -------------------------------------------------------------------------------------------------------

/** `quiet` = whether this kind of question is switched off for the future; null = it is always asked. */
export function pageOfQuestion(q: { readonly type: string | null; readonly title: string; readonly message: string; readonly confirmText: string }, o: { readonly quiet: boolean | null; readonly facts: readonly AtlasRow[]; readonly warning: string; /** The safety check: the button for the safer move, or the one that leaves everything as it is. */ readonly guard?: { readonly safer: AtlasMove | null; readonly stay: string } }): AtlasPage {
  const first = confirmationInitialFocus(q.type) === 'cancel' ? 'cancel' : 'confirm';
  return {
    name: 'question', title: gameWords(q.title), asks: true,
    parts: [{
      key: 'question', blocks: [...pageText(q.message), ...(o.facts.length > 0 ? [{ kind: 'facts' as const, rows: o.facts }] : [])],
      ...(o.quiet === null ? {} : { fields: [{ kind: 'switch' as const, key: 'quiet', label: "Don't ask this again", on: o.quiet }] })
    }, ...(o.warning === '' ? [] : [{ key: 'warning', alert: true, blocks: pageText(o.warning) }])],
    actions: o.guard ? [{ ...(o.guard.safer ?? { title: o.guard.stay }), key: o.guard.safer === null ? 'cancel' : 'safer', style: 'main', first: true }, { key: 'confirm', title: gameWords(q.confirmText) }]
      : [{ key: 'confirm', title: gameWords(q.confirmText), style: 'main', first: first === 'confirm' }, { key: 'cancel', title: 'Cancel', first: first === 'cancel' }]
  };
}

/** The question before a day ends with actions left. The older page asks it in its own words. */
export function endOfDayWords(o: { readonly actions: number; readonly goods: number; readonly last: boolean }): { readonly title: string; readonly message: string; readonly confirmText: string } {
  const rest = `You have ${o.actions} ${o.actions === 1 ? 'action' : 'actions'} left${o.goods > 0 ? ` and ${o.goods} ${o.goods === 1 ? 'good' : 'goods'} to sell` : ''}.`;
  return o.last ? { title: 'Finish the match?', message: `This is the last day. ${rest}`, confirmText: 'Finish the match' } : { title: 'End the day?', message: `${rest} Actions do not carry over to tomorrow.`, confirmText: 'End day' };
}

/** `day` of the `days` that are played, as the map counts them. The page before a match is called the start page here. */
export function pageOfLeaving(prompt: LeaveMatchPrompt, day: number, days: number): AtlasPage {
  const lines = [`This is day ${Math.min(day, days)} of ${days}. Leaving goes back to the start page.`, ...prompt.lines.slice(1).map(line => line.replace(/Resume match on the main menu (brings you back|carries on from there)/, (_, does: string) => `“Resume” on the start page ${does}`).replace(/Continue Campaign on the main menu starts it again/, '“Campaign” in the menu of the start page starts it again').replace(/\bResume match\b/g, '“Resume”').replace(/\bmain menu\b/g, 'start page'))];
  return {
    name: 'leave', title: gameWords(prompt.title), asks: true, parts: [{ key: 'leave', blocks: lines.flatMap(pageText) }],
    actions: [{ key: 'save', title: gameWords(prompt.saveLabel), style: 'main', first: true }, { key: 'leave', title: gameWords(prompt.leaveLabel) }, { key: 'stay', title: gameWords(prompt.stayLabel) }]
  };
}

// ---- Saving and loading ----------------------------------------------------------------------------------------------

export function pageOfSaves(o: {
  readonly running: boolean; readonly over: boolean; readonly name: string; readonly hint: string; readonly waits: boolean; readonly problem: string;
  readonly autosave: { readonly text: string; readonly turnOn: boolean } | null;
  readonly replay: { readonly has: boolean; readonly note: string };
}): AtlasPage {
  const load: AtlasPagePart = {
    key: 'load', title: 'Load', ...(o.problem === '' ? {} : { alert: true, blocks: pageText(o.problem) }),
    fields: [{ kind: 'press', key: 'load', label: 'A match from a file', text: 'You see what is in it before anything is replaced.', title: 'Choose a file' }]
  };
  const save: AtlasPagePart = {
    key: 'save', title: 'Save', fields: [
      { kind: 'words', key: 'name', label: 'Name', text: 'Shown when the file is opened. You can leave it empty.', value: o.name, hint: o.hint, most: 50 },
      { kind: 'press', key: 'save', label: 'This match as a file', text: o.waits ? 'The rival is moving: the file is written when its turn is over.' : 'It can be opened again here, on any computer.', title: 'Save' }
    ]
  };
  const replay: AtlasPagePart = {
    key: 'replay', title: 'Replays', fold: true, fields: [
      { kind: 'press', key: 'replay', label: 'Replay Studio', text: o.replay.note === '' ? 'Watch a recorded match. Nothing changes in this one.' : o.replay.note, title: 'Open' },
      { kind: 'press', key: 'replay-import', label: 'A replay from a file', title: 'Choose a file' },
      ...(o.replay.has ? [{ kind: 'press' as const, key: 'replay-export', label: 'The recording of this match', title: 'Save' }] : []),
      ...(o.replay.note === '' ? [] : [{ kind: 'press' as const, key: 'replay-setting', label: 'Record matches', title: 'Open the setting' }])
    ]
  };
  const own: AtlasPagePart[] = o.autosave ? [{
    key: 'autosave', title: 'In this browser', blocks: pageText(o.autosave.text),
    ...(o.autosave.turnOn ? { fields: [{ kind: 'press' as const, key: 'autosave', label: 'Autosave', text: 'Keeps a copy of your match here, at the start of each of your turns.', title: 'Turn on' }] } : {})
  }] : [];
  return { name: 'saves', title: 'Save or load', parts: [...(o.running || o.over ? [save, load] : [load]), ...own, replay], actions: [] };
}

const PAGE_KINDS: Readonly<Record<string, string>> = { single: 'On your own', ai: 'Against a rival', grand_tour: 'Grand Tour', scenario: 'Scenario', team_human_ai_vs_ai_ai: 'With a partner', team_ai_vs_ai: 'Two AI teams' };
/** What a save file holds, before it replaces anything. */
export function pageOfSaveFile(data: SaveGameData, o: { readonly file: string; readonly health: SaveHealthReport | null | undefined; readonly running: boolean; readonly autosaved: string; readonly campaign: { readonly summary: string; readonly warning: string | null; readonly offer: boolean } | null }): AtlasPage {
  const { gameState, player, metadata } = data, rivals = gameState.selectedMode === 'ai' || gameState.selectedMode === 'grand_tour', days = Number(data.gameSettings?.totalDays) || 30, health = o.health;
  const level = rivals ? `, ${String(AI_DIFFICULTY_PROFILES[gameState.aiDifficulty as keyof typeof AI_DIFFICULTY_PROFILES]?.name ?? gameState.aiDifficulty)}` : '';
  const small = health ? health.fieldsRepaired.length + health.fieldsDropped.length + health.warnings.length : 0;
  const state = !health ? '' : health.integrityStatus === 'intact' ? 'The file is in order.' : health.integrityStatus === 'repaired' ? `The file can be loaded; ${small === 1 ? 'one small gap is' : `${small} small gaps are`} filled in.` : 'The file can be loaded, with gaps: some details start with their usual values.';
  const older = health && saveUpgradeNoticeDue(health.migrationRequired, health.migrationChangedData, health.sourceVersion) ? `It was made with version ${health.sourceVersion} and is brought up to date. The match keeps the rules it began with.` : '';
  const replaces = o.running ? 'Loading replaces the match you are playing.' : o.autosaved === '' ? '' : `Loading replaces your autosaved match (${o.autosaved}).`;
  return {
    name: 'save-file', title: 'Load this match?', asks: true,
    parts: [
      { key: 'match', blocks: [{ kind: 'facts', rows: [
        pageRow('kind', `${PAGE_KINDS[String(gameState.selectedMode)] ?? 'Match'}${level}`, `Day ${gameState.day} of ${days - 1}, ${gameState.season}, ${String(gameState.weather).toLowerCase()}`),
        pageRow('you', String(player.character?.name ?? 'You'), `${fmtMoney(Number(player.money))} in cash, level ${player.level}, in ${REGIONS[player.currentRegion as keyof typeof REGIONS]?.name ?? player.currentRegion}`),
        pageRow('done', 'So far', `${gameWords(savePreviewChallengeLine(data)).replace(/^Challenges( Completed| Won)?: */i, 'Challenges won: ')}; ${player.visitedRegions?.length ?? 0} of 8 regions visited`),
        pageRow('file', String(metadata.saveDescription || 'Saved match'), `${o.file === '' ? '' : `${o.file}, `}${new Date(metadata.timestamp).toLocaleString()}`)
      ] }] },
      ...(state + older === '' ? [] : [{ key: 'check', blocks: [...pageText([state, older].filter(Boolean).join(' ')), ...(health && small > 0 ? [{ kind: 'log' as const, rows: [...health.warnings.slice(0, 3), ...describeSaveRepairs(health)].map(gameWords) }] : [])] }]),
      ...(o.campaign ? [{ key: 'campaign', title: 'Campaign', blocks: pageText([o.campaign.summary, o.campaign.warning ?? ''].join('\n')) }] : []),
      ...(replaces === '' ? [] : [{ key: 'replaces', alert: true, blocks: pageText(replaces) }])
    ],
    actions: [
      { key: 'load', title: o.campaign?.offer ? 'Load as a single match' : 'Load', style: 'main', first: true },
      ...(o.campaign?.offer ? [{ key: 'load-campaign', title: 'Load with its campaign' }] : []),
      { key: 'cancel', title: 'Cancel' }
    ]
  };
}

// ---- The help --------------------------------------------------------------------------------------------------------

const PAGE_GOALS: Readonly<Record<string, string>> = { money: 'the most money', netWorth: 'the most money and goods', regions: 'the most regions', challenges: 'the most points' };
/** How the game goes, in a few sentences. `lead` = the lead that holds a region, null under the classic rules. */
export function pageHowItGoes(o: { readonly goal: string; readonly rival: boolean; readonly actions: number | null; readonly lead: number | null; readonly autosave: boolean }): string[] {
  const goal = PAGE_GOALS[o.goal] ?? PAGE_GOALS.money;
  return [
    `${o.actions === null ? 'There is no limit on your actions' : `You have ${o.actions === 1 ? 'one action' : `${o.actions} actions`} a day`}: try a site, travel, work, trade${o.lead === null ? '' : ', back a region'}. Then end the day.`,
    'A site pays its prize when you win and takes your stake when you lose. The chance on the map is the real one. A site that was won opens again when the season turns.',
    ...(o.lead === null ? ['Travel finds goods. What they are worth differs from region to region and from day to day.'] : [`Sites and backing bring influence. A lead of ${o.lead} holds a region, and the region pays its holder every night.`]),
    o.rival ? `When the last evening is over, whoever has ${goal} wins.` : `When the last evening is over, the match counts how far you got: ${goal.replace(/^the most /, '')}.`,
    'The Adviser names the best next move and answers questions in your own words. Looking, asking and planning change nothing.',
    o.autosave ? 'The match is kept in this browser at the start of each of your turns. A file from "Save or load" can go anywhere.' : 'The match is not kept by itself: save it as a file, or turn on autosave.'
  ];
}
/** The keys of the play screen, in the order in which they are used. `find` = the game's search is on, `deals` = regions change hands by agreement. */
export const pageKeys = (find: boolean, deals = false): readonly (readonly [key: string, text: string])[] => [
  ['Space', 'End the day'], ['C', 'Sites where you are'], ['T', 'The region that is selected'], ['R', 'Sell'], ['M', 'Buy goods'], ['W', 'Workshop'], ['P', 'Your level and abilities'], ...(deals ? [['N', 'Deals with the rival'] as const] : []), ['H', 'What happened'], ['Arrow keys', 'On the map: from region to region'],
  ...(find ? [['Ctrl K', 'Find anything'] as const] : []), ['Ctrl S', 'Save as a file'], ['?', 'This help'], ['Esc', 'Close a window']
];
/** Three tabs: how the game goes, the keys, and what changed (the newest version open; the first line of a version is its title). */
export function pageOfHelp(o: { readonly open: string; readonly lines: readonly string[]; readonly find: boolean; readonly deals?: boolean; readonly rules: boolean; readonly releases: readonly (readonly [version: string, lines: readonly string[]])[] }): AtlasPage {
  const parts: readonly AtlasPagePart[] = o.open === 'keys' ? [{ key: 'keys', blocks: [{ kind: 'keys', rows: pageKeys(o.find, o.deals) }] }]
    : o.open === 'news' ? o.releases.map(([version, lines], i): AtlasPagePart => ({ key: version, title: gameWords(lines[0]).replace(' - ', ': '), fold: i > 0, blocks: [{ kind: 'log', rows: lines.slice(1).map(gameWords) }] }))
    : [{ key: 'how', blocks: [{ kind: 'log', rows: o.lines }], ...(o.rules ? { fields: [{ kind: 'press' as const, key: 'rules', label: 'All the rules', text: 'Every part of the game, with its numbers.', title: 'Open' }] } : {}) }];
  return { name: 'help', title: 'Help', tabs: { label: 'Parts of the help', open: o.open, all: [{ key: 'how', title: 'How it goes' }, { key: 'keys', title: 'Keys' }, { key: 'news', title: "What's new" }] }, parts, actions: [] };
}

// ---- What happened ---------------------------------------------------------------------------------------------------

/** Whose turn it is stands on the map and in the log: as messages these lines say nothing. */
const PAGE_ROUTINE = /(\bturn begins|\bended their turn\b.*|^Your turn ended|^Press \? for keyboard shortcuts|^Proposal terms settled: .*)\.?$/i;
/** A message as the list of all messages tells it, or '' when it is left out. */
export const pageMessage = (text: string): string => {
  const said = gameWords(text);
  return PAGE_ROUTINE.test(said) ? '' : said.replace(/^AI Battle started! Difficulty: (.+)$/, 'The match begins. The rival\'s strength: $1').replace(/^(.+) completed a proposal and gained (.+)\.$/, 'A deal is settled: $2 now belongs to $1.');
};
/** `days` = the log of the match, null when it keeps none; `messages` = everything the game said, oldest first. */
export function pageOfDays(days: readonly DayLogDay[] | null, messages: readonly { readonly day: number; readonly message: string }[], open: string, regionName: (region: number) => string): AtlasPage {
  const tab = days ? open : 'messages', groups = new Map<number, string[]>();
  if (tab === 'messages') for (const one of messages) { const said = pageMessage(one.message); if (said === '') continue; const lines = groups.get(one.day) ?? []; lines.push(said); groups.set(one.day, lines); }
  const log = (days ?? []).map((one, i): AtlasPagePart => ({
    key: `day ${one.day}`, title: `Day ${one.day}, ${one.sky.toLowerCase()}`, fold: i > 1,
    blocks: [
      ...(one.lines.length > 0 ? [{ kind: 'events' as const, rows: one.lines.map((line, n) => ({ ...(line.region === null ? {} : { key: `go:${line.region}`, spoken: `Show ${regionName(line.region)} on the map` }), text: line.text, tone: line.tone, id: String(n) })) }] : [{ kind: 'text' as const, text: 'Nothing was done yet.' }]),
      ...(one.night.length > 0 ? [{ kind: 'events' as const, rows: one.night.map((text, n) => ({ text, tone: null, id: `night ${n}` })) }] : [])
    ]
  }));
  const said = [...groups].reverse().map(([day, lines], i): AtlasPagePart => ({ key: `said ${day}`, title: `Day ${day}`, fold: i > 1, blocks: [{ kind: 'log', rows: lines }] }));
  return {
    name: 'days', title: 'What happened', ...(days ? { tabs: { label: 'What to show', open: tab, all: [{ key: 'log', title: 'Day by day' }, { key: 'messages', title: 'All messages' }] } } : {}),
    parts: tab === 'log' ? log : said.length > 0 ? said : [{ key: 'none', blocks: [{ kind: 'text', text: 'No messages yet.' }] }],
    actions: tab === 'messages' && messages.length > 0 ? [{ key: 'clear', title: 'Clear the messages' }] : []
  };
}
