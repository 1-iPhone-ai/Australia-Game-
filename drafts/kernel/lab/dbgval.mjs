// What an action brings, chapter by chapter, and how many sites are left.   node dbgval.mjs <matches> <rules json>
import { game } from './kb.mjs';
import { play } from './con1.mjs';
import { RULES, TALENTS } from './duel.mjs';

const g = await game(), N = Number(process.argv[2] ?? 60), names = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];
const talents = { ...TALENTS, ...JSON.parse(process.argv[4] ?? '{}') };
for (const change of JSON.parse(process.argv[3] ?? '[{}]')) {
  const rules = g.kernelRules({ mercy: false, contest: { ...g.CONTEST_AUSTRALIA, ...RULES, ...change }, forecast: 3 }), pick = (s, seat) => g.mindForage(s, seat);
  const ch = [0, 1, 2, 3].map(() => ({ won: [], kinds: {}, n: 0, cash: [], closed: [], held: [0, 0], nights: 0, exp: [], bank: 0 })), last = [];
  for (let i = 0; i < N; i++) play(i + 1, names[i % 4], names[(i >> 2) % 4], pick, pick, rules, {
    move: (s, seat, m, o) => { if (!o.ok || m.t === 'sell') return; const c = ch[s.chapter]; c.kinds[m.t] = (c.kinds[m.t] ?? 0) + 1; c.n++; if (m.t === 'challenge') c.exp.push(o.expected); },
    night: s => { const c = ch[Math.min(3, Math.floor((s.day - 2) / 7))]; c.nights++; if (s.day - 1 === 28 || (s.day - 1) % 7 === 6) c.closed.push(s.sides[0].closed.filter(x => x >= 1).length); if (s.day === 30) last.push(s.sides[0].cash, s.sides[1].cash); for (let r = 0; r < 8; r++) { const h = g.kernelHolder(s, r); if (h !== null) c.held[h]++; } }
  }, talents);
  const mean = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
  console.log(JSON.stringify(change), 'final cash', (mean(last) / 1000).toFixed(0) + 'k');
  ch.forEach((c, i) => console.log(`  chapter ${i + 1}: a challenge brings $${mean(c.exp).toFixed(0)}; per side and day: ${['challenge', 'travel', 'back', 'invest', 'work', 'extra'].map(k => `${k} ${((c.kinds[k] ?? 0) / c.nights / 2).toFixed(2)}`).join(', ')}; closed a day before the turn ${mean(c.closed).toFixed(1)}; regions held ${((c.held[0] + c.held[1]) / c.nights).toFixed(1)}`));
}
