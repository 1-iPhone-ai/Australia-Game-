// <imports> written by `npm run imports`: do not edit this block
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { type AtlasCommands, type AtlasRegionId, type AtlasUi, type AtlasView } from './types';
import { ATLAS_FONT_CSS } from './font';
import { ATLAS_POSTCARD_DEFS } from './postcards';
import { ATLAS_CSS } from './styles';
import { AtlasMap } from './map';
import { AtlasActionBar, AtlasMenuCard, AtlasMorning, AtlasNoticeLine, AtlasResult, AtlasSheet, AtlasStrip, AtlasSummaryBar } from './panels';
// </imports>
// The Atlas: the play screen of the game. It draws an AtlasView and reports what was pressed; it holds no rules and no match data.


/** Width at which the panel moves from beside the map to below it. The stylesheet uses the same number. */
export const ATLAS_NARROW = 980;
/** How long a result stays on the screen before it leaves by itself, and how long a line of news does. A press removes either at once. */
export const ATLAS_RESULT_MS = 2300, ATLAS_NOTICE_MS = 4500;

/** Styles and the typeface, once per page however often the screen is opened. */
export const AtlasStyles = React.memo(function AtlasStyles() {
  return <><style data-atlas="font" dangerouslySetInnerHTML={{ __html: ATLAS_FONT_CSS }} /><style data-atlas="css" dangerouslySetInnerHTML={{ __html: ATLAS_CSS }} /><svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden="true"><defs dangerouslySetInnerHTML={{ __html: ATLAS_POSTCARD_DEFS }} /></svg></>;
});

export interface AtlasProps {
  readonly view: AtlasView;
  readonly ui: AtlasUi;
  readonly on: AtlasCommands;
  /** The game's own "reduced motion" setting. The system's setting always counts as well. */
  readonly calm?: boolean;
  /** The reader's text size, 1 for normal. */
  readonly textSize?: number;
}

/**
 * Keeps the keyboard's place. A button often disappears with its own press: the site is won, the trip is made, the card is
 * closed. The focus then moves to the button that took its place, so that nobody has to start again at the top of the page.
 */
function useAtlasFocus(frame: { readonly current: HTMLElement | null }): (event: React.FocusEvent) => void {
  const last = useRef<{ readonly button: HTMLElement; readonly group: string; readonly index: number } | null>(null);
  const buttons = (group: string): HTMLButtonElement[] => [...(frame.current?.querySelectorAll<HTMLButtonElement>(`${group} button:enabled`) ?? [])];
  useLayoutEffect(() => {
    const was = last.current, now = document.activeElement;
    if (!was || (now && now !== document.body && now !== was.button) || (was.button.isConnected && !(was.button as HTMLButtonElement).disabled)) return;
    const near = buttons(was.group), next = near[Math.min(was.index, near.length - 1)] ?? buttons('.atlas-dock')[0] ?? buttons('.atlas-body')[0] ?? frame.current?.querySelector<HTMLElement>('[role=tab][aria-selected=true]');
    last.current = null;
    next?.focus({ preventScroll: true });
  });
  return event => {
    const button = event.target as HTMLElement, group = ['.atlas-body', '.atlas-dock', '.atlas-brief'].find(name => button.closest(name));
    last.current = group && button instanceof HTMLButtonElement ? { button, group, index: buttons(group).indexOf(button) } : null;
  };
}

export function Atlas({ view, ui, on, calm = false, textSize = 1 }: AtlasProps) {
  const frame = useRef<HTMLDivElement>(null), map = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ readonly narrow: boolean; readonly scale: number }>(() => { const wide = typeof window === 'undefined' || window.innerWidth >= ATLAS_NARROW; return { narrow: !wide, scale: wide ? 0.72 : 0.35 }; });
  const [near, setNear] = useState<{ readonly region: AtlasRegionId; readonly site: string } | null>(null);
  useLayoutEffect(() => {
    const measure = (): void => {
      const width = frame.current?.clientWidth ?? 0, box = map.current; if (!width || !box) return;
      const narrow = width < ATLAS_NARROW, scale = narrow ? Math.min(box.clientWidth / 1100, box.clientHeight / 1000) : Math.min(box.clientWidth / 1346, box.clientHeight / 1080), kept = Math.round(scale * 100) / 100;
      if (kept > 0) setSize(old => old.narrow === narrow && old.scale === kept ? old : { narrow, scale: kept });
    };
    measure();
    if (typeof ResizeObserver === 'undefined' || !frame.current) return undefined;
    const watch = new ResizeObserver(measure); watch.observe(frame.current); if (map.current) watch.observe(map.current);
    return () => watch.disconnect();
  }, []);
  const { select, closeReveal, closeNotice, closeBriefing, endDay } = on;
  const press = useCallback((region: AtlasRegionId, site: string | null) => { setNear(site ? { region, site } : null); select(region); }, [select]);
  const revealed = view.reveal?.key ?? null;
  useEffect(() => { if (revealed === null) return undefined; const timer = setTimeout(closeReveal, calm ? 1400 : ATLAS_RESULT_MS); return () => clearTimeout(timer); }, [revealed, calm, closeReveal]);
  const noticed = view.notice?.key ?? null;
  useEffect(() => { if (noticed === null || !closeNotice) return undefined; const timer = setTimeout(closeNotice, ATLAS_NOTICE_MS); return () => clearTimeout(timer); }, [noticed, closeNotice]);
  // While a result covers the screen, a key that would press a button only takes the result away: the button under it is out of sight.
  const cover = (event: React.KeyboardEvent): void => { if (view.reveal && ['Escape', 'Enter', ' '].includes(event.key)) { event.preventDefault(); event.stopPropagation(); closeReveal(); } };
  const escape = (event: React.KeyboardEvent): void => { if (event.key !== 'Escape') return; if (view.briefing) closeBriefing(); else if (view.dock.end.key === 'now') endDay(); };
  const held = useAtlasFocus(frame);
  return <div className="atlas-frame" data-calm={calm} data-over={view.over} ref={frame} onFocus={held} onKeyDownCapture={cover} onKeyDown={escape} style={textSize === 1 ? undefined : { ['--atlas-text' as string]: textSize }}>
    <AtlasStyles />
    <main className="atlas" data-testid="atlas">
      <AtlasSummaryBar summary={view.summary} />
      <AtlasStrip layer={ui.layer} rivalName={view.rivalName} onLayer={on.showLayer} onMenu={on.openMenu} />
      <div className="atlas-map" ref={map}><AtlasMap view={view.map} layer={ui.layer} selected={ui.region} nearSite={near && near.region === ui.region ? near.site : null} scale={size.scale} narrow={size.narrow} name="Map of Australia. Arrow keys move between places, Enter opens one." over={view.over} onSelect={press} /></div>
      {view.briefing && <AtlasMorning briefing={view.briefing} onClose={on.closeBriefing} />}
      <div className="atlas-news" role="status">{view.notice && !view.reveal && <AtlasNoticeLine key={view.notice.key} notice={view.notice} onClose={() => closeNotice?.()} />}</div>
      <AtlasSheet ui={ui} region={view.region} adviser={view.adviser} plan={view.plan} nearSite={near && near.region === ui.region ? near.site : null} on={on} />
      <AtlasActionBar dock={view.dock} onPlay={on.play} onEnd={on.endDay} />
      {view.reveal && <AtlasResult key={view.reveal.key} reveal={view.reveal} onClose={on.closeReveal} />}
      {view.menu && <AtlasMenuCard menu={view.menu} onPlay={on.play} onClose={() => on.closeMenu?.()} />}
    </main>
  </div>;
}
