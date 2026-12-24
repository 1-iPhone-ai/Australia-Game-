// Is the forecast honest? It is written down on every morning of many matches and compared with what really happened.
//   node tools/lab/calibrate.mjs --matches a.jsonl[,b.jsonl] [--fit]      matches of the mounted game, kept by  tools/lab/advice.mjs --out
//   node tools/lab/calibrate.mjs [--games 200] [--from 0] [--goals money,…] [--levels easy,…] [--players adviser,fast,step,casual,hazy,…]
//     [--foe old|rival] [--rules '{"set":"classic"}'] [--jobs 3] [--fit]  its own quick matches on the rulebook (seeds 40000 + from + number)
//     The rival is V11.0's (old), as in matches started before V12.0, or the one that thinks for itself (rival).
//   node tools/lab/calibrate.mjs --rows a.jsonl[,b.jsonl] [--fit]         positions kept by an earlier run with --json
// All: [--days 1,3,6,…] [--jobs 3] [--json out.jsonl].  --fit also prints the numbers of the forecast's tables that suit these
// positions best, and how they do when they are found on one half of the matches and judged on the other.
// --alike  counts four groups of players alike, whatever their numbers: the adviser's, those who look ahead (fast and the six
//          habits), those who see one step (step) and those who play as it comes (casual). Without it every position counts alike.
// Fit on one set of matches, judge on another.
import fs from 'node:fs';
import { flag, generator, inParts, lab, mean, option, PEOPLE } from './match.mjs';

const kept = option('matches'), games = Number(option('games', '200')), from = Number(option('from', '0')), asked = JSON.parse(option('rules', '{}')), contested = !['classic', 'balanced', undefined].includes(asked.set), foe = option('foe', ['classic', undefined].includes(asked.set) ? 'old' : 'rival');
const goals = option('goals', 'money').split(','), levels = option('levels', 'easy,medium,hard,expert').split(','), players = option('players', 'adviser').split(',');
const rowsOf = names => names.split(',').flatMap(file => fs.readFileSync(file, 'utf8').split('\n').filter(line => line.startsWith('{')).map(line => JSON.parse(line)));
const wanted = option('days') ? new Set(option('days').split(',').map(Number)) : null;

async function work(part, parts) {
  if (option('rows')) return part === 0 ? rowsOf(option('rows')) : [];
  const { g, rules, player, play } = await lab(), rows = [];
  const say = (match, s, habits) => {
    const t0 = performance.now(), said = g.mindForecast(s, match.level, habits), ms = performance.now() - t0, foe = g.mindFoe(s, match.level), today = g.mindToday(g.kernelCopy(s), g.MIND_STEADY, foe), later = g.mindLater(today, g.MIND_STEADY, foe), add = i => [0, 1].map(k => s.over ? 0 : g.kernelGoalValue(s, k, match.goal) + today.gain[k] + later.gains.at(i)[k]);
    return { ...match, day: s.day, now: said.now, chance: said.chance, end: said.end, ahead: said.ahead.map(x => x.map(v => Math.round(v * 100) / 100)), tonight: add(0), raw: add(-1), dice: [today.dice, [0, 1].map(k => today.dice[k] + later.dice.at(-1)[k])], known: { days: habits.days, quality: habits.quality }, spare: g.mindSpare(s), cash: s.sides.map(x => x.cash), ms };
  };
  const finish = (list, s, leads, goal) => { for (const row of list) rows.push({ ...row, won: s.over.winner === 0 ? 1 : 0, early: s.over.reason !== 'days', real: [0, 1].map(seat => g.kernelGoalValue(s, seat, goal)), then: leads.slice(row.day + 1) }); };
  if (kept) {
    const matches = rowsOf(kept);
    for (let i = part; i < matches.length; i += parts) {
      const m = matches[i], match = { seed: m.seed, who: PEOPLE[m.who], foe: PEOPLE[m.foe], goal: m.goal, level: m.difficulty, player: m.player }, list = [], leads = [];
      const habits = new g.MindHabits(), past = new g.KernelChronicle({ start: s => { habits.start(s); if (!wanted || wanted.has(s.day)) list.push(say(match, s, habits)); }, read: step => { habits.read(step); if (step.night && !step.state.over && (!wanted || wanted.has(step.state.day))) list.push(say(match, step.state, habits)); } });
      past.follow(m.journal);
      if (!past.agrees) throw new Error(`the journal of seed ${m.seed} does not play again`);
      past.values.forEach((pair, d) => { leads[d + 1] = Math.round((pair[0] - pair[1]) * 100) / 100; });
      const s = g.kernelReplay(m.journal);
      if (!s.over) throw new Error(`the match of seed ${m.seed} is not over`);
      finish(list, s, leads, m.goal);
    }
    return rows;
  }
  for (let i = part; i < games; i += parts) {
    const seed = 40000 + from + i, rnd = generator(seed), pick = list => list[Math.floor(rnd() * list.length)], who = [pick(PEOPLE), pick(PEOPLE)];
    const goal = goals[i % goals.length], level = levels[Math.floor(i / goals.length) % levels.length], name = players[Math.floor(i / goals.length / levels.length) % players.length];
    const match = { seed, who: who[0], foe: who[1], goal, level, player: name }, list = [], leads = [], habits = new g.MindHabits(), r = rules({ goal, mercy: !contested, ...asked });
    let begun = false;
    const dawn = s => { if (!s.over && (!wanted || wanted.has(s.day))) list.push(say(match, s, habits)); }, lead = s => { leads[s.day] = [0, 1].map(seat => g.kernelGoalValue(s, seat, goal)).reduce((a, b) => a - b); };
    const first = s => { if (!begun) { begun = true; habits.start(s); lead(s); dawn(s); } }, mine = player(name, { seed }), theirs = player(foe === 'old' || foe === 'rival' ? `${foe}:${level}` : foe, { seed });
    const s = play({ seed, who, rules: r, players: [(x, seat) => { first(x); return mine(x, seat); }, theirs], watch: { move: (x, seat, move, out) => { if (out.ok) habits.read({ entry: ['m'], state: x, outcome: out }); }, end: (x, seat) => habits.read({ entry: ['e', seat], state: x }), night: (x, night) => { habits.read({ entry: ['n'], state: x, night }); lead(x); dawn(x); } } });
    finish(list, s, leads, goal);
  }
  return rows;
}

