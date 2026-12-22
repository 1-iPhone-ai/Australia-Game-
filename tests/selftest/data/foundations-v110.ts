// <imports> written by `npm run imports`: do not edit this block
// </imports>
//                                        Anything, and the V11.0 window ids. Off = Ctrl/⌘+K and every window as in V10.1.
// Q7: the switch is filed under its goal (Settings › Interface & Accessibility › 🔎 Find Anything); the release label lives in
// What's New (V110_CHANGELOG), not in a section title.
export type V110BooleanSettingKey = 'findAnythingEnabled';

export const V110_SETTING_KEYS: readonly V110BooleanSettingKey[] = ['findAnythingEnabled'];


/** True for the keys of the V11.0 switch (the Simple view's card may write exactly these). */
export function isV110SettingKeyName(key: unknown): boolean {
  return typeof key === 'string' && (V110_SETTING_KEYS as readonly string[]).includes(key);
}

// V11.0: the current release's entry; it leads the "What's New" list. (V10.1's entry keeps its own label written out.)
export const V110_CHANGELOG: readonly string[] = [
  'V11.0 - Find anything', // V11.1: written out, GAME_VERSION_LABEL now follows the current build
  'Find Anything (off by default: Settings › Interface & Accessibility › 🔎 Find Anything): one search box over every action, screen, setting, keyboard shortcut and LAB card. Press 🔎 Find or Ctrl/⌘+K, type, press Enter, and the result opens through the same button you would have pressed.',
  'Every setting can be found by its name or its key, including the ones the settings search used to miss. A setting with no switch of its own says so, and one that only appears behind another switch names that switch.',
  'Ask is a result too: type a question and "Ask the game" answers it on the Intelligence tab. With Find Anything on, Ctrl/⌘+K opens Find Anything; with it off, Ctrl/⌘+K works exactly as before.',
  'Every window has an id of its own now (27 new window ids, and the 61 old ones are kept), so Escape and the window stack follow the right window. Eight old ids that nothing opened are marked "not used in V10.1".',
  'The LAB self-test list shows a skipped check as skipped, never as a pass.',
  'Nothing about how a match plays has changed: matches, saves and replays from V10.1 and older play move for move.',
];

/** The V11.0 suites, in section order (one per package; UX-2's is v110fa). */
export const V110_SUITE_IDS: readonly string[] = ['v110fa'];


/** Q4: the eight registry ids nothing in V10.1 opens or draws (map §11.1). They stay in the registry, marked; Find Anything never offers them. */
export const V110_UNUSED_SURFACE_IDS: readonly string[] = [
  'guardian_side_panel', 'developer_diagnostics_drawer', 'guardian_warning_modal', 'treasury_requests_dialog',
  'governor_exception_dialog', 'double_or_nothing_modal', 'rescue_emergency_overlay', 'stats_modal',
];

export const V110_UNUSED_SURFACE_NOTE = 'not used in V10.1';

