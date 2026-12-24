// <imports> written by `npm run imports`: do not edit this block
import { CHARACTERS } from '../data/regions-challenges-goods';
import { type GameSettingsState } from '../saves/save-load-replay';
import { describeRecoveryAge, type MatchRecoveryCard } from '../saves/match-recovery';
import { V101_PLAYER_NAME_MAX } from '../saves/first-run-and-save-safety';
import { CONTESTED_RULES_VERSION, v115CharacterFor, v115TermsForNewMatch } from '../data/foundations-v115';
import { v120LevelText, v120RivalStart, v120RulesVersionForNewMatch } from '../data/foundations-v120';
import {
  type AtlasBadge, type AtlasField, type AtlasFieldValue, type AtlasMapView, type AtlasMenuList, type AtlasQuestion, type AtlasRegionId,
  type AtlasSetupView,
} from '../../atlas/types';
import { ATLAS_REGION_NAMES } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { kernelNewMatch, kernelReadRules, type KernelState, type KernelTalents } from '../../kernel/state';
import { KernelChronicle } from '../../kernel/chronicle';
import { atlasCash, atlasList } from '../play/atlas-quotes';
import { atlasMapView } from '../play/atlas-view';
import { atlasMisfit } from '../play/atlas-host';
import { playerField, playerSetting, playerSettingUsual, playerSettingValue, SETUP_GOALS } from '../settings/player-settings';
// </imports>
// ============================================================================
// THE SETUP OF A MATCH AS PLAIN DATA (V12.0)
// ============================================================================
// Three questions: what kind of match, who plays, how hard. Everything has an answer from the start, so one press begins
// a match, and "Adjust" lists the rules that can be changed, each with what it changes. The map is a real one: the odds
// on it are the rulebook's for the chosen character on the first day. Choosing here changes no rule by itself; the game
// takes the finished draft and starts the match with it.
// ============================================================================

export type SetupKind = 'rival' | 'alone' | 'tour' | 'scenario' | 'partner' | 'watch';
export type SetupLevel = 'easy' | 'medium' | 'hard' | 'expert';
export interface SetupDraft {
  readonly kind: SetupKind;
  /** Number of the player's character. */
  readonly who: number;
  /** Number of the rival's character; null = whoever turns up. */
  readonly rival: number | null;
  readonly level: SetupLevel;
  readonly scenario: string;
  /** The number a match is dealt from, as typed. '' = a new one. */
  readonly deal: string;
  readonly region: AtlasRegionId;
  /** The open question: kind, who or rival. */
  readonly tab: string;
  readonly adjusting: boolean;
}
export const SETUP_START: SetupDraft = { kind: 'rival', who: 0, rival: null, level: 'medium', scenario: 'mining_tycoon', deal: '', region: 'QLD', tab: 'kind', adjusting: false };

/** The game's own name for each kind of match. */
export const SETUP_MODES: Readonly<Record<SetupKind, 'ai' | 'single' | 'grand_tour' | 'scenario' | 'team_human_ai_vs_ai_ai' | 'team_ai_vs_ai'>> = {
  rival: 'ai', alone: 'single', tour: 'grand_tour', scenario: 'scenario', partner: 'team_human_ai_vs_ai_ai', watch: 'team_ai_vs_ai'
};
export const SETUP_KINDS: readonly { readonly kind: SetupKind; readonly title: string; readonly text: string }[] = [
  { kind: 'rival', title: 'Against a rival', text: 'You and one AI player, with the same rules, prices and dice.' },
  { kind: 'alone', title: 'On your own', text: 'No rival: see how far you get.' },
  { kind: 'tour', title: 'Grand Tour', text: 'Race a rival for a stamp from every region, then win the final in Canberra.' },
  { kind: 'scenario', title: 'Scenario', text: 'A prepared start with goals of its own.' },
  { kind: 'partner', title: 'With a partner', text: 'You and an AI partner against two rivals, on the older play page.' },
  { kind: 'watch', title: 'Watch', text: 'Two AI teams play each other, on the older play page.' }
];
const SETUP_LEVELS: readonly { readonly value: SetupLevel; readonly label: string }[] = [{ value: 'easy', label: 'Easy' }, { value: 'medium', label: 'Medium' }, { value: 'hard', label: 'Hard' }, { value: 'expert', label: 'Expert' }];
const SETUP_LEVEL_OLD: Readonly<Record<SetupLevel, string>> = {
  easy: 'A relaxed race.', medium: 'A good first choice.', hard: 'It makes few mistakes.', expert: 'The strongest it can play.'
};
/** What each character goes for as a rival that plans (mind/notes.ts). Under Classic rules, and on Easy, it only looks for the best move. */
const SETUP_MANNERS: Readonly<Record<string, string>> = {
  Tourist: 'Likes the star region, and comes back for what you take.', Businessman: 'Likes steady income from regions and businesses.',
  Explorer: 'Likes to win whole groups of neighbours.', Scientist: 'Likes to challenge you where you stand or lead.'
};
/** Kinds of match in which somebody plays against you, or everybody plays against each other. */
const setupHasRival = (kind: SetupKind): boolean => kind !== 'alone' && kind !== 'scenario';

