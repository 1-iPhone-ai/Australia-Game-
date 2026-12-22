// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { type GameSettingsState } from '../saves/save-load-replay';
import { SETTINGS_HUB_SECTION_INDEX } from '../assistants/guardian';
import { readFirstRunRecord } from './first-run';
import { PROFILE_SETTINGS_STORAGE_KEY } from '../saves/session-safety';
import { v110FindAnythingOn } from '../data/foundations-v110';
import { type V110FindEntry, v110Normalize } from './find-anything';
import { type V113Classes, v113LayersOn, type V113Writers } from './settings-layers';
import { v113SettingLabel } from './find-anything-words';
import { v114PageOn } from './whats-in-the-game';
import { V115_FIND_ID, v115DockOn } from './docked-panel';
import { V116_UI, v116OnClass } from './one-look';
// </imports>
// ============================================================================
// SECTION 20BU: V11.0 SWITCH-OVER — THE NEW LAYOUT FOR EVERYONE, ONE MOVE FOR A RETURNING PLAYER, ONE CLASSIC SWITCH (UX-6)
// ============================================================================
// Package UX-6, the last of the round. The four layout switches of UX-2 to UX-5 (findAnythingEnabled, settingsLayersEnabled,
// whatsInTheGameEnabled, dockedPanelEnabled) are ON by default: a new player starts with Find Anything, ⭐ Essentials and the five
// goal groups, What's in the game and the side panel. No other default changes.
//   • A returning player (this browser holds a first-run record or stored preferences from an earlier visit) is moved to the new
//     layout ONCE: on the first visit after UX-6 the four switches are set on and the main menu shows a one-time notice that names
//     the classic switch. A small record (V116_SWITCH_OVER_STORAGE_KEY) remembers the move and the notice, so neither happens again,
//     and from then on the player's own choices stick (the profile store keeps an "off" now: it differs from the new default).
//   • One classic switch, classicLayoutV101 (boolean, false, profile, remembered between visits, never in a save). While it is on the
//     four predicates (v110FindAnythingOn, v113LayersOn, v114PageOn, v115DockOn) read false, so every V11.0 screen is off and the game
//     looks and works as V10.1 did. The four switches' stored values are never touched, so turning it off brings back what the
//     player had. It is on the main menu, in ⭐ Essentials, in Find Anything, and in Settings › Interface & Accessibility › 🕰️ Classic
//     layout (where the classic view draws it beside the four switches' own rows).
//   • With the classic switch off, the two pairs of twin titles in old sections read the shared label table (Travel Discipline
//     Strength; Floating UI Conflict Control Options); with it on they keep their V10.1 titles (the user's decision: the twins only).
// How a match plays does not change: the rules stamp stays 1010, nothing here is in a save, and no logic reads the clock or draws
// from a random stream. Suite v116so (runV116SwitchOverSelfTests, SECTION 20BW).
// ============================================================================

// ---- The classic switch -------------------------------------------------------------------------------------------------------------------------
export const V116_SECTION_ID = 'interface.classicLayout';
export const V116_SECTION_TITLE = '🕰️ Classic layout';
export const V116_CLASSIC_LABEL = 'Classic layout (V10.1)';
export const V116_CLASSIC_DESCRIPTION = "On = the game looks and works as V10.1 did: no Find Anything, Settings opens on the Simple view and its 11 tabs, no What's in the game page and no side panel. Those four switches keep your choices and bring them back when you turn this off. Nothing about how a match plays changes.";

/** True only while the classic layout is switched on (a real true; anything else, a missing value included, is off). */
export function v116ClassicOn(settings: { readonly classicLayoutV101?: unknown } | null | undefined): boolean {
  return settings?.classicLayoutV101 === true;
}
/** The classic switch's section fields (its hub index entry; the classic view's section reads them). */
export function v116SectionFieldKeys(): (keyof GameSettingsState)[] {
  return SETTINGS_HUB_SECTION_INDEX.find(s => s.id === V116_SECTION_ID)?.fieldKeys || ['classicLayoutV101'];
}

