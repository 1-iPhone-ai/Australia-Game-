// How hard is each level of the rival for the same player? The player has seat 0, the rival seat 1, all pairings on the same seeds, characters never against themselves.
//   node tools/lab/levels.mjs [--set australia] [--goal money] [--matches 10 per pair of characters] [--from 0] [--players adviser,mostly,half,step,beginner,novice] [--rivals easy,medium,hard,expert]
//        [--minds '{"medium":{"holds":4,"style":{"nerve":0.7},"sight":{"sure":0.5}}}' tries other numbers for a level]
//        [--bend '{"inside":1.6}' how strongly campaigns bend] [--liking 1 (factor on what the characters like)] [--jobs 3]
// adviser = plays as the adviser plans (some evenings ahead where the sides meet, a tour where they do not); mostly = four times in five, half = every other time, and one step ahead otherwise; step = one step ahead;
// beginner, novice = one step ahead every other time, one time in four, and any sensible move otherwise; casual = any sensible move.
// A rival can also be any other name of tools/lab/match.mjs, such as old:expert.
import { generator, inParts, lab, mean, option, PEOPLE } from './match.mjs';
const set = option('set', 'australia'), goal = option('goal', 'money'), matches = Number(option('matches', '10')), from = Number(option('from', '0')), minds = JSON.parse(option('minds', '{}'));
const players = option('players', 'adviser,mostly,half,step,beginner,novice').split(','), rivals = option('rivals', 'easy,medium,hard,expert').split(',');
/** Somebody who takes `share` of the moves from one way to play and the rest from another. */
const mixed = (share, one, two, seed) => { const r = generator(seed); return (s, x) => (r() < share ? one : two)(s, x); };

await inParts(import.meta.url, Number(option('jobs', '3')), async (part, parts) => {
  const { g, player, play, rules } = await lab(), rule = rules({ set, goal }), table = (rule.contest ? g.MIND_MINDS : g.MIND_MINDS_APART)[goal], out = [], time = { ms: 0, moves: 0, long: 0, nights: 0, nightMs: 0 };
  for (const [level, { style, sight, ...rest }] of Object.entries(minds)) { table[level] = { ...table[level], ...rest, style: { ...table[level].style, ...style }, sight: { ...table[level].sight, ...sight } }; }
  Object.assign(g.MIND_BEND, JSON.parse(option('bend', '{}')));
  const liking = Number(option('liking', '1')); if (liking !== 1) for (const { likes } of Object.values(g.MIND_MANNERS)) for (const aim of Object.keys(likes)) likes[aim] *= liking;
  const best = () => { const look = player('look'), tour = player('tour'); return (s, x) => (g.mindLooksAhead(s) ? look : tour)(s, x); }, step = () => player('step'), any = seed => player('casual', { seed: seed + 1 });
  const people = { adviser: best, mostly: seed => mixed(0.8, best(), step(), seed + 2), half: seed => mixed(0.5, best(), step(), seed + 2), step, beginner: seed => mixed(0.5, step(), any(seed), seed + 2), novice: seed => mixed(0.25, step(), any(seed), seed + 2), casual: any };
  for (let k = part; k < matches * 12; k += parts) {
    const a = Math.floor(k % 12 / 3), b = [0, 1, 2, 3].filter(x => x !== a)[k % 3], seed = 460000 + from + k;
    for (const p of players) for (const r of rivals) {
      const rival = player(table[r] ? `rival:${r}` : r, { seed: seed + 9 }), timed = (s, x) => { const t = performance.now(), move = rival(s, x), ms = performance.now() - t; time.ms += ms; time.moves++; time.long = Math.max(time.long, ms); return move; };
      if (rival.reader) timed.reader = { start: s => rival.reader.start(s), read: step => { const t = performance.now(); rival.reader.read(step); if (step.night) { time.nights++; time.nightMs = Math.max(time.nightMs, performance.now() - t); } } };
      const s = play({ seed, who: [PEOPLE[a], PEOPLE[b]], rules: rule, players: [people[p](seed), timed] });
      out.push([p, r, a, s.over.winner === 0 ? 1 : 0, b]);
    }
  }
  return { out, time };
}, all => {
  const rows = all.flatMap(x => x.out), won = (p, r) => rows.filter(x => x[0] === p && x[1] === r).map(x => x[3]), pct = x => `${(100 * x).toFixed(0)}%`;
  console.log(`${set}, ${goal}, ${matches * 12} matches a cell from ${from}: how often the player wins (±${(50 / Math.sqrt(matches * 12)).toFixed(1)} at 50%)`);
  console.log(''.padEnd(12), rivals.map(r => r.padStart(10)).join(''), '   steps between the levels', rivals.length === 4 ? '      second to fourth' : '');
  for (const p of players) {
    const m = rivals.map(r => mean(won(p, r))), steps = m.slice(1).map((x, i) => { const was = won(p, rivals[i]), is = won(p, rivals[i + 1]), d = was.map((y, j) => y - is[j]), mid = mean(d); return `${(100 * mid).toFixed(1)} ±${(100 * Math.sqrt(mean(d.map(z => (z - mid) ** 2)) / d.length)).toFixed(1)}`; }), exact = x => `${(100 * x).toFixed(1)}%`;
    console.log(p.padEnd(12), m.map(x => exact(x).padStart(10)).join(''), '  ', steps.map(x => x.padStart(12)).join(''), rivals.length === 4 ? `${(100 * (m[1] - m[3])).toFixed(1)}`.padStart(16) : '');
  }
  for (const [i, what] of [[2, 'the player is'], [4, 'the rival is']]) console.log(`${players[0]}, ${what}`, PEOPLE.map((name, w) => `${name} ${rivals.map(r => pct(mean(rows.filter(x => x[0] === players[0] && x[1] === r && x[i] === w).map(x => x[3])))).join('/')}`).join('   '));
  const t = all.map(x => x.time), sum = f => t.reduce((n, x) => n + f(x), 0);
  console.log(`rival: ${(sum(x => x.ms) / sum(x => x.moves)).toFixed(1)} ms a decision, longest ${Math.max(...t.map(x => x.long)).toFixed(0)} ms; longest night of thinking ${Math.max(...t.map(x => x.nightMs)).toFixed(0)} ms`);
});
