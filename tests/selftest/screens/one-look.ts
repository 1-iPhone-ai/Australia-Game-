// <imports> written by `npm run imports`: do not edit this block
// </imports>
/** The colours the focus ring and the selected mark are drawn in (sky-600), and the card colours they are checked against. */
export const V116_FOCUS_HEX = '#0284c7';

export const V116_CARD_HEXES: Readonly<Record<string, string>> = { white: '#ffffff', 'gray-50': '#f9fafb', 'amber-50': '#fffbeb', 'gray-800': '#1f2937', 'gray-900': '#111827', 'slate-900': '#0f172a', 'slate-950': '#020617' };

/** WCAG contrast of two #rrggbb colours (1 to 21). */
export function v116Contrast(a: string, b: string): number {
  const lum = (hex: string): number => {
    const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
    if (!m) return 0;
    const ch = (s: string): number => { const c = parseInt(s, 16) / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    return 0.2126 * ch(m[1]) + 0.7152 * ch(m[2]) + 0.0722 * ch(m[3]);
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}