// ---- The four layout switches -------------------------------------------------------------------------------------------------------------------
export type V116LayoutKey = 'findAnythingEnabled' | 'settingsLayersEnabled' | 'whatsInTheGameEnabled' | 'dockedPanelEnabled';
export const V116_LAYOUT_KEYS: readonly V116LayoutKey[] = ['findAnythingEnabled', 'settingsLayersEnabled', 'whatsInTheGameEnabled', 'dockedPanelEnabled'];
/** How each switch is named where the classic switch lists them. */
export const V116_LAYOUT_TITLES: Readonly<Record<V116LayoutKey, string>> = {
  findAnythingEnabled: '🔎 Find Anything', settingsLayersEnabled: '⭐ Essentials and goal groups', whatsInTheGameEnabled: "🧩 What's in the game", dockedPanelEnabled: '📑 Side panel',
};
/** What the switch-over reads from a settings object (the four switches and the classic switch). */
export interface V116LayoutSource {
  readonly findAnythingEnabled?: unknown; readonly settingsLayersEnabled?: unknown; readonly whatsInTheGameEnabled?: unknown; readonly dockedPanelEnabled?: unknown; readonly classicLayoutV101?: unknown;
}
/** One layout switch as the classic switch shows it: the player's own choice, whether its screens are on now, and whether the classic layout holds it off. */
export interface V116LayoutReading { key: V116LayoutKey; title: string; stored: boolean; on: boolean; held: boolean }
export function v116LayoutReadings(settings: V116LayoutSource | null | undefined): V116LayoutReading[] {
  const live: Readonly<Record<V116LayoutKey, boolean>> = {
    findAnythingEnabled: v110FindAnythingOn(settings), settingsLayersEnabled: v113LayersOn(settings), whatsInTheGameEnabled: v114PageOn(settings), dockedPanelEnabled: v115DockOn(settings),
  };
  const classic = v116ClassicOn(settings);
  return V116_LAYOUT_KEYS.map(key => {
    const stored = settings?.[key] === true;
    return { key, title: V116_LAYOUT_TITLES[key], stored, on: live[key], held: classic && stored };
  });
}
/** The move UX-6 makes once for a returning player: the four switches on. The same object when they all are already; nothing else changes. */
export function v116WithNewLayout(settings: GameSettingsState): GameSettingsState {
  if (V116_LAYOUT_KEYS.every(key => settings[key] === true)) return settings;
  return { ...settings, findAnythingEnabled: true, settingsLayersEnabled: true, whatsInTheGameEnabled: true, dockedPanelEnabled: true };
}
/** The interface patch that goes with switching the classic layout: the V11.0 screens' own windows close (left up, they would reopen when it is turned off again). */
export function v116ClassicTogglePatch(): { showFindAnything: false; showWhatsInTheGame: false; v115DockOpen: false } {
  return { showFindAnything: false, showWhatsInTheGame: false, v115DockOpen: false };
}
/** What the game says after the classic switch changes (main menu, the notice, the classic Settings row). */
export function v116ClassicToggleMessage(nextOn: boolean): string {
  return nextOn
    ? `🕰️ ${V116_CLASSIC_LABEL} is on: the game looks and works as V10.1 did. Turn it off on the main menu or in Settings › Interface & Accessibility › ${V116_SECTION_TITLE}.`
    : '✨ The new layout is back, with your own choices for Find Anything, Essentials, What\'s in the game and the side panel.';
}

