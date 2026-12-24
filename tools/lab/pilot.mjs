// The Co-Pilot under random mandates: whole matches, in which the player's days are handed over again and again with limits drawn at
// random. An auditor of its own looks at every move with the raw numbers of the match (it uses nothing of src/mind/mandate.ts):
// is it inside the limits, and did a limit that was reached stop it before the next move?
//   node tools/lab/pilot.mjs [--set classic,balanced,australia] [--goal money,netWorth,regions,challenges] [--matches 40] [--from 0] [--level medium] [--jobs 3] [--stops]
// --stops = no random limits: the form's own limits, and how often each of them ends it early (for 1, 2, 3, 7 days).
import { flag, generator, inParts, lab, money, option, PEOPLE, share } from './match.mjs';

const sets = option('set', 'balanced,australia').split(','), goals = option('goal', 'money,netWorth,regions,challenges').split(','), matches = Number(option('matches', 40)), from = Number(option('from', 0)), level = option('level', 'medium'), jobs = Number(option('jobs', 3)), plain = flag('stops');

/** What the auditor finds wrong with one move, by name; an empty list = nothing. `cost` = what the move can cost at most, from the match's own prices. */
function wrong(g, s, m, run, move, facts) {
  const side = s.sides[0], list = [], cost = move.t === 'challenge' ? move.stake : g.kernelMoveCost(s, 0, move);
  if (m.task === 'steps') {
    const step = m.steps.find(one => one.move === move) ?? null;
    if (!step) list.push('a move that was not approved');
    else if (!step.all && cost > step.cost + 1e-9) list.push('dearer than approved');
    else if (move.t === 'challenge') { const site = s.rules.tables.sites[move.site], chance = g.kernelAttempt(side.who.talents, g.kernelChance(s, 0, move.site), site.difficulty, move.ability === true, move.retry === true); if (chance < step.chance - 0.03 - 1e-9) list.push('worse odds than approved'); }
    return list;
  }
  if (s.day > m.until) list.push('after its last day');
  if (m.stops.cash > 0 && side.cash < m.stops.cash) list.push('below the cash that ends it');
  if (m.stops.land && run.start.lands.some(r => g.kernelHolder(s, r) === 1)) list.push('after a region was lost');
  if (m.stops.chance > 0 && run.start.chance !== null && facts.chance() < run.start.chance - m.stops.chance - 1e-9) list.push('after the win chance had fallen');
  if (m.task === 'region' && g.kernelHolder(s, m.region) === 0) list.push('after the region was won');
  if (move.t === 'challenge' && move.stake > m.stake) list.push('stake above the limit');
  if (cost > 0 && side.cash - cost < m.keep - 1e-9) list.push('into the cash that stays');
  if (move.t === 'extra' && side.bought >= m.actions) list.push('too many extra actions');
  if (move.t === 'borrow' && !m.borrow) list.push('a loan');
  if (m.task === 'region' && cost > m.budget + Math.min(0, facts.gained) + 1e-9) list.push('above the budget');
  if (m.task === 'money' && (!['sell', 'repay', 'work'].includes(move.t) || (move.t === 'work' && facts.worked >= m.actions))) list.push('not part of the task');
  return list;
}

