// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useRef, useState } from 'react';
import {
  type AtlasAdviser, type AtlasBlock, type AtlasBriefing, type AtlasChart, type AtlasCommands, type AtlasDock, type AtlasLayer, type AtlasLesson,
  type AtlasMenuList, type AtlasMove, type AtlasNotice, type AtlasPlan, type AtlasRegionPanel, type AtlasReveal, type AtlasRow, type AtlasSegments,
  type AtlasSite, type AtlasSummary, type AtlasTab, type AtlasUi,
} from './types';
import { atlasColour } from './theme';
import { ATLAS_OUTLINES } from './geo';
import { ATLAS_POSTCARDS } from './postcards';
import { atlasPercent } from './layout';
import { useAtlasTrap } from './frame';
// </imports>
// The cards around the map: summary, filters, the panel with three tabs, the action bar, the morning card and the result.

type AtlasButtonStyle = 'main' | 'plain' | 'dark';

/** One button for one action. A blocked action stays visible, switched off, and says why. */
/** `first` = a window that opens puts the keyboard here. */
export function AtlasButton({ move, style, extra, first, onPlay, children }: { move: AtlasMove; style: AtlasButtonStyle; extra?: string; first?: boolean; onPlay: (key: string) => void; children?: React.ReactNode }) {
  return <button type="button" data-first={first || undefined} className={`atlas-${style}${extra ? ` ${extra}` : ''}`} disabled={!!move.blocked} title={move.blocked} aria-label={move.spoken} data-move={move.key} onClick={() => onPlay(move.key)}>{children ?? move.title}</button>;
}

export function AtlasSegmented({ choice, onChoose }: { choice: AtlasSegments; onChoose: (key: string, value: string) => void }) {
  return <div className="atlas-segments" role="group" aria-label={choice.label}>{choice.options.map(o => <button type="button" key={o.value} aria-pressed={o.value === choice.value} onClick={() => onChoose(choice.key, o.value)}>{o.label}</button>)}</div>;
}

export const AtlasSummaryBar = React.memo(function AtlasSummaryBar({ summary }: { summary: AtlasSummary }) {
  const tight = summary.scores.some(score => score.name.length > 9 || score.text.length > 7), long = summary.scores.some(score => score.name.length > 17); // on the Grand Tour the cash stands beside the name
  return <section className="atlas-summary" aria-label="The match so far" data-tight={tight} data-long={long || undefined}>
    <div className="atlas-day"><b>Day {summary.day}</b><span>of {summary.days}<span className="atlas-season">, {summary.season}</span></span></div>
    {summary.scores.map(score => <div className="atlas-score" data-tone={score.tone} key={score.name}><i aria-hidden="true" /><span>{score.name}</span><b>{score.text}</b></div>)}
    <div className="atlas-outlook"><span>{summary.outlook.label}</span><b>{summary.outlook.text}</b>{summary.outlook.share !== null && <span className="atlas-track" aria-hidden="true"><i style={{ width: atlasPercent(summary.outlook.share) }} /></span>}</div>
  </section>;
});

