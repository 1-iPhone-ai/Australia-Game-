// What keeps the game quick: callbacks that let old drawings go, results that stay the same object while they say the same, the rival's turn as a short scene,
// a map drawn in its size at once, and a practice match nobody sees.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { pathToFileURL } from 'node:url';
import { liveBundle } from '../../tools/live/bundle.mjs';

const dom = new JSDOM('<!doctype html><div id="root"></div>'); globalThis.window = dom.window; globalThis.document = dom.window.document;
const { React, createRoot, flushSync, __all: g } = await import(pathToFileURL(await liveBundle()).href);

test('all versions of a callback lead to the newest one, and an old one holds nothing of its drawing', async () => {
  const seen = [], root = createRoot(document.getElementById('root'));
  const Drawing = ({ dep, word, big }) => { seen.push(g.useCallback(function (tail) { return `${word}${tail ?? ''}${this?.mark ?? ''}${big ? '' : '?'}`; }, [dep])); return null; };
  const draw = (dep, word, big = [word]) => flushSync(() => root.render(React.createElement(Drawing, { dep, word, big })));
  draw(1, 'a'); draw(1, 'b'); assert.equal(seen[1], seen[0], 'nothing it depends on has changed: the same function'); assert.equal(seen[1]('!'), 'a!', 'and what it knew then, as with React');
  draw(2, 'c'); assert.notEqual(seen[2], seen[0], 'a new version is a new function, so effects run again'); assert.equal(seen[2](), 'c'); assert.equal(seen[0](), 'c', 'whoever still has the old one reaches the newest'); assert.equal(seen[2].call({ mark: '#' }, '-'), 'c-#');
  draw(NaN, 'd'); draw(NaN, 'e'); assert.equal(seen[4], seen[3], 'compared as React compares');
  setFlagsFromString('--expose-gc'); const gc = runInNewContext('gc'); let large = new Array(1e5).fill(7); const watched = new WeakRef(large); draw(3, 'f', large); large = null; for (let i = 4; i < 9; i++) draw(i, 'g');
  await new Promise(done => { setTimeout(done, 10); }); gc(); await new Promise(done => { setTimeout(done, 10); }); gc();
  assert.ok(watched.deref() === undefined, 'the old drawing is gone although its callback is still held'); assert.equal(seen.at(-4)(), 'g');
  // A match under older rules: a version stays what it was, those from before and the new ones, until a match of today's kind is on again.
  const before = seen.at(-1); g.callbacksStay(true); draw(20, 'h'); const inside = seen.at(-1); draw(20, 'i'); assert.equal(seen.at(-1), inside); draw(21, 'k'); const later = seen.at(-1);
  assert.deepEqual([before(), inside(), later()], ['g', 'h', 'k'], 'as with React'); g.callbacksStay(false); draw(22, 'l'); draw(23, 'm'); assert.deepEqual([before(), inside(), later(), seen.at(-2)(), seen.at(-1)()], ['g', 'h', 'k', 'm', 'm']); root.unmount();
});

test('two results say the same when a reader could not tell them apart', () => {
  const same = g.sameContent, made = () => ({ day: 3, list: [1, 'a', { deep: [null, NaN] }], none: undefined, computeMs: 4 });
  assert.ok(same(made(), made())); assert.ok(same(made(), { ...made(), computeMs: 9 }), 'how long it took is no part of the result'); assert.ok(same([], [])); assert.ok(same(null, null)); assert.ok(same(NaN, NaN));
  const others = [{ ...made(), day: 4 }, { ...made(), list: [1, 'a', { deep: [null, 0] }] }, { ...made(), list: [1, 'a'] }, { ...made(), more: undefined }, null, 3, [], { ...made(), list: { 0: 1, 1: 'a', 2: { deep: [null, NaN] } } }];
  for (const other of others) { assert.ok(!same(made(), other), JSON.stringify(other)); assert.ok(!same(other, made()), JSON.stringify(other)); }
  assert.ok(!same({ a: undefined }, { b: undefined }), 'as many names, but others'); assert.ok(!same([], {})); assert.ok(!same(0, null)); const map = new Map([[1, 2]]); assert.ok(same({ map }, { map })); assert.ok(!same({ map }, { map: new Map([[1, 2]]) }), 'only plain lists and objects are looked into');
});

test('a result that says the same stays the same object, and what rests is not worked out', () => {
  const root = createRoot(document.getElementById('root')), seen = [], calm = []; let made = 0, rested = 0;
  const Drawing = ({ dep, says, rests }) => { seen.push(g.useSteadyMemo(() => { made++; return { says }; }, [dep])); calm.push(g.useRestingMemo(rests, () => { rested++; return { says }; }, [dep])); return null; };
  const draw = (dep, says, rests = false) => flushSync(() => root.render(React.createElement(Drawing, { dep, says, rests })));
  draw(1, 'a'); draw(1, 'a'); assert.equal(made, 1, 'nothing it depends on has changed'); draw(2, 'a'); assert.equal(made, 2); assert.equal(seen[2], seen[0], 'worked out again with the same result: whoever draws it may rest'); draw(3, 'b'); assert.notEqual(seen[3], seen[0]); assert.deepEqual(seen[3], { says: 'b' });
  const before = rested; draw(4, 'c', true); draw(5, 'd', true); assert.equal(rested, before, 'while it rests nothing is worked out'); assert.deepEqual(calm.at(-1), { says: 'b' }, 'and the last result stands'); draw(5, 'd'); assert.deepEqual(calm.at(-1), { says: 'd' }, 'awake again it is worked out at once'); root.unmount();
});

