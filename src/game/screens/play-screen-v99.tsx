// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useRef, useState } from 'react';
import { useCallback } from '../core/use-callback';
import { CRAFTING_RECIPES, KEYBOARD_SHORTCUTS, RESOURCE_CATEGORIES } from '../data/regions-challenges-goods';
import {
  applyCommittedStayProgress, applySimpleLoanTick, applyTransitProgress, calculateActionPointOverrideCost, getActionPointCost, getRemainingActionPoints,
  getResourceMarketPrice, isActorInTransit, validateActionPointRequest,
} from '../data/types';
import { type GameSettingsState } from '../saves/save-load-replay';
import { settingsValuesEqual } from '../assistants/guardian';
import { calculateRegionalTariffRate } from '../assistants/command-center';
import { isCriticalNotification } from './shared-parts';
import { type V9Theme } from './play-experience';
import { v9NotificationClass } from '../advice/cohesion';
import { fmtMoney } from '../data/foundations-v99';
import { type V99AdviceActorView, v99ComputeSellPrice, v99IsRecord, v99MarketBuyActionCost, v99MarketBuyUnitPrice, type V99SellPriceInput } from '../advice/trustworthy-advice';
import { isFirstRunFinishNotice } from '../rival/match-flow';
import { isV101Match } from '../data/foundations-v101';
import { v101QuotePurchaseFromState, type V101StateQuoteOptions } from '../rules/pay-and-challenge-balance';
import { v101AdvertisedHotkey, type V101ExtraAccentKey } from './play-screen-v101';
import { V101_INERT_SETTINGS } from './settings-truth';
import { useV101FrameMeasure } from '../core/engine-integrity';
// </imports>
// ============================================================================
// SECTION 20AU: V9.9 PLAY SCREEN & RULES CORRECTNESS — TOASTS, LAYOUT, KEYS, PRICES
// ----------------------------------------------------------------------------
// Fixes to the play screen and to rules that were computed wrongly: routine toasts leave on their own
// (classicStickyToasts restores the V9.8 behaviour), the turn pill and quick-actions bar stop covering content
// (classicPlayScreenLayout restores the V9.8 layout), keyboard shortcuts do what they say, and prices and other
// rule values are the same wherever they are shown and charged. Helpers the fixes call live here; the fixes
// themselves are made in place and marked `// V9.9 (SECTION 20AU): …`.
// Wave 2 (Track E) added: E1 — rules that do what the screen says (crafted goods, action limits, challenge points,
// journeys); E2 — look and language (Retro and Light are readable, one number and money format on every machine,
// the settings hub says which switches do nothing and asks before a group reset).
// Suite v99ps (runV99PlayScreenRulesSelfTests).
// ============================================================================

// ---- D1: toasts — "kept in history" is not "stays on screen" ---------------------------------------------------------
// One list (`notifications`) feeds both the toast lane and the Notification History. In V9.8 `persistent` meant
// both "keep in history" and "never leave the lane", so day/weather/market chatter piled up over the header for
// the whole match. V9.9 separates the two: a routine persistent toast leaves the lane after a few seconds by
// getting `toastHidden: true` — it stays in state, in saves and in the History. Nothing is deleted that V9.8 kept.
// classicStickyToasts === true restores the V9.8 rules everywhere a `classicSticky` argument appears below.

/** The fields of a notification the toast rules read (the game's Notification satisfies it). */
export interface V99ToastLike {
  id?: string;
  type?: string;
  notificationType?: string;
  message?: string;
  title?: string;
  severity?: string;
  persistent?: boolean;
  toastHidden?: boolean;
  toastOverModal?: boolean;
  guardianRiskId?: string;
  guardianEvaluationId?: string;
}

export type V99ToastLifetimeMode = 'delete' | 'hide' | 'sticky';
/** What happens to a toast on its own: removed from the list, hidden from the lane (kept in history), or neither. */
export interface V99ToastLifetime { mode: V99ToastLifetimeMode; seconds: number }

/** A routine persistent toast is readable for at least this long before it leaves the lane. */
export const V99_PERSISTENT_TOAST_MIN_SECONDS = 8;

/**
 * True when a toast must stay on screen until the player dismisses it: Guardian / rescue / emergency notices,
 * anything waiting for the player's decision, and real errors. "Kept in history" alone is not a reason.
 */
export function v99ToastMustStay(n: V99ToastLike | null | undefined): boolean {
  if (!n) return false;
  if (isCriticalNotification(n)) return true;
  // Both of the player's forced-sale sentences (buildLiquidationNotice) stay: only the partial one mentions the
  // "bankruptcy line", so the full-sale one used to leave by itself — sometimes before it had been drawn at all.
  if (/^\W*Emergency liquidation\b/i.test(String(n.message || ''))) return true;
  if (isFirstRunFinishNotice(n.message)) return true; // W4A (f1-02): the tutorial's last word (how it went, what is switched off) is not a 10-second toast
  const cls = v9NotificationClass(n);
  return cls === 'decision_required' || cls === 'critical_warning';
}

/**
 * The lane's "critical" test (shown over modals, exempt from de-duplication). V9.8 treated every persistent
 * notification as critical; with classicSticky that is still the rule.
 */
export function v99ToastIsCritical(n: V99ToastLike | null | undefined, classicSticky: boolean): boolean {
  if (!n) return false;
  if (classicSticky && n.persistent === true) return true;
  return isCriticalNotification(n);
}

/**
 * True when the lane draws this toast while a window is open: the critical ones, and a persistent toast that was
 * raised while a window was open (`toastOverModal`). Such a toast is the answer to what the player just did in that
 * window ("Successfully crafted …", "Purchased …", "Sabotage used") — V9.8 showed it over the window because every
 * persistent toast was "critical"; without this it was held back until the window closed and then hidden at once.
 */
export function v99ToastShowsOverModal(n: V99ToastLike | null | undefined, classicSticky: boolean): boolean {
  if (!n) return false;
  return v99ToastIsCritical(n, classicSticky) || n.toastOverModal === true;
}

/** A toast that a window kept off screen is readable for up to this long once the window has closed. */
export const V99_DEFERRED_TOAST_GRACE_SECONDS = 4;

export type V99ToastTimerStep = 'wait' | 'grace' | 'hide' | 'delete';
export interface V99ToastTimerInput {
  /** The toast's own way of leaving ('sticky' toasts have no timer). */
  mode: 'delete' | 'hide';
  /** A blocking window is open right now. */
  modalActive: boolean;
  /** v99ToastShowsOverModal: the lane draws this toast over the window, so the window does not hold it back. */
  showsOverModal: boolean;
  /** The timer has already been held back by a window at least once. */
  deferred: boolean;
  /** The readable time after a window (see 'grace') has already been given once. */
  graceUsed: boolean;
}

/**
 * What a toast's timer does when it fires. 'wait' = a window is hiding the toast, look again in a second (V9.8).
 * 'grace' = the toast was held back by a window that has now closed: a routine persistent toast gets a few
 * readable seconds — once — instead of being hidden the moment it appears. 'hide' = leave the lane, stay in the
 * History. 'delete' = a short-lived toast is removed exactly as in V9.8 (classicStickyToasts only ever gets
 * 'wait' and 'delete', because with it no toast has mode 'hide').
 */
export function v99ToastTimerStep(input: V99ToastTimerInput): V99ToastTimerStep {
  if (input.modalActive && !input.showsOverModal) return 'wait';
  if (input.mode === 'hide') return input.deferred && !input.graceUsed ? 'grace' : 'hide';
  return 'delete';
}

/** Length of the 'grace' step: the toast's own seconds, at most V99_DEFERRED_TOAST_GRACE_SECONDS, at least one. */
export function v99DeferredToastGraceSeconds(lifetimeSeconds: number): number {
  const seconds = Number.isFinite(lifetimeSeconds) ? lifetimeSeconds : V99_DEFERRED_TOAST_GRACE_SECONDS;
  return Math.max(1, Math.min(seconds, V99_DEFERRED_TOAST_GRACE_SECONDS));
}

/**
 * How long a new toast lives. `dismissSeconds` is the player's auto-dismiss setting for the toast's type
 * (0 = "Never", which is always respected). Non-persistent toasts behave exactly as in V9.8.
 */
export function resolveToastLifetime(n: V99ToastLike | null | undefined, dismissSeconds: number | null | undefined, classicSticky: boolean): V99ToastLifetime {
  const seconds = typeof dismissSeconds === 'number' && Number.isFinite(dismissSeconds) ? dismissSeconds : 5;
  if (!n || seconds <= 0) return { mode: 'sticky', seconds: 0 };
  if (n.persistent !== true) return { mode: 'delete', seconds };
  if (classicSticky || v99ToastMustStay(n)) return { mode: 'sticky', seconds: 0 };
  return { mode: 'hide', seconds: Math.max(V99_PERSISTENT_TOAST_MIN_SECONDS, seconds) };
}

/** The lane never shows a toast that has already left it. Returns the same array when nothing is hidden. */
export function filterToastLane<T extends { toastHidden?: boolean }>(list: readonly T[]): readonly T[] {
  return list.some(n => n && n.toastHidden === true) ? list.filter(n => !(n && n.toastHidden === true)) : list;
}

/** Marks one notification as "left the lane" without removing it. Returns the same array when nothing changes. */
export function v99HideToast<T extends { id?: string; toastHidden?: boolean }>(list: T[], id: string): T[] {
  if (!list.some(n => n && n.id === id && n.toastHidden !== true)) return list;
  return list.map(n => (n && n.id === id && n.toastHidden !== true ? { ...n, toastHidden: true } : n));
}

/**
 * What the toast's ✕ does. A persistent toast is the History's record of that message, so closing it only hides
 * it (V9.8 erased it from the History). A short-lived toast was never going to be history: it is removed as before.
 */
export function v99ToastDismissMode(n: V99ToastLike | null | undefined, classicSticky: boolean): 'delete' | 'hide' {
  if (classicSticky || !n) return 'delete';
  return n.persistent === true ? 'hide' : 'delete';
}

/**
 * Notifications that come out of a save are history, not news: none of them is shown as a toast again
 * (V9.8 put the newest three back on screen for good). With classicSticky the list is returned untouched.
 */
export function v99MarkLoadedNotificationsAsHistory<T extends { toastHidden?: boolean }>(list: T[] | null | undefined, classicSticky: boolean): T[] {
  if (!Array.isArray(list)) return [];
  if (classicSticky) return list;
  return list.map(n => (n && n.toastHidden !== true ? { ...n, toastHidden: true } : n));
}

/** Day stamp carried from "Day N begins" to the notifications that follow it in the same day-advance. */
export interface V99NotificationDayCarry { day: number; closureDay: number }

/**
 * The day a new notification belongs to. The day-advance announces "Day N begins" (and then weather / market
 * lines) before the new day is committed, so the caller's own day is still N-1 — V9.8 stamped those toasts with
 * the previous day ("Info • Day 2 — Day 3 begins"). The announcement's own number wins, and it is carried to the
 * notifications that follow it until the caller's day catches up.
 */
export function resolveNotificationDay(message: string, closureDay: number, carry: V99NotificationDayCarry | null): { day: number; carry: V99NotificationDayCarry | null } {
  const base = Number.isFinite(closureDay) ? closureDay : 1;
  const m = /^Day (\d+) begins\b/.exec(String(message || ''));
  if (m) {
    const announced = Number(m[1]);
    if (Number.isFinite(announced) && announced === base + 1) return { day: announced, carry: { day: announced, closureDay: base } };
  }
  if (carry && carry.closureDay === base && carry.day === base + 1) return { day: carry.day, carry };
  return { day: base, carry: null };
}

/**
 * Where the lane sits. In PLAY the default top-* positions start below the match header row, so a toast can
 * never sit on the header's End Turn button; every other position, the modal-open position and the classic
 * behaviour are returned unchanged (null = keep the caller's V9.8 class).
 */
export function v99ToastLaneTopClass(position: string | null | undefined, inPlayLayer: boolean, modalOpen: boolean, classicSticky: boolean): string | null {
  if (classicSticky || modalOpen || !inPlayLayer) return null;
  const pos = position || 'top-right';
  if (pos === 'top-right') return 'top-36 right-4 z-[600]';
  if (pos === 'top-left') return 'top-36 left-4 z-[600]';
  if (pos === 'top-center') return 'top-36 left-1/2 transform -translate-x-1/2 z-[600]';
  return null;
}

// ---- D1: confirmations — money always asks ----------------------------------------------------------------------------
/** The only confirmation types "Don't ask me again" applies to (the four keys saved in DontAskAgainPrefs). */
export type V99DontAskType = 'travel' | 'sell' | 'challenge' | 'endDay';
export const CONFIRMATION_TYPES_WITH_DONT_ASK: readonly V99DontAskType[] = ['travel', 'sell', 'challenge', 'endDay'];

export function isDontAskConfirmationType(type: string | null | undefined): type is V99DontAskType {
  return type === 'travel' || type === 'sell' || type === 'challenge' || type === 'endDay';
}

/**
 * True when a confirmation may be answered "yes" without being shown. Only the four everyday questions qualify.
 * 'actionOverride' (pay to exceed the action limit), 'actionLimitNotice', 'emergencyLoan' and 'endTurnLiquidation'
 * never do: V9.8 opened the pay-to-override prompt as type 'endDay', so ticking the box on "End Turn?" made the
 * game charge $500 / $750 / $1,125 without asking.
 */
export function shouldSkipConfirmation(type: string | null | undefined, prefs: Readonly<Partial<Record<V99DontAskType, boolean>>> | null | undefined): boolean {
  if (!isDontAskConfirmationType(type)) return false;
  return prefs?.[type] === true;
}

/** Text of the Emergency Loan confirmation, built from the real loan numbers. */
export function buildEmergencyLoanConfirmMessage(loanAmount: number, interestRate: number): string {
  const perDay = Math.floor(loanAmount * interestRate);
  return `Borrow ${fmtMoney(loanAmount)} now. Interest is ${fmtMoney(perDay)} a day (${Math.round(interestRate * 100)}% of the loan) until you repay it; repaying costs ${fmtMoney(loanAmount + perDay)}.`;
}

// ---- D1: bankruptcy safety net — sell what is needed, not everything -----------------------------------------------------
export interface V99LiquidationResult { cash: number; remaining: string[]; soldCount: number }

/** Emergency liquidation pays this share of the market price. */
export const V99_LIQUIDATION_PRICE_SHARE = 0.75;