export const AtlasStrip = React.memo(function AtlasStrip({ layer, rivalName, holdName = 'Who holds it', legend, onLayer, onMenu }: { layer: AtlasLayer; rivalName: string; holdName?: string; legend?: { readonly title: string; readonly text: string }; onLayer: (layer: AtlasLayer) => void; onMenu?: () => void }) {
  const layers: readonly (readonly [AtlasLayer, string])[] = [['hold', holdName], ['value', 'Best value'], ...(rivalName ? [['rival', rivalName] as const] : [])];
  return <div className="atlas-strip">
    <div className="atlas-segments" role="group" aria-label="Map shows">{layers.map(([key, label]) => <button type="button" key={key} aria-pressed={layer === key} data-group={layer === key ? 'layer' : undefined} onClick={() => onLayer(key)}>{label}</button>)}</div>
    {onMenu && <AtlasMenuButton onMenu={onMenu} />}
    <div className="atlas-legend" role="status">{legend && <p><span><b>{legend.title}.</b> {legend.text}</span><button type="button" data-group="layer" aria-label={`Close this layer: back to ${holdName}`} onClick={() => onLayer('hold')}><svg viewBox="0 0 22 22" aria-hidden="true"><path d="M5 5L17 17M17 5L5 17" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" /></svg></button></p>}</div>
  </div>;
});
export function AtlasMenuButton({ onMenu }: { onMenu: () => void }) {
  return <button type="button" className="atlas-menu" aria-label="Menu" aria-haspopup="dialog" onClick={onMenu}><svg viewBox="0 0 22 22" aria-hidden="true"><path d="M3 5.5H19M3 11H19M3 16.5H19" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" /></svg></button>;
}

/** The tabs of a panel: arrow keys, Home and End move between them, Tab leads into the open one. */
export function AtlasTabs({ tabs, open, base, label, onOpen }: { tabs: readonly { readonly key: string; readonly title: string; readonly spoken?: string }[]; open: string; base: string; label: string; onOpen: (key: string) => void }) {
  const list = useRef<HTMLDivElement>(null);
  const move = (event: React.KeyboardEvent<HTMLDivElement>): void => {
    const n = tabs.length, at = tabs.findIndex(tab => tab.key === open), to = event.key === 'ArrowRight' ? (at + 1) % n : event.key === 'ArrowLeft' ? (at + n - 1) % n : event.key === 'Home' ? 0 : event.key === 'End' ? n - 1 : -1;
    if (to < 0) return;
    event.preventDefault(); onOpen(tabs[to]!.key); list.current?.querySelectorAll<HTMLButtonElement>('[role=tab]')[to]?.focus();
  };
  return <div className="atlas-tabs" role="tablist" aria-label={label} ref={list} onKeyDown={move}>
    {tabs.map(tab => <button type="button" key={tab.key} role="tab" data-group={`tab ${tab.key}`} id={`${base}-${tab.key}`} aria-controls={`${base}-body`} aria-selected={open === tab.key} tabIndex={open === tab.key ? 0 : -1} aria-label={tab.spoken} onClick={() => onOpen(tab.key)}>{tab.title}</button>)}
  </div>;
}
/** The idea of the day. It has no button: doing what it says is the whole lesson. */
export function AtlasLessonLine({ lesson }: { lesson: AtlasLesson }) {
  return <section className="atlas-lesson" aria-label="Your first match"><div aria-live="polite">{lesson.title && <b>{lesson.title}</b>}{lesson.text && <p>{lesson.text}</p>}</div>
    {lesson.goal && <p className="atlas-goal"><span>{lesson.goal.text}</span><span className="atlas-track" aria-hidden="true"><i style={{ width: atlasPercent(lesson.goal.share) }} /></span></p>}</section>;
}

export function AtlasSheet({ ui, region, adviser, plan, lesson, nearSite, on }: { ui: AtlasUi; region: AtlasRegionPanel; adviser: AtlasAdviser; plan: AtlasPlan; lesson?: AtlasLesson | null; nearSite: string | null; on: AtlasCommands }) {
  const base = React.useId();
  return <aside className="atlas-sheet" aria-label="Details">
    <AtlasTabs tabs={[{ key: 'region', title: region.id, spoken: region.name }, { key: 'adviser', title: 'Adviser' }, { key: 'plan', title: 'Plan' }]} open={ui.tab} base={base} label="Details" onOpen={tab => on.openTab(tab as AtlasTab)} />
    {lesson && <AtlasLessonLine lesson={lesson} />}
    <div className="atlas-body" role="tabpanel" id={`${base}-body`} aria-labelledby={`${base}-${ui.tab}`} key={ui.tab === 'region' ? `region-${region.id}` : ui.tab}>
      {ui.tab === 'region' ? <AtlasRegionSheet region={region} nearSite={nearSite} on={on} /> : ui.tab === 'adviser' ? <AtlasAdviserSheet adviser={adviser} question={ui.question} on={on} /> : <AtlasPlanSheet plan={plan} on={on} />}
    </div>
  </aside>;
}

function AtlasRegionSheet({ region, nearSite, on }: { region: AtlasRegionPanel; nearSite: string | null; on: AtlasCommands }) {
  const here = region.standing;
  return <>
    <AtlasPostcard region={region} />
    <div className="atlas-sign" data-group="region"><h3>{region.name}</h3><p>{region.sign}</p></div>
    <div className="atlas-pad">
      {here && <div><b>{here.title}</b><div className={here.you + here.foe > 0 ? 'atlas-tug' : 'atlas-tug atlas-even'} aria-hidden="true"><i style={{ flex: 1 + 50 * here.you }} /><i style={{ flex: 1 + 50 * here.foe }} /></div><small className="atlas-soft">{here.note}</small></div>}
      {region.note && <p>{region.note}</p>}
      <div className="atlas-row"><h4>{region.sitesTitle}</h4>{region.stake && <AtlasSegmented choice={region.stake} onChoose={on.choose} />}</div>
      <ul>{region.sites.map(site => <AtlasSiteRow key={site.key} site={site} near={site.key === nearSite} onPlay={on.play} />)}</ul>
      {region.moves.length > 0 && <div className="atlas-moves">{region.moves.map((move, i) => <AtlasButton key={move.key} move={move} style={i === 0 && move.key.startsWith('travel') ? 'main' : 'plain'} onPlay={on.play}>{move.title}{move.detail ? `, ${move.detail}` : ''}</AtlasButton>)}</div>}
      {region.more.length > 0 && <details className="atlas-more"><summary>{region.moreTitle ?? 'More you can do here'}</summary>{region.more.map(group => <section key={group.key} data-group={group.key}><h4>{group.title}</h4>{group.note && <p className="atlas-soft"><small>{group.note}</small></p>}{group.rows.length > 0 && <AtlasFacts rows={group.rows} onPlay={on.play} />}{group.rest && <details className="atlas-more"><summary>{group.rest.title}</summary><AtlasFacts rows={group.rest.rows} onPlay={on.play} /></details>}</section>)}</details>}
    </div>
  </>;
}

const AtlasPostcard = React.memo(function AtlasPostcard({ region }: { region: AtlasRegionPanel }) {
  return <svg className="atlas-card" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Illustration of ${region.name}`} dangerouslySetInnerHTML={{ __html: ATLAS_POSTCARDS[region.id] }} />;
}, (a, b) => a.region.id === b.region.id);

function AtlasSiteRow({ site, near, onPlay }: { site: AtlasSite; near: boolean; onPlay: (key: string) => void }) {
  if (site.state !== 'open') return <li className="atlas-site" data-state={site.state} data-near={near} data-group={`site ${site.key}`}><span className="atlas-site-name">{site.name}</span><span className="atlas-site-by">{site.closed}</span></li>;
  return <li className="atlas-site" data-state="open" data-near={near} data-group={`site ${site.key}`}>
    <span className="atlas-site-name">{site.name}</span>
    {site.chance !== null && <span className="atlas-track atlas-site-odds" aria-hidden="true"><i style={{ width: atlasPercent(site.chance) }} /></span>}
    <span className="atlas-site-text">{site.chance !== null && <b>{atlasPercent(site.chance)}</b>}{site.win && ` win ${site.win}`}{site.lose && `, lose ${site.lose}`}{site.note && <><br />{site.note}</>}</span>
    {site.move && <button type="button" disabled={!!site.move.blocked} title={site.move.blocked} aria-label={site.move.spoken ?? `${site.move.title}: ${site.name}`} data-move={site.move.key} onClick={() => onPlay(site.move!.key)}>{site.move.title}</button>}
  </li>;
}

function AtlasFacts({ rows, onPlay }: { rows: readonly AtlasRow[]; onPlay: (key: string) => void }) {
  return <ul className="atlas-facts">{rows.map(row => <li key={row.key}><span><b>{row.label}</b></span>{row.text && <span className="atlas-soft"><small>{row.text}</small></span>}{row.move && <button type="button" disabled={!!row.move.blocked} title={row.move.blocked} aria-label={row.move.spoken ?? `${row.move.title}: ${row.label}`} data-move={row.move.key} onClick={() => onPlay(row.move!.key)}>{row.move.title}</button>}</li>)}</ul>;
}

/** The field for questions of one's own. A question then stands above its answer, so the field is empty again at once. */
function AtlasAskField({ hint, onAsk, onSoon }: { hint: string; onAsk: (text: string) => void; onSoon?: () => void }) {
  const field = useRef<HTMLInputElement>(null);
  const send = (event: React.FormEvent): void => { event.preventDefault(); const text = field.current!.value.trim(); if (text === '') { field.current!.focus(); return; } field.current!.value = ''; onAsk(text); };
  return <form className="atlas-ask" onSubmit={send}><input ref={field} type="text" aria-label={hint} placeholder={hint} maxLength={200} autoComplete="off" enterKeyHint="send" onFocus={onSoon} /><button type="submit">Ask</button></form>;
}

function AtlasAdviserSheet({ adviser, question, on }: { adviser: AtlasAdviser; question: string | null; on: AtlasCommands }) {
  const { answer, ask } = adviser, place = useRef<HTMLDivElement>(null), fresh = useRef<'typed' | 'pressed' | null>(null);
  const own = (text: string): void => { fresh.current = 'typed'; on.askOwn?.(text); };
  // An answer comes into sight, as much of it as fits. On a touch screen the keyboard makes room for it; a pressed follow-up is gone, so the answer takes the focus.
  useEffect(() => {
    const box = place.current;
    const how = fresh.current;
    if (!how || !box || answer?.thinks) return;
    fresh.current = null;
    if (how === 'typed' && (document.activeElement === null || document.activeElement === document.body || window.matchMedia?.('(pointer: coarse)').matches)) box.focus({ preventScroll: true });
    if (answer) box.scrollIntoView?.({ block: 'nearest' });
  }, [answer]);
  return <div className="atlas-pad">
    <h3>{adviser.title}</h3>
    <p className="atlas-reason">{adviser.reason}</p>
    {adviser.move && <div className="atlas-choice"><AtlasButton move={adviser.move} style="main" onPlay={on.play} />{adviser.others?.map(move => <AtlasButton key={move.key} move={move} style="plain" onPlay={on.play} />)}</div>}
    {adviser.log && <AtlasBlocks blocks={adviser.log} on={on} />}
    {adviser.today && adviser.today.length > 0 && <div className="atlas-today" role="group" aria-label="Decision today"><AtlasBlocks blocks={adviser.today} on={on} /></div>}
    {adviser.quote && <p className="atlas-quote">{adviser.quote}</p>}
    <div className="atlas-questions" role="group" aria-label="Ask the adviser">{adviser.questions.map(q => <button type="button" key={q.key} aria-pressed={question === q.key} onClick={() => { fresh.current = 'pressed'; on.ask(question === q.key ? null : q.key); }}>{q.label}</button>)}</div>
    {ask && on.askOwn && <AtlasAskField hint={ask} onAsk={own} onSoon={on.askSoon} />}
    <div className="atlas-answer" data-group="answer" aria-live="polite" aria-busy={answer?.thinks === true} ref={place} tabIndex={-1}>{answer && <>
      {answer.asked && <p className="atlas-asked">{answer.asked}</p>}
      <h4>{answer.title}</h4><AtlasBlocks blocks={answer.blocks} on={on} />
      {answer.next && answer.next.length > 0 && <div className="atlas-questions" role="group" aria-label="Ask next">{answer.next.map(text => <button type="button" key={text} onClick={() => own(text)}>{text}</button>)}</div>}
    </>}</div>
  </div>;
}

function AtlasPlanSheet({ plan, on }: { plan: AtlasPlan; on: AtlasCommands }) {
  return <div className="atlas-pad">
    {plan.goals ? <><h3>{plan.goals.title}</h3><AtlasBlocks blocks={plan.goals.blocks} on={on} /><h4>{plan.title}</h4></> : <h3>{plan.title}</h3>}
    {plan.news && <p>{plan.news}</p>}
    <ol className="atlas-steps">{plan.steps.length ? plan.steps.map(step => <li key={step.key}><span>{step.when}</span><b>{step.title}</b><small>{step.detail}</small></li>) : <li style={{ display: 'block' }}><b>{plan.empty}</b></li>}</ol>
    {plan.act && <><AtlasButton move={plan.act.move} style="plain" onPlay={on.play}>{plan.act.move.title}</AtlasButton><p className="atlas-reason">{plan.act.text}</p></>}
    {plan.about && <p>{plan.about}</p>}
    {plan.chart && <><h4>{plan.chartTitle}</h4><AtlasLeadChart chart={plan.chart} /></>}
    <AtlasBlocks blocks={plan.blocks} on={on} />
    {plan.fold && <details className="atlas-more"><summary>{plan.fold.title}</summary><AtlasBlocks blocks={plan.fold.blocks} on={on} /></details>}
  </div>;
}

export type AtlasBlockCommands = Pick<AtlasCommands, 'play' | 'choose'>;
export function AtlasBlocks({ blocks, on }: { blocks: readonly AtlasBlock[]; on: AtlasBlockCommands }) {
  return <>{blocks.map((block, i) => <AtlasBlockView key={i} block={block} on={on} />)}</>;
}

/** The parts of an answer. Bars of one group share one scale and one zero line. */
function AtlasBlockView({ block, on }: { block: AtlasBlock; on: AtlasBlockCommands }) {
  switch (block.kind) {
    case 'title': return <h4>{block.text}</h4>;
    case 'text': return <p>{block.text}</p>;
    case 'bars': {
      const top = Math.max(1, ...block.rows.map(r => Math.abs(r.value)));
      return <ul className="atlas-bars" data-long={block.rows.some(r => r.text.replace(/\u2060/g, '').length > 8)}>{block.rows.map(r => <li key={r.label}><span>{r.label}</span><span aria-hidden="true"><i data-sign={r.value < 0 ? 'minus' : 'plus'} style={{ width: `${Math.min(50, Math.abs(r.value) / top * 50)}%` }} /></span><b>{r.text}</b></li>)}</ul>;
    }
    case 'odds': return <ul className="atlas-odds">{block.rows.map(r => <li key={r.label}><span>{r.label}</span><span className="atlas-track" aria-hidden="true"><i style={{ width: atlasPercent(r.share) }} /></span><b>{r.text}</b></li>)}</ul>;
    case 'plans': {
      const low = Math.min(0, ...block.rows.map(r => r.low)), high = Math.max(0, ...block.rows.map(r => r.high)), at = (v: number): string => `${((v - low) / Math.max(1, high - low) * 100).toFixed(1)}%`;
      return <ul className="atlas-plans">{block.rows.map(r => <li key={r.label}><b>{r.label}</b><em>{r.text}</em><span className="atlas-range" aria-hidden="true"><i style={{ left: at(r.low), width: `calc(${at(r.high)} - ${at(r.low)})` }} /><u style={{ left: at(r.mid) }} /><s style={{ left: at(0) }} /></span><small>{r.note}</small>{r.move && <AtlasButton move={r.move} style="plain" onPlay={on.play} />}</li>)}</ul>;
    }
    case 'log': return <ol className="atlas-log">{block.rows.map((row, i) => <li key={i}>{row}</li>)}</ol>;
    case 'events': return <ol className="atlas-events">{block.rows.map(row => <li key={row.id} data-tone={row.tone ?? undefined}>{row.key ? <button type="button" title={row.spoken} onClick={() => on.play(row.key!)}>{row.text}</button> : row.text}</li>)}</ol>;
    case 'keys': return <dl className="atlas-keys">{block.rows.map(([key, text]) => <div key={key}><dt><kbd>{key}</kbd></dt><dd>{text}</dd></div>)}</dl>;
    case 'facts': return <AtlasFacts rows={block.rows} onPlay={on.play} />;
    case 'choices': return <div className="atlas-choices">{block.rows.map(c => <AtlasChoice key={c.key} choice={c} onChoose={on.choose} />)}</div>;
    case 'moves': return <div className="atlas-moves">{block.rows.map(m => <AtlasButton key={m.key} move={m} style={m.style ?? 'main'} onPlay={on.play}>{m.title}{m.detail && !m.spoken ? `, ${m.detail}` : ''}</AtlasButton>)}</div>;
  }
}
function AtlasChoice({ choice, onChoose }: { choice: AtlasSegments; onChoose: (key: string, value: string) => void }) {
  return <><span>{choice.label}</span><AtlasSegmented choice={choice} onChoose={onChoose} /></>;
}

/** The distance between two lines of the chart: never more than seven of them, at round numbers. */
const atlasTickStep = (range: number, count: boolean): number => {
  if (!count && range <= 26000) return range > 9000 ? 5000 : 2000;
  for (let ten = count ? 1 : 10000; ; ten *= 10) for (const times of [1, 2, 5]) if (range / (ten * times) <= 7) return ten * times;
};

/** The lead over time: the days played as a line, then the forecast as a band that widens with doubt. */
function AtlasLeadChart({ chart }: { chart: AtlasChart }) {
  const W = 360, H = 200, L = 52, R = 24, T = 14, B = 26, now = chart.past.length - 1, last = Math.max(1, chart.days);
  const count = chart.unit === 'count', least = count ? 5 : 1000, all = [...chart.past, ...chart.ahead.flat()], hi = Math.max(least, ...all), lo = Math.min(-least, ...all), step = atlasTickStep(hi - lo, count);
  const X = (day: number): number => L + (W - L - R) * day / last, Y = (v: number): number => T + (H - T - B) * (hi - v) / (hi - lo);
  const [day, setDay] = useState<number | null>(null), at = day ?? now;
  const ticks: number[] = []; for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks.push(v);
  const point = (event: React.PointerEvent<SVGSVGElement>): void => { const box = event.currentTarget.getBoundingClientRect(); if (box.width) setDay(Math.max(0, Math.min(chart.notes.length - 1, Math.round(((event.clientX - box.left) / box.width * W - L) / (W - L - R) * last)))); };
  const start = `M${X(now)} ${Y(chart.past[now] ?? 0)}`, ahead = chart.ahead.map((p, i) => [now + 1 + i, p] as const);
  const marks = [1, 8, 15, 22, 29].filter(d => d <= last); if (!marks.includes(last)) marks.push(last);
  return <figure className="atlas-chart">
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={chart.label} onPointerMove={point} onPointerDown={point} onPointerLeave={() => setDay(null)}>
      {ticks.map(v => <g key={v}><path d={`M${L} ${Y(v)}H${W - R}`} stroke={atlasColour('rule')} /><text x={L - 7} y={Y(v) + 4.5} textAnchor="end">{v === 0 ? chart.zero ?? 'Level' : `${v > 0 ? '+' : '−'}${count ? Math.abs(v) : `${Math.abs(v / 1000)}K`}`}</text></g>)}
      <path d={`M${L} ${Y(0)}H${W - R}`} stroke={atlasColour('axis')} strokeWidth={1.5} />
      {ahead.length > 0 && <><path d={start + ahead.map(([d, p]) => `L${X(d)} ${Y(p[2])}`).join('') + [...ahead].reverse().map(([d, p]) => `L${X(d)} ${Y(p[0])}`).join('') + 'Z'} fill={atlasColour('you-ink')} opacity={0.16} /><path d={start + ahead.map(([d, p]) => `L${X(d)} ${Y(p[1])}`).join('')} fill="none" stroke={atlasColour('you-ink')} strokeWidth={2} opacity={0.55} /></>}
      <path d={chart.past.map((v, d) => `${d ? 'L' : 'M'}${X(d).toFixed(1)} ${Y(v).toFixed(1)}`).join('')} fill="none" stroke={atlasColour('you-ink')} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={X(now)} cy={Y(chart.past[now] ?? 0)} r={5} fill={atlasColour('you-ink')} stroke={atlasColour('surface')} strokeWidth={2} />
      {marks.map(d => <text key={d} x={X(d)} y={H - 7} textAnchor="middle">Day {d}</text>)}
      {day !== null && <path d={`M${X(day)} ${T}V${H - B}`} stroke={atlasColour('axis')} />}
    </svg>
    <figcaption>{chart.notes[at] ?? ''}</figcaption>
  </figure>;
}

export const AtlasActionBar = React.memo(function AtlasActionBar({ dock, onPlay, onEnd }: { dock: AtlasDock; onPlay: (key: string) => void; onEnd: () => void }) {
  return <section className="atlas-dock" aria-label={dock.others ? 'Looking back' : 'Your turn'} data-days={!!dock.others}>
    {dock.total > 0 && <span className="atlas-pips" role="img" aria-label={`${dock.left} of ${dock.total} actions left`}>{Array.from({ length: dock.total }, (_, i) => <i key={i} data-on={i < dock.left} />)}</span>}
    {dock.move ? <AtlasButton move={dock.move} style="main" extra="atlas-go" onPlay={onPlay}><span>{dock.move.title}</span>{dock.move.detail && <small>{dock.move.detail}</small>}</AtlasButton> : <span className="atlas-status" role="status">{dock.status}</span>}
    {dock.others?.map(move => <AtlasButton key={move.title} move={move} style="plain" onPlay={onPlay} />)}
    <button type="button" className="atlas-dark" disabled={!!dock.end.blocked} title={dock.end.blocked} aria-label={dock.end.spoken} data-move={dock.end.key} onClick={onEnd}>{dock.end.title}</button>
  </section>;
});

export function AtlasMorning({ briefing, onClose, onPlay }: { briefing: AtlasBriefing; onClose: () => void; onPlay: (key: string) => void }) {
  return <section className="atlas-brief" role="status"><h3>{briefing.title}</h3><ul>{briefing.hint && <li className="atlas-hint"><span>{briefing.hint.text}</span><AtlasButton move={briefing.hint.move} style="plain" onPlay={onPlay} /></li>}{briefing.lines.map((line, i) => <li key={i}>{line}</li>)}</ul><button type="button" className="atlas-plain" onClick={onClose}>{briefing.close}</button></section>;
}

export function AtlasResult({ reveal, onClose }: { reveal: AtlasReveal; onClose: () => void }) {
  return <div className="atlas-reveal" role="status" onClick={onClose}><div>
    <h3>{reveal.title}</h3>
    <div className="atlas-wheel" aria-hidden="true"><i style={{ width: atlasPercent(reveal.chance) }} /><u style={{ left: atlasPercent(reveal.roll) }} /></div>
    <p><span>{atlasPercent(reveal.chance)} wins</span><span>{atlasPercent(1 - reveal.chance)} loses</span></p>
    <b>{reveal.text}</b>
  </div></div>;
}

/** What a move did, or what the rival says, in a line that leaves by itself; a press takes it away at once. It is no control: nothing depends on it. */
export function AtlasNoticeLine({ notice, onClose }: { notice: AtlasNotice; onClose: () => void }) {
  return notice.quiet ? <div className="atlas-hidden">{notice.text}</div> : <div className="atlas-notice" data-tone={notice.tone} onClick={onClose}>{notice.text}</div>;
}

/** The list behind the menu button. It takes the focus and gives it back; Escape closes it. */
export function AtlasMenuCard({ menu, onPlay, onClose }: { menu: AtlasMenuList; onPlay: (key: string) => void; onClose: () => void }) {
  const card = useRef<HTMLDivElement>(null), title = React.useId(), keys = useAtlasTrap(card, onClose);
  return <div className="atlas-reveal atlas-menu-shade" onClick={onClose}><div className="atlas-menu-card" role="dialog" aria-modal="true" aria-labelledby={title} ref={card} onKeyDown={keys} onClick={event => event.stopPropagation()}>
    <h3 id={title}>{menu.title}</h3>
    <ul>{menu.rows.map(row => <li key={row.key}><button type="button" disabled={!!row.blocked} title={row.blocked} data-move={row.key} onClick={() => onPlay(row.key)}><b>{row.title}</b>{row.detail && <small>{row.detail}</small>}</button></li>)}</ul>
    <button type="button" className="atlas-plain" onClick={onClose}>{menu.close}</button>
  </div></div>;
}

export const atlasRegionKnown = (id: string): id is keyof typeof ATLAS_OUTLINES => Object.prototype.hasOwnProperty.call(ATLAS_OUTLINES, id);
