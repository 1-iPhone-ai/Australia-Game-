// A finished match is read once more: on which day it turned, what the player's own way cost, and the mornings from which it can be played on.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';

const g = await game(), plain = text => text.replace(/[\u2060\u00a0]/g, m => (m === '\u00a0' ? ' ' : ''));
const read = (scene, level = scene.level) => { const reading = new g.EndingReading(scene.journal(), level); let steps = 0; for (const _ of reading.read()) steps++; return { told: reading.told, steps }; };
const ended = (scene, more = {}) => ({ ...scene, aim: null, extras: null, deals: null, ending: { reading: false, told: null, kept: [], from: null, ...more } });
const adviser = (scene, question = null) => g.atlasAdviserView({ ...scene, ui: { ...scene.ui, question } });
const texts = value => (typeof value === 'string' ? [plain(value)] : value && typeof value === 'object' ? Object.values(value).flatMap(texts) : []);

test('the day on which it turned is the largest step on the winner’s way up', () => {
  const turn = (chances, won) => { const { at, behind, quiet } = g.endingTurn(chances, won); return [at, behind, quiet]; };
  assert.deepEqual(turn([0.5, 0.4, 0.3, 0.55, 0.7, 0.9], true), [2, true, false], 'from the lowest morning on');
  assert.deepEqual(turn([0.5, 0.3, 0.8, 0.2, 0.35, 0.6, 0.65], true), [4, true, false], 'the way up that lasted, not the one that was lost again');
  assert.deepEqual(turn([0.5, 0.6, 0.7, 0.45, 0.1], false), [2, true, false], 'a match that was lost is read from the other side, and what came after the winner was the favourite for good is no turn any more');
  assert.deepEqual(turn([0.5, 0.4, 0.3, 0.2, 0.15], true), [4, true, false], 'won on the last day');
  assert.deepEqual(turn([0.6, 0.55, 0.8, 0.9], true), [1, false, false], 'never really behind: the largest step of the match');
  assert.deepEqual(turn([0.1, 0.08, 0.04, 0.03, 0.01], false), [1, false, true], 'the winner was the favourite all along');
  assert.equal(g.endingTurn([], true), null);
  // A match from the browser: 80% on one morning between 25 and 29, while the player had been ahead for good only until day 6.
  const seen = [42, 39, 34, 74, 78, 60, 31, 30, 47, 23, 46, 26, 31, 25, 80, 29, 27, 28, 28, 29, 9, 2, 22, 57, 43, 11, 16, 20, 3].map(chance => chance / 100);
  assert.deepEqual(turn(seen, false), [5, true, false], 'a single morning out of line is no turn');
});

test('advice that was followed costs nothing, and reading changes nothing', () => {
  for (const kind of ['apart', 'meeting']) for (const goal of ['money', 'regions', 'challenges']) {
    const scene = position(g, { over: true, adviser: true, spent: 0, who: goal === 'money' ? 0 : 2, goal, kind, n: 3 }), before = JSON.stringify(scene.journal()), { told, steps } = read(scene);
    assert.ok(told.done, `${kind} ${goal}: read to the end`); assert.ok(steps > 100, 'in many small steps');
    // The scene's follower takes the decisions of the regions by its plan, the adviser on the screen by its forecast, and it ends a day after 14 moves: only those may differ.
    const cut = ({ day, move }) => move === null && scene.past.moves.filter(m => m.day === day && m.out.seat === 0).length >= 14;
    assert.deepEqual(told.others.filter(choice => choice.move?.t !== 'decide' && !cut(choice)).map(choice => [choice.day, choice.move, choice.best]), [], `${kind} ${goal}`);
    assert.equal(told.own, told.same + told.others.length); assert.ok(told.own > 60, `${told.own} decisions`); assert.equal(told.piloted, 0);
    assert.equal(told.chances.length, scene.past.nights.length, 'a chance for every morning'); assert.equal(g.atlasSummary(scene).day, scene.past.nights.length, 'the day that is shown is the last one that was played, also after an early end'); assert.equal(told.hindsight.length, told.chances.length); assert.ok(told.moves.length > 0);
    assert.equal(JSON.stringify(scene.journal()), before);
    if (told.others.length > 0) continue;
    const { title, blocks } = adviser(ended(scene, { told }), 'lesson').answer;
    assert.match(title, /^Nothing, by the adviser’s own measure\.$/); assert.match(texts(blocks).join(' '), /All of your \d+ decisions were what the adviser would have done\. The rest was luck, and how \w+ played\./);
  }
});

