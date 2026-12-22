// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { KEYBOARD_SHORTCUTS } from '../data/regions-challenges-goods';
import { type StrategyPlannerState } from '../rival/decision-systems';
import { type FirstRunState, isFirstRunActionVisible } from './first-run';
// </imports>
// ============================================================================
// SECTION 20BF: V10.1 PLAY SCREEN & ACCESSIBILITY — BUTTONS THAT WORK, MENUS THAT FIT, TEXT YOU CAN READ
// ============================================================================
// <<V101-SLOT UI begin>>
// ----------------------------------------------------------------------------
// V10.1 (SECTION 20BF): work package UI. Every fix below is to what the player SEES or can DO with the keyboard; none changes how a match plays
// and nothing here is saved in a match (no new match state). It therefore applies to every match, older saves and Classic rules included.
//
// U1 Strategy Planner (every match). The Dock / Launcher entry set showStrategyPlannerModal, but StrategyPlannerModal was never mounted: an invisible
//    blocking surface hid the dock, the toasts and every shortcut, and Escape cleared a DIFFERENT flag so the next sync re-opened it. The modal is now
//    mounted (inside a local error boundary, with its own session-only plan state: the game does not run plans, so nothing is written to the match),
//    closing clears every alias flag of the surface (v101EscapeFlagPatch, v101PlannerClosePatch), and the Launcher's Notifications entry opens the
//    notification history it always claimed to.
// U2 "More" menu (every match). V101MorePopover measures its button and keeps the panel on screen (v101PopoverPlacement); Settings and Help get labels.
// U3 Keyboard (every match). Shortcuts go through the same availability check as the buttons (v101ShortcutGate); Escape always backs out of a slider,
//    dropdown or empty field (v101EscapeFieldRule), is left alone while a text field holds text or an IME is composing; chips advertise only real keys
//    (v101AdvertisedHotkey); a "/" typed in a text field is text; a slider drag released over the Settings backdrop does not close it
//    (v101BackdropClickCloses); the wager slider moves in $10 / $25 steps (v101WagerStep); smooth scrolls honour Reduce Motion (v101ScrollBehavior);
//    "Max Visible" notifications are honoured (v101ToastLaneLimit).
// U4 Styles (every match). V101StyleProbe notices that the Tailwind CDN did not apply and says so, in plain inline-styled text (v101StyleProbeDecision).
// U5 Dialogs (every match). The ten core modals are dialogs: role, aria-modal, aria-labelledby, focus moves in, Tab is trapped ONLY while
//    accessibilitySettings.trapFocusInModals is not false, Escape always closes, focus returns to the opener (v101DialogProps).
// U6 Readable (every match). v99ThemeAccent gains rivalText and highlightText; Dark returns the very classes it did before, Light reads on white; the
//    light primary button is blue-600. Text size: accessibilitySettings.textScaleMultiplier (0.8 to 1.5, default 1.0) now scales the page (html font
//    size for rem-based text, a CSS variable for the 9/10/11 px literals) with A- / A+ / Reset in Settings > Accessibility. At 1.0 nothing is emitted.
// Suite v101ui (runV101PlayScreenSelfTests).
// ----------------------------------------------------------------------------

/** The accent keys V10.1 adds to the semantic accents of resolveThemeStyles (Dark keeps the pink-400 / yellow-400 the play screen hard-coded). */
export type V101ExtraAccentKey = 'rivalText' | 'highlightText';

