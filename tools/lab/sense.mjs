// Does the rival answer to the player's position? In positions of its own matches one thing about the player is changed, and it is asked again what it does.
//   node tools/lab/sense.mjs [--levels easy,medium,hard,expert] [--positions 200] [--from 0] [--goal money] [--player look] [--jobs 4]
//        [--minds '{"medium":{"style":{"nerve":0.6}}}']    other numbers for a level (src/mind/rival.ts)
// One line per level: how often it does something else when the player stands elsewhere, has more or less influence somewhere, or has other cash.
// Only moves that take an action are compared, with the same notes. Seeds 610000 + from + number. V11.0's rival never answered (0 of 336 positions).
import { about, inParts, lab, mean, option, PEOPLE } from './match.mjs';

const levels = option('levels', 'easy,medium,hard,expert').split(','), positions = Number(option('positions', '200')), from = Number(option('from', '0')), goal = option('goal', 'money'), who = option('player', 'look');
await inParts(import.meta.url, Number(option('jobs', '4')), async (part, parts) => {
  const { g, player, play, rules } = await lab(), rule = rules({ set: 'australia', goal }), out = [], table = g.MIND_MINDS[goal];
  for (const [level, { style, sight, ...rest }] of Object.entries(JSON.parse(option('minds', '{}')))) table[level] = { ...table[level], ...rest, style: { ...table[level].style, ...style }, sight: { ...table[level].sight, ...sight } };
  for (let k = part; k < positions; k += parts) for (const level of levels) {
    const a = k % 4, b = (a + 1 + (k >> 2) % 3) % 4, seed = 610000 + from + k, day = 2 + (k * 11) % 26, turn = k % 3, me = player(who), rival = player(`rival:${level}`, { seed: 5 }), notes = rival.reader; let row = null, n = 0;
    const think = s => about(g.mindRivalMove(s, 1, level, notes, () => 0.5));
    const them = Object.assign((s, x) => {
      if (row) return null;
      if (s.day === day && g.kernelActionsLeft(s, 1) >= 1 && !g.kernelAsked(s) && s.sides[1].goods.every(z => z < 1) && n++ === turn) {
        const was = think(g.kernelCopy(s)), other = { moved: [], ground: [], poor: 0, rich: 0 };
        for (let to = 0; to < 8; to++) if (to !== s.sides[0].region) { const c = g.kernelCopy(s); c.sides[0].region = to; other.moved.push(think(c) !== was ? 1 : 0); }
        for (let at = 0; at < 8; at++) for (const more of [2, -2]) { const c = g.kernelCopy(s); c.sides[0].influence[at] = Math.max(0, c.sides[0].influence[at] + more); if (c.sides[0].influence[at] !== s.sides[0].influence[at]) other.ground.push(think(c) !== was ? 1 : 0); }
        for (const [key, f] of [['poor', 1 / 3], ['rich', 3]]) { const c = g.kernelCopy(s); c.sides[0].cash *= f; other[key] = think(c) !== was ? 1 : 0; }
        row = other; return null;
      }
      return rival(s, x);
    }, { reader: notes });
    play({ seed, who: [PEOPLE[a], PEOPLE[b]], rules: rule, players: [(s, x) => (row ? null : me(s, x)), them] });
    if (row) out.push([level, k, row]);
  }
  return out;
}, all => {
  const rows = all.flat(), pct = x => `${(100 * x).toFixed(0)}%`;
  for (const level of levels) {
    const r = rows.filter(x => x[0] === level).map(x => x[2]), se = f => { const m = mean(r.map(f)); return `${pct(m)} ±${(100 * Math.sqrt(mean(r.map(x => (f(x) - m) ** 2)) / r.length)).toFixed(0)}`; };
    console.log(`${level.padEnd(8)} ${r.length} positions: another move when the player stands in one other region ${se(x => mean(x.moved))}, in some other region ${se(x => (x.moved.some(Boolean) ? 1 : 0))}; when its influence changes by 2 in one region ${se(x => mean(x.ground))}, in some region ${se(x => (x.ground.some(Boolean) ? 1 : 0))}; with a third of the cash ${se(x => x.poor)}, three times ${se(x => x.rich)}`);
  }
});
