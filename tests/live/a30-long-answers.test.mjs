// A question that weighs several ways to play is answered a little at a time, so that the page never stands still: first a line says
// that the answer is coming, then it is there, the same as in one go. After a move the old answer stays until the new one has come.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { agree, atlas, click, matchNow, startOnAtlas, tidy, toMenu } from './atlas.mjs';

const t = await boot({});
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

/** On this clock every look at it costs time, so that every forecast has a go of its own. `slowly(0)` = it stands still again while something is worked out. */
const clock = performance.now; let passed = 0, pace = 0; performance.now = () => clock() + (passed += pace); const slowly = by => { pace = by; };
const box = () => atlas.root().querySelector('.atlas-answer'), said = () => ({ busy: box().getAttribute('aria-busy') === 'true', asked: tidy(box().querySelector('.atlas-asked')?.textContent), title: tidy(box().querySelector('h4')?.textContent), text: tidy(box().textContent), buttons: box().querySelectorAll('button').length });
/** Sends a question and lets no time pass. */
const send = text => { const field = atlas.root().querySelector('.atlas-ask input'); Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(field, text); t.m.flushSync(() => field.form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }))); };
/** Everything that stands in the answer box while something is done, change by change. */
async function watch(what) { const seen = [], eyes = new window.MutationObserver(() => { seen.push(said()); }); eyes.observe(atlas.root(), { attributes: true, childList: true, characterData: true, subtree: true }); await what(); for (let k = 0; k < 40 && said().busy; k++) await t.settle(1); await t.settle(20); eyes.disconnect(); return seen; }

const QUESTIONS = ['Is it lost?', 'Which character is best?', 'Is the match decided already?'];
const tab = n => click(t, [...atlas.root().querySelectorAll('[role=tab]')][n]);
const begin = async () => { slowly(0); await toMenu(t); await startOnAtlas(t, { who: 1, seed: 71, contested: true }); await tab(1); };

test('a long answer comes a little at a time, and it is the answer it would be in one go', async () => {
  const whole = new Map(); await begin();
  for (const text of QUESTIONS) { send(text); whole.set(text, said()); assert.equal(said().busy, false, `"${text}": on a clock that stands still the answer is there at once`); }
  await begin(); const before = matchNow(t); // the same match again: nothing has been thought about it yet
  for (const text of QUESTIONS.slice(0, 2)) {
    slowly(500); const seen = await watch(() => { send(text); assert.equal(said().busy, true, `"${text}": more than one go`); }); slowly(0);
    assert.deepEqual(seen.at(-1), whole.get(text), `"${text}": the same answer`);
    for (const x of seen.filter(y => y.busy)) assert.deepEqual([x.asked, x.title, x.buttons], [text, 'One moment…', 0], 'the question stands there, and that its answer is coming: nothing half finished is ever shown');
  }
  slowly(500); send(QUESTIONS[2]); assert.deepEqual(said(), whole.get(QUESTIONS[2]), 'it weighs the same ways to play as the first one, so there is nothing left to work out'); slowly(0);
  assert.deepEqual(matchNow(t), before, 'and thinking changes nothing'); assert.deepEqual(t.errors, []);
});

test('when the day ends under an open answer, the old one stays until the new one has come', async () => {
  await begin(); send('Is it lost?'); const old = said(); assert.equal(old.busy, false);
  slowly(500); const seen = await watch(async () => { await t.act(l => l.handleEndTurn({ skipConfirm: true }), 1); await t.waitFor(() => t.myTurn()); }); slowly(0);
  assert.ok(seen.some(x => x.busy), 'it took more than one go'); assert.ok(seen.every(x => x.title !== 'One moment…' && x.asked === 'Is it lost?'), 'no gap where an answer stood');
  const now = said(); send('Is it lost?'); assert.deepEqual(said(), now, 'and in the morning it is the answer of the new day'); assert.notEqual(now.text, old.text); assert.deepEqual(t.errors, []);
});

test('whoever looks elsewhere meanwhile leaves nothing behind', async () => {
  await begin(); slowly(500); send('Is the match decided already?'); assert.equal(said().busy, true); await tab(2); assert.equal(atlas.tab(), 'Plan');
  await t.settle(30); await watch(() => tab(1)); slowly(0); assert.equal(said().busy, false); assert.equal(said().asked, 'Is the match decided already?'); assert.notEqual(said().title, 'One moment…');
  assert.deepEqual(t.errors, []);
});
