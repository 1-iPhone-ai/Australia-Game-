// <imports> written by `npm run imports`: do not edit this block
import { type UIScreenZone, type UISurfaceCategory, type UISurfaceDefinition, type UISurfaceTier } from '../core/helpers';
import { type SaveGameData } from '../saves/save-load-replay';
import { type SaveMigrationStepResult } from './foundations-v99';
import { type V101SurfaceFlagEntry } from '../screens/play-screen-v101';
// </imports>
// ============================================================================
// SECTION 20BL: V11.0 FOUNDATIONS — VERSION, SAVE RUNG, THE FIND ANYTHING SWITCH, SUITE LIST, AN ID FOR EVERY WINDOW
// ============================================================================
// V11.0 reorganises the interface in six packages, UX-1 to UX-6; V11.0_UX_MAP.md (UX-1) is the map every package works from.
// UX-2, "Find Anything", adds one search box over actions, screens, settings, shortcuts and LAB cards (SECTION 20BM) and gives
// every window the surface manager did not know an id of its own (Q4). It is a reorganisation, not a rewrite: nothing is removed.
// How a match plays does not change: the rules stamp stays V101_RULES_VERSION (1010), a new match is stamped exactly as in V10.1,
// and nothing here draws from a gameplay random stream or reads the clock in its logic. Everything new is OFF until UX-6 turns the
// defaults on: one profile setting, findAnythingEnabled, read with === true. With it off, Ctrl/⌘+K and every window behave exactly
// as in V10.1. Suite v110fa (runV110FindAnythingSelfTests, SECTION 20BM).
// ============================================================================

// ---- Save ladder rung ---------------------------------------------------------------------------------------------------
/**
 * Rung for saves stamped older than 11.0.0. V11.0 adds no match state and one profile setting (findAnythingEnabled), which a
 * save never carries and a load never restores (it is in V95_PROFILE_SCOPED_SETTING_KEYS). So the rung changes nothing: the
 * save keeps its rules stamp (a V10.1 match stays 1010, a V10.0 match 1000, an older match has none) and comes back as the very
 * same object with changed: false. Pure and idempotent, like every rung (no clock, no counters, no random draws).
 */
export function migrateSaveTo1100(data: SaveGameData): SaveMigrationStepResult {
  return { data, changed: false };
}

// ---- The round's switch -----------------------------------------------------------------------------------------------------
//   findAnythingEnabled  boolean, false  NEW (UX-2, SECTION 20BM), profile setting: the 🔎 Find button, Ctrl/⌘+K opening Find
export const V110_FIND_SECTION_ID = 'interface.findAnything';
export const V110_FIND_SECTION_TITLE = '🔎 Find Anything';
export const V110_FIND_LABEL = 'Find Anything';
export const V110_FIND_DESCRIPTION = 'One search box for every action, screen, setting, keyboard shortcut and LAB card. Press 🔎 Find or Ctrl/⌘+K, type a few letters and press Enter: the result opens through the same button you would have pressed. While it is on, Ctrl/⌘+K opens Find Anything (the Ask drawer is one of its results) and every window has an id of its own, so Escape always closes the window on top.';

/** True only when Find Anything is switched on (a real true; anything else, including a missing value, is off). */
export function v110FindAnythingOn(settings: { readonly findAnythingEnabled?: unknown; readonly classicLayoutV101?: unknown } | null | undefined): boolean {
  return settings?.findAnythingEnabled === true && settings?.classicLayoutV101 !== true; // V11.0 (SECTION 20BU): the classic layout holds it off (its stored value is kept)
}

// ---- What's New ---------------------------------------------------------------------------------------------------------------

// ---- Self-tests ------------------------------------------------------------------------------------------------------------------

// ---- Q4: an id for every window ---------------------------------------------------------------------------------------------------
/**
 * The windows and panels V10.1 drew without a surface id (map §5), and Find Anything itself. Spread into UI_SURFACE_REGISTRY:
 * a function declaration (hoisted), so the registry, built long before this section, can call it; it reads nothing but literals.
 * 'ask_drawer' (map §5) is the live window behind the shared id 'ask_game_ai' and keeps that id, so 27 window ids are new.
 */
