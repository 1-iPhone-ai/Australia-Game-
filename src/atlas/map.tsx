// <imports> written by `npm run imports`: do not edit this block
import React, { useMemo, useState } from 'react';
import { type AtlasArrow, type AtlasBadge, type AtlasLayer, type AtlasMapRegion, type AtlasMapView, type AtlasRegionId, type AtlasSite, type AtlasVisitor } from './types';
import { atlasColour } from './theme';
import { ATLAS_ACT_CALLOUT, ATLAS_HUBS, ATLAS_OUTLINES, ATLAS_REGION_IDS, atlasPoint } from './geo';
import {
  ATLAS_CLEAR_SPACE, atlasArrowCurve, atlasArrowTags, type AtlasBox, atlasInRegion, atlasLayoutTags, atlasMarkerSpot, atlasPercent, atlasRunsThrough,
  atlasWordSpots,
} from './layout';
// </imports>
// The map of Australia: the playing field of the Atlas. Drawn from data only; pressing a place selects it and does nothing else.

const ATLAS_LAND = ATLAS_REGION_IDS.map(id => <path key={id} d={ATLAS_OUTLINES[id].d} />);
const ATLAS_WORTH_COLOURS = ['worth-0', 'worth-1', 'worth-2', 'worth-3', 'worth-4'] as const;

/** The drawing on a marker, in the marker's own two colours. */
function AtlasBadgeArt({ kind, line, cut }: { kind: AtlasBadge; line: string; cut: string }): React.ReactElement {
  switch (kind) {
    case 'van': return <><path d="M-15 7V-5q0-5 5-5H5q8 0 11 9V7z" fill={line} /><path d="M-11-6h7v6h-7zM-1-6h5q5 0 7 6H-1z" fill={cut} /><circle cx={-8} cy={8} r={4} fill={line} stroke={cut} strokeWidth={1.6} /><circle cx={9} cy={8} r={4} fill={line} stroke={cut} strokeWidth={1.6} /></>;
    case 'flask': return <><path d="M-5-13H5M-3.5-13V-4L-11 9q-1.5 4 3 4H8q4.5 0 3-4L3.5-4V-13" fill="none" stroke={line} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" /><path d="M-6.5 4H6.5L10 10H-10Z" fill={line} /></>;
    case 'briefcase': return <><path d="M-5-8v-3q0-2 2-2h6q2 0 2 2v3" fill="none" stroke={line} strokeWidth={3} strokeLinejoin="round" /><path d="M-13-7H13V10H-13Z" fill={line} stroke={line} strokeWidth={3} strokeLinejoin="round" /><path d="M-13 1H-3M3 1H13" stroke={cut} strokeWidth={2.4} /><path d="M-3-2H3V4H-3Z" fill="none" stroke={cut} strokeWidth={2.4} strokeLinejoin="round" /></>;
    case 'compass': return <><circle r={13} fill="none" stroke={line} strokeWidth={3} /><path d="M7-7L3 3L-7 7L-3-3Z" fill={line} stroke={line} strokeWidth={1} strokeLinejoin="round" /><circle r={1.8} fill={cut} /></>;
    case 'guess': return <path d="M-6-5q0-7 6.5-7t6.5 6q0 4-4.5 6.2Q0 1.600 0 5M0 11.500V12" fill="none" stroke={line} strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round" />;
    case 'camera': return <><path d="M-14-6H-7L-4-10H4L7-6H14V10H-14Z" fill={line} stroke={line} strokeWidth={2} strokeLinejoin="round" /><circle cy={2} r={5} fill="none" stroke={cut} strokeWidth={3} /></>;
  }
}

/** The same drawing in a line of text or on a card. */
export const AtlasBadgeIcon = React.memo(function AtlasBadgeIcon({ kind }: { kind: AtlasBadge }) {
  return <svg className="atlas-badge" viewBox="-18 -18 36 36" aria-hidden="true"><AtlasBadgeArt kind={kind} line="currentColor" cut={atlasColour('surface')} /></svg>;
});

