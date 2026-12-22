// Average final cash of each character for several talents.
//   node bal1.mjs <matches per pair> <rules, comma-separated> '<json: list of talent sets>'
import { game } from './kb.mjs';
import { play } from './con1.mjs';

const g = await game(), N = Number(process.argv[2] ?? 30), names = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];
const sets = { classic: null, races: g.CONTEST_RACES, sites: g.CONTEST_SITES, australia: g.CONTEST_AUSTRALIA };
const pick = (s, seat) => g.mindForage(s, seat), mean = q => q.reduce((x, y) => x + y, 0) / q.length;
for (const talents of JSON.parse(process.argv[4] ?? '[{}]')) for (const name of process.argv[3].split(',')) {
  const rules = g.kernelRules({ mercy: false, contest: sets[name], forecast: 3 });
  const cash = Object.fromEntries(names.map(n => [n, []])), won = Object.fromEntries(names.map(n => [n, []]));
  for (const a of names) for (const b of names) for (let i = 0; i < N; i++) {
    const s = play(i * 16 + names.indexOf(a) * 4 + names.indexOf(b) + 1, a, b, pick, pick, rules, null, talents);
    cash[a].push(s.sides[0].cash); cash[b].push(s.sides[1].cash);
    if (a !== b) { won[a].push(s.over.winner === 0 ? 1 : 0); won[b].push(s.over.winner === 1 ? 1 : 0); }
  }
  const avg = names.map(k => mean(cash[k]));
  console.log(name.padEnd(10), names.map((k, i) => `${k.slice(0, 4)} $${(avg[i] / 1000).toFixed(1)}k ${(mean(won[k]) * 100).toFixed(0)}%`).join('  '), ' ratio', (Math.max(...avg) / Math.min(...avg)).toFixed(2), JSON.stringify(talents));
}
