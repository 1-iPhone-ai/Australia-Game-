// How a typed question finds its topic: the reader counts the words of 14,700 example sentences (tools/ask/). The file
// with the examples is the one its sources give, every question the game itself offers is read as its own topic whoever
// the rival is, what people asked before stays understood, and a question about anything else gets no invented answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { game } from '../../tools/lab/game.mjs';
import { asked, build, frame, own, topics, writers } from '../../tools/ask/build.mjs';
import { sealed, written } from '../../tools/ask/learn.mjs';
import { CHARACTERS } from './sides.mjs';
import { position } from './scenes.mjs';

const g = await game(), T = g.kernelTables(false), other = name => CHARACTERS.find(x => x !== name);
const topicOf = r => `${r.kind}/${r.about}`.replace(/\/$/, ''), read = (text, rival = 'Scientist', own = other(rival)) => g.askUnderstand(text, g.askNames(T, rival, 3, own), null);
/** The standing question of a topic, as the game writes it. */
const plain = (question, rival) => question.replace('{rival}', rival).replace(/\{\w+\|([^}]*)\}/g, '$1');

test('the examples in the game are the ones their sources give', () => {
  const body = text => text.slice(text.indexOf('// </imports>'));
  assert.ok(body(readFileSync(new URL('../../src/game/ask/ask-cards.ts', import.meta.url), 'utf8')) === body(build(g)), 'out of date: run node tools/ask/build.mjs, then npm run imports');
  assert.equal(topics.length, 223); assert.equal(new Set(topics.map(([topic]) => topic)).size, 223);
});

test('the corrections were learned from exactly these examples, and are in use', () => {
  const { marks, seal, likes } = g.ASK_CORRECTIONS, known = g.askKnown();
  assert.equal(seal, sealed(g), 'out of date: run node tools/ask/learn.mjs, then npm run imports'); assert.equal(marks, known.keys.length); assert.equal(likes.length, topics.length);
  assert.ok(known.more.much.length > 20000, `${known.more.much.length} corrections`); assert.equal(known.more.from[marks], known.more.much.length);
  // With other examples the counting stays as it is.
  const other = g.askLearn([[0, 'what now'], [1, 'how much']], topics.length); assert.equal(g.askCorrected(other, g.ASK_CORRECTIONS), other);
});

test('corrections come out of their text as they went in, however far apart and however many', () => {
  const known = g.askKnown(), keys = known.keys, plain = { ...known, more: undefined }, many = Array.from({ length: 140 }, (_, t) => [t, t % 9 + 1]), wanted = new Map([[keys[0], [[3, -9], [222, 9]]], [keys[63], [[0, 1]]], [keys[64], many], [keys[65], many.slice(0, 63)], [keys[1000], [[7, -1]]]]);
  const { more } = g.askCorrected(plain, written(g, plain, { corrections: wanted, step: 0.5, likes: topics.map((_, i) => i / 100) }));
  for (const [at, list] of [[0, wanted.get(keys[0])], [1, []], [63, wanted.get(keys[63])], [64, many], [65, many.slice(0, 63)], [66, []], [1000, [[7, -1]]], [keys.length - 1, []]]) {
    const got = []; for (let i = more.from[at]; i < more.from[at + 1]; i++) got.push([more.topic[i], Math.round(more.much[i] * g.ASK_SHARP / 0.5)]); assert.deepEqual(got, list, `mark ${at}`);
  }
  assert.ok(Math.abs(more.likes[50] - 0.5 / g.ASK_SHARP) < 1e-6);
});

test('every standing question is read as its own topic, whoever the rival is', () => {
  const wrong = [];
  for (const rival of CHARACTERS) for (const [topic, question] of topics) {
    const got = topicOf(read(plain(question, rival), rival)).replace(/^pick\/.*/, 'pick'); if (got !== topic) wrong.push(`${plain(question, rival)} -> ${got}, not ${topic}`);
  }
  assert.deepEqual(wrong, []);
});

test('questions other people asked stay understood', () => {
  const wrong = asked.filter(({ q, cards }) => { const r = read(q), all = [topicOf(r), ...(r.maybe ?? [])]; return !cards.some(card => all.includes(card.replace(/\/$/, ''))); }).map(({ q, cards }) => `${q} -> ${topicOf(read(q))}, not ${cards[0]}`);
  assert.ok(wrong.length <= asked.length * 0.04, `${wrong.length} of ${asked.length}:\n${wrong.join('\n')}`);
});

test('a sentence of a writer it has never counted is understood nine times in ten among the first three', () => {
  const left = writers[2], counted = [...writers.filter(list => list !== left).flat(), ...own], at = new Map(topics.map(([topic], i) => [topic, i])); // the third writer is the hardest of the seven; our own sentences count here as they do in the game
  const memory = g.askLearn(counted.map(([topic, text]) => [at.get(topic), frame(g, topic, text)]), topics.length); let first = 0, three = 0;
  for (const [topic, text] of left) { const fit = g.askWeigh(memory, frame(g, topic, text)), better = fit.filter(x => x > fit[at.get(topic)]).length; if (better === 0) first++; if (better < 3) three++; }
  assert.ok(first / left.length >= 0.8, `${first} of ${left.length} right at once`); assert.ok(three / left.length >= 0.89, `${three} of ${left.length} among three`);
});

