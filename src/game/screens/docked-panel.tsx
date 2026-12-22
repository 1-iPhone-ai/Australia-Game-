// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useRef, useState } from 'react';
import { type UISurfaceDefinition } from '../core/helpers';
import { type GameSettingsState } from '../saves/save-load-replay';
import { SETTINGS_HUB_SECTION_INDEX } from '../assistants/guardian';
import { globalUISurfaceManager } from './shared-parts';
import { type FirstRunState, isFirstRunActionVisible } from './first-run';
import { v101ShortcutGate, type V101SurfaceFlagEntry } from './play-screen-v101';
import { type V110FindEntry, v110FindIndex, v110Normalize } from './find-anything';
import { v113LayeredEntry } from './find-anything-words';
import { V116_UI, v116SolidCard } from './one-look';
import { v116BesidePanelCss } from './clean-ups-v110';
// </imports>
// ============================================================================
// SECTION 20BR: V11.0 DOCKED PANEL — MARKET, CHALLENGES, TRAVEL, WORKSHOP AND INVESTMENTS AS TABS BESIDE THE MAP (UX-5)
// ============================================================================
// Package UX-5. Off by default: one profile setting, dockedPanelEnabled, read with === true. Off = every window exactly as V11.0
// drew it after UX-4: the same elements, the same flags, the same surface table, the same keys. On, in a match, on a screen at
// least 1024 px wide ('docked'):
//   the panel    one side panel beside the map, with an id of its own (docked_panel: a side panel the surface manager tracks and
//                never counts as blocking), and five tabs: 💰 Market (💰 Sell and 🛍️ Buy inside: the Sell Market and the Resource
//                Market), 🎯 Challenges, ✈️ Travel, 🔨 Workshop and 🏦 Investments.
//   one logic    a tab draws its window's own content with the window's own handlers. Each window's element is built exactly as
//                before; v115Dock.slot hands it back untouched unless the panel is docked, and then draws its content in the panel
//                instead of over the page (v115DialogChildren). Nothing is forked.
//   ways in     every way in to those six windows sets the window's flag through updateUiState (buttons, the C T R M W keys, Find
//                Anything, What's in the game, Intelligence and Co-Pilot "Open …" buttons, the guided first match's buttons), so
//                each opens its tab: v115DockNormalize (one line in updateUiState) keeps the window just opened and closes the
//                others. R and M open the two halves of Market.
//   not a dialog a labelled region with a tab list: ← → Home End move between tabs, focus moves in on open and back to the opener on
//                close, no focus trap. The map, the header and End Turn stay usable; C T R M W and Space work while it is open; Escape
//                and the rescue close it. Every window and decision still opens over it (the panel is drawn under z-50, the layer
//                every overlay starts at), and the End Turn chip and the toasts move to its left while it is open.
//   fallback    narrower than 1024 px, or outside a match ('windows'), the six windows open as windows, as before.
//   memory      the open tab and Market's half are remembered in the interface state for this session; a save never carries
//                interface state (uiPreferences holds the theme only).
// How a match plays never changes (rules stamp 1010). Nothing here reads the clock or draws a random number.
// Suite v115dp (runV115DockedPanelSelfTests, SECTION 20BS).
// ============================================================================

// ---- The switch -----------------------------------------------------------------------------------------------------------------
export const V115_SECTION_ID = 'interface.dockedPanel';
export const V115_SECTION_TITLE = '📑 Side panel';
export const V115_LABEL = 'Side panel';
export const V115_DESCRIPTION = 'Market (sell and buy), Challenges, Travel, Workshop and Investments open as tabs in one panel beside the map instead of windows over it. The map, the header and End Turn stay usable while it is open, and decisions still pop up on top. On screens narrower than 1024 px they open as windows, as before.';
export const V115_SURFACE_ID = 'docked_panel';
/** Narrower than this (CSS px), the six windows open as windows. */
export const V115_DOCK_MIN_WIDTH = 1024;
export const V115_WIDE_QUERY = `(min-width: ${V115_DOCK_MIN_WIDTH}px)`;
/** The panel's width: 22rem at 1024 px, about a third of the screen above that, never wider than 30rem. */
export const V115_DOCK_WIDTH_CSS = 'clamp(22rem, 32vw, 30rem)';
/** The panel is drawn under every window and decision (their overlays start at z-50) and over the page and the End Turn chip (z-40). */
export const V115_DOCK_Z = 45;
export const V115_TABPANEL_ID = 'v115-tabpanel';
/** True only when the side panel is switched on (a real true; anything else, including a missing value, is off). */
export function v115DockOn(settings: { readonly dockedPanelEnabled?: unknown; readonly classicLayoutV101?: unknown } | null | undefined): boolean {
  return settings?.dockedPanelEnabled === true && settings?.classicLayoutV101 !== true; // V11.0 (SECTION 20BU): the classic layout holds it off (its stored value is kept)
}
/** The switch's section keys, for its SettingsSection (the hub index's own list). */
export function v115SectionFieldKeys(): (keyof GameSettingsState)[] {
  return SETTINGS_HUB_SECTION_INDEX.find(s => s.id === V115_SECTION_ID)?.fieldKeys || ['dockedPanelEnabled'];
}

