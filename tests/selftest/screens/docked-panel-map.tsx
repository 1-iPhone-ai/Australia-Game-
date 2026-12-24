// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { KEYBOARD_SHORTCUTS } from '../../../src/game/data/regions-challenges-goods';
import { createDefaultGameSettings, DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { captureRngState, sanitizeGameSettings, SMART_CONTROLLABLE_SETTINGS_REGISTRY, UI_SURFACE_REGISTRY } from '../../../src/game/core/helpers';
import { type GameSettingsState, type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { resolveIntentNavToUiPatch, SETTINGS_HUB_SECTION_INDEX } from '../../../src/game/assistants/guardian';
import { globalUISurfaceManager, GlobalUISurfaceManager } from '../../../src/game/screens/shared-parts';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createV95SaveFixture, V95_EXISTING_SUITES, V95_MATCH_SCOPED_SETTING_KEYS, V95_PROFILE_SCOPED_SETTING_KEYS, type V95SuiteSpec, validateSaveDataCore } from '../../../src/game/saves/stability-and-release-checks';
import { type FirstRunConcept, type FirstRunState, sanitizeFirstRunState } from '../../../src/game/screens/first-run';
import { V99_MATCH_DIALOG_FLAGS, V99_PERSISTED_PROFILE_SETTING_KEYS, withoutMatchScopedUi } from '../../../src/game/saves/session-safety';
import { resolveShortcutAction, V99_END_TURN_CHIP_CLASS, v99ShortcutOpenFlags } from '../../../src/game/screens/play-screen-v99';
import { V101_RULES_VERSION, v101RulesVersionForNewMatch } from '../../../src/game/data/foundations-v101';
import { v101DialogProps, v101DialogTitleId, v101EscapeFlagPatch, v101ShortcutGate, type V101SurfaceFlagEntry, v101SurfaceFlagSink } from '../../../src/game/screens/play-screen-v101';
import {
  buildV110FindIndex, V110_BALANCE_LAB_SECTION, v110FindAvailability, type V110FindCall, type V110FindContext, v110FindResults, type V110FindRouter,
  v110FindSearch, v110RunRoute,
} from '../../../src/game/screens/find-anything';
import { V113_SECTION_GROUP, v113GroupOfKey, v113HomeOf } from '../../../src/game/screens/settings-layers';
import { v113SettingLabel } from '../../../src/game/screens/find-anything-words';
import { V114_CARDS, V114_FEATURE_FIND_PREFIX, v114IndexWithFeatures, v114WindowEntry } from '../../../src/game/screens/whats-in-the-game';
import {
  useV115DockedPanel, useV115WideScreen, V115_DOCK_MIN_WIDTH, V115_DOCK_WIDTH_CSS, V115_DOCK_Z, V115_ESCAPE_FLAGS, V115_FIND_ID, V115_LABEL,
  V115_NOT_YOUR_TURN, V115_SECTION_ID, V115_SECTION_TITLE, V115_SURFACE_ID, V115_TABPANEL_ID, V115_TABS, V115_WIDE_QUERY, V115_WINDOWS,
  type V115AvailabilityInput, v115BuildPanelView, v115ClosePatch, v115DialogChildren, v115DockedCss, V115DockedPanel, V115DockedPanelView, v115DockMode,
  type V115DockMode, v115DockNormalize, v115DockOn, type V115DockUiState, v115FindEntry, type V115Held, v115IndexFor, v115InvestmentsWhere, v115NextIndex,
  v115OpenWindows, type V115PanelView, v115RememberedWindow, v115RescuePatch, v115RootStyle, v115SectionFieldKeys, V115SettingsBody,
  v115ShortcutOpenFlags, v115ShouldFocusTab, v115ShouldRestoreFocus, v115SlotFor, v115SurfaceFlagTable, v115SurfaceRegistryAdditions, v115SyncState,
  v115TabTarget, type V115Theme, type V115Window, v115WindowAvailability, type V115WindowFlag, type V115WindowKey, v115WindowOf,
} from '../../../src/game/screens/docked-panel';
import { AustraliaGame } from '../../../src/game/app/australia-game';
import { runV95ExistingSuite } from '../saves/stability-and-release-checks';
import { V101FX_OLD_SAVES, v101fxPlayDays } from '../data/foundations-v101';
import { v101RenderStatic, v101StaticRendererReady } from '../world/world-layer-honesty';
import { V101_SUITE_MANIFEST, v101CheckSuiteManifest } from '../core/engine-integrity';
import { V110_UNUSED_SURFACE_IDS } from '../data/foundations-v110';
import {
  V110_MAP_LAB_CARD_IDS, V110_MAP_SECTION_IDS, V110_MAP_SETTING_KEYS, V110_MAP_SHORTCUT_IDS, V110_MAP_SURFACE_IDS, V110_MAP_WINDOW_ID_ALIASES,
  V110_MAP_WINDOW_IDS,
} from './find-anything';
import { v113Tree, type V113TreeNode } from './find-anything-words';
import { V114_MAP_CARDS } from './whats-in-the-game';
import { isV115SettingKeyName, V115_SUITE_IDS, v115WideEnough } from './docked-panel';
// </imports>
/** The map after UX-5 (V11.0_UX_MAP.md §4): the plan column's decisions (12 V10.1 ids and the 5 UX-2 added), the six action windows and
 *  Loans that wait for a later round, and the 24 tool windows that stay as they are. */
export const V115_MAP_DECISION_IDS: readonly string[] = [
  'major_transition_confirmation_modal', 'save_load_modal', 'campaign_select_modal', 'narrative_decision_modal', 'approval_dialog', 'treasury_requests_dialog',
  'governor_exception_dialog', 'guardian_warning_modal', 'dependency_auto_fix_modal', 'day_transition_overlay', 'double_or_nothing_modal', 'rescue_emergency_overlay',
  'copilot_proposal', 'leave_match_dialog', 'confirmation_dialog', 'load_preview_modal', 'diplomatic_breach_prompt',
];

export const V115_MAP_ACTION_WINDOW_IDS: readonly string[] = ['negotiation_center', 'regional_contracts_modal', 'infrastructure_projects_modal', 'expeditions_relics_modal', 'shop_modal', 'sabotage_modal', 'advanced_loans_modal'];

export const V115_MAP_TOOL_WINDOW_IDS: readonly string[] = [
  'settings_hub', 'quick_actions_customizer', 'guardian_ai_center', 'ai_command_center_modal', 'ask_game_ai', 'strategy_planner', 'replay_viewer', 'activity_ledger',
  'developer_diagnostics', 'overseer_dashboard', 'auditor_dashboard', 'human_automation_dashboard', 'what_if_timelines_modal', 'crisis_management_modal',
  'campaign_progression_modal', 'fog_of_war_intel_modal', 'scenario_builder_modal', 'career_progression_modal', 'ai_rivalry_modal', 'stats_modal', 'end_game_modes',
  'ai_stats', 'determinism_audit_modal', 'save_migration_modal',
];


export function runV115DockedPanelSelfTests(): V9SelfTestResult[] {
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
  const inList = (list: readonly string[], key: string): boolean => list.includes(key);
  const keys = Object.keys(DEFAULT_GAME_SETTINGS);
  const base = buildV110FindIndex();
  const defaults = (): GameSettingsState => createDefaultGameSettings();
  const dockOn = (over: Partial<GameSettingsState> = {}): GameSettingsState => ({ ...createDefaultGameSettings(), dockedPanelEnabled: true, ...over });
  const theme: V115Theme = { card: 'card', border: 'border', text: 'text', button: 'button', buttonSecondary: 'secondary', shadow: 'shadow' };
  const free: V115AvailabilityInput = { humanTurn: true, firstRun: null, investmentsOn: true, investmentsWhere: 'Settings › Gameplay & Rules › Gameplay Expansions' };
  const win = (key: V115WindowKey): V115Window => v115WindowOf(key);
  const openOnly = (key: V115WindowKey | null): V115DockUiState => { const ui = v115ClosePatch(); if (key) ui[win(key).flag] = true; return ui; };
  const openKeys = (ui: V115DockUiState): string[] => v115OpenWindows(ui).map(w => w.key);
  // Apply an opener's patch the way updateUiState does (functional or plain), through the normaliser.
  const apply = (prev: V115DockUiState, patch: V115DockUiState | ((p: V115DockUiState) => V115DockUiState), mode: V115DockMode = 'docked'): V115DockUiState =>
    v115DockNormalize(prev, typeof patch === 'function' ? patch(prev) : { ...prev, ...patch }, mode);
  // A router that records nothing but the interface patches (typed: every one of Find Anything's calls is a no-op here).
  const noop = (): void => undefined;
  const calls: Record<V110FindCall, () => void> = { endTurn: noop, saveGame: noop, clearNotifications: noop, uiRescue: noop, toggleMap: noop, openNegotiations: noop, openTuningLab: noop,
    openPipelineInspector: noop, openReplayStudio: noop, openLeaveMatch: noop, openPresetManager: noop, openImportExport: noop, openAskDrawer: noop, openDiagnosticsDrawer: noop };
  const routerFor = (onPatch: (patch: Readonly<Record<string, unknown>>) => void): V110FindRouter => ({ updateUiState: onPatch, navigateToSettings: noop, setExperienceLayer: noop, calls, labEntries: () => [], ask: noop, notify: noop, afterPaint: noop, scrollTo: () => false, press: () => false });
  // The panel's part of an interface patch (the six flags and its own keys), read with type checks.
  const patchFrom = (r: Readonly<Record<string, unknown>>): V115DockUiState => {
    const out: V115DockUiState = {};
    V115_WINDOWS.forEach(w => { const v = r[w.flag]; if (typeof v === 'boolean') out[w.flag] = v; });
    if (typeof r.v115DockOpen === 'boolean') out.v115DockOpen = r.v115DockOpen;
    return out;
  };
  const withSink = <R,>(fn: () => R): R => { const sink = v101SurfaceFlagSink.current; try { return fn(); } finally { v101SurfaceFlagSink.current = sink; } };
  const v101Table = (): ReadonlyArray<V101SurfaceFlagEntry> => withSink(() => { new GlobalUISurfaceManager().syncWithUIState({}); return v101SurfaceFlagSink.current || []; });
  const view = (key: V115WindowKey, input: V115AvailabilityInput = free, ui: V115DockUiState = openOnly(key)): V115PanelView => v115BuildPanelView(win(key), input, ui);
  const tree = (v: V115PanelView, children: React.ReactNode = null): V113TreeNode[] => v113Tree(V115DockedPanelView({ view: v, theme, onTab: () => undefined, onSide: () => undefined, onClose: () => undefined, children }));
  const firstRun = (unlocked: FirstRunConcept[]): FirstRunState | null => sanitizeFirstRunState({ version: 1, active: true, unlocked, unlockLog: [], lastUnlockDay: null, startChallenges: 0, outcome: null, finishedDay: null });
  // A window element built the way the six are: a backdrop, a dialog box with the dialog props, and the header, body and footer inside.
  const fakeWindow = (onClose: () => void): { element: React.ReactElement; header: React.ReactElement; body: React.ReactElement; footer: React.ReactElement } => {
    const header = <div key="h" data-part="header"><h3 id={v101DialogTitleId('travel')}>✈️ Travel</h3><button type="button" aria-label="Close" onClick={onClose}>✕</button></div>;
    const body = <div key="b" data-part="body" className="flex-1 min-h-0 overflow-y-auto">regions</div>;
    const footer = <div key="f" data-part="footer"><button type="button" onClick={onClose}>Close</button></div>;
    const element = <div className="fixed inset-0" onClick={onClose}><div onClick={e => e.stopPropagation()} {...v101DialogProps('travel', true)}>{header}{body}{footer}</div></div>;
    return { element, header, body, footer };
  };

  // ---- 1. The switch ------------------------------------------------------------------------------------------------------------------------
  check('v115dp_01_switch_defaults_off', 'The side panel is on by default since UX-6 (it was off), only a real boolean changes it, and it is read with === true' /* V11.0 (SECTION 20BU): UX-6 */, () => {
    const d = defaults();
    const junk = sanitizeGameSettings({ ...d, dockedPanelEnabled: 'yes' });
    const one = sanitizeGameSettings({ ...d, dockedPanelEnabled: 1 });
    const yes = sanitizeGameSettings({ ...d, dockedPanelEnabled: true });
    return (DEFAULT_GAME_SETTINGS.dockedPanelEnabled === true /* V11.0 (SECTION 20BU): UX-6 */ && d.dockedPanelEnabled === true && junk.dockedPanelEnabled === true && one.dockedPanelEnabled === true
      && yes.dockedPanelEnabled === true && v115DockOn(d) && !v115DockOn({ ...d, dockedPanelEnabled: false }) && !v115DockOn({ dockedPanelEnabled: 'true' }) && !v115DockOn(null) && v115DockOn({ dockedPanelEnabled: true })) || json({ junk: junk.dockedPanelEnabled, one: one.dockedPanelEnabled });
  });
  check('v115dp_02_switch_is_a_profile_setting', 'It is a profile setting (remembered between visits, never written into or read back from a save), filed under Interface & Accessibility with no version in its title, in the Help, screen & sound group, and the catalog describes it', () => {
    const save: SaveGameData = JSON.parse(json(createV95SaveFixture()));
    save.gameSettings = { ...save.gameSettings, dockedPanelEnabled: true };
    const restored = validateSaveDataCore(save).gameSettings;
    const sections = SETTINGS_HUB_SECTION_INDEX.filter(s => inList(s.fieldKeys, 'dockedPanelEnabled'));
    const catalog = SMART_CONTROLLABLE_SETTINGS_REGISTRY.find(row => row.key === 'dockedPanelEnabled');
    return (V95_PROFILE_SCOPED_SETTING_KEYS.includes('dockedPanelEnabled') && !inList(V95_MATCH_SCOPED_SETTING_KEYS, 'dockedPanelEnabled')
      && V99_PERSISTED_PROFILE_SETTING_KEYS.includes('dockedPanelEnabled') && !('dockedPanelEnabled' in restored) && sections.length === 1 && sections[0].id === V115_SECTION_ID
      && sections[0].tab === 'interfaceAcc' && sections[0].title === V115_SECTION_TITLE && !/v\d|new in/i.test(sections[0].title) && Boolean(catalog) && catalog?.label === V115_LABEL && catalog?.defaultValue === true /* V11.0 (SECTION 20BU): UX-6 */
      && isV115SettingKeyName('dockedPanelEnabled') && v113HomeOf('dockedPanelEnabled') === V115_SECTION_ID && v113GroupOfKey('dockedPanelEnabled') === 'help' && v113SettingLabel('dockedPanelEnabled') === V115_LABEL)
      || json({ restored: 'dockedPanelEnabled' in restored, sections: sections.map(s => s.id), catalog: Boolean(catalog), home: v113HomeOf('dockedPanelEnabled') });
  });
  check('v115dp_03_suite_registered', 'v115dp is registered once, quick tier, right after v114wg, and the suite manifest is whole', () => {
    const spec = V95_EXISTING_SUITES.filter(s => s.id === 'v115dp');
    const ids = V95_EXISTING_SUITES.map(s => s.id);
    const problems = v101CheckSuiteManifest(V95_EXISTING_SUITES);
    return (spec.length === 1 && spec[0].tier === 'quick' && spec[0].label.startsWith('V11.0 ') && ids.indexOf('v115dp') === ids.indexOf('v114wg') + 1 && json(V115_SUITE_IDS) === json(['v115dp'])
      && V101_SUITE_MANIFEST.some(([fn, where]) => fn === 'runV115DockedPanelSelfTests' && where === 'v115dp') && problems.length === 0) || json({ spec: spec.length, problems });
  });
  check('v115dp_04_off_changes_nothing', 'Off, nothing changes: every update, table, state, key flag set and index is handed back as the very same object, a window is drawn from its very own element, the rescue adds nothing, and no panel is drawn', () => {
    const prev = openOnly('travel');
    const next = { ...prev, showChallenges: true };
    const rows: ReadonlyArray<V101SurfaceFlagEntry> = [{ flags: ['showTravelModal'], surfaceId: 'travel_modal' }];
    const flags = v99ShortcutOpenFlags(next);
    const { element } = fakeWindow(() => undefined);
    const held: V115Held[] = [];
    const off: GameSettingsState = { ...defaults(), dockedPanelEnabled: false }; // V11.0 (SECTION 20BU): off is an explicit false now (on by default)
    const drawn = v115SlotFor(v115DockMode(off, true, true), held, 'travel', element);
    return (v115DockNormalize(prev, next, 'off') === next && v115SurfaceFlagTable(rows, false) === rows && v115SyncState(next, 'off') === next && v115ShortcutOpenFlags(flags, 'off') === flags
      && json(v115RescuePatch('off')) === '{}' && v115IndexFor(base, off) === base && drawn === element && held.length === 0 && v115RootStyle(false) === undefined) // V11.0 (SECTION 20BU): off is an explicit false
      || json({ normalize: v115DockNormalize(prev, next, 'off') === next, rescue: v115RescuePatch('off') });
  });
  check('v115dp_05_where_the_panel_is_used', 'The panel is used only with the switch on, in a match, on a screen at least 1024 px wide; narrower (or outside a match) the six open as windows, and off the game is as before', () => {
    const on = dockOn();
    const modes = [v115DockMode({ ...defaults(), dockedPanelEnabled: false } /* V11.0 (SECTION 20BU): UX-6 */, true, true), v115DockMode(on, true, true), v115DockMode(on, true, false), v115DockMode(on, false, true), v115DockMode(null, true, true)];
    const widths = [1023, 1024, 1280, 390, Number.NaN].map(v115WideEnough);
    return (json(modes) === json(['off', 'docked', 'windows', 'windows', 'off']) && json(widths) === json([false, true, true, false, false]) && V115_DOCK_MIN_WIDTH === 1024 && V115_WIDE_QUERY === '(min-width: 1024px)') || json({ modes, widths });
  });

  // ---- 2. Five tabs over the six windows, which keep their ids ----------------------------------------------------------------------------
  check('v115dp_06_five_tabs_in_order', 'Five tabs, in the brief\'s order: Market (Sell and Buy inside), Challenges, Travel, Workshop, Investments; together they hold the six windows, each once', () => {
    const held = V115_TABS.flatMap(t => t.windows);
    const market = V115_TABS.find(t => t.id === 'market');
    return (json(V115_TABS.map(t => t.id)) === json(['market', 'challenges', 'travel', 'workshop', 'investments']) && json(market?.windows) === json(['sell', 'buy'])
      && held.length === 6 && new Set(held).size === 6 && json(held.slice().sort()) === json(V115_WINDOWS.map(w => w.key).sort()) && V115_WINDOWS.every(w => V115_TABS.find(t => t.id === w.tab)?.windows.includes(w.key))) || json(V115_TABS.map(t => [t.id, t.windows]));
  });
  check('v115dp_07_six_windows_keep_their_ids', 'The six windows keep their ids, unchanged: each is still a blocking window of its own (tier 6, a backdrop, Escape closes it), opened by its own flag in V10.1\'s table, with its dialog title id', () => {
    const table = v101Table();
    const want: Array<[V115WindowFlag, string]> = [['showMarket', 'market_modal'], ['showResourceMarket', 'resource_market_modal'], ['showChallenges', 'challenges_modal'], ['showTravelModal', 'travel_modal'], ['showWorkshop', 'workshop_modal'], ['showInvestments', 'investments_modal']];
    const bad = want.filter(([flag, id]) => {
      const def = UI_SURFACE_REGISTRY[id];
      const row = table.find(r => r.flags.includes(flag));
      const w = V115_WINDOWS.find(x => x.flag === flag);
      return !def || def.id !== id || !def.isBlocking || !def.hasBackdrop || def.tier !== 6 || def.category !== 'modal' || def.allowEscapeClose !== true || !row || row.surfaceId !== id || !w || w.surfaceId !== id;
    }).map(([flag]) => flag);
    return (bad.length === 0 && table.length >= 50) || json({ bad, rows: table.length });
  });
  check('v115dp_08_panel_has_its_own_id', 'The panel has its own window id (docked_panel): a side panel in the side-drawer zone, never blocking, no backdrop, Escape closes it; the registry has 61 + 28 + 1 + 1 ids', () => {
    const def = UI_SURFACE_REGISTRY[V115_SURFACE_ID];
    const added = v115SurfaceRegistryAdditions();
    return (Boolean(def) && def.id === 'docked_panel' && def.isBlocking === false && def.hasBackdrop === false && def.category === 'panel' && def.reservedZone === 'side-drawer' && def.allowEscapeClose === true && def.tier === 5
      && Object.keys(added).length === 1 && Object.keys(UI_SURFACE_REGISTRY).length === 61 + 28 + 1 + 1) || json({ def, total: Object.keys(UI_SURFACE_REGISTRY).length });
  });
  check('v115dp_09_docked_table', 'Docked, the surface manager\'s table maps the six windows\' own flags to docked_panel; their ids keep their rows (with the alias flags nothing sets), every other row is the very same object, and one row is added', () => {
    const v101 = v101Table();
    const docked = v115SurfaceFlagTable(v101, true);
    const mine = new Set<string>(V115_WINDOWS.map(w => w.flag));
    const panel = docked.filter(r => r.surfaceId === V115_SURFACE_ID);
    const others = v101.filter(r => !r.flags.some(f => mine.has(f)));
    const untouched = others.every(r => docked.includes(r));
    const kept = V115_WINDOWS.every(w => docked.some(r => r.surfaceId === w.surfaceId && !r.flags.some(f => mine.has(f))));
    const twice = v115SurfaceFlagTable(docked, true);
    return (panel.length === 1 && json(panel[0].flags) === json(V115_WINDOWS.map(w => w.flag)) && docked.length === v101.length + 1 && untouched && kept && twice.filter(r => r.surfaceId === V115_SURFACE_ID).length === 1)
      || json({ panel, rows: [v101.length, docked.length], untouched, kept });
  });
  check('v115dp_10_manager_tracks_a_side_panel', 'With the panel docked the surface manager tracks docked_panel as the open side panel and nothing blocks; without it the same flag opens the blocking Travel window, as in V10.1', () => withSink(() => {
    const a = new GlobalUISurfaceManager();
    const b = new GlobalUISurfaceManager();
    try {
      a.syncWithUIState(v115SyncState({ showTravelModal: true }, 'docked'));
      b.syncWithUIState(v115SyncState({ showTravelModal: true }, 'windows'));
      const sa = a.getState(); const sb = b.getState();
      return (sa.activeSidePanel === V115_SURFACE_ID && sa.activeBlockingModal === null && !a.hasBlockingModal() && sa.isBackgroundBlocked === false && sa.hasBackdrop === false && !a.isWidgetSuppressed('quick_actions')
        && sb.activeBlockingModal === 'travel_modal' && b.hasBlockingModal()) || json({ docked: [sa.activeSidePanel, sa.activeBlockingModal], windows: sb.activeBlockingModal });
    } finally { a.closeAllSurfaces(); b.closeAllSurfaces(); }
  }));

  // ---- 3. One tab at a time, and every way in opens its tab -------------------------------------------------------------------------------
  check('v115dp_11_one_tab_at_a_time', 'Docked, opening a window opens its tab and closes the one that was open; the tab (and Market\'s half) is remembered; a close, or opening the one already open, changes nothing else; as windows, nothing is closed', () => {
    const a = apply(openOnly('travel'), { showChallenges: true });
    const b = apply(a, { showChallenges: false });
    const c = apply(openOnly('sell'), { showWorkshop: true, showMarket: false }); // the Sell Market's own "🔨 Workshop" button
    const same = openOnly('travel');
    const d = apply(same, { showTravelModal: true });
    const asWindows = apply(openOnly('travel'), { showChallenges: true }, 'windows');
    return (json(openKeys(a)) === json(['challenges']) && a.v115DockTab === 'challenges' && openKeys(b).length === 0 && b.v115DockTab === 'challenges' && json(openKeys(c)) === json(['workshop']) && c.v115DockTab === 'workshop'
      && json(openKeys(d)) === json(['travel']) && json(openKeys(asWindows)) === json(['challenges', 'travel']) && asWindows.v115DockTab === 'challenges') || json({ a: openKeys(a), c: openKeys(c), asWindows: openKeys(asWindows) });
  });
  check('v115dp_12_every_opener_opens_its_tab', 'Every way in opens its tab, whatever tab was open: the action bar and quick bar buttons, the C T R M W keys, Intelligence and Co-Pilot "Open …" buttons (openIntentNav), the Ask deep links, the character abilities and the Sell Market\'s Workshop button', () => {
    const toggle = (flag: V115WindowFlag) => (p: V115DockUiState): V115DockUiState => { const out: V115DockUiState = { ...p }; out[flag] = p[flag] !== true; return out; };
    const openers: Array<[string, V115DockUiState | ((p: V115DockUiState) => V115DockUiState), V115WindowKey]> = [
      ['bar challenges', { showChallenges: true }, 'challenges'], ['bar travel', { showTravelModal: true }, 'travel'], ['bar market', { showMarket: true }, 'sell'],
      ['bar resource market', { showResourceMarket: true }, 'buy'], ['bar workshop', { showWorkshop: true }, 'workshop'], ['bar investments', { showInvestments: true }, 'investments'],
      ['key C', toggle('showChallenges'), 'challenges'], ['key T', toggle('showTravelModal'), 'travel'], ['key R', toggle('showMarket'), 'sell'], ['key M', toggle('showResourceMarket'), 'buy'], ['key W', toggle('showWorkshop'), 'workshop'],
      ['nav workshop', resolveIntentNavToUiPatch('workshop'), 'workshop'], ['nav market', resolveIntentNavToUiPatch('market'), 'sell'], ['nav resource market', resolveIntentNavToUiPatch('resource_market'), 'buy'],
      ['nav travel', resolveIntentNavToUiPatch('travel'), 'travel'], ['nav investments', resolveIntentNavToUiPatch('investments'), 'investments'], ['nav challenges', resolveIntentNavToUiPatch('challenges'), 'challenges'],
      ['ask economy', { showResourceMarket: true }, 'buy'], ['ask workshop', { showWorkshop: true }, 'workshop'], ['ask travel (and the map)', patchFrom({ showTravelModal: true, showMap: true }), 'travel'],
      ['Market Insight', { showMarket: true }, 'sell'], ['Scout Ahead', { showTravelModal: true }, 'travel'], ['Sell Market › Workshop', { showWorkshop: true, showMarket: false }, 'workshop'],
    ];
    const wrong: string[] = [];
    openers.forEach(([name, patch, want]) => {
      [null, ...V115_WINDOWS.map(w => w.key)].filter(k => k !== want).forEach(from => {
        const after = apply(openOnly(from), patch);
        if (json(openKeys(after)) !== json([want]) || after.v115DockTab !== win(want).tab || (win(want).side && after.v115DockSide !== win(want).side)) wrong.push(`${name} from ${from}: ${json(openKeys(after))}`);
      });
    });
    return (wrong.length === 0 && openers.length === 23) || wrong.slice(0, 6).join(' | ');
  });
  check('v115dp_13_one_way_through_updateUiState', 'Every way in goes through updateUiState, which hands each update to v115DockNormalize; no other write raises one of the six flags; the six windows are drawn through v115Dock.slot, and the panel once', () => {
    const src = String(AustraliaGame);
    if (!/\bupdateUiState\b/.test(src) || !/showTravelModal/.test(src)) return 'SKIPPED: the component source is not readable in this build (minified), so the writes could not be read';
    // The text of one call: from "setUiState(" to its closing parenthesis.
    const callAt = (at: number): string => { let depth = 0; for (let i = at; i < src.length; i++) { const ch = src[i]; if (ch === '(') depth++; else if (ch === ')') { depth--; if (depth === 0) return src.slice(at, i + 1); } } return src.slice(at); };
    const def = src.match(/const updateUiState = (?:\(0, [\w$]+\.)?useCallback\)?\(\(updates[^)]*\) => \{\s*setUiState\(\(?prev\)? => v115DockNormalize\(prev,/); // the bundled form reads (0, import_react.useCallback)
    const raw = [...src.matchAll(/setUiState\(/g)].map(m => callAt(m.index || 0)).filter(s => !/^setUiState\(\(?prev\)? => v115DockNormalize/.test(s));
    const raises = raw.filter(s => V115_WINDOWS.some(w => new RegExp(`${w.flag}\\s*:\\s*true`).test(s)));
    const slots = new Set([...src.matchAll(/v115Dock\.slot\(\s*["'](sell|buy|challenges|travel|workshop|investments)["']/g)].map(m => m[1]));
    const nodes = (src.match(/v115Dock\.node\(\)/g) || []).length;
    return (Boolean(def) && raw.length >= 20 && raises.length === 0 && slots.size === 6 && nodes === 1) || json({ def: Boolean(def), raw: raw.length, raises: raises.map(s => s.slice(0, 80)), slots: [...slots], nodes });
  });
  check('v115dp_14_find_anything_results_open_tabs', 'Find Anything: each of the six windows\' results opens its tab through its own route (closing Find Anything), whatever was open; the results are the same ones as before', () => {
    const ids: Array<[string, V115WindowKey]> = [['screen:market_modal', 'sell'], ['screen:resource_market_modal', 'buy'], ['screen:challenges_modal', 'challenges'], ['screen:travel_modal', 'travel'], ['screen:workshop_modal', 'workshop'], ['screen:investments_modal', 'investments']];
    const wrong: string[] = [];
    ids.forEach(([id, want]) => {
      const entry = base.find(e => e.id === id);
      if (!entry) { wrong.push(`${id}: missing`); return; }
      let state: V115DockUiState = openOnly(want === 'travel' ? 'sell' : 'travel');
      v110RunRoute(entry.route, routerFor(patch => { state = apply(state, patchFrom(patch)); }));
      if (json(openKeys(state)) !== json([want]) || entry.surfaceId !== win(want).surfaceId) wrong.push(`${id}: ${json(openKeys(state))}`);
    });
    return wrong.length === 0 || wrong.join(' | ');
  });
  check('v115dp_15_feature_cards_open_tabs', 'What\'s in the game: every card whose window is one of the six (the four challenge cards and Regional investments) opens its tab through the card\'s own route', () => {
    const cards = V114_CARDS.filter(c => { const e = v114WindowEntry(c, base); return Boolean(e && e.route.kind === 'ui' && V115_WINDOWS.some(w => e.route.kind === 'ui' && e.route.patch[w.flag] === true)); });
    const wrong: string[] = [];
    cards.forEach(c => {
      const e = v114WindowEntry(c, base);
      if (!e || e.route.kind !== 'ui') return;
      const want = V115_WINDOWS.find(w => e.route.kind === 'ui' && e.route.patch[w.flag] === true);
      const after = apply(openOnly('workshop'), patchFrom(e.route.patch));
      if (!want || json(openKeys(after)) !== json([want.key])) wrong.push(`${c.id}: ${json(openKeys(after))}`);
    });
    return (cards.length === 5 && wrong.length === 0 && json(cards.map(c => c.id).sort()) === json(['challenge_approaches', 'dynamic_wagers', 'more_challenges', 'procedural_challenges', 'regional_investments'])) || json({ cards: cards.map(c => c.id), wrong });
  });
  check('v115dp_16_keys_work_while_it_is_open', 'Docked, the open panel holds no key back: C T R M W open their tabs, G the map and Space ends the turn; behind a real window or decision only Escape acts, as before; as windows (and off) an open window holds the keys back, as in V10.1', () => {
    const decide = (key: string, ui: V115DockUiState, mode: V115DockMode, modalOpen = false) => resolveShortcutAction({ key, ctrl: false, meta: false, alt: false, repeat: false, focusKind: 'none', focusInOverlay: false, modalOpen, confirmOpen: false, openFlags: v115ShortcutOpenFlags(v99ShortcutOpenFlags(ui), mode) }).action;
    const open = openOnly('travel');
    const docked = ['c', 't', 'r', 'm', 'w', 'g', ' '].map(k => decide(k, open, 'docked'));
    const behind = ['c', ' ', 'escape'].map(k => decide(k, open, 'docked', true));
    const windows = ['c', ' ', 't'].map(k => decide(k, open, 'windows'));
    return (json(docked) === json(['openChallenges', 'openTravel', 'openResources', 'openResourceMarket', 'openWorkshop', 'openMap', 'endTurn']) && json(behind) === json([null, null, 'closeModal'])
      && json(windows) === json([null, null, 'openTravel'])) || json({ docked, behind, windows });
  });
  check('v115dp_17_r_and_m_open_the_two_halves', 'R and M open the Sell and Buy halves of Market; the Market tab opens the half last open (Sell the first time), and the other half when that one cannot open now', () => {
    const r = apply(openOnly('travel'), { showMarket: true });
    const m = apply(r, { showResourceMarket: true });
    const fresh = v115TabTarget('market', {}, free).win?.key;
    const remembered = v115TabTarget('market', { v115DockTab: 'travel', v115DockSide: 'buy' }, free).win?.key; // Buy was last open in Market, Travel since
    const locked = v115TabTarget('market', { v115DockTab: 'market', v115DockSide: 'buy' }, { ...free, firstRun: firstRun(['travel', 'challenge', 'sell']) }).win?.key;
    return (json(openKeys(r)) === json(['sell']) && r.v115DockSide === 'sell' && json(openKeys(m)) === json(['buy']) && m.v115DockTab === 'market' && m.v115DockSide === 'buy' && fresh === 'sell' && remembered === 'buy' && locked === 'sell')
      || json({ r: openKeys(r), m: openKeys(m), fresh, remembered, locked });
  });
  check('v115dp_18_guided_first_match', 'The guided first match: a tab opens only what its button would show — Travel, Challenges and Sell from the start; Buy, Workshop and Investments wait, with the very words the keys use', () => {
    const fr = firstRun(['travel', 'challenge', 'sell']);
    const input = { ...free, firstRun: fr };
    const avail = V115_WINDOWS.map(w => [w.key, v115WindowAvailability(w, input).available]);
    const workshop = v115WindowAvailability(win('workshop'), input).reason;
    const keyGate = v101ShortcutGate('openWorkshop', { firstRun: fr, alreadyOpen: false }).message;
    const unlocked = v115WindowAvailability(win('workshop'), { ...free, firstRun: firstRun(['travel', 'challenge', 'sell', 'trade', 'crafting']) }).available;
    const v = view('travel', input);
    return (json(avail) === json([['sell', true], ['buy', false], ['challenges', true], ['travel', true], ['workshop', false], ['investments', false]]) && workshop === keyGate && /not unlocked yet/.test(workshop) && unlocked
      && json(v.tabs.map(t => [t.id, t.available])) === json([['market', true], ['challenges', true], ['travel', true], ['workshop', false], ['investments', false]])) || json({ avail, workshop, keyGate });
  });
  check('v115dp_19_investments_and_the_turn', 'Investments is a tab of its own, dimmed with its reason (and where its switch is) while regional investments are off; on the rival\'s turn the other tabs wait, as the buttons do', () => {
    const off = view('travel', { ...free, investmentsOn: false });
    const inv = off.tabs.find(t => t.id === 'investments');
    const rival = view('travel', { ...free, humanTurn: false });
    const where = v115InvestmentsWhere(defaults());
    return (Boolean(inv) && inv?.available === false && /Regional investments are off/.test(inv?.reason || '') && /Gameplay/.test(inv?.reason || '') && /Settings/.test(where)
      && rival.tabs.every(t => t.selected ? t.available : !t.available && t.reason === V115_NOT_YOUR_TURN) && v115TabTarget('investments', {}, { ...free, investmentsOn: false }).win === null) || json({ inv, where, rival: rival.tabs.map(t => [t.id, t.available]) });
  });

  // ---- 4. A labelled region with a tab list, not a dialog ---------------------------------------------------------------------------------
  check('v115dp_20_region_and_tab_list', 'The panel is a labelled region with a tab list of five tabs (one selected, roving tabindex, each controlling the tab panel, with its keys), a labelled close button and a tab panel labelled by its tab; it is not a dialog', () => {
    const t = tree(view('travel'));
    const region = t.find(n => n.props['data-testid'] === 'v115-docked-panel');
    const tabs = t.filter(n => n.props.role === 'tab');
    const panel = t.find(n => n.props.role === 'tabpanel');
    const close = t.find(n => n.props['data-testid'] === 'v115-close');
    return (Boolean(region) && region?.type === 'section' && region?.props.role === 'region' && region?.props['aria-label'] === 'Side panel' && !t.some(n => n.props.role === 'dialog' || n.props['aria-modal'] !== undefined)
      && t.filter(n => n.props.role === 'tablist').length === 1 && tabs.length === 5 && tabs.filter(n => n.props['aria-selected'] === true).length === 1 && tabs.filter(n => n.props.tabIndex === 0).length === 1
      && tabs.every(n => n.props['aria-controls'] === V115_TABPANEL_ID) && tabs.find(n => n.props.id === 'v115-tab-travel')?.props['aria-keyshortcuts'] === 'T' && panel?.props.id === V115_TABPANEL_ID
      && panel?.props['aria-labelledby'] === 'v115-tab-travel' && close?.props['aria-label'] === 'Close side panel') || json({ region: region?.props.role, tabs: tabs.length, panel: panel?.props['aria-labelledby'] });
  });
  check('v115dp_21_market_has_sell_and_buy', 'Market shows its two halves as a second tab list (Sell (R), Buy (M)), one selected, and the tab panel is labelled by both tabs; the other tabs show none', () => {
    const t = tree(view('buy'));
    const lists = t.filter(n => n.props.role === 'tablist');
    const sides = t.filter(n => typeof n.props.id === 'string' && String(n.props.id).startsWith('v115-side-') && n.props.role === 'tab');
    const panel = t.find(n => n.props.role === 'tabpanel');
    const travel = tree(view('travel')).filter(n => n.props.role === 'tablist').length;
    return (lists.length === 2 && lists[1].props['aria-label'] === 'Market: sell or buy' && sides.length === 2 && sides.find(n => n.props.id === 'v115-side-buy')?.props['aria-selected'] === true
      && sides.find(n => n.props.id === 'v115-side-sell')?.props['aria-keyshortcuts'] === 'R' && panel?.props['aria-labelledby'] === 'v115-tab-market v115-side-buy' && travel === 1) || json({ lists: lists.length, sides: sides.length, panel: panel?.props['aria-labelledby'] });
  });
  check('v115dp_22_arrow_keys_change_tabs', 'Arrow keys change tabs: → and ← move to the next and previous tab that can open (wrapping), Home and End to the first and last; any other key is the page\'s', () => {
    const all = [true, true, true, true, true];
    const some = [true, false, true, false, false];
    const got = [v115NextIndex(all, 2, 'ArrowRight'), v115NextIndex(all, 4, 'ArrowRight'), v115NextIndex(all, 0, 'ArrowLeft'), v115NextIndex(all, 3, 'Home'), v115NextIndex(all, 1, 'End'),
      v115NextIndex(some, 0, 'ArrowRight'), v115NextIndex(some, 2, 'ArrowRight'), v115NextIndex(some, 0, 'ArrowLeft'), v115NextIndex(some, 2, 'End'), v115NextIndex(all, 2, 'ArrowDown'), v115NextIndex(all, 2, 'c'), v115NextIndex([], 0, 'ArrowRight')];
    return json(got) === json([3, 0, 4, 0, 4, 2, 0, 2, 2, null, null, null]) || json(got);
  });
  check('v115dp_23_focus_in_and_back_no_trap', 'Focus moves in when the panel opens (to the selected tab), follows the selection from a tab, stays where the player is working in the content, and goes back to the opener on close; nothing traps Tab', () => {
    const t = tree(view('travel'));
    const trapped = t.some(n => n.props.role === 'dialog' || n.props['aria-modal'] === true || (n.props['data-testid'] === 'v115-docked-panel' && typeof n.props.onKeyDown === 'function'));
    const decisions = [v115ShouldFocusTab({ inPanel: false, onTab: false }), v115ShouldFocusTab({ inPanel: true, onTab: true }), v115ShouldFocusTab({ inPanel: true, onTab: false }),
      v115ShouldRestoreFocus({ openerConnected: true, lostWithPanel: true }), v115ShouldRestoreFocus({ openerConnected: true, lostWithPanel: false }), v115ShouldRestoreFocus({ openerConnected: false, lostWithPanel: true })];
    const src = String(V115DockedPanel);
    const readable = /activeElement/.test(src);
    return (!trapped && json(decisions) === json([true, true, false, true, false, false]) && (!readable || (/opener\.focus\(\)/.test(src) && /target\.focus\(\)/.test(src) && !/["']Tab["']/.test(src)))) || json({ trapped, decisions, readable });
  });
  check('v115dp_24_same_content_same_handlers', 'A tab draws its window\'s own content: as a window (off, or narrow) the slot hands back the very same element; docked, the panel holds the very same header, body and footer elements (so the very same handlers), without the backdrop or the dialog box', () => {
    let closed = 0;
    const { element, header, body, footer } = fakeWindow(() => { closed += 1; });
    const content = v115DialogChildren(element);
    const parts: React.ReactNode[] = Array.isArray(content) ? content : [];
    const footerButton = React.isValidElement<{ children?: React.ReactNode }>(parts[2]) ? parts[2].props.children : null;
    if (React.isValidElement<{ onClick?: () => void }>(footerButton) && typeof footerButton.props.onClick === 'function') footerButton.props.onClick();
    const t = tree(view('travel'), content);
    return (parts.length === 3 && parts[0] === header && parts[1] === body && parts[2] === footer && closed === 1 && t.some(n => n.props['data-part'] === 'body') && !t.some(n => n.props.role === 'dialog') && !t.some(n => n.props.className === 'fixed inset-0')
      && v115DialogChildren('text') === 'text') || json({ parts: parts.length, closed });
  });

  // ---- 5. Escape, the rescue, and what stays on top ---------------------------------------------------------------------------------------
  check('v115dp_25_escape_closes_the_panel', 'Escape closes the panel: the surface manager closes it as the open side panel and the Escape patch lowers every flag that is up; a decision opened over it closes first', () => withSink(() => {
    const m = new GlobalUISurfaceManager();
    try {
      m.syncWithUIState(v115SyncState({ showTravelModal: true, showSaveLoadModal: true }, 'docked'));
      const first = m.getState().activeBlockingModal;
      const one = m.handleEscapeKey();
      const panelAfterOne = m.getState().activeSidePanel;
      const two = m.handleEscapeKey();
      const after = m.getState();
      const patch = v101EscapeFlagPatch(V115_SURFACE_ID, V115_ESCAPE_FLAGS[V115_SURFACE_ID], { showTravelModal: true, showChallenges: false });
      return (first === 'save_load_modal' && one && panelAfterOne === V115_SURFACE_ID && two && after.activeSidePanel === null && after.activeBlockingModal === null
        && json(patch) === json({ showMarket: false, showTravelModal: false }) && UI_SURFACE_REGISTRY[V115_SURFACE_ID].allowEscapeClose === true) || json({ first, panelAfterOne, patch });
    } finally { m.closeAllSurfaces(); }
  }));
  check('v115dp_26_rescue_closes_the_panel', 'Rescue the screen closes the panel: docked, the rescue also lowers Investments\' flag (V10.1\'s rescue leaves it up), and the manager\'s full rescue leaves no side panel; as windows and off the rescue is V10.1\'s', () => withSink(() => {
    const m = new GlobalUISurfaceManager();
    try {
      m.syncWithUIState(v115SyncState({ showInvestments: true }, 'docked'));
      const before = m.getState().activeSidePanel;
      m.executeFullUiRescue({ preserveApproval: false });
      const after = m.getState().activeSidePanel;
      const patch = v115RescuePatch('docked');
      return (before === V115_SURFACE_ID && after === null && json(openKeys({ ...openOnly('investments'), ...patch })) === '[]' && patch.showInvestments === false && json(v115RescuePatch('windows')) === '{}')
        || json({ before, after, patch });
    } finally { m.closeAllSurfaces(); }
  }));
  check('v115dp_27_decisions_and_windows_on_top', 'Every decision (the 12 of V10.1 and the 5 added in UX-2), the six action windows, Loans and the 24 tool windows stay as they were and open over the panel: the panel is drawn at z 45, under every window (z ≥ 50) and over the End Turn chip (z 40)', () => {
    const groups = [V115_MAP_DECISION_IDS, V115_MAP_ACTION_WINDOW_IDS, V115_MAP_TOOL_WINDOW_IDS];
    const missing = groups.flat().filter(id => !UI_SURFACE_REGISTRY[id]);
    const under = groups.flat().filter(id => UI_SURFACE_REGISTRY[id] && globalUISurfaceManager.getZIndex(id) <= V115_DOCK_Z);
    const v101 = v101Table();
    const docked = v115SurfaceFlagTable(v101, true);
    const moved = [...V115_MAP_ACTION_WINDOW_IDS, ...V115_MAP_TOOL_WINDOW_IDS, ...V115_MAP_DECISION_IDS].filter(id => json(v101.filter(r => r.surfaceId === id)) !== json(docked.filter(r => r.surfaceId === id)));
    const blocking = [...V115_MAP_ACTION_WINDOW_IDS, ...V115_MAP_TOOL_WINDOW_IDS.filter(id => id !== 'ask_game_ai')].filter(id => !UI_SURFACE_REGISTRY[id]?.isBlocking);
    return (groups.map(g => g.length).join(',') === '17,7,24' && missing.length === 0 && under.length === 0 && moved.length === 0 && blocking.length === 0 && V115_DOCK_Z < 50 && V115_DOCK_Z > 40) || json({ missing, under, moved, blocking });
  });
  check('v115dp_28_nothing_is_blocked', 'The panel blocks nothing: no backdrop, the page is padded so the panel sits beside the map and the header, the End Turn chip and the toasts on the right move to its left, and none of that exists while it is closed', () => {
    const css = v115DockedCss();
    const style = v115RootStyle(true);
    return (UI_SURFACE_REGISTRY[V115_SURFACE_ID].isBlocking === false && UI_SURFACE_REGISTRY[V115_SURFACE_ID].hasBackdrop === false && Boolean(style) && String(style?.paddingRight).includes(V115_DOCK_WIDTH_CSS)
      && css.includes('[data-testid="v99-end-turn-chip"]') && css.includes('[data-testid="notification-toast-container"]') && css.includes(V115_DOCK_WIDTH_CSS) && v115RootStyle(false) === undefined
      && V99_END_TURN_CHIP_CLASS.includes('right-3')) || json({ style, css: css.slice(0, 80) });
  });
  check('v115dp_29_narrow_screens_use_windows', 'On a narrow screen the six open as windows, as before: the same element, V10.1\'s table, the keys held back by an open window, windows that may stack, and no panel', () => {
    const rows = v101Table();
    const ui = openOnly('travel');
    const flags = v99ShortcutOpenFlags(ui);
    const stacked = apply(ui, { showResourceMarket: true }, 'windows');
    return (v115DockMode(dockOn(), true, v115WideEnough(390)) === 'windows' && v115SurfaceFlagTable(rows, false) === rows && v115SyncState(ui, 'windows') === ui && v115ShortcutOpenFlags(flags, 'windows') === flags
      && json(openKeys(stacked)) === json(['buy', 'travel'])) || json({ stacked: openKeys(stacked) });
  });

  // ---- 6. Memory, Find Anything and the switch's row -----------------------------------------------------------------------------------
  check('v115dp_30_remembered_for_the_session_not_saved', 'The open tab and Market\'s half are remembered in the interface state for the session (a new match keeps them); a save carries only the theme from the interface state, never the panel', () => {
    const ui = apply(apply(openOnly(null), { showResourceMarket: true }), { showResourceMarket: false });
    const kept = withoutMatchScopedUi({ v115DockTab: ui.v115DockTab, v115DockSide: ui.v115DockSide, showMap: true });
    const save: SaveGameData = JSON.parse(json(createV95SaveFixture()));
    const fixturePrefs = Object.keys(save.uiPreferences || {});
    const src = String(AustraliaGame);
    const builders = /uiPreferences/.test(src) ? [...src.matchAll(/uiPreferences: \{([^}]*)\}/g)].map(m => m[1].trim()) : null;
    return (ui.v115DockTab === 'market' && ui.v115DockSide === 'buy' && kept.v115DockTab === 'market' && kept.v115DockSide === 'buy' && v115RememberedWindow(ui).key === 'buy' && json(fixturePrefs) === json(['theme'])
      && (builders === null || (builders.length > 0 && builders.every(b => /^theme\b/.test(b) && !/v115|Dock/.test(b)))) && !V99_MATCH_DIALOG_FLAGS.includes('v115DockTab')) || json({ ui: [ui.v115DockTab, ui.v115DockSide], kept: kept.v115DockTab, builders });
  });
  check('v115dp_31_find_anything_has_the_panel', 'Find Anything: with the switch on, the panel is a result of its own and "side panel" or "docked panel" puts it first (off, its switch), on the player\'s turn, opening the tab last open; off, the very same index', () => {
    const on = dockOn();
    const index = v115IndexFor(base, on);
    const entry = index.find(e => e.id === V115_FIND_ID);
    const ctx: V110FindContext = { gameMode: 'game', humanTurn: true, settings: { dockedPanelEnabled: true }, facts: { shopRegion: true, competitiveMode: true, loansForPlayer: true, allChallengesCompleted: false, teamMode: false } };
    const hits = ['side panel', 'docked panel', 'sidebar'].map(q => v110FindResults(base, q, ctx, 5).map(r => r.entry.id));
    const offHits = v110FindResults(base, 'side panel', { ...ctx, settings: {} }, 40).map(r => r.entry.id);
    let patch: Record<string, unknown> = {};
    if (entry) v110RunRoute(entry.route, routerFor(p => { patch = { ...patch, ...p }; }));
    const rival = entry ? v110FindAvailability(entry, { ...ctx, humanTurn: false }).available : true;
    return (Boolean(entry) && index.length === base.length + 1 && v115IndexFor(index, on) === index && entry?.surfaceId === V115_SURFACE_ID && hits.every(h => h[0] === V115_FIND_ID) && !offHits.includes(V115_FIND_ID) && offHits[0] === 'setting:dockedPanelEnabled'
      && json(patch) === json({ v115DockOpen: true, showFindAnything: false }) && !rival && v115IndexFor(base, { ...defaults(), dockedPanelEnabled: false } /* V11.0 (SECTION 20BU): UX-6 */) === base) || json({ entry: Boolean(entry), hits, patch, rival });
  });
  check('v115dp_32_switch_row_and_settings_section', 'The switch has its own row in Settings › Interface & Accessibility › 📑 Side panel (off by default), found by its key and its label, and its section is in the Help, screen & sound group', () => {
    const row = v113Tree(V115SettingsBody({ on: false, onToggle: () => undefined, onClassName: 'on', offClassName: 'off' }));
    const field = row.find(n => n.props['data-setting-key'] === 'dockedPanelEnabled');
    const toggle = row.find(n => n.props['data-testid'] === 'v115-setting-dockedPanelEnabled');
    const byKey = v110FindSearch(base, 'dockedPanelEnabled', 3).map(h => h.entry.id);
    const byLabel = v110FindSearch(base, V115_LABEL, 10).map(h => h.entry.id);
    return (Boolean(field) && field?.props.id === 'settings-field-dockedPanelEnabled' && toggle?.props['aria-pressed'] === false && byKey[0] === 'setting:dockedPanelEnabled' && byLabel.includes('setting:dockedPanelEnabled')
      && Boolean(base.find(e => e.id === `section:${V115_SECTION_ID}`)) && V113_SECTION_GROUP[V115_SECTION_ID] === 'help' && json(v115SectionFieldKeys()) === json(['dockedPanelEnabled'])) || json({ field: Boolean(field), byKey, byLabel: byLabel.slice(0, 4) });
  });

  // ---- 7. The map walk, labels, determinism and old saves ------------------------------------------------------------------------------
  check('v115dp_33_map_walk_nothing_lost', 'Walk: every id of the map is still in the game and reachable — 61 + 28 surfaces and windows, the UX-4 page and the panel; 87 + 2 sections and the 2 new ones; 599 settings and the 4 V11.0 switches; 17 shortcuts (C T R M W among them); 48 LAB cards; 101 cards — every one a Find Anything result (the 8 unused ids aside)', () => {
    const merged = v115IndexFor(v114IndexWithFeatures(base), dockOn());
    const counts = [V110_MAP_SURFACE_IDS.length, V110_MAP_WINDOW_IDS.length, V110_MAP_SECTION_IDS.length, V110_MAP_SETTING_KEYS.length, V110_MAP_SHORTCUT_IDS.length, V110_MAP_LAB_CARD_IDS.length, V114_MAP_CARDS.length];
    const registry = Object.keys(UI_SURFACE_REGISTRY);
    const sectionIds = [...SETTINGS_HUB_SECTION_INDEX.map(s => s.id), V110_BALANCE_LAB_SECTION.id];
    const targets = new Set(merged.map(e => e.surfaceId).filter((id): id is string => Boolean(id)));
    const lost = [
      ...V110_MAP_SURFACE_IDS.filter(id => !UI_SURFACE_REGISTRY[id]),
      ...V110_MAP_WINDOW_IDS.map(id => V110_MAP_WINDOW_ID_ALIASES[id] || id).filter(id => !UI_SURFACE_REGISTRY[id]),
      ...registry.filter(id => !V110_UNUSED_SURFACE_IDS.includes(id) && !targets.has(id) && !(id === 'find_anything' && merged.some(e => e.shortcutId === 'ctrl-k'))),
      ...V110_MAP_SECTION_IDS.filter(id => !sectionIds.includes(id)),
      ...sectionIds.filter(id => !merged.some(e => e.kind === 'section' && e.sectionId === id)),
      ...keys.filter(k => !merged.some(e => e.id === `setting:${k}`)),
      ...V110_MAP_SETTING_KEYS.filter(k => !keys.includes(k)),
      ...V110_MAP_SHORTCUT_IDS.filter(id => !merged.some(e => e.kind === 'shortcut' && e.shortcutId === id)),
      ...V110_MAP_LAB_CARD_IDS.filter(id => !merged.some(e => e.kind === 'lab' && e.labCardId === id)),
      ...V114_MAP_CARDS.filter(([name]) => { const c = V114_CARDS.find(x => x.map === name); return !c || !merged.some(e => e.id === `${V114_FEATURE_FIND_PREFIX}${c.id}`); }).map(([name]) => name),
      ...V115_WINDOWS.filter(w => !UI_SURFACE_REGISTRY[w.surfaceId] || !targets.has(w.surfaceId)).map(w => w.surfaceId),
      ...['c', 't', 'r', 'm', 'w'].filter(k => !Object.keys(KEYBOARD_SHORTCUTS).includes(k)),
    ];
    return (json(counts) === json([61, 28, 87, 599, 17, 48, 101]) && registry.length === 61 + 28 + 1 + 1 && sectionIds.length === 87 + 2 + 1 + 1 + 1 + 1 + 1 && keys.length === 599 + 5 + 1 + 1 + 1 /* V11.3: + the Atlas's section and switch; V11.5: + the contested rules'; V12.0: + the safety check */ /* V11.0 (SECTION 20BU): + the classic switch's section and key */ && targets.has(V115_SURFACE_ID) && lost.length === 0)
      || json({ counts, registry: registry.length, sections: sectionIds.length, keys: keys.length, lost: lost.slice(0, 10) });
  });
  check('v115dp_34_labels_unique', 'The switch has its own label, and no two of the 607 settings share one' /* V11.0 (SECTION 20BU): UX-6 */, () => {
    const labels = keys.map(v113SettingLabel);
    const dup = labels.filter((l, i) => labels.indexOf(l) !== i);
    return (dup.length === 0 && v113SettingLabel('dockedPanelEnabled') === V115_LABEL && labels.length === 607) || json({ dup: dup.slice(0, 6) }); // V11.0 (SECTION 20BU): 604 labels; V11.3: + the Atlas switch; V11.5: + the contested rules; V12.0: + the safety check
  });
  check('v115dp_35_no_clock_no_random', 'The panel reads no clock and draws no random number: its functions name none, and building views, normalising and searching leave every random stream where it was', () => {
    const fns: Array<(...args: never[]) => unknown> = [v115DockNormalize, v115DockMode, v115WindowAvailability, v115TabTarget, v115BuildPanelView, v115NextIndex, v115DialogChildren, v115SurfaceFlagTable, v115SyncState, v115RescuePatch, v115ShortcutOpenFlags, v115IndexFor, v115FindEntry, V115DockedPanelView, V115DockedPanel, useV115DockedPanel, useV115WideScreen, v115InvestmentsWhere];
    const text = fns.map(fn => String(fn)).join('\n');
    if (!/v115|V115/.test(text)) return 'SKIPPED: the function text is not readable in this build';
    const banned = ['Math.random', 'Date.now', 'performance.now', 'new Date(', 'drawGameplayRandom', 'createSeededRng'].filter(word => text.includes(word));
    const before = json(captureRngState());
    V115_WINDOWS.forEach(w => view(w.key)); apply(openOnly('travel'), { showChallenges: true }); v115IndexFor(base, dockOn());
    const again = json(view('buy')) === json(view('buy'));
    return (banned.length === 0 && json(captureRngState()) === before && again) || json({ banned, rng: json(captureRngState()) === before, again });
  });
  check('v115dp_36_rules_stamp_and_old_saves', 'The rules stamp stays 1010 with the panel on or off, and real V9.7, V9.8 and V10.0 saves play the same days move for move with all four V11.0 switches on', () => {
    const stamps = [v101RulesVersionForNewMatch(dockOn()), v101RulesVersionForNewMatch(defaults())];
    const wrong: string[] = [];
    Object.keys(V101FX_OLD_SAVES).forEach(name => {
      const off: SaveGameData = JSON.parse(V101FX_OLD_SAVES[name]);
      const onSave: SaveGameData = JSON.parse(V101FX_OLD_SAVES[name]);
      onSave.gameSettings = { ...onSave.gameSettings, dockedPanelEnabled: true, whatsInTheGameEnabled: true, settingsLayersEnabled: true, findAnythingEnabled: true };
      const a = v101fxPlayDays(off, 2); const b = v101fxPlayDays(onSave, 2);
      if (a.error || b.error || json(a) !== json(b) || a.humanActions + a.rivalActions === 0) wrong.push(`${name}: ${json({ a, b })}`.slice(0, 300));
    });
    return (json(stamps) === json([1010, 1010]) && V101_RULES_VERSION === 1010 && Object.keys(V101FX_OLD_SAVES).length >= 3 && wrong.length === 0) || json({ stamps, wrong });
  });
  check('v115dp_37_rendered_markup', 'Drawn for real: the panel is a region with five tabs (one selected) and its window\'s content inside, with no dialog, no aria-modal and no backdrop; it moves the End Turn chip aside while it is drawn', () => {
    if (!v101StaticRendererReady()) return 'SKIPPED: no static renderer in this page (the LAB has none; the test runners provide one)';
    const { element } = fakeWindow(() => undefined);
    const html = v101RenderStatic(<V115DockedPanel view={view('travel')} theme={theme} onTab={() => undefined} onSide={() => undefined} onClose={() => undefined}>{v115DialogChildren(element)}</V115DockedPanel>);
    const tabs = (html.match(/role="tab"/g) || []).length;
    return (/role="region"/.test(html) && /aria-label="Side panel"/.test(html) && tabs === 5 && (html.match(/aria-selected="true"/g) || []).length === 1 && /regions/.test(html) && !/role="dialog"/.test(html)
      && !/aria-modal/.test(html) && !/fixed inset-0/.test(html) && /v99-end-turn-chip/.test(html)) || html.slice(0, 300);
  });
  check('v115dp_38_team_mode_follows_the_same_rules', 'In a Team Mode match the panel follows the same rules as solo: it depends only on the switch, the match and the screen; its tabs wait while a teammate or rival plays and open on the player\'s turn; the Team Mode windows keep their rows', () => {
    const team = view('travel', { ...free, humanTurn: false });
    const mine = view('travel', { ...free, humanTurn: true });
    const v101 = v101Table();
    const docked = v115SurfaceFlagTable(v101, true);
    const teamRows = ['overseer_dashboard', 'auditor_dashboard', 'human_automation_dashboard'].every(id => json(v101.filter(r => r.surfaceId === id)) === json(docked.filter(r => r.surfaceId === id)));
    return (v115DockMode(dockOn(), true, true) === 'docked' && team.tabs.filter(t => t.available).length === 1 && mine.tabs.filter(t => t.available).length === 5 && teamRows) || json({ team: team.tabs.map(t => t.available), teamRows });
  });
  check('v115dp_39_escape_closes_the_picker_first', 'Docked, the challenge approach picker opens over the panel and Escape closes it first (unless a window is open over it); as windows the V10.1 order is kept', () => {
    const src = String(AustraliaGame);
    if (!/closeModal/.test(src) || !/setWp2PickerChallengeId/.test(src)) return 'SKIPPED: the component source is not readable in this build (minified)';
    const at = src.indexOf('"closeModal"') >= 0 ? src.indexOf('"closeModal"') : src.indexOf("'closeModal'");
    const handler = src.slice(at, at + 4000);
    const rule = handler.search(/v115DockRef\.current === ["']docked["'] && wp2PickerChallengeId && !globalUISurfaceManager\.hasBlockingModal\(\)\) \{\s*setWp2PickerChallengeId\(null\);/);
    const manager = handler.indexOf('handleEscapeKey()');
    const confirm = handler.indexOf('confirmationDialog.isOpen');
    return (rule > confirm && confirm >= 0 && manager > rule && globalUISurfaceManager.getZIndex(V115_SURFACE_ID) > 0 && V115_DOCK_Z < 50) || json({ rule, confirm, manager });
  });
  check('v115dp_40_release_check_reports_skips_as_skipped', 'The release check reports a row that could not run (v115dp_37 in the LAB, which has no static renderer) as skipped: the suite says "(1 skipped)", it is neither a pass nor a failure, and a suite where nothing ran does not pass', () => {
    const spec = (rows: V9SelfTestResult[]): V95SuiteSpec => ({ id: 'v115probe', label: 'V11.0 probe', tier: 'quick', section: 'System Regression', severity: 'MAJOR', run: () => rows });
    const ok: V9SelfTestResult = { id: 'a', name: 'a', passed: true, detail: '' };
    const skip: V9SelfTestResult = { id: 'b', name: 'b', passed: false, skipped: true, detail: 'SKIPPED: no static renderer' };
    const bad: V9SelfTestResult = { id: 'c', name: 'c', passed: false, detail: 'wrong' };
    const [withSkip] = runV95ExistingSuite(spec([ok, skip]));
    const [withFail] = runV95ExistingSuite(spec([ok, skip, bad]));
    const [onlySkips] = runV95ExistingSuite(spec([skip]));
    const [plain] = runV95ExistingSuite(spec([ok, ok]));
    return (withSkip.passed && /^1\/2 passed \(1 skipped\)/.test(withSkip.detail) && withSkip.actual === '1/2' && !withFail.passed && /failing: c/.test(withFail.detail) && !/failing: b/.test(withFail.detail)
      && !onlySkips.passed && plain.passed && plain.detail === '2/2 passed') || json({ withSkip: withSkip.detail, withFail: withFail.detail, onlySkips: onlySkips.passed, plain: plain.detail });
  });
  return results;
}

