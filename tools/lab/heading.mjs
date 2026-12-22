// Where the rival goes next: how often it is true, and what the guess is made of.
//
//   node tools/lab/heading.mjs --matches a.jsonl[,b.jsonl]        how often the shown regions are right
//   node tools/lab/heading.mjs --matches a.jsonl --fit            new weights for MIND_TRIP (src/mind/heading.ts)
//        [--every 4]  only every 4th match        [--goal money] [--level medium]
//
// Matches: one per line with its journal, as tools/lab/advice.mjs writes them with --out. A match is used for fitting or
// for judging, never for both: the odd lines fit, the even lines judge.
import { readFileSync } from 'node:fs';
import { game } from './game.mjs';

const g = await game(), option = (name, other) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? other : process.argv[i + 1] ?? true; }, say = text => process.stdout.write(`${text}\n`), pct = x => `${(100 * x).toFixed(0)}%`;
const every = Number(option('every', 1)), goal = option('goal', ''), level = option('level', '');
const rows = String(option('matches', '')).split(',').filter(Boolean).flatMap(file => readFileSync(file, 'utf8').trim().split('\n').map(line => JSON.parse(line))).filter(row => row.journal && (!goal || row.goal === goal) && (!level || row.difficulty === level)).filter((_, i) => Math.floor(i / 2) % every === 0);

/** Every morning of a match: what can be seen then, and where the rival's next trip went. */
const seen = rows.flatMap((row, n) => {
  const list = [], trips = [], replay = new g.KernelReplayer(row.journal); let at = 0;
  replay.play(row.journal, step => {
    at++; const move = step.outcome?.ok && step.outcome.seat === 1 && step.outcome.move.t === 'travel' ? step.outcome.move : null;
    if (move) trips.push({ at, day: step.state.day, to: move.to });
    if (step.entry[0] === 'n' && !step.state.over) { const s = step.state; list.push({ at, day: s.day, left: s.rules.totalDays - s.day, level: row.difficulty, goal: row.goal, facts: g.mindTripFacts(s, 1), was: g.mindHeading(s, 1, row.difficulty) }); }
    return false;
  });
  return list.map(x => { const next = trips.find(trip => trip.at > x.at); return { ...x, fit: n % 2 === 1, to: next?.to ?? -1, soon: next !== undefined && next.day <= x.day + 1 }; });
});
say(`${rows.length} matches, ${seen.length} mornings; a trip followed ${[1, 2, 3, 4].map(left => { const x = seen.filter(p => p.left === left); return `with ${left} day${left > 1 ? 's' : ''} left ${pct(x.filter(p => p.to >= 0).length / Math.max(1, x.length))}`; }).join(', ')}`);

if (process.argv.includes('--fit')) {
  // The likeliest weights for "the next trip goes there". A part of the trips, `slip`, goes anywhere: the rival makes
  // mistakes. Each round asks how likely a trip was meant (E), then fits the meant ones by Newton's method (M).
  const all = seen.filter(x => x.to >= 0 && x.facts.some(f => f.region === x.to)), list = all.filter(x => x.fit && x.day % 7 !== 0), judge = all.filter(x => !x.fit && x.day % 7 !== 0), size = list[0].facts[0].values.length;
  const shares = (x, w) => { const z = x.facts.map(f => f.values.reduce((a, v, i) => a + v * w[i], 0)), top = Math.max(...z), e = z.map(v => Math.exp(v - top)), sum = e.reduce((a, b) => a + b, 0); return e.map(v => v / sum); }, at = x => x.facts.findIndex(f => f.region === x.to);
  const loss = (points, w, slip) => points.reduce((sum, x) => sum - Math.log((1 - slip) * shares(x, w)[at(x)] + slip / x.facts.length), 0) / points.length;
  let w = new Array(size).fill(0), slip = 0.05;
  for (let round = 0; round < 60; round++) {
    const meant = list.map(x => { const p = (1 - slip) * shares(x, w)[at(x)]; return p / (p + slip / x.facts.length); }), grad = w.map(v => -1e-3 * list.length * v), bend = w.map((_, i) => w.map((_, j) => (i === j ? 1e-3 * list.length : 0)));
    list.forEach((x, n) => { const p = shares(x, w), mean = w.map((_, i) => x.facts.reduce((a, f, k) => a + p[k] * f.values[i], 0)); x.facts.forEach((f, k) => { for (let i = 0; i < size; i++) { grad[i] += meant[n] * ((f.region === x.to ? 1 : 0) - p[k]) * f.values[i]; for (let j = 0; j < size; j++) bend[i][j] += meant[n] * p[k] * (f.values[i] - mean[i]) * (f.values[j] - mean[j]); } }); });
    const a = bend.map((row, i) => [...row, grad[i]]); // Gauss
    for (let i = 0; i < size; i++) { let p = i; for (let k = i + 1; k < size; k++) if (Math.abs(a[k][i]) > Math.abs(a[p][i])) p = k; [a[i], a[p]] = [a[p], a[i]]; for (let k = 0; k < size; k++) if (k !== i) { const f = a[k][i] / a[i][i]; for (let j = i; j <= size; j++) a[k][j] -= f * a[i][j]; } }
    const move = a.map((row, i) => row[size] / row[i]), next = 1 - meant.reduce((x, y) => x + y, 0) / list.length, still = Math.max(...move.map(Math.abs), Math.abs(next - slip)) < 1e-5;
    w = w.map((v, i) => v + move[i]); slip = next; if (still) break;
  }
  say(`weights [${w.map(v => v.toFixed(2)).join(', ')}], slip ${slip.toFixed(3)} (${list.length} mornings); loss ${loss(list, w, slip).toFixed(3)} fitted, ${loss(judge, w, slip).toFixed(3)} on the other matches, ${loss(judge, w.map(() => 0), 0).toFixed(3)} for a guess at random`);
  for (const name of [...new Set(all.map(x => x.goal))]) { const part = judge.filter(x => x.goal === name); say(`  goal ${name}: ${loss(part, w, slip).toFixed(3)} (${part.length})`); }
}
const judged = seen.filter(x => !x.fit), bins = Array.from({ length: 10 }, () => ({ n: 0, said: 0, true: 0 })), first = Array.from({ length: 10 }, () => ({ n: 0, said: 0, true: 0 })); let error = 0, count = 0;
const put = (list, chance, hit) => { const b = list[Math.min(9, Math.floor(chance * 10))]; b.n++; b.said += chance; if (hit) b.true++; };
for (const x of judged) { x.was.forEach(({ region, chance }, i) => { const hit = region === x.to; put(bins, chance, hit); if (i === 0) put(first, chance, hit); error += (chance - (hit ? 1 : 0)) ** 2; count++; }); }
const tell = list => list.flatMap((b, i) => (b.n > 0 ? [`  ${i * 10}–${i * 10 + 10}%: said ${pct(b.said / b.n)}, true ${pct(b.true / b.n)} (${b.n})`] : [])).join('\n');
say(`the likeliest region:\n${tell(first)}\nevery region shown:\n${tell(bins)}\nthe likeliest was right in ${pct(judged.filter(x => x.was[0]?.region === x.to).length / judged.length)} of ${judged.length} mornings; squared error ${(error / Math.max(1, count)).toFixed(3)}`);
process.exit(0);
