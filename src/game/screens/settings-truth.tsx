// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { calculateActionPointOverrideCost } from '../data/types';
import { DEFAULT_GAME_SETTINGS, SETTINGS_HUB_FIELD_META } from '../data/default-settings';
import { type GameSettingsState } from '../saves/save-load-replay';
import { isTeamModeSelection } from '../rules/actions-and-reducer';
import { settingsValuesEqual, usesGuidedIntentChrome } from '../assistants/guardian';
import { SETTINGS_HUB_TAB_LABELS, type SettingsHubTabId } from '../assistants/strategy-planner';
import { V95_PROFILE_SCOPED_SETTING_KEYS } from '../saves/stability-and-release-checks';
import { v99BrowserStorage, v99ReadJson, type V99StorageLike, v99WriteJson } from '../data/foundations-v99';
import { v99IsRecord } from '../advice/trustworthy-advice';
import { sanitizeSettingsPatch, SETTINGS_STATE_KEYS, V99_DEVICE_KEPT_SAVE_SCOPED_KEYS } from '../saves/session-safety';
import { type V99InertSetting } from './play-screen-v99';
import { isV101Match, V101_CLASSIC_TOGGLE_ROWS, V101_FEATURE_TOGGLE_ROWS } from '../data/foundations-v101';
import { v101GuardSettingsWrite } from '../rules/match-rules-and-endings';
// </imports>
// ============================================================================
// SECTION 20BG: V10.1 SETTINGS TRUTH — EVERY SWITCH DOES WHAT IT SAYS
// ============================================================================
// <<V101-SLOT SETTINGS begin>>
// V10.1 (SECTION 20BG): work package SETTINGS. Settings that tell the truth: every switch on the settings screens does what it says, can be found, and cannot silently wreck a match.
// What changed, and for which matches (details and hand-tests in the package report):
//  S1 Findable (every match). The presets section is always drawn; with "Settings Presets" off it says so and offers "Show presets". It no longer waits for the UX Assist master switch (that would also switch on other helpers).
//  S2 Switches that did nothing (every match, display and profile only). "Start Collapsed", "Allow Category Collapse", "Remember Category Navigation State" and the narrow-screen switch now drive the hub; settings nothing reads carry the
//     "No effect" chip; the interest label says "% of the standard rate" everywhere; UX Assist rows say what the game really does; the Simple view says which switches need a rival; the legacy twin of an actions-per-day key follows it.
//     Team Brain "Escalating Cost" and "Override Fatigue" are read (V10.1 Team matches only: they change how the AI's extra actions are priced and how they tire it).
//  S3 Co-Pilot turn cap (V10.1 matches only). The cap means "up to your actions per day" unless the player lowered it on purpose; an older or Classic match keeps the old cap.
//  S4 Preset manager (every match; it is a screen). A preset is compared with your settings, confirmed with a count, and leaves look, sound and accessibility alone unless asked; saving says honestly whether the browser kept it.
//  S5 Search results edit live like every other control (every match).
// Nothing here is persisted match state: the only stored values are per-browser profile conveniences under "aussie.v101.". No random draws, no clock reads.

