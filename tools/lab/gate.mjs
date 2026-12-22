// The gate for the contested rules (master plan, P5): the five measures that can be played out, for one rule set.
//   node tools/lab/gate.mjs --set australia [--matches 40 per pair of characters] [--from 0] [--jobs 3] [--only pairs,step,best]
//        [--contest '{"income":[200,300,450,700]}'] [--rules '{…}'] [--talents '{…}'] [--positions 40] [--playouts 200] [--style '{"leave":0.85}']
// changed  how many of a player's moves would be others if the rival were not there (its wins, influence and businesses taken away)
// late     the lead changes hands after day 20; day 8: who leads after day 8 also wins (both without the Tourist, as in the plan)
// step     the planner against somebody who sees one step, same character, both seats
// best     in how many positions the best move is neither a challenge nor a trip: every option is played out to the end many times
// The sixth measure, paid decisions without an effect, is a test of its own (tests/live/r08).
import { inParts, lab, mean, money, option, PEOPLE, share } from './match.mjs';

const read = (name, otherwise = '{}') => JSON.parse(option(name, otherwise));
const set = option('set', 'australia'), matches = Number(option('matches', '40')), from = Number(option('from', '0')), only = option('only', 'pairs,step,best').split(','), positions = Number(option('positions', '40')), playouts = Number(option('playouts', '200'));
const talents = option('talents') ? read('talents') : undefined, style = read('style');
const TOURIST = 0;

