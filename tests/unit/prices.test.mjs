// Every button that makes a move says what the press takes: on itself, in the row it ends or in the sentence beside it. An attempt names the stake as well as the prize.
// The one exception is the gold button of the action bar: it keeps the words of the approved concept ("54% to win $1,418"), and the stake stands on the adviser's tab and in the site's row.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';
import { asking } from './asking.mjs';

const g = await game(), { about, FREE } = asking(g), GOALS = ['money', 'netWorth', 'challenges', 'regions'], clean = text => String(text ?? '').replace(/\u2060/g, '');
/** The money the moves behind a button take or put at risk; null for a button that takes none, or makes no move of the match. */
function takes(s, key) {
  if (FREE.test(key)) return null; const moves = g.atlasMoves(s, key); if (!moves || moves.length !== 1) return null;
  const [move] = moves, cost = move.t === 'challenge' && g.atlasOdds(s, move)[0] >= 1 ? 0 : g.kernelMoveCost(s, 0, move); return cost > 0 ? g.atlasCash(cost) : null;
}
const says = (text, sum) => new RegExp(`\\${sum}(?!\\d|,\\d)`).test(clean(text));
const count = {};
/** Holds one button against the words beside it. */
function hold(s, place, move, beside) {
  if (!move || move.blocked !== undefined) return; const sum = takes(s, move.key); if (sum === null) return;
  const kind = g.atlasMoves(s, move.key)[0].t; count[kind] = (count[kind] ?? 0) + 1;
  assert.ok(says(`${beside} ${move.title} ${move.spoken === undefined ? move.detail ?? '' : ''}`, sum), `${place}: "${clean(move.title)}" takes ${sum}, and nothing beside it says so: ${clean(beside).slice(0, 200)}`);
  if (kind === 'challenge') assert.match(clean(`${beside} ${move.detail ?? ''}`), /\d+%/, `${place}: "${clean(move.title)}" names no odds`);
}
function holdAll(s, place, title, blocks) {
  blocks.forEach((block, i) => {
    if (block.kind === 'moves') for (const move of block.rows) hold(s, place, move, [title, ...[blocks[i - 1], blocks[i + 1]].map(one => (one?.kind === 'text' ? one.text : ''))].join(' '));
    if (block.kind === 'facts' || block.kind === 'plans') for (const row of block.rows) hold(s, place, row.move, `${row.label} ${row.text ?? ''} ${row.note ?? ''}`);
  });
}

test('what must be made up each day is rounded up, and left out where it is less than one point or region', () => {
  const pace = (goal, behind, days) => clean(g.askPace({ rules: { goal } }, behind, days, 'Scientist'));
  assert.equal(pace('money', 665, 28), ': that is $30 a day more than Scientist makes'); assert.equal(pace('money', 28000, 28), ': that is $1,000 a day more than Scientist makes');
  assert.equal(pace('challenges', 1, 27), ''); assert.equal(pace('challenges', 30, 20), ': that is 2 points a day more than Scientist makes'); assert.equal(pace('regions', 2, 17), '');
});

for (const kind of ['apart', 'meeting']) test(`${kind === 'apart' ? 'Classic' : 'contested'}: plan, adviser, regions and answers name what a press takes`, t => {
  for (const [i, goal] of GOALS.entries()) for (const [k, day] of [3, 12].entries()) {
    const who = (i + k) % 4, x = position(g, { kind, goal, who, foe: (who + 1 + k) % 4, day, n: 900 + 8 * i + k, spent: k, assets: k === 1 && kind === 'apart' }), { s } = x, { best, names } = about(x), scene = { ...x, ui: { tab: 'region', layer: 'holder', question: null, region: 'QLD' } }, at = `${goal}, day ${day}`;
    const plan = g.atlasPlanView(scene, best), adviser = g.atlasAdviserView(scene, best); holdAll(s, `${at}, plan`, plan.title, plan.blocks);
    hold(s, `${at}, adviser`, adviser.move, `${adviser.title} ${adviser.reason}`); holdAll(s, `${at}, decision`, adviser.title, adviser.today ?? []);
    for (const { key } of adviser.questions) { const { answer } = g.atlasAdviserView({ ...scene, ui: { ...scene.ui, tab: 'adviser', question: key } }, best); if (answer) holdAll(s, `${at}, ${key}`, answer.title, answer.blocks); }
    for (const region of g.ATLAS_REGION_IDS) {
      const view = g.atlasRegionView({ ...scene, ui: { ...scene.ui, region } });
      for (const site of view.sites) hold(s, `${at}, ${region}`, site.move, `${Math.round(100 * (site.chance ?? 0))}% win ${site.win}, lose ${site.lose}`);
      for (const move of view.moves) hold(s, `${at}, ${region}`, move, ''); for (const group of view.more) for (const row of [...group.rows, ...(group.rest?.rows ?? [])]) hold(s, `${at}, ${region}, ${group.title}`, row.move, `${row.label} ${row.text ?? ''}`);
    }
    // Every topic is asked on one of the two days.
    const table = { s, scene: x, bet: g.atlasStakes(s, null).bet, best, alone: false, own: false, foe: x.rival, offered: [], old: false };
    for (const [n, [topic]] of g.ASK_CARDS.entries()) { if (n % 2 !== k) continue; const q = g.askStandsFor(table, topic, g.ASK_NO_REQUEST); if (q === null) continue; const said = g.askAnswer(x, g.askUnderstand(q, names, null), best, []); holdAll(s, `${at}, "${q}"`, said.title, said.blocks); }
  }
  for (const what of ['challenge', 'travel', kind === 'apart' ? 'stake' : 'back']) assert.ok(count[what] >= 30, `${what}: ${count[what] ?? 0} buttons`);
  t.diagnostic(Object.entries(count).map(([what, n]) => `${what} ${n}`).join(', '));
});
