// Long answers, a little at a time: what takes long is worked out once for a position, an answer that has had its time goes on later
// where it stopped, and nothing else is ever interrupted. That it is the same answer is checked for every question of the ask tests (asking.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';
import { asking } from './asking.mjs';

const g = await game(), { ask, about } = asking(g);
const SCENES = [['meeting', 'regions', 3], ['meeting', 'money', 12], ['apart', 'money', 9], ['apart', 'regions', 18], ['meeting', 'challenges', 6]].map(([kind, goal, day], i) => position(g, { kind, goal, day, who: i % 4, spent: 2, n: 820 + i, level: 'expert' }));
/** What is worked out for one answer: every forecast by its position and way to play. */
function worked(scene, text) {
  const names = [], count = (s, style, anew) => { names.push(`${g.mindNameOf(s)} ${JSON.stringify(style)} ${anew}`); return scene.foresee(s, style, anew); }, thoughts = new g.Thoughts(count), own = { ...scene, foresee: thoughts.foresee, long: thoughts.long };
  g.askAnswer(own, g.askUnderstand(text, about(scene).names, null), about(scene).best);
  return names;
}

test('a question about hope weighs each way to play once, and it comes in many small pieces', () => {
  for (const x of SCENES) for (const text of ['Is it lost?', 'Is the match decided already?', 'Is it still doable? How?', 'How can I recover?', 'Can I still win?']) {
    const names = worked(x, text); assert.equal(new Set(names).size, names.length, `"${text}": no forecast is worked out twice`); assert.ok(names.length <= 8, `"${text}": ${names.length} forecasts`);
    const { goes } = ask(x, text); assert.ok(goes >= 3 && goes <= 60, `"${text}": ${goes} pieces`); // here every piece takes a go of its own: a forecast, or one step of a plan
  }
});

test('a go ends before the next long piece of work, never in the middle of one, and every go gets further', () => {
  let now = 0; const done = [], thoughts = new g.Thoughts(() => assert.fail('no forecast is asked for'), () => now), work = name => thoughts.long(name, () => { done.push(name); now += 15; return name; });
  const answer = () => ['one', 'two', 'three', 'four'].map(work).join(' ');
  assert.equal(thoughts.go(answer), null, 'two pieces of 15 milliseconds, and the time is over'); assert.deepEqual(done, ['one', 'two']);
  assert.deepEqual(thoughts.go(answer), { said: 'one two three four' }, 'the rest'); assert.deepEqual(done, ['one', 'two', 'three', 'four'], 'nothing twice');
  now += 1000; assert.deepEqual(thoughts.go(answer), { said: 'one two three four' }, 'and now it is there at once');
  // A piece that is longer than a go is done all the same.
  const slow = new g.Thoughts(() => null, () => now), long = name => slow.long(name, () => { now += 500; return name; }); let goes = 0, came = null; while (!came) { came = slow.go(() => long('a') + long('b') + long('c')); goes++; }
  assert.deepEqual([came.said, goes], ['abc', 3]);
});

test('who does not ask in goes is never interrupted, and a fault stays a fault', () => {
  let now = 0; const thoughts = new g.Thoughts(() => { now += 1000; return { now }; }, () => now), { s } = SCENES[0];
  for (let k = 0; k < 5; k++) assert.equal(thoughts.long(`piece ${k}`, () => { now += 1000; return k; }), k);
  assert.throws(() => thoughts.go(() => { throw new Error('a fault'); }), /a fault/); assert.equal(thoughts.foresee(s), thoughts.foresee(s), 'the same position has the same forecast');
  assert.throws(() => thoughts.long('broken', () => { throw new Error('half done'); }), /half done/); assert.equal(thoughts.long('broken', () => 'whole'), 'whole', 'nothing is kept of what was not finished');
});

test('a long match that is read a little at a time is the same as one that is read in one go', () => {
  const plain = x => ({ aim: x.aim, said: x.said, claim: x.claim, trips: x.memory.trips });
  for (const [i, [kind, goal, day]] of [['meeting', 'regions', 24], ['meeting', 'money', 20], ['meeting', 'challenges', 17], ['apart', 'regions', 14], ['apart', 'challenges', 22], ['apart', 'money', 25], ['classic', 'money', 12]].entries()) {
    const x = position(g, { kind, goal, day, who: i % 4, spent: 2, n: 840 + i, level: 'hard' }), journal = x.journal(), text = `${kind}, ${goal}`; if (x.s.over) continue;
    const read = enough => { const habits = new g.MindHabits(), notes = new g.MindNotes('hard'), past = new g.KernelChronicle(habits, notes); let goes = 0; do { past.follow(journal, null, enough); goes++; } while (!past.whole); return { habits, notes, past, goes }; };
    let n = 0; const once = read(), others = [read(() => true), read(() => ++n % 7 === 0)]; assert.equal(once.goes, 1); assert.ok(others[0].goes > 50 && others[1].goes > 7 && others[1].goes < others[0].goes, `${text}: ${others.map(o => o.goes)} goes`);
    for (const { habits, notes, past } of others) {
      assert.deepEqual([past.values, past.moves, past.dawn], [once.past.values, once.past.moves, once.past.dawn], text); assert.deepEqual(plain(notes), plain(once.notes), text);
      assert.deepEqual([habits.days, habits.quality, habits.follows], [once.habits.days, once.habits.quality, once.habits.follows], text); assert.deepEqual(g.mindForecast(x.s, 'hard', habits), g.mindForecast(x.s, 'hard', once.habits), text);
    }
  }
});

test('a new morning comes before an open answer: then only what is there already is used, and nothing long is begun', () => {
  const done = [], thoughts = new g.Thoughts(() => assert.fail('no forecast is asked for')), work = name => thoughts.long(name, () => { done.push(name); return name; });
  assert.equal(thoughts.go(() => work('one'), false), null); assert.deepEqual(done, []); assert.deepEqual(thoughts.go(() => work('one')), { said: 'one' }); assert.deepEqual(thoughts.go(() => work('one'), false), { said: 'one' }, 'what is there is taken');
  assert.deepEqual(thoughts.go(() => 'nothing long in it', false), { said: 'nothing long in it' }); assert.equal(work('two'), 'two', 'and nobody else has to wait');
});

test('a position keeps the forecast of the way it was imagined', () => {
  let differ = 0;
  for (const x of SCENES) {
    const thoughts = new g.Thoughts(x.foresee), best = about(x).best; if (!best) continue;
    const onAverage = g.mindOnAverage(x.s, best), plain = g.kernelCopy(onAverage);
    assert.equal(g.kernelPrint(onAverage), g.kernelPrint(plain)); assert.notEqual(g.mindNameOf(onAverage), g.mindNameOf(plain), 'the same position, imagined in two ways');
    for (const s of [onAverage, plain, x.s, onAverage]) assert.deepEqual(thoughts.foresee(s), x.foresee(s));
    if (Math.abs(x.foresee(onAverage).chance - x.foresee(plain).chance) > 1e-9) differ++;
    for (const style of [undefined, { ...g.MIND_STEADY, extra: 0.8 }, { ...g.MIND_STEADY, home: x.s.sides[0].region }]) assert.deepEqual(thoughts.foresee(x.s, style), x.foresee(x.s, style));
  }
  assert.ok(differ > 0, 'and it matters: such forecasts can differ');
});