// ---- The six windows and the five tabs -----------------------------------------------------------------------------------------
export type V115DockTab = 'market' | 'challenges' | 'travel' | 'workshop' | 'investments';
export type V115MarketSide = 'sell' | 'buy';
export type V115WindowKey = 'sell' | 'buy' | 'challenges' | 'travel' | 'workshop' | 'investments';
/** The interface flag each window's own button sets (the six flags of the V10.1 surface table). */
export type V115WindowFlag = 'showMarket' | 'showResourceMarket' | 'showChallenges' | 'showTravelModal' | 'showWorkshop' | 'showInvestments';
export interface V115Window {
  key: V115WindowKey;
  tab: V115DockTab;
  side: V115MarketSide | null;
  flag: V115WindowFlag;
  /** The window's id in UI_SURFACE_REGISTRY: kept, and still the window's id whenever it opens as a window. */
  surfaceId: string;
  /** The action-bar button the window's own button is (the guided first match shows only what it has unlocked). */
  buttonId: string;
  /** The keyboard shortcut action that opens it (KEYBOARD_SHORTCUTS); Investments has none. */
  shortcut: string | null;
  label: string;
  icon: string;
  hotkey: string;
  /** The window's dialog padded its content itself (p-6); in the panel that content gets p-4. */
  padded: boolean;
}
export const V115_WINDOWS: readonly V115Window[] = [
  { key: 'sell', tab: 'market', side: 'sell', flag: 'showMarket', surfaceId: 'market_modal', buttonId: 'market', shortcut: 'openResources', label: 'Sell', icon: '💰', hotkey: 'R', padded: false },
  { key: 'buy', tab: 'market', side: 'buy', flag: 'showResourceMarket', surfaceId: 'resource_market_modal', buttonId: 'resourceMarket', shortcut: 'openResourceMarket', label: 'Buy', icon: '🛍️', hotkey: 'M', padded: false },
  { key: 'challenges', tab: 'challenges', side: null, flag: 'showChallenges', surfaceId: 'challenges_modal', buttonId: 'challenges', shortcut: 'openChallenges', label: 'Challenges', icon: '🎯', hotkey: 'C', padded: true },
  { key: 'travel', tab: 'travel', side: null, flag: 'showTravelModal', surfaceId: 'travel_modal', buttonId: 'travel', shortcut: 'openTravel', label: 'Travel', icon: '✈️', hotkey: 'T', padded: true },
  { key: 'workshop', tab: 'workshop', side: null, flag: 'showWorkshop', surfaceId: 'workshop_modal', buttonId: 'workshop', shortcut: 'openWorkshop', label: 'Workshop', icon: '🔨', hotkey: 'W', padded: false },
  { key: 'investments', tab: 'investments', side: null, flag: 'showInvestments', surfaceId: 'investments_modal', buttonId: 'investments', shortcut: null, label: 'Investments', icon: '🏦', hotkey: '', padded: false },
];
export interface V115Tab { id: V115DockTab; label: string; icon: string; windows: readonly V115WindowKey[]; hotkeys: string }
/** The five tabs, in the brief's order. Market holds the two market windows (Sell first). */
export const V115_TABS: readonly V115Tab[] = [
  { id: 'market', label: 'Market', icon: '💰', windows: ['sell', 'buy'], hotkeys: 'R M' },
  { id: 'challenges', label: 'Challenges', icon: '🎯', windows: ['challenges'], hotkeys: 'C' },
  { id: 'travel', label: 'Travel', icon: '✈️', windows: ['travel'], hotkeys: 'T' },
  { id: 'workshop', label: 'Workshop', icon: '🔨', windows: ['workshop'], hotkeys: 'W' },
  { id: 'investments', label: 'Investments', icon: '🏦', windows: ['investments'], hotkeys: '' },
];
export function v115WindowOf(key: V115WindowKey): V115Window {
  return V115_WINDOWS.find(w => w.key === key) || V115_WINDOWS[0];
}
export function v115IsDockTab(value: unknown): value is V115DockTab {
  return typeof value === 'string' && V115_TABS.some(t => t.id === value);
}
export function v115TabDomId(tab: V115DockTab): string { return `v115-tab-${tab}`; }
export function v115SideDomId(side: V115MarketSide): string { return `v115-side-${side}`; }

// ---- Where the panel is in use ------------------------------------------------------------------------------------------------
/** 'off' = the switch is off (everything as before); 'windows' = on, but the six open as windows (a narrow screen, or no match on
 *  screen); 'docked' = on, in a match, on a wide screen: the six open as tabs of the panel. */
export type V115DockMode = 'off' | 'windows' | 'docked';
export function v115DockMode(settings: { readonly dockedPanelEnabled?: unknown } | null | undefined, inMatch: boolean, wide: boolean): V115DockMode {
  if (!v115DockOn(settings)) return 'off';
  return inMatch && wide ? 'docked' : 'windows';
}
/** Whether the screen is wide enough for the panel (live; false where matchMedia is missing). It listens only while the switch is on. */
export function useV115WideScreen(enabled: boolean): boolean {
  const read = (): boolean => (typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(V115_WIDE_QUERY).matches : false);
  const [wide, setWide] = useState<boolean>(() => (enabled ? read() : false));
  useEffect(() => {
    if (!enabled || typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia(V115_WIDE_QUERY);
    const onChange = () => setWide(mq.matches);
    onChange();
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onChange);
    return () => { if (typeof mq.removeEventListener === 'function') mq.removeEventListener('change', onChange); };
  }, [enabled]);
  return enabled && wide;
}

