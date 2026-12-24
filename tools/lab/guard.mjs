// The safety check (src/mind/guard.ts) judged from outside.
//
//   node tools/lab/guard.mjs --cases file.json [--verbose|--valid]     situations somebody wrote down, with what they expect: silent, note or ask
//   node tools/lab/guard.mjs [--set balanced,australia] [--goal money,…] [--players adviser,careful,bold,casual] [--matches 24] [--from 0] [--jobs 3]
//                                                              whole matches: how often each kind of player would be asked, and why
//
// A situation is a list of plain facts (tools/lab/guard-cases.md says which); everything else is an ordinary match of that day.
import { readFileSync } from 'node:fs';
import { inParts, lab, median, mean, option } from './match.mjs';
import { guardSituations } from './situations.mjs';

const all = await lab(), { g, player, play, rules: rulesOf } = all, { judged, compared } = guardSituations(all), PEOPLE = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];

const file = option('cases', '');
if (file) {
  const cases = JSON.parse(readFileSync(file, 'utf8')), verbose = process.argv.includes('--verbose');
  if (process.argv.includes('--valid')) { // for the writers: only what cannot be played, without a word about the check
    let bad = 0;
    for (const [i, c] of cases.entries()) { let why = ''; try { const said = judged(c); if (said.level === 'refused') why = said.why; } catch (error) { why = error.message.split('\n')[0]; } if (why !== '') { bad += 1; console.log(`${c.id ?? i + 1}: ${why}`); } }
    console.log(`${cases.length} situations, ${bad} cannot be played`);
    process.exit(0);
  }
  let right = 0, asked = 0, broken = 0;
  for (const [i, c] of cases.entries()) {
    const { said, wants, good, split } = compared(c);
    right += good; asked += split; broken += said.level === 'refused';
    if (!good || verbose) console.log(`${good ? 'ok   ' : 'WRONG'} ${c.id ?? i + 1}: ${c.story}\n        expected ${wants.join(' or ')}${c.why ? ` (${c.why})` : ''}; said ${said.level}${said.why ? ` [${said.why}]` : ''} ${said.says}${said.safer ? ` → ${said.safer}` : ''}`);
  }
  console.log(`${cases.length} situations: ${right} as expected (${Math.round((100 * right) / cases.length)}%), question or no question right in ${asked} (${Math.round((100 * asked) / cases.length)}%)${broken > 0 ? `; ${broken} could not be played` : ''}`);
  process.exit(0);
}

const sets = option('set', 'balanced,australia').split(','), goals = option('goal', 'money,netWorth,challenges,regions').split(','), people = option('players', 'adviser,half,step,beginner,novice').split(','), matches = Number(option('matches', 24)), from = Number(option('from', 0)), level = option('level', 'medium');
const cells = sets.flatMap(set => goals.flatMap(goal => people.map(who => ({ set, goal, who }))));
await inParts(import.meta.url, Number(option('jobs', 3)), (index, count) => cells.map(({ set, goal, who }) => {
  const rows = [];
  for (let k = index; k < matches; k += count) {
    const whys = {}, seed = 670000 + from + k, rules = rulesOf({ set, goal }), noted = {};
    let presses = 0;
    play({ seed, who: [PEOPLE[k % 4], PEOPLE[(k + 1 + (k >> 2) % 3) % 4]], players: [player(who, { seed }), player(`rival:${level}`, { seed })], rules, watch: { before(s, seat, move) {
      if (seat !== 0) return;
      const worst = g.mindGuard(s, [move], g.guardMore(s, null, []))[0];
      presses += 1;
      if (worst) { const list = worst.level === 'ask' ? whys : noted; list[worst.why] = (list[worst.why] ?? 0) + 1; }
    }, end(s, seat) {
      const worst = seat === 0 ? g.mindGuardEvening(s, { promises: [] })[0] : undefined;
      if (worst) { const list = worst.level === 'ask' ? whys : noted; list[`evening: ${worst.why}`] = (list[`evening: ${worst.why}`] ?? 0) + 1; }
    } } });
    rows.push({ asks: Object.values(whys).reduce((a, b) => a + b, 0), notes: Object.values(noted).reduce((a, b) => a + b, 0), whys, noted, presses });
  }
  return rows;
}), parts => {
  for (const [i, { set, goal, who }] of cells.entries()) {
    const rows = parts.flatMap(part => part[i]);
    const sum = of => { const out = {}; for (const row of rows) for (const [why, n] of Object.entries(row[of])) out[why] = (out[why] ?? 0) + n; return Object.entries(out).sort((a, b) => b[1] - a[1]).map(([why, n]) => `${why} ${(n / rows.length).toFixed(2)}`).join(', '); };
    console.log(`${set.padEnd(10)} ${goal.padEnd(10)} ${who.padEnd(9)} questions a match: median ${median(rows.map(r => r.asks))}, mean ${mean(rows.map(r => r.asks)).toFixed(2)} (${sum('whys') || 'none'}); notes ${mean(rows.map(r => r.notes)).toFixed(2)} (${sum('noted') || 'none'}); ${Math.round(mean(rows.map(r => r.presses)))} moves`);
  }
});