// ---- U1: the surface flags (Escape and the rescue clear every alias) ----------------------------------------------------------------------------------------
export interface V101SurfaceFlagEntry { flags: readonly string[]; surfaceId: string }
/** The surface-to-flags table GlobalUISurfaceManager.syncWithUIState last used (it sets this on every sync); null before the first sync. */
export const v101SurfaceFlagSink: { current: ReadonlyArray<V101SurfaceFlagEntry> | null } = { current: null };
/** The aliases the sink holds at runtime, kept here so the rule is testable without a mounted game. */
export const V101_STATIC_SURFACE_ALIASES: ReadonlyArray<V101SurfaceFlagEntry> = [
  { flags: ['showStrategyPlanner', 'showStrategyPlannerModal'], surfaceId: 'strategy_planner' },
  { flags: ['showNotifications', 'showNotificationDrawer'], surfaceId: 'notification_drawer' },
  { flags: ['showHelp', 'showAskGameAi'], surfaceId: 'ask_game_ai' },
];
/** What Escape sets on uiState when it closes `surfaceId`: its main flag, and every alias flag that is currently on (so the next sync cannot re-open it). */
export function v101EscapeFlagPatch(surfaceId: string, mainFlag: string, uiState: unknown): Record<string, boolean> {
  const patch: Record<string, boolean> = { [mainFlag]: false };
  const ui = uiState && typeof uiState === 'object' ? uiState as Record<string, unknown> : {};
  const table = v101SurfaceFlagSink.current || V101_STATIC_SURFACE_ALIASES;
  for (const entry of table) {
    if (entry.surfaceId !== surfaceId) continue;
    for (const flag of entry.flags) if (flag !== mainFlag && ui[flag]) patch[flag] = false;
  }
  return patch;
}
/** What closing the Strategy Planner clears: both names of its flag. */
export function v101PlannerClosePatch(): { showStrategyPlanner: false; showStrategyPlannerModal: false } {
  return { showStrategyPlanner: false, showStrategyPlannerModal: false };
}
/** The planner state a modal update carries (the planner only changes strategyPlannerState), or null when it carries none. */
export function v101PlannerSessionFrom(next: unknown): StrategyPlannerState | null {
  if (!next || typeof next !== 'object') return null;
  const state: unknown = (next as { strategyPlannerState?: unknown }).strategyPlannerState;
  return state && typeof state === 'object' ? state as StrategyPlannerState : null;
}
/** The game state the planner modal reads: the live one, with the planner's own session state laid over strategyPlannerState (a copy; the match is not touched). */
export function v101PlannerView<T extends object>(gameState: T, session: StrategyPlannerState | null): T {
  return session ? { ...gameState, strategyPlannerState: session } : gameState;
}

// ---- U3b: pre-action notices (diplomacy, strategy divergence, Background AI) ---------------------------------------------------------------------------------
export const V101_NOTICE_CONTINUE_KINDS: readonly string[] = ['gi3_continue_action', 'bg_continue_action', 'dn_continue_break'];
/** The Intelligence feed without the notice whose Continue button was just pressed (a copy; a plain "Do It" press removes nothing). A stale copy of the notice could otherwise be pressed again and run an action its label no longer names. */
export function v101FeedWithoutNotice<T extends { buttons?: ReadonlyArray<{ kind: string; candidateId?: string | null }> }>(feed: readonly T[], pressed: { kind: string; candidateId?: string | null }): T[] {
  if (!V101_NOTICE_CONTINUE_KINDS.includes(pressed.kind)) return [...feed];
  return feed.filter(answer => !(answer.buttons || []).some(b => b.kind === pressed.kind && b.candidateId === pressed.candidateId));
}

// ---- U2b: map markers on a phone ---------------------------------------------------------------------------------------------------------------------------
/** Extra classes for a region's map marker: on a phone ACT (5% from NSW on a ~310 px map) sat on top of NSW, so tapping NSW often chose ACT: it is nudged left; the classic look's TAS is centred on the bottom edge of a clipped box, so it is lifted. Pure presentation. */
export function v101MapMarkerNudge(code: string, enhanced: boolean): string {
  if (code === 'ACT') return enhanced ? 'max-sm:-ml-8' : 'max-sm:-ml-12';
  if (code === 'TAS' && !enhanced) return '-mt-8';
  return '';
}

