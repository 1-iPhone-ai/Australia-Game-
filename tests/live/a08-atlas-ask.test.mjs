// Questions in the player's own words, typed into the running game: on the Atlas, in the search and on the old
// Intelligence tab. Asking changes nothing; a move is played only by its button, and exactly as the button says.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { agree, atlas, click, matchNow, startOnAtlas, tidy, toMenu } from './atlas.mjs';
import { ask } from './ask.mjs';

const t = await boot({});
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const entries = () => t.L().gameStateLiveRef.current.journal.entries;
const adviser = () => click(t, [...atlas.root().querySelectorAll('[role=tab]')][1]);
/** Types into a field the way React hears it. */
const fill = (field, text) => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(field, text); t.m.flushSync(() => field.dispatchEvent(new window.Event('input', { bubbles: true }))); };
async function type(text) {
  const field = atlas.root().querySelector('.atlas-ask input'); assert.ok(field, 'the adviser has a field to ask in');
  fill(field, text); await t.act(() => { field.form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true })); }, 8);
  assert.equal(field.value, '', 'the field is empty for the next question');
  return answer();
}
const answer = () => { const box = atlas.root().querySelector('.atlas-answer'); return { asked: tidy(box.querySelector('.atlas-asked')?.textContent), title: tidy(box.querySelector('h4')?.textContent), text: tidy(box.textContent), moves: [...box.querySelectorAll('button[data-move]')], next: [...box.querySelectorAll('[aria-label="Ask next"] button')] }; };

test('on the Atlas: questions, follow-ups and the button that plays the move', async () => {
  await toMenu(t); await startOnAtlas(t, { who: 0, seed: 58 }); await adviser();
  const before = matchNow(t), first = await type('what shud i do');
  assert.equal(first.asked, 'what shud i do'); assert.equal(first.title, atlas.title(), 'the answer names the move the adviser recommends');
  assert.equal(first.moves.length, 2, 'that move and the runner-up'); const second = first.moves[1].dataset.move;
  await click(t, first.next.find(b => b.textContent === 'Why?')); assert.match(answer().title, /^Because .* is worth most now\.$/);
  const ready = await type('ok do the second one');
  assert.match(ready.title, /^Ready: /); assert.deepEqual(ready.moves.map(b => b.dataset.move), [second], 'the second move of the first answer, with its own button');
  for (const text of ['am i winning', 'where did my money go', 'should i go to tasmnia', 'what if i put everything in victoria', 'which plan is best', 'how do i recover', 'what will the rival do next', 'sell everything', 'end the day', 'play for me']) assert.ok((await type(text)).title.length > 5, text);
  assert.deepEqual(matchNow(t), before, 'asking has changed nothing, not even "sell everything"');

  await type('what should i do'); await click(t, answer().moves[0]); await agree(t);
  assert.notDeepEqual(matchNow(t), before, 'the button plays'); assert.equal(answer().title, '', 'and the answer to the old position is gone');
  assert.equal(entries().length, 1); assert.deepEqual(t.errors, []);
});

test('a question that is really about a setting leads to the search, and the search leads questions to the adviser', async () => {
  const lost = await type('blorp zork fnord'); assert.equal(lost.title, 'I am not sure what you mean.');
  await click(t, lost.moves[0], 30); const field = () => document.querySelector('[data-testid="v110-find-input"]');
  assert.ok(field(), 'the search opens'); assert.equal(field().value, 'blorp zork fnord', 'with the same words');
  fill(field(), 'how far behind am i?'); await t.settle(20);
  const row = [...document.querySelectorAll('[data-testid^="v110-find-result-"]')].find(r => /Ask the game/.test(r.textContent)); assert.ok(row, 'the search offers to ask');
  await click(t, row, 60); await t.settle(20);
  assert.equal(field(), null, 'the search closes'); assert.equal(atlas.tab(), 'Adviser'); assert.equal(answer().asked, 'how far behind am i?'); assert.match(answer().text, /[Ww]in chance/);
  assert.deepEqual(t.errors, []);
});

test('while the rival plays, questions are answered and nothing can be played', async () => {
  await t.act(l => l.handleEndTurn({ skipConfirm: true }), 1); await t.waitFor(() => !t.myTurn(), 2000);
  const said = await type('what should i do'); assert.match(said.title, /playing/); assert.deepEqual(said.moves.filter(b => !b.disabled), []);
  assert.match((await type('am i winning')).text, /[Ww]in chance/);
  await t.waitFor(() => t.myTurn()); await t.settle(); assert.deepEqual(t.errors, []);
});

test('the old Intelligence tab gives the same answers, and its buttons play the same moves', async () => {
  await toMenu(t); await t.act(l => l.updateUiState({ selectedCharacter: 0 })); await t.start({ seed: 58, settings: { atlasPlayScreen: false } });
  assert.equal(atlas.root(), null, 'this is the old page');
  const said = await ask(t, 'what shud i do'), s = t.L().kernelGame.look(), best = t.g.atlasBest(s, t.g.atlasStakes(s, null).bet), key = t.g.atlasKey(best);
  assert.ok(said.text.includes(tidy(t.g.atlasTitle(s, best))), said.text.slice(0, 200)); assert.ok(said.buttons.includes('Why?'), said.buttons.join(' | '));
  const before = matchNow(t); await t.press(/^Why\?$/, { scope: said.card }); await t.settle(20);
  const why = document.querySelector('#v9-intel-ask article'); assert.match(tidy(why.textContent), /Because .* is worth most now\./); assert.deepEqual(matchNow(t), before);
  const again = await ask(t, 'what should i do now'), go = t.buttons(/./, again.card).find(b => tidy(b.textContent).startsWith(t.g.atlasMoveOf(s, best, '').title)); assert.ok(go, again.buttons.join(' | '));
  await click(t, go, 20); await agree(t);
  const made = entries(); assert.equal(made.length, 1); assert.equal(t.g.atlasKey(made[0][3]), key, 'the move on the button');
  assert.deepEqual(t.errors, []);
});
