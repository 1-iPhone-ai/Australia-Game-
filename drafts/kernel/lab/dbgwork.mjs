import { game } from './kb.mjs'; import { play } from './con1.mjs';
const g = await game(), names = ['Tourist', 'Businessman', 'Explorer', 'Scientist'], rules = g.kernelRules({ mercy: false, contest: { ...g.CONTEST_AUSTRALIA, income: [200, 300, 450, 700] }, forecast: 3 });
const by = {}; let n = 0; const wins = {}; const pick = (s, seat) => g.mindForage(s, seat);
for (let i = 0; i < 60; i++) { const s = play(i + 1, names[i % 4], names[(i >> 2) % 4], pick, pick, rules, { move: (st, seat, m, o) => { if (m.t === 'sell' || !o.ok) return; const d = by[st.day] ??= {}; d[m.t] = (d[m.t] ?? 0) + 1; }, night: st => { const w = wins[st.day] ??= [0, 0]; w[0] += st.sides[0].closed.reduce((a, b) => a + b, 0); w[1]++; } }); n++; }
for (const d of Object.keys(by)) console.log(String(d).padStart(2), Object.entries(by[d]).map(([k, v]) => `${k} ${(v / n / 2).toFixed(2)}`).join('  '), ' closed after the night', wins[Number(d) + 1] ? (wins[Number(d) + 1][0] / wins[Number(d) + 1][1]).toFixed(1) : '');