const tenth = n => (Math.abs(n) >= 100 ? Math.round(n) : Math.round(n * 10) / 10), brier = (list, f = r => r.chance) => mean(list.map(r => (f(r) - r.won) ** 2)).toFixed(3), leads = r => (r.now[0] > r.now[1] ? 1 : r.now[0] < r.now[1] ? 0 : 0.5);
export function report(rows) {
  const matches = new Set(rows.map(r => `${r.player} ${r.goal} ${r.level} ${r.who} ${r.seed}`)).size, sorted = rows.map(r => r.ms).sort((a, b) => a - b);
  console.log(`${rows.length} positions of ${matches} matches, won ${(mean(rows.map(r => r.won)) * 100).toFixed(0)}%. Brier score ${brier(rows)} (whoever leads: ${brier(rows, leads)}). One forecast ${sorted[sorted.length >> 1].toFixed(2)} ms, longest ${sorted.at(-1).toFixed(1)} ms`);
  for (const key of ['goal', 'player', 'level', 'who', 'foe', 'day']) {
    const values = [...new Set(rows.map(r => r[key]))]; if (values.length < 2) continue;
    if (key === 'day') values.sort((a, b) => a - b);
    for (const value of values) {
      const list = rows.filter(r => r[key] === value), whole = list.filter(r => !r.early), gain = seat => (mean(whole.map(r => r.real[seat] - r.now[seat])) / mean(whole.map(r => r.end[seat] - r.now[seat]))).toFixed(2);
      const inside = mean(whole.map(r => { const lead = r.real[0] - r.real[1], [low, , high] = r.ahead.at(-1); return lead >= low && lead <= high ? 1 : 0; }));
      if (key !== 'day' || values.length <= 14 || [1, 2, 4, 7, 10, 14, 18, 22, 26, 28, 29].includes(value)) console.log(`${key.padEnd(7)}${String(value).padEnd(12)} n ${String(list.length).padStart(5)}  won ${(mean(list.map(r => r.won)) * 100).toFixed(0).padStart(3)}%  Brier ${brier(list)} (leader ${brier(list, leads)})  real gain / forecast: you ${gain(0)}, rival ${gain(1)}   inside "8 in 10" ${(inside * 100).toFixed(0)}%   median error of the lead ${tenth([...whole.map(r => Math.abs(r.real[0] - r.real[1] - r.end[0] + r.end[1]))].sort((a, b) => a - b)[whole.length >> 1])}`);
    }
  }
  const bins = Array.from({ length: 10 }, () => []); for (const r of rows) bins[Math.min(9, Math.floor(r.chance * 10))].push(r);
  console.log(`said → came true: ${bins.map((b, i) => (b.length ? `${i * 10}-${i * 10 + 10}%: ${(mean(b.map(r => r.won)) * 100).toFixed(0)}% of ${b.length}` : '')).filter(Boolean).join('   ')}`);
}

