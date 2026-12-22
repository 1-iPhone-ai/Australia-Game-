// Where markers and odds labels go when they would cover each other. Pure geometry in map units; the same input always gives the
// same picture. A marker stays at its usual place as long as nothing important is under it.
import { ATLAS_HUBS, atlasPoint } from './geo';
import type { AtlasRegionId, AtlasVisitor } from './types';

export interface AtlasBox { readonly x: number; readonly y: number; readonly w: number; readonly h: number }
export interface AtlasSitePoint { readonly key: string; readonly region: AtlasRegionId; readonly at: readonly [number, number]; readonly open: boolean; readonly chance: number | null }
export interface AtlasTag extends AtlasBox { readonly key: string; readonly chance: number; readonly size: number }
/** The part of the map that is always on screen, in map units. */
export const ATLAS_CLEAR_SPACE: Readonly<Record<'narrow' | 'wide', AtlasBox>> = { narrow: { x: -14, y: -40, w: 1088, h: 988 }, wide: { x: -68, y: -90, w: 1334, h: 1068 } };

const overlap = (a: AtlasBox, b: AtlasBox, gap = 0): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + gap) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + gap);
const outside = (a: AtlasBox, room: AtlasBox): number => Math.max(0, room.x - a.x) + Math.max(0, a.x + a.w - room.x - room.w) + Math.max(0, room.y - a.y) + Math.max(0, a.y + a.h - room.y - room.h);
const around = ([x, y]: readonly [number, number], r: number): AtlasBox => ({ x: x - r, y: y - r, w: r * 2, h: r * 2 });

/** A visitor's marker: at the middle of the region, beside a companion, or a little aside when it would hide sites. */
export function atlasMarkerSpot(visitor: AtlasVisitor, all: readonly AtlasVisitor[], sites: readonly AtlasSitePoint[], labels: readonly AtlasBox[], grow: number, act: { readonly x: number; readonly y: number; readonly r: number }, clear: AtlasBox): { readonly x: number; readonly y: number; readonly r: number } {
  const here = all.filter(v => v.region === visitor.region), index = here.indexOf(visitor), size = visitor.me || visitor.tone === 'foe' && all.filter(v => v.tone === 'foe').length === 1 ? 1 : 0.78, r = 34 * size * Math.min(1.12, grow);
  const spread = here.length > 1 ? (index - (here.length - 1) / 2) * 68 * Math.min(1.12, grow) * (visitor.tone === 'you' || here.length > 2 ? 1 : 1) : 0;
  if (visitor.region === 'ACT') return { x: act.x + spread * -1, y: act.y - act.r - r - 1, r };
  const [hx, hy] = atlasPoint(ATLAS_HUBS[visitor.region]), base = { x: hx - spread, y: hy };
  const near = sites.filter(s => Math.hypot(s.at[0] - base.x, s.at[1] - base.y) < 260);
  let best = base, least = Infinity;
  for (const ring of [0, 30, 54, 78, 104]) for (let turn = 0; turn < (ring ? 16 : 1); turn++) {
    const angle = turn / 16 * Math.PI * 2, at = { x: base.x + Math.cos(angle) * ring, y: base.y + Math.sin(angle) * ring }, box = around([at.x, at.y], r * 0.86);
    let cost = ring * 9;
    for (const s of near) cost += overlap(box, around(s.at, 10 * grow)) * (s.open ? 6 : 4);
    for (const l of labels) cost += overlap(box, l) * 1.5;
    cost += outside(around([at.x, at.y], r), clear) * 200;
    if (cost < least - 1e-6) { least = cost; best = at; }
  }
  return { ...best, r };
}

/** Odds labels for the open sites of the selected region: to the right if there is room, else wherever they cover least. */
export function atlasLayoutTags(shown: readonly AtlasSitePoint[], sites: readonly AtlasSitePoint[], visitors: readonly AtlasBox[], labels: readonly AtlasBox[], grow: number, clear: AtlasBox): readonly AtlasTag[] {
  const w = 58 * grow, h = 28 * grow, size = 19 * grow, step = Math.min(1.35, grow), done: AtlasTag[] = [];
  for (const site of shown) {
    const [x, y] = site.at, reach = 16 * step;
    const places: readonly (readonly [number, number])[] = [[x + reach, y - h * 0.46], [x - reach - w, y - h * 0.46], [x - w / 2, y - reach - h], [x - w / 2, y + reach], [x + reach * 0.7, y - reach * 0.7 - h], [x + reach * 0.7, y + reach * 0.7], [x - reach * 0.7 - w, y - reach * 0.7 - h], [x - reach * 0.7 - w, y + reach * 0.7], [x + reach * 2.4, y - h * 1.2], [x + reach * 2.4, y + h * 0.3], [x - reach * 2.4 - w, y - h * 1.2], [x - reach * 2.4 - w, y + h * 0.3]];
    let best: AtlasBox = { x: places[0]![0], y: places[0]![1], w, h }, least = Infinity;
    places.forEach(([px, py], i) => {
      const box = { x: px, y: py, w, h };
      let cost = i * 14;
      for (const other of sites) if (other.key !== site.key) cost += overlap(box, around(other.at, 11 * step), 2) * 3;
      for (const tag of done) cost += overlap(box, tag, 3) * 5;
      for (const v of visitors) cost += overlap(box, v) * 5;
      for (const l of labels) cost += overlap(box, l) * 1.2;
      cost += outside(box, clear) * 200;
      if (cost < least - 1e-6) { least = cost; best = box; }
    });
    done.push({ ...best, key: site.key, chance: site.chance ?? 0, size });
  }
  return done;
}
