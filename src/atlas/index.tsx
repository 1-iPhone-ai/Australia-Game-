// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useCallback } from '../game/core/use-callback';
import { type AtlasCommands, type AtlasRegionId, type AtlasUi, type AtlasView } from './types';
import { AtlasMap } from './map';
import { type AtlasReader, atlasReaderStyle, AtlasStyles, atlasWhyOff, useAtlasSize } from './frame';
import { AtlasActionBar, AtlasLessonLine, AtlasMenuCard, AtlasMorning, AtlasNoticeLine, AtlasResult, AtlasSheet, AtlasStrip, AtlasSummaryBar } from './panels';
// </imports>
// The Atlas: the play screen of the game. It draws an AtlasView and reports what was pressed; it holds no rules and no match data.

/** How long a result stays on the screen before it leaves by itself, and how long a line of news does. A press removes either at once. */
export const ATLAS_RESULT_MS = 2300, ATLAS_NOTICE_MS = 4500;

export interface AtlasProps extends AtlasReader {
  readonly view: AtlasView;
  readonly ui: AtlasUi;
  readonly on: AtlasCommands;
}

/**
 * Keeps the keyboard's place. A button often disappears with its own press: the site is won, the trip is made, the card is
 * closed. The focus then moves to the button that took its place, so that nobody has to start again at the top of the page.
 */
function useAtlasFocus(frame: { readonly current: HTMLElement | null }, over: boolean): (event: React.FocusEvent) => void {
  const last = useRef<{ readonly button: HTMLElement; readonly group: string; readonly index: number } | null>(null);
  const kept = useRef<Element | null>(null); // the tab that took the focus in because no button could be pressed
  const buttons = (group: string): HTMLButtonElement[] => [...(frame.current?.querySelectorAll<HTMLButtonElement>(`${group} button:enabled`) ?? [])];
  useLayoutEffect(() => {
    const was = last.current, now = document.activeElement;
    if (over && kept.current !== null && kept.current === now) { // the match has ended meanwhile: its first button is the way on
      const main = frame.current?.querySelector<HTMLButtonElement>('.atlas-body .atlas-main:enabled');
      if (main) { kept.current = null; main.focus({ preventScroll: true }); }
      return;
    }
    if (!was || (now && now !== document.body && now !== was.button) || (was.button.isConnected && !(was.button as HTMLButtonElement).disabled)) return;
    const near = buttons(was.group), next = near[Math.min(was.index, near.length - 1)] ?? buttons('.atlas-dock')[0] ?? buttons('.atlas-body')[0] ?? frame.current?.querySelector<HTMLElement>('[role=tab][aria-selected=true]');
    last.current = null; kept.current = next?.getAttribute('role') === 'tab' ? next : null;
    next?.focus({ preventScroll: true });
  });
  return event => {
    const button = event.target as HTMLElement, group = ['.atlas-body', '.atlas-dock', '.atlas-brief'].find(name => button.closest(name));
    last.current = group && button instanceof HTMLButtonElement ? { button, group, index: buttons(group).indexOf(button) } : null;
  };
}

