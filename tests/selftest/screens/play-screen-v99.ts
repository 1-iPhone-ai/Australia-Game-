// <imports> written by `npm run imports`: do not edit this block
import {
  ALL_CHALLENGE_DIFFICULTIES, BANKRUPTCY_THRESHOLD, CHARACTERS, CRAFTING_RECIPES, DEFAULT_ACTION_POINT_COSTS, DEFAULT_DONT_ASK, EXTERNAL_TERRITORIES,
  KEYBOARD_SHORTCUTS, LOAN_AMOUNT, LOAN_INTEREST_RATE, RESOURCE_MARKET_RESOURCES, WIN_METRIC_PROFILES,
} from '../../../src/game/data/regions-challenges-goods';
import {
  calculateInventoryMarketValue, getActionPointCost, getRemainingActionPoints, getResourceMarketPrice, isActorInTransit, simpleLoanRepaymentAmount,
  validateActionPointRequest, type WinMetric,
} from '../../../src/game/data/types';
import { DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { computeActorChallengeScore, globalRngRegistry, isInputFocused, sanitizeGameSettings, SMART_CONTROLLABLE_SETTINGS_REGISTRY } from '../../../src/game/core/helpers';
import { type GameSettingsState } from '../../../src/game/saves/save-load-replay';
import { gameStateReducer, initialPlayerState, resolveThemeStyles } from '../../../src/game/rules/actions-and-reducer';
import { calculateNetWorth } from '../../../src/game/rules/economy-and-teams';
import { playerReducer } from '../../../src/game/rival/decision-systems';
import { getGroupedInventory, inspectSettingsDependencies } from '../../../src/game/assistants/guardian';
import { getRequiredDepositToControl, REGION_MIN_CONTROL_STAKE } from '../../../src/game/assistants/command-center';
import { type GameTheme } from '../../../src/game/assistants/strategy-planner';
import { isCriticalNotification } from '../../../src/game/screens/shared-parts';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createGIConversationContext, runGameIntelligenceCore } from '../../../src/game/advice/game-intelligence-2';
import { SETTINGS_INTELLIGENCE_METADATA } from '../../../src/game/advice/settings-intelligence';
import { v9NotificationClass } from '../../../src/game/advice/cohesion';
import { GUIDED_BASICS_STEPS, LEARNING_CONCEPTS } from '../../../src/game/screens/guided-learning';
import { fmtMoneyCompact } from '../../../src/game/screens/feedback-and-polish';
import { capNotificationHistory, createV95SaveFixture, prepareSaveLoadTransaction, V95_EXISTING_SUITES } from '../../../src/game/saves/stability-and-release-checks';
import { buildHouseholdEconomyInputs, createInitialHouseholdEconomyPersisted, simulateHouseholdEconomyWhatIf, type V1013WhatIfScenarioInput } from '../../../src/game/world/households';
import { formatMoneyDelta } from '../../../src/game/screens/map-motion-sound';
import { createStableKit } from '../../../src/game/core/state-slices';
import { fmtMoney, type RivalTurnPace } from '../../../src/game/data/foundations-v99';
import { v99ComputeSellPrice, v99MarketBuyActionCost, v99MarketBuyUnitPrice, type V99SellPriceInput, v99SupplyDemandModifier } from '../../../src/game/advice/trustworthy-advice';
import { firstRunFinishNotice, rivalPaceControlAloneShown, rivalPaceControlShown } from '../../../src/game/rival/match-flow';
import {
  applySeasonRolloverToActor, buildControlGainNotice, buildEmergencyLoanConfirmMessage, buildLiquidationNotice, CONFIRMATION_TYPES_WITH_DONT_ASK,
  confirmationInitialFocus, filterToastLane, isActivatableFocused, isDontAskConfirmationType, resolveChallengeAttemptAbility, resolveEndTurnPrompt,
  resolveIsDarkSurface, resolveNotificationDay, resolveShortcutAction, resolveShortcutFocusKind, resolveToastLifetime, resolveTurnPillPresentation,
  shouldResetScrollOnTransition, shouldSkipConfirmation, V99_CONFIRM_TITLE_ID, V99_CRAFTED_VALUE_CAP, V99_DARK_ACCENT_TEXT,
  V99_DEFERRED_TOAST_GRACE_SECONDS, V99_END_TURN_BUTTON_SELECTOR, V99_ICON_BUTTON_LABELS, V99_INERT_SETTINGS, V99_NO_EFFECT_LABEL,
  V99_PERSISTENT_TOAST_MIN_SECONDS, V99_QUICK_BAR_CLOSE_LABEL, V99_QUICK_BAR_TOOLS_LABEL, V99_QUICK_DOMAIN_TABS, V99_RESET_NOTHING_TO_DO,
  V99_SHORTCUT_OPEN_FLAGS, V99_THEME_ACCENT_KEYS, V99_TOAST_CLOSE_HIT_CLASS, V99_TOAST_CLOSE_LABEL, V99_TOAST_LANE_BLOCK_SELECTOR, V99_TOAST_LANE_GAP_PX,
  V99_TOAST_LANE_TOP_CLASS, V99_TOAST_LANE_TOP_VAR, V99_TOAST_LANE_WIDTH_CLASS, V99_TOUR_STEP_SELECTOR, V99_TOURIST_RETRY_LABEL, V99_TURN_ROW_CLASS,
  V99_TURN_ROW_MAIN_CLASS, V99_TURN_ROW_SELECTOR, v99ActionOverrideAction, v99ActionSpendCount, v99AdvanceActorJourney, v99AskAgainSummary, v99BoxInView,
  v99CashAfterLoanInterest, v99ChangedSettingKeys, v99CoPilotPillText, v99CraftActionCost, v99CraftedReferencePrice, v99DayRolloverWorldPatch,
  v99DebriefCardClass, v99DebriefStripClass, v99DecaySupplyDemand, v99DeferredToastGraceSeconds, type V99DockedQuickBarInput, v99DockedQuickBarShown,
  v99DoubleOrNothingStakeCovered, v99EmptyRegionStakeText, V99EndTurnChip, v99EndTurnChipLabel, v99EndTurnChipShown, type V99EndTurnPromptInput,
  v99EndTurnSkipsConfirm, v99FocusInsideOverlay, v99HeaderEndTurnFullyInView, v99HideToast, v99IconButtonLabel, v99InertSettingReason,
  v99LiquidateInventory, v99MarketBuyActionNote, v99MarkLoadedNotificationsAsHistory, v99OrderQuickActions, v99OverrideCashShortfall,
  v99PreviewSettingsReset, v99ProConClasses, v99PurchasePriceLabel, v99QuickDomainTabActive, v99QuickTravelLabel, v99QuickTravelOffered, v99QuoteBulkSale,
  v99QuoteResourcePurchase, v99ResetConfirmMessage, v99ResetConfirmTitle, v99ResourceBasePrice, v99ResourceReferencePrice, v99RivalFigureClass,
  v99RowEndTurnShown, v99SaleConfirmMessage, v99SaleNeedsConfirmation, v99SaleNotice, v99SaleUnits, type V99ScrollKey, v99ScrollScreenKey,
  v99SettingsPreviewActive, v99SettingsPreviewCapture, v99SettingsShellClasses, type V99ShortcutKeyInput, v99ShortcutOpenFlags, v99SilencedConfirmations,
  v99SimpleSettingsClasses, v99SoloPlayerDayPatch, v99SplitQuickActions, v99StandingDetailLine, v99ThemeAccent, v99ToastDismissMode, v99ToastIsCritical,
  v99ToastLaneClass, v99ToastLaneTopClass, v99ToastLaneTopPx, v99ToastLaneTopWithBlocks, v99ToastLaneWindowOpen, type V99ToastLike, v99ToastMustStay,
  v99ToastPhoneClass, v99ToastPhoneOverflow, v99ToastShowsOverModal, type V99ToastTimerInput, v99ToastTimerStep, type V99ToastTimerStep, v99TourStepMoved,
  v99TourStepPlacement, v99TrapFocusStep, v99TurnBriefView, v99TurnPillClasses, v99TurnPillFloatsOverBoard, type V99TurnPillPresentation,
  v99TurnRowInView, v99TurnRowLabel, v99ValidateActionCost, v99WrapResetHandlers, v99YourTurnPillTone,
} from '../../../src/game/screens/play-screen-v99';
import { AustraliaGame } from '../../../src/game/app/australia-game';
import { createGIFixtureWorld } from '../advice/game-intelligence-2';
import { createLearningContextFixture } from './guided-learning';
import { v101SkipSourceScan } from '../core/engine-integrity';
// </imports>

/** Base price of everything a recipe consumes — what the Workshop card compares the sale value with. */
export function v99RecipeMaterialsValue(recipe: { inputs: object } | null | undefined): number {
  if (!recipe) return 0;
  return Object.entries(recipe.inputs).reduce((sum, [input, count]) => sum + v99ResourceBasePrice(input) * (Number(count) || 0), 0);
}


/** The Workshop card's value line: what the item sells for, next to what its materials are worth. */
export function v99WorkshopValueLabel(recipe: { output: string; inputs: object }): string {
  return `Sells for about ${fmtMoney(v99ResourceBasePrice(recipe.output))} (materials about ${fmtMoney(v99RecipeMaterialsValue(recipe))})`;
}


/** The three concrete looks (System resolves to Dark or Light). */
export type V99ConcreteTheme = 'dark' | 'light' | 'retro';

export const V99_CONCRETE_THEMES: readonly V99ConcreteTheme[] = ['dark', 'light', 'retro'];


/** Hex values of the Tailwind colours the themed cards and accents use (Tailwind v3 palette). */
export const V99_TAILWIND_HEX: Readonly<Record<string, string>> = {
  white: '#ffffff', black: '#000000',
  'gray-50': '#f9fafb', 'gray-100': '#f3f4f6', 'gray-200': '#e5e7eb', 'gray-300': '#d1d5db', 'gray-400': '#9ca3af', 'gray-500': '#6b7280', 'gray-600': '#4b5563', 'gray-700': '#374151', 'gray-800': '#1f2937', 'gray-900': '#111827', 'gray-950': '#030712',
  'slate-50': '#f8fafc', 'slate-200': '#e2e8f0', 'slate-700': '#334155', 'slate-800': '#1e293b', 'slate-900': '#0f172a', 'slate-950': '#020617',
  'amber-50': '#fffbeb', 'amber-100': '#fef3c7', 'amber-200': '#fde68a', 'amber-300': '#fcd34d', 'amber-400': '#fbbf24', 'amber-500': '#f59e0b', 'amber-600': '#d97706', 'amber-700': '#b45309', 'amber-800': '#92400e', 'amber-900': '#78350f', 'amber-950': '#451a03',
  'yellow-300': '#fde047',
  'green-400': '#4ade80', 'green-500': '#22c55e', 'green-600': '#16a34a', 'green-700': '#15803d',
  'emerald-300': '#6ee7b7', 'emerald-400': '#34d399', 'emerald-700': '#047857',
  'red-400': '#f87171', 'red-700': '#b91c1c', 'rose-300': '#fda4af',
  'blue-100': '#dbeafe', 'blue-400': '#60a5fa', 'blue-500': '#3b82f6', 'blue-600': '#2563eb', 'blue-700': '#1d4ed8',
  'purple-100': '#f3e8ff', 'purple-600': '#9333ea', 'sky-300': '#7dd3fc',
  'pink-300': '#f9a8d4', 'pink-400': '#f472b6', 'pink-700': '#be185d', 'yellow-400': '#facc15', 'yellow-700': '#a16207', // V10.1 (SECTION 20BF): the rival / highlight accents
};


/** '#rgb' or '#rrggbb' → [r, g, b] (0–255); null when the text is not a hex colour. */
export function v99ParseHexColor(hex: string | null | undefined): [number, number, number] | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex || '').trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].split('').map(c => c + c).join('') : m[1];
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}


/** `top` painted at `alpha` over `bottom`, as a hex colour. Unreadable input returns `bottom`. */
export function v99BlendHex(top: string, bottom: string, alpha: number): string {
  const t = v99ParseHexColor(top);
  const b = v99ParseHexColor(bottom);
  if (!t || !b) return bottom;
  const a = Math.max(0, Math.min(1, Number.isFinite(alpha) ? alpha : 1));
  return '#' + [0, 1, 2].map(i => Math.round(t[i] * a + b[i] * (1 - a)).toString(16).padStart(2, '0')).join('');
}


/**
 * WCAG 2 contrast ratio of two opaque colours, 1 (identical) to 21 (black on white), rounded to two decimals.
 * Symmetric. Unreadable input returns 1 — "no contrast" — so a broken table fails its test instead of passing it.
 */
