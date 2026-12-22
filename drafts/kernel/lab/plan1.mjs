// Planner against the fast player, same character, both seats.  node plan1.mjs <matches per character> [seed offset]
import { game } from './kb.mjs'; import { match, bad } from './play1.mjs';
const g = await game(), [N = '20', from = '0'] = process.argv.slice(2), names = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];
let thinking = 0, decisions = 0, worst = 0; const steady = (s, seat) => g.mindForage(s, seat), rules = g.kernelRules({ mercy: false }), med = a => a.sort((x, y) => x - y)[a.length >> 1];
const plan = (s, seat) => { const t = performance.now(), m = g.mindPlan(s, seat), d = performance.now() - t; thinking += d; decisions++; worst = Math.max(worst, d); return m; };
let won = 0, all = 0; const kinds = {};
for (const c of names) { let w = 0; const mine = [], theirs = []; for (let i = 0; i < Number(N); i++) { const seed = Number(from) + i + 1, seat = i % 2; const { s } = match(seed, c, c, seat ? steady : plan, seat ? plan : steady, rules); w += s.over.winner === seat; mine.push(s.sides[seat].cash); theirs.push(s.sides[1 - seat].cash); } won += w; all += Number(N); console.log(c.padEnd(12), `planner won ${w}/${N}; median cash ${Math.round(med(mine))} against ${Math.round(med(theirs))}`); }
console.log(`${(won / all * 100).toFixed(0)}% of ${all}; ${(thinking / decisions).toFixed(1)} ms a decision, worst ${worst.toFixed(0)} ms, ${(decisions / all).toFixed(0)} decisions a match`, bad.size ? [...bad] : '');
