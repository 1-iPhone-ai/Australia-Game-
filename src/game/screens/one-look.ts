// <imports> written by `npm run imports`: do not edit this block
// </imports>
// ============================================================================
// SECTION 20BT: V11.0 ONE LOOK FOR THE NEW SCREENS — SPACING, TYPE SIZES, BUTTONS AND FOCUS RINGS (UX-6)
// ============================================================================
// Package UX-6. One small set of shared styles for the V11.0 screens: Find Anything, ⭐ Essentials and the group bar, What's in the
// game, and the side panel (and the switch-over's own notice and rows). Colours still come from the theme the game already resolves
// (resolveThemeStyles), so these classes only set spacing, type sizes, button shapes, the selected-option mark and the keyboard
// focus ring; they hold in the Dark, Light, Retro and System themes and in both visual modes.
//   • Type sizes are rem-based (text-xs and up) or 11 px, the smallest size the Text size setting scales (SECTION 20BF), so every
//     word on these screens grows with Text size up to 150%. Nothing here is smaller than 11 px.
//   • The focus ring shows for keyboard focus only (focus-visible), as a 2 px sky-600 outline 2 px out: 4.1:1 against white and 3.6:1
//     or better against the dark cards, above the 3:1 a focus mark needs. The selected option uses the same colour.
//   • Motion: colour changes only, and none at all with Reduce Motion (motion-reduce).
// The classic layout (SECTION 20BU) draws none of these screens, so V10.1's look is untouched.
// ============================================================================

/** The shared styles of the V11.0 screens (class strings; colours come from the theme). */
export const V116_UI = {
  /** A screen's heading (Find Anything, What's in the game, a Settings block). */
  title: 'text-lg font-bold leading-tight',
  /** A group's heading (a goal group of cards, the notice). */
  heading: 'text-base font-bold leading-snug',
  /** The name of a card, a result, a row or a choice. */
  name: 'text-sm font-semibold leading-snug',
  /** A sentence. */
  body: 'text-sm leading-relaxed',
  /** Where something is, a count, a hint (the colour or opacity comes with it). */
  meta: 'text-xs leading-snug',
  /** A small label above or beside a name (a result's kind, the panel's title). */
  kicker: 'text-[11px] font-semibold uppercase tracking-wide',
  /** The bands of a dialog or the panel: the head, the body and the foot. */
  head: 'px-4 pt-3 pb-2',
  band: 'px-4 py-2',
  foot: 'px-4 py-2 text-[11px] opacity-80 border-t border-current border-opacity-10',
  /** A card or a choice, and an option in a list. */
  card: 'border rounded-xl p-3 space-y-2',
  block: 'border rounded-xl p-4 space-y-4',
  option: 'rounded-lg px-3 py-2',
  /** Buttons: one shape in three sizes, a square icon button, a segment of a switch group, a status chip. */
  button: 'inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold min-h-[2.25rem]',
  buttonSmall: 'inline-flex items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold min-h-[2rem]',
  toggle: 'inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold min-w-[4.5rem] min-h-[2.25rem] shrink-0',
  icon: 'inline-flex items-center justify-center rounded-lg w-8 h-8 text-sm font-bold leading-none shrink-0',
  segment: 'inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold min-h-[2rem]',
  tab: 'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 min-h-[2rem]',
  chip: 'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold',
  field: 'rounded-lg px-3 py-2 text-sm min-h-[2.25rem]',
  /** The keyboard focus ring (focus-visible only). The game's own focus rule (SECTION 20P) sets its width and, with High-contrast focus rings on
   *  (the default), its yellow ring and dark halo; in the normal mode this class wins over that rule's sky-400 (about 2:1 on white) with sky-600. */
  focus: 'focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 [[data-v94]_&]:focus-visible:outline-sky-600',
  /** The option that is selected or asked for in a list (a Find Anything result, a card Find Anything opened). */
  selected: 'ring-2 ring-sky-600 bg-sky-500/10',
  disabled: 'disabled:opacity-50 disabled:cursor-not-allowed',
  motion: 'transition-colors duration-150 motion-reduce:transition-none',
} as const;
/** The ON state of a switch on the new screens: the theme's success colour with white text, darkened where white on it would read below
 *  4.5:1 (the Dark theme's green-600 is 3.3:1 and the Light theme's green-500 2.3:1; green-700 is 5.0:1). Retro's emerald-700 (5.5:1) is kept. */
export function v116OnClass(success: string): string {
  return `${String(success || '').replace(/\bbg-green-(500|600)\b/g, 'bg-green-700')} text-white`;
}
/** The side panel's card, solid: the panel sits beside the map with no dimmed backdrop behind it, so a see-through card (Retro's
 *  bg-amber-900/90; the Dark and Light cards are solid already) would let the play screen show through the old windows' text, which
 *  then reads lower than in its own window. The colour is kept, only its see-through step is dropped; a solid card comes back as it is. */
export function v116SolidCard(card: string): string {
  return String(card || '').replace(/\b(bg-(?:[a-z]+-\d{2,3}|white|black))\/\d{1,3}(?![\w/-])/g, '$1');
}

