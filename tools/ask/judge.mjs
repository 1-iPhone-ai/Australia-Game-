// How well does the game read questions of people it has not heard before? Every writer of examples is judged by a
// reader that has only counted the sentences of the others.
//
//   node tools/ask/judge.mjs                  right at once, and among the first three, per writer
//   node tools/ask/judge.mjs --pairs 40       the topics mixed up most often
//   node tools/ask/judge.mjs --misses 3       the misread sentences of writer 3
//   node tools/ask/judge.mjs --sharp          fits how a difference of fit becomes a likelihood
import { game } from '../lab/game.mjs';
import { topics, writers, asked, frame } from './build.mjs';

const g = await game(), at = new Map(topics.map(([topic], i) => [topic, i])), option = (name, other) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? other : process.argv[i + 1] ?? true; };
const lists = writers.map(list => list.map(([topic, text]) => ({ text, topic: at.get(topic), frame: frame(g, topic, text) }))), say = text => process.stdout.write(`${text}\n`), share = (n, of) => `${(100 * n / of).toFixed(1)}%`;
const fresh = asked.map(({ q, cards }) => ({ text: q, topics: cards.map(card => at.get(card)), frame: frame(g, cards[0], q) }));
const order = fit => [...fit].map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]).map(([, i]) => i), rows = [];
lists.forEach((list, w) => {
  const memory = g.askLearn(lists.flatMap((other, i) => (i === w ? [] : other.map(({ topic, frame }) => [topic, frame]))), topics.length);
  for (const { text, topic, frame } of list) { const fit = g.askWeigh(memory, frame); rows.push({ w, text, topic, fit, first: order(fit).slice(0, 5) }); }
});
const good = (list, n) => share(list.filter(r => r.first.slice(0, n).includes(r.topic)).length, list.length);
say(`left-out writers: ${good(rows, 1)} at once, ${good(rows, 3)} among three (${rows.length} sentences)`);
say(lists.map((_, w) => `writer ${w + 1}: ${good(rows.filter(r => r.w === w), 1)} / ${good(rows.filter(r => r.w === w), 3)}`).join(', '));
const all = g.askLearn(lists.flat().map(({ topic, frame }) => [topic, frame]), topics.length), first = fresh.map(({ frame, topics: right }) => order(g.askWeigh(all, frame)).findIndex(i => right.includes(i)));
say(`questions of others: ${share(first.filter(i => i === 0).length, first.length)} at once, ${share(first.filter(i => i >= 0 && i < 3).length, first.length)} among three (${first.length})`);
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