// ---- S3: the Co-Pilot's own cap and the match's actions per day -----------------------------------------------------------
/** The Co-Pilot's factory cap. In a V10.1 match a cap equal to this and never moved by the player means "use the match's actions per day". */
export const V101_COPILOT_CAP_DEFAULT = 3;
/** Browser-profile flag: the player moved the Co-Pilot's cap slider on purpose (so a cap of 3 is a choice, not the factory value). */
export const V101_COPILOT_CAP_TOUCHED_KEY = 'aussie.v101.copilotCapTouched';
/** True when the player has moved the Co-Pilot cap slider in this browser; false when unset, unreadable or blocked storage. */
export function v101CoPilotCapTouched(storage: V99StorageLike | null): boolean {
  return v99ReadJson(storage, V101_COPILOT_CAP_TOUCHED_KEY) === true;
}
/** Records (or clears) the flag above. Returns false, never throws, when the browser would not store it. */
export function v101CoPilotCapMarkTouched(storage: V99StorageLike | null, touched: boolean): boolean {
  if (touched) return v99WriteJson(storage, V101_COPILOT_CAP_TOUCHED_KEY, true);
  if (!storage) return false;
  try { storage.removeItem(V101_COPILOT_CAP_TOUCHED_KEY); return true; } catch { return false; }
}
export interface V101CoPilotCapInput {
  /** coPilotSettings.maxActionsPerTurn as saved (unset, 0 and NaN read as the factory 3, as before). */
  copilotCap?: number | null;
  /** The player moved the slider (v101CoPilotCapTouched). */
  capTouched?: boolean;
  /** The match's playerActionsPerDay. */
  actionsPerDay?: number | null;
  /** Actions bought with overrides this turn (player.overrideActionsGranted). */
  overridesGranted?: number | null;
  /** False when the match has no daily action limit (then the cap is the only limit, as before). */
  actionLimitsEnabled?: boolean | null;
  /** True for a match played by V10.1 rules (isV101Match). */
  v101: boolean;
}
function v101CapNumber(value: unknown): number | null { return typeof value === 'number' && Number.isFinite(value) ? value : null; }
/** The cap exactly as every earlier version read it. */
function v101CoPilotOwnCap(input: V101CoPilotCapInput): number { return Math.max(1, v101CapNumber(input.copilotCap) || V101_COPILOT_CAP_DEFAULT); }
/** What getRemainingActionPoints counts for the player at the start of a turn (actions per day plus overrides bought), or null where the cap rules alone (older match, or no daily limit). */
export function v101CoPilotMatchBudget(input: V101CoPilotCapInput): number | null {
  if (!input.v101 || input.actionLimitsEnabled === false) return null;
  const perDay = v101CapNumber(input.actionsPerDay);
  return (perDay && perDay > 0 ? perDay : 3) + Math.max(0, v101CapNumber(input.overridesGranted) ?? 0);
}
/** A cap the player chose: the slider was moved, or the saved value is not the factory 3 (a value saved before V10.1 is honoured). */
export function v101CoPilotCapIsDeliberate(input: V101CoPilotCapInput): boolean {
  const cap = v101CapNumber(input.copilotCap);
  return input.capTouched === true || (cap !== null && cap > 0 && cap !== V101_COPILOT_CAP_DEFAULT);
}
/**
 * How many actions the Co-Pilot may take in one turn. Older and Classic matches, and a match with no daily limit: the cap as it always was
 * (max(1, cap or 3)). A V10.1 match: the match's actions per day plus granted overrides, or the player's lower cap when they set one on purpose.
 */
export function v101CoPilotEffectiveCap(input: V101CoPilotCapInput): number {
  const own = v101CoPilotOwnCap(input);
  const budget = v101CoPilotMatchBudget(input);
  if (budget === null) return own;
  return v101CoPilotCapIsDeliberate(input) ? Math.min(own, budget) : budget;
}
/** The number the cap slider should show: the budget while the cap is "all my actions", the saved cap otherwise. */
export function v101CoPilotShownCap(input: V101CoPilotCapInput): number {
  const budget = v101CoPilotMatchBudget(input);
  return budget !== null && !v101CoPilotCapIsDeliberate(input) ? Math.min(10, budget) : v101CoPilotOwnCap(input);
}
/** One plain line: how the Co-Pilot's cap and the match's actions per day fit together. */
export function v101CoPilotCapNote(input: V101CoPilotCapInput): string {
  const own = v101CoPilotOwnCap(input);
  if (input.actionLimitsEnabled === false) return `Daily action limits are off, so this cap (${own}) is the only limit on what the Co-Pilot does in a turn.`;
  if (!input.v101) {
    const perDay = v101CapNumber(input.actionsPerDay);
    if (perDay !== null && perDay > own) return `This match keeps the older rule: the Co-Pilot stops after ${own} actions a turn, even though you have ${perDay} actions per day.`;
    return `The Co-Pilot stops after ${own} actions a turn${perDay !== null ? ` (you have ${perDay} actions per day)` : ''}.`;
  }
  const budget = v101CoPilotMatchBudget(input) ?? own;
  if (!v101CoPilotCapIsDeliberate(input)) return `The Co-Pilot plays all ${budget} of your actions per day. Move the slider to give it a lower limit.`;
  if (own < budget) return `The Co-Pilot stops after ${own} of your ${budget} actions each turn.`;
  return `The Co-Pilot plays all ${budget} of your actions per day (its own limit of ${own} is not lower).`;
}
/** The same line for the Simple view's "Your actions per day" row. No match running (null) reads as "a match started now", which plays by V10.1 rules unless Classic Rules is on. */
export function v101CoPilotSimpleLine(settings: GameSettingsState, matchIsV101: boolean | null, storage?: V99StorageLike | null): string {
  const cp = settings.coPilotSettings;
  return v101CoPilotCapNote({
    copilotCap: cp ? cp.maxActionsPerTurn : null,
    capTouched: v101CoPilotCapTouched(storage === undefined ? v99BrowserStorage() : storage),
    actionsPerDay: settings.playerActionsPerDay,
    actionLimitsEnabled: settings.actionLimitsEnabled,
    v101: matchIsV101 ?? settings.classicRulesV100 !== true
  });
}