/** The position as it would be without the other side: its wins reopened, its influence, stakes and businesses gone. */
function without(g, s, seat, theirs) {
  const c = g.kernelCopy(s), other = 1 - seat, n = c.rules.tables.regions.length;
  if (c.rules.contest?.shared) for (const site of theirs) c.sides[seat].closed[site] = 0;
  for (let r = 0; r < n; r++) { c.sides[other].influence[r] = 0; c.stakes[other * n + r] = 0; if (c.owners[r] === other) { c.owners[r] = -1; c.levels[r] = 0; } }
  return c;
}
/** What a move is about, without the amount. */
const about = m => (m ? `${m.t}:${m.site ?? m.to ?? m.region ?? m.recipe ?? ''}` : 'end');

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
  if (only.includes('pairs')) for (let k = part; k < matches * 16; k += parts) {
    const a = k % 16 >> 2, b = k % 4, seed = 50000 + from + k, fast = () => player('fast', { style }), leads = [], kinds = {}, taken = [new Set(), new Set()]; let asked = 0, changed = 0, turn = 0, season = 0;
    const thinks = seat => { const think = fast(); return (s, who) => { const move = think(s, who); if (move && move.t !== 'sell' && move.t !== 'extra' && turn++ % 3 === 0) { const there = g.mindForage(without(g, s, who, taken[1 - who]), who, how, undefined, alone); asked++; if (about(there) !== about(move)) changed++; } return move; }; };
    const s = play({
      seed, who: [names[a], names[b]], players: [thinks(0), thinks(1)], rules: rule, talents,
      watch: {
        move: (st, seat, m, out) => { if (!out.ok) return; if (m.t !== 'sell' && m.t !== 'extra') kinds[m.t] = (kinds[m.t] ?? 0) + 1; if (m.t === 'challenge' && out.won) taken[seat].add(m.site); },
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
    const seed = 250000 + from + k, day = 2 + (k * 11) % 26, a = k % 4, b = (k >> 2) % 4; let spot = null, skip = k % 3;
    const think = player('fast', { style }), stop = (s, seat) => { if (spot) return null; const move = think(s, seat); if (seat === 0 && s.day === day && move && move.t !== 'sell' && move.t !== 'extra' && g.kernelActionsLeft(s, 0) >= 1 && skip-- <= 0) { spot = g.kernelCopy(s); return null; } return move; };
    play({ seed, who: [names[a], names[b]], players: [stop, stop], rules: rule, talents });
    if (!spot) continue;
    const list = options(g, spot, 0, how).map(move => ({ move, sum: 0, n: 0 }));
    const roll = (o, i) => { // the same future for every option
      const s = g.kernelCopy(spot), dice = new g.KernelFutureDice(900000 + seed * 1000 + i); let first = o.move;
      while (!s.over) {
        for (const seat of s.day === spot.day ? [0, 1] : [0, 1]) {
          for (let n = 0; n < 60 && !s.over; n++) { dice.at(s.day, seat, n); const move = first && seat === 0 ? first : think(s, seat); first = null; if (!move || !g.kernelPlay(s, seat, move, dice.roll).ok) break; }
          g.kernelEndTurn(s, seat);
        }
        dice.at(s.day, 2, 0); g.kernelNight(s, dice.roll);
      }
      o.sum += s.sides[0].cash - s.sides[1].cash; o.n++;
    };
    const few = Math.max(8, Math.round(playouts / 6));
    for (const o of list) for (let i = 0; i < few; i++) roll(o, i);
    const top = list.sort((x, y) => y.sum / y.n - x.sum / x.n).slice(0, 4); for (const o of top) for (let i = few; i < playouts; i++) roll(o, i);
    top.sort((x, y) => y.sum / y.n - x.sum / x.n);
    best.push({ day: spot.day, move: about(top[0].move), kind: top[0].move.t, options: list.length, ahead: top.length > 1 ? top[0].sum / top[0].n - top[1].sum / top[1].n : 0, planned: about(think(g.kernelCopy(spot), 0)) });
  }
  return { pairs, step, best, seconds: (performance.now() - t0) / 1000, refused: [...refused] };
}, all => {
  const pairs = all.flatMap(x => x.pairs), step = all.flatMap(x => x.step), best = all.flatMap(x => x.best), sum = (list, f) => list.reduce((n, x) => n + f(x), 0);
  console.log(`${set} rules ${option('contest', '')}${option('rules', '')}${talents ? `, talents ${option('talents')}` : ''}`);
  if (pairs.length) {
    const core = pairs.filter(p => p.a !== TOURIST && p.b !== TOURIST), kinds = {}; for (const p of pairs) for (const k in p.kinds) kinds[k] = (kinds[k] ?? 0) + p.kinds[k];
    const moves = sum(Object.values(kinds), x => x), cash = PEOPLE.map((_, w) => mean(pairs.flatMap(p => [...(p.a === w ? [p.cash[0]] : []), ...(p.b === w ? [p.cash[1]] : [])]))), won = PEOPLE.map((_, w) => mean(pairs.filter(p => p.a !== p.b).flatMap(p => [...(p.a === w ? [p.won === 0 ? 1 : 0] : []), ...(p.b === w ? [p.won === 1 ? 1 : 0] : [])])));
    console.log(`changed by the rival ${(100 * sum(pairs, p => p.changed) / sum(pairs, p => p.asked)).toFixed(1)}% of ${sum(pairs, p => p.asked)} moves (gate: at least 15%)`);
    console.log(`lead changes after day 20 ${share(core.map(p => p.late))} (gate: at least 30%)   day-8 leader wins ${share(core.map(p => p.keep))} (gate: 60-70%)   ${core.length} matches`);
    console.log(`moves made: ${Object.entries(kinds).sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k} ${(100 * n / moves).toFixed(1)}%`).join(', ')}`);
    console.log(`characters: ${PEOPLE.map((name, w) => `${name} ${money(cash[w])} wins ${(won[w] * 100).toFixed(0)}%`).join(', ')}, richest to poorest ${(Math.max(...cash) / Math.min(...cash)).toFixed(2)} (at most 1.25)`);
  }
  if (step.length) console.log(`planner against one step ${share(step.map(x => x[1]))} (gate: at least 60%)   ${PEOPLE.map((name, w) => `${name} ${(100 * mean(step.filter(x => x[0] === w).map(x => x[1]))).toFixed(0)}%`).join(', ')}`);
  if (best.length) {
    const kinds = {}; for (const b of best) kinds[b.kind] = (kinds[b.kind] ?? 0) + 1;
    console.log(`best move neither challenge nor trip ${share(best.map(b => (b.kind === 'challenge' || b.kind === 'travel' ? 0 : 1)))} (gate: at least 20%)   ${Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join(', ')} of ${best.length} positions; the planner names the same move in ${(100 * mean(best.map(b => (b.move === b.planned ? 1 : 0)))).toFixed(0)}%`);
  }
  const refused = all.flatMap(x => x.refused); if (refused.length) console.log('refused moves:', refused.slice(0, 6));
  console.log(`${Math.max(...all.map(x => x.seconds)).toFixed(0)} s`);
});
