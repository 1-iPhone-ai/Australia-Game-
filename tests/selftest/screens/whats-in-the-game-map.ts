// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { createDefaultGameSettings, createDefaultGuardianAiSettings, DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { captureRngState, sanitizeGameSettings, SMART_CONTROLLABLE_SETTINGS_REGISTRY, UI_SURFACE_REGISTRY, UI_Z_INDEX_TIERS } from '../../../src/game/core/helpers';
import { type GameSettingsState, type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { sanitizeAutoModeGlobalSettings } from '../../../src/game/rival/decision-systems';
import { GuardianAiCenterModal } from '../../../src/game/advice/ask-the-game';
import { SETTINGS_HUB_SECTION_INDEX } from '../../../src/game/assistants/guardian';
import { GlobalUISurfaceManager } from '../../../src/game/screens/shared-parts';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createV95SaveFixture, V95_EXISTING_SUITES, V95_MATCH_SCOPED_SETTING_KEYS, V95_PROFILE_SCOPED_SETTING_KEYS, validateSaveDataCore } from '../../../src/game/saves/stability-and-release-checks';
import { EXPERIENCE_SYSTEM_BY_ID, EXPERIENCE_SYSTEM_REGISTRY } from '../../../src/game/advice/experience-modes';
import { V99_CLASSIC_TOGGLE_ROWS, V99_FEATURE_TOGGLE_ROWS, V99_SETTINGS_HUB_SECTION_TITLE } from '../../../src/game/data/foundations-v99';
import { V99_PERSISTED_PROFILE_SETTING_KEYS } from '../../../src/game/saves/session-safety';
import { V100_CLASSIC_TOGGLE_ROWS, V100_FEATURE_TOGGLE_ROWS, V100_SETTINGS_HUB_SECTION_TITLE } from '../../../src/game/data/foundations-v100';
import { V101_CLASSIC_TOGGLE_ROWS, V101_FEATURE_TOGGLE_ROWS, V101_RULES_VERSION, V101_SETTINGS_HUB_SECTION_TITLE, v101RulesVersionForNewMatch } from '../../../src/game/data/foundations-v101';
import { V101_LOCKED_RULE_KEYS, V101_RULE_LOCK_REASON } from '../../../src/game/rules/match-rules-and-endings';
import { v101DialogProps, v101DialogTitleId, v101EscapeFlagPatch, type V101SurfaceFlagEntry, v101SurfaceFlagSink } from '../../../src/game/screens/play-screen-v101';
import {
  buildV110FindIndex, V110_BALANCE_LAB_SECTION, V110_FIND_KIND_LABELS, V110_SETTING_PARENTS, V110_SETTING_VERDICTS, v110FindAvailability,
  type V110FindCall, type V110FindContext, v110FindResults, type V110FindRouter, v110FindSearch, v110KeyWords, v110Normalize, v110RunRoute,
  v110SettingLabels,
} from '../../../src/game/screens/find-anything';
import {
  isV113PseudoId, V113_GROUPS, V113_HOME_KEYS, V113_ROWS, V113_SECTION_GROUP, V113EssentialsPage, v113FlipRow, type V113GroupId, v113GroupKeyCounts,
  V113GroupNav, v113GroupOfHome, v113GroupOfKey, v113HomeOf, v113Inactive,
} from '../../../src/game/screens/settings-layers';
import { v113LayeredEntry, v113SettingLabel } from '../../../src/game/screens/find-anything-words';
import {
  isV114SwitchKey, useV114WhatsInTheGame, V114_CARDS, V114_ESCAPE_FLAGS, V114_FEATURE_FIND_PREFIX, V114_GOAL_GROUPS, V114_LABEL, V114_PAGE_FIND_ID,
  V114_SECTION_ID, V114_SECTION_TITLE, V114_SETTING_LABELS, V114_SURFACE_ID, v114AutoModeToggle, v114BuildPage, type V114Card, v114CardDomId,
  v114CardGroup, v114CardKeys, v114CardName, v114CardNeeds, v114CardView, type V114CardView, type V114Facts, v114Filter, v114FindEntries, v114FlipSwitch,
  v114IndexFor, v114IndexWithFeatures, v114IsPagePhrase, v114IsTeamCard, v114LockNote, V114MenuButton, V114MoreEntry, V114NavButton, v114NeedView,
  v114PageOn, type V114PageView, V114SettingsBody, v114SettingsEntry, v114SurfaceFlagTable, type V114SwitchKey, v114SwitchOn, v114SyncState,
  v114SynonymTargets, v114TeamBrainNextMode, v114TeamBrainPatch, type V114ViewProps, V114WhatsInTheGameView, v114WindowEntry, v114WithSwitch,
  type V114Writers,
} from '../../../src/game/screens/whats-in-the-game';
import { v115IndexFor } from '../../../src/game/screens/docked-panel';
import { AustraliaGame } from '../../../src/game/app/australia-game';
import { V101FX_OLD_SAVES, v101fxPlayDays } from '../data/foundations-v101';
import { V101_SUITE_MANIFEST, v101CheckSuiteManifest } from '../core/engine-integrity';
import { V110_UNUSED_SURFACE_IDS } from '../data/foundations-v110';
import {
  V110_MAP_LAB_CARD_IDS, V110_MAP_SECTION_IDS, V110_MAP_SETTING_KEYS, V110_MAP_SHORTCUT_IDS, V110_MAP_SURFACE_IDS, V110_MAP_WINDOW_ID_ALIASES,
  V110_MAP_WINDOW_IDS,
} from './find-anything';
import { V113_V101_FINGERPRINTS, v113Fingerprint, v113Fire, v113RecordingWriters, v113Tree, type V113TreeNode } from './find-anything-words';
import { isV114SettingKeyName, V114_KEY_TITLED, V114_MAP_CARDS, V114_SUITE_IDS, V114_TWINS } from './whats-in-the-game';
// </imports>
/** The Balance Lab's three settings, homed in 🔬 Records & tools › ⚖️ Balance Lab (V113_HOME_KEYS; their controls are the Activity
 *  Ledger window's Balance Lab tab, and the Balance Lab panel for Auto-Stress Tracking). */
export const V114_BALANCE_LAB_KEYS: readonly string[] = ['balanceLabEnabled', 'balanceLabAutoStressTracking', 'balanceLabSandboxMode'];

export const V114_BALANCE_LAB_HOME = 'advancedSystems.balanceLab';