// ---- U2: a popover that stays on screen ---------------------------------------------------------------------------------------------------------------
export interface V101PopoverInput { anchorLeft: number; anchorRight: number; anchorTop: number; anchorBottom: number; panelWidth: number; panelHeight: number; viewportWidth: number; viewportHeight: number; margin?: number }
export interface V101PopoverPlacement {
  /** 'right': the panel's right edge is the button's (the old look); 'left': its left edge is the button's; 'clamped': neither fits, so it is pushed inside the window. */
  side: 'right' | 'left' | 'clamped';
  /** Offset in px of the panel's left edge from the button's left edge. */
  left: number;
  vertical: 'below' | 'above';
  /** Largest height in px the panel may take on its side (it scrolls past that). */
  maxHeight: number;
}
/** Where a popover opened from a button goes so that it is fully inside the window: prefers the old right-aligned look, then left-aligned, then clamped. */
export function v101PopoverPlacement(input: V101PopoverInput): V101PopoverPlacement {
  const n = (v: number, fallback = 0) => (Number.isFinite(v) ? v : fallback);
  const m = Math.max(0, n(input.margin ?? 8, 8));
  const vw = Math.max(0, n(input.viewportWidth)), vh = Math.max(0, n(input.viewportHeight));
  const width = Math.max(0, Math.min(n(input.panelWidth), vw - 2 * m));
  const rightAligned = n(input.anchorRight) - width;
  const leftAligned = n(input.anchorLeft);
  const fits = (x: number) => x >= m && x + width <= vw - m;
  let side: V101PopoverPlacement['side'] = 'clamped';
  let x = Math.min(Math.max(m, rightAligned), Math.max(m, vw - m - width));
  if (fits(rightAligned)) { side = 'right'; x = rightAligned; } else if (fits(leftAligned)) { side = 'left'; x = leftAligned; }
  const gap = 8;
  const below = vh - n(input.anchorBottom) - m - gap;
  const above = n(input.anchorTop) - m - gap;
  const height = Math.max(0, n(input.panelHeight));
  const vertical: V101PopoverPlacement['vertical'] = height <= below || below >= above ? 'below' : 'above';
  const room = vertical === 'below' ? below : above;
  return { side, left: Math.round(x - n(input.anchorLeft)), vertical, maxHeight: Math.max(120, Math.floor(room)) };
}
/** True when two placements are the same (the More panel re-measures on every scroll frame and keeps the old object when nothing moved, so a scroll does not re-render it for nothing). */
export function v101SamePlacement(a: V101PopoverPlacement | null | undefined, b: V101PopoverPlacement | null | undefined): boolean {
  return Boolean(a && b && a.side === b.side && a.left === b.left && a.vertical === b.vertical && a.maxHeight === b.maxHeight);
}
/** V10.1 (SECTION 20BF, final verification): the line the Resource Market shows under its quote when "Buy Selected" would be refused or cut short. A toast cannot say it (toasts wait while a modal is open, so a refused purchase gave no sign at all); null when the purchase is fine. */
export function v101MarketShortfallNote(total: number, cash: number, quantity: number, freeSlots: number): string | null {
  const money = (v: number) => `$${Math.round(v).toLocaleString('en-US')}`;
  if (!Number.isFinite(total) || !Number.isFinite(cash)) return null;
  if (freeSlots <= 0) return 'Your inventory is full: sell or use something first.';
  if (total > cash) return `Not enough money: this costs ${money(total)} and you have ${money(cash)} (${money(total - cash)} short).`;
  if (Number.isFinite(quantity) && Number.isFinite(freeSlots) && quantity > freeSlots) return `Only ${freeSlots} inventory slot${freeSlots === 1 ? ' is' : 's are'} free, so only ${freeSlots} would be bought.`;
  return null;
}
/** Text for the icon-only entries of the More menu (they were blank squares when the menu was clipped). Everything else keeps its own label. */
export const V101_MORE_MENU_LABELS: Readonly<Record<string, string>> = { settings: 'Settings', help: 'Help', teamAiSettings: 'AI & teams' };
export function v101MoreMenuDescriptor<T extends { id: string; label: string }>(descriptor: T): T {
  const label = V101_MORE_MENU_LABELS[descriptor?.id];
  return descriptor && !descriptor.label && label ? { ...descriptor, label } : descriptor;
}
const v101UseIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
export interface V101MorePopoverProps { open: boolean; onToggle: () => void; buttonClassName: string; panelClassName: string; children?: React.ReactNode }
/** V10.1 (SECTION 20BF): a click inside the More panel closes it when it landed on (or inside) a button, i.e. a choice was made. */
export function v101MorePanelClickCloses(target: unknown): boolean {
  const hit = target as { closest?: (selector: string) => unknown } | null;
  return Boolean(hit && typeof hit.closest === 'function' && hit.closest('button'));
}
/** The simplified action bar's "More" button and its panel: the panel is measured on open and never leaves the window; Escape closes it. */
export function V101MorePopover(props: V101MorePopoverProps): React.ReactElement {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [placement, setPlacement] = useState<V101PopoverPlacement | null>(null);
  const { open, onToggle } = props;
  v101UseIsoLayoutEffect(() => {
    if (!open) { setPlacement(null); return undefined; }
    const measure = () => {
      try {
        const wrap = wrapRef.current, panel = panelRef.current;
        if (!wrap || !panel) return;
        const a = wrap.getBoundingClientRect();
        const next = v101PopoverPlacement({ anchorLeft: a.left, anchorRight: a.right, anchorTop: a.top, anchorBottom: a.bottom, panelWidth: panel.scrollWidth || panel.offsetWidth, panelHeight: panel.scrollHeight || panel.offsetHeight, viewportWidth: window.innerWidth, viewportHeight: window.innerHeight });
        setPlacement(prev => (v101SamePlacement(prev, next) && prev ? prev : next));
      } catch { /* no layout (a test renderer): the panel keeps its default right-aligned place */ }
    };
    measure();
    // V10.1 (SECTION 20BF, final verification): "View All Actions" opens this menu and then smooth-scrolls the action bar into view; the panel was measured once, mid-scroll, and
    // stayed "above" the button, so when the scroll ended (button near the top of the window) every item was off-screen. It is measured again whenever the page scrolls.
    let frame = 0;
    const onScroll = () => { if (frame) return; frame = window.requestAnimationFrame(() => { frame = 0; measure(); }); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !e.shiftKey) onToggle(); };
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('keydown', onKey);
    return () => { if (frame) window.cancelAnimationFrame(frame); window.removeEventListener('resize', measure); window.removeEventListener('scroll', onScroll, true); window.removeEventListener('keydown', onKey); };
  }, [open, onToggle]);
  const panelStyle: React.CSSProperties | undefined = placement
    ? { left: placement.left, right: 'auto', maxHeight: placement.maxHeight, overflowY: 'auto', maxWidth: 'calc(100vw - 16px)' }
    : { maxWidth: 'calc(100vw - 16px)' };
  return (
    <div className="relative" ref={wrapRef} data-testid="v101-more-popover">
      <button type="button" onClick={onToggle} className={props.buttonClassName} aria-expanded={open} aria-haspopup="true">
        <span>⋯</span>
        <span>More</span>
      </button>
      {open && (
        <div ref={panelRef} className={`absolute ${placement?.vertical === 'above' ? 'bottom-full mb-2' : 'mt-2'} ${placement ? '' : 'right-0'} ${props.panelClassName}`} style={panelStyle} data-testid="v101-more-panel" data-side={placement?.side || 'right'} onClick={(e) => { if (v101MorePanelClickCloses(e.target)) onToggle(); /* a choice made: the menu gets out of the way of the window it opened */ }}>
          {props.children}
        </div>
      )}
    </div>
  );
}

