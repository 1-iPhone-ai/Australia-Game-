// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useRef } from 'react';
import { CHARACTERS, V99_CHANGELOG } from '../data/regions-challenges-goods';
import { type RngStreamState } from '../data/types';
import { createDefaultGameSettings, DEFAULT_GAME_SETTINGS } from '../data/default-settings';
import { type GameplayRngRegistry, isInputFocused, sanitizeGameSettings, WIN_METRIC_OPTIONS } from '../core/helpers';
import { type GameSettingsState, type SaveGameData } from './save-load-replay';
import { type GameStateAction, isTeamModeSelection } from '../rules/actions-and-reducer';
import { type PlayerAction } from '../rival/decision-systems';
import { SETTINGS_HUB_SECTION_INDEX, type SettingsDependencyReport, settingsValuesEqual } from '../assistants/guardian';
import { type GameTheme, type SettingsHubTabId } from '../assistants/strategy-planner';
import { applyLearningEvent, sanitizeLearningState } from '../screens/guided-learning';
import { V95_PROFILE_SCOPED_SETTING_KEYS, V95_SURFACE_ERRORS } from './stability-and-release-checks';
import { isSoloRivalModeSelection, soloAiLog, type SoloAiTurnRuntime } from '../rival/turn-controller';
import { isExperienceMode } from '../advice/experience-modes';
import { isReducedMotionPreference, isVisualMode } from '../screens/map-motion-sound';
import { CAMPAIGN_CHAPTER_COUNT, CAMPAIGN_CHAPTER_STATUSES, CAMPAIGN_TITLE, type CampaignSlotRecord, type CampaignState } from './campaign';
import {
  isRivalTurnPace, V99_SETTING_KEYS, V99_SETTINGS_HUB_SECTION_TITLE, v99ReadJson, V99SettingsHubBody, type V99SettingsView, v99StableStringify,
  type V99StorageLike,
} from '../data/foundations-v99';
import { type ScenarioRecordEntry } from '../rival/match-flow';
import { V101_SETTINGS_HUB_SECTION_TITLE } from '../data/foundations-v101';
import { v101BlurTarget, v101EscapeFieldRule } from '../screens/play-screen-v101';
import { v101DownloadBlob, v101NoteBoundaryCatch } from '../core/engine-integrity';
import { isGuardCare } from '../play/atlas-guard';
// </imports>
// ============================================================================
// SECTION 20AT: V9.9 SESSION SAFETY — PROFILE SETTINGS, MENU, LOAD HYGIENE, ERROR RECOVERY
// ----------------------------------------------------------------------------
// Fixes that keep a session safe: the player's settings stay saved between visits, the main menu and the load path
// leave nothing of the previous match behind, and an error is recovered from instead of ending the session. Helpers
// the fixes call live here; the fixes themselves are made in place and marked `// V9.9 (SECTION 20AT): …`.
// Suite v99ss (runV99SessionSafetySelfTests).
// ============================================================================

// ---- Settings type pass (finding c2-03) -------------------------------------------------------------------------------
/** A settings object read by key. */
type V99SettingsBag = { readonly [key: string]: unknown };

// Function declarations with literal comparisons only: sanitizeGameSettings may run while the module is still loading.
/** A plain JSON-style object: not null, not an array. */
export function v99IsPlainObject(value: unknown): value is { readonly [key: string]: unknown } {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Whether `value` is of the same kind as the setting's default: boolean / finite number / string / array / plain
 * object. The two settings whose default is null take null or their own kind (opponentGenomeId: an id string;
 * guidedLearning: the learning-state object). A missing value never fits — it reads as the default.
 * Shape only: ranges and enum members are the business of the explicit lines in sanitizeGameSettings and of
 * sanitizeSettingsPatch.
 */
export function settingValueFitsDefault(key: string, value: unknown, fallback: unknown): boolean {
  if (fallback === undefined) return true;
  if (value === undefined) return false;
  if (fallback === null) {
    if (value === null) return true;
    if (key === 'opponentGenomeId') return typeof value === 'string';
    if (key === 'guidedLearning') return v99IsPlainObject(value);
    return typeof value === 'string' || typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value)) || v99IsPlainObject(value);
  }
  if (typeof fallback === 'boolean') return typeof value === 'boolean';
  if (typeof fallback === 'number') return typeof value === 'number' && Number.isFinite(value);
  if (typeof fallback === 'string') return typeof value === 'string';
  if (Array.isArray(fallback)) return Array.isArray(value);
  if (typeof fallback === 'object') return v99IsPlainObject(value);
  return true;
}

/**
 * The generic type pass at the end of sanitizeGameSettings: every key that has a default must hold a value of the
 * default's kind, otherwise it is given the default. A fixed point on well-formed settings — a valid value is left
 * exactly as it is (same reference), so defaults, presets, saves and replays read as before. Keys without a default
 * (legacy aliases, private `_` markers) are not touched. `settings` must be a freshly built object: it is corrected
 * in place and returned.
 */
export function v99EnforceSettingTypes(settings: GameSettingsState, defaults: GameSettingsState): GameSettingsState {
  const bag = settings as unknown as Record<string, unknown>;
  const fallback = defaults as unknown as V99SettingsBag;
  for (const key of Object.keys(fallback)) {
    if (!settingValueFitsDefault(key, bag[key], fallback[key])) bag[key] = fallback[key];
  }
  return settings;
}

/** [min, max] of the core match numbers — the same ranges validateSaveDataCore applies to a loaded save. */
export const V99_CORE_SETTING_RANGES: Readonly<Record<string, readonly [number, number]>> = {
  totalDays: [10, 150],
  playerActionsPerDay: [1, 12],
  aiActionsPerDay: [1, 12],
  maxActionsPerTurn: [1, 12],
  aiMaxActionsPerTurn: [1, 12],
  overrideCost: [0, 5000],
};

/** For the settings that are a choice from a fixed list: whether `value` is on the list. null = not such a setting. */
export function v99SettingChoiceAccepts(key: string, value: unknown): boolean | null {
  switch (key) {
    case 'winCondition': return typeof value === 'string' && (WIN_METRIC_OPTIONS as readonly string[]).includes(value);
    case 'experienceMode': return isExperienceMode(value);
    case 'visualMode': return isVisualMode(value);
    case 'reducedMotion': return isReducedMotionPreference(value);
    case 'rivalTurnPace': return isRivalTurnPace(value);
    case 'moveCheck': return isGuardCare(value);
    default: return null;
  }
}

/** What sanitizeSettingsPatch returns: the usable part of the patch, and the keys it had to leave out or correct. */
export interface SettingsPatchResult { settings: Partial<GameSettingsState>; repaired: string[] }

/**
 * The boundary check for settings that come from outside the hub's own controls (an imported file, a stored preset,
 * a typed draft). It never invents a value: a setting whose value is of the wrong kind, or not one of its choices, is
 * LEFT OUT (the player's current value stays) and a core match number outside its range is brought to the nearest
 * bound; both are listed in `repaired`. Everything valid passes through untouched, so the game's own export
 * re-imports unchanged. Names that are not settings are dropped, unless `keepUnknownKeys` (a preset or a draft is
 * applied as it was stored).
 */
export function sanitizeSettingsPatch(patch: unknown, options: { keepUnknownKeys?: boolean } = {}): SettingsPatchResult {
  const out: Record<string, unknown> = {};
  const repaired: string[] = [];
  if (!v99IsPlainObject(patch)) return { settings: {}, repaired };
  const defaults = DEFAULT_GAME_SETTINGS as unknown as V99SettingsBag;
  Object.keys(patch).forEach(key => {
    const value = patch[key];
    if (!Object.prototype.hasOwnProperty.call(defaults, key)) {
      if (options.keepUnknownKeys === true) out[key] = value;
      return;
    }
    if (!settingValueFitsDefault(key, value, defaults[key]) || v99SettingChoiceAccepts(key, value) === false) { repaired.push(key); return; }
    const range = Object.prototype.hasOwnProperty.call(V99_CORE_SETTING_RANGES, key) ? V99_CORE_SETTING_RANGES[key] : undefined;
    if (range && typeof value === 'number') {
      const clamped = Math.min(range[1], Math.max(range[0], value));
      if (clamped !== value) repaired.push(key);
      out[key] = clamped;
      return;
    }
    out[key] = value;
  });
  return { settings: out as Partial<GameSettingsState>, repaired };
}

/** One line for the import dialog, or '' when every value was usable. */
export function describeRepairedSettings(repaired: readonly string[]): string {
  if (repaired.length === 0) return '';
  const shown = repaired.slice(0, 6).join(', ');
  const more = repaired.length > 6 ? ` and ${repaired.length - 6} more` : '';
  return `${repaired.length} value${repaired.length === 1 ? ' was' : 's were'} not valid and ${repaired.length === 1 ? 'was' : 'were'} left out or brought into range: ${shown}${more}.`;
}

/** Stored custom presets that can be listed and applied: an object with a text id and name and a settings object. */
export function v99UsableCustomPresets<T>(entries: readonly T[]): T[] {
  return entries.filter(entry => v99IsPlainObject(entry) && typeof entry.id === 'string' && typeof entry.name === 'string' && v99IsPlainObject(entry.settings));
}

// ---- Profile settings store (findings c2-01, a3-02, b1-02) -------------------------------------------------------------
// The player's own preferences — look, sound, motion, accessibility, layout, the campaign switch, the V9.9 switches —
// are kept in this browser and come back on the next visit. Only PROFILE-scoped settings are stored (the ones a save
// never carries); a match rule such as the game length is never remembered here. The record is sparse (only what
// differs from the defaults), versioned, and every value read back goes through sanitizeGameSettings, so a corrupt or
// hostile record can only ever produce defaults.
export const PROFILE_SETTINGS_STORAGE_KEY = 'aussie-adventure.v99.profile-settings';
export const PROFILE_SETTINGS_RECORD_VERSION = 1;

/**
 * Profile-scoped keys that are NOT stored: match-to-match state (deferredTransactions, v93RecentRare), a transient
 * drawer flag, the tutorial switch (the first-run record stays its only authority) and two keys that are match rules
 * in all but their save scope (infrastructureEnabled, aiDifficulty).
 */
export const V99_PROFILE_KEYS_NOT_PERSISTED: readonly string[] = ['deferredTransactions', 'v93RecentRare', 'guidedFirstRunEnabled', 'autoModeDiagnosticsDrawerOpen', 'infrastructureEnabled', 'aiDifficulty'];

/**
 * V9.9 (SECTION 20AT, W3S — finding Q2-F3): presentation switches the Simple settings list under "Look & sound" although
 * a save carries them. They are kept on this device with the preferences, and — like every stored preference — a
 * loaded save never replaces the device's value (stripPersistedProfileSettings).
 */
export const V99_DEVICE_KEPT_SAVE_SCOPED_KEYS: readonly string[] = ['showDayTransition'];

/**
 * V12.0: what the settings window offers under "Rival", "Help" and "Saves" is a choice of the player's own and no match rule, although a
 * save carries it. It stays on this device, too, and a loaded save does not replace it.
 */
