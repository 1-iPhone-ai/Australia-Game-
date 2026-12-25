// <imports> written by `npm run imports`: do not edit this block
import React, { useRef } from 'react';
import { useCallback } from '../game/core/use-callback';
import { type AtlasRegionId, type AtlasSetupView } from './types';
import { AtlasMap } from './map';
import { type AtlasReader, atlasReaderStyle, AtlasStyles, useAtlasSize } from './frame';
import { AtlasFields, type AtlasFormCommands } from './form';
import { AtlasButton, AtlasMenuButton, AtlasMenuCard, AtlasTabs } from './panels';
// </imports>
// The setup of a match, drawn like the match itself: the map with both start places, one panel with the questions, and the bar that
// starts it. Nothing here knows a rule: the view is plain data, and every press goes back with the key of the field or the button.

export interface AtlasSetupProps extends AtlasReader {
  readonly view: AtlasSetupView;
  readonly on: AtlasFormCommands & { readonly select: (region: AtlasRegionId) => void };
}
export function AtlasSetup({ view, on, calm = false, textSize }: AtlasSetupProps) {
  const frame = useRef<HTMLDivElement>(null), map = useRef<HTMLDivElement>(null), size = useAtlasSize(frame, map), start = view.resume ?? view.start, { select } = on, base = React.useId();
  const question = view.questions.find(one => one.key === view.tab) ?? view.questions[0]!, first = question === view.questions[0];
  const pick = useCallback((region: AtlasRegionId) => { select(region); }, [select]);
  return <div className="atlas-frame" data-calm={calm} ref={frame} style={atlasReaderStyle({ textSize })}>
    <AtlasStyles />
    <main className="atlas atlas-setup" data-testid="atlas-setup">
      <div className="atlas-title"><h1>{view.title}</h1><p>{view.line}</p></div>
      <nav className="atlas-strip" aria-label="Menu">
        <div className="atlas-links">{view.links.map(link => <button type="button" key={link.key} data-move={link.key} aria-label={link.spoken} onClick={() => on.press(link.key)}>{link.title}</button>)}</div>
        <AtlasMenuButton onMenu={() => on.press('menu')} />
      </nav>
      <div className="atlas-map" ref={map}><AtlasMap view={view.map} layer="hold" selected={view.region} scale={size.scale} narrow={size.narrow} name={view.mapName} over={false} onSelect={pick} /></div>
      <aside className="atlas-sheet" aria-label={view.panel}>
        <AtlasTabs tabs={view.questions.map(one => ({ key: one.key, title: one.tab }))} open={question.key} base={base} label={view.panel} onOpen={tab => on.set('tab', tab)} />
        <div className="atlas-body" role="tabpanel" id={`${base}-body`} aria-labelledby={`${base}-${question.key}`} key={question.key}>
          <div className="atlas-pad atlas-question">
            {first && view.news && <section className="atlas-fresh" aria-label={view.news.title}><h3>{view.news.title}</h3><p>{view.news.text}</p><AtlasButton move={view.news.close} style="plain" onPlay={on.press} /></section>}
            {first && view.waiting && <div className="atlas-today" role="group" aria-label={view.waiting.title}><h3>{view.waiting.title}</h3><p>{view.waiting.text}</p><AtlasButton move={view.waiting.drop} style="plain" onPlay={on.press} /></div>}
            <h2>{question.title}</h2>
            <AtlasFields fields={question.fields} on={on} />
            {question.note && <p className="atlas-note">{question.note}</p>}
            {first && view.adjust && <details className="atlas-more" open={view.adjust.open} onToggle={event => { if (event.currentTarget.open !== view.adjust!.open) on.set('adjust', event.currentTarget.open); }}><summary><span>{view.adjust.title}<small>{view.adjust.note}</small></span></summary>{view.adjust.open && <AtlasFields fields={view.adjust.fields} on={on} />}</details>}
            {first && <p className="atlas-note">{view.version}</p>}
          </div>
        </div>
      </aside>
      <section className="atlas-dock" aria-label="Start">
        <AtlasButton move={start} style="main" extra="atlas-go" onPlay={on.press}><span>{start.title}</span>{start.detail && <small>{start.detail}</small>}</AtlasButton>
        {view.resume && <AtlasButton move={view.start} style="dark" onPlay={on.press} />}
      </section>
      {view.menu && <AtlasMenuCard menu={view.menu} onPlay={on.press} onClose={() => on.press('menu-close')} />}
    </main>
  </div>;
}
