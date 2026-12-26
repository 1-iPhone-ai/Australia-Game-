// What the map can show beside its three filters, the way of the plan, where the rival came from, and buying goods on the map:
// all of it is read from the match and changes nothing, and what it says is what the rulebook then does.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { newRules, position } from './scenes.mjs';
import { generator } from './sides.mjs';

const g = await game(), T = g.kernelTables(false), IDS = g.ATLAS_REGION_IDS, LAYERS = g.ATLAS_EXTRA_LAYERS.map(([key]) => key), KINDS = ['classic', 'apart', 'meeting'];
const places = function* (n = 24) { for (let k = 0; k < n; k++) yield position(g, { kind: KINDS[k % 3], day: 2 + (k * 7) % 26, who: k % 4, foe: (k + 1 + (k >> 2) % 3) % 4, n: k, goal: ['money', 'challenges', 'regions', 'netWorth'][k % 4], spent: k % 3, alone: k % 9 === 8 }); };
const hit = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

test('every layer of the menu shades every region by what the rulebook says, and changes nothing', t => {
  let shades = new Set(), events = 0;
  for (const scene of places()) {
    const { s } = scene, before = g.kernelPrint(s), draws = JSON.stringify(scene.registry), { bet } = g.atlasStakes(s, null), plain = g.atlasMapView(scene), views = Object.fromEntries(LAYERS.map(layer => [layer, g.atlasMapView(scene, layer)]));
    assert.equal(g.kernelPrint(s), before); assert.equal(JSON.stringify(scene.registry), draws, 'no dice are used');
    assert.equal(plain.legend, undefined, 'the three filters need no explanation');
    for (const layer of LAYERS) {
      const view = views[layer]; assert.ok(view.legend.title !== '' && /[.]$/.test(view.legend.text), view.legend.text);
      assert.deepEqual(view.sites, plain.sites); assert.deepEqual(view.arrows, plain.arrows); assert.deepEqual(view.regions.map(r => [r.id, r.holder, r.rival]), plain.regions.map(r => [r.id, r.holder, r.rival]), 'only the shades and the words are other ones');
      for (const [i, region] of view.regions.entries()) {
        const r = T.regions.indexOf(region.id), words = region.worthText; assert.ok(Number.isInteger(region.worth) && region.worth >= 0 && region.worth <= 4); shades.add(`${layer} ${region.worth}`);
        assert.doesNotMatch(`${words} ${region.spoken}`, /NaN|undefined|Infinity|null/); assert.equal(region.id, plain.regions[i].id);
        if (layer === 'fares') { assert.equal(words, r === s.sides[0].region ? 'here' : g.kernelFare(s, 0, r) > 0 ? g.atlasCash(g.kernelFare(s, 0, r)) : 'free'); }
        if (layer === 'odds') { const open = T.sitesIn[r].filter(site => !s.sides[0].closed[site]), best = Math.max(0, ...open.map(site => g.atlasOffer(s, site, bet).chance)); assert.equal(words, open.length === 0 ? '' : g.atlasPercent(best)); }
        if (layer === 'goods') { const c = g.kernelCopy(s); c.sides[0].region = r; let all = 0; c.sides[0].goods.forEach((units, good) => { if (units >= 1) all += g.atlasSum(g.kernelSale(c, 0, good, Math.floor(units))); }); assert.equal(words, all < 1 ? '' : g.atlasCash(all)); }
        if (layer === 'events' && !s.over) { const now = s.events.some(e => e.region === r); if (now) events++; assert.equal(words === 'now', now); assert.equal(region.worth === 4, now); if (now) assert.match(region.spoken, /until (tonight|the end of day \d+)/); }
      }
      // A region that is worth more is never lighter.
      if (layer === 'fares') { const fare = id => (T.regions.indexOf(id) === s.sides[0].region ? 0 : g.kernelFare(s, 0, T.regions.indexOf(id))); for (const a of view.regions) for (const b of view.regions) if (fare(a.id) < fare(b.id)) assert.ok(a.worth >= b.worth); }
    }
  }
  assert.ok(events > 5, `${events} regions with an event were met`); for (const layer of LAYERS) assert.ok([...shades].filter(one => one.startsWith(layer)).length >= 2, `${layer} tells regions apart`);
  t.diagnostic([...shades].sort().join(', '));
});