// ---- The characters --------------------------------------------------------------------------------------------------

const SETUP_BADGES: Readonly<Record<string, AtlasBadge>> = { Tourist: 'camera', Businessman: 'briefcase', Explorer: 'compass', Scientist: 'flask' };
/** What each ability helps with, best first. */
function setupGoodAt(stats: { readonly strength: number; readonly charisma: number; readonly luck: number; readonly intelligence: number }): string {
  const all = [['sport', stats.strength], ['talking', stats.charisma], ['wildlife', stats.luck], ['puzzles', stats.intelligence]] as const, top = Math.max(...all.map(([, n]) => n));
  const best = all.filter(([, n]) => n === top).map(([name]) => name), next = all.filter(([, n]) => n < top && n >= 4 && n >= top - 1).map(([name]) => name);
  return atlasList([...best, ...next].slice(0, 2));
}
/** How a character plays by the rules this match would have. The numbers are the rulebook's; a team still plays by the older texts. */
export function setupCharacter(index: number, stamp: number): string {
  const one = CHARACTERS[index], own = v115CharacterFor<(typeof one) & { readonly talents?: KernelTalents }>(one, stamp), t = own.talents, share = (factor: number): string => atlasPercent(Math.abs(factor - 1));
  return [
    `Good at ${setupGoodAt(one.startingStats)}.`,
    ...(t ? [
      t.second >= 0 ? `Once a day, a failed try gets a second one for free${t.second > 0 ? ', with better odds' : ''}.` : '',
      t.sure > 0 ? `Once a day, a site of difficulty 1${t.sure > 1 ? ` or ${t.sure}` : ''} is a sure win.` : '',
      t.stride ? 'The first trip of a day takes no action.' : '',
      t.fare < 1 ? `Every trip costs ${share(t.fare)} less.` : '',
      t.prize > 1 ? `Earns ${share(t.prize)} more from every win${t.sale > 1 ? ' and sale' : ''}.` : '',
      t.claim === 0 ? 'Backs regions for free.' : '',
      t.xp > 1 ? `Learns ${share(t.xp)} faster.` : ''
    ] : [own.description, own.perk].map(text => `${text.replace(/\.$/, '')}.`)),
    `Starts with ${atlasCash(one.startingMoney)}.`
  ].filter(text => text !== '').join(' ');
}

// ---- The rules that can be adjusted ----------------------------------------------------------------------------------

export interface SetupRules { readonly settings: GameSettingsState; readonly contested: boolean }
const setupDays = (settings: GameSettingsState): number => Math.max(1, Number(settings.totalDays) - 1);
const setupGoal = (settings: GameSettingsState): string => SETUP_GOALS[String(settings.winCondition)] ?? SETUP_GOALS.money;
interface SetupRule { readonly key: string; readonly kinds?: readonly SetupKind[]; /** Why it has no place in a contested match ('' = it is not even shown there). */ readonly contested?: string }
/** The rules that can be adjusted, in this order. What each one is called and changes stands in the list of settings. */
export const SETUP_RULES: readonly SetupRule[] = [
  { key: 'winCondition', kinds: ['rival', 'alone', 'partner', 'watch'] },
  { key: 'totalDays' },
  { key: 'playerActionsPerDay' },
  { key: 'aiActionsPerDay', kinds: ['rival', 'tour', 'partner', 'watch'] },
  { key: 'allowActionOverride' },
  { key: 'dynamicWagerEnabled', contested: 'The season sets the largest stake here.' },
  { key: 'allowCashOut' },
  { key: 'investmentsEnabled', contested: 'Every region already has a business to buy.' },
  { key: 'equipmentShopEnabled' },
  { key: 'sabotageEnabled', kinds: ['rival', 'tour', 'partner', 'watch'] },
  { key: 'doubleOrNothingEnabled', contested: '' },
  { key: 'advancedLoansEnabled' },
  { key: 'regionalContractsEnabled', kinds: ['rival', 'alone', 'partner', 'watch'], contested: '' },
  { key: 'negotiationMode', kinds: ['rival', 'partner', 'watch'], contested: '' },
  { key: 'smartSettingsProfile.aiFairness', kinds: ['rival'] },
  { key: 'experienceMode', contested: '' }
];
/** What the extra rules are called in the line that sums a match up. */
const setupExtra = (key: string): boolean => playerSetting(key)?.kind === 'switch' && key !== 'allowActionOverride';
/** What the optional rules of this match are, in one line. */
function setupRulesLine(draft: SetupDraft, { settings, contested }: SetupRules): string {
  const on = setupRulesFor(draft, contested).filter(rule => setupExtra(rule.key) && !(contested && rule.contested)).map(rule => playerSetting(rule.key)!).filter(one => playerSettingValue(one, settings) === true).map(one => one.label.charAt(0).toLowerCase() + one.label.slice(1));
  return [setupGoal(settings), `${setupDays(settings)} days`, ...(on.length > 0 ? [`with ${atlasList(on)}`] : [])].join(', ');
}
const setupRulesFor = (draft: SetupDraft, contested: boolean): readonly SetupRule[] => SETUP_RULES.filter(rule => (!rule.kinds || rule.kinds.includes(draft.kind)) && !(contested && rule.contested === ''));