const LEVELS = ['easy', 'medium', 'hard', 'expert'], short = n => Math.round(n * 100) / 100, pair = f => [f(0), f(1)];
/** What the game's formulas are handed for the last evening of a row's match. */
const facts = r => ({ who: [r.who, r.foe], level: r.level, duel: true, now: r.now, today: pair(k => r.tonight[k] - r.now[k]), dice: r.dice[0], later: pair(k => r.raw[k] - r.tonight[k]), laterDice: pair(k => r.dice[1][k] - r.dice[0][k]), spare: r.spare ?? r.cash, evenings: r.ahead.length, days: r.known.days, quality: r.known.quality });
const whole = r => r.goal === 'regions' || r.goal === 'challenges';
const alike = flag('alike'), groupOf = r => (['adviser', 'step', 'casual'].includes(r.player) ? r.player : 'ahead');
/** How much a position counts. */
function weigh(rows) {
  const n = {}; for (const r of rows) n[groupOf(r)] = (n[groupOf(r)] ?? 0) + 1;
  for (const r of rows) r.weight = alike ? rows.length / Object.keys(n).length / n[groupOf(r)] : 1;
  return rows;
}

/** How far a forecast is from what happened: the surprise about who won, and whether 8 in 10 results land inside "8 in 10" early, midway and late. */
function wrong(list, tell, g) {
  const parts = [[0, 0], [0, 0], [0, 0]]; let log = 0, square = 0, sum = 0;
  for (const { r, f } of list) {
    const { lead, wide } = tell(f), chance = Math.max(0.005, Math.min(0.995, g.mindToWin(lead, wide, whole(r), f)));
    const n = r.weight ?? 1; sum += n; log -= n * Math.log(r.won ? chance : 1 - chance); square += n * (chance - r.won) ** 2;
    if (!r.early) { const part = parts[r.day < 10 ? 0 : r.day < 21 ? 1 : 2]; part[1] += n; if (Math.abs(r.real[0] - r.real[1] - lead) <= 1.2816 * wide) part[0] += n; }
  }
  return { loss: log / sum + 2 * mean(parts.map(([hit, all]) => (all ? (hit / all - 0.8) ** 2 : 0))), brier: square / sum, inside: parts.reduce((a, x) => a + x[0], 0) / Math.max(1, parts.reduce((a, x) => a + x[1], 0)) };
}

/** Matches for money, net worth and points: tries the numbers one after the other; the paces follow from each try by least squares. */
function fitRace(list, g, start) {
  const grid = { lapse: [0.4, 0.6, 0.8, 1, 1.2, 1.4, 1.7, 2, 2.4, 2.9], bend: [0.7, 0.85, 1, 1.2, 1.4, 1.7, 2], leaves: [0, 0.15, 0.3, 0.45, 0.6, 0.8, 1, 1.3], stranger: [0.75, 0.8, 0.85, 0.9, 0.95, 1], known: [0.1, 0.2, 0.4, 0.7, 1, 1.5, 2.5], dice: [0.4, 0.7, 1, 1.3, 1.7, 2.1], play: [0.03, 0.06, 0.1, 0.14, 0.18, 0.22], daily: [0.1, 0.2, 0.3, 0.45, 0.6], doubt: [0.3, 0.4, 0.5, 0.65, 0.8] };
  const flat = x => ({ you: PEOPLE.map(() => x), rival: Object.fromEntries(LEVELS.map(level => [level, PEOPLE.map(() => x)])) }), full = list.filter(({ r }) => !r.early);
  const paced = N => { // both sides' results are linear in their paces, so two looks at the formula are enough for the best ones
    const none = { ...N, ...flat(0) }, plain = { ...N, ...flat(1) }, sums = new Map(), add = (key, x, y, n) => { const at = sums.get(key) ?? [0, 0]; at[0] += n * x * y; at[1] += n * x * x; sums.set(key, at); }, best = key => { const [xy, xx] = sums.get(key) ?? [1, 1]; return xx > 0 ? xy / xx : 1; };
    for (const { r, f } of full) { const a = g.mindRace(none, f).side, b = g.mindRace(plain, f).side; add(r.who, b[0] - a[0], r.real[0] - a[0], r.weight ?? 1); add(`${r.level} ${r.foe}`, b[1] - a[1], r.real[1] - a[1], r.weight ?? 1); }
    return { ...N, you: PEOPLE.map(best), rival: Object.fromEntries(LEVELS.map(level => [level, PEOPLE.map(foe => best(`${level} ${foe}`))])) };
  };
  const told = N => f => { const e = g.mindRace(N, f); return { lead: e.side[0] - e.side[1], wide: e.wide }; };
  let best = paced(start ?? { lapse: 1, bend: 1.2, leaves: 0.6, stranger: 0.9, known: 0.7, dice: 1, play: 0.1, daily: 0.3, doubt: 0.5 }), loss = wrong(list, told(best), g).loss;
  for (let round = 0, moved = true; round < 3 && moved; round++) {
    moved = false;
    for (const key of Object.keys(grid)) for (const value of grid[key]) { const N = paced({ ...best, [key]: value }), x = wrong(list, told(N), g).loss; if (x < loss - 1e-6) { loss = x; best = N; moved = true; } }
  }
  return { N: best, told: told(best) };
}

