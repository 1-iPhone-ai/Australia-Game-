// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { createDefaultNotificationSettings } from '../../../src/game/data/default-settings';
import { isInputFocused } from '../../../src/game/core/helpers';
import { resolveThemeStyles } from '../../../src/game/rules/actions-and-reducer';
import { createDefaultStrategyPlannerState } from '../../../src/game/assistants/command-center';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { AUSTRALIA_MAP_REGIONS } from '../../../src/game/screens/map-motion-sound';
import { createFirstRunState, type FirstRunState, isFirstRunActionVisible } from '../../../src/game/screens/first-run';
import { resolveShortcutAction, V99_DARK_ACCENT_TEXT, v99ThemeAccent } from '../../../src/game/screens/play-screen-v99';
import { isV101Match, V101_ADDED_STATE_KEYS } from '../../../src/game/data/foundations-v101';
import {
  V101_SHORTCUT_BUTTON_IDS, V101_STATIC_SURFACE_ALIASES, V101_STYLE_BANNER_TEXT, v101AdvertisedHotkey, v101BackdropClickCloses, v101DialogProps,
  v101DialogTitleId, type V101EscapeFieldDecision, type V101EscapeFieldEvent, v101EscapeFieldRule, v101EscapeFlagPatch, v101FeedWithoutNotice,
  v101IsTextEntry, v101MapMarkerNudge, v101MarketShortfallNote, v101MergeRootStyle, v101MoreMenuDescriptor, v101MorePanelClickCloses, V101MorePopover,
  v101PlannerClosePatch, v101PlannerSessionFrom, v101PlannerView, type V101PopoverInput, v101PopoverPlacement, type V101PopoverPlacement,
  v101SamePlacement, v101ScrollBehavior, v101ScrollBehaviorFor, v101ShortcutGate, type V101ShortcutGateInput, V101StyleBanner, V101StyleProbe,
  v101StyleProbeDecision, v101TabWrapTarget, v101TextScaleClamp, V101TextScaleControl, v101TextScaleCss, v101TextScaleHtmlFontSize,
  v101TextScaleRootStyle, v101TextScaleStep, v101ToastLaneExtraClass, v101ToastLaneLimit, v101ToastLanePointerClass, v101WagerStep,
} from '../../../src/game/screens/play-screen-v101';
import { V99_THEME_BASE_SURFACES, v99SurfaceColors, v99TailwindColor, wcagContrastRatio } from './play-screen-v99';
import { v101RenderStatic } from '../world/world-layer-honesty';
// </imports>
/** The ten core modals that get dialog semantics. */
export const V101_CORE_DIALOG_IDS: readonly string[] = ['travel', 'challenges', 'sell', 'resource-market', 'shop', 'workshop', 'investments', 'sabotage', 'loans', 'day-transition'];