function setupAdjust(draft: SetupDraft, rules: SetupRules): readonly AtlasField[] {
  const { settings, contested } = rules;
  return [
    ...setupRulesFor(draft, contested).map((rule): AtlasField => {
      const one = playerSetting(rule.key)!, off = contested ? rule.contested : undefined;
      return playerField(one, off ? false : playerSettingValue(one, settings), off, `set:${rule.key}`);
    }),
    { kind: 'words', key: 'deal', label: 'Match number', text: 'The same number brings the same weather, events and dice. Leave it empty for a new match.', value: draft.deal, hint: 'New every time', most: 10 },
    { kind: 'press', key: 'usual', label: 'The usual rules', text: 'Puts everything in this list back.', title: 'Reset' }
  ];
}

// ---- The whole screen ------------------------------------------------------------------------------------------------

export interface SetupScenario { readonly id: string; readonly title: string; readonly difficulty: string; readonly goals: readonly string[] }
export interface SetupWaiting { readonly title: string; readonly text: string; readonly usable: boolean; readonly day: number | null }
/** The autosaved match in words, or null when there is none. */
export function setupWaitingFor(found: MatchRecoveryCard | null, now: number): SetupWaiting | null {
  if (!found) return null;
  const { summary } = found;
  if (!found.usable || !summary) return { title: 'An autosaved match cannot be read', text: 'Discard it to make room for the next one.', usable: false, day: null };
  const kind = SETUP_KINDS.find(one => SETUP_MODES[one.kind] === summary.mode)?.title.toLowerCase() ?? 'match';
  return { title: `Day ${summary.day} is waiting`, text: `${atlasCash(summary.cash)}, ${summary.campaignChapter === null ? kind : `chapter ${summary.campaignChapter} of your campaign`}. Saved ${describeRecoveryAge(found.savedAt, now)}.${found.olderCopy ? ' The newest copy could not be read; this is the one before it.' : ''}`, usable: true, day: summary.day };
}
export interface SetupScene {
  readonly draft: SetupDraft;
  readonly rules: SetupRules;
  readonly version: string;
  readonly scenarios: readonly SetupScenario[];
  /** An autosaved match that can be continued. */
  readonly waiting: SetupWaiting | null;
  /** Somebody comes from an earlier version and has not been told about the map yet. */
  readonly news: boolean;
  /** What the player is called; '' = nothing was chosen. */
  readonly name: string;
  readonly map: AtlasMapView;
  readonly menu: AtlasMenuList | null;
}

/** The rules stamp a match started from this draft would get. */
export const setupStamp = (draft: SetupDraft, rules: SetupRules): number => v120RulesVersionForNewMatch({ ...rules.settings, contestedRules: rules.contested }, SETUP_MODES[draft.kind]);
export const setupContested = (draft: SetupDraft, rules: SetupRules): boolean => draft.kind === 'rival' && setupStamp(draft, rules) >= CONTESTED_RULES_VERSION;