export const V120_DEVICE_KEPT_KEYS: readonly string[] = ['opponentPersonalityEnabled', 'adaptiveAiTauntsEnabled', 'dailyFixedRulesEnabled', 'aiCommunicationProactiveEnabled'];

/** The settings the profile store keeps: every profile-scoped key except the six above, plus the device-kept switches. */
export const V99_PERSISTED_PROFILE_SETTING_KEYS: readonly string[] = [...V95_PROFILE_SCOPED_SETTING_KEYS.filter(k => !V99_PROFILE_KEYS_NOT_PERSISTED.includes(k)), ...V99_DEVICE_KEPT_SAVE_SCOPED_KEYS, ...V120_DEVICE_KEPT_KEYS];

/** A stored profile record after sanitising: only allowlisted keys, every value well-formed; the theme only when one was stored. */
export interface ProfileSettingsRecord { version: 1; settings: Partial<GameSettingsState>; theme?: GameTheme }

/** The theme a profile starts with when none is stored (the game's own initial theme); it is never written. */
export const DEFAULT_PROFILE_THEME: GameTheme = 'dark';

/** One of the four themes the theme switch offers. */
export function isProfileTheme(value: unknown): value is GameTheme {
  return value === 'dark' || value === 'light' || value === 'retro' || value === 'system';
}

/**
 * The part of `settings` the store keeps: allowlisted keys whose value differs from the default. Keys named in
 * `alwaysInclude` are kept even at their default (an explicit "off" that must be remembered).
 */
export function pickProfileSettings(settings: GameSettingsState, alwaysInclude: readonly string[] = []): Record<string, unknown> {
  const bag = settings as unknown as V99SettingsBag;
  const defaults = DEFAULT_GAME_SETTINGS as unknown as V99SettingsBag;
  const out: Record<string, unknown> = {};
  V99_PERSISTED_PROFILE_SETTING_KEYS.forEach(key => {
    const value = bag[key];
    if (value === undefined) return;
    if (alwaysInclude.includes(key) || (value !== defaults[key] && v99StableStringify(value) !== v99StableStringify(defaults[key]))) out[key] = value;
  });
  return out;
}

/**
 * The exact text the store holds for `settings` (and the theme, which lives beside the settings in the interface
 * state), or null when there is nothing to keep (the item is then removed). The default theme is not written.
 */
export function profileSettingsRecordText(settings: GameSettingsState, alwaysInclude: readonly string[] = [], theme: unknown = DEFAULT_PROFILE_THEME): string | null {
  const picked = pickProfileSettings(settings, alwaysInclude);
  const storedTheme = isProfileTheme(theme) && theme !== DEFAULT_PROFILE_THEME ? theme : null;
  if (Object.keys(picked).length === 0 && storedTheme === null) return null;
  try {
    const text = JSON.stringify(storedTheme === null ? { version: PROFILE_SETTINGS_RECORD_VERSION, settings: picked } : { version: PROFILE_SETTINGS_RECORD_VERSION, settings: picked, theme: storedTheme });
    return typeof text === 'string' ? text : null;
  } catch { return null; }
}

/**
 * Reads the stored record. Absent, unreadable, malformed or of another version → null. Otherwise only allowlisted
 * keys are kept and each is coerced by sanitizeGameSettings — merged over the defaults FIRST (a bare subset would
 * read as pre-V9.6 content) and picked again afterwards, so nothing but the stored keys comes back.
 */
export function readProfileSettings(storage: V99StorageLike | null): ProfileSettingsRecord | null {
  const raw = v99ReadJson(storage, PROFILE_SETTINGS_STORAGE_KEY);
  if (!v99IsPlainObject(raw) || raw.version !== PROFILE_SETTINGS_RECORD_VERSION || !v99IsPlainObject(raw.settings)) return null;
  const stored = raw.settings;
  const picked: Record<string, unknown> = {};
  V99_PERSISTED_PROFILE_SETTING_KEYS.forEach(key => {
    if (Object.prototype.hasOwnProperty.call(stored, key) && stored[key] !== undefined) picked[key] = stored[key];
  });
  try {
    const clean = sanitizeGameSettings({ ...createDefaultGameSettings(), ...picked }) as unknown as V99SettingsBag;
    const settings: Record<string, unknown> = {};
    Object.keys(picked).forEach(key => { settings[key] = clean[key]; });
    return isProfileTheme(raw.theme) ? { version: 1, settings: settings as Partial<GameSettingsState>, theme: raw.theme } : { version: 1, settings: settings as Partial<GameSettingsState> };
  } catch { return null; }
}

/**
 * The stored preferences laid over `base`. No record (or an empty one) returns `base` itself, untouched — a profile
 * that never stored anything starts exactly as before. Only allowlisted keys are ever copied.
 */
export function applyStoredProfileSettings(base: GameSettingsState, record: ProfileSettingsRecord | null): GameSettingsState {
  if (!record) return base;
  const stored = record.settings as unknown as V99SettingsBag;
  const patch: Record<string, unknown> = {};
  V99_PERSISTED_PROFILE_SETTING_KEYS.forEach(key => {
    if (Object.prototype.hasOwnProperty.call(stored, key) && stored[key] !== undefined) patch[key] = stored[key];
  });
  if (Object.keys(patch).length === 0) return base;
  return { ...base, ...(patch as Partial<GameSettingsState>) };
}

/** Stores the profile part of `settings` (removes the item when nothing differs from the defaults). False when storage is blocked or full — never throws. */
export function writeProfileSettings(storage: V99StorageLike | null, settings: GameSettingsState, alwaysInclude: readonly string[] = [], theme: unknown = DEFAULT_PROFILE_THEME): boolean {
  if (!storage) return false;
  const text = profileSettingsRecordText(settings, alwaysInclude, theme);
  try {
    if (text === null) storage.removeItem(PROFILE_SETTINGS_STORAGE_KEY); else storage.setItem(PROFILE_SETTINGS_STORAGE_KEY, text);
    return true;
  } catch { return false; }
}

/**
 * Finding c2-02 — a campaign that is stored in this browser while the profile says nothing about the campaign switch
 * (a V9.8 profile: the switch was never kept) means the player had switched it on: the slot is only ever written
 * while it is on. Adopt it. A profile that explicitly stores the switch, on or off, is respected.
 */
export function shouldAdoptStoredCampaign(profileRecordHasFlag: boolean, slot: CampaignSlotRecord): boolean {
  return !profileRecordHasFlag && slot.campaign !== null;
}

/** Shown when the browser refuses to store the campaign (storage blocked or full). */
export const CAMPAIGN_NOT_STORED_MESSAGE = '⚠️ This browser would not store the campaign (storage is blocked or full). It lasts until you close the game; a save file made during a chapter keeps it.';

/** While a campaign is stored, the campaign switch is written even when it is off — so that "off" is remembered and not re-adopted. */
export function profileSettingsExplicitKeys(slot: CampaignSlotRecord): readonly string[] {
  return slot.campaign !== null ? ['rivalryCampaignEnabled'] : [];
}

/** What the component starts from: the settings, the stored theme (null = none stored), and the record text that counts as already stored. */
export interface ProfileSettingsBoot { settings: GameSettingsState; persistedText: string | null; adoptedCampaign: boolean; theme: GameTheme | null }

/**
 * The initial settings of a session: `base` (the defaults) with the stored preferences laid over it, plus the
 * campaign switch when a stored campaign has to be adopted. With no record and no campaign, `settings` IS `base`.
 * Pure apart from reading the two storages.
 */
export function bootProfileSettings(base: GameSettingsState, storage: V99StorageLike | null, campaignSlot: CampaignSlotRecord): ProfileSettingsBoot {
  const record = readProfileSettings(storage);
  const applied = applyStoredProfileSettings(base, record);
  const theme = record && record.theme !== undefined ? record.theme : null;
  const persistedText = record ? profileSettingsRecordText(applied, profileSettingsExplicitKeys(campaignSlot), theme === null ? DEFAULT_PROFILE_THEME : theme) : null;
  const recordHasFlag = record !== null && Object.prototype.hasOwnProperty.call(record.settings, 'rivalryCampaignEnabled');
  const adoptedCampaign = shouldAdoptStoredCampaign(recordHasFlag, campaignSlot) && applied.rivalryCampaignEnabled !== true;
  return { settings: adoptedCampaign ? { ...applied, rivalryCampaignEnabled: true } : applied, persistedText, adoptedCampaign, theme };
}

/** True when a stored preference differs BY REFERENCE between two settings objects — the cheap first check before any text is built. */
export function profileSettingsTouched(previous: GameSettingsState | null, next: GameSettingsState): boolean {
  if (previous === next) return false;
  if (!previous) return true;
  const a = previous as unknown as V99SettingsBag;
  const b = next as unknown as V99SettingsBag;
  return V99_PERSISTED_PROFILE_SETTING_KEYS.some(key => a[key] !== b[key]);
}

/**
 * Writes the profile part of `settings` when its text differs from `lastText` (what the store already holds).
 * Returns the text the store holds afterwards: the new one after a successful write, `lastText` when nothing changed
 * or the write failed (so the next change tries again).
 */
export function persistProfileSettingsIfChanged(storage: V99StorageLike | null, settings: GameSettingsState, lastText: string | null, campaignSlot: CampaignSlotRecord, theme: unknown = DEFAULT_PROFILE_THEME): string | null {
  const explicit = profileSettingsExplicitKeys(campaignSlot);
  const text = profileSettingsRecordText(settings, explicit, theme);
  if (text === lastText) return lastText;
  return writeProfileSettings(storage, settings, explicit, theme) ? text : lastText;
}

/** A settings patch without the stored preferences: what a loaded match may bring into the session (the player's own preferences stay). */
export function stripPersistedProfileSettings(settings: GameSettingsState): GameSettingsState {
  const bag = settings as unknown as V99SettingsBag;
  if (!V99_PERSISTED_PROFILE_SETTING_KEYS.some(key => Object.prototype.hasOwnProperty.call(bag, key))) return settings;
  const out: Record<string, unknown> = { ...bag };
  V99_PERSISTED_PROFILE_SETTING_KEYS.forEach(key => { delete out[key]; });
  return out as unknown as GameSettingsState;
}

// ---- Truthful hub read-outs (finding c2-09) ---------------------------------------------------------------------------
/** Keys that hold progress or history rather than a choice. They never count as "changed from the defaults". */
export const SETTINGS_STATE_KEYS: readonly string[] = ['guidedLearning', 'guidedFirstRunEnabled', 'v93RecentRare', 'deferredTransactions', 'playerIntentOnboardingDismissed'];

/** The settings whose value differs from the default — choices only, never the state keys above. */
export function settingsChangedFromDefaults(settings: GameSettingsState): (keyof GameSettingsState)[] {
  return (Object.keys(DEFAULT_GAME_SETTINGS) as (keyof GameSettingsState)[])
    .filter(k => !SETTINGS_STATE_KEYS.includes(k) && JSON.stringify(settings[k]) !== JSON.stringify(DEFAULT_GAME_SETTINGS[k]));
}

/** What the settings hub says about saving — the truth since the profile store exists. */
export const SETTINGS_SAVED_NOTE = 'Changes apply immediately. Preferences (theme, look, sound, accessibility, layout) are saved on this device; match rules last until you close the game.';