// ---- The interface state the panel reads and writes --------------------------------------------------------------------------------
/** The part of the interface state the panel uses: the six windows' own flags, and the tab (and Market's half) last open. */
export interface V115DockUiState {
  showMarket?: boolean;
  showResourceMarket?: boolean;
  showChallenges?: boolean;
  showTravelModal?: boolean;
  showWorkshop?: boolean;
  showInvestments?: boolean;
  /** The tab last open in this session (interface state: never saved). */
  v115DockTab?: V115DockTab;
  /** Market's half last open (interface state: never saved). */
  v115DockSide?: V115MarketSide;
  /** Set by the panel's own Find Anything result: open the remembered tab. Read and cleared by useV115DockedPanel. */
  v115DockOpen?: boolean;
}
/** The windows whose flag is on, in V115_WINDOWS order. */
export function v115OpenWindows(ui: V115DockUiState | null | undefined): V115Window[] {
  return ui ? V115_WINDOWS.filter(w => ui[w.flag] === true) : [];
}
/** The patch that opens one window: its own flag, as its button sets it. */
export function v115OpenPatch(win: V115Window): V115DockUiState {
  const patch: V115DockUiState = {};
  patch[win.flag] = true;
  return patch;
}
/** The patch that closes the panel (every one of the six flags down). */
export function v115ClosePatch(): V115DockUiState {
  const patch: V115DockUiState = {};
  V115_WINDOWS.forEach(w => { patch[w.flag] = false; });
  return patch;
}
/** The window the panel shows when more than one flag is up (only for a moment: the panel lowers the others): the remembered tab's, else the first. */
export function v115ActiveWindow(ui: V115DockUiState | null | undefined): V115Window | null {
  const open = v115OpenWindows(ui);
  if (open.length === 0) return null;
  return open.find(w => w.tab === ui?.v115DockTab && (w.side === null || w.side === ui?.v115DockSide)) || open.find(w => w.tab === ui?.v115DockTab) || open[0];
}
/** The window the remembered tab stands for (Market: the half last open, Sell the first time). */
export function v115RememberedWindow(ui: V115DockUiState | null | undefined): V115Window {
  const tab: V115DockTab = ui && v115IsDockTab(ui.v115DockTab) ? ui.v115DockTab : 'market';
  if (tab === 'market') return v115WindowOf(ui?.v115DockSide === 'buy' ? 'buy' : 'sell');
  return V115_WINDOWS.find(w => w.tab === tab) || V115_WINDOWS[0];
}
/**
 * What updateUiState hands React (its one V11.0 (SECTION 20BR) line). Off: `next`, the very same object. On: the tab of a window this
 * update opened is remembered (Market also remembers its half), and while the panel is docked only that window stays open (the
 * panel has one tab at a time; a window does not stack on another). An update that opens none of the six is passed through.
 */
export function v115DockNormalize<T extends V115DockUiState>(prev: T, next: T, mode: V115DockMode): T {
  if (mode === 'off' || !next || next === prev) return next;
  const opened = V115_WINDOWS.filter(w => next[w.flag] === true && prev?.[w.flag] !== true);
  if (opened.length === 0) return next;
  const keep = opened[0];
  const patch: V115DockUiState = { v115DockTab: keep.tab };
  if (keep.side) patch.v115DockSide = keep.side;
  if (mode === 'docked') V115_WINDOWS.forEach(w => { if (w !== keep && next[w.flag] === true) patch[w.flag] = false; });
  return { ...next, ...patch };
}

// ---- Can a tab open now: the rules its window's button follows --------------------------------------------------------------------
export interface V115AvailabilityInput {
  /** The player can act (their turn in a match): the six buttons are disabled otherwise. */
  humanTurn: boolean;
  /** The guided first match (null: no first match; everything is shown). */
  firstRun: FirstRunState | null;
  /** Regional investments are switched on (the Investments button is shown only then). */
  investmentsOn: boolean;
  /** Where Investments' switch lives, in the words of the screen. */
  investmentsWhere: string;
}
export interface V115Availability { available: boolean; reason: string }
export const V115_NOT_YOUR_TURN = 'That is only available on your turn.';
/** Whether a window can open now, and why not: exactly what its button and its key check (the first match's unlocks, Investments'
 *  switch, the player's turn), in the words the key's refusal uses. */
export function v115WindowAvailability(win: V115Window, input: V115AvailabilityInput): V115Availability {
  if (!isFirstRunActionVisible(input.firstRun, win.buttonId)) {
    const gate = win.shortcut ? v101ShortcutGate(win.shortcut, { firstRun: input.firstRun, alreadyOpen: false }) : null;
    return { available: false, reason: gate && !gate.allowed ? gate.message : `${win.label} are not unlocked yet in your first match. They open up as you play.` };
  }
  if (win.key === 'investments' && !input.investmentsOn) return { available: false, reason: `Regional investments are off. Turn them on in ${input.investmentsWhere || 'Settings'}.` };
  if (!input.humanTurn) return { available: false, reason: V115_NOT_YOUR_TURN };
  return { available: true, reason: '' };
}
/** The window a tab opens: Market opens the half last open, whatever tab was open since (or the other half when that one cannot open now). */
export function v115TabTarget(tab: V115DockTab, ui: V115DockUiState | null | undefined, input: V115AvailabilityInput): { win: V115Window | null; reason: string } {
  const spec = V115_TABS.find(t => t.id === tab) || V115_TABS[0];
  const preferred: V115WindowKey = ui?.v115DockSide === 'buy' ? 'buy' : 'sell';
  const order = spec.windows.map(v115WindowOf).sort((a, b) => (a.key === preferred ? -1 : b.key === preferred ? 1 : 0));
  const ok = order.find(w => v115WindowAvailability(w, input).available);
  return ok ? { win: ok, reason: '' } : { win: null, reason: v115WindowAvailability(order[0], input).reason };
}

