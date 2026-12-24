// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { KEYBOARD_SHORTCUTS } from '../../../src/game/data/regions-challenges-goods';
import { createDefaultGameSettings, DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { captureRngState, sanitizeGameSettings, SMART_CONTROLLABLE_SETTINGS_REGISTRY } from '../../../src/game/core/helpers';
import { type GameSettingsState, type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { gameStateReducer } from '../../../src/game/rules/actions-and-reducer';
import { initialGameState } from '../../../src/game/rival/decision-systems';
import { SETTINGS_HUB_SECTION_INDEX } from '../../../src/game/assistants/guardian';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { LEARNING_MODE_OPTIONS, resolveLearningMode, sanitizeLearningState } from '../../../src/game/screens/guided-learning';
import { createV95SaveFixture, V95_EXISTING_SUITES, V95_MATCH_SCOPED_SETTING_KEYS, V95_PROFILE_SCOPED_SETTING_KEYS, validateSaveDataCore } from '../../../src/game/saves/stability-and-release-checks';
import { V99_SETTINGS_HUB_SECTION_TITLE } from '../../../src/game/data/foundations-v99';
import { V99_PERSISTED_PROFILE_SETTING_KEYS } from '../../../src/game/saves/session-safety';
import { V99_INERT_SETTINGS, V99AskAgainRow, V99NoEffectChip } from '../../../src/game/screens/play-screen-v99';
import { V100_SETTINGS_HUB_SECTION_TITLE } from '../../../src/game/data/foundations-v100';
import { V101_RULES_VERSION, V101_SETTINGS_HUB_SECTION_TITLE, v101RulesVersionForNewMatch } from '../../../src/game/data/foundations-v101';
import { V101_RULE_LOCK_REASON, V101RuleLockNote } from '../../../src/game/rules/match-rules-and-endings';
import { V101TextScaleControl } from '../../../src/game/screens/play-screen-v101';
import { V101_INERT_SETTINGS } from '../../../src/game/screens/settings-truth';
import { V110_FIND_LABEL, V110_FIND_SECTION_ID } from '../../../src/game/data/foundations-v110';
import {
  buildV110FindIndex, V110_BALANCE_LAB_SECTION, V110_FIND_KIND_LABELS, V110_SETTING_VERDICTS, v110FindSearch, v110KeyWords, v110Normalize,
  v110SettingLabels,
} from '../../../src/game/screens/find-anything';
import {
  isV113GroupId, isV113PseudoId, V113_DISSOLVED_SECTIONS, V113_ESSENTIALS, V113_GROUP_IDS, V113_GROUPS, V113_HOME_KEYS, V113_LABEL, V113_MOVED_BLOCKS,
  V113_READONLY_INACTIVE, V113_ROWS, V113_SECTION_GROUP, V113_SECTION_ID, V113_TEAMS_MASTER_KEY, V113_TEAMS_SOLO_SECTIONS, V113_THEMES, v113ActiveGroup,
  V113Block, v113BuildView, V113Choice, type V113Classes, v113CreateHub, type V113Deps, V113EssentialsPage, type V113EssentialsProps, v113FlipRow,
  v113FormatValue, v113GroupForNav, type V113GroupId, v113GroupKeyCounts, v113GroupMeta, V113GroupNav, v113GroupOfHome, v113GroupOfKey, v113HomeOf,
  v113Inactive, v113InactiveKeys, v113LayersOn, V113LayoutSettingsBody, v113LearningModeSettings, v113PresetOnlyKeys, V113PresetOnlyList, V113Row,
  v113SettingsLayers, v113TeamsOpen, v113ToggleState, type V113View, type V113ViewInput, v113WriteRow, type V113Writers,
} from '../../../src/game/screens/settings-layers';
import {
  V113_FIND_HELP_KEY, V113_GROUP_TAB, V113_SETTING_LABELS, v113EssentialEntries, v113FixAcronyms, v113HelpShortcuts, v113LayeredEntry, v113ScoreEntry,
  v113SettingLabel, v113SynonymTargets,
} from '../../../src/game/screens/find-anything-words';
import { V116_SECTION_ID } from '../../../src/game/screens/switch-over';
import { V101FX_OLD_SAVES, v101fxPlayDays } from '../data/foundations-v101';
import { V101_SUITE_MANIFEST, v101CheckSuiteManifest } from '../core/engine-integrity';
import { V110_MAP_SECTION_IDS, V110_MAP_SETTING_KEYS } from './find-anything';
import { GUARDIAN_PRESENTATION_KEYS_V113, isV113SettingKeyName } from './settings-layers';
// </imports>
export const V113_SUITE_IDS: readonly string[] = ['v113sl'];

/** Fingerprints of V10.1 (taken from the V10.1 file before UX-3): the defaults of its 599 settings and its profile and match scope lists. */
export const V113_V101_FINGERPRINTS = { defaults: 'dcb4ea4a', profile: 'd3c29432', profileCount: 62, match: '71084305', matchCount: 36 } as const;

/** V11.1: the Co-Pilot's moves are a message type of their own. Its two entries in the message settings (shown, gone after 5 s) are the only change to V10.1's defaults. */
const V111_NEW_DEFAULTS = /,"copilot":(?:5|true)/g;

export function v113Fingerprint(text: string): string {
  text = text.replace(V111_NEW_DEFAULTS, '');
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}

/** An element of a tree built from plain elements, with this section's own hook-free components drawn out (no renderer needed). */
export interface V113TreeNode { type: string; props: Record<string, unknown> }

const V113_DRAWN_OUT: ReadonlyArray<unknown> = [V113Block, V113Choice, V113Row, V113PresetOnlyList, V113EssentialsPage, V113GroupNav, V113LayoutSettingsBody];

const V113_NAMED: ReadonlyArray<[unknown, string]> = [[V101TextScaleControl, 'V101TextScaleControl'], [V101RuleLockNote, 'V101RuleLockNote'], [V99NoEffectChip, 'V99NoEffectChip'], [V99AskAgainRow, 'V99AskAgainRow']];

export function v113Tree(node: React.ReactNode, out: V113TreeNode[] = []): V113TreeNode[] {
  if (node === null || node === undefined || typeof node === 'boolean' || typeof node === 'string' || typeof node === 'number') return out;
  if (Array.isArray(node)) { node.forEach(child => v113Tree(child as React.ReactNode, out)); return out; }
  if (!React.isValidElement(node)) return out;
  const props = (node.props || {}) as Record<string, unknown>;
  const t: unknown = node.type;
  if (typeof t === 'function' && V113_DRAWN_OUT.includes(t)) { v113Tree((t as (p: Record<string, unknown>) => React.ReactNode)(props), out); return out; }
  if (t === React.Fragment) { v113Tree(props.children as React.ReactNode, out); return out; }
  const named = V113_NAMED.find(([fn]) => fn === t);
  out.push({ type: typeof t === 'string' ? t : named ? named[1] : 'component', props });
  v113Tree(props.children as React.ReactNode, out);
  return out;
}

/** Writers that only record what was asked of them (the tests check that each control calls the game's own setter). */
export function v113RecordingWriters(log: string[], state?: { settings: GameSettingsState }): V113Writers {
  const apply = (patch: (prev: GameSettingsState) => GameSettingsState) => { if (state) state.settings = patch(state.settings); };
  return {
    tracked: (title, patch) => { log.push(`tracked:${title}`); apply(patch); },
    set: (key, value, label, section) => { log.push(`set:${key}=${JSON.stringify(value)}|${label}|${section}`); if (state) state.settings = { ...state.settings, ...({ [key]: value } as unknown as Partial<GameSettingsState>) }; },
    raw: patch => { log.push('raw'); apply(patch); },
    simple: (key, value) => log.push(`simple:${key}=${JSON.stringify(value)}`),
    difficulty: value => log.push(`difficulty:${value}`),
    learningMode: mode => log.push(`learn:${mode}`),
    theme: theme => log.push(`theme:${theme}`),
    textScale: value => log.push(`textScale:${value}`),
    open: patch => log.push(`open:${JSON.stringify(patch)}`),
    resetAskAgain: () => log.push('resetAskAgain'),
  };
}

const V113_TEST_CLASSES: V113Classes = { card: 'card', border: 'border', select: 'select', buttonSecondary: 'secondary', success: 'success', button: 'button' };

type V113Handler = (arg?: unknown) => void;

export const v113Fire = (node: V113TreeNode | undefined, prop: 'onChange' | 'onClick', arg?: unknown): boolean => {
  const fn = node ? node.props[prop] : undefined;
  if (typeof fn !== 'function') return false;
  (fn as V113Handler)(arg);
  return true;
};


export function runV113SettingsLayersSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  // A check that could not run returns a text starting with SKIPPED: it is reported as skipped (passed: false, skipped: true), never as a pass.
  const check = (id: string, name: string, fn: () => true | string) => {
    try {
      const r = fn();
      if (r !== true && /^SKIPPED\b/.test(r)) results.push({ id, name, passed: false, skipped: true, detail: r });
      else results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) });
    } catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const json = (v: unknown) => JSON.stringify(v);
  const keys = Object.keys(DEFAULT_GAME_SETTINGS);
  const sectionIds = [...SETTINGS_HUB_SECTION_INDEX.map(s => s.id), V110_BALANCE_LAB_SECTION.id];
  const on = (over: Partial<GameSettingsState> = {}): GameSettingsState => ({ ...createDefaultGameSettings(), settingsLayersEnabled: true, ...over });
  const view = (over: Partial<V113ViewInput> = {}): V113View => v113BuildView({ group: 'match', showInactive: false, teamsOpen: true, searchMatchedIds: null, ...over });
  const deps = (settings: GameSettingsState, over: Partial<V113Deps> = {}, log: string[] = []): V113Deps => ({
    settings, ui: { settingsActiveTab: 'home' }, teamMode: false, difficulty: 'medium', difficultyLocked: false, learning: 'guided', theme: 'dark',
    w: v113RecordingWriters(log), cls: V113_TEST_CLASSES, updateUiState: patch => log.push(`ui:${json(patch)}`), askAgainPrefs: null, disabledClassName: 'disabled', ...over,
  });
  const index = buildV110FindIndex();
  const byId = new Map(index.map(entry => [entry.id, entry]));
  const top = (q: string, n: number) => v110FindSearch(index, q, n).map(h => h.entry.id);

  // ---- 1. The switch ------------------------------------------------------------------------------------------------------------------------
  check('v113sl_01_switch_defaults_off', 'The layered Settings is on by default since UX-6 (it was off), only a real boolean changes it, and it is read with === true' /* V11.0 (SECTION 20BU): UX-6 */, () => {
    const d = createDefaultGameSettings();
    const junk = sanitizeGameSettings({ ...d, settingsLayersEnabled: 'yes' } as unknown as Partial<GameSettingsState>);
    const one = sanitizeGameSettings({ ...d, settingsLayersEnabled: 1 } as unknown as Partial<GameSettingsState>);
    const yes = sanitizeGameSettings({ ...d, settingsLayersEnabled: true });
    return (DEFAULT_GAME_SETTINGS.settingsLayersEnabled === true /* V11.0 (SECTION 20BU): UX-6 */ && d.settingsLayersEnabled === true && junk.settingsLayersEnabled === true && one.settingsLayersEnabled === true
      && yes.settingsLayersEnabled === true && v113LayersOn(d) && !v113LayersOn({ ...d, settingsLayersEnabled: false }) && !v113LayersOn({ settingsLayersEnabled: 'true' }) && !v113LayersOn(null) && v113LayersOn({ settingsLayersEnabled: true })) || json({ junk: junk.settingsLayersEnabled, one: one.settingsLayersEnabled });
  });
  check('v113sl_02_switch_is_a_profile_setting', 'It is a profile setting (remembered between visits, never written into or read back from a save), filed under Interface & Accessibility, and the catalog describes it', () => {
    const save: SaveGameData = JSON.parse(json(createV95SaveFixture()));
    (save.gameSettings as unknown as Record<string, unknown>).settingsLayersEnabled = true;
    const restored = validateSaveDataCore(save).gameSettings as unknown as Record<string, unknown>;
    const sections = SETTINGS_HUB_SECTION_INDEX.filter(s => (s.fieldKeys as readonly string[]).includes('settingsLayersEnabled'));
    const catalog = SMART_CONTROLLABLE_SETTINGS_REGISTRY.find(row => row.key === 'settingsLayersEnabled');
    return (V95_PROFILE_SCOPED_SETTING_KEYS.includes('settingsLayersEnabled') && !(V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes('settingsLayersEnabled')
      && V99_PERSISTED_PROFILE_SETTING_KEYS.includes('settingsLayersEnabled') && !('settingsLayersEnabled' in restored) && sections.length === 1 && sections[0].id === V113_SECTION_ID
      && sections[0].tab === 'interfaceAcc' && !/v\d|new in/i.test(sections[0].title) && Boolean(catalog) && catalog!.label === V113_LABEL && catalog!.defaultValue === true /* V11.0 (SECTION 20BU): UX-6 */ && isV113SettingKeyName('settingsLayersEnabled'))
      || json({ restored: restored.settingsLayersEnabled, sections: sections.map(s => s.id), catalog: Boolean(catalog) });
  });
  check('v113sl_03_suite_registered', 'v113sl is registered once, quick tier, right after v110fa, and the suite manifest is whole', () => {
    const spec = V95_EXISTING_SUITES.filter(s => s.id === 'v113sl');
    const ids = V95_EXISTING_SUITES.map(s => s.id);
    const problems = v101CheckSuiteManifest(V95_EXISTING_SUITES);
    return (spec.length === 1 && spec[0].tier === 'quick' && spec[0].label.startsWith('V11.0 ') && ids.indexOf('v113sl') === ids.indexOf('v110fa') + 1 && json(V113_SUITE_IDS) === json(['v113sl'])
      && V101_SUITE_MANIFEST.some(([fn, where]) => fn === 'runV113SettingsLayersSelfTests' && where === 'v113sl') && problems.length === 0) || json({ spec: spec.length, problems });
  });
  check('v113sl_04_off_is_ux2', 'Off, nothing changes: no hub, no group bar, every Find Anything result is the very same object, and Help gets the very same shortcut list', () => {
    const off: GameSettingsState = { ...createDefaultGameSettings(), settingsLayersEnabled: false, findAnythingEnabled: false }; // V11.0 (SECTION 20BU): off is an explicit false now (both switches are on by default); Find Anything off as in UX-2, for Help's list
    const layers = v113SettingsLayers(deps(off));
    const same = index.every(entry => v113LayeredEntry(entry, off) === entry);
    return (!layers.on && layers.hub(null) === null && layers.hub(new Set(['gameplay.core'])) === null && same && v113HelpShortcuts(off) === KEYBOARD_SHORTCUTS) || json({ on: layers.on, same });
  });
  check('v113sl_05_keys_defaults_scopes_kept', 'Every setting keeps its key, default and scope: V10.1\'s 599 defaults and its profile and match lists are unchanged, and the only new keys are the V11.0 switches', () => { // V11.0 (SECTION 20BP): three now
    const mapKeys = V110_MAP_SETTING_KEYS.slice().sort();
    const now = DEFAULT_GAME_SETTINGS as unknown as Record<string, unknown>, defaults = v113Fingerprint(json(mapKeys.map(k => [k, k === 'matchRecoveryEnabled' ? now[k] !== true : now[k]]))); // V11.3: the autosave is on by default, the one changed default
    const fresh = ['atlasPlayScreen' /* V11.3 */, 'classicLayoutV101', 'contestedRules' /* V11.5 */, 'dockedPanelEnabled', 'findAnythingEnabled', 'moveCheck' /* V12.0 */, 'settingsLayersEnabled', 'whatsInTheGameEnabled']; // V11.0 (SECTION 20BU): + the classic switch; // V11.0 (SECTION 20BP): + What's in the game. V11.0 (SECTION 20BR): + the side panel
    const profile = V95_PROFILE_SCOPED_SETTING_KEYS.filter(k => !fresh.includes(k)).slice().sort();
    const match = (V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).filter(k => !fresh.includes(k)).slice().sort();
    const extra = keys.filter(k => !V110_MAP_SETTING_KEYS.includes(k));
    const f = V113_V101_FINGERPRINTS;
    return (defaults === f.defaults && v113Fingerprint(json(profile)) === f.profile && profile.length === f.profileCount && v113Fingerprint(json(match)) === f.match && match.length === f.matchCount
      && json(extra.slice().sort()) === json(fresh) && keys.length === 607 /* V11.5: + the contested rules; V12.0: + the safety check */ /* V11.0 (SECTION 20BU): UX-6 */ /* V11.0 (SECTION 20BP): 601 + What's in the game. V11.0 (SECTION 20BR): + the side panel */) || json({ defaults, profile: v113Fingerprint(json(profile)), match: v113Fingerprint(json(match)), extra });
  });

  // ---- 2. The map, walked ---------------------------------------------------------------------------------------------------------------------
  check('v113sl_06_walk_every_setting_one_home', 'Walk: each of the 607 settings has exactly one home, every home is a real section or a layered block, and no home names an unknown key', () => { // V11.0 (SECTION 20BP): + What's in the game's switch. V11.0 (SECTION 20BR): the count in the name follows the side panel. V11.0 (SECTION 20BU): + the classic switch (604)
    const seen = new Map<string, string[]>();
    Object.entries(V113_HOME_KEYS).forEach(([home, ks]) => ks.forEach(k => seen.set(k, [...(seen.get(k) || []), home])));
    const twice = [...seen.entries()].filter(([, homes]) => homes.length !== 1).map(([k]) => k);
    const missing = keys.filter(k => !seen.has(k));
    const unknown = [...seen.keys()].filter(k => !keys.includes(k));
    const badHomes = Object.keys(V113_HOME_KEYS).filter(home => !isV113PseudoId(home) && !sectionIds.includes(home));
    return (twice.length === 0 && missing.length === 0 && unknown.length === 0 && badHomes.length === 0 && seen.size === 607 /* V11.5: + the contested rules; V12.0: + the safety check */ /* V11.0 (SECTION 20BU): UX-6 */ /* V11.0 (SECTION 20BP): + whatsInTheGameEnabled. V11.0 (SECTION 20BR): + dockedPanelEnabled */) || json({ twice, missing, unknown, badHomes });
  });
  check('v113sl_07_walk_every_section_grouped', 'Walk: all 94 sections (the map\'s 87 — 86 indexed and the Balance Lab — and the seven added since V11.0) belong to one of the six groups', () => {
    const missing = sectionIds.filter(id => !isV113GroupId(V113_SECTION_GROUP[id]));
    const stale = Object.keys(V113_SECTION_GROUP).filter(id => !sectionIds.includes(id));
    const mapped = [...V110_MAP_SECTION_IDS, V110_FIND_SECTION_ID, V113_SECTION_ID, V116_SECTION_ID /* V11.0 (SECTION 20BU): UX-6 */].every(id => isV113GroupId(V113_SECTION_GROUP[id]));
    return (missing.length === 0 && stale.length === 0 && mapped && Object.keys(V113_SECTION_GROUP).length === 94 /* V11.3: + the Atlas's section; V11.5: + the contested rules' */ /* V11.0 (SECTION 20BU): UX-6 */ /* V11.0 (SECTION 20BP): + What's in the game's section. V11.0 (SECTION 20BR): + the side panel's */ && V110_MAP_SECTION_IDS.length === 87) || json({ missing, stale });
  });
  check('v113sl_08_group_counts', 'The five goal groups hold the map\'s counts: Match & rules 100 (+ the contested rules since V11.5), Your rival 104, Teams & automation 251, Help, screen & sound 62 (+ the new switch), Records & tools 61 (+ deterministicRngActive); Essentials 15 (+ the classic switch since UX-6)' /* V11.0 (SECTION 20BU): UX-6 */, () => {
    const counts = v113GroupKeyCounts();
    const internal = (V113_HOME_KEYS['v113.internal'] || []).length;
    return (json(counts) === json({ essentials: 16 /* V11.0 (SECTION 20BU): + the classic switch */, match: 101 /* V11.5: + the contested rules */, rival: 101, teams: 251, help: 67 /* V11.3: + the Atlas switch; V12.0: + the safety check */, tools: 65 }) /* V11.0 (SECTION 20BR): + the side panel (Help) */ /* V11.0 (SECTION 20BP, 20BQ): + What's in the game (Help); the Balance Lab's three settings moved from Your rival to Records & tools */ && internal === 6 && v113HomeOf('deterministicRngActive') === 'advancedSystems.replaySafety'
      && v113HomeOf('settingsLayersEnabled') === V113_SECTION_ID) || json({ counts, internal });
  });
  check('v113sl_09_walk_single_homes_named_by_the_map', 'The misfiled 18 (§11.4) live where their control is or get a row there; the version switches are filed by goal; nothing keeps a second home', () => {
    const want: Record<string, string> = {
      directiveBudgetEnabled: 'teamModeAi.overseer', directivesPerTurn: 'teamModeAi.overseer', directiveEscalationCost: 'teamModeAi.overseer', preserveReplayDeterminism: 'autoMode.advanced',
      aiEffectivenessScorecardEnabled: 'ai.settings', aiEffectivenessTrackCompliance: 'ai.settings', commandCenterSettings: 'aiTeams.coPilot', ledgerDiagnosticsEnabled: 'advancedSystems.gameActivityLedger',
      ledgerPruneRetentionLimit: 'advancedSystems.gameActivityLedger', ledgerAutoPruneEnabled: 'advancedSystems.gameActivityLedger', ledgerExportCompressionEnabled: 'advancedSystems.gameActivityLedger',
      rivalRecapEnabled: 'v113.rivalExtras', rivalRacesEnabled: 'v113.rivalExtras', dailyFixedRulesEnabled: 'v113.dailyJournal', matchJournalEnabled: 'v113.dailyJournal', turnDigestEnabled: 'v113.turnSummaries',
      classicRulesV100: 'v113.classicRules', classicRivalV99: 'v113.classicRival', matchRecoveryEnabled: 'v113.essentials', rivalTurnPace: 'v113.essentials', teamIntelligenceOsEnabled: 'v113.teamOs',
    };
    GUARDIAN_PRESENTATION_KEYS_V113.forEach(k => { want[k] = 'aiTeams.coPilot'; });
    const wrong = Object.entries(want).filter(([k, home]) => v113HomeOf(k) !== home).map(([k]) => `${k} -> ${v113HomeOf(k)}`);
    const rowless = V113_ROWS.filter(row => v113HomeOf(row.key) !== row.home).map(row => row.key);
    return (wrong.length === 0 && rowless.length === 0 && Object.keys(want).length === 28) || json({ wrong, rowless });
  });

  // ---- 3. Essentials -------------------------------------------------------------------------------------------------------------------------
  const essentialsTree = (over: Partial<V113EssentialsProps> = {}, log: string[] = []) => v113Tree(V113EssentialsPage({ settings: on(), difficulty: 'medium', difficultyLocked: false, theme: 'dark', learning: 'guided', w: v113RecordingWriters(log), cls: V113_TEST_CLASSES, ...over }));
  const byTestId = (tree: V113TreeNode[], id: string) => tree.find(n => n.props['data-testid'] === id);
  check('v113sl_10_essentials_twelve', 'Essentials has the 12 choices of the brief, in its order, each drawn with its own anchor', () => {
    const titles = V113_ESSENTIALS.map(e => e.title);
    const tree = essentialsTree();
    const drawn = V113_ESSENTIALS.filter(e => tree.some(n => n.props['data-setting-key'] === `v113-essential-${e.id}`)).length;
    return (json(titles) === json(['Experience', 'How to win', 'Game length', 'Actions per day', 'Rival difficulty', 'Keep my match safe', 'How much help', 'Rival turn speed', 'Look', 'Text size', 'Motion', 'Sound']) && drawn === 12) || json({ titles, drawn });
  });
  check('v113sl_11_essentials_write_through_the_games_calls', 'Each Essentials control writes through the call the game already uses (the Simple view\'s handler, the difficulty action, the Learn tab, the theme, Text size)', () => {
    const log: string[] = [];
    const tree = essentialsTree({}, log);
    const fire = (key: string, prop: 'onChange' | 'onClick', arg?: unknown) => v113Fire(byTestId(tree, `v113-essential-input-${key}`), prop, arg);
    const ok = [fire('experienceMode', 'onChange', { target: { value: 'nation' } }), fire('winCondition', 'onChange', { target: { value: 'regions' } }), fire('totalDays', 'onChange', { target: { value: '45' } }),
      fire('actionLimitsEnabled', 'onClick'), fire('aiDifficulty', 'onChange', { target: { value: 'hard' } }), fire('matchRecoveryEnabled', 'onClick'), fire('warnBeforeUnloadEnabled', 'onClick'),
      fire('guidedFirstRunEnabled', 'onClick'), fire('rivalTurnPace', 'onChange', { target: { value: 'fast' } }), fire('visualMode', 'onChange', { target: { value: 'classic' } }),
      fire('reducedMotion', 'onChange', { target: { value: 'on' } }), fire('soundEnabled', 'onClick'), fire('soundVolume', 'onChange', { target: { value: '0.4' } })];
    tree.filter(n => n.props.role === 'radio').forEach(n => v113Fire(n, 'onClick'));
    v113Fire(tree.find(n => n.type === 'V101TextScaleControl'), 'onChange', 1.25);
    const d = DEFAULT_GAME_SETTINGS;
    const want = ['simple:experienceMode="nation"', 'simple:winCondition="regions"', 'simple:totalDays=45', `simple:actionLimitsEnabled=${d.actionLimitsEnabled !== true}`, 'difficulty:hard', `simple:matchRecoveryEnabled=${d.matchRecoveryEnabled !== true}`,
      `simple:warnBeforeUnloadEnabled=${d.warnBeforeUnloadEnabled !== true}`, `simple:guidedFirstRunEnabled=${d.guidedFirstRunEnabled === false}`, 'simple:rivalTurnPace="fast"', 'simple:visualMode="classic"', 'simple:reducedMotion="on"', `simple:soundEnabled=${d.soundEnabled === false}`,
      'simple:soundVolume=0.4', ...LEARNING_MODE_OPTIONS.map(o => `learn:${o.id}`), ...V113_THEMES.map(t => `theme:${t}`), 'textScale:1.25'];
    const missing = want.filter(w => !log.includes(w));
    return (ok.every(Boolean) && missing.length === 0 && !log.some(l => l.startsWith('tracked:') || l.startsWith('set:') || l === 'raw')) || json({ ok, missing, log });
  });
  check('v113sl_12_difficulty_is_match_state', 'Rival difficulty shows and writes the match\'s difficulty (SET_AI_DIFFICULTY), never the unused aiDifficulty key; a running V10.1 match locks it and says the change waits for the next match', () => {
    const tree = essentialsTree({ settings: on({ aiDifficulty: 'easy' } as Partial<GameSettingsState>), difficulty: 'expert' });
    const select = byTestId(tree, 'v113-essential-input-aiDifficulty');
    const locked = essentialsTree({ difficultyLocked: true });
    const lockedSelect = byTestId(locked, 'v113-essential-input-aiDifficulty');
    const note = byTestId(locked, 'v113-difficulty-locked');
    const free = gameStateReducer({ ...initialGameState, aiDifficulty: 'medium' }, { type: 'SET_AI_DIFFICULTY', payload: 'hard' });
    const essentialsKeys = V113_ESSENTIALS.find(e => e.id === 'rival_difficulty')!.keys;
    const noteText = note ? (Array.isArray(note.props.children) ? (note.props.children as unknown[]).join('') : String(note.props.children ?? '')) : '';
    return (select?.props.value === 'expert' && select?.props.disabled === false && lockedSelect?.props.disabled === true && noteText.includes(V101_RULE_LOCK_REASON)
      && /next match/.test(V101_RULE_LOCK_REASON) && free.aiDifficulty === 'hard' && !essentialsKeys.includes('aiDifficulty') && v113HomeOf('aiDifficulty') === 'v113.internal') || json({ value: select?.props.value, locked: lockedSelect?.props.disabled, note: Boolean(note) });
  });
  check('v113sl_13_look_has_the_theme', 'Look includes the theme, which lives in the profile record (the theme switch), not in a settings key; the four themes are the hub\'s own', () => {
    const tree = essentialsTree({ theme: 'retro' });
    const radios = tree.filter(n => n.props.role === 'radio' && n.props['aria-checked'] === true);
    return (!('theme' in DEFAULT_GAME_SETTINGS) && json(V113_THEMES) === json(['dark', 'light', 'retro', 'system']) && V113_ESSENTIALS.find(e => e.id === 'look')!.keys.includes('(profile) theme')
      && radios.some(n => String(n.props.children) === 'retro')) || json(radios.map(n => n.props.children));
  });
  check('v113sl_14_learn_mode_is_one_function', 'How much help and the Learn tab write the same thing: off clears onboarding only; a mode sets the guidance and starts a pending welcome', () => {
    const prev: GameSettingsState = { ...createDefaultGameSettings(), playerIntentOnboardingEnabled: true };
    const off = v113LearningModeSettings(prev, 'off', 3);
    const guided = v113LearningModeSettings(prev, 'guided', 3);
    const changedByOff = Object.keys(off).filter(k => json((off as unknown as Record<string, unknown>)[k]) !== json((prev as unknown as Record<string, unknown>)[k]));
    return (json(changedByOff) === json(['playerIntentOnboardingEnabled']) && off.playerIntentOnboardingEnabled === false && guided.playerIntentOnboardingEnabled === true
      && resolveLearningMode(guided, sanitizeLearningState(guided.guidedLearning)) === 'guided' && resolveLearningMode(off, null) === 'off') || json({ changedByOff, mode: resolveLearningMode(guided, null) });
  });

  // ---- 4. Groups, gates, inactive, presets ---------------------------------------------------------------------------------------------------
  check('v113sl_15_five_groups_bar', 'Five goal groups and Essentials replace the 11 tabs: a tab bar of six, one selected, with Show inactive and the way back to the classic tabs', () => {
    const tree = v113Tree(V113GroupNav({ active: 'rival', searching: false, showInactive: false, inactiveCount: 21, onGroup: () => undefined, onShowInactive: () => undefined, onClassic: () => undefined, cls: V113_TEST_CLASSES }));
    const tabs = tree.filter(n => n.props.role === 'tab');
    const selected = tabs.filter(n => n.props['aria-selected'] === true).map(n => n.props['data-testid']);
    return (json(V113_GROUP_IDS) === json(['essentials', 'match', 'rival', 'teams', 'help', 'tools']) && tabs.length === 6 && json(selected) === json(['v113-group-rival'])
      && Boolean(byTestId(tree, 'v113-show-inactive')) && Boolean(byTestId(tree, 'v113-classic-layout')) && json(V113_GROUPS.slice(1).map(g => g.label)) === json(['Match & rules', 'Your rival', 'Teams & automation', 'Help, screen & sound', 'Records & tools'])) || json({ tabs: tabs.length, selected });
  });
  check('v113sl_16_sections_follow_their_group', 'A group shows exactly its own sections; the eight dissolved sections never show (UX-6 adds one for the classic switch); a section the map does not know shows under Records & tools', () => { // V11.0 (SECTION 20BU): eight dissolved sections (+ the classic switch's)
    const wrong: string[] = [];
    V113_GROUP_IDS.forEach(g => {
      const v = view({ group: g });
      sectionIds.forEach(id => {
        const want = !V113_DISSOLVED_SECTIONS.includes(id) && V113_SECTION_GROUP[id] === g;
        if (v.sectionVisible(id) !== want) wrong.push(`${g}:${id}`);
      });
    });
    return (wrong.length === 0 && view({ group: 'tools' }).sectionVisible('someFuture.section') && !view({ group: 'match' }).sectionVisible('someFuture.section') && V113_DISSOLVED_SECTIONS.length === 8 /* V11.0 (SECTION 20BU): UX-6 */) || wrong.slice(0, 12).join(', ');
  });
  check('v113sl_17_teams_gate_closed', 'Until Team Mode or the master switch is on, Teams & automation shows the master switch and the three solo automation sections only (24 settings); the other 227 wait', () => {
    const v = view({ group: 'teams', teamsOpen: false });
    const shown = sectionIds.filter(id => v.sectionVisible(id)).sort();
    const soloKeys = V113_TEAMS_SOLO_SECTIONS.reduce((n, id) => n + (V113_HOME_KEYS[id] || []).length, 0);
    const waiting = Object.entries(V113_HOME_KEYS).filter(([home]) => v113GroupOfHome(home) === 'teams' && !V113_TEAMS_SOLO_SECTIONS.includes(home)).reduce((n, [, ks]) => n + ks.length, 0);
    return (json(shown) === json(V113_TEAMS_SOLO_SECTIONS.slice().sort()) && v.pseudoVisible('v113.teamsGate') && !v.pseudoVisible('v113.teamOs') && soloKeys === 24 && waiting === 227
      && v113HomeOf(V113_TEAMS_MASTER_KEY) === 'teamModeAi.competitiveAi') || json({ shown, soloKeys, waiting });
  });
  check('v113sl_18_teams_gate_opens', 'A Team Mode match or teamCompetitiveAiEnabled (a real true) opens every team section and the Team Intelligence OS; the gate card goes away', () => {
    const open = view({ group: 'teams', teamsOpen: true });
    const teamSections = sectionIds.filter(id => V113_SECTION_GROUP[id] === 'teams');
    return (v113TeamsOpen({ teamCompetitiveAiEnabled: true }, false) && v113TeamsOpen({}, true) && !v113TeamsOpen({ teamCompetitiveAiEnabled: 'true' }, false) && !v113TeamsOpen(null, false)
      && teamSections.every(id => open.sectionVisible(id)) && open.pseudoVisible('v113.teamOs') && !open.pseudoVisible('v113.teamsGate') && teamSections.length === 27) || json(teamSections.filter(id => !open.sectionVisible(id)));
  });
  check('v113sl_19_inactive_behind_show_inactive', 'The 21 no-effect settings and deterministicRngActive (nothing reads it) are drawn only with Show inactive on, wherever they are drawn', () => {
    const inert = [...V99_INERT_SETTINGS, ...V101_INERT_SETTINGS].map(row => row.key);
    const inactive = v113InactiveKeys();
    const hidden = view({ showInactive: false }); const shown = view({ showInactive: true });
    const leaks = inactive.filter(k => { const home = v113HomeOf(k) || ''; return hidden.keyVisible(k, home) || !shown.keyVisible(k, home); });
    return (inert.length === 21 /* V11.1: + the empty message lane */ && inactive.length === 22 && inert.every(k => inactive.includes(k)) && inactive.includes('deterministicRngActive') && leaks.length === 0) || json({ inert: inert.length, inactive: inactive.length, leaks });
  });
  check('v113sl_20_presets_only_list', '"Set by presets" lists, read-only with their value, the 46 settings only presets set (45 with no control and deterministicRngActive), the 5 only a reset changes and the 5 with no effect that nothing in Settings draws; those with no effect wait behind Show inactive', () => {
    const presetKeys = v113PresetOnlyKeys();
    const noControl = presetKeys.filter(k => V110_SETTING_VERDICTS[k] === 'no-control');
    const resetOnly = presetKeys.filter(k => V110_SETTING_VERDICTS[k] === 'reset-only');
    const listed: string[] = [];
    const controls: string[] = [];
    V113_GROUP_IDS.forEach(g => {
      const node = V113PresetOnlyList({ group: g, settings: createDefaultGameSettings(), showInactive: true, cls: V113_TEST_CLASSES });
      v113Tree(node).forEach(n => { const key = n.props['data-setting-key']; if (n.type === 'div' && typeof key === 'string' && keys.includes(key)) listed.push(key); if (['input', 'select', 'button', 'textarea'].includes(n.type)) controls.push(n.type); });
    });
    const hiddenRng = v113Tree(V113PresetOnlyList({ group: 'tools', settings: createDefaultGameSettings(), showInactive: false, cls: V113_TEST_CLASSES })).some(n => n.props['data-setting-key'] === 'deterministicRngActive');
    const drawnInactive = ['scenarioEngineV73Enabled', 'customScenarioBuilderEnabled', 'nationalEventsEnabled', 'aiPersistentAivsAiEnabled', 'priorityTransparencyEnabled', 'decisionTransparencyExplanationDepth', 'projectedOutcomeEnabled', 'governanceVetoUsesPerMatch'];
    const unseen = v113InactiveKeys().filter(k => !presetKeys.includes(k) && !drawnInactive.includes(k)); // every setting with no effect is drawn somewhere behind Show inactive
    return (noControl.length === 45 /* V11.1: + the empty message lane */ && resetOnly.length === 5 && presetKeys.length === 56 && presetKeys.includes('deterministicRngActive') && !presetKeys.includes('aiDifficulty') && unseen.length === 0
      && V113_READONLY_INACTIVE.every(k => v113Inactive(k)) && json(listed.slice().sort()) === json(presetKeys.slice().sort()) && controls.length === 0 && !hiddenRng) || json({ noControl: noControl.length, resetOnly: resetOnly.length, listed: listed.length, controls, hiddenRng, unseen });
  });
  check('v113sl_21_presets_show_current_values', 'The read-only list shows what each setting holds now (on/off, numbers, words, lists)', () => {
    const key = v113PresetOnlyKeys().find(k => typeof (DEFAULT_GAME_SETTINGS as unknown as Record<string, unknown>)[k] === 'boolean' && v113GroupOfKey(k) !== null && !v113Inactive(k));
    if (!key) return 'SKIPPED: no boolean preset-only setting in a group';
    const group = v113GroupOfKey(key)!;
    const now = !(DEFAULT_GAME_SETTINGS as unknown as Record<string, unknown>)[key];
    const tree = v113Tree(V113PresetOnlyList({ group, settings: { ...createDefaultGameSettings(), ...({ [key]: now } as unknown as Partial<GameSettingsState>) }, showInactive: false, cls: V113_TEST_CLASSES }));
    const value = tree.find(n => n.props['data-testid'] === `v113-value-${key}`);
    const formats = [v113FormatValue(true), v113FormatValue(false), v113FormatValue(3), v113FormatValue(0.12345), v113FormatValue('high_impact'), v113FormatValue([]), v113FormatValue(['a', 'b']), v113FormatValue({})];
    return (value?.props.children === (now ? 'On' : 'Off') && json(formats) === json(['On', 'Off', '3', '0.123', 'high impact', 'none', 'a, b', 'none'])) || json({ key, value: value?.props.children, formats });
  });

  // ---- 5. One home: moved blocks, kept controls, rows -----------------------------------------------------------------------------------------
  check('v113sl_22_moved_blocks_draw_in_their_home', 'A block of controls homed elsewhere is not drawn where it was: its home draws it (once) with "moved here from"; an unknown block draws in place', () => {
    const v = view({ group: 'tools' });
    const hub = v113CreateHub(v, () => null, id => <span data-testid={`moved-${id}`}>{V113_MOVED_BLOCKS[id].from}</span>);
    const here = hub.place('ai.settings:determinism', () => <div data-testid="block-body">body</div>);
    const inPlace = hub.place('nowhere:block', () => <div data-testid="kept">kept</div>);
    const home = v113Tree(hub.extras('advancedSystems.replaySafety'));
    const elsewhere = hub.extras('ai.settings');
    const blockKeys = Object.entries(V113_MOVED_BLOCKS).filter(([, b]) => b.keys.some(k => v113HomeOf(k) !== b.home)).map(([id]) => id);
    return (here === null && React.isValidElement(inPlace) && home.filter(n => n.props['data-testid'] === 'block-body').length === 1 && home.some(n => n.props['data-testid'] === 'moved-ai.settings:determinism')
      && elsewhere === null && blockKeys.length === 0 && Object.keys(V113_MOVED_BLOCKS).length === 5) || json({ here: here === null, home: home.length, blockKeys });
  });
  check('v113sl_23_controls_kept_only_at_home', 'A control drawn away from its setting\'s home is not drawn there (keep is false), and is drawn at home', () => {
    const hub = v113CreateHub(view(), () => null, () => null);
    const pairs: Array<[string, string, boolean]> = [['totalDays', 'gameplay.core', false], ['totalDays', 'v113.essentials', true], ['aiActionsPerDay', 'gameplay.core', true], ['winCondition', 'competition.regionControl', false],
      ['negotiationMode', 'economy.winCondition', false], ['negotiationMode', 'competition.negotiations', true], ['teamModeAiSystemsEnabled', 'interface.uxAssist', false], ['teamModeAiSystemsEnabled', 'teamModeAi.competitiveAi', true],
      ['scenarioEngineV73Enabled', 'gameplay.scenarioMode', false]];
    const wrong = pairs.filter(([k, at, want]) => hub.keep(k, at) !== want).map(([k, at]) => `${k}@${at}`);
    return wrong.length === 0 || wrong.join(', ');
  });
  check('v113sl_24_rows_write_like_the_original_controls', 'Each row for a control that lived outside its home writes through the same setter, title, label and section as that control', () => {
    const log: string[] = [];
    const w = v113RecordingWriters(log);
    const flip = (key: string) => { const spec = V113_ROWS.find(r => r.key === key)!; v113FlipRow(spec, false, w); return log[log.length - 1]; };
    const got = {
      guardian: flip('showGuardianFloatingButton'), ledger: flip('ledgerDiagnosticsEnabled'), prune: flip('ledgerAutoPruneEnabled'), scorecard: flip('aiEffectivenessScorecardEnabled'),
      systems: flip('teamModeAiSystemsEnabled'), os: flip('teamIntelligenceOsEnabled'), v101: flip('rivalRecapEnabled'), v100: flip('classicRivalV99'), v99: flip('turnDigestEnabled'),
    };
    const want = { guardian: 'raw', ledger: 'set:ledgerDiagnosticsEnabled=true|Ledger Diagnostics|Activity Ledger', prune: 'set:ledgerAutoPruneEnabled=true|Auto-Prune Ledger|Activity Ledger',
      scorecard: 'set:aiEffectivenessScorecardEnabled=true|AI Effectiveness Scorecard Enabled|AI Scorecard', systems: 'set:teamModeAiSystemsEnabled=true|Team Mode AI Systems|Interface → UX Assist Features',
      os: 'tracked:Team Intelligence 2.0', v101: `tracked:${V101_SETTINGS_HUB_SECTION_TITLE}`, v100: `tracked:${V100_SETTINGS_HUB_SECTION_TITLE}`, v99: `tracked:${V99_SETTINGS_HUB_SECTION_TITLE}` };
    const spec = V113_ROWS.find(r => r.key === 'ledgerPruneRetentionLimit')!;
    const n = spec.control.kind === 'number' ? spec.control : null;
    return (json(got) === json(want) && Boolean(n) && n!.min === 100 && n!.max === 10000 && n!.fallback === 1000) || json(got);
  });
  check('v113sl_25_tracked_rows_read_the_previous_value', 'A tracked row flips the value it finds (as the old sections did); the Team OS switches count "not false" as on, as the LAB does', () => {
    const state = { settings: createDefaultGameSettings() };
    const w = v113RecordingWriters([], state);
    const os = V113_ROWS.find(r => r.key === 'teamIntelligenceOsEnabled')!;
    const recap = V113_ROWS.find(r => r.key === 'rivalRecapEnabled')!;
    const rec = () => state.settings as unknown as Record<string, unknown>;
    const osBefore = v113ToggleState(rec(), 'teamIntelligenceOsEnabled', 'notFalse');
    v113FlipRow(os, osBefore, w);
    const osAfter = rec().teamIntelligenceOsEnabled;
    const recapBefore = rec().rivalRecapEnabled;
    v113FlipRow(recap, false, w); v113FlipRow(recap, false, w); // the flip reads prev, not the (stale) "on" it was handed
    return (osBefore === (DEFAULT_GAME_SETTINGS.teamIntelligenceOsEnabled !== false) && osAfter === (DEFAULT_GAME_SETTINGS.teamIntelligenceOsEnabled === false) && rec().rivalRecapEnabled === recapBefore) || json({ osBefore, osAfter, recap: rec().rivalRecapEnabled });
  });
  check('v113sl_26_explain_row_writes_both_keys', 'The Co-Pilot explanations row writes playerIntentExplainMode and playerIntentExplainRoutineActions together, as the INTELLIGENCE tab does', () => {
    const state = { settings: createDefaultGameSettings() };
    const spec = V113_ROWS.find(r => r.key === 'playerIntentExplainMode')!;
    v113WriteRow(spec, 'every', v113RecordingWriters([], state));
    const every = { m: state.settings.playerIntentExplainMode, r: state.settings.playerIntentExplainRoutineActions };
    v113WriteRow(spec, 'routine_off', v113RecordingWriters([], state));
    return (every.m === 'every' && every.r === true && state.settings.playerIntentExplainMode === 'routine_off' && state.settings.playerIntentExplainRoutineActions === false && v113HomeOf('playerIntentExplainRoutineActions') === 'aiTeams.coPilot') || json({ every, now: state.settings.playerIntentExplainMode });
  });
  check('v113sl_27_search_shows_each_hit_in_its_home', 'Searching still searches everything: a hit in a dissolved section shows the homes of its settings; a matched key shows its own home', () => {
    const v = view({ searchMatchedIds: new Set(['quickSetup.core']) });
    const k = view({ searchMatchedIds: new Set(['ledgerAutoPruneEnabled']) });
    return (!v.sectionVisible('quickSetup.core') && v.pseudoVisible('v113.essentials') && v.sectionVisible('interface.uxAssist') && k.sectionVisible('advancedSystems.gameActivityLedger') && !k.pseudoVisible('v113.presetsOnly') && v.searching) || json({ quick: v.sectionVisible('quickSetup.core'), essentials: v.pseudoVisible('v113.essentials') });
  });
  check('v113sl_28_navigation_lands_in_the_right_group', 'Opening Settings at a setting lands in that setting\'s group; at a section, its group; at a tab, the tab\'s group; the chosen group lasts while the tab stays', () => {
    const got = [v113GroupForNav('quickSetup.core', 'totalDays', 'quickSetup'), v113GroupForNav(null, 'teamBrainModeV63', 'aiTeams'), v113GroupForNav('ai.memory', null, 'aiTeams'),
      v113GroupForNav(null, null, 'replayDiag'), v113GroupForNav('gameplay.v99', null, 'gameplay'), v113GroupForNav('interface.mapSound', null, 'interfaceAcc'), v113GroupForNav(null, null, 'nonsense')];
    const active = [v113ActiveGroup({ settingsActiveTab: 'aiTeams' }), v113ActiveGroup({ settingsActiveTab: 'aiTeams', v113Group: 'teams', v113GroupTab: 'aiTeams' }), v113ActiveGroup({ settingsActiveTab: 'gameplay', v113Group: 'teams', v113GroupTab: 'aiTeams' }), v113ActiveGroup({ v113Group: 'bogus', v113GroupTab: 'home' })];
    return (json(got) === json(['essentials', 'teams', 'rival', 'tools', 'match', 'essentials', 'essentials']) && json(active) === json(['rival', 'teams', 'match', 'essentials'])) || json({ got, active });
  });
  check('v113sl_29_controller_draws_the_groups_blocks', 'The layered hub draws Essentials on the home tab, the gate card in Teams & automation until it opens, and the ask-again row with the classic rules', () => {
    const at = (group: V113GroupId, teamMode: boolean) => {
      const layers = v113SettingsLayers(deps(on(), { ui: { settingsActiveTab: 'home', v113Group: group, v113GroupTab: 'home' }, teamMode }));
      const hub = layers.hub(null)!;
      return v113Tree(<>{layers.head(hub)}{layers.tail(hub)}</>).map(n => String(n.props['data-testid'] || '')).filter(Boolean);
    };
    const home = at('essentials', false); const teams = at('teams', false); const teamsOpen = at('teams', true); const match = at('match', false);
    return (home.includes('v113-essentials') && teams.includes('v113-block-v113.teamsGate') && !teams.includes('v113-block-v113.teamOs') && teamsOpen.includes('v113-block-v113.teamOs') && !teamsOpen.includes('v113-block-v113.teamsGate')
      && match.includes('v113-block-v113.askAgain') && match.includes('v113-block-v113.classicRules') && !home.includes('v113-block-v113.askAgain')) || json({ home: home.slice(0, 6), teams: teams.slice(0, 6), match: match.slice(0, 6) });
  });
  check('v113sl_30_layout_switch_row', 'Settings Layout has its own switch row (off by default), and the group bar\'s "Classic tabs" turns the layered view off through the same setter and lands on the nearest classic tab', () => {
    const log: string[] = [];
    const layers = v113SettingsLayers(deps(on(), {}, log));
    const nav = v113Tree(layers.nav(false));
    v113Fire(byTestId(nav, 'v113-classic-layout'), 'onClick');
    v113Fire(byTestId(nav, 'v113-group-teams'), 'onClick');
    const row = v113Tree(V113LayoutSettingsBody({ on: false, onToggle: () => undefined, onClassName: 'on', offClassName: 'off' }));
    const button = byTestId(row, 'v113-setting-settingsLayersEnabled');
    return (log.includes('set:settingsLayersEnabled=false|Essentials and goal groups|Interface → Settings Layout') && log.includes(`ui:${json({ settingsActiveTab: 'home' })}`) // "Classic tabs" lands on the group's classic tab
      && log.includes(`ui:${json({ v113Group: 'teams', v113GroupTab: 'home' })}`) && button?.props['aria-pressed'] === false && V113_GROUP_TAB.teams === 'aiTeams') || json(log);
  });

  // ---- 6. Find Anything ------------------------------------------------------------------------------------------------------------------------
  check('v113sl_31_find_matches_word_starts', '"tent" and "rain" no longer return settings that only hide the letters inside a word (persisTENT, inTENT, bRAIN, tRAINing); every hit starts a word with them', () => {
    const bad: string[] = [];
    let hiddenInside = 0;
    ['tent', 'rain'].forEach(q => {
      const hits = v110FindSearch(index, q, 100000).filter(h => h.entry.kind === 'setting');
      hits.forEach(h => { const e = h.entry; const text = ` ${v110Normalize(e.title)} ${v110KeyWords(e.settingKey || '')} ${v110Normalize(e.where)} ${e.keywords} `; if (!text.includes(` ${q}`)) bad.push(`${q}:${e.id}`); });
      hiddenInside += index.filter(e => e.kind === 'setting' && (e.settingKey || '').toLowerCase().includes(q) && !hits.some(h => h.entry === e)).length;
    });
    const intent = v110FindSearch(index, 'tent', 100000).some(h => /^setting:playerIntent/.test(h.entry.id));
    return (bad.length === 0 && hiddenInside >= 5 && !intent) || json({ bad: bad.slice(0, 8), hiddenInside, intent });
  });
  check('v113sl_32_squashed_key_from_its_start_only', 'A squashed key matches from its start (3 letters or more), never from inside; the whole key is still the first result', () => {
    const prefix = top('playerIntentOnb', 5);
    const inside = top('IntentOnboardingEnabled', 100000).some(id => id === 'setting:playerIntentOnboardingEnabled');
    const whole = ['playerIntentOnboardingEnabled', 'settingsLayersEnabled', 'teamCompetitiveAiEnabled', 'rivalTurnPace'].filter(k => top(k, 3)[0] !== `setting:${k}`);
    return (prefix.includes('setting:playerIntentOnboardingEnabled') && !inside && whole.length === 0 && v113ScoreEntry(byId.get('setting:rivalTurnPace')!, 'ri', ['ri'], 'ri') > 0) || json({ prefix, inside, whole });
  });
  check('v113sl_33_everyday_words', 'Everyday words land on the right place: easy/hard/harder/difficulty, speed/fast/slow, music/mute, restart/new game/new match/exit, theme/dark mode, days, hint', () => {
    const want: Array<[string, string[]]> = [['easy', ['essential:rival_difficulty']], ['hard', ['essential:rival_difficulty']], ['harder', ['essential:rival_difficulty']], ['difficulty', ['essential:rival_difficulty']],
      ['speed', ['essential:rival_turn_speed']], ['fast', ['essential:rival_turn_speed']], ['slow', ['essential:rival_turn_speed']], ['music', ['essential:sound']], ['mute', ['essential:sound']],
      ['restart', ['action:leave_match', 'screen:main_menu']], ['new game', ['action:leave_match', 'screen:main_menu']], ['new match', ['action:leave_match', 'screen:main_menu']], ['exit', ['action:leave_match', 'screen:main_menu']],
      ['theme', ['essential:look']], ['dark mode', ['essential:look']], ['days', ['essential:game_length']], ['hint', ['essential:how_much_help']]];
    const wrong = want.filter(([q, ids]) => { const t = top(q, 4); return !ids.every(id => t.slice(0, ids.length + 1).includes(id)); }).map(([q]) => `${q} -> ${top(q, 3).join(' ')}`);
    return wrong.length === 0 || wrong.join('; ');
  });
  check('v113sl_34_one_label_table', 'One label table: Find Anything\'s first label for every setting is v113SettingLabel, which the layered rows and the read-only list use too', () => {
    const wrong = keys.filter(k => v110SettingLabels(k)[0] !== v113SettingLabel(k) || byId.get(`setting:${k}`)?.title !== v113SettingLabel(k));
    const rowLabels = V113_ROWS.filter(r => !r.label).every(r => v113Tree(<V113Row spec={r} settings={createDefaultGameSettings()} w={v113RecordingWriters([])} cls={V113_TEST_CLASSES} />).some(n => n.props.children === v113SettingLabel(r.key) || (Array.isArray(n.props.children) && (n.props.children as unknown[])[0] === v113SettingLabel(r.key))));
    return (wrong.length === 0 && rowLabels) || json({ wrong: wrong.slice(0, 8), rowLabels });
  });
  check('v113sl_35_real_labels', 'The 329 settings whose title was only the key in words have a written label; no setting\'s label says "Ai"', () => {
    const written = Object.keys(V113_SETTING_LABELS);
    const unknown = written.filter(k => !keys.includes(k));
    const keyish = written.filter(k => { const words = v110KeyWords(k).replace(/ enabled$/, ''); return v110Normalize(V113_SETTING_LABELS[k]) === words; });
    const ai = keys.filter(k => /\bAi\b/.test(v113SettingLabel(k)));
    return (written.length === 329 && unknown.length === 0 && keyish.length === 0 && ai.length === 0 && v113FixAcronyms('Ai pipeline Ui') === 'AI pipeline UI') || json({ n: written.length, unknown, keyish: keyish.slice(0, 5), ai: ai.slice(0, 5) });
  });
  check('v113sl_36_essentials_are_results', 'The 12 Essentials are results of their own: classic routes go to where each choice lives today, layered routes to the Essentials page', () => {
    const entries = index.filter(e => e.kind === 'essential');
    const bad = entries.filter(e => { const r = e.route; return r.kind === 'settings' && r.section !== undefined && !sectionIds.includes(r.section); }).map(e => e.id);
    const layered = entries.map(e => v113LayeredEntry(e, on()));
    const layeredOk = layered.every(e => e.route.kind === 'settings' && e.route.tab === 'home' && e.route.field === `v113-essential-${e.id.replace('essential:', '')}` && e.where === 'Settings › ⭐ Essentials');
    return (entries.length === 12 && json(entries.map(e => e.id)) === json(V113_ESSENTIALS.map(e => `essential:${e.id}`)) && bad.length === 0 && layeredOk && V110_FIND_KIND_LABELS.essential === 'Essentials') || json({ n: entries.length, bad, layeredOk });
  });
  check('v113sl_37_layered_results_open_the_new_home', 'With the layered Settings on, a setting\'s result names its group and opens its home (a real section on a real tab); off, it opens where it did', () => {
    const wrong: string[] = [];
    index.filter(e => e.kind === 'setting').forEach(e => {
      const l = v113LayeredEntry(e, on());
      const home = v113HomeOf(e.settingKey || '');
      if (!home || home === 'v113.internal') { if (l !== e) wrong.push(`internal moved: ${e.id}`); return; }
      const g = v113GroupOfHome(home);
      if (l.route.kind !== 'settings' || !g || !l.where.startsWith(`Settings › ${v113GroupMeta(g).icon} ${v113GroupMeta(g).label}`)) { wrong.push(e.id); return; }
      if (!isV113PseudoId(home) && (l.route.section !== home || l.route.tab !== (SETTINGS_HUB_SECTION_INDEX.find(s => s.id === home)?.tab || l.route.tab))) wrong.push(`${e.id} section`);
      if (l.route.field !== e.settingKey) wrong.push(`${e.id} field`);
    });
    return (wrong.length === 0 && v113GroupForNav(null, 'totalDays', 'home') === 'essentials') || `${wrong.length}: ${wrong.slice(0, 8).join(', ')}`;
  });
  check('v113sl_38_help_lists_ctrl_k', 'The Help window lists Ctrl/⌘+K (Find Anything) while Find Anything is on, and only then; the classic shortcuts are all still there', () => {
    const withFind = v113HelpShortcuts({ findAnythingEnabled: true }) as unknown as Record<string, { label: string; description: string }>;
    const without = v113HelpShortcuts({ findAnythingEnabled: false }) as unknown as Record<string, unknown>;
    const classic = Object.keys(KEYBOARD_SHORTCUTS);
    const added = Object.keys(withFind).filter(k => !classic.includes(k));
    return (json(added) === json([V113_FIND_HELP_KEY]) && withFind[V113_FIND_HELP_KEY].label === V110_FIND_LABEL && /ctrl|⌘/i.test(V113_FIND_HELP_KEY) && classic.every(k => k in withFind)
      && without === (KEYBOARD_SHORTCUTS as unknown as Record<string, unknown>) && !(V113_FIND_HELP_KEY in KEYBOARD_SHORTCUTS)) || json({ added });
  });

  // ---- 7. Determinism and old saves ----------------------------------------------------------------------------------------------------------
  check('v113sl_39_no_clock_no_random', 'The layered Settings and the Find Anything fixes read no clock and draw no random number; drawing and searching leave every random stream where it was', () => {
    const fns: Array<(...args: never[]) => unknown> = [v113BuildView, v113CreateHub, v113SettingsLayers, V113EssentialsPage, V113PresetOnlyList, V113Row, v113FlipRow, v113WriteRow, v113ScoreEntry, v113SynonymTargets, v113LayeredEntry, v113SettingLabel, v113EssentialEntries, v113HelpShortcuts, v113GroupForNav, v113LearningModeSettings];
    const text = fns.map(fn => String(fn)).join('\n');
    if (!/v113|keyVisible|group/.test(text)) return 'SKIPPED: the function text is not readable in this build';
    const banned = ['Math.random', 'Date.now', 'performance.now', 'new Date(', 'drawGameplayRandom', 'createSeededRng'].filter(word => text.includes(word));
    const before = json(captureRngState());
    v113Tree(<>{v113SettingsLayers(deps(on())).head(v113SettingsLayers(deps(on())).hub(null)!)}</>); v110FindSearch(index, 'harder'); v110FindSearch(index, 'tent');
    const again = json(top('mute', 10)) === json(top('mute', 10)) && json(v113GroupKeyCounts()) === json(v113GroupKeyCounts());
    return (banned.length === 0 && json(captureRngState()) === before && again) || json({ banned, rng: json(captureRngState()) === before });
  });
  check('v113sl_40_rules_stamp_and_old_saves', 'The rules stamp stays 1010 with the layered Settings on or off, and real V9.7, V9.8 and V10.0 saves play the same days move for move either way', () => {
    const stamps = [v101RulesVersionForNewMatch(on()), v101RulesVersionForNewMatch(createDefaultGameSettings())];
    const wrong: string[] = [];
    Object.keys(V101FX_OLD_SAVES).forEach(name => {
      const off = JSON.parse(V101FX_OLD_SAVES[name]) as SaveGameData;
      const layered = JSON.parse(V101FX_OLD_SAVES[name]) as SaveGameData;
      (layered.gameSettings as unknown as Record<string, unknown>).settingsLayersEnabled = true;
      (layered.gameSettings as unknown as Record<string, unknown>).findAnythingEnabled = true;
      const a = v101fxPlayDays(off, 2); const b = v101fxPlayDays(layered, 2);
      if (a.error || b.error || json(a) !== json(b) || a.humanActions + a.rivalActions === 0) wrong.push(`${name}: ${json({ a, b })}`.slice(0, 300));
    });
    return (json(stamps) === json([1010, 1010]) && V101_RULES_VERSION === 1010 && Object.keys(V101FX_OLD_SAVES).length >= 3 && wrong.length === 0) || json({ stamps, wrong });
  });
  return results;
}