/** Matches for regions: goes a step up or down with every number as long as that helps, then halves the steps. */
function fitLand(list, g, start) {
  const step = { easy: 1, medium: 1, hard: 1, expert: 1, skill: 3, plan: 0.2, near: 0.15, long: 4, bend: 0.5, spread: 0.15, grow: 0.12, most: 0.4, stranger: 0.08, known: 0.4, doubt: 0.8 };
  const least = { skill: 0, plan: 0, near: 0, long: 2, bend: 0.3, spread: 0.2, grow: 0.05, most: 0.5, stranger: 0.4, known: 0.05, doubt: 0 }, most = { near: 1, grow: 1.2, long: 29, bend: 4, stranger: 1 };
  const table = ({ easy, medium, hard, expert, ...N }) => ({ level: { easy, medium, hard, expert }, ...N }), told = w => { const N = table(w); return f => g.mindLand(N, f); };
  const rate = w => wrong(list, told(w), g).loss + 0.005 * mean(list.filter(({ r }) => !r.early).map(({ r, f }) => Math.abs(r.real[0] - r.real[1] - told(w)(f).lead)));
  let best = start ?? { easy: 3, medium: 3, hard: 1, expert: 1, skill: 10, plan: 0.6, near: 0.3, long: 14, bend: 1.2, spread: 0.8, grow: 0.5, most: 2.7, stranger: 0.88, known: 0.3, doubt: 2.5 }, loss = rate(best);
  for (let round = 0; round < 14; round++) {
    let moved = false;
    for (const key of Object.keys(step)) for (const way of [1, -1]) {
      const w = { ...best, [key]: Math.max(least[key] ?? -99, Math.min(most[key] ?? 99, best[key] + way * step[key])) }, x = rate(w);
      if (x < loss - 1e-6) { loss = x; best = w; moved = true; break; }
    }
    if (!moved) for (const key of Object.keys(step)) step[key] /= 2;
  }
  return { N: table(best), told: told(best), w: best };
}

/** The numbers of the forecast's tables that suit these rows best, and how they do on matches they were not found on. */
function fit(rows, g) {
  const text = N => `{ ${Object.entries(N).map(([key, x]) => `${key}: ${Array.isArray(x) ? `[${x.map(short).join(', ')}]` : typeof x === 'object' ? text(x) : short(x)}`).join(', ')} }`;
  for (const [name, goals, best] of [['cash', ['money', 'netWorth'], fitRace], ['points', ['challenges'], fitRace], ['regions', ['regions'], fitLand]]) {
    const list = weigh(rows.filter(r => goals.includes(r.goal))).map(r => ({ r, f: facts(r) })); if (!list.length) continue;
    const all = best(list, g), halves = [0, 1].map(h => list.filter(({ r }) => Math.floor(r.seed / 64) % 2 === h)), judged = [];
    halves.forEach((half, h) => { const { told } = best(halves[1 - h], g, name === 'regions' ? all.w : all.N); for (const x of half) { const { lead, wide } = told(x.f); judged.push({ ...x.r, chance: Math.max(0.005, Math.min(0.995, g.mindToWin(lead, wide, whole(x.r), x.f))), hit: Math.abs(x.r.real[0] - x.r.real[1] - lead) <= 1.2816 * wide }); } });
    const said = wrong(list, all.told, g);
    console.log(`\n  ${name}: ${text(all.N)}\n  // from ${new Set(list.map(({ r }) => `${r.seed} ${r.level} ${r.player}`)).size} matches; Brier ${said.brier.toFixed(4)}, inside "8 in 10" ${(said.inside * 100).toFixed(0)}%`);
    const groups = [...new Set(judged.map(groupOf))];
    console.log(`  // found on one half, judged on the other: Brier ${brier(judged)}, the four groups alike ${mean(groups.map(name => Number(brier(judged.filter(r => groupOf(r) === name))))).toFixed(3)}, inside ${(mean(judged.filter(r => !r.early).map(r => (r.hit ? 1 : 0))) * 100).toFixed(0)}%`);
    for (const key of ['player', 'level', 'day']) console.log(`  //   ${[...new Set(judged.map(r => r[key]))].sort((a, b) => (key === 'day' ? a - b : 0)).map(value => { const part = judged.filter(r => r[key] === value); return `${value} ${brier(part)}`; }).join('  ')}`);
  }
}

await inParts(import.meta.url, Number(option('jobs', '3')), work, async parts => {
  const rows = parts.flat(); report(rows);
  if (flag('fit')) fit(rows, (await lab()).g);
  if (option('json')) fs.writeFileSync(option('json'), `${rows.map(r => JSON.stringify(r)).join('\n')}\n`);
});