/** Added to the note while no match is running (the hub was opened from the main menu). */
export const SETTINGS_MENU_NOTE = 'Match tools (Live Control Center, dashboards) open during a match.';

/** Dialogs the settings hub links to that only exist inside a match. */
export const V99_MATCH_ONLY_DIALOG_FLAGS: readonly string[] = ['showLiveControlCenter', 'showHumanAutomationDashboard', 'showGameActivityLedgerDashboard'];

/**
 * On the main menu a match-only dialog cannot open. When one of their flags is raised there (a link inside the
 * settings hub), this is the correction: the flag is lowered — otherwise the dialog would spring open when the next
 * match starts — and, when the link had closed the hub, the hub stays open. null = nothing to correct.
 */
export function menuDialogFlagPatch(ui: { readonly [key: string]: unknown }, settingsWasOpen: boolean): Record<string, boolean> | null {
  const raised = V99_MATCH_ONLY_DIALOG_FLAGS.filter(flag => ui[flag] === true);
  if (raised.length === 0) return null;
  const patch: Record<string, boolean> = {};
  raised.forEach(flag => { patch[flag] = false; });
  if (settingsWasOpen && ui.showSettings !== true) patch.showSettings = true;
  return patch;
}

/** The single footer line of the Advanced view (it used to read "⚠️ N settings modified from defaults", twice, beside a Save button that did nothing). */
export function describeSettingsChangedCount(count: number): string {
  return `${count} setting${count === 1 ? '' : 's'} differ${count === 1 ? 's' : ''} from the defaults`;
}

/**
 * The read-outs under the hub's dependency inspector, as statements that are true: how many settings exist, how many
 * dependency problems and conflicts its rules found, and whether the current values are replay-safe (with the keys
 * that are not). The settings count is left out when the inspector did not run.
 */
export function describeSettingsInspector(report: Pick<SettingsDependencyReport, 'violations' | 'conflicts' | 'replayInvalidation' | 'totalSettingsChecked'>): string[] {
  const keys = report.replayInvalidation.invalidatingKeys.map(entry => String(entry.key));
  const lines = report.totalSettingsChecked > 0 ? [`Settings: ${report.totalSettingsChecked}`] : [];
  lines.push(`Dependency problems: ${report.violations.length}`, `Conflicts: ${report.conflicts.length}`);
  lines.push(report.replayInvalidation.preservesReplayCompatibility
    ? 'Replay-safe: yes'
    : `Replay-safe: no (${keys.slice(0, 2).join(', ')}${keys.length > 2 ? ` and ${keys.length - 2} more` : ''} differ${keys.length === 1 ? 's' : ''} from the replay-safe values)`);
  return lines;
}

/** The main menu's Settings entry: opens the same settings hub the match uses. */
export const V99MenuSettingsButton: React.FC<{ isDark: boolean; onOpen: () => void }> = ({ isDark, onOpen }) => (
  <button
    type="button"
    onClick={onOpen}
    data-testid="v99-menu-settings"
    className={`w-full py-3 rounded-xl font-semibold transition-all duration-300 ${
      isDark
        ? 'bg-gray-700/80 hover:bg-gray-600 text-gray-200 border border-gray-600'
        : 'bg-white/80 hover:bg-white text-gray-700 border border-gray-200 shadow-sm'
    }`}
  >
    ⚙️ Settings
  </button>
);

/**
 * Escape closes a dialog that is open outside a match. The game's keyboard shortcuts only listen during a match, so
 * the settings hub opened from the main menu gets its own listener — active only while `active` is true.
 */
export function useV99EscapeToClose(active: boolean, onClose: () => void): void {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!active || typeof window === 'undefined') return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (!(event.key === 'Escape' || event.key === 'Esc') || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        // V10.1 (SECTION 20BF): Escape belongs to a field only while it holds text (it lets go of focus first); a slider, dropdown or empty field no longer swallows it.
        const rule = v101EscapeFieldRule(event);
        if (rule === 'blur') { v101BlurTarget(target); return; }
        if (rule !== 'close') return;
        v101BlurTarget(target);
      }
      onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);
}

// ---- Leaving a match (findings a2-03, c3-10, a2-01) -------------------------------------------------------------------
// A running match can be left: "Leave match" (More menu, Save / Load dialog) asks first and offers to save. The end
// screens' "Return to Menu" buttons and the new entry share one component-level handler (handleReturnToMenu).
/**
 * Dialog and menu flags a match raises. Returning to the main menu lowers the ones that are up, so none springs open
 * over the menu or at the start of the next match. (showMap and the like are preferences, not dialogs.)
 */
export const V99_MATCH_DIALOG_FLAGS: readonly string[] = [
  'showTravelModal', 'showChallenges', 'showMarket', 'showResourceMarket', 'showShop', 'showInvestments', 'showSabotage', 'showStats', 'showWorkshop',
  'showNotifications', 'showProgress', 'showHelp', 'showSettings', 'showNegotiationCenter', 'showOverseerDashboard', 'showAuditorDashboard',
  'showGameActivityLedgerDashboard', 'showHumanAutomationDashboard', 'showEndGameModes', 'showAiStats', 'showDayTransition', 'showSaveLoadModal',
  'showDoubleOrNothing', 'simplifiedMoreOpen', 'showAdvancedLoans', 'showLiveControlCenter', 'showDependencyAutoFixModal', 'showScenarioBuilderModal',
  'showCampaignProgressionModal', 'showCrisisManagementModal', 'showNarrativeDecisionModal', 'showCareerProgressionModal', 'showFogOfWarIntelModal',
  'showAiRivalryModal', 'showSaveMigrationModal', 'showDeterminismAuditModal', 'showRegionalContractsModal', 'showInfrastructureProjectsModal',
  'showExpeditionsRelicsModal', 'showWhatIfTimelinesModal', 'showGuardianStatusPanel', 'showGuardianWarningModal', 'showAiCommandCenterModal', 'showCampaignSelect',
];

/** The interface-state patch that lowers every match dialog flag that is up (empty when none is). */
export function closedMatchDialogsPatch(ui: { readonly [key: string]: unknown }): Record<string, boolean> {
  const patch: Record<string, boolean> = {};
  V99_MATCH_DIALOG_FLAGS.forEach(flag => { if (ui[flag] === true) patch[flag] = false; });
  return patch;
}

/** What the "Leave match" question needs to know about the match. */
export interface LeaveMatchContext {
  day: number;
  totalDays: number;
  /** Turns were played since the last save (or since the match started / was loaded). */
  unsavedProgress: boolean;
  /** The rival is in the middle of its turn. */
  rivalTurn: boolean;
  /** The guided first match is running. */
  firstRunActive: boolean;
  /** 1-based chapter number when this match is a campaign chapter, else null. */
  campaignChapter: number | null;
}

/** The wording of the "Leave match" question. */
export interface LeaveMatchPrompt { title: string; lines: string[]; saveLabel: string; leaveLabel: string; stayLabel: string }

/** Plain-language wording for leaving a match: what is lost, what can be kept, and what happens to a tutorial or a campaign chapter. */
export function describeLeaveMatch(ctx: LeaveMatchContext): LeaveMatchPrompt {
  const day = Math.max(1, Math.floor(Number(ctx.day) || 1));
  const total = Math.max(day, Math.floor(Number(ctx.totalDays) || day));
  const lines = [`You are on day ${day} of ${total}. Leaving ends this match and goes back to the main menu.`];
  lines.push(ctx.unsavedProgress
    ? 'Everything you played since this match started or was last saved is lost unless you save first. A save is a file you can load again from the main menu.'
    : 'Nothing has been played since this match started or was last saved.');
  // W3S (finding Q2-F2): a file made mid-turn loads into a different rival turn, so "Save, then leave" waits for the turn.
  if (ctx.rivalTurn) lines.push('The rival is in the middle of its turn. “Save, then leave” waits for the rest of that turn, so the file picks up exactly at your turn, and then leaves by itself.');
  if (ctx.campaignChapter !== null) lines.push(`This is chapter ${ctx.campaignChapter} of your campaign. The chapter stays unfinished: Continue Campaign on the main menu starts it again, or load your save to carry on from here.`);
  if (ctx.firstRunActive) lines.push('This is the guided first match. Leaving ends the tutorial; Settings → Guided first match brings it back on the next launch.');
  return { title: 'Leave this match?', lines, saveLabel: ctx.rivalTurn ? '💾 Save, then leave (after the rival\'s turn)' : '💾 Save, then leave', leaveLabel: 'Leave without saving', stayLabel: 'Keep playing' };
}

/** The theme classes a V9.9 dialog needs (a subset of the component's theme styles). */
export interface V99DialogTheme { card: string; border: string; text: string; button: string; buttonSecondary: string; shadow: string }

/** The "Leave match" question: save first, leave, or stay. Hook-free, so a test can call it and press its buttons. */
export function V99LeaveMatchDialog(props: { prompt: LeaveMatchPrompt; theme: V99DialogTheme; zIndex: number; onSaveAndLeave: () => void; onLeave: () => void; onStay: () => void }): React.ReactElement {
  const { prompt, theme } = props;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4" style={{ zIndex: props.zIndex }} onClick={props.onStay} data-testid="v99-leave-dialog">
      <div role="dialog" aria-modal="true" aria-label={prompt.title} className={`${theme.card} ${theme.border} ${theme.text} border rounded-xl p-6 max-w-md w-full max-h-[calc(100dvh-2rem)] overflow-y-auto ${theme.shadow}`} onClick={event => event.stopPropagation()}>
        <h3 className="text-xl font-bold mb-3">{prompt.title}</h3>
        <div className="space-y-2 text-sm mb-6">
          {prompt.lines.map((line, index) => <p key={index}>{line}</p>)}
        </div>
        <div className="flex flex-col gap-2">
          <button type="button" autoFocus onClick={props.onSaveAndLeave} data-testid="v99-leave-save" className={`${theme.button} text-white px-6 py-2 rounded-lg font-bold`}>{prompt.saveLabel}</button>
          <button type="button" onClick={props.onLeave} data-testid="v99-leave-confirm" className={`${theme.buttonSecondary} px-6 py-2 rounded-lg`}>{prompt.leaveLabel}</button>
          <button type="button" onClick={props.onStay} data-testid="v99-leave-stay" className={`${theme.buttonSecondary} px-6 py-2 rounded-lg`}>{prompt.stayLabel}</button>
        </div>
      </div>
    </div>
  );
}

/** The "Leave match" entry (More menu, action bar, Save / Load dialog). */
export function V99LeaveMatchEntry(props: { className: string; onOpen: () => void; testId?: string }): React.ReactElement {
  return (
    <button type="button" onClick={props.onOpen} className={props.className} title="Back to the main menu — you are asked whether to save first" data-testid={props.testId || 'v99-leave-match'}>
      <span>🚪</span>
      <span>Leave match</span>
    </button>
  );
}

/**
 * Where a match stands, as one comparable value: it changes whenever a turn is finished AND whenever the player acts
 * inside the turn (an action used, cash moved), so "nothing unsaved" is never said after the player has played.
 */