// ---- U3: keyboard --------------------------------------------------------------------------------------------------------------------------------------
/** The action-bar button each opening shortcut stands for (the shortcut is allowed exactly when that button would be shown). */
export const V101_SHORTCUT_BUTTON_IDS: Readonly<Record<string, string>> = {
  openChallenges: 'challenges', openResources: 'market', openResourceMarket: 'resourceMarket', openWorkshop: 'workshop', openTravel: 'travel', openNegotiations: 'negotiations',
};
const V101_SHORTCUT_NAMES: Readonly<Record<string, string>> = {
  openChallenges: 'Challenges', openResources: 'The Sell Market', openResourceMarket: 'The Resource Market', openWorkshop: 'The Workshop', openTravel: 'Travel', openNegotiations: 'Negotiations',
};
export interface V101ShortcutGateInput {
  /** The guided first match's state (null: no first match, everything is shown). */
  firstRun: FirstRunState | null;
  /** The window this key opens is already open (its own key still closes it). */
  alreadyOpen: boolean;
}
export interface V101ShortcutGateResult { allowed: boolean; message: string }
/** Whether a shortcut may run now. The buttons hide what the guided first match has not unlocked; the keys used to open those anyway. (The Negotiations button is not hidden with negotiation mode off, so N is not gated on it either.) */
export function v101ShortcutGate(action: string, input: V101ShortcutGateInput): V101ShortcutGateResult {
  const allowed: V101ShortcutGateResult = { allowed: true, message: '' };
  const buttonId = V101_SHORTCUT_BUTTON_IDS[action];
  if (!buttonId || input.alreadyOpen) return allowed;
  const name = V101_SHORTCUT_NAMES[action] || 'That';
  if (!isFirstRunActionVisible(input.firstRun, buttonId)) return { allowed: false, message: `${name} is not unlocked yet in your first match. It opens up as you play.` };
  return allowed;
}

