// <imports> written by `npm run imports`: do not edit this block
import { type AtlasRegionId, type AtlasVisitor } from './types';
import { ATLAS_HUBS, ATLAS_OUTLINES, atlasPoint } from './geo';
// </imports>
// Where markers and odds labels go when they would cover each other. Pure geometry in map units; the same input always gives the
// same picture. A marker stays at its usual place as long as nothing important is under it.

export interface AtlasBox { readonly x: number; readonly y: number; readonly w: number; readonly h: number }
export interface AtlasSitePoint { readonly key: string; readonly region: AtlasRegionId; readonly at: readonly [number, number]; readonly open: boolean; readonly chance: number | null }
export interface AtlasTag extends AtlasBox { readonly key: string; readonly chance: number; readonly size: number }
/** The part of the map that is always on screen, in map units. */
export const ATLAS_CLEAR_SPACE: Readonly<Record<'narrow' | 'wide', AtlasBox>> = { narrow: { x: -14, y: -40, w: 1088, h: 988 }, wide: { x: -68, y: -90, w: 1334, h: 1068 } };

/** A share as whole percent. */
export const atlasPercent = (share: number): string => `${Math.round(Math.max(0, Math.min(1, share)) * 100)}%`;

const atlasOverlap = (a: AtlasBox, b: AtlasBox, gap = 0): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + gap) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + gap);
const atlasOutside = (a: AtlasBox, room: AtlasBox): number => Math.max(0, room.x - a.x) + Math.max(0, a.x + a.w - room.x - room.w) + Math.max(0, room.y - a.y) + Math.max(0, a.y + a.h - room.y - room.h);
const atlasAround = ([x, y]: readonly [number, number], r: number): AtlasBox => ({ x: x - r, y: y - r, w: r * 2, h: r * 2 });

/** The strait between Victoria and Tasmania, where the odds labels of Tasmania's north stand. */
const ATLAS_STRAIT: AtlasBox = { x: 744, y: 802, w: 200, h: 48 };
/** A visitor's marker: at the middle of the region, beside a companion, or a little aside when it would hide sites; for Tasmania in the sea. */
export function atlasMarkerSpot(visitor: AtlasVisitor, all: readonly AtlasVisitor[], sites: readonly AtlasSitePoint[], labels: readonly AtlasBox[], grow: number, act: { readonly x: number; readonly y: number; readonly r: number }, clear: AtlasBox): { readonly x: number; readonly y: number; readonly r: number } {
  const here = all.filter(v => v.region === visitor.region), index = here.indexOf(visitor), size = visitor.me || visitor.tone === 'foe' && all.filter(v => v.tone === 'foe').length === 1 ? 1 : 0.78, r = 34 * size * Math.min(1.12, grow);
  const spread = here.length > 1 ? (index - (here.length - 1) / 2) * 68 * Math.min(1.12, grow) * (visitor.tone === 'you' || here.length > 2 ? 1 : 1) : 0;
  if (visitor.region === 'ACT') return { x: Math.min(0, clear.x + clear.w - act.x - Math.abs(spread) - r) + act.x - spread, y: act.y - act.r - r - 1, r }; // both move over when the right one would leave the picture
  const [hx, hy] = atlasPoint(ATLAS_HUBS[visitor.region]), base = { x: hx - spread, y: hy };
  // Tasmania is smaller than a marker: whoever is there stands in the sea west of it, one beside the other, with room for an odds label before the island.
  if (visitor.region === 'TAS') return { x: hx - 16 * Math.min(1.35, grow) - 58 * grow - 5 - 34 * Math.min(1.12, grow) - index * (68 * Math.min(1.12, grow) + 5 * grow), y: hy, r };
  const near = sites.filter(s => Math.hypot(s.at[0] - base.x, s.at[1] - base.y) < 260), before = here.slice(0, index).map(v => atlasMarkerSpot(v, all, sites, labels, grow, act, clear));
  let best = base, least = Infinity;
  for (const ring of [0, 30, 54, 78, 104]) for (let turn = 0; turn < (ring ? 16 : 1); turn++) {
    const angle = turn / 16 * Math.PI * 2, at = { x: base.x + Math.cos(angle) * ring, y: base.y + Math.sin(angle) * ring }, box = atlasAround([at.x, at.y], r * 0.86);
    let cost = ring * 9;
    for (const s of near) cost += atlasOverlap(box, atlasAround(s.at, 10 * grow)) * (s.open ? 6 : 4);
    for (const l of labels) cost += atlasOverlap(box, l) * 1.5;
    if (visitor.region === 'VIC') cost += atlasOverlap(box, ATLAS_STRAIT);
    for (const m of before) cost += Math.max(0, m.r + r - Math.hypot(at.x - m.x, at.y - m.y)) * 60;
    cost += atlasOutside(atlasAround([at.x, at.y], r), clear) * 200;
    if (cost < least - 1e-6) { least = cost; best = at; }
  }
  return { ...best, r };
}