export function v110SurfaceRegistryAdditions(): Record<string, UISurfaceDefinition> {
  const modal = (id: string, name: string, tier: UISurfaceTier = 6, allowEscapeClose: boolean = true): UISurfaceDefinition =>
    ({ id, name, tier, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose });
  const panel = (id: string, name: string, tier: UISurfaceTier, category: UISurfaceCategory, reservedZone?: UIScreenZone): UISurfaceDefinition =>
    (reservedZone ? { id, name, tier, isBlocking: false, hasBackdrop: false, category, reservedZone } : { id, name, tier, isBlocking: false, hasBackdrop: false, category });
  const list: UISurfaceDefinition[] = [
    modal('help_shortcuts_modal', 'How to Play & Keyboard Shortcuts'),
    modal('progress_dashboard', 'Progress Dashboard'),
    modal('live_control_center', 'Live Control Center'),
    modal('advanced_loans_modal', 'Advanced Loans'),
    modal('ai_tuning_lab', 'AI Tuning Lab'),
    modal('ai_pipeline_inspector', 'AI Action Pipeline Inspector'),
    modal('copilot_console', 'Co-Pilot Console'),
    modal('copilot_recommendations', 'Co-Pilot Recommendations'),
    modal('copilot_proposal', 'Co-Pilot Proposal (waits for your answer)', 7, false),
    { ...panel('diagnostics_drawer', 'Diagnostics Drawer (Auto Mode / Co-Pilot)', 5, 'drawer', 'side-drawer'), allowEscapeClose: true },
    modal('auto_mode_activity_panel', 'Auto Mode Activity Panel'),
    modal('leave_match_dialog', 'Leave Match?', 7, true),
    modal('confirmation_dialog', 'Action Confirmation', 7, false),
    modal('load_preview_modal', 'Load Preview', 7, true),
    panel('settings_simple_view', 'Settings: Simple View', 6, 'panel', 'center-modal'),
    panel('settings_experience_view', 'Settings: Game Experience View', 6, 'panel', 'center-modal'),
    modal('settings_preset_manager', 'Settings Preset Manager'),
    modal('settings_import_export', 'Settings Import / Export'),
    panel('settings_view_filters', 'Settings Filters Panel', 6, 'panel'),
    panel('main_menu', 'Main Menu', 1, 'panel', 'fullscreen'),
    panel('game_over_screen', 'Result Screen', 1, 'panel', 'fullscreen'),
    modal('diplomatic_breach_prompt', 'Diplomatic Breach Prompt', 7, false),
    panel('safe_area_overlay', 'Safe-Area Preview Overlay', 8, 'overlay', 'fullscreen'),
    panel('diag2_overlay', 'DIAG-2 Telemetry Overlay', 8, 'overlay'),
    panel('intent_panels', 'Play Card Panels (All Actions, Change Goal, Goal Planner, Path, Why These)', 2, 'panel'),
    panel('intelligence_tabs', 'Intelligence Sections', 1, 'panel', 'fullscreen'),
    panel('lab_inspectors', 'LAB Inspectors', 1, 'panel', 'fullscreen'),
    modal('find_anything', 'Find Anything', 7, true),
  ];
  const out: Record<string, UISurfaceDefinition> = {};
  list.forEach(def => { out[def.id] = def; });
  return out;
}

/** Q4: the five ids V10.1 shared between two windows. Each keeps one window; the other gets its own id while the V11.0 table is on. */
export interface V110SharedSurfaceSplit { sharedId: string; keeps: string; movedFlags: readonly string[]; newId: string | null; moved: string }
export const V110_SHARED_SURFACE_SPLITS: readonly V110SharedSurfaceSplit[] = [
  { sharedId: 'ask_game_ai', keeps: 'Ask the Game AI drawer', movedFlags: ['showHelp'], newId: 'help_shortcuts_modal', moved: 'How to play & keyboard shortcuts' },
  { sharedId: 'campaign_progression_modal', keeps: 'Campaign Progression window', movedFlags: ['showProgress'], newId: 'progress_dashboard', moved: 'Progress dashboard (📊 Progress, P)' },
  { sharedId: 'human_automation_dashboard', keeps: 'Human Automation dashboard', movedFlags: ['showLiveControlCenter'], newId: 'live_control_center', moved: 'Live Control Center' },
  { sharedId: 'activity_ledger', keeps: 'Game Activity Ledger dashboard', movedFlags: ['showAutoModeActivityPanel'], newId: 'auto_mode_activity_panel', moved: 'Auto Mode activity panel' },
  // The map's second "window" here was the id's own name: showApprovalDialog, showApprovalModal and showApprovalsDialog are never set,
  // so the Auto Mode proposal is the one live window and nothing needs to move.
  { sharedId: 'approval_dialog', keeps: 'Auto Mode proposal (the only live window)', movedFlags: [], newId: null, moved: '' },
];

