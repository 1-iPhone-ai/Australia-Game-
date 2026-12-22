// Is the forecast honest? It is written down on every morning of many matches and compared with what really happened.
//   node tools/lab/calibrate.mjs --matches a.jsonl[,b.jsonl] [--fit]      matches of the mounted game, kept by  tools/lab/advice.mjs --out
//   node tools/lab/calibrate.mjs [--games 200] [--from 0] [--goals money,…] [--levels easy,…] [--players adviser,fast,step,casual] [--foe old]
//     [--rules '{"set":"classic"}'] [--jobs 3] [--fit]                    its own quick matches on the rulebook (seeds 40000 + from + number)
//   node tools/lab/calibrate.mjs --rows a.jsonl[,b.jsonl] [--fit]         positions kept by an earlier run with --json
// All: [--days 1,3,6,…] [--jobs 3] [--json out.jsonl] [--tune '{"MIND_LAND":{"trust":0.7}}'].  --fit also prints the numbers of the
// forecast's tables that suit these positions best (money and points; for regions try numbers with --tune).
// Fit on one set of matches, judge on another.
import fs from 'node:fs';
import { flag, generator, inParts, lab, mean, option, PEOPLE } from './match.mjs';

const kept = option('matches'), games = Number(option('games', '200')), from = Number(option('from', '0')), foe = option('foe', 'old');
const goals = option('goals', 'money').split(','), levels = option('levels', 'easy,medium,hard,expert').split(','), players = option('players', 'adviser').split(',');
const tune = JSON.parse(option('tune', '{}')), rowsOf = names => names.split(',').flatMap(file => fs.readFileSync(file, 'utf8').split('\n').filter(line => line.startsWith('{')).map(line => JSON.parse(line)));
const wanted = option('days') ? new Set(option('days').split(',').map(Number)) : null;