// ---- S1: the presets section ---------------------------------------------------------------------------------------------
/** The presets section is open when "Settings Presets" is on. (It used to need the UX Assist Pack master switch as well; that switch also turns on other helpers, so it is no longer required.) */
export function v101PresetsSectionOpen(settings: Pick<GameSettingsState, 'settingsPresetsEnabled'> | null | undefined): boolean {
  return settings?.settingsPresetsEnabled === true;
}
export const V101_PRESETS_GATE_NOTE = 'Presets are ready-made bundles of settings (Classic, Fast and more). They are switched off. "Show presets" turns on only this list and Reset to Classic; it does not switch on the other UX Assist helpers.';
/** What the presets section shows while presets are off: one note and one button. Nothing when presets are on. */
export const V101PresetsGateCard: React.FC<{ enabled: boolean; onShow: () => void; buttonClassName?: string }> = ({ enabled, onShow, buttonClassName }) => {
  if (enabled) return null;
  return (
    <div id="settings-presets-gate-note" data-testid="v101-presets-gate" className="flex flex-wrap items-center justify-between gap-3 text-sm">
      <div className="opacity-80">{V101_PRESETS_GATE_NOTE}</div>
      <button type="button" onClick={onShow} className={buttonClassName || 'px-4 py-2 rounded font-semibold bg-emerald-600 text-white'} data-testid="v101-presets-show">Show presets</button>
    </div>
  );
};

// ---- S2: settings the hub's own switches never read ---------------------------------------------------------------------
/** True unless the player turned "Allow Category Collapse" off. Every settings section reads this. */
export function v101SectionCanCollapse(settings: Pick<GameSettingsState, 'allowSettingsCategoryCollapse'> | null | undefined): boolean {
  return !settings || settings.allowSettingsCategoryCollapse !== false;
}
export const V101_START_COLLAPSED_HINT = 'Settings sections start folded the next time you open Settings (needs Allow Category Collapse).';
/** Where the hub remembers the last tab and folds when "Remember Category Navigation State" is on. */
export const V101_SETTINGS_NAV_KEY = 'aussie.v101.settingsNav';
export interface V101SettingsNav { tab: SettingsHubTabId | null; collapsed: string[] }
function v101IsHubTab(value: unknown): value is SettingsHubTabId { return typeof value === 'string' && Object.prototype.hasOwnProperty.call(SETTINGS_HUB_TAB_LABELS, value); }
/** The remembered hub position, sanitised (a corrupt or hostile record gives null or an empty one). */
export function v101ReadSettingsNav(storage: V99StorageLike | null): V101SettingsNav | null {
  const raw = v99ReadJson(storage, V101_SETTINGS_NAV_KEY);
  if (!v99IsRecord(raw)) return null;
  const collapsed = Array.isArray(raw.collapsed) ? raw.collapsed.filter((id): id is string => typeof id === 'string' && id.length > 0 && id.length <= 120).slice(0, 400) : [];
  return { tab: v101IsHubTab(raw.tab) ? raw.tab : null, collapsed };
}
/** Stores the hub position. False (never a throw) when the browser would not keep it. */
export function v101WriteSettingsNav(storage: V99StorageLike | null, nav: V101SettingsNav): boolean {
  return v99WriteJson(storage, V101_SETTINGS_NAV_KEY, { tab: nav.tab, collapsed: nav.collapsed.slice(0, 400) });
}
export interface V101SettingsOpenPlan { tab: SettingsHubTabId | null; collapsed: Record<string, boolean> }
/**
 * What the hub does the moment it opens, or null for "leave it as it is".
 * Needs Allow Category Collapse. With Remember Category Navigation State on and a remembered position: the folds (and, when the hub opened on its home tab and not by a jump, the tab) the player left.
 * Otherwise Start Collapsed (or the narrow-screen switch on a narrow screen) folds every section. A section the player jumped to is never folded.
 */
