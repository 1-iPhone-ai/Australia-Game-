import { game } from './kb.mjs';
const g = await game(), T = g.kernelTables(false), rules = g.kernelRules({ mercy: false });
const show = m => m.t === 'challenge' ? `${T.sites[m.site].name.slice(0, 22)} $${m.stake}${m.ability ? ' sure' : ''}` : m.t === 'travel' ? `to ${T.regions[m.to]}` : m.t === 'craft' ? `craft ${T.goods[T.recipes[m.recipe].output]}` : m.t;
const s = g.kernelNewMatch('Businessman', 'Businessman', rules), dice = new g.KernelFutureDice(3);
let shown = 0;
while (!s.over && shown < 6) { for (const seat of [0, 1]) { for (let n = 0; n < 60; n++) { dice.at(s.day, seat, n);
  if (seat === 0 && [1, 4, 10, 16, 22, 27].includes(s.day) && s.sides[0].used === 1 && !s.sides[0].goods.some(x => x)) { const r = g.mindRank(s, 0); shown++; console.log(`day ${s.day} in ${T.regions[s.sides[0].region]} cash ${s.sides[0].cash} vs ${s.sides[1].cash}; forager: ${show(g.mindForage(s, 0) ?? { t: 'end' })}; none win ${r.none.win.toFixed(3)} lead ${r.none.lead.toFixed(0)}`); for (const o of r.options.slice(0, 9)) console.log('   ', show(o.move).padEnd(34), o.win.toFixed(4), o.lead.toFixed(0)); }
  const m = g.mindForage(s, seat); if (!m) break; g.kernelPlay(s, seat, m, dice.roll); } g.kernelEndTurn(s, seat); } dice.at(s.day, 2, 0); g.kernelNight(s, dice.roll); }
