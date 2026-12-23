// The decisions of a contested match (src/kernel/decisions.ts): is there an option that is always the right one, and how well do the players choose?
//   node tools/lab/decide.mjs [--set australia] [--n 40 positions per kind] [--playouts 100] [--from 0] [--goal money] [--jobs 3] [--chapters]
//        [--deeds '{"harbour":[{"cash":-1,"here":2},…]}'] [--weights '{"ahead":3}'] [--kinds harbour,film]
// A position comes from a match of two planners, on the day the decision is asked. Every option, and no answer, is played out to the end
// with the same dice; what the dice of the attempts gave or took is taken out again. A single position is noisy, so ways to choose are
// compared: always the same option, the option the players take (mindDecide), the one the forecast likes best, or no answer at all.
// Money early in a match earns more money: `--dollar` says what a dollar in chapter 1 to 4 is worth at the end (measured with 100 gifts
// of $300 and $1,000 each), and everything is told in shares of what the decision is about, in money of that day.
// Seeds: matches 800000 + from + number.
import { inParts, lab, mean, option, PEOPLE } from './match.mjs';

const set = option('set', 'australia'), want = Number(option('n', '40')), playouts = Number(option('playouts', '100')), from = Number(option('from', '0')), goal = option('goal', 'money');
const deeds = JSON.parse(option('deeds', '{}')), weights = JSON.parse(option('weights', '{}')), chosen = option('kinds')?.split(','), dollar = option('dollar', goal === 'money' || goal === 'netWorth' ? '2,1.35,1.02,1' : '1,1,1,1').split(',').map(Number);