/** Windows the V11.0 table tracks that V10.1's did not (each is opened and closed by one interface flag). */
export const V110_TRACKED_WINDOW_ROWS: ReadonlyArray<V101SurfaceFlagEntry> = [
  { flags: ['showAdvancedLoans'], surfaceId: 'advanced_loans_modal' },
  { flags: ['showCoPilotModal'], surfaceId: 'copilot_console' },
  { flags: ['showCoPilotRecommendationsModal'], surfaceId: 'copilot_recommendations' },
  { flags: ['showFindAnything'], surfaceId: 'find_anything' },
];

/** What Escape clears for each id the V11.0 table adds (spread into the Escape handler's own map; inert while the table is off). */
export const V110_ESCAPE_FLAGS: Readonly<Record<string, string>> = {
  help_shortcuts_modal: 'showHelp',
  progress_dashboard: 'showProgress',
  live_control_center: 'showLiveControlCenter',
  auto_mode_activity_panel: 'showAutoModeActivityPanel',
  advanced_loans_modal: 'showAdvancedLoans',
  copilot_console: 'showCoPilotModal',
  copilot_recommendations: 'showCoPilotRecommendationsModal',
  find_anything: 'showFindAnything',
};

/**
 * The surface manager's flag table. Off: V10.1's table, the very same array. On (Find Anything on): the shared ids keep one window
 * each, the moved windows get their own rows, and the windows above are tracked too. Never changes the rows' order otherwise.
 */
export function v110SurfaceFlagTable(base: ReadonlyArray<V101SurfaceFlagEntry>, on: boolean): ReadonlyArray<V101SurfaceFlagEntry> {
  if (!on) return base;
  const moved = new Set<string>();
  V110_SHARED_SURFACE_SPLITS.forEach(split => { if (split.newId) split.movedFlags.forEach(flag => moved.add(flag)); });
  const out: V101SurfaceFlagEntry[] = base.map(row => (row.flags.some(flag => moved.has(flag)) ? { flags: row.flags.filter(flag => !moved.has(flag)), surfaceId: row.surfaceId } : row));
  V110_SHARED_SURFACE_SPLITS.forEach(split => { if (split.newId && split.movedFlags.length > 0) out.push({ flags: [...split.movedFlags], surfaceId: split.newId }); });
  V110_TRACKED_WINDOW_ROWS.forEach(row => { if (!out.some(existing => existing.surfaceId === row.surfaceId)) out.push(row); });
  return out;
}

/** The interface state the play screen hands the surface manager: unchanged with Find Anything off; with it on, it also asks for the V11.0 table. */
export function v110SyncState<T extends object>(uiState: T, settings: { readonly findAnythingEnabled?: unknown } | null | undefined): T | (T & { v110SurfaceIds: true }) {
  return v110FindAnythingOn(settings) ? { ...uiState, v110SurfaceIds: true as const } : uiState;
}

/** The id a window that used to share one reads its stacking and backdrop from: its own id with Find Anything on, the shared id (as in V10.1) with it off. */
export function v110WindowSurfaceId(windowId: string, settings: { readonly findAnythingEnabled?: unknown } | null | undefined): string {
  if (v110FindAnythingOn(settings)) return windowId;
  const split = V110_SHARED_SURFACE_SPLITS.find(s => s.newId === windowId);
  return split ? split.sharedId : windowId;
}

