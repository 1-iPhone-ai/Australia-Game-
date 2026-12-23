// How right are "what if" answers? The change of the win chance the forecast tells for a move, against the change that playing on to
// the end shows: node tools/lab/whatif.mjs [--set australia] [--goal money] [--positions 60] [--from 0] [--playouts 400] [--level medium]
//        [--jobs 3] [--decisions | --plans] [--out rows.jsonl]
// Per position: the recommended move, ending the day, backing the region, buying its business, a trip somewhere else; with --decisions
// a day with a decision, and each of its options; with --plans the whole plans that Ask compares (stay here first, sites only,
// small or bigger stakes, more actions), each played on to the end, against the adviser's own. The same dice are used with and without the move, and both sides play on as sensible
// players do. Seeds: matches 700000 + from + i, play-outs 1700000 + position * 5000 + n.
import { appendFileSync } from 'node:fs';
import { flag, generator, inParts, lab, mean, option, PEOPLE } from './match.mjs';

const set = option('set', 'australia'), goal = option('goal', 'money'), positions = Number(option('positions', '60')), from = Number(option('from', '0')), playouts = Number(option('playouts', '400')), level = option('level', 'medium'), file = option('out', ''), decisions = flag('decisions'), plans = flag('plans'), rival = ['classic', 'balanced'].includes(set) ? 'old' : 'rival'; // by the older rules the rival plays as in V11.0

