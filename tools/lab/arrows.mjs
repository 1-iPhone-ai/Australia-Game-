// The arrows on the map: how often a rival that thinks for itself really goes where they point, on the lab's own matches.
//   node tools/lab/arrows.mjs [--set australia|balanced] [--games 60 per level] [--from 0] [--levels easy,…] [--goals money,…] [--jobs 3]
//        [--try '[{"blur":0.4,"slip":0.1,"hears":1,"look":0.5}, …]']    other numbers for MIND_GUESS (src/mind/heading.ts), one line each
//        [--fit]    the numbers that suit these matches best, found on one half of them and judged on the other
// The rival plays with its own brain; the player is the adviser, the one-step player or a casual one in turn. Seeds 600000 + from +
// number. (For matches against V11.0's rival: heading.mjs.)
import { flag, generator, inParts, lab, mean, option, PEOPLE } from './match.mjs';

const games = Number(option('games', '60')), from = Number(option('from', '0')), levels = option('levels', 'easy,medium,hard,expert').split(','), goals = option('goals', 'money').split(',');
const tries = JSON.parse(option('try', '[null]')), percent = x => `${(100 * x).toFixed(0)}%`, blurs = flag('fit') ? [0, 0.15, 0.3, 0.6, 0.9, 1.2, 1.6, 2.1] : [], looks = option('set', 'australia') === 'australia' || goals.join() === 'regions' ? [0, 0.2, 0.35, 0.5, 0.65, 0.8] : [0]; // where a level looks ahead, one whole look can count, too

/** The squared error over all regions, as the map shows them, for every mixture of errors, guesses that believe it, one whole look, and trips that go anywhere. */
function fit(level, matches) {
  const cost = (x, k, h, slip, w) => {
    const [plain, told] = x.raw[k], n = plain.length, list = plain.map((to, i) => (told && i < h * n ? told[i] : to)), share = fits => (1 - w) * list.filter(fits).length / n + (fits(x.look) ? w : 0), any = share(to => to >= 0); let sum = 0;
    for (let r = 0; r < 8; r++) { const p = r === x.from ? 0 : Math.min(0.9, (1 - slip) * share(to => to === r) + slip * any / 7); sum += ((p < 0.08 ? 0 : p) - (r === x.to ? 1 : 0)) ** 2; }
    return sum;
  };
  const hears = option('set', 'australia') === 'australia' ? [0, 0.5, 1] : [0], slips = Array.from({ length: 14 }, (_, i) => 0.02 + i * 0.06);
  const best = seen => { let top = null; blurs.forEach((blur, k) => { for (const h of hears) for (const slip of slips) for (const look of looks) { const e = mean(seen.map(x => cost(x, k, h, slip, look))); if (!top || e < top.e) top = { blur, slip: Math.round(slip * 100) / 100, hears: h, look, e, k }; } }); return top; };
  const halves = [0, 1].map(i => matches.filter((_, k) => k % 2 === i).flat()), all = best(matches.flat()), judged = halves.map((half, i) => { const b = best(halves[1 - i]); return mean(half.map(x => cost(x, b.k, b.hears, b.slip, b.look))); });
  console.log(`${level.padEnd(7)}{ blur: ${all.blur}, slip: ${all.slip}, hears: ${all.hears}, look: ${all.look} }  squared error ${all.e.toFixed(3)} on ${matches.flat().length} mornings; found on one half, judged on the other ${mean(judged).toFixed(3)}`);
}

await inParts(import.meta.url, Number(option('jobs', '3')), async (part, parts) => {
  const { g, rules, player, play } = await lab(), out = [];
  for (let i = part; i < games * levels.length; i += parts) {
    const seed = 600000 + from + i, rnd = generator(seed), level = levels[i % levels.length], n = Math.floor(i / levels.length), a = Math.floor(rnd() * 4), b = (a + 1 + Math.floor(rnd() * 3)) % 4, seen = [];
    const rival = player(`rival:${level}`, { seed }), claim = () => rival.reader?.claim?.aim ?? null;
    const look = s => { if (!s.over) seen.push({ to: -1, from: s.sides[1].region, look: flag('fit') && looks.length > 1 && level !== 'easy' ? g.mindLooked(s, 1, level, claim()) : -1, raw: blurs.map(blur => [0, 1].map(hears => (hears === 1 && claim() === null ? null : g.mindGuessed(s, 1, level, { blur, hears }, claim())))), lists: tries.map(one => (one ? g.mindGuesses(s, 1, level, one, claim()) : g.mindHeading(s, 1, level, claim())).map(x => [x.region, Math.round(x.chance * 1000) / 1000])) }); };
    const mine = player(['adviser', 'step', 'casual'][n % 3], { seed }); let begun = false;
    play({
      seed, who: [PEOPLE[a], PEOPLE[b]], rules: rules({ set: option('set', 'australia'), goal: goals[n % goals.length] }),
      players: [(s, seat) => { if (!begun) { begun = true; look(s); } return mine(s, seat); }, rival],
      watch: { night: look, move: (s, seat, move, done) => { if (seat === 1 && move.t === 'travel' && done.ok) for (const x of seen) if (x.to < 0) x.to = move.to; } }
    });
    out.push({ level, seen });
  }
  return out;
}, all => {
  if (flag('fit')) for (const level of levels) fit(level, all.flat().filter(m => m.level === level).map(m => m.seen));
  for (const level of levels) tries.forEach((one, k) => {
    const seen = all.flat().filter(m => m.level === level).flatMap(m => m.seen).map(x => ({ to: x.to, shown: x.lists[k].map(([region, chance]) => ({ region, chance: Math.min(0.9, chance) })).filter(x => x.chance >= 0.08).sort((x, y) => y.chance - x.chance).slice(0, 3) }));
    const every = seen.flatMap(x => x.shown.map(y => [y.chance, y.region === x.to ? 1 : 0])), bins = Array.from({ length: 10 }, () => []); for (const e of every) bins[Math.min(9, Math.floor(e[0] * 10))].push(e);
    console.log(`${level.padEnd(7)}${one ? JSON.stringify(one) : 'as shown now'}  the likeliest right in ${percent(mean(seen.map(x => (x.shown[0]?.region === x.to ? 1 : 0))))} of ${seen.length} mornings; squared error ${mean(every.map(([p, hit]) => (p - hit) ** 2)).toFixed(3)}; said → true ${bins.map(b => (b.length ? `${percent(mean(b.map(e => e[0])))}→${percent(mean(b.map(e => e[1])))} (${b.length})` : '')).filter(Boolean).join('  ')}`);
  });
});