export function runV101PlayScreenSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  // V10.1 (SECTION 20BF): a markup test that could not render (no static renderer in this runner) says so in its detail instead of passing silently.
  let renderSkipped = false;
  const check = (id: string, name: string, fn: () => true | string) => {
    renderSkipped = false;
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? (renderSkipped ? 'SKIPPED: no static renderer in this runner, the markup was not checked' : '') : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const json = (v: unknown) => JSON.stringify(v);
  const render = (el: React.ReactElement): string | null => {
    if (typeof (globalThis as { __v101RenderStatic?: unknown }).__v101RenderStatic === 'function') return v101RenderStatic(el);
    renderSkipped = true;
    return null;
  };
  const stamped = (rulesVersion: number | null): Record<string, unknown> => (rulesVersion === null ? { day: 3 } : { day: 3, rulesVersion });

  check('v101ui_01_more_popover_side_table', 'The More panel stays inside the window: right-aligned when it fits, left-aligned when the button is at the left edge (1280 px, wrapped row), clamped on a phone, and it opens upward when there is no room below', () => {
    const at = (anchorLeft: number, anchorRight: number, viewportWidth: number, over: Partial<V101PopoverInput> = {}) => v101PopoverPlacement({ anchorLeft, anchorRight, anchorTop: 300, anchorBottom: 340, panelWidth: 256, panelHeight: 420, viewportWidth, viewportHeight: 800, ...over });
    const rows: Array<[string, V101PopoverPlacement, V101PopoverPlacement['side'], number]> = [
      ['1280 px, button wrapped to the left edge (x 29 to 115)', at(29, 115, 1280), 'left', 0],
      ['1440 px, button mid-row (x 900 to 986)', at(900, 986, 1440), 'right', 986 - 256 - 900],
      ['390 px phone, button at x 16 to 102', at(16, 102, 390), 'left', 0],
      ['300 px window, button at x 100 to 180 (neither side fits 256)', at(100, 180, 300), 'clamped', 8 - 100],
      ['320 px phone, button at the right edge (x 234 to 312): right-aligned', at(234, 312, 320), 'right', 312 - 256 - 234],
    ];
    for (const [label, got, side, left] of rows) if (got.side !== side || got.left !== left) return `${label}: ${json(got)}, expected side ${side} left ${left}`;
    // the panel's left edge is always inside the window, and so is its right edge
    for (const vw of [320, 390, 768, 1280, 1920]) for (let x = 0; x < vw; x += 37) {
      const p = at(x, Math.min(vw, x + 86), vw);
      const edge = x + p.left;
      if (edge < 8 - 0.5 || edge + Math.min(256, vw - 16) > vw - 8 + 0.5) return `at viewport ${vw} the button at ${x} gives a panel from ${edge}`;
    }
    const low = at(500, 586, 1280, { anchorTop: 700, anchorBottom: 740 });
    if (low.vertical !== 'above') return `no room below, expected the panel above: ${json(low)}`;
    if (at(29, 115, 1280).vertical !== 'below') return 'with room below the panel opens below';
    return true;
  });

  check('v101ui_02_style_probe_decision_table', 'The style probe decision: styled (display none) never shows the banner, an unstyled probe waits once and then shows it, and an unreadable style (no getComputedStyle) never shows it', () => {
    const table: Array<[string | null | undefined, number, string]> = [
      ['none', 0, 'ok'], ['none', 1, 'ok'], ['none', 2, 'ok'],
      ['inline', 0, 'wait'], ['inline', 1, 'banner'], ['block', 2, 'banner'],
      [null, 0, 'ok'], [null, 1, 'ok'], [undefined, 1, 'ok'], ['', 1, 'ok'], ['  ', 2, 'ok'],
    ];
    for (const [display, check2, expected] of table) { const got = v101StyleProbeDecision(display, check2); if (got !== expected) return `display ${String(display)} check ${check2}: ${got}, expected ${expected}`; }
    return true;
  });

  check('v101ui_03_style_banner_is_plain_inline', 'The style banner says what went wrong in plain words, has Reload and Dismiss, and uses no class names at all (it must read when Tailwind is missing)', () => {
    const markup = render(<V101StyleBanner onReload={() => undefined} onDismiss={() => undefined} />);
    if (markup === null) return true; // no static renderer in this runner: skipped
    if (/class=/.test(markup)) return 'the banner uses class names';
    if (!markup.replace(/&#x27;/g, "'").includes(V101_STYLE_BANNER_TEXT)) return 'the banner text is missing';
    if (!/Reload/.test(markup) || !/Dismiss/.test(markup)) return 'Reload or Dismiss is missing';
    if (!/role="status"/.test(markup)) return 'the banner is not announced';
    const probe = render(<V101StyleProbe />);
    if (probe === null || /data-testid="v101-style-banner"/.test(probe)) return 'the banner must not appear on the first render';
    if (!/class="hidden"/.test(probe)) return 'the probe element does not carry the Tailwind "hidden" class';
    return true;
  });

  check('v101ui_04_shortcut_gate_table', 'Every opening shortcut x (shown, still locked in the guided first match) follows the button: W and the other locked ones refuse with a reason, N is not gated on negotiation mode, a window already open still closes', () => {
    const open = createFirstRunState();
    const locked = { ...open, active: true, unlocked: [] as FirstRunState['unlocked'] };
    const base = (over: Partial<V101ShortcutGateInput> = {}): V101ShortcutGateInput => ({ firstRun: null, alreadyOpen: false, ...over });
    for (const action of Object.keys(V101_SHORTCUT_BUTTON_IDS)) {
      if (!v101ShortcutGate(action, base()).allowed) return `${action} refused with nothing locked`;
      const lockedResult = v101ShortcutGate(action, base({ firstRun: locked }));
      const buttonShown = isFirstRunActionVisible(locked, V101_SHORTCUT_BUTTON_IDS[action]);
      if (lockedResult.allowed !== buttonShown) return `${action}: shortcut allowed=${lockedResult.allowed} but the button is ${buttonShown ? 'shown' : 'hidden'}`;
      if (!lockedResult.allowed && !/not unlocked yet/.test(lockedResult.message)) return `${action}: no reason given (${lockedResult.message})`;
      if (!v101ShortcutGate(action, base({ firstRun: locked, alreadyOpen: true })).allowed) return `${action}: an open window could not be closed with its key`;
    }
    const w = v101ShortcutGate('openWorkshop', base({ firstRun: { ...locked, unlocked: ['crafting'] } }));
    if (!w.allowed) return 'W stays refused after crafting unlocks';
    const day1 = v101ShortcutGate('openWorkshop', base({ firstRun: locked }));
    if (day1.allowed) return 'W opens the Workshop on day 1 of the guided match';
    if (!v101ShortcutGate('openNegotiations', base()).allowed) return 'N must open the Negotiation Center (its button is shown with negotiation mode off too)';
    if (!v101ShortcutGate('openNegotiations', base({ alreadyOpen: true })).allowed) return 'N must close an open Negotiation Center';
    for (const action of ['endTurn', 'openMap', 'openNotifications', 'openProgress', 'toggleHelp', 'closeModal', 'clearNotifications']) if (!v101ShortcutGate(action, base({ firstRun: locked })).allowed) return `${action} is not a gated shortcut`;
    return true;
  });

  check('v101ui_05_escape_in_field_rule', 'Escape from a slider, dropdown, checkbox or empty field closes; with text in a text field it only blurs; during IME composition and with Ctrl/Alt it is ignored; Shift+Escape passes as the rescue; other keys stay blocked', () => {
    const el = (tagName: string, type?: string, value?: string) => ({ tagName, type, value });
    const esc = (target: unknown, over: V101EscapeFieldEvent = {}) => v101EscapeFieldRule({ key: 'Escape', target: target as EventTarget, ...over });
    const table: Array<[string, V101EscapeFieldDecision, V101EscapeFieldDecision]> = [
      ['range slider', esc(el('INPUT', 'range', '500')), 'close'],
      ['select', esc(el('SELECT', undefined, 'price')), 'close'],
      ['checkbox', esc(el('INPUT', 'checkbox', 'on')), 'close'],
      ['empty text field', esc(el('INPUT', 'text', '')), 'close'],
      ['empty search box', esc(el('INPUT', 'search', '')), 'close'],
      ['text field with text', esc(el('INPUT', 'text', 'iron')), 'blur'],
      ['textarea with text', esc(el('TEXTAREA', undefined, 'note')), 'blur'],
      ['number field with a value', esc(el('INPUT', 'number', '40')), 'blur'],
      ['IME composing', esc(el('INPUT', 'text', 'ni'), { isComposing: true }), 'ignore'],
      ['IME keyCode 229', esc(el('INPUT', 'text', ''), { keyCode: 229 }), 'ignore'],
      ['Shift+Escape in a field', esc(el('INPUT', 'text', 'x'), { shiftKey: true }), 'rescue'],
      ['Ctrl+Escape', esc(el('INPUT', 'range', '1'), { ctrlKey: true }), 'ignore'],
      ['Alt+Escape', esc(el('SELECT'), { altKey: true }), 'ignore'],
      ['a letter in a field', v101EscapeFieldRule({ key: 'w', target: el('INPUT', 'text', '') as unknown as EventTarget }), 'ignore'],
      ['the legacy key name Esc', v101EscapeFieldRule({ key: 'Esc', target: el('INPUT', 'range', '5') as unknown as EventTarget }), 'close'],
    ];
    for (const [label, got, expected] of table) if (got !== expected) return `${label}: ${got}, expected ${expected}`;
    // isInputFocused is unchanged: the rule runs AFTER it, so letters typed in fields still never fire shortcuts
    if (isInputFocused(null) !== false) return 'isInputFocused(null) changed';
    return true;
  });

  check('v101ui_06_planner_escape_clears_every_alias', 'Escape on the Strategy Planner surface clears showStrategyPlanner AND showStrategyPlannerModal (and the notification drawer alias), so the next sync cannot re-open it; the rescue list names them too', () => {
    const patch = v101EscapeFlagPatch('strategy_planner', 'showStrategyPlanner', { showStrategyPlannerModal: true });
    if (patch.showStrategyPlanner !== false || patch.showStrategyPlannerModal !== false) return `planner patch ${json(patch)}`;
    const drawer = v101EscapeFlagPatch('notification_drawer', 'showNotifications', { showNotificationDrawer: true, showNotifications: true });
    if (drawer.showNotifications !== false || drawer.showNotificationDrawer !== false) return `drawer patch ${json(drawer)}`;
    const only = v101EscapeFlagPatch('travel_modal', 'showTravelModal', { showTravelModal: true, showStrategyPlannerModal: true });
    if (json(only) !== json({ showTravelModal: false })) return `a surface with no aliases must clear only its own flag: ${json(only)}`;
    const close = v101PlannerClosePatch();
    if (close.showStrategyPlanner !== false || close.showStrategyPlannerModal !== false) return 'close patch misses a flag';
    // the manager's own table is what the sink carries: the planner surface lists both names
    const entry = V101_STATIC_SURFACE_ALIASES.find(e => e.surfaceId === 'strategy_planner');
    if (!entry || !entry.flags.includes('showStrategyPlannerModal')) return 'the alias table lacks the planner modal flag';
    return true;
  });

  check('v101ui_07_planner_session_is_not_match_state', 'The planner modal works on a session copy: an update from the modal never writes into the match, the view lays the session over a copy, and unusable updates are ignored', () => {
    const match = { day: 4, rulesVersion: 1010, player: { money: 900 } };
    const before = json(match);
    const session = createDefaultStrategyPlannerState();
    const view = v101PlannerView(match, session) as typeof match & { strategyPlannerState?: unknown };
    if (view === match || view.strategyPlannerState !== session) return 'the view must be a copy carrying the session';
    if (json(match) !== before || 'strategyPlannerState' in match) return 'the match was modified';
    if (v101PlannerView(match, null) !== match) return 'with no session the live state is passed through';
    if (v101PlannerSessionFrom({ strategyPlannerState: session }) !== session) return 'a modal update with planner state is not read';
    if (v101PlannerSessionFrom(null) !== null || v101PlannerSessionFrom({}) !== null || v101PlannerSessionFrom({ strategyPlannerState: 7 }) !== null) return 'a bad update was accepted';
    if (V101_ADDED_STATE_KEYS.some(k => /textScale|v101ui|playScreen|strategyPlannerSession/i.test(k))) return 'a UI key was added to the save ladder';
    return true;
  });

  check('v101ui_08_dark_accents_byte_identical', 'Dark returns exactly the classes it did before for every semantic accent (the old pale class is kept verbatim at every call site) and the two new keys equal what the play screen hard-coded', () => {
    const dark = resolveThemeStyles('dark', true) as Record<string, string>;
    const oldClasses = ['text-green-400', 'text-yellow-400', 'text-amber-300', 'text-cyan-400', 'text-pink-400', 'text-red-400', 'text-blue-400', 'text-sky-300'];
    for (const key of Object.keys(V99_DARK_ACCENT_TEXT) as Array<keyof typeof V99_DARK_ACCENT_TEXT>) {
      if (dark[key] !== V99_DARK_ACCENT_TEXT[key]) return `Dark ${key} is ${dark[key]}, expected ${V99_DARK_ACCENT_TEXT[key]}`;
      for (const old of oldClasses) if (v99ThemeAccent(dark, key, old) !== old) return `Dark ${key} changed ${old}`;
    }
    if (dark.rivalText !== 'text-pink-400' || dark.highlightText !== 'text-yellow-400') return `new Dark keys: ${dark.rivalText} ${dark.highlightText}`;
    const system = resolveThemeStyles('system', true) as Record<string, string>;
    if (system.rivalText !== 'text-pink-400' || system.highlightText !== 'text-yellow-400') return 'System on a dark OS differs from Dark';
    return true;
  });

  check('v101ui_09_light_accents_readable', 'Light and System-on-light: every semantic accent (including rivalText and highlightText) is at least 4.5:1 on a white card, computed from the colours, and the primary button label is at least 4.5:1 on its fill', () => {
    for (const styles of [resolveThemeStyles('light', false) as Record<string, string>, resolveThemeStyles('system', false) as Record<string, string>]) {
      for (const key of ['moneyPositive', 'moneyNegative', 'warningText', 'successText', 'infoText', 'statMoney', 'statInfo', 'rivalText', 'highlightText']) {
        const color = v99TailwindColor(styles[key], 'text');
        if (!color) return `Light ${key} (${styles[key]}) is not a known colour`;
        const ratio = wcagContrastRatio(color.hex, '#ffffff');
        if (ratio < 4.5) return `Light ${key} ${styles[key]} is ${ratio}:1 on white`;
      }
      const fill = v99SurfaceColors(styles.button, '#ffffff')[0];
      const label = wcagContrastRatio('#ffffff', fill);
      if (label < 4.5) return `Light primary button ${styles.button}: ${label}:1`;
      if (styles.button.includes('bg-blue-500') || styles.buttonPrimary.includes('bg-blue-500')) return 'the light primary button is still blue-500';
    }
    const retro = resolveThemeStyles('retro', false) as Record<string, string>;
    const panel = V99_THEME_BASE_SURFACES.retro.panel;
    for (const key of ['rivalText', 'highlightText']) { const c = v99TailwindColor(retro[key], 'text'); if (!c || wcagContrastRatio(c.hex, panel) < 4.5) return `Retro ${key} ${retro[key]} is not readable`; }
    return true;
  });

  check('v101ui_10_text_scale_root_style', 'Text size: 1.0 draws nothing (no style, no html size), 1.25 and 1.5 give the expected style and 125% / 150% on <html>, and out-of-range or bad values clamp to 0.8 to 1.5 (junk is 1.0)', () => {
    if (v101TextScaleRootStyle(1) !== undefined || v101TextScaleRootStyle(undefined) !== undefined || v101TextScaleRootStyle('x') !== undefined || v101TextScaleRootStyle(NaN) !== undefined) return 'a style is drawn at 100%';
    if (v101TextScaleHtmlFontSize(1) !== null || v101TextScaleHtmlFontSize(null) !== null) return 'html font size set at 100%';
    const s125 = v101TextScaleRootStyle(1.25) as Record<string, string> | undefined;
    if (!s125 || s125['--v101-text-scale'] !== '1.25') return `1.25 style: ${json(s125)}`;
    if (v101TextScaleHtmlFontSize(1.25) !== '125%' || v101TextScaleHtmlFontSize(1.5) !== '150%' || v101TextScaleHtmlFontSize(0.8) !== '80%') return 'html sizes wrong';
    const clamp: Array<[unknown, number]> = [[2, 1.5], [5, 1.5], [0.5, 0.8], [0, 0.8], [-3, 0.8], [1.2345, 1.23], [Infinity, 1], [NaN, 1], ['1.2', 1], [null, 1], [undefined, 1]];
    for (const [input, expected] of clamp) if (v101TextScaleClamp(input) !== expected) return `clamp(${String(input)}) = ${v101TextScaleClamp(input)}, expected ${expected}`;
    if (v101TextScaleStep(1, 1) !== 1.05 || v101TextScaleStep(1, -1) !== 0.95 || v101TextScaleStep(1.5, 1) !== 1.5 || v101TextScaleStep(0.8, -1) !== 0.8) return 'A+ / A- steps wrong';
    let n = 1; for (let i = 0; i < 40; i++) n = v101TextScaleStep(n, 1);
    if (n !== 1.5) return `repeated A+ ends at ${n}`;
    const merged = v101MergeRootStyle(undefined, undefined);
    if (merged !== undefined) return 'merging nothing must give nothing (the root must render exactly as before)';
    const both = v101MergeRootStyle({ minHeight: 3 }, s125 as React.CSSProperties) as Record<string, unknown>;
    if (both.minHeight !== 3 || both['--v101-text-scale'] !== '1.25') return 'merge lost a style';
    const css = v101TextScaleCss();
    if (!['9px', '10px', '11px'].every(px => css.includes(`text-\\[${px}\\]`)) || !css.includes('var(--v101-text-scale')) return 'the px text rules are wrong';
    return true;
  });

  check('v101ui_11_text_scale_control_markup', 'The Text size row renders labelled A- / A+ / Reset buttons with the current percentage; Reset is disabled at 100%, A- at the minimum and A+ at the maximum, and every button is at least 44 px tall', () => {
    const at = (value: unknown) => render(<V101TextScaleControl value={value} onChange={() => undefined} buttonClassName="x" />);
    const normal = at(1);
    if (normal === null) return true;
    if (!/Text size/.test(normal) || !/>100%</.test(normal) || !/aria-label="Smaller text"/.test(normal) || !/aria-label="Larger text"/.test(normal) || !/aria-label="Reset text size to 100%"/.test(normal)) return 'the row is missing a label';
    if (!/min-h-\[44px\]/.test(normal)) return 'the buttons are not 44 px tall';
    const resetDisabled = /aria-label="Reset text size to 100%"[^>]*disabled|disabled=""[^>]*aria-label="Reset text size to 100%"/.test(normal);
    if (!resetDisabled) return 'Reset should be disabled at 100%';
    const big = at(1.5) as string; const small = at(0.8) as string;
    if (!/>150%</.test(big) || !/>80%</.test(small)) return 'the percentage is wrong';
    if (!/disabled="" [^>]*aria-label="Larger text"|aria-label="Larger text"[^>]*disabled/.test(big)) return 'A+ should be disabled at 150%';
    if (!/disabled="" [^>]*aria-label="Smaller text"|aria-label="Smaller text"[^>]*disabled/.test(small)) return 'A- should be disabled at 80%';
    return true;
  });

  check('v101ui_12_dialog_semantics_markup', 'All ten core modals get dialog semantics: role="dialog", aria-modal="true", an aria-labelledby that resolves to the heading that exists in the markup, and a -1 tabindex so focus can land on the panel', () => {
    if (V101_CORE_DIALOG_IDS.length !== 10 || new Set(V101_CORE_DIALOG_IDS).size !== 10) return 'the core dialog list is not ten distinct modals';
    for (const id of V101_CORE_DIALOG_IDS) {
      const markup = render(<div {...v101DialogProps(id, true)}><h3 id={v101DialogTitleId(id)}>Title</h3><button type="button" aria-label="Close">x</button></div>);
      if (markup === null) return true;
      const labelled = /aria-labelledby="([^"]+)"/.exec(markup);
      if (!/role="dialog"/.test(markup) || !/aria-modal="true"/.test(markup) || !labelled || !/tabindex="-1"/.test(markup)) return `${id}: ${markup}`;
      if (!new RegExp(`id="${labelled[1]}"`).test(markup)) return `${id}: aria-labelledby ${labelled[1]} does not resolve`;
    }
    return true;
  });

  check('v101ui_13_focus_trap_switch_is_real', 'The Tab trap exists only while Focus Trapping is on: with the switch off only the trap goes (role, label and focus-in remain); the wrap rule sends Tab from the last control to the first and Shift+Tab from the first to the last, and never traps an empty or unfocused dialog', () => {
    const on = v101DialogProps('shop', true), off = v101DialogProps('shop', false);
    if (typeof on.onKeyDown !== 'function' || off.onKeyDown !== undefined) return 'the trap does not follow the switch';
    if (off.role !== 'dialog' || off['aria-modal'] !== true || off['aria-labelledby'] !== v101DialogTitleId('shop') || typeof off.ref !== 'function') return 'turning the switch off removed more than the trap';
    if (v101DialogProps('shop', true).ref !== on.ref) return 'the focus ref must be stable between renders (it would steal focus on every render)';
    const table: Array<[number, number, boolean, number | null]> = [
      [3, 2, false, 0], [3, 0, true, 2], [3, 1, false, null], [3, 1, true, null], [3, 0, false, null], [3, 2, true, null],
      [3, -1, false, 0], [3, -1, true, 2], [1, 0, false, 0], [1, 0, true, 0], [0, -1, false, null], [0, 0, true, null],
    ];
    for (const [count, active, shift, expected] of table) if (v101TabWrapTarget(count, active, shift) !== expected) return `count ${count} active ${active} shift ${shift}: ${String(v101TabWrapTarget(count, active, shift))}, expected ${String(expected)}`;
    return true;
  });

  check('v101ui_14_chips_advertise_only_real_keys', 'Quick-action chips show a key only when pressing it does something: I, B, S and E (no shortcut) are no longer shown, every key the shortcut table answers still is, and the shortcuts that exist are unchanged', () => {
    for (const dead of ['I', 'B', 'S', 'E', 'i', 'X', '', null, undefined, 7]) if (v101AdvertisedHotkey(dead) !== null) return `${String(dead)} is still advertised`;
    for (const real of ['C', 'R', 'W', 'M', 'T', 'N', 'H', 'P', 'Space', 'Ctrl+S', 'G']) if (v101AdvertisedHotkey(real) !== real) return `${real} is not advertised though it is a shortcut`;
    // regression guard: the shortcut table is what it was (the dead keys are still not shortcuts)
    const decision = (key: string) => resolveShortcutAction({ key, ctrl: false, meta: false, alt: false, repeat: false, focusKind: 'none', modalOpen: false, confirmOpen: false, openFlags: {} }).action;
    const expected: Record<string, string | null> = { c: 'openChallenges', r: 'openResources', w: 'openWorkshop', m: 'openResourceMarket', g: 'openMap', t: 'openTravel', n: 'openNegotiations', h: 'openNotifications', p: 'openProgress', '?': 'toggleHelp', ' ': 'endTurn', i: null, b: null, s: null, e: null };
    for (const key of Object.keys(expected)) if (decision(key) !== expected[key]) return `key ${JSON.stringify(key)} means ${String(decision(key))}, expected ${String(expected[key])}`;
    return true;
  });

  check('v101ui_15_backdrop_close_needs_press_and_release', 'A click closes Settings only when the press began on the backdrop too: a slider drag released over the backdrop no longer closes it, a plain backdrop click and a keyboard-made click still do, and a click inside never does', () => {
    const table: Array<[boolean | null, boolean, boolean]> = [[true, true, true], [false, true, false], [null, true, true], [true, false, false], [false, false, false], [null, false, false]];
    for (const [began, onBackdrop, expected] of table) if (v101BackdropClickCloses(began, onBackdrop) !== expected) return `press ${String(began)} click-on-backdrop ${onBackdrop}`;
    return true;
  });

  check('v101ui_16_wager_slider_step', 'The challenge wager sliders move in $10 steps up to a $500 range and $25 steps above (both land on the $50 minimum), never $1', () => {
    const table: Array<[unknown, number]> = [[100, 10], [500, 10], [501, 25], [5000, 25], [0, 10], [NaN, 10], [undefined, 10], ['900', 10]];
    for (const [max, step] of table) if (v101WagerStep(max) !== step) return `max ${String(max)}: ${v101WagerStep(max)}, expected ${step}`;
    for (const max of [100, 500, 2000]) { const s = v101WagerStep(max); if (50 % s !== 0 && s !== 25) return `$50 is not on the grid for ${max}`; if (s <= 1) return 'a $1 step'; }
    return true;
  });

  check('v101ui_17_toast_max_visible_honoured', 'Max Visible is honoured: 1, 2, 3, 5, 10, 20 show that many, Unlimited shows all, a missing value shows 3 as before; a lane that can hold more than 3 scrolls inside the window and the default lane is unchanged', () => {
    const table: Array<[unknown, number, number]> = [[1, 9, 1], [2, 9, 2], [3, 9, 3], [5, 9, 5], [10, 30, 10], [20, 30, 20], [0, 7, 7], [0, 0, 0], [undefined, 9, 3], [NaN, 9, 3], ['5', 9, 3]];
    for (const [setting, available, expected] of table) if (v101ToastLaneLimit(setting, available) !== expected) return `maxVisible ${String(setting)}: ${v101ToastLaneLimit(setting, available)}, expected ${expected}`;
    if (v101ToastLaneLimit(createDefaultNotificationSettings().maxVisible, 9) !== 3) return 'the default is no longer 3 toasts';
    if (v101ToastLaneExtraClass(3) !== '' || v101ToastLaneExtraClass(undefined) !== '' || v101ToastLaneExtraClass(1) !== '') return 'the default lane gained classes';
    if (!/overflow-y-auto/.test(v101ToastLaneExtraClass(10)) || !/overflow-y-auto/.test(v101ToastLaneExtraClass(0))) return 'a long lane cannot scroll';
    return true;
  });

  check('v101ui_18_smooth_scroll_honours_reduce_motion', 'Smooth scrolling is used only when neither the game\'s Reduce Motion nor the OS asks for less motion', () => {
    const table: Array<[string | null | undefined, boolean, string]> = [['reduced', false, 'auto'], ['full', true, 'auto'], ['system', true, 'auto'], ['full', false, 'smooth'], ['system', false, 'smooth'], [null, false, 'smooth'], [undefined, true, 'auto']];
    for (const [motion, os, expected] of table) if (v101ScrollBehaviorFor(motion, os) !== expected) return `${String(motion)} / OS ${os}: ${v101ScrollBehaviorFor(motion, os)}`;
    const live = v101ScrollBehavior();
    if (live !== 'auto' && live !== 'smooth') return 'no behaviour from the live helper';
    return true;
  });

  check('v101ui_19_more_menu_labels_and_popover_markup', 'Settings and Help carry text labels in the More menu (other entries keep theirs), and the More panel renders open with the right-aligned default, a toggle button that says it is expanded, and its children', () => {
    const settings = v101MoreMenuDescriptor({ id: 'settings', label: '', icon: 'g' });
    const help = v101MoreMenuDescriptor({ id: 'help', label: '', icon: 'q' });
    const diag = v101MoreMenuDescriptor({ id: 'diagnostics', label: 'Diagnostics', icon: 'd' });
    const withLabel = v101MoreMenuDescriptor({ id: 'settings', label: 'Custom', icon: 'g' });
    if (settings.label !== 'Settings' || help.label !== 'Help' || diag.label !== 'Diagnostics' || withLabel.label !== 'Custom') return `labels: ${json([settings.label, help.label, diag.label, withLabel.label])}`;
    const markup = render(<V101MorePopover open={true} onToggle={() => undefined} buttonClassName="b" panelClassName="p"><span>inside</span></V101MorePopover>);
    if (markup === null) return true;
    if (!/aria-expanded="true"/.test(markup) || !/inside/.test(markup) || !/right-0/.test(markup) || !/max-width:calc\(100vw - 16px\)/.test(markup)) return markup;
    const closed = render(<V101MorePopover open={false} onToggle={() => undefined} buttonClassName="b" panelClassName="p"><span>inside</span></V101MorePopover>) as string;
    if (/inside/.test(closed) || !/aria-expanded="false"/.test(closed)) return 'a closed menu must render only its button';
    return true;
  });

  check('v101ui_20_old_matches_play_and_look_as_before', 'Regression guard for V10.0-stamped, unstamped and V10.1 matches alike: none of these UI helpers reads the rules stamp, 100% text size and the Dark theme change nothing, and the shortcut gate lets a match with nothing locked do everything it could before', () => {
    for (const version of [null, 1000, 1010]) {
      const state = stamped(version);
      const open = createFirstRunState();
      for (const action of Object.keys(V101_SHORTCUT_BUTTON_IDS)) if (!v101ShortcutGate(action, { firstRun: null, alreadyOpen: false }).allowed) return `stamp ${String(version)}: ${action} refused`;
      if (!v101ShortcutGate('openWorkshop', { firstRun: { ...open, active: false }, alreadyOpen: false }).allowed) return 'an ended first match still locks the Workshop';
      if (isV101Match(state) !== (version === 1010)) return `stamp ${String(version)} is classified wrongly, the fixtures are wrong`;
      if (v101TextScaleRootStyle(state.textScaleMultiplier) !== undefined) return 'no setting must mean no style';
    }
    if (json(resolveThemeStyles('dark', true)) !== json(resolveThemeStyles('system', true))) return 'Dark and System-on-dark differ';
    return true;
  });

  check('v101ui_21_map_markers_on_a_phone', 'On a phone ACT is nudged off NSW (enhanced and classic), the classic TAS is lifted off the clipped bottom edge, and no other marker moves', () => {
    if (v101MapMarkerNudge('ACT', true) !== 'max-sm:-ml-8' || v101MapMarkerNudge('ACT', false) !== 'max-sm:-ml-12') return 'ACT is not nudged';
    if (v101MapMarkerNudge('TAS', false) !== '-mt-8' || v101MapMarkerNudge('TAS', true) !== '') return 'TAS nudge wrong';
    for (const code of ['QLD', 'NSW', 'VIC', 'SA', 'WA', 'NT', 'LORD_HOWE']) for (const enhanced of [true, false]) if (v101MapMarkerNudge(code, enhanced) !== '') return `${code} moved`;
    // the nudge is enough: a 44 px marker pair 5% / 5% apart on a 310 x 384 map is ~25 px apart, and 32 px further left it is more than a marker apart
    const nsw = AUSTRALIA_MAP_REGIONS.NSW.anchor, act = AUSTRALIA_MAP_REGIONS.ACT.anchor;
    const dx = (nsw.x - act.x) / 100 * 310 + 32, dy = (act.y - nsw.y) / 100 * 384;
    if (Math.hypot(dx, dy) < 44) return `NSW and ACT markers are still ${Math.round(Math.hypot(dx, dy))} px apart`;
    return true;
  });

  check('v101ui_22_slash_is_text_only_in_text_fields', 'A "/" typed in a text field is text (the Settings search shortcut leaves it alone), while a slider, checkbox, dropdown or button still lets "/" jump to the search box as before', () => {
    const el = (tagName: string, type?: string) => ({ tagName, type });
    const table: Array<[string, unknown, boolean]> = [
      ['text input', el('INPUT', 'text'), true], ['search input', el('INPUT', 'search'), true], ['input with no type', el('INPUT'), true], ['number input', el('INPUT', 'number'), true], ['textarea', el('TEXTAREA'), true],
      ['range slider', el('INPUT', 'range'), false], ['checkbox', el('INPUT', 'checkbox'), false], ['dropdown', el('SELECT'), false], ['button', el('BUTTON'), false], ['nothing focused', null, false],
      ['contenteditable', { tagName: 'DIV', isContentEditable: true }, true], ['role=textbox', { tagName: 'DIV', getAttribute: (n: string) => (n === 'role' ? 'textbox' : null) }, true],
    ];
    for (const [label, target, expected] of table) if (v101IsTextEntry(target) !== expected) return `${label}: ${String(v101IsTextEntry(target))}, expected ${expected}`;
    return true;
  });

  check('v101ui_23_continue_removes_its_notice', 'Pressing Continue on a pre-action notice removes that notice from the feed (and only that one) so a stale copy cannot be pressed again; a plain Do It removes nothing', () => {
    type Entry = { id: string; buttons?: Array<{ kind: string; candidateId: string }> };
    const notice = (id: string, kind: string, candidateId: string): Entry => ({ id, buttons: [{ kind, candidateId }, { kind: 'gi3_cancel', candidateId }] });
    const feed: Entry[] = [notice('a1', 'bg_continue_action', 'trade'), notice('a2', 'gi3_continue_action', 'trade'), notice('a3', 'bg_continue_action', 'travel'), { id: 'a4' }];
    const after = v101FeedWithoutNotice(feed, { kind: 'bg_continue_action', candidateId: 'trade' });
    if (after.map(a => a.id).join() !== 'a2,a3,a4') return `removed the wrong notices: ${after.map(a => a.id).join()}`;
    if (v101FeedWithoutNotice(feed, { kind: 'do', candidateId: 'trade' }).length !== 4) return 'a plain Do It removed a notice';
    if (feed.length !== 4) return 'the feed was changed in place';
    if (v101FeedWithoutNotice(feed, { kind: 'dn_continue_break', candidateId: 'trade' }).length !== 4) return 'a Continue with no matching notice removed something';
    return true;
  });

  check('v101ui_24_wiring_helpers_the_ui_calls', 'The helpers the UI calls at its wiring points behave: a click on (or inside) a button in the More panel closes it and a click on plain text does not; the toast lane takes pointer events only when it scrolls', () => {
    const button = { closest: (sel: string) => (sel === 'button' ? {} : null) };
    const text = { closest: () => null };
    if (!v101MorePanelClickCloses(button)) return 'a choice inside the More panel did not close it';
    if (v101MorePanelClickCloses(text) || v101MorePanelClickCloses(null) || v101MorePanelClickCloses({})) return 'a click that is not on a button closed the More panel';
    if (v101ToastLanePointerClass(3) !== 'pointer-events-none' || v101ToastLanePointerClass(undefined) !== 'pointer-events-none') return 'the default toast lane is no longer click-through';
    if (v101ToastLanePointerClass(10) !== 'pointer-events-auto' || v101ToastLanePointerClass(0) !== 'pointer-events-auto') return 'a scrolling toast lane cannot be scrolled with the mouse';
    return true;
  });

  check('v101ui_25_more_panel_follows_the_scroll', 'The More panel is placed again after the page scrolls: the same button that had room above (mid-scroll, 559 px down a 800 px window) must open BELOW once the scroll has put it at the top, and an unchanged placement is recognised so a scroll does not re-render the panel', () => {
    const at = (anchorTop: number) => v101PopoverPlacement({ anchorLeft: 174, anchorRight: 271, anchorTop, anchorBottom: anchorTop + 42, panelWidth: 256, panelHeight: 341, viewportWidth: 1280, viewportHeight: 800 });
    const mid = at(559), done = at(63);
    if (mid.vertical !== 'above') return `mid-scroll (button 559 px down) expected the panel above: ${json(mid)}`;
    if (done.vertical !== 'below') return `after the scroll (button 63 px down) expected the panel below, got ${json(done)}`;
    if (63 + 42 + 8 + done.maxHeight > 800) return `the panel below runs off the bottom of the window: ${json(done)}`;
    if (!v101SamePlacement(done, at(63)) || v101SamePlacement(mid, done) || v101SamePlacement(null, done) || v101SamePlacement(done, undefined)) return 'v101SamePlacement does not tell equal placements from different ones';
    return true;
  });

  check('v101ui_26_market_says_why_a_purchase_is_refused', 'The Resource Market names a purchase that would be refused (not enough money, full inventory) or cut short (fewer free slots than the quantity) and says nothing when it is fine', () => {
    const cases: Array<[number, number, number, number, RegExp | null]> = [
      [133, 1000, 1, 50, null],
      [7854, 1000, 50, 50, /Not enough money.*\$7,854.*\$1,000.*\$6,854 short/],
      [100, 1000, 1, 0, /inventory is full/],
      [680, 1000, 10, 5, /Only 5 inventory slots are free/],
      [680, 1000, 3, 1, /Only 1 inventory slot is free/],
      [1000, 1000, 5, 50, null],
      [Number.NaN, 1000, 5, 50, null],
    ];
    for (const [total, cash, quantity, slots, expect] of cases) {
      const got = v101MarketShortfallNote(total, cash, quantity, slots);
      if (expect === null ? got !== null : !(got !== null && expect.test(got))) return `total ${total} cash ${cash} qty ${quantity} slots ${slots}: ${String(got)}`;
    }
    return true;
  });

  return results;
}

