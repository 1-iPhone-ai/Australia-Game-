// The arrows of a contested map: how often the rival really goes where they point, on the lab's own matches.
//   node tools/lab/arrows.mjs [--set australia] [--games 60 per level] [--from 0] [--levels easy,…] [--goals money,…] [--jobs 3]
//        [--try '[{"far":true,"blur":0.4,"slip":0.1}, …]']    other numbers for MIND_GUESS (src/mind/heading.ts), one line each
// The rival plays with its own brain; the player is the adviser, the one-step player or a casual one in turn. Seeds 600000 + from +
// number. (For the other matches: heading.mjs.)
import { generator, inParts, lab, mean, option, PEOPLE } from './match.mjs';

const games = Number(option('games', '60')), from = Number(option('from', '0')), levels = option('levels', 'easy,medium,hard,expert').split(','), goals = option('goals', 'money').split(',');
const tries = JSON.parse(option('try', '[null]')), percent = x => `${(100 * x).toFixed(0)}%`;

await inParts(import.meta.url, Number(option('jobs', '3')), async (part, parts) => {
  const { g, rules, player, play } = await lab(), out = [];
  for (let i = part; i < games * levels.length; i += parts) {
    const seed = 600000 + from + i, rnd = generator(seed), level = levels[i % levels.length], n = Math.floor(i / levels.length), a = Math.floor(rnd() * 4), b = (a + 1 + Math.floor(rnd() * 3)) % 4, seen = [];
    const look = s => { if (!s.over) seen.push({ to: -1, lists: tries.map(one => (one ? g.mindGuesses(s, 1, one) : g.mindHeading(s, 1, level)).map(x => [x.region, Math.round(x.chance * 1000) / 1000])) }); };
    const mine = player(['adviser', 'step', 'casual'][n % 3], { seed }); let begun = false;
    play({
      seed, who: [PEOPLE[a], PEOPLE[b]], rules: rules({ set: option('set', 'australia'), goal: goals[n % goals.length] }),
      players: [(s, seat) => { if (!begun) { begun = true; look(s); } return mine(s, seat); }, player(`rival:${level}`, { seed })],
      watch: { night: look, move: (s, seat, move, done) => { if (seat === 1 && move.t === 'travel' && done.ok) for (const x of seen) if (x.to < 0) x.to = move.to; } }
    });
    out.push({ level, seen });
  }
  return out;
}, all => {
  for (const level of levels) tries.forEach((one, k) => {
    const seen = all.flat().filter(m => m.level === level).flatMap(m => m.seen).map(x => ({ to: x.to, shown: x.lists[k].map(([region, chance]) => ({ region, chance: Math.min(0.9, chance) })).filter(x => x.chance >= 0.08).sort((x, y) => y.chance - x.chance).slice(0, 3) }));
    const every = seen.flatMap(x => x.shown.map(y => [y.chance, y.region === x.to ? 1 : 0])), bins = Array.from({ length: 10 }, () => []); for (const e of every) bins[Math.min(9, Math.floor(e[0] * 10))].push(e);
    console.log(`${level.padEnd(7)}${one ? JSON.stringify(one) : 'as shown now'}  the likeliest right in ${percent(mean(seen.map(x => (x.shown[0]?.region === x.to ? 1 : 0))))} of ${seen.length} mornings; squared error ${mean(every.map(([p, hit]) => (p - hit) ** 2)).toFixed(3)}; said → true ${bins.map(b => (b.length ? `${percent(mean(b.map(e => e[0])))}→${percent(mean(b.map(e => e[1])))} (${b.length})` : '')).filter(Boolean).join('  ')}`);
  });
});
