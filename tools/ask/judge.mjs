// How well does the game read questions of people it has not heard before? Every writer is judged by a reader that has only
// counted the sentences of the others: once with the sentences they wrote for a given topic, and once with the questions
// they asked freely, before they knew any topic. The free questions are the harder and the more honest test.
//
//   node tools/ask/judge.mjs                  right at once, and among the first three, per writer
//   node tools/ask/judge.mjs --free a         the misread free questions of writer a
//   node tools/ask/judge.mjs --pairs 40       the topics mixed up most often
//   node tools/ask/judge.mjs --misses 3       the misread sentences of writer 3
//   node tools/ask/judge.mjs --sharp          fits how a difference of fit becomes a likelihood
import { game } from '../lab/game.mjs';
import { topics, writers, asked, own, frame } from './build.mjs';

const g = await game(), at = new Map(topics.map(([topic], i) => [topic, i])), option = (name, other) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? other : process.argv[i + 1] ?? true; };
const lists = writers.map(list => list.map(([topic, text]) => ({ text, topic: at.get(topic), frame: frame(g, topic, text) }))), say = text => process.stdout.write(`${text}\n`), share = (n, of) => `${(100 * n / of).toFixed(1)}%`;
const fresh = asked.map(({ q, cards, by }) => ({ text: q, by, topics: cards.map(card => at.get(card)), frame: frame(g, cards[0], q) })), ours = own.map(([topic, text]) => [at.get(topic), frame(g, topic, text)]);
const order = fit => [...fit].map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]).map(([, i]) => i), rows = [];
lists.forEach((list, w) => {
  const memory = g.askLearn(lists.flatMap((other, i) => (i === w ? [] : other.map(({ topic, frame }) => [topic, frame]))), topics.length);
  for (const { text, topic, frame } of list) { const fit = g.askWeigh(memory, frame); rows.push({ w, text, topic, fit, first: order(fit).slice(0, 5) }); }
});
const good = (list, n) => share(list.filter(r => r.first.slice(0, n).includes(r.topic)).length, list.length);
say(`left-out writers: ${good(rows, 1)} at once, ${good(rows, 3)} among three (${rows.length} sentences)`);
say(lists.map((_, w) => `writer ${w + 1}: ${good(rows.filter(r => r.w === w), 1)} / ${good(rows.filter(r => r.w === w), 3)}`).join(', '));
const people = [...new Set(fresh.map(x => x.by))], free = fresh.map(x => ({ ...x, at: 0, first: [] })), told = lists.flat().map(({ topic, frame }) => [topic, frame]);
// Whoever asked freely may also have written sentences for the topics: both are left out.
const alias = { a: 7, b: 8, c: 9, d: 10 };
for (const by of people) {
  const memory = g.askLearn([...ours, ...(alias[by] === undefined ? told : lists.flatMap((list, w) => (w === alias[by] ? [] : list.map(({ topic, frame }) => [topic, frame])))), ...fresh.filter(x => x.by !== by).map(x => [x.topics[0], x.frame])], topics.length);
  for (const x of free) if (x.by === by) { const fit = g.askWeigh(memory, x.frame); x.first = order(fit).slice(0, 5); x.at = order(fit).findIndex(i => x.topics.includes(i)); }
}
const among = (list, n) => share(list.filter(x => x.at < n).length, list.length);
say(`free questions, whoever asked them left out: ${among(free, 1)} at once, ${among(free, 3)} among three (${free.length})`);
say(people.map(by => { const list = free.filter(x => x.by === by); return `${by}: ${among(list, 1)} / ${among(list, 3)} (${list.length})`; }).join(', '));
if (process.argv.includes('--free')) for (const x of free) if (x.at > 0 && (option('free', true) === true || x.by === option('free', ''))) say(`${x.at < 3 ? ' ' : '!'} ${x.topics.map(i => topics[i][0]).join(' or ')} -> ${x.first.slice(0, 3).map(i => topics[i][0]).join(', ')}: ${x.text}`);
if (process.argv.includes('--pairs')) {
  const pairs = new Map(); for (const r of rows) if (r.first[0] !== r.topic) { const key = [r.topic, r.first[0]].sort((a, b) => a - b).join(' '); pairs.set(key, [...(pairs.get(key) ?? []), r]); }
  for (const [key, list] of [...pairs].sort((a, b) => b[1].length - a[1].length).slice(0, Number(option('pairs', 40)))) { const [a, b] = key.split(' ').map(i => topics[i][0]); say(`${String(list.length).padStart(3)}  ${a} ~ ${b}: ${list.slice(0, 3).map(r => `"${r.text}" (${topics[r.topic][0]})`).join(' ')}`); }
}
if (process.argv.includes('--misses')) for (const r of rows) if (r.w === Number(option('misses', 1)) - 1 && r.first[0] !== r.topic) say(`${topics[r.topic][0]} -> ${r.first.slice(0, 3).map(i => topics[i][0]).join(', ')}: ${r.text}`);
if (process.argv.includes('--sharp')) for (const sharp of [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6]) {
  const shares = rows.map(r => { const best = Math.max(...r.fit), heat = r.fit.map(x => Math.exp((x - best) * sharp)), sum = heat.reduce((a, b) => a + b, 0); return { said: Math.max(...heat) / sum, right: r.first[0] === r.topic, loss: -Math.log(Math.max(1e-9, heat[r.topic] / sum)) }; }), bands = [0, 0.3, 0.5, 0.7, 0.9, 1.01];
  say(`${sharp}: loss ${(shares.reduce((a, x) => a + x.loss, 0) / shares.length).toFixed(3)}; ${bands.slice(1).map((to, i) => { const part = shares.filter(x => x.said >= bands[i] && x.said < to); return `${Math.round(bands[i] * 100)}–${Math.round(Math.min(1, to) * 100)}%: ${part.length} said, ${part.length ? share(part.filter(x => x.right).length, part.length) : '-'} right`; }).join('; ')}`);
}
process.exit(0);