/** The first morning of the match this draft would start, for the map: the first day is sunny, and its odds are the rulebook's. */
export function setupPreview(draft: SetupDraft, rules: SetupRules): KernelState {
  const stamp = setupStamp(draft, rules), me = CHARACTERS[draft.who].name, them = CHARACTERS[draft.rival ?? CHARACTERS.findIndex((_, i) => i !== draft.who)].name, terms = v115TermsForNewMatch(stamp, me, them);
  const talents = { [them]: terms?.talents?.ai ?? {}, [me]: terms?.talents?.player ?? {} };
  return kernelNewMatch(me, them, kernelReadRules({ rulesVersion: stamp, selectedMode: SETUP_MODES[draft.kind], ...(terms ? { matchTerms: terms } : {}) }, rules.settings), ['QLD', v120RivalStart(stamp, 'QLD')], talents);
}

/** The map of the setup: both start places, and every site with the odds of the chosen character. */
export function setupMap(draft: SetupDraft, rules: SetupRules): AtlasMapView {
  const rival = !setupHasRival(draft.kind) ? '' : draft.rival === null || draft.kind === 'partner' ? 'Rival' : CHARACTERS[draft.rival].name;
  const view = atlasMapView({ s: setupPreview(draft, rules), past: new KernelChronicle(), stake: null, rival, wait: '', heading: [], that: null });
  const watching = draft.kind === 'watch';
  return {
    ...view, sites: view.sites.map(({ move: _move, ...site }) => site), visitors: watching ? [] : view.visitors.map(one => (one.me || (draft.rival !== null && draft.kind !== 'partner') ? one : { ...one, badge: 'guess' })),
    regions: watching ? view.regions.map(region => ({ ...region, spoken: ATLAS_REGION_NAMES[region.id] })) : view.regions
  };
}

