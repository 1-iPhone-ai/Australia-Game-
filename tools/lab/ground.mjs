// What is an evening worth in a match for regions under Classic rules (src/mind/ground.ts)? Two players who look some evenings ahead play whole
// matches, with the early end that the game has. Now and then a side does something else than it would, so that rare positions come up, too. The
// signs of every evening (mindGroundSigns) are written down and fitted to who won in the end: the log-odds, day by day.
//   node tools/lab/ground.mjs [--games 900] [--from 0] [--jobs 3] [--spice 0.15] [--out rows.jsonl]   seeds 980000 + from + number
//   node tools/lab/ground.mjs --rows a.jsonl[,b.jsonl]                                                 fits matches written down earlier
// The game's numbers come from two rounds of 2,700 matches: in the first one both sides still weighed an evening by rule of thumb, in the second
// one they used what the first had taught.
import fs from 'node:fs';
import { generator, inParts, lab, mean, option, PEOPLE } from './match.mjs';

const games = Number(option('games', '900')), from = Number(option('from', '0')), spice = Number(option('spice', '0.15')), kept = option('rows');
const DAYS = [1, 8, 15, 22, 26, 28, 29], SIGNS = ['lead', 'purse', 'firm', 'early', 'early³'];

/** A player that now and then puts more on a region than it would, takes the one where it stands, or goes somewhere else. */
function restless(g, player, noise) {
  const price = (s, seat) => Math.ceil(g.kernelStakeToTake(s, seat, s.sides[seat].region) / 10) * 10, may = (s, seat, move) => g.kernelRefusal(s, seat, move) === null;
  const other = (s, seat, move) => {
    const { cash, region } = s.sides[seat], take = { t: 'stake', region, amount: price(s, seat) };
    if (move.t === 'stake') return { ...move, amount: Math.min(Math.floor(cash), Math.max(move.amount, Math.ceil(cash * 0.6 * noise() / 10) * 10)) };
    if (g.kernelHolder(s, region) !== seat && take.amount < cash && may(s, seat, take)) return take;
    const trip = { t: 'travel', to: Math.floor(noise() * 8) };
    return move.t === 'travel' && may(s, seat, trip) ? trip : move;
  };
  return Object.assign((s, seat) => { const move = player(s, seat); return move && noise() < spice ? other(s, seat, move) : move; }, player.reader ? { reader: player.reader } : {});
}

async function record(part, parts) {
  const { g, play, player, rules } = await lab(), rule = rules({ set: 'balanced', goal: 'regions' }), list = [];
  for (let k = part; k < games; k += parts) {
    const seed = 980000 + from + k, who = [PEOPLE[k % 4], PEOPLE[(k + 1 + (k >> 2) % 3) % 4]], noise = generator(seed * 7 + 3), rows = [], level = k % 3 === 2 ? 'hard' : 'expert';
    const players = [restless(g, player('look'), noise), restless(g, player(`rival:${level}`, { seed: seed + 5 }), noise)];
    const end = play({ seed, who, players, rules: rule, watch: { end: (s, seat) => { if (seat === 1) rows.push([s.day, ...g.mindGroundSigns(s).map(x => Math.round(x * 1e4) / 1e4)]); } } });
    list.push({ who, level, won: end.over.winner === 0 ? 1 : 0, early: end.over.reason !== 'days', rows });
  }
  return list;
}

/** Solves A x = b, for the few numbers there are. */
function solve(A, b) {
  const n = b.length, M = A.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < n; i++) {
    let top = i; for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[top][i])) top = j;
    [M[i], M[top]] = [M[top], M[i]];
    for (let j = 0; j < n; j++) if (j !== i) { const f = M[j][i] / M[i][i]; if (f !== 0) for (let k = i; k <= n; k++) M[j][k] -= f * M[i][k]; }
  }
  return M.map((row, i) => row[n] / row[i]);
}

/** The log-odds as a sum of the signs, weighed anew on every one of DAYS and in between on the days between; who plays counts for the days that are left. */
function fit(points, ridge = 2) {
  const n = points[0].x.length; let w = Array(n).fill(0);
  for (let round = 0; round < 30; round++) {
    const slope = w.map(v => ridge * v), bend = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => (i === j ? ridge : 0)));
    for (const { x, won } of points) {
      const some = x.flatMap((v, i) => (v !== 0 ? [i] : [])), p = 1 / (1 + Math.exp(-some.reduce((a, i) => a + x[i] * w[i], 0)));
      for (const i of some) { slope[i] += x[i] * (p - won); for (const j of some) bend[i][j] += x[i] * x[j] * p * (1 - p); }
    }
    const step = solve(bend, slope); w = w.map((v, i) => v - step[i]);
    if (Math.max(...step.map(Math.abs)) < 1e-6) break;
  }
  return w;
}

function report(matches) {
  const K = SIGNS.length, D = DAYS.length, points = matches.flatMap(({ who, won, rows }, match) => rows.map(([d, ...signs]) => {
    const day = Math.min(29, d), x = Array(D * K + D + 8).fill(0); let k = 0; while (k + 2 < D && DAYS[k + 1] < day) k++;
    const part = (day - DAYS[k]) / (DAYS[k + 1] - DAYS[k]), left = (29 - day) / 28;
    signs.forEach((sign, i) => { x[k * K + i] += sign * (1 - part); x[(k + 1) * K + i] += sign * part; });
    x[D * K + k] += 1 - part; x[D * K + k + 1] += part; x[D * K + D + PEOPLE.indexOf(who[0])] += left; x[D * K + D + 4 + PEOPLE.indexOf(who[1])] += left;
    return { match, day, won, x };
  }));
  const half = fit(points.filter(p => p.match % 2 === 0)), rest = points.filter(p => p.match % 2 === 1), miss = p => (1 / (1 + Math.exp(-p.x.reduce((a, v, i) => a + v * half[i], 0))) - p.won) ** 2;
  console.log(`${matches.length} matches, the human's seat won ${(100 * mean(matches.map(m => m.won))).toFixed(0)}%, ${(100 * mean(matches.map(m => (m.early ? 1 : 0)))).toFixed(0)}% ended early.`);
  console.log(`Found on one half, judged on the other: Brier score ${mean(rest.map(miss)).toFixed(3)}; ${[[1, 7], [8, 14], [15, 21], [22, 27], [28, 29]].map(([a, b]) => `days ${a}-${b} ${mean(rest.filter(p => p.day >= a && p.day <= b).map(miss)).toFixed(3)}`).join(', ')}`);
  const w = fit(points);
  console.log(`day   ${SIGNS.map(x => x.padStart(7)).join('')}`);
  DAYS.forEach((day, k) => console.log(`${String(day).padEnd(6)}${w.slice(k * K, k * K + K).map(x => x.toFixed(3).padStart(7)).join('')}`));
}

if (kept) report(kept.split(',').flatMap(file => fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line))));
else await inParts(import.meta.url, Number(option('jobs', '3')), record, parts => {
  const matches = parts.flat(); if (option('out')) fs.writeFileSync(option('out'), matches.map(m => `${JSON.stringify(m)}\n`).join(''));
  report(matches);
});