export function v101SettingsOpenPlan(settings: Partial<GameSettingsState>, nav: V101SettingsNav | null, sectionIds: readonly string[], currentTab: string, jumpSectionId: string | null, narrow: boolean): V101SettingsOpenPlan | null {
  if (!v101SectionCanCollapse(settings as Pick<GameSettingsState, 'allowSettingsCategoryCollapse'>)) return null;
  const collapsed: Record<string, boolean> = {};
  let tab: SettingsHubTabId | null = null;
  if (settings.rememberCategoryNavigationState === true && nav) {
    nav.collapsed.forEach(id => { if (sectionIds.includes(id)) collapsed[id] = true; });
    if (nav.tab && currentTab === 'home' && !jumpSectionId) tab = nav.tab;
  } else if (settings.startSettingsCategoryCollapsed === true || (settings.autoCollapseCategoriesOnNarrow === true && narrow)) {
    sectionIds.forEach(id => { collapsed[id] = true; });
  }
  if (jumpSectionId) delete collapsed[jumpSectionId];
  if (tab === null && Object.keys(collapsed).length === 0) return null;
  return { tab, collapsed };
}
/** Settings V10.1 found that nothing reads. Each gets the "No effect in this version" chip next to its control (nothing is removed; saved values stay). */
export const V101_INERT_SETTINGS: readonly V99InertSetting[] = [
  { key: 'rememberCategoryNavigationMode', reason: 'The navigation style is already kept with your other preferences, so this extra switch changes nothing. Kept so saved games keep their value.' },
  { key: 'survivalMechanicsEnabled', reason: 'Nothing in the game reads this switch (typing "enable survival mechanics" only sets it). Kept so saved games keep their value.' },
  { key: 'aiPersonalityVariance', reason: 'The rival does not read this value in this version. Kept so saved games keep their value.' },
  { key: 'adaptiveAiMaxDifficulty', reason: 'The adaptive AI does not read this ceiling in this version. Kept so saved games keep their value.' },
  { key: 'aiCalibrationLearningRate', reason: 'Nothing reads this learning rate in this version. Kept so saved games keep their value.' },
  { key: 'decisionTransparencyPanelDensity', reason: 'The panel looks the same at either density in this version.' },
  { key: 'decisionTransparencySamplingDensity', reason: 'The panel samples the same decisions at any value in this version.' },
  { key: 'teamTreasuryAllowAiFundingRequests', reason: 'No team treasury code reads this switch in this version. Kept so saved games keep their value.' },
  { key: 'replayTurningPointDetectionEnabled', reason: 'Replays find turning points whether this is on or off in this version.' },
  { key: 'replayWhatIfBranchingEnabled', reason: 'Replays offer branching whether this is on or off in this version.' },
  { key: 'replayDeveloperDiagnosticsEnabled', reason: 'Replays show the same diagnostics whether this is on or off in this version.' },
  { key: 'forcedRetreatEnabled', reason: 'Nothing reads this switch in this version; expedition risk follows its own setting.' },
  { key: 'notificationLaneSettings', reason: 'It placed a second message lane that no message ever used; messages follow the notification position. Kept so saved games keep their value.' }, // V11.1: its box is gone
];