/** What Escape does when it comes from a focused field: 'close' (let go of the field and go on to close the window), 'blur' (the field holds text: it only loses focus), 'rescue' (Shift+Escape: the UI rescue), 'ignore' (not ours). */
export type V101EscapeFieldDecision = 'close' | 'blur' | 'rescue' | 'ignore';
export interface V101EscapeFieldEvent { key?: unknown; shiftKey?: boolean; ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean; isComposing?: boolean; keyCode?: number; target?: EventTarget | null }
/** True for an element the player types text into (text-like inputs, textareas, contenteditable and role=textbox). */
export function v101IsTextEntry(target: unknown): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as { tagName?: unknown; type?: unknown; isContentEditable?: unknown; getAttribute?: (name: string) => string | null };
  const tag = typeof el.tagName === 'string' ? el.tagName.toLowerCase() : '';
  if (tag === 'textarea') return true;
  if (tag === 'input') {
    const type = typeof el.type === 'string' ? el.type.toLowerCase() : 'text';
    return ['text', 'search', 'email', 'url', 'tel', 'password', 'number', ''].includes(type);
  }
  return el.isContentEditable === true || (typeof el.getAttribute === 'function' && (el.getAttribute('contenteditable') === 'true' || el.getAttribute('role') === 'textbox'));
}
function v101FieldHoldsText(target: unknown): boolean {
  const el = target as { value?: unknown; textContent?: unknown } | null;
  if (!el) return false;
  if (typeof el.value === 'string') return el.value.length > 0;
  return typeof el.textContent === 'string' && el.textContent.trim().length > 0;
}
/** The Escape rule for a key pressed in a focused field: a slider, dropdown, checkbox or empty field never swallows Escape; a field with text keeps it for itself (it loses focus, a second Escape closes); an IME composition and every other key are left alone. */
export function v101EscapeFieldRule(event: V101EscapeFieldEvent): V101EscapeFieldDecision {
  if (event.key !== 'Escape' && event.key !== 'Esc') return 'ignore';
  if (event.isComposing === true || event.keyCode === 229) return 'ignore';
  if (event.shiftKey) return 'rescue';
  if (event.ctrlKey || event.metaKey || event.altKey) return 'ignore';
  return v101IsTextEntry(event.target) && v101FieldHoldsText(event.target) ? 'blur' : 'close';
}
/** Takes focus off a field (never throws). */
export function v101BlurTarget(target: EventTarget | null): void {
  try { const el = target as { blur?: () => void } | null; if (el && typeof el.blur === 'function') el.blur(); } catch { /* a node without blur: nothing to let go of */ }
}

/** The key a chip shows, or null when pressing it would do nothing: only keys KEYBOARD_SHORTCUTS (and Ctrl+S, handled beside it) answer are advertised. */
export function v101AdvertisedHotkey(hotkey: unknown): string | null {
  if (typeof hotkey !== 'string' || !hotkey.trim()) return null;
  const shown = hotkey.trim();
  const lower = shown.toLowerCase();
  if (lower === 'ctrl+s') return shown;
  const key = lower === 'space' ? ' ' : lower;
  return Object.prototype.hasOwnProperty.call(KEYBOARD_SHORTCUTS, key) ? shown : null;
}