// ---- The one move and the one notice --------------------------------------------------------------------------------------------------------------
export const V116_SWITCH_OVER_STORAGE_KEY = 'aussie.v110.layoutSwitchOver';
export type V116SwitchOverStatus = 'new' | 'moved';
/** The switch-over's record in this browser: 'new' (the player started in the new layout) or 'moved' (a returning player was moved once), and whether the notice was shown. */
export interface V116SwitchOverRecord { version: 1; status: V116SwitchOverStatus; noticeSeen: boolean }
export interface V116Storage { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }
function v116IsPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
/** The stored record, or null when there is none or it is unreadable, of another version or not a record (it then counts as none). */
export function v116ReadSwitchOver(storage: V116Storage | null): V116SwitchOverRecord | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(V116_SWITCH_OVER_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!v116IsPlainRecord(parsed) || parsed.version !== 1) return null;
    const status: V116SwitchOverStatus | null = parsed.status === 'new' ? 'new' : parsed.status === 'moved' ? 'moved' : null;
    if (status === null) return null;
    return { version: 1, status, noticeSeen: parsed.noticeSeen === true };
  } catch { return null; }
}
/** Stores the record. False when storage is blocked or full (never throws). */
export function v116WriteSwitchOver(storage: V116Storage | null, record: V116SwitchOverRecord): boolean {
  if (!storage) return false;
  try { storage.setItem(V116_SWITCH_OVER_STORAGE_KEY, JSON.stringify({ version: 1, status: record.status, noticeSeen: record.noticeSeen === true })); return true; } catch { return false; }
}
/** A returning player: this browser holds a first-run record (a finished, skipped or switched-off tour, or a loaded save) or stored preferences. A brand-new profile has neither. */
export function v116IsReturningProfile(storage: V116Storage | null): boolean {
  if (!storage) return false;
  try { return readFirstRunRecord(storage) !== null || storage.getItem(PROFILE_SETTINGS_STORAGE_KEY) !== null; } catch { return false; }
}
/** What the session starts from after the switch-over: its settings, the record's status, whether the move happened now, and whether the notice is due. */
export interface V116SwitchOverBoot { settings: GameSettingsState; status: V116SwitchOverStatus; moved: boolean; noticeDue: boolean }
/**
 * Runs once per session, on the settings bootProfileSettings produced (the defaults with the stored preferences over them).
 *  - No record, a returning player: the four switches are set on (the one move), the record says 'moved' and the notice is due.
 *  - No record, a new player: nothing moves (the defaults already are the new layout), the record says 'new' and there is no notice.
 *  - A record: nothing moves again (the player's choices stick); the notice is due only while a moved player has not been shown it.
 * Pure apart from reading and writing the one record (no clock, no counters, no random draws).
 */
export function v116BootSwitchOver(settings: GameSettingsState, storage: V116Storage | null, returning: boolean): V116SwitchOverBoot {
  const record = v116ReadSwitchOver(storage);
  if (record) return { settings, status: record.status, moved: false, noticeDue: record.status === 'moved' && !record.noticeSeen };
  if (returning) {
    v116WriteSwitchOver(storage, { version: 1, status: 'moved', noticeSeen: false });
    return { settings: v116WithNewLayout(settings), status: 'moved', moved: true, noticeDue: true };
  }
  v116WriteSwitchOver(storage, { version: 1, status: 'new', noticeSeen: true });
  return { settings, status: 'new', moved: false, noticeDue: false };
}
/** The notice has been shown (the main menu drew it): it never shows again. False when there was nothing to mark or storage refused. */
export function v116MarkNoticeSeen(storage: V116Storage | null): boolean {
  const record = v116ReadSwitchOver(storage);
  if (!record || record.status !== 'moved' || record.noticeSeen) return false;
  return v116WriteSwitchOver(storage, { version: 1, status: 'moved', noticeSeen: true });
}

