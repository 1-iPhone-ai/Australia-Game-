// The big trial of the contested rules (master plan, P5: "each candidate plays at least 2,000 headless matches for every
// character and difficulty before anyone plays it by hand"). It can be stopped and started again: what is in the file is not played twice.
//   node tools/lab/trial.mjs --out trial.jsonl [--sets races,sites,australia] [--sides equal,adviser] [--levels easy,medium,hard,expert]
//        [--matches 2000 per character and level] [--from 1000000] [--goal money] [--jobs 3]
//        [--contest '{…}' --talents '{…}'  change the numbers of a set, for tuning only] [--brain rival115  the rival of V11.5]
//   node tools/lab/trial.mjs --report trial.jsonl
// equal    both seats are played by the rival's brain of that level: how the rules play when nobody is better
// adviser  the player follows the Atlas's advice against a rival of that level: how hard each level is
// The rival is always one of the other three characters. The best-move measure and the planner against somebody who sees one
// step need other matches: tools/lab/gate.mjs --only best,step. Tuning uses --from below 1000000, judging 1000000 and above.
import fs from 'node:fs';
import { about, aside, inParts, lab, option, PEOPLE, without } from './match.mjs';

const LEVELS = ['easy', 'medium', 'hard', 'expert'], BLOCK = 30, list = (name, otherwise) => option(name, otherwise).split(',');
const out = option('out'), matches = Number(option('matches', '2000')), from = Number(option('from', '1000000')), goal = option('goal', 'money'), jobs = Number(option('jobs', '3')), change = JSON.parse(option('contest', '{}')), brain = option('brain', 'rival'), people = option('talents') ? JSON.parse(option('talents')) : undefined;
const read = file => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(line => line.startsWith('{')).map(line => JSON.parse(line)) : []);
const name = b => [b.set, b.goal, b.sides, b.level, b.who, b.at].join(' ');

/** One block: matches number at … at + n − 1 of a character on a level. The dice depend on the number, the character and the level, never on the rule set. */
function block({ g, rules, player, play, refused }, b) {
  const rule = rules({ set: b.set, goal, ...(option('contest') ? { contest: change } : {}) }), half = () => 0.5, foes = [0, 1, 2, 3].filter(x => x !== b.who), kinds = {}, pairs = Object.fromEntries(foes.map(foe => [foe, { n: 0, won: 0, late: 0, keep: 0, cash: [0, 0] }]));
  let asked = 0, changed = 0;
  for (let k = b.at; k < b.at + b.n; k++) {
    const foe = foes[k % 3], seed = 3000000 + from + 16 * k + 4 * b.who + LEVELS.indexOf(b.level), rival = () => player(`${brain}:${b.level}`, { seed: seed + 0.5 }), taken = [new Set(), new Set()], leads = [];
    let season = 0, turn = 0;
    const alone = brain === 'rival115' && b.level === 'expert' ? 'hard' : b.level; // the same brain, which has nobody to watch
    const mine = b.sides === 'equal' ? player(`${brain}:${b.level}`, { seed, side: 0 }) : player('adviser');
    const chosen = (s, seat, level) => about(brain === 'rival115' ? g.mindRival(s, seat, level, half) : g.mindRivalMove(s, seat, level, mine.reader, half));
    const thinks = (s, seat) => { // every fifth decision of the first seat: would it be another one if the rival were not there?
      const move = mine(s, seat);
      if (b.sides === 'equal' && move && !aside(move) && turn++ % 5 === 0) { asked++; if (chosen(s, seat, b.level) !== chosen(without(g, s, seat, taken[1 - seat]), seat, alone)) changed++; }
      return move;
    };
    const s = play({
      seed, who: [PEOPLE[b.who], PEOPLE[foe]], players: [Object.assign(thinks, { reader: mine.reader }), rival()], rules: rule, ...(people ? { talents: people } : {}),
      watch: {
        move: (st, seat, m, done) => { if (!done.ok) return; if (!aside(m)) kinds[m.t] = (kinds[m.t] ?? 0) + 1; if (m.t === 'challenge' && done.won) taken[seat].add(m.site); },
        night: st => { leads.push(Math.sign(g.kernelGoalValue(st, 0, goal) - g.kernelGoalValue(st, 1, goal))); if (st.season !== season) { season = st.season; taken.forEach(x => x.clear()); } }
      }
    }), p = pairs[foe], end = leads.at(-1);
    p.n++; if (s.over.winner === 0) p.won++; if (leads.slice(19).some((x, j) => x !== leads[18 + j] && x !== 0)) p.late++; if (leads[7] === end) p.keep++;
    for (const seat of [0, 1]) p.cash[seat] += g.kernelGoalValue(s, seat, 'money');
  }
  const wrong = [...refused]; refused.clear();
  return { ...b, pairs, kinds, asked, changed, ...(wrong.length ? { refused: wrong } : {}) };
}