/** What a key, the menu or the search leads to comes into sight and takes the focus; a fold-out around it opens. Where a region has no such place, its name takes it. */
function useAtlasLead(frame: { readonly current: HTMLElement | null }, led: AtlasUi['more']): void {
  useEffect(() => {
    const all = led ? [...(frame.current?.querySelectorAll<HTMLElement>('[data-group]') ?? [])] : [], place = all.find(one => one.dataset.group === led!.group) ?? all.find(one => one.dataset.group === 'region');
    if (!place) return;
    const fold = place.closest<HTMLDetailsElement>('details');
    if (fold) fold.open = true;
    if (place.tabIndex < 0) place.tabIndex = -1;
    place.scrollIntoView?.({ block: 'nearest' });
    place.focus({ preventScroll: true });
  }, [led?.n]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function Atlas({ view, ui, on, calm = false, textSize }: AtlasProps) {
  const frame = useRef<HTMLDivElement>(null), map = useRef<HTMLDivElement>(null), size = useAtlasSize(frame, map, true);
  const [near, setNear] = useState<{ readonly region: AtlasRegionId; readonly site: string } | null>(null);
  const nearSite = near && near.region === ui.region ? near.site : ui.more?.group.startsWith('site ') ? ui.more.group.slice(5) : null;
  const { select, closeReveal, closeNotice, closeBriefing, endDay } = on;
  const press = useCallback((region: AtlasRegionId, site: string | null) => { setNear(site ? { region, site } : null); select(region); }, [select]);
  const revealed = view.reveal?.key ?? null;
  useEffect(() => { if (revealed === null) return undefined; const timer = setTimeout(closeReveal, calm ? 1400 : ATLAS_RESULT_MS); return () => clearTimeout(timer); }, [revealed, calm, closeReveal]);
  const noticed = view.notice?.key ?? null;
  useEffect(() => { if (noticed === null || !closeNotice) return undefined; const timer = setTimeout(closeNotice, ATLAS_NOTICE_MS); return () => clearTimeout(timer); }, [noticed, closeNotice]);
  // While a result covers the screen, a key that would press a button only takes the result away: the button under it is out of sight.
  const cover = (event: React.KeyboardEvent): void => { if (view.reveal && ['Escape', 'Enter', ' '].includes(event.key)) { event.preventDefault(); event.stopPropagation(); closeReveal(); } };
  // On a phone everything stands below the map. What the rival does, the new morning and the end of the match are shown there, so the page goes back to its top. So it does when the day begins: its button stands at the end of the morning's card.
  const top = (): void => { if (size.column) frame.current?.scrollIntoView?.({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); };
  const moment = view.over ? 'over' : view.briefing?.title ?? (view.dock.end.key === 'skip' ? 'theirs' : '');
  useEffect(() => { if (moment !== '') top(); }, [moment]); // eslint-disable-line react-hooks/exhaustive-deps
  const begin = (): void => { closeBriefing(); top(); };
  const escape = (event: React.KeyboardEvent): void => { if (event.key !== 'Escape') return; if (view.briefing) begin(); else if (view.dock.end.key === 'now') endDay(); };
  const held = useAtlasFocus(frame, view.over);
  useAtlasLead(frame, ui.more);
  return <div className="atlas-frame" data-calm={calm} data-over={view.over} data-point={view.lesson?.point} ref={frame} onFocus={held} onKeyDownCapture={cover} onKeyDown={escape} onClick={event => { const why = atlasWhyOff(event); if (why !== '') on.explain?.(why); }} style={atlasReaderStyle({ textSize })}>
    <AtlasStyles />
    <main className="atlas" data-testid="atlas">
      <AtlasSummaryBar summary={view.summary} />
      <AtlasStrip layer={ui.layer} rivalName={view.rivalName} holdName={view.holdName} legend={view.map.legend} onLayer={on.showLayer} onMenu={on.openMenu} />
      <div className="atlas-map" ref={map}><AtlasMap view={view.map} layer={ui.layer} selected={ui.region} nearSite={nearSite} scale={size.scale} narrow={size.narrow} name="Map of Australia. Arrow keys move between places, Enter opens one." over={view.over} onSelect={press} /></div>
      {size.column && view.lesson && <AtlasLessonLine lesson={view.lesson} />}
      {view.briefing && <AtlasMorning briefing={view.briefing} onClose={begin} onPlay={on.play} />}
      <AtlasSheet ui={ui} region={view.region} adviser={view.adviser} plan={view.plan} lesson={size.column ? null : view.lesson} nearSite={nearSite} on={on} />
      <div className="atlas-foot">
        <div className="atlas-news" role="status">{view.notice && !view.reveal && <AtlasNoticeLine key={view.notice.key} notice={view.notice} onClose={() => closeNotice?.()} />}</div>
        <AtlasActionBar dock={view.dock} onPlay={on.play} onEnd={on.endDay} />
      </div>
      {view.reveal && <AtlasResult key={view.reveal.key} reveal={view.reveal} onClose={on.closeReveal} />}
      {view.menu && <AtlasMenuCard menu={view.menu} onPlay={on.play} onClose={() => on.closeMenu?.()} />}
    </main>
  </div>;
}
