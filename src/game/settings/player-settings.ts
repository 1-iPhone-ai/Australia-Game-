// <imports> written by `npm run imports`: do not edit this block
import { DEFAULT_GAME_SETTINGS } from '../data/default-settings';
import { type AtlasField, type AtlasFieldValue, type AtlasOption, type AtlasSettingsView } from '../../atlas/types';
import { atlasMany } from '../play/atlas-quotes';
import { type Known, knownText } from '../play/atlas-known';
// </imports>
// ============================================================================
// THE SETTINGS A PLAYER CAN CHANGE (V12.0)
// ============================================================================
// One list describes them: where a setting is kept, its group, what it is called, what it changes, and whether it belongs
// to the rules of a match. The settings window, the setup of a match, the search and the tests all read it. A setting is
// here when a player can say what it does; every other one stays on the older settings page.
// A rule of a match is chosen before the match and stays as it is until the match is over.
// ============================================================================

export type PlayerSettingGroup = 'match' | 'rival' | 'help' | 'display' | 'sound' | 'saves';
export const PLAYER_SETTING_GROUPS: readonly { readonly key: PlayerSettingGroup; readonly title: string; /** The full name, for somebody who does not see the others beside it. */ readonly spoken: string }[] = [
  { key: 'match', title: 'Match', spoken: 'Match' }, { key: 'rival', title: 'Rival', spoken: 'Rival' }, { key: 'help', title: 'Help', spoken: 'Help from the AI' },
  { key: 'display', title: 'Display', spoken: 'Display' }, { key: 'sound', title: 'Sound', spoken: 'Sound' }, { key: 'saves', title: 'Saves', spoken: 'Saves' }
];
export interface PlayerSetting {
  /** Where the value is kept: a name, or names joined by dots. `theme` is kept by the page itself. */
  readonly key: string;
  readonly group: PlayerSettingGroup;
  readonly label: string;
  /** What it changes. */
  readonly text?: string;
  readonly kind: 'switch' | 'segments' | 'list' | 'range';
  readonly options?: readonly AtlasOption[];
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  /** A number in words. */
  readonly shown?: (value: number) => string;
  /** Other words somebody may search for. */
  readonly words?: string;
  /** Part of a match's rules. */
  readonly rule?: true;
  /** The two values behind a switch that is kept as a word, and which other words count as on. */
  readonly pair?: { readonly on: string; readonly off: string; readonly also?: readonly string[] };
  /** Without this setting it does nothing. */
  readonly needs?: { readonly key: string; readonly why: string };
}

export const SETUP_GOALS: Readonly<Record<string, string>> = { money: 'Most money', netWorth: 'Highest net worth', regions: 'Most regions', challenges: 'Most challenge points' };
const playerActions = (n: number): string => atlasMany(n, 'action'), playerShare = (n: number): string => `${Math.round(n * 100)}%`;

