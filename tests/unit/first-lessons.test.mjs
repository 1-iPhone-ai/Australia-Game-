// The first match of a new player: one idea a day, nothing waits, and the first goal.
import assert from 'node:assert/strict';
import test from 'node:test';
import { liveBundle } from '../../tools/live/bundle.mjs';
import { installDom } from '../../tools/live/dom.mjs';
import { pathToFileURL } from 'node:url';

installDom({});
const { __all: g } = await import(pathToFileURL(await liveBundle({})).href);
const ui = change => ({ region: 'NSW', tab: 'region', layer: 'hold', question: null, ...change });
const begin = (change = {}) => { const s = g.kernelNewMatch('Tourist', 'Scientist', g.kernelRules({ version: g.V120_RULES_VERSION, ...change }), ['NSW', 'QLD'], {}); s.day = 1; return s; };
const move = (t, seat = 0) => ({ day: 1, out: { seat, move: { t } } });
const LESSONS = g.FIRST_LESSONS;

test('one idea a day, in order, and the next one comes although this one was passed over', () => {
  const s = begin(); let state = g.firstLessonsBegin(); const shown = [];
  for (let day = 1; day <= 7; day++) {
    s.day = day; if (day === 3) s.sides[0].goods[0] = 2; // something to sell
    state = g.firstLessonsAfter(state, [], s);
    assert.equal(g.firstLessonsAfter(state, [], s), state, 'nothing new: the same object, so nothing is stored again');
    const now = g.firstLessonNow(state, s, 'Scientist', ''); shown.push(now.point ?? now.title); assert.ok(now.text.length > 20);
  }
  assert.deepEqual(shown, [...LESSONS, 'Autumn begins tomorrow']);
  s.day = 8; state = g.firstLessonsAfter(state, [], s); assert.equal(state.over, false); assert.match(g.firstLessonNow(state, s, 'Scientist', '').title, /first week is over/);
  s.day = 9; state = g.firstLessonsAfter(state, [], s); assert.equal(state.over, true); assert.equal(g.firstLessonNow(state, s, 'Scientist', ''), null);
  assert.equal(g.firstLessonsAfter(state, ['ask'], s), state, 'what is over stays as it was');
});

test('what the player found out alone is not taught, and what was passed over comes round again', () => {
  const s = begin(); let state = g.firstLessonsAfter(g.firstLessonsBegin(), [], s);
  assert.equal(g.firstLessonNow(state, s, 'Scientist', '').point, 'try');
  state = g.firstLessonsAfter(state, ['try', 'go'], s); // tried a site and travelled on the first day
  assert.deepEqual(Object.keys(g.firstLessonNow(state, s, 'Scientist', '')), ['goal'], 'the idea of the day is learned: only the goal stays');
  const seen = []; for (let day = 2; day <= 6; day++) { s.day = day; state = g.firstLessonsAfter(state, [], s); seen.push(g.firstLessonNow(state, s, 'Scientist', '').point); }
  assert.deepEqual(seen, ['rival', 'ask', 'plan', 'rival', 'ask'], 'nothing to sell, already travelled');
});

test('an idea that needs something comes as soon as it is there', () => {
  const s = begin(); let state = g.firstLessonsAfter(g.firstLessonsBegin(), ['try', 'rival', 'go', 'ask', 'plan'], s);
  s.day = 4; assert.equal(g.firstLessonsAfter(state, [], s), state); assert.equal(g.firstLessonNow(state, s, 'Scientist', '').point, undefined);
  s.sides[0].goods[3] = 1; state = g.firstLessonsAfter(state, [], s); assert.equal(g.firstLessonNow(state, s, 'Scientist', '').point, 'sell');
  assert.equal(g.firstLessonNow(g.firstLessonsAfter(state, ['sell'], s), s, 'Scientist', '').point, undefined);
});