export function matchProgressMarker(gs: { turnCounter?: unknown; day?: unknown }, player?: { actionsUsedThisTurn?: unknown; money?: unknown } | null): string {
  return `${Number(gs.turnCounter) || 0}:${Number(gs.day) || 0}:${Number(player?.actionsUsedThisTurn) || 0}:${Math.round(Number(player?.money) || 0)}`;
}

/** The finished-turn part of a progress marker (turn counter and day). */
export function progressMarkerTurnPart(marker: string): string {
  return marker.split(':').slice(0, 2).join(':');
}

/**
 * The marker "unsaved" is measured from. A match that has just started or been loaded is still being set up for a
 * moment (starting cash and stakes arrive over a few renders): while the player has not pressed a key or a button
 * since (`settling`), a change inside the same turn belongs to that setup and moves the baseline. A finished turn
 * never does — turns the rivals play while the player only watches are progress.
 */
export function settledProgressBaseline(baseline: string | null, current: string, settling: boolean): string | null {
  if (!settling || baseline === null) return baseline;
  return progressMarkerTurnPart(baseline) === progressMarkerTurnPart(current) ? current : baseline;
}

/**
 * Leaving a scenario by "Leave match" must hand the player's own rules back, exactly as the scenario end screen's
 * "Return to Main Menu" does — otherwise the next normal match is played under the scenario's seed and rules.
 */
export function leavingRestoresPreScenarioRules(selectedMode: unknown, scenarioModeEnabled: unknown): boolean {
  return selectedMode === 'scenario' || scenarioModeEnabled === true;
}

/**
 * A team AI turn that outlived its match (the match was left, restarted or replaced by a load while the turn was
 * waiting) must stop: it would otherwise roll the day of the abandoned match on the main menu or inside the next
 * match. `startEpoch` is the match epoch when the turn began.
 */
export function teamAiTurnIsStale(startEpoch: number, currentEpoch: number): boolean {
  return startEpoch !== currentEpoch;
}

/**
 * Arriving on the main menu from a match or its end screen. Effects of the match's last render can still be queued at
 * that moment, and what they announce ("Background AI: …", a rival's "turn begins") would land on the menu after the
 * match's messages were cleared. The lane therefore starts empty on arrival; only the leave's own message ("Match
 * saved") is shown.
 */
export function arrivedOnMenuFromMatch(previousMode: unknown, currentMode: unknown): boolean {
  return currentMode === 'menu' && (previousMode === 'game' || previousMode === 'end');
}

/** The team strategy layer evaluates a match and its end screen — never the main menu, where no match exists. */
export function teamSystemsRunOnScreen(gameMode: unknown): boolean {
  return gameMode !== 'menu';
}

/** A team AI turn may only be closed (next actor, day roll) while a match is on screen. */
export function teamAiTurnMayFinish(liveGameMode: unknown): boolean {
  return liveGameMode === 'game';
}

/** True while a match is running and turns were played since `savedMarker` (the marker at the last save, load or match start). */
export function matchHasUnsavedProgress(gameMode: unknown, marker: string, savedMarker: string | null): boolean {
  return gameMode === 'game' && savedMarker !== null && marker !== savedMarker;
}

/**
 * A confirmation that was raised on one screen must not survive onto another: "Start a new campaign?" raised on the
 * main menu used to pop up over the next match, and a match's own question must not linger on the end screen or the
 * menu. `openedInMode` is the game mode at the moment the dialog opened (null = no dialog).
 */
export function isStaleConfirmation(openedInMode: string | null, currentMode: string): boolean {
  return openedInMode !== null && openedInMode !== currentMode;
}

/** The "?" key outside a match (the match keyboard shortcuts only listen during a match; the menu promises "Press ? for keyboard shortcuts"). */
export function useV99HelpKey(active: boolean, onToggle: () => void): void {
  const onToggleRef = useRef(onToggle);
  onToggleRef.current = onToggle;
  useEffect(() => {
    if (!active || typeof window === 'undefined') return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== '?' || event.altKey || event.ctrlKey || event.metaKey || isInputFocused(event.target)) return;
      event.preventDefault();
      onToggleRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);
}

/**
 * While a V9.9 dialog is open during a match, the keyboard belongs to it: Escape closes it and no other key reaches
 * the match shortcuts (Space would otherwise end the turn behind the dialog). The listener sits on the document in
 * the capture phase, ahead of the match's own handler; buttons still react to Enter and Space.
 */