// ---- S2: Team Brain override price and fatigue -----------------------------------------------------------------------------
export interface V101TeamOverrideRules { flatCost: boolean; noFatigue: boolean }
/**
 * What the two Team Brain override boxes mean in a match. Only a V10.1 Team match and only for AI actors: with "Escalating Cost" off the AI pays the base price for every
 * extra action (not +50% for each one already bought today); with "Override Fatigue" off an override does not tire it. Both on (the default), a one-on-one match, a human actor,
 * a V10.0 or older match and a Classic match: exactly as before.
 */
export function v101TeamOverrideRules(settings: unknown, gameState: unknown, isAiActor: boolean): V101TeamOverrideRules {
  const s = v99IsRecord(settings) ? settings : {};
  const g = v99IsRecord(gameState) ? gameState : {};
  const active = isAiActor && isV101Match(gameState) && isTeamModeSelection(typeof g.selectedMode === 'string' ? g.selectedMode : null);
  return { flatCost: active && s.teamAiOverrideEscalatingCostEnabled === false, noFatigue: active && s.teamAiOverrideFatigueEnabled === false };
}
/** The override price: the canonical price, or (flat) the base price with no escalation for overrides already bought today. */
export function v101ActorOverrideCost(actor: Record<string, unknown>, settings: unknown, overridesUsedToday: number, flat: boolean): number {
  return calculateActionPointOverrideCost(flat ? { ...actor, overridesUsedToday: 0 } : actor, settings, flat ? 0 : overridesUsedToday);
}
/** The fatigue one override adds: the usual step, or nothing when the Team Brain fatigue box is off (V10.1 Team match). */
export function v101OverrideFatigueStep(usualStep: number, noFatigue: boolean): number { return noFatigue ? 0 : usualStep; }
export const V101_TEAM_OVERRIDE_NOTE = 'In a Team match on V10.1 rules these two boxes work for the AI: with Escalating Cost off it pays the base price for every extra action (not +50% for each one bought that day); with Override Fatigue off extra actions do not tire it. Older matches and Classic Rules keep the old behaviour.';

// ---- S2: one label for the interest rate ------------------------------------------------------------------------------------
/** The loan interest slider (0.5 to 2.0) is a multiplier on the standard rate: 1.0 is 100%, not "1%". */
export function v101InterestMultiplierLabel(multiplier: number): string { return `Interest Rate: ${v101InterestPercent(multiplier)}% of the standard rate`; }
/** The same figure inside a sentence (the settings summary). */
export function v101InterestMultiplierPhrase(multiplier: unknown): string { return `interest at ${v101InterestPercent(multiplier)}% of the standard rate`; }
function v101InterestPercent(multiplier: unknown): number {
  const m = typeof multiplier === 'number' && Number.isFinite(multiplier) ? multiplier : 1;
  return Math.round(m * 100);
}

// ---- S2: UX Assist rows that say what the game does ---------------------------------------------------------------------------
/** The three UX Assist helpers the guided and simple interface levels switch on by themselves, whatever their own toggle says. */
export const V101_GUIDED_UX_KEYS: readonly string[] = ['simplifiedActionBarEnabled', 'disabledActionFeedbackEnabled', 'interactiveMapEnabled'];
export const V101_UX_GUIDED_NOTE = 'On because your interface level is Simple or Guided. This helper is on at those levels whatever this switch says.';
/** The button text and tone of one UX Assist row: ON while the game really does it, "(guided level)" when the interface level supplies it, "(waiting)" while it needs the master switch. */
export function v101UxAssistRowState(settings: unknown, key: string): { label: string; guidedSupplied: boolean; active: boolean } {
  const s = v99IsRecord(settings) ? settings : {};
  const own = s[key] === true;
  const master = s.uxAssistPackEnabled === true;
  const guidedSupplied = V101_GUIDED_UX_KEYS.includes(key) && usesGuidedIntentChrome(s);
  const isSubFeature = key !== 'uxAssistPackEnabled' && key !== 'teamModeAiSystemsEnabled' && key !== 'settingsPresetsEnabled';
  if (guidedSupplied) return { label: own && master ? 'ON' : 'ON (guided level)', guidedSupplied, active: true };
  if (own && isSubFeature && !master) return { label: 'ON (waiting for UX Assist Pack)', guidedSupplied, active: false };
  return { label: own ? 'ON' : 'OFF', guidedSupplied, active: own };
}