test('a question about anything else gets no invented answer, and three questions the game can answer', () => {
  const scene = position(g, { day: 9, who: 0, foe: 3, n: 21 }), names = g.askNamesIn(scene.s, scene.rival), best = g.atlasBest(scene.s, g.atlasStakes(scene.s, null).bet);
  for (const text of ['what is the capital of france', 'tell me a joke', 'who won the football last night', 'can you write my essay', 'asdf qwer zxcv', 'how tall is mount everest', 'what is 17 times 23']) {
    const r = g.askUnderstand(text, names, null), said = g.askAnswer(scene, r, best); assert.ok(['unknown', 'chat/else'].includes(topicOf(r)), `"${text}" -> ${topicOf(r)}`);
    assert.equal(said.next.length, 3, `"${text}": ${said.title}`); for (const next of said.next) assert.notEqual(g.askUnderstand(next, names, r).kind, 'unknown', next);
  }
});

test('a question that can mean two things is answered for both; what is less likely gets a line and a question to press', () => {
  const scene = position(g, { day: 9, who: 0, foe: 3, n: 21 }), names = g.askNamesIn(scene.s, scene.rival), best = g.atlasBest(scene.s, g.atlasStakes(scene.s, null).bet), table = { s: scene.s, scene, bet: g.atlasStakes(scene.s, null).bet, best, alone: false, own: false, foe: scene.rival, offered: [], old: false }; let unsure = 0, guesses = 0, whole = 0, lines = 0;
  for (const text of ['how does the percent money work', 'how much is this one', 'can i win more money with regions or loan', 'price of a trip or a loan', 'money going up how', 'what about the regions number', 'what about tomorrow and my money', 'price of the region or loan', 'is the plan good or risky', 'the rival and my money', 'region percent action', 'how many is too many', 'is there more of it', 'is it the same as before']) {
    const r = g.askUnderstand(text, names, null), said = g.askAnswer(scene, r, best), notes = said.blocks.filter(b => /^If you meant “.+”/.test(b.text ?? '')).map(b => b.text), heads = said.blocks.flatMap((b, i) => (b.kind === 'title' ? [i] : []));
    assert.ok((r.maybe ?? []).length > 0, `"${text}" -> ${topicOf(r)} without a doubt`); assert.ok((r.whole ?? []).every(topic => r.maybe.includes(topic)), text); assert.ok(notes.length <= 2, text); if (r.kind !== 'unknown') unsure++; else guesses++;
    // Not understood: the best guess whole, and it says that it is one.
    if (r.kind === 'unknown') { assert.match(said.title, /My best guess:$/, text); assert.ok(heads.length > 0, `"${text}": no best guess`); }
    for (const i of heads) assert.ok(['text', 'facts', 'moves', 'log', 'odds', 'bars'].includes(said.blocks[i + 1]?.kind), `"${text}": nothing under "${said.blocks[i].text}"`);
    for (const topic of r.maybe) {
      const question = g.askStandsFor(table, topic, r); if (question === null) continue; // a topic of the contested rules is not offered in a classic match
      const at = heads.find(i => said.blocks[i].text === question);
      if (at !== undefined) { whole++; assert.equal(said.blocks[at + 1].kind, 'text', text); assert.ok(!said.next.includes(question), `"${text}": ${question} is offered although it is answered`); continue; }
      const note = notes.find(line => line.startsWith(`If you meant “${question}” `)); if (r.whole?.includes(topic) && !note) continue; // it says the same as the first answer
      if (g.ASK_ONLY_WHOLE.test(topic)) { assert.ok(!note && said.next.includes(question), `"${text}": ${question} is neither offered nor kept for a whole answer`); continue; } // one line of it would say nothing
      assert.ok(note, `"${text}": nothing about ${question}`); assert.ok(said.next.includes(question), `"${text}": ${question} is not offered, only ${said.next.join(' | ')}`); lines++;
    }
  }
  assert.ok(unsure >= 3 && guesses >= 3 && whole >= 5 && lines >= 5, `${unsure} doubtful, ${guesses} not understood; ${whole} other meanings answered whole, ${lines} in a line`);
});

test('counting the examples goes in small steps, so typing never waits for it', () => {
  const examples = g.ASK_CARDS.flatMap(([, , texts], topic) => texts.split('|').map(text => [topic, text])), best = [];
  for (let run = 0; run < 3; run++) { // the same work each time: the best time of a step is its own, whatever else the computer does meanwhile
    const steps = g.askCounting(examples, g.ASK_CARDS.length);
    for (let done = false, i = 0; !done; i++) { const t0 = performance.now(); done = steps.next().done === true; best[i] = Math.min(best[i] ?? Infinity, performance.now() - t0); }
  }
  const total = best.reduce((sum, ms) => sum + ms, 0), longest = Math.max(...best);
  assert.ok(best.length > 10, `${best.length} steps`); assert.ok(longest < 60, `longest ${longest.toFixed(1)} ms of ${total.toFixed(0)}`);
});