export function useV99DialogKeys(active: boolean, onEscape: () => void): void {
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;
  useEffect(() => {
    if (!active || typeof document === 'undefined') return undefined;
    const onKey = (event: KeyboardEvent) => {
      event.stopPropagation();
      if (event.key === 'Escape' || event.key === 'Esc') { event.preventDefault(); onEscapeRef.current(); }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [active]);
}

// ---- Saving at the right moment (findings a3-09, b1-07) ----------------------------------------------------------------
/** 'after_rival_turn' while the solo rival is moving: a save made then is taken when the turn is back with the player. */
export type SaveTiming = 'now' | 'after_rival_turn';

export function saveTimingForTurn(s: { gameMode?: unknown; selectedMode?: unknown; currentTurn?: unknown; isAiThinking?: unknown }): SaveTiming {
  return s.gameMode === 'game' && isSoloRivalModeSelection(s.selectedMode) && (s.currentTurn === 'ai' || s.isAiThinking === true) ? 'after_rival_turn' : 'now';
}

// W3S (finding Q2-F2): the "save again" shortcut stays, and says what such a file is.
export const SAVE_AFTER_RIVAL_TURN_MESSAGE = '💾 Saving as soon as the rival finishes its turn… (Save again for a mid-turn file: loading that one replays the rest of the rival\'s turn, which can go differently.)';

/** What a save made in the middle of the rival's turn says about that turn: how many actions the rival had already used. */
export interface LoadedRivalTurn { epoch: number; actionsUsed: number }

/** The rival-turn progress a loaded save carries (null when the save was not made during the solo rival's turn). */
export function loadedRivalTurnProgress(gameState: { selectedMode?: unknown; currentTurn?: unknown; gameMode?: unknown }, rival: { actionsUsedThisTurn?: unknown } | null | undefined, epoch: number): LoadedRivalTurn | null {
  if (gameState.gameMode === 'end' || gameState.currentTurn !== 'ai' || !isSoloRivalModeSelection(gameState.selectedMode)) return null;
  const used = Number(rival?.actionsUsedThisTurn);
  return { epoch, actionsUsed: Number.isFinite(used) && used > 0 ? Math.floor(used) : 0 };
}

/**
 * A save made during the rival's turn used to hand the rival a second full turn when loaded (the turn restarted with
 * a fresh budget on top of the actions already taken). The first rival turn after such a load continues with what is
 * left: the actions the save says were used count as used. Only the loaded match's first turn is touched (the epoch
 * must match); in normal play nothing changes. Returns true when the runtime was adjusted.
 */
export function resumeLoadedRivalTurn(rt: SoloAiTurnRuntime, pending: LoadedRivalTurn | null, epoch: number, now: number): boolean {
  if (!pending || pending.epoch !== epoch || pending.actionsUsed <= 0) return false;
  rt.successfulActions = Math.min(rt.effectiveBudget, pending.actionsUsed);
  soloAiLog(rt, 'AI_TURN_RESUMED', `loaded mid-turn: ${rt.successfulActions}/${rt.effectiveBudget} already used`, now);
  return true;
}

// ---- A load that says what went wrong (findings a3-04, b1-06, a3-13) ---------------------------------------------------
/** What kind of file the player picked, as far as it can be told without validating it as a save. */
export type UploadedFileKind = 'empty' | 'not_json' | 'not_object' | 'replay' | 'tuning_archive' | 'settings_export' | 'save_like';

export function classifyUploadedText(text: string): UploadedFileKind {
  if (typeof text !== 'string' || text.trim() === '') return 'empty';
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { return 'not_json'; }
  if (!v99IsPlainObject(parsed)) return 'not_object';
  const hasMatch = v99IsPlainObject(parsed.player) || v99IsPlainObject(parsed.gameState);
  if (!hasMatch && Array.isArray(parsed.events) && (v99IsPlainObject(parsed.initialConfig) || typeof parsed.matchId === 'string')) return 'replay';
  if (!hasMatch && Array.isArray(parsed.genomes) && Array.isArray(parsed.generations)) return 'tuning_archive';
  if (!hasMatch) {
    const candidate = v99IsPlainObject(parsed.settings) ? parsed.settings : parsed;
    const names = Object.keys(candidate);
    const known = names.filter(name => Object.prototype.hasOwnProperty.call(DEFAULT_GAME_SETTINGS, name)).length;
    if (known >= 3 && known >= names.length / 2) return 'settings_export';
  }
  return 'save_like';
}

/** Why a picked file cannot be loaded, in one sentence — never empty. Recognisable wrong files are named. */
export function describeLoadFailure(text: string, fatalErrors: readonly string[]): string {
  switch (classifyUploadedText(text)) {
    case 'empty': return 'The file is empty.';
    case 'replay': return 'This is a replay file, not a save. Open it with Save / Load → Replay Studio → Import Replay.';
    case 'tuning_archive': return 'This is an AI Tuning Lab archive, not a save.';
    case 'settings_export': return 'This is a settings file, not a save. Import it from Settings → Import / Export.';
    default: {
      const first = String(fatalErrors[0] || '').trim();
      return first === '' ? 'It failed validation.' : (/[.!?]$/.test(first) ? first : `${first}.`);
    }
  }
}

/** The message shown (toast and inside the Save / Load dialog) when a file cannot be loaded. */
export function loadFailureMessage(reason: string, matchRunning: boolean): string {
  return `This file can't be loaded — ${reason}${matchRunning ? ' Your current match was not changed.' : ''}`;
}

/** The label a save gets when the player typed none. */
export function isAutoSaveDescription(description: unknown): boolean {
  return typeof description === 'string' && /^Manual Save Day \d+$/.test(description.trim());
}

/**
 * The file name of a save: day, player, level, cash, the player's own description (when one was typed) and the time.
 * The Save dialog has always said the description "appears in the save preview and filename"; now it does. No "$".
 */
export function buildSaveFileName(data: { player: { name?: unknown; level?: unknown; money?: unknown }; gameState: { day?: unknown }; metadata: { timestamp?: unknown; saveDescription?: unknown } }): string {
  const safeName = String(data.player.name || 'Adventurer').replace(/[^a-z0-9]/gi, '') || 'Traveler';
  const at = new Date(Number(data.metadata.timestamp) || 0);
  const two = (n: number) => String(n).padStart(2, '0');
  const stamp = `${at.getFullYear()}${two(at.getMonth() + 1)}${two(at.getDate())}_${two(at.getHours())}${two(at.getMinutes())}`;
  const money = Math.max(0, Math.floor(Number(data.player.money) || 0));
  const description = typeof data.metadata.saveDescription === 'string' ? data.metadata.saveDescription : '';
  const slug = isAutoSaveDescription(description) ? '' : description.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 24).replace(/-+$/g, '');
  return `AussieAdventure_Day${Number(data.gameState.day) || 1}_${safeName}_Lv${Number(data.player.level) || 1}_Cash${money}${slug ? `_${slug}` : ''}_${stamp}.json`;
}

// ---- Load hygiene (findings b1-03, b1-05, a3-10, a3-11, a3-14, b1-08, b1-10) --------------------------------------------
/**
 * Keys a V9.8 bug (a successful HUD "Do It" merged a whole second game state into the live one) left in the match
 * state. No clean match has them; they doubled the save and made a solo match look like a team match to the turn
 * logic. They are left out when a save is built and when one is loaded. `teamsById` is only foreign outside team modes.
 */
export const V99_LEAKED_STATE_KEYS: readonly string[] = ['match', 'mode', 'turn', 'player', 'aiPlayer', 'teamsById', 'teamStateMap', 'gameState', 'activeActorId', 'approvals', 'sequences', 'treasury', 'replay', 'ledger', 'rng', 'counters', 'deterministicCounters', 'settings', 'gameSettings', 'regions', 'markets', 'eventLogs'];

/** The leaked keys present in a match state. */
export function leakedStateKeysIn(gameState: unknown): string[] {
  if (!v99IsPlainObject(gameState)) return [];
  const team = isTeamModeSelection(typeof gameState.selectedMode === 'string' ? gameState.selectedMode : null);
  return V99_LEAKED_STATE_KEYS.filter(key => Object.prototype.hasOwnProperty.call(gameState, key) && !(key === 'teamsById' && team));
}

/** The match state without the leaked keys. A clean state is returned as it is (same object). */
export function stripLeakedStateKeys<T>(gameState: T): T {
  const leaked = leakedStateKeysIn(gameState);
  if (leaked.length === 0) return gameState;
  const out: Record<string, unknown> = { ...(gameState as unknown as Record<string, unknown>) };
  leaked.forEach(key => { delete out[key]; });
  return out as unknown as T;
}

/** A saved list whose entries must be objects (active events, price and net-worth history): anything else is dropped; not a list → empty. */
export function sanitizeLoadedObjectList(value: unknown): unknown[] {
  return Array.isArray(value) ? value.filter(entry => v99IsPlainObject(entry)) : [];
}

/** The three match-state lists a damaged save could turn into something the game cannot draw or iterate (finding b1-05). */
export const V99_OBJECT_LIST_STATE_KEYS: readonly string[] = ['activeEvents', 'priceHistory', 'netWorthHistory'];

/** The repairs sanitizeLoadedObjectList makes to a raw match state, as lines for the save check (empty when the lists were fine). */
export function describeObjectListRepairs(rawGameState: unknown): string[] {
  if (!v99IsPlainObject(rawGameState)) return [];
  const lines: string[] = [];
  V99_OBJECT_LIST_STATE_KEYS.forEach(key => {
    const value = rawGameState[key];
    if (value === undefined) return;
    if (!Array.isArray(value)) { lines.push(`gameState.${key}: not a list → empty list`); return; }
    const bad = value.length - sanitizeLoadedObjectList(value).length;
    if (bad > 0) lines.push(`gameState.${key}: ${bad} unusable entr${bad === 1 ? 'y' : 'ies'} removed`);
  });
  return lines;
}

/**
 * The screen a loaded match opens on (finding a3-14). A stored 'menu' is not a match screen — it loads as the match.
 * A live match that is already past its last day (only a hand-edited file) can never end by play, so it opens on its
 * result screen. A normal last-day save (day ≤ totalDays + 1) and a saved result screen are kept as they are.
 */
export function loadedMatchScreen(gameMode: unknown, day: unknown, totalDays: unknown): 'game' | 'end' {
  if (gameMode === 'end') return 'end';
  const d = Number(day);
  const total = Number(totalDays);
  if (Number.isFinite(d) && Number.isFinite(total) && total > 0 && d > total + 1) return 'end';
  return 'game';
}

/** The last step of the save validator for the match state: leaked keys left out, and the screen it opens on settled. A clean, playable state is returned as it is. */
export function finalizeLoadedGameState<T extends { gameMode?: unknown; day?: unknown }>(gameState: T, totalDays: unknown): T {
  const clean = cleanLoadedMatchState(gameState); // W3S: … and, in a solo match, the stale actor copies
  const screen = loadedMatchScreen(clean.gameMode, clean.day, totalDays);
  return clean.gameMode === screen ? clean : { ...clean, gameMode: screen };
}

/**
 * Finding b1-03 — LOAD_STATE merges: any key the save does not carry kept the value of the match that was running
 * (tutorial state, secret objectives, derived caches, leaked keys …). A load now resets the match state first, with
 * the reducer's own RESET_GAME, and then merges the save into that clean state. Both steps reach the reducer in one
 * batch, so nothing in between is ever drawn.
 */
export function cleanGameStateLoadActions(payload: object): GameStateAction[] {
  return [{ type: 'RESET_GAME' }, { type: 'LOAD_STATE', payload }];
}

/** The same for the player's own state: reset to a fresh actor, then merge the saved one (reputation, unlocked challenges, scouting … no longer leak in). */
export function cleanPlayerLoadActions(payload: { name?: unknown; character?: { name?: unknown } | null }): PlayerAction[] {
  const index = CHARACTERS.findIndex(character => character.name === payload.character?.name);
  return [{ type: 'RESET_PLAYER', payload: { characterIndex: index >= 0 ? index : 0, name: typeof payload.name === 'string' && payload.name ? payload.name : 'Player' } }, { type: 'LOAD_STATE', payload }];
}

/** Marks notifications that came out of a save: they belong to the history, not to the toast lane (finding a3-11). */
export function tagRestoredNotifications<T extends { metadata?: unknown }>(list: readonly T[] | null | undefined): T[] {
  return (Array.isArray(list) ? list : []).map(n => ({ ...n, metadata: { ...(v99IsPlainObject(n.metadata) ? n.metadata : {}), restoredFromSave: true } }));
}

/** False for a notification restored from a save — it is not shown as a fresh toast again. */
export function isLiveToast(n: { metadata?: unknown }): boolean {
  return !(v99IsPlainObject(n.metadata) && n.metadata.restoredFromSave === true);
}

/**
 * The toast lane is now also drawn on the end screen. There it shows the message that closed the match (the newest one
 * when the screen appeared) and whatever is raised afterwards — not the match's routine messages (weather, market …),
 * which stay in the history. Returns the ids to keep out of the lane.
 */
export function endScreenQuietToastIds(list: readonly { id: string; metadata?: unknown; message?: unknown }[]): string[] {
  const live = list.filter(isLiveToast);
  // W4A (F4-03): the notice that closed the match stays too when something followed it (the Grand Tour finale's
  // "won … by completing the finale" was followed by "New record!", so that ending alone showed no end line).
  let closing = -1;
  live.forEach((n, k) => { if (isMatchClosingNotice(n.message)) closing = k; });
  return live.filter((_n, k) => k < live.length - 1 && k !== closing).map(n => n.id);
}

/** Whether a notification is drawn in the toast lane: never one restored from a save, never one the end screen keeps quiet. */
export function isToastShown(n: { id: string; metadata?: unknown }, quietIds: ReadonlySet<string> | null, classicSticky: boolean = false): boolean {
  // V10.1 (SECTION 20BK): the toast lane now calls this (it inlined the same rule, so the tested helper and the shipped filter could drift); classic toasts are always "live".
  return (classicSticky || isLiveToast(n)) && !(quietIds !== null && quietIds.has(n.id));
}

/** The messages a load itself raises ("Loaded save from Day 6") carry the loaded match's day, not the day of the screen before. */
export function stampLoadNotifications<T extends { day: number; metadata?: unknown }>(list: readonly T[], day: number): T[] {
  if (!Number.isFinite(day)) return list.slice();
  return list.map(n => (isLiveToast(n) && n.day !== day ? { ...n, day } : n));
}

/**
 * After a load the "automation already ran this turn" marker is the loaded turn's own key when the save was made on
 * the player's turn (the automation had run before the save could be made), otherwise empty (finding b1-08).
 */
export function automationTurnKeyAfterLoad(gs: { currentActorId?: unknown; turnCounter?: unknown }): string {
  return gs.currentActorId === 'player' ? `player:${Number(gs.turnCounter) || 0}` : '';
}

/** A loaded match with replay recording switched on starts a recording of its own (finding b1-10). */
export function shouldStartRecordingAfterLoad(loadedSettings: { aiReplayRecordingEnabled?: unknown } | null | undefined): boolean {
  return loadedSettings?.aiReplayRecordingEnabled === true;
}

/**
 * Copies into `target` every entry of `source` of the given kind that `target` does not have yet. For sanitizers that
 * name only part of an object's keys (finding a3-11: the Auto Mode sanitizer dropped 8 category switches and 4 limits
 * on every load). Nothing is invented: a key the source does not carry is not added. A function declaration with no
 * module-level dependencies — sanitizers may run while the module is still loading.
 */
export function keepUnlistedEntries(target: object, source: { readonly [key: string]: unknown }, kind: 'boolean' | 'number'): void {
  const out = target as Record<string, unknown>;
  Object.keys(source).forEach(key => {
    if (key === '__proto__' || Object.prototype.hasOwnProperty.call(out, key)) return;
    const value = source[key];
    if (kind === 'boolean' ? typeof value === 'boolean' : (typeof value === 'number' && Number.isFinite(value))) out[key] = value;
  });
}

/** Up to five repairs of a save check, for the load preview (it used to give only their number). */
export function describeSaveRepairs(report: { fieldsRepaired: readonly string[]; fieldsDropped: readonly string[] }): string[] {
  const lines = [...report.fieldsRepaired, ...report.fieldsDropped.map(field => `${field}: not used by this version`)];
  return lines.length > 5 ? [...lines.slice(0, 5), `… and ${lines.length - 5} more`] : lines;
}

// ---- A load and the campaign (findings a3-07, c2-02) --------------------------------------------------------------------
/** The campaign a save carries compared with the one stored in this browser: 'older' = the save is behind the stored one. */
export type CampaignProgressComparison = 'none' | 'same' | 'older' | 'newer' | 'different';

const v99CampaignRank = (c: CampaignState): number => c.chapterIndex * 100 + CAMPAIGN_CHAPTER_STATUSES.indexOf(c.chapterStatus) * 10 + Math.min(9, c.chapterResults.length);

export function compareCampaignProgress(stored: CampaignState | null | undefined, loaded: CampaignState | null | undefined): CampaignProgressComparison {
  if (!stored || !loaded) return 'none';
  if (stored.campaignId !== loaded.campaignId) return 'different';
  const a = v99CampaignRank(stored);
  const b = v99CampaignRank(loaded);
  return b === a ? 'same' : b < a ? 'older' : 'newer';
}

/** What the load preview says about the campaign in a save. */
export interface LoadedCampaignNotice { summary: string; warning: string | null; offerCampaignMode: boolean }

const v99CampaignWhere = (c: CampaignState): string => `chapter ${c.chapterIndex + 1} of ${CAMPAIGN_CHAPTER_COUNT} against ${c.rivalProfile.name}`;

/**
 * The campaign block of the load preview: what the file carries, whether loading it replaces a different or
 * further-along campaign stored in this browser, and — while campaign mode is off — that the campaign would be left
 * behind unless the player switches campaign mode on (the preview offers both).
 */
export function describeLoadedCampaign(loaded: CampaignState, stored: CampaignState | null, campaignModeOn: boolean): LoadedCampaignNotice {
  const summary = `${CAMPAIGN_TITLE}: ${v99CampaignWhere(loaded)}${loaded.chapterStatus === 'complete' ? ' (finished)' : ''}.`;
  if (!campaignModeOn) {
    return { summary, warning: 'Campaign mode is off. Loaded as a normal match, the campaign stays in the file (and in saves you make from this match) but cannot be continued until campaign mode is on.', offerCampaignMode: true };
  }
  const comparison = compareCampaignProgress(stored, loaded);
  const warning = stored && comparison === 'older' ? `Loading takes your campaign in this browser back: it is at ${v99CampaignWhere(stored)}.`
    : stored && comparison === 'different' ? `Loading replaces the campaign stored in this browser (${v99CampaignWhere(stored)}).`
    : null;
  return { summary, warning, offerCampaignMode: false };
}

/** A campaign that came in with a loaded save while campaign mode was off; it belongs to that match only (`epoch`). */
export interface CarriedCampaign { epoch: number; campaign: CampaignState }

/**
 * With campaign mode off a campaign bundle loads as a normal match — and the next save of that match used to drop the
 * campaign for good. The campaign the file carried is put back, untouched, into saves of that same match. Campaign
 * mode on, another match, or a bundle that already has a campaign: the bundle is returned as it is.
 */
export function keepCarriedCampaign(bundle: SaveGameData, carried: CarriedCampaign | null, epoch: number, settings: { rivalryCampaignEnabled?: boolean }): SaveGameData {
  if (settings.rivalryCampaignEnabled === true || !carried || carried.epoch !== epoch || bundle.campaign !== undefined) return bundle;
  return { ...bundle, campaign: JSON.parse(JSON.stringify(carried.campaign)) as CampaignState };
}

// ---- Root error recovery (findings c4-05, b1-05, b1-01) -----------------------------------------------------------------
// One exception while drawing used to blank the page for good. The default export is now a thin wrapper that draws
// the game inside V99RootErrorBoundary. The game keeps the latest save bundle of the running match here (refreshed
// after each action on the player's turn); the fallback can download it, or reopen the match from it.
/** The most recent save bundle of the running match, kept for the error screen. */
export interface V99EmergencySnapshot { data: SaveGameData; day: number; playerName: string }
export interface V99EmergencyHolder { current: V99EmergencySnapshot | null }
/** The live holder. Written only by the mounted game (never by a simulation or a self-test). */
export const V99_EMERGENCY_SAVE: V99EmergencyHolder = { current: null };
/** A save the next mount of the game should reopen ("Try again" on the error screen). Taken once. */
export const V99_PENDING_RECOVERY: { current: SaveGameData | null } = { current: null };

export function rememberEmergencySave(holder: V99EmergencyHolder, data: SaveGameData | null): void {
  holder.current = data ? { data, day: Number(data.gameState?.day) || 1, playerName: String(data.player?.name || 'Player') } : null;
}

/** Takes the pending recovery save (and clears it, so it is applied once). */
export function takePendingRecovery(holder: { current: SaveGameData | null }): SaveGameData | null {
  const data = holder.current;
  holder.current = null;
  return data;
}

export type RootErrorAction = 'retry' | 'download' | 'menu' | 'reload';

/**
 * The buttons of the error screen. "Try again" reopens the match from the kept save (or, with no match, starts the
 * game again); it is offered twice in a row at most — nothing is ever retried automatically. A save can be downloaded
 * whenever one was kept. "Back to main menu" is offered when a match was running (without one it is what "Try again" does).
 */
export function rootErrorActions(hasSnapshot: boolean, retries: number): RootErrorAction[] {
  const actions: RootErrorAction[] = [];
  if (retries < 2) actions.push('retry');
  if (hasSnapshot) actions.push('download', 'menu');
  else if (retries >= 2) actions.push('menu');
  actions.push('reload');
  return actions;
}

/** Downloads a save bundle as a file, outside React (the error screen has no game component to ask). False when it could not. */
export function downloadSaveBundle(data: SaveGameData): boolean {
  if (typeof document === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return false;
  try {
    // V10.1 (SECTION 20BK): one download helper (anchor added to the page, the blob link revoked after a delay, not at once: some browsers had not started the download yet).
    return v101DownloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), buildSaveFileName(data));
  } catch { return false; }
}