export const PLAYER_SETTINGS: readonly PlayerSetting[] = [
  // ---- Match: the rules, then what stands around a match
  { key: 'contestedRules', group: 'match', rule: true, kind: 'switch', label: 'Contested Australia', text: 'One map for both of you: win sites, hold regions, get paid every night. For a match against a rival. On trial.', words: 'rules regions income influence shared trial' },
  { key: 'winCondition', group: 'match', rule: true, kind: 'list', label: 'What counts', text: 'It decides the winner after the last day.', options: Object.entries(SETUP_GOALS).map(([value, label]) => ({ value, label })), words: 'goal win victory condition objective' },
  { key: 'totalDays', group: 'match', rule: true, kind: 'range', label: 'Length', text: 'A season has seven days.', min: 10, max: 100, step: 5, shown: n => `${n - 1} days`, words: 'game match days duration short long' },
  { key: 'playerActionsPerDay', group: 'match', rule: true, kind: 'range', label: 'Your actions a day', min: 1, max: 10, step: 1, shown: playerActions, words: 'action points ap moves limit' },
  { key: 'aiActionsPerDay', group: 'match', rule: true, kind: 'range', label: 'The rival’s actions a day', min: 1, max: 10, step: 1, shown: playerActions, words: 'action points ap moves limit opponent handicap' },
  { key: 'allowActionOverride', group: 'match', rule: true, kind: 'switch', label: 'Buy more actions', text: 'Up to three a day. Each one costs money and makes the next attempts harder.', words: 'override extra action' },
  { key: 'dynamicWagerEnabled', group: 'match', rule: true, kind: 'switch', label: 'Bigger stakes', text: 'The largest stake grows with your level and with the difficulty.', words: 'wager bet limit' },
  { key: 'allowCashOut', group: 'match', rule: true, kind: 'switch', label: 'Take stakes back', text: 'Money staked on a region can be taken back.', words: 'cash out deposit withdraw' },
  { key: 'investmentsEnabled', group: 'match', rule: true, kind: 'switch', label: 'Businesses', text: 'One for sale in every region. It pays its owner every night.', words: 'investments business income property' },
  { key: 'equipmentShopEnabled', group: 'match', rule: true, kind: 'switch', label: 'Equipment', text: 'Shops in New South Wales and Victoria sell gear with lasting effects.', words: 'shop gear items' },
  { key: 'sabotageEnabled', group: 'match', rule: true, kind: 'switch', label: 'Sabotage', text: 'Both sides can pay to slow the other down.', words: 'debuff attack rival' },
  { key: 'doubleOrNothingEnabled', group: 'match', rule: true, kind: 'switch', label: 'Double or nothing', text: 'After a win you may risk the prize for twice as much.', words: 'gamble risk' },
  { key: 'advancedLoansEnabled', group: 'match', rule: true, kind: 'switch', label: 'The bank', text: 'Cheaper loans than the usual one, each taken back when its days are over.', words: 'loan credit interest borrow debt' },
  { key: 'regionalContractsEnabled', group: 'match', rule: true, kind: 'switch', label: 'Regional contracts', text: 'Regions pay for goods, cash or nights spent there.', words: 'contract deliver mission job' },
  { key: 'negotiationMode', group: 'match', rule: true, kind: 'switch', label: 'Regions by agreement', text: 'A region changes hands for a price both sides agree on, not by the larger stake.', words: 'negotiation deal offer proposal' },
  { key: 'smartSettingsProfile.aiFairness', group: 'match', rule: true, kind: 'switch', label: 'Help for whoever is behind', text: 'The side with less net worth gets 10 points better odds. More than twice the other’s net worth costs 5 points.', pair: { on: 'limited_adaptation', off: 'smarter_decisions_only', also: ['fully_adaptive'] }, words: 'comeback rubber band underdog catch up fairness handicap' },
  { key: 'experienceMode', group: 'match', rule: true, kind: 'list', label: 'The nation around you', text: 'In a Classic match, the older play page can add an economy, projects and crises.', options: [{ value: 'explorer', label: 'None' }, { value: 'nation', label: 'Nation' }, { value: 'full', label: 'Everything' }], words: 'experience mode explorer nation full economy systems' },
  { key: 'rivalryCampaignEnabled', group: 'match', kind: 'switch', label: 'Campaign', text: 'Eight matches in a row, with the results side by side. It starts from the menu of the start page.', words: 'long rivalry chapters story' },
  // ---- Rival
  { key: 'rivalTurnPace', group: 'rival', kind: 'segments', label: 'The rival’s turn', text: 'How long its moves are shown. You can always skip them.', options: [{ value: 'normal', label: 'Calm' }, { value: 'fast', label: 'Quick' }, { value: 'instant', label: 'At once' }], words: 'speed pace wait fast instant animation' },
  { key: 'opponentPersonalityEnabled', group: 'rival', kind: 'switch', label: 'It comments on the match', text: 'In a Classic match your rival now and then says how it sees the match. In contested matches it always talks.', words: 'personality voice talk lines' },
  { key: 'adaptiveAiTauntsEnabled', group: 'rival', kind: 'switch', label: 'It teases you', text: 'In a Classic match, short and cheeky lines when it feels ahead.', words: 'taunts jokes trash talk' },
  // ---- Help from the AI
  { key: 'moveCheck', group: 'help', kind: 'segments', label: 'Questions before risky moves', text: 'It asks once, with the numbers and a safer move, and never stops you.', options: [{ value: 'off', label: 'Never' }, { value: 'quiet', label: 'Real danger' }, { value: 'careful', label: 'Every cost' }], words: 'guardian warning protect safety mistakes confirm ask risk' },
  { key: 'aiCommunicationProactiveEnabled', group: 'help', kind: 'switch', label: 'A hint in the morning', text: 'In a contested match, one line on a day on which you are about to lose a region and can still keep it.', words: 'hints tips advice adviser unasked warning quiet silent proactive' },
  // ---- Display
  { key: 'accessibilitySettings.textScaleMultiplier', group: 'display', kind: 'range', label: 'Text size', min: 0.8, max: 1.5, step: 0.05, shown: playerShare, words: 'font bigger larger zoom accessibility' },
  { key: 'reducedMotion', group: 'display', kind: 'segments', label: 'Movement', text: 'Trips, dice and the turn of a day can stand still.', options: [{ value: 'system', label: 'Like this device' }, { value: 'on', label: 'Less' }, { value: 'off', label: 'Full' }], words: 'reduced motion animation accessibility' },
  { key: 'accessibilitySettings.highContrastFocusRings', group: 'display', kind: 'switch', label: 'Strong keyboard frame', text: 'A thick frame around whatever the keyboard has reached.', words: 'focus ring contrast accessibility' },
  { key: 'atlasPlayScreen', group: 'display', kind: 'switch', label: 'The Atlas', text: 'Off brings back the start and play pages of earlier versions, until V12.1.', words: 'classic old page layout map look' },
  { key: 'theme', group: 'display', kind: 'list', label: 'Colours of the older pages', options: [{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }, { value: 'retro', label: 'Retro' }, { value: 'system', label: 'Like this device' }], words: 'theme dark light mode' },
  // ---- Sound
  { key: 'soundEnabled', group: 'sound', kind: 'switch', label: 'Sound', text: 'Short sounds for wins, trips and the turn of a day.', words: 'audio effects mute' },
  { key: 'soundVolume', group: 'sound', kind: 'range', label: 'Volume', min: 0, max: 1, step: 0.05, shown: playerShare, needs: { key: 'soundEnabled', why: 'Switch the sound on first.' }, words: 'audio loud quiet' },
  // ---- Saves
  { key: 'matchRecoveryEnabled', group: 'saves', kind: 'switch', label: 'Autosave', text: 'Keeps the running match on this device, so that a closed page loses nothing.', words: 'resume recovery save continue' },
  { key: 'warnBeforeUnloadEnabled', group: 'saves', kind: 'switch', label: 'Ask before the page closes', text: 'The browser asks before a running match is closed.', words: 'reload tab warning unsaved' },
  { key: 'matchJournalEnabled', group: 'saves', kind: 'switch', label: 'Past matches', text: 'Keeps your results, your bests and the match numbers on this device, and offers a match of the day. They stand in the menu of the start page.', words: 'journal history records daily seed' },
  { key: 'dailyFixedRulesEnabled', group: 'saves', kind: 'switch', label: 'Match of the day with set rules', text: 'The same character, length, goal and rival for everybody.', needs: { key: 'matchJournalEnabled', why: 'Switch “Past matches” on first.' }, words: 'daily challenge seed' }
];
const PLAYER_SETTING_BY_KEY: ReadonlyMap<string, PlayerSetting> = new Map(PLAYER_SETTINGS.map(one => [one.key, one]));
export const playerSetting = (key: string): PlayerSetting | undefined => PLAYER_SETTING_BY_KEY.get(key);

