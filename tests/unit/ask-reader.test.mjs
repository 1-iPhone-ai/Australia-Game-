// How a typed question finds its topic: the reader counts the words of 14,700 example sentences (tools/ask/). The file
// with the examples is the one its sources give, every question the game itself offers is read as its own topic whoever
// the rival is, what people asked before stays understood, and a question about anything else gets no invented answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { game } from '../../tools/lab/game.mjs';
import { asked, build, frame, own, topics, writers } from '../../tools/ask/build.mjs';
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

test('a question that can mean two things gets an answer for the other one, too, and offers it', () => {
  const scene = position(g, { day: 9, who: 0, foe: 3, n: 21 }), names = g.askNamesIn(scene.s, scene.rival), best = g.atlasBest(scene.s, g.atlasStakes(scene.s, null).bet), standing = new Map(topics); let unsure = 0, guesses = 0, close = 0;
  for (const text of ['how does the percent money work', 'how much is this one', 'can i win more money with regions or loan', 'price of a trip or a loan', 'money going up how', 'what about the regions number', 'bad day what now', 'price of the region or loan', 'is the plan good or risky', 'the rival and my money']) {
    const r = g.askUnderstand(text, names, null), said = g.askAnswer(scene, r, best), notes = said.blocks.filter(b => /^If you meant “.+”/.test(b.text ?? '')), heads = said.blocks.flatMap((b, i) => (b.kind === 'title' ? [i] : []));
    assert.ok((r.maybe ?? []).length > 0, `"${text}" -> ${topicOf(r)} without a doubt`); assert.ok(notes.length > 0 || r.kind === 'unknown' && r.maybe.length < 2, `"${text}": ${said.title}`); assert.ok(notes.length <= 2, text); if (r.kind !== 'unknown') unsure++; else guesses++;
    // At least a fifth as likely: a heading, the sentence and the facts. Not understood: the best guess whole, the others in one line each. Otherwise one line.
    if (r.close && notes.some(b => b.kind === 'title')) { close++; const at = said.blocks.findIndex(b => b.kind === 'title' && /^If you meant/.test(b.text)); assert.equal(said.blocks[at + 1].kind, 'text', text); assert.ok(said.blocks.length > at + 2, text); }
    if (r.kind === 'unknown') { assert.match(said.title, /My best guess:$/, text); assert.ok(heads.length > 0, `"${text}": no best guess`); for (const i of heads) assert.ok(/at a glance$/.test(said.blocks[i].text) ? said.blocks[i + 1]?.kind === 'facts' : said.blocks[i + 1]?.kind === 'text' && said.blocks[i + 1].text.length > 5, text); }
    const start = question => question.split('{')[0].trim(); // "What will {rival} do next?" is asked with the rival's name
    const stands = topic => g.askStandsFor({ s: scene.s, scene, bet: g.atlasStakes(scene.s, null).bet, best, alone: false, own: false, foe: scene.rival, offered: [], old: false }, topic, r) !== null; // a topic of the contested rules is not offered in a classic match
    for (const topic of r.maybe.filter(stands).slice(r.kind === 'unknown' ? 1 : 0, 3)) assert.ok(said.next.some(next => next.startsWith(start(standing.get(topic)))), `"${text}": ${topic} is not offered, only ${said.next.join(' | ')}`);
  }
  assert.ok(unsure >= 3 && guesses >= 3 && close >= 1, `${unsure} doubtful (${close} close), ${guesses} not understood`);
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