const V99_ROOT_ERROR_LABELS: Readonly<Record<RootErrorAction, string>> = { retry: 'Try again', download: '💾 Download a save of this match', menu: 'Back to main menu', reload: 'Reload the page' };

/** The error screen. Hook-free and styled inline, so it draws even when the game's own styles or theme are what broke. */
export function V99RootErrorScreen(props: { message: string; details: string; snapshot: V99EmergencySnapshot | null; retries: number; downloaded: boolean; onAction: (action: RootErrorAction) => void }): React.ReactElement {
  const actions = rootErrorActions(props.snapshot !== null, props.retries);
  const buttonStyle = (primary: boolean): React.CSSProperties => ({ padding: '10px 16px', borderRadius: 8, border: primary ? 'none' : '1px solid #475569', background: primary ? '#2563eb' : '#1e293b', color: '#f8fafc', fontWeight: primary ? 700 : 500, cursor: 'pointer', fontSize: 14 });
  return (
    <div role="alert" data-testid="v99-root-error" style={{ minHeight: '100vh', background: '#0f172a', color: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, fontFamily: 'ui-sans-serif, system-ui, sans-serif' }}>
      <div style={{ maxWidth: 560, width: '100%', background: '#111827', border: '1px solid #334155', borderRadius: 12, padding: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, margin: '0 0 8px' }}>Something went wrong</h1>
        <p style={{ margin: '0 0 8px', lineHeight: 1.5 }}>The game hit an error it could not draw past, so this screen is shown instead of a blank page.</p>
        <p style={{ margin: '0 0 12px', lineHeight: 1.5 }} data-testid="v99-root-error-status">
          {props.snapshot
            ? `Your match is not lost: a save of it (${props.snapshot.playerName}, day ${props.snapshot.day}) was kept from moments before the error. "Try again" reopens the match from it.`
            : 'No match was running, so nothing is lost. "Try again" starts the game again.'}
          {props.retries > 0 ? ' Trying again did not get past the error last time.' : ''}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          {actions.map((action, index) => (
            <button key={action} type="button" style={buttonStyle(index === 0)} data-testid={`v99-root-${action}`} onClick={() => props.onAction(action)}>{V99_ROOT_ERROR_LABELS[action]}</button>
          ))}
        </div>
        {props.downloaded && <p style={{ margin: '0 0 12px', fontSize: 13, color: '#86efac' }} data-testid="v99-root-downloaded">Save downloaded. Load it from the main menu with Save / Load.</p>}
        <details style={{ fontSize: 12, color: '#94a3b8' }}>
          <summary style={{ cursor: 'pointer' }}>What happened (for a bug report)</summary>
          <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', margin: '8px 0 0' }} data-testid="v99-root-error-message">{props.message}{props.details ? `\n${props.details}` : ''}</pre>
        </details>
      </div>
    </div>
  );
}

/** How long a pressed "Try again" counts against the limit of two in a row. */
export const V99_RETRY_WINDOW_MS = 30000;

interface V99RootBoundaryState { error: Error | null; details: string; mountKey: number; retries: number; downloaded: boolean; snapshot: V99EmergencySnapshot | null }

/** The root error boundary: catches an exception from anywhere in the game and shows V99RootErrorScreen instead of an empty page. */
export class V99RootErrorBoundary extends React.Component<{ children?: React.ReactNode }, V99RootBoundaryState> {
  state: V99RootBoundaryState = { error: null, details: '', mountKey: 0, retries: 0, downloaded: false, snapshot: null };
  static getDerivedStateFromError(error: unknown): Partial<V99RootBoundaryState> {
    return { error: error instanceof Error ? error : new Error(String(error)), snapshot: V99_EMERGENCY_SAVE.current, downloaded: false };
  }
  componentDidCatch(error: unknown, info: { componentStack?: string | null }) {
    console.error('[V99RootErrorBoundary]', error);
    v101NoteBoundaryCatch(error); // V10.1 (SECTION 20BK): the error net does not announce an error this screen is already showing
    V95_SURFACE_ERRORS.unshift({ surface: 'Game', message: String(error instanceof Error ? error.message : error), at: Date.now() });
    if (V95_SURFACE_ERRORS.length > 20) V95_SURFACE_ERRORS.length = 20;
    // A dialog that was open had locked page scrolling; the game that would unlock it is gone.
    if (typeof document !== 'undefined' && document.body) document.body.style.overflow = '';
    this.setState({ details: String(info?.componentStack || '').split('\n').filter(line => line.trim() !== '').slice(0, 6).join('\n') });
  }
  /** When "Try again" was last pressed. Retries only count against the limit while they are recent: an error much later is a new one. */
  lastRetryAt = 0;
  recentRetries(): number {
    return Date.now() - this.lastRetryAt < V99_RETRY_WINDOW_MS ? this.state.retries : 0;
  }
  handleAction = (action: RootErrorAction) => {
    const snapshot = this.state.snapshot;
    if (action === 'download') { if (snapshot) this.setState({ downloaded: downloadSaveBundle(snapshot.data) }); return; }
    if (action === 'reload') { if (typeof window !== 'undefined') window.location.reload(); return; }
    // 'retry' reopens the match from the kept save on the next mount; 'menu' starts clean.
    V99_PENDING_RECOVERY.current = action === 'retry' && snapshot ? snapshot.data : null;
    if (action === 'menu') V99_EMERGENCY_SAVE.current = null;
    const retries = action === 'retry' ? this.recentRetries() + 1 : 0;
    if (action === 'retry') this.lastRetryAt = Date.now();
    this.setState(previous => ({ error: null, details: '', downloaded: false, snapshot: null, mountKey: previous.mountKey + 1, retries }));
  };
  render() {
    if (this.state.error) {
      return <V99RootErrorScreen message={String(this.state.error.message || this.state.error)} details={this.state.details} snapshot={this.state.snapshot} retries={this.recentRetries()} downloaded={this.state.downloaded} onAction={this.handleAction} />;
    }
    return <React.Fragment key={this.state.mountKey}>{this.props.children ?? null}</React.Fragment>;
  }
}

// ---- Wave 3 (track W3S): a new match starts clean; a loaded match is the match that was saved ---------------------------
// Fixes found by the QA pass on the merged Wave 1 build (Q2-F1 … F3, q3-01 … q3-07) and the lead's leftovers. The
// helpers are pure; the component calls them from the handlers this track owns (applyLoadedState, handleReturnToMenu,
// v99LeaveMatchNow, v99SaveAndLeaveMatch, handleSaveGame, restorePreScenarioSettings) and from ONE layout effect that
// reacts to "the match was replaced" (the match epoch moved). Tests: v99ss_w… at the end of the suite below.

