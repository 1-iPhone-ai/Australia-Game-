// Upper bound: choose each move by many true play-outs (common random numbers), own side only, against the fast player.
import { game } from './kb.mjs'; import { match, bad } from './play1.mjs';
const g = await game(), [who = 'Businessman', N = '12', futures = '48', from = '0'] = process.argv.slice(2), rules = g.kernelRules({ mercy: false }), steady = (s, seat) => g.mindForage(s, seat);
let thinking = 0, decisions = 0, differs = 0;
const finish = (s0, seat, first, future) => { const s = g.kernelCopy(s0), dice = new g.KernelFutureDice(4242, future); let n = 0; const me = s.sides[seat];
  if (first) { dice.at(s.day, seat, n++); g.kernelPlay(s, seat, first, dice.roll); } else me.used = 99;
  while (!s.over) { for (let k = 0; k < 60; k++) { let m = me.retry ? { t: 'challenge', site: me.retry.site, stake: Math.min(me.retry.stake, Math.floor(me.cash)), retry: true } : null; if (!m || g.kernelRefusal(s, seat, m)) m = g.mindForage(s, seat); if (!m) break; dice.at(s.day, seat, n++); if (!g.kernelPlay(s, seat, m, dice.roll).ok) break; } g.kernelEndTurn(s, seat); dice.at(s.day, 2, 0); g.kernelNight(s, dice.roll); n = 0; }
  return me.cash; };
const deep = (s, seat) => { const quick = g.mindForage(s, seat); if (quick && quick.t === 'sell') return quick; const t = performance.now(); decisions++;
  const list = g.mindCandidates(s, seat); if (quick && !list.some(m => JSON.stringify(m) === JSON.stringify(quick))) list.push(quick); list.push(null);
  const F = Number(futures); let alive = list.map(m => ({ m, sum: 0, n: 0 })); // halving: the worse half drops out after each round
  for (let f = 0, round = 12; f < F && alive.length > 1; ) { const to = Math.min(F, f + round); for (const a of alive) for (let i = f; i < to; i++) { a.sum += finish(s, seat, a.m, i * 31 + s.day * 1000); a.n++; } f = to; alive.sort((a, b) => b.sum / b.n - a.sum / a.n); alive = alive.slice(0, Math.max(2, Math.ceil(alive.length / 2))); }
  thinking += performance.now() - t; const pick = alive[0].m; if (JSON.stringify(pick) !== JSON.stringify(quick)) differs++; return pick; };
let won = 0; const mine = [], theirs = [];
for (let i = 0; i < Number(N); i++) { const seed = Number(from) + i + 1, seat = i % 2; const { s } = match(seed, who, who, seat ? steady : deep, seat ? deep : steady, rules); won += s.over.winner === seat; mine.push(s.sides[seat].cash); theirs.push(s.sides[1 - seat].cash); }
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
console.log(`${who}: ${futures} futures; won ${won}/${N}; mean cash ${mean(mine).toFixed(0)} against ${mean(theirs).toFixed(0)}; ${(thinking / decisions).toFixed(0)} ms a decision; differs ${(100 * differs / decisions).toFixed(0)}%`, bad.size ? [...bad] : '');