export const V116_NOTICE_TITLE = '✨ The game has a new layout';
export const V116_NOTICE_TEXT = "🔎 Find Anything (Ctrl/⌘+K) finds any action, screen or setting. Settings opens on ⭐ Essentials, with everything else in five goal groups. 🧩 What's in the game shows every optional feature with its switch. Market, Challenges, Travel, Workshop and Investments open in a side panel beside the map.";
export const V116_NOTICE_CLASSIC = `Prefer how V10.1 looked? Turn on 🕰️ ${V116_CLASSIC_LABEL}: use the button here, the switch on this menu, Settings › ⭐ Essentials or Find Anything. Your settings, matches and saves are unchanged.`;
/** The one-time notice on the main menu (not a window: a labelled region; either button, or Escape inside it, closes it). Plain elements only. */
export function v116SwitchOverNotice(p: { isDark: boolean; onKeep: () => void; onClassic: () => void }): React.ReactElement {
  const shade = p.isDark ? 'border-sky-500/50 bg-sky-950/60 text-gray-100' : 'border-sky-300 bg-sky-50 text-gray-900';
  const second = p.isDark ? 'bg-gray-700 hover:bg-gray-600 text-gray-100 border border-gray-500' : 'bg-white hover:bg-gray-100 text-gray-800 border border-gray-300';
  return (
    <section role="region" aria-labelledby="v116-notice-title" data-testid="v116-switch-over-notice"
      onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); p.onKeep(); } }}
      className={`mb-6 text-left ${V116_UI.card} ${shade}`}>
      <h2 id="v116-notice-title" className={V116_UI.heading}>{V116_NOTICE_TITLE}</h2>
      <p className={V116_UI.body}>{V116_NOTICE_TEXT}</p>
      <p className={V116_UI.body} data-testid="v116-notice-classic-text">{V116_NOTICE_CLASSIC}</p>
      <div className="flex flex-wrap gap-2 pt-1">
        <button type="button" onClick={p.onKeep} data-testid="v116-notice-keep" className={`${V116_UI.button} ${V116_UI.focus} ${V116_UI.motion} bg-sky-700 hover:bg-sky-600 text-white`}>Keep the new layout</button>
        <button type="button" onClick={p.onClassic} data-testid="v116-notice-classic" className={`${V116_UI.button} ${V116_UI.focus} ${V116_UI.motion} ${second}`}>🕰️ Use the classic layout</button>
      </div>
    </section>
  );
}
/** The main menu's classic switch (drawn in both layouts: with the classic layout on it is the way back). Plain elements only. */
export function v116MenuClassicToggle(p: { on: boolean; isDark: boolean; onToggle: () => void }): React.ReactElement {
  return (
    <button type="button" aria-pressed={p.on} onClick={p.onToggle} data-testid="v116-menu-classic" title={V116_CLASSIC_DESCRIPTION}
      className={`w-full py-3 rounded-xl font-semibold transition-all duration-300 motion-reduce:transition-none ${V116_UI.focus} ${p.isDark ? 'bg-gray-700/80 hover:bg-gray-600 text-gray-200 border border-gray-600' : 'bg-white/80 hover:bg-white text-gray-700 border border-gray-200 shadow-sm'}`}>
      🕰️ {V116_CLASSIC_LABEL}: <span className="font-bold">{p.on ? 'On' : 'Off'}</span>
    </button>
  );
}
/**
 * The classic switch's row: in Settings › Interface & Accessibility › 🕰️ Classic layout (where = 'hub') and in ⭐ Essentials
 * (where = 'essentials'; the layered view, so the row is drawn in one place at a time). While it is on it lists the four switches it
 * holds off, each with the player's own choice. Plain elements only.
 */
