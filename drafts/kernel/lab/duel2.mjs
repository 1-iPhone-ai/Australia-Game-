// The planner against the fast player and the one-step player, same character, both seats.
//   node duel2.mjs <matches per character> <rules change json or null> <challenger: tour|forage> <opponent: forage|step> [seed offset]
import { game } from './kb.mjs';
import { play } from './con1.mjs';
import { RULES, TALENTS } from './duel.mjs';

const g = await game(), names = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];
const N = Number(process.argv[2] ?? 40), change = JSON.parse(process.argv[3] ?? '{}'), from = Number(process.argv[6] ?? 0);
const kinds = { tour: (s, seat) => g.mindTour(s, seat), forage: (s, seat) => g.mindForage(s, seat), step: (s, seat) => g.mindOneStep(s, seat) };
const mine = kinds[process.argv[4] ?? 'tour'], base = kinds[process.argv[5] ?? 'forage'];
Object.assign(g.MIND_TUNE, JSON.parse(process.env.TUNE ?? '{}'));
const rules = g.kernelRules({ mercy: false, contest: change === null ? null : { ...g.CONTEST_AUSTRALIA, ...RULES, ...change }, forecast: 3 });
const t0 = performance.now(), by = {}; let won = 0, n = 0, gap = 0, cost = 0, calls = 0, worst = 0;
const timed = (s, seat) => { const t = performance.now(), m = mine(s, seat), d = performance.now() - t; cost += d; calls++; if (d > worst) worst = d; return m; };
for (const a of names) for (let i = 0; i < N; i++) for (const seat of [0, 1]) {
  const s = play(9000 + from + i, a, a, seat ? base : timed, seat ? timed : base, rules, null, TALENTS);
  const w = s.over.winner === seat ? 1 : 0; won += w; n++; gap += (s.sides[seat].cash - s.sides[1 - seat].cash) / 1000; (by[a[0]] ??= []).push(w);
}
const p = won / n;
console.log(`${process.argv[4]} against ${process.argv[5]}: ${(p * 100).toFixed(1)}% ± ${(Math.sqrt(p * (1 - p) / n) * 100).toFixed(1)}  gap ${(gap / n).toFixed(1)}k  ${Object.entries(by).map(([k, v]) => `${k} ${(v.reduce((x, y) => x + y, 0) / v.length * 100).toFixed(0)}`).join(' ')}  ${((performance.now() - t0) / n).toFixed(0)} ms/match, ${(cost / calls).toFixed(3)} ms a decision, worst ${worst.toFixed(1)}`);
