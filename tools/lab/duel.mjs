// Two ways of playing against each other: the same character on both sides, every seed played from both seats.
//   node tools/lab/duel.mjs --a tour --b old:expert [--goal money|netWorth|regions|challenges] [--set classic|races|sites|australia]
//        [--matches 40 per character] [--from 0] [--jobs 3] [--who 0,1,2,3] [--mercy]
//        [--tune '{"MIND_GOAL":{"point":400}}'  knobs of the game's own tables, for side a only]
//        [--a-style '{"leave":0.7}'] [--b-style '{}'] [--rules '{"totalDays":30}'] [--talents '{…}']
//        [--a-reach '{"trust":0}'] [--b-reach '{}']  how much a contested player cares about the map
// Players: fast, tour, step, casual, rival:easy … rival:expert (contested rules), old:easy … old:expert (the rival of V11.0).
import { flag, inParts, lab, mean, median, option, PEOPLE, share } from './match.mjs';

const read = (name, otherwise = '{}') => JSON.parse(option(name, otherwise));
const matches = Number(option('matches', '40')), from = Number(option('from', '0')), who = option('who', '0,1,2,3').split(',').map(Number), a = option('a', 'tour'), b = option('b', 'fast'), goal = option('goal', 'money');

await inParts(import.meta.url, Number(option('jobs', '3')), async (part, parts) => {
  const { g, player, play, rules, refused } = await lab(), rule = rules({ set: option('set', 'classic'), goal, mercy: flag('mercy'), ...read('rules') }), talents = option('talents') ? read('talents') : undefined, tune = read('tune');
  // Knobs are module-wide: they are switched on while side a thinks and off again for side b.
  const usual = Object.fromEntries(Object.keys(tune).map(name => [name, { ...g[name] }])), with_ = (think, on) => (!Object.keys(tune).length ? think : (s, seat) => { if (!on) return think(s, seat); for (const n in tune) Object.assign(g[n], tune[n]); const m = think(s, seat); for (const n in tune) Object.assign(g[n], usual[n]); return m; });
  const rows = [], t0 = performance.now();
  for (const w of who) for (let i = part; i < matches; i += parts) for (const seat of [0, 1]) {
    const seed = 20000 + from + i, mine = with_(player(a, { style: read('a-style'), reach: read('a-reach'), seed }), true), theirs = with_(player(b, { style: read('b-style'), reach: read('b-reach'), seed }), false);
    const s = play({ seed, who: [PEOPLE[w], PEOPLE[w]], players: seat ? [theirs, mine] : [mine, theirs], rules: rule, talents });
    rows.push([w, s.over.winner === seat ? 1 : 0, g.kernelGoalValue(s, seat, goal), g.kernelGoalValue(s, 1 - seat, goal), s.sides[seat].cash, s.sides[1 - seat].cash, s.over.reason === 'days' ? 0 : 1, s.day]);
  }
  return { rows, ms: (performance.now() - t0) / rows.length, refused: [...refused] };
}, all => {
  const rows = all.flatMap(x => x.rows), of = (list, k) => mean(list.map(r => r[k]));
  const line = (name, list) => console.log(`${name.padEnd(12)} ${share(list.map(r => r[1])).padStart(13)}   ${goal === 'money' ? '' : `${goal} ${of(list, 2).toFixed(1)} : ${of(list, 3).toFixed(1)}   `}cash $${Math.round(of(list, 4))} : $${Math.round(of(list, 5))}${of(list, 6) ? `   ended early ${(of(list, 6) * 100).toFixed(0)}%, median day ${median(list.filter(r => r[6]).map(r => r[7]))}` : ''}`);
  console.log(`${a} against ${b}, goal ${goal}, ${option('set', 'classic')} rules, ${rows.length} matches, ${mean(all.map(x => x.ms)).toFixed(0)} ms each`);
  for (const w of who) line(PEOPLE[w], rows.filter(r => r[0] === w));
  line('all', rows);
  const refused = all.flatMap(x => x.refused); if (refused.length) console.log('refused moves:', refused.slice(0, 6));
});
