// Labels on the map: the percentage on the rival's arrow stands where it hides no site, no name and no other label.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { generator } from './sides.mjs';

const g = await game(), IDS = g.ATLAS_REGION_IDS, hit = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

test('where a line runs through a box is found for every pair of regions', () => {
  let through = 0;
  for (const from of IDS) for (const to of IDS) for (const r of IDS) {
    if (from === to || r === 'ACT') continue; const [x, y] = g.ATLAS_OUTLINES[r].label, size = r === 'TAS' || r === 'VIC' ? 26 : 32, box = { x: x - r.length * size * 0.36, y: y - size * 0.8, w: r.length * size * 0.72, h: size };
    const { x1, y1, x2, y2, mx, my } = g.atlasArrowCurve(from, to), inside = room => Array.from({ length: 1999 }, (_, n) => { const t = (n + 1) / 2000, u = 1 - t; return [u * u * x1 + 2 * u * t * mx + t * t * x2, u * u * y1 + 2 * u * t * my + t * t * y2]; }).some(([a, b]) => a > box.x - room && a < box.x + box.w + room && b > box.y - room && b < box.y + box.h + room);
    const said = g.atlasRunsThrough(from, to, box); if (said) through++; if (inside(0)) assert.ok(said, `${from} to ${to} runs through ${r}`); if (!inside(4)) assert.ok(!said, `${from} to ${to} passes ${r}`);
  }
  assert.ok(through > 20 && through < 200, `${through} lines through a name`);
});

test('wherever the two players are, an odds label covers no site, no name and no marker', t => {
  const T = g.kernelTables(false), points = T.sites.filter(s => T.regions[s.region] !== 'ACT').map((s, k) => ({ key: String(k), region: T.regions[s.region], at: g.atlasPoint(g.ATLAS_PLACES[s.name]), open: true, chance: 0.5 })), on = IDS.filter(r => r !== 'ACT');
  for (const [grow, clear, most] of [[1, g.ATLAS_CLEAR_SPACE.wide, 0], [1.35, g.ATLAS_CLEAR_SPACE.narrow, 0], [1.8, g.ATLAS_CLEAR_SPACE.narrow, 0.012]]) {
    let all = 0, over = 0; const r = 9 * grow, size = id => (id === 'TAS' || id === 'VIC' ? 26 : 32) * Math.min(1.5, grow), labels = on.map(id => { const [x, y] = g.ATLAS_OUTLINES[id].label; return { x: x - id.length * size(id) * 0.36, y: y - size(id) * 0.8, w: id.length * size(id) * 0.72, h: size(id) }; });
    for (const me of IDS) for (const foe of IDS) {
      const visitors = [{ key: 'you', region: me, me: true, tone: 'you' }, { key: 'foe', region: foe, me: false, tone: 'foe' }], bodies = visitors.map(v => { const m = g.atlasMarkerSpot(v, visitors, points, labels, grow, { x: 1026, y: 756, r: 31 * Math.min(1.45, grow) }, clear); return { x: m.x - m.r, y: m.y - m.r, w: 2 * m.r, h: 2 * m.r }; });
      assert.ok(Math.hypot(bodies[0].x + bodies[0].w / 2 - bodies[1].x - bodies[1].w / 2, bodies[0].y - bodies[1].y) > (bodies[0].w + bodies[1].w) / 2 - 4, `the markers in ${me} and ${foe} stand apart`);
      for (const [i, region] of [me, foe].entries()) if (region === 'TAS') { const { x, y, w } = bodies[i]; assert.equal(g.atlasShoreIn('TAS', { x, y, w, h: w }), 0, 'in the sea beside the island'); assert.ok(!points.some(p => hit(bodies[i], { x: p.at[0] - r, y: p.at[1] - r, w: 2 * r, h: 2 * r }) > 0)); }
      for (const selected of on) for (const tag of g.atlasLayoutTags(points.filter(p => p.region === selected), points, bodies, labels, grow, clear)) {
        all++; if (points.some(p => p.key !== tag.key && hit(tag, { x: p.at[0] - r, y: p.at[1] - r, w: 2 * r, h: 2 * r }) > r * r * 1.2) || labels.some(l => hit(tag, { ...l, y: l.y + l.h * 0.12, h: l.h * 0.7 }) > 0.12 * l.w * l.h) || bodies.some(b => hit(tag, b) > 0.2 * tag.w * tag.h)) over++;
      }
    }
    t.diagnostic(`size ${grow}: ${over} of ${all} odds labels lie on something`); assert.ok(over <= all * most, `size ${grow}: ${over} of ${all}`);
  }
});

test('the head of an arrow into Victoria stands beside its letters', () => {
  for (const from of IDS.filter(id => id !== 'VIC')) for (const letters of [26, 39]) {
    const { x2, y2 } = g.atlasArrowCurve(from, 'VIC'), [x, y] = g.ATLAS_OUTLINES.VIC.label; assert.ok(g.atlasInRegion('VIC', [x2, y2]), `from ${from}`);
    assert.ok(x2 < x - 3 * letters * 0.36 || x2 > x + 3 * letters * 0.36 || y2 < y - letters * 0.8 || y2 > y, `the line from ${from} ends on the letters`);
  }
});

test('the percentages on the arrows cover no site and no other label', t => {
  const T = g.kernelTables(false), points = T.sites.filter(s => T.regions[s.region] !== 'ACT').map((s, k) => ({ key: String(k), region: T.regions[s.region], at: g.atlasPoint(g.ATLAS_PLACES[s.name]), open: true, chance: 0.5 }));
  let signs = 0, dots = 0, names = 0, others = 0; const rnd = generator(4);
  for (const grow of [1, 1.35, 1.8]) for (const from of IDS) for (let n = 0; n < 12; n++) {
    const to = IDS.filter(id => id !== from).sort(() => rnd() - 0.5).slice(0, 1 + n % 3), w = 54 * grow, h = 30 * grow;
    const labels = IDS.filter(r => r !== 'ACT').map(r => { const [x, y] = g.ATLAS_OUTLINES[r].label, size = (r === 'TAS' || r === 'VIC' ? 26 : 32) * Math.min(1.5, grow); return { x: x - r.length * size * 0.36, y: y - size * 0.8, w: r.length * size * 0.72, h: size }; });
    const boxes = g.atlasArrowTags(to.map(id => ({ from, to: id })), labels, points, grow).map(([x, y]) => ({ x: x - w / 2, y: y - h / 2, w, h }));
    boxes.forEach((box, i) => {
      signs++; const r = 7 * grow;
      if (points.some(p => hit(box, { x: p.at[0] - r, y: p.at[1] - r, w: 2 * r, h: 2 * r }) > r * r * 1.2)) dots++;
      if (labels.some(l => hit(box, l) > 0.2 * l.w * l.h)) names++;
      if (boxes.some((b, j) => j > i && hit(box, b) > 0.15 * w * h)) others++;
    });
  }
  t.diagnostic(`${signs} percentages: ${dots} over a site, ${names} over a name, ${others} over each other`);
  assert.ok(dots <= signs * 0.05, `${dots} of ${signs} over a site`); assert.ok(names <= signs * 0.05); assert.ok(others <= signs * 0.03);
});