test('the Co-Pilot’s moves are its own, not the player’s', () => {
  const scene = position(g, { over: true, adviser: true, flown: true, spent: 0, kind: 'apart', n: 4 }), { told } = read(scene);
  assert.equal(told.own, 0); assert.ok(told.piloted > 60); assert.deepEqual(told.others, []);
  assert.equal(adviser(ended(scene, { told }), 'lesson').answer.title, 'The Co-Pilot played this match.');
});

test('other choices are compared at the moment they were made, and the dearest are named', () => {
  for (const [kind, goal, n] of [['apart', 'money', 5], ['apart', 'challenges', 6], ['meeting', 'netWorth', 7], ['meeting', 'regions', 8], ['apart', 'regions', 9]]) {
    const scene = position(g, { over: true, spent: 0, who: n % 4, goal, kind, n }), { told } = read(scene), view = ended(scene, { told, kept: [1, 2, 3, 4, 5, 9, 14] }), s = scene.s;
    assert.ok(told.others.length > 0, `${kind} ${goal}: the quick player is not the adviser`);
    for (const choice of told.others) { assert.ok(Number.isFinite(choice.cost)); assert.equal(choice.before.day, choice.day); assert.ok(choice.move === null || g.kernelRefusal(choice.before, 0, choice.move) === null, 'it could be done'); assert.ok(choice.best === null || !g.atlasSameMove(choice.best, choice.move ?? choice.best) || choice.move === null, 'and it was another one'); }
    const { title, reason, others, questions, answer } = adviser(view, 'why'), said = texts(answer.blocks).join(' ');
    assert.match(title, /won the match/); assert.match(plain(reason), /^(It turned on day \d+(: your chance to win was \d+% that morning and \d+% the next)?\.|It was decided on the last day: that morning|\w+ (were|was) never really behind\. The biggest step was |\w+ (were|was) the favourite from)/);
    assert.deepEqual(questions.map(q => q.key), ['why', 'lesson']); assert.match(others[0].key, /^play-on:\d+$/); assert.ok([1, 2, 3, 4, 5, 9, 14].includes(Number(others[0].key.slice(8)))); assert.ok(Number(others[0].key.slice(8)) <= Math.max(told.turn.day, 1));
    assert.deepEqual(others.slice(1).map(move => move.key), ['day:1', 'results']);
    if (!told.turn.quiet) assert.match(said, /Day \d+, the (day it turned|biggest step)/); assert.match(said, /of your \d+ decisions were not the adviser’s/);
    const bars = answer.blocks.find(block => block.kind === 'bars'); if (goal !== 'regions') assert.equal(bars.rows.reduce((sum, row) => sum + row.value, 0), Math.round(g.kernelReasons(scene.past, s).lead), 'the bars add up to the real gap, without the estimates');
    const lesson = adviser(view, 'lesson').answer, rows = lesson.blocks.find(block => block.kind === 'facts')?.rows ?? [], costs = [...told.others].sort((a, b) => b.cost - a.cost);
    assert.ok(rows.length <= 3); rows.forEach((row, i) => { assert.equal(row.label, `Day ${costs[i].day}`); assert.equal(row.move.key, `day:${costs[i].day}`); assert.match(plain(row.text), /^You .+\. The adviser would have .+\. About .+ less\.$/); });
    assert.match(texts(lesson.blocks).join(' '), /These are estimates: what each choice was worth on average when you made it, before any dice fell\./);
    if (goal === 'regions') assert.doesNotMatch(texts(lesson).join(' '), /worth about .+ more/, 'no sum where it has not proved itself');
    for (const text of texts([reason, answer, lesson])) assert.doesNotMatch(text, /NaN|undefined|Infinity|\[object|null/, text);
  }
});

test('a match that ends level says what settled it, and a level day what would have', () => {
  const words = { money: 'more money', netWorth: 'the higher net worth', regions: 'more regions', challenges: 'more points' }, met = new Set();
  for (const kind of ['apart', 'meeting']) for (let n = 1, found = 0; n < 60 && found < 2; n++) {
    const scene = position(g, { over: true, spent: 0, who: n % 4, goal: 'regions', kind, n }), { s, rival } = scene, { reason, winner, decidedBy } = s.over;
    const view = adviser(ended(scene), 'why'), said = texts(view).join(' ');
    if (reason !== 'days' || decidedBy === 'regions') { assert.doesNotMatch(said, /level|settled/, `${kind} ${n}: ${said}`); continue; }
    found++; met.add(winner); assert.equal(g.kernelGoalValue(s, 0, 'regions'), g.kernelGoalValue(s, 1, 'regions'));
    assert.ok(plain(view.reason).startsWith(`You finished level, and ${winner === 0 ? 'you' : rival} had ${words[decidedBy]}, which settled it.`), view.reason);
    assert.match(said, /Something else counts only when the regions are level\./); assert.doesNotMatch(said, /not the money|would/);
    // The same evening, looked at as a day gone by.
    const back = g.atlasWhy({ ...ended(scene), s: { ...s, over: null }, that: { day: s.day } });
    assert.match(texts(back).join(' '), new RegExp(`You were level, and ${winner === 0 ? 'you' : rival} had ${words[decidedBy]}, which would have decided it\\.`));
  }
  assert.ok(met.size > 0, 'some of these matches end level');
});

test('what is said while it is being read, and where there is nothing to read', () => {
  const scene = position(g, { over: true, spent: 0, kind: 'apart', n: 10 }), empty = new g.EndingReading(scene.journal(), 'medium').told, early = ended(scene, { reading: true, told: empty, kept: null });
  const reading = adviser(early, 'lesson');
  assert.match(reading.reason, /^I am reading the match once more/); assert.equal(reading.answer.title, 'I am still going through your decisions.'); assert.deepEqual(reading.others.map(move => [move.title, move.blocked]), [['Play on', 'Still reading the match.'], ['Look back', undefined], ['Full results', undefined]]);
  assert.equal(adviser(ended(scene, { reading: true, told: empty, kept: [] })).others.length, 3, 'the button keeps its place until the day is known');
  const none = adviser(ended(scene)); assert.equal(none.reason, 'Start a new match to try another line.'); assert.deepEqual(none.others.map(move => move.key), ['day:1', 'results'], 'no morning was kept');
  assert.match(adviser(ended(scene, { from: 12 })).reason, /You played on from day 12, so this match counts in no record\.$/);
  const alone = position(g, { over: true, spent: 0, kind: 'apart', alone: true, n: 11 }); assert.deepEqual(adviser(ended(alone, { kept: [1, 2] })).questions, []);
});

test('looking back at a finished match offers to play on from that very morning, and never while it runs', () => {
  const scene = position(g, { over: true, spent: 0, kind: 'apart', n: 12 }), that = g.atlasDayOf(scene.journal(), 9, scene.rival, 'medium'), back = kept => ({ ...scene, ...that, s: that.s, past: that.past, that, ending: kept && { reading: false, told: read(scene).told, kept, from: null } });
  const bar = g.atlasDockView(back([8, 9, 10]), null); assert.deepEqual([bar.move.key, `${bar.move.title} ${bar.move.detail}`, bar.move.spoken, bar.status], ['play-on:9', 'Play on from here', 'Play the same match on from the morning of day 9', 'Day 9']);
  assert.equal(g.atlasDockView(back([8, 10]), null).move, null); assert.equal(g.atlasDockView(back(null), null).move, null);
});

test('the same is said when somebody types the question', () => {
  const scene = position(g, { over: true, spent: 0, kind: 'meeting', n: 13 }), view = ended(scene, { told: read(scene).told, kept: [1, 2, 3] }), ask = text => { const said = g.askAnswer(view, g.askUnderstand(text, g.askNamesIn(view.s, view.rival, () => view), null), null, []); return texts(said).join(' '); };
  assert.match(ask('What were my mistakes?'), /decisions were not what it would have done/); assert.match(ask('When was I furthest ahead?'), /Your chance to win/); assert.match(ask('Can I undo that?'), /can be played on from a morning/); assert.match(ask('Why did I lose?'), /Day \d+, the (day it turned|biggest step)/);
});

// ---- The mornings themselves -----------------------------------------------------------------------------------------

/** A stand-in for the browser's databases, one shelf for each name. */
const databases = () => {
  const all = new Map(), answer = (ask, result) => { queueMicrotask(() => { ask.result = result; ask.onsuccess?.(); }); return ask; };
  return { all, open: name => {
    if (!all.has(name)) all.set(name, new Map());
    const kept = all.get(name), ask = {}, db = { createObjectStore: () => undefined, close: () => undefined, transaction: () => {
      const work = {}, next = new Map(kept); work.objectStore = () => ({ get: k => answer({}, next.get(k)), getAllKeys: () => answer({}, [...next.keys()]), put: (v, k) => answer({}, next.set(k, v)), delete: k => answer({}, next.delete(k)) });
      setTimeout(() => { kept.clear(); for (const [k, v] of next) kept.set(k, v); work.oncomplete?.(); }, 5); return work;
    } };
    queueMicrotask(() => { ask.result = db; ask.onupgradeneeded?.(); ask.onsuccess?.(); }); return ask;
  } };
};

test('every morning of the match on the table is kept once, packed, and only those of its own line', async () => {
  const scene = position(g, { day: 8, spent: 0, kind: 'apart', n: 14 }), whole = scene.journal(), nights = whole.entries.flatMap((entry, i) => (entry[0] === 'n' ? [i] : [])), long = `the autosave of a morning ${'x'.repeat(5000)}`;
  const at = day => { const cut = day === 1 ? 0 : nights[day - 2] + 1, journal = cut === 0 ? null : { ...whole, entries: whole.entries.slice(0, cut) }; let s = g.kernelUnpack(whole.start); if (journal) s = g.kernelReplay(journal); s.turn = 0; return { journal, seed: whole.seed, look: () => s }; };
  for (const base of [databases(), null]) { // the second time without a database: then they stay in memory
    if (base) globalThis.indexedDB = base; else delete globalThis.indexedDB;
    let match = at(1); const mornings = new g.Mornings(() => match);
    for (let day = 1; day <= 6; day++) { match = at(day); assert.equal(mornings.due(), true, `day ${day} is new`); await mornings.note(`${day} ${long}`); assert.equal(mornings.due(), false, 'kept'); await mornings.note(`${day} ${long}`); }
    assert.deepEqual(await mornings.days(), [1, 2, 3, 4, 5, 6]); assert.equal(await mornings.text(4), `4 ${long}`);
    if (base) { const shelf = base.all.get('aussie-adventure-mornings'); assert.equal(shelf.size, 6); for (const packed of shelf.values()) assert.ok(packed.length < 500, 'packed'); }
    // In the middle of a day nothing is a morning.
    const cut = nights[4] + 2; match = { journal: { ...whole, entries: whole.entries.slice(0, cut) }, seed: whole.seed, look: () => g.kernelReplay({ ...whole, entries: whole.entries.slice(0, cut) }) };
    assert.equal(mornings.due(), false); await mornings.note('in between'); assert.equal((await mornings.days()).length, 6);
    // The match is played on from day 3 with another line: from the next morning on the old ones are gone.
    const other = position(g, { day: 5, spent: 0, kind: 'apart', n: 14, adviser: true }).journal(), third = whole.entries.slice(0, nights[1] + 1), line = { ...whole, entries: [...third, ['e', 0], ['e', 1], other.entries.filter(entry => entry[0] === 'n')[2]] };
    match = { journal: line, seed: whole.seed, look: () => { const s = g.kernelUnpack(whole.start); s.day = 4; s.turn = 0; return s; } };
    assert.deepEqual(await mornings.days(), [1, 2, 3], 'only what both lines share'); await mornings.note('4 anew'); assert.deepEqual(await mornings.days(), [1, 2, 3, 4]); assert.equal(await mornings.text(4), '4 anew');
    match = at(5); assert.deepEqual(await mornings.days(), [1, 2, 3], 'the given-up line does not come back');
    await mornings.clear(); assert.deepEqual(await mornings.days(), []); assert.equal(await mornings.text(1), null);
    match = null; assert.deepEqual(await mornings.days(), []); assert.equal(mornings.due(), false); await mornings.note('no match');
  }
});
