// Compares projections and play-outs with what really happened.  node calib.mjs <matches> <opponent: steady|expert|medium> [seed offset]
import { game } from './kb.mjs'; import { oldBrain } from './old.mjs';
const g = await game(), [N = '200', foe = 'steady', from = '0'] = process.argv.slice(2), names = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];
const steady = (s, seat) => g.mindForage(s, seat), rules = g.kernelRules({ mercy: false }), rows = [];
let v = Number(from) * 101 + 7; const rnd = () => { v = (v + 0x6D2B79F5) | 0; let x = Math.imul(v ^ (v >>> 15), 1 | v); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
let tp = 0, tn = 0;
for (let i = 0; i < Number(N); i++) {
  const a = names[Math.floor(rnd() * 4)], b = names[Math.floor(rnd() * 4)], seed = Number(from) + i + 1, other = foe === 'steady' ? steady : oldBrain(g, foe, seed);
  const s = g.kernelNewMatch(a, b, rules), dice = new g.KernelFutureDice(seed), mine = [], days = new Set([1, 3, 6, 9, 12, 15, 18, 21, 24, 27]);
  while (!s.over) {
    if (days.has(s.day)) { const t = performance.now(); const c = g.kernelCopy(s), p = g.mindProject(c); tp += performance.now() - t; tn++; mine.push({ day: s.day, a, b, lead: p.end[0] - p.end[1], end0: p.end[0], end1: p.end[1], spread: p.spread, now: s.sides[0].cash - s.sides[1].cash }); }
    for (const seat of [0, 1]) { for (let n = 0; n < 60; n++) { dice.at(s.day, seat, n); const side = s.sides[seat]; let m = side.retry ? { t: 'challenge', site: side.retry.site, stake: Math.min(side.retry.stake, Math.floor(side.cash)), retry: true } : null; if (!m || g.kernelRefusal(s, seat, m)) m = (seat ? other : steady)(s, seat); if (!m) break; if (!g.kernelPlay(s, seat, m, dice.roll).ok) break; } g.kernelEndTurn(s, seat); }
    dice.at(s.day, 2, 0); g.kernelNight(s, dice.roll);
  }
  for (const r of mine) rows.push({ ...r, won: s.over.winner === 0 ? 1 : 0, real0: s.sides[0].cash, real1: s.sides[1].cash });
}
const mean = a => a.reduce((x, y) => x + y, 0) / a.length, brier = f => mean(rows.map(r => (f(r) - r.won) ** 2));
console.log(rows.length, 'positions;', (tp / tn).toFixed(3), 'ms per projection; won', mean(rows.map(r => r.won)).toFixed(2));
for (const k of [0.6, 0.8, 1, 1.3, 1.6, 2, 2.5, 3]) process.stdout.write(`×${k}: ${brier(r => g.mindNormal(r.lead / (r.spread * k + 1))).toFixed(4)}  `);
console.log('\nwhoever leads', brier(r => r.now > 0 ? 1 : r.now < 0 ? 0 : .5).toFixed(4));
for (const d of [1, 6, 12, 18, 24, 27]) { const q = rows.filter(r => r.day === d); console.log('day', String(d).padStart(2), 'Brier', mean(q.map(r => (g.mindNormal(r.lead / (r.spread + 1)) - r.won) ** 2)).toFixed(4), ' own end: projected/real', (mean(q.map(r => r.end0)) / mean(q.map(r => r.real0))).toFixed(3), ' rival', (mean(q.map(r => r.end1)) / mean(q.map(r => r.real1))).toFixed(3), ' real error of the lead / spread', (Math.sqrt(mean(q.map(r => (r.real0 - r.real1 - r.lead) ** 2))) / mean(q.map(r => r.spread))).toFixed(2)); }
