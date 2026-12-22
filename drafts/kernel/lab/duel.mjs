// Two ways of playing against each other, same character, both seats.
//   node duel.mjs <matches per character> <rules change json> '<json list of challengers: {reach:{}, style:{}}>' [seed offset]
import { game } from './kb.mjs';
import { play } from './con1.mjs';

export const TALENTS = { Tourist: { prize: 1, chance: 0.05, second: 0.1 }, Businessman: { prize: 1.3, sale: 1.3, yield: 1.25 }, Explorer: { stride: true, fare: 0.5, find: 0.5 }, Scientist: { expert: 0.15 } };
export const RULES = { income: [200, 300, 450, 700], backing: [400, 600, 900, 1300], extra: [600, 1200, 2200, 3500] };
const g = await game(), names = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];
export const player = (o = {}) => { const style = { ...g.MIND_STEADY, ...(o.style ?? {}) }, reach = { ...g.MIND_REACH, ...(o.reach ?? {}) }; return (s, seat) => g.mindForage(s, seat, style, undefined, reach); };
if (process.argv[1].endsWith('duel.mjs')) {
  const N = Number(process.argv[2] ?? 40), change = JSON.parse(process.argv[3] ?? '{}'), from = Number(process.argv[5] ?? 0);
  const rules = g.kernelRules({ mercy: false, contest: change === null ? null : { ...g.CONTEST_AUSTRALIA, ...RULES, ...change }, forecast: 3 }), base = player();
  for (const o of JSON.parse(process.argv[4] ?? '[{}]')) {
    const t0 = performance.now(), by = {}; let won = 0, n = 0, gap = 0;
    for (const a of names) for (let i = 0; i < N; i++) for (const seat of [0, 1]) {
      const mine = player(o), s = play(9000 + from + i, a, a, seat ? base : mine, seat ? mine : base, rules, null, TALENTS);
      const w = s.over.winner === seat ? 1 : 0; won += w; n++; gap += (s.sides[seat].cash - s.sides[1 - seat].cash) / 1000; (by[a[0]] ??= []).push(w);
    }
    const p = won / n;
    console.log(`${(p * 100).toFixed(1)}% ± ${(Math.sqrt(p * (1 - p) / n) * 100).toFixed(1)}  gap ${(gap / n).toFixed(1)}k  ${Object.entries(by).map(([k, v]) => `${k} ${(v.reduce((x, y) => x + y, 0) / v.length * 100).toFixed(0)}`).join(' ')}  ${((performance.now() - t0) / n).toFixed(0)} ms/match  ${JSON.stringify(o)}`);
  }
}