test('the pauses of a turn share one budget, however many moves the rival makes', () => {
  const kinds = ['challenge', 'travel', 'back', 'invest', 'stake', 'sell', 'buy', 'craft', 'work', 'borrow', 'repay', 'extra', null];
  const turn = moves => { const scene = new g.TurnScene(), waits = [scene.pause('schedule')]; for (const move of moves) { waits.push(scene.pause('think')); if (move) scene.hear(move); waits.push(scene.pause('settle')); } waits.push(scene.pause('finalize')); return waits; }, sum = list => list.reduce((a, b) => a + b, 0);
  for (let n = 0; n <= 60; n++) for (const shift of [0, 1, 5]) { const waits = turn(Array.from({ length: n }, (_, k) => kinds[(k * 7 + shift) % kinds.length])); assert.ok(sum(waits) <= g.TURN_SCENE.whole && waits.every(ms => ms >= 0 && Number.isInteger(ms)), `${n} moves: ${sum(waits)} ms`); }
  assert.ok(sum(turn(['challenge', 'challenge', 'travel'])) >= 1800, 'an ordinary turn can be followed'); const mixed = turn(['sell', 'challenge']); assert.ok(mixed[2] < mixed[4], 'a sale goes by quickly, an attempt is shown'); assert.ok(turn([null])[2] > 500, 'what was not heard is something to see');
  const scene = new g.TurnScene(); turn(kinds); scene.pause('schedule'); for (let k = 0; k < 9; k++) scene.pause('settle'); scene.pause('schedule'); assert.equal(scene.pause('settle'), g.TURN_SCENE.move, 'every turn begins with the whole budget');
});

test('a pause follows the pace, and the match has settled before the rival goes on', async () => {
  assert.deepEqual(['normal', 'fast', 'instant'].map(pace => g.turnScenePaced(800, pace)), [800, 280, 0]);
  for (const [pace, wanted] of [['normal', ['sleep 800', 'settle']], ['fast', ['sleep 280', 'settle']], ['instant', ['settle']]]) { const did = []; await g.turnSceneWait(800, { pace: () => pace, sleep: async ms => { did.push(`sleep ${ms}`); }, settle: async () => { did.push('settle'); } }); assert.deepEqual(did, wanted, pace); }
});

test('the size of the map is known before it is drawn, by the numbers the styles have', () => {
  const size = (width, height) => g.atlasSizeIn(width, height);
  assert.deepEqual(size(1360, 900), { narrow: false, column: false, scale: Math.round(Math.min((1360 - 388) / 1346, 900 / 1080) * 100) / 100 }); assert.equal(size(1000, 700).scale, Math.round(Math.min((1000 - 346) / 1346, 700 / 1080) * 100) / 100);
  assert.deepEqual(size(390, 844), { narrow: true, column: true, scale: Math.round(Math.min(390 / 1100, Math.min(390 / 1.08, 844 * 0.62) / 1000) * 100) / 100 }); assert.equal(size(844, 390), null, 'a phone on its side is measured');
  assert.equal(size(979, 800).narrow, true); assert.equal(size(980, 800).narrow, false); assert.equal(size(1360, 300).scale, Math.round(560 / 1080 * 100) / 100, 'the page is at least 560 px high');
});

test('the practice match runs to its end under both rule sets, the country through all its systems, and nothing real is touched', () => {
  const streams = () => JSON.stringify(g.globalRngRegistry.exportStreamStates()), before = streams(), settings = JSON.stringify(g.DEFAULT_GAME_SETTINGS);
  for (const contested of [false, true]) { let steps = 0; for (const _ of g.warmUpMatch(contested, g.DEFAULT_GAME_SETTINGS)) steps++; assert.ok(steps > 80 && steps < 400, `${steps} steps`); }
  assert.equal(streams(), before, 'no real dice were thrown'); assert.equal(JSON.stringify(g.DEFAULT_GAME_SETTINGS), settings);
  const codes = ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'], lr = { turn: 1, fogOfWar: false, projects: [], contracts: [], standing: {}, prices: { Wool: 110 }, basePrices: { Wool: 100 }, crises: [], nationalStability: null, ownerNames: {}, ownerTeams: {}, windows: [], winRegionsTarget: null,
    regions: codes.map(code => ({ code, name: code, controller: null, deposits: {}, devTier: 0, devProgress: 0, investedCapital: 0, adjacent: [], resources: ['Wool'], stability: null })) };
  const country = { regions: lr, factions: { turn: 1, fogOfWar: false, lr, regions: g.initializeLivingRegions(lr), actors: [{ id: 'player', name: 'You', teamId: null, isHuman: true }], contributions: {}, contractIssuers: {} }, gameState: { day: 1 }, settings: { ...g.DEFAULT_GAME_SETTINGS }, player: { id: 'player', money: 1000, loans: [] } }, text = JSON.stringify(country);
  let steps = 0; for (const _ of g.warmUpWorld(country)) steps++; assert.equal(steps, 12, 'all systems of the country, each in a step of its own'); assert.equal(JSON.stringify(country), text, 'the country itself is untouched'); assert.equal(streams(), before);
  assert.equal(typeof g.warmUpInIdle('match', () => g.warmUpMatches(g.DEFAULT_GAME_SETTINGS)), 'function'); // a page without a size: nothing happens
});
