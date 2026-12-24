// The gate for the contested rules (master plan, P5): the five measures that can be played out, for one rule set.
//   node tools/lab/gate.mjs --set australia [--matches 40 per pair of characters] [--from 0] [--jobs 3] [--only pairs,step,best]
//        [--contest '{"income":[200,300,450,700]}'] [--rules '{…}'] [--talents '{…}'] [--positions 40] [--playouts 200] [--style '{"leave":0.85}']
// changed  how many of a player's moves would be others if the rival were not there (its wins, influence and businesses taken away)
// late     the lead changes hands after day 20; day 8: who leads after day 8 also wins (both without the Tourist, as in the plan)
// step     the planner against somebody who sees one step, same character, both seats
// best     in how many positions the best move is neither a challenge nor a trip: every option is played out to the end many times
// The sixth measure, paid decisions without an effect, is a test of its own (tests/live/r08).
import { about, aside, inParts, lab, mean, money, option, PEOPLE, share, without } from './match.mjs';

const read = (name, otherwise = '{}') => JSON.parse(option(name, otherwise));
const set = option('set', 'australia'), matches = Number(option('matches', '40')), from = Number(option('from', '0')), only = option('only', 'pairs,step,best').split(','), positions = Number(option('positions', '40')), playouts = Number(option('playouts', '200'));
const talents = option('talents') ? read('talents') : undefined, style = read('style'), spots = option('spots', 'fast'); // spots: who plays until the position that is looked at
const TOURIST = 0;

/** Every move that makes sense here, one per site, region, recipe and so on. */
function options(g, s, seat, how) {
  const side = s.sides[seat], t = s.rules.tables, here = side.region, out = [], c = s.rules.contest;
  g.mindSurvey(s, seat, how, 0);
  for (const site of t.sitesIn[here]) if (!side.closed[site]) out.push({ t: 'challenge', site, stake: g.mindStake(s, seat, site, g.kernelChance(s, seat, site), how) || 50 });
  t.regions.forEach((_, to) => { if (to !== here) out.push({ t: 'travel', to }); });
  out.push({ t: 'work' });
  t.recipes.forEach((_, recipe) => out.push({ t: 'craft', recipe }));
  if (c && c.lead > 0) out.push({ t: 'back', region: here });
  if (c && c.owners > 0) out.push({ t: 'invest', region: here });
  if (!c || c.lead <= 0) out.push({ t: 'stake', region: here, amount: Math.max(300, g.kernelStakeToTake(s, seat, here)) });
  return out.filter(m => g.kernelRefusal(s, seat, m) === null && !(m.t === 'stake' && g.kernelHolder(s, here) === seat));
}