export function v116ClassicRow(p: { settings: V116LayoutSource; where: 'hub' | 'essentials'; onToggle: () => void; onClassName: string; offClassName: string }): React.ReactElement {
  const on = v116ClassicOn(p.settings);
  const readings = v116LayoutReadings(p.settings);
  return (
    <div className="space-y-2" data-testid={`v116-classic-${p.where}`}>
      <div id="settings-field-classicLayoutV101" data-setting-key="classicLayoutV101" className="flex items-center justify-between gap-3 flex-wrap">
        <div className="min-w-0">
          <div className={V116_UI.name}>🕰️ {V116_CLASSIC_LABEL}</div>
          <div className={`${V116_UI.meta} opacity-80`}>{V116_CLASSIC_DESCRIPTION} (Off by default)</div>
        </div>
        <button type="button" id={`v116-setting-classicLayoutV101-${p.where}`} data-testid={`v116-setting-classicLayoutV101-${p.where}`} aria-pressed={on}
          aria-label={`${V116_CLASSIC_LABEL}: ${on ? 'on' : 'off'}`} onClick={p.onToggle} className={`${V116_UI.toggle} ${V116_UI.focus} ${on ? p.onClassName : p.offClassName}`}>{on ? 'ON' : 'OFF'}</button>
      </div>
      {on ? (
        <div role="note" className={`${V116_UI.meta} space-y-1`} data-testid="v116-classic-held">
          <div className="font-semibold">Held off while this is on (your own choices come back when you turn it off):</div>
          <ul className="space-y-0.5">
            {readings.map(r => <li key={r.key} data-testid={`v116-held-${r.key}`}>{r.title}: {r.stored ? 'on (held off)' : 'off'}</li>)}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
/** The classic switch's row in ⭐ Essentials: it writes through the same setter the layered rows use, and closes the V11.0 windows with it. */
export function v116EssentialsClassicRow(settings: GameSettingsState, w: V113Writers, cls: V113Classes): React.ReactElement {
  return (
    <div className={`${cls.border} ${V116_UI.card}`} data-testid="v116-essentials-classic">
      {v116ClassicRow({
        settings, where: 'essentials', onClassName: v116OnClass(cls.success), offClassName: cls.buttonSecondary,
        onToggle: () => { w.set('classicLayoutV101', !v116ClassicOn(settings), V116_CLASSIC_LABEL, 'Essentials → Classic layout'); w.open(v116ClassicTogglePatch()); },
      })}
    </div>
  );
}

// ---- Find Anything: the classic switch, and "dock" (clean-up c) ----------------------------------------------------------------------------------
/** Words that mean the classic layout (the whole query): its setting comes first. */
export const V116_CLASSIC_PHRASES: readonly string[] = ['classic', 'classic layout', 'old layout', 'previous layout', 'classic look', 'old look', 'v10 1', 'v10 1 layout', 'old settings', 'classic settings', 'old menus', 'go back to the old layout'];
/** "dock" and its forms find the side panel too (clean-up c): the panel while its switch is on, else its switch. The Widget Dock stays in the list. */
export const V116_DOCK_WORDS: readonly string[] = ['dock', 'docked', 'docking', 'dock panel', 'dock the windows'];
export function v116SynonymTargets(text: string, index: readonly V110FindEntry[]): string[] {
  const q = v110Normalize(text);
  const out: string[] = [];
  if (V116_CLASSIC_PHRASES.includes(q)) out.push(`setting:classicLayoutV101`);
  if (V116_DOCK_WORDS.includes(q)) out.push(index.some(entry => entry.id === V115_FIND_ID) ? V115_FIND_ID : 'setting:dockedPanelEnabled');
  return out;
}

// ---- Clean-up 4: the twins' titles in old sections --------------------------------------------------------------------------------------------------
/** The V10.1 titles of the two pairs of twins (UX-4 gave each of the four a label of its own in the shared table). */
export const V116_TWIN_V101_TITLES: Readonly<Record<string, string>> = {
  teamBrainTravelDisciplineEnabled: 'Travel Discipline', teamBrainTravelDiscipline: 'Travel Discipline',
  conflictControlEnabled: 'Floating UI Conflict Control', conflictControlSettings: 'Floating UI Conflict Control',
};
/** The title a twin's row (or its change label) shows: the shared label table with the classic layout off, V10.1's title with it on. Any other key: the label table. */
export function v116TwinTitle(key: string, settings: { readonly classicLayoutV101?: unknown } | null | undefined): string {
  const classic = V116_TWIN_V101_TITLES[key];
  return classic !== undefined && v116ClassicOn(settings) ? classic : v113SettingLabel(key);
}

// ---- What's New ------------------------------------------------------------------------------------------------------------------------------------
/** V11.0's entry for the whole round (UX-2 to UX-6); it leads What's New in place of UX-2's (V110_CHANGELOG, kept as it was). */
export const V116_CHANGELOG: readonly string[] = [
  'V11.0 - Everything easier to find', // V11.1: written out, GAME_VERSION_LABEL now follows the current build
  'A new layout, on for everyone. If you played before, the game moved you to it once and said so on the main menu; from then on your own choices stick.',
  '🔎 Find Anything: one search box over every action, screen, setting, keyboard shortcut and LAB card. Press 🔎 Find or Ctrl/⌘+K, type a few letters and press Enter: the result opens through the same button you would have pressed, and a setting opens at its own row. Type a question and Ask answers it.',
  '⭐ Essentials: Settings opens on the 12 choices most players want, with everything else filed under five goals (Match & rules, Your rival, Teams & automation, Help, screen & sound, Records & tools) instead of 11 tabs. Every setting has one home, and the search still finds every one.',
  "🧩 What's in the game: one page with a card for every optional feature: what it does, whether it is on, its real switch, what it needs and where it lives in Settings.",
  '📑 Side panel: Market (Sell and Buy), Challenges, Travel, Workshop and Investments open as tabs beside the map on screens at least 1024 px wide, so the map and End Turn stay in reach. Floating buttons and the classic quick bar make room for it.',
  `🕰️ ${V116_CLASSIC_LABEL}: prefer how V10.1 looked? One switch (main menu, ⭐ Essentials, Find Anything, or Settings › Interface & Accessibility) brings the V10.1 layout back, and your choices for the four new screens come back when you turn it off.`,
  'Small fixes: Negotiations lists each of its options once; "dock" finds the side panel; "Travel Discipline Strength" and "Floating UI Conflict Control Options" are named apart from their switches (the classic layout keeps the old titles).',
  'Every window has an id of its own, so Escape and the window stack follow the right window, and the LAB shows a skipped check as skipped, never as a pass.',
  'Nothing about how a match plays has changed: matches, saves and replays from V10.1 and older play move for move.',
];

