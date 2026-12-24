// The very first launch: the game opens on the map, the first site is at most three presses away, one idea a day is learned by doing it,
// and nothing waits for a "Next". The match outlives its page, the lessons with it; they can be ended, and the match can be left and played again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agree, atlas, click, matchNow, tidy } from './atlas.mjs';
import { inPage, openPage, playPage } from './page.mjs';

const at = selector => document.querySelector(selector), menuRow = key => at(`.atlas-menu-card [data-move="menu:${key}"]`), line = () => tidy(at('.atlas-lesson')?.textContent), ring = () => at('.atlas-frame')?.dataset.point ?? '';
const menu = async (t, key) => { await click(t, at('.atlas-strip .atlas-menu'), 20); assert.ok(menuRow(key), `the menu has ${key}`); await click(t, menuRow(key), 40); };
const lessons = t => t.L().gameState.firstLessons, tab = (t, n) => click(t, atlas.root().querySelectorAll('[role=tab]')[n], 12);
/** Ends the day as it is: whoever follows the action bar finds out about trips and sales alone, and is not taught them any more. */
const restOfDay = async t => {
  const day = t.L().gameState.day; assert.ok(await t.endDay(60000), `day ${day} ends`); await click(t, at('.atlas-brief button'), 12);
};

const pages = {
  async first(t) {
    const told = [], presses = [];
    await t.waitFor(() => t.L().gameState.gameMode === 'game' && t.myTurn(), 20000); await t.settle(20);
    assert.ok(atlas.root(), 'the first thing on the screen is the map with a running match'); assert.equal(document.querySelectorAll('[role=dialog],[role=alertdialog]').length, 0, 'and nothing stands in front of it');
    const start = { you: t.L().player.character.name, level: t.L().gameState.aiDifficulty, day: t.L().gameState.day, controls: document.querySelectorAll('.atlas-frame :is(button,input,select,summary):not([disabled])').length };
    // Day 1: a site. The line says what to do, the ring is on the button.
    assert.match(line(), /^Most money after 29 days wins/); assert.equal(ring(), 'try'); assert.match(line(), /First goal: \$6,000 by day 7/);
    const next = () => atlas.root().querySelector('.atlas-site button[data-move^="try:"]:enabled');
    while (!lessons(t).done.includes('try')) { assert.ok(presses.length < 3, `no site after ${presses.length} presses`); const ask = at('[data-testid="atlas-question"] [data-move="confirm"]'), press = ask ?? next(); presses.push(tidy(press.textContent)); await click(t, press, 30); }
    assert.equal(matchNow(t).journal, 1, 'the site was tried'); assert.doesNotMatch(line(), /Every site is a bet/, 'the idea is learned, its line is gone'); told.push('try'); await restOfDay(t);
    // The other ideas, each on its day, each learned by doing what the line says.
    const learn = {
      rival: () => click(t, [...at('[aria-label="Map shows"]').querySelectorAll('button')][2], 20),
      go: async () => { const here = t.L().player.currentRegion, to = [...atlas.root().querySelectorAll('[data-place]')].map(p => p.dataset.place).find(p => p !== here && p !== 'TAS'); await click(t, at(`[data-place="${to}"]`), 20); await click(t, atlas.root().querySelector('.atlas-body button[data-move^="travel:"]:enabled'), 30); await agree(t); },
      sell: async () => { await tab(t, 0); await click(t, atlas.root().querySelector('.atlas-moves button[data-move="sell:all"]:enabled'), 20); await agree(t); },
      ask: async () => { await tab(t, 1); await click(t, atlas.root().querySelector('.atlas-questions button'), 20); }, plan: () => tab(t, 2)
    };
    for (let day = 2; day <= 4; day++) {
      const idea = lessons(t).taught.at(-1); assert.equal(lessons(t).day, day, `day ${day} has an idea of its own`); assert.ok(!lessons(t).done.includes(idea)); assert.equal(ring(), idea, `the ring is on what "${line()}" is about`); assert.equal(at('.atlas-lesson button'), null, 'the line has no button');
      await learn[idea](); assert.ok(lessons(t).done.includes(idea), `"${idea}" is learned by doing it`); told.push(idea); if (day < 4) await restOfDay(t);
    }
    return { start, presses, told, lessons: lessons(t), day: t.L().gameState.day, line: line(), errors: t.errors, moves: matchNow(t).journal };
  },
  /** The tab was closed in the middle of day 4. */
  async again(t, was) {
    const page = at('[data-testid="atlas-setup"]'); assert.ok(page, 'the next visit begins on the start page'); assert.match(tidy(page.textContent), /Day 4 is waiting/);
    await click(t, page.querySelector('[data-move=resume]'), 30); await t.waitFor(() => t.L().gameState.gameMode === 'game' && t.myTurn(), 20000); await t.settle(20);
    assert.deepEqual(lessons(t), was.lessons, 'the lessons are where they were'); assert.equal(line(), was.line); assert.equal(matchNow(t).journal, was.moves);
    await restOfDay(t); assert.equal(lessons(t).day, 5, 'and go on the next day'); assert.notEqual(ring(), '');
    // They can be ended. The match goes on without them.
    await menu(t, 'lessons'); assert.equal(lessons(t).over, true); assert.equal(at('.atlas-lesson'), null); await restOfDay(t); assert.equal(at('.atlas-lesson'), null); await click(t, at('.atlas-strip .atlas-menu'), 20); assert.equal(menuRow('lessons'), null, 'the menu has nothing left to end');
    // Leaving keeps the match; the next one asks before it takes its place.
    await click(t, menuRow('leave'), 40); const leave = at('[data-testid="atlas-question"], [data-testid^="atlas-"][role=dialog], .atlas-window'); assert.ok(leave, 'leaving asks first'); await click(t, leave.querySelector('[data-move="save"], [data-move="keep"], [data-move="confirm"], footer button'), 40); await t.waitFor(() => t.L().gameState.gameMode === 'menu', 4000); await t.settle(30);
    assert.match(tidy(at('[data-testid="atlas-setup"]').textContent), /Day 6 is waiting/);
    await click(t, at('.atlas-setup .atlas-menu'), 20); await click(t, menuRow('first'), 40); assert.ok(t.L().confirmationDialog?.isOpen, 'a waiting match is not replaced without a question'); await agree(t);
    await t.waitFor(() => t.L().gameState.gameMode === 'game' && t.myTurn(), 20000); await t.settle(20); assert.equal(t.L().gameState.day, 1); assert.deepEqual(lessons(t).done, [], 'the first match can be played again from the start'); assert.equal(ring(), 'try');
    return { errors: t.errors };
  }
};

if (inPage) await playPage(pages);
else test('a new player is in a match at once, learns by playing, and finds it all again on the next visit', async () => {
  const first = await openPage(import.meta.url, 'first', { atlas: true, clock: 'virtual' }), { start, presses, told, errors } = first.result;
  assert.equal(start.you, 'Tourist'); assert.equal(start.level, 'easy'); assert.equal(start.day, 1); assert.ok(presses.length <= 3, `the first site took ${presses.join(', ')}`);
  assert.deepEqual(told, ['try', 'rival', 'go', 'sell'], 'every day another idea'); assert.deepEqual(errors, []);
  const again = await openPage(import.meta.url, 'again', { atlas: true, clock: 'virtual', storage: first.storage, given: first.result }); assert.deepEqual(again.result.errors, []);
});
