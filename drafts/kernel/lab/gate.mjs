// Quick measures of the contested gate for variants of a rule set (tuning seeds; the evaluation uses others).
//   node gate.mjs <matches per pair> <base rules> '<json list of changes to the rules>' [seed offset]
import { game } from './kb.mjs';
import { play } from './con1.mjs';
import { RULES, TALENTS } from './duel.mjs';

const g = await game(), N = Number(process.argv[2] ?? 20), from = Number(process.argv[5] ?? 0), names = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];

const sets = { classic: null, races: g.CONTEST_RACES, sites: g.CONTEST_SITES, australia: g.CONTEST_AUSTRALIA };
const mean = q => q.reduce((x, y) => x + y, 0) / Math.max(1, q.length), pct = q => `${(mean(q) * 100).toFixed(0)}%`;
const fast = (s, seat) => g.mindForage(s, seat), step = (s, seat) => g.mindOneStep(s, seat);
for (const change of JSON.parse(process.argv[4] ?? '[{}]')) {
  const base = sets[process.argv[3] ?? 'australia'], rules = g.kernelRules({ mercy: false, contest: base ? { ...base, ...(process.argv[3] === 'australia' ? RULES : {}), ...change } : null, forecast: 3 });
  const kinds = {}, cash = Object.fromEntries(names.map(n => [n, []])), late = [], keep = [], duel = []; let moves = 0;
  const t0 = performance.now(); let n = 0;
  for (const a of names) for (const b of names) for (let i = 0; i < N; i++) {
    const leads = [], seed = from + i * 16 + names.indexOf(a) * 4 + names.indexOf(b) + 1;
    const s = play(seed, a, b, fast, fast, rules, { move: (st, seat, m, o) => { if (o.ok && m.t !== 'sell' && m.t !== 'extra') { kinds[m.t] = (kinds[m.t] ?? 0) + 1; moves++; } }, night: st => leads.push(Math.sign(st.sides[0].cash - st.sides[1].cash)) }, TALENTS);
    n++; cash[a].push(s.sides[0].cash); cash[b].push(s.sides[1].cash);
    if (a !== 'Tourist' && b !== 'Tourist') { const end = leads.at(-1); late.push(leads.slice(19).some((x, j) => x !== leads[18 + j] && x !== 0) ? 1 : 0); keep.push(leads[7] === end ? 1 : 0); }
  }
  for (const a of names) for (let i = 0; i < N * 2; i++) for (const seat of [0, 1]) { const s = play(5000 + from + i, a, a, seat ? step : fast, seat ? fast : step, rules, null, TALENTS); duel.push(s.over.winner === seat ? 1 : 0); }
  console.log(`late ${pct(late)}  day-8 ${pct(keep)}  against one step ${pct(duel)}  | ${Object.entries(kinds).map(([k, v]) => `${k} ${(v / moves * 100).toFixed(1)}`).join(' ')} | ${names.map(k => `${k[0]} ${(mean(cash[k]) / 1000).toFixed(0)}k`).join(' ')} | ${((performance.now() - t0) / 1000).toFixed(0)} s ${JSON.stringify(change)}`);
}
