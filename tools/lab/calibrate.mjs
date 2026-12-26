// Is the forecast honest? It is written down on every morning of many matches and compared with what really happened.
//   node tools/lab/calibrate.mjs --matches a.jsonl[,b.jsonl] [--fit]      matches of the mounted game, kept by  tools/lab/advice.mjs --out
//   node tools/lab/calibrate.mjs [--games 200] [--from 0] [--goals money,…] [--levels easy,…] [--players adviser,fast,step,casual,hazy,…]
//     [--foe old|rival] [--rules '{"set":"classic"}'] [--jobs 3] [--fit]  its own quick matches on the rulebook (seeds 40000 + from + number)
//     The rival is V11.0's (old), as in matches started before V12.0, or the one that thinks for itself (rival).
//   node tools/lab/calibrate.mjs --rows a.jsonl[,b.jsonl] [--fit]         positions kept by an earlier run with --json
// All: [--days 1,3,6,…] [--jobs 3] [--json out.jsonl].  --fit also prints the numbers of the forecast's tables that suit these
// positions best, and how they do when they are found on one half of the matches and judged on the other. It starts from the row of
// the tables that belongs to the positions (--era classic|balanced|contested|apart|meeting for positions that do not say so).
// --alike  counts four groups of players alike, whatever their numbers: the adviser's, those who look ahead (fast and the six
//          habits), those who see one step (step) and those who play as it comes (casual). Without it every position counts alike.
// --sides 0.4  makes the fit care more about what each side ends with on its own (0.05 without it): the chance to win hardly notices
//          when both sides are told too little by the same share, but the likely finish on the screen does.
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
    return { ...match, era: g.mindEra(s), day: s.day, now: said.now, chance: said.chance, end: said.end, ahead: said.ahead.map(x => x.map(v => Math.round(v * 100) / 100)), tonight: add(0), raw: add(-1), dice: [today.dice, [0, 1].map(k => today.dice[k] + later.dice.at(-1)[k])], ...(g.mindFights(s) ? { ground: g.mindTonight(today, g.mindGroundSigns) } : {}), known: { days: habits.days, quality: habits.quality, follows: habits.follows }, spare: g.mindTonight(today, g.mindSpare), cash: s.sides.map(x => x.cash), ms };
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
/** The same with every day of a match alike, also where only some days were kept (those between are filled in). */
const everyDay = (list, f = r => r.chance) => {
  const days = [...new Set(list.map(r => r.day))].sort((a, b) => a - b), score = days.map(day => mean(list.filter(r => r.day === day).map(r => (f(r) - r.won) ** 2)));
  return mean(Array.from({ length: days.at(-1) }, (_, i) => { const k = days.findIndex(day => day > i); return days[k] === i + 1 || k === 0 ? score[k] : score[k - 1] + (i + 1 - days[k - 1]) / (days[k] - days[k - 1]) * (score[k] - score[k - 1]); })).toFixed(4);
};
export function report(rows) {
  const matches = new Set(rows.map(r => `${r.player} ${r.goal} ${r.level} ${r.who} ${r.seed}`)).size, sorted = rows.map(r => r.ms).sort((a, b) => a - b);
  console.log(`${rows.length} positions of ${matches} matches, won ${(mean(rows.map(r => r.won)) * 100).toFixed(0)}%. Brier score ${brier(rows)}, every day alike ${everyDay(rows)} (whoever leads: ${brier(rows, leads)}). One forecast ${sorted[sorted.length >> 1].toFixed(2)} ms, longest ${sorted.at(-1).toFixed(1)} ms`);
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
const facts = r => ({ who: [r.who, r.foe], level: r.level, duel: true, now: r.now, today: pair(k => r.tonight[k] - r.now[k]), dice: r.dice[0], later: pair(k => r.raw[k] - r.tonight[k]), laterDice: pair(k => r.dice[1][k] - r.dice[0][k]), spare: r.spare ?? r.cash, evenings: r.ahead.length, days: r.known.days, quality: r.known.quality, follows: r.known.follows ?? 0, ...(r.ground ? { ground: r.ground } : {}) });
const whole = r => r.goal === 'regions' || r.goal === 'challenges', sides = Number(option('sides', '0.05'));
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

/** How each number may move: those that stay above zero by shares, those between 0 and 1 by their odds, the others as they are. */
const WAYS = {
  share: [x => Math.log(Math.max(0.01, x)), Math.exp], odds: [x => Math.log(Math.min(0.99, Math.max(0.01, x)) / (1 - Math.min(0.99, Math.max(0.01, x)))), x => 1 / (1 + Math.exp(-x))], plain: [x => x, x => x]
};
const wayOf = key => (['leaves', 'level', 'skill', 'plan', 'ground'].includes(key) ? 'plain' : ['stranger', 'near'].includes(key) ? 'odds' : 'share');

/** A row of the forecast's tables as a list of numbers that can move freely, and the way back. What the game's own row has by level or by character stays by level or by character. */
function loose(row) {
  const spots = [];
  const walk = (x, path) => { if (typeof x === 'number') { if (path.join(' ') !== 'hold medium') spots.push({ path, way: WAYS[wayOf(path[0])], x }); } else for (const key of Object.keys(x)) walk(x[key], [...path, key]); };
  walk(row, []);
  const back = v => { const made = structuredClone(row); spots.forEach(({ path, way }, i) => { let at = made; for (const key of path.slice(0, -1)) at = at[key]; at[path.at(-1)] = way[1](v[i]); }); return made; };
  return { start: spots.map(({ way, x }) => way[0](x)), back };
}

/**
 * The numbers that suit these positions best, found by going downhill on all of them at once from the game's own row. Counted are the
 * surprise about who won, and a little how far the result lay from what was said (so the sums and the ranges stay honest).
 */
function descend(list, row, tell, g, steps = 220) {
  const { start, back } = loose(row), every = Math.max(1, Math.floor(list.length / 6000)), some = list.filter((_, i) => i % every === 0), scale = mean(some.map(({ r }) => Math.abs(r.real[0] - r.real[1]))), sum = some.reduce((a, { r }) => a + (r.weight ?? 1), 0);
  const loss = v => {
    const N = back(v); let all = 0;
    for (const { r, f } of some) {
      const { lead, wide, side } = tell(N, f), chance = Math.max(0.005, Math.min(0.995, g.mindToWin(lead, wide, whole(r), f))), miss = (r.real[0] - r.real[1] - lead) / wide;
      let x = -Math.log(r.won ? chance : 1 - chance) + 0.12 * (Math.min(miss * miss / 2, 8) + Math.log(wide / scale));
      if (side) for (const k of [0, 1]) x += sides * Math.min(((r.real[k] - side[k]) / (0.35 * scale + Math.abs(side[k]))) ** 2, 2);
      all += (r.weight ?? 1) * x;
    }
    return all / sum + 1e-3 * mean(v.map((x, i) => (x - start[i]) ** 2));
  };
  let v = [...start], best = v, least = Infinity; const slow = v.map(() => 0), size = v.map(() => 0);
  for (let k = 1; k <= steps; k++) {
    const here = loss(v); if (here < least) { least = here; best = v; }
    const slope = v.map((x, i) => { const w = [...v]; w[i] = x + 1e-3; return (loss(w) - here) / 1e-3; }), rate = (whole(some[0].r) && !row.you ? 0.06 : 0.03) * (k > steps * 0.6 ? 0.3 : 1);
    v = v.map((x, i) => { slow[i] = 0.9 * slow[i] + 0.1 * slope[i]; size[i] = 0.99 * size[i] + 0.01 * slope[i] ** 2; return x - rate * (slow[i] / (1 - 0.9 ** k)) / (Math.sqrt(size[i] / (1 - 0.99 ** k)) + 1e-8); });
  }
  return back(best);
}

/** The numbers of the forecast's tables that suit these rows best, and how they do on matches they were not found on. */
function fit(rows, g) {
  const text = N => `{ ${Object.entries(N).map(([key, x]) => `${key}: ${Array.isArray(x) ? `[${x.map(short).join(', ')}]` : typeof x === 'object' ? text(x) : short(x)}`).join(', ')} }`, rounded = x => (typeof x === 'number' ? short(x) : Array.isArray(x) ? x.map(rounded) : Object.fromEntries(Object.entries(x).map(([key, y]) => [key, rounded(y)])));
  const race = (N, f) => { const e = g.mindRace(N, f); return { lead: e.side[0] - e.side[1], wide: e.wide, side: e.side }; }, land = (N, f) => g.mindLand(N, f);
  for (const [name, goals, tell] of [['cash', ['money', 'netWorth'], race], ['points', ['challenges'], race], ['regions', ['regions'], land]]) {
    const list = weigh(rows.filter(r => goals.includes(r.goal))).map(r => ({ r, f: facts(r) })); if (!list.length) continue;
    const era = option('era', list[0].r.era), row = name === 'regions' ? g.MIND_LANDS[era] : g.MIND_RACES[era][name], best = part => rounded(descend(part, row, tell, g));
    const all = best(list), halves = [0, 1].map(h => list.filter(({ r }) => Math.floor(r.seed / 64) % 2 === h)), judged = [];
    halves.forEach((half, h) => { const N = best(halves[1 - h]); for (const x of half) { const { lead, wide, side } = tell(N, x.f); judged.push({ ...x.r, side, said: x.r.chance, chance: Math.max(0.005, Math.min(0.995, g.mindToWin(lead, wide, whole(x.r), x.f))), hit: Math.abs(x.r.real[0] - x.r.real[1] - lead) <= 1.2816 * wide }); } });
    const said = wrong(list, f => tell(all, f), g);
    console.log(`\n  ${era} ${name}: ${text(all)}\n  // from ${new Set(list.map(({ r }) => `${r.seed} ${r.level} ${r.player}`)).size} matches; Brier ${said.brier.toFixed(4)}, inside "8 in 10" ${(said.inside * 100).toFixed(0)}%`);
    const groups = [...new Set(judged.map(groupOf))];
    console.log(`  // found on one half, judged on the other: Brier ${brier(judged)}, every day alike ${everyDay(judged)} (as the game said it: ${everyDay(judged, r => r.said)}), the four groups alike ${mean(groups.map(name => Number(brier(judged.filter(r => groupOf(r) === name))))).toFixed(3)}, inside ${(mean(judged.filter(r => !r.early).map(r => (r.hit ? 1 : 0))) * 100).toFixed(0)}%`);
    if (name !== 'regions') console.log(`  // found on one half, judged on the other: what each side really gained, of what was forecast: ${[0, 1].map(k => { const some = judged.filter(r => !r.early); return (mean(some.map(r => r.real[k] - r.now[k])) / mean(some.map(r => r.side[k] - r.now[k]))).toFixed(2); }).join(' and ')}`);
    for (const key of ['player', 'level', 'day']) console.log(`  //   ${[...new Set(judged.map(r => r[key]))].sort((a, b) => (key === 'day' ? a - b : 0)).map(value => { const part = judged.filter(r => r[key] === value); return `${value} ${brier(part)}`; }).join('  ')}`);
  }
}

await inParts(import.meta.url, Number(option('jobs', '3')), work, async parts => {
  const rows = parts.flat(); report(rows);
  if (flag('fit')) fit(rows, (await lab()).g);
  if (option('json')) fs.writeFileSync(option('json'), `${rows.map(r => JSON.stringify(r)).join('\n')}\n`);
});
