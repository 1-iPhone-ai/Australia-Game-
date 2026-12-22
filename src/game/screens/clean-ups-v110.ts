// <imports> written by `npm run imports`: do not edit this block
import { v110KeyWords, v110Normalize, v110SettingLabels } from './find-anything';
import { V113_ESSENTIALS, v113GroupOfKey, v113LayersOn } from './settings-layers';
import { V116_TWIN_V101_TITLES } from './switch-over';
// </imports>
// ============================================================================
// SECTION 20BV: V11.0 CLEAN-UPS CARRIED FROM UX-3 TO UX-5 — NEGOTIATIONS ONCE, ROOM FOR THE PANEL, THE EXACT ROW (UX-6)
// ============================================================================
// a. Negotiations & Cash Transfers (layered view): the "more negotiation options" block UX-3 moved there from Win Condition repeated
//    three of the section's own options (auto-accept, counter-offer suggestions, confirm expensive proposals). In the layered view the
//    block now draws only its own three (auto-complete ready tasks, confirm before cancelling, proposal expiry): six options, each once.
//    Both lists always wrote the same negotiationOptions fields; the classic view draws both blocks exactly as V10.1 did.
// b. While the side panel is open, the floating widgets anchored on the right (the Ask and Guardian buttons, the Widget Dock, the
//    notification lane) move to its left, and the classic layout's floating quick bar and turn pill centre on the page beside it. The
//    rules ride in the panel's own style element, so nothing changes while the panel is closed or the classic layout is on; a widget
//    the player dragged, or Floating UI Conflict Control placed, keeps its place.
// c. "dock" finds the side panel as well as the Widget Dock (v116SynonymTargets, SECTION 20BU).
// d. A setting opened from Find Anything or the settings search lands on its row, not on its section's top: the row is the element
//    around one of the setting's titles that holds a control (v116FindRow), or the ⭐ Essentials choice that holds it. Only with the
//    classic layout off; the classic layout keeps V10.1's landing.
// e. The side panel's two effects (useV115DockedPanel) read the latest props through a ref, so their dependency lists are complete
//    and the two lint suppressions are gone.
// ============================================================================

// ---- a. Negotiations: each option once -------------------------------------------------------------------------------------------------------------
/** The negotiationOptions fields Negotiations & Cash Transfers draws itself (the moved block leaves them out there). */
export const V116_NEGOTIATION_SECTION_FIELDS: readonly string[] = ['autoAcceptCashUnder', 'suggestCounterOffers', 'confirmExpensiveTasks'];
/** True when the moved block leaves a field out: it is drawn in its layered home, Negotiations & Cash Transfers, which draws that field itself. */
export function v116NegotiationRepeat(field: string, settings: { readonly settingsLayersEnabled?: unknown; readonly classicLayoutV101?: unknown } | null | undefined): boolean {
  return v113LayersOn(settings) && V116_NEGOTIATION_SECTION_FIELDS.includes(field);
}

// ---- b. Room for the side panel ---------------------------------------------------------------------------------------------------------------------
/** The rules appended to the panel's style element (w = the panel's width). Each targets one widget, by the attribute only it carries. */
export function v116BesidePanelCss(w: string): string {
  const notPlaced = ':not([style*="left:"])'; // a widget with a left of its own was dragged there or placed by conflict control
  const centre = `left:calc((100vw - ${w}) / 2) !important`;
  return [
    `button.fixed[aria-label="Guardian AI Safety Controls"]${notPlaced}{right:calc(${w} + 13rem) !important}`,
    `div.fixed:has(> button[aria-label="Ask the Game AI Assistant"])${notPlaced}{right:calc(${w} + 1.5rem) !important}`,
    `[data-testid="floating-widget-dock"][class~="right-4"]${notPlaced}{right:calc(${w} + 1rem) !important}`,
    `[data-testid="floating-widget-dock"][class~="left-1/2"]${notPlaced}{${centre}}`,
    `[data-testid="notification-lane-manager"][class*="right-"]{right:calc(${w} + 1rem) !important}`,
    `[data-testid="notification-lane-manager"][class~="left-1/2"]{${centre}}`,
    `div.fixed[class~="z-40"][class~="-translate-x-1/2"][class*="bottom-"]{${centre}}`,
    `[data-testid="v96-turn-indicator"].fixed{${centre}}`,
  ].join('');
}

// ---- d. The exact row --------------------------------------------------------------------------------------------------------------------------------
/** What the row finder reads from a page element (a DOM element in the game; a plain object in the self-tests). */
export interface V116RowAccess<N> { children(node: N): readonly N[]; ownText(node: N): string; isControl(node: N): boolean }
/** The titles a setting's row can carry, normalised, the longest (most specific) first: the label table, the game's other labels, the twin's V10.1
 *  title, and the key in words (many rows are titled that way: earlyRepaymentEnabled, "Early Repayment"). */