test('the way of the plan leads where the plan travels, and the dotted line shows the rival\'s last trip', () => {
  let ways = 0, trails = 0;
  for (const scene of places()) {
    const { s } = scene, plan = g.atlasPlanView(scene), trips = plan.steps.filter(step => /^Travel to /.test(step.title)).map(step => step.title.replace(/^Travel to /, '')), map = g.atlasMapView(scene);
    if (trips.length === 0) assert.equal(plan.route, undefined); else {
      ways++; assert.equal(plan.route[0], T.regions[s.sides[0].region], 'it begins where the player stands'); assert.ok(plan.route.length <= 5);
      trips.slice(0, plan.route.length - 1).forEach((name, i) => assert.equal(name, g.ATLAS_REGION_NAMES[plan.route[i + 1]]));
    }
    const last = scene.past.moves.filter(m => m.out.seat === 1 && m.out.move.t === 'travel').at(-1);
    if (scene.rival === '' || !last || s.over || last.out.move.to !== s.sides[1].region) assert.equal(map.trail, undefined); else { // a decision may have carried it somewhere else since
      trails++; assert.equal(map.trail.to, T.regions[s.sides[1].region]); assert.notEqual(map.trail.from, map.trail.to);
      assert.match(map.regions.find(r => r.id === map.trail.to).spoken, new RegExp(`it came from ${g.ATLAS_REGION_NAMES[map.trail.from].replace(/[()]/g, '\\$&')}`));
    }
  }
  assert.ok(ways >= 10, `${ways} plans with a trip`); assert.ok(trails >= 15, `${trails} trips of the rival`);
});

test('the words of a layer stand where no marker, no site, no coast and no border runs over them, and inside the picture', t => {
  const points = T.sites.filter(s => T.regions[s.region] !== 'ACT').map((s, k) => ({ key: String(k), region: T.regions[s.region], at: g.atlasPoint(g.ATLAS_PLACES[s.name]), open: true, chance: 0.5 })), names = IDS.filter(r => r !== 'ACT');
  const wide = { x: -74, y: -96, w: 1346, h: 1080 }, tall = { x: -20, y: -46, w: 1100, h: 1000 }; let all = 0, covered = 0, out = 0, crossed = 0;
  for (const [grow, clear, seen] of [[1, g.ATLAS_CLEAR_SPACE.wide, wide], [1.35, g.ATLAS_CLEAR_SPACE.narrow, tall], [1.8, g.ATLAS_CLEAR_SPACE.narrow, tall]]) for (const text of ['+0.9', '$1,240']) for (const me of names) for (const foe of names) {
    const size = 21 * Math.min(1.8, grow), visitors = [{ key: 'you', region: me, me: true, tone: 'you' }, { key: 'foe', region: foe, me: false, tone: 'foe' }];
    const labels = names.map(r => { const [x, y] = g.ATLAS_OUTLINES[r].label, letters = (r === 'TAS' || r === 'VIC' ? 26 : 32) * Math.min(1.5, grow); return { x: x - r.length * letters * 0.36, y: y - letters * 0.8, w: r.length * letters * 0.72, h: letters }; });
    const bodies = visitors.map(v => { const m = g.atlasMarkerSpot(v, visitors, points, labels, grow, { x: 1026, y: 756, r: 31 }, clear); return { x: m.x - m.r, y: m.y - m.r, w: 2 * m.r, h: 2 * m.r }; });
    const spots = g.atlasWordSpots(names.map((r, i) => ({ id: r, text, label: labels[i], line: g.ATLAS_OUTLINES[r].label[1], below: r === 'TAS' })), size, bodies, points, grow, clear);
    const tas = names.indexOf('TAS'); assert.ok(spots[tas][1] >= g.ATLAS_OUTLINES.TAS.label[1], 'the words for Tasmania stay in the sea');
    for (const [i, [x, y]] of spots.entries()) {
      const w = text.length * size * 0.56, box = { x: x - w / 2, y: y - size * 0.78, w, h: size * 0.86 }; all++;
      if (bodies.some(b => hit(box, b) > 0.12 * w * size)) covered++; if (g.atlasShoreIn(names[i], box) > size / 3) crossed++;
      if (!['TAS', 'VIC'].includes(names[i]) && grow < 1.8) assert.ok(g.atlasInRegion(names[i], [x, y - size * 0.35]), `the words for ${names[i]} stand in it`);
      if (box.x < seen.x || box.y < seen.y || box.x + box.w > seen.x + seen.w || box.y + box.h > seen.y + seen.h) out++;
    }
  }
  t.diagnostic(`${all} words: ${covered} under a marker, ${crossed} over a coast or a border, ${out} outside the picture`);
  assert.ok(covered <= all * 0.02, `${covered} of ${all} under a marker`); assert.ok(crossed <= all * 0.04, `${crossed} of ${all} over a coast or a border`); assert.equal(out, 0);
});