/**
 * Emergency liquidation. 'until_safe' sells the dearest goods first, one at a time, and stops as soon as
 * money + proceeds reaches the threshold (V9.8 dumped the whole inventory at 75% even when one item was enough).
 * 'all' is the V9.8 rule, still used by the team "recovery" tactic. Deterministic: ties are broken by resource
 * name, then by position; `remaining` keeps the inventory's order.
 */
export function v99LiquidateInventory(money: number, inventory: readonly string[] | null | undefined, prices: Readonly<Record<string, number>> | null | undefined, threshold: number, mode: 'until_safe' | 'all' = 'until_safe'): V99LiquidationResult {
  const items = Array.isArray(inventory) ? inventory : [];
  if (items.length === 0) return { cash: 0, remaining: [], soldCount: 0 };
  // Wave 2 (E1): goods without a live price (crafted goods, island resources) are valued at their own base price; only a
  // thing that is neither a resource nor a recipe output still counts as $100.
  const valueOf = (resource: string) => Math.floor(v99ResourceReferencePrice(resource, prices, 100) * V99_LIQUIDATION_PRICE_SHARE);
  if (mode === 'all') return { cash: items.reduce((sum, r) => sum + valueOf(r), 0), remaining: [], soldCount: items.length };
  const order = items.map((resource, index) => ({ resource, index, value: valueOf(resource) }))
    .sort((a, b) => b.value - a.value || (a.resource < b.resource ? -1 : a.resource > b.resource ? 1 : 0) || a.index - b.index);
  const start = Number.isFinite(money) ? money : 0;
  const sold = new Set<number>();
  let cash = 0;
  for (const item of order) {
    if (start + cash >= threshold) break;
    sold.add(item.index);
    cash += item.value;
  }
  return { cash, remaining: items.filter((_, index) => !sold.has(index)), soldCount: sold.size };
}

/** The player's liquidation toast: the V9.8 sentence when everything went, otherwise how much was kept. */
export function buildLiquidationNotice(cash: number, remainingCount: number): string {
  if (remainingCount <= 0) return `Emergency liquidation sold your inventory for ${fmtMoney(cash)} (75% value).`;
  return `Emergency liquidation sold part of your inventory for ${fmtMoney(cash)} (75% value) to get you back over the bankruptcy line. ${remainingCount} item${remainingCount === 1 ? '' : 's'} kept.`;
}

// ---- D1: End Turn asks about what is actually left ----------------------------------------------------------------------
export interface V99EndTurnPromptInput {
  /** Remaining action points; Infinity when action limits are off. */
  apLeft: number;
  unsoldCount: number;
  cash: number;
  inTransit: boolean;
  /** True for automation (Human Automation / team AI ending the human's turn): never ask. */
  skipConfirm: boolean;
  bankruptcyThreshold: number;
  /** What the end-of-day safety net would sell at today's prices (null when it would not run). */
  forcedSale: { soldCount: number; cash: number } | null;
  /** V9.9 (W3F1): this is the last day that is played — ending the turn finishes the match, and the question says so. Missing = false. */
  finalDay?: boolean;
  /**
   * Cash left once tonight's emergency-loan interest has been taken (v99CashAfterLoanInterest); missing = `cash`.
   * The safety net runs after the interest, so this is the amount it compares with the line.
   */
  cashAtDayEnd?: number;
}

/**
 * The cash the end-of-day safety net will see: today's cash minus tonight's emergency-loan interest ($125 per
 * $500 loan, never more than the cash in hand). Same arithmetic as the day advance (applySimpleLoanTick).
 */
export function v99CashAfterLoanInterest(money: number, loans: readonly unknown[] | null | undefined, rateMultiplier?: number): number {
  const cash = Number.isFinite(money) ? money : 0;
  if (!Array.isArray(loans) || loans.length === 0) return cash;
  return applySimpleLoanTick({ money: cash, loans: [...loans] }, rateMultiplier).money;
}
export interface V99EndTurnPrompt {
  kind: 'none' | 'unused_actions' | 'forced_sale';
  /** 'endDay' can be silenced with "Don't ask me again"; 'endTurnLiquidation' always asks. */
  type: 'endDay' | 'endTurnLiquidation' | null;
  title: string;
  message: string;
  confirmText: string;
}

const V99_NO_END_TURN_PROMPT: V99EndTurnPrompt = { kind: 'none', type: null, title: '', message: '', confirmText: '' };

/**
 * Which question, if any, End Turn asks. V9.8 asked "You have $1500. Sure you want to end your turn?" whenever
 * cash was above $1,000 with an action left, and nothing at all when a $1,000 start threw away three actions.
 * Now: (1) ending the day under the bankruptcy line with goods in hand warns about the forced sale — always;
 * (2) unused actions are named — can be silenced; (3) otherwise no question. Automation never gets a dialog.
 */
export function resolveEndTurnPrompt(input: V99EndTurnPromptInput): V99EndTurnPrompt {
  if (input.skipConfirm) return V99_NO_END_TURN_PROMPT;
  const finiteAp = Number.isFinite(input.apLeft) ? Math.max(0, Math.floor(input.apLeft)) : 0;
  const canStillAct = finiteAp > 0 && !input.inTransit;
  const finalDay = input.finalDay === true;
  const actionsText = `${finiteAp} action${finiteAp === 1 ? '' : 's'}`;
  // The safety net tests the cash that is left after tonight's loan interest, not the cash on screen now.
  const dayEndCash = typeof input.cashAtDayEnd === 'number' && Number.isFinite(input.cashAtDayEnd) ? Math.min(input.cashAtDayEnd, input.cash) : input.cash;
  if (dayEndCash < input.bankruptcyThreshold && input.unsoldCount > 0 && input.forcedSale && input.forcedSale.soldCount > 0) {
    const n = input.forcedSale.soldCount;
    const interest = input.cash - dayEndCash;
    const lead = interest > 0
      ? `You have ${fmtMoney(input.cash)}, and tonight's loan interest takes ${fmtMoney(interest)} of it. That leaves ${fmtMoney(dayEndCash)} — under the ${fmtMoney(input.bankruptcyThreshold)} safety line.`
      : `You have ${fmtMoney(input.cash)} — under the ${fmtMoney(input.bankruptcyThreshold)} safety line.`;
    return {
      kind: 'forced_sale',
      type: 'endTurnLiquidation',
      title: 'End turn with a forced sale?',
      message: `${lead} If the day ends like this, the game force-sells ${n === input.unsoldCount ? (n === 1 ? 'your last item' : `all ${n} of your items`) : `${n} of your ${input.unsoldCount} items`} at 75% of market value (about ${fmtMoney(input.forcedSale.cash)}). Selling at the market yourself pays the full price.${canStillAct ? ` You still have ${actionsText} left.` : ''}${finalDay ? ' This is the final day — ending your turn finishes the match.' : ''} End your turn anyway?`,
      confirmText: finalDay ? 'Finish match' : 'End Turn',
    };
  }
  if (canStillAct) {
    const extras: string[] = [`cash ${fmtMoney(input.cash)}`];
    if (input.unsoldCount > 0) extras.push(`${input.unsoldCount} unsold resource${input.unsoldCount === 1 ? '' : 's'}`);
    // V9.9 (W3F1): on the final day the question names what the click really does, and how many actions it throws away.
    if (finalDay) {
      return {
        kind: 'unused_actions',
        type: 'endDay',
        title: 'Finish the match?',
        message: `This is the final day — ending your turn finishes the match. You still have ${actionsText} left (${extras.join(', ')}). Finish the match anyway?`,
        confirmText: 'Finish match',
      };
    }
    return {
      kind: 'unused_actions',
      type: 'endDay',
      title: 'End Turn?',
      message: `You still have ${actionsText} left this turn (${extras.join(', ')}). End your turn anyway?`,
      confirmText: 'End Turn',
    };
  }
  return V99_NO_END_TURN_PROMPT;
}

/** handleEndTurn is also wired straight to onClick, so its argument may be a click event: only `{ skipConfirm: true }` counts. */
export function v99EndTurnSkipsConfirm(arg: unknown): boolean {
  return typeof arg === 'object' && arg !== null && (arg as { skipConfirm?: unknown }).skipConfirm === true;
}

/** "You now control Queensland" / "🤖 Riley now controls Queensland" (V9.8 said "You now controls"). */
export function buildControlGainNotice(actorName: string, isHuman: boolean, regionName: string, amount: number): string {
  return `${actorName} now ${isHuman ? 'control' : 'controls'} ${regionName} at ${fmtMoney(amount)}.`;
}

// ---- D1: keyboard shortcuts know their context -----------------------------------------------------------------------------
/** What has keyboard focus: nothing pressable, a pressable control focused by mouse, or one focused by keyboard. */
export type V99ShortcutFocusKind = 'none' | 'activatable' | 'activatable-keyboard';

/** The uiState flag each "open …" shortcut toggles. Only showMap is not a modal. */
export const V99_SHORTCUT_OPEN_FLAGS: Readonly<Record<string, string>> = {
  openChallenges: 'showChallenges',
  openResources: 'showMarket',
  openResourceMarket: 'showResourceMarket',
  openWorkshop: 'showWorkshop',
  openMap: 'showMap',
  openTravel: 'showTravelModal',
  openNegotiations: 'showNegotiationCenter',
  openNotifications: 'showNotifications',
  openProgress: 'showProgress',
  toggleHelp: 'showHelp',
};

export interface V99ShortcutKeyInput {
  key: string;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  repeat: boolean;
  focusKind: V99ShortcutFocusKind;
  /** The focused control sits inside the open dialog / modal (not on the page behind it). Missing = false. */
  focusInOverlay?: boolean;
  /** A blocking modal / drawer is open (surface manager). */
  modalOpen: boolean;
  /** The confirmation dialog is open. */
  confirmOpen: boolean;
  /** Current value of the uiState flags named in V99_SHORTCUT_OPEN_FLAGS. */
  openFlags: Readonly<Record<string, boolean | undefined>>;
}
export interface V99ShortcutDecision {
  /** The KEYBOARD_SHORTCUTS action to run, or null. */
  action: string | null;
  /** Whether the game consumes the key (false leaves it to the browser: copy, print, pressing the focused button…). */
  preventDefault: boolean;
}

/** True when the key event's target sits inside a full-screen overlay (the game's dialogs and modals), not on the page behind one. */
export function v99FocusInsideOverlay(target: unknown): boolean {
  if (!target || typeof target !== 'object') return false;
  try {
    const closest = (target as { closest?: (selector: string) => unknown }).closest;
    return typeof closest === 'function' && Boolean(closest.call(target, '.fixed.inset-0, [role="dialog"], [aria-modal="true"]'));
  } catch { return false; }
}

/** The open/closed value of every flag in V99_SHORTCUT_OPEN_FLAGS, read from the live uiState. */
export function v99ShortcutOpenFlags(ui: object | null | undefined): Record<string, boolean> {
  const src = (ui || {}) as Record<string, unknown>;
  const out: Record<string, boolean> = {};
  Object.keys(V99_SHORTCUT_OPEN_FLAGS).forEach(action => { const flag = V99_SHORTCUT_OPEN_FLAGS[action]; out[flag] = src[flag] === true; });
  return out;
}

const V99_SHORTCUT_IGNORED: V99ShortcutDecision = { action: null, preventDefault: false };
const V99_SHORTCUT_BLOCKED: V99ShortcutDecision = { action: null, preventDefault: true };

/** True when a control that Space / Enter would press has focus (button, link, summary, ARIA button-likes). */
export function isActivatableFocused(target: unknown): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as { tagName?: unknown; getAttribute?: (name: string) => string | null; hasAttribute?: (name: string) => boolean };
  const tag = typeof el.tagName === 'string' ? el.tagName.toLowerCase() : '';
  if (tag === 'button' || tag === 'summary') return true;
  if (tag === 'a') return typeof el.hasAttribute === 'function' ? el.hasAttribute('href') : true;
  const role = typeof el.getAttribute === 'function' ? String(el.getAttribute('role') || '').toLowerCase() : '';
  return role === 'button' || role === 'tab' || role === 'checkbox' || role === 'switch' || role === 'menuitem' || role === 'option' || role === 'radio' || role === 'link';
}

/**
 * Classifies the key event's target for resolveShortcutAction. `pointerFocused` is the element the last pointer
 * press landed on (cleared when Tab moves the focus): a control that holds or contains it was focused with the
 * mouse. Anything else pressable got its focus from the keyboard (or from a script) and is pressed by Space, as
 * everywhere on the web. (":focus-visible" cannot tell the two apart here: browsers switch it on at the key press.)
 */
export function resolveShortcutFocusKind(target: unknown, pointerFocused: unknown): V99ShortcutFocusKind {
  if (!isActivatableFocused(target)) return 'none';
  if (pointerFocused && typeof pointerFocused === 'object') {
    if (pointerFocused === target) return 'activatable';
    try {
      const contains = (target as { contains?: (node: unknown) => boolean }).contains;
      if (typeof contains === 'function' && contains.call(target, pointerFocused)) return 'activatable';
    } catch { /* not a DOM node: treat as keyboard focus */ }
  }
  return 'activatable-keyboard';
}

/**
 * Which single-key shortcut, if any, a key event triggers. The special combos (Ctrl/Cmd+S, rescue hotkeys,
 * clear-notifications, Alt+C) are handled before this is asked. V9.8 looked the key up and ran it, so Ctrl+C
 * opened Challenges, and Space ended the turn behind any dialog, from a focused button and on every key-repeat.
 *   1. Ctrl / Cmd / Alt + key belongs to the browser (not consumed).
 *   2. Space on a keyboard-focused control presses that control (not consumed). A control focused by a mouse
 *      click keeps the V9.8 meaning — Space ends the turn — so "click Do It, press Space" still works.
 *   3. While the confirmation dialog is open only Escape acts.
 *   4. While a modal is open only Escape acts, plus the key that opened a modal (it closes it). Nothing stacks.
 *   5. A held key acts once.
 * In cases 3–5 the key is consumed without acting, so it cannot press a button left focused behind the dialog —
 * rule 2 only reaches past an open dialog / modal for a control inside it.
 */
