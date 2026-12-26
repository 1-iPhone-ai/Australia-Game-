// Matches under rules the older settings page allows but hardly anybody plays: no action limit, one action, ten actions, no extra
// actions, free stakes, four days, sixty days. Every screen, answer and question before a move still says real numbers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';
import { asking } from './asking.mjs';

const real = await game(), GOALS = ['money', 'netWorth', 'challenges', 'regions'], BAD = /NaN|undefined|Infinity|\[object|null/;
const UNUSUAL = { 'no action limit': { limited: false }, 'one action': { actions: [1, 1] }, 'ten actions': { actions: [10, 10] }, 'no extra actions': { extraAllowed: false }, 'free stakes': { stakeCap: null }, 'four days': { totalDays: 5 }, 'sixty days': { totalDays: 61 } };
/** The game whose new matches have these rules. */
const under = odd => { const kernelRules = change => real.kernelRules({ ...change, ...odd }); return new Proxy({}, { get: (_, key) => (key === 'kernelRules' ? kernelRules : real[key]) }); };
function* words(x) { if (x === null || typeof x !== 'object') yield x; else for (const v of Object.values(x)) yield* words(v); }

test('a decision that raises an ability leads to a real win chance, also without an action limit', () => {
  const g = under(UNUSUAL['no action limit']); let looked = 0;
  for (const [i, goal] of GOALS.entries()) for (const day of [3, 5, 10]) {
    const { s, ahead, foresee } = position(g, { kind: 'meeting', goal, who: (i + day) % 4, foe: (i + day + 1) % 4, day, n: 1 + i, spent: 0 }); if (!g.atlasAsked(s)) continue;
    const said = g.atlasAnswers({ s, ahead, foresee }), chances = [said.none, ...said.options].filter(Boolean).map(({ chance }) => chance); looked += chances.length;
    assert.ok(chances.every(chance => chance >= 0 && chance <= 1), `${goal}, day ${day}: ${chances.join(', ')}`);
    assert.ok(g.mindOptions(s, 0).every(worth => worth === null || Number.isFinite(worth)), `${goal}, day ${day}`);
  }
  assert.ok(looked >= 12, `${looked} chances`);
});

for (const [name, odd] of Object.entries(UNUSUAL)) test(`${name}: every screen, answer and question before a move says real numbers`, () => {
  const g = under(odd), last = (odd.totalDays ?? 30) - 1; let read = 0, asked = 0, checked = 0;
  for (const [i, kind] of ['apart', 'meeting'].entries()) for (const day of [2, last]) {
    const at = 2 * i + (day === last ? 1 : 0), x = position(g, { kind, goal: GOALS[(at + name.length) % 4], day, who: at, foe: (at + 1) % 4, n: 60 + at, spent: 1, loans: i }), { s } = x, { about, texts } = asking(g), { best } = about(x);
    const scene = { ...x, ui: { tab: 'region', layer: 'holder', question: null, region: 'QLD' } }, views = [g.atlasSummary(scene), g.atlasMapView(scene), g.atlasDockView(scene, best), g.atlasPlanView(scene, best), g.atlasAdviserView(scene, best), ...g.ATLAS_REGION_IDS.map(region => g.atlasRegionView({ ...scene, ui: { ...scene.ui, region } }))];
    for (const view of views) for (const value of words(view)) { read++; if (typeof value === 'number') assert.ok(Number.isFinite(value), `${kind}, day ${day}: ${value}`); else if (typeof value === 'string') assert.doesNotMatch(value, BAD, `${kind}, day ${day}`); }
    const table = { s, scene: x, bet: g.atlasStakes(s, null).bet, best, alone: false, own: false, foe: x.rival, offered: [], old: false };
    for (const [k, [topic]] of g.ASK_CARDS.entries()) {
      if (k % 8 !== at) continue; const q = g.askStandsFor(table, topic, g.ASK_NO_REQUEST); if (q === null) continue; asked++;
      for (const line of texts(g.askAnswer(x, g.askUnderstand(q, about(x).names, null), best, []))) assert.doesNotMatch(line, BAD, `${kind}, day ${day}, "${q}"`);
    }
    const here = s.sides[0].region, more = g.guardMore(s, null, []), moves = [{ t: 'work' }, { t: 'borrow' }, { t: 'extra' }, ...s.rules.tables.regions.map((_, to) => ({ t: 'travel', to })), ...s.rules.tables.sitesIn[here].map(site => ({ t: 'challenge', site, stake: Math.floor(s.sides[0].cash / 10) * 10 }))].filter(move => g.kernelRefusal(s, 0, move) === null);
    for (const found of [g.mindGuardEvening(s, more), ...moves.map(move => g.mindGuard(s, [move], more))]) { checked++; for (const one of found) { const { title, text } = g.guardSays(s, one); assert.doesNotMatch(`${title} ${text}`, BAD, `${kind}, day ${day}`); } }
  }
  assert.ok(read > 3000 && asked > 60 && checked > 10, `${read} words, ${asked} answers, ${checked} moves`);
});
