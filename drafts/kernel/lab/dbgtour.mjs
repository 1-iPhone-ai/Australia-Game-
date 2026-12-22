// Where the planner gains and loses against the fast player, day by day.   node dbgtour.mjs <character> <matches> <rules json|null>
import { game } from './kb.mjs';
import { play } from './con1.mjs';
import { RULES, TALENTS } from './duel.mjs';

const g = await game(), who = process.argv[2] ?? 'Scientist', N = Number(process.argv[3] ?? 40), change = JSON.parse(process.argv[4] ?? '{}');
Object.assign(g.MIND_TUNE, JSON.parse(process.env.TUNE ?? '{}'));
const rules = g.kernelRules({ mercy: false, contest: change === null ? null : { ...g.CONTEST_AUSTRALIA, ...RULES, ...change }, forecast: 3 });
const tour = (s, seat) => g.mindTour(s, seat), fast = (s, seat) => g.mindForage(s, seat);
const days = Array.from({ length: 31 }, () => ({ cash: [0, 0], kinds: [{}, {}], held: [0, 0], n: 0 }));
for (let i = 0; i < N; i++) for (const seat of [0, 1]) play(9000 + i, who, who, seat ? fast : tour, seat ? tour : fast, rules, {
  move: (s, at, m, o) => { if (!o.ok || m.t === 'sell') return; const k = days[s.day].kinds[at === seat ? 0 : 1]; k[m.t] = (k[m.t] ?? 0) + 1; },
  night: s => { const d = days[s.day]; d.n++; d.cash[0] += s.sides[seat].cash; d.cash[1] += s.sides[1 - seat].cash; for (let r = 0; r < 8; r++) { const h = g.kernelHolder(s, r); if (h !== null) d.held[h === seat ? 0 : 1]++; } }
}, TALENTS);
const show = (k, n) => ['challenge', 'travel', 'back', 'invest', 'work', 'extra'].map(x => ((k[x] ?? 0) / n).toFixed(2)).join(' ');
console.log('day  planner / fast player: cash, regions held; challenge travel back invest work extra');
for (let d = 2; d <= 30; d++) { const x = days[d], y = days[d - 1]; console.log(String(d - 1).padStart(2), `${(x.cash[0] / x.n).toFixed(0).padStart(7)} ${(x.cash[1] / x.n).toFixed(0).padStart(7)}`, `  ${(x.held[0] / x.n).toFixed(1)} ${(x.held[1] / x.n).toFixed(1)}   `, show(y.kinds[0], x.n), ' | ', show(y.kinds[1], x.n)); }