// ---- S2: the Simple view says which switches need a rival ------------------------------------------------------------------
/** Simple-view switches that only do something when the match has a rival. */
export const V101_SIMPLE_RIVAL_KEYS: readonly string[] = ['sabotageEnabled', 'opponentPersonalityEnabled', 'adaptiveAiTauntsEnabled', 'aiSpecialAbilitiesEnabled'];
export function v101SimpleModeCaveat(key: string, matchMode: string | null | undefined): { label: string; title: string } | null {
  if (!V101_SIMPLE_RIVAL_KEYS.includes(key)) return null;
  if (matchMode === 'single') return { label: 'No rival in Single Player', title: 'This match is Single Player, so there is no rival and this switch does nothing in it.' };
  return { label: 'Rival modes only', title: 'Used in AI Opponent, Team, Scenario and Grand Tour matches. It does nothing in Single Player, where there is no rival.' };
}
export function v101SimpleModeChip(key: string, matchMode: string | null | undefined): React.ReactElement | null {
  const caveat = v101SimpleModeCaveat(key, matchMode);
  if (!caveat) return null;
  return <span className="ml-2 inline-block align-middle text-[10px] font-semibold px-1.5 py-0.5 rounded border border-current opacity-70 whitespace-nowrap" title={caveat.title} data-testid={`v101-simple-mode-${key}`}>{caveat.label}</span>;
}

// ---- S2: the two actions-per-day keys ------------------------------------------------------------------------------------------
/**
 * Actions per day has a real key (playerActionsPerDay / aiActionsPerDay) and a legacy twin (maxActionsPerTurn / aiMaxActionsPerTurn) that only the Advanced hub kept in step.
 * The one settings write calls this: when a real key changed in this write, its twin takes the same value. A write that changes only a twin, and any load, is left alone.
 */
export function v101MirrorActionTwinKeys(prev: GameSettingsState, next: GameSettingsState): GameSettingsState {
  if (next === prev) return next;
  let out = next;
  if (next.playerActionsPerDay !== prev.playerActionsPerDay && Number.isFinite(next.playerActionsPerDay) && next.maxActionsPerTurn !== next.playerActionsPerDay) out = { ...out, maxActionsPerTurn: next.playerActionsPerDay };
  if (next.aiActionsPerDay !== prev.aiActionsPerDay && Number.isFinite(next.aiActionsPerDay) && next.aiMaxActionsPerTurn !== next.aiActionsPerDay) out = { ...out, aiMaxActionsPerTurn: next.aiActionsPerDay };
  return out;
}

/** The one settings write: the RULES lock first (V10.1 SECTION 20BD), then the actions-per-day twins. dispatchGameSettingsChange runs every write (a screen, a preset, a search result, a Smart plan) through this. */
/** V10.1 (SECTION 20BG, final save check): the writes that put back settings a match already had: a loaded save, its upgrade, a replay. The twin mirror leaves these alone (a file's own value stands: an old match's settings are not edited by loading it). */
export const V101_RESTORE_SETTING_SOURCES: readonly string[] = ['save_loader', 'save_file_migration', 'replay'];
export function v101SettingsWritePipeline(prev: GameSettingsState, rawNext: GameSettingsState, source: string): GameSettingsState {
  const guarded = v101GuardSettingsWrite(prev, rawNext, source);
  return V101_RESTORE_SETTING_SOURCES.includes(source) ? guarded : v101MirrorActionTwinKeys(prev, guarded); // V10.1 (SECTION 20BG): a load used to mirror a twin too, against its own doc ("any load is left alone")
}