/** A click closes a backdrop-click window only when the press began on the backdrop too (null: no press seen, as with a keyboard-made click). */
export function v101BackdropClickCloses(pressBeganOnBackdrop: boolean | null, clickIsOnBackdrop: boolean): boolean {
  return clickIsOnBackdrop && pressBeganOnBackdrop !== false;
}
/** Step of the challenge wager sliders (the minimum stake is $50, so both grids include it): $10 up to a $500 range, $25 above; $1 steps were 450 key presses long. */
export function v101WagerStep(maxWager: unknown): number {
  const max = typeof maxWager === 'number' && Number.isFinite(maxWager) ? maxWager : 0;
  return max > 500 ? 25 : 10;
}
/** The scroll behaviour to ask for: instant when Reduce Motion is on in the game (data-motion="reduced") or the OS asks for it, otherwise smooth. */
export function v101ScrollBehaviorFor(gameMotion: string | null | undefined, osPrefersReduced: boolean): 'auto' | 'smooth' {
  return gameMotion === 'reduced' || osPrefersReduced ? 'auto' : 'smooth';
}
export function v101ScrollBehavior(): 'auto' | 'smooth' {
  try {
    if (typeof document === 'undefined') return 'smooth';
    const motion = document.querySelector('[data-v94]')?.getAttribute('data-motion');
    const os = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return v101ScrollBehaviorFor(motion, os);
  } catch { return 'smooth'; }
}
/** How many toasts the lane shows: the Max Visible setting (0 = unlimited), 3 when it is missing. It was hard-capped at 3, so 5, 10, 20 and Unlimited all showed 3. */
export function v101ToastLaneLimit(maxVisible: unknown, available: number): number {
  const n = typeof maxVisible === 'number' && Number.isFinite(maxVisible) ? Math.floor(maxVisible) : 3;
  return n <= 0 ? Math.max(0, available) : Math.min(n, 50);
}
/** Extra classes for a lane that can hold more than the default three: it scrolls inside the window instead of running off it. */
/** The toast lane takes pointer events only when it scrolls (more than three toasts); otherwise it stays click-through. */
export function v101ToastLanePointerClass(maxVisible: unknown): string { return v101ToastLaneExtraClass(maxVisible) ? 'pointer-events-auto' : 'pointer-events-none'; }
export function v101ToastLaneExtraClass(maxVisible: unknown): string {
  const n = typeof maxVisible === 'number' && Number.isFinite(maxVisible) ? Math.floor(maxVisible) : 3;
  return n <= 0 || n > 3 ? ' max-h-[calc(100dvh-8rem)] overflow-y-auto' : '';
}

// ---- U5: the core modals as dialogs --------------------------------------------------------------------------------------------------------------------
export function v101DialogTitleId(id: string): string { return `v101-dialog-title-${id}`; }
const V101_FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
/** The controls inside `root` that Tab can reach (visible ones only). */
export function v101FocusableWithin(root: ParentNode): HTMLElement[] {
  try {
    return Array.from(root.querySelectorAll<HTMLElement>(V101_FOCUSABLE)).filter(el => typeof el.getClientRects !== 'function' || el.getClientRects().length > 0);
  } catch { return []; }
}
/** Where Tab / Shift+Tab goes inside a trapped dialog: the index to focus when the browser's own move would leave (or has left) the dialog, or null to let the browser move. */
export function v101TabWrapTarget(count: number, activeIndex: number, shift: boolean): number | null {
  if (!(count > 0)) return null;
  if (activeIndex < 0) return shift ? count - 1 : 0;
  if (shift && activeIndex === 0) return count - 1;
  if (!shift && activeIndex === count - 1) return 0;
  return null;
}
const V101_DIALOG_OPENERS = new Map<string, HTMLElement | null>();
const V101_DIALOG_REFS = new Map<string, (el: HTMLDivElement | null) => void>();
function v101FocusDialog(el: HTMLElement): void {
  try {
    if (!el.isConnected) return;
    const active = document.activeElement;
    if (active && active !== document.body && el.contains(active)) return;
    const first = v101FocusableWithin(el)[0];
    if (first) { first.focus(); return; }
    el.style.outline = 'none';
    el.focus();
  } catch { /* focus is a nicety: a dialog that cannot take it still works */ }
}
/** One stable ref callback per dialog id (so a re-render does not run it again): moves focus into the dialog after the surface manager has noted the opener, and gives focus back to the opener when the dialog goes. */
function v101DialogRef(id: string): (el: HTMLDivElement | null) => void {
  let callback = V101_DIALOG_REFS.get(id);
  if (!callback) {
    callback = (el: HTMLDivElement | null) => {
      try {
        if (el) {
          V101_DIALOG_OPENERS.set(id, typeof document !== 'undefined' ? document.activeElement as HTMLElement | null : null);
          if (typeof setTimeout === 'function') setTimeout(() => v101FocusDialog(el), 0);
        } else {
          const opener = V101_DIALOG_OPENERS.get(id) || null;
          V101_DIALOG_OPENERS.delete(id);
          const active = typeof document !== 'undefined' ? document.activeElement : null;
          if (opener && opener.isConnected && (!active || active === document.body) && typeof opener.focus === 'function') opener.focus();
        }
      } catch { /* never let focus handling break a window */ }
    };
    V101_DIALOG_REFS.set(id, callback);
  }
  return callback;
}
/** Props that make a modal's panel a dialog: role, aria-modal, aria-labelledby (the heading must carry id={v101DialogTitleId(id)}), focus in on open, and a Tab trap only while `trapFocus` is on (Settings > Accessibility > Focus Trapping). Escape is the game's own and always closes. */
export function v101DialogProps(id: string, trapFocus: boolean): React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement> {
  return {
    role: 'dialog',
    'aria-modal': true,
    'aria-labelledby': v101DialogTitleId(id),
    tabIndex: -1,
    ref: v101DialogRef(id),
    onKeyDown: trapFocus ? (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key !== 'Tab' || e.defaultPrevented) return;
      const nodes = v101FocusableWithin(e.currentTarget);
      const target = v101TabWrapTarget(nodes.length, nodes.indexOf(document.activeElement as HTMLElement), e.shiftKey);
      if (target !== null) { e.preventDefault(); nodes[target]?.focus(); }
    } : undefined,
  };
}

