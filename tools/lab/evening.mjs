// Is the chance as true in the evening as in the morning? During a day it leaves out what the plan had counted on (src/mind/news.ts), and
// that must not make it wrong. For every day: the chance in the morning, after the player's own day (before the other side's) and on the
// next morning, each compared with who won in the end. A chance that is right changes by nothing overnight, on average.
//   node tools/lab/evening.mjs [--set classic,balanced,australia] [--goal regions,…] [--players adviser,step,casual,fast,careful,…] [--n 96] [--from 0] [--jobs 3]
//     seeds 710000 + from + number; the kinds of players take turns, sixteen matches each
import { generator, inParts, lab, mean, option, PEOPLE } from './match.mjs';

const n = Number(option('n', '96')), from = Number(option('from', '0')), goals = option('goal', 'money,netWorth,challenges,regions').split(','), sets = option('set', 'balanced,australia').split(','), people = option('players', 'adviser,step,casual,fast,careful').split(',');
const LEVELS = ['easy', 'medium', 'hard', 'expert'];

async function work(part, parts) {
  const { g, rules, player, play } = await lab(), rows = [];
  for (const set of sets) for (const goal of goals) for (let i = part; i < n; i += parts) {
    const seed = 710000 + from + i, rnd = generator(seed), who = [PEOPLE[i % 4], PEOPLE[(i + 1 + Math.floor(rnd() * 3)) % 4]], level = LEVELS[(i >> 2) % 4], name = people[(i >> 4) % people.length], habits = new g.MindHabits(), contested = !['classic', 'balanced'].includes(set);
    const told = s => g.mindForecast(s, level, habits).chance, mine = player(name === 'adviser' ? `adviser:${level}` : name, { seed, habits }), days = []; let begun = false;
    const s = play({ seed, who, rules: rules({ set, goal, mercy: !contested }), players: [x => { if (!begun) { begun = true; habits.start(x); days.push({ day: x.day, dawn: told(x) }); } return mine(x, 0); }, player(`${set === 'classic' ? 'old' : 'rival'}:${level}`, { seed })], watch: {
      move: (x, seat, move, out) => { if (out.ok) habits.read({ entry: ['m'], state: x, outcome: out }); },
      end: (x, seat) => { if (seat === 0 && !x.over) days.at(-1).dusk = told(x); habits.read({ entry: ['e', seat], state: x }); },
      night: (x, night) => { habits.read({ entry: ['n'], state: x, night }); if (x.over) return; const dawn = told(x); days.at(-1).next = dawn; days.push({ day: x.day, dawn }); } } });
    for (const day of days) if (day.dusk !== undefined) rows.push({ set, goal, who: name === 'adviser' ? 'follows the adviser' : 'plays another way', won: s.over.winner === 0 ? 1 : 0, ...day });
  }
  return rows;
}

await inParts(import.meta.url, Number(option('jobs', '3')), work, parts => {
  const rows = parts.flat(), percent = x => (100 * x).toFixed(1).padStart(5), brier = (list, of) => mean(list.map(r => (of(r) - r.won) ** 2)).toFixed(4);
  for (const set of sets) for (const goal of goals) for (const who of ['follows the adviser', 'plays another way']) {
    const all = rows.filter(r => r.set === set && r.goal === goal && r.who === who), nights = list => list.filter(r => r.next !== undefined), over = nights(all);
    if (all.length > 0) console.log(`${set} ${goal}, ${who}: ${all.length} days, won ${percent(mean(all.map(r => r.won)))}%. Morning ${percent(mean(all.map(r => r.dawn)))}%, evening ${percent(mean(all.map(r => r.dusk)))}%; Brier score morning ${brier(all, r => r.dawn)}, evening ${brier(all, r => r.dusk)}, next morning ${brier(over, r => r.next)}`);
    if (all.length > 0) console.log(`   overnight on average, in points: ${[[1, 7], [8, 14], [15, 21], [22, 28]].map(([a, z]) => { const list = nights(all).filter(r => r.day >= a && r.day <= z); return `days ${a} to ${z} ${(100 * mean(list.map(r => r.next - r.dusk))).toFixed(2)}`; }).join(', ')}`);
  }
});