export function v116RowTitles(key: string): string[] {
  const out: string[] = [];
  const add = (text: unknown) => { const t = typeof text === 'string' ? v110Normalize(text) : ''; if (t.length >= 3 && !out.includes(t)) out.push(t); };
  v110SettingLabels(key).forEach(add);
  add(V116_TWIN_V101_TITLES[key]);
  add(v110KeyWords(key).replace(/ enabled$/, '').replace(/^v\d+ /, ''));
  return out.sort((a, b) => b.length - a.length);
}
/** A short value after a title ("Travel Discipline: 1.00x", "… under $250") or a version tag ("Match shape (V9.6)"). */
const V116_TITLE_TAIL = /^(\d[\d ]*[a-z%]*|v\d+( \d+)?)$/;
/** True when an element's own words are the title: exactly, with a short value or version after it, after ON / OFF (a checkbox row) or after "Enable".
 *  Loose (a second pass, tried only after every title failed the strict one): the same words but one fewer, or up to two more (2 to 8 words). */
export function v116TitleMatches(text: string, title: string, loose: boolean = false): boolean {
  if (!text || !title) return false;
  if (text === title || text === `on ${title}` || text === `off ${title}` || text === `enable ${title}`) return true;
  if (text.startsWith(`${title} `) && V116_TITLE_TAIL.test(text.slice(title.length + 1))) return true;
  if (!loose) return false;
  const tw = title.split(' ');
  const ew = text.split(' ');
  if (ew.length < 2 || ew.length > 8) return false;
  const textInTitle = ew.every(w => tw.includes(w));
  const titleInText = tw.every(w => ew.includes(w));
  return (textInTitle && tw.length - ew.length <= 1) || (titleInText && ew.length - tw.length <= 2);
}
/** The row of `key` inside `root`: the nearest element around one of its titles that holds a control (never the root). Null when no title matches. */
export function v116FindRow<N>(root: N, key: string, a: V116RowAccess<N>): N | null {
  const titles = v116RowTitles(key);
  if (titles.length === 0) return null;
  const memo = new Map<N, boolean>();
  const holds = (node: N): boolean => {
    const known = memo.get(node);
    if (known !== undefined) return known;
    const value = a.isControl(node) || a.children(node).some(holds);
    memo.set(node, value);
    return value;
  };
  const rowAbove = (node: N, ancestors: readonly N[]): N | null => {
    if (holds(node)) return node;
    for (let i = ancestors.length - 1; i >= 1; i -= 1) if (holds(ancestors[i])) return ancestors[i];
    return null;
  };
  const search = (title: string, node: N, ancestors: N[], loose: boolean): N | null => {
    if (ancestors.length > 0 && v116TitleMatches(v110Normalize(a.ownText(node)), title, loose)) {
      const row = rowAbove(node, ancestors);
      if (row !== null) return row;
    }
    ancestors.push(node);
    for (const child of a.children(node)) {
      const hit = search(title, child, ancestors, loose);
      if (hit !== null) { ancestors.pop(); return hit; }
    }
    ancestors.pop();
    return null;
  };
  for (const loose of [false, true]) { // every title strictly first; only then the loose pass
    for (const title of titles) {
      const hit = search(title, root, [], loose);
      if (hit !== null) return hit;
    }
  }
  return null;
}
/** The page's elements, for v116FindRow. */
export const V116_DOM_ROWS: V116RowAccess<Element> = {
  children: el => Array.from(el.children),
  ownText: el => Array.from(el.childNodes).filter(n => n.nodeType === 3).map(n => n.textContent || '').join(' '),
  isControl: el => { const tag = el.tagName; const role = el.getAttribute('role'); return tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || tag === 'BUTTON' || role === 'switch' || role === 'slider'; },
};
/** Where a setting opened from Find Anything or the settings search lands: its ⭐ Essentials choice, else its row in the section, or the Teams gate card
 *  when the gate holds the setting back. Null = keep the section. */
export function v116LocateRowInPage(fieldKey: string, sectionId: string | undefined): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  try {
    const choice = V113_ESSENTIALS.find(e => e.keys.includes(fieldKey));
    const essential = choice ? document.getElementById(`v113-essential-${choice.id}`) : null;
    if (essential) return essential;
    const root = sectionId ? document.getElementById(sectionId) : null;
    // A team setting the Teams gate holds back (a solo match, Competitive AI off): the gate card, which says why and has the switch.
    if (!root) return v113GroupOfKey(fieldKey) === 'teams' ? document.getElementById('v113.teamsGate') : null;
    const row = v116FindRow<Element>(root, fieldKey, V116_DOM_ROWS);
    return row instanceof HTMLElement ? row : null;
  } catch { return null; }
}