/** Sea grid, coastal shallows, shadow and hills: the same in every match, so it is drawn once. */
const AtlasBackdrop = React.memo(function AtlasBackdrop() {
  return <>
    <g stroke={atlasColour('grid')} strokeWidth={1.2} opacity={0.5} aria-hidden="true">
      {[-10, -20, -30, -40].map(lat => <path key={lat} d={`M-2400 ${atlasPoint([lat, 0])[1]}H3800`} />)}
      {Array.from({ length: 21 }, (_, i) => 40 + i * 10).map(lon => <path key={lon} d={`M${atlasPoint([0, lon])[0]} -1400V2400`} />)}
    </g>
    {([['coast-1', 110], ['coast-2', 64], ['coast-3', 28]] as const).map(([colour, width]) => <g key={colour} fill={atlasColour(colour)} stroke={atlasColour(colour)} strokeWidth={width} strokeLinejoin="round" aria-hidden="true">{ATLAS_LAND}</g>)}
    <g fill={atlasColour('drop')} transform="translate(7 11)" aria-hidden="true">{ATLAS_LAND}</g>
  </>;
});
const AtlasHills = React.memo(function AtlasHills({ clip }: { clip: string }) {
  return <g clipPath={`url(#${clip})`} fill="none" stroke={atlasColour('relief')} strokeWidth={3} strokeLinecap="round" opacity={0.5} pointerEvents="none" aria-hidden="true">
    <path d="M236 330q26-12 52 0t52 0M262 360q26-12 52 0t52 0M216 392q26-12 52 0t52 0M430 372q24-12 48 0t48 0M462 402q24-12 48 0t48 0M190 500q26-12 52 0t52 0M226 530q26-12 52 0t52 0" />
    <path d="M822 188l11-17 11 17M846 236l12-18 12 18M880 300l12-18 12 18M900 372l12-18 12 18M916 440l12-18 12 18M902 560l12-18 12 18M884 610l12-18 12 18M862 662l12-18 12 18" />
  </g>;
});

export interface AtlasMapProps {
  readonly view: AtlasMapView;
  readonly layer: AtlasLayer;
  readonly selected: AtlasRegionId;
  /** AtlasSiteArt to pick out, for example the one the pointer was nearest to. */
  readonly nearSite?: string | null;
  /** Pixels for each unit of the map. Text and markers grow when the map is small, so they stay readable on a phone. */
  readonly scale: number;
  readonly narrow: boolean;
  readonly name: string;
  readonly over: boolean;
  readonly onSelect: (region: AtlasRegionId, site: string | null) => void;
}

/** The next place in the direction of an arrow key: nearest first, with a penalty for being off to the side. */
export function atlasNeighbour(from: AtlasRegionId, key: string): AtlasRegionId | null {
  const way = key === 'ArrowLeft' ? [-1, 0] : key === 'ArrowRight' ? [1, 0] : key === 'ArrowUp' ? [0, -1] : key === 'ArrowDown' ? [0, 1] : null;
  if (!way) return null;
  const [x, y] = atlasPoint(ATLAS_HUBS[from]); let best: AtlasRegionId | null = null, least = Infinity;
  for (const id of ATLAS_REGION_IDS) {
    if (id === from) continue;
    const [u, v] = atlasPoint(ATLAS_HUBS[id]), along = (u - x) * way[0]! + (v - y) * way[1]!, aside = Math.abs((u - x) * way[1]!) + Math.abs((v - y) * way[0]!);
    const cost = along + aside * 2;
    if (along > 12 && cost < least) { least = cost; best = id; }
  }
  return best;
}

