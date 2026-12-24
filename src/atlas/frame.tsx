// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { ATLAS_FONT_CSS } from './font';
import { ATLAS_POSTCARD_DEFS } from './postcards';
import { ATLAS_CSS } from './styles';
// </imports>
// What every screen of the Atlas stands in: the styles, the reader's text size, the size of the map, and the keyboard's place in a window.

/** Width at which the panel moves from beside the map to below it. The stylesheet uses the same number. */
export const ATLAS_NARROW = 980;

/** Styles, the typeface and the drawings that several pictures share: once per page, however many parts of the Atlas are on it, at its end and before the first of them is painted. The last part takes them away. */
let atlasWearers = 0, atlasWardrobe: HTMLElement | null = null;
export const AtlasStyles = React.memo(function AtlasStyles() {
  React.useInsertionEffect(() => {
    if (atlasWearers++ === 0) {
      atlasWardrobe = document.createElement('div');
      atlasWardrobe.innerHTML = `<style data-atlas="font">${ATLAS_FONT_CSS}</style><style data-atlas="css">${ATLAS_CSS}</style><svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${ATLAS_POSTCARD_DEFS}</defs></svg>`;
      document.body.append(atlasWardrobe);
    }
    return () => { if (--atlasWearers === 0) { atlasWardrobe?.remove(); atlasWardrobe = null; } };
  }, []);
  return null;
});

/** The reader's own wishes: less motion (the system's setting always counts as well) and the text size, 1 for normal. */
export interface AtlasReader { readonly calm?: boolean; readonly textSize?: number }
export const atlasReaderStyle = ({ textSize = 1 }: AtlasReader): React.CSSProperties | undefined => (textSize === 1 ? undefined : { ['--atlas-text' as string]: textSize });

/** `narrow` = the layout without a panel beside the map, `column` = everything below the map (not a phone on its side), `scale` = how large the map is drawn. */
export interface AtlasSize { readonly narrow: boolean; readonly column: boolean; readonly scale: number }
export function useAtlasSize(frame: { readonly current: HTMLElement | null }, map: { readonly current: HTMLElement | null }): AtlasSize {
  const [size, setSize] = useState<AtlasSize>(() => { const wide = typeof window === 'undefined' || window.innerWidth >= ATLAS_NARROW; return { narrow: !wide, column: !wide, scale: wide ? 0.72 : 0.35 }; });
  useLayoutEffect(() => {
    const measure = (): void => {
      const width = frame.current?.clientWidth ?? 0, box = map.current; if (!width || !box) return;
      const narrow = width < ATLAS_NARROW, column = narrow && !(width >= 600 && window.innerHeight <= 520), scale = narrow ? Math.min(box.clientWidth / 1100, box.clientHeight / 1000) : Math.min(box.clientWidth / 1346, box.clientHeight / 1080), kept = Math.round(scale * 100) / 100;
      if (kept > 0) setSize(old => old.narrow === narrow && old.column === column && old.scale === kept ? old : { narrow, column, scale: kept });
    };
    measure();
    if (typeof ResizeObserver === 'undefined' || !frame.current) return undefined;
    const watch = new ResizeObserver(measure); watch.observe(frame.current); if (map.current) watch.observe(map.current);
    return () => watch.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return size;
}

/** Nobody can hover on a touch screen. There a button that is switched off lets a tap through (see the styles), and this finds the reason it gives. */
export function atlasWhyOff(event: React.MouseEvent<HTMLElement>): string {
  const under = event.target as Node, { clientX: x, clientY: y } = event;
  if (event.detail === 0) return '';
  for (const button of event.currentTarget.querySelectorAll<HTMLButtonElement>('button:disabled[title]')) {
    const box = button.getBoundingClientRect();
    if (under !== button && under.contains(button) && x >= box.left && x <= box.right && y >= box.top && y <= box.bottom) return button.title;
  }
  return '';
}

const ATLAS_REACHED = 'button:enabled,input:enabled,select:enabled,textarea:enabled,summary,a[href],[tabindex="0"]';
/** Keeps the keyboard inside a window: the focus goes in when it opens, Tab goes round, Escape closes, and the focus returns to where it was. */
export function useAtlasTrap(card: { readonly current: HTMLElement | null }, onClose: () => void): (event: React.KeyboardEvent) => void {
  const reached = (): HTMLElement[] => [...(card.current?.querySelectorAll<HTMLElement>(ATLAS_REACHED) ?? [])].filter(one => one.closest('[hidden],details:not([open])>:not(summary)') === null);
  useEffect(() => {
    const before = document.activeElement;
    (card.current?.querySelector<HTMLElement>('[data-first]') ?? reached()[0] ?? card.current)?.focus({ preventScroll: true });
    return () => { if (before instanceof HTMLElement && before.isConnected) before.focus({ preventScroll: true }); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return event => {
    if (event.key === 'Escape') { event.stopPropagation(); onClose(); return; }
    if (event.repeat && (event.key === ' ' || event.key === 'Enter') && event.target instanceof HTMLButtonElement) { event.preventDefault(); return; } // the key that opened the window is still held: it must not answer it
    if (event.key !== 'Tab') return;
    const all = reached(), first = all[0], last = all[all.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === card.current)) { event.preventDefault(); last?.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  };
}