test('buying goods: the button is the move, and it costs and brings what the window says', () => {
  const rnd = generator(3); let bought = 0, asked = 0;
  for (const scene of places(16)) {
    const { s, wait } = scene; if (s.over) continue;
    const market = { s, wait, wanted: [] }, goods = g.marketGoods(s); assert.ok(goods.length >= 21); assert.ok(goods.every(good => !T.crafted[good]));
    for (let k = 0; k < 5; k++) {
      const draft = k === 0 ? { good: null, units: null } : { good: goods[Math.floor(rnd() * goods.length)], units: 1 + Math.floor(rnd() * 60) }, choice = g.marketChoice(market, draft), before = g.kernelPrint(s), page = g.pageOfMarket(market, draft), [button] = page.actions, [move] = g.atlasMoves(s, button.key);
      assert.equal(g.kernelPrint(s), before, 'looking changes nothing'); assert.deepEqual(move, { t: 'buy', good: choice.good, units: choice.units }); assert.ok(choice.units <= Math.max(1, g.marketRoom(s)), 'never more than fits');
      assert.doesNotMatch(JSON.stringify(page), /NaN|undefined|Infinity|null/); asked++;
      const c = g.kernelCopy(s), cash = c.sides[0].cash, out = g.kernelPlay(c, 0, move, () => 0.5);
      assert.equal(out.ok, button.blocked === undefined, `${button.title}: ${button.blocked} ${out.why ?? ''}`);
      if (!out.ok) continue;
      bought++; assert.match(button.title, new RegExp(`for \\${g.atlasCash(cash - c.sides[0].cash)}$`));
      const again = g.atlasSum(g.kernelSale(c, 0, move.good, move.units)), told = page.parts[1].blocks[0].rows.find(row => row.key === 'again');
      if (Math.floor(s.sides[0].goods[move.good]) === 0) assert.ok(told.text.startsWith(`${g.atlasCash(again)} here`), `${told.text} against ${again}`);
    }
  }
  assert.ok(bought >= 30, `${bought} of ${asked} purchases could be made`);
});

test('a contract that runs and lacks goods stands first in the market', () => {
  const { s } = position(g, { kind: 'apart', day: 5, n: 2 }), coal = T.goodOf.Coal, market = { s, wait: '', wanted: [{ good: coal, units: 4, title: 'Bowen Basin Export Consignment' }] }, page = g.pageOfMarket(market, { good: null, units: null });
  assert.match(page.actions[0].title, /^Buy 4 Coal for \$/); assert.match(page.parts[1].blocks[0].rows.find(row => row.key === 'asks').text, /^4 for “Bowen Basin Export Consignment”\.$/);
  assert.match(g.pageOfMarket({ ...market, wait: 'Wait for your turn' }, { good: null, units: null }).actions[0].blocked, /Wait for your turn/);
});