export function runV114WhatsInTheGameSelfTests(): V9SelfTestResult[] {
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
  const base = buildV110FindIndex();
  const merged = v114IndexWithFeatures(base);
  const defaults = (): GameSettingsState => createDefaultGameSettings();
  const pageOn = (over: Partial<GameSettingsState> = {}): GameSettingsState => ({ ...createDefaultGameSettings(), whatsInTheGameEnabled: true, ...over });
  const facts = (over: Partial<V114Facts> = {}): V114Facts => ({ gameMode: 'game', teamMode: false, competitive: true, v101Match: true, rulesLocked: false, ...over });
  const ctxFor = (settings: GameSettingsState, gameMode: string = 'game', humanTurn: boolean = true): V110FindContext => ({
    gameMode, humanTurn, settings, facts: { shopRegion: true, competitiveMode: true, loansForPlayer: true, allChallengesCompleted: false, teamMode: false },
  });
  const page = (settings: GameSettingsState, f: Partial<V114Facts> = {}, filter: unknown = 'all', focus: unknown = ''): V114PageView =>
    v114BuildPage({ settings, facts: facts(f), filter, focus, ctx: ctxFor(settings, f.gameMode || 'game'), index: base });
  const cardsOf = (view: V114PageView): V114CardView[] => view.groups.flatMap(g => g.cards);
  const card = (id: string): V114Card => { const found = V114_CARDS.find(c => c.id === id); if (!found) throw new Error(`no card ${id}`); return found; };
  const viewOf = (view: V114PageView, id: string): V114CardView => { const found = cardsOf(view).find(c => c.id === id); if (!found) throw new Error(`card ${id} not shown`); return found; };
  const writers = (log: string[], state?: { settings: GameSettingsState }): V114Writers => ({
    tracked: (title, patch) => { log.push(`tracked:${title}`); if (state) state.settings = patch(state.settings); },
    set: (key, value, label, section) => { log.push(`set:${key}=${value}|${label}|${section}`); if (state) state.settings = v114WithSwitch(state.settings, key, value); },
    raw: patch => { log.push('raw'); if (state) state.settings = patch(state.settings); },
    simple: (key, value) => { log.push(`simple:${key}=${value}`); if (state) state.settings = v114WithSwitch(state.settings, key, value); },
    persistentMemory: () => { log.push('persistentMemory'); },
  });
  const flipOnce = (cardId: string, key: V114SwitchKey, settings: GameSettingsState, layered: boolean = false): { log: string[]; after: GameSettingsState } => {
    const spec = card(cardId).switches.find(s => s.key === key);
    if (!spec) throw new Error(`no switch ${key} on ${cardId}`);
    const state = { settings };
    const log: string[] = [];
    v114FlipSwitch(spec, settings, writers(log, state), layered);
    return { log, after: state.settings };
  };
  const noopView: Omit<V114ViewProps, 'view'> = { theme: { card: 'card', border: 'border', button: 'button', buttonSecondary: 'secondary', success: 'success', shadow: 'shadow' }, zIndex: 1, dialogProps: v101DialogProps(V114_SURFACE_ID, true), onKeyDown: () => undefined, onClose: () => undefined, onFilter: () => undefined, onToggle: () => undefined, onSettings: () => undefined, onOpen: () => undefined };
  const byTestId = (tree: V113TreeNode[], id: string) => tree.find(n => n.props['data-testid'] === id);
  const textOf = (node: React.ReactNode): string => {
    if (node === null || node === undefined || typeof node === 'boolean') return '';
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(textOf).join('');
    if (React.isValidElement(node)) return textOf((node.props as { children?: React.ReactNode }).children);
    return '';
  };

  // ---- 1. The switch ------------------------------------------------------------------------------------------------------------------------
  check('v114wg_01_switch_defaults_off', "What's in the game is on by default since UX-6 (it was off), only a real boolean changes it, and it is read with === true" /* V11.0 (SECTION 20BU): UX-6 */, () => {
    const d = defaults();
    const junk = sanitizeGameSettings({ ...d, whatsInTheGameEnabled: 'yes' });
    const one = sanitizeGameSettings({ ...d, whatsInTheGameEnabled: 1 });
    const yes = sanitizeGameSettings({ ...d, whatsInTheGameEnabled: true });
    return (DEFAULT_GAME_SETTINGS.whatsInTheGameEnabled === true /* V11.0 (SECTION 20BU): UX-6 */ && d.whatsInTheGameEnabled === true && junk.whatsInTheGameEnabled === true && one.whatsInTheGameEnabled === true
      && yes.whatsInTheGameEnabled === true && v114PageOn(d) && !v114PageOn({ ...d, whatsInTheGameEnabled: false }) && !v114PageOn({ whatsInTheGameEnabled: 'true' }) && !v114PageOn(null) && v114PageOn({ whatsInTheGameEnabled: true })) || json({ junk: junk.whatsInTheGameEnabled, one: one.whatsInTheGameEnabled });
  });
  check('v114wg_02_switch_is_a_profile_setting', 'It is a profile setting (remembered between visits, never written into or read back from a save), filed under Interface & Accessibility with no version in its title, and the catalog describes it', () => {
    const save: SaveGameData = JSON.parse(json(createV95SaveFixture()));
    save.gameSettings = { ...save.gameSettings, whatsInTheGameEnabled: true };
    const restored = validateSaveDataCore(save).gameSettings;
    const sections = SETTINGS_HUB_SECTION_INDEX.filter(s => (s.fieldKeys as readonly string[]).includes('whatsInTheGameEnabled'));
    const catalog = SMART_CONTROLLABLE_SETTINGS_REGISTRY.find(row => row.key === 'whatsInTheGameEnabled');
    return (V95_PROFILE_SCOPED_SETTING_KEYS.includes('whatsInTheGameEnabled') && !(V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes('whatsInTheGameEnabled')
      && V99_PERSISTED_PROFILE_SETTING_KEYS.includes('whatsInTheGameEnabled') && !('whatsInTheGameEnabled' in restored) && sections.length === 1 && sections[0].id === V114_SECTION_ID
      && sections[0].tab === 'interfaceAcc' && sections[0].title === V114_SECTION_TITLE && !/v\d|new in/i.test(sections[0].title) && Boolean(catalog) && catalog?.label === V114_LABEL && catalog?.defaultValue === true /* V11.0 (SECTION 20BU): UX-6 */
      && isV114SettingKeyName('whatsInTheGameEnabled') && v113HomeOf('whatsInTheGameEnabled') === V114_SECTION_ID && v113GroupOfKey('whatsInTheGameEnabled') === 'help')
      || json({ restored: 'whatsInTheGameEnabled' in restored, sections: sections.map(s => s.id), catalog: Boolean(catalog), home: v113HomeOf('whatsInTheGameEnabled') });
  });
  check('v114wg_03_suite_registered', 'v114wg is registered once, quick tier, right after v113sl, and the suite manifest is whole', () => {
    const spec = V95_EXISTING_SUITES.filter(s => s.id === 'v114wg');
    const ids = V95_EXISTING_SUITES.map(s => s.id);
    const problems = v101CheckSuiteManifest(V95_EXISTING_SUITES);
    return (spec.length === 1 && spec[0].tier === 'quick' && spec[0].label.startsWith('V11.0 ') && ids.indexOf('v114wg') === ids.indexOf('v113sl') + 1 && json(V114_SUITE_IDS) === json(['v114wg'])
      && V101_SUITE_MANIFEST.some(([fn, where]) => fn === 'runV114WhatsInTheGameSelfTests' && where === 'v114wg') && problems.length === 0) || json({ spec: spec.length, problems });
  });
  check('v114wg_04_off_changes_nothing', 'Off, nothing looks different: Find Anything searches the very same index (no card, no page), the surface table and the state the manager gets are the very same objects, and the Settings group bar draws exactly as before', () => {
    const d: GameSettingsState = { ...defaults(), whatsInTheGameEnabled: false }; // V11.0 (SECTION 20BU): off is an explicit false now (on by default)
    const rows: ReadonlyArray<V101SurfaceFlagEntry> = [{ flags: ['showHelp'], surfaceId: 'help_shortcuts_modal' }];
    const ui = { showHelp: true };
    const offIds = v110FindResults(base, 'features', ctxFor(d, 'menu'), 200).map(r => r.entry.id);
    const onIds = v110FindResults(base, 'features', ctxFor(pageOn(), 'menu'), 200).map(r => r.entry.id);
    const navArgs = { active: 'match' as V113GroupId, searching: false, showInactive: false, inactiveCount: 21, onGroup: () => undefined, onShowInactive: () => undefined, onClassic: () => undefined, cls: { card: 'c', border: 'b', select: 's', buttonSecondary: 'bs', success: 'ok', button: 'btn' } };
    const plain = json(v113Tree(V113GroupNav(navArgs)).map(n => n.type));
    const withNull = json(v113Tree(V113GroupNav({ ...navArgs, extra: null })).map(n => n.type));
    return (v114IndexFor(base, d) === base && v114IndexFor(base, pageOn()) !== base && v114SurfaceFlagTable(rows, false) === rows && v114SyncState(ui, d) === ui
      && !offIds.some(id => id.startsWith(V114_FEATURE_FIND_PREFIX) || id === V114_PAGE_FIND_ID) && onIds[0] === V114_PAGE_FIND_ID && plain === withNull) || json({ off: offIds.slice(0, 4), on: onIds.slice(0, 4), nav: plain === withNull });
  });

  // ---- 2. The cards: the map's 101 ------------------------------------------------------------------------------------------------------
  check('v114wg_05_cards_cover_the_map', "Walk: one card for each of the map's 101 cards over its 109 switch keys, with the same keys, and one for the contested rules of V11.5; card ids and keys are unique; every key is a switch of DEFAULT_GAME_SETTINGS", () => {
    const ids = V114_CARDS.map(c => c.id);
    const cardKeys = V114_CARDS.flatMap(v114CardKeys);
    const wrong = V114_MAP_CARDS.filter(([name, mapKeys]) => { const c = V114_CARDS.find(x => x.map === name); return !c || json(v114CardKeys(c)) !== json(mapKeys); }).map(([name]) => name);
    const extra = V114_CARDS.filter(c => !V114_MAP_CARDS.some(([name]) => name === c.map)).map(c => c.id);
    const notSwitch = cardKeys.filter(k => !isV114SwitchKey(k));
    return (V114_CARDS.length === 102 /* V11.5: + the contested rules */ && V114_MAP_CARDS.length === 101 && cardKeys.length === 110 && V114_MAP_CARDS.flatMap(([, k]) => k).length === 109 && new Set(ids).size === 102
      && new Set(cardKeys).size === 110 && wrong.length === 0 && json(extra) === json(['contested_rules']) && notSwitch.length === 0) || json({ cards: V114_CARDS.length, keys: cardKeys.length, wrong, extra, notSwitch });
  });
  check('v114wg_06_national_cards_from_the_registry', 'The national systems\' cards are built on EXPERIENCE_SYSTEM_REGISTRY: one for each of its 13 national systems with a switch, in its order, named and drawn with its label and icon (Strategic Capital Allocation has no switch, so no card)', () => {
    const national = EXPERIENCE_SYSTEM_REGISTRY.filter(d => d.family === 'national');
    const withSwitch = national.filter(d => d.settingKey !== null);
    const cards = V114_CARDS.filter(c => c.system);
    const view = page(pageOn({ experienceMode: 'full' }));
    const bad = cards.filter((c, i) => { const def = EXPERIENCE_SYSTEM_BY_ID[c.system || 'challenges']; const shown = viewOf(view, c.id); return def !== withSwitch[i] || c.switches[0].key !== def.settingKey || shown.name !== def.label || shown.icon !== def.icon; }).map(c => c.id);
    const capital = national.find(d => d.id === 'capitalAllocation');
    return (withSwitch.length === 13 && cards.length === 13 && bad.length === 0 && Boolean(capital) && capital?.settingKey === null && !cards.some(c => c.system === 'capitalAllocation')) || json({ withSwitch: withSwitch.length, cards: cards.length, bad });
  });
  check('v114wg_07_names_from_the_label_table', 'Every card is named from the shared label table: a one-switch card by its switch\'s label, each of the 8 two-switch cards by its feature name in the same table; no two cards share a name', () => {
    const names = V114_CARDS.map(v114CardName);
    const single = V114_CARDS.filter(c => c.switches.length === 1);
    const multi = V114_CARDS.filter(c => c.switches.length > 1);
    const badSingle = single.filter(c => v114CardName(c) !== v113SettingLabel(c.switches[0].key)).map(c => c.id);
    const badMulti = multi.filter(c => !V114_SETTING_LABELS[`feature:${c.id}`] || v114CardName(c) !== V114_SETTING_LABELS[`feature:${c.id}`]).map(c => c.id);
    const featureNames = Object.keys(V114_SETTING_LABELS).filter(k => k.startsWith('feature:'));
    return (multi.length === 8 && single.length === 94 && badSingle.length === 0 && badMulti.length === 0 && featureNames.length === 8 && new Set(names).size === 102 && names.every(n => n && !/\bAi\b/.test(n))) || json({ badSingle, badMulti, multi: multi.length, dup: names.filter((n, i) => names.indexOf(n) !== i) });
  });
  check('v114wg_08_one_plain_sentence', 'Every card says what the feature does in one plain sentence: it ends with a full stop, holds no second sentence, names no setting key and is short', () => {
    const camel = /\b[a-z]+[A-Z][A-Za-z]+\b/;
    const bad = V114_CARDS.filter(c => { const s = c.sentence; return !/^[A-Z0-9"'']/.test(s) || !s.endsWith('.') || /[.!?]\s+[A-Z]/.test(s.slice(0, -1)) || camel.test(s) || s.length < 25 || s.length > 175; }).map(c => `${c.id}: ${c.sentence.slice(0, 40)}`);
    const sentences = V114_CARDS.map(c => c.sentence);
    return (bad.length === 0 && new Set(sentences).size === sentences.length) || bad.slice(0, 6).join(' | ');
  });
  check('v114wg_09_homes_and_goal_groups', 'Every card switch has its one home in Settings, every card is filed under one of the five goal groups, and the two cards whose home is ⭐ Essentials (Autosave & Resume, the leave-site warning) are filed under Records & tools and say they are also in Essentials', () => {
    const noHome = V114_CARDS.flatMap(v114CardKeys).filter(k => { const home = v113HomeOf(k); return !home || home === 'v113.internal'; });
    const badGroup = V114_CARDS.filter(c => !V114_GOAL_GROUPS.includes(v114CardGroup(c))).map(c => c.id);
    const essentials = V114_CARDS.filter(c => v113HomeOf(c.switches[0].key) === 'v113.essentials');
    const view = page(pageOn());
    const noted = essentials.every(c => viewOf(view, c.id).notes.some(n => /Essentials/.test(n)) && v114CardGroup(c) === 'tools');
    const groups = V114_GOAL_GROUPS.map(g => V114_CARDS.filter(c => v114CardGroup(c) === g).length);
    return (noHome.length === 0 && badGroup.length === 0 && json(essentials.map(c => c.id)) === json(['autosave', 'leave_warning']) && noted && groups.every(n => n > 0) && groups.reduce((a, b) => a + b, 0) === 102) || json({ noHome, badGroup, essentials: essentials.map(c => c.id), groups });
  });

  // ---- 3. The switches write through Settings' own calls ------------------------------------------------------------------------------------
  check('v114wg_10_writes_are_the_settings_calls', "Each card switch writes through the very call its control makes (setter, section title or label, value), read from the game's own source", () => {
    const src = [String(AustraliaGame), String(GuardianAiCenterModal), String(V113EssentialsPage)].join('\n');
    if (!/trackedSetGameSettings/.test(src) || !/updateGameSetting/.test(src) || !/challengeApproachesEnabled/.test(src)) return 'SKIPPED: the component source is not readable in this build (minified), so the calls could not be compared';
    const Q = '["\'`]';
    const rx = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const tail = (title: string) => (title.split(/[^\x20-\x7E]+/).pop() || '').trim();
    const titleRe = (title: string) => `${Q}[^"'\`\\n]*${rx(tail(title))}${Q}`;
    const arrow = '\\(?prev\\)?\\s*=>\\s*\\(\\{\\s*\\.\\.\\.prev,\\s*';
    const tracked = (title: string) => `trackedSetGameSettings\\d*\\(\\s*${Q}direct_player_change${Q}\\s*,\\s*${titleRe(title)}\\s*,\\s*`; // a bundler may number a local name (updateGameSetting2)
    const has = (pattern: string) => new RegExp(pattern).test(src);
    const versionRows: Readonly<Record<string, readonly string[]>> = {
      [V99_SETTINGS_HUB_SECTION_TITLE]: [...V99_FEATURE_TOGGLE_ROWS, ...V99_CLASSIC_TOGGLE_ROWS].map(r => String(r.key)),
      [V100_SETTINGS_HUB_SECTION_TITLE]: [...V100_FEATURE_TOGGLE_ROWS, ...V100_CLASSIC_TOGGLE_ROWS].map(r => String(r.key)),
      [V101_SETTINGS_HUB_SECTION_TITLE]: [...V101_FEATURE_TOGGLE_ROWS, ...V101_CLASSIC_TOGGLE_ROWS].map(r => String(r.key)),
    };
    const missing: string[] = [];
    let compared = 0;
    V114_CARDS.forEach(c => c.switches.forEach(spec => {
      const k = spec.key;
      const w = spec.write;
      let ok = true;
      if (w.via === 'tracked' && w.flip === 'truthy') ok = has(`${tracked(w.title)}${arrow}${k}:\\s*!prev\\.${k}\\s*\\}`) || (has(`${tracked(w.title)}${arrow}\\[key\\]:\\s*!prev\\[key\\]`) && has(`${Q}${k}${Q}`))
        || (has(`${tracked(w.title)}\\(?prev\\)?\\s*=>\\s*\\{\\s*const nextVal = !prev\\[sw\\.key\\]`) && has(`key:\\s*${Q}${k}${Q},\\s*label:`)); // the scenario switches' list: nextVal = !prev[sw.key]
      else if (w.via === 'tracked' && w.flip === 'true') ok = Boolean(versionRows[w.title]?.includes(k)) && has(`trackedSetGameSettings\\d*\\(\\s*${Q}direct_player_change${Q}\\s*,\\s*(?:V\\d+_SETTINGS_HUB_SECTION_TITLE\\d*|${titleRe(w.title)})\\s*,\\s*${arrow}\\[key\\]:\\s*prev\\[key\\]\\s*!==\\s*true`);
      else if (w.via === 'tracked') ok = has(`${tracked(w.title)}${arrow}${k}:\\s*prev\\.${k}\\s*===\\s*false`);
      else if (w.via === 'checkbox') ok = has(`${tracked(w.title)}${arrow}${k}:\\s*e\\.target\\.checked`);
      else if (w.via === 'pair') ok = has(`${tracked(w.title)}\\(?prev\\)?\\s*=>\\s*\\{\\s*const nextVal = !prev\\[sw\\.key\\]`) && has(`sw\\.key === ${Q}${k}${Q}\\) update\\.${w.with} = nextVal`);
      else if (w.via === 'set') ok = has(`updateGameSetting\\d*\\(\\s*${Q}${k}${Q}\\s*,\\s*!\\(?gameSettings\\.${k}[^;]*settingLabel:\\s*${Q}${rx(w.label)}${Q},\\s*section:\\s*${titleRe(w.section)}`)
        || (has(`key:\\s*${Q}${k}${Q},\\s*label:\\s*${Q}${rx(w.label)}${Q}`) && has(`updateGameSetting\\d*\\(row\\.key,\\s*!active,\\s*\\{\\s*settingLabel:\\s*row\\.label,\\s*section:\\s*${titleRe(w.section)}`));
      else if (w.via === 'raw') ok = has(`onUpdateGameSettings\\(\\s*\\(?prev\\)?\\s*=>\\s*\\(\\{\\s*\\.\\.\\.prev,\\s*${k}:\\s*e\\.target\\.checked`) && has('onUpdateGameSettings:\\s*\\(updater\\)\\s*=>\\s*\\{\\s*setGameSettings\\d*\\(\\(?prev\\)?\\s*=>\\s*updater\\(prev\\)\\)');
      else if (w.via === 'teamBrain') ok = has(`applyTeamBrainModeToSettings\\d* = \\(mode\\) => \\{\\s*const normalizedMode = normalizeTeamBrainModeV63\\d*\\(mode\\);\\s*${tracked('Settings Hub')}${arrow}teamBrainModeV63:\\s*normalizedMode,\\s*\\.\\.\\.getTeamBrainPresetSettingsV63\\d*\\(normalizedMode\\)`) && has('onClick:\\s*toggleTeamBrainEnabled');
      else if (w.via === 'persistentMemory') ok = has('onClick:\\s*handlePersistentMemoryToggle');
      else if (w.via === 'none') ok = V110_SETTING_VERDICTS[k] === w.verdict;
      if (spec.layered && spec.layered.via === 'simple') ok = ok && has(`p\\.w\\.simple\\(\\s*${Q}${k}${Q}`);
      if (w.via !== 'autoMode') compared += 1;
      if (!ok) missing.push(`${c.id}:${k}:${w.via}`);
    }));
    return (missing.length === 0 && compared === 109) || `${missing.length} not matched (of ${compared}): ${missing.slice(0, 8).join(', ')}`;
  });
  check('v114wg_11_writes_flip_like_the_controls', 'A card switch flips its value the way its control does: a button flips !prev, the version switches flip "not true", the Team OS switches "not false", a checkbox writes the opposite of what it shows, a labelled write passes its label and section', () => {
    const d = defaults();
    const wager = flipOnce('dynamic_wagers', 'dynamicWagerEnabled', d);
    const recap = flipOnce('rival_recap', 'rivalRecapEnabled', d);
    const os = flipOnce('team_os', 'teamIntelligenceOsEnabled', d);
    const nationalOn = flipOnce('national_industries', 'industriesEnabled', { ...pageOn(), industriesEnabled: true });
    const nationalUnset = flipOnce('national_industries', 'industriesEnabled', { ...pageOn(), industriesEnabled: undefined });
    const nationalOff = flipOnce('national_industries', 'industriesEnabled', { ...pageOn(), industriesEnabled: false });
    const ux = flipOnce('interactive_map', 'interactiveMapEnabled', d);
    const guardian = flipOnce('guardian_ai', 'showGuardianFloatingButton', d);
    return (json(wager.log) === json(['tracked:🎰 Challenge Rules']) && wager.after.dynamicWagerEnabled === !d.dynamicWagerEnabled
      && json(recap.log) === json([`tracked:${V101_SETTINGS_HUB_SECTION_TITLE}`]) && recap.after.rivalRecapEnabled === (d.rivalRecapEnabled !== true)
      && os.after.teamIntelligenceOsEnabled === (d.teamIntelligenceOsEnabled === false) && nationalOn.after.industriesEnabled === false && nationalUnset.after.industriesEnabled === false && nationalOff.after.industriesEnabled === true
      && json(nationalOn.log) === json(['tracked:🏭 Industries & Supply Chains']) && json(ux.log) === json([`set:interactiveMapEnabled=${!d.interactiveMapEnabled}|Interactive Map|Interface → UX Assist Features`])
      && json(guardian.log) === json(['raw']) && guardian.after.showGuardianFloatingButton === !d.showGuardianFloatingButton) || json({ wager: wager.log, recap: recap.log, ux: ux.log, n: [nationalOn.after.industriesEnabled, nationalUnset.after.industriesEnabled, nationalOff.after.industriesEnabled] });
  });
  check('v114wg_12_paired_and_essentials_writes', 'The switches Settings moves together move together (Crises with Crisis chains, Campaign Mode with Campaign chapters), and with the layered Settings on the two safety switches write through ⭐ Essentials\' handler, as their home does', () => {
    const crises = flipOnce('crises', 'dynamicCrisisChainsEnabled', defaults());
    const campaign = flipOnce('campaign_mode', 'campaignModeEnabled', defaults());
    const classic = flipOnce('autosave', 'matchRecoveryEnabled', { ...defaults(), matchRecoveryEnabled: false } /* V11.3: on by default */, false);
    const layered = flipOnce('autosave', 'matchRecoveryEnabled', { ...defaults(), matchRecoveryEnabled: false, settingsLayersEnabled: true }, true);
    return (crises.after.dynamicCrisesEnabled === true && crises.after.dynamicCrisisChainsEnabled === true && json(crises.log) === json([`tracked:${'📜 Scenario Mode & Presets'}`])
      && campaign.after.campaignModeEnabled === true && campaign.after.campaignEngineEnabled === true && json(classic.log) === json([`tracked:${V99_SETTINGS_HUB_SECTION_TITLE}`])
      && json(layered.log) === json(['simple:matchRecoveryEnabled=true']) && classic.after.matchRecoveryEnabled === true) || json({ crises: crises.log, campaign: [campaign.after.campaignModeEnabled, campaign.after.campaignEngineEnabled], classic: classic.log, layered: layered.log });
  });
  check('v114wg_13_auto_mode_drives_its_master_switch', 'The Auto Mode card drives the master toggle Settings shows (autoModeSettings.enabled and .autoModeEnabled, through "Auto Mode Settings", sanitized) and reads its state from there, which is what the game reads', () => {
    const d = defaults();
    const first = flipOnce('auto_mode', 'autoModeEnabled', d);
    const second = flipOnce('auto_mode', 'autoModeEnabled', first.after);
    const spec = card('auto_mode').switches[0];
    return (json(first.log) === json(['tracked:Auto Mode Settings']) && first.after.autoModeSettings.autoModeEnabled === true && first.after.autoModeSettings.enabled === true
      && second.after.autoModeSettings.autoModeEnabled === false && second.after.autoModeSettings.enabled === false && first.after.autoModeEnabled === d.autoModeEnabled
      && v114SwitchOn(first.after, spec) && !v114SwitchOn(d, spec) && json(sanitizeAutoModeGlobalSettings(first.after.autoModeSettings)) === json(first.after.autoModeSettings)
      && viewOf(page(pageOn()), 'auto_mode').switches[0].shown === 'autoModeSettings.autoModeEnabled') || json({ first: first.after.autoModeSettings.autoModeEnabled, second: second.after.autoModeSettings.autoModeEnabled });
  });
  check('v114wg_14_team_brain_and_persistent_memory', 'Team Brain writes the mode its own toggle moves to (with that mode\'s preset, through "Settings Hub"); persistent memory goes through its consent and storage flow and writes nothing by itself', () => {
    const off = defaults();
    const turnOn = flipOnce('team_brain', 'teamBrainV63Enabled', { ...off, teamBrainV63Enabled: false, teamBrainModeV63: 'classic' });
    const turnOff = flipOnce('team_brain', 'teamBrainV63Enabled', turnOn.after);
    const memory = flipOnce('persistent_memory', 'aiPersistentMemoryEnabled', off);
    return (json(turnOn.log) === json(['tracked:Settings Hub']) && turnOn.after.teamBrainModeV63 === 'classic_plus' && turnOn.after.teamBrainV63Enabled === true
      && v114TeamBrainNextMode(turnOn.after) === 'classic' && turnOff.after.teamBrainModeV63 === 'classic' && turnOff.after.teamBrainV63Enabled === false
      && json(memory.log) === json(['persistentMemory']) && memory.after === off) || json({ on: [turnOn.after.teamBrainModeV63, turnOn.after.teamBrainV63Enabled], off: [turnOff.after.teamBrainModeV63, turnOff.after.teamBrainV63Enabled], memory: memory.log });
  });
  check('v114wg_15_read_only_switches', 'The three switches no control changes (Infrastructure master switch and Expedition Mode: presets only; the Overseer dashboard: a reset only) are shown read-only with their value, never as a button', () => {
    const view = page(pageOn(), { teamMode: true });
    const readOnly = cardsOf(view).flatMap(c => c.switches).filter(s => s.readOnly);
    const tree = v113Tree(V114WhatsInTheGameView({ ...noopView, view }));
    const buttons = readOnly.filter(s => byTestId(tree, `v114-switch-${s.key}`));
    const shown = readOnly.filter(s => byTestId(tree, `v114-readonly-${s.key}`));
    return (json(readOnly.map(s => s.key).sort()) === json(['expeditionModeEnabled', 'infrastructureEnabled', 'teamAiOverseerDashboardEnabled']) && buttons.length === 0 && shown.length === 3
      && readOnly.every(s => s.verdict === V110_SETTING_VERDICTS[s.key])) || json({ readOnly: readOnly.map(s => s.key), buttons: buttons.length, shown: shown.length });
  });

  // ---- 4. What a feature needs ----------------------------------------------------------------------------------------------------------
  check('v114wg_16_parent_switches_hold_a_switch_back', 'A switch Settings shows only once its parent is on (map §7 "shown when … on") waits for it here too: the card names the parent once, and the switch stays greyed out, pointing at that need, until the parent is on', () => {
    const gated = V114_CARDS.flatMap(c => c.switches.map(s => [c, s] as const)).filter(([, s]) => (V110_SETTING_PARENTS[s.key] || []).length > 0);
    const closed = page(pageOn(), { teamMode: true });
    const open = page(pageOn({ teamCompetitiveAiEnabled: true, adaptiveAiEnabled: true, teamAiOverseerSystemEnabled: true, teamAiAuditorSystemEnabled: true }), { teamMode: true });
    const stuck = gated.filter(([c, s]) => { const v = viewOf(closed, c.id).switches.find(x => x.key === s.key); return !v || !v.disabled || !/^Needs /.test(v.reason); }).map(([c]) => c.id);
    const freed = gated.filter(([c, s]) => { const v = viewOf(open, c.id).switches.find(x => x.key === s.key); return !v || v.disabled; }).map(([c]) => c.id);
    const named = gated.every(([c, s]) => v114CardNeeds(c).some(n => n.kind === 'switch' && (V110_SETTING_PARENTS[s.key] || []).includes(n.key) && n.gates.includes(s.key)));
    const tree = v113Tree(V114WhatsInTheGameView({ ...noopView, view: closed }));
    const button = byTestId(tree, 'v114-switch-teamAiThreatTargetingEnabled');
    const threat = viewOf(closed, 'threat_targeting');
    const held = threat.switches.find(x => x.key === 'teamAiThreatTargetingEnabled');
    const need = held && held.reasonNeed >= 0 ? threat.needs[held.reasonNeed] : undefined;
    const describedBy = button?.props['aria-describedby'];
    // Said once: the greyed switch points at the unmet need in the card's list, and no second line repeats it.
    const once = typeof describedBy === 'string' && describedBy === `${v114CardDomId('threat_targeting')}-need-${held?.reasonNeed}` && tree.some(n => n.type === 'li' && n.props.id === describedBy)
      && need?.status === 'unmet' && need.text === held?.reason && !tree.some(n => String(n.props['data-testid'] || '').startsWith('v114-switch-reason-'));
    return (gated.length === 22 && stuck.length === 0 && freed.length === 0 && named && button?.props.disabled === true && once) || json({ gated: gated.length, stuck, freed, named, once });
  });
  check('v114wg_17_experience_and_national_master', 'The national switches wait for the Nation or Full experience (Settings hides them in Explorer), and the twelve sub-systems wait for National Systems; each card says so', () => {
    const explorer = page(pageOn({ experienceMode: 'explorer' }));
    const full = page(pageOn({ experienceMode: 'full' }));
    const masterOff = page(pageOn({ experienceMode: 'nation', nationalSystemsEnabled: false }));
    const national = V114_CARDS.filter(c => c.system);
    const heldInExplorer = national.every(c => { const v = viewOf(explorer, c.id); return v.switches[0].disabled && /Nation or Full/.test(v.switches[0].reason) && v.needs.some(n => n.status === 'unmet'); });
    const freeInFull = national.every(c => !viewOf(full, c.id).switches[0].disabled);
    const subsHeld = national.filter(c => c.id !== 'national_nationalSystems').every(c => viewOf(masterOff, c.id).switches[0].disabled) && !viewOf(masterOff, 'national_nationalSystems').switches[0].disabled;
    return (heldInExplorer && freeInFull && subsHeld && national.length === 13) || json({ heldInExplorer, freeInFull, subsHeld });
  });
  check('v114wg_18_match_needs', 'Match needs are checked in a match and only described on the main menu: a rival, Team Mode, a V10.1 match; bank loans open to you and the Guardian switched on are always checked', () => {
    const menu = page(pageOn(), { gameMode: 'menu' });
    const solo = page(pageOn(), { gameMode: 'game', competitive: false, teamMode: false, v101Match: false }, 'all', 'governance'); // the card asked for shows whatever the Teams gate says
    const rival = page(pageOn({ advancedLoansAccessMode: 'ai_only' }), { gameMode: 'game', competitive: true });
    const statusOf = (view: V114PageView, id: string, pattern: RegExp) => (cardsOf(view).find(c => c.id === id) || v114CardView(card(id), pageOn(), facts(), ctxFor(pageOn()), base)).needs.find(n => pattern.test(n.text))?.status;
    const guardianOn = page(pageOn({ guardianAiSettings: { ...createDefaultGuardianAiSettings(), enabled: true } }));
    return (statusOf(menu, 'sabotage', /rival/) === 'info' && statusOf(solo, 'sabotage', /rival/) === 'unmet' && statusOf(rival, 'sabotage', /rival/) === 'met'
      && statusOf(menu, 'story_decisions', /V10\.1/) === 'info' && statusOf(solo, 'story_decisions', /V10\.1/) === 'unmet' && statusOf(rival, 'story_decisions', /V10\.1/) === 'met'
      && statusOf(solo, 'governance', /Team Mode/) === 'unmet' && statusOf(rival, 'bank_loans', /loans/) === 'unmet' && statusOf(solo, 'bank_loans', /loans/) === 'met'
      && statusOf(solo, 'guardian_ai', /Guardian/) === 'unmet' && statusOf(guardianOn, 'guardian_ai', /Guardian/) === 'met') || 'a match need was not checked as expected';
  });
  check('v114wg_19_next_match_and_locked_rules', 'The four cards that apply when a match starts say so (and, while a match runs, that it keeps going as it started); a rule a running match locks would say the change waits for the next match — no card switch is one of those rules', () => {
    const starters = V114_CARDS.filter(c => c.needs.some(n => n.kind === 'matchStart')).map(c => c.id);
    const inMatch = page(pageOn());
    const menu = page(pageOn(), { gameMode: 'menu' });
    const says = (view: V114PageView, pattern: RegExp) => starters.every(id => viewOf(view, id).needs.some(n => pattern.test(n.text)));
    const lockedKeys = V114_CARDS.flatMap(v114CardKeys).filter(k => V101_LOCKED_RULE_KEYS.includes(k));
    return (json(starters.sort()) === json(['classic_rules', 'contested_rules' /* V11.5 */, 'daily_fixed', 'match_shape']) && says(inMatch, /keeps going as it started/) && says(menu, /Takes effect when a match starts/)
      && lockedKeys.length === 0 && v114LockNote(['totalDays'], facts({ rulesLocked: true })) === V101_RULE_LOCK_REASON && /next match/.test(V101_RULE_LOCK_REASON)
      && v114LockNote(['totalDays'], facts({ rulesLocked: false })) === null && v114LockNote(['dynamicWagerEnabled'], facts({ rulesLocked: true })) === null) || json({ starters, lockedKeys });
  });

  // ---- 5. The page: groups, filter, gate --------------------------------------------------------------------------------------------------
  check('v114wg_20_no_default_changes', 'Building the page and its Find Anything results changes no setting: V10.1\'s 599 defaults are the same, and the only new keys are the four V11.0 switches and the classic switch', () => { // V11.0 (SECTION 20BR): the count in the name follows the side panel. V11.0 (SECTION 20BU): + the classic switch
    const d = defaults();
    const before = json(d);
    page(d); page(pageOn()); v110FindResults(base, 'shop', ctxFor(pageOn()));
    const mapKeys = V110_MAP_SETTING_KEYS.slice().sort();
    const values = new Map<string, unknown>(Object.entries(DEFAULT_GAME_SETTINGS));
    const fingerprint = v113Fingerprint(json(mapKeys.map(k => [k, k === 'matchRecoveryEnabled' ? values.get(k) !== true : values.get(k)]))); // V11.3: the autosave is on by default, the one changed default
    const extra = keys.filter(k => !V110_MAP_SETTING_KEYS.includes(k)).sort();
    return (json(d) === before && fingerprint === V113_V101_FINGERPRINTS.defaults && json(extra) === json(['atlasPlayScreen' /* V11.3 */, 'classicLayoutV101', 'contestedRules' /* V11.5 */, 'dockedPanelEnabled', 'findAnythingEnabled', 'moveCheck' /* V12.0 */, 'settingsLayersEnabled', 'whatsInTheGameEnabled']) /* V11.0 (SECTION 20BU): UX-6 */ /* V11.0 (SECTION 20BR): + the side panel */ && keys.length === 607 /* V11.5: + the contested rules; V12.0: + the safety check */) || json({ same: json(d) === before, fingerprint, extra });
  });
  check('v114wg_21_five_goal_groups', 'The cards are grouped by the five goal groups, in Settings\' order, each card in exactly one group, with each group\'s own count of what is on', () => {
    const view = page(pageOn(), { teamMode: true });
    const ids = cardsOf(view).map(c => c.id);
    const labels = view.groups.map(g => `${g.icon} ${g.label}`);
    const counts = view.groups.every(g => g.on === g.cards.filter(c => c.on).length && g.total === g.cards.length);
    return (json(view.groups.map(g => g.id)) === json(['match', 'rival', 'teams', 'help', 'tools']) && json(labels) === json(V113_GROUPS.slice(1).map(g => `${g.icon} ${g.label}`))
      && ids.length === 102 && new Set(ids).size === 102 && counts && view.total === 102) || json({ groups: view.groups.map(g => [g.id, g.cards.length]), ids: ids.length });
  });
  check('v114wg_22_filter_and_count', 'The All / On / Off filter shows every card, only the ones on, or only the ones off, and the count says how many are on (a card Find Anything asked for is shown whatever the filter)', () => {
    const s = pageOn({ dynamicWagerEnabled: true, sabotageEnabled: true });
    const all = page(s, { teamMode: true });
    const onlyOn = page(s, { teamMode: true }, 'on');
    const onlyOff = page(s, { teamMode: true }, 'off');
    const focused = page(s, { teamMode: true }, 'on', 'bank_loans');
    const onCount = cardsOf(all).filter(c => c.on).length;
    const tree = v113Tree(V114WhatsInTheGameView({ ...noopView, view: all }));
    const radios = tree.filter(n => n.props.role === 'radio');
    return (cardsOf(onlyOn).every(c => c.on) && cardsOf(onlyOn).length === onCount && cardsOf(onlyOff).every(c => !c.on) && cardsOf(onlyOff).length === 102 - onCount && all.on === onCount
      && cardsOf(all).length === 102 && cardsOf(focused).some(c => c.id === 'bank_loans' && !c.on) && v114Filter('nonsense') === 'all' && radios.length === 3
      && radios.filter(n => n.props['aria-checked'] === true).length === 1 && textOf(byTestId(tree, 'v114-count')?.props.children as React.ReactNode).startsWith(`${onCount} of 102`)) || json({ on: onCount, onlyOn: cardsOf(onlyOn).length, onlyOff: cardsOf(onlyOff).length });
  });
  check('v114wg_23_teams_gate', 'Team features follow the Teams gate: until a Team Mode match runs or Competitive AI is on, the 24 team cards wait (the page says how many) while Competitive AI, Auto Mode and Human automation show; either one opens all 27; a card Find Anything asked for shows anyway', () => {
    const closed = page(pageOn(), { teamMode: false });
    const byMaster = page(pageOn({ teamCompetitiveAiEnabled: true }), { teamMode: false });
    const byMode = page(pageOn(), { teamMode: true });
    const focus = page(pageOn(), { teamMode: false }, 'all', 'team_treasury');
    const teams = (view: V114PageView) => view.groups.find(g => g.id === 'teams')?.cards.map(c => c.id) || [];
    const teamCards = V114_CARDS.filter(v114IsTeamCard).map(c => c.id);
    const tree = v113Tree(V114WhatsInTheGameView({ ...noopView, view: closed }));
    return (teamCards.length === 24 && json(teams(closed).sort()) === json(['auto_mode', 'human_automation', 'team_competitive_ai']) && closed.teamsHidden === 24 && Boolean(byTestId(tree, 'v114-teams-gate'))
      && teams(byMaster).length === 27 && teams(byMode).length === 27 && byMaster.teamsHidden === 0 && teams(focus).includes('team_treasury') && !closed.teamsOpen && byMode.teamsOpen) || json({ closed: teams(closed), master: teams(byMaster).length, mode: teams(byMode).length, hidden: closed.teamsHidden });
  });
  check('v114wg_24_no_show_inactive_here', 'The page has no Show inactive toggle, because no card switch is a setting with no effect (those stay behind Show inactive in Settings, and in Find Anything)', () => {
    const inactive = V114_CARDS.flatMap(v114CardKeys).filter(v113Inactive);
    const tree = v113Tree(V114WhatsInTheGameView({ ...noopView, view: page(pageOn()) }));
    const checkboxes = tree.filter(n => n.type === 'input');
    const words = tree.some(n => typeof n.props.children === 'string' && /show inactive/i.test(n.props.children));
    return (inactive.length === 0 && checkboxes.length === 0 && !words) || json({ inactive, checkboxes: checkboxes.length });
  });

  // ---- 6. Links: the feature's home, and its window ---------------------------------------------------------------------------------------
  check('v114wg_25_links_to_the_home', "Every card links to its feature's home: the very Find Anything result of its first switch, the classic place while the layered Settings is off and the new home while it is on", () => {
    const classic = pageOn({ settingsLayersEnabled: false }); // V11.0 (SECTION 20BU): the classic place = the layered Settings off (on by default now)
    const layered = pageOn({ settingsLayersEnabled: true });
    const wrong: string[] = [];
    V114_CARDS.forEach(c => {
      const entryA = v114SettingsEntry(c, classic, base);
      const entryB = v114SettingsEntry(c, layered, base);
      const raw = base.find(e => e.id === `setting:${c.switches[0].key}`);
      if (!entryA || !entryB || !raw || entryA !== raw) { wrong.push(`${c.id}: entry`); return; }
      if (json(entryB) !== json(v113LayeredEntry(raw, layered))) wrong.push(`${c.id}: layered`);
      const home = v113HomeOf(c.switches[0].key) || '';
      if (entryB.route.kind !== 'settings' || (!isV113PseudoId(home) && entryB.route.section !== home)) wrong.push(`${c.id}: home`);
    });
    const view = viewOf(page(classic), 'guardian_ai');
    return (wrong.length === 0 && Boolean(view.settings) && /Guardian AI Center/.test(view.settings?.label || '')) || wrong.slice(0, 8).join(', ');
  });
  check('v114wg_26_window_links', 'A card offers its window only while the feature is on; every window is a real Find Anything place or route, and says why it cannot open now (no match yet, not your turn)', () => {
    const withWindow = V114_CARDS.filter(c => c.window);
    const unknown = withWindow.filter(c => !v114WindowEntry(c, base)).map(c => c.id);
    const offView = page(pageOn(), { teamMode: true });
    const offers = withWindow.filter(c => !viewOf(offView, c.id).on && viewOf(offView, c.id).window).map(c => c.id);
    const s = pageOn({ investmentsEnabled: true, fogOfWarEnabled: true });
    const inMatch = v114CardView(card('regional_investments'), s, facts(), ctxFor(s, 'game', true), base);
    const notTurn = v114CardView(card('regional_investments'), s, facts(), ctxFor(s, 'game', false), base);
    const onMenu = v114CardView(card('fog_of_war'), s, facts({ gameMode: 'menu' }), ctxFor(s, 'menu'), base);
    return (withWindow.length === 35 && unknown.length === 0 && offers.length === 0 && inMatch.window?.available === true && notTurn.window?.available === false && /turn/.test(notTurn.window?.reason || '')
      && onMenu.window?.available === false && /match/.test(onMenu.window?.reason || '')) || json({ windows: withWindow.length, unknown, offers, inMatch: inMatch.window, notTurn: notTurn.window, onMenu: onMenu.window });
  });

  // ---- 7. The ways in -------------------------------------------------------------------------------------------------------------------
  check('v114wg_27_ways_in', 'The main menu, the More menu (and the full action bar), the Settings group bar and the switch\'s own row each have a button that opens the page; the row shows Open only while the switch is on', () => {
    const opened: string[] = [];
    const press = (el: React.ReactElement, testId: string) => v113Fire(v113Tree(el).find(n => n.props['data-testid'] === testId), 'onClick');
    const ok = [press(V114MenuButton({ onOpen: () => opened.push('menu'), className: 'x' }), 'v114-menu-button'), press(V114MoreEntry({ onOpen: () => opened.push('more'), className: 'x' }), 'v114-more-entry'),
      press(V114MoreEntry({ onOpen: () => opened.push('bar'), className: 'x', testId: 'v114-bar-entry' }), 'v114-bar-entry'), press(V114NavButton({ onOpen: () => opened.push('nav'), className: 'x' }), 'v114-nav-button')];
    const rowOn = v113Tree(V114SettingsBody({ on: true, onToggle: () => opened.push('toggle'), onOpen: () => opened.push('row'), onClassName: 'on', offClassName: 'off' }));
    const rowOff = v113Tree(V114SettingsBody({ on: false, onToggle: () => undefined, onOpen: () => undefined, onClassName: 'on', offClassName: 'off' }));
    v113Fire(byTestId(rowOn, 'v114-settings-open'), 'onClick'); v113Fire(byTestId(rowOn, 'v114-setting-whatsInTheGameEnabled'), 'onClick');
    const nav = v113Tree(V113GroupNav({ active: 'match', searching: false, showInactive: false, inactiveCount: 21, onGroup: () => undefined, onShowInactive: () => undefined, onClassic: () => undefined, cls: { card: 'c', border: 'b', select: 's', buttonSecondary: 'bs', success: 'ok', button: 'btn' }, extra: V114NavButton({ onOpen: () => undefined, className: 'x' }) }));
    return (ok.every(Boolean) && json(opened) === json(['menu', 'more', 'bar', 'nav', 'row', 'toggle']) && !byTestId(rowOff, 'v114-settings-open') && byTestId(rowOff, 'v114-setting-whatsInTheGameEnabled')?.props['aria-pressed'] === false
      && Boolean(byTestId(nav, 'v114-nav-button'))) || json({ ok, opened });
  });
  check('v114wg_28_find_anything_results', 'Find Anything: with the page on, every one of the 102 cards is a result and the page is one too (its surface id is the page\'s); with it off, none of them is', () => {
    const features = merged.filter(e => e.kind === 'feature');
    const ids = features.map(e => e.id.replace(V114_FEATURE_FIND_PREFIX, ''));
    const pageEntry = merged.find(e => e.id === V114_PAGE_FIND_ID);
    const missing = V114_CARDS.filter(c => !v110FindResults(base, v114CardName(c), ctxFor(pageOn(), 'menu'), 400).some(r => r.entry.id === `${V114_FEATURE_FIND_PREFIX}${c.id}`)).map(c => c.id);
    const offAny = V114_CARDS.some(c => v110FindResults(base, v114CardName(c), ctxFor({ ...defaults(), whatsInTheGameEnabled: false } /* V11.0 (SECTION 20BU): UX-6 */, 'menu'), 400).some(r => r.entry.kind === 'feature'));
    return (features.length === 102 && json(ids) === json(V114_CARDS.map(c => c.id)) && pageEntry?.surfaceId === V114_SURFACE_ID && missing.length === 0 && !offAny && merged.length === base.length + 103
      && features.every(e => !e.settingKey) && V110_FIND_KIND_LABELS.feature === 'Feature') || json({ features: features.length, missing: missing.slice(0, 6), offAny });
  });
  check('v114wg_29_features_and_whats_in_the_game', '"features" and "what\'s in the game" (and "whats in the game", "What\'s in the game?") open the page as the first result while it is on — Ask does not jump ahead of it — and find its switch first while it is off', () => {
    const queries = ['features', "what's in the game", 'whats in the game', "What's in the game?", 'feature list'];
    const firstOn = queries.map(q => v110FindResults(base, q, ctxFor(pageOn(), 'game'))[0]?.entry.id);
    const firstOff = queries.map(q => v110FindResults(base, q, ctxFor({ ...defaults(), whatsInTheGameEnabled: false } /* V11.0 (SECTION 20BU): UX-6 */, 'game'))[0]?.entry.id);
    const asked = v110FindResults(base, 'what is the opponent doing?', ctxFor(pageOn(), 'game'))[0]?.entry.kind;
    return (firstOn.every(id => id === V114_PAGE_FIND_ID) && firstOff.every(id => id === 'setting:whatsInTheGameEnabled') && asked === 'ask' && v114IsPagePhrase("What's in the game?") && !v114IsPagePhrase('what is the opponent doing?')) || json({ firstOn, firstOff, asked });
  });
  check('v114wg_30_a_card_result_opens_the_page_at_its_card', 'A card\'s result opens the page through the same flags its buttons set, with that card in view (the filter back on All); the page\'s own result opens it as it was', () => {
    const calls: Array<Record<string, unknown>> = [];
    const none = (): void => undefined;
    const handlers: Record<V110FindCall, () => void> = { endTurn: none, saveGame: none, clearNotifications: none, uiRescue: none, toggleMap: none, openNegotiations: none, openTuningLab: none,
      openPipelineInspector: none, openReplayStudio: none, openLeaveMatch: none, openPresetManager: none, openImportExport: none, openAskDrawer: none, openDiagnosticsDrawer: none };
    const router: V110FindRouter = { updateUiState: patch => { calls.push(patch); }, navigateToSettings: none, setExperienceLayer: none, calls: handlers, labEntries: () => [], ask: none, notify: none, afterPaint: fn => fn(), scrollTo: () => true, press: () => true };
    const entry = merged.find(e => e.id === `${V114_FEATURE_FIND_PREFIX}sabotage`);
    const pageEntry = merged.find(e => e.id === V114_PAGE_FIND_ID);
    if (!entry || !pageEntry) return 'missing entries';
    const a = v110RunRoute(entry.route, router);
    const b = v110RunRoute(pageEntry.route, router);
    const avail = v110FindAvailability(v113LayeredEntry(entry, pageOn()), ctxFor(pageOn(), 'menu'));
    return (a === 'opened' && b === 'opened' && json(calls[0]) === json({ showWhatsInTheGame: true, v114Focus: 'sabotage', v114Filter: 'all', showFindAnything: false }) && json(calls[1]) === json({ showWhatsInTheGame: true, v114Focus: '', showFindAnything: false }) && avail.available) || json(calls);
  });

  // ---- 8. The window and the surface manager -------------------------------------------------------------------------------------------
  check('v114wg_31_page_has_its_own_id', 'The page is a window with an id of its own (whats_in_the_game, tier 6 like Settings, drawn one step above it and below decisions); the surface manager tracks it only while the switch is on, and Escape clears its flag', () => {
    const def = UI_SURFACE_REGISTRY[V114_SURFACE_ID];
    const rows: ReadonlyArray<V101SurfaceFlagEntry> = [{ flags: ['showSettings'], surfaceId: 'settings_hub' }];
    const onTable = v114SurfaceFlagTable(rows, true);
    const sink = v101SurfaceFlagSink.current;
    try {
      const tracking = new GlobalUISurfaceManager();
      tracking.syncWithUIState(v114SyncState({ showWhatsInTheGame: true }, pageOn()));
      const opened = tracking.getState().activeBlockingModal;
      const patch = v101EscapeFlagPatch(V114_SURFACE_ID, V114_ESCAPE_FLAGS[V114_SURFACE_ID], { showWhatsInTheGame: true });
      const idle = new GlobalUISurfaceManager();
      idle.syncWithUIState(v114SyncState({ showWhatsInTheGame: true }, { ...defaults(), whatsInTheGameEnabled: false } /* V11.0 (SECTION 20BU): UX-6 */));
      const untracked = idle.getState().activeBlockingModal;
      return (Boolean(def) && def.tier === 6 && def.isBlocking && def.allowEscapeClose === true && UI_Z_INDEX_TIERS[6] < UI_Z_INDEX_TIERS[7] && v114SurfaceFlagTable(rows, false) === rows && onTable.length === 2
        && onTable[1].surfaceId === V114_SURFACE_ID && v114SurfaceFlagTable(onTable, true) === onTable && opened === V114_SURFACE_ID && untracked !== V114_SURFACE_ID && json(patch) === json({ showWhatsInTheGame: false })) || json({ def, opened, untracked, patch });
    } finally { v101SurfaceFlagSink.current = sink; }
  });
  check('v114wg_32_dialog_semantics', 'The page is a labelled modal dialog: its heading names it, Escape closes it, the filter is a radio group, every switch says whether it is on, and each card is labelled by its name', () => {
    let closed = 0;
    const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => { if (e.key === 'Escape') closed += 1; };
    const view = page(pageOn(), { teamMode: true });
    const tree = v113Tree(V114WhatsInTheGameView({ ...noopView, view, onKeyDown, onClose: () => { closed += 10; } }));
    const dialog = byTestId(tree, 'v114-page');
    const heading = tree.find(n => n.type === 'h2');
    v113Fire(byTestId(tree, 'v114-close'), 'onClick');
    const switches = tree.filter(n => n.type === 'button' && String(n.props['data-testid'] || '').startsWith('v114-switch-'));
    const changeable = cardsOf(view).flatMap(c => c.switches).filter(s => !s.readOnly).length;
    const articles = tree.filter(n => n.type === 'article');
    return (dialog?.props.role === 'dialog' && dialog?.props['aria-modal'] === true && dialog?.props['aria-labelledby'] === v101DialogTitleId(V114_SURFACE_ID) && heading?.props.id === v101DialogTitleId(V114_SURFACE_ID)
      && dialog?.props.onKeyDown === onKeyDown && closed === 10 && Boolean(tree.find(n => n.props.role === 'radiogroup')) && switches.length === changeable && changeable === 107
      && switches.every(n => typeof n.props['aria-pressed'] === 'boolean' && typeof n.props['aria-label'] === 'string') && articles.length === cardsOf(view).length && articles.every(n => typeof n.props['aria-labelledby'] === 'string'))
      || json({ role: dialog?.props.role, closed, switches: switches.length, changeable, articles: articles.length });
  });

  // ---- 9. The map, walked: nothing is lost ---------------------------------------------------------------------------------------------------
  check('v114wg_33_map_walk_nothing_lost', 'Walk: every id of the map is still in the game and reachable — 61 + 28 surfaces and windows plus the page and the side panel, 87 + 2 sections plus the two new ones, 599 settings plus the 4 V11.0 switches, 17 shortcuts, 48 LAB cards and the 101 cards; every one is a Find Anything result (the 8 unused ids aside)', () => { // V11.0 (SECTION 20BR): the count in the name follows the side panel
    const counts = [V110_MAP_SURFACE_IDS.length, V110_MAP_WINDOW_IDS.length, V110_MAP_SECTION_IDS.length, V110_MAP_SETTING_KEYS.length, V110_MAP_SHORTCUT_IDS.length, V110_MAP_LAB_CARD_IDS.length, V114_MAP_CARDS.length];
    const registry = Object.keys(UI_SURFACE_REGISTRY);
    const sectionIds = [...SETTINGS_HUB_SECTION_INDEX.map(s => s.id), V110_BALANCE_LAB_SECTION.id];
    const targets = new Set(v115IndexFor(merged, { dockedPanelEnabled: true }).map(e => e.surfaceId).filter((id): id is string => Boolean(id))); // V11.0 (SECTION 20BR): the side panel is a result while its switch is on
    const lost = [
      ...V110_MAP_SURFACE_IDS.filter(id => !UI_SURFACE_REGISTRY[id]),
      ...V110_MAP_WINDOW_IDS.map(id => V110_MAP_WINDOW_ID_ALIASES[id] || id).filter(id => !UI_SURFACE_REGISTRY[id]),
      ...registry.filter(id => !V110_UNUSED_SURFACE_IDS.includes(id) && !targets.has(id) && !(id === 'find_anything' && merged.some(e => e.shortcutId === 'ctrl-k'))), // Find Anything's window is the box itself
      ...V110_MAP_SECTION_IDS.filter(id => !sectionIds.includes(id)),
      ...sectionIds.filter(id => !merged.some(e => e.kind === 'section' && e.sectionId === id)),
      ...keys.filter(k => !merged.some(e => e.id === `setting:${k}`)),
      ...V110_MAP_SETTING_KEYS.filter(k => !keys.includes(k)),
      ...V110_MAP_SHORTCUT_IDS.filter(id => !merged.some(e => e.kind === 'shortcut' && e.shortcutId === id)),
      ...V110_MAP_LAB_CARD_IDS.filter(id => !merged.some(e => e.kind === 'lab' && e.labCardId === id)),
      ...V114_MAP_CARDS.filter(([name]) => { const c = V114_CARDS.find(x => x.map === name); return !c || !merged.some(e => e.id === `${V114_FEATURE_FIND_PREFIX}${c.id}`); }).map(([name]) => name),
    ];
    return (json(counts) === json([61, 28, 87, 599, 17, 48, 101]) && registry.length === 61 + 28 + 1 + 1 && sectionIds.length === 87 + 2 + 1 + 1 + 1 + 1 + 1 && keys.length === 599 + 5 + 1 + 1 + 1 /* V11.3: + the Atlas's section and switch; V11.5: + the contested rules'; V12.0: + the safety check */ /* V11.0 (SECTION 20BU): + the classic switch's section and key */ /* V11.0 (SECTION 20BR): + the side panel's id, section and switch */ && lost.length === 0) || json({ counts, registry: registry.length, sections: sectionIds.length, lost: lost.slice(0, 10) });
  });

  // ---- 10. The labels and the Balance Lab's home ---------------------------------------------------------------------------------------------
  check('v114wg_34_twins_get_two_labels', '"Travel Discipline" and "Floating UI Conflict Control" each name two settings now, and no two of the 603 settings share a label', () => { // V11.0 (SECTION 20BR): the count in the name follows the side panel
    const labels = keys.map(v113SettingLabel);
    const dup = labels.filter((l, i) => labels.indexOf(l) !== i);
    const twins = V114_TWINS.map(([a, b]) => [v113SettingLabel(a), v113SettingLabel(b)]);
    return (dup.length === 0 && json(twins) === json([['Travel Discipline', 'Travel Discipline Strength'], ['Floating UI Conflict Control', 'Floating UI Conflict Control Options']])
      && v110SettingLabels('teamBrainTravelDiscipline')[0] === 'Travel Discipline Strength' && base.find(e => e.id === 'setting:conflictControlSettings')?.title === 'Floating UI Conflict Control Options') || json({ dup: dup.slice(0, 6), twins });
  });
  check('v114wg_35_real_labels_for_key_titled_settings', 'The two settings still titled with their key in words have real labels (Auto Mode Master Switch, Directive Budget Limit); no label is now its key in words with "Enabled"', () => {
    const literal = keys.filter(k => /Enabled$/.test(k) && v110Normalize(v113SettingLabel(k)) === v110KeyWords(k));
    return (json(V114_KEY_TITLED.map(v113SettingLabel)) === json(['Auto Mode Master Switch', 'Directive Budget Limit']) && literal.length === 0
      && V114_KEY_TITLED.every(k => base.find(e => e.id === `setting:${k}`)?.title === v113SettingLabel(k))) || json({ literal, now: V114_KEY_TITLED.map(v113SettingLabel) });
  });
  check('v114wg_36_balance_lab_home', "The Balance Lab's three settings live in 🔬 Records & tools › ⚖️ Balance Lab: two rows there write through the Activity Ledger window's own calls, Find Anything opens that section (classic and layered), and the group counts follow (Your rival 101, Records & tools 65, Help 65 with the side panel's switch)", () => { // V11.0 (SECTION 20BR): the count in the name follows the side panel
    const homes = V114_BALANCE_LAB_KEYS.map(k => v113HomeOf(k));
    const rows = V113_ROWS.filter(r => r.home === V114_BALANCE_LAB_HOME);
    const log: string[] = [];
    rows.forEach(r => v113FlipRow(r, false, v113RecordingWriters(log)));
    const classic = V114_BALANCE_LAB_KEYS.map(k => base.find(e => e.id === `setting:${k}`)?.route);
    const layered = V114_BALANCE_LAB_KEYS.map(k => { const e = base.find(x => x.id === `setting:${k}`); return e ? v113LayeredEntry(e, { settingsLayersEnabled: true }).route : null; });
    const lands = [...classic, ...layered].every(r => r && r.kind === 'settings' && r.section === V114_BALANCE_LAB_HOME && r.tab === 'replayDiag');
    const counts = v113GroupKeyCounts();
    return (homes.every(h => h === V114_BALANCE_LAB_HOME) && v113GroupOfHome(V114_BALANCE_LAB_HOME) === 'tools' && json(rows.map(r => r.key)) === json(['balanceLabEnabled', 'balanceLabSandboxMode'])
      && json(log) === json(['set:balanceLabEnabled=true|Balance Lab Enabled|Balance Lab', 'set:balanceLabSandboxMode=true|Balance Lab Sandbox Mode|Balance Lab']) && lands
      && counts.rival === 101 && counts.tools === 65 && counts.help === 67 /* V11.0 (SECTION 20BR): + the side panel; V11.3: + the Atlas switch; V12.0: + the safety check */ && !(V113_HOME_KEYS['aiStrategyLab.main'] || []).some(k => V114_BALANCE_LAB_KEYS.includes(k))) || json({ homes, rows: rows.map(r => r.key), log, lands, counts });
  });

  // ---- 11. Determinism, old saves -------------------------------------------------------------------------------------------------------------
  check('v114wg_37_no_clock_no_random', 'The page, its cards and its Find Anything results read no clock and draw no random number: their functions name none, and building and searching leave every random stream where it was', () => {
    const fns: Array<(...args: never[]) => unknown> = [v114BuildPage, v114CardView, v114NeedView, v114FlipSwitch, v114FindEntries, v114IndexFor, v114SynonymTargets, v114CardNeeds, v114AutoModeToggle, v114TeamBrainPatch, V114WhatsInTheGameView, useV114WhatsInTheGame, v114SurfaceFlagTable, v114SyncState];
    const text = fns.map(fn => String(fn)).join('\n');
    if (!/v114|switches|groups/.test(text)) return 'SKIPPED: the function text is not readable in this build';
    const banned = ['Math.random', 'Date.now', 'performance.now', 'new Date(', 'drawGameplayRandom', 'createSeededRng'].filter(word => text.includes(word));
    const before = json(captureRngState());
    page(pageOn()); page(pageOn(), { teamMode: true }, 'on'); v110FindResults(base, 'features', ctxFor(pageOn())); v110FindResults(base, 'sabotage', ctxFor(pageOn()));
    const again = json(page(pageOn())) === json(page(pageOn()));
    return (banned.length === 0 && json(captureRngState()) === before && again) || json({ banned, rng: json(captureRngState()) === before, again });
  });
  check('v114wg_38_rules_stamp_and_old_saves', 'The rules stamp stays 1010 with the page on or off, and real V9.7, V9.8 and V10.0 saves play the same days move for move with all three V11.0 switches on', () => {
    const stamps = [v101RulesVersionForNewMatch(pageOn()), v101RulesVersionForNewMatch(defaults())];
    const wrong: string[] = [];
    Object.keys(V101FX_OLD_SAVES).forEach(name => {
      const off = JSON.parse(V101FX_OLD_SAVES[name]) as SaveGameData;
      const onSave = JSON.parse(V101FX_OLD_SAVES[name]) as SaveGameData;
      onSave.gameSettings = { ...onSave.gameSettings, whatsInTheGameEnabled: true, settingsLayersEnabled: true, findAnythingEnabled: true };
      const a = v101fxPlayDays(off, 2); const b = v101fxPlayDays(onSave, 2);
      if (a.error || b.error || json(a) !== json(b) || a.humanActions + a.rivalActions === 0) wrong.push(`${name}: ${json({ a, b })}`.slice(0, 300));
    });
    return (json(stamps) === json([1010, 1010]) && V101_RULES_VERSION === 1010 && Object.keys(V101FX_OLD_SAVES).length >= 3 && wrong.length === 0) || json({ stamps, wrong });
  });
  check('v114wg_39_status_words', 'A card says whether its feature is on: On, Off, or "On · not active yet" when something it needs is missing (a national system in Explorer)', () => {
    const view = page(pageOn({ experienceMode: 'explorer' }));
    const tree = v113Tree(V114WhatsInTheGameView({ ...noopView, view }));
    const status = (id: string) => textOf(byTestId(tree, `v114-status-${id}`)?.props.children as React.ReactNode);
    const s = pageOn({ sabotageEnabled: true, experienceMode: 'full' });
    const rivalView = v114CardView(card('sabotage'), s, facts({ competitive: true }), ctxFor(s), base);
    return (status('national_industries') === 'On · not active yet' && status('dynamic_wagers') === 'Off' && viewOf(view, 'national_industries').on && !viewOf(view, 'national_industries').ready
      && rivalView.on && rivalView.ready && status('ai_memory') === 'On') || json({ industries: status('national_industries'), wagers: status('dynamic_wagers'), memory: status('ai_memory') });
  });
  check('v114wg_40_switch_row_and_settings_section', "The switch has its own row in Settings › Interface & Accessibility › 🧩 What's in the game (off by default), found by its key and label, and its section is in the Help, screen & sound group", () => {
    const row = v113Tree(V114SettingsBody({ on: false, onToggle: () => undefined, onOpen: () => undefined, onClassName: 'on', offClassName: 'off' }));
    const field = row.find(n => n.props['data-setting-key'] === 'whatsInTheGameEnabled');
    const byKey = v110FindSearch(base, 'whatsInTheGameEnabled', 3).map(h => h.entry.id);
    const byLabel = v110FindSearch(base, V114_LABEL, 10).map(h => h.entry.id);
    const sectionEntry = base.find(e => e.id === `section:${V114_SECTION_ID}`);
    return (Boolean(field) && field?.props.id === 'settings-field-whatsInTheGameEnabled' && byKey[0] === 'setting:whatsInTheGameEnabled' && byLabel.includes('setting:whatsInTheGameEnabled')
      && Boolean(sectionEntry) && V113_SECTION_GROUP[V114_SECTION_ID] === 'help' && v113SettingLabel('whatsInTheGameEnabled') === V114_LABEL) || json({ field: Boolean(field), byKey, byLabel: byLabel.slice(0, 4) });
  });
  return results;
}

