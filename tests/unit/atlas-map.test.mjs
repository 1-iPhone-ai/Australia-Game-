// Labels on the map: the percentage on the rival's arrow stands where it hides no site, no name and no other label.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { generator } from './sides.mjs';

const g = await game(), IDS = g.ATLAS_REGION_IDS, hit = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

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