export function resolveShortcutAction(input: V99ShortcutKeyInput): V99ShortcutDecision {
  if (input.ctrl || input.meta || input.alt) return V99_SHORTCUT_IGNORED;
  const key = String(input.key || '').toLowerCase();
  const shortcut = (KEYBOARD_SHORTCUTS as Record<string, { action: string } | undefined>)[key];
  if (!shortcut) return V99_SHORTCUT_IGNORED;
  const action = shortcut.action;
  const modalFlags = Object.keys(V99_SHORTCUT_OPEN_FLAGS).filter(a => a !== 'openMap').map(a => V99_SHORTCUT_OPEN_FLAGS[a]);
  const anyModalOpen = input.modalOpen || modalFlags.some(flag => input.openFlags[flag] === true);
  if (action === 'endTurn' && input.focusKind === 'activatable-keyboard' && (!(input.confirmOpen || anyModalOpen) || input.focusInOverlay === true)) return V99_SHORTCUT_IGNORED;
  if (action !== 'closeModal') {
    if (input.confirmOpen) return V99_SHORTCUT_BLOCKED;
    if (anyModalOpen) {
      const ownFlag = action === 'openMap' ? undefined : V99_SHORTCUT_OPEN_FLAGS[action];
      if (!ownFlag || input.openFlags[ownFlag] !== true) return V99_SHORTCUT_BLOCKED;
    }
  }
  if (input.repeat) return V99_SHORTCUT_BLOCKED;
  return { action, preventDefault: true };
}

// ---- D1: names for icon-only buttons ---------------------------------------------------------------------------------------
/** Accessible names (aria-label + tooltip) of the action-bar buttons that show only an emoji. */
export const V99_ICON_BUTTON_LABELS: Readonly<Record<string, string>> = {
  help: 'Help and keyboard shortcuts',
  settings: 'Settings',
  teamAiSettings: 'AI & team settings',
};
export const V99_TOAST_CLOSE_LABEL = 'Dismiss notification';
export const V99_QUICK_BAR_CLOSE_LABEL = 'Hide quick actions';

/** The accessible name an action-bar button needs: none when it has a visible label, otherwise its entry above. */
export function v99IconButtonLabel(id: string, visibleLabel: string | null | undefined): string | undefined {
  if (visibleLabel) return undefined;
  return V99_ICON_BUTTON_LABELS[id];
}

// ---- D2: layout — nothing floats over what matters --------------------------------------------------------------------
// V9.8 drew the turn-owner pill (fixed, top centre) over the score and the Quick Actions bar (fixed, bottom centre)
// over the Recommended Action; on a phone the two plus the toasts covered most of the first screen. V9.9 docks both in
// one "turn row" directly under the match header: the pill at its left, the player's verbs after it, End Turn in a
// fixed slot at its right. The row is part of the page, so it covers nothing; from 1024 px up it stays at the top of the
// window while the advice below it scrolls. classicPlayScreenLayout === true restores the V9.8 placement wherever a
// `classicLayout` argument appears below.

export type V99TurnPillPresentation = 'floating' | 'docked' | 'none';
export interface V99TurnPillInput { inPlayLayer: boolean; soloAiMatch: boolean; classicLayout: boolean }

/**
 * Where the turn-owner pill is drawn. V9.8: floating wherever it exists (in PLAY only in the solo rival match).
 * V9.9: docked in the PLAY turn row in every competitive mode — it is what stays in the row while a rival or a
 * teammate plays, so the page below does not jump when the player's buttons leave and come back.
 */
export function resolveTurnPillPresentation(input: V99TurnPillInput): V99TurnPillPresentation {
  if (!input.inPlayLayer) return 'floating';   // INTELLIGENCE / LAB have no match header: the pill floats there as before
  if (!input.classicLayout) return 'docked';
  return input.soloAiMatch ? 'floating' : 'none';   // V9.8
}

export interface V99TurnPillClasses { wrapper: string; pill: string; icon: string; text: string; status: string; guardian: string }
const V99_TURN_PILL_V98: V99TurnPillClasses = {
  wrapper: 'fixed top-20 left-1/2 transform -translate-x-1/2 z-40 flex flex-col items-center gap-1',
  pill: 'rounded-full px-6 py-3 flex items-center space-x-3',
  icon: 'text-2xl',
  text: '',
  status: 'text-xs text-white opacity-75',
  guardian: '',
};

/**
 * Class strings of the pill. Floating + classic is the V9.8 markup, character for character. Outside the classic
 * layout a floating pill never takes pointer events (it used to swallow taps on whatever scrolled under it): neither
 * the pill nor the wrapper around it — the wrapper's box is the pill's box, so a tap-through pill inside a wrapper
 * that still took taps changed nothing. Only the Guardian end-turn warning inside the wrapper has buttons, and it
 * gets its pointer events back through `guardian` (its className). Docked, the pill is one compact line; on the
 * player's own turn its status text is dropped below 640 px (the header says it).
 */
export function v99TurnPillClasses(docked: boolean, classicLayout: boolean, humanTurn: boolean): V99TurnPillClasses {
  if (!docked) return classicLayout ? V99_TURN_PILL_V98 : { ...V99_TURN_PILL_V98, wrapper: `${V99_TURN_PILL_V98.wrapper} pointer-events-none`, pill: `${V99_TURN_PILL_V98.pill} pointer-events-none`, guardian: 'pointer-events-auto' };
  return {
    wrapper: 'flex flex-wrap items-center gap-2 min-w-0',
    pill: 'rounded-full px-3 py-1 flex items-center space-x-2 pointer-events-none',
    icon: 'text-base leading-none',
    text: 'flex flex-wrap items-baseline gap-x-2 text-sm leading-tight',
    status: `text-xs text-white opacity-75${humanTurn ? ' hidden sm:block' : ''}`,
    guardian: '',
  };
}

export interface V99DockedQuickBarInput { classicLayout: boolean; inPlayLayer: boolean; isPlayerTurn: boolean; actionCount: number; open: boolean }
/**
 * True when the docked bar shows its buttons (the V9.8 floating bar is drawn only in the classic layout). Same rule
 * as the floating bar minus the "a window is open" parts: the docked bar is part of the page, so hiding it under a
 * dialog would only make the page jump behind it.
 */
export function v99DockedQuickBarShown(input: V99DockedQuickBarInput): boolean {
  return !input.classicLayout && input.inPlayLayer && input.isPlayerTurn && input.actionCount > 0 && input.open;
}

// The verbs first, borrowing last. V9.8 led with "Emergency Loan ($500)" (25% a day) ahead of Challenges and Travel.
const V99_QUICK_ACTION_RANK: Readonly<Record<string, number>> = {
  challenges: 10, travel: 20, sell_resources: 30, resource_market: 40, investments: 50, shop: 60, sabotage: 70,
  endgame_modes: 80, guardian_safety: 90, repay_emergency_loan: 110, emergency_loan: 120, end_turn: 1000,
};
const V99_QUICK_ACTION_DEFAULT_RANK = 100;

/**
 * Default order of the quick actions: what the player does every turn first, loans after them, End Turn last.
 * The player's own order and pins (Quick Actions customizer) are applied on top of this, exactly as before.
 * Classic layout = the V9.8 order, untouched.
 */