type PlayerBag = Record<string, unknown>;
const playerBag = (value: unknown): PlayerBag => (value !== null && typeof value === 'object' && !Array.isArray(value) ? value as PlayerBag : {});
const playerAt = (settings: unknown, key: string): unknown => key.split('.').reduce<unknown>((bag, name) => playerBag(bag)[name], settings);
/** The settings with one value changed, wherever it is kept. */
export function playerSettingPut<T>(settings: T, key: string, value: unknown): T {
  const [name, ...rest] = key.split('.'), bag = settings as unknown as PlayerBag;
  return { ...bag, [name]: rest.length === 0 ? value : playerSettingPut(playerBag(bag[name]), rest.join('.'), value) } as unknown as T;
}
const playerUsualValue = (one: PlayerSetting): unknown => (one.key === 'theme' ? 'dark' : playerAt(DEFAULT_GAME_SETTINGS, one.key));
/** What the setting stands at, as its control shows it. `theme` is handed in, because the page keeps it. */
export function playerSettingValue(one: PlayerSetting, settings: unknown, theme = 'dark'): AtlasFieldValue {
  const kept = one.key === 'theme' ? theme : playerAt(settings, one.key), value = kept === undefined || kept === null ? playerUsualValue(one) : kept;
  if (one.kind === 'switch') return one.pair ? value === one.pair.on || (one.pair.also ?? []).includes(String(value)) : value === true;
  if (one.kind === 'range') return typeof value === 'number' && Number.isFinite(value) ? value : Number(playerUsualValue(one)) || 0;
  return String(value);
}
/** What is kept for a value of the control. */
export const playerSettingKept = (one: PlayerSetting, value: AtlasFieldValue): AtlasFieldValue => (one.pair ? (value === true ? one.pair.on : one.pair.off) : value);
/** The value as the game comes. */
export const playerSettingUsual = (one: PlayerSetting): AtlasFieldValue => playerSettingValue(one, DEFAULT_GAME_SETTINGS);

/** The control of a setting, as data. */
export function playerField(one: PlayerSetting, value: AtlasFieldValue, blocked?: string, key = one.key): AtlasField {
  const base = { key, label: one.label, ...(one.text ? { text: one.text } : {}), ...(blocked !== undefined ? { blocked } : {}) };
  if (one.kind === 'switch') return { ...base, kind: 'switch', on: value === true };
  if (one.kind === 'range') return { ...base, kind: 'range', value: Number(value), min: one.min ?? 0, max: one.max ?? 1, step: one.step ?? 1, shown: (one.shown ?? String)(Number(value)) };
  return { ...base, kind: one.kind, value: String(value), options: one.options ?? [] };
}