export function wcagContrastRatio(fgHex: string, bgHex: string): number {
  const fg = v99ParseHexColor(fgHex);
  const bg = v99ParseHexColor(bgHex);
  if (!fg || !bg) return 1;
  const luminance = (rgb: [number, number, number]) => {
    const [r, g, b] = rgb.map(v => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const a = luminance(fg);
  const b = luminance(bg);
  return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100;
}


/** One `<prefix>-<colour>[-<step>][/<alpha>]` class of a class string as { hex, alpha }; null when there is none or it is not in V99_TAILWIND_HEX. */
export function v99TailwindColor(className: string | null | undefined, prefix: 'text' | 'bg' | 'from' | 'to'): { hex: string; alpha: number } | null {
  for (const token of String(className || '').split(/\s+/)) {
    if (token.includes(':')) continue; // hover:, focus:, sm: … are not the resting colour
    const m = new RegExp(`^${prefix}-([a-z]+(?:-\\d{2,3})?)(?:/(\\d{1,3}))?$`).exec(token);
    if (!m) continue;
    const hex = V99_TAILWIND_HEX[m[1]];
    if (!hex) continue;
    return { hex, alpha: m[2] ? Number(m[2]) / 100 : 1 };
  }
  return null;
}


/** The colours a themed surface class paints over `under`: one for a flat `bg-…`, both ends for a `from-… to-…` gradient. */
export function v99SurfaceColors(className: string | null | undefined, under: string): string[] {
  const from = v99TailwindColor(className, 'from');
  const to = v99TailwindColor(className, 'to');
  if (from && to) return [v99BlendHex(from.hex, under, from.alpha), v99BlendHex(to.hex, under, to.alpha)];
  const bg = v99TailwindColor(className, 'bg');
  return [bg ? v99BlendHex(bg.hex, under, bg.alpha) : under];
}


/** The page colour behind each theme's menu and the opaque card colour of its panels (what the accents sit on). */
export const V99_THEME_BASE_SURFACES: Readonly<Record<V99ConcreteTheme, { menuPage: string; panel: string }>> = {
  dark: { menuPage: '#030712', panel: '#1f2937' },
  light: { menuPage: '#f8fafc', panel: '#ffffff' },
  retro: { menuPage: '#451a03', panel: '#73320e' },
};


export interface V99ContrastPair { theme: V99ConcreteTheme; what: string; fg: string; bg: string; min: number }


/**
 * The text / background pairs the V9.9 theme repair is about, read from the live theme objects: the three text lines
 * of a menu character card on its idle and selected surface, and every accent text on the theme's panel colour.
 * `min` is 4.5 (WCAG AA body text) except where V9.8's own colours are kept: the muted line and the money line on
 * Light's pastel selected card, and Dark's bold figures (statInfo), which stay as they were.
 */
export function v99ThemeContrastPairs(): V99ContrastPair[] {
  const pairs: V99ContrastPair[] = [];
  for (const theme of V99_CONCRETE_THEMES) {
    const styles = resolveThemeStyles(theme, theme === 'dark') as Record<string, string>;
    const base = V99_THEME_BASE_SURFACES[theme];
    const menuCard = v99SurfaceColors(styles.menuCard, base.menuPage)[0];
    const textOn = (cls: string, bg: string): string | null => { const c = v99TailwindColor(cls, 'text'); return c ? v99BlendHex(c.hex, bg, c.alpha) : null; };
    const add = (what: string, cls: string, bg: string, min: number) => { const fg = textOn(cls, bg); pairs.push({ theme, what, fg: fg || bg, bg, min }); };
    for (const [surface, cls] of [['idle card', styles.cardIdle], ['selected card', styles.cardSelected]] as const) {
      v99SurfaceColors(cls, menuCard).forEach((bg, i) => {
        const where = `${surface}${i ? ' (gradient end)' : ''}`;
        const pastel = theme === 'light' && surface === 'selected card';
        add(`character name on the ${where}`, styles.text, bg, 4.5);
        add(`character ability on the ${where}`, styles.textMuted, bg, pastel ? 3.5 : 4.5);
        add(`starting money on the ${where}`, styles.moneyPositive, bg, pastel ? 3.5 : 4.5);
      });
    }
    add('moneyPositive on a panel', styles.moneyPositive, base.panel, 4.5);
    add('moneyNegative on a panel', styles.moneyNegative, base.panel, 4.5);
    add('warningText on a panel', styles.warningText, base.panel, 4.5);
    add('successText on a panel', styles.successText, base.panel, 4.5);
    add('infoText on a panel', styles.infoText, base.panel, 4.5);
    add('statMoney on a panel', styles.statMoney, base.panel, 4.5);
    add('statInfo on a panel', styles.statInfo, base.panel, theme === 'dark' ? 3.9 : 4.5);
    // V10.1 (SECTION 20BF): the two added accents and the primary button's label on its own fill
    add('rivalText on a panel', styles.rivalText, base.panel, 4.5);
    add('highlightText on a panel', styles.highlightText, base.panel, 4.5);
    const buttonFill = v99SurfaceColors(styles.button, base.panel)[0];
    add('primary button label on its fill', styles.button, buttonFill, 4.5);
  }
  return pairs;
}

export const V99_GAME_NUMBER_LOCALE = 'en-AU';

/** A number as game text: thousands separated by commas, a decimal point — on every machine. Not finite → '0'. */
export function formatGameNumber(n: number): string {
  return typeof n === 'number' && Number.isFinite(n) ? n.toLocaleString(V99_GAME_NUMBER_LOCALE) : '0';
}


export function runV99PlayScreenRulesSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  check('v99ps_00_registered', 'Suite v99ps is registered in V95_EXISTING_SUITES', () => V95_EXISTING_SUITES.some(s => s.id === 'v99ps') || 'v99ps is not registered');
  // ---- D1: toasts ----------------------------------------------------------------------------------------------------
  const J = (v: unknown) => JSON.stringify(v);
  const note = (over: Partial<V99ToastLike> = {}): V99ToastLike => ({ id: 'n1', type: 'info', notificationType: 'system', message: 'Day 3 begins', persistent: true, ...over });
  check('v99ps_01_routine_persistent_hides', 'A routine persistent toast leaves the lane on its own and is kept (hide, never delete)', () => {
    const sys = resolveToastLifetime(note(), 10, false);
    const market = resolveToastLifetime(note({ type: 'market', notificationType: 'market', message: 'Market trend: stable' }), 5, false);
    const dflt = resolveToastLifetime(note(), undefined, false);
    return (sys.mode === 'hide' && sys.seconds === 10 && market.mode === 'hide' && market.seconds === V99_PERSISTENT_TOAST_MIN_SECONDS && dflt.mode === 'hide' && dflt.seconds === V99_PERSISTENT_TOAST_MIN_SECONDS) || J([sys, market, dflt]);
  });
  check('v99ps_02_short_lived_unchanged', 'A non-persistent toast is removed after its configured seconds, exactly as before', () => {
    const a = resolveToastLifetime(note({ persistent: false, message: 'Sold Gold for $179' }), 5, false);
    const b = resolveToastLifetime(note({ persistent: false, type: 'error', message: 'Not enough money' }), 8, false);
    const c = resolveToastLifetime(note({ persistent: undefined }), 3, true);
    return (a.mode === 'delete' && a.seconds === 5 && b.mode === 'delete' && b.seconds === 8 && c.mode === 'delete' && c.seconds === 3) || J([a, b, c]);
  });
  check('v99ps_03_never_setting_respected', 'Auto-dismiss "Never" (0 s) keeps the toast until dismissed, persistent or not', () => {
    const a = resolveToastLifetime(note(), 0, false);
    const b = resolveToastLifetime(note({ persistent: false }), 0, false);
    return (a.mode === 'sticky' && b.mode === 'sticky') || J([a, b]);
  });
  check('v99ps_04_critical_stays', 'Errors, Guardian notices, bankruptcy and pending decisions stay until dismissed', () => {
    const cases: V99ToastLike[] = [
      note({ type: 'error', message: 'Crafting failed! Materials were lost.' }),
      note({ message: '[Guardian AI] Risky wager blocked' }),
      note({ type: 'warning', message: 'Bankruptcy! Your team fell below $50 for 3 days.' }),
      note({ message: 'Riley is waiting for your approval' }),
      note({ guardianRiskId: 'risk_1', message: 'Review this' }),
    ];
    const modes = cases.map(c => resolveToastLifetime(c, 10, false).mode);
    return (modes.every(m => m === 'sticky') && cases.every(c => v99ToastMustStay(c))) || J(modes);
  });
  check('v99ps_05_classic_sticky_is_v98', 'classicStickyToasts: every persistent toast stays (the V9.8 rule)', () => {
    const a = resolveToastLifetime(note(), 10, true);
    const b = resolveToastLifetime(note({ type: 'market', message: 'Market trend: stable' }), 5, true);
    return (a.mode === 'sticky' && b.mode === 'sticky' && v99ToastIsCritical(note(), true) && !v99ToastIsCritical(note({ persistent: false }), true)) || J([a, b]);
  });
  check('v99ps_06_persistent_not_critical', 'Persistent alone is no longer critical; Guardian / rescue / bankruptcy still are', () => {
    const routine = isCriticalNotification({ persistent: true, type: 'info', message: 'Day 3 begins' });
    const guardian = isCriticalNotification({ message: '[Guardian AI] Risk detected' });
    const broke = isCriticalNotification({ type: 'warning', message: 'You are bankrupt' });
    const rescue = isCriticalNotification({ notificationType: 'emergency_rescue_triggered', message: 'x' });
    return (routine === false && guardian && broke && rescue && !v99ToastIsCritical(note(), false) && !v99ToastMustStay(note())) || J({ routine, guardian, broke, rescue });
  });
  check('v99ps_07_weather_danger_is_information', '"Dangerous conditions" in an info line is information; a danger warning is still critical', () => {
    const weather = v9NotificationClass({ type: 'info', message: 'Weather: Stormy - Dangerous conditions, higher travel costs' });
    const warning = v9NotificationClass({ type: 'warning', message: 'Danger: cash is running out' });
    const pinned = [v9NotificationClass({ type: 'error', message: 'x' }), v9NotificationClass({ message: 'Bankruptcy danger: cash critical' }), v9NotificationClass({ message: 'hello' })];
    return (weather === 'information' && warning === 'critical_warning' && J(pinned) === J(['critical_warning', 'critical_warning', 'information']) && !v99ToastMustStay(note({ message: 'Weather: Stormy - Dangerous conditions' }))) || J({ weather, warning, pinned });
  });
  check('v99ps_08_lane_filter', 'The lane drops hidden toasts and returns the same array when nothing is hidden', () => {
    const visible = [{ id: 'a' }, { id: 'b', toastHidden: false }];
    const mixed = [{ id: 'a', toastHidden: true }, { id: 'b' }, { id: 'c', toastHidden: true }];
    const out = filterToastLane(mixed);
    return (filterToastLane(visible) === visible && out.length === 1 && out[0].id === 'b' && mixed.length === 3) || J(out);
  });
  check('v99ps_09_hide_keeps_entry', 'Hiding a toast keeps it in the list (History) and does not mutate the previous list', () => {
    const list: Array<{ id: string; message: string; toastHidden?: boolean }> = [{ id: 'a', message: 'A' }, { id: 'b', message: 'B' }];
    const next = v99HideToast(list, 'b');
    const again = v99HideToast(next, 'b');
    const unknown = v99HideToast(list, 'zzz');
    return (next.length === 2 && next[1].toastHidden === true && next[1].message === 'B' && next[0] === list[0] && list[1].toastHidden === undefined && again === next && unknown === list) || J(next);
  });
  check('v99ps_10_dismiss_mode', 'The toast ✕ hides a persistent toast (kept in History) and removes a short-lived one; classic removes both', () => {
    const got = [v99ToastDismissMode(note(), false), v99ToastDismissMode(note({ persistent: false }), false), v99ToastDismissMode(note(), true), v99ToastDismissMode(null, false)];
    return J(got) === J(['hide', 'delete', 'delete', 'delete']) || J(got);
  });
  check('v99ps_11_loaded_notifications_are_history', 'Notifications from a save are all history (hidden, same count); classic leaves them as V9.8 did', () => {
    const loaded: Array<{ id: string; persistent: boolean; toastHidden?: boolean }> = [{ id: 'a', persistent: true }, { id: 'b', persistent: false }, { id: 'c', persistent: true, toastHidden: true }];
    const marked = v99MarkLoadedNotificationsAsHistory(loaded, false);
    const classic = v99MarkLoadedNotificationsAsHistory(loaded, true);
    return (marked.length === 3 && marked.every(n => n.toastHidden === true) && marked[2] === loaded[2] && loaded[0].toastHidden === undefined && classic === loaded
      && v99MarkLoadedNotificationsAsHistory(null, false).length === 0 && filterToastLane(marked).length === 0) || J(marked);
  });
  check('v99ps_12_save_roundtrip_with_hidden_toasts', 'A save whose notifications carry toastHidden loads intact with the same count; an older save needs no field', () => {
    const save = createV95SaveFixture({ notifications: 4 });
    const raw = JSON.parse(JSON.stringify(save)) as { notifications: Array<Record<string, unknown>> };
    raw.notifications[0].toastHidden = true; raw.notifications[2].toastHidden = true; raw.notifications[1].toastOverModal = true;
    const withFlag = prepareSaveLoadTransaction(JSON.stringify(raw));
    const without = prepareSaveLoadTransaction(JSON.stringify(save));
    if (!withFlag.ok || !withFlag.data || !without.ok || !without.data) return `not loadable: ${withFlag.report.fatalErrors.concat(without.report.fatalErrors).join('; ')}`;
    const lane = filterToastLane(v99MarkLoadedNotificationsAsHistory(withFlag.data.notifications, false));
    const sameMessages = J(withFlag.data.notifications.map(n => n.message)) === J(save.notifications.map(n => n.message));
    return (withFlag.report.integrityStatus === 'intact' && without.report.integrityStatus === 'intact' && withFlag.data.notifications.length === 4 && without.data.notifications.length === 4 && sameMessages && lane.length === 0)
      || `${withFlag.report.integrityStatus}/${without.report.integrityStatus} n=${withFlag.data.notifications.length} lane=${lane.length}`;
  });
  check('v99ps_13_history_cap_keeps_flag', 'The history cap neither drops nor resets toastHidden', () => {
    const list = Array.from({ length: 6 }, (_, i) => ({ id: `n${i}`, read: true, type: 'info', notificationType: 'system', toastHidden: i % 2 === 0 }));
    const capped = capNotificationHistory(list, 4);
    return (capped.length === 4 && capped.every(n => n.toastHidden === (Number(n.id.slice(1)) % 2 === 0))) || J(capped);
  });
  check('v99ps_14_day_stamp', '"Day N begins" and the lines that follow it are stamped with N, not with the day that is ending', () => {
    const a = resolveNotificationDay('Day 3 begins', 2, null);
    const b = resolveNotificationDay('Weather: Sunny - Perfect weather', 2, a.carry);
    const c = resolveNotificationDay('Market trend: stable', 2, b.carry);
    const d = resolveNotificationDay('Your turn ended', 3, c.carry);
    const e = resolveNotificationDay('Sold Gold', 2, null);
    const f = resolveNotificationDay('Day 9 begins', 2, null);
    return (a.day === 3 && b.day === 3 && c.day === 3 && d.day === 3 && d.carry === null && e.day === 2 && e.carry === null && f.day === 2 && f.carry === null) || J([a, b, c, d, e, f]);
  });
  check('v99ps_15_lane_position', 'In PLAY the top-* lane starts below the header row; other positions, modals and classic are untouched', () => {
    const got = [
      v99ToastLaneTopClass('top-right', true, false, false), v99ToastLaneTopClass(undefined, true, false, false), v99ToastLaneTopClass('top-left', true, false, false),
      v99ToastLaneTopClass('top-center', true, false, false), v99ToastLaneTopClass('bottom-right', true, false, false), v99ToastLaneTopClass('top-right', true, true, false),
      v99ToastLaneTopClass('top-right', true, false, true), v99ToastLaneTopClass('top-right', false, false, false),
    ];
    const ok = String(got[0]).startsWith('top-36 right-4') && got[1] === got[0] && String(got[2]).startsWith('top-36 left-4') && String(got[3]).startsWith('top-36 left-1/2')
      && got[4] === null && got[5] === null && got[6] === null && got[7] === null && got.slice(0, 4).every(c => String(c).includes('z-[600]'));
    return ok || J(got);
  });

  // ---- D1: confirmations ---------------------------------------------------------------------------------------------------
  const allTicked = { travel: true, sell: true, challenge: true, endDay: true };
  check('v99ps_16_money_always_asks', '"Don\'t ask me again" never skips the pay-to-override prompt, the limit notices, the loan or the forced-sale warning', () => {
    const got = ['actionOverride', 'actionLimitNotice', 'emergencyLoan', 'endTurnLiquidation', 'settingsPreset', 'sellAllInventory', null, undefined].map(t => shouldSkipConfirmation(t, allTicked));
    return got.every(v => v === false) || J(got);
  });
  check('v99ps_17_dont_ask_still_works', 'The four everyday questions are skipped only when their own box is ticked', () => {
    const got = [shouldSkipConfirmation('endDay', { endDay: true }), shouldSkipConfirmation('endDay', { travel: true }), shouldSkipConfirmation('travel', { travel: false }),
      shouldSkipConfirmation('sell', allTicked), shouldSkipConfirmation('challenge', allTicked), shouldSkipConfirmation('endDay', null), shouldSkipConfirmation('endDay', { ...DEFAULT_DONT_ASK })];
    return J(got) === J([true, false, false, true, true, false, false]) || J(got);
  });
  check('v99ps_18_dont_ask_types_match_prefs', 'The types offering "Don\'t ask me again" are exactly the saved preference keys', () => {
    const keys = Object.keys(DEFAULT_DONT_ASK).sort();
    const types = [...CONFIRMATION_TYPES_WITH_DONT_ASK].sort();
    return (J(keys) === J(types) && types.every(t => isDontAskConfirmationType(t)) && !isDontAskConfirmationType('actionOverride') && !isDontAskConfirmationType(null)) || J({ keys, types });
  });
  check('v99ps_19_saved_dont_ask_roundtrip', 'An old save with "Don\'t ask" ticked for End Turn still loads it — and it now only skips End Turn', () => {
    const save = createV95SaveFixture();
    const raw = JSON.parse(JSON.stringify(save)) as { dontAskAgain: Record<string, boolean> };
    raw.dontAskAgain = { travel: false, sell: true, challenge: false, endDay: true };
    const t = prepareSaveLoadTransaction(JSON.stringify(raw));
    if (!t.ok || !t.data) return 'not loadable';
    const prefs = t.data.dontAskAgain;
    return (prefs.travel === false && prefs.sell === true && prefs.challenge === false && prefs.endDay === true && shouldSkipConfirmation('endDay', prefs) && !shouldSkipConfirmation('actionOverride', prefs) && !shouldSkipConfirmation('travel', prefs)) || J(prefs);
  });
  check('v99ps_20_loan_message_real_numbers', 'The Emergency Loan confirmation states the amount, the daily interest and the repayment', () => {
    const msg = buildEmergencyLoanConfirmMessage(LOAN_AMOUNT, LOAN_INTEREST_RATE);
    const repay = simpleLoanRepaymentAmount({ amount: LOAN_AMOUNT, accrued: 0 });
    return (msg.includes(fmtMoney(LOAN_AMOUNT)) && msg.includes(fmtMoney(Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE))) && msg.includes(fmtMoney(repay)) && msg.includes(`${Math.round(LOAN_INTEREST_RATE * 100)}%`)) || msg;
  });

  // ---- D1: bankruptcy safety net -------------------------------------------------------------------------------------------
  const prices = { Gold: 179, Opals: 146, Wool: 60, Coal: 60 };
  check('v99ps_21_liquidation_sells_only_what_is_needed', 'Cash $40 with 10 Gold + 10 Opals sells exactly one Gold, not all twenty items', () => {
    const inv = [...Array.from({ length: 10 }, () => 'Opals'), ...Array.from({ length: 10 }, () => 'Gold')];
    const r = v99LiquidateInventory(40, inv, prices, BANKRUPTCY_THRESHOLD);
    return (r.cash === Math.floor(179 * 0.75) && r.soldCount === 1 && r.remaining.length === 19 && r.remaining.filter(x => x === 'Gold').length === 9 && r.remaining[0] === 'Opals' && inv.length === 20) || J(r);
  });
  check('v99ps_22_liquidation_ends_when_goods_run_out', 'Cash $0 with one $60 item sells it and stops, still under the line (no loop)', () => {
    const r = v99LiquidateInventory(0, ['Wool'], prices, BANKRUPTCY_THRESHOLD);
    return (r.cash === 45 && r.soldCount === 1 && r.remaining.length === 0) || J(r);
  });
  check('v99ps_23_liquidation_noop_cases', 'Nothing is sold from an empty inventory or when cash is already at the line', () => {
    const a = v99LiquidateInventory(10, [], prices, BANKRUPTCY_THRESHOLD);
    const b = v99LiquidateInventory(BANKRUPTCY_THRESHOLD, ['Gold', 'Opals'], prices, BANKRUPTCY_THRESHOLD);
    const c = v99LiquidateInventory(10, null, prices, BANKRUPTCY_THRESHOLD);
    return (a.cash === 0 && a.soldCount === 0 && b.cash === 0 && b.soldCount === 0 && b.remaining.length === 2 && c.cash === 0) || J([a, b, c]);
  });
  check('v99ps_24_liquidation_all_mode_is_v98', "Mode 'all' is the V9.8 rule: everything at 75%, unknown goods priced at $100", () => {
    const inv = ['Gold', 'Opals', 'Mystery Crate'];
    const r = v99LiquidateInventory(40, inv, prices, BANKRUPTCY_THRESHOLD, 'all');
    const expected = Math.floor(179 * 0.75) + Math.floor(146 * 0.75) + Math.floor(100 * 0.75);
    return (r.cash === expected && r.remaining.length === 0 && r.soldCount === 3) || J(r);
  });
  check('v99ps_25_liquidation_deterministic', 'Liquidation is deterministic: same result every call, ties broken by name, inventory order kept', () => {
    const inv = ['Wool', 'Coal', 'Wool', 'Coal'];
    const a = v99LiquidateInventory(0, inv, prices, 100);
    const b = v99LiquidateInventory(0, inv, prices, 100);
    // $45 each: needs three sales to reach $100; Coal sorts before Wool, earlier position first.
    return (J(a) === J(b) && a.soldCount === 3 && J(a.remaining) === J(['Wool']) && J(inv) === J(['Wool', 'Coal', 'Wool', 'Coal'])) || J(a);
  });
  check('v99ps_26_liquidation_notice', 'The liquidation toast keeps the V9.8 sentence when everything went and says what was kept otherwise', () => {
    const all = buildLiquidationNotice(2430, 0);
    const part = buildLiquidationNotice(134, 19);
    const one = buildLiquidationNotice(134, 1);
    return (all === 'Emergency liquidation sold your inventory for $2,430 (75% value).' && part.includes('$134') && part.includes('19 items kept') && one.includes('1 item kept')) || J([all, part, one]);
  });

  // ---- D1: End Turn question -------------------------------------------------------------------------------------------------
  const endTurn = (over: Partial<V99EndTurnPromptInput> = {}): V99EndTurnPromptInput => ({ apLeft: 0, unsoldCount: 0, cash: 1000, inTransit: false, skipConfirm: false, bankruptcyThreshold: BANKRUPTCY_THRESHOLD, forcedSale: null, ...over });
  check('v99ps_27_end_turn_no_actions_no_question', 'With no actions left End Turn asks nothing, however much cash is in hand', () => {
    const a = resolveEndTurnPrompt(endTurn({ cash: 30000 }));
    const b = resolveEndTurnPrompt(endTurn({ cash: 30000, unsoldCount: 5 }));
    return (a.kind === 'none' && a.type === null && b.kind === 'none') || J([a, b]);
  });
  check('v99ps_28_end_turn_names_unused_actions', 'With actions left the question names them (and the cash, with separators), at any cash level', () => {
    const one = resolveEndTurnPrompt(endTurn({ apLeft: 1, cash: 1000 }));
    const three = resolveEndTurnPrompt(endTurn({ apLeft: 3, cash: 1500, unsoldCount: 2 }));
    const ok = one.kind === 'unused_actions' && one.type === 'endDay' && one.message.includes('1 action left') && !one.message.includes('1 actions')
      && three.message.includes('3 actions left') && three.message.includes('$1,500') && three.message.includes('2 unsold resources') && three.title === 'End Turn?' && three.confirmText === 'End Turn';
    return ok || J([one, three]);
  });
  check('v99ps_29_end_turn_automation_never_asks', 'Automation (skipConfirm) never gets a dialog — not for unused actions, not for a forced sale', () => {
    const a = resolveEndTurnPrompt(endTurn({ apLeft: 3, skipConfirm: true }));
    const b = resolveEndTurnPrompt(endTurn({ apLeft: 3, cash: 10, unsoldCount: 4, forcedSale: { soldCount: 1, cash: 134 }, skipConfirm: true }));
    return (a.kind === 'none' && b.kind === 'none') || J([a, b]);
  });
  check('v99ps_30_end_turn_forced_sale_warning', 'Ending the day under $50 with goods warns about the forced sale — and that warning cannot be silenced', () => {
    const sale = v99LiquidateInventory(40, ['Gold', 'Gold', 'Opals'], prices, BANKRUPTCY_THRESHOLD);
    const noAp = resolveEndTurnPrompt(endTurn({ apLeft: 0, cash: 40, unsoldCount: 3, forcedSale: sale }));
    const withAp = resolveEndTurnPrompt(endTurn({ apLeft: 2, cash: 40, unsoldCount: 3, forcedSale: sale }));
    const last = resolveEndTurnPrompt(endTurn({ cash: 0, unsoldCount: 1, forcedSale: { soldCount: 1, cash: 45 } }));
    const ok = noAp.kind === 'forced_sale' && noAp.type === 'endTurnLiquidation' && noAp.message.includes('1 of your 3 items') && noAp.message.includes('$40') && noAp.message.includes('75%')
      && withAp.message.includes('2 actions left') && last.message.includes('your last item') && !shouldSkipConfirmation(noAp.type, allTicked);
    return ok || J([noAp, withAp, last]);
  });
  check('v99ps_31_end_turn_no_false_alarms', 'No question when action limits are off, when travelling, or when cash is low but there is nothing to sell', () => {
    const unlimited = resolveEndTurnPrompt(endTurn({ apLeft: Infinity, cash: 5000 }));
    const transit = resolveEndTurnPrompt(endTurn({ apLeft: 3, inTransit: true }));
    const broke = resolveEndTurnPrompt(endTurn({ apLeft: 0, cash: 10, unsoldCount: 0 }));
    const safe = resolveEndTurnPrompt(endTurn({ apLeft: 0, cash: 60, unsoldCount: 4, forcedSale: null }));
    return (unlimited.kind === 'none' && transit.kind === 'none' && broke.kind === 'none' && safe.kind === 'none') || J([unlimited, transit, broke, safe]);
  });
  check('v99ps_32_end_turn_argument', 'Only { skipConfirm: true } skips the question; a click event or nothing does not', () => {
    const clickLike = { type: 'click', target: {}, preventDefault: () => undefined };
    const got = [v99EndTurnSkipsConfirm({ skipConfirm: true }), v99EndTurnSkipsConfirm(clickLike), v99EndTurnSkipsConfirm(undefined), v99EndTurnSkipsConfirm(null), v99EndTurnSkipsConfirm({ skipConfirm: 'yes' }), v99EndTurnSkipsConfirm(true)];
    return J(got) === J([true, false, false, false, false, false]) || J(got);
  });
  check('v99ps_33_control_notice_grammar', '"You now control …" for the player, "… now controls …" for a rival', () => {
    const you = buildControlGainNotice('You', true, 'Queensland', 1500);
    const ai = buildControlGainNotice('🤖 Riley', false, 'Queensland', 900);
    return (you === 'You now control Queensland at $1,500.' && ai === '🤖 Riley now controls Queensland at $900.') || J([you, ai]);
  });

  // ---- D1: keyboard shortcuts ----------------------------------------------------------------------------------------------
  const keyInput = (over: Partial<V99ShortcutKeyInput> = {}): V99ShortcutKeyInput => ({ key: ' ', ctrl: false, meta: false, alt: false, repeat: false, focusKind: 'none', modalOpen: false, confirmOpen: false, openFlags: {}, ...over });
  const dec = (over: Partial<V99ShortcutKeyInput>) => resolveShortcutAction(keyInput(over));
  check('v99ps_34_modifier_combos_belong_to_browser', 'Ctrl+C, Cmd+P and Alt+T trigger nothing and are not swallowed', () => {
    const got = [dec({ key: 'c', ctrl: true }), dec({ key: 'p', meta: true }), dec({ key: 't', alt: true }), dec({ key: ' ', ctrl: true })];
    return got.every(d => d.action === null && d.preventDefault === false) || J(got);
  });
  check('v99ps_35_plain_keys_still_work', 'Plain keys keep every V9.8 binding (c, C, r, w, m, g, t, n, h, p, ?, Space, Escape); unknown keys are ignored', () => {
    const want: Array<[string, string]> = [['c', 'openChallenges'], ['C', 'openChallenges'], ['r', 'openResources'], ['w', 'openWorkshop'], ['m', 'openResourceMarket'], ['g', 'openMap'], ['t', 'openTravel'],
      ['n', 'openNegotiations'], ['h', 'openNotifications'], ['p', 'openProgress'], ['?', 'toggleHelp'], [' ', 'endTurn'], ['Escape', 'closeModal']];
    const bad = want.filter(([key, action]) => { const d = dec({ key }); return d.action !== action || !d.preventDefault; }).map(([key]) => key);
    const unknown = dec({ key: 'x' });
    return (bad.length === 0 && unknown.action === null && !unknown.preventDefault) || `wrong: ${bad.join(',')} unknown=${J(unknown)}`;
  });
  check('v99ps_36_held_key_acts_once', 'A held key acts once: repeats are swallowed without acting', () => {
    const first = dec({ key: ' ' });
    const repeats = [dec({ key: ' ', repeat: true }), dec({ key: 'c', repeat: true }), dec({ key: 'Escape', repeat: true })];
    return (first.action === 'endTurn' && repeats.every(d => d.action === null && d.preventDefault === true)) || J(repeats);
  });
  check('v99ps_37_space_on_focused_control', 'Space on a keyboard-focused control is left to the browser; on a mouse-focused one it still ends the turn', () => {
    const kb = dec({ key: ' ', focusKind: 'activatable-keyboard' });
    const mouse = dec({ key: ' ', focusKind: 'activatable' });
    const letter = dec({ key: 'c', focusKind: 'activatable-keyboard' });
    return (kb.action === null && kb.preventDefault === false && mouse.action === 'endTurn' && letter.action === 'openChallenges') || J([kb, mouse, letter]);
  });
  check('v99ps_38_modal_blocks_shortcuts', 'With a modal open Space and other letters do nothing (and cannot press a button behind it)', () => {
    const got = [dec({ key: ' ', modalOpen: true }), dec({ key: 'c', modalOpen: true }), dec({ key: 'g', modalOpen: true }), dec({ key: 'c', openFlags: { showTravelModal: true } }), dec({ key: ' ', openFlags: { showChallenges: true } }), dec({ key: ' ', modalOpen: true, focusKind: 'activatable' })];
    return got.every(d => d.action === null && d.preventDefault === true) || J(got);
  });
  check('v99ps_39_own_key_closes_modal', 'The key that opened a modal closes it again; Escape always closes', () => {
    const t = dec({ key: 't', modalOpen: true, openFlags: { showTravelModal: true } });
    const h = dec({ key: 'h', modalOpen: true, openFlags: { showNotifications: true } });
    const help = dec({ key: '?', openFlags: { showHelp: true } });
    const helpOverTravel = dec({ key: '?', modalOpen: true, openFlags: { showTravelModal: true } });
    const esc = dec({ key: 'Escape', modalOpen: true, openFlags: { showTravelModal: true } });
    return (t.action === 'openTravel' && h.action === 'openNotifications' && help.action === 'toggleHelp' && helpOverTravel.action === null && esc.action === 'closeModal') || J([t, h, help, helpOverTravel, esc]);
  });
  check('v99ps_40_confirm_dialog_only_escape', 'While the confirmation dialog is open only Escape acts', () => {
    const esc = dec({ key: 'Escape', confirmOpen: true });
    const blocked = [dec({ key: ' ', confirmOpen: true }), dec({ key: 't', confirmOpen: true }), dec({ key: '?', confirmOpen: true })];
    const kbInDialog = dec({ key: ' ', confirmOpen: true, focusKind: 'activatable-keyboard', focusInOverlay: true });
    const kbBehind = dec({ key: ' ', confirmOpen: true, focusKind: 'activatable-keyboard' });
    const kbBehindModal = dec({ key: ' ', modalOpen: true, focusKind: 'activatable-keyboard', focusInOverlay: false });
    return (esc.action === 'closeModal' && blocked.every(d => d.action === null && d.preventDefault) && kbInDialog.action === null && !kbInDialog.preventDefault
      && kbBehind.action === null && kbBehind.preventDefault && kbBehindModal.action === null && kbBehindModal.preventDefault) || J([esc, blocked, kbInDialog, kbBehind, kbBehindModal]);
  });
  check('v99ps_41_map_is_not_a_modal', 'The map toggle (G) is not a modal: it does not block other keys', () => {
    const c = dec({ key: 'c', openFlags: { showMap: true } });
    const g = dec({ key: 'g', openFlags: { showMap: true } });
    const space = dec({ key: ' ', openFlags: { showMap: true } });
    return (c.action === 'openChallenges' && g.action === 'openMap' && space.action === 'endTurn') || J([c, g, space]);
  });
  check('v99ps_42_open_flags_cover_every_toggle', 'Every "open…" shortcut has its uiState flag, and the flags are read strictly', () => {
    const shortcuts = KEYBOARD_SHORTCUTS as Record<string, { action: string }>;
    const toggles = Object.keys(shortcuts).map(k => shortcuts[k].action).filter(a => a.startsWith('open') || a === 'toggleHelp');
    const missing = toggles.filter(a => !V99_SHORTCUT_OPEN_FLAGS[a]);
    const flags = v99ShortcutOpenFlags({ showTravelModal: true, showChallenges: 'yes', showMap: false, other: true });
    return (missing.length === 0 && flags.showTravelModal === true && flags.showChallenges === false && flags.showHelp === false && !('other' in flags) && J(v99ShortcutOpenFlags(null)) === J(v99ShortcutOpenFlags({}))) || `missing=${missing.join(',')} ${J(flags)}`;
  });
  check('v99ps_43_focus_kind', 'Focus kind: buttons, links and ARIA button-likes are pressable; a click marks mouse focus, Tab focus is keyboard', () => {
    const el = (tagName: string, attrs: Record<string, string> = {}, children: unknown[] = []) => ({ tagName, getAttribute: (n: string) => (n in attrs ? attrs[n] : null), hasAttribute: (n: string) => n in attrs, contains: (node: unknown) => children.includes(node) });
    const span = { tagName: 'SPAN' };
    const button = el('BUTTON', {}, [span]);
    const pressable = [isActivatableFocused(button), isActivatableFocused(el('A', { href: '#' })), isActivatableFocused(el('SUMMARY')), isActivatableFocused(el('DIV', { role: 'tab' })), isActivatableFocused(el('DIV', { role: 'switch' }))];
    const notPressable = [isActivatableFocused(el('DIV')), isActivatableFocused(el('A')), isActivatableFocused(null), isActivatableFocused('button'), isActivatableFocused(el('BODY'))];
    const kinds = [resolveShortcutFocusKind(button, button), resolveShortcutFocusKind(button, span), resolveShortcutFocusKind(button, null), resolveShortcutFocusKind(button, el('BUTTON')), resolveShortcutFocusKind(el('BODY'), span)];
    const inOverlay = [v99FocusInsideOverlay({ closest: (sel: string) => (sel.includes('.fixed.inset-0') ? {} : null) }), v99FocusInsideOverlay({ closest: () => null }), v99FocusInsideOverlay(null), v99FocusInsideOverlay({})];
    return (pressable.every(Boolean) && notPressable.every(v => !v) && J(kinds) === J(['activatable', 'activatable', 'activatable-keyboard', 'activatable-keyboard', 'none']) && J(inOverlay) === J([true, false, false, false])) || J({ pressable, notPressable, kinds, inOverlay });
  });
  check('v99ps_44_typing_still_exempt', 'Typing in a field is still exempt from shortcuts (isInputFocused unchanged)', () => {
    const field = (tagName: string, attrs: Record<string, string> = {}) => ({ tagName, getAttribute: (n: string) => (n in attrs ? attrs[n] : null), isContentEditable: false }) as unknown as EventTarget;
    const hasDom = typeof Element !== 'undefined';
    if (hasDom) {
      const input = document.createElement('input'); const area = document.createElement('textarea'); const btn = document.createElement('button');
      return (isInputFocused(input) && isInputFocused(area) && !isInputFocused(btn) && !isInputFocused(null)) || 'DOM classification changed';
    }
    return (isInputFocused(field('INPUT')) && isInputFocused(field('TEXTAREA')) && isInputFocused(field('SELECT')) && !isInputFocused(field('BUTTON')) && !isInputFocused(null)) || 'classification changed';
  });
  check('v99ps_45_key_handler_is_latest_by_construction', 'The stable kit keeps one handler identity and always runs the latest closure (the key listener relies on it)', () => {
    const kit = createStableKit();
    const calls: string[] = [];
    const first = kit.fn('gameKeydown', (k: string) => { calls.push(`a:${k}`); });
    const second = kit.fn('gameKeydown', (k: string) => { calls.push(`b:${k}`); });
    first('x'); second('y');
    return (first === second && J(calls) === J(['b:x', 'b:y'])) || J(calls);
  });

  // ---- D1: names for icon-only buttons -----------------------------------------------------------------------------------------
  check('v99ps_46_icon_buttons_named', 'The icon-only action-bar buttons (Settings gear, help, AI & team settings) and the toast ✕ have names', () => {
    const ids = ['help', 'settings', 'teamAiSettings'];
    const named = ids.every(id => (v99IconButtonLabel(id, '') || '').length > 3 && v99IconButtonLabel(id, null) === V99_ICON_BUTTON_LABELS[id]);
    return (named && V99_ICON_BUTTON_LABELS.settings === 'Settings' && v99IconButtonLabel('settings', 'Settings') === undefined && v99IconButtonLabel('travel', '') === undefined
      && V99_TOAST_CLOSE_LABEL.length > 3 && V99_QUICK_BAR_CLOSE_LABEL.length > 3) || J(V99_ICON_BUTTON_LABELS);
  });

  // ---- D1 review: toasts under an open window, loan interest before the safety net, both liquidation sentences --------------
  check('v99ps_47_result_toast_shows_over_its_window', 'A persistent toast raised while a window is open is drawn over it; a routine one raised before is not', () => {
    const crafted = note({ type: 'success', notificationType: 'crafting', message: 'Successfully crafted Tourist Package!', toastOverModal: true });
    const dayStart = note();
    const guardian = note({ message: '[Guardian AI] Risky wager blocked' });
    const got = [v99ToastShowsOverModal(crafted, false), v99ToastShowsOverModal(dayStart, false), v99ToastShowsOverModal(guardian, false), v99ToastShowsOverModal(null, false), v99ToastShowsOverModal(note({ toastOverModal: false }), false)];
    // Still not "critical": it keeps its normal seconds and is not exempt from de-duplication.
    const life = resolveToastLifetime(crafted, 5, false);
    return (J(got) === J([true, false, true, false, false]) && !v99ToastIsCritical(crafted, false) && life.mode === 'hide' && life.seconds === V99_PERSISTENT_TOAST_MIN_SECONDS) || J({ got, life });
  });
  check('v99ps_48_over_modal_classic_is_v98', 'classicStickyToasts: every persistent toast shows over a window and a short-lived one never does (the V9.8 rule)', () => {
    const got = [v99ToastShowsOverModal(note(), true), v99ToastShowsOverModal(note({ toastOverModal: true }), true), v99ToastShowsOverModal(note({ persistent: false, message: 'Sold Gold for $179' }), true), v99ToastShowsOverModal(note({ persistent: false, message: 'Sold Gold for $179' }), false)];
    return J(got) === J([true, true, false, false]) || J(got);
  });
  const timer = (over: Partial<V99ToastTimerInput> = {}): V99ToastTimerInput => ({ mode: 'hide', modalActive: false, showsOverModal: false, deferred: false, graceUsed: false, ...over });
  check('v99ps_49_toast_timer_steps', 'Timer: hidden by a window = wait; drawn over the window = hide after its seconds; no window = hide / delete', () => {
    const got = [
      v99ToastTimerStep(timer({ modalActive: true })),                                   // routine toast, window opened later
      v99ToastTimerStep(timer({ modalActive: true, showsOverModal: true })),             // result toast over its window
      v99ToastTimerStep(timer()),                                                        // nothing in the way
      v99ToastTimerStep(timer({ mode: 'delete' })),                                      // short-lived, nothing in the way
      v99ToastTimerStep(timer({ mode: 'delete', modalActive: true })),                   // short-lived under a window (V9.8: wait)
      v99ToastTimerStep(timer({ mode: 'delete', modalActive: true, showsOverModal: true })),
    ];
    return J(got) === J(['wait', 'hide', 'hide', 'delete', 'wait', 'delete']) || J(got);
  });
  check('v99ps_50_toast_grace_after_window', 'A toast held back by a window gets readable seconds once after it closes; short-lived toasts keep the V9.8 rule', () => {
    const afterClose = v99ToastTimerStep(timer({ deferred: true }));
    const afterGrace = v99ToastTimerStep(timer({ deferred: true, graceUsed: true }));
    const windowAgain = v99ToastTimerStep(timer({ deferred: true, graceUsed: true, modalActive: true }));
    const shortLived = v99ToastTimerStep(timer({ mode: 'delete', deferred: true }));
    // Driving the same loop addNotification runs: window open for three ticks, then closed.
    const steps: V99ToastTimerStep[] = [];
    let deferred = false; let graceUsed = false;
    for (const modalActive of [true, true, true, false, false, false]) {
      const step = v99ToastTimerStep(timer({ modalActive, deferred, graceUsed }));
      steps.push(step);
      if (step === 'wait') deferred = true; else if (step === 'grace') graceUsed = true; else break;
    }
    const grace = [v99DeferredToastGraceSeconds(8), v99DeferredToastGraceSeconds(10), v99DeferredToastGraceSeconds(3), v99DeferredToastGraceSeconds(0), v99DeferredToastGraceSeconds(NaN)];
    return (afterClose === 'grace' && afterGrace === 'hide' && windowAgain === 'wait' && shortLived === 'delete' && J(steps) === J(['wait', 'wait', 'wait', 'grace', 'hide'])
      && J(grace) === J([V99_DEFERRED_TOAST_GRACE_SECONDS, V99_DEFERRED_TOAST_GRACE_SECONDS, 3, 1, V99_DEFERRED_TOAST_GRACE_SECONDS])) || J({ afterClose, afterGrace, windowAgain, shortLived, steps, grace });
  });
  check('v99ps_51_liquidation_notices_same_lifetime', 'Both forced-sale sentences stay until dismissed; the rival\'s liquidation line and classic are unchanged', () => {
    const full = note({ type: 'warning', message: buildLiquidationNotice(95, 0) });
    const part = note({ type: 'warning', message: buildLiquidationNotice(140, 2) });
    const rival = note({ type: 'ai', notificationType: 'ai_trade', persistent: false, message: '🤖 Riley liquidated inventory for $95 to stay afloat.' });
    const a = resolveToastLifetime(full, 10, false); const b = resolveToastLifetime(part, 10, false); const c = resolveToastLifetime(rival, 5, false);
    return (J(a) === J(b) && a.mode === 'sticky' && v99ToastMustStay(full) && v99ToastMustStay(part) && v99ToastMustStay(note({ message: `⚠️ ${buildLiquidationNotice(95, 0)}` }))
      && c.mode === 'delete' && !v99ToastMustStay(rival) && resolveToastLifetime(full, 10, true).mode === 'sticky') || J([a, b, c]);
  });
  check('v99ps_52_end_turn_counts_loan_interest', 'End Turn with $100, one emergency loan and goods warns about the forced sale the interest causes', () => {
    const loans = [{ id: 'l1', amount: LOAN_AMOUNT, accrued: 0 }];
    const interest = Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE);
    const dayEnd = v99CashAfterLoanInterest(100, loans);
    const inv = ['Gold', 'Gold', 'Gold'];
    const sale = v99LiquidateInventory(dayEnd, inv, prices, BANKRUPTCY_THRESHOLD);
    const warned = resolveEndTurnPrompt(endTurn({ apLeft: 0, cash: 100, cashAtDayEnd: dayEnd, unsoldCount: 3, forcedSale: sale }));
    const unchanged = resolveEndTurnPrompt(endTurn({ apLeft: 0, cash: 100, unsoldCount: 3, forcedSale: null }));
    const richDayEnd = v99CashAfterLoanInterest(1000, loans);
    const rich = resolveEndTurnPrompt(endTurn({ apLeft: 0, cash: 1000, cashAtDayEnd: richDayEnd, unsoldCount: 3, forcedSale: null }));
    const noLoan = resolveEndTurnPrompt(endTurn({ apLeft: 0, cash: 40, cashAtDayEnd: v99CashAfterLoanInterest(40, []), unsoldCount: 3, forcedSale: v99LiquidateInventory(40, inv, prices, BANKRUPTCY_THRESHOLD) }));
    const ok = dayEnd === Math.max(0, 100 - interest) && sale.soldCount === 1 && warned.kind === 'forced_sale' && warned.type === 'endTurnLiquidation' && warned.message.includes('loan interest') && warned.message.includes(fmtMoney(100 - dayEnd))
      && warned.message.includes('1 of your 3 items') && !shouldSkipConfirmation(warned.type, allTicked) && unchanged.kind === 'none' && richDayEnd === 1000 - interest && rich.kind === 'none'
      && noLoan.kind === 'forced_sale' && !noLoan.message.includes('loan interest') && noLoan.message.startsWith(`You have ${fmtMoney(40)} — under the ${fmtMoney(BANKRUPTCY_THRESHOLD)} safety line.`)
      && v99CashAfterLoanInterest(100, null) === 100 && v99CashAfterLoanInterest(100, loans, 0.5) === 100 - Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE * 0.5) && loans.length === 1 && loans[0].amount === LOAN_AMOUNT;
    return ok || J({ dayEnd, sale, warned, unchanged, rich, noLoan });
  });
  // ---- D2: layout, start position, phone ---------------------------------------------------------------------------
  check('v99ps_53_turn_pill_presentation', 'The turn pill is docked in PLAY; the classic layout floats it exactly where V9.8 had one', () => {
    const r = (inPlayLayer: boolean, soloAiMatch: boolean, classicLayout: boolean) => resolveTurnPillPresentation({ inPlayLayer, soloAiMatch, classicLayout });
    const got = [r(true, true, false), r(true, true, true), r(true, false, false), r(true, false, true), r(false, true, false), r(false, false, false), r(false, true, true)];
    const byDefault = r(true, true, DEFAULT_GAME_SETTINGS.classicPlayScreenLayout === true);
    return (J(got) === J(['docked', 'floating', 'docked', 'none', 'floating', 'floating', 'floating']) && byDefault === 'docked') || J([got, byDefault]);
  });
  check('v99ps_54_turn_pill_classes', 'Classic floating pill = the V9.8 markup; otherwise neither the pill nor its wrapper takes taps (the Guardian warning keeps its buttons) and the docked pill is not fixed', () => {
    const v98 = v99TurnPillClasses(false, true, true);
    const floating = v99TurnPillClasses(false, false, true);
    const dockedHuman = v99TurnPillClasses(true, false, true);
    const dockedAi = v99TurnPillClasses(true, false, false);
    const dockedClassicArg = v99TurnPillClasses(true, true, true);
    const ok = v98.wrapper === 'fixed top-20 left-1/2 transform -translate-x-1/2 z-40 flex flex-col items-center gap-1' && v98.pill === 'rounded-full px-6 py-3 flex items-center space-x-3'
      && v98.icon === 'text-2xl' && v98.text === '' && v98.status === 'text-xs text-white opacity-75'
      && v98.guardian === '' && floating.wrapper === `${v98.wrapper} pointer-events-none` && floating.pill === `${v98.pill} pointer-events-none` && floating.guardian === 'pointer-events-auto' && floating.status === v98.status && dockedHuman.guardian === ''
      && !/\bfixed\b/.test(dockedHuman.wrapper) && !/pointer-events-none/.test(dockedHuman.wrapper) && /pointer-events-none/.test(dockedHuman.pill)
      && /hidden sm:block/.test(dockedHuman.status) && !/hidden/.test(dockedAi.status) && dockedAi.pill === dockedHuman.pill && J(dockedClassicArg) === J(dockedHuman);
    return ok || J({ v98, floating, dockedHuman, dockedAi });
  });
  check('v99ps_55_docked_bar_rule', 'The docked bar shows on the player\'s turn while open; never in the classic layout; a dialog does not hide it', () => {
    const base: V99DockedQuickBarInput = { classicLayout: false, inPlayLayer: true, isPlayerTurn: true, actionCount: 4, open: true };
    const got = [v99DockedQuickBarShown(base), v99DockedQuickBarShown({ ...base, classicLayout: true }), v99DockedQuickBarShown({ ...base, inPlayLayer: false }),
      v99DockedQuickBarShown({ ...base, isPlayerTurn: false }), v99DockedQuickBarShown({ ...base, actionCount: 0 }), v99DockedQuickBarShown({ ...base, open: false })];
    return J(got) === J([true, false, false, false, false, false]) || J(got);
  });
  check('v99ps_56_quick_action_order', 'Quick actions: the verbs first, loans after them, End Turn last; classic layout keeps the V9.8 order', () => {
    const v98 = ['emergency_loan', 'repay_emergency_loan', 'sell_resources', 'resource_market', 'investments', 'shop', 'sabotage', 'challenges', 'travel', 'endgame_modes', 'guardian_safety', 'end_turn'].map(id => ({ id }));
    const before = J(v98);
    const ordered = v99OrderQuickActions(v98, false).map(a => a.id);
    const classic = v99OrderQuickActions(v98, true);
    const unknown = v99OrderQuickActions([{ id: 'end_turn' }, { id: 'mod_b' }, { id: 'emergency_loan' }, { id: 'mod_a' }, { id: 'challenges' }, {}], false).map(a => a.id || '?');
    const ok = J(ordered) === J(['challenges', 'travel', 'sell_resources', 'resource_market', 'investments', 'shop', 'sabotage', 'endgame_modes', 'guardian_safety', 'repay_emergency_loan', 'emergency_loan', 'end_turn'])
      && J(classic) === before && classic !== v98 && J(v98) === before
      && J(unknown) === J(['challenges', 'mod_b', 'mod_a', '?', 'emergency_loan', 'end_turn'])
      && v99OrderQuickActions([], false).length === 0;
    return ok || J({ ordered, unknown });
  });
  check('v99ps_66_travel_always_in_the_docked_bar', 'Docked, Travel never leaves the quick actions; the classic layout keeps the V9.8 rule and label', () => {
    const docked = [v99QuickTravelOffered(1000, 7, false), v99QuickTravelOffered(150, 7, false), v99QuickTravelOffered(1000, 0, false), v99QuickTravelOffered(0, 0, false)];
    const classic = [v99QuickTravelOffered(1000, 7, true), v99QuickTravelOffered(200, 1, true), v99QuickTravelOffered(199, 7, true), v99QuickTravelOffered(1000, 0, true)];
    const labels = [v99QuickTravelLabel(7), v99QuickTravelLabel(1), v99QuickTravelLabel(0)];
    return (J(docked) === J([true, true, true, true]) && J(classic) === J([true, true, false, false]) && J(labels) === J(['Explore (7 new)', 'Explore (1 new)', 'Travel'])) || J({ docked, classic, labels });
  });
  check('v99ps_57_end_turn_fixed_slot', 'End Turn is split off into its own slot wherever the player ordered it; a bar without it has none', () => {
    const a = v99SplitQuickActions([{ id: 'end_turn' }, { id: 'challenges' }, { id: 'travel' }]);
    const b = v99SplitQuickActions([{ id: 'challenges' }]);
    const c = v99SplitQuickActions<{ id?: string }>([]);
    return (a.endTurn?.id === 'end_turn' && J(a.main.map(x => x.id)) === J(['challenges', 'travel']) && b.endTurn === null && b.main.length === 1 && c.endTurn === null && c.main.length === 0) || J([a, b, c]);
  });
  check('v99ps_58_domain_tabs', 'The docked Domain Filter has the six V9.8 tabs and lights the same tab for the older filter names', () => {
    const ids = V99_QUICK_DOMAIN_TABS.map(t => t.id);
    const lit = (f: string | null | undefined) => V99_QUICK_DOMAIN_TABS.filter(t => v99QuickDomainTabActive(t.id, f)).map(t => t.id);
    const ok = J(ids) === J(['all', 'core', 'economy', 'competition', 'team', 'tools']) && J(lit(undefined)) === J(['all']) && J(lit('')) === J(['all']) && J(lit('economy')) === J(['economy'])
      && J(lit('region')) === J(['core']) && J(lit('regions')) === J(['core']) && J(lit('aiTeam')) === J(['team']) && J(lit('ai_teams')) === J(['team']) && J(lit('settings')) === J([]);
    return ok || J({ ids, region: lit('region'), settings: lit('settings') });
  });
  check('v99ps_59_turn_brief_no_repeat', 'The turn brief shows only news; with none it is not drawn; classic layout = the V9.8 brief', () => {
    const quiet = { changed: null, focus: 'Goal: Finish with the most money', recommended: 'Purchase Market Commodities', upcoming: null };
    const news = { changed: 'Riley took Victoria', focus: 'Secure Queensland Logistics', recommended: null, upcoming: 'Contract due in 2 turns' };
    const a = v99TurnBriefView(quiet, false); const b = v99TurnBriefView(news, false); const c = v99TurnBriefView({ ...quiet, upcoming: 'Storm season in 1 turn' }, false);
    const classicQuiet = v99TurnBriefView(quiet, true); const classicNews = v99TurnBriefView(news, true);
    const ok = a === null && J(b) === J({ changed: 'Riley took Victoria', focus: null, recommended: null, upcoming: 'Contract due in 2 turns' })
      && J(c) === J({ changed: null, focus: null, recommended: null, upcoming: 'Storm season in 1 turn' })
      && J(classicQuiet) === J(quiet) && J(classicNews) === J(news) && v99TurnBriefView(null, false) === null && v99TurnBriefView(undefined, true) === null && quiet.focus === 'Goal: Finish with the most money';
    return ok || J({ a, b, c, classicQuiet });
  });
  check('v99ps_67_turn_brief_no_repeat_of_what_changed', 'While the "What changed" card is drawn the brief does not repeat its text; without the card the brief keeps it; classic layout = the V9.8 brief', () => {
    const news = { changed: 'Wheat prices are unusually high.', focus: 'Goal: Finish with the most money', recommended: 'Sell Wheat', upcoming: 'Contract due in 2 turns' };
    const onlyChange = { ...news, upcoming: null };
    const withCard = v99TurnBriefView(news, false, true); const withCardOnlyChange = v99TurnBriefView(onlyChange, false, true);
    const noCard = v99TurnBriefView(onlyChange, false, false); const classic = v99TurnBriefView(onlyChange, true, true);
    const ok = J(withCard) === J({ changed: null, focus: null, recommended: null, upcoming: 'Contract due in 2 turns' }) && withCardOnlyChange === null
      && J(noCard) === J({ changed: 'Wheat prices are unusually high.', focus: null, recommended: null, upcoming: null })
      && J(classic) === J(onlyChange) && v99TurnBriefView(null, false, true) === null && news.changed === 'Wheat prices are unusually high.';
    return ok || J({ withCard, withCardOnlyChange, noCard, classic });
  });
  check('v99ps_60_scroll_reset_rule', 'A new screen or a new match starts at the top; playing a match never moves the page', () => {
    const k = (mode: string, epoch: number): V99ScrollKey => ({ mode, epoch });
    const got = {
      first: shouldResetScrollOnTransition(null, k('menu', 0)),
      menuToGame: shouldResetScrollOnTransition(k('menu', 0), k('game', 1)),
      gameToEnd: shouldResetScrollOnTransition(k('game', 1), k('end', 1)),
      endToMenu: shouldResetScrollOnTransition(k('end', 1), k('menu', 1)),
      sameMatch: shouldResetScrollOnTransition(k('game', 1), k('game', 1)),
      loadedOrRestarted: shouldResetScrollOnTransition(k('game', 1), k('game', 2)),
      menuEpochOnly: shouldResetScrollOnTransition(k('menu', 1), k('menu', 2)),
      startScreenEpochOnly: shouldResetScrollOnTransition(k('start_screen', 1), k('start_screen', 2)),
      startScreenToGame: shouldResetScrollOnTransition(k('start_screen', 1), k('game', 2)),
    };
    return J(got) === J({ first: false, menuToGame: true, gameToEnd: true, endToMenu: true, sameMatch: false, loadedOrRestarted: true, menuEpochOnly: false, startScreenEpochOnly: false, startScreenToGame: true }) || J(got);
  });
  check('v99ps_61_tour_placement', 'Every tour step has a place next to what it explains; the map step is on the map (top of the page only when the map is hidden)', () => {
    const shown = GUIDED_BASICS_STEPS.map(s => v99TourStepPlacement(s.target, true, true));
    const hidden = GUIDED_BASICS_STEPS.map(s => v99TourStepPlacement(s.target, false, true));
    const others = [v99TourStepPlacement('ap', true, true), v99TourStepPlacement('useful', false, true), v99TourStepPlacement(null, true, true), v99TourStepPlacement(undefined, false, true), v99TourStepPlacement('unknown', true, true)];
    const mapIndex = GUIDED_BASICS_STEPS.findIndex(s => s.target === 'map');
    const ok = !shown.includes('top') && mapIndex >= 0 && shown[mapIndex] === 'map' && hidden[mapIndex] === 'top' && shown.every((p, i) => i === mapIndex || p === hidden[i])
      && J(others) === J(['header', 'play', 'top', 'top', 'top']);
    return ok || J({ shown, hidden, others });
  });
  check('v99ps_68_map_lesson_stays_at_the_top', 'A lesson about the map (not a tour step) is drawn at the top of PLAY as in V9.8 — nothing scrolls to it; only the tour\'s map step goes into the map card', () => {
    const ctx = createLearningContextFixture();
    const mapLessons = LEARNING_CONCEPTS.filter(c => c.lesson(ctx).target === 'map');
    const lessonPlaces = LEARNING_CONCEPTS.map(c => v99TourStepPlacement(c.lesson(ctx).target, true, false));
    const got = { lesson: v99TourStepPlacement('map', true, false), lessonMapHidden: v99TourStepPlacement('map', false, false), tour: v99TourStepPlacement('map', true, true), tourMapHidden: v99TourStepPlacement('map', false, true),
      lessonHeader: v99TourStepPlacement('end_turn', true, false), lessonPlay: v99TourStepPlacement('recommended', true, false) };
    const ok = J(got) === J({ lesson: 'top', lessonMapHidden: 'top', tour: 'map', tourMapHidden: 'top', lessonHeader: 'header', lessonPlay: 'play' })
      && mapLessons.some(c => c.id === 'travel') && !lessonPlaces.includes('map');
    return ok || J({ got, mapLessons: mapLessons.map(c => c.id) });
  });
  check('v99ps_62_tour_scroll_only_on_next', 'Only moving from one tour step to another scrolls; starting or ending the tour (or a match) does not', () => {
    const got = [v99TourStepMoved(0, 1), v99TourStepMoved(2, 3), v99TourStepMoved(3, 2), v99TourStepMoved(null, 0), v99TourStepMoved(undefined, 0), v99TourStepMoved(3, null), v99TourStepMoved(1, 1), v99TourStepMoved(null, null)];
    return (J(got) === J([true, true, true, false, false, false, false, false]) && V99_TOUR_STEP_SELECTOR.includes('gl-basics-step')) || J(got);
  });
  check('v99ps_63_toast_lane_with_turn_row', 'With the turn row the lane starts below it from 1024 px and sits above the bottom edge on narrower screens; classic layout, classic toasts, chosen positions and dialogs are untouched', () => {
    const def = v99ToastLaneClass('top-right', true, false, false, false) || '';
    const undef = v99ToastLaneClass(undefined, true, false, false, false);
    const left = v99ToastLaneClass('top-left', true, false, false, false) || '';
    const center = v99ToastLaneClass('top-center', true, false, false, false) || '';
    const classes = (s: string) => s.split(/\s+/);
    const noBareTop = (s: string) => !classes(s).some(c => /^-?top-/.test(c) || c === 'right-auto' || c === 'left-auto');
    const classicLayout = ['top-right', 'top-left', 'top-center', 'bottom-right', undefined].map(p => v99ToastLaneClass(p, true, false, false, true));
    const d1 = ['top-right', 'top-left', 'top-center', 'bottom-right', undefined].map(p => v99ToastLaneTopClass(p, true, false, false));
    const untouched = [v99ToastLaneClass('top-right', true, false, true, false), v99ToastLaneClass('top-right', true, true, false, false), v99ToastLaneClass('top-right', false, false, false, false),
      v99ToastLaneClass('bottom-right', true, false, false, false), v99ToastLaneClass('bottom-left', true, false, false, false), v99ToastLaneClass('bottom-center', true, false, false, false)];
    const laneTop = 'lg:top-[var(--v99-toast-lane-top,14rem)]';   // the measured bottom of the turn row; 14rem while no row is drawn
    const ok = classes(def).includes(laneTop) && !classes(def).includes('lg:top-56') && classes(def).includes('lg:bottom-auto') && classes(def).includes('bottom-16') && classes(def).includes('left-4') && classes(def).includes('right-4') && classes(def).includes('sm:left-auto') && classes(def).includes('z-[600]') && noBareTop(def)
      && undef === def && classes(left).includes('sm:right-auto') && classes(left).includes(laneTop) && noBareTop(left)
      && classes(center).includes(laneTop) && classes(center).includes('sm:left-1/2') && classes(center).includes('sm:-translate-x-1/2') && !classes(center).includes('-translate-x-1/2') && noBareTop(center)
      && J(classicLayout) === J(d1) && d1[0] === 'top-36 right-4 z-[600]' && untouched.every(x => x === null);
    return ok || J({ def, left, center, classicLayout, untouched });
  });
  check('v99ps_64_phone_lane_one_toast', 'Below 640 px the lane draws one toast and counts the rest; classic toasts keep the pile', () => {
    const cls = [0, 1, 2].map(i => v99ToastPhoneClass(i, false));
    const classic = [0, 1, 2].map(i => v99ToastPhoneClass(i, true));
    const held = [v99ToastPhoneOverflow(0, false), v99ToastPhoneOverflow(1, false), v99ToastPhoneOverflow(3, false), v99ToastPhoneOverflow(3, true), v99ToastPhoneOverflow(-2, false)];
    return (J(cls) === J(['', 'hidden sm:block', 'hidden sm:block']) && J(classic) === J(['', '', '']) && J(held) === J([0, 0, 2, 0, 0])) || J({ cls, classic, held });
  });
  check('v99ps_65_narrow_screen_limits', 'Nothing in the lane or the turn row can be wider than the screen or fixed over the page; desktop sizes are the V9.8 ones', () => {
    const lane = V99_TOAST_LANE_WIDTH_CLASS.split(' '); const hit = V99_TOAST_CLOSE_HIT_CLASS.split(' '); const row = V99_TURN_ROW_CLASS.split(' '); const main = V99_TURN_ROW_MAIN_CLASS.split(' ');
    const ok = lane.includes('max-w-[calc(100vw-2rem)]') && lane.includes('sm:max-w-sm') && lane.length === 2
      && hit.includes('min-w-[32px]') && hit.includes('min-h-[32px]') && hit.includes('sm:min-w-0') && hit.includes('sm:min-h-0')
      && !row.includes('fixed') && !row.includes('sticky') && row.includes('lg:sticky') && row.includes('lg:top-0') && row.includes('flex-wrap')
      && main.includes('contents') && main.includes('sm:flex') && main.includes('sm:flex-wrap') && main.includes('sm:min-w-0')
      && V99_QUICK_BAR_TOOLS_LABEL.length > 0 && V99_QUICK_BAR_CLOSE_LABEL === 'Hide quick actions';
    return ok || J({ lane, hit, row, main });
  });
  check('v99ps_69_toast_lane_follows_the_turn_row', 'The toast lane starts under the turn row wherever the row is: a header that grows with a coach callout, a row that wraps, a scrolled page', () => {
    const plain = v99ToastLaneTopPx(135, 12, 46);          // header ends at 135 px, one-line row
    const coach = v99ToastLaneTopPx(225, 12, 46);          // the header holds a Guided Learning callout (+90 px)
    const wrapped = v99ToastLaneTopPx(135, 12, 88.5);      // the row wraps to two lines / its tools are open
    const noHeader = v99ToastLaneTopPx(0, 0, 46);
    const bad = [v99ToastLaneTopPx(Number.NaN, 12, 46), v99ToastLaneTopPx(135, Number.NaN, 46), v99ToastLaneTopPx(-40, -5, Number.POSITIVE_INFINITY)];
    const rowBottom = (above: number, gap: number, h: number) => above + gap + h;
    const ok = plain === 205 && coach === 295 && coach - plain === 90 && wrapped === 248 && noHeader === 58
      && plain >= rowBottom(135, 12, 46) + V99_TOAST_LANE_GAP_PX && coach >= rowBottom(225, 12, 46) + V99_TOAST_LANE_GAP_PX && wrapped >= rowBottom(135, 12, 88.5) + V99_TOAST_LANE_GAP_PX
      && J(bad) === J([70, 193, 12]) && V99_TOAST_LANE_GAP_PX === 12
      && V99_TOAST_LANE_TOP_CLASS.startsWith('lg:top-[') && V99_TOAST_LANE_TOP_CLASS.includes(`(${V99_TOAST_LANE_TOP_VAR},14rem)`) && V99_TOAST_LANE_TOP_VAR.startsWith('--v99-')
      && (v99ToastLaneClass('top-right', true, false, false, false) || '').split(' ').includes(V99_TOAST_LANE_TOP_CLASS)
      && !(v99ToastLaneClass('top-right', true, false, false, true) || '').includes(V99_TOAST_LANE_TOP_VAR);
    return ok || J({ plain, coach, wrapped, noHeader, bad });
  });
  check('v99ps_70_turn_pill_over_the_board', 'During another player\'s turn, with the turn row out of view, a copy of the pill floats (status only, takes no taps); never on the player\'s turn, never while the row is in view, never in the classic layout', () => {
    const f = (presentation: V99TurnPillPresentation, isPlayerTurn: boolean, rowInView: boolean) => v99TurnPillFloatsOverBoard({ presentation, isPlayerTurn, rowInView });
    const got = [f('docked', false, false), f('docked', false, true), f('docked', true, false), f('docked', true, true), f('floating', false, false), f('none', false, false)];
    const classicPresentation = resolveTurnPillPresentation({ inPlayLayer: true, soloAiMatch: true, classicLayout: true });
    const inView = [v99TurnRowInView(1), v99TurnRowInView(0.5), v99TurnRowInView(0.49), v99TurnRowInView(0), v99TurnRowInView(Number.NaN)];
    const copy = v99TurnPillClasses(false, false, false);   // the copy is a floating pill outside the classic layout
    const v98 = v99TurnPillClasses(false, true, false);
    const ok = J(got) === J([true, false, false, false, false, false]) && !f(classicPresentation, false, false)
      && J(inView) === J([true, true, false, false, false])
      && copy.wrapper === `${v98.wrapper} pointer-events-none` && /\bfixed\b/.test(copy.wrapper) && copy.pill === `${v98.pill} pointer-events-none` && copy.status === v98.status && copy.icon === v98.icon
      && V99_TURN_ROW_SELECTOR.includes('v99-turn-row');
    return ok || J({ got, inView, copy });
  });
  // ---- E1 (Wave 2): rules that do what the screen says ---------------------------------------------------------------------
  const eSettings = (over: Record<string, unknown> = {}): Record<string, unknown> => ({ ...DEFAULT_GAME_SETTINGS, actionLimitsEnabled: true, playerActionsPerDay: 3, allowActionOverride: true, ...over });
  const eActor = (over: Record<string, unknown> = {}): Record<string, unknown> => ({ id: 'player', kind: 'human', money: 5000, actionsUsedThisTurn: 0, overrideActionsGranted: 0, overridesUsedToday: 0, ...over });
  const eRecipe = (id: string) => CRAFTING_RECIPES.find(r => r.id === id) || CRAFTING_RECIPES[0];
  const eSale = (over: Partial<V99SellPriceInput> = {}): V99SellPriceInput => ({ resource: 'Coral', listPrice: 150, region: 'QLD', unitsAlreadySold: 0, activeEvents: [], season: 'Off', seller: { character: { name: 'Tourist' } }, isUnderdog: false, leaderTax: false, approachesEnabled: false, sabotageEnabled: false, ...over });

  // b2-01 / c3-06 — crafted goods have a price
  check('v99ps_e01_crafted_goods_have_their_price', 'Crafted goods are worth what the Workshop says: Opal Jewelry 800, Tourist Package 450, Steel 700 … (they all sold for the $120 fallback)', () => {
    const got = ['Opal Jewelry', 'Designer Bag', 'Gourmet Box', 'Tourist Package', 'Steel', 'Furniture Set', 'Energy Cell', 'Thermal Survival Gear'].map(v99CraftedReferencePrice);
    return J(got) === J([800, 900, 600, 450, 700, 550, 960, 1080]) || J(got);
  });
  check('v99ps_e02_every_recipe_bounded', 'Every recipe output is worth at least its materials, at most twice its materials, and never more than the recipe value', () => {
    const bad = CRAFTING_RECIPES.filter(r => {
      const price = v99CraftedReferencePrice(r.output);
      const materials = v99RecipeMaterialsValue(r);
      return price === null || materials <= 0 || price < materials || price > materials * V99_CRAFTED_VALUE_CAP || price > r.baseValue;
    }).map(r => `${r.output}:${String(v99CraftedReferencePrice(r.output))}/${v99RecipeMaterialsValue(r)}`);
    return (CRAFTING_RECIPES.length >= 20 && bad.length === 0) || bad.join(', ');
  });
  check('v99ps_e03_sell_market_lists_crafted_price', 'The Sell Market lists a crafted good at its price and under its recipe category; raw resources are unchanged', () => {
    const rows = getGroupedInventory(['Opal Jewelry', 'Opal Jewelry', 'Coral', 'Mystery Crate'], { Coral: 170 });
    const row = (name: string) => rows.find(r => r.resource === name);
    const jewel = row('Opal Jewelry'); const coral = row('Coral'); const crate = row('Mystery Crate');
    const ok = Boolean(jewel && coral && crate) && jewel!.currentPrice === 800 && jewel!.basePrice === 800 && jewel!.count === 2 && jewel!.category === 'luxury'
      && coral!.currentPrice === 170 && coral!.basePrice === 150 && coral!.category === 'luxury' && crate!.currentPrice === 120 && crate!.category === 'unknown';
    return ok || J(rows.map(r => [r.resource, r.currentPrice, r.basePrice, r.category]));
  });
  check('v99ps_e04_net_worth_counts_crafted_goods', 'Net worth counts a crafted good at its price; raw resources and live prices count exactly as before', () => {
    const crafted = calculateInventoryMarketValue(['Opal Jewelry'], {});
    const raw = calculateInventoryMarketValue(['Coral', 'Wool'], {});
    const live = calculateInventoryMarketValue(['Coral', 'Wool'], { Coral: 170, Wool: 90 });
    const unknown = calculateInventoryMarketValue(['Mystery Crate'], null);
    const worth = calculateNetWorth({ money: 100, inventory: ['Steel'] }, {}) - calculateNetWorth({ money: 100, inventory: [] }, {});
    return (crafted === 800 && raw === 250 && live === 260 && unknown === 120 && worth === 700) || J({ crafted, raw, live, unknown, worth });
  });
  check('v99ps_e05_reference_price_chain', 'One price chain: the live price wins; without one a crafted good, an island resource and an unknown thing each get their own base price', () => {
    const got = [
      v99ResourceReferencePrice('Coral', { Coral: 171 }), v99ResourceReferencePrice('Coral', { Coral: 0 }), v99ResourceReferencePrice('Coral', null),
      v99ResourceReferencePrice('Opal Jewelry', { Coral: 171 }), v99ResourceReferencePrice('Lagoon Pearls', {}), v99ResourceReferencePrice('Mystery Crate', {}),
      v99ResourceReferencePrice('Mystery Crate', {}, 100), v99ResourceReferencePrice('Opal Jewelry', {}, 100), v99ResourceReferencePrice('Lagoon Pearls', {}, 100),
      v99ResourceReferencePrice('Coral', { Coral: Number.NaN })
    ];
    return J(got) === J([171, 150, 150, 800, 150, 120, 100, 800, 150, 150]) || J(got);
  });
  check('v99ps_e06_crafted_price_is_pure', 'The crafted price draws no random number and is the same on every call (the daily market draws are untouched)', () => {
    const before = J(globalRngRegistry.exportStreamStates());
    const a = CRAFTING_RECIPES.map(r => v99CraftedReferencePrice(r.output));
    const b = CRAFTING_RECIPES.map(r => v99CraftedReferencePrice(r.output));
    const raw = RESOURCE_MARKET_RESOURCES.map(v99CraftedReferencePrice);
    return (before === J(globalRngRegistry.exportStreamStates()) && J(a) === J(b) && raw.every(x => x === null) && v99CraftedReferencePrice('') === null) || 'not pure';
  });
  check('v99ps_e07_crafted_sale_pays_the_card_value', "Selling the audit's Opal Jewelry pays the $800 the card shows (a Businessman gets his +10% and +20% crafted bonus on top)", () => {
    const list = getGroupedInventory(['Opal Jewelry'], {})[0].currentPrice;
    const tourist = v99ComputeSellPrice(eSale({ resource: 'Opal Jewelry', listPrice: list })).finalPrice;
    const businessman = v99ComputeSellPrice(eSale({ resource: 'Opal Jewelry', listPrice: list, seller: { character: { name: 'Businessman', craftingBonus: { effect: { sellBonus: 0.2 } } } } })).finalPrice;
    const label = v99WorkshopValueLabel(eRecipe('opal_jewelry'));
    return (list === 800 && tourist === 800 && businessman === Math.floor(Math.floor(800 * 1.1) * 1.2) && label === 'Sells for about $800 (materials about $450)') || J({ list, tourist, businessman, label });
  });
  check('v99ps_e08_forced_sale_knows_crafted_goods', 'The forced sale values a crafted good at 75% of its price (it was 75% of $100); an unknown thing still counts as $100', () => {
    const crafted = v99LiquidateInventory(0, ['Opal Jewelry'], {}, 100000, 'all');
    const unknown = v99LiquidateInventory(0, ['Mystery Crate'], {}, 100000, 'all');
    const live = v99LiquidateInventory(0, ['Gold'], { Gold: 179 }, 100000, 'all');
    return (crafted.cash === 600 && unknown.cash === 75 && live.cash === Math.floor(179 * 0.75)) || J([crafted, unknown, live]);
  });

  // b2-02 — the action limit applies to crafting, buying and staking
  check('v99ps_e10_no_actions_left_blocks_craft_buy_stake', 'With 3 of 3 actions used, a craft, a Resource Market purchase and a region stake are each refused (the override is offered)', () => {
    const s = eSettings(); const spent = eActor({ actionsUsedThisTurn: 3 });
    const craft = v99ValidateActionCost(spent, 'craft', v99CraftActionCost(eRecipe('opal_jewelry'), spent, s).cost, s);
    const buy = v99ValidateActionCost(spent, 'buy_resources', v99MarketBuyActionCost(spent, s), s);
    const stake = v99ValidateActionCost(spent, 'regional_deposit', getActionPointCost('regional_deposit', s, false), s);
    const ok = [craft, buy, stake].every(g => g.allowed === false && g.cost === 1 && g.missing === 1 && g.remaining === 0 && g.canOverride === true && g.overrideCost > 0)
      && craft.actionId === 'equipment_purchase' && buy.actionId === 'buy_resources' && stake.actionId === 'regional_deposit';
    return ok || J([craft, buy, stake]);
  });
  check('v99ps_e11_actions_left_allows_them', 'With an action left all three are allowed at one action each; spending it leaves none', () => {
    const s = eSettings(); const fresh = eActor({ actionsUsedThisTurn: 2 });
    const gates = [v99ValidateActionCost(fresh, 'craft', 1, s), v99ValidateActionCost(fresh, 'buy_resources', v99MarketBuyActionCost(fresh, s), s), v99ValidateActionCost(fresh, 'regional_deposit', 1, s)];
    const after = playerReducer({ ...initialPlayerState, actionsUsedThisTurn: 2 }, { type: 'INCREMENT_ACTIONS' });
    return (gates.every(g => g.allowed && g.cost === 1) && after.actionsUsedThisTurn === 3 && getRemainingActionPoints(after, s) === 0 && v99ActionSpendCount(1, 1, s) === 1) || J(gates);
  });
  check('v99ps_e12_same_answer_at_the_table_cost', "At the cost table's own cost the check is exactly validateActionPointRequest (travel, challenge, stake; allowed and refused)", () => {
    const s = eSettings();
    const bad = ['travel', 'challenges', 'regional_deposit', 'sell_resources'].filter(id => [0, 2, 3].some(used => {
      const actor = eActor({ actionsUsedThisTurn: used });
      return J(v99ValidateActionCost(actor, id, getActionPointCost(id, s, false), s)) !== J(validateActionPointRequest(actor, id, s));
    }));
    return bad.length === 0 || bad.join(', ');
  });
  check('v99ps_e13_two_action_craft_needs_two', 'A 2-action craft with 1 action left is refused for the missing one (the unit-cost re-check would have waved it through for free)', () => {
    const s = eSettings(); const cell = eRecipe('energy_cell');
    const cost = v99CraftActionCost(cell, eActor(), s).cost;
    const one = v99ValidateActionCost(eActor({ actionsUsedThisTurn: 2 }), 'craft', cost, s);
    const two = v99ValidateActionCost(eActor({ actionsUsedThisTurn: 1 }), 'craft', cost, s);
    const unit = validateActionPointRequest(eActor({ actionsUsedThisTurn: 2 }), 'craft', s);
    return (cell.craftTime === 2 && cost === 2 && one.allowed === false && one.missing === 1 && one.cost === 2 && two.allowed === true && two.cost === 2 && unit.allowed === true) || J({ cost, one, two });
  });
  check('v99ps_e14_craft_cost_rules', "A craft costs the table's crafting cost per unit of craft time; the Tourist's tourism crafts are free; with action limits off nothing is gated and the V9.8 count is spent", () => {
    const s = eSettings();
    const tourist = { character: CHARACTERS.find(c => c.name === 'Tourist') };
    const plain = v99CraftActionCost(eRecipe('opal_jewelry'), eActor(), s);
    const free = v99CraftActionCost(eRecipe('tourist_package'), tourist, s);
    const touristOther = v99CraftActionCost(eRecipe('opal_jewelry'), tourist, s);
    const notTourist = v99CraftActionCost(eRecipe('tourist_package'), eActor(), s);
    const doubled = v99CraftActionCost(eRecipe('energy_cell'), eActor(), eSettings({ actionPointConsumptionSettings: { costScope: 'shared', actionCosts: { ...DEFAULT_ACTION_POINT_COSTS, equipment_purchase: 2 } } }));
    const off = eSettings({ actionLimitsEnabled: false });
    const offCost = v99CraftActionCost(eRecipe('energy_cell'), eActor(), off);
    const ok = plain.cost === 1 && !plain.free && free.cost === 0 && free.free && touristOther.cost === 1 && notTourist.cost === 1 && doubled.cost === 4
      && offCost.cost === 0 && v99ActionSpendCount(offCost.cost, 2, off) === 2 && v99ActionSpendCount(2, 2, s) === 2 && v99ActionSpendCount(0, 1, s) === 0;
    return ok || J({ plain, free, touristOther, notTourist, doubled, offCost });
  });
  check('v99ps_e15_limits_off_gates_nothing', 'With action limits off a craft, a purchase and a stake are always allowed at no cost', () => {
    const off = eSettings({ actionLimitsEnabled: false }); const spent = eActor({ actionsUsedThisTurn: 9 });
    const gates = [v99ValidateActionCost(spent, 'craft', 3, off), v99ValidateActionCost(spent, 'buy_resources', 1, off), v99ValidateActionCost(spent, 'regional_deposit', 1, off)];
    return (gates.every(g => g.allowed && g.cost === 0) && v99MarketBuyActionCost(spent, off) === 0 && /no actions/.test(v99MarketBuyActionNote(spent, off)) && v99MarketBuyActionNote(spent, eSettings()) === 'Each purchase uses 1 action.') || J(gates);
  });
  check('v99ps_e16_override_needs_cash_for_both', 'Going over the limit is only offered when the cash covers the override AND the purchase or stake', () => {
    const s = eSettings(); const spent = eActor({ actionsUsedThisTurn: 3 });
    const gate = v99ValidateActionCost(spent, 'buy_resources', 1, s);
    const short = v99OverrideCashShortfall(gate.overrideCost + 131, gate, 132, '1× Coral');
    const enough = v99OverrideCashShortfall(gate.overrideCost + 132, gate, 132, '1× Coral');
    const broke = v99OverrideCashShortfall(gate.overrideCost - 1, gate, 132, '1× Coral');   // the override prompt itself says "not enough money"
    const allowed = v99OverrideCashShortfall(0, v99ValidateActionCost(eActor(), 'buy_resources', 1, s), 132, '1× Coral');
    return (typeof short === 'string' && short.includes(fmtMoney(gate.overrideCost)) && short.includes(fmtMoney(132)) && enough === null && broke === null && allowed === null) || J({ short, enough, broke, allowed });
  });

  // b2-10 / b2-09 — the price on the button is the price paid
  check('v99ps_e20_bulk_sale_is_the_sum_of_single_sales', '"All" pays exactly what selling the units one after another pays — less than N × the first price', () => {
    const input = eSale({ resource: 'Dairy', listPrice: 100, unitsAlreadySold: 3 });
    const bulk = v99QuoteBulkSale(input, 30);
    let sum = 0;
    for (let k = 0; k < 30; k++) sum += v99ComputeSellPrice({ ...input, unitsAlreadySold: 3 + k }).finalPrice;
    const ok = bulk.units === 30 && bulk.total === sum && bulk.total < 30 * bulk.first && bulk.unitPrices.length === 30 && bulk.first === 97 && bulk.last === 75
      && bulk.unitPrices.every((p, k) => k === 0 || p <= bulk.unitPrices[k - 1]) && bulk.supplyDemandModLast === 0.75;
    return ok || J({ total: bulk.total, sum, first: bulk.first, last: bulk.last });
  });
  check('v99ps_e21_one_unit_quote_is_the_sale_price', 'The row quote for one unit is the one sale price (v99ComputeSellPrice), for 20 seeded inputs; an empty quote pays nothing', () => {
    const resources = ['Gold', 'Dairy', 'Hydropower', 'Coral', 'Opal Jewelry'];
    const regions = ['QLD', 'NSW', 'WA', 'VIC'];
    const seasons = ['Summer', 'Autumn', 'Winter', 'Spring'];
    const bad: string[] = [];
    for (let i = 0; i < 20; i++) {
      const input = eSale({ resource: resources[i % 5], listPrice: 90 + i * 17, region: regions[i % 4], season: seasons[(i * 3) % 4], unitsAlreadySold: i * 2, seller: { character: { name: i % 2 ? 'Businessman' : 'Tourist' } } });
      const one = v99QuoteBulkSale(input, 1);
      if (one.total !== v99ComputeSellPrice(input).finalPrice || one.first !== one.total || one.last !== one.total) bad.push(String(i));
    }
    const none = v99QuoteBulkSale(eSale(), 0);
    return (bad.length === 0 && none.total === 0 && none.units === 0 && none.unitPrices.length === 0) || bad.join(',');
  });
  check('v99ps_e22_sale_units_never_exceed_stock', 'A sale covers what was asked for, one unit when nothing was, and never more than the seller holds', () => {
    const inv = ['Gold', 'Gold', 'Gold', 'Coral'];
    const got = [v99SaleUnits(inv, 'Gold', undefined), v99SaleUnits(inv, 'Gold', 2), v99SaleUnits(inv, 'Gold', 9), v99SaleUnits(inv, 'Coral', 5), v99SaleUnits(inv, 'Wool', 5), v99SaleUnits(null, 'Gold', 1), v99SaleUnits(inv, 'Gold', 0)];
    return J(got) === J([1, 2, 3, 1, 0, 0, 1]) || J(got);
  });
  check('v99ps_e23_confirmation_names_what_is_paid', 'The sale confirmation names the amount paid — one question for a whole "All" with its total; a cheap single sale still asks nothing', () => {
    const gold = v99QuoteBulkSale(eSale({ resource: 'Gold', listPrice: 250, season: 'Summer' }), 1);
    const five = v99QuoteBulkSale(eSale({ resource: 'Dairy', listPrice: 100 }), 5);
    const cheap = v99QuoteBulkSale(eSale({ resource: 'Dairy', listPrice: 100 }), 1);
    const msgGold = v99SaleConfirmMessage('Gold', gold); const msgFive = v99SaleConfirmMessage('Dairy', five);
    const ok = v99SaleNeedsConfirmation(250, gold) && msgGold === `Sell Gold for $${gold.first}?` && v99SaleNeedsConfirmation(100, five) && msgFive.includes(`$${five.total} in total`) && msgFive.startsWith('Sell 5 × Dairy')
      && msgFive.includes(`$${five.first} down to $${five.last} each`) && !v99SaleNeedsConfirmation(100, cheap) && five.total === 100 + 99 + 98 + 97 + 96
      && v99SaleNotice('Dairy', five, ['4% oversupply']) === `Sold 5 × Dairy for $${five.total} (4% oversupply)` && v99SaleNotice('Dairy', cheap, []) === 'Sold Dairy for $100';
    return ok || J({ msgGold, msgFive });
  });
  check('v99ps_e24_purchase_label_is_the_charge', 'The Resource Market label is the sum that is charged, tariff included (50 Hydropower: $6,600, not $6,000), for every item on sale', () => {
    const q = v99QuoteResourcePurchase('Hydropower', 50, 'player', 'QLD', {});
    const bad = RESOURCE_MARKET_RESOURCES.filter(r => {
      const one = v99QuoteResourcePurchase(r, 3, 'player', 'NSW', {});
      return one.unitPrice !== v99MarketBuyUnitPrice(r, 'player', 'NSW', {}) || one.total !== one.unitPrice * 3 || one.unitPrice !== Math.round(getResourceMarketPrice(r) * 1.1);
    });
    const ok = q.unitBase === 120 && q.unitPrice === 132 && q.total === 6600 && q.tariffPercent === 10 && q.quantity === 50 && v99PurchasePriceLabel(q) === '$132 each (incl. 10% tariff)'
      && v99QuoteResourcePurchase('Coral', 0, 'player', 'QLD', {}).quantity === 1 && v99PurchasePriceLabel({ ...q, tariffPercent: 0 }) === '$132 each' && bad.length === 0;
    return ok || J({ q, bad });
  });
  check('v99ps_e25_region_stake_text_is_the_rule', 'An empty region says the stake that really claims it ($300), which is what the rule requires', () => {
    const need = getRequiredDepositToControl({}, 'QLD', 'player');
    return (need === REGION_MIN_CONTROL_STAKE && v99EmptyRegionStakeText(need) === 'No deposits yet. Stake at least $300 to claim control.' && v99EmptyRegionStakeText(Number.NaN).includes('$1 ')) || String(need);
  });
  check('v99ps_e26_oversupply_fades', 'Oversupply fades day by day (25 → 17 → 11 → 7 → 4 → 2 → 1 → gone) and never goes negative; an empty market is returned untouched', () => {
    const seen: number[] = [];
    let market: Record<string, number> = { Dairy: 25, Gold: 150 };
    for (let day = 0; day < 8; day++) { market = v99DecaySupplyDemand(market); seen.push(market.Dairy || 0); }
    const empty: Record<string, number> = {};
    const zero = { Coral: 0 };
    const ok = J(seen) === J([17, 11, 7, 4, 2, 1, 0, 0]) && !('Dairy' in market) && market.Gold === 7 && v99DecaySupplyDemand(empty) === empty && v99DecaySupplyDemand(zero) === zero
      && J(v99DecaySupplyDemand({ Wool: -4, Coal: 1 })) === '{}' && J(v99DecaySupplyDemand(null)) === '{}' && v99SupplyDemandModifier(25) === 0.75 && Math.abs(v99SupplyDemandModifier(7) - 0.93) < 1e-9;
    return ok || J({ seen, market });
  });
  check('v99ps_e27_new_day_fades_oversupply_and_ends_the_offer', 'The day change itself lets oversupply fade and ends yesterday\'s Double or Nothing offer; a match with neither is changed in nothing else', () => {
    const base = { day: 3, season: 'Summer', actionsThisTurn: 2, supplyDemand: { Dairy: 25 }, doubleOrNothingAvailable: true, lastChallengeReward: 400, gameActivityLedger: null };
    const next = gameStateReducer(base, { type: 'NEXT_DAY' });
    const quiet = { day: 3, season: 'Summer', actionsThisTurn: 2, supplyDemand: {}, doubleOrNothingAvailable: false, lastChallengeReward: 0, gameActivityLedger: null };
    const quietNext = gameStateReducer(quiet, { type: 'NEXT_DAY' });
    const ok = next.day === 4 && next.supplyDemand.Dairy === 17 && next.doubleOrNothingAvailable === false && next.lastChallengeReward === 0 && base.supplyDemand.Dairy === 25
      && quietNext.day === 4 && quietNext.supplyDemand === quiet.supplyDemand && quietNext.doubleOrNothingAvailable === false && J(v99DayRolloverWorldPatch(quiet)) === '{}' && J(v99DayRolloverWorldPatch(null)) === '{}'
      && J(Object.keys(quietNext).sort()) === J(Object.keys(quiet).sort());
    return ok || J({ next, quietNext });
  });
  check('v99ps_e28_double_or_nothing_needs_the_stake', 'Double or Nothing needs the reward at risk in hand (with $0 a loss cost nothing)', () => {
    const got = [v99DoubleOrNothingStakeCovered(1000, 1000), v99DoubleOrNothingStakeCovered(999, 1000), v99DoubleOrNothingStakeCovered(0, 1000), v99DoubleOrNothingStakeCovered(5000, 0), v99DoubleOrNothingStakeCovered(Number.NaN, 100)];
    return J(got) === J([true, false, false, false, false]) || J(got);
  });

  // b2-05 — challenge points survive the season change
  check('v99ps_e30_season_change_keeps_the_score_list', 'A new season empties completedThisSeason (challenges re-open) and keeps challengesCompleted (the score); no change, same object', () => {
    const actor = { name: 'Rival', challengesCompleted: ['Reef Dive', 'Opera Night'], completedThisSeason: ['Opera Night'], money: 900 };
    const next = applySeasonRolloverToActor(actor, true);
    const ok = next !== actor && J(next.challengesCompleted) === J(['Reef Dive', 'Opera Night']) && next.completedThisSeason.length === 0 && next.money === 900
      && actor.completedThisSeason.length === 1 && applySeasonRolloverToActor(actor, false) === actor;
    return ok || J(next);
  });
  check('v99ps_e31_score_never_drops_at_a_season_change', '"Most Challenge Points" is the same before and after a season change, for a human-shaped and an AI-shaped actor, across four seasons of play', () => {
    const names = Object.keys(ALL_CHALLENGE_DIFFICULTIES).slice(0, 8);
    if (names.length < 8) return 'not enough challenges to test with';
    let human: { challengesCompleted: string[]; completedThisSeason: string[] } = { challengesCompleted: [], completedThisSeason: [] };
    let rival: { challengesCompleted: string[]; completedThisSeason: string[]; isAi: boolean } = { challengesCompleted: [], completedThisSeason: [], isAi: true };
    let last = [0, 0];
    for (let season = 0; season < 4; season++) {
      human = { ...human, challengesCompleted: [...human.challengesCompleted, names[season]], completedThisSeason: [...human.completedThisSeason, names[season]] };
      rival = { ...rival, challengesCompleted: [...rival.challengesCompleted, names[season + 4], names[season]], completedThisSeason: [...rival.completedThisSeason, names[season + 4]] };
      const before = [computeActorChallengeScore(human), computeActorChallengeScore(rival)];
      human = applySeasonRolloverToActor(human, true);
      rival = applySeasonRolloverToActor(rival, true);
      const after = [computeActorChallengeScore(human), computeActorChallengeScore(rival)];
      if (J(before) !== J(after) || after[0] <= last[0] || after[1] <= last[1] || human.completedThisSeason.length !== 0 || rival.completedThisSeason.length !== 0) return `season ${season}: ${J(before)} → ${J(after)}`;
      last = after;
    }
    return (human.challengesCompleted.length === 4 && rival.challengesCompleted.length === 8) || J([human, rival]);
  });

  // b2-11 / b2-12 — day rollover in solo modes
  const eIsland = Object.keys(EXTERNAL_TERRITORIES)[0];
  check('v99ps_e32_journey_arrives_in_solo_modes', 'A one-day expedition arrives on the next day (destination reached and visited, no longer in transit); a longer one counts down first', () => {
    const traveller = (days: number) => ({ id: 'player', kind: 'human', name: 'Tester', money: 1000, currentRegion: 'QLD', visitedRegions: ['QLD'], inventory: [] as string[], currentSupplies: 100, maxSupplies: 100,
      activeJourney: { destinationRegion: eIsland, daysRemaining: days, originRegion: 'QLD', travelType: 'expedition' as const, hazardRisk: 0 } });
    const one = v99AdvanceActorJourney(traveller(1), eSettings());
    const twoA = v99AdvanceActorJourney(traveller(2), eSettings());
    const twoB = v99AdvanceActorJourney(twoA, eSettings());
    const ok = one.activeJourney === null && one.currentRegion === eIsland && one.visitedRegions.includes(eIsland) && !isActorInTransit(one) && one.money >= 1000
      && isActorInTransit(twoA) && twoA.activeJourney.daysRemaining === 1 && twoA.currentRegion === 'QLD' && twoB.currentRegion === eIsland && !isActorInTransit(twoB);
    return ok || J({ one, twoA, twoB });
  });
  check('v99ps_e33_idle_actor_untouched_and_stay_counts_down', 'An actor who is not travelling is returned as is and draws no random number; a committed stay counts down and then returns home', () => {
    const idle = { id: 'player', kind: 'human', currentRegion: 'QLD', money: 500, inventory: ['Coral'] };
    const before = J(globalRngRegistry.exportStreamStates());
    const same = v99AdvanceActorJourney(idle, eSettings());
    const noDraw = before === J(globalRngRegistry.exportStreamStates());
    const s = eSettings({ multiTurnJourneyEnabled: false });
    const guest = { id: 'player', kind: 'human', name: 'Tester', currentRegion: eIsland, committedStayTurnsLeft: 2, committedOriginRegion: 'NSW', money: 500 };
    const day1 = v99AdvanceActorJourney(guest, s);
    const day2 = v99AdvanceActorJourney(day1, s);
    return (same === idle && noDraw && day1.committedStayTurnsLeft === 1 && day1.currentRegion === eIsland && day2.committedStayTurnsLeft === 0 && day2.currentRegion === 'NSW' && v99AdvanceActorJourney(null, s) === null) || J({ day1, day2, noDraw });
  });
  check('v99ps_e34_solo_day_patch', 'The solo day commit always ends the per-turn flags, and carries the journey fields only when the journey moved', () => {
    const idle = { id: 'player', currentRegion: 'QLD' };
    const quiet = v99SoloPlayerDayPatch(idle, idle);
    const arrived = { id: 'player', currentRegion: eIsland, visitedRegions: ['QLD', eIsland], activeJourney: null, currentSupplies: 90, condition: 'healthy', money: 1300, inventory: ['Coral'] };
    const moved = v99SoloPlayerDayPatch(idle, arrived);
    const ok = J(quiet) === J({ overrideActionsGranted: 0, usedFreeChallengeThisTurn: false })
      && moved.currentRegion === eIsland && moved.activeJourney === null && 'visitedRegions' in moved && moved.currentSupplies === 90 && moved.overrideActionsGranted === 0 && moved.usedFreeChallengeThisTurn === false
      && !('money' in moved) && !('inventory' in moved) && !('committedStayTurnsLeft' in moved);
    return ok || J({ quiet, moved });
  });
  check('v99ps_e35_single_player_flags_end_with_the_day', 'A bought extra action and the used free challenge end with the day: after the commit the player has exactly the daily actions again', () => {
    const s = eSettings();
    const stuck = { ...initialPlayerState, actionsUsedThisTurn: 0, overrideActionsGranted: 2, usedFreeChallengeThisTurn: true };
    const before = getRemainingActionPoints(stuck, s);
    const after = playerReducer(stuck, { type: 'MERGE_STATE', payload: { actionsUsedThisTurn: 0, ...v99SoloPlayerDayPatch(stuck, stuck) } });
    return (before === 5 && after.overrideActionsGranted === 0 && after.usedFreeChallengeThisTurn === false && getRemainingActionPoints(after, s) === 3 && after.currentRegion === stuck.currentRegion) || J({ before, after: getRemainingActionPoints(after, s) });
  });

  // b2-08 — the Tourist's retry
  check('v99ps_e36_tourist_retry_gets_the_bonus', 'The retry itself carries Tourist Luck: 10% becomes 30%, it uses the ability up and costs no action; nothing leaks onto the next challenge', () => {
    const retry = resolveChallengeAttemptAbility({ activeAbility: null, override: 'Tourist Luck', baseChance: 0.10, difficulty: 3 });
    const next = resolveChallengeAttemptAbility({ activeAbility: null, baseChance: 0.10, difficulty: 3 });
    const capped = resolveChallengeAttemptAbility({ activeAbility: null, override: 'Tourist Luck', baseChance: 0.9, difficulty: 1 });
    const ok = Math.abs(retry.chance - 0.30) < 1e-9 && retry.consumesUse && retry.freeRetry && retry.ability === 'Tourist Luck'
      && next.chance === 0.10 && !next.consumesUse && !next.freeRetry && next.ability === null && capped.chance === 0.95 && V99_TOURIST_RETRY_LABEL.includes('+20%');
    return ok || J({ retry, next, capped });
  });
  check('v99ps_e37_other_abilities_unchanged', 'An ability switched on with its own button works as before: Tourist Luck +20% (an action is still spent), Calculate Odds guarantees difficulty ≤ 2 only', () => {
    const luck = resolveChallengeAttemptAbility({ activeAbility: 'Tourist Luck', baseChance: 0.5, difficulty: 2 });
    const easy = resolveChallengeAttemptAbility({ activeAbility: 'Calculate Odds', baseChance: 0.4, difficulty: 2 });
    const hard = resolveChallengeAttemptAbility({ activeAbility: 'Calculate Odds', baseChance: 0.4, difficulty: 3 });
    const other = resolveChallengeAttemptAbility({ activeAbility: 'Market Insight', baseChance: 0.4, difficulty: 1 });
    const ok = luck.chance === 0.7 && luck.consumesUse && !luck.freeRetry && easy.chance === 1 && easy.consumesUse && hard.chance === 0.4 && hard.consumesUse && other.chance === 0.4 && other.consumesUse && !other.freeRetry;
    return ok || J({ luck, easy, hard, other });
  });

  // b2-02 (repair) — paying to go over the limit survives the purchase or stake it pays for
  check('v99ps_e39_override_payment_survives_a_whole_state_commit', 'A purchase commits by merging the whole player ref: with the payment applied to the ref the fee, the granted action and the override count all stay; a ref from before the payment loses them (the bug)', () => {
    const s = eSettings();
    const before = { ...initialPlayerState, money: 6000, inventory: [] as string[], actionsUsedThisTurn: 3, overrideActionsGranted: 0, overridesUsedToday: 0, overrideFatigue: 0 };
    const gate = v99ValidateActionCost(before, 'buy_resources', 1, s);
    if (gate.allowed || !gate.canOverride || gate.overrideCost !== 500 || gate.missing !== 1) return J(gate);
    const pay = v99ActionOverrideAction(gate);
    const buy = (ref: typeof before) => ({ ...ref, money: ref.money - 165, inventory: [...ref.inventory, 'Aboriginal Art'] });
    const paid = playerReducer(before, pay);                                                        // the dispatch
    const stale = playerReducer(paid, { type: 'MERGE_STATE', payload: buy(before) });               // commit from a ref without the payment
    const fresh = playerReducer(paid, { type: 'MERGE_STATE', payload: buy(playerReducer(before, pay)) }); // commit from a ref that carries it
    const spent = playerReducer(fresh, { type: 'INCREMENT_ACTIONS' });
    const ok = J(pay) === J({ type: 'USE_ACTION_OVERRIDE', payload: { cost: 500, grantedCapacity: 1 } })
      && stale.money === 5835 && stale.overridesUsedToday === 0 && stale.overrideActionsGranted === 0
      && fresh.money === 6000 - 500 - 165 && fresh.overrideActionsGranted === 1 && fresh.overridesUsedToday === 1 && fresh.inventory.length === 1
      && spent.actionsUsedThisTurn === 4 && getRemainingActionPoints(spent, s) === 0;
    return ok || J({ stale: [stale.money, stale.overrideActionsGranted, stale.overridesUsedToday], fresh: [fresh.money, fresh.overrideActionsGranted, fresh.overridesUsedToday], left: getRemainingActionPoints(spent, s) });
  });
  check('v99ps_e40_overrides_cost_more_and_run_out', 'Three paid purchases past the limit in one day: each override is counted, the price rises each time, and after the third no fourth is offered', () => {
    const s = eSettings();
    let ref = { ...initialPlayerState, money: 20000, inventory: [] as string[], actionsUsedThisTurn: 3, overrideActionsGranted: 0, overridesUsedToday: 0, overrideFatigue: 0 };
    const fees: number[] = [];
    for (let i = 0; i < 3; i++) {
      const gate = v99ValidateActionCost(ref, 'buy_resources', 1, s);
      if (gate.allowed || !gate.canOverride) return `override ${i + 1} was not offered: ${J(gate)}`;
      fees.push(gate.overrideCost);
      const pay = v99ActionOverrideAction(gate);
      const paid = playerReducer(ref, pay);
      const refAfterPay = playerReducer(ref, pay);
      const merged = playerReducer(paid, { type: 'MERGE_STATE', payload: { ...refAfterPay, money: refAfterPay.money - 165, inventory: [...refAfterPay.inventory, 'Aboriginal Art'] } });
      ref = playerReducer(merged, { type: 'INCREMENT_ACTIONS' });
    }
    const last = v99ValidateActionCost(ref, 'buy_resources', 1, s);
    const ok = fees[0] === 500 && fees[1] > fees[0] && fees[2] > fees[1] && ref.overridesUsedToday === 3 && ref.inventory.length === 3
      && ref.money === 20000 - fees[0] - fees[1] - fees[2] - 3 * 165 && !last.allowed && !last.canOverride;
    return ok || J({ fees, used: ref.overridesUsedToday, money: ref.money, last });
  });

  // a4-08 — the Households what-if with live-shaped inputs
  check('v99ps_e38_households_what_if_without_region_map', 'The Households what-if works with the inputs the live game builds (no region map) — every scenario, every region, inputs untouched', () => {
    const inputs = buildHouseholdEconomyInputs({ turn: 4, gameState: { day: 4, turnCounter: 4 }, gameSettings: { ...DEFAULT_GAME_SETTINGS } });
    if (inputs.regions !== undefined) return 'the live-shaped inputs unexpectedly carry a region map';
    const persisted = createInitialHouseholdEconomyPersisted(1);
    const snapshot = J(inputs);
    const scenarios: V1013WhatIfScenarioInput['scenarioType'][] = ['concentrate_industrial_expansion', 'diversify_second_center', 'essential_water_infrastructure', 'essential_transport_energy', 'automation_transition'];
    const failed: string[] = [];
    for (const scenarioType of scenarios) {
      for (const targetRegionId of ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'NT', 'ACT']) {
        try {
          const r = simulateHouseholdEconomyWhatIf(inputs, persisted, { scenarioType, targetRegionId });
          if (!r || r.mutatedLiveState !== false || typeof r.summary !== 'string') failed.push(`${scenarioType}/${targetRegionId}: bad result`);
        } catch (err) { failed.push(`${scenarioType}/${targetRegionId}: ${err instanceof Error ? err.message : String(err)}`); }
      }
    }
    return (failed.length === 0 && J(inputs) === snapshot) || failed.slice(0, 3).join(' | ') || 'inputs were mutated';
  });

  // ==== Track E / Package E2: look and language =========================================================================
  // c4-09 / a3-08 — themes
  const e2Styles = (theme: string, sysDark: boolean) => resolveThemeStyles(theme as GameTheme, sysDark) as Record<string, string>;
  check('v99ps_e41_dark_surface_flag', 'Retro counts as a dark surface (pale text on dark amber); Dark, Light and System keep their V9.8 answer', () => {
    const got = [resolveIsDarkSurface('retro', false), resolveIsDarkSurface('retro', true), resolveIsDarkSurface('dark', false), resolveIsDarkSurface('light', true),
      resolveIsDarkSurface('system', true), resolveIsDarkSurface('system', false), resolveIsDarkSurface('neon', true), resolveIsDarkSurface(null, true), resolveIsDarkSurface(undefined, false)];
    const want = [true, true, true, false, true, false, false, false, false];
    // The V9.8 flag (non-exported) is what resolveThemeStyles branches on: the Light look has a white card, the Dark look a gray one.
    const v98Dark = (theme: string, sys: boolean) => e2Styles(theme, sys).card === 'bg-gray-800';
    const agrees = (['dark', 'light', 'system'] as const).every(t => [false, true].every(sys => resolveIsDarkSurface(t, sys) === v98Dark(t, sys)));
    return (J(got) === J(want) && agrees) || J({ got, agrees });
  });
  check('v99ps_e42_accent_keys_on_every_theme', 'Every theme object defines every semantic accent key as real classes — and Dark keeps exactly the classes V9.8 hard-coded', () => {
    const missing: string[] = [];
    for (const theme of ['dark', 'light', 'retro', 'system']) for (const sys of [false, true]) {
      const s = e2Styles(theme, sys);
      for (const key of V99_THEME_ACCENT_KEYS) {
        const v = s[key];
        if (typeof v !== 'string' || !v.trim() || /undefined|null/.test(v)) missing.push(`${theme}/${sys}/${key}`);
        else if (key !== 'cardIdle' && key !== 'cardSelected' && !/^text-[a-z]+-\d{3}$/.test(v)) missing.push(`${theme}/${sys}/${key} is not one text class: ${v}`);
      }
    }
    const dark = e2Styles('dark', false);
    const v98Dark = { cardIdle: 'bg-gray-700/50 border-2 border-gray-600 hover:border-gray-500 hover:bg-gray-700/70', cardSelected: 'bg-gradient-to-br from-blue-600/30 to-purple-600/30 border-2 border-blue-400 shadow-lg shadow-blue-500/20',
      moneyPositive: 'text-green-400', moneyNegative: 'text-red-400', warningText: 'text-amber-300', successText: 'text-green-400', infoText: 'text-blue-400', statMoney: 'text-green-500', statInfo: 'text-blue-500' };
    const moved = V99_THEME_ACCENT_KEYS.filter(k => dark[k] !== v98Dark[k]);
    const light = e2Styles('light', false);
    const lightCards = light.cardIdle === 'bg-white/50 border-2 border-gray-200 hover:border-gray-300 hover:bg-white/80' && light.cardSelected === 'bg-gradient-to-br from-blue-100 to-purple-100 border-2 border-blue-500 shadow-lg shadow-blue-300/50';
    const systemFollows = J(e2Styles('system', true)) === J(e2Styles('dark', false)) && J(e2Styles('system', false)) === J(e2Styles('light', true));
    return (missing.length === 0 && moved.length === 0 && lightCards && systemFollows) || J({ missing: missing.slice(0, 5), moved, lightCards, systemFollows });
  });
  check('v99ps_e43_no_made_up_colour_steps', 'No theme value uses a colour step Tailwind does not have (Retro used amber-850, which paints nothing)', () => {
    const steps = new Set(['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950']);
    const bad: string[] = [];
    for (const theme of ['dark', 'light', 'retro']) {
      for (const [key, value] of Object.entries(e2Styles(theme, theme === 'dark'))) {
        for (const m of String(value).matchAll(/(?:^|[\s:])(?:bg|text|border|ring|from|to|via|shadow|accent|placeholder)-(amber|emerald|rose|sky|yellow|green|red|blue|purple|pink|slate)-(\d+)/g)) {
          if (!steps.has(m[2])) bad.push(`${theme}.${key}: ${m[1]}-${m[2]}`);
        }
      }
    }
    return bad.length === 0 || bad.slice(0, 6).join(', ');
  });
  check('v99ps_e44_wcag_contrast_ratio', 'wcagContrastRatio: 21 for black on white, 1 for identical colours, symmetric, short hex accepted, unreadable input reads as no contrast', () => {
    const got = [wcagContrastRatio('#000', '#fff'), wcagContrastRatio('#ffffff', '#000000'), wcagContrastRatio('#fff', '#ffffff'), wcagContrastRatio('#777777', '#ffffff'), wcagContrastRatio('#ffffff', '#777777'),
      wcagContrastRatio('fcd34d', '#ffffff'), wcagContrastRatio('not a colour', '#ffffff'), wcagContrastRatio('#b45309', '#ffffff')];
    const want = [21, 21, 1, 4.48, 4.48, 1.44, 1, 5.02];
    const blend = [v99BlendHex('#000000', '#ffffff', 0.5), v99BlendHex('#451a03', '#73320e', 0), v99BlendHex('#451a03', '#73320e', 1), v99BlendHex('junk', '#123456', 0.5), v99BlendHex('#ffffff', '#000000', 9)];
    const wantBlend = ['#808080', '#73320e', '#451a03', '#123456', '#ffffff'];
    const parsed = [v99TailwindColor('text-xs mt-2 text-amber-300/80 hover:text-white', 'text'), v99TailwindColor('bg-gradient-to-br from-blue-100 to-purple-100', 'bg'), v99TailwindColor('bg-white/50 border-2', 'bg'), v99TailwindColor('text-chartreuse-500', 'text')];
    const wantParsed = [{ hex: '#fcd34d', alpha: 0.8 }, null, { hex: '#ffffff', alpha: 0.5 }, null];
    return (J(got) === J(want) && J(blend) === J(wantBlend) && J(parsed) === J(wantParsed)) || J({ got, blend, parsed });
  });
  check('v99ps_e45_theme_pairs_readable', 'Every declared text / background pair of the three themes reaches its contrast minimum (menu character cards and accent texts)', () => {
    const pairs = v99ThemeContrastPairs();
    const weak = pairs.map(p => ({ ...p, ratio: wcagContrastRatio(p.fg, p.bg) })).filter(p => p.ratio < p.min).map(p => `${p.theme}: ${p.what} ${p.ratio} < ${p.min} (${p.fg} on ${p.bg})`);
    const themes = new Set(pairs.map(p => p.theme));
    const strict = pairs.filter(p => p.min >= 4.5).length;
    return (weak.length === 0 && themes.size === 3 && pairs.length >= 39 && strict >= pairs.length - 6) || J({ weak: weak.slice(0, 6), themes: [...themes], n: pairs.length, strict });
  });
  check('v99ps_e46_the_v98_looks_fail_the_same_measure', 'The measure is not vacuous: V9.8\'s Retro menu cards and its pale accents on Light\'s white fail it; the V9.9 ones pass', () => {
    const retro = e2Styles('retro', false);
    const light = e2Styles('light', false);
    const retroMenuCard = v99SurfaceColors(retro.menuCard, V99_THEME_BASE_SURFACES.retro.menuPage)[0];
    const hex = (cls: string) => v99TailwindColor(cls, 'text')?.hex || '#000000';
    // V9.8: Retro fell into the light branch — a white/50 idle card and a blue-100 selected card under amber-100 text.
    const v98Idle = v99SurfaceColors('bg-white/50 border-2 border-gray-200', retroMenuCard)[0];
    const v98Name = wcagContrastRatio(hex(retro.text), v98Idle);
    const v98Selected = wcagContrastRatio(hex(retro.text), V99_TAILWIND_HEX['blue-100']);
    const v99Idle = wcagContrastRatio(hex(retro.text), v99SurfaceColors(retro.cardIdle, retroMenuCard)[0]);
    const v99Selected = wcagContrastRatio(hex(retro.text), v99SurfaceColors(retro.cardSelected, retroMenuCard)[0]);
    // V9.8: Light showed the dark themes' accents on white.
    const v98Warning = wcagContrastRatio(V99_TAILWIND_HEX['amber-300'], '#ffffff');
    const v98Success = wcagContrastRatio(V99_TAILWIND_HEX['green-400'], '#ffffff');
    const v99Warning = wcagContrastRatio(hex(light.warningText), '#ffffff');
    const v99Success = wcagContrastRatio(hex(light.successText), '#ffffff');
    const ok = v98Name < 3 && v98Selected < 1.5 && v99Idle >= 7 && v99Selected >= 7 && v98Warning < 2 && v98Success < 2 && v99Warning >= 4.5 && v99Success >= 4.5;
    return ok || J({ v98Name, v98Selected, v99Idle, v99Selected, v98Warning, v98Success, v99Warning, v99Success });
  });
  check('v99ps_e47_settings_screen_classes', 'Simple settings and the settings window chrome: Dark and Light keep V9.8\'s classes, Retro gets amber ones (no white or slate box under cream text)', () => {
    const simple = [v99SimpleSettingsClasses(true, false), v99SimpleSettingsClasses(false, false)];
    const wantSimple = [{ box: 'border-slate-700 bg-slate-950/60', select: 'bg-slate-800' }, { box: 'border-slate-200 bg-slate-50', select: 'bg-white border' }];
    const shellDark = v99SettingsShellClasses(true, false);
    const shellLight = v99SettingsShellClasses(false, false);
    const v98 = shellDark.switcher === 'bg-slate-900 border-slate-700' && shellDark.tabIdle === 'text-slate-300 hover:text-white hover:bg-slate-800' && shellDark.close === 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white'
      && shellDark.note === 'border-slate-700 text-slate-400 bg-slate-950/40' && shellLight.switcher === 'bg-slate-100 border-slate-200' && shellLight.tabIdle === 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
      && shellLight.close === 'bg-slate-200 hover:bg-slate-300 text-slate-700 hover:text-slate-900' && shellLight.note === 'border-slate-200 text-slate-600 bg-slate-50';
    // Retro wins over the flag: the shell passes isDark=true for it, an older caller might still pass false.
    const retroAll = [...Object.values(v99SimpleSettingsClasses(true, true)), ...Object.values(v99SimpleSettingsClasses(false, true)), ...Object.values(v99SettingsShellClasses(true, true)), ...Object.values(v99SettingsShellClasses(false, true))];
    const retroOk = retroAll.every(c => /amber/.test(c) && !/slate|white|gray/.test(c));
    const retroBox = v99SurfaceColors(v99SimpleSettingsClasses(true, true).box, '#78350f')[0];
    const retroText = wcagContrastRatio(V99_TAILWIND_HEX['amber-100'], retroBox);
    return (J(simple) === J(wantSimple) && v98 && retroOk && retroText >= 7) || J({ simple, v98, retroOk, retroText });
  });

  check('v99ps_e61_accent_keeps_dark_exact', 'v99ThemeAccent: Dark (and a theme sharing Dark\'s accent) keeps the exact class V9.8 used at that spot; Light gets its readable accent', () => {
    const dark = e2Styles('dark', false);
    const light = e2Styles('light', false);
    const retro = e2Styles('retro', false);
    const tableMatches = (Object.keys(V99_DARK_ACCENT_TEXT) as Array<keyof typeof V99_DARK_ACCENT_TEXT>).every(k => dark[k] === V99_DARK_ACCENT_TEXT[k]);
    const got = [v99ThemeAccent(dark, 'warningText', 'text-yellow-400'), v99ThemeAccent(light, 'warningText', 'text-yellow-400'), v99ThemeAccent(retro, 'warningText', 'text-yellow-400'),
      v99ThemeAccent(dark, 'infoText', 'text-purple-400'), v99ThemeAccent(light, 'infoText', 'text-purple-400'), v99ThemeAccent(retro, 'infoText', 'text-purple-400'),
      v99ThemeAccent(retro, 'moneyNegative', 'text-red-400'), v99ThemeAccent({}, 'successText', 'text-green-400'), v99ThemeAccent(null, 'successText', 'text-green-400')];
    const want = ['text-yellow-400', 'text-amber-700', 'text-yellow-400', 'text-purple-400', 'text-blue-700', 'text-sky-300', 'text-rose-300', 'text-green-400', 'text-green-400'];
    return (tableMatches && J(got) === J(want)) || J({ tableMatches, got });
  });

  // b5-02 — one number format whatever the browser's language
  /** Runs fn on a host whose bare number formatting is German-style (1.234.567,5), like a de-DE browser. Restored afterwards. */
  const e2WithGermanHost = <T,>(fn: () => T): T => {
    const proto = Number.prototype as unknown as { toLocaleString: (this: number, ...args: unknown[]) => string };
    const original = proto.toLocaleString;
    proto.toLocaleString = function (this: number, ...args: unknown[]): string {
      if (args.length > 0 && args[0] !== undefined) return original.apply(this, args);
      return original.call(this, 'en-US').replace(/[.,]/g, c => (c === ',' ? '.' : ','));
    };
    try { return fn(); } finally { proto.toLocaleString = original; }
  };
  check('v99ps_e48_game_number_format_is_fixed', 'formatGameNumber and fmtMoney give the same text on a German-formatting host as on an English one', () => {
    const emulationWorks = e2WithGermanHost(() => (1234567.5).toLocaleString()) === '1.234.567,5' && (1234567.5).toLocaleString('en-US') === '1,234,567.5';
    const table: Array<[number, string]> = [[0, '0'], [999, '999'], [1000, '1,000'], [1234567, '1,234,567'], [-1250, '-1,250'], [12.5, '12.5'], [NaN, '0'], [Infinity, '0']];
    const plain = table.filter(([n, want]) => formatGameNumber(n) !== want).map(([n]) => `${n}→${formatGameNumber(n)}`);
    const german = e2WithGermanHost(() => table.filter(([n, want]) => formatGameNumber(n) !== want).map(([n]) => `${n}→${formatGameNumber(n)}`));
    const money = e2WithGermanHost(() => [fmtMoney(1234567), fmtMoney(-1250), formatMoneyDelta(12500), fmtMoneyCompact(15000)]);
    const moneyOk = J(money) === J(['$1,234,567', '-$1,250', '+$12,500', '$15K']);
    return (emulationWorks && plain.length === 0 && german.length === 0 && moneyOk && V99_GAME_NUMBER_LOCALE === 'en-AU') || J({ emulationWorks, plain, german, money });
  });
  check('v99ps_e49_assistant_answers_money_on_a_german_host', 'Game Intelligence answers "How much money do I have?" on a German-formatting host (V9.8: "not enough information" for $6,000 and $12,500)', () => {
    const ask = (money: number) => runGameIntelligenceCore('How much money do I have?', createGIFixtureWorld({ money }).world, createGIConversationContext()).answer.lines.join(' ');
    const english = [ask(6000), ask(12500), ask(1850)];
    const german = e2WithGermanHost(() => [ask(6000), ask(12500), ask(1850)]);
    const ok = J(german) === J(english) && german[0].includes('$6,000') && german[1].includes('$12,500') && german[2].includes('$1,850') && german.every(a => !/enough information/i.test(a) && !/\d\.\d{3}\b/.test(a));
    return ok || J({ english, german });
  });
  check('v99ps_e50_win_condition_figures_on_a_german_host', 'Win-condition figures read the same on a German-formatting host (every metric profile)', () => {
    const render = () => (Object.keys(WIN_METRIC_PROFILES) as WinMetric[]).map(k => `${k}:${WIN_METRIC_PROFILES[k].formatValue(1234567)}`);
    const english = render();
    const german = e2WithGermanHost(render);
    const dotted = german.filter(s => /\d\.\d{3}/.test(s));
    return (J(english) === J(german) && dotted.length === 0 && german.some(s => s.includes('$1,234,567'))) || J({ dotted, sample: german.slice(0, 3) });
  });
  const e2ComponentSource = String(AustraliaGame);
  const e2SourceReadable = /\bgameSettings\b/.test(e2ComponentSource) && /addNotification/.test(e2ComponentSource); // false in a minified build: names are gone
  check('v99ps_e51_no_host_locale_numbers_in_the_play_screen', 'The main component formats no number through the browser\'s language: every bare .toLocaleString() left is a date', () => {
    if (!e2SourceReadable) return v101SkipSourceScan('v99ps_e51'); // V10.1 (SECTION 20BK): reported as skipped, not silently green
    const bare: string[] = [];
    for (const m of e2ComponentSource.matchAll(/\.toLocaleString\(\)/g)) {
      const before = e2ComponentSource.slice(Math.max(0, (m.index || 0) - 60), m.index || 0);
      if (!/new Date\([^()]*\)$/.test(before)) bare.push(before.slice(-40));
    }
    const pinned = (e2ComponentSource.match(/\.toLocaleString\(['"]en-AU['"]\)/g) || []).length;
    return (bare.length === 0 && pinned >= 90) || J({ bare: bare.slice(0, 4), pinned }); // V12.0: 90 instead of 100, because two tabs of the activity ledger no longer print a dozen made-up figures
  });

  // c4-12 — one money format
  check('v99ps_e52_money_format_adopted', 'The play screen writes money through fmtMoney: the menu cards, travel, challenge, purchase and deposit messages no longer print raw numbers', () => {
    if (!e2SourceReadable) return v101SkipSourceScan('v99ps_e52'); // V10.1 (SECTION 20BK): reported as skipped, not silently green
    // Patterns, not literal snippets: the bundler may rename a local (targetName → targetName2).
    const raw = [/Traveled to \$\{\w+\} for \$\$\{/, /Highest challenge reward: \$\$\{/, /Lost your \$\$\{/, /Wager \$\$\{/, /Pay \$\$\{\w+\} to continue/, /completed! Won \$\$\{/]
      .filter(re => re.test(e2ComponentSource)).map(String);
    const uses = e2ComponentSource.split('fmtMoney(').length - 1;
    const formatted = [/Traveled to \$\{\w+\} for \$\{fmtMoney\(/, /Pay \$\{fmtMoney\(\w+\)\} to continue/, /Wager \$\{fmtMoney\(/, /completed! Won \$\{fmtMoney\(/].filter(re => !re.test(e2ComponentSource)).map(String);
    return (raw.length === 0 && formatted.length === 0 && uses >= 150) || J({ raw, formatted, uses });
  });

  // c1-12 / c2-06 — settings nothing reads
  check('v99ps_e53_inert_settings_are_real_and_kept', 'Every "no effect" setting is a real setting that still loads and saves its value; settings that do something are not marked', () => {
    const defaults = DEFAULT_GAME_SETTINGS as unknown as Record<string, unknown>;
    const keys = V99_INERT_SETTINGS.map(s => String(s.key));
    const unknown = keys.filter(k => !(k in defaults));
    const dupes = keys.filter((k, i) => keys.indexOf(k) !== i);
    const noReason = V99_INERT_SETTINGS.filter(s => s.reason.trim().length < 20).map(s => String(s.key));
    // The sanitizer keeps a non-default value of each one (nothing was removed or forced).
    const flipped: Record<string, unknown> = {};
    for (const k of keys) flipped[k] = typeof defaults[k] === 'boolean' ? !defaults[k] : typeof defaults[k] === 'number' ? Number(defaults[k]) + 1 : defaults[k];
    const kept = sanitizeGameSettings({ ...DEFAULT_GAME_SETTINGS, ...flipped }) as unknown as Record<string, unknown>;
    const lost = keys.filter(k => kept[k] !== flipped[k]);
    const live = ['totalDays', 'actionLimitsEnabled', 'campaignModeEnabled', 'fogOfWarEnabled', 'matchRecoveryEnabled', '', 'nope'].filter(k => v99InertSettingReason(k) !== null);
    const ok = unknown.length === 0 && dupes.length === 0 && noReason.length === 0 && lost.length === 0 && live.length === 0 && keys.length === 8
      && v99InertSettingReason(null) === null && v99InertSettingReason('nationalEventsEnabled') !== null && V99_NO_EFFECT_LABEL === 'No effect in this version';
    return ok || J({ unknown, dupes, noReason, lost, live, n: keys.length });
  });
  check('v99ps_e54_inert_list_not_stale', 'The "no effect" list is not stale: the main component still touches each of those settings only in its own control and reset line', () => {
    if (!e2SourceReadable) return v101SkipSourceScan('v99ps_e54'); // V10.1 (SECTION 20BK): reported as skipped, not silently green
    // Occurrences of `.key` in the component today (the control's own reads and writes, the group reset). More than this means
    // somebody wired the setting up — then it must leave V99_INERT_SETTINGS.
    const ceiling: Record<string, number> = { scenarioEngineV73Enabled: 0, customScenarioBuilderEnabled: 0, nationalEventsEnabled: 0, aiPersistentAivsAiEnabled: 4, priorityTransparencyEnabled: 4,
      decisionTransparencyExplanationDepth: 2, projectedOutcomeEnabled: 4, governanceVetoUsesPerMatch: 1 };
    const over: string[] = [];
    for (const s of V99_INERT_SETTINGS) {
      const key = String(s.key);
      const n = (e2ComponentSource.match(new RegExp(`\\.${key}\\b`, 'g')) || []).length;
      if (!(key in ceiling) || n > ceiling[key]) over.push(`${key}: ${n}`);
    }
    return over.length === 0 || over.join(', ');
  });

  // c2-07 — a reset asks first and says how much it changes
  check('v99ps_e55_reset_preview_counts_without_writing', 'Previewing a reset reports exactly the settings it would change and writes nothing (function, key and object writes; several in a row)', () => {
    const current: GameSettingsState = { ...DEFAULT_GAME_SETTINGS, totalDays: 55, sabotageEnabled: !DEFAULT_GAME_SETTINGS.sabotageEnabled, overrideCost: DEFAULT_GAME_SETTINGS.overrideCost + 100 };
    const snapshot = J(current);
    const outsideBefore = v99SettingsPreviewCapture('totalDays', 1);
    let insideActive = false;
    let captured: boolean[] = [];
    const changed = v99PreviewSettingsReset(current, () => {
      insideActive = v99SettingsPreviewActive();
      captured = [
        v99SettingsPreviewCapture(prev => ({ ...prev, totalDays: DEFAULT_GAME_SETTINGS.totalDays, playerActionsPerDay: prev.playerActionsPerDay }), undefined),
        v99SettingsPreviewCapture('sabotageEnabled', DEFAULT_GAME_SETTINGS.sabotageEnabled),
        v99SettingsPreviewCapture({ overrideCost: DEFAULT_GAME_SETTINGS.overrideCost, maxActionsPerTurn: DEFAULT_GAME_SETTINGS.maxActionsPerTurn }, undefined),
      ];
    });
    const nothing = v99PreviewSettingsReset(DEFAULT_GAME_SETTINGS, () => { v99SettingsPreviewCapture(prev => ({ ...prev, totalDays: DEFAULT_GAME_SETTINGS.totalDays }), undefined); });
    const ok = outsideBefore === false && insideActive && J(captured) === J([true, true, true]) && J([...(changed || [])].sort()) === J(['overrideCost', 'sabotageEnabled', 'totalDays'])
      && J(current) === snapshot && !v99SettingsPreviewActive() && J(nothing) === '[]';
    return ok || J({ outsideBefore, insideActive, captured, changed, same: J(current) === snapshot, active: v99SettingsPreviewActive(), nothing });
  });
  check('v99ps_e56_reset_preview_is_safe', 'A preview never nests, never stays installed after a handler throws, and compares nested settings by value', () => {
    const base: GameSettingsState = { ...DEFAULT_GAME_SETTINGS };
    let nested: string[] | null = [];
    const outer = v99PreviewSettingsReset(base, () => { nested = v99PreviewSettingsReset(base, () => undefined); });
    const thrown = v99PreviewSettingsReset(base, () => { throw new Error('boom'); });
    const afterThrow = v99SettingsPreviewActive();
    // A reset that rebuilds a nested object with the same contents changes nothing; one that changes a leaf changes one setting.
    const sameNested = v99PreviewSettingsReset(base, () => { v99SettingsPreviewCapture(prev => ({ ...prev, manualPriorityWeights: JSON.parse(JSON.stringify(prev.manualPriorityWeights)) }), undefined); });
    const withPrivate = { ...base, _internal: 1 } as unknown as GameSettingsState;
    const privateIgnored = v99ChangedSettingKeys(base, withPrivate);
    const leaf = v99ChangedSettingKeys(base, { ...base, manualPriorityWeights: { ...base.manualPriorityWeights, v99Probe: 1 } as unknown as GameSettingsState['manualPriorityWeights'] });
    const ok = nested === null && J(outer) === '[]' && thrown === null && afterThrow === false && J(sameNested) === '[]' && privateIgnored.length === 0 && J(leaf) === J(['manualPriorityWeights']);
    return ok || J({ nested, outer, thrown, afterThrow, sameNested, privateIgnored, leaf });
  });
  check('v99ps_e57_reset_question_text', 'The reset question names the number of settings, says the button covers a group, and mentions the running match only during one', () => {
    const one = v99ResetConfirmMessage(1, false);
    const many = v99ResetConfirmMessage(234, true);
    const unknownCount = v99ResetConfirmMessage(null, false);
    const ok = one.startsWith('This puts 1 setting back to its default.') && !/match you are playing/.test(one) && many.startsWith('This puts 234 settings back to their defaults.') && /match you are playing/.test(many)
      && unknownCount.startsWith('This puts a whole group of settings back to their defaults.') && [one, many, unknownCount].every(m => /every setting of the group it names/.test(m) && m.endsWith('It cannot be undone.'))
      && v99ResetConfirmTitle('Reset Team Mode Settings') === 'Reset Team Mode Settings?' && v99ResetConfirmTitle('Reset Auto Mode?? ') === 'Reset Auto Mode?' && v99ResetConfirmTitle('') === 'Reset settings?';
    return ok || J({ one, many, unknownCount });
  });
  check('v99ps_e58_reset_handlers_are_wrapped', 'Wrapping a reset registry keeps every label and routes every button through the asking wrapper (the original runs only when the wrapper says so)', () => {
    const ran: string[] = [];
    const asked: string[] = [];
    const registry: Record<string, { label: string; fn: () => void }> = { a: { label: 'Reset A', fn: () => { ran.push('a'); } }, b: { label: 'Reset B', fn: () => { ran.push('b'); } } };
    v99WrapResetHandlers(registry, (label, fn) => () => { asked.push(label); if (label === 'Reset B') fn(); });
    registry.a.fn(); registry.b.fn();
    return (J(asked) === J(['Reset A', 'Reset B']) && J(ran) === J(['b']) && registry.a.label === 'Reset A' && registry.b.label === 'Reset B' && V99_RESET_NOTHING_TO_DO.startsWith('Nothing to reset')) || J({ asked, ran });
  });

  // "Don't ask me again" can be taken back
  check('v99ps_e59_ask_me_again', 'The "Ask me again" row lists exactly the silenced questions and restoring the defaults silences none', () => {
    const none = v99SilencedConfirmations({ ...DEFAULT_DONT_ASK });
    const some = v99SilencedConfirmations({ travel: true, sell: false, challenge: true, endDay: false });
    const all = v99SilencedConfirmations({ endDay: true, challenge: true, sell: true, travel: true });
    const loose = v99SilencedConfirmations({ travel: 1 as unknown as boolean, emergencyLoan: true, sell: true });
    const texts = [v99AskAgainSummary(none), v99AskAgainSummary(['sell']), v99AskAgainSummary(some), v99AskAgainSummary(all)];
    const ok = none.length === 0 && J(some) === J(['travel', 'challenge']) && J(all) === J(['travel', 'sell', 'challenge', 'endDay']) && J(loose) === J(['sell']) && v99SilencedConfirmations(null).length === 0
      && texts[0].startsWith('The game asks before') && texts[1] === 'You ticked "Don\'t ask me again" for selling.' && texts[2] === 'You ticked "Don\'t ask me again" for travelling and taking a challenge.'
      && texts[3] === 'You ticked "Don\'t ask me again" for travelling, selling, taking a challenge and ending a turn with actions left.'
      && all.every(t => shouldSkipConfirmation(t, { travel: true, sell: true, challenge: true, endDay: true })) && all.every(t => !shouldSkipConfirmation(t, { ...DEFAULT_DONT_ASK }));
    return ok || J({ none, some, all, loose, texts });
  });

  // Wording: Random mode is fully seeded since V9.9 (a new seed per match)
  check('v99ps_e60_world_rng_wording', 'The settings texts no longer call Random mode "unseeded": registry description, Settings Intelligence meaning and the replay conflict rule', () => {
    const registry = SMART_CONTROLLABLE_SETTINGS_REGISTRY.find(d => d.key === 'worldRngMode');
    const meta = SETTINGS_INTELLIGENCE_METADATA.find(m => m.key === 'worldRngMode');
    const conflict = inspectSettingsDependencies({ ...DEFAULT_GAME_SETTINGS, worldRngMode: 'random', aiReplayRecordingEnabled: true }).conflicts.find(c => c.settingA === 'worldRngMode');
    const texts = [registry?.description || '', meta?.playerMeaning || '', JSON.stringify(meta?.levels || {}), conflict?.description || ''];
    const stale = texts.filter(t => /unseeded|Math\.random/i.test(t));
    const ok = texts.every(t => t.length > 10) && stale.length === 0 && /new seed/i.test(texts[0]) && /seed/i.test(texts[1]) && /seed/i.test(texts[3])
      // the rule itself is untouched: same pair, same automatic fix
      && conflict?.settingB === 'aiReplayRecordingEnabled' && J(conflict?.autoFixSettings) === J({ worldRngMode: 'deterministic' });
    return ok || J({ texts, stale });
  });

  // ---- Package W4B1 (leftovers 5 and 6) --------------------------------------------------------------------------------
  check('v99ps_x01_standing_detail_line', 'The small print under the match standing names the rival without a stray "$" and writes every amount the same way', () => {
    const line = v99StandingDetailLine({ cash: 1234, netWorth: 15600.4, rivalName: 'Scientist AI', rivalCash: 1100, rivalNetWorth: 0 });
    return (line === 'Cash $1,234 • Net Worth $15,600 | Scientist AI Cash $1,100 • Net Worth $0' && !line.includes('$Scientist')) || line;
  });
  check('v99ps_x02_toast_lane_clear_of_the_replay_studio', 'With the Replay Studio open — in a match, on the main menu or on the end screen — the toast lane takes its place over a window, clear of the Close button; otherwise nothing changes', () => {
    const open = [v99ToastLaneWindowOpen(false, true), v99ToastLaneWindowOpen(true, false), v99ToastLaneWindowOpen(true, true), v99ToastLaneWindowOpen(false, false)];
    // in PLAY the lane's own class steps aside for a window, so the caller's "window open" position applies
    const inPlay = [v99ToastLaneClass('top-right', true, v99ToastLaneWindowOpen(false, true), false, false), v99ToastLaneClass('top-right', true, v99ToastLaneWindowOpen(false, false), false, false)];
    return (open.join() === 'true,true,true,false' && inPlay[0] === null && typeof inPlay[1] === 'string') || J({ open, inPlay });
  });

  // ---- Package W4B1 (leftover 13) --------------------------------------------------------------------------------------
  check('v99ps_x03_end_turn_chip_only_when_needed', 'In the default layout a small End Turn chip is drawn only while the player can end the turn and no End Turn button is on screen; a button counts as on screen when at least half of it is inside the window', () => {
    const shown = [
      v99EndTurnChipShown({ classicLayout: false, canEndTurn: true, endTurnInView: false }), v99EndTurnChipShown({ classicLayout: false, canEndTurn: true, endTurnInView: true }),
      v99EndTurnChipShown({ classicLayout: false, canEndTurn: false, endTurnInView: false }), v99EndTurnChipShown({ classicLayout: true, canEndTurn: true, endTurnInView: false })
    ];
    const box = (top: number, left: number = 100): { top: number; bottom: number; left: number; right: number } => ({ top, bottom: top + 40, left, right: left + 120 });
    const seen = [
      v99BoxInView(box(10), 1280, 720), v99BoxInView(box(-19), 1280, 720), v99BoxInView(box(-21), 1280, 720), v99BoxInView(box(-400), 1280, 720), v99BoxInView(box(699), 1280, 720), v99BoxInView(box(701), 1280, 720),
      v99BoxInView(box(900), 1280, 720), v99BoxInView(box(10, 330), 390, 844), v99BoxInView(box(10, 340), 390, 844), v99BoxInView({ top: 10, bottom: 10, left: 0, right: 0 }, 390, 844), v99BoxInView(box(10), 0, 0)
    ];
    const buttons = V99_END_TURN_BUTTON_SELECTOR.split(',').map(s => s.trim());
    return (shown.join() === 'true,false,false,false' && seen.join() === 'true,true,false,false,true,false,false,true,false,false,false'
      && buttons.length === 3 && buttons[0].includes('v9-header-end-turn') && buttons[1].includes(V99_TURN_ROW_SELECTOR) && buttons[1].includes('end_turn') && buttons[2].includes('endTurn') && !V99_END_TURN_BUTTON_SELECTOR.includes('v99-end-turn-chip'))
      || J({ shown, seen, buttons });
  });
  check('v99ps_x04_end_turn_chip_markup', "The chip is one button in the bottom-right corner — under every window, never over the header or the advice — with the header button's words, the actions left beside it from 640 px, and it runs the handler it is given", () => {
    type Node = { type?: unknown; props?: Record<string, unknown> };
    const flat = (node: unknown): Node[] => {
      if (Array.isArray(node)) return node.flatMap(flat);
      if (!node || typeof node !== 'object') return [];
      const n = node as Node;
      return [n, ...flat(n.props ? n.props.children : null)];
    };
    const words = (node: unknown): string => (Array.isArray(node) ? node.map(words).join('') : typeof node === 'string' || typeof node === 'number' ? String(node) : node && typeof node === 'object' ? words((node as Node).props ? (node as Node).props!.children : '') : '');
    let pressed = 0;
    const theme = resolveThemeStyles('dark', true);
    const render = (emphasised: boolean, status: string | null, label: string) => flat(V99EndTurnChip({ theme, label, status, emphasised, onEndTurn: () => { pressed += 1; } }));
    const plain = render(false, '2 actions', v99EndTurnChipLabel(false, false)), spent = render(true, null, v99EndTurnChipLabel(false, true));
    const button = plain.find(n => n.type === 'button'), root = plain[0], status = plain.find(n => n.props && n.props['data-testid'] === 'v99-end-turn-chip-status');
    (button?.props?.onClick as (() => void) | undefined)?.();
    const cls = String(root.props ? root.props.className : '').split(' ');
    const labels = [v99EndTurnChipLabel(false, false), v99EndTurnChipLabel(false, true), v99EndTurnChipLabel(true, false), v99EndTurnChipLabel(true, true)];
    const spentButton = spent.find(n => n.type === 'button');
    return (pressed === 1 && button !== undefined && words(button) === '⏭ End Turn' && button.props?.['data-testid'] === 'v99-end-turn-chip-button' && root.props?.['data-testid'] === 'v99-end-turn-chip'
      && cls.includes('fixed') && cls.includes('bottom-3') && cls.includes('right-3') && cls.includes('z-40') && !cls.some(c => c.startsWith('top-') || c.startsWith('left-') || c === 'inset-0' || c === 'w-full')
      && status !== undefined && words(status) === 'Your turn · 2 actions' && String(status.props?.className).includes('hidden sm:inline')
      && spent.filter(n => n.props && n.props['data-testid'] === 'v99-end-turn-chip-status').length === 0 && spentButton !== undefined && words(spentButton) === '⏭ End Turn — no actions left' && String(spentButton.props?.className).includes(theme.button)
      && J(labels) === J(['⏭ End Turn', '⏭ End Turn — no actions left', '⏭ End Turn — finish match', '⏭ End Turn — finish match']))
      || J({ pressed, cls, labels, status: status ? words(status) : null, button: button ? words(button) : null });
  });
  // ---- W4A (final review) ----------------------------------------------------------------------------------------------
  check('v99ps_z01_confirm_takes_the_keyboard', 'f1-01: the End Turn question focuses its "yes" (Space, Space ends a turn), a payment its Cancel, an approval the card; Tab stays inside the dialog', () => {
    const focus = ['endDay', 'travel', 'sell', 'challenge', 'actionOverride', 'emergencyLoan', 'endTurnLiquidation', 'deletePersistentMemory', 'aiActionApprovalRequest', 'teamAiOverrideRequest', null].map(t => confirmationInitialFocus(t));
    const steps = [v99TrapFocusStep(3, -1, false), v99TrapFocusStep(3, -1, true), v99TrapFocusStep(3, 2, false), v99TrapFocusStep(3, 0, true), v99TrapFocusStep(3, 1, false), v99TrapFocusStep(3, 1, true), v99TrapFocusStep(0, -1, false)];
    // With the answer focused (by the dialog, not by a click) Space is left to the browser, which presses the button.
    const space = resolveShortcutAction({ key: ' ', ctrl: false, meta: false, alt: false, repeat: false, focusKind: 'activatable-keyboard', focusInOverlay: true, modalOpen: false, confirmOpen: true, openFlags: {} });
    const held = resolveShortcutAction({ key: ' ', ctrl: false, meta: false, alt: false, repeat: true, focusKind: 'none', modalOpen: false, confirmOpen: true, openFlags: {} });
    return (focus.join() === 'confirm,confirm,confirm,confirm,cancel,cancel,cancel,cancel,card,card,card' && J(steps) === J([0, 2, 0, 2, null, null, -1])
      && space.action === null && space.preventDefault === false && held.action === null && held.preventDefault === true && V99_CONFIRM_TITLE_ID.length > 0) || J({ focus, steps, space, held });
  });
  check('v99ps_z02_tutorial_finish_toast_stays', "f1-02: the guided match's closing notice stays in the lane until dismissed (it left after 10 s); the welcome notice still leaves by itself", () => {
    const finish = firstRunFinishNotice('deadline', { money: 1000, challengesWon: 0 }, '');
    const stays = resolveToastLifetime(note({ message: finish.message, type: finish.type }), 10, false);
    const skipped = resolveToastLifetime(note({ message: firstRunFinishNotice('skipped', { money: 0, challengesWon: 0 }, '').message }), 10, false);
    const welcome = resolveToastLifetime(note({ message: '🎓 Welcome! Your first match: Earn $2,000 and complete 3 challenges by day 7.' }), 10, false);
    return (stays.mode === 'sticky' && skipped.mode === 'sticky' && welcome.mode === 'hide' && v99ToastMustStay(note({ message: finish.message }))) || J({ stays, skipped, welcome });
  });
  check('v99ps_z03_classic_layout_has_no_pace_control', 'f2-01 / f1-08: the classic layout draws no rival-speed control on its pill (V9.8 had none); the default layout keeps it', () => {
    const base = { soloRival: true, isPlayerTurn: false, overBoard: false, pace: 'normal' as RivalTurnPace };
    const got = [rivalPaceControlShown(base), rivalPaceControlShown({ ...base, classicLayout: true }), rivalPaceControlShown({ ...base, classicLayout: false }), rivalPaceControlShown({ ...base, isPlayerTurn: true, pace: 'instant', classicLayout: true }),
      rivalPaceControlShown({ ...base, isPlayerTurn: true, pace: 'instant' }), rivalPaceControlAloneShown({ ...base, docked: true })];
    return got.join() === 'true,false,true,false,true,true' || got.join();
  });
  check('v99ps_z04_copilot_pill_and_row_names', "F4-05 / f1-11 / f1-13: the docked pill says CO-PILOT'S TURN while the Co-Pilot plays; the row is named for whose turn it is; the row's End Turn shows only while the header's is off screen", () => {
    const pill = [v99CoPilotPillText(true, false, true), v99CoPilotPillText(true, true, true), v99CoPilotPillText(false, false, true), v99CoPilotPillText(true, false, false)];
    return (pill[0] !== null && pill[0].title === "CO-PILOT'S TURN" && pill[0].status === 'Playing for you' && pill[1] === null && pill[2] === null && pill[3] === null
      && v99TurnRowLabel(true) === 'Your turn and quick actions' && v99TurnRowLabel(false) === 'Turn status' && v99RowEndTurnShown(false) && !v99RowEndTurnShown(true)
      && v99HeaderEndTurnFullyInView() === false) || J(pill);
  });
  check('v99ps_z05_pickers_start_at_the_top', 'f1-09: opening the scenario / difficulty picker from a scrolled menu is a new screen (scroll to the top); staying on a screen is not', () => {
    const k = (mode: string, picker: boolean, epoch = 0): V99ScrollKey => ({ mode: v99ScrollScreenKey(mode, picker), epoch });
    const got = [shouldResetScrollOnTransition(k('menu', false), k('menu', true)), shouldResetScrollOnTransition(k('menu', true), k('menu', false)), shouldResetScrollOnTransition(k('menu', false), k('menu', false)), shouldResetScrollOnTransition(k('menu', true), k('game', false, 1))];
    return (got.join() === 'true,true,false,true' && v99ScrollScreenKey('game', false) === 'game') || got.join();
  });
  check('v99ps_z06_light_theme_surfaces', 'f1-04: on Light the debrief cards are opaque dark cards, pro / con lines and the docked YOUR TURN pill use colours that read; Dark and Retro keep V9.8\'s classes', () => {
    const light = v99ProConClasses({ moneyPositive: 'text-green-700' }), dark = v99ProConClasses({ moneyPositive: 'text-green-400' });
    // white on green-700 (#15803d) and gray-100 on slate-900 (#0f172a), measured with the suite's own contrast function
    const pill = wcagContrastRatio('#ffffff', '#15803d'), old = wcagContrastRatio('#ffffff', '#22c55e'), card = wcagContrastRatio('#f3f4f6', '#0f172a'), pro = wcagContrastRatio('#047857', '#ffffff'), con = wcagContrastRatio('#be123c', '#ffffff');
    return (v99DebriefCardClass(true) === 'bg-slate-900/60' && v99DebriefCardClass(false) === 'bg-slate-900 text-gray-100' && v99DebriefStripClass(true) === 'bg-black/20' && v99DebriefStripClass(false) === 'bg-slate-900 text-gray-100' && light.pro === 'text-emerald-700' && light.con === 'text-rose-700' && dark.pro === 'text-emerald-300' && dark.con === 'text-rose-300'
      && v99ProConClasses(null).pro === 'text-emerald-300' && v99RivalFigureClass({ moneyPositive: 'text-green-700' }) === 'text-pink-700' && v99RivalFigureClass({ moneyPositive: 'text-green-400' }) === 'text-pink-400' && v99RivalFigureClass(null) === 'text-pink-400' && v99YourTurnPillTone('bg-green-500', true, false) === 'bg-green-700' && v99YourTurnPillTone('bg-green-500', false, false) === 'bg-green-500' && v99YourTurnPillTone('bg-green-600', true, true) === 'bg-green-600'
      && pill >= 4.5 && old < 3 && card >= 7 && pro >= 4.5 && con >= 4.5) || J({ pill, old, card, pro, con });
  });
  check('v99ps_z07_toast_lane_below_blocks', 'The toast lane starts below the lowest block under the turn row, measured by the block\'s own place in the page (so it does not move when the row sticks and the page scrolls); with no block the row\'s own value stands', () => {
    const got = [v99ToastLaneTopWithBlocks(205, []), v99ToastLaneTopWithBlocks(205, [365]), v99ToastLaneTopWithBlocks(930, [365]), v99ToastLaneTopWithBlocks(205, [365, 451.2]), v99ToastLaneTopWithBlocks(205, [0, Number.NaN])];
    return (JSON.stringify(got) === JSON.stringify([205, 377, 377, 464, 205]) && V99_TOAST_LANE_BLOCK_SELECTOR.includes('v99-toast-lane-below') && V99_TOAST_LANE_BLOCK_SELECTOR.includes('v99-turn-digest')) || JSON.stringify(got);
  });
  return results;
}