export const AtlasMap = React.memo(function AtlasMap({ view, layer, selected, nearSite, scale, narrow, name, over, onSelect }: AtlasMapProps) {
  const id = narrow ? 'atlas-n' : 'atlas-w';
  const [focus, setFocus] = useState<AtlasRegionId | null>(null);
  // Text in map units that comes out at no less than 11 pixels, and markers that grow with it (never more than twice).
  const text = (units: number, least = 11): number => Math.min(units * 2, Math.max(units, least / scale));
  const grow = text(19) / 19;
  const region = useMemo(() => Object.fromEntries(view.regions.map(r => [r.id, r])) as Record<AtlasRegionId, AtlasMapRegion>, [view.regions]);
  /** On a layer that weighs the regions each has a shade of its own, and the words for it stand under its letters. */
  const shaded = layer !== 'hold' && layer !== 'rival';
  const fill = (r: AtlasMapRegion): string => shaded ? atlasColour(ATLAS_WORTH_COLOURS[Math.max(0, Math.min(4, r.worth))]!) : layer === 'rival' ? atlasColour(r.rival > 0 ? 'foe' : 'land') : r.both ? `url(#${id}-both)` : atlasColour(r.holder ?? 'land');
  const pale = (r: AtlasMapRegion): boolean => shaded ? r.worth >= 3 : layer === 'rival' ? r.rival > 0 : r.holder === 'foe';
  const lined = (r: AtlasMapRegion): boolean => layer === 'hold' ? r.holder === 'foe' : layer === 'rival' && r.rival > 0;
  const ink = (r: AtlasMapRegion): string => pale(r) ? atlasColour('on-dark') : atlasColour('label');
  /** On two colours at once a label needs an edge of its own. Where a line runs through the letters they get one in the colour of the region, so that the line stops short of them. */
  const edge = (r: AtlasMapRegion, line = false) => { const two = layer === 'hold' && r.both; return two || line ? { stroke: two ? atlasColour('on-dark') : fill(r), strokeWidth: two ? 7 : 9, strokeLinejoin: 'round', paintOrder: 'stroke' } as const : {}; };
  const press = (to: AtlasRegionId) => (event: React.MouseEvent<SVGGElement>) => onSelect(to, nearestSite(event, to));
  const nearestSite = (event: React.MouseEvent<SVGGElement>, to: AtlasRegionId): string | null => {
    const svg = event.currentTarget.ownerSVGElement, matrix = svg?.getScreenCTM?.();
    if (!matrix || event.detail === 0) return null;
    const x = (event.clientX - matrix.e) / matrix.a, y = (event.clientY - matrix.f) / matrix.d;
    let best: string | null = null, least = 34 * grow;
    for (const site of view.sites) { if (site.region !== to) continue; const [u, v] = atlasPoint(site.at), d = Math.hypot(u - x, v - y); if (d < least) { least = d; best = site.key; } }
    return best;
  };
  const keys = (event: React.KeyboardEvent<SVGSVGElement>): void => {
    const from = (event.target as Element).closest('[data-place]')?.getAttribute('data-place') as AtlasRegionId | null | undefined;
    if (!from) return;
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(from, null); return; }
    const to = atlasNeighbour(from, event.key);
    if (event.key.startsWith('Arrow')) event.preventDefault();
    if (to) event.currentTarget.querySelector<SVGGElement>(`[data-place="${to}"]`)?.focus();
  };
  const place = (to: AtlasRegionId) => ({
    'data-place': to, 'data-group': to === selected ? 'map' : undefined, className: 'atlas-place', role: 'button', tabIndex: to === selected ? 0 : -1, 'aria-pressed': to === selected, 'aria-label': region[to].spoken,
    onClick: press(to), onFocus: (event: { currentTarget: SVGGElement }) => { if (event.currentTarget.matches(':focus-visible')) setFocus(to); }, onBlur: () => setFocus(null),
  }) as const;

  const act = region.ACT, spot = { ...ATLAS_ACT_CALLOUT, r: ATLAS_ACT_CALLOUT.r * Math.min(1.45, Math.max(1, grow)) };
  const starred = view.regions.find(r => r.star)?.id ?? null;
  const route = layer === 'rival' || over ? undefined : view.route, legs = useMemo(() => (route ?? []).slice(1).map((to, i) => ({ from: route![i]!, to })), [route]);
  const { markers, tags, signs, words, crossed } = useMemo(() => {
    const labels: AtlasBox[] = ATLAS_REGION_IDS.filter(r => r !== 'ACT').map(r => { const [x, y] = ATLAS_OUTLINES[r].label, size = text(r === 'TAS' || r === 'VIC' ? 26 : 32); return { x: x - r.length * size * 0.36, y: y - size * 0.8, w: r.length * size * 0.72 + (r === starred ? size : 0), h: size }; });
    const points = view.sites.filter(s => s.region !== 'ACT').map(s => ({ key: s.key, region: s.region, at: atlasPoint(s.at), open: s.state === 'open', chance: s.chance }));
    const clear = narrow ? ATLAS_CLEAR_SPACE.narrow : ATLAS_CLEAR_SPACE.wide;
    const standing = view.visitors.map(v => ({ visitor: v, ...atlasMarkerSpot(v, view.visitors, points, labels, grow, spot, clear) }));
    const shown = points.filter(p => p.region === selected && p.open && p.chance !== null);
    const bodies = standing.map(m => ({ x: m.x - m.r, y: m.y - m.r, w: m.r * 2, h: m.r * 2 })), odds = atlasLayoutTags(shown, points, bodies, labels, grow, clear);
    const names = ATLAS_REGION_IDS.filter(r => r !== 'ACT'), told = shaded ? names.flatMap((r, i) => (region[r].worthText === '' ? [] : [{ id: r, text: region[r].worthText, label: labels[i]!, line: ATLAS_OUTLINES[r].label[1], below: r === 'TAS' }])) : [], spots = atlasWordSpots(told, text(21), [...bodies, ...odds], points, grow, clear);
    const beside = told.map(({ text: { length } }, i): AtlasBox => ({ x: spots[i]![0] - length * text(21) * 0.29, y: spots[i]![1] - text(21) * 0.78, w: length * text(21) * 0.58, h: text(21) * 0.86 }));
    return { markers: standing, tags: odds, words: told.map((one, i) => ({ ...one, at: spots[i]!, sea: one.below || !atlasInRegion(one.id, [spots[i]![0], spots[i]![1] - text(21) * 0.35]) })), signs: atlasArrowTags(legs.length > 0 ? legs : view.arrows, [...labels, ...odds, ...bodies, ...beside], points, grow), crossed: over ? [] : names.filter((_, i) => [...(legs.length > 0 ? legs : view.arrows), ...(layer === 'rival' && view.trail ? [view.trail] : [])].some(line => atlasRunsThrough(line.from, line.to, labels[i]!))) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view.sites, view.visitors, view.arrows, view.trail, legs, layer, over, selected, grow, narrow, starred, shaded, region]);

  const outline = (r: AtlasRegionId, colour: string, width: number, dash?: string) => r === 'ACT'
    ? <circle key={r} cx={spot.x} cy={spot.y} r={spot.r + 4} fill="none" stroke={colour} strokeWidth={width} strokeDasharray={dash} pointerEvents="none" />
    : <path key={r} d={ATLAS_OUTLINES[r].d} fill="none" stroke={colour} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" pointerEvents="none" />;
  const labelSize = (r: AtlasRegionId): number => text(r === 'TAS' || r === 'VIC' ? 26 : 32);
  const small = shaded && layer !== 'value' ? act.worthText : ''; // the callout has room for a word on the layers of the menu

  return <svg viewBox={narrow ? '-20 -46 1100 1000' : '-74 -96 1346 1080'} preserveAspectRatio="xMidYMid meet" role="group" aria-label={name} onKeyDown={keys}>
    <defs>
      <marker id={`${id}-tip`} viewBox="0 0 10 10" refX={6} refY={5} markerWidth={3.6} markerHeight={3.6} orient="auto"><path d="M0 0L10 5L0 10z" fill={atlasColour('foe-ink')} /></marker>
      <pattern id={`${id}-hatch`} width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V14" stroke={atlasColour('surface')} strokeWidth={3} opacity={0.3} /></pattern>
      <pattern id={`${id}-both`} width={56} height={56} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={56} height={56} fill={atlasColour('you')} /><rect width={24} height={56} fill={atlasColour('foe')} /></pattern>
      <clipPath id={`${id}-land`}>{ATLAS_LAND}</clipPath>
    </defs>
    <AtlasBackdrop />
    {ATLAS_REGION_IDS.filter(r => r !== 'ACT').map(r => <g key={r} {...place(r)}>
      <path className="atlas-fill" d={ATLAS_OUTLINES[r].d} style={{ fill: fill(region[r]) }} stroke={atlasColour('edge')} strokeWidth={2.5} strokeLinejoin="round" />
      {lined(region[r]) && <path d={ATLAS_OUTLINES[r].d} fill={`url(#${id}-hatch)`} />}
      {r === 'TAS' && <circle cx={820} cy={890} r={78} fill="transparent" />}
      {r === 'VIC' && <rect x={690} y={765} width={205} height={46} fill="transparent" /> /* the sea at its coast: a finger needs the room on a small map */}
    </g>)}
    <AtlasHills clip={`${id}-land`} />
    <g {...place('ACT')}>
      <circle cx={spot.x} cy={spot.y} r={Math.max(spot.r + 6, 23 / scale)} fill="transparent" />
      <path d={`M${atlasPoint(ATLAS_HUBS.ACT)[0]} ${atlasPoint(ATLAS_HUBS.ACT)[1]}L${spot.x - spot.r * 0.52} ${spot.y - 14}`} stroke={atlasColour('ink')} strokeWidth={2} />
      <circle cx={atlasPoint(ATLAS_HUBS.ACT)[0]} cy={atlasPoint(ATLAS_HUBS.ACT)[1]} r={8} fill={atlasColour('ink')} />
      <circle className="atlas-fill" cx={spot.x} cy={spot.y} r={spot.r} style={{ fill: fill(act) }} stroke={atlasColour('edge')} strokeWidth={3} />
      {lined(act) && <circle cx={spot.x} cy={spot.y} r={spot.r} fill={`url(#${id}-hatch)`} />}
      <text x={spot.x} y={spot.y + text(20) * (small === '' ? 0.35 : -0.05)} textAnchor="middle" fontSize={text(20)} fill={ink(act)} {...edge(act)}>ACT</text>
      {small !== '' && <text x={spot.x} y={spot.y + text(16) * 0.95} textAnchor="middle" fontSize={text(16)} fill={ink(act)} style={{ fontWeight: 600 }}>{small}</text>}
      {starred === 'ACT' && <AtlasStarArt x={spot.x} y={spot.y + spot.r} size={text(32) / 24} />}
    </g>
    {outline(selected, atlasColour('on-dark'), 6)}
    {layer === 'rival' && !over && view.regions.map(r => r.claimed && outline(r.id, atlasColour('foe-ink'), 5, '16 11'))}
    {focus && <>{outline(focus, atlasColour('ink'), 14)}{outline(focus, atlasColour('glow'), 7)}</>}
    <g pointerEvents="none" aria-hidden="true">
      {layer === 'rival' && !over && view.trail && <AtlasTrailArt from={view.trail.from} to={view.trail.to} />}
      {!over && legs.length === 0 && view.arrows.map((arrow, i) => <AtlasArrowArt key={arrow.to} arrow={arrow} at={signs[i]!} tip={`${id}-tip`} size={text(20)} grow={grow} />)}
      {legs.map((leg, i) => <AtlasLegArt key={i} from={leg.from} to={leg.to} />)}{legs.map((_, i) => <AtlasLegSign key={i} n={i + 1} at={signs[i]!} size={text(18)} grow={grow} />)}
      {view.sites.map(site => site.region === 'ACT' ? null : <AtlasSiteArt key={site.key} site={site} big={site.region === selected} near={site.key === nearSite} grow={grow} />)}
      {tags.map(tag => <g key={tag.key} transform={`translate(${tag.x} ${tag.y})`}><rect width={tag.w} height={tag.h} rx={6} fill={atlasColour('surface')} /><text x={tag.w / 2} y={tag.h * 0.75} textAnchor="middle" fontSize={tag.size} fill={atlasColour('ink')}>{atlasPercent(tag.chance)}</text></g>)}
      {ATLAS_REGION_IDS.map(r => { if (r === 'ACT') return null; const [x, y] = ATLAS_OUTLINES[r].label, colour = r === 'TAS' ? atlasColour('on-dark') : ink(region[r]); return <g key={r} transform={`translate(${x} ${y})`}>
        <text textAnchor="middle" fontSize={labelSize(r)} fill={colour} {...(r === 'TAS' ? {} : edge(region[r], crossed.includes(r)))}>{r}</text>
        {r === starred && <AtlasStarArt x={(r.length * 0.36 + 0.6) * labelSize(r)} y={-0.35 * labelSize(r)} size={labelSize(r) / 24} />}
      </g>; })}
      {words.map(({ id: r, text: told, at, sea }) => <text key={r} x={at[0]} y={at[1]} textAnchor="middle" fontSize={text(21)} style={{ fontWeight: 600 }} fill={sea ? atlasColour('on-dark') : ink(region[r])} stroke={sea ? atlasColour('coast-1') : fill(region[r])} strokeWidth={6} strokeLinejoin="round" paintOrder="stroke">{told}</text>)}
      {[...markers].reverse().map(m => <AtlasVisitorArt key={m.visitor.key} visitor={m.visitor} x={m.x} y={m.y} size={m.r / 34} />)}
    </g>
  </svg>;
});