/** Victoria's letters stand in its middle: a line that ends there stops beside them, on the side it comes from. */
const ATLAS_VIC_ENDS: readonly (readonly [number, number])[] = [[722, 698], [802, 737]];
/** The curve of an arrow between two regions, in map units: its two ends and the point that bends it. */
export function atlasArrowCurve(from: AtlasRegionId, to: AtlasRegionId): { readonly x1: number; readonly y1: number; readonly x2: number; readonly y2: number; readonly mx: number; readonly my: number } {
  const [x1, y1] = atlasPoint(ATLAS_HUBS[from]), [x2, y2] = to === 'VIC' ? ATLAS_VIC_ENDS[x1 < 700 ? 0 : 1]! : atlasPoint(ATLAS_HUBS[to]);
  return { x1, y1, x2, y2, mx: (x1 + x2) / 2 + (y2 - y1) * 0.22, my: (y1 + y2) / 2 - (x2 - x1) * 0.22 };
}

/** Does the line from one region to another run through this box? */
export function atlasRunsThrough(from: AtlasRegionId, to: AtlasRegionId, box: AtlasBox, room = 4): boolean {
  const { x1, y1, x2, y2, mx, my } = atlasArrowCurve(from, to);
  for (let n = 1; n < 48; n++) {
    const t = n / 48, u = 1 - t, x = u * u * x1 + 2 * u * t * mx + t * t * x2, y = u * u * y1 + 2 * u * t * my + t * t * y2;
    if (x > box.x - room && x < box.x + box.w + room && y > box.y - room && y < box.y + box.h + room) return true;
  }
  return false;
}

/** Where the percentage on each arrow goes: halfway along, or at the nearest place on or beside the arrow that covers no site, name, odds label, marker or other percentage. */
export function atlasArrowTags(arrows: readonly { readonly from: AtlasRegionId; readonly to: AtlasRegionId }[], taken: readonly AtlasBox[], sites: readonly AtlasSitePoint[], grow: number): readonly (readonly [number, number])[] {
  const w = 54 * grow, h = 30 * grow, done: AtlasBox[] = [];
  return arrows.map(({ from, to }) => {
    const { x1, y1, x2, y2, mx, my } = atlasArrowCurve(from, to), long = Math.hypot(x2 - x1, y2 - y1) || 1;
    let best: readonly [number, number] = [0, 0], least = Infinity;
    for (const beside of [0, 0.7, -0.7, 1.6, -1.6]) for (const t of [0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65, 0.3, 0.7, 0.25, 0.75, 0.8, 0.2]) {
      const u = 1 - t, x = u * u * x1 + 2 * u * t * mx + t * t * x2 - (y2 - y1) / long * beside * h, y = u * u * y1 + 2 * u * t * my + t * t * y2 + (x2 - x1) / long * beside * h, box = { x: x - w / 2, y: y - h / 2, w, h };
      let cost = Math.abs(t - 0.5) * 100 + (Math.abs(beside) > 1 ? 80 : beside ? 30 : 0);
      for (const other of [...taken, ...done]) cost += atlasOverlap(box, other, 2);
      for (const site of sites) cost += atlasOverlap(box, atlasAround(site.at, 9 * grow), 2) * 3;
      if (cost < least - 1e-6) { least = cost; best = [x, y]; }
    }
    done.push({ x: best[0] - w / 2, y: best[1] - h / 2, w, h });
    return best;
  });
}