await inParts(import.meta.url, Number(option('jobs', '3')), async (part, parts) => {
  const { g, rules, player, play } = await lab(), rule = rules({ set, goal, mercy: false }), rows = [];
  for (const kind of g.KERNEL_DECISIONS) if (deeds[kind.id]) kind.options.forEach((one, i) => { one.deed = deeds[kind.id][i] ?? one.deed; });
  Object.assign(g.MIND_DECIDE, weights);
  const kinds = g.KERNEL_DECISIONS.filter(one => !chosen || chosen.includes(one.id)), calm = player('fast', { reach: g.MIND_SOLITARY });
  for (let k = part; k < want * kinds.length; k += parts) {
    const kind = kinds[k % kinds.length], turn = Math.floor(k / kinds.length), chapter = turn % 4, seed = 800000 + from + k, a = (turn >> 2) % 4, b = [0, 1, 2, 3].filter(x => x !== a)[(turn >> 4) % 3];
    let spot = null;
    // Which kind is asked is left to the dice in a match; here every kind gets its turn in every chapter.
    const ask = s => { if (s.chapter === chapter && s.asked && s.asked.kind !== kind.id) { const places = kind.regions.map(code => s.rules.tables.regionOf[code]).filter(r => !kind.star || r !== s.star), at = seed % places.length; s.asked = { ...s.asked, kind: kind.id, region: places[at], other: kind.pair ? places[(at + 1) % places.length] : -1 }; } };
    const stop = (s, who) => { if (spot) return null; ask(s); if (who === 0 && s.chapter === chapter && g.kernelAsked(s) && s.sides[0].goods.every(n => n < 1)) { spot = g.kernelCopy(s); return null; } return calm(s, who); };
    play({ seed, who: [PEOPLE[a], PEOPLE[b]], players: [stop, stop], rules: rule });
    if (!spot) continue;
    const value = s => g.kernelGoalValue(s, 0, goal) - g.kernelGoalValue(s, 1, goal), habits = new g.MindHabits();
    const after = option => { const s = g.kernelCopy(spot); return g.kernelPlay(s, 0, { t: 'decide', option }, () => 0).ok ? s : null; };
    const list = kind.options.map((_, i) => after(i)), said = g.mindOptions(spot, 0), chance = list.map(s => (s ? g.mindForecast(s, 'expert', habits).chance : null)), still = g.mindForecast(spot, 'expert', habits).chance;
    const none = g.kernelCopy(spot); none.sides[0].answer = 99;
    const worth = [...list, none].map(start => {
      if (!start) return null;
      let sum = 0;
      for (let i = 0; i < playouts; i++) {
        const s = g.kernelCopy(start), dice = new g.KernelFutureDice(900000 + seed * 1000 + i); let luck = 0;
        for (let first = true; !s.over; first = false) {
          for (const who of [0, 1]) {
            for (let n = first && who === 0 ? 1 : 0; n < 60 && !s.over; n++) {
              dice.at(s.day, who, n); const move = g.mindAgain(s, who) ?? calm(s, who); if (!move) break;
              const out = g.kernelPlay(s, who, move, dice.roll); if (!out.ok) break;
              if (move.t === 'challenge' && goal !== 'regions') luck += (who === 0 ? 1 : -1) * (goal === 'challenges' ? s.rules.tables.sites[move.site].points * ((out.won ? 1 : 0) - out.chance) : out.cash - out.expected);
            }
            g.kernelEndTurn(s, who);
          }
          dice.at(s.day, 2, 0); g.kernelNight(s, dice.roll);
        }
        sum += value(s) - luck;
      }
      return sum / playouts;
    });
    const unit = goal === 'money' || goal === 'netWorth' ? g.kernelRise(spot.rules, spot.rules.contest.decide, chapter) * dollar[chapter] : 1, top = (values, least) => values.reduce((best, x, i) => (x !== null && x > (best < 0 ? least : values[best]) ? i : best), -1);
    rows.push({ kind: kind.id, chapter, worth: worth.slice(0, -1).map(x => (x === null ? null : (x - worth.at(-1)) / unit)), said: said.map(x => (x === null ? null : x * dollar[chapter] / unit)), told: top(said, 0), seen: top(chance, -1), gap: chance.map(x => (x === null ? null : x - still)) });
  }
  return rows;
}, all => {
  const rows = all.flat(), pct = x => `${Math.round(100 * x)}%`, two = x => `${x < 0 ? '−' : '+'}${Math.abs(x).toFixed(2)}`, se = list => { const m = mean(list); return Math.sqrt(mean(list.map(x => (x - m) ** 2)) / list.length); }, with_ = list => `${two(mean(list))} ±${se(list).toFixed(2)}`;
  const tell = (name, some) => {
    const n = some[0].worth.length, of = pick => some.map(r => (pick(r) < 0 ? 0 : r.worth[pick(r)] ?? 0));
    console.log(`${name.padEnd(12)} ${Array.from({ length: n }, (_, i) => { const can = some.filter(r => r.worth[i] !== null); return `${i + 1}: ${with_(can.map(r => r.worth[i]))} (judged ${two(mean(can.filter(r => r.said[i] !== null).map(r => r.said[i])))}${can.length < some.length ? `, open ${pct(can.length / some.length)}` : ''}) taken ${pct(mean(some.map(r => (r.told === i ? 1 : 0))))}, forecast ${pct(mean(some.map(r => (r.seen === i ? 1 : 0))))}`; }).join('   ')}   | players ${with_(of(r => r.told))}, forecast ${with_(of(r => r.seen))}`);
  };
  console.log(`${set}, ${goal}: ${rows.length} positions, ${playouts} futures each. Worth against giving no answer, in shares of what the decision is about.`);
  for (const id of [...new Set(rows.map(r => r.kind))]) { const some = rows.filter(r => r.kind === id); tell(id, some); if (process.argv.includes('--chapters')) for (const c of [0, 1, 2, 3]) { const part = some.filter(r => r.chapter === c); if (part.length) tell(`  chapter ${c + 1}`, part); } }
  const all_ = pick => with_(rows.map(r => (pick(r) < 0 ? 0 : r.worth[pick(r)] ?? 0)));
  console.log(`all: players ${all_(r => r.told)}, forecast ${all_(r => r.seen)}, always the first ${all_(() => 0)}, second ${all_(() => 1)}, third ${all_(() => 2)}, the one that is best on average ${with_([...new Set(rows.map(r => r.kind))].flatMap(id => { const some = rows.filter(r => r.kind === id), means = some[0].worth.map((_, i) => mean(some.map(r => r.worth[i] ?? 0))), i = means.indexOf(Math.max(...means)); return some.map(r => r.worth[i] ?? 0); }))}`);
});
