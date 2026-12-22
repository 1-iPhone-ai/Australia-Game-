// The Atlas: the play screen of the game. It draws an AtlasView and reports what was pressed; it holds no rules and no match data.
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ATLAS_FONT_CSS } from './font';
import { AtlasMap } from './map';
import { AtlasActionBar, AtlasMorning, AtlasResult, AtlasSheet, AtlasStrip, AtlasSummaryBar } from './panels';
import { ATLAS_POSTCARD_DEFS } from './postcards';
import { ATLAS_CSS } from './styles';
import type { AtlasCommands, AtlasRegionId, AtlasUi, AtlasView } from './types';

export * from './types';

/** Width at which the panel moves from beside the map to below it. The stylesheet uses the same number. */
export const ATLAS_NARROW = 980;
/** How long a result stays on the screen before it leaves by itself. A press removes it at once. */
export const ATLAS_RESULT_MS = 2300;

/** Styles and the typeface, once per page however often the screen is opened. */
export const AtlasStyles = memo(function AtlasStyles() {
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
  const { select, closeReveal } = on;
  const press = useCallback((region: AtlasRegionId, site: string | null) => { setNear(site ? { region, site } : null); select(region); }, [select]);
  const revealed = view.reveal?.key ?? null;
  useEffect(() => { if (revealed === null) return undefined; const timer = setTimeout(closeReveal, calm ? 1400 : ATLAS_RESULT_MS); return () => clearTimeout(timer); }, [revealed, calm, closeReveal]);
  return <div className="atlas-frame" data-calm={calm} data-over={view.over} ref={frame} style={textSize === 1 ? undefined : { ['--atlas-text' as string]: textSize }}>
    <AtlasStyles />
    <main className="atlas" data-testid="atlas">
      <AtlasSummaryBar summary={view.summary} />
      <AtlasStrip layer={ui.layer} rivalName={view.rivalName} onLayer={on.showLayer} onMenu={on.openMenu} />
      <div className="atlas-map" ref={map}><AtlasMap view={view.map} layer={ui.layer} selected={ui.region} nearSite={near && near.region === ui.region ? near.site : null} scale={size.scale} narrow={size.narrow} name="Map of Australia. Arrow keys move between places, Enter opens one." over={view.over} onSelect={press} /></div>
      {view.briefing && <AtlasMorning briefing={view.briefing} onClose={on.closeBriefing} />}
      <AtlasSheet ui={ui} region={view.region} adviser={view.adviser} plan={view.plan} nearSite={near && near.region === ui.region ? near.site : null} on={on} />
      <AtlasActionBar dock={view.dock} onPlay={on.play} onEnd={on.endDay} />
      {view.reveal && <AtlasResult key={view.reveal.key} reveal={view.reveal} onClose={on.closeReveal} />}
    </main>
  </div>;
}
