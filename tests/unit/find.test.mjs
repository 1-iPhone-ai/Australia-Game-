// "Find anything" on the map: every result leads to a place that exists, the usual words find the usual places, and nothing the older search knew is lost.
import assert from 'node:assert/strict';
import test from 'node:test';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';

const g = await game(), index = g.v110FindIndex();
const settings = more => ({ ...g.DEFAULT_GAME_SETTINGS, ...more });
const menu = ({ over = false, contested = false, on = {} } = {}) => {
  const none = () => {};
  return g.atlasMenuEntries({ over, contested, settings: settings(on), rivalry: !contested, contracts: on.regionalContractsEnabled === true, offers: on.negotiationMode === true, talk: none, ask: none, open: none, layers: none, find: none, oldPage: none, results: none, leave: none, toMenu: none, lessonsOff: null });
};
const scenarios = g.getUnifiedPlayableScenarios([]);
const worlds = {
  classic: { s: position(g, { kind: 'apart', day: 4, who: 1, foe: 2, n: 3 }).s, menu: menu(), scenarios, older: true },
  options: { s: position(g, { kind: 'apart', day: 4, who: 0, foe: 3, n: 5 }).s, menu: menu({ on: { investmentsEnabled: true, equipmentShopEnabled: true, sabotageEnabled: true, advancedLoansEnabled: true, regionalContractsEnabled: true, negotiationMode: true } }), scenarios, older: true },
  contested: { s: position(g, { kind: 'meeting', day: 9, who: 2, foe: 1, n: 4 }).s, menu: menu({ contested: true }), scenarios, older: false },
  start: { s: null, menu: g.setupMenuEntries({ open() {}, find() {}, first() {}, oldPage() {} }), scenarios, older: true }
};
const find = (world, words) => g.findResults(words, worlds[world], index), first = (world, words) => find(world, words)[0]?.key;

