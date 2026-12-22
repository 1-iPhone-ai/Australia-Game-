// The new fast player against V11.0's rival brain, in both seats.  node vs-old.mjs <matches per cell> <difficulty> [seed offset]
import { game } from './kb.mjs'; import { match, bad } from './play1.mjs'; import { oldBrain } from './old.mjs';
const g = await game(), [N = '20', difficulty = 'expert', from = '0'] = process.argv.slice(2), names = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];
const steady = (s, seat) => g.mindForage(s, seat), rules = g.kernelRules({ mercy: false }), med = a => a.sort((x, y) => x - y)[a.length >> 1];
const t0 = performance.now(); let won = 0, all = 0;
for (const c of names) { let w = 0; const mine = [], theirs = []; for (let i = 0; i < Number(N); i++) { const seed = Number(from) + i + 1, seat = i % 2; const { s } = match(seed, c, c, seat ? oldBrain(g, difficulty, seed) : steady, seat ? steady : oldBrain(g, difficulty, seed), rules); w += s.over.winner === seat; mine.push(s.sides[seat].cash); theirs.push(s.sides[1 - seat].cash); } won += w; all += Number(N); console.log(c.padEnd(12), `new player won ${w}/${N}; median cash ${Math.round(med(mine))} against ${Math.round(med(theirs))}`); }
console.log(difficulty, `${(won / all * 100).toFixed(0)}% of ${all}; ${((performance.now() - t0) / all).toFixed(0)} ms per match`, bad.size ? [...bad] : '');