async function work(part, parts) {
  if (option('rows')) return part === 0 ? rowsOf(option('rows')) : [];
  const { g, rules, player, play } = await lab(), rows = [];
  for (const [table, change] of Object.entries(tune)) Object.assign(g[table], change);
  const say = (match, s, habits) => {
    const t0 = performance.now(), said = g.mindForecast(s, match.level, habits), ms = performance.now() - t0, today = g.mindToday(g.kernelCopy(s)), later = g.mindLater(today.evening), add = i => [0, 1].map(k => s.over ? 0 : g.kernelGoalValue(s, k, match.goal) + today.gain[k] + later.gains.at(i)[k]);
    return { ...match, day: s.day, now: said.now, chance: said.chance, end: said.end, ahead: said.ahead.map(x => x.map(v => Math.round(v * 100) / 100)), tonight: add(0), raw: add(-1), dice: [today.dice, [0, 1].map(k => today.dice[k] + later.dice.at(-1)[k])], known: { days: habits.days, made: habits.made, could: habits.could }, cash: s.sides.map(x => x.cash), ms };
  };
  const finish = (list, s, leads, goal) => { for (const row of list) rows.push({ ...row, won: s.over.winner === 0 ? 1 : 0, early: s.over.reason !== 'days', real: [0, 1].map(seat => g.kernelGoalValue(s, seat, goal)), then: leads.slice(row.day + 1) }); };
  if (kept) {
    const matches = rowsOf(kept);
    for (let i = part; i < matches.length; i += parts) {
      const m = matches[i], match = { seed: m.seed, who: PEOPLE[m.who], foe: PEOPLE[m.foe], goal: m.goal, level: m.difficulty, player: m.player }, list = [], leads = [];
      const habits = new g.MindHabits(), past = new g.KernelChronicle({ start: s => { habits.start(s); if (!wanted || wanted.has(s.day)) list.push(say(match, s, habits)); }, read: (step, luck) => { habits.read(step, luck); if (step.night && !step.state.over && (!wanted || wanted.has(step.state.day))) list.push(say(match, step.state, habits)); } });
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
    const match = { seed, who: who[0], foe: who[1], goal, level, player: name }, list = [], leads = [], habits = new g.MindHabits(), r = rules({ goal, mercy: true, ...JSON.parse(option('rules', '{}')) });
    let begun = false;
    const dawn = s => { if (!s.over && (!wanted || wanted.has(s.day))) list.push(say(match, s, habits)); }, lead = s => { leads[s.day] = [0, 1].map(seat => g.kernelGoalValue(s, seat, goal)).reduce((a, b) => a - b); };
    const first = s => { if (!begun) { begun = true; habits.start(s); lead(s); dawn(s); } }, mine = player(name, { seed }), theirs = player(foe === 'old' ? `old:${level}` : foe, { seed });
    const worth = (s, seat, move, out) => (move.t !== 'challenge' || goal === 'regions' ? 0 : goal === 'challenges' ? ((out.won ? 1 : 0) - out.chance) * s.rules.tables.sites[move.site].points : out.cash - out.expected);
    const s = play({ seed, who, rules: r, players: [(x, seat) => { first(x); return mine(x, seat); }, theirs], watch: { move: (x, seat, move, out) => { if (out.ok) habits.read({ state: x, outcome: out }, worth(x, seat, move, out)); }, night: x => { habits.read({ state: x, night: {} }, 0); lead(x); dawn(x); } } });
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

/** The numbers of the forecast's tables that suit these rows best: first the pace of each kind of player, then the widths. */
function fit(rows, normal) {
  const slope = (list, x, y) => { let up = 0, down = 0; for (const r of list) { up += x(r) * y(r); down += x(r) ** 2; } return down > 0 ? up / down : 1; }, two = x => Math.round(x * 100) / 100, sum = (list, f) => list.reduce((a, r) => a + f(r), 0);
  for (const [name, goals] of [['cash', ['money', 'netWorth']], ['points', ['challenges']]]) {
    const all = rows.filter(r => goals.includes(r.goal)), whole = all.filter(r => !r.early), least = name === 'points' ? 0.5 : 50; if (!whole.length) continue;
    const good = p => whole.filter(r => r.who === p && r.player === 'adviser'), you = PEOPLE.map(p => slope(good(p), r => r.raw[0] - r.tonight[0], r => r.real[0] - r.tonight[0]));
    const rival = Object.fromEntries(['easy', 'medium', 'hard', 'expert'].map(level => [level, PEOPLE.map(p => slope(whole.filter(r => r.level === level && r.foe === p), r => r.raw[1] - r.now[1], r => r.real[1] - r.now[1]))]));
    const day = PEOPLE.map(p => { const last = good(p).filter(r => r.day === 28); return sum(last, r => r.known.made) / (sum(last, r => r.known.could) || 1); });
    const chance = (r, w) => {
      const at = PEOPLE.indexOf(r.who), k = r.known, skill = k.could <= least ? 1 : 1 + k.days / (k.days + w.known) * (Math.max(0, Math.min(1, k.made / k.could / day[at])) - 1), pace = skill * you[at], his = rival[r.level][PEOPLE.indexOf(r.foe)];
      const left = r.raw[0] - r.tonight[0], later = pace * left, other = his * (r.raw[1] - r.now[1]), dice = skill ** 2 * r.dice[0][0] + pace ** 2 * (r.dice[1][0] - r.dice[0][0]) + his ** 2 * r.dice[1][1];
      const first = skill * (r.tonight[0] - r.now[0]), wide = Math.sqrt(w.dice * dice + w.play ** 2 * (later ** 2 + other ** 2) + w.daily ** 2 * ((first + later) ** 2 + other ** 2) / r.ahead.length + w.stranger ** 2 * left ** 2 * w.known / (w.known + k.days));
      return Math.max(0.005, Math.min(0.995, normal((r.now[0] - r.now[1] + first + later - other) / Math.max(1e-6, wide))));
    };
    const wrong = w => sum(all, r => -Math.log(r.won ? chance(r, w) : 1 - chance(r, w))), grid = { dice: [0.5, 0.7, 0.85, 1, 1.25, 1.5, 2, 2.5, 3], play: [0.06, 0.09, 0.12, 0.16, 0.2, 0.25], stranger: [0.15, 0.3, 0.4, 0.5, 0.65], known: [0.7, 1, 1.5, 2, 3, 4] };
    let width = { dice: 1, play: 0.12, daily: 0.3, stranger: 0.4, known: 1 }; // daily: set by how often the real lead lands inside "8 in 10", see the report by day
    for (let round = 0; round < 3; round++) for (const key of Object.keys(grid)) { const tried = grid[key].map(v => [wrong({ ...width, [key]: v }), v]).sort((a, b) => a[0] - b[0]); width = { ...width, [key]: tried[0][1] }; }
    console.log(`  ${name}: { you: [${you.map(two).join(', ')}], rival: { ${Object.entries(rival).map(([level, row]) => `${level}: [${row.map(two).join(', ')}]`).join(', ')} }, day: [${day.map(two).join(', ')}] }   // ${JSON.stringify(width)}, from ${new Set(all.map(r => `${r.seed} ${r.level} ${r.player}`)).size} matches, Brier ${mean(all.map(r => (chance(r, width) - r.won) ** 2)).toFixed(4)} on them`);
  }
}

await inParts(import.meta.url, Number(option('jobs', '3')), work, async parts => {
  const rows = parts.flat(); report(rows);
  if (flag('fit')) fit(rows, (await lab()).g.mindNormal);
  if (option('json')) fs.writeFileSync(option('json'), `${rows.map(r => JSON.stringify(r)).join('\n')}\n`);
});