// (1) The player's own rules while a loaded match is on (finding Q2-F1) ---------------------------------------------------
/**
 * What a load has to remember so the main menu can give the player's own match rules back: `own` = the rules that
 * were in force before the first load since the menu (without the stored preferences), `loaded` = every setting the
 * loaded file(s) brought in. Kept until the player is back on the main menu.
 */
export interface RulesBeforeLoad { own: GameSettingsState; loaded: Record<string, unknown> }

/**
 * Called by every load, before the file's settings are applied. The first load since the menu records the rules in
 * force (`preScenario` when a scenario started in this session is running: its snapshot IS the player's own rules);
 * a further load keeps that record and only adds what the new file brings in.
 */
export function rememberRulesBeforeLoad(previous: RulesBeforeLoad | null, current: GameSettingsState, preScenario: GameSettingsState | null, loadedSettings: unknown): RulesBeforeLoad {
  const loaded: Record<string, unknown> = v99IsPlainObject(loadedSettings) ? { ...(stripPersistedProfileSettings(loadedSettings as unknown as GameSettingsState) as unknown as V99SettingsBag) } : {};
  if (previous) return { own: previous.own, loaded: { ...previous.loaded, ...loaded } };
  return { own: stripPersistedProfileSettings({ ...(preScenario ?? current) }), loaded };
}

/**
 * The settings the main menu shows after a loaded match: every rule the file brought in goes back to the player's own
 * value — unless it was changed again during the loaded match (the player's or the game's own change stays, exactly
 * as a change made during any match stays). Preferences are never touched. With nothing to put back the very same
 * object is returned.
 */
export function rulesAfterLoadedMatch(current: GameSettingsState, before: RulesBeforeLoad | null): GameSettingsState {
  if (!before) return current;
  const cur = current as unknown as V99SettingsBag;
  const own = before.own as unknown as V99SettingsBag;
  let out: Record<string, unknown> | null = null;
  Object.keys(before.loaded).forEach(key => {
    if (V99_PERSISTED_PROFILE_SETTING_KEYS.includes(key) || !Object.prototype.hasOwnProperty.call(own, key)) return;
    if (settingsValuesEqual(cur[key], own[key]) || !settingsValuesEqual(cur[key], before.loaded[key])) return;
    if (out === null) out = { ...cur };
    out[key] = own[key];
  });
  return out === null ? current : (out as unknown as GameSettingsState);
}

/**
 * The rules a scenario hands back when it is left or finished: the snapshot taken when it was launched in this
 * session, else — for a scenario that came in with a loaded save — the rules in force before that load. null = neither
 * exists (the scenario switch is simply lowered, as before).
 */
export function rulesToRestoreAfterScenario(savedPreScenario: GameSettingsState | null, before: RulesBeforeLoad | null): GameSettingsState | null {
  return savedPreScenario ?? (before ? before.own : null);
}

// (2) A save is never a mid-turn file by accident (finding Q2-F2) ---------------------------------------------------------
/** What a save request does: write the file now, wait for the rival's turn to end, or write a mid-turn file on purpose. */
export type SaveRequestPlan = 'save_now' | 'wait_for_turn' | 'save_mid_turn';

/**
 * While the solo rival is moving a save waits for the turn to come back — also "Save, then leave", which then leaves by
 * itself. Only asking a second time while one is already waiting (or code that passes `now`) writes the file at once.
 */
export function planSaveRequest(timing: SaveTiming, request: { now?: boolean; alreadyWaiting: boolean; waitingThenLeave?: boolean }): SaveRequestPlan {
  if (timing === 'now') return 'save_now';
  if (request.now === true) return 'save_mid_turn';
  // A waiting "Save, then leave" is not a plain save the player asked for twice: one more save request keeps waiting (and still leaves).
  if (request.waitingThenLeave === true) return 'wait_for_turn';
  return request.alreadyWaiting ? 'save_mid_turn' : 'wait_for_turn';
}

/** Shown when "Save, then leave" has to wait for the rival. */
export const SAVE_THEN_LEAVE_WAITING_MESSAGE = '💾 Saving as soon as the rival finishes its turn — then leaving the match…';
/** The menu's one message after a saved leave. */
export const SAVED_AND_LEFT_MESSAGE = '💾 Match saved. Load the file from Save / Load to carry on with it.';

/**
 * The message of a save, honest about a file made in the middle of the rival's turn. (Worded apart from the waiting
 * message, from "Game saved!" and from the turn lines the play screen shows — "Your turn ended" — so the toast lane
 * does not fold it into one of them as a near-duplicate.)
 */
export function describeSaveDone(plan: SaveRequestPlan, day: unknown, playerName: unknown): string {
  const who = `Day ${Number(day) || 1}, ${String(playerName || 'Player')}`;
  if (plan !== 'save_mid_turn') return `Game saved! ${who}`;
  return `Mid-turn file written (${who}). When it is opened, the rival completes this turn afresh and may choose other moves. An exact copy needs a save made after the rival is done.`;
}

/** After a deferred "Save, then leave" has been written: leave only when the file exists and the match is still running. */
export function shouldLeaveAfterDeferredSave(thenLeave: boolean | undefined, saveStatus: string, liveGameMode: unknown): boolean {
  return thenLeave === true && saveStatus === 'saved' && liveGameMode === 'game';
}

// (3) What a match leaves behind (findings F3, q3-01, q3-02, q3-04) --------------------------------------------------------
/**
 * Interface state that describes something inside ONE match: the "What happened" card, the adjusted-action notice, the
 * selected region, a pending Double or Nothing, the opened goal panels and a Guardian warning. The value is what a new
 * match starts with.
 */
export const V99_MATCH_SCOPED_UI_DEFAULTS: Readonly<Record<string, null | false>> = {
  intentTeaching: null, intentAdjustment: null, selectedInteractiveRegion: null, activeGuardianWarningModalConfig: null,
  showDoubleOrNothing: false, showGuardianWarningModal: false, showIntentPath: false, showIntentChangeGoal: false, showIntentWhyThese: false,
  showIntentAllActions: false, showIntentGoalPlanner: false,
};

/** The interface-state patch that clears what the previous match left (empty when nothing was left). */
export function matchScopedUiPatch(ui: { readonly [key: string]: unknown }): Record<string, null | false> {
  const patch: Record<string, null | false> = {};
  Object.keys(V99_MATCH_SCOPED_UI_DEFAULTS).forEach(key => {
    const clear = V99_MATCH_SCOPED_UI_DEFAULTS[key];
    const value = ui[key];
    if (value === undefined || value === clear || (clear === null && value === null)) return;
    patch[key] = clear;
  });
  return patch;
}

/** `ui` without what the previous match left; the same object when there is nothing to clear. */
export function withoutMatchScopedUi<T extends { readonly [key: string]: unknown }>(ui: T): T {
  const patch = matchScopedUiPatch(ui);
  return Object.keys(patch).length === 0 ? ui : { ...ui, ...patch };
}

/** True when the match on screen is not the one last cleaned up for (the epoch moved: new match, rematch, restart, leave, load). */
export function matchWasReplaced(cleanedEpoch: number, currentEpoch: number): boolean {
  return cleanedEpoch !== currentEpoch;
}

/**
 * The opening messages of a match (and the messages of a load) are raised before the new match's day is on screen, so
 * they carried the day of the screen before ("Success • Day 7 — Scenario Started" on day 1). They are stamped with
 * the day the match is on. Messages restored from a save keep their own day; nothing to change → the same list.
 */
export function stampOpeningNotifications<T extends { day: number; metadata?: unknown }>(list: T[], day: number): T[] {
  if (!Number.isFinite(day) || !list.some(n => isLiveToast(n) && n.day !== day)) return list;
  return stampLoadNotifications(list, day);
}

/** Leaving the guided first match ends the tutorial and its tour: the next match must not carry on with "1 / 4 · Current Focus". */
export function settingsAfterLeavingFirstRun(settings: GameSettingsState): GameSettingsState {
  const learning = sanitizeLearningState(settings.guidedLearning);
  const tourOn = learning.basicsStep !== null;
  if (settings.guidedFirstRunEnabled === false && !tourOn) return settings;
  return { ...settings, guidedFirstRunEnabled: false, ...(tourOn ? { guidedLearning: applyLearningEvent(learning, { kind: 'basics_step', step: null, turn: 0 }) } : {}) };
}

// (4) A question the game is waiting on cannot be closed without an answer (finding q3-03) ----------------------------------
/** Confirmation types a turn waits on: Escape or a click beside the dialog must not close them. */
export function confirmationNeedsAnAnswer(type: unknown): boolean {
  return type === 'aiActionApprovalRequest';
}

/** Said inside such a dialog. */
export const APPROVAL_NEEDS_ANSWER_NOTE = 'The turn waits for your answer — choose one of the buttons (Esc does not close this).';

/**
 * The request the approval dialog shows next: the oldest one still 'pending'; else, during a match, one that is marked
 * 'displayed' although no dialog is open (its dialog was closed without an answer — V9.8 then waited forever). null
 * while a dialog is open or nothing waits.
 */
export function nextApprovalRequestToShow<T extends { status?: unknown }>(requests: readonly T[], dialogOpen: boolean, gameMode: unknown): T | null {
  if (dialogOpen) return null;
  return requests.find(r => r.status === 'pending') || (gameMode === 'game' ? requests.find(r => r.status === 'displayed') : undefined) || null;
}

// (5) Lead's leftovers ---------------------------------------------------------------------------------------------------
/**
 * Finding b5-08 — a load restored the stream positions but not the registry's master seed and flags, so streams the
 * file does not carry (and campaign draws) continued from whatever the tab had left. A save that knows its match seed
 * (V9.9) seeds the registry with it first, then takes the saved positions; a save without a seed (pre-V9.9) is
 * imported exactly as before.
 */
export function restoreRngRegistryForLoad(registry: GameplayRngRegistry, matchSeed: number | null, savedStreams: Record<string, RngStreamState>): void {
  if (matchSeed !== null) {
    registry.isDeterministic = true;
    registry.setAuditPolicy('strict');
    registry.initStreams(matchSeed);
  }
  registry.importStreamStates(savedStreams);
}

/**
 * The Replay Studio is drawn by the match screen itself while a match is on; everywhere else (main menu, end screens)
 * the top level draws it. It used to be missing on the main menu, where Save / Load offers "Open Replay Studio".
 */
export function replayStudioDrawnAtTopLevel(gameMode: unknown): boolean {
  return gameMode !== 'game';
}

/** The scenario picker's line for a scenario this device has completed (null: never completed). */
export function describeScenarioListRecord(entry: ScenarioRecordEntry | null | undefined): string | null {
  if (!entry || !(entry.completions > 0)) return null;
  return `✓ Completed${entry.completions > 1 ? ` ${entry.completions} times` : ''} — best: day ${entry.bestDay}`;
}

/** The tick shown on a completed scenario's card. */
export function V99ScenarioCompletedBadge(props: { entry: ScenarioRecordEntry | null | undefined }): React.ReactElement | null {
  const line = describeScenarioListRecord(props.entry);
  if (!line) return null;
  return <div className="text-xs font-semibold text-emerald-400 mb-2" data-testid="v99-scenario-completed">{line}</div>;
}