export function v99OrderQuickActions<T extends { id?: string }>(actions: readonly T[], classicLayout: boolean): T[] {
  if (classicLayout) return [...actions];
  return actions
    .map((action, index) => ({ action, index, rank: V99_QUICK_ACTION_RANK[String(action.id || '')] ?? V99_QUICK_ACTION_DEFAULT_RANK }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map(x => x.action);
}

/**
 * Whether the quick actions offer Travel. V9.8 (and the classic layout): only with $200 or more and a region not
 * yet visited — so the button vanished for good once the map was explored. Docked, the bar is where the player's
 * verbs live: Travel is always there (the travel window itself says what is affordable).
 */
export function v99QuickTravelOffered(money: number, unvisitedCount: number, classicLayout: boolean): boolean {
  if (!classicLayout) return true;
  return Number(money) >= 200 && unvisitedCount > 0;
}
/** "Explore (N new)" while there is somewhere new to go (the V9.8 label), plain "Travel" afterwards. */
export function v99QuickTravelLabel(unvisitedCount: number): string {
  return unvisitedCount > 0 ? `Explore (${unvisitedCount} new)` : 'Travel';
}

/** End Turn gets a slot of its own at the right of the docked bar, so it does not move when other buttons come and go. */
export function v99SplitQuickActions<T extends { id?: string }>(actions: readonly T[]): { main: T[]; endTurn: T | null } {
  const endTurn = actions.find(a => a.id === 'end_turn') || null;
  return { main: actions.filter(a => a !== endTurn), endTurn };
}

export const V99_QUICK_DOMAIN_TABS: ReadonlyArray<{ id: string; label: string }> = [
  { id: 'all', label: 'All' }, { id: 'core', label: 'Core' }, { id: 'economy', label: 'Economy' },
  { id: 'competition', label: 'Competition' }, { id: 'team', label: 'Team' }, { id: 'tools', label: 'Tools' },
];
/** Which Domain Filter tab is lit for the stored filter (the stored value can be one of the older aliases). */
export function v99QuickDomainTabActive(tabId: string, currentFilter: string | null | undefined): boolean {
  const current = currentFilter || 'all';
  return current === tabId
    || (tabId === 'core' && (current === 'region' || current === 'regions'))
    || (tabId === 'team' && (current === 'ai_teams' || current === 'aiTeam'));
}

export interface V99TurnBrief { changed: string | null; focus: string | null; recommended: string | null; upcoming: string | null }
/**
 * What the "YOUR TURN" brief shows. V9.8 always listed "Current focus" and "Recommended" — the titles of the two
 * cards directly beneath it — and "What changed", the text of the "What changed" card two cards down. V9.9 shows the
 * brief only when it has news no card beneath it is showing: what is coming, and what changed while the "What
 * changed" card is not drawn (`changeCardShown` false: the "What you did" card takes that card's place after an
 * action). Classic layout = the V9.8 brief.
 */
export function v99TurnBriefView(brief: { changed: string | null; focus: string; recommended: string | null; upcoming: string | null } | null | undefined, classicLayout: boolean, changeCardShown: boolean = false): V99TurnBrief | null {
  if (!brief) return null;
  if (classicLayout) return { changed: brief.changed, focus: brief.focus, recommended: brief.recommended, upcoming: brief.upcoming };
  const changed = changeCardShown ? null : brief.changed;
  if (!changed && !brief.upcoming) return null;
  return { changed, focus: null, recommended: null, upcoming: brief.upcoming };
}

// ---- D2: a match opens at the top --------------------------------------------------------------------------------------
export interface V99ScrollKey { mode: string; epoch: number }
/**
 * True when the window must go back to the top: another screen (menu -> match, match -> end screen, back to the
 * menu) or another match on the same screen (a loaded save, a restart). Never during play: the key does not contain
 * the day or the turn. The menu is left alone when only the epoch moved (the mode picker scrolls there on purpose).
 */
export function shouldResetScrollOnTransition(prev: V99ScrollKey | null | undefined, next: V99ScrollKey): boolean {
  if (!prev) return false;
  if (prev.mode !== next.mode) return true;
  return prev.epoch !== next.epoch && next.mode !== 'menu' && next.mode !== 'start_screen';
}
export function v99ScrollWindowToTop(): void {
  if (typeof window === 'undefined' || typeof window.scrollTo !== 'function') return;
  try { window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); } catch { /* non-browser runtime */ }
}

// ---- D2: the tour points at things that are on screen ------------------------------------------------------------------
export type V99TourPlacement = 'header' | 'play' | 'map' | 'top';
/**
 * Where a coach callout is drawn for its target. V9.8 had no place for 'map' and drew it at the top of the page.
 * Only a TOUR step goes into the map card: the tour scrolls to its step when the player presses "Next". An ordinary
 * lesson about the map (the "Travel" lesson) appears on its own, or from Learn > "Show lesson", and nothing scrolls
 * to it — it stays at the top of PLAY where the player is looking, as in V9.8.
 */
export function v99TourStepPlacement(target: string | null | undefined, mapShown: boolean, isTourStep: boolean): V99TourPlacement {
  if (target === 'ap' || target === 'end_turn') return 'header';
  if (target === 'focus' || target === 'recommended' || target === 'useful') return 'play';
  if (target === 'map' && mapShown && isTourStep) return 'map';
  return 'top';
}
/** True when the player moved from one tour step to another (not when the tour starts, ends, or a match begins). */
export function v99TourStepMoved(prev: number | null | undefined, next: number | null | undefined): boolean {
  return typeof prev === 'number' && typeof next === 'number' && prev !== next;
}
export const V99_TOUR_STEP_SELECTOR = '[data-testid="gl-basics-step"]';
/** After the player pressed a tour button: bring the step that is now shown into view (it used to appear off-screen). */
export function v99ScrollTourStepIntoView(reducedMotion: boolean, delayMs: number = 80): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  window.setTimeout(() => {
    try { document.querySelector(V99_TOUR_STEP_SELECTOR)?.scrollIntoView?.({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' }); } catch { /* non-browser runtime */ }
  }, delayMs);
}

// ---- D2: the toast lane follows the turn row ---------------------------------------------------------------------------
/** CSS variable (on <html>) holding the page offset, in px, where the toast lane starts from 1024 px up. */
export const V99_TOAST_LANE_TOP_VAR = '--v99-toast-lane-top';
/** The lane's class from 1024 px up (written out in full so a Tailwind build finds it). */
export const V99_TOAST_LANE_TOP_CLASS = 'lg:top-[var(--v99-toast-lane-top,14rem)]';
export const V99_TOAST_LANE_GAP_PX = 12;
/**
 * Top of the toast lane: the bottom of the turn row where the row sits in the page (not where it sticks while the
 * page is scrolled), plus a gap. `aboveBottomInPage` is the page offset of the bottom of whatever is above the row
 * (the match header), `rowGap` the row's top margin, `rowHeight` its height (one line, or more when it wraps or its
 * "⋯" tools are open).
 */
export function v99ToastLaneTopPx(aboveBottomInPage: number, rowGap: number, rowHeight: number): number {
  const n = (v: number) => (Number.isFinite(v) ? Math.max(0, v) : 0);
  return Math.ceil(n(aboveBottomInPage) + n(rowGap) + n(rowHeight) + V99_TOAST_LANE_GAP_PX);
}
/** The blocks that sit directly under the turn row and keep the toast lane below themselves (the guided match's panel, the Turn Digest card). */
export const V99_TOAST_LANE_BLOCK_SELECTOR = '[data-testid="v99-toast-lane-below"], [data-testid="v99-turn-digest"]';
/** The lane's top: below the lowest block under the row (page offsets of their bottom edges), or the row's own value when there is none. */
export function v99ToastLaneTopWithBlocks(rowTopPx: number, blockBottomsInPage: readonly number[]): number {
  const lowest = blockBottomsInPage.reduce((max, bottom) => (Number.isFinite(bottom) && bottom > max ? bottom : max), 0);
  return lowest > 0 ? Math.ceil(lowest + V99_TOAST_LANE_GAP_PX) : rowTopPx;
}
/** Measures the row and publishes the lane's top; `null` (no row drawn) clears it, so the lane falls back to 14rem. */
export function v99SyncToastLaneTop(row: HTMLElement | null): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  try {
    const style = document.documentElement.style;
    let next = '';
    if (row) {
      const above = row.previousElementSibling;
      const aboveBottom = above ? above.getBoundingClientRect().bottom : (row.parentElement ? row.parentElement.getBoundingClientRect().top : 0);
      const rowTop = v99ToastLaneTopPx(aboveBottom + window.scrollY, parseFloat(window.getComputedStyle(row).marginTop) || 0, row.offsetHeight);
      // A block under the row pushes the lane below itself. It is measured by its own place in the page: the row above
      // it sticks to the top of the window on wide screens, so a measurement taken from the row would grow with the
      // scroll and push the toasts out of the window.
      const blockBottoms: number[] = [];
      document.querySelectorAll(V99_TOAST_LANE_BLOCK_SELECTOR).forEach(el => { const box = el.getBoundingClientRect(); if (box.height > 0) blockBottoms.push(box.bottom + window.scrollY); });
      next = `${v99ToastLaneTopWithBlocks(rowTop, blockBottoms)}px`;
    }
    if (style.getPropertyValue(V99_TOAST_LANE_TOP_VAR) === next) return;
    if (next) style.setProperty(V99_TOAST_LANE_TOP_VAR, next); else style.removeProperty(V99_TOAST_LANE_TOP_VAR);
  } catch { /* non-browser runtime */ }
}

// ---- D2: the turn pill stays reachable from the board during another player's turn -------------------------------------
export const V99_TURN_ROW_SELECTOR = '[data-testid="v99-turn-row"]';
export interface V99TurnPillOverBoardInput { presentation: V99TurnPillPresentation; isPlayerTurn: boolean; rowInView: boolean }
/**
 * True when a copy of the turn pill floats at the top of the window. The docked pill scrolls away with the turn row
 * (the row only sticks inside the advice block, and never below 1024 px), so a player looking at the map or the
 * action bar while the rival plays lost what V9.8's fixed pill told them: whose turn it is and what the AI is doing.
 * The copy shows only then — another player's turn AND the row out of view — and never takes taps.
 */
export function v99TurnPillFloatsOverBoard(input: V99TurnPillOverBoardInput): boolean {
  return input.presentation === 'docked' && !input.isPlayerTurn && !input.rowInView;
}
/** The row counts as in view while at least half of it is on screen. */
export function v99TurnRowInView(intersectionRatio: number): boolean {
  return Number.isFinite(intersectionRatio) && intersectionRatio >= 0.5;
}

/** Watches the turn row while another player has the turn and draws `render()` (the floating pill) once it is out of view. */
export const V99TurnPillOverBoard: React.FC<{ presentation: V99TurnPillPresentation; isPlayerTurn: boolean; render: () => React.ReactNode }> = ({ presentation, isPlayerTurn, render }) => {
  const [rowInView, setRowInView] = useState(true);
  const watching = presentation === 'docked' && !isPlayerTurn;
  useEffect(() => {
    if (!watching) { setRowInView(true); return; }
    if (typeof document === 'undefined' || typeof IntersectionObserver === 'undefined') return;
    const row = document.querySelector(V99_TURN_ROW_SELECTOR);
    if (!row) return;
    const observer = new IntersectionObserver(entries => {
      const last = entries[entries.length - 1];
      if (last) setRowInView(v99TurnRowInView(last.intersectionRatio));
    }, { threshold: [0, 0.5, 1] });
    observer.observe(row);
    return () => observer.disconnect();
  }, [watching]);
  if (!v99TurnPillFloatsOverBoard({ presentation, isPlayerTurn, rowInView })) return null;
  return <>{render()}</>;
};

// ---- D2: narrow screens --------------------------------------------------------------------------------------------------
/** The toast lane can never be wider than the screen (it was a fixed 384 px on a 390 px phone). 640 px and up: as before. */
export const V99_TOAST_LANE_WIDTH_CLASS = 'max-w-[calc(100vw-2rem)] sm:max-w-sm';
/** The toast's ✕ was 18 x 24 px; below 640 px it gets a finger-sized target. */
export const V99_TOAST_CLOSE_HIT_CLASS = 'min-w-[32px] min-h-[32px] sm:min-w-0 sm:min-h-0';

/**
 * Where the lane sits once the turn row exists. 1024 px and up: below the turn row (lower than D1's "below the
 * header row") — at the measured bottom of the row (V99_TOAST_LANE_TOP_VAR, kept up to date by the row itself),
 * because the match header above the row grows by ~90 px whenever it holds a Guided Learning callout and a constant
 * offset then put the toasts on the row's End Turn; 14rem is the offset used while no row is drawn. Narrower: one
 * line above the bottom edge — there the layer tabs, the control bar and the header stack and wrap, so no fixed top
 * offset stays clear of the header, the score and End Turn. Positions the player chose (bottom-*), the modal-open
 * position, classic toasts and the classic layout are returned exactly as v99ToastLaneTopClass gives them.
 */
export function v99ToastLaneClass(position: string | null | undefined, inPlayLayer: boolean, modalOpen: boolean, classicSticky: boolean, classicLayout: boolean): string | null {
  const base = v99ToastLaneTopClass(position, inPlayLayer, modalOpen, classicSticky);
  if (!base || classicLayout) return base;
  const narrow = `bottom-16 left-4 right-4 lg:bottom-auto ${V99_TOAST_LANE_TOP_CLASS}`;
  const pos = position || 'top-right';
  if (pos === 'top-left') return `${narrow} sm:right-auto z-[600]`;
  if (pos === 'top-center') return `${narrow} sm:right-auto sm:left-1/2 sm:-translate-x-1/2 z-[600]`;
  return `${narrow} sm:left-auto z-[600]`;
}

/** Below 640 px only the first toast of the lane is drawn (the rest wait their turn and are in the History). */
export function v99ToastPhoneClass(index: number, classicSticky: boolean): string {
  return classicSticky || index <= 0 ? '' : 'hidden sm:block';
}
/** How many toasts the phone lane is holding back ("+N more" under the one it shows). */
export function v99ToastPhoneOverflow(visibleCount: number, classicSticky: boolean): number {
  return classicSticky ? 0 : Math.max(0, Math.floor(visibleCount) - 1);
}

// ---- D2: the turn row (docked turn pill + docked Quick Actions) ----------------------------------------------------------
export interface V99QuickActionView {
  id?: string; label?: string; icon?: React.ReactNode; hotkey?: string | null;
  disabled?: boolean; disabledReason?: string | null; tooltip?: string | null; action?: () => void;
}
/** min-h = the height of the row with its buttons, so the page does not move by a few pixels when the rival's turn hides them. */
export const V99_TURN_ROW_CLASS = 'lg:sticky lg:top-0 z-30 border rounded-xl px-2 py-1.5 min-h-[46px] flex flex-wrap items-center gap-x-2 gap-y-1.5';
export const V99_TURN_ROW_MAIN_CLASS = 'contents sm:flex sm:flex-wrap sm:items-center sm:gap-x-2 sm:gap-y-1.5 sm:flex-1 sm:min-w-0 sm:basis-0';
export const V99_QUICK_BAR_TOOLS_LABEL = 'Filter and customize quick actions';

export interface V99TurnRowProps {
  theme: V9Theme;
  /** The docked turn pill (renderTurnIndicator(true)), or null where V9.8 showed none. */
  pill: React.ReactNode;
  /** The quick actions to offer, already filtered and ordered; null = no bar now (rival's turn, or the player closed it). */
  actions: readonly V99QuickActionView[] | null;
  pinnedIds: readonly string[];
  canAct: boolean;
  compact: boolean;
  domainFilter: string;
  searchQuery: string;
  closeTitle: string;
  onRun: (action: V99QuickActionView) => void;
  onDomainFilter: (id: string) => void;
  onClearSearch: () => void;
  onToggleCompact: () => void;
  onCustomize: () => void;
  onReset: () => void;
  onClose: () => void;
}

/**
 * The turn row under the match header. Everything the floating bar offered is here: the same buttons with the same
 * handlers, the Domain Filter, Compact / Detailed, Customize and Reset (behind the "⋯" button, and shown without
 * asking while a filter is on, so a filtered bar always says why it is short), and the ✕ that minimises the bar.
 */
export const V99TurnRow: React.FC<V99TurnRowProps> = ({ theme, pill, actions, pinnedIds, canAct, compact, domainFilter, searchQuery, closeTitle, onRun, onDomainFilter, onClearSearch, onToggleCompact, onCustomize, onReset, onClose }) => {
  const [toolsOpen, setToolsOpen] = useState(false);
  // The toast lane starts under this row wherever the row really is: measured after every render (the header above
  // grows and shrinks with its coach callout, the row wraps, its tools open) and when the window is resized.
  const rowRef = useRef<HTMLDivElement | null>(null);
  // V10.1 (SECTION 20BK): measured once on mount, again straight away (before the paint) when one of the inputs that changes the row's height changes, and otherwise at most once per frame (it was a layout effect with no dependency list: a forced layout after every render)
  useV101FrameMeasure(() => { const row = rowRef.current; if (row) v99SyncToastLaneTop(row); }, true, `${toolsOpen}|${compact}|${domainFilter}|${searchQuery}|${closeTitle}|${actions ? actions.length : -1}|${pinnedIds.length}|${canAct}`);
  useEffect(() => {
    const onResize = () => v99SyncToastLaneTop(rowRef.current);
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); v99SyncToastLaneTop(null); };
  }, []);
  const headerEndTurnInView = useV99HeaderEndTurnInView(); // W4A (f1-13): the row's End Turn is the copy for when the header's has scrolled away
  if (!pill && !actions) return null;
  const split = v99SplitQuickActions(actions || []);
  const main = split.main, endTurn = v99RowEndTurnShown(headerEndTurnInView) ? split.endTurn : null;
  const filterOn = Boolean(searchQuery) || !v99QuickDomainTabActive('all', domainFilter);
  const toolsShown = toolsOpen || filterOn;
  const buttonClass = `${theme.button} text-white rounded-lg flex items-center ${compact ? 'px-3 py-1.5 text-xs gap-1.5' : 'px-4 py-2 text-sm gap-2'} min-h-[44px] sm:min-h-0 disabled:opacity-50`; // V10.1 (SECTION 20BF): was min-h-[36px] on a phone (a 44 px touch target is the minimum)
  const kbdClass = `${compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-xs'} bg-black bg-opacity-30 rounded hidden sm:inline`;
  const smallClass = `${theme.buttonSecondary} ${compact ? 'px-2 py-1' : 'px-2 py-2'} rounded min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 text-xs font-bold`; // V10.1 (SECTION 20BF): was 36 px on a phone
  const renderAction = (action: V99QuickActionView, index: number, extraClass: string) => {
    const pinned = pinnedIds.includes(String(action.id || ''));
    return (
      <button
        key={action.id || index}
        type="button"
        onClick={() => onRun(action)}
        disabled={!canAct || Boolean(action.disabled)}
        title={action.disabledReason || action.tooltip || action.label}
        data-quick-action={action.id}
        className={`${buttonClass} ${pinned ? 'ring-1 ring-blue-400/60 bg-blue-950/40' : ''} ${extraClass}`}
      >
        <span>{action.icon}</span>
        <span>{action.label}</span>
        {pinned && <span className="text-[10px] text-blue-300 font-bold" title="Pinned action">📌</span>}
        {v101AdvertisedHotkey(action.hotkey) && <kbd className={kbdClass}>{v101AdvertisedHotkey(action.hotkey)}</kbd>}{/* V10.1 (SECTION 20BF): a chip shows a key only when that key is a real shortcut */}
      </button>
    );
  };
  return (
    <div ref={rowRef} className={`${V99_TURN_ROW_CLASS} ${theme.card} ${theme.border} ${theme.shadow}`} data-testid="v99-turn-row" data-quick-bar={actions ? 'open' : 'closed'} role="group" aria-label={v99TurnRowLabel(canAct)}>
      {/* 640 px and up: the pill and the buttons wrap together at the left, End Turn keeps the top-right corner.
          Narrower: the pill and End Turn share the first line and the buttons follow (the group is display: contents). */}
      <div className={V99_TURN_ROW_MAIN_CLASS} data-testid="v99-quick-bar">
        {pill}
        {actions && main.map((action, index) => renderAction(action, index, 'order-last sm:order-none'))}
        {actions && main.length === 0 && !split.endTurn && <span className="order-last sm:order-none text-xs text-gray-400 italic px-2">No matching quick actions</span>}
      </div>
      {actions && (
        <>
          <div className="ml-auto self-start shrink-0 flex items-center gap-1.5" data-testid="v99-quick-bar-end">
            {endTurn && renderAction(endTurn, main.length, '')}
            <button
              type="button"
              onClick={() => setToolsOpen(open => !open)}
              disabled={filterOn}
              className={`${smallClass} ${toolsShown ? 'ring-1 ring-blue-400/60' : ''}`}
              aria-expanded={toolsShown}
              aria-controls="v99-quick-bar-tools"
              aria-label={V99_QUICK_BAR_TOOLS_LABEL}
              title={filterOn ? 'A filter is on — choose "All" and clear the search to fold this away' : V99_QUICK_BAR_TOOLS_LABEL}
              data-testid="v99-quick-bar-tools-toggle"
            >
              ⋯
            </button>
            <button type="button" onClick={onClose} className={smallClass} title={closeTitle} aria-label={V99_QUICK_BAR_CLOSE_LABEL} data-testid="v99-quick-bar-close">✕</button>
          </div>
          {toolsShown && (
            <div id="v99-quick-bar-tools" className="order-last basis-full flex flex-wrap items-center gap-x-6 gap-y-2 pt-1.5 border-t border-gray-700/40" data-testid="v99-quick-bar-tools">
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-xs font-bold opacity-75 mr-1">Domain Filter:</span>
                {V99_QUICK_DOMAIN_TABS.map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onDomainFilter(tab.id)}
                    aria-pressed={v99QuickDomainTabActive(tab.id, domainFilter)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${v99QuickDomainTabActive(tab.id, domainFilter) ? 'bg-blue-600 text-white shadow-sm font-semibold' : 'bg-gray-800/70 text-gray-300 hover:bg-gray-700 hover:text-white'}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {searchQuery && (
                  <span className="text-xs bg-blue-900/60 text-blue-200 border border-blue-500/40 px-2 py-0.5 rounded flex items-center gap-1">
                    🔍 "{searchQuery}"
                    <button type="button" onClick={onClearSearch} className="hover:text-white font-bold ml-1" aria-label="Clear the quick actions search">✕</button>
                  </span>
                )}
                <button type="button" onClick={onToggleCompact} className="px-2 py-1 text-xs font-semibold rounded bg-gray-800 text-gray-300 hover:text-white border border-gray-700" title={compact ? 'Switch to Detailed View' : 'Switch to Compact View'}>
                  {compact ? '📜 Detailed' : '📐 Compact'}
                </button>
                <button type="button" onClick={onCustomize} className="px-2 py-1 text-xs font-semibold rounded bg-blue-900/70 text-blue-200 hover:bg-blue-800 border border-blue-500/40" title="Customize order, pinning, hiding & layout of Quick Actions">
                  ⚙️ Customize
                </button>
                <button type="button" onClick={onReset} className="px-2 py-1 text-xs font-semibold rounded bg-amber-950/60 text-amber-200 hover:bg-amber-900 border border-amber-600/40" title="Reset Quick Actions to default layout">
                  🔄 Reset
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// ---- E1: rules that do what the screen says ----------------------------------------------------------------------------
// Wave 2 (Track E, Package E1). Pure helpers for the in-place fixes marked `// V9.9 (SECTION 20AU): …`: crafted goods
// have a real price, crafting / buying / staking obey the action limit, "All" is one sale that pays what it shows,
// oversupply recovers, challenge points are no longer wiped at a season change, and day rollover does in solo modes
// what it always did in team modes. Tests: v99ps_e… in runV99PlayScreenRulesSelfTests.

// ---- E1 / b2-01, c3-06: a crafted good is worth what the Workshop says --------------------------------------------------
/** A crafted good sells for its recipe's value, but never for more than this multiple of its materials. */
export const V99_CRAFTED_VALUE_CAP = 2;

/** The recipe that produces an item (null for raw resources and for things nobody crafts). */
export function v99RecipeForOutput(resource: string): (typeof CRAFTING_RECIPES)[number] | null {
  if (!resource || RESOURCE_CATEGORIES[resource]) return null;
  return CRAFTING_RECIPES.find(recipe => recipe.output === resource) || null;
}

function v99CraftedPriceAtDepth(resource: string, depth: number): number | null {
  const recipe = v99RecipeForOutput(resource);
  if (!recipe) return null;
  let materials = 0;
  for (const [input, count] of Object.entries(recipe.inputs)) {
    // Recipes are acyclic (gear is made of goods, goods of raw resources); the depth limit is a guard, not a rule.
    const crafted = depth < 4 ? v99CraftedPriceAtDepth(input, depth + 1) : null;
    materials += (crafted ?? getResourceMarketPrice(input)) * (Number(count) || 0);
  }
  const bounded = Math.round(materials * V99_CRAFTED_VALUE_CAP);
  const face = Number(recipe.baseValue) || 0;
  return face > 0 ? Math.min(face, bounded) : bounded;
}

/**
 * What a crafted good is worth before the seller's modifiers: the recipe's value, capped at twice the base price of
 * its materials (crafted materials at their own reference price). V9.8 had no price for crafted goods at all, so
 * every one of them sold for the $120 "unknown item" fallback — an Opal Jewelry the Workshop valued at ~$800 lost
 * $330 against its own materials. The cap keeps the Workshop's promise for the goods (Opal Jewelry 800, Steel 700,
 * Tourist Package 450 …) without turning expedition gear, whose listed value is a use value 5–14× its materials,
 * into a money printer (Thermal Survival Gear 1,080, not 4,500). Null for anything that is not a recipe output.
 * Pure: no RNG, no state.
 */
export function v99CraftedReferencePrice(resource: string): number | null {
  return v99CraftedPriceAtDepth(resource, 0);
}

/**
 * Base price of anything that can be in an inventory: a crafted good's reference price, else its category price.
 * `unknownPrice` is what a caller has always charged for a thing that is neither a resource nor a recipe output
 * (the AI's sales and the forced sale used $100); without it such a thing gets the generic category price ($120).
 */
export function v99ResourceBasePrice(resource: string, unknownPrice?: number): number {
  const crafted = v99CraftedReferencePrice(resource);
  if (crafted !== null) return crafted;
  if (unknownPrice !== undefined && !RESOURCE_CATEGORIES[resource]) return unknownPrice;
  return getResourceMarketPrice(resource);
}

/**
 * The market price of one unit today: the live price when the market quotes one, else the base price. This is the
 * one fallback chain for "what is this worth" — the Sell Market list, net worth, the AI's sales and the forced sale
 * each had their own ($120, $100 or the category price) and none knew crafted goods.
 */
export function v99ResourceReferencePrice(resource: string, resourcePrices: Readonly<Record<string, number>> | null | undefined, unknownPrice?: number): number {
  const live = resourcePrices ? resourcePrices[resource] : undefined;
  return typeof live === 'number' && Number.isFinite(live) && live > 0 ? live : v99ResourceBasePrice(resource, unknownPrice);
}

/** The category shown for an inventory item: a raw resource's own, else the recipe's (was "unknown" for every crafted good). */
export function v99InventoryCategory(resource: string): string {
  if (RESOURCE_CATEGORIES[resource]) return RESOURCE_CATEGORIES[resource];
  const recipe = v99RecipeForOutput(resource);
  return recipe ? recipe.category : 'unknown';
}

// ---- E1 / b2-02: crafting, buying and staking obey the action limit -----------------------------------------------------
/** The result shape of validateActionPointRequest (what requestActionOverrideForAction reads). */
export type V99ActionGate = ReturnType<typeof validateActionPointRequest>;

/**
 * validateActionPointRequest for an action whose cost is not the table's unit cost (a craft of several actions, a
 * Resource Market purchase). Same result shape and same override rules; with the unit cost it returns exactly what
 * validateActionPointRequest returns.
 */
export function v99ValidateActionCost(actor: unknown, actionId: string, cost: number, settings: unknown): V99ActionGate {
  const unit = validateActionPointRequest(actor, actionId, settings);
  if (!v99IsRecord(settings) || settings.actionLimitsEnabled === false) return unit;
  const need = Number.isFinite(cost) ? Math.max(0, Math.floor(cost)) : 0;
  if (need === unit.cost) return unit;
  const remaining = getRemainingActionPoints(actor, settings);
  if (need <= 0 || remaining >= need) return { allowed: true, actionId: unit.actionId, cost: need, remaining, missing: 0, canOverride: false, overrideCost: 0 };
  const overridesToday = v99IsRecord(actor) ? Number(actor.overridesUsedToday) || 0 : 0;
  const canOverride = settings.allowActionOverride !== false && overridesToday < (Number(settings.maxDailyOverrides) || 3);
  return {
    allowed: false, actionId: unit.actionId, cost: need, remaining, missing: need - remaining, canOverride,
    overrideCost: calculateActionPointOverrideCost(actor, settings, overridesToday),
    reason: canOverride ? 'Action point limit reached. Override available.' : 'Action point limit reached.'
  };
}

export interface V99CraftActionCost {
  /** Actions the craft needs (and spends) while action limits are on. */
  cost: number;
  /** True for the Tourist's instant tourism crafts. */
  free: boolean;
}

/**
 * What a craft costs in actions: the table's cost for crafting (the 'craft' action id, 1 by default) for every unit
 * of the recipe's craft time; nothing for the Tourist's tourism crafts. V9.8 spent these actions without ever
 * checking that the player had them, so crafting worked at "0 actions left".
 */
export function v99CraftActionCost(recipe: { craftTime?: number; category?: string } | null | undefined, actor: unknown, settings: unknown): V99CraftActionCost {
  const character = v99IsRecord(actor) && v99IsRecord(actor.character) ? actor.character : null;
  const bonus = character && v99IsRecord(character.craftingBonus) && v99IsRecord(character.craftingBonus.effect) ? character.craftingBonus.effect : null;
  const speed = bonus && v99IsRecord(bonus.categorySpeedBonus) ? bonus.categorySpeedBonus : null;
  if (recipe && recipe.category === 'tourism' && speed !== null && speed.tourism === 1.0) return { cost: 0, free: true };
  if (!v99IsRecord(settings) || settings.actionLimitsEnabled === false) return { cost: 0, free: false };
  const unit = getActionPointCost('craft', settings, false);
  const time = Math.max(1, Math.floor(Number(recipe && recipe.craftTime) || 1));
  return { cost: Math.max(0, unit) * time, free: false };
}

/**
 * How many times the spend step runs (each run is one action, with the Efficiency Expert roll): the gated cost while
 * action limits are on; with limits off the V9.8 count, so the counters and the seeded 'Mastery' draws are unchanged.
 */
export function v99ActionSpendCount(gatedCost: number, legacyCount: number, settings: unknown): number {
  if (!v99IsRecord(settings) || settings.actionLimitsEnabled === false) return Math.max(0, Math.floor(legacyCount) || 0);
  return Math.max(0, Math.floor(gatedCost) || 0);
}

/**
 * Null when the player can pay for going over the action limit AND for the thing itself; otherwise the sentence to
 * show. Without it the override was charged first and the purchase or stake then took whatever cash was left.
 */
export function v99OverrideCashShortfall(cash: number, gate: V99ActionGate, price: number, what: string): string | null {
  if (gate.allowed || !gate.canOverride) return null;
  const have = Math.floor(Number(cash) || 0);
  if (have < gate.overrideCost || have >= gate.overrideCost + price) return null;
  return `No actions left: going over the limit costs ${fmtMoney(gate.overrideCost)} and ${what} costs ${fmtMoney(price)} — you have ${fmtMoney(have)}.`;
}

/** The reducer action that pays for going over the action limit: the fee, and the missing actions it grants. */
export interface V99ActionOverrideAction { type: 'USE_ACTION_OVERRIDE'; payload: { cost: number; grantedCapacity: number } }

/**
 * The payment for going over the action limit, as ONE action object. requestActionOverrideForAction dispatches it
 * AND applies it to the player ref before the paid-for action commits: a commit that goes through
 * updateActorState('player') (a purchase, a stake) merges the WHOLE ref back into the reducer, and a ref that does
 * not carry the payment yet would undo it — the fee, the granted action and the day's override count.
 */
export function v99ActionOverrideAction(gate: { overrideCost: number; missing: number }): V99ActionOverrideAction {
  return { type: 'USE_ACTION_OVERRIDE', payload: { cost: gate.overrideCost, grantedCapacity: gate.missing } };
}

/** The line under a Buy button: what the purchase costs in actions (the cost table's "0" never applied to a purchase by hand). */
export function v99MarketBuyActionNote(actor: V99AdviceActorView | null | undefined, settings: unknown): string {
  const cost = v99MarketBuyActionCost(actor, settings);
  return cost > 0 ? `Each purchase uses ${cost} action${cost === 1 ? '' : 's'}.` : 'Purchases use no actions (action limits are off).';
}

// ---- E1 / b2-10, b2-09: the price on the button is the price paid --------------------------------------------------------
export interface V99BulkSaleQuote {
  units: number;
  /** What the whole sale pays. */
  total: number;
  /** Price of each unit in order: every unit sold lowers the next one's price by 1% (to at most 25%). */
  unitPrices: number[];
  first: number;
  last: number;
  regionalBonus: number;
  /** Oversupply modifier of the first and of the last unit. */
  supplyDemandModFirst: number;
  supplyDemandModLast: number;
}

/**
 * What selling `count` units pays, unit by unit, with v99ComputeSellPrice (the one sale price) — unit k is priced
 * with k more units already sold. The Sell Market row, the confirmation and the sale itself all read this quote.
 * V9.8's "All" sold every unit at the first unit's price (and, from $200 a unit, sold exactly one).
 */
export function v99QuoteBulkSale(input: V99SellPriceInput, count: number): V99BulkSaleQuote {
  const units = Math.max(0, Math.floor(Number(count) || 0));
  const sold = Number(input.unitsAlreadySold) || 0;
  const unitPrices: number[] = [];
  let regionalBonus = 1;
  let supplyDemandModFirst = 1;
  let supplyDemandModLast = 1;
  for (let k = 0; k < units; k++) {
    const quote = v99ComputeSellPrice({ ...input, unitsAlreadySold: sold + k });
    if (k === 0) { regionalBonus = quote.regionalBonus; supplyDemandModFirst = quote.supplyDemandMod; }
    supplyDemandModLast = quote.supplyDemandMod;
    unitPrices.push(quote.finalPrice);
  }
  return {
    units, total: unitPrices.reduce((sum, price) => sum + price, 0), unitPrices,
    first: units > 0 ? unitPrices[0] : 0, last: units > 0 ? unitPrices[units - 1] : 0,
    regionalBonus, supplyDemandModFirst, supplyDemandModLast
  };
}

/** How many units a sale may cover: what was asked for (1 when nothing was), never more than the seller holds. */
export function v99SaleUnits(inventory: readonly unknown[] | null | undefined, resource: string, requested: number | null | undefined): number {
  const held = Array.isArray(inventory) ? inventory.filter(item => item === resource).length : 0;
  const wanted = Math.max(1, Math.floor(Number(requested) || 1));
  return Math.min(wanted, held);
}

/** A sale is confirmed first when one unit lists for $200 or more (as in V9.8) or the whole sale brings that much. */
export function v99SaleNeedsConfirmation(listPrice: number, quote: V99BulkSaleQuote): boolean {
  return listPrice >= 200 || (quote.units > 1 && quote.total >= 200);
}

/** The confirmation's sentence — the amount that will really be paid, not the list price. */
export function v99SaleConfirmMessage(resource: string, quote: V99BulkSaleQuote): string {
  if (quote.units <= 1) return `Sell ${resource} for ${fmtMoney(quote.first)}?`;
  const spread = quote.first === quote.last ? `${fmtMoney(quote.first)} each` : `${fmtMoney(quote.first)} down to ${fmtMoney(quote.last)} each — every unit sold lowers the price of the next`;
  return `Sell ${quote.units} × ${resource} for ${fmtMoney(quote.total)} in total (${spread})?`;
}

/** The "Sold …" toast. One unit: the V9.8 sentence. */
export function v99SaleNotice(resource: string, quote: V99BulkSaleQuote, notes: readonly string[]): string {
  const tail = notes.length > 0 ? ` (${notes.join(', ')})` : '';
  if (quote.units <= 1) return `Sold ${resource} for ${fmtMoney(quote.first)}${tail}`;
  return `Sold ${quote.units} × ${resource} for ${fmtMoney(quote.total)}${tail}`;
}

export interface V99PurchaseQuote {
  unitBase: number; unitPrice: number; tariffPercent: number; quantity: number; total: number;
  /** V10.1 (SECTION 20BB): the price of the last unit (units get dearer as they are bought) — absent in an older match, where every unit costs the same. */
  lastUnitPrice?: number;
}

/**
 * What a Resource Market purchase costs — v99MarketBuyUnitPrice, the sum buyResourceFromMarket charges, for the
 * quantity asked. V9.8 printed the price without the regional tariff and then refused the purchase for lack of money.
 */
export function v99QuoteResourcePurchase(resource: string, rawQuantity: number, actorId: string, region: string, tariffState: unknown, options?: V101StateQuoteOptions): V99PurchaseQuote {
  const quantity = Math.max(1, Math.floor(Number(rawQuantity) || 0));
  if (isV101Match(tariffState)) { // V10.1 (SECTION 20BB): the quantity preview is the very quote the purchase charges
    const q = v101QuotePurchaseFromState(resource, quantity, actorId, region, tariffState, options);
    return { unitBase: getResourceMarketPrice(resource), unitPrice: q.first, tariffPercent: q.tariffPercent, quantity, total: q.total, lastUnitPrice: q.last };
  }
  const unitBase = getResourceMarketPrice(resource);
  const unitPrice = v99MarketBuyUnitPrice(resource, actorId, region, tariffState);
  return { unitBase, unitPrice, tariffPercent: Math.round(calculateRegionalTariffRate(actorId, region, tariffState) * 100), quantity, total: unitPrice * quantity };
}

/** "$132 each (incl. 10% tariff)" — or just the price when no tariff applies. */
export function v99PurchasePriceLabel(quote: V99PurchaseQuote): string {
  if (typeof quote.lastUnitPrice === 'number' && quote.lastUnitPrice > quote.unitPrice) { // V10.1 (SECTION 20BB): every unit bought makes the next one dearer
    return `${fmtMoney(quote.unitPrice)} each rising to ${fmtMoney(quote.lastUnitPrice)}${quote.tariffPercent > 0 ? ` (incl. ${quote.tariffPercent}% tariff)` : ''}`;
  }
  return quote.tariffPercent > 0 ? `${fmtMoney(quote.unitPrice)} each (incl. ${quote.tariffPercent}% tariff)` : `${fmtMoney(quote.unitPrice)} each`;
}

/** The empty-region line of the Region Control panel: the stake that really takes the region (it said "$1" and refused under $300). */
export function v99EmptyRegionStakeText(minimumStake: number): string {
  return `No deposits yet. Stake at least ${fmtMoney(Math.max(1, Math.floor(Number(minimumStake) || 1)))} to claim control.`;
}

// ---- E1 / b2-09: oversupply recovers --------------------------------------------------------------------------------------
/** Share of the "units sold" counter that is still there a day later. */
export const V99_SUPPLY_RECOVERY_KEEP = 0.7;

/**
 * Oversupply fades: each day the market forgets 30% of the units sold into it (25 → 17 → 11 → 7 → 4 → 2 → 1 → 0).
 * V9.8 never lowered the counter, so 25 sales of an item cut its price by 25% for the rest of the match.
 * Returns the same object when there is nothing to forget; draws no RNG.
 */
export function v99DecaySupplyDemand(supplyDemand: unknown): Record<string, number> {
  if (!v99IsRecord(supplyDemand)) return {};
  const entries = Object.entries(supplyDemand);
  if (!entries.some(([, units]) => typeof units === 'number' && units !== 0)) return supplyDemand as Record<string, number>;
  const next: Record<string, number> = {};
  for (const [resource, units] of entries) {
    const kept = Math.floor(Math.max(0, Number(units) || 0) * V99_SUPPLY_RECOVERY_KEEP);
    if (kept > 0) next[resource] = kept;
  }
  return next;
}

/**
 * What a new day changes in the match state besides the calendar: oversupply fades, and yesterday's Double or
 * Nothing offer is gone (it used to stay on the action bar for the rest of the match). Empty when nothing changes.
 */
export function v99DayRolloverWorldPatch(state: unknown): { supplyDemand?: Record<string, number>; doubleOrNothingAvailable?: boolean; lastChallengeReward?: number } {
  if (!v99IsRecord(state)) return {};
  const patch: { supplyDemand?: Record<string, number>; doubleOrNothingAvailable?: boolean; lastChallengeReward?: number } = {};
  if (v99IsRecord(state.supplyDemand)) {
    const faded = v99DecaySupplyDemand(state.supplyDemand);
    if (faded !== state.supplyDemand) patch.supplyDemand = faded;
  }
  if (state.doubleOrNothingAvailable === true) { patch.doubleOrNothingAvailable = false; patch.lastChallengeReward = 0; }
  return patch;
}

/**
 * Double or Nothing risks the reward that was just won, so the player must still hold it: with less cash the "loss"
 * took only what was there (nothing at $0) while a win paid in full.
 */
export function v99DoubleOrNothingStakeCovered(cash: number, reward: number): boolean {
  return Number.isFinite(cash) && Number.isFinite(reward) && reward > 0 && cash >= reward;
}

// ---- E1 / b2-05: a new season re-opens the challenges, it does not wipe the score ------------------------------------------
/**
 * Season change for one actor: `completedThisSeason` (what makes a challenge available again) is emptied;
 * `challengesCompleted` — the list "Most Challenge Points" is counted from — is kept. V9.8 emptied both, for the
 * rival only in 1v1 and for everyone in team modes, so the win condition was decided by the days after the last
 * season change. Returns the same object when the season did not change.
 */
export function applySeasonRolloverToActor<T extends object>(actor: T, seasonChanged: boolean): T {
  if (!seasonChanged || !actor) return actor;
  return { ...actor, completedThisSeason: [] };
}

// ---- E1 / b2-11, b2-12: day rollover in solo modes -------------------------------------------------------------------------
/**
 * One day of travel for one actor, exactly as the team branch of the day advance does it: a journey moves on (and
 * may arrive), otherwise a committed stay counts down. Solo modes never called this, so an expedition stayed
 * "in transit" for the rest of the match. Returns the same object when the actor is not travelling or staying
 * (and draws no RNG then).
 */
export function v99AdvanceActorJourney<T>(actor: T, settings: unknown, notify?: (msg: string, type?: string, sys?: boolean) => void): T {
  if (!actor) return actor;
  const wasInTransit = isActorInTransit(actor);
  const gameSettings = settings as GameSettingsState | undefined;
  let next: T = applyTransitProgress(actor, notify, gameSettings);
  if (!wasInTransit) next = applyCommittedStayProgress(next, gameSettings, notify);
  return next;
}

/** The actor fields a journey day can change, besides money and inventory (which the solo commit already carries). */
export const V99_JOURNEY_COMMIT_KEYS = ['activeJourney', 'currentRegion', 'visitedRegions', 'committedStayTurnsLeft', 'committedOriginRegion', 'currentSupplies', 'condition', 'lastRetreatReason'] as const;

/**
 * What the solo day advance adds to the human's commit. Always: the per-turn flags the rival's hand-back used to
 * reset — Single Player has no rival, so one bought extra action lasted the whole match and the free daily
 * challenge worked once. And, only when the journey step changed the actor, the journey fields.
 */
export function v99SoloPlayerDayPatch(before: unknown, after: unknown): Record<string, unknown> {
  const patch: Record<string, unknown> = { overrideActionsGranted: 0, usedFreeChallengeThisTurn: false };
  if (before === after || !v99IsRecord(after)) return patch;
  for (const key of V99_JOURNEY_COMMIT_KEYS) {
    if (key in after) patch[key] = after[key];
  }
  return patch;
}

// ---- E1 / b2-08: the Tourist's retry is the retry -------------------------------------------------------------------------
export interface V99ChallengeAttemptAbility {
  /** The ability this attempt uses (null = none). */
  ability: string | null;
  /** Success chance after the ability. */
  chance: number;
  /** True when the attempt uses up one ability use. */
  consumesUse: boolean;
  /** True for the Tourist's retry: the second chance at the challenge that just failed costs no action. */
  freeRetry: boolean;
}

/**
 * Which ability applies to one challenge attempt and what it does to the odds. `override` is the ability a button
 * passes explicitly ("Retry Challenge" passes 'Tourist Luck'): V9.8 set the ability in React state and attempted in
 * the same click, so the retry ran at the old odds, cost a second action, and the +20% landed on the NEXT challenge.
 */
export function resolveChallengeAttemptAbility(input: { activeAbility: string | null | undefined; override?: string | null; baseChance: number; difficulty: number; /** V12.0: what the second try adds by the talents of this match; 0 = the same odds once more (V11.5's balanced characters). Left out: 20 points, as ever. */ second?: number }): V99ChallengeAttemptAbility {
  const ability = input.override || input.activeAbility || null;
  let chance = input.baseChance;
  if (ability === 'Calculate Odds' && input.difficulty <= 2) chance = 1.0;
  const second = input.second ?? 0.2;
  if (ability === 'Tourist Luck' && second > 0) chance = Math.min(0.95, chance + second);
  return { ability, chance, consumesUse: Boolean(ability), freeRetry: input.override === 'Tourist Luck' };
}

/** Label of the Tourist's retry button: what it gives and what it costs. */
export const V99_TOURIST_RETRY_LABEL = 'Retry (+20%, no action)';

// ---- E2: look and language -------------------------------------------------------------------------------------------
// c4-09 / a3-08 — themes. V9.8 split every themed surface two ways (`isDark ? dark : light`) and counted Retro as
// "not dark", so Retro — pale amber text on dark amber — got the LIGHT surfaces on the first screen (white character
// cards, a white Simple-settings screen under cream text), and Light showed the dark themes' pale accent colours
// (amber-300 / green-400) on white. Two repairs, both without touching what Dark looks like:
//   • resolveIsDarkSurface: the flag such a two-way split needs — "does this theme paint pale text on a dark
//     surface?" — true for Dark, Retro and System-on-a-dark-OS. The menu, the difficulty and scenario pickers, the end
//     screen and the settings shell read it. resolveIsDarkTheme itself is unchanged: resolveThemeStyles and the
//     Experience screen (which test Retro first) still rely on its V9.8 meaning.
//   • semantic accent keys on every theme object of resolveThemeStyles (V99_THEME_ACCENT_KEYS): card surfaces and the
//     text colours for money, warnings, success and figures. Dark keeps the classes V9.8 hard-coded; Light and Retro
//     get ones that read on their cards. v99ThemeContrastPairs + wcagContrastRatio prove it without a browser.

/** True when the theme paints pale text on a dark surface: Dark, Retro (dark amber) and System on a dark OS. */
export function resolveIsDarkSurface(theme: string | null | undefined, systemPrefersDark: boolean): boolean {
  if (theme === 'retro') return true;
  if (theme === 'system') return systemPrefersDark === true;
  return theme === 'dark';
}

/** The semantic accent keys every theme object of resolveThemeStyles defines (V9.9). */
export const V99_THEME_ACCENT_KEYS = ['cardIdle', 'cardSelected', 'moneyPositive', 'moneyNegative', 'warningText', 'successText', 'infoText', 'statMoney', 'statInfo'] as const;
export type V99ThemeAccentKey = typeof V99_THEME_ACCENT_KEYS[number];

/** The accent text classes of the Dark theme (what V9.8 hard-coded on every theme); resolveThemeStyles('dark') carries the same values. */
export const V99_DARK_ACCENT_TEXT: Readonly<Record<Exclude<V99ThemeAccentKey, 'cardIdle' | 'cardSelected'> | V101ExtraAccentKey, string>> = {
  moneyPositive: 'text-green-400', moneyNegative: 'text-red-400', warningText: 'text-amber-300', successText: 'text-green-400', infoText: 'text-blue-400', statMoney: 'text-green-500', statInfo: 'text-blue-500',
  rivalText: 'text-pink-400', highlightText: 'text-yellow-400', // V10.1 (SECTION 20BF): the two keys added for the play screen's rival and highlighted figures
};

/**
 * The accent class for a spot where V9.8 hard-coded `v98Class` (a pale colour meant for a dark panel). A theme whose
 * accent is Dark's own keeps `v98Class` exactly — so Dark does not change by a shade — and any other theme (Light,
 * and Retro where it differs) gets its readable accent. A theme object without the key keeps `v98Class` too.
 */
export function v99ThemeAccent(theme: object | null | undefined, key: Exclude<V99ThemeAccentKey, 'cardIdle' | 'cardSelected'> | V101ExtraAccentKey, v98Class: string): string {
  const value = (theme as Record<string, unknown> | null | undefined)?.[key];
  if (typeof value !== 'string' || !value.trim() || value === V99_DARK_ACCENT_TEXT[key]) return v98Class;
  return value;
}

/** Surfaces of the Simple settings screen: V9.8's two for Dark and Light, amber ones for Retro. */
export interface V99SimpleSettingsClasses { box: string; select: string }
export function v99SimpleSettingsClasses(isDark: boolean, isRetro: boolean): V99SimpleSettingsClasses {
  if (isRetro) return { box: 'border-amber-700 bg-amber-950/40', select: 'bg-amber-900 border border-amber-700 text-amber-100' };
  return isDark ? { box: 'border-slate-700 bg-slate-950/60', select: 'bg-slate-800' } : { box: 'border-slate-200 bg-slate-50', select: 'bg-white border' };
}

/** Chrome of the settings window (view switcher, its idle tabs, the close button, the "saved" note). */
export interface V99SettingsShellClasses { switcher: string; tabIdle: string; close: string; note: string }
export function v99SettingsShellClasses(isDark: boolean, isRetro: boolean): V99SettingsShellClasses {
  if (isRetro) return {
    switcher: 'bg-amber-950 border-amber-700',
    tabIdle: 'text-amber-200 hover:text-amber-100 hover:bg-amber-800',
    close: 'bg-amber-800 hover:bg-amber-700 text-amber-100',
    note: 'border-amber-700 text-amber-200 bg-amber-950/40',
  };
  return isDark
    ? { switcher: 'bg-slate-900 border-slate-700', tabIdle: 'text-slate-300 hover:text-white hover:bg-slate-800', close: 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white', note: 'border-slate-700 text-slate-400 bg-slate-950/40' }
    : { switcher: 'bg-slate-100 border-slate-200', tabIdle: 'text-slate-600 hover:text-slate-900 hover:bg-slate-200', close: 'bg-slate-200 hover:bg-slate-300 text-slate-700 hover:text-slate-900', note: 'border-slate-200 text-slate-600 bg-slate-50' };
}

// b5-02 — one number format for game text. `n.toLocaleString()` without a locale follows the BROWSER's language, so a
// German or French player read "$6.000" / "$6 000" — and the assistant's own fact check (verifyGIClaims re-reads the
// numbers out of each sentence, "." being a decimal point) threw the sentence away: "How much money do I have?" was
// answered with "not enough information" for any cash that is not a small round thousand. Every number
// `.toLocaleString()` in the file now names the locale (the literal 'en-AU', which formatMoneyDelta already used;
// identical output to en-US for these numbers, so nothing moves for an English browser); the five Date receivers keep
// the player's own date format. New code should call formatGameNumber or fmtMoney (SECTION 20AQ).

// c4-12 — one money format. The play screen printed money three ways ('$1,000' in the header, '$1000' on the menu
// cards, raw numbers in most toasts and confirmations). The messages, labels and figures of the main component that
// a player reads while playing now go through fmtMoney (SECTION 20AQ): about 180 call sites — menu cards, travel,
// challenge, market, deposit, loan, treasury and day-change messages, the stats panels and the confirmation windows.
// Values below $1,000 read exactly as before. Left as they were: the rival-turn functions (Track R edits them in
// parallel), AI reasoning strings, replay checkpoint labels and engine-side advice text whose format tests pin.

// c1-12 / c2-06 — settings that nothing reads. Verified by reading every occurrence: outside their default, type,
// sanitizer, presets, reset list and their own control in the hub, no code looks at these values. Nothing is removed
// (keys, defaults and saved values stay, the controls still work); the hub says so next to each control.
export const V99_NO_EFFECT_LABEL = 'No effect in this version';
export interface V99InertSetting { key: keyof GameSettingsState; reason: string }
export const V99_INERT_SETTINGS: readonly V99InertSetting[] = [
  { key: 'scenarioEngineV73Enabled', reason: 'Scenarios run the same whether this is on or off. The switch is kept so saved games and scenario presets keep their value.' },
  { key: 'customScenarioBuilderEnabled', reason: 'This version has no scenario builder screen. The switch is kept so saved games keep their value.' },
  { key: 'nationalEventsEnabled', reason: 'Nothing reads this switch — world events follow their own settings. Kept so saved games keep their value.' },
  { key: 'aiPersistentAivsAiEnabled', reason: 'AI-vs-AI matches do not consult this switch in this version.' },
  { key: 'priorityTransparencyEnabled', reason: 'No panel reads this switch in this version.' },
  { key: 'decisionTransparencyExplanationDepth', reason: 'The explanations do not change with this value in this version.' },
  { key: 'projectedOutcomeEnabled', reason: 'It only shows or hides the options below; the projection itself does not check this switch.' },
  { key: 'governanceVetoUsesPerMatch', reason: 'No veto counter reads this value in this version.' },
];
/** Why a setting has no effect, or null for every setting that does something. */
export function v99InertSettingReason(key: string | null | undefined): string | null {
  const hit = V99_INERT_SETTINGS.find(s => s.key === key) || V101_INERT_SETTINGS.find(s => s.key === key); // V10.1 (SECTION 20BG): + the settings V10.1 found that nothing reads
  return hit ? hit.reason : null;
}
/** The "No effect in this version" chip the hub shows next to a control whose setting nothing reads; nothing for any other key. */
export const V99NoEffectChip: React.FC<{ settingKey: string }> = ({ settingKey }) => {
  const reason = v99InertSettingReason(settingKey);
  if (!reason) return null;
  return <span className="ml-2 inline-block align-middle text-[10px] font-semibold px-1.5 py-0.5 rounded border border-current opacity-70 whitespace-nowrap" title={reason} data-testid={`v99-no-effect-${settingKey}`}>{V99_NO_EFFECT_LABEL}</span>;
};

// c2-07 — "Reset …" buttons in the hub's section headers. Each one resets a hand-written GROUP of settings (the
// Team Mode one: more than two hundred, sitting in the header of sections that hold fifteen) at one click, during a
// match too. What they reset is unchanged; V9.9 asks first and says how many settings would change. The count comes
// from running the handler against a preview: while one is installed, the settings dispatcher records the result
// instead of writing it, and the ledger line / Co-Pilot side effect of a reset are skipped.
const V99_SETTINGS_RESET_PREVIEW: { current: GameSettingsState | null } = { current: null };

/** True while a reset is only being previewed (nothing may be written or logged). */
export function v99SettingsPreviewActive(): boolean {
  return V99_SETTINGS_RESET_PREVIEW.current !== null;
}

/**
 * The settings dispatcher calls this first. Outside a preview it returns false and does nothing; during one it applies
 * the write to the preview copy and returns true — the caller must then return without touching state or the ledger.
 */
export function v99SettingsPreviewCapture(keyOrPatch: keyof GameSettingsState | Partial<GameSettingsState> | ((prev: GameSettingsState) => GameSettingsState), newValue: unknown): boolean {
  const cur = V99_SETTINGS_RESET_PREVIEW.current;
  if (cur === null) return false;
  if (typeof keyOrPatch === 'function') V99_SETTINGS_RESET_PREVIEW.current = keyOrPatch(cur);
  else if (typeof keyOrPatch === 'string') V99_SETTINGS_RESET_PREVIEW.current = { ...cur, [keyOrPatch]: newValue } as GameSettingsState;
  else if (keyOrPatch && typeof keyOrPatch === 'object') V99_SETTINGS_RESET_PREVIEW.current = { ...cur, ...keyOrPatch };
  return true;
}

/** The settings whose value differs between two settings objects (deep comparison; internal `_` keys ignored). */
export function v99ChangedSettingKeys(before: GameSettingsState, after: GameSettingsState): string[] {
  const a = before as unknown as Record<string, unknown>;
  const b = after as unknown as Record<string, unknown>;
  return Array.from(new Set([...Object.keys(a), ...Object.keys(b)])).filter(k => !k.startsWith('_') && !settingsValuesEqual(a[k], b[k]));
}

/**
 * Which settings `run` (a reset handler) would change, without changing anything. Null when it cannot be told (the
 * handler threw, or a preview is already running) — the caller then asks without a number.
 */
export function v99PreviewSettingsReset(current: GameSettingsState, run: () => void): string[] | null {
  if (V99_SETTINGS_RESET_PREVIEW.current !== null) return null;
  V99_SETTINGS_RESET_PREVIEW.current = current;
  try {
    run();
    return v99ChangedSettingKeys(current, V99_SETTINGS_RESET_PREVIEW.current || current);
  } catch {
    return null;
  } finally {
    V99_SETTINGS_RESET_PREVIEW.current = null;
  }
}

/** Title of the question a "Reset …" button asks. */
export function v99ResetConfirmTitle(label: string): string {
  return `${String(label || 'Reset settings').replace(/[?.!\s]+$/, '')}?`;
}

/** The question itself: how many settings change, that the button covers a group, and what that means mid-match. */
export function v99ResetConfirmMessage(changedCount: number | null, liveMatch: boolean): string {
  const lead = changedCount === null
    ? 'This puts a whole group of settings back to their defaults.'
    : `This puts ${changedCount} ${changedCount === 1 ? 'setting' : 'settings'} back to ${changedCount === 1 ? 'its default' : 'their defaults'}.`;
  const scope = ' The button resets every setting of the group it names — that can be more than the section it sits in.';
  const live = liveMatch ? ' Rules of the match you are playing (game length, action limits and the like) change at once.' : '';
  return `${lead}${scope}${live} It cannot be undone.`;
}

/** What a reset button says when nothing differs from the defaults. */
export const V99_RESET_NOTHING_TO_DO = 'Nothing to reset — these settings are already at their defaults.';

/** Replaces every handler of a reset registry by its asking version (labels unchanged). */
export function v99WrapResetHandlers(handlers: Record<string, { label: string; fn: () => void }>, wrap: (label: string, fn: () => void) => () => void): void {
  Object.keys(handlers).forEach(key => {
    const h = handlers[key];
    handlers[key] = { label: h.label, fn: wrap(h.label, h.fn) };
  });
}

// "Don't ask me again" could be ticked but never un-ticked. A row in the hub's V9.9 section puts the questions back.
export const V99_DONT_ASK_LABELS: Readonly<Record<V99DontAskType, string>> = { travel: 'travelling', sell: 'selling', challenge: 'taking a challenge', endDay: 'ending a turn with actions left' };

/** The everyday questions the player has silenced, in the fixed order of CONFIRMATION_TYPES_WITH_DONT_ASK. */
export function v99SilencedConfirmations(prefs: Readonly<Partial<Record<string, boolean>>> | null | undefined): V99DontAskType[] {
  return CONFIRMATION_TYPES_WITH_DONT_ASK.filter(t => prefs?.[t] === true);
}

/** One sentence saying which questions are silenced. */
export function v99AskAgainSummary(silenced: readonly V99DontAskType[]): string {
  if (silenced.length === 0) return 'The game asks before travelling, selling, taking a challenge and ending a turn with actions left.';
  const names = silenced.map(t => V99_DONT_ASK_LABELS[t]);
  const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  return `You ticked "Don't ask me again" for ${list}.`;
}

/** The row itself: what is silenced and one button that restores every question. Not a setting — it edits the match's "don't ask" ticks. */
export const V99AskAgainRow: React.FC<{ prefs: Readonly<Partial<Record<string, boolean>>> | null | undefined; onReset: () => void; buttonClassName: string; disabledClassName: string }> = ({ prefs, onReset, buttonClassName, disabledClassName }) => {
  const silenced = v99SilencedConfirmations(prefs);
  return (
    <div className="flex items-center justify-between gap-3" data-testid="v99-ask-again-row">
      <div>
        <div className="font-semibold">Confirmation questions</div>
        <div className="text-sm opacity-75" data-testid="v99-ask-again-summary">{v99AskAgainSummary(silenced)}</div>
      </div>
      <button type="button" data-testid="v99-ask-again" disabled={silenced.length === 0} onClick={onReset} className={`px-4 py-2 rounded font-semibold shrink-0 ${silenced.length === 0 ? disabledClassName : buttonClassName}`}>Ask me again</button>
    </div>
  );
};

// V10.1 (SECTION 20BI): ---- W4A (final review, f1-01): the confirmation dialog takes the keyboard ------------------------------------------------
// V9.9 asks "End Turn?" when actions are unused, but the dialog never took the focus: Space opened it and then neither
// Space nor Enter could answer it (Tab reached its button after ~67 presses through the page behind it). The dialog now
// is an alertdialog, focuses its answer when it opens, keeps Tab inside itself and gives the focus back when it closes.
/** Which control a confirmation focuses when it opens: the everyday questions their "yes" (so Space, Space ends a turn),
 *  anything that pays, deletes or cannot be undone its "Cancel", and the approval dialogs (many answers) the card itself. */
export type V99ConfirmFocusTarget = 'confirm' | 'cancel' | 'card';
export function confirmationInitialFocus(type: string | null | undefined): V99ConfirmFocusTarget {
  if (isDontAskConfirmationType(type)) return 'confirm';
  if (!type || type === 'aiActionApprovalRequest' || type === 'teamAiOverrideRequest') return 'card';
  return 'cancel';
}
export const V99_CONFIRM_TITLE_ID = 'v99-confirm-title';
const V99_DIALOG_FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Tab inside a dialog with `count` focusable controls while control `index` has the focus (-1 = the focus is outside,
 * or on the card): the index to focus instead of the browser's choice, -1 for "the card itself" (nothing focusable),
 * or null when the browser's own step stays inside the dialog.
 */
export function v99TrapFocusStep(count: number, index: number, backwards: boolean): number | null {
  if (count <= 0) return -1;
  if (index < 0 || index >= count) return backwards ? count - 1 : 0;
  if (!backwards && index === count - 1) return 0;
  if (backwards && index === 0) return count - 1;
  return null;
}

/**
 * Focus handling of the confirmation dialog (see above). The focus moves in once the key that opened the dialog is
 * released, so a held Space cannot answer the question it has just asked. On close the focus returns to the control
 * that had it — unless that control was focused by a mouse click, where Space keeps its V9.8 meaning (end turn).
 */
export function useV99ConfirmDialogFocus(open: boolean, type: string | null | undefined, cardRef: React.RefObject<HTMLDivElement | null>, pointerFocusRef: React.RefObject<EventTarget | null>, onEscapeFromField: () => void): void {
  const keyHeldRef = useRef(false);
  const typeRef = useRef(type);
  typeRef.current = type;
  const onEscapeRef = useRef(onEscapeFromField);
  onEscapeRef.current = onEscapeFromField;
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const down = (event: KeyboardEvent) => { if (event.key === ' ' || event.key === 'Enter') keyHeldRef.current = true; };
    const up = () => { keyHeldRef.current = false; };
    window.addEventListener('keydown', down, true);
    window.addEventListener('keyup', up, true);
    window.addEventListener('blur', up);
    return () => { window.removeEventListener('keydown', down, true); window.removeEventListener('keyup', up, true); window.removeEventListener('blur', up); };
  }, []);
  useEffect(() => {
    if (!open || typeof document === 'undefined') return undefined;
    const before = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    const giveBack = before && resolveShortcutFocusKind(before, pointerFocusRef.current) !== 'activatable' ? before : null;
    const focusAnswer = () => {
      const card = cardRef.current;
      if (!card) return;
      const want = confirmationInitialFocus(typeRef.current);
      const answer = want === 'card' ? null : card.querySelector<HTMLElement>(`[data-v99-confirm="${want}"]`);
      (answer ?? card).focus({ preventScroll: true });
    };
    const onKeyUp = () => { document.removeEventListener('keyup', onKeyUp, true); focusAnswer(); };
    if (keyHeldRef.current) document.addEventListener('keyup', onKeyUp, true); else focusAnswer();
    const onKeyDown = (event: KeyboardEvent) => {
      const card = cardRef.current;
      if (!card) return;
      // Escape with the focus on the dialog's own tick box: the game's shortcuts leave keys in a field alone, so the dialog answers it here.
      if ((event.key === 'Escape' || event.key === 'Esc') && event.target instanceof HTMLInputElement && card.contains(event.target)) { event.preventDefault(); onEscapeRef.current(); return; }
      if (event.key !== 'Tab') return;
      const items = Array.from(card.querySelectorAll<HTMLElement>(V99_DIALOG_FOCUSABLE)).filter(el => el.getClientRects().length > 0);
      const active = document.activeElement instanceof HTMLElement ? items.indexOf(document.activeElement) : -1;
      const step = v99TrapFocusStep(items.length, active, event.shiftKey);
      if (step === null) return;
      event.preventDefault();
      (step < 0 ? card : items[step]).focus({ preventScroll: true });
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('keyup', onKeyUp, true);
      document.removeEventListener('keydown', onKeyDown, true);
      if (giveBack && document.contains(giveBack)) giveBack.focus({ preventScroll: true });
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
}

// V10.1 (SECTION 20BI): ---- W4A (final review, f1-06): the toast lane starts below the guided-match panel ------------------------------------------------
/**
 * Wraps a panel that sits directly under the turn row (the first-run goal panel): while it is mounted the toast lane
 * starts under ITS bottom edge, so no toast covers its "Skip tutorial" button or its counters. Same measuring as the
 * turn row and the Turn Digest card; the default layout only (`active` false = nothing is measured).
 */
export const V99ToastLaneBelow: React.FC<{ active: boolean; children: React.ReactNode }> = ({ active, children }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const sync = useCallback(() => {
    if (typeof document === 'undefined' || !ref.current || !document.querySelector(V99_TURN_ROW_SELECTOR)) return;
    v99SyncToastLaneTop(ref.current);
  }, []);
  useV101FrameMeasure(sync, active); // V10.1 (SECTION 20BK): measured once on mount and then at most once per frame (it was a layout effect with no dependency list: a forced layout after every render)
  useEffect(() => {
    if (!active || typeof window === 'undefined') return undefined;
    window.addEventListener('resize', sync);
    window.addEventListener(V99_END_TURN_LAYOUT_EVENT, sync); // the row re-drew by itself (its End Turn came or went) and measured from its own edge
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null;
    const row = document.querySelector(V99_TURN_ROW_SELECTOR);
    if (observer && ref.current) { observer.observe(ref.current); if (row) observer.observe(row); }
    return () => {
      window.removeEventListener('resize', sync);
      window.removeEventListener(V99_END_TURN_LAYOUT_EVENT, sync);
      if (observer) observer.disconnect();
      const rowNow = document.querySelector(V99_TURN_ROW_SELECTOR);
      v99SyncToastLaneTop(rowNow instanceof HTMLElement ? rowNow : null);
    };
  }, [active, sync]);
  return <div ref={ref} data-testid="v99-toast-lane-below">{children}</div>;
};

// V10.1 (SECTION 20BI): ---- W4A (final review, F4-05): the docked pill while the Co-Pilot plays the player's turn ------------------------------------
/** The docked pill's words while the Co-Pilot holds control of the player's turn (null = the usual "YOUR TURN"). The classic pill is V9.8's. */
export function v99CoPilotPillText(copilotHoldsControl: boolean, classicLayout: boolean, isPlayerTurn: boolean): { title: string; status: string } | null {
  return copilotHoldsControl && !classicLayout && isPlayerTurn ? { title: "CO-PILOT'S TURN", status: 'Playing for you' } : null;
}

// V10.1 (SECTION 20BI): ---- W4A (final review, f1-11): the turn row's name ------------------------------------------------------------------------------
/** The accessible name of the docked row: the player's turn and buttons, or only whose turn it is while someone else plays. */
export function v99TurnRowLabel(canAct: boolean): string {
  return canAct ? 'Your turn and quick actions' : 'Turn status';
}

// V10.1 (SECTION 20BI): ---- W4A (final review, f1-13): one End Turn at the top ---------------------------------------------------------------------------
// The header's End Turn and the turn row's copy sat 57 px apart. The row keeps its copy for when the header's button
// has scrolled away (the row stays at the top of the window from 1024 px); while the header's is on screen it is the one.
export const V99_HEADER_END_TURN_SELECTOR = '[data-testid="v9-header-end-turn"]';
/** Sent on the window when the row's End Turn appears or goes, so the End Turn chip measures again. */
export const V99_END_TURN_LAYOUT_EVENT = 'v99-end-turn-layout';
/** The row draws its End Turn only while the header's button is not (fully) on screen. */
export function v99RowEndTurnShown(headerEndTurnFullyInView: boolean): boolean {
  return !headerEndTurnFullyInView;
}
/** True when the header's End Turn button exists and is completely inside the window. */
export function v99HeaderEndTurnFullyInView(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const node = document.querySelector(V99_HEADER_END_TURN_SELECTOR);
  if (!node) return false;
  const box = node.getBoundingClientRect();
  return box.height > 0 && box.width > 0 && box.top >= 0 && box.left >= 0 && box.bottom <= window.innerHeight && box.right <= window.innerWidth;
}
/** Tracks v99HeaderEndTurnFullyInView for the turn row (measured after every render, on scroll and on resize). */
export function useV99HeaderEndTurnInView(): boolean {
  const [inView, setInView] = useState(false);
  const measure = useCallback(() => { const now = v99HeaderEndTurnFullyInView(); setInView(previous => (previous === now ? previous : now)); }, []);
  useV101FrameMeasure(measure); // V10.1 (SECTION 20BK): measured once on mount and then at most once per frame (it was a layout effect with no dependency list: a forced layout after every render)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let frame = 0;
    const onMove = () => { if (frame) return; frame = window.requestAnimationFrame(() => { frame = 0; measure(); }); };
    window.addEventListener('scroll', onMove, { passive: true });
    window.addEventListener('resize', onMove);
    return () => { window.removeEventListener('scroll', onMove); window.removeEventListener('resize', onMove); if (frame) window.cancelAnimationFrame(frame); };
  }, [measure]);
  useEffect(() => { if (typeof window !== 'undefined') window.dispatchEvent(new Event(V99_END_TURN_LAYOUT_EVENT)); }, [inView]);
  return inView;
}

// V10.1 (SECTION 20BI): ---- W4A (final review, f1-09): the pickers start at the top too ------------------------------------------------------------------
/** The screen part of the scroll key: the game mode, plus the difficulty / scenario picker that replaces the main menu. */
export function v99ScrollScreenKey(gameMode: unknown, pickerOpen: boolean): string {
  return `${String(gameMode || '')}${pickerOpen ? ':picker' : ''}`;
}

// V10.1 (SECTION 20BI): ---- W4A (final review, f1-04): Light theme — the last unreadable surfaces --------------------------------------------------------
/** The end screen's analytics cards: translucent slate on the dark themes (V9.8); on Light an opaque dark card, so their pale text reads (it was pale text on mid-grey). */
export function v99DebriefCardClass(darkSurface: boolean): string {
  return darkSurface ? 'bg-slate-900/60' : 'bg-slate-900 text-gray-100';
}
/** The end screen's summary strips ("What happened", "Stakeholders" …): a tint on the dark themes (V9.8), the same opaque dark card on Light. */
export function v99DebriefStripClass(darkSurface: boolean): string {
  return darkSurface ? 'bg-black/20' : 'bg-slate-900 text-gray-100';
}
/** "+ pro" / "− con" lines of a strategic decision: the dark themes' pale accents, or ones that read on a white card. */
export function v99ProConClasses(theme: { moneyPositive?: unknown } | null | undefined): { pro: string; con: string } {
  return theme && theme.moneyPositive === 'text-green-700' ? { pro: 'text-emerald-700', con: 'text-rose-700' } : { pro: 'text-emerald-300', con: 'text-rose-300' };
}
/** The rival's figure in the match standing: V9.8's pale pink on the dark themes, a pink that reads on Light's white card. */
export function v99RivalFigureClass(theme: { moneyPositive?: unknown } | null | undefined): string {
  return theme && theme.moneyPositive === 'text-green-700' ? 'text-pink-700' : 'text-pink-400';
}
/** The docked "YOUR TURN" pill on Light: white on green-500 was 2.2:1; green-700 reads. Every other case keeps the theme's colour. */
export function v99YourTurnPillTone(successClass: string, docked: boolean, darkSurface: boolean): string {
  return docked && !darkSurface ? 'bg-green-700' : successClass;
}

// ---- Package W4B1 (leftovers 5 and 6) ----------------------------------------------------------------------------------
/** The small print under the match standing: both sides' cash and net worth. (It printed "$Scientist AI Cash $1,100" — a stray "$" before the rival's name.) */
export function v99StandingDetailLine(i: { cash: number; netWorth: number; rivalName: string; rivalCash: number; rivalNetWorth: number }): string {
  return `Cash ${fmtMoney(i.cash)} • Net Worth ${fmtMoney(i.netWorth)} | ${i.rivalName} Cash ${fmtMoney(i.rivalCash)} • Net Worth ${fmtMoney(i.rivalNetWorth)}`;
}

/**
 * Whether the toast lane takes its "a window is open" place (bottom right, above the window). The Replay Studio is a
 * window too, but on the main menu and the end screen nothing registered it as one, so a toast sat on its Close button.
 */
export function v99ToastLaneWindowOpen(blockingModalOpen: boolean, replayStudioOpen: boolean): boolean {
  return blockingModalOpen || replayStudioOpen;
}


// ---- Package W4B1 (leftover 13): End Turn stays in reach ---------------------------------------------------------------
// In the default layout every End Turn button scrolls with the page: the match header's, the turn row's (sticky only
// inside the advice block, and only from 1024 px) and the bottom action bar's. At 1280 x 720 none was on screen below
// scrollY ≈ 880; on a phone between ≈ 320 and 480 and below ≈ 1400. V9.8's floating bar was always there — and always
// over the page. The chip below is drawn only while none of those buttons is on screen: one small button in the
// bottom-right corner (under the toast lane's line, clear of the classic bar's place), with the actions left beside it
// from 640 px. It runs the header button's own handler. The classic layout keeps its floating bar and gets no chip.

/** Every End Turn button of the default play screen (the chip is not one of them). */
export const V99_END_TURN_BUTTON_SELECTOR = '[data-testid="v9-header-end-turn"], [data-testid="v99-turn-row"] [data-quick-action="end_turn"], [data-action-id="endTurn"]';

/** True when a box is on screen enough to be seen and pressed: at least half of it, both ways, inside the window. */
export function v99BoxInView(box: { top: number; bottom: number; left: number; right: number }, viewportWidth: number, viewportHeight: number): boolean {
  const height = box.bottom - box.top, width = box.right - box.left;
  if (!(height > 0) || !(width > 0) || !(viewportWidth > 0) || !(viewportHeight > 0)) return false;
  const seenY = Math.min(box.bottom, viewportHeight) - Math.max(box.top, 0);
  const seenX = Math.min(box.right, viewportWidth) - Math.max(box.left, 0);
  return seenY >= height / 2 && seenX >= width / 2;
}

/** The chip is drawn in the default layout, while the player can end the turn and no End Turn button is on screen. */
export function v99EndTurnChipShown(i: { classicLayout: boolean; canEndTurn: boolean; endTurnInView: boolean }): boolean {
  return !i.classicLayout && i.canEndTurn && !i.endTurnInView;
}

/** The chip's words: the header button's own. */
export function v99EndTurnChipLabel(finalDay: boolean, noActionsLeft: boolean): string {
  return `⏭ End Turn${finalDay ? ' — finish match' : noActionsLeft ? ' — no actions left' : ''}`;
}

/** Bottom-right, under every window (their overlays start at z-50) and above the page; never as wide as the screen. */
export const V99_END_TURN_CHIP_CLASS = 'fixed bottom-3 right-3 z-40 max-w-[calc(100vw-1.5rem)] flex items-center gap-2 rounded-xl border px-2 py-1.5';

export interface V99EndTurnChipProps { theme: V9Theme; label: string; /** "2 actions" — shown from 640 px. */ status: string | null; /** No actions left: the button is the primary one, as in the header. */ emphasised: boolean; onEndTurn: () => void }

/** The chip. Hook-free. */
export function V99EndTurnChip(props: V99EndTurnChipProps): React.ReactElement {
  const { theme } = props;
  return (
    <div className={`${V99_END_TURN_CHIP_CLASS} ${theme.card} ${theme.border} ${theme.shadow}`} data-testid="v99-end-turn-chip" role="group" aria-label="End your turn">
      {props.status && <span className="hidden sm:inline text-xs font-semibold opacity-80 pl-1" data-testid="v99-end-turn-chip-status">Your turn · {props.status}</span>}
      <button type="button" onClick={props.onEndTurn} className={`${props.emphasised ? `${theme.button} text-white` : theme.buttonSecondary} rounded-lg px-3 py-1.5 text-sm font-bold min-h-[44px]`} data-testid="v99-end-turn-chip-button">{props.label}</button>
    </div>
  );
}

/** Watches the End Turn buttons while the player can end the turn and draws the chip once none of them is on screen. */
export const V99EndTurnInView: React.FC<V99EndTurnChipProps & { classicLayout: boolean; canEndTurn: boolean }> = (props) => {
  const [endTurnInView, setEndTurnInView] = useState(true);
  const watching = !props.classicLayout && props.canEndTurn;
  const measure = useCallback(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    let found = false;
    document.querySelectorAll(V99_END_TURN_BUTTON_SELECTOR).forEach(node => {
      if (found || (node instanceof HTMLButtonElement && node.disabled)) return;
      if (v99BoxInView(node.getBoundingClientRect(), window.innerWidth, window.innerHeight)) found = true;
    });
    setEndTurnInView(previous => (previous === found ? previous : found));
  }, []);
  // After every render (the buttons come and go with the layout, the page grows and shrinks) …
  useV101FrameMeasure(measure, watching); // V10.1 (SECTION 20BK): measured once on mount and then at most once per frame (it was a layout effect with no dependency list: a forced layout after every render)
  // … and whenever the page is scrolled or the window resized (once per frame).
  useEffect(() => {
    if (!watching) { setEndTurnInView(true); return undefined; }
    if (typeof window === 'undefined') return undefined;
    let frame = 0;
    const onMove = () => { if (frame) return; frame = window.requestAnimationFrame(() => { frame = 0; measure(); }); };
    window.addEventListener('scroll', onMove, { passive: true });
    window.addEventListener('resize', onMove);
    window.addEventListener(V99_END_TURN_LAYOUT_EVENT, onMove); // W4A (f1-13): the turn row's End Turn came or went
    return () => { window.removeEventListener('scroll', onMove); window.removeEventListener('resize', onMove); window.removeEventListener(V99_END_TURN_LAYOUT_EVENT, onMove); if (frame) window.cancelAnimationFrame(frame); };
  }, [watching, measure]);
  if (!v99EndTurnChipShown({ classicLayout: props.classicLayout, canEndTurn: props.canEndTurn, endTurnInView })) return null;
  return <V99EndTurnChip theme={props.theme} label={props.label} status={props.status} emphasised={props.emphasised} onEndTurn={props.onEndTurn} />;
};