// ---- What the panel shows --------------------------------------------------------------------------------------------------------
export interface V115TabView { id: V115DockTab; label: string; icon: string; hotkeys: string; selected: boolean; available: boolean; reason: string }
export interface V115SideView { side: V115MarketSide; label: string; icon: string; hotkey: string; selected: boolean; available: boolean; reason: string }
export interface V115PanelView { tab: V115DockTab; side: V115MarketSide | null; padded: boolean; tabs: V115TabView[]; sides: V115SideView[] | null }
/** The panel with `active` open: the five tabs (the open one selected; the others available when their window could open now), and
 *  Market's two halves while Market is open. */
export function v115BuildPanelView(active: V115Window, input: V115AvailabilityInput, ui: V115DockUiState | null | undefined): V115PanelView {
  const tabs = V115_TABS.map(spec => {
    const selected = spec.id === active.tab;
    const target = v115TabTarget(spec.id, ui, input);
    return { id: spec.id, label: spec.label, icon: spec.icon, hotkeys: spec.hotkeys, selected, available: selected || Boolean(target.win), reason: selected || target.win ? '' : target.reason };
  });
  const sides = active.tab === 'market'
    ? V115_WINDOWS.filter(w => w.tab === 'market' && w.side !== null).map(w => {
      const side: V115MarketSide = w.side === 'buy' ? 'buy' : 'sell';
      const selected = w.key === active.key;
      const availability = v115WindowAvailability(w, input);
      return { side, label: w.label, icon: w.icon, hotkey: w.hotkey, selected, available: selected || availability.available, reason: selected ? '' : availability.reason };
    })
    : null;
  return { tab: active.tab, side: active.side, padded: active.padded, tabs, sides };
}
/** Arrow keys on a (horizontal) tab list: the index to move to (skipping tabs that cannot open), or null for a key the list does not use
 *  (↑ and ↓ stay the page's, so they still scroll it). */
export function v115NextIndex(available: readonly boolean[], current: number, key: string): number | null {
  const n = available.length;
  if (n === 0) return null;
  const from = current >= 0 && current < n ? current : 0;
  const step = (dir: 1 | -1): number => { for (let k = 1; k <= n; k++) { const i = (((from + dir * k) % n) + n) % n; if (available[i]) return i; } return from; };
  if (key === 'ArrowRight') return step(1);
  if (key === 'ArrowLeft') return step(-1);
  if (key === 'Home') { const i = available.indexOf(true); return i >= 0 ? i : from; }
  if (key === 'End') { const i = available.lastIndexOf(true); return i >= 0 ? i : from; }
  return null;
}
/** Where focus goes when the panel opens or its tab changes: to the selected tab, unless the player is already working inside the
 *  panel's content (focus on a tab follows the selection; focus on the page or nowhere moves in). */
export function v115ShouldFocusTab(focus: { inPanel: boolean; onTab: boolean }): boolean {
  return !focus.inPanel || focus.onTab;
}
/** When the panel closes, focus goes back to the control that opened it, if the panel had it (or nothing had it) and that control is still there. */
export function v115ShouldRestoreFocus(focus: { openerConnected: boolean; lostWithPanel: boolean }): boolean {
  return focus.openerConnected && focus.lostWithPanel;
}
/** The content a window's element draws inside its dialog box: the backdrop and the box (role="dialog", aria-modal, the focus trap) stay
 *  out of the panel, and the header, body and footer — the very same elements, with the very same handlers — go in. */
export function v115DialogChildren(element: React.ReactNode): React.ReactNode {
  if (!React.isValidElement<{ children?: React.ReactNode }>(element)) return element;
  const box = element.props.children;
  return React.isValidElement<{ children?: React.ReactNode }>(box) ? box.props.children : box;
}
/** While the panel is open: the End Turn chip and the toast lane on the right move to the panel's left (the page itself is padded). */
export function v115DockedCss(): string {
  const w = V115_DOCK_WIDTH_CSS;
  return `[data-testid="v99-end-turn-chip"]{right:calc(${w} + 0.75rem) !important;max-width:calc(100vw - ${w} - 1.5rem) !important}`
    + `[data-testid="notification-toast-container"][class*="right-"]:not([class*="right-auto"]){right:calc(${w} + 1rem) !important}`
    + v116BesidePanelCss(w); // V11.0 (SECTION 20BV, b): the floating widgets move to the panel's left; the classic quick bar and turn pill centre beside it
}
/** The play screen's padding while the panel is open (it sits beside the map, not over it); undefined (no style at all) otherwise. */
export function v115RootStyle(open: boolean): React.CSSProperties | undefined {
  return open ? { paddingRight: `calc(${V115_DOCK_WIDTH_CSS} + 1rem)` } : undefined;
}