await inParts(import.meta.url, Number(option('jobs', '3')), async (part, parts) => {
  const { g, player, play, rules, refused } = await lab(), rule = rules({ set, contest: read('contest'), ...read('rules') }), how = { ...g.MIND_STEADY, ...style }, alone = g.MIND_SOLITARY;
  const pairs = [], step = [], best = [], names = PEOPLE, t0 = performance.now();
  if (only.includes('pairs')) for (let k = part; k < matches * 12; k += parts) { // the rival is always one of the other characters
    const a = Math.floor(k % 12 / 3), b = [0, 1, 2, 3].filter(x => x !== a)[k % 3], seed = 50000 + from + k, fast = () => player('fast', { style }), leads = [], kinds = {}, taken = [new Set(), new Set()]; let asked = 0, changed = 0, turn = 0, season = 0;
    const thinks = seat => { const think = fast(); return (s, who) => { const move = think(s, who); if (move && !aside(move) && turn++ % 3 === 0) { const there = g.mindForage(without(g, s, who, taken[1 - who]), who, how, undefined, alone); asked++; if (about(there) !== about(move)) changed++; } return move; }; };
    const s = play({
      seed, who: [names[a], names[b]], players: [thinks(0), thinks(1)], rules: rule, talents,
      watch: {
        move: (st, seat, m, out) => { if (!out.ok) return; if (!aside(m)) kinds[m.t] = (kinds[m.t] ?? 0) + 1; if (m.t === 'challenge' && out.won) taken[seat].add(m.site); },
        night: st => { leads.push(Math.sign(st.sides[0].cash - st.sides[1].cash)); if (st.season !== season) { season = st.season; taken.forEach(x => x.clear()); } }
      }
    });
    const end = leads.at(-1), late = leads.slice(19).some((x, j) => x !== leads[18 + j] && x !== 0) ? 1 : 0;
    pairs.push({ a, b, won: s.over.winner, cash: [s.sides[0].cash, s.sides[1].cash], late, keep: leads[7] === end ? 1 : 0, kinds, asked, changed });
  }
  if (only.includes('step')) for (let k = part; k < matches * 4; k += parts) for (const seat of [0, 1]) {
    const w = k % 4, seed = 150000 + from + k, mine = player('fast', { style }), theirs = player('step', { style });
    const s = play({ seed, who: [names[w], names[w]], players: seat ? [theirs, mine] : [mine, theirs], rules: rule, talents });
    step.push([w, s.over.winner === seat ? 1 : 0]);
  }
  if (only.includes('best')) for (let k = part; k < positions; k += parts) {
    const seed = 250000 + from + k, day = 2 + (k * 11) % 26, a = k % 4, b = [0, 1, 2, 3].filter(x => x !== a)[(k >> 2) % 3]; let spot = null, skip = k % 3;
    const think = player('fast', { style }), there = player(spots, { style }), stop = (s, seat) => { if (spot) return null; const move = there(s, seat); if (seat === 0 && s.day === day && move && !aside(move) && g.kernelActionsLeft(s, 0) >= 1 && skip-- <= 0) { spot = g.kernelCopy(s); return null; } return move; };
    play({ seed, who: [names[a], names[b]], players: [stop, stop], rules: rule, talents });
    if (!spot) continue;
    const list = options(g, spot, 0, how).map(move => ({ move, other: move.t !== 'challenge' && move.t !== 'travel', x: [] })), calm = player('fast', { style, reach: alone });
    const roll = (o, i) => { // the same future for every option; what the dice of the attempts gave or took is taken out again, which leaves the average as it is and most of the noise behind
      const s = g.kernelCopy(spot), dice = new g.KernelFutureDice(900000 + seed * 1000 + i); let first = o.move, luck = 0;
      while (!s.over) {
        for (const seat of [0, 1]) {
          for (let n = 0; n < 60 && !s.over; n++) {
            dice.at(s.day, seat, n); const move = first && seat === 0 ? first : (s.day === spot.day ? think : calm)(s, seat); first = null; if (!move) break;
            const out = g.kernelPlay(s, seat, move, dice.roll); if (!out.ok) break;
            if (move.t === 'challenge') luck += (seat === 0 ? 1 : -1) * (out.cash - out.expected);
          }
          g.kernelEndTurn(s, seat);
        }
        dice.at(s.day, 2, 0); g.kernelNight(s, dice.roll);
      }
      o.x.push(s.sides[0].cash - s.sides[1].cash - luck);
    };
    const until = (some, n) => { for (const o of some) while (o.x.length < n) roll(o, o.x.length); }, rank = some => some.sort((x, y) => mean(y.x) - mean(x.x)), leading = n => [...rank(list.filter(o => o.other)).slice(0, n), ...rank(list.filter(o => !o.other)).slice(0, n)];
    until(list, Math.max(12, Math.round(playouts / 12))); until(leading(3), Math.round(playouts / 3)); until(leading(1), playouts);
    const [other, usual] = [list.filter(o => o.other), list.filter(o => !o.other)].map(some => rank(some.filter(o => o.x.length >= playouts))[0]), n = playouts;
    const gap = other && usual ? other.x.map((x, i) => x - usual.x[i]) : [usual ? -1 : 1], by = mean(gap), se = Math.sqrt(mean(gap.map(x => (x - by) ** 2)) / n), planned = about(think(g.kernelCopy(spot), 0)), own = list.find(o => about(o.move) === planned); if (own) until([own], playouts);
    const top = by > 0 ? other : usual;
    best.push({ day: spot.day, move: about(top.move), kind: top.move.t, by, se, planned, lost: own ? mean(top.x.map((x, i) => x - own.x[i])) : 0 });
  }
  return { pairs, step, best, seconds: (performance.now() - t0) / 1000, refused: [...refused] };
}, all => {
  const pairs = all.flatMap(x => x.pairs), step = all.flatMap(x => x.step), best = all.flatMap(x => x.best), sum = (list, f) => list.reduce((n, x) => n + f(x), 0);
  console.log(`${set} rules ${option('contest', '')}${option('rules', '')}${talents ? `, talents ${option('talents')}` : ''}`);
  if (pairs.length) {
    const core = pairs.filter(p => p.a !== TOURIST && p.b !== TOURIST), kinds = {}; for (const p of pairs) for (const k in p.kinds) kinds[k] = (kinds[k] ?? 0) + p.kinds[k];
    const moves = sum(Object.values(kinds), x => x), cash = PEOPLE.map((_, w) => mean(pairs.flatMap(p => [...(p.a === w ? [p.cash[0]] : []), ...(p.b === w ? [p.cash[1]] : [])]))), won = PEOPLE.map((_, w) => mean(pairs.flatMap(p => [...(p.a === w ? [p.won === 0 ? 1 : 0] : []), ...(p.b === w ? [p.won === 1 ? 1 : 0] : [])])));
    console.log(`changed by the rival ${(100 * sum(pairs, p => p.changed) / sum(pairs, p => p.asked)).toFixed(1)}% of ${sum(pairs, p => p.asked)} moves (gate: at least 15%)`);
    console.log(`lead changes after day 20 ${share(core.map(p => p.late))} (gate: at least 30%)   day-8 leader wins ${share(core.map(p => p.keep))} (gate: 60-70%)   ${core.length} matches`);
    console.log(`moves made: ${Object.entries(kinds).sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k} ${(100 * n / moves).toFixed(1)}%`).join(', ')}`);
    console.log(`characters: ${PEOPLE.map((name, w) => `${name} ${money(cash[w])} wins ${(won[w] * 100).toFixed(0)}%`).join(', ')}, richest to poorest ${(Math.max(...cash) / Math.min(...cash)).toFixed(2)} (at most 1.25)`);
  }
  if (step.length) console.log(`planner against one step ${share(step.map(x => x[1]))} (gate: at least 60%)   ${PEOPLE.map((name, w) => `${name} ${(100 * mean(step.filter(x => x[0] === w).map(x => x[1]))).toFixed(0)}%`).join(', ')}`);
  if (best.length) {
    const kinds = {}; for (const b of best) kinds[b.kind] = (kinds[b.kind] ?? 0) + 1;
    console.log(`best move neither challenge nor trip ${share(best.map(b => (b.by > 0 ? 1 : 0)))} (gate: at least 20%; beyond doubt in ${(100 * mean(best.map(b => (b.by > 2 * b.se ? 1 : 0)))).toFixed(0)}%, ruled out in ${(100 * mean(best.map(b => (b.by < -2 * b.se ? 1 : 0)))).toFixed(0)}%)   ${Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join(', ')} of ${best.length} positions`);
    console.log(`the planner names the same move in ${(100 * mean(best.map(b => (b.move === b.planned ? 1 : 0)))).toFixed(0)}% and gives away ${money(mean(best.map(b => b.lost)))} per position`);
    if (process.argv.includes('--verbose')) for (const b of best.sort((x, y) => x.day - y.day)) console.log(`  day ${b.day}  best ${b.move}  planned ${b.planned}  the best other move against the best of the usual ones ${money(b.by)} ±${money(b.se)}  given away ${money(b.lost)}`);
  }
  const refused = all.flatMap(x => x.refused); if (refused.length) console.log('refused moves:', refused.slice(0, 6));
  console.log(`${Math.max(...all.map(x => x.seconds)).toFixed(0)} s`);
});