test('every place leads somewhere that exists', () => {
  for (const [name, world] of Object.entries(worlds)) {
    const places = [...g.findPlaces(world), ...g.findOlder(world, index)], rows = new Set(world.menu.map(row => row.key)); assert.ok(places.length > 600, `${name}: ${places.length}`);
    for (const spot of places) {
      const [kind, at, site] = spot.key.split(':'), why = `${name}: ${spot.key}`, t = world.s?.rules.tables;
      assert.ok(spot.title.trim() !== '' && spot.where.trim() !== '', why); assert.doesNotMatch(`${spot.title} ${spot.where}`, /undefined|NaN|\bnull\b|\[object|\p{Extended_Pictographic}/u, why);
      if (kind === 'go') { assert.ok(at in t.regionOf, why); if (site !== undefined) assert.equal(t.sites[Number(site)].region, t.regionOf[at], why); }
      else if (kind === 'menu') assert.ok(rows.has(at), why);
      else if (kind === 'set') assert.ok(g.playerSetting(spot.key.slice(4)), why);
      else if (kind === 'old') assert.ok(index.some(entry => entry.id === spot.key.slice(4)), why);
      else if (kind === 'layer') assert.ok(['hold', 'value', 'odds', 'goods', 'fares', 'events'].includes(at), why);
      else if (kind === 'tab') assert.ok(['adviser', 'plan'].includes(at), why);
      else if (kind === 'here') assert.ok(['region', 'map', 'bag', 'workshop'].includes(at), why);
      else if (kind === 'ask') { const goods = t.goods, asked = g.askUnderstand(spot.key.slice(4), g.askNamesIn(world.s, 'Explorer'), null); assert.ok(!['unknown', 'chat'].includes(asked.kind), `${why} is not understood`); if (goods.includes(spot.title)) assert.equal(asked.good, goods.indexOf(spot.title), why); }
      else if (kind === 'kind') assert.ok(at in g.SETUP_MODES, why);
      else if (kind === 'scenario') assert.ok(scenarios.some(one => one.id === at), why);
      else if (kind === 'who') assert.ok(g.CHARACTERS[Number(at)], why);
      else assert.ok(['end-day', 'page'].includes(kind), why);
    }
  }
});

test('the usual words find the usual places first', () => {
  const site = name => { const t = worlds.classic.s.rules.tables; return `go:${t.regions[t.sites[t.siteOf[name]].region]}:${t.siteOf[name]}`; };
  for (const [words, key] of [
    ['uluru', site('Visit Uluru')], ['nt', 'go:NT'], ['tasmania', 'go:TAS'], ['canberra', 'go:ACT'], ['opals', 'ask:Where can I sell Opals best?'], ['plan', 'tab:plan'], ['adviser', 'tab:adviser'], ['advisor', 'tab:adviser'],
    ['strategy planner', 'tab:plan'], ['command center', 'tab:adviser'], ['co-pilot', 'menu:copilot'], ['autopilot', 'menu:copilot'], ['text size', 'set:accessibilitySettings.textScaleMultiplier'], ['guardian', 'set:moveCheck'], ['play for me', 'ask:Play for me'], ['habits', 'ask:What do you know about me?'],
    ['sabotage', 'set:sabotageEnabled'], ['save', 'menu:save'], ['load', 'menu:save'], ['keys', 'menu:help'], ['keyboard shortcuts', 'menu:help'], ['end turn', 'end-day'], ['best odds', 'layer:odds'], ['fares', 'layer:fares'], ['notifications', 'menu:history'], ['notification history', 'menu:history'],
    ['restart', 'menu:leave'], ['sound', 'set:soundEnabled'], ['buy goods', 'menu:market'], ['how do I win', 'ask:how do I win'], ['why am I losing?', 'ask:why am I losing?']
  ]) assert.equal(first('classic', words), key, words);
  assert.equal(first('options', 'sabotage'), 'menu:sabotage'); assert.equal(first('options', 'equipment'), 'menu:shop'); assert.equal(first('options', 'negotiations'), 'menu:negotiate'); assert.equal(first('options', 'investments'), 'menu:invest');
  for (const [words, key] of [['grand tour', 'kind:tour'], ['outback siege', 'scenario:outback_siege'], ['explorer', 'who:2'], ['tutorial', 'menu:first'], ['load', 'page:load'], ['settings', 'page:settings'], ['keys', 'page:help'], ['contested', 'set:contestedRules']]) assert.equal(first('start', words), key, words);
});

test('nothing the older search knew is lost, and a place stands once', () => {
  const gone = new Set(['Header and status bar', 'Bring back the quick actions bar', 'Result screen']); // parts of the old play page itself, and a screen that comes with the end of a match
  for (const name of ['classic', 'contested']) for (const entry of index) {
    if (entry.kind === 'feature' || gone.has(entry.title)) continue;
    const words = entry.title.replace(/[^\p{L}\p{N} ]+/gu, ' ').trim(), rows = find(name, words).filter(row => !row.title.startsWith('Ask: '));
    assert.ok(rows.length > 0, `${name}: nothing for "${words}" (${entry.id})`); assert.equal(new Set(rows.map(row => row.key)).size, rows.length, words);
  }
  // What only the old page has says so and cannot be pressed; what stands on its own can.
  const older = find('classic', 'crisis management').find(row => row.key === 'old:screen:crisis_management_modal'); assert.match(older.blocked, /old play page/); assert.match(find('contested', 'crisis management').find(row => row.key === older.key).blocked, /Not part of a contested match/); assert.equal(find('classic', 'replay studio').find(row => row.key === 'old:screen:replay_viewer').blocked, undefined);
  assert.match(find('classic', 'allow action overrides')[0].where, /Earlier "Allow action overrides"/); assert.match(find('start', 'strategy planner').find(row => row.key === 'old:screen:strategy_planner').blocked, /^In a match\./);
});

test('an empty field offers the usual places, and the status counts them', () => {
  for (const name of Object.keys(worlds)) { const rows = find(name, ' '); assert.ok(rows.length >= 6 && rows.length <= 14, `${name}: ${rows.length}`); assert.ok(rows.every(row => !row.blocked)); assert.equal(g.findStatus(rows, ''), `${rows.length} places. Type to search.`); }
  assert.equal(g.findStatus(find('classic', 'uluru'), 'uluru'), '1 result.'); assert.equal(g.findStatus(find('start', 'xyzzy'), 'xyzzy'), 'Nothing goes by that name.'); assert.equal(g.findStatus(find('classic', 'xyzzy'), 'xyzzy'), 'No place goes by that name. The Adviser can answer it.');
  assert.ok(find('classic', 'a').length <= 25);
});