/** The region that pays most for now. */
const AtlasStarArt = ({ x, y, size }: { x: number; y: number; size: number }) => <path transform={`translate(${x} ${y}) scale(${size})`} d="M0-10L2.35-3.24 9.51-3.09 3.8 1.24 5.88 8.09 0 4-5.88 8.09-3.8 1.24-9.51-3.09-2.35-3.24Z" fill={atlasColour('on-dark')} stroke={atlasColour('ink')} strokeWidth={1.8} strokeLinejoin="round" />;

function AtlasArrowArt({ arrow, at, tip, size, grow }: { arrow: AtlasArrow; at: readonly [number, number]; tip: string; size: number; grow: number }) {
  const { x1, y1, x2, y2, mx, my } = atlasArrowCurve(arrow.from, arrow.to), w = 54 * grow, h = 30 * grow;
  return <>
    <path d={`M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`} fill="none" stroke={atlasColour('foe-ink')} strokeWidth={3 + arrow.chance * 7} strokeLinecap="round" opacity={0.45 + arrow.chance * 0.5} markerEnd={`url(#${tip})`} />
    <g transform={`translate(${at[0]} ${at[1]})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={atlasColour('foe-ink')} /><text y={size * 0.35} textAnchor="middle" fill={atlasColour('surface')} fontSize={size}>{atlasPercent(arrow.chance)}</text></g>
  </>;
}

/** One trip of the plan: a dashed line in the player's colour, numbered in the order of the trips. */
function AtlasLegArt({ from, to }: { from: AtlasRegionId; to: AtlasRegionId }) {
  const { x1, y1, x2, y2, mx, my } = atlasArrowCurve(from, to), way = `M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`, turn = Math.atan2(y2 - my, x2 - mx) * 180 / Math.PI;
  return <g className="atlas-leg">
    <path d={way} fill="none" stroke={atlasColour('ink')} strokeWidth={10} strokeLinecap="round" strokeDasharray="9 17" /><path d={way} fill="none" stroke={atlasColour('you')} strokeWidth={5.5} strokeLinecap="round" strokeDasharray="9 17" />
    <path d="M-17-11L6 0L-17 11Z" transform={`translate(${x2} ${y2}) rotate(${turn})`} fill={atlasColour('you')} stroke={atlasColour('ink')} strokeWidth={2.5} strokeLinejoin="round" />
  </g>;
}
/** The number of a trip. All numbers are drawn after all lines, so that no line runs over a number. */
function AtlasLegSign({ n, at, size, grow }: { n: number; at: readonly [number, number]; size: number; grow: number }) {
  return <g className="atlas-leg-sign" transform={`translate(${at[0]} ${at[1]})`}><circle r={15 * grow} fill={atlasColour('you')} stroke={atlasColour('ink')} strokeWidth={2.5} /><text y={size * 0.35} textAnchor="middle" fill={atlasColour('ink')} fontSize={size}>{n}</text></g>;
}
/** Where the rival came from with its last trip: a dotted line, seen and not guessed. */
function AtlasTrailArt({ from, to }: { from: AtlasRegionId; to: AtlasRegionId }) {
  const { x1, y1, x2, y2, mx, my } = atlasArrowCurve(from, to);
  return <path className="atlas-trail" d={`M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`} fill="none" stroke={atlasColour('foe-ink')} strokeWidth={6} strokeLinecap="round" strokeDasharray="0.1 15" />;
}

const AtlasSiteArt = React.memo(function AtlasSiteArt({ site, big, near, grow }: { site: AtlasSite; big: boolean; near: boolean; grow: number }) {
  const [x, y] = atlasPoint(site.at), size = Math.min(1.35, grow);
  if (site.state === 'you') return <g transform={`translate(${x} ${y}) scale(${size})`}><path d="M0-13L13 0L0 13L-13 0Z" fill={atlasColour('you')} stroke={atlasColour('ink')} strokeWidth={2.5} strokeLinejoin="round" /><path d="M-4 0l3 3.5 5-7" fill="none" stroke={atlasColour('ink')} strokeWidth={2.8} /></g>;
  if (site.state === 'foe') return <g transform={`translate(${x} ${y}) scale(${size})`}><circle r={9} fill={atlasColour('foe-ink')} stroke={atlasColour('surface')} strokeWidth={2.5} /><path d="M-3-3l6 6M3-3l-6 6" fill="none" stroke={atlasColour('surface')} strokeWidth={2.5} strokeLinecap="round" /></g>;
  if (site.state === 'shut') return <circle cx={x} cy={y} r={4 * size} fill="none" stroke={atlasColour('ink')} strokeWidth={2.5} opacity={0.6} />;
  return <circle cx={x} cy={y} r={(big ? 11 : 7) * size} fill={near ? atlasColour('glow') : atlasColour('surface')} stroke={atlasColour('ink')} strokeWidth={(big ? 4.5 : 3) * size} />;
});

const AtlasVisitorArt = React.memo(function AtlasVisitorArt({ visitor, x, y, size }: { visitor: AtlasVisitor; x: number; y: number; size: number }) {
  return <g className="atlas-visitor" style={{ transform: `translate(${x}px,${y}px) scale(${size})` }}>
    <ellipse cy={33} rx={22} ry={6} fill={atlasColour('cast')} opacity={0.28} />
    {visitor.tone === 'you'
      ? <path d="M0-34L34 0L0 34L-34 0Z" fill={atlasColour('you')} stroke={atlasColour('ink')} strokeWidth={5} strokeLinejoin="round" />
      : <circle r={26} fill={atlasColour('foe-ink')} stroke={atlasColour('surface')} strokeWidth={4} />}
    <AtlasBadgeArt kind={visitor.badge} line={visitor.tone === 'you' ? atlasColour('ink') : atlasColour('surface')} cut={visitor.tone === 'you' ? atlasColour(visitor.badge === 'van' ? 'you-glass' : 'you') : atlasColour('foe-ink')} />
  </g>;
});
