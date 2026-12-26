// What the map can show, on the mounted game: a layer changes the colours of the regions and nothing in the match, the plan's trips
// stand on the map while the plan is open, goods are bought for the price on the button, and the keys lead to their places.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { agree, atlas, click, matchNow, replayAgrees, startOnAtlas, tidy, toMenu } from './atlas.mjs';

const t = await boot({}), g = t.g, T = g.kernelTables(false);
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
const root = () => atlas.root(), now = () => t.L().kernelGame.look(), money = () => t.L().playerRef.current.money, ui = () => t.L().atlasDesk.read().ui, strip = () => root().querySelector('.atlas-strip');
const colours = () => Object.fromEntries([...root().querySelectorAll('[data-place]')].map(place => [place.dataset.place, place.querySelector('.atlas-fill').style.fill])), body = () => tidy(root().querySelector('.atlas-body')?.textContent), win = () => document.querySelector('.atlas-window');
const key = async code => { t.m.flushSync(() => window.dispatchEvent(new window.KeyboardEvent('keydown', { key: code, bubbles: true, cancelable: true }))); await t.settle(20); };
const openMenu = async entry => { await click(t, strip().querySelector('.atlas-menu'), 6); await click(t, document.querySelector(`.atlas-menu-card [data-move="menu:${entry}"]`), 20); };
const cash = {};
async function day() { for (let n = 0; n < 24 && !t.over(); n++) { const go = root()?.querySelector('.atlas-dock .atlas-go:enabled'); if (!go) break; await click(t, go, 6); await agree(t); await t.settle(2); } assert.ok(await t.endDay()); cash[t.L().gameState.day] = [money(), t.L().aiPlayerRef.current.money]; }