// ---- U4: the style probe -------------------------------------------------------------------------------------------------------------------------------
export const V101_STYLE_BANNER_TEXT = "The game's styles did not load, so it looks plain. Check your connection or ad blocker, then reload."; // V11.2: the styles ship inside the game, so this can only come from an extension that removes them
/** What the probe's computed display says: 'ok' (styles applied, or the browser cannot tell: never nag), 'wait' (not applied yet; check again), 'banner' (still not applied after the wait). */
export function v101StyleProbeDecision(display: string | null | undefined, check: number): 'ok' | 'wait' | 'banner' {
  if (typeof display !== 'string' || !display.trim()) return 'ok';
  if (display.trim() === 'none') return 'ok';
  return check < 1 ? 'wait' : 'banner';
}
export interface V101StyleBannerProps { onReload: () => void; onDismiss: () => void }
/** The banner, drawn with inline styles only (it is shown exactly when the class-based styles are missing). */
export function V101StyleBanner(props: V101StyleBannerProps): React.ReactElement {
  const button: React.CSSProperties = { font: 'inherit', padding: '6px 14px', borderRadius: 6, border: '1px solid #ffffff', background: 'transparent', color: '#ffffff', cursor: 'pointer', minHeight: 36 };
  return (
    <div role="status" aria-live="polite" data-testid="v101-style-banner" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 2147483000, background: '#7c2d12', color: '#ffffff', padding: '10px 16px', fontFamily: 'system-ui, sans-serif', fontSize: 15, lineHeight: 1.4, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
      <span style={{ flex: '1 1 260px' }}>{V101_STYLE_BANNER_TEXT}</span>
      <button type="button" style={{ ...button, background: '#ffffff', color: '#7c2d12', fontWeight: 700 }} onClick={props.onReload} data-testid="v101-style-banner-reload">Reload</button>
      <button type="button" style={button} onClick={props.onDismiss} data-testid="v101-style-banner-dismiss">Dismiss</button>
    </div>
  );
}
/** Renders a hidden probe element carrying Tailwind's "hidden" class; if the stylesheet applied, its display is none. Checks at mount and again after the CDN has had its time. Never throws, never blocks play. */
export function V101StyleProbe(): React.ReactElement {
  const probeRef = useRef<HTMLSpanElement | null>(null);
  const [missing, setMissing] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    let live = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const check = (n: number) => {
      if (!live) return;
      let display: string | null = null;
      try { if (probeRef.current && typeof window.getComputedStyle === 'function') display = window.getComputedStyle(probeRef.current).display; } catch { display = null; }
      const verdict = v101StyleProbeDecision(display, n);
      if (verdict === 'ok') setMissing(false); else if (verdict === 'banner') setMissing(true);
    };
    check(0);
    [1500, 5000].forEach((ms, i) => timers.push(setTimeout(() => check(i + 1), ms)));
    return () => { live = false; timers.forEach(t => clearTimeout(t)); };
  }, []);
  return (
    <>
      <span ref={probeRef} className="hidden" aria-hidden="true" data-testid="v101-style-probe" />
      {missing && !dismissed && <V101StyleBanner onReload={() => { try { window.location.reload(); } catch { /* nothing to reload */ } }} onDismiss={() => setDismissed(true)} />}
    </>
  );
}