test('the lessons learn from the moves of the match and from what is open', () => {
  const seen = (moves, open) => g.firstLessonsSeen({ moves }, ui(open));
  assert.deepEqual(seen([], {}), []);
  assert.deepEqual(seen([move('challenge'), move('travel'), move('sell')], {}), ['try', 'go', 'sell']);
  assert.deepEqual(seen([move('challenge', 1), move('travel', 1)], {}), [], 'the moves of the rival are not the player\'s');
  assert.deepEqual(seen([], { layer: 'rival' }), ['rival']); assert.deepEqual(seen([], { tab: 'adviser', question: 'foe' }), ['rival', 'ask']);
  assert.deepEqual(seen([], { tab: 'plan' }), ['plan']); assert.deepEqual(seen([], { tab: 'adviser' }), []);
});

test('the first goal: reached in the first week or not at all, and only where cash decides', () => {
  const s = begin(); let state = g.firstLessonsAfter(g.firstLessonsBegin(), [], s);
  assert.match(g.firstLessonNow(state, s, 'Scientist', '').goal.text, /^First goal: \$6,000 by day 7$/);
  s.day = 5; s.sides[0].cash = 6100; state = g.firstLessonsAfter(state, [], s); assert.equal(state.reached, 5);
  s.sides[0].cash = 900; s.day = 6; state = g.firstLessonsAfter(state, [], s); assert.equal(g.firstLessonNow(state, s, 'Scientist', '').goal.share, 1, 'a goal that was reached stays reached');
  s.day = 8; assert.match(g.firstLessonNow(state, s, 'Scientist', '').text, /reached the first goal on day 5.* 22 days left to finish ahead of Scientist/);
  const late = begin(); late.day = 8; late.sides[0].cash = 7000; const missed = g.firstLessonsAfter(g.firstLessonsBegin(), [], late);
  assert.equal(missed.reached, null); assert.match(g.firstLessonNow(missed, late, 'Scientist', '').text, /The first goal was \$6,000; you have \$7,000\./);
  const points = begin({ goal: 'challenges', ties: ['challenges', 'money'] }); state = g.firstLessonsAfter(g.firstLessonsBegin(), [], points);
  assert.equal(g.firstLessonNow(state, points, 'Scientist', '').goal, undefined); assert.match(g.firstLessonNow(state, points, 'Scientist', '').title, /^Most challenge points after 29 days wins$/);
});

test('the first evening says how a day ends, and only then', () => {
  const s = begin(); let state = g.firstLessonsAfter(g.firstLessonsBegin(), [], s);
  s.sides[0].used = 3; assert.equal(g.firstLessonNow(state, s, 'Scientist', '').point, 'try', 'the idea of the day comes first');
  s.sides[0].used = 1; state = g.firstLessonsAfter(state, ['try'], s); assert.equal(g.firstLessonNow(state, s, 'Scientist', '').point, undefined);
  s.sides[0].used = 3; assert.equal(g.kernelActionsLeft(s, 0), 0); const evening = g.firstLessonNow(state, s, 'Scientist', '');
  assert.equal(evening.point, 'end'); assert.match(evening.text, /Scientist plays next/); assert.equal(g.firstLessonNow(state, s, 'Scientist', 'Scientist is playing').point, undefined);
  s.sides[0].retry = { site: 4, stake: 500 }; assert.equal(g.firstLessonNow(state, s, 'Scientist', '').point, undefined, 'a free second try is open'); s.sides[0].retry = null;
});

test('a save keeps the lessons, and anything else in their place is dropped', () => {
  const kept = { version: 1, done: ['try', 'go'], taught: ['try', 'rival'], day: 2, reached: null, over: false };
  assert.deepEqual(g.firstLessonsClean(JSON.parse(JSON.stringify(kept))), kept);
  for (const other of [null, undefined, 3, 'x', [], { version: 2 }, { active: true }]) assert.equal(g.firstLessonsClean(other), undefined);
  assert.deepEqual(g.firstLessonsClean({ version: 1, done: ['fly', 'try'], taught: 'try', day: -3, reached: 'soon', over: 1 }), { version: 1, done: ['try'], taught: [], day: 0, reached: null, over: false });
});
