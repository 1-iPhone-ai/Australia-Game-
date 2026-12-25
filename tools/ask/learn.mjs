// Learns where the counting errs, and writes src/game/ask/ask-corrections.ts.
//
//   node tools/ask/learn.mjs             write the file (after tools/ask/build.mjs; about a minute)
//   node tools/ask/learn.mjs --judge     what it brings with people never heard: everybody who asked freely is left out in turn
//        [--who writers]                 the same with everybody who wrote sentences for given topics
//        [--jobs 3] [--try '[{"shrink":0.1}]']   other numbers beside the ones below
//
// The reader counts which words are typical of which topic (src/game/ask/ask-reader.ts). Here it is shown every example the
// way somebody new would ask it: what the same person wrote is left out of the counting. Where the counting then prefers
// another topic, the marks of the sentence get a correction, round after round (a softmax regression that starts from the
// counting; after every round all corrections shrink a little, so those that hardly matter vanish). It is done once, here;
// the game only adds the numbers up. Same examples, same file.
import { writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { game } from '../lab/game.mjs';
import { topics, writers, asked, own, frame } from './build.mjs';

const root = new URL('../../', import.meta.url).pathname, file = `${root}src/game/ask/ask-corrections.ts`, T = topics.length, index = new Map(topics.map(([topic], i) => [topic, i]));
/** Rounds; how far a correction moves; how much all of them shrink after a round; how many examples a mark needs; the step in which they are kept; how much a question asked freely counts beside a sentence written for a topic; how much it matters how often people ask for a topic, and how many questions every topic is given on top (`calm`). */
export const LEARN = { rounds: 10, rate: 0.3, shrink: 0.08, least: 5, step: 0.25, free: 4, prior: 0.8, calm: 2 };
/** Who asked freely before writing sentences for the topics: one person, two lists. */
const SAME = { a: 7, b: 8, c: 9, d: 10 };

/** The examples by who wrote them, [{ who, free, rows: [topics, frame] }]; our own sentences are cut into five parts. */
export function people(g) {
  const list = writers.map((rows, i) => ({ who: `writer ${i + 1}`, free: false, rows: rows.map(([topic, text]) => ({ topics: [index.get(topic)], frame: frame(g, topic, text) })) }));
  for (const by of [...new Set(asked.map(x => x.by))]) list.push({ who: `asker ${by}`, same: SAME[by] === undefined ? undefined : `writer ${SAME[by] + 1}`, free: true, rows: asked.filter(x => x.by === by).map(({ q, cards }) => ({ topics: cards.map(card => index.get(card)), frame: frame(g, cards[0], q) })) });
  const ours = own.map(([topic, text]) => ({ topics: [index.get(topic)], frame: frame(g, topic, text) }));
  for (let k = 0; k < 5; k++) list.push({ who: `own ${k + 1}`, ours: true, rows: ours.filter((_, i) => i % 5 === k) });
  return list;
}
/** Everybody but one person, and one person's lists together. */
const without = (all, one) => all.filter(x => x !== one && x.who !== one.same && x.same !== one.who);
const persons = all => all.filter(x => !(x.same && all.some(y => y.who === x.same))).map(x => [x, ...all.filter(y => y.same === x.who)].flatMap(y => y.rows.map(row => ({ ...row, free: y.free === true }))));
/** The examples as the game counts them: every sentence once per topic. */
const counted = lists => { const seen = new Set(), out = []; for (const { topics: [topic], frame } of lists.flat()) { const key = `${topic} ${frame}`; if (!seen.has(key)) { seen.add(key); out.push([topic, frame]); } } return out; };

const marks = (g, seen, frame) => {
  let list = seen.get(frame);
  if (!list) { const all = g.askMarked(frame), length = Math.sqrt([...all.values()].reduce((sum, x) => sum + x * x, 0)) || 1; seen.set(frame, list = [...all].map(([key, x]) => [key, x / length])); }
  return list;
};
/** Every example with what the counting makes of it when its writer is left out. */
export function shown(g, lists) {
  return lists.flatMap((mine, k) => { const memory = g.askLearn(counted(lists.filter((_, i) => i !== k)), T); return mine.map(({ topics, frame, free }) => { const fit = g.askWeigh(memory, frame), best = fit.reduce((a, x) => Math.max(a, x), -Infinity); return { topics, frame, free, fit: Float32Array.from(fit, x => x - best) }; }); });
}
/** How often each topic is what somebody wanted who asked freely. */
const often = examples => { const n = new Float64Array(T); for (const { topics, free } of examples) if (free) for (const t of topics) n[t] += 1 / topics.length; return n; };
/** What that adds to a topic (in shares' logarithms; 0 = asked for as often as the average topic), `without` one question. */
const liked = (n, { prior, calm }, without = []) => { const all = n.reduce((a, b) => a + b, 0) - (without.length > 0 ? 1 : 0); return Float64Array.from(n, (x, t) => prior * Math.log((x - (without.includes(t) ? 1 / without.length : 0) + calm) / (all / T + calm))); };
/** Learns the corrections: a map from mark to [topic, steps][]. */
export function learn(g, examples, settings = {}) {
  const set = { ...LEARN, ...settings }, { rounds, rate, shrink, least, step, free: more, prior } = set, seen = new Map(), held = new Map(), id = new Map(), asks = often(examples);
  for (const { frame } of examples) for (const [key] of marks(g, seen, frame)) held.set(key, (held.get(key) ?? 0) + 1);
  for (const [key, n] of held) if (n >= least) id.set(key, id.size);
  const rows = examples.map(({ topics, frame, fit, free }) => { const mine = marks(g, seen, frame).filter(([key]) => id.has(key)), like = free && prior > 0 ? liked(asks, set, topics) : null; return { topics, weight: free ? more : 1, fit: like ? fit.map((x, t) => x + like[t] / g.ASK_SHARP) : fit, at: Int32Array.from(mine, ([key]) => id.get(key) * T), x: Float32Array.from(mine, ([, x]) => x) }; });
  const add = new Float32Array(id.size * T), felt = new Float32Array(id.size * T).fill(0.01), order = rows.map((_, i) => i), score = new Float64Array(T);
  let seed = 7; const chance = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (let round = 0; round < rounds; round++) {
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(chance() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    for (const n of order) {
      const { topics, fit, at, x, weight } = rows[n]; let best = -Infinity, sum = 0, right = 0;
      for (let t = 0; t < T; t++) score[t] = g.ASK_SHARP * fit[t];
      for (let a = 0; a < at.length; a++) for (let t = 0, j = at[a]; t < T; t++, j++) score[t] += x[a] * add[j];
      for (let t = 0; t < T; t++) if (score[t] > best) best = score[t];
      for (let t = 0; t < T; t++) { score[t] = Math.exp(score[t] - best); sum += score[t]; }
      for (const t of topics) right += score[t];
      // Every topic that answers the question is right, each as much as it is thought of already.
      for (let t = 0; t < T; t++) score[t] /= sum;
      for (const t of topics) score[t] -= score[t] * sum / right;
      for (let a = 0; a < at.length; a++) for (let t = 0, j = at[a]; t < T; t++, j++) { const slope = score[t] * x[a] * weight; if (slope < 1e-3 && slope > -1e-3) continue; felt[j] += slope * slope; add[j] -= rate * slope / Math.sqrt(felt[j]); }
    }
    for (let j = 0; j < add.length; j++) add[j] = add[j] > shrink ? add[j] - shrink : add[j] < -shrink ? add[j] + shrink : 0;
  }
  const out = new Map(); let count = 0;
  for (const [key, i] of id) { const list = []; for (let t = 0; t < T; t++) { const steps = Math.max(-9, Math.min(9, Math.round(add[i * T + t] / step))); if (steps !== 0) list.push([t, steps]); } if (list.length > 0) { out.set(key, list); count += list.length; } }
  return { corrections: out, count, step, likes: liked(asks, set) };
}

/** Says which examples the corrections were learned from. */
export const sealed = g => g.askHash(g.ASK_CARDS.map(([topic, , examples]) => `${topic} ${examples}`).join(' '));
/** The corrections as text, in the order of the game's marks (askCorrected in ask-reader.ts reads them). */
export function written(g, memory, { corrections, step, likes }) {
  const letter = n => g.ASK_LETTERS[n]; let text = '', last = -1, left = corrections.size;
  for (let i = 0; i < memory.keys.length && left > 0; i++) {
    const list = corrections.get(memory.keys[i]); if (!list) continue; left--;
    let gap = i - last; last = i; while (gap > 63) { text += letter(0); gap -= 63; } text += letter(gap); // 0: 63 further on
    for (let from = 0; ; from += 63) { const some = list.slice(from, from + 63); text += letter(some.length); for (const [topic, steps] of some) { const n = topic * 18 + (steps > 0 ? steps + 8 : steps + 9); text += letter(n >> 6) + letter(n & 63); } if (some.length < 63) break; }
  }
  if (left > 0) throw new Error(`${left} marks the game does not know`);
  return { text, step, marks: memory.keys.length, likes: [...likes].map(x => Math.round(100 * x)) };
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const g = await game(), option = (name, other) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? other : process.argv[i + 1]; }, say = text => process.stdout.write(`${text}\n`), all = people(g);
  if (!process.argv.includes('--judge')) {
    const known = g.askLearn(g.ASK_CARDS.flatMap(([, , examples], topic) => examples.split('|').map(text => [topic, text])), T), made = learn(g, shown(g, persons(all))), { text, step, marks, likes } = written(g, known, made);
    writeFileSync(file, `// <imports> written by \`npm run imports\`: do not edit this block\n// </imports>\n// ============================================================================\n// ASK: WHERE THE COUNTING ERRS\n// ============================================================================\n// Written by \`node tools/ask/learn.mjs\`: do not edit this file.\n// ============================================================================\n\n/** Corrections to the counting (askCorrected in ask-reader.ts), learned from ${all.reduce((n, x) => n + x.rows.length, 0).toLocaleString('en-US')} questions, each read by a reader that had not counted its writer. They belong to exactly ${marks.toLocaleString('en-US')} marks. \`likes\`: how much more or less often than others people ask for a topic, in hundredths. */\nexport const ASK_CORRECTIONS = { marks: ${marks}, seal: ${sealed(g)}, step: ${step}, likes: [${likes.join(', ')}], text: '${text}' };\n`);
    say(`${made.count} corrections for ${made.corrections.size} marks, ${Math.round(text.length / 1024)} KB`); process.exit(0);
  }
  const held = all.filter(x => !x.ours && x.free === (option('who', 'askers') === 'askers')), part = option('part'), jobs = Number(option('jobs', '3')), tries = [null, {}, ...JSON.parse(option('try', '[]'))];
  if (part === undefined) {
    const outs = await Promise.all(Array.from({ length: jobs }, (_, i) => new Promise(done => { const child = spawn(process.execPath, [...process.argv.slice(1), '--part', `${i}/${jobs}`], { stdio: ['ignore', 'pipe', 'inherit'] }); let text = ''; child.stdout.on('data', x => { text += x; }); child.on('close', () => done(JSON.parse(text))); }))), rows = outs.flat(), pct = (n, of) => (100 * n / of).toFixed(1);
    tries.forEach((set, k) => {
      const list = rows.filter(r => r.k === k), good = (some, n) => pct(some.filter(r => r.at < n).length, some.length), bands = [0, 0.3, 0.6, 0.85, 0.95, 1.01];
      say(`${set === null ? 'counting alone' : JSON.stringify({ ...LEARN, ...set })}`); say(`  ${good(list, 1)}% at once, ${good(list, 3)}% among three (${list.length}), log loss ${(list.reduce((a, r) => a + r.loss, 0) / list.length).toFixed(3)}; ${set === null ? '' : `${Math.round(list.reduce((a, r) => a + r.count, 0) / list.length / 1000)}k corrections; `}${held.map(({ who }) => { const some = list.filter(r => r.who === who); return `${who.split(' ')[1]} ${good(some, 1)}/${good(some, 3)}`; }).join(', ')}`);
      say(`  as sure as it says: ${bands.slice(1).map((to, i) => { const some = list.filter(r => r.said >= bands[i] && r.said < to); return `${Math.round(100 * bands[i])}–${Math.round(100 * Math.min(1, to))}%: ${good(some, 1)} of ${some.length}`; }).join(', ')}`);
    });
    process.exit(0);
  }
  const [mine, parts] = part.split('/').map(Number), out = [];
  held.forEach((one, i) => {
    if (i % parts !== mine) return; const lists = persons(without(all, one)), memory = g.askLearn(counted(lists), T), examples = shown(g, lists);
    tries.forEach((set, k) => {
      const made = set === null ? null : learn(g, examples, set), known = made ? g.askCorrected(memory, written(g, memory, made)) : memory;
      for (const { topics, frame } of one.rows) { const fit = [...g.askWeigh(known, frame)], best = Math.max(...fit), heat = fit.map(x => Math.exp((x - best) * g.ASK_SHARP)), sum = heat.reduce((a, b) => a + b, 0), order = fit.map((x, t) => [x, t]).sort((a, b) => b[0] - a[0]).map(([, t]) => t); out.push({ k, who: one.who, at: order.findIndex(t => topics.includes(t)), said: 1 / sum, count: made?.count ?? 0, loss: -Math.log(Math.max(1e-6, topics.reduce((a, t) => a + heat[t], 0) / sum)) }); }
    });
  });
  process.stdout.write(JSON.stringify(out), () => process.exit(0));
}