// ---- The window --------------------------------------------------------------------------------------------------------

export interface PlayerSettingsScene {
  readonly settings: unknown;
  readonly theme: string;
  /** A match is running: its rules stay as they are. */
  readonly running: boolean;
  readonly group: PlayerSettingGroup;
  readonly query: string;
  /** How many confirmations were switched off with "Don't ask again". */
  readonly quiet: number;
  /** What the Co-Pilot has learned about the player. */
  readonly known: Known | null;
}
/** Said in every row a search finds, and in groups that hold other settings as well. The group of the rules says it once, above them all. */
const PLAYER_RULE_FIXED = 'Part of this match. Choose it in the setup of the next one.';
/** Settings whose name, text or words hold every word of the question. */
const playerWords = (text: string): string[] => text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(word => word !== '');
export function playerSettingsFound(query: string): readonly PlayerSetting[] {
  const words = playerWords(query);
  if (words.length === 0) return [];
  const text = (one: PlayerSetting): string => [one.label, one.text ?? '', one.words ?? '', PLAYER_SETTING_GROUPS.find(group => group.key === one.group)!.spoken, ...(one.options ?? []).map(option => option.label)].join(' ').toLowerCase();
  const inName = (one: PlayerSetting): boolean => words.every(word => one.label.toLowerCase().includes(word));
  return PLAYER_SETTINGS.filter(one => { const all = text(one); return words.every(word => all.includes(word)); }).sort((a, b) => Number(inName(b)) - Number(inName(a)));
}
export function playerSettingsView({ settings, theme, running, group, query, quiet, known }: PlayerSettingsScene): AtlasSettingsView {
  const field = (one: PlayerSetting): AtlasField => {
    const needs = one.needs && playerSettingValue(playerSetting(one.needs.key)!, settings, theme) !== true ? one.needs.why : undefined;
    return playerField(one, playerSettingValue(one, settings, theme), one.rule && running ? (group === 'match' && query.trim() === '' ? '' : PLAYER_RULE_FIXED) : needs);
  };
  const asking = query.trim() !== '', found = asking ? playerSettingsFound(query) : [], wanted = playerWords(query), title = (key: PlayerSettingGroup): string => PLAYER_SETTING_GROUPS.find(one => one.key === key)!.spoken;
  const again: AtlasField = { kind: 'press', key: 'ask-again', label: 'Questions you switched off', text: quiet === 0 ? 'None: the game asks wherever it can.' : `You switched ${atlasMany(quiet, 'question')} off.`, title: 'Ask me again', ...(quiet === 0 ? { blocked: '' } : {}) };
  const learned: AtlasField = { kind: 'press', key: 'forget-me', label: 'What the Co-Pilot knows about you', text: knownText(known), title: 'Forget it', ...(known ? {} : { blocked: '' }) };
  // These two are no settings but buttons beside them. The search finds them all the same.
  const beside = !asking ? [again, learned] : [[again, 'do not ask again confirmation confirm before a move'], [learned, 'co pilot copilot habits style memory learned privacy data delete assistants']].filter(([one, more]) => wanted.length > 0 && wanted.every(word => `${(one as AtlasField).label} ${more as string}`.toLowerCase().includes(word))).map(([one]) => one as AtlasField);
  const sections = asking
    ? PLAYER_SETTING_GROUPS.map(one => ({ key: one.key, title: title(one.key), fields: [...found.filter(two => two.group === one.key).map(field), ...(one.key === 'help' ? beside : [])] })).filter(section => section.fields.length > 0)
    : [{ key: group, title: '', fields: [...PLAYER_SETTINGS.filter(one => one.group === group).map(field), ...(group === 'help' ? beside : [])] }];
  return {
    title: 'Settings', query, hint: 'Search the settings', groups: PLAYER_SETTING_GROUPS.map(one => ({ key: one.key, title: one.title, spoken: one.spoken })), open: group, sections,
    note: asking ? (found.length + beside.length === 0 ? 'Nothing here goes by that name. The older settings page has hundreds more.' : atlasMany(found.length + beside.length, 'setting')) : group === 'match' ? (running ? 'The rules of this match stay as they are until it is over. You choose those of the next one at its setup.' : 'These rules count for the next match. The setup offers the same ones.') : '',
    actions: [{ key: 'older', title: asking ? 'Search the older settings' : 'All older settings' }, { key: 'usual', title: 'Back to the usual' }]
  };
}