export function setupView({ draft, rules, version, scenarios, waiting, news, name: called, map, menu }: SetupScene): AtlasSetupView {
  const { settings } = rules, contested = setupContested(draft, rules), stamp = setupStamp(draft, rules), rivals = setupHasRival(draft.kind), chosen = scenarios.find(one => one.id === draft.scenario) ?? scenarios[0];
  const manners = contested && draft.level !== 'easy';
  const name = (index: number): string => CHARACTERS[index].name, level = SETUP_LEVELS.find(one => one.value === draft.level) ?? SETUP_LEVELS[1];
  // A rule from the older settings that only the older play page knows: said before the match starts there.
  const older = contested || draft.kind === 'partner' || draft.kind === 'watch' ? '' : atlasMisfit({ selectedMode: SETUP_MODES[draft.kind], rulesVersion: stamp }, settings, false);
  const questions: AtlasQuestion[] = [{
    key: 'kind', tab: 'Match', title: 'What kind of match?', ...(older === '' ? {} : { note: `${older} This match will be played there. You can switch the rule off in the older settings.` }),
    fields: [
      { kind: 'picks', key: 'kind', label: '', spoken: 'Kind of match', pair: true, value: draft.kind, options: SETUP_KINDS.map(one => ({ value: one.kind, title: one.title, text: one.text })) },
      ...(draft.kind === 'rival' ? [{
        kind: 'picks' as const, key: 'contested', label: 'Which rules?', value: contested ? 'yes' : 'no', options: [
          { value: 'no', title: 'Classic', text: 'Each of you has sites of your own. Nobody can take anything from the other.' },
          { value: 'yes', title: 'Contested Australia', tag: 'On trial', text: 'One map for both. Win sites, hold regions, get paid every night. The last week can turn it.' }
        ]
      }] : [])
    ]
  }];
  if (draft.kind === 'scenario' && chosen) questions.push({
    key: 'scenario', tab: 'Scenario', title: 'Which one?',
    fields: [{ kind: 'picks', key: 'scenario', label: '', spoken: 'Scenario', value: chosen.id, options: scenarios.map(one => ({ value: one.id, title: one.title, tag: one.difficulty, text: one.goals.map(goal => `${goal.replace(/\.$/, '')}.`).join(' ') })) }]
  });
  if (draft.kind !== 'watch') questions.push({
    key: 'who', tab: 'You', title: 'Who are you?',
    fields: [{ kind: 'picks', key: 'who', label: '', spoken: 'Your character', value: String(draft.who), options: CHARACTERS.map((one, i) => ({ value: String(i), title: one.name, badge: SETUP_BADGES[one.name], text: setupCharacter(i, stamp) })) }, { kind: 'words', key: 'name', label: 'Your name', text: 'Your saves are named after you.', value: called, hint: 'Player', most: V101_PLAYER_NAME_MAX }],
    note: 'The map shows this character’s odds on the first day. Press a region to see its sites.'
  });
  if (rivals) questions.push({
    key: 'rival', tab: draft.kind === 'rival' || draft.kind === 'tour' ? 'Rival' : 'Strength', title: draft.kind === 'rival' || draft.kind === 'tour' ? 'Who is your rival?' : 'Who are they?',
    fields: [
      ...(draft.kind === 'rival' || draft.kind === 'tour' ? [{ kind: 'picks' as const, key: 'rival', label: '', spoken: 'Character', pair: true, value: draft.rival === null ? '' : String(draft.rival), options: [{ value: '', title: 'Surprise me', badge: 'guess' as const, ...(manners ? { text: 'One of the other three.' } : {}) }, ...CHARACTERS.flatMap((one, i) => (i === draft.who ? [] : [{ value: String(i), title: one.name, badge: SETUP_BADGES[one.name], ...(manners ? { text: SETUP_MANNERS[one.name] } : {}) }]))] }] : []),
      { kind: 'picks', key: 'level', label: 'How strong?', value: draft.level, options: SETUP_LEVELS.map(one => ({ value: one.value, title: one.label, text: v120LevelText(stamp, one.value) ?? SETUP_LEVEL_OLD[one.value] })) }
    ],
    ...(draft.kind === 'rival' ? { note: 'Odds, prices, cash and dice are the same for both of you on every level.' } : {})
  });
  const against = draft.kind === 'rival' || draft.kind === 'tour' ? `against ${draft.rival === null ? 'a surprise rival' : `the ${name(draft.rival)}`}, ${level.label.toLowerCase()}` : draft.kind === 'partner' ? `with a partner, ${level.label.toLowerCase()}` : draft.kind === 'scenario' ? `in “${chosen?.title ?? 'a scenario'}”` : draft.kind === 'watch' ? level.label.toLowerCase() : 'on your own';
  return {
    title: 'Aussie Adventure', line: 'A race around Australia', version, panel: 'New match', tab: draft.tab, map, mapName: draft.kind === 'watch' ? 'Map of Australia' : `Map of Australia with the ${name(draft.who)}’s odds on the first day`, region: draft.region,
    waiting: waiting ? { title: waiting.title, text: waiting.text, drop: { key: 'drop', title: 'Discard it' } } : null, questions,
    news: news ? { title: 'New: you play on the map', text: 'One map, one panel, and an adviser you can ask. Your saves and settings are as you left them. The older pages are under Menu, Old start page.', close: { key: 'news', title: 'Got it' } } : null,
    adjust: draft.kind === 'scenario' ? null : { title: 'Adjust the rules', note: setupRulesLine(draft, { settings, contested }), fields: draft.adjusting ? setupAdjust(draft, { settings, contested }) : [], open: draft.adjusting },
    start: { key: 'start', title: waiting?.usable ? 'New match' : 'Start match', detail: `${draft.kind === 'watch' ? 'Two teams, ' : `${name(draft.who)} `}${against}` },
    resume: waiting?.usable ? { key: 'resume', title: waiting.day === null ? 'Resume your match' : `Resume day ${waiting.day}`, detail: 'Your match goes on where you left it' } : null,
    links: [{ key: 'load', title: 'Load' }, { key: 'settings', title: 'Settings' }, { key: 'help', title: 'Help' }], menu
  };
}

/** The draft after a press on a field. Null = the field belongs to the game's settings (`set:<name>`) or is a button. */
export function setupChange(draft: SetupDraft, key: string, value: AtlasFieldValue): SetupDraft | null {
  const text = String(value), index = Number(value);
  switch (key) {
    case 'kind': return text in SETUP_MODES ? { ...draft, kind: text as SetupKind, tab: 'kind' } : draft;
    case 'who': return CHARACTERS[index] ? { ...draft, who: index, rival: draft.rival === index ? null : draft.rival } : draft;
    case 'rival': return { ...draft, rival: text === '' || !CHARACTERS[index] || index === draft.who ? null : index };
    case 'level': return SETUP_LEVELS.some(one => one.value === text) ? { ...draft, level: text as SetupLevel } : draft;
    case 'scenario': return { ...draft, scenario: text };
    case 'deal': return { ...draft, deal: text.replace(/\D/g, '').slice(0, 10) };
    case 'adjust': return { ...draft, adjusting: value === true };
    case 'tab': return { ...draft, tab: text };
    default: return null;
  }
}
/** The rules the setup can change, as they come. */
export const setupUsual = (): readonly (readonly [string, AtlasFieldValue])[] => SETUP_RULES.map(rule => [rule.key, playerSettingUsual(playerSetting(rule.key)!)]);