if (option('report')) report(read(option('report')));
else await inParts(import.meta.url, jobs, async (part, parts) => {
  const tools = await lab(), done = new Set(read(out).map(name)), blocks = [];
  // every candidate, level and character grows at the same pace, so an unfinished file already compares like with like
  for (let at = 0; at < matches; at += BLOCK) for (const set of list('sets', 'races,sites,australia')) for (const sides of list('sides', 'equal,adviser')) for (const level of list('levels', LEVELS.join(','))) for (let who = 0; who < 4; who++) blocks.push({ set, goal, sides, level, who, at, n: Math.min(BLOCK, matches - at) });
  const t0 = performance.now(); let made = 0;
  for (const [i, b] of blocks.entries()) { if (i % parts !== part || done.has(name(b))) continue; fs.appendFileSync(out, `${JSON.stringify(block(tools, b))}\n`); made += b.n; }
  return [made, (performance.now() - t0) / 1000];
}, all => {
  console.log(`${all.reduce((n, x) => n + x[0], 0)} matches in ${Math.max(...all.map(x => x[1])).toFixed(0)} s`);
  report(read(out));
});

export function report(blocks) {
  const sum = (some, f) => some.reduce((n, x) => n + f(x), 0), pct = (n, of) => (of ? `${(100 * n / of).toFixed(1)}% ±${(100 * Math.sqrt(n / of * (1 - n / of) / of)).toFixed(1)}` : '–');
  const wrong = blocks.filter(b => b.refused); if (wrong.length) console.log(`refused moves in ${wrong.length} blocks:`, wrong[0].refused);
  for (const goal of new Set(blocks.map(b => b.goal))) for (const set of new Set(blocks.map(b => b.set))) for (const sides of ['equal', 'adviser']) {
    const mine = blocks.filter(b => b.set === set && b.sides === sides && b.goal === goal); if (!mine.length) continue;
    const total = sum(mine, b => b.n), kinds = {}; for (const b of mine) for (const k in b.kinds) kinds[k] = (kinds[k] ?? 0) + b.kinds[k];
    console.log(`\n${set}, ${sides === 'equal' ? 'both sides equal' : 'the adviser against the rival'}, ${goal}: ${total} matches (${Math.min(...LEVELS.flatMap(level => PEOPLE.map((_, who) => sum(mine.filter(b => b.level === level && b.who === who), b => b.n)))).toString()} or more per character and level)`);
    const row = (title, some) => {
      const pairs = some.flatMap(b => Object.entries(b.pairs).map(([foe, p]) => ({ ...p, who: b.who, foe: Number(foe) }))), core = pairs.filter(p => p.who !== 0 && p.foe !== 0), n = sum(core, p => p.n);
      const seats = PEOPLE.map((_, w) => { const own = pairs.filter(p => p.who === w), other = pairs.filter(p => p.foe === w), games = sum(own, p => p.n) + (sides === 'equal' ? sum(other, p => p.n) : 0); return [(sum(own, p => p.won) + (sides === 'equal' ? sum(other, p => p.n - p.won) : 0)) / games, (sum(own, p => p.cash[0]) + (sides === 'equal' ? sum(other, p => p.cash[1]) : 0)) / games]; });
      console.log(`  ${title.padEnd(8)}${sides === 'equal' ? `changed by the rival ${pct(sum(some, b => b.changed), sum(some, b => b.asked))}   lead changes late ${pct(sum(core, p => p.late), n)}   day-8 leader wins ${pct(sum(core, p => p.keep), n)}   (with the Tourist ${pct(sum(pairs, p => p.late), sum(pairs, p => p.n))}, ${pct(sum(pairs, p => p.keep), sum(pairs, p => p.n))})   first seat wins ${pct(sum(pairs, p => p.won), sum(pairs, p => p.n))}` : `wins ${pct(sum(pairs, p => p.won), sum(pairs, p => p.n))}`}`);
      console.log(`          ${PEOPLE.map((person, w) => `${person} ${(100 * seats[w][0]).toFixed(1)}% $${(seats[w][1] / 1000).toFixed(1)}k`).join('   ')}   richest to poorest ${(Math.max(...seats.map(x => x[1])) / Math.min(...seats.map(x => x[1]))).toFixed(2)}`);
    };
    row('all', mine); for (const level of LEVELS) if (mine.some(b => b.level === level)) row(level, mine.filter(b => b.level === level));
    const moves = sum(Object.values(kinds), x => x); console.log(`  moves made: ${Object.entries(kinds).sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k} ${(100 * n / moves).toFixed(1)}%`).join(', ')}`);
  }
}
