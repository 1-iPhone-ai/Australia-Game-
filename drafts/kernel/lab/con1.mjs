// Contested rule sets measured with the fast player.  node con1.mjs <matches per pair> [rules: races,sites,australia,classic]
import { game } from './kb.mjs';
const g = await game(), N = Number(process.argv[2] ?? 100), names = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];
const sets = { classic: null, races: g.CONTEST_RACES, sites: g.CONTEST_SITES, australia: g.CONTEST_AUSTRALIA };
export function play(seed, a, b, pickA, pickB, rules, watch, talents) {
  const s = g.kernelNewMatch(a, b, rules, undefined, talents), dice = new g.KernelFutureDice(seed), roll = dice.roll; dice.at(0, 2, 0); g.kernelOpen(s, roll);
  while (!s.over) {
    for (const seat of [0, 1]) {
      const pick = seat ? pickB : pickA;
      for (let n = 0; n < 60; n++) { dice.at(s.day, seat, n); const side = s.sides[seat]; let m = null;
        if (side.retry) m = { t: 'challenge', site: side.retry.site, stake: Math.min(side.retry.stake, Math.floor(side.cash)), retry: true };
        if (!m || g.kernelRefusal(s, seat, m)) m = pick(s, seat); if (!m) break; const o = g.kernelPlay(s, seat, m, roll); if (watch) watch.move(s, seat, m, o); if (!o.ok) { const k = m.t + ': ' + o.why; bad.set(k, (bad.get(k) ?? 0) + 1); break; } }
      g.kernelEndTurn(s, seat);
    }
    dice.at(s.day, 2, 0); g.kernelNight(s, roll); if (watch) watch.night(s);
  }
  return s;
}
export const bad = new Map();
if (process.argv[1].endsWith('con1.mjs')) for (const name of (process.argv[3] ?? 'classic,races,sites,australia').split(',')) {
  const rules = g.kernelRules({ mercy: false, contest: sets[name], forecast: 3 }), pick = (s, seat) => g.mindForage(s, seat), t0 = performance.now();
  const kinds = {}, cash = Object.fromEntries(names.map(n => [n, []])); let late = 0, keep = 0, duels = 0, n = 0, moves = 0; const wins = {};
  for (const a of names) for (const b of names) for (let i = 0; i < N; i++) {
    const leads = []; const s = play(i * 16 + names.indexOf(a) * 4 + names.indexOf(b) + 1, a, b, pick, pick, rules, { move: (st, seat, m, o) => { if (o.ok && m.t !== 'sell' && m.t !== 'extra') { kinds[m.t] = (kinds[m.t] ?? 0) + 1; moves++; } }, night: st => leads.push(Math.sign(st.sides[0].cash - st.sides[1].cash)) });
    n++; cash[a].push(s.sides[0].cash); cash[b].push(s.sides[1].cash); (wins[a + '/' + b] ??= []).push(s.over.winner === 0 ? 1 : 0);
    if (a !== 'Tourist' && b !== 'Tourist') { duels++; const end = leads.at(-1); if (leads.slice(19).some((x, j, all) => x !== leads[18 + j] && x !== 0)) late++; if (leads[7] === end) keep++; }
  }
  const mean = q => q.reduce((x, y) => x + y, 0) / q.length;
  console.log(`\n== ${name}: ${n} matches, ${((performance.now() - t0) / n).toFixed(2)} ms each; lead changes after day 20: ${(late / duels * 100).toFixed(0)}%, day-8 leader wins ${(keep / duels * 100).toFixed(0)}%`);
  console.log('   moves', Object.entries(kinds).map(([k, v]) => `${k} ${(v / moves * 100).toFixed(1)}%`).join(', '));
  console.log('   cash', names.map(k => `${k} $${Math.round(mean(cash[k]) / 100) / 10}k`).join(', '), ' strongest/weakest', (Math.max(...names.map(k => mean(cash[k]))) / Math.min(...names.map(k => mean(cash[k])))).toFixed(2));
  if (bad.size) { console.log('   refused:', [...bad].slice(0, 6)); bad.clear(); }
}