// ---- S4: the preset manager ------------------------------------------------------------------------------------------------------
// The player's own: the profile-scoped list, the device-kept switch and the Smart Settings profile (interface level). A preset leaves them unless asked; the tutorial/onboarding state keys (SETTINGS_STATE_KEYS) it never touches.
const V101_PRESET_PROFILE_KEYS: ReadonlySet<string> = new Set<string>([...V95_PROFILE_SCOPED_SETTING_KEYS, ...V99_DEVICE_KEPT_SAVE_SCOPED_KEYS, 'smartSettingsProfile']);
/** True for a look, sound, accessibility, layout or V9.9 helper setting: the player's own, not part of a match. A preset leaves these alone unless asked. */
export function v101IsProfileSettingKey(key: string): boolean { return V101_PRESET_PROFILE_KEYS.has(key); }
export const V101_PRESET_PROFILE_NOTE = 'Off: a preset leaves them and your interface level as they are. Your tutorial progress is never touched.';
/** The settings that differ from the factory defaults: all a saved preset stores (a whole copy was about 38 KB each). Internal "_" keys are not kept. */
export function v101PresetDeltaFromDefaults(settings: Partial<GameSettingsState>): Partial<GameSettingsState> {
  const out: Record<string, unknown> = {};
  const defaults = DEFAULT_GAME_SETTINGS as unknown as Record<string, unknown>;
  Object.entries(settings as Record<string, unknown>).forEach(([key, value]) => {
    if (key.startsWith('_') || value === undefined || SETTINGS_STATE_KEYS.includes(key)) return; // tutorial progress and the like is state, not a setting a preset should carry
    if (!settingsValuesEqual(value, defaults[key])) out[key] = value;
  });
  return out as Partial<GameSettingsState>;
}
/** What "the defaults" means when a preset is applied: every setting except the ones that are the player's own state (tutorial progress, interface level), which a preset never resets. */
function v101PresetDefaultsToApply(): Partial<GameSettingsState> {
  const out: Record<string, unknown> = { ...(DEFAULT_GAME_SETTINGS as unknown as Record<string, unknown>) };
  [...SETTINGS_STATE_KEYS, 'smartSettingsProfile'].forEach(key => { delete out[key]; });
  return out as Partial<GameSettingsState>;
}
/** What applying a preset means: a V10.1-saved (sparse) preset is "the defaults plus these", so applying it sets the same whole picture a full copy used to; every other preset is just its own keys. */
export function v101PresetEffectiveSettings(preset: { settings: Partial<GameSettingsState>; sparse?: boolean }): Partial<GameSettingsState> {
  return preset.sparse === true ? { ...v101PresetDefaultsToApply(), ...preset.settings } : preset.settings;
}
export interface V101PresetPlan {
  /** Only the settings that change (and, unless asked, no look, sound or accessibility setting). */
  patch: Partial<GameSettingsState>;
  changedKeys: string[];
  changedCount: number;
  /** Look, sound and accessibility differences that were left alone. */
  skippedProfileKeys: string[];
  /** Changed settings that belong to the match (everything that is not a profile setting). */
  matchKeys: string[];
  message: string;
}
function v101SettingLabel(key: string): string {
  const meta = SETTINGS_HUB_FIELD_META[key];
  if (meta && meta.label) return meta.label;
  const v101Row = [...V101_FEATURE_TOGGLE_ROWS, ...V101_CLASSIC_TOGGLE_ROWS].find(row => row.key === key); // V10.1 (SECTION 20BG, final verification): the three V10.1 switches are labelled by their own rows (they have no hub field entry), not "Classic rules v100"
  if (v101Row) return v101Row.label;
  const words = key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase(); // no hub label: "winConditionCoachEnabled" reads "Win condition coach enabled"
  return words.charAt(0).toUpperCase() + words.slice(1);
}
/** The difference between a preset and the settings now, and the words to confirm it with. */
export function v101PresetApplyPlan(current: GameSettingsState, presetSettings: Partial<GameSettingsState>, opts: { includeProfile: boolean; liveMatch: boolean; rulesLocked?: boolean }): V101PresetPlan {
  const now = current as unknown as Record<string, unknown>;
  const patch: Record<string, unknown> = {};
  const changedKeys: string[] = [];
  const skippedProfileKeys: string[] = [];
  Object.entries(presetSettings as Record<string, unknown>).forEach(([key, value]) => {
    if (key.startsWith('_') || value === undefined || SETTINGS_STATE_KEYS.includes(key) || settingsValuesEqual(now[key], value)) return; // tutorial progress is state: a preset never touches it
    if (v101IsProfileSettingKey(key) && !opts.includeProfile) { skippedProfileKeys.push(key); return; }
    patch[key] = value;
    changedKeys.push(key);
  });
  const matchKeys = changedKeys.filter(key => !v101IsProfileSettingKey(key));
  const n = changedKeys.length;
  const m = skippedProfileKeys.length;
  const skippedText = m > 0 ? ` ${m} look, sound or accessibility ${m === 1 ? 'setting is' : 'settings are'} left as you have ${m === 1 ? 'it' : 'them'} (tick the box in Presets to include ${m === 1 ? 'it' : 'them'}).` : '';
  let message: string;
  if (n === 0) {
    message = `Nothing to change: it already matches your settings.${skippedText}`;
  } else {
    const names = changedKeys.slice(0, 5).map(v101SettingLabel).join(', ');
    message = `This changes ${n} ${n === 1 ? 'setting' : 'settings'}: ${names}${n > 5 ? ` and ${n - 5} more` : ''}.${skippedText}`;
    if (opts.liveMatch && matchKeys.length > 0) {
      message += ` You are in a match: ${matchKeys.length} of these ${matchKeys.length === 1 ? 'changes' : 'change'} how it plays, from now on${opts.rulesLocked ? ' (Game Length, Victory Goal and Difficulty wait for your next match)' : ''}.`;
    }
  }
  return { patch: patch as Partial<GameSettingsState>, changedKeys, changedCount: n, skippedProfileKeys, matchKeys, message };
}
/** The line on a preset card: how many settings it would change from where you are now. */
export function v101PresetCountLine(preset: { settings: Partial<GameSettingsState>; sparse?: boolean }, current: GameSettingsState, includeProfile: boolean): string {
  const plan = v101PresetApplyPlan(current, v101PresetEffectiveSettings(preset), { includeProfile, liveMatch: false });
  const n = plan.changedCount;
  const left = plan.skippedProfileKeys.length;
  return `${n === 0 ? 'No change' : `Changes ${n} ${n === 1 ? 'setting' : 'settings'}`} from now${left > 0 ? ` (${left} look/sound/accessibility left alone)` : ''}`;
}
/** What the manager says after a save: honest about a browser that would not keep it. */
export function v101PresetSaveMessage(name: string, stored: boolean): string {
  return stored ? `Saved custom preset: "${name}"` : `"${name}" is NOT saved to this browser (storage is blocked or full). It stays in the list until you close the game.`;
}
// Presets the browser refused to store live for this session only; reading the list merges them back in so they do not vanish after the message.
const V101_SESSION_ONLY_PRESET_IDS = new Set<string>();
export function v101NoteSessionOnlyPreset(id: string): void { V101_SESSION_ONLY_PRESET_IDS.add(id); }
export function v101ForgetSessionPreset(id: string | null): void { if (id === null) V101_SESSION_ONLY_PRESET_IDS.clear(); else V101_SESSION_ONLY_PRESET_IDS.delete(id); }
export function v101MergeSessionPresets<T extends { id: string }>(stored: T[], session: readonly T[]): T[] {
  const extra = session.filter(p => V101_SESSION_ONLY_PRESET_IDS.has(p.id) && !stored.some(s => s.id === p.id));
  return extra.length === 0 ? stored : [...extra, ...stored];
}

// ---- S5: a search result edits live ----------------------------------------------------------------------------------------------
/** The value a search-result edit writes: checked like an import (wrong-kind values dropped, core numbers kept in range). */
export function v101SearchEditPatch(key: string, value: unknown): Partial<GameSettingsState> {
  return sanitizeSettingsPatch({ [key]: value }, { keepUnknownKeys: true }).settings;
}

// ---- Robustness: a blocked browser store never throws in render -------------------------------------------------------------------
/** True when this browser lets the game use localStorage. A blocked store (the property read itself throws) is a plain "no". */
export function v101StorageAvailable(): boolean { return v99BrowserStorage() !== null; }
// <<V101-SLOT SETTINGS end>>

