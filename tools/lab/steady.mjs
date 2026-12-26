// Is the shown chance steady? It should move with what happens, not with every new thought of the planner.
//   node tools/lab/steady.mjs [--set classic,balanced,australia] [--goal money] [--n 48] [--from 0] [--jobs 3]
// The player follows the adviser. For every recommended move: the chance on the screen before and after it. After a move that worked it
// may fall in fewer than 1% of cases, by however little (the plan, P4). For every position: is ending the day told as better than going on?
import { generator, inParts, lab, mean, option, PEOPLE } from './match.mjs';

const n = Number(option('n', '48')), from = Number(option('from', '0')), goals = option('goal', 'money').split(','), sets = option('set', 'australia').split(',');
const LEVELS = ['easy', 'medium', 'hard', 'expert'];

async function work(part, parts) {
  const { g, rules, player, play } = await lab(), rows = [];
  for (const set of sets) for (const goal of goals) for (let i = part; i < n; i += parts) {
    const seed = 95000 + from + i, rnd = generator(seed), who = [PEOPLE[i % 4], PEOPLE[(i + 1 + Math.floor(rnd() * 3)) % 4]], level = LEVELS[(i >> 2) % 4], habits = new g.MindHabits(), contested = !['classic', 'balanced'].includes(set);
    const shown = s => Math.round(100 * Math.max(0.01, Math.min(0.99, g.mindForecast(s, level, habits).chance))), advice = player(`adviser:${level}`, { habits });
    let begun = false, was = 0;
    play({ seed, who, rules: rules({ set, goal, mercy: !contested }), players: [s => { if (!begun) { begun = true; habits.start(s); } return advice(s, 0); }, player(`${set === 'classic' ? 'old' : 'rival'}:${level}`, { seed })], watch: {
      before: (s, seat, move) => {
        if (seat !== 0 || s.over) return null;
        was = shown(s);
        if (g.kernelActionsLeft(s, 0) >= 1 && move.t !== 'sell') { const idle = g.kernelCopy(s); g.kernelEndTurn(idle, 0); idle.turn = 1; rows.push([set, goal, 'end the day now', shown(idle) - was]); }
        return null;
      },
      move: (s, seat, move, out) => { if (!out.ok) return; habits.read({ entry: ['m'], state: s, outcome: out }); if (seat === 0) rows.push([set, goal, move.t === 'challenge' ? (out.won ? 'site won' : 'site lost') : move.t, shown(s) - was]); },
      end: (s, seat) => habits.read({ entry: ['e', seat], state: s }), night: (s, night) => habits.read({ entry: ['n'], state: s, night }) } });
  }
  return rows;
}

await inParts(import.meta.url, Number(option('jobs', '3')), work, parts => {
  const rows = parts.flat();
  for (const set of sets) for (const goal of goals) {
    const mine = rows.filter(r => r[0] === set && r[1] === goal), good = mine.filter(r => r[2] !== 'site lost' && r[2] !== 'end the day now');
    console.log(`${set}, ${goal}: ${good.length} recommended moves that worked; the chance fell after ${(100 * mean(good.map(r => (r[3] < 0 ? 1 : 0)))).toFixed(2)}% of them, by more than one point after ${(100 * mean(good.map(r => (r[3] < -1 ? 1 : 0)))).toFixed(2)}%, at worst by ${-Math.min(0, ...good.map(r => r[3]))}`);
    for (const kind of [...new Set(mine.map(r => r[2]))]) { const list = mine.filter(r => r[2] === kind).map(r => r[3]); console.log(`  ${kind.padEnd(16)} ${String(list.length).padStart(5)}  on average ${mean(list).toFixed(2).padStart(6)}  ${kind === 'end the day now' ? `better than going on by more than one point ${(100 * mean(list.map(x => (x > 1 ? 1 : 0)))).toFixed(1)}%, by more than three ${(100 * mean(list.map(x => (x > 3 ? 1 : 0)))).toFixed(1)}%` : `fell by more than one point ${(100 * mean(list.map(x => (x < -1 ? 1 : 0)))).toFixed(1)}%, at worst ${Math.min(...list)}`}`); }
  }
});