const work = async (index, count) => {
  const { g, rules, player, play } = await lab(), rows = [], bad = [];
  for (const set of sets) for (const goal of goals) {
    const r = rules({ set, goal });
    for (let k = index; k < matches; k += count) {
      const seed = 650000 + from + k, rnd = generator(seed), who = [PEOPLE[k % 4], PEOPLE[(k >> 2) % 4]], habits = new g.MindHabits(), foresee = (s, style, anew) => g.mindForecast(s, level, habits, style, anew);
      const pick = list => list[Math.floor(rnd() * list.length)], other = player(pick(['casual', 'step', 'fast']), { seed: seed + 1 });
      const thinks = (view, most) => { let ahead; return g.atlasAdvice({ s: view, stake: null, most, aim: null, foresee, get ahead() { return (ahead ??= foresee(view)); } }); };
      let run = null, order = null, gained = 0, made = 0, worked = 0, day = 0, begun = false, rest = 0;
      const draw = s => {
        const cash = Math.floor(s.sides[0].cash), { options } = g.atlasStakes(s, null), last = s.rules.totalDays - 1, regions = g.pilotRegions(s);
        if (plain) return { ...g.pilotMandate({ s, stake: null, aim: null }, { ...g.PILOT_DRAFT, days: pick([1, 2, 3, 7]) }) };
        const task = pick(['play', 'play', 'region', 'steps', 'money']);
        if (task === 'steps') return { version: 1, task, region: -1, until: s.day, stake: 0, keep: 0, budget: 0, actions: 0, borrow: false, stops: { cash: 0, chance: 0, land: false }, steps: g.atlasSteps(s, pick([null, ...options]), 1, 30).today };
        const base = { version: 1, region: -1, until: Math.min(last, s.day + pick([0, 1, 2, 4, 9])), stake: pick([50, 80, ...options]), keep: Math.floor(cash * pick([0, 0, 0.2, 0.5, 0.9])), budget: 0, actions: pick([0, 1, 2, 3]), borrow: rnd() < 0.5, stops: { cash: Math.floor(cash * pick([0, 0.25, 0.5, 0.8])), chance: pick([0, 0.03, 0.05, 0.1, 0.2]), land: rnd() < 0.7 } };
        return task === 'region' && regions.length > 0 ? { ...base, task, region: pick(regions), budget: pick([200, 500, 1000, 2000, 5000]) } : { ...base, task: task === 'region' ? 'play' : task };
      };
      const ended = (s, end) => { rows.push({ set, goal, task: run.mandate.task, why: end.why, days: run.mandate.until - run.start.day + 1, first: run.start.day, at: s.day, cash: Math.floor(s.sides[0].cash) - run.start.cash }); run = null; rest = pick([0, 0, 1, 2]); };
      const hand = s => {
        if (s.day !== day) { day = s.day; worked = 0; begun = false; if (rest > 0) rest--; }
        const chance = () => foresee(s).chance;
        if (!run && !begun && rest === 0) { begun = true; const m = draw(s); if (m.task === 'money') order = m; else { run = g.mandateBegin(s, m, m.stops.chance > 0 ? chance() : null, 0); gained = 0; made = 0; } }
        for (let guard = 0; run && guard < 3; guard++) {
          const next = g.mandateNext(s, run, gained, made, chance, thinks);
          if (next.do === 'back') { ended(s, next.end); break; }
          if (next.do === 'day') return null;
          for (const what of wrong(g, s, run.mandate, run, next.move, { chance, gained, worked })) bad.push(`${set} ${goal} ${seed} day ${s.day} ${run.mandate.task}: ${what} (${JSON.stringify(next.move)})`);
          if (next.step !== undefined) made = next.step + 1;
          return next.move.t === 'sell' ? g.atlasSales(s)[0] ?? null : next.move;
        }
        if (run) return null;
        const own = order && order.until >= s.day ? null : other(s, 0);
        if (own) return own;
        const move = other(s, 0); if (move) return move;
        if (!order) return null;
        const late = g.mandateMoney(s, order, worked); if (!late) return null;
        for (const what of wrong(g, s, order, { start: { lands: [], chance: null } }, late, { chance, gained: 0, worked })) bad.push(`${set} ${goal} ${seed} day ${s.day} money: ${what} (${JSON.stringify(late)})`);
        if (late.t === 'work') worked++;
        steps++; return late;
      };
      hand.whole = true;
      let steps = 0, before = 0, mine = false;
      const end = play({ seed, who, rules: r, players: [hand, player(`rival:${level}`, { seed })], watch: {
        before: (s, seat) => { if (seat === 0) { before = s.sides[0].cash; mine = run !== null; } return null; },
        move: (s, seat, move, out) => { if (seat !== 0 || !mine) return; steps++; if (out.ok) gained += s.sides[0].cash - before; }
      } });
      rows.push({ set, goal, end: true, steps, won: g.kernelCount(end).winner === 0 });
    }
  }
  return { rows, bad };
};

await inParts(import.meta.url, jobs, work, parts => {
  const rows = parts.flatMap(p => p.rows), bad = parts.flatMap(p => p.bad), runs = rows.filter(r => !r.end), whole = rows.filter(r => r.end), steps = whole.reduce((n, r) => n + r.steps, 0);
  console.log(`${whole.length} matches, ${runs.length} mandates, ${steps} moves of the Co-Pilot, against ${level}, seeds from ${650000 + from}`);
  console.log(`Moves outside the limits: ${bad.length}`); for (const line of [...new Set(bad)].slice(0, 12)) console.log(`  ${line}`);
  const whys = [...new Set(runs.map(r => r.why))].sort();
  for (const by of plain ? ['days'] : ['task']) for (const set of sets) for (const value of [...new Set(runs.map(r => r[by]))].sort()) { const some = runs.filter(r => r.set === set && r[by] === value); if (some.length > 0) console.log(`${set}, ${by} ${value}: ${some.length} ended by ${whys.map(w => [w, some.filter(r => r.why === w).length]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([w, n]) => `${w} ${(100 * n / some.length).toFixed(0)}%`).join(', ')}; cash ${money(some.reduce((n, r) => n + r.cash, 0) / some.length)} on average`); }
  if (plain) for (const set of sets) console.log(`${set}: the player wins ${share(whole.filter(r => r.set === set).map(r => (r.won ? 1 : 0)))}`);
});
