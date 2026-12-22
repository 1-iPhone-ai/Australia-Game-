// The cards around the map: summary, filters, the panel with three tabs, the action bar, the morning card and the result.
import { memo, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { ATLAS_OUTLINES } from './geo';
import { ATLAS_POSTCARDS } from './postcards';
import { atlasColour } from './theme';
import type { AtlasAdviser, AtlasBlock, AtlasBriefing, AtlasChart, AtlasCommands, AtlasDock, AtlasLayer, AtlasMove, AtlasPlan, AtlasRegionPanel, AtlasReveal, AtlasRow, AtlasSegments, AtlasSite, AtlasSummary, AtlasTab, AtlasUi } from './types';

const percent = (share: number): string => `${Math.round(Math.max(0, Math.min(1, share)) * 100)}%`;
type Style = 'main' | 'plain' | 'dark';

/** One button for one action. A blocked action stays visible, switched off, and says why. */
export function AtlasButton({ move, style, extra, onPlay, children }: { move: AtlasMove; style: Style; extra?: string; onPlay: (key: string) => void; children?: ReactNode }) {
  return <button type="button" className={`atlas-${style}${extra ? ` ${extra}` : ''}`} disabled={!!move.blocked} title={move.blocked} aria-label={move.spoken} data-move={move.key} onClick={() => onPlay(move.key)}>{children ?? move.title}</button>;
}

export function AtlasSegmented({ choice, onChoose }: { choice: AtlasSegments; onChoose: (key: string, value: string) => void }) {
  return <div className="atlas-segments" role="group" aria-label={choice.label}>{choice.options.map(o => <button type="button" key={o.value} aria-pressed={o.value === choice.value} onClick={() => onChoose(choice.key, o.value)}>{o.label}</button>)}</div>;
}

export const AtlasSummaryBar = memo(function AtlasSummaryBar({ summary }: { summary: AtlasSummary }) {
  const tight = summary.scores.some(score => score.name.length > 9 || score.text.length > 7);
  return <section className="atlas-summary" aria-label="The match so far" data-tight={tight}>
    <div className="atlas-day"><b>Day {summary.day}</b><span>of {summary.days}<span className="atlas-season">, {summary.season}</span></span></div>
    {summary.scores.map(score => <div className="atlas-score" data-tone={score.tone} key={score.name}><i aria-hidden="true" /><span>{score.name}</span><b>{score.text}</b></div>)}
    <div className="atlas-outlook"><span>{summary.outlook.label}</span><b>{summary.outlook.text}</b>{summary.outlook.share !== null && <span className="atlas-track" aria-hidden="true"><i style={{ width: percent(summary.outlook.share) }} /></span>}</div>
  </section>;
});

export const AtlasStrip = memo(function AtlasStrip({ layer, rivalName, onLayer, onMenu }: { layer: AtlasLayer; rivalName: string; onLayer: (layer: AtlasLayer) => void; onMenu?: () => void }) {
  const layers: readonly (readonly [AtlasLayer, string])[] = [['hold', 'Who holds it'], ['value', 'Best value'], ['rival', rivalName]];
  return <div className="atlas-strip">
    <div className="atlas-segments" role="group" aria-label="Map shows">{layers.map(([key, label]) => <button type="button" key={key} aria-pressed={layer === key} onClick={() => onLayer(key)}>{label}</button>)}</div>
    {onMenu && <button type="button" className="atlas-menu" aria-label="Menu" onClick={onMenu}><svg viewBox="0 0 22 22" aria-hidden="true"><path d="M3 5.5H19M3 11H19M3 16.5H19" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" /></svg></button>}
  </div>;
});

const TABS: readonly AtlasTab[] = ['region', 'adviser', 'plan'];
export function AtlasSheet({ ui, region, adviser, plan, nearSite, on }: { ui: AtlasUi; region: AtlasRegionPanel; adviser: AtlasAdviser; plan: AtlasPlan; nearSite: string | null; on: AtlasCommands }) {
  const base = useId(), list = useRef<HTMLDivElement>(null);
  const move = (event: KeyboardEvent<HTMLDivElement>): void => {
    const at = TABS.indexOf(ui.tab), to = event.key === 'ArrowRight' ? (at + 1) % 3 : event.key === 'ArrowLeft' ? (at + 2) % 3 : event.key === 'Home' ? 0 : event.key === 'End' ? 2 : -1;
    if (to < 0) return;
    event.preventDefault(); on.openTab(TABS[to]!); list.current?.querySelectorAll<HTMLButtonElement>('[role=tab]')[to]?.focus();
  };
  return <aside className="atlas-sheet" aria-label="Details">
    <div className="atlas-tabs" role="tablist" aria-label="Details" ref={list} onKeyDown={move}>
      {TABS.map(tab => <button type="button" key={tab} role="tab" id={`${base}-${tab}`} aria-controls={`${base}-body`} aria-selected={ui.tab === tab} tabIndex={ui.tab === tab ? 0 : -1} aria-label={tab === 'region' ? region.name : undefined} onClick={() => on.openTab(tab)}>{tab === 'region' ? region.id : tab === 'adviser' ? 'Adviser' : 'Plan'}</button>)}
    </div>
    <div className="atlas-body" role="tabpanel" id={`${base}-body`} aria-labelledby={`${base}-${ui.tab}`} key={ui.tab === 'region' ? `region-${region.id}` : ui.tab}>
      {ui.tab === 'region' ? <RegionPanel region={region} nearSite={nearSite} on={on} /> : ui.tab === 'adviser' ? <AdviserPanel adviser={adviser} question={ui.question} on={on} /> : <PlanPanel plan={plan} on={on} />}
    </div>
  </aside>;
}

function RegionPanel({ region, nearSite, on }: { region: AtlasRegionPanel; nearSite: string | null; on: AtlasCommands }) {
  const here = region.standing;
  return <>
    <Postcard region={region} />
    <div className="atlas-sign"><h3>{region.name}</h3><p>{region.sign}</p></div>
    <div className="atlas-pad">
      {here && <div><b>{here.title}</b><div className="atlas-tug" aria-hidden="true"><i style={{ flex: Math.max(0.02, here.you) }} /><i style={{ flex: Math.max(0.02, here.foe) }} /></div><small className="atlas-soft">{here.note}</small></div>}
      <div className="atlas-row"><h4>{region.sitesTitle}</h4>{region.stake && <AtlasSegmented choice={region.stake} onChoose={on.choose} />}</div>
      <ul>{region.sites.map(site => <SiteRow key={site.key} site={site} near={site.key === nearSite} onPlay={on.play} />)}</ul>
      {region.moves.length > 0 && <div className="atlas-moves">{region.moves.map((move, i) => <AtlasButton key={move.key} move={move} style={i === 0 && move.key.startsWith('travel') ? 'main' : 'plain'} onPlay={on.play}>{move.title}{move.detail ? `, ${move.detail}` : ''}</AtlasButton>)}</div>}
      {region.more.map(group => <details className="atlas-more" key={group.key}><summary>{group.title}</summary>{group.note && <p className="atlas-soft"><small>{group.note}</small></p>}<Facts rows={group.rows} onPlay={on.play} /></details>)}
    </div>
  </>;
}

const Postcard = memo(function Postcard({ region }: { region: AtlasRegionPanel }) {
  return <svg className="atlas-card" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Illustration of ${region.name}`} dangerouslySetInnerHTML={{ __html: ATLAS_POSTCARDS[region.id] }} />;
}, (a, b) => a.region.id === b.region.id);

function SiteRow({ site, near, onPlay }: { site: AtlasSite; near: boolean; onPlay: (key: string) => void }) {
  if (site.state !== 'open') return <li className="atlas-site" data-state={site.state} data-near={near}><span className="atlas-site-name">{site.name}</span><span className="atlas-site-by">{site.closed}</span></li>;
  return <li className="atlas-site" data-state="open" data-near={near}>
    <span className="atlas-site-name">{site.name}</span>
    {site.chance !== null && <span className="atlas-track atlas-site-odds" aria-hidden="true"><i style={{ width: percent(site.chance) }} /></span>}
    <span className="atlas-site-text">{site.chance !== null && <b>{percent(site.chance)}</b>}{site.win && ` win ${site.win}`}{site.lose && `, lose ${site.lose}`}{site.note && <><br />{site.note}</>}</span>
    {site.move && <button type="button" disabled={!!site.move.blocked} title={site.move.blocked} aria-label={site.move.spoken ?? `${site.move.title}: ${site.name}`} data-move={site.move.key} onClick={() => onPlay(site.move!.key)}>{site.move.title}</button>}
  </li>;
}

function Facts({ rows, onPlay }: { rows: readonly AtlasRow[]; onPlay: (key: string) => void }) {
  return <ul className="atlas-facts">{rows.map(row => <li key={row.key}><span><b>{row.label}</b></span>{row.text && <span className="atlas-soft"><small>{row.text}</small></span>}{row.move && <button type="button" disabled={!!row.move.blocked} title={row.move.blocked} aria-label={row.move.spoken ?? `${row.move.title}: ${row.label}`} data-move={row.move.key} onClick={() => onPlay(row.move!.key)}>{row.move.title}</button>}</li>)}</ul>;
}

function AdviserPanel({ adviser, question, on }: { adviser: AtlasAdviser; question: string | null; on: AtlasCommands }) {
  return <div className="atlas-pad">
    <h3>{adviser.title}</h3>
    <p className="atlas-reason">{adviser.reason}</p>
    {adviser.move && <AtlasButton move={adviser.move} style="main" onPlay={on.play} />}
    <div className="atlas-questions" role="group" aria-label="Ask the adviser">{adviser.questions.map(q => <button type="button" key={q.key} aria-pressed={question === q.key} onClick={() => on.ask(question === q.key ? null : q.key)}>{q.label}</button>)}</div>
    <div className="atlas-answer" aria-live="polite">{adviser.answer && <><h4>{adviser.answer.title}</h4><Blocks blocks={adviser.answer.blocks} on={on} /></>}</div>
  </div>;
}

function PlanPanel({ plan, on }: { plan: AtlasPlan; on: AtlasCommands }) {
  return <div className="atlas-pad">
    <h3>{plan.title}</h3>
    <ol className="atlas-steps">{plan.steps.length ? plan.steps.map(step => <li key={step.key}><span>{step.when}</span><b>{step.title}</b><small>{step.detail}</small></li>) : <li style={{ display: 'block' }}><b>{plan.empty}</b></li>}</ol>
    {plan.chart && <><h4>{plan.chartTitle}</h4><LeadChart chart={plan.chart} /></>}
    <Blocks blocks={plan.blocks} on={on} />
  </div>;
}

function Blocks({ blocks, on }: { blocks: readonly AtlasBlock[]; on: AtlasCommands }) {
  return <>{blocks.map((block, i) => <Block key={i} block={block} on={on} />)}</>;
}

/** The parts of an answer. Bars of one group share one scale and one zero line. */
function Block({ block, on }: { block: AtlasBlock; on: AtlasCommands }) {
  switch (block.kind) {
    case 'text': return <p>{block.text}</p>;
    case 'bars': {
      const top = Math.max(1, ...block.rows.map(r => Math.abs(r.value)));
      return <ul className="atlas-bars">{block.rows.map(r => <li key={r.label}><span>{r.label}</span><span aria-hidden="true"><i data-sign={r.value < 0 ? 'minus' : 'plus'} style={{ width: `${Math.min(50, Math.abs(r.value) / top * 50)}%` }} /></span><b>{r.text}</b></li>)}</ul>;
    }
    case 'odds': return <ul className="atlas-odds">{block.rows.map(r => <li key={r.label}><span>{r.label}</span><span className="atlas-track" aria-hidden="true"><i style={{ width: percent(r.share) }} /></span><b>{r.text}</b></li>)}</ul>;
    case 'plans': {
      const low = Math.min(0, ...block.rows.map(r => r.low)), high = Math.max(0, ...block.rows.map(r => r.high)), at = (v: number): string => `${((v - low) / Math.max(1, high - low) * 100).toFixed(1)}%`;
      return <ul className="atlas-plans">{block.rows.map(r => <li key={r.label}><b>{r.label}</b><em>{r.text}</em><span className="atlas-range" aria-hidden="true"><i style={{ left: at(r.low), width: `calc(${at(r.high)} - ${at(r.low)})` }} /><u style={{ left: at(r.mid) }} /><s style={{ left: at(0) }} /></span><small>{r.note}</small>{r.move && <AtlasButton move={r.move} style="plain" onPlay={on.play} />}</li>)}</ul>;
    }
    case 'log': return <ol className="atlas-log">{block.rows.map((row, i) => <li key={i}>{row}</li>)}</ol>;
    case 'facts': return <Facts rows={block.rows} onPlay={on.play} />;
    case 'choices': return <div className="atlas-choices">{block.rows.map(c => <Choice key={c.key} choice={c} onChoose={on.choose} />)}</div>;
    case 'moves': return <div className="atlas-moves">{block.rows.map(m => <AtlasButton key={m.key} move={m} style={m.style ?? 'main'} onPlay={on.play} />)}</div>;
  }
}
function Choice({ choice, onChoose }: { choice: AtlasSegments; onChoose: (key: string, value: string) => void }) {
  return <><span>{choice.label}</span><AtlasSegmented choice={choice} onChoose={onChoose} /></>;
}

/** The lead over time: the days played as a line, then the forecast as a band that widens with doubt. */
function LeadChart({ chart }: { chart: AtlasChart }) {
  const W = 360, H = 200, L = 52, R = 24, T = 14, B = 26, now = chart.past.length - 1, last = Math.max(1, chart.days);
  const all = [...chart.past, ...chart.ahead.flat()], hi = Math.max(1000, ...all), lo = Math.min(-1000, ...all), step = hi - lo > 26000 ? 10000 : hi - lo > 9000 ? 5000 : 2000;
  const X = (day: number): number => L + (W - L - R) * day / last, Y = (v: number): number => T + (H - T - B) * (hi - v) / (hi - lo);
  const [day, setDay] = useState<number | null>(null), at = day ?? now;
  const ticks: number[] = []; for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks.push(v);
  const point = (event: PointerEvent<SVGSVGElement>): void => { const box = event.currentTarget.getBoundingClientRect(); if (box.width) setDay(Math.max(0, Math.min(chart.notes.length - 1, Math.round(((event.clientX - box.left) / box.width * W - L) / (W - L - R) * last)))); };
  const start = `M${X(now)} ${Y(chart.past[now] ?? 0)}`, ahead = chart.ahead.map((p, i) => [now + 1 + i, p] as const);
  const marks = [1, 8, 15, 22, 29].filter(d => d <= last); if (!marks.includes(last)) marks.push(last);
  return <figure className="atlas-chart">
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={chart.label} onPointerMove={point} onPointerDown={point} onPointerLeave={() => setDay(null)}>
      {ticks.map(v => <g key={v}><path d={`M${L} ${Y(v)}H${W - R}`} stroke={atlasColour('rule')} /><text x={L - 7} y={Y(v) + 4.5} textAnchor="end">{v === 0 ? 'Level' : `${v > 0 ? '+' : '−'}${Math.abs(v / 1000)}K`}</text></g>)}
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

export const AtlasActionBar = memo(function AtlasActionBar({ dock, onPlay, onEnd }: { dock: AtlasDock; onPlay: (key: string) => void; onEnd: () => void }) {
  return <section className="atlas-dock" aria-label="Your turn">
    <span className="atlas-pips" role="img" aria-label={`${dock.left} of ${dock.total} actions left`}>{Array.from({ length: dock.total }, (_, i) => <i key={i} data-on={i < dock.left} />)}</span>
    {dock.move ? <AtlasButton move={dock.move} style="main" extra="atlas-go" onPlay={onPlay}><span>{dock.move.title}</span>{dock.move.detail && <small>{dock.move.detail}</small>}</AtlasButton> : <span className="atlas-status" role="status">{dock.status}</span>}
    <button type="button" className="atlas-dark" disabled={!!dock.end.blocked} title={dock.end.blocked} data-move="end-day" onClick={onEnd}>{dock.end.title}</button>
  </section>;
});

export function AtlasMorning({ briefing, onClose }: { briefing: AtlasBriefing; onClose: () => void }) {
  return <section className="atlas-brief" role="status"><h3>{briefing.title}</h3><ul>{briefing.lines.map((line, i) => <li key={i}>{line}</li>)}</ul><button type="button" className="atlas-plain" onClick={onClose}>{briefing.close}</button></section>;
}

export function AtlasResult({ reveal, onClose }: { reveal: AtlasReveal; onClose: () => void }) {
  return <div className="atlas-reveal" role="status" onClick={onClose}><div>
    <h3>{reveal.title}</h3>
    <div className="atlas-wheel" aria-hidden="true"><i style={{ width: percent(reveal.chance) }} /><u style={{ left: percent(reveal.roll) }} /></div>
    <p><span>{percent(reveal.chance)} wins</span><span>{percent(1 - reveal.chance)} loses</span></p>
    <b>{reveal.text}</b>
  </div></div>;
}

export const atlasRegionKnown = (id: string): id is keyof typeof ATLAS_OUTLINES => Object.prototype.hasOwnProperty.call(ATLAS_OUTLINES, id);
