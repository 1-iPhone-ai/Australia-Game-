// Does the planner's loan help somebody who is nearly broke? The same matches, once with a planner that borrows below MIND_TUNE.broke
// and once with one that never does. Loans are paid back by the planner's own rule.
//
//   node tools/lab/broke.mjs [--matches 60 per character] [--days 1,8,15,22,26,28] [--cash 0,40,90] [--from 760000] [--foe old:medium] [--jobs 3]
//   node tools/lab/broke.mjs --whole      whole matches from the start: how often it comes to that, and what it is worth
import { lab, inParts, option, flag, mean, share, money, PEOPLE } from './match.mjs';

const count = Number(option('matches', '60')), from = Number(option('from', '760000')), jobs = Number(option('jobs', '3')), foe = option('foe', 'old:medium'), whole = flag('whole');
const days = whole ? [0] : option('days', '1,8,15,22,26,28').split(',').map(Number), amounts = whole ? [0] : option('cash', '0,40,90').split(',').map(Number);
const error = xs => { const m = mean(xs); return Math.sqrt(mean(xs.map(x => (x - m) ** 2)) / xs.length); };

await inParts(import.meta.url, jobs, async (part, parts) => {
  const { g, play, player, rules } = await lab(), rows = [];
  for (let n = 0; n < count; n++) {
    if (n % parts !== part) continue;
    for (let who = 0; who < 4; who++) for (const day of days) for (const cash of amounts) {
      const pair = [];
      for (const broke of [0, 100]) {
        g.MIND_TUNE.broke = broke;
        let given = whole, loans = 0;
        const mine = (s, seat) => {
          const side = s.sides[seat];
          if (!given && s.day === day) { given = true; side.cash = cash; side.loans = []; side.goods.fill(0); side.held = 0; }
          const move = g.mindTour(s, seat, g.MIND_STEADY);
          if (move?.t === 'borrow') loans++;
          return move;
        };
        const seed = from + n * 4 + who, end = play({ seed, who: [PEOPLE[who], PEOPLE[(who + 1 + (n % 3)) % 4]], players: [mine, player(foe, { seed })], rules: rules({ mercy: true }) });
        pair.push([g.kernelGoalValue(end, 0, 'money'), end.over.winner === 0 ? 1 : 0, loans]);
      }
      rows.push({ day, cash, who, pair });
    }
  }
  return rows;
}, parts => {
  const rows = parts.flat(), line = (label, of) => {
    const won = of.map(r => r.pair[1][1] - r.pair[0][1]), more = of.map(r => r.pair[1][0] - r.pair[0][0]);
    console.log(`${label}: ${money(mean(of.map(r => r.pair[0][0])))}, won ${share(of.map(r => r.pair[0][1]))}  ->  with loans ${money(mean(of.map(r => r.pair[1][0])))}, won ${share(of.map(r => r.pair[1][1]))}   difference ${(100 * mean(won)).toFixed(1)} ±${(100 * error(won)).toFixed(1)} points, ${money(mean(more))} ±${money(error(more))}; loans a match ${mean(of.map(r => r.pair[1][2])).toFixed(2)}`);
  };
  console.log(`${count * (whole ? 1 : 4)} matches per line, rival ${foe}, seeds from ${from}`);
  if (whole) PEOPLE.forEach((name, who) => line(name.padEnd(12), rows.filter(r => r.who === who)));
  else for (const day of days) for (const cash of amounts) line(`day ${String(day).padStart(2)} with ${`$${cash}`.padStart(4)}`, rows.filter(r => r.day === day && r.cash === cash));
  line('all', rows);
});