// ---- U6: text size ---------------------------------------------------------------------------------------------------------------------------------------
export const V101_TEXT_SCALE_MIN = 0.8;
export const V101_TEXT_SCALE_MAX = 1.5;
export const V101_TEXT_SCALE_STEP = 0.05;
/** The text scale to use: a number from 0.8 to 1.5 (two decimals), 1 for anything else. */
export function v101TextScaleClamp(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 1;
  return Math.round(Math.min(V101_TEXT_SCALE_MAX, Math.max(V101_TEXT_SCALE_MIN, value)) * 100) / 100;
}
/** One A- (-1) or A+ (+1) step from `current`. */
export function v101TextScaleStep(current: unknown, direction: 1 | -1): number {
  return v101TextScaleClamp(Math.round((v101TextScaleClamp(current) + direction * V101_TEXT_SCALE_STEP) * 100) / 100);
}
export function v101TextScaleLabel(value: unknown): string { return `${Math.round(v101TextScaleClamp(value) * 100)}%`; }
/** Style for the game's root element: nothing at 100% (the page is exactly as before), otherwise the variable the 9/10/11 px text classes read. */
export function v101TextScaleRootStyle(value: unknown): React.CSSProperties | undefined {
  const scale = v101TextScaleClamp(value);
  if (scale === 1) return undefined;
  const style: Record<string, string> = { '--v101-text-scale': String(scale) };
  return style as React.CSSProperties;
}
/** Joins the root's existing inline style (if any) with the text-scale style; undefined when both are. */
export function v101MergeRootStyle(base: React.CSSProperties | undefined, scale: React.CSSProperties | undefined): React.CSSProperties | undefined {
  return base || scale ? { ...(base || {}), ...(scale || {}) } : undefined;
}
/** The font size for <html> (every rem-based size follows it), or null at 100%. */
export function v101TextScaleHtmlFontSize(value: unknown): string | null {
  const scale = v101TextScaleClamp(value);
  return scale === 1 ? null : `${Math.round(scale * 10000) / 100}%`;
}
/** Rules that scale the literal 9, 10 and 11 px text classes (they ignore the root font size). Only drawn when the scale is not 100%. */
export function v101TextScaleCss(): string {
  return [9, 10, 11].map(px => `[data-v101-text-scale] .text-\\[${px}px\\]{font-size:calc(${px}px * var(--v101-text-scale,1))}`).join('\n');
}
/** Puts the scale on <html> (and removes it again when the scale returns to 100% or the game goes); returns the clean-up. Never throws. */
export function v101ApplyTextScale(value: unknown): () => void {
  try {
    if (typeof document === 'undefined') return () => undefined;
    const size = v101TextScaleHtmlFontSize(value);
    if (size === null) return () => undefined;
    const style = document.documentElement.style;
    const before = style.fontSize;
    style.fontSize = size;
    return () => { try { style.fontSize = before; } catch { /* page already gone */ } };
  } catch { return () => undefined; }
}
export interface V101TextScaleControlProps { value: unknown; onChange: (next: number) => void; buttonClassName: string }
/** The "Text size" row of Settings > Accessibility: A- / A+ and a reset, 100% by default. */
export function V101TextScaleControl(props: V101TextScaleControlProps): React.ReactElement {
  const scale = v101TextScaleClamp(props.value);
  const button = `${props.buttonClassName} px-3 py-2 rounded font-semibold min-h-[44px] min-w-[44px] disabled:opacity-50`;
  return (
    <div className="flex items-center justify-between gap-3 flex-wrap" data-testid="v101-text-scale-setting">
      <div>
        <div className="font-semibold" id="v101-text-scale-label">Text size</div>
        <div className="text-sm opacity-75">Makes the text bigger or smaller everywhere. 100% is the normal size.</div>
      </div>
      <div className="flex items-center gap-2" role="group" aria-labelledby="v101-text-scale-label">
        <button type="button" className={button} aria-label="Smaller text" disabled={scale <= V101_TEXT_SCALE_MIN} onClick={() => props.onChange(v101TextScaleStep(scale, -1))} data-testid="v101-text-smaller">A-</button>
        <span className="w-14 text-center font-semibold" aria-live="polite" data-testid="v101-text-scale-value">{v101TextScaleLabel(scale)}</span>
        <button type="button" className={button} aria-label="Larger text" disabled={scale >= V101_TEXT_SCALE_MAX} onClick={() => props.onChange(v101TextScaleStep(scale, 1))} data-testid="v101-text-larger">A+</button>
        <button type="button" className={button} aria-label="Reset text size to 100%" disabled={scale === 1} onClick={() => props.onChange(1)} data-testid="v101-text-reset">Reset</button>
      </div>
    </div>
  );
}

// ---- Suite v101ui ------------------------------------------------------------------------------------------------------------------------------------------
// <<V101-SLOT UI end>>

