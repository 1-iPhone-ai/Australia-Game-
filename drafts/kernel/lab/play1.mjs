// Headless matches between two styles on the kernel: win rates, final cash, speed.
import { game } from './kb.mjs';
const g = await game();
const names = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];
export function match(seed, a, b, pickA, pickB, rules) {
  const s = g.kernelNewMatch(a, b, rules), dice = new g.KernelFutureDice(seed), roll = dice.roll;
  let moves = 0;
  while (!s.over) {
    for (const seat of [0, 1]) {
      const pick = seat ? pickB : pickA;
      for (let n = 0; n < 60; n++) { dice.at(s.day, seat, n); const side = s.sides[seat]; let m = null;
        if (side.retry) m = { t: 'challenge', site: side.retry.site, stake: Math.min(side.retry.stake, Math.floor(side.cash)), retry: true };
        if (!m || g.kernelRefusal(s, seat, m)) m = pick(s, seat); if (!m) break; const o = g.kernelPlay(s, seat, m, roll); moves++; if (!o.ok) { bad.set(m.t + ': ' + o.why, (bad.get(m.t + ': ' + o.why) ?? 0) + 1); break; } }
      g.kernelEndTurn(s, seat);
    }
    dice.at(s.day, 2, 0); g.kernelNight(s, roll);
  }
  return { s, moves };
}
export const bad = new Map();
if (process.argv[1].endsWith('play1.mjs')) {
  const N = Number(process.argv[2] ?? 200), steady = (s, seat) => g.mindForage(s, seat);
  const rules = g.kernelRules({ mercy: false });
  console.log('rows = you, columns = rival; share won, median final cash, ms per match');
  for (const a of names) { const row = []; for (const b of names) { const t = performance.now(); let won = 0; const cash = []; let moves = 0; for (let i = 0; i < N; i++) { const { s, moves: m } = match(i + 1, a, b, steady, steady, rules); won += s.over.winner === 0; cash.push(s.sides[0].cash); moves += m; } cash.sort((x, y) => x - y); row.push(`${(won / N * 100).toFixed(0)}% $${cash[N >> 1].toFixed(0)} ${(moves / N).toFixed(0)}m ${((performance.now() - t) / N).toFixed(2)}ms`); } console.log(a.padEnd(12), row.join('  |  ')); }
  if (bad.size) console.log([...bad]);
}
