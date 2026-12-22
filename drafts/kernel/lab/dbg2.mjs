// Projection against the real average of many futures, first move by first move.
import { game } from './kb.mjs';
const g = await game(), T = g.kernelTables(false), rules = g.kernelRules({ mercy: false }), who = process.argv[2] ?? 'Businessman', wantDay = Number(process.argv[3] ?? 4), N = Number(process.argv[4] ?? 600);
const show = m => m === null ? 'end the turn' : m.t === 'challenge' ? `${T.sites[m.site].name.slice(0, 22)} $${m.stake}${m.ability ? ' sure' : ''}` : m.t === 'travel' ? `to ${T.regions[m.to]}` : m.t === 'craft' ? `craft ${T.goods[T.recipes[m.recipe].output]}` : m.t;
const finish = (s0, seat, first, future) => { const s = g.kernelCopy(s0), dice = new g.KernelFutureDice(99, future); let n = 0; const go = (side, m) => { dice.at(s.day, side, n++); return g.kernelPlay(s, side, m, dice.roll); };
  if (first) go(seat, first); else s.sides[seat].used = 99;
  for (let st = seat; !s.over; st = 0) { for (; st < 2; st++) { for (let k = 0; k < 60; k++) { const side = s.sides[st]; let m = side.retry ? { t: 'challenge', site: side.retry.site, stake: Math.min(side.retry.stake, Math.floor(side.cash)), retry: true } : null; if (!m || g.kernelRefusal(s, st, m)) m = g.mindForage(s, st); if (!m || !go(st, m).ok) break; } g.kernelEndTurn(s, st); n = 0; } dice.at(s.day, 2, 0); g.kernelNight(s, dice.roll); } return s; };
const s = g.kernelNewMatch(who, who, rules), dice = new g.KernelFutureDice(3);
outer: while (!s.over) { for (const seat of [0, 1]) { for (let n = 0; n < 60; n++) { dice.at(s.day, seat, n);
  if (seat === 0 && s.day >= wantDay && s.sides[0].used === 1 && !s.sides[0].goods.some(x => x)) break outer;
  const m = g.mindForage(s, seat); if (!m) break; g.kernelPlay(s, seat, m, dice.roll); } g.kernelEndTurn(s, seat); } dice.at(s.day, 2, 0); g.kernelNight(s, dice.roll); }
const r = g.mindRank(s, 0), pick = g.mindForage(s, 0), rows = [...r.options.slice(0, 10), { ...r.none, move: null }];
console.log(`${who} day ${s.day} in ${T.regions[s.sides[0].region]} cash ${s.sides[0].cash} level ${s.sides[0].level}; fast player: ${show(pick)}`);
for (const o of rows) { let end = 0, sq = 0; for (let f = 0; f < N; f++) { const c = finish(s, 0, o.move, f).sides[0].cash; end += c; sq += c * c; } end /= N; console.log('  ', show(o.move).padEnd(34), 'projected', o.end.toFixed(0).padStart(7), ' real', end.toFixed(0).padStart(7), '±', (Math.sqrt((sq / N - end * end) / N)).toFixed(0)); }