await inParts(import.meta.url, Number(option('jobs', '3')), async (part, parts) => {
  const { g, rules, player, play } = await lab(), rows = [], r = rules({ set, goal, mercy: false });
  const finish = (start, own, style) => { // plays on from `start` (the player's turn, or the other side's when it is over) and tells who wins
    const s = g.kernelCopy(start), dice = new g.KernelFutureDice(own), me = player(rival === 'old' ? 'tour' : 'fast', plans ? { style } : { reach: g.MIND_SOLITARY }), foe = player(`${rival}:${level}`, { seed: own });
    while (!s.over) {
      for (const seat of s.turn === 1 ? [1] : [0, 1]) {
        for (let n = 0; n < 60 && !s.over; n++) { dice.at(s.day, seat, n); const move = g.mindAgain(s, seat) ?? (seat === 0 ? me : foe)(s, seat); if (!move || !g.kernelPlay(s, seat, move, dice.roll).ok) break; }
        g.kernelEndTurn(s, seat);
      }
      dice.at(s.day, 2, 0); g.kernelNight(s, dice.roll);
    }
    return s.over.winner === 0 ? 1 : 0;
  };
  for (let i = part; i < positions; i += parts) {
    const seed = 700000 + from + i, rnd = generator(seed), who = [PEOPLE[i % 4], PEOPLE[(i + 1 + Math.floor(rnd() * 3)) % 4]], habits = new g.MindHabits(), day = 2 + Math.floor(rnd() * 25), nth = Math.floor(rnd() * 3), chapter = i % 4;
    let begun = false, count = 0, at = null;
    const wanted = (s, move) => (decisions ? s.chapter === chapter && g.kernelAsked(s) && s.sides[0].goods.every(n => n < 1) : s.day === day && move && !['sell', 'decide'].includes(move.t) && count++ === nth), advice = player('adviser');
    const first = s => { if (!begun) { begun = true; habits.start(s); } const move = advice(s, 0); if (!at && wanted(s, move)) at = asked(g.kernelCopy(s), move, habits); return move; };
    play({
      seed, who, rules: r, players: [first, player(`${rival}:${level}`, { seed })],
      watch: { move: (s, seat, move, out) => { if (out.ok) habits.read({ entry: ['m'], state: s, outcome: out }); }, end: (s, seat) => habits.read({ entry: ['e', seat], state: s }), night: (s, night) => habits.read({ entry: ['n'], state: s, night }) }
    });
    if (!at) continue;
    const wins = at.answers.map(() => 0); let base = 0;
    for (let n = 0; n < playouts; n++) { const own = 1700000 + i * 5000 + n; base += finish(at.s, own); at.answers.forEach((a, k) => { wins[k] += finish(a.after, own, a.style); }); }
    at.answers.forEach((a, k) => { const row = { seed, day: at.s.day, what: a.what, told: a.told, true: (wins[k] - base) / playouts, from: base / playouts, shown: at.shown }; rows.push(row); if (file) appendFileSync(file, `${JSON.stringify(row)}\n`); });
  }
  return rows;
  /** Every move asked about, with what the forecast says while the match stands there. */
  function asked(s, move, habits) {
    const tell = x => g.mindForecast(x, level, habits).chance, here = s.sides[0].region, others = s.rules.tables.regions.map((_, x) => x).filter(x => x !== here && !(move?.t === 'travel' && move.to === x)), rnd = generator(s.day * 977 + Math.floor(s.sides[0].cash));
    if (plans) {
      const own = g.mindForecast(s, level, habits).chance, open = g.atlasOpen(s, here).length > 0, ways = [...(open ? [['stay here', { home: here }]] : []), ['sites only', { land: 0 }], ['small', { low: 0.1, high: 0.1, cap: 200 }], ['bigger', g.ASK_BOLD], ['actions', { extra: 0.8 }]];
      return { s, shown: own, answers: ways.map(([what, way]) => { const style = { ...g.MIND_STEADY, ...way }; return { what, after: s, style, told: g.mindForecast(s, level, habits, style).chance - own }; }) };
    }
    if (decisions) { const passed = g.kernelCopy(s); passed.sides[0].answer = -1; s = passed; } // the rival answers its own
    const before = tell(s), tries = decisions ? [] : [['advice', move], ['idle', null], ['back', { t: 'back', region: here }], ['invest', { t: 'invest', region: here }], ['trip', { t: 'travel', to: others[Math.floor(rnd() * others.length)] }]], answers = [];
    for (const [what, m] of tries) {
      const after = g.kernelCopy(s);
      if (m) { if (m.t === 'challenge' || !g.kernelPlay(after, 0, m, () => 0.5).ok) continue; } else { g.kernelEndTurn(after, 0); after.turn = 1; }
      answers.push({ what, after, told: tell(after) - before });
    }
    if (decisions) { g.kernelDecision(s.asked).options.forEach((_, option) => { const after = g.kernelCopy(s); after.sides[0].answer = undefined; if (g.kernelPlay(after, 0, { t: 'decide', option }, () => 0).ok) answers.push({ what: `option ${option + 1}`, after, told: tell(after) - before }); }); }
    return { s, answers, shown: before };
  }
}, list => {
  const rows = list.flat(), pts = x => (100 * x).toFixed(1).padStart(6), noise = Math.sqrt(2 * 0.2 / playouts);
  console.log(`${set}, ${goal}: ${rows.length} answers in ${new Set(rows.map(x => x.seed)).size} positions, ${playouts} play-outs each (their own noise is at most about ${pts(noise)} points)`);
  for (const what of [...new Set(rows.map(x => x.what)), '']) {
    const l = rows.filter(x => what === '' || x.what === what), clear = l.filter(x => Math.abs(x.told) > 0.03), big = l.filter(x => Math.abs(x.told) > 0.03 || Math.abs(x.true) > 0.03);
    console.log(`  ${(what || 'all').padEnd(9)} ${String(l.length).padStart(4)}  true change ${pts(mean(l.map(x => x.true)))} (size ${pts(mean(l.map(x => Math.abs(x.true))))})   told ${pts(mean(l.map(x => x.told)))} (size ${pts(mean(l.map(x => Math.abs(x.told))))})   typical error ${pts(Math.sqrt(mean(l.map(x => (x.told - x.true) ** 2))))}   told more than 3: ${clear.filter(x => Math.sign(x.told) === Math.sign(x.true)).length} of ${clear.length} in the right direction   of what is told ${(l.reduce((a, x) => a + x.told * x.true, 0) / Math.max(1e-9, l.reduce((a, x) => a + x.told ** 2, 0)) * 100).toFixed(0)}% is true`);
  }
});