/**
 * A solo match keeps its actors in their own stores; its match state's actorsById is empty. V9.8's "Do It" left stale
 * copies of the player and the rival there (old cash, old region). True when such a stray map is present.
 */
export function hasStraySoloActorMap(gameState: unknown): boolean {
  if (!v99IsPlainObject(gameState) || isTeamModeSelection(typeof gameState.selectedMode === 'string' ? gameState.selectedMode : null)) return false;
  return v99IsPlainObject(gameState.actorsById) && Object.keys(gameState.actorsById).length > 0;
}

/** A loaded match state without what V9.8's "Do It" leaked: the leaked keys, and in a solo match the stale actor copies. A clean state is returned as it is. */
export function cleanLoadedMatchState<T>(gameState: T): T {
  const clean = stripLeakedStateKeys(gameState);
  return hasStraySoloActorMap(clean) ? ({ ...(clean as unknown as Record<string, unknown>), actorsById: {} } as unknown as T) : clean;
}

/** How many leaked pieces a load leaves out (for the save check's note). */
export function strayStateKeyCount(rawGameState: unknown): number {
  return leakedStateKeysIn(rawGameState).length + (hasStraySoloActorMap(rawGameState) ? 1 : 0);
}

// V10.1 (SECTION 20BI): ---- W4A (final review, f2-04): the browser's "leave site?" question is a setting ------------------------------------------
// V9.8 never asked; V9.9 asked in every match with unsaved turns, with no switch. It is now warnBeforeUnloadEnabled
// (off by default, profile-scoped). The autosave's last-moment copy does not depend on it.
export type UnloadGuardPlan = 'none' | 'flush_only' | 'flush_then_warn';
/** What the beforeunload handler does: nothing registered, store the autosave copy only, or store it and ask if that did not cover everything. */
export function unloadGuardPlan(unsavedProgress: boolean, settings: { warnBeforeUnloadEnabled?: unknown; matchRecoveryEnabled?: unknown } | null | undefined): UnloadGuardPlan {
  if (!unsavedProgress) return 'none';
  if (settings?.warnBeforeUnloadEnabled === true) return 'flush_then_warn';
  return settings?.matchRecoveryEnabled === true ? 'flush_only' : 'none';
}

// V10.1 (SECTION 20BI): ---- W4A (final review, f1-03): the V9.9 switches can be found from the Settings screen a player opens -----------------------
/** True for the keys of the "New in V9.9" block (the Simple view's card may write exactly these). */
export function isV99SettingKeyName(key: unknown): boolean {
  return typeof key === 'string' && (V99_SETTING_KEYS as readonly string[]).includes(key);
}
/** The hub tab a registry-only search result opens: the V9.9 keys live on the tab of their own section, every other key where it was ('aiTeams'). */
export function v99RegistrySearchTab(key: string): SettingsHubTabId {
  const own = SETTINGS_HUB_SECTION_INDEX.find(s => s.id === 'gameplay.v99');
  return own && (own.fieldKeys as readonly string[]).includes(key) ? own.tab : 'aiTeams';
}
/**
 * "✨ New in V9.9" in the Simple settings view: the same switches as the hub's section (same body, written through the
 * Simple view's tracked writer) and the release notes one click away. The pinned SIMPLE_SETTINGS list is untouched.
 */
export function V99SimpleNewCard({ settings, onChange, boxClassName, selectClassName }: { settings: V99SettingsView; onChange: (key: string, value: boolean | string | number) => void; boxClassName: string; selectClassName: string }): React.ReactElement {
  return (
  <section className={`border rounded-xl p-3 space-y-3 ${boxClassName}`} aria-label="New in V9.9" data-testid="v99-simple-new" tabIndex={-1}>
    <h4 className="font-semibold text-sm">{V99_SETTINGS_HUB_SECTION_TITLE}</h4>
    <V99SettingsHubBody
      settings={settings}
      onToggle={key => onChange(key, settings[key] !== true)}
      onPaceChange={pace => onChange('rivalTurnPace', pace)}
      onClassName="bg-emerald-600 text-white"
      offClassName="bg-slate-500/30"
      selectClassName={selectClassName}
    />
    <details className="text-xs" data-testid="v99-simple-whats-new">
      <summary className="cursor-pointer font-semibold">What's new in V9.9</summary>{/* V10.0 (SECTION 20AY): written out — GAME_VERSION_LABEL now reads V10.0 */}
      <ul className="list-disc pl-5 mt-1 space-y-0.5 opacity-90">{V99_CHANGELOG.slice(1).map(line => <li key={line}>{line}</li>)}</ul>
    </details>
  </section>
  );
}
/** Selector of the Simple view's "New in V9.9" card (the jump line below scrolls to it). */
export const V99_SIMPLE_NEW_CARD_SELECTOR = '[data-testid="v99-simple-new"]';
/**
 * One line at the top of the Simple settings view that takes the player to the "New in V9.9" card at its end: the
 * everyday settings stay first, and the new switches are still one click from the screen Settings opens on.
 */
export function V99SimpleNewJump(): React.ReactElement {
  const jump = () => {
    if (typeof document === 'undefined') return;
    // V10.0 (SECTION 20AY): the V10.0 card sits just above V9.9's at the end of the page; the jump lands on it first.
    // V10.1 (SECTION 20BG, final verification): the line still announced V10.0 as the new thing; V10.1's card sits above V10.0's, so the jump lands on it first.
    const card = document.querySelector('[data-testid="v101-simple-new"]') || document.querySelector('[data-testid="v100-simple-new"]') || document.querySelector(V99_SIMPLE_NEW_CARD_SELECTOR);
    if (card instanceof HTMLElement) { card.scrollIntoView({ block: 'start' }); card.focus({ preventScroll: true }); }
  };
  return (
    <button type="button" onClick={jump} className="w-full text-left text-xs rounded-lg border border-sky-500 px-3 py-2" data-testid="v99-simple-new-jump">
      <span className="font-semibold">{V101_SETTINGS_HUB_SECTION_TITLE}</span> — Rival Recap, the fixed-rules Daily and the Classic-rules switch, then V10.0's Rival Races and V9.9's autosave, match journal, turn digest, rival speed and classic look, are at the end of this page ↓
    </button>
  );
}

// V10.1 (SECTION 20BI): ---- W4A (final review, F4-03): the end screen keeps the notice that closed the match --------------------------------------------
/** True for a notice that announces the end of the match: matchOverNotice's ("Match over. …") and the Grand Tour finale's. */
export function isMatchClosingNotice(message: unknown): boolean {
  const text = String(message || '');
  return text.startsWith('Match over.') || / won the Grand Tour Rival Race by completing the National Champion finale\.$/.test(text);
}

// V10.1 (SECTION 20BI): ---- W4A (final review, F4-02): a save from before the actor model keeps its rival ------------------------------------------------
/**
 * Who a restored actor is. A save from before the actor model has an `aiPlayer` without `kind` and `id`: it used to be
 * restored as a second human called 'ai_opponent', so the rival never played again. The rival slot of such a save is
 * the AI rival ('ai', the id the solo turn order uses). Anything a save states itself is kept.
 */
export function restoredActorIdentity(data: { id?: unknown; kind?: unknown } | null | undefined, fallbackName: string): { id: string; kind: 'ai' | 'human'; isHuman: boolean } {
  const rivalSlot = fallbackName === 'AI Opponent';
  const kind: 'ai' | 'human' = data?.kind === 'ai' || (rivalSlot && data?.kind === undefined) ? 'ai' : 'human';
  const id = typeof data?.id === 'string' ? data.id : rivalSlot ? 'ai' : fallbackName.toLowerCase().replace(/\s+/g, '_');
  return { id, kind, isHuman: kind !== 'ai' };
}
/** The load report's line for it (empty when the save says who its rival is). */
export function describeLegacyRivalRepair(raw: unknown): string[] {
  const rival: unknown = v99IsPlainObject(raw) ? raw.aiPlayer : null;
  return v99IsPlainObject(rival) && rival.kind === undefined ? ['aiPlayer.kind: missing → "ai" (the rival of an older save plays again)'] : [];
}

// ---- Package W4B1 (leftover 7): the menu's name and character after a loaded match ------------------------------------
// A load puts the file's player name and character into the main menu's fields (a Rematch of the loaded match needs
// them there). They used to stay after the match was left, so the next new match started under the file's name.

/** The two fields of the main menu that say who plays. */
export interface MenuIdentity { playerName: string; selectedCharacter: number }
/** What the menu showed before a file was loaded, and what the file brought in. */
export interface IdentityBeforeLoad { own: MenuIdentity; loaded: MenuIdentity }

/** Remembers the menu's own name and character at the first load of a session of loads; a further load only updates what was loaded. */
export function rememberIdentityBeforeLoad(previous: IdentityBeforeLoad | null, current: MenuIdentity, loaded: MenuIdentity): IdentityBeforeLoad {
  return { own: previous ? previous.own : { playerName: current.playerName, selectedCharacter: current.selectedCharacter }, loaded: { playerName: loaded.playerName, selectedCharacter: loaded.selectedCharacter } };
}

/** True when the menu had been given a name or a character other than the first — i.e. the player had chosen who to play. */
export function menuIdentityIsAChoice(identity: MenuIdentity): boolean {
  return identity.playerName.trim() !== '' || identity.selectedCharacter !== 0;
}

/**
 * The name and character the main menu shows after a loaded match: the player's own choice again. The loaded ones stay
 * when the player had chosen nothing before opening the file (an untouched menu — opening that file, or resuming that
 * match, was the choice), and whatever was changed after the load stays as it is. With nothing to put back the same
 * object is returned.
 */
export function identityAfterLoadedMatch(current: MenuIdentity, before: IdentityBeforeLoad | null): MenuIdentity {
  if (!before) return current;
  if (current.playerName !== before.loaded.playerName || current.selectedCharacter !== before.loaded.selectedCharacter) return current;
  if (!menuIdentityIsAChoice(before.own)) return current;
  if (before.own.playerName === current.playerName && before.own.selectedCharacter === current.selectedCharacter) return current;
  return { playerName: before.own.playerName, selectedCharacter: before.own.selectedCharacter };
}


// ---- Package W4B1 (leftover 9): the first look at a match is not something the player did -----------------------------
/** What a Guided Learning snapshot belongs to: the live match it was taken in (null outside a live match). */
export function learningSnapshotKey(liveMatch: boolean, matchEpoch: number): string | null {
  return liveMatch ? String(matchEpoch) : null;
}

/**
 * Whether two Guided Learning snapshots may be compared for "what did the player just do": only when both were taken
 * in the same live match. The first snapshot of a match was compared with the menu's (or, after a load, with the
 * match before it), so a match that started or loaded in another region "travelled": the tip "You arrived in …"
 * appeared, and travel was booked as a concept the player had used.
 */
export function learningSnapshotsComparable(previousKey: string | null, currentKey: string | null): boolean {
  return previousKey !== null && previousKey === currentKey;
}