test('layers, route, market and keys in a match against a rival', async () => {
  await toMenu(t); await startOnAtlas(t, { who: 2, seed: 71, mode: 'ai', difficulty: 'medium' }); cash[1] = [money(), t.L().aiPlayerRef.current.money];
  await day(); await day(); await click(t, root().querySelector('[data-place="WA"]')); const before = matchNow(t), clock = t.L().gameState.day, seen = [JSON.stringify(colours())], messages = t.messages.length;

  // Every layer has colours of its own, says what they mean, keeps the open region and leaves the match alone.
  for (const [layer, title] of g.ATLAS_EXTRA_LAYERS) {
    await openMenu('layers'); const rows = [...document.querySelectorAll('.atlas-menu-card [data-move]')].map(b => b.dataset.move); assert.deepEqual(rows, g.ATLAS_EXTRA_LAYERS.map(([one]) => `layer:${one}`)); await click(t, document.querySelector(`.atlas-menu-card [data-move="layer:${layer}"]`), 20);
    assert.equal(ui().layer, layer); assert.equal(ui().region, 'WA'); assert.equal(ui().tab, 'region'); assert.equal(document.querySelector('.atlas-menu-card'), null);
    const legend = tidy(strip().querySelector('.atlas-legend').textContent); assert.ok(legend.startsWith(`${title}. `), legend); assert.equal(strip().querySelectorAll('[aria-pressed=true]').length, 0);
    const colour = colours(), view = g.atlasLayerView(now(), layer, g.atlasStakes(now(), null).bet); seen.push(JSON.stringify(colour));
    for (const a of T.regions) for (const b of T.regions) assert.equal(colour[a] === colour[b], view.shades[T.regions.indexOf(a)] === view.shades[T.regions.indexOf(b)], `${layer}: ${a} and ${b}`);
    for (const [r, code] of T.regions.entries()) if (view.words[r] !== '') { assert.ok([...root().querySelectorAll('svg text')].some(text => text.textContent === view.words[r]), `${layer}: ${view.words[r]}`); assert.ok(root().querySelector(`[data-place="${code}"]`).getAttribute('aria-label').includes(view.spoken[r]) ); }
    assert.deepEqual(matchNow(t), before, `${layer} changes nothing`);
  }
  assert.equal(t.L().gameState.day, clock); assert.equal(t.messages.length, messages, 'nothing is announced'); assert.ok(new Set(seen).size >= 4, 'layers look different');
  await click(t, strip().querySelector('.atlas-legend button')); assert.equal(ui().layer, 'hold'); assert.equal(tidy(strip().querySelector('.atlas-legend').textContent), ''); assert.equal(JSON.stringify(colours()), seen[0], 'the first filter looks as before');

  // The trips of the plan are drawn while the plan is open, in place of the rival's arrows.
  const arrows = () => root().querySelectorAll('svg [marker-end]').length, legs = () => root().querySelectorAll('.atlas-leg').length, had = arrows();
  for (let n = 0; n < 6 && legs() === 0; n++) { await click(t, root().querySelectorAll('[role=tab]')[2]); if (legs() === 0) { await click(t, root().querySelectorAll('[role=tab]')[0]); await day(); } }
  const steps = [...root().querySelectorAll('.atlas-body li')].map(li => tidy(li.textContent)).filter(text => /Travel to /.test(text)); assert.ok(legs() >= 1 && legs() <= 4, `${legs()} trips`); assert.ok(steps.length >= 1); assert.equal(arrows(), 0);
  await click(t, root().querySelectorAll('[role=tab]')[1]); assert.equal(legs(), 0); void had; await click(t, strip().querySelectorAll('.atlas-segments button')[2]); assert.ok(arrows() >= 1); assert.equal(root().querySelectorAll('.atlas-trail').length, t.L().kernelGame.past().moves.some(m => m.out.seat === 1 && m.out.move.t === 'travel') ? 1 : 0);

  // Goods are bought for the price on the button, and the map says so.
  if (now().sides[0].used >= 3) await day();
  await openMenu('market'); assert.ok(document.querySelector('[data-testid="atlas-market"]')); const put = (field, value) => t.act(() => { Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value').set.call(field, String(value)); field.dispatchEvent(new window.Event(field.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); }, 10), good = T.goodOf.Wool;
  const held = now().sides[0].goods[good], looked = matchNow(t); await put(win().querySelector('select'), good); await put(win().querySelector('input[type=range]'), 3); assert.deepEqual(matchNow(t), looked, 'choosing buys nothing');
  const button = win().querySelector(`[data-move="buy:${good}:3"]`), price = Number(/\$([\d,]+)/.exec(button.textContent)[1].replaceAll(',', '')), purse = money(), used = now().sides[0].used; assert.ok(!button.disabled, button.title); await click(t, button, 20); await agree(t);
  assert.equal(win(), null, 'the window closes'); assert.equal(purse - money(), price); assert.equal(now().sides[0].used, used + 1); assert.equal(now().sides[0].goods[good], held + 3); assert.match(tidy(root().querySelector('.atlas-news, .atlas-lane')?.textContent), /Bought 3 × Wool/);

  // The keys: workshop, selling, level, buying.
  await click(t, root().querySelector('[data-place="TAS"]')); await key('w'); assert.equal(ui().tab, 'region'); assert.equal(ui().region, T.regions[now().sides[0].region]); assert.ok(root().querySelector('.atlas-more').open); assert.ok(root().querySelector('[data-group="workshop"]').contains(document.activeElement), 'the focus is in the workshop');
  await key('p'); assert.equal(ui().tab, 'adviser'); assert.match(body(), /You are level \d+\./); await key('r'); assert.equal(ui().tab, 'region'); for (const close of ['footer [data-move="close"]', 'header button']) { await key('m'); assert.ok(document.querySelector('[data-testid="atlas-market"]')); await click(t, win().querySelector(close), 10); assert.equal(win(), null, `closed by ${close}`); }
  await day(); replayAgrees(t, cash); assert.deepEqual(t.errors, []);
});

test('at the end of a match the map is back at who holds it', async () => {
  await click(t, strip().querySelector('.atlas-menu')); await click(t, document.querySelector('.atlas-menu-card [data-move="menu:layers"]'), 20); await click(t, document.querySelector('.atlas-menu-card [data-move="layer:odds"]'), 20); assert.equal(ui().layer, 'odds');
  for (let n = 0; n < 32 && !t.over(); n++) await day(); assert.ok(t.over()); await t.settle(60); assert.equal(ui().layer, 'hold'); assert.equal(root().querySelector('.atlas-legend p'), null); assert.deepEqual(t.errors, []);
});
