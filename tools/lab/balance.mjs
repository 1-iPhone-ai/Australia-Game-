// Are the four characters equally strong? Every character meets every other one, from both seats, both sides playing alike.
//   node tools/lab/balance.mjs --set classic|australia|sites|races [--player tour|fast] [--matches 20 per ordered pair] [--from 0] [--jobs 3]
//        [--talents '[{"Tourist":{"prize":1}}, …]'  several sets of talents, one line each] [--contest '{…}'] [--rules '{…}'] [--goal money]
// Prints per character the average result, its share of wins against the other three, and the richest divided by the poorest.
import { inParts, lab, mean, money, option, PEOPLE } from './match.mjs';

const read = (name, otherwise = '{}') => JSON.parse(option(name, otherwise)), sets = [read('talents', 'null')].flat(), matches = Number(option('matches', '20')), from = Number(option('from', '0')), set = option('set', 'classic'), goal = option('goal', 'money'), who = option('player', set === 'classic' ? 'tour' : 'fast');
await inParts(import.meta.url, Number(option('jobs', '3')), async (part, parts) => {
  const { g, player, play, rules } = await lab(), rule = rules({ set, goal, contest: read('contest'), ...read('rules') }), out = [];
  for (const talents of sets) {
    const rows = [];
    for (let k = part; k < matches * 12; k += parts) {
      const a = Math.floor(k % 12 / 3), b = [0, 1, 2, 3].filter(x => x !== a)[k % 3], seed = 350000 + from + k, s = play({ seed, who: [PEOPLE[a], PEOPLE[b]], players: [player(who, { style: read('style') }), player(who, { style: read('style') })], rules: rule, talents: talents ?? undefined });
      rows.push([a, b, s.over.winner, g.kernelGoalValue(s, 0, goal), g.kernelGoalValue(s, 1, goal)]);
    }
    out.push(rows);
  }
  return out;
}, all => {
  console.log(`${set} rules, ${who} on both sides, goal ${goal}, ${matches * 12} matches per line; share of wins ±${(50 / Math.sqrt(matches * 6)).toFixed(0)}`);
  sets.forEach((talents, i) => {
    const rows = all.flatMap(x => x[i]), avg = PEOPLE.map((_, w) => mean(rows.flatMap(r => [...(r[0] === w ? [r[3]] : []), ...(r[1] === w ? [r[4]] : [])]))), won = PEOPLE.map((_, w) => mean(rows.filter(r => r[0] === w || r[1] === w).map(r => (r[r[2]] === w ? 1 : 0))));
    console.log(PEOPLE.map((name, w) => `${name.slice(0, 5)} ${goal === 'money' || goal === 'netWorth' ? money(avg[w]).padStart(7) : avg[w].toFixed(1)} ${(won[w] * 100).toFixed(0).padStart(3)}%`).join('  '), ` ratio ${(Math.max(...avg) / Math.min(...avg)).toFixed(2)}`, talents ? JSON.stringify(talents) : '(as they are)');
  });
});