type AtlasRing = readonly (readonly [number, number])[];
const atlasRingsOf = new Map<AtlasRegionId, readonly AtlasRing[]>();
/** The coast and the borders of a region as closed lines of points. */
function atlasRings(region: AtlasRegionId): readonly AtlasRing[] {
  let rings = atlasRingsOf.get(region);
  if (!rings) atlasRingsOf.set(region, rings = ATLAS_OUTLINES[region].d.split('M').slice(1).map(ring => ring.replace('Z', '').split('L').map((at): readonly [number, number] => { const [x, y] = at.trim().split(' ').map(Number); return [x!, y!]; })));
  return rings;
}
/** How much of a line lies in a box, as a length. */
function atlasLineIn(box: AtlasBox, [x1, y1]: readonly [number, number], [x2, y2]: readonly [number, number]): number {
  let from = 0, to = 1;
  for (const [step, room] of [[x1 - x2, x1 - box.x], [x2 - x1, box.x + box.w - x1], [y1 - y2, y1 - box.y], [y2 - y1, box.y + box.h - y1]] as const) {
    if (step === 0) { if (room < 0) return 0; } else if (step < 0) from = Math.max(from, room / step); else to = Math.min(to, room / step);
  }
  return from < to ? (to - from) * Math.hypot(x2 - x1, y2 - y1) : 0;
}
/** How much of a region's coast and borders runs through a box, in map units. */
export const atlasShoreIn = (region: AtlasRegionId, box: AtlasBox): number => atlasRings(region).reduce((sum, ring) => ring.reduce((all, at, i) => all + atlasLineIn(box, at, ring[(i + 1) % ring.length]!), sum), 0);
/** Whether a place lies in a region. */
export const atlasInRegion = (region: AtlasRegionId, [x, y]: readonly [number, number]): boolean => atlasRings(region).reduce((inside, ring) => ring.reduce((now, [x1, y1], i) => { const [x2, y2] = ring[(i + 1) % ring.length]!; return (y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1 ? !now : now; }, inside), false);

/** Where the sea below a small region has room for its words: the upper edge of the line. */
const ATLAS_SEA_BELOW: Partial<Record<AtlasRegionId, number>> = { VIC: 798 };
/** Where the words of a layer go: under the letters of their region, or beside or above them when a marker, a site, the coast, a border or the edge of the picture is in the way, or in the sea below. Gives the middle of the line the text stands on. */
export function atlasWordSpots(words: readonly { readonly id: AtlasRegionId; readonly text: string; /** The box around the letters and the line they stand on. */ readonly label: AtlasBox; readonly line: number; /** The letters stand below their region, not in it: nothing goes above them. */ readonly below?: boolean }[], size: number, taken: readonly AtlasBox[], sites: readonly AtlasSitePoint[], grow: number, clear: AtlasBox): readonly (readonly [number, number])[] {
  const done: AtlasBox[] = [];
  return words.map(({ id, text, label, line, below = false }, own) => {
    const w = text.length * size * 0.58, h = size * 0.86, middle = label.x + label.w / 2, gap = size * 0.4, under = line + size + 5, over = label.y - 4, aside = w * 0.4;
    const places: readonly (readonly [number, number])[] = [[middle, under], [label.x + label.w + w / 2 + gap, line], [label.x - w / 2 - gap, line], [middle, over], [middle - aside, under], [middle + aside, under], [middle - aside, over], [middle + aside, over]], sea = ATLAS_SEA_BELOW[id];
    let best = places[0]!, least = Infinity;
    [...(below ? places.slice(0, 3) : places), ...(sea === undefined ? [] : [[middle, sea + h * 0.9] as const])].forEach(([x, y], i) => {
      const box = { x: x - w / 2, y: y - h * 0.9, w, h };
      let cost = i === 0 ? 0 : 60 + i * 15;
      cost += atlasShoreIn(id, box) * 6 + (below || i === places.length || atlasInRegion(id, [x, y - h / 2]) ? 0 : 200);
      for (const other of [...taken, ...done, ...words.filter((_, k) => k !== own).map(one => one.label)]) cost += atlasOverlap(box, other, 2) * 4;
      for (const site of sites) cost += atlasOverlap(box, atlasAround(site.at, 8 * grow), 2) * 3;
      cost += Math.max(0, atlasOutside(box, clear) - 4) * 200;
      if (cost < least - 1e-6) { least = cost; best = [x, y]; }
    });
    done.push({ x: best[0] - w / 2, y: best[1] - h * 0.9, w, h });
    return best;
  });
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
      for (const other of sites) if (other.key !== site.key) cost += atlasOverlap(box, atlasAround(other.at, 11 * step), 2) * 3;
      for (const tag of done) cost += atlasOverlap(box, tag, 3) * 5;
      for (const v of visitors) cost += atlasOverlap(box, v) * 5;
      for (const l of labels) cost += atlasOverlap(box, l) * 1.2;
      cost += atlasOutside(box, clear) * 200;
      if (cost < least - 1e-6) { least = cost; best = box; }
    });
    done.push({ ...best, key: site.key, chance: site.chance ?? 0, size });
  }
  return done;
}