export interface V115Theme { card: string; border: string; text: string; button: string; buttonSecondary: string; shadow: string; scrollbar?: string }
export interface V115PanelViewProps {
  view: V115PanelView;
  theme: V115Theme;
  children?: React.ReactNode;
  onTab: (tab: V115DockTab) => void;
  onSide: (side: V115MarketSide) => void;
  onClose: () => void;
  onTabsKey?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  onSidesKey?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  regionRef?: React.Ref<HTMLElement>;
}
/** The panel itself, hook-free: a labelled region (not a dialog), a tab list of five, Market's two halves, and the tab panel. */
export function V115DockedPanelView(p: V115PanelViewProps): React.ReactElement {
  const { view, theme } = p;
  const selected = view.tabs.find(t => t.selected) || view.tabs[0];
  const side = view.sides ? view.sides.find(s => s.selected) || null : null;
  return (
    <section ref={p.regionRef} role="region" aria-label="Side panel" data-testid="v115-docked-panel" data-tab={view.tab}
      className={`fixed top-0 right-0 bottom-0 flex flex-col border-l ${v116SolidCard(theme.card)} ${theme.border} ${theme.text} ${theme.shadow}` /* V11.0 (SECTION 20BT): a solid card (no backdrop behind the panel) */}
      style={{ width: V115_DOCK_WIDTH_CSS, zIndex: V115_DOCK_Z }}>
      <div className="flex items-center justify-between gap-2 pl-2.5 pr-1.5 pt-1.5 shrink-0">
        <span aria-hidden="true" className={`${V116_UI.kicker} opacity-80` /* V11.0 (SECTION 20BT): the shared look */}>Side panel</span>
        <button type="button" aria-label="Close side panel" title="Close the side panel (Esc)" data-testid="v115-close" onClick={p.onClose}
          className={`${theme.buttonSecondary} ${V116_UI.icon} ${V116_UI.focus}` /* V11.0 (SECTION 20BT): the shared look */}>✕</button>
      </div>
      <div className="flex items-stretch px-1.5 pt-1 pb-1 shrink-0">
        <div role="tablist" aria-label="Side panel tabs" aria-orientation="horizontal" className="flex flex-1 min-w-0 gap-0.5" onKeyDown={p.onTabsKey} data-testid="v115-tablist">
          {view.tabs.map(t => (
            <button key={t.id} type="button" role="tab" id={v115TabDomId(t.id)} aria-selected={t.selected} aria-controls={V115_TABPANEL_ID}
              aria-disabled={t.available ? undefined : true} aria-describedby={t.available ? undefined : `${v115TabDomId(t.id)}-why`}
              aria-keyshortcuts={t.hotkeys || undefined} tabIndex={t.selected ? 0 : -1}
              title={t.available ? `${t.label}${t.hotkeys ? ` (${t.hotkeys.split(' ').join(' / ')})` : ''}` : t.reason}
              data-testid={`v115-tab-${t.id}`} onClick={() => p.onTab(t.id)}
              className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-1.5 text-[11px] font-semibold leading-tight tracking-tight ${V116_UI.focus} ${t.selected ? `${theme.button} text-white` : theme.buttonSecondary}${t.available ? '' : ' opacity-50'}` /* V11.0 (SECTION 20BT): the shared look */}>
              <span aria-hidden="true" className="text-base leading-none">{t.icon}</span>
              <span className="truncate max-w-full">{t.label}</span>
            </button>
          ))}
        </div>
        <div className="sr-only">{view.tabs.filter(t => !t.available).map(t => <span key={t.id} id={`${v115TabDomId(t.id)}-why`}>{t.reason}</span>)}</div>
      </div>
      {view.sides ? (
        <div role="tablist" aria-label="Market: sell or buy" aria-orientation="horizontal" className="flex gap-1 px-2 pb-1 shrink-0" onKeyDown={p.onSidesKey} data-testid="v115-sides">
          {view.sides.map(s => (
            <button key={s.side} type="button" role="tab" id={v115SideDomId(s.side)} aria-selected={s.selected} aria-controls={V115_TABPANEL_ID}
              aria-disabled={s.available ? undefined : true} aria-describedby={s.available ? undefined : `${v115SideDomId(s.side)}-why`}
              aria-keyshortcuts={s.hotkey || undefined} tabIndex={s.selected ? 0 : -1} title={s.available ? `${s.label} (${s.hotkey})` : s.reason}
              data-testid={`v115-side-${s.side}`} onClick={() => p.onSide(s.side)}
              className={`flex-1 ${V116_UI.buttonSmall} ${V116_UI.focus} ${s.selected ? `${theme.button} text-white` : theme.buttonSecondary}${s.available ? '' : ' opacity-50'}` /* V11.0 (SECTION 20BT): the shared look */}>
              <span aria-hidden="true">{s.icon}</span> {s.label} <span className="opacity-70">({s.hotkey})</span>
            </button>
          ))}
        </div>
      ) : null}
      {view.sides ? <div className="sr-only">{view.sides.filter(s => !s.available).map(s => <span key={s.side} id={`${v115SideDomId(s.side)}-why`}>{s.reason}</span>)}</div> : null}
      <div role="tabpanel" id={V115_TABPANEL_ID} aria-labelledby={side ? `${v115TabDomId(selected.id)} ${v115SideDomId(side.side)}` : v115TabDomId(selected.id)}
        data-testid="v115-tabpanel" data-window={view.side || view.tab}
        className={`flex-1 min-h-0 flex flex-col overflow-hidden border-t ${theme.border}${view.padded ? ' p-4' : ''}`}>
        {p.children}
      </div>
    </section>
  );
}
export interface V115DockedPanelProps {
  view: V115PanelView;
  theme: V115Theme;
  children?: React.ReactNode;
  onTab: (tab: V115DockTab) => void;
  onSide: (side: V115MarketSide) => void;
  onClose: () => void;
}
/** The panel with its focus rules: focus moves in when it opens (to the selected tab) and back to the opener when it closes; arrow keys
 *  move between tabs; Tab moves on through the page (no trap). */
export function V115DockedPanel(p: V115DockedPanelProps): React.ReactElement {
  const regionRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const before = document.activeElement;
    const opener = before instanceof HTMLElement && before !== document.body ? before : null;
    const region = regionRef.current;
    return () => {
      try {
        const now = document.activeElement;
        const lostWithPanel = !now || now === document.body || Boolean(region && region.contains(now));
        if (opener && v115ShouldRestoreFocus({ openerConnected: opener.isConnected && !(region && region.contains(opener)), lostWithPanel })) opener.focus();
      } catch { /* focus is a nicety: a panel that cannot give it back still closes */ }
    };
  }, []);
  useEffect(() => {
    if (typeof document === 'undefined' || typeof setTimeout !== 'function') return undefined;
    const timer = setTimeout(() => {
      try {
        const region = regionRef.current;
        if (!region || !region.isConnected) return;
        const now = document.activeElement;
        const inPanel = Boolean(now && now !== document.body && region.contains(now));
        const onTab = inPanel && now instanceof HTMLElement && now.getAttribute('role') === 'tab';
        if (globalUISurfaceManager.hasBlockingModal() || !v115ShouldFocusTab({ inPanel, onTab })) return; // a window or decision over the panel keeps its focus
        const onSide = onTab && now instanceof HTMLElement && now.id.startsWith('v115-side-'); // focus stays in the tab list it was in (Market's halves have their own)
        const target = (onSide && p.view.side ? document.getElementById(v115SideDomId(p.view.side)) : null) || document.getElementById(v115TabDomId(p.view.tab));
        if (target && target !== now) target.focus();
      } catch { /* never let focus handling break the panel */ }
    }, 0);
    return () => clearTimeout(timer);
  }, [p.view.tab, p.view.side]);
  const focusAndRun = (id: string, run: () => void) => {
    run();
    try { const el = typeof document !== 'undefined' ? document.getElementById(id) : null; if (el) el.focus(); } catch { /* … */ }
  };
  const onTabsKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const current = typeof document !== 'undefined' ? p.view.tabs.findIndex(t => document.activeElement instanceof HTMLElement && document.activeElement.id === v115TabDomId(t.id)) : -1;
    const next = v115NextIndex(p.view.tabs.map(t => t.available), current >= 0 ? current : p.view.tabs.findIndex(t => t.selected), e.key);
    if (next === null) return;
    e.preventDefault();
    const tab = p.view.tabs[next];
    if (tab) focusAndRun(v115TabDomId(tab.id), () => { if (!tab.selected) p.onTab(tab.id); });
  };
  const onSidesKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const sides = p.view.sides || [];
    const current = typeof document !== 'undefined' ? sides.findIndex(s => document.activeElement instanceof HTMLElement && document.activeElement.id === v115SideDomId(s.side)) : -1;
    const next = v115NextIndex(sides.map(s => s.available), current >= 0 ? current : sides.findIndex(s => s.selected), e.key);
    if (next === null) return;
    e.preventDefault();
    const side = sides[next];
    if (side) focusAndRun(v115SideDomId(side.side), () => { if (!side.selected) p.onSide(side.side); });
  };
  return (
    <>
      <style>{v115DockedCss()}</style>
      <V115DockedPanelView view={p.view} theme={p.theme} onTab={p.onTab} onSide={p.onSide} onClose={p.onClose} onTabsKey={onTabsKey} onSidesKey={onSidesKey} regionRef={regionRef}>
        {p.children}
      </V115DockedPanelView>
    </>
  );
}

// ---- An id for the panel (map §4) and its place in the surface manager's table ----------------------------------------------------
/** The panel's id, spread into UI_SURFACE_REGISTRY: a function declaration (hoisted), reading nothing but literals, because the registry
 *  is built long before this section. A side panel (tier 5, the side-drawer zone), never blocking, no backdrop; Escape closes it. */
export function v115SurfaceRegistryAdditions(): Record<string, UISurfaceDefinition> {
  return { docked_panel: { id: 'docked_panel', name: 'Side Panel (Market, Challenges, Travel, Workshop, Investments)', tier: 5, isBlocking: false, hasBackdrop: false, category: 'panel', reservedZone: 'side-drawer', allowEscapeClose: true } };
}
/** The surface manager's table. Not docked: the very same array. Docked: the six windows' own flags open docked_panel instead of their
 *  modal ids (their alias flags, which nothing sets, stay where they were), so the panel is tracked as a side panel and never blocks. */
export function v115SurfaceFlagTable(base: ReadonlyArray<V101SurfaceFlagEntry>, docked: boolean): ReadonlyArray<V101SurfaceFlagEntry> {
  if (!docked) return base;
  const mine = new Set<string>(V115_WINDOWS.map(w => w.flag));
  const out: V101SurfaceFlagEntry[] = base.map(row => (row.flags.some(flag => mine.has(flag)) ? { flags: row.flags.filter(flag => !mine.has(flag)), surfaceId: row.surfaceId } : row));
  if (!out.some(row => row.surfaceId === V115_SURFACE_ID)) out.push({ flags: V115_WINDOWS.map(w => w.flag), surfaceId: V115_SURFACE_ID });
  return out;
}
/** The interface state the play screen hands the surface manager: the very same object unless the panel is docked. */
export function v115SyncState<T extends object>(uiState: T, mode: V115DockMode): T | (T & { v115SurfaceIds: true }) {
  return mode === 'docked' ? { ...uiState, v115SurfaceIds: true as const } : uiState;
}
/** What Escape clears for the panel (spread into the Escape handler's map): one of its flags, and v101EscapeFlagPatch adds every other
 *  one that is up. Inert unless docked: nothing else ever makes docked_panel the open surface. */
export const V115_ESCAPE_FLAGS: Readonly<Record<string, string>> = { docked_panel: 'showMarket' };
/** What the rescue also lowers while the panel is docked (V10.1's rescue leaves showInvestments up); nothing otherwise. */
export function v115RescuePatch(mode: V115DockMode): V115DockUiState {
  return mode === 'docked' ? v115ClosePatch() : {};
}
/** The flags the shortcut keys see. Not docked: the very same object. Docked: the panel's windows are not modals, so they do not hold the
 *  keys back (C T R M W switch tabs, Space ends the turn); a window's own key still closes it (the handlers toggle). */
export function v115ShortcutOpenFlags(flags: Record<string, boolean>, mode: V115DockMode): Record<string, boolean> {
  if (mode !== 'docked') return flags;
  const out: Record<string, boolean> = { ...flags };
  V115_WINDOWS.forEach(w => { if (w.flag in out) out[w.flag] = false; });
  return out;
}

// ---- Find Anything: the panel itself is a result while the switch is on -----------------------------------------------------------
export const V115_FIND_ID = 'screen:docked_panel';
export const V115_FIND_TITLE = 'Side panel (Market, Challenges, Travel, Workshop, Investments)';
/** The panel's own result: it opens the tab last open (a window on a narrow screen), on the player's turn. */
export function v115FindEntry(order: number): V110FindEntry {
  return {
    id: V115_FIND_ID, kind: 'screen', title: V115_FIND_TITLE, where: 'Play screen › beside the map', route: { kind: 'ui', patch: { v115DockOpen: true } },
    keywords: v110Normalize('side panel docked panel dock tabs sidebar market sell buy challenges travel workshop investments'), needs: { match: true, humanTurn: true }, surfaceId: V115_SURFACE_ID, order,
  };
}
/** "side panel" and its everyday forms: they lift the panel (while its switch is on) or, while it is off, the switch, as "features" does for What's in the game. */
export const V115_FIND_PHRASES: readonly string[] = ['side panel', 'docked panel', 'docked side panel', 'dock panel', 'sidebar', 'side bar', 'panel tabs'];
export function v115SynonymTargets(query: string, index: readonly V110FindEntry[] = []): string[] {
  const q = v110Normalize(query).replace(/\?/g, ' ').replace(/\s+/g, ' ').trim();
  if (!q) return [];
  const padded = ` ${q} `;
  if (!V115_FIND_PHRASES.some(phrase => padded.includes(` ${phrase} `))) return [];
  return [index.some(entry => entry.id === V115_FIND_ID) ? V115_FIND_ID : 'setting:dockedPanelEnabled'];
}
/** Find Anything's index: the very same array while the switch is off; with it on, the panel's own result is added once. */
export function v115IndexFor(index: readonly V110FindEntry[], settings: { readonly dockedPanelEnabled?: unknown } | null | undefined): readonly V110FindEntry[] {
  if (!v115DockOn(settings) || index.some(entry => entry.id === V115_FIND_ID)) return index;
  return [...index, v115FindEntry(index.length)];
}

// ---- The switch's own row ----------------------------------------------------------------------------------------------------------
/** The body of Settings › Interface & Accessibility › 📑 Side panel: the switch's own row. */
export function V115SettingsBody({ on, onToggle, onClassName, offClassName }: { on: boolean; onToggle: () => void; onClassName: string; offClassName: string }): React.ReactElement {
  return (
    <div className="space-y-3 text-xs" data-testid="v115-settings">
      <div id="settings-field-dockedPanelEnabled" data-setting-key="dockedPanelEnabled" className="flex items-center justify-between gap-3">
        <div>
          <div className="font-semibold text-sm">{V115_LABEL}</div>
          <div className="opacity-75">{V115_DESCRIPTION} (On by default)</div>{/* V11.0 (SECTION 20BU): on by default (UX-6) */}
        </div>
        <button type="button" id="v115-setting-dockedPanelEnabled" data-testid="v115-setting-dockedPanelEnabled" aria-pressed={on} aria-label={`${V115_LABEL}: ${on ? 'on' : 'off'}`}
          onClick={onToggle} className={`px-4 py-2 rounded font-semibold shrink-0 ${on ? onClassName : offClassName}`}>{on ? 'ON' : 'OFF'}</button>
      </div>
    </div>
  );
}

// ---- Wiring it into the game ---------------------------------------------------------------------------------------------------------
export interface V115DockProps {
  settings: { readonly dockedPanelEnabled?: unknown; readonly investmentsEnabled?: unknown; readonly settingsLayersEnabled?: unknown };
  /** The mode the main component computed (and handed updateUiState, the keys, Escape and the rescue). */
  mode: V115DockMode;
  uiState: V115DockUiState;
  humanTurn: boolean;
  firstRun: FirstRunState | null;
  theme: V115Theme;
  updateUiState: (patch: V115DockUiState) => void;
  notify: (message: string) => void;
}
export interface V115DockHandle {
  mode: V115DockMode;
  /** Wraps one of the six windows' elements: the very same element unless docked; docked, its content goes into the panel and null is drawn there. */
  slot: (key: V115WindowKey, element: React.ReactElement) => React.ReactNode;
  /** The panel (drawn once, after renderGame has handed in the open window's content), or null. */
  node: () => React.ReactNode;
  /** The play screen's style: its padding while the panel is open, else undefined. */
  rootStyle: React.CSSProperties | undefined;
}
/** Where Investments' switch is, for a disabled tab's reason (its home in the layered Settings while that is on). */
export function v115InvestmentsWhere(settings: { readonly settingsLayersEnabled?: unknown } | null | undefined): string {
  const entry = v110FindIndex().find(e => e.id === 'setting:investmentsEnabled');
  return entry ? v113LayeredEntry(entry, settings).where : 'Settings';
}
/** What a window's slot draws, and what it hands the panel: as a window (off, or narrow) the very same element and nothing for the panel;
 *  docked, nothing in the window's place and its content (header, body, footer: the same elements) for the panel. */
export interface V115Held { win: V115Window; content: React.ReactNode }
export function v115SlotFor(mode: V115DockMode, held: V115Held[], key: V115WindowKey, element: React.ReactElement): React.ReactNode {
  if (mode !== 'docked') return element;
  held.push({ win: v115WindowOf(key), content: v115DialogChildren(element) });
  return null;
}
export function useV115DockedPanel(p: V115DockProps): V115DockHandle {
  const mode = p.mode;
  const input: V115AvailabilityInput = { humanTurn: p.humanTurn, firstRun: p.firstRun, investmentsOn: p.settings.investmentsEnabled === true, investmentsWhere: mode === 'off' ? '' : v115InvestmentsWhere(p.settings) };
  const flags = V115_WINDOWS.map(w => p.uiState[w.flag] === true);
  const flagKey = flags.map(f => (f ? '1' : '0')).join('');
  // V11.0 (SECTION 20BV, e): the two effects below read the latest props through this ref, so their dependency lists are complete (no lint suppression).
  const latest = useRef({ props: p, input });
  latest.current = { props: p, input };
  const dockOpenAsked = p.uiState.v115DockOpen === true;
  // Docked, one window at a time: a flag left up (a screen widened while two windows were open) is lowered.
  useEffect(() => {
    if (mode !== 'docked') return;
    const open = V115_WINDOWS.filter((_, i) => flagKey.charAt(i) === '1'); // V11.0 (SECTION 20BV, e): the open windows, read from flagKey (the same flags v115OpenWindows reads)
    if (open.length < 2) return;
    const { props } = latest.current; // V11.0 (SECTION 20BV, e)
    const keep = v115ActiveWindow(props.uiState); // V11.0 (SECTION 20BV, e): the latest props, from the ref
    const patch: V115DockUiState = {};
    open.forEach(w => { if (w !== keep) patch[w.flag] = false; });
    props.updateUiState(patch);
  }, [mode, flagKey]); // V11.0 (SECTION 20BV, e): complete (was an eslint-disable-line)
  // The panel's own Find Anything result: open the tab last open (or the first that can open now).
  useEffect(() => {
    if (mode === 'off' || !dockOpenAsked) return;
    const { props, input: now } = latest.current; // V11.0 (SECTION 20BV, e): the latest props and availability
    const remembered = v115RememberedWindow(props.uiState);
    const target = v115TabTarget(remembered.tab, props.uiState, now);
    const fallback = target.win ? null : V115_TABS.map(t => v115TabTarget(t.id, props.uiState, now).win).find((w): w is V115Window => Boolean(w)) || null;
    const win = target.win || fallback;
    const patch: V115DockUiState = win ? { ...v115OpenPatch(win), v115DockOpen: false } : { v115DockOpen: false };
    if (!win) props.notify(target.reason || V115_NOT_YOUR_TURN);
    props.updateUiState(patch);
  }, [mode, dockOpenAsked]); // V11.0 (SECTION 20BV, e): complete (was an eslint-disable-line)
  const holder: V115Held[] = []; // filled while renderGame draws the six windows' slots, read when the panel is drawn after it (same render)
  const slot = (key: V115WindowKey, element: React.ReactElement): React.ReactNode => v115SlotFor(mode, holder, key, element);
  const open = (win: V115Window | null, reason: string) => {
    if (!win) { if (reason) p.notify(reason); return; }
    if (p.uiState[win.flag] === true) return;
    p.updateUiState(v115OpenPatch(win));
  };
  const node = (): React.ReactNode => {
    if (mode !== 'docked' || holder.length === 0) return null;
    const active = v115ActiveWindow(p.uiState);
    const entry = (active && holder.find(h => h.win.key === active.key)) || holder[0];
    const view = v115BuildPanelView(entry.win, input, p.uiState);
    return (
      <V115DockedPanel key="v115-docked-panel" view={view} theme={p.theme}
        onTab={tab => { const t = v115TabTarget(tab, p.uiState, input); if (tab !== entry.win.tab) open(t.win, t.reason); }}
        onSide={side => { const w = v115WindowOf(side); const a = v115WindowAvailability(w, input); open(a.available ? w : null, a.reason); }}
        onClose={() => p.updateUiState(v115ClosePatch())}>
        {entry.content}
      </V115DockedPanel>
    );
  };
  return { mode, slot, node, rootStyle: v115RootStyle(mode === 'docked' && flags.some(Boolean)) };
}

