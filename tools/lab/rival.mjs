// Five questions about the rival of V12.0, each answered with whole matches, its real mind and its real notes.
//   node tools/lab/rival.mjs <question> [--set australia] [--goal money] [--matches 10] [--from 0] [--level expert] [--jobs 4]
// expert     does its Expert beat V11.0's Expert? The same character on both sides, each on both seats.                          --matches = pairs per character
// memory     how much more often does a level win because it remembers, and how many of its moves change? --foes coast,home,none --matches = per pair of characters
// words      does it pay to announce trips? A player that says nothing, that tells the truth, and that always lies.            --matches = per pair of characters
// character  can the character be told from its moves alone? [--days 10] [--same: all four with the same abilities and talents]   --matches = per character
// seat       the adviser on the player's seat against the rival's own mind on the same seat, same dice.                          --matches = per pair of characters
// Seeds: 420000 + from + number of the match. Everything is counted from the rival's side except `seat` and `words`.
import { flag, generator, inParts, lab, mean, option, PEOPLE, share } from './match.mjs';

const question = process.argv[2], set = option('set', 'australia'), goal = option('goal', 'money'), matches = Number(option('matches', '10')), from = Number(option('from', '0')), level = option('level', 'expert'), days = Number(option('days', '10'));
const pairs = Array.from({ length: matches * 12 }, (_, k) => { const a = Math.floor(k % 12 / 3); return { k, a, b: [0, 1, 2, 3].filter(x => x !== a)[k % 3], seed: 420000 + from + k }; });
const pct = x => `${(100 * x).toFixed(1)}%`, points = list => { const m = mean(list); return `${m >= 0 ? '+' : ''}${(100 * m).toFixed(1)} ±${(100 * Math.sqrt(mean(list.map(x => (x - m) ** 2)) / Math.max(1, list.length))).toFixed(1)}`; };
const sum = (rows, f) => rows.reduce((n, r) => n + f(r), 0), won = (s, seat) => (s.over.winner === seat ? 1 : 0);

const ask = {
  expert: {
    work({ g, play, player, rules }, mine) {
      const rule = rules({ set, goal }), out = [];
      for (let k = 0; k < matches * 8; k++) if (mine(k)) {
        const seat = k % 2, a = (k >> 1) % 4, seed = 420000 + from + (k >> 1), us = player(`rival:${level}`, { seed: seed + 9, side: seat }), them = player(`old:${level}`, { seed: seed + 5 });
        const s = play({ seed, who: [PEOPLE[a], PEOPLE[a]], rules: rule, players: seat ? [them, us] : [us, them] });
        out.push({ a, seat, won: won(s, seat), lead: g.kernelGoalValue(s, seat, goal) - g.kernelGoalValue(s, 1 - seat, goal) });
      }
      return out;
    },
    total(rows) { console.log(`the ${level} of V12.0 wins ${share(rows.map(r => r.won))} of ${rows.length} mirrored matches against V11.0's; ${PEOPLE.map((p, a) => `${p} ${pct(mean(rows.filter(r => r.a === a).map(r => r.won)))}`).join(', ')}; as the first to move ${pct(mean(rows.filter(r => r.seat === 0).map(r => r.won)))}, as the second ${pct(mean(rows.filter(r => r.seat === 1).map(r => r.won)))}; average lead ${mean(rows.map(r => r.lead)).toFixed(goal === 'money' || goal === 'netWorth' ? 0 : 1)}`); }
  },
  memory: {
    work({ g, play, player, rules }, mine) {
      const rule = rules({ set, goal }), table = g.MIND_MINDS[goal], own = table[level], foes = option('foes', 'coast,home,none').split(','), ROADS = { coast: { by: 'coast', step: 1 }, home: { by: 'home', region: 6 } }, out = [];
      for (const { k, a, b, seed } of pairs) if (mine(k)) for (const foe of foes) {
        const road = ROADS[foe], row = { foe, won: [], asked: 0, changed: 0, right: 0, wrong: 0 };
        for (const recalls of [0, own.recalls]) {
          table[level] = { ...own, recalls };
          const you = foe === 'none' ? player('look') : player('fast', { style: { road } }), rival = player(`rival:${level}`, { seed: seed + 9 }), notes = rival.reader;
          const s = play({ seed, who: [PEOPLE[a], PEOPLE[b]], rules: rule, players: [you, Object.assign((state, x) => {
            const move = rival(state, x); if (recalls === 0) return move;
            row.asked++; const known = notes.expects(state).road;
            if (known) { if (JSON.stringify(known) === JSON.stringify(road)) row.right++; else row.wrong++; if (JSON.stringify(g.mindThinks(state, x, own, notes.bent(state, own.style), () => 0.5)) !== JSON.stringify(move)) row.changed++; }
            return move;
          }, { reader: notes })] });
          row.won.push(won(s, 1));
        }
        table[level] = own; out.push(row);
      }
      return out;
    },
    total(rows) {
      for (const foe of new Set(rows.map(r => r.foe))) {
        const r = rows.filter(x => x.foe === foe), asked = sum(r, x => x.asked);
        console.log(`${{ coast: 'a player who follows the coast', home: 'a player who always goes back to VIC', none: 'a player without a habit' }[foe].padEnd(38)} ${r.length} matches: ${level} wins ${share(r.map(x => x.won[0]))} without memory, ${points(r.map(x => x.won[1] - x.won[0]))} points with it; ${pct(sum(r, x => x.changed) / asked)} of its moves change; it counts on the right habit in ${pct(sum(r, x => x.right) / asked)} of its decisions, on a wrong one in ${pct(sum(r, x => x.wrong) / asked)}`);
      }
    }
  },
  words: {
    work({ g, play, player, rules }, mine) {
      const rule = rules({ set, goal }), out = [];
      for (const { k, a, b, seed } of pairs) if (mine(k)) {
        const row = { a, won: [], said: 0 };
        for (const way of ['silent', 'honest', 'liar']) {
          const look = player('look'), you = (s, x) => look(s, x);
          if (way !== 'silent') you.says = (s, x) => { // every morning: where it would go next, or as far from that as the map allows
            const next = g.mindNextTrip(s, x), here = s.sides[x].region; if (next < 0) return -1;
            const to = way === 'honest' ? next : s.rules.tables.regions.map((_, r) => r).filter(r => r !== here && r !== next && !s.rules.tables.near[next][r])[(s.day + seed) % 3] ?? -1;
            if (to >= 0) row.said++; return to;
          };
          row.won.push(won(play({ seed, who: [PEOPLE[a], PEOPLE[b]], rules: rule, players: [you, player(`rival:${level}`, { seed: seed + 9 })] }), 0));
        }
        out.push(row);
      }
      return out;
    },
    total(rows) { console.log(`${rows.length} matches against ${level}: the player wins ${share(rows.map(r => r.won[0]))} in silence, ${points(rows.map(r => r.won[1] - r.won[0]))} points when it announces its trips truly, ${points(rows.map(r => r.won[2] - r.won[0]))} when it always lies`); }
  },
  character: {
    work({ g, play, player, rules }, mine) {
      const rule = rules({ set, goal }), foes = ['fast', 'step', 'look'], out = [];
      for (let k = 0; k < matches * 4; k++) if (mine(k)) {
        const b = k % 4, a = (b + 1 + (k >> 2) % 3) % 4, seed = 420000 + from + k, seen = new Set(), n = {}, add = (key, by = 1) => { n[key] = (n[key] ?? 0) + by; };
        const rival = player(`rival:${level}`, { seed: seed + 9 }), like = flag('same') ? Object.assign((s, x) => { s.sides[1].who = { ...s.sides[1].who, name: PEOPLE[b] }; return rival(s, x); }, { reader: { start: s => { s.sides[1].who = { ...s.sides[1].who, name: PEOPLE[b] }; rival.reader.start(s); }, read: step => rival.reader.read(step) } }) : rival;
        play({ seed, who: [PEOPLE[a], PEOPLE[flag('same') ? 0 : b]], rules: rule, players: [player(foes[(k >> 2) % 3]), Object.assign((s, x) => {
          const m = like(s, x), side = s.sides[1]; if (s.day > days || !m) return m;
          add('moves'); add(m.t); add(`at${side.region}`);
          if (m.t === 'challenge') { const c = s.rules.tables.sites[m.site], h = g.kernelHolder(s, side.region); if (m.retry) add('retry'); add('stakes', m.stake / g.kernelStakeLimit(s, 1, 0)); add(c.type); add(`hard${c.difficulty}`); if (h !== null) add(h === 0 ? 'theirs' : 'mine'); if (s.star === side.region) add('star'); }
          if (m.t === 'back' && s.sides[0].influence[m.region] > side.influence[m.region]) add('backTheirs');
          if (m.t === 'travel') { if (!seen.has(m.to)) { seen.add(m.to); add('places'); if (s.day <= 5) add('early'); } if (m.to === s.sides[0].region) add('follow'); }
          return m;
        }, { reader: like.reader })] });
        out.push({ who: b, n });
      }
      return out;
    },
    total(rows) {
      // Shares of all moves, of all attempts and of all trips; then a softmax regression on standardised numbers, trained on one half of the matches and judged on the other, both ways.
      const keys = [...new Set(rows.flatMap(r => Object.keys(r.n)))].filter(key => key !== 'moves').sort(), raw = rows.map(({ n }) => keys.map(key => (n[key] ?? 0) / Math.max(1, /^(retry|stakes|physical|social|wildlife|educational|hard\d|theirs|mine|star)$/.test(key) ? n.challenge ?? 0 : /^(follow)$/.test(key) ? n.travel ?? 0 : /^(places|early|backTheirs)$/.test(key) ? 1 : n.moves)));
      const mid = keys.map((_, i) => mean(raw.map(r => r[i]))), width = keys.map((_, i) => Math.sqrt(mean(raw.map(r => (r[i] - mid[i]) ** 2))) + 1e-9), X = raw.map(r => [...r.map((x, i) => (x - mid[i]) / width[i]), 1]);
      const guess = (W, x) => { const z = W.map(w => w.reduce((n, v, i) => n + v * x[i], 0)), top = Math.max(...z), e = z.map(v => Math.exp(v - top)), all = e.reduce((p, q) => p + q, 0); return e.map(v => v / all); };
      const random = generator(1), order = rows.map((_, i) => [random(), i]).sort((p, q) => p[0] - q[0]).map(x => x[1]), half = order.length >> 1, hits = [], table = PEOPLE.map(() => PEOPLE.map(() => 0));
      for (const [learn, judge] of [[order.slice(0, half), order.slice(half)], [order.slice(half), order.slice(0, half)]]) {
        const W = PEOPLE.map(() => X[0].map(() => 0));
        for (let step = 0; step < 600; step++) {
          const slope = W.map(w => w.map(v => v / learn.length));
          for (const i of learn) guess(W, X[i]).forEach((p, c) => X[i].forEach((v, j) => { slope[c][j] += (p - (rows[i].who === c ? 1 : 0)) * v / learn.length; }));
          W.forEach((w, c) => w.forEach((_, j) => { w[j] -= 0.5 * slope[c][j]; }));
        }
        for (const i of judge) { const p = guess(W, X[i]), c = p.indexOf(Math.max(...p)); hits.push(c === rows[i].who ? 1 : 0); table[rows[i].who][c]++; }
      }
      console.log(`${rows.length} matches of ${level}${flag('same') ? ', all four with the same abilities and talents' : ''}: from the moves of ${days} days the character is named right in ${share(hits)} (guessing: 25%)`);
      table.forEach((row, c) => console.log(`  ${PEOPLE[c].padEnd(12)} taken for ${row.map((n, i) => `${PEOPLE[i]} ${n}`).join(', ')}`));
    }
  },
  seat: {
    work({ play, player, rules }, mine) {
      const rule = rules({ set, goal }), rivals = option('rivals', 'medium,hard,expert').split(','), out = [];
      for (const { k, a, b, seed } of pairs) if (mine(k)) for (const r of rivals) {
        const against = first => won(play({ seed, who: [PEOPLE[a], PEOPLE[b]], rules: rule, players: [first, player(`rival:${r}`, { seed: seed + 9 })] }), 0);
        out.push({ a, r, adviser: against(player(`adviser:${r}`)), mind: against(player(`rival:${level}`, { seed: seed + 5, side: 0 })) });
      }
      return out;
    },
    total(rows) {
      const line = (name, r) => console.log(`${name.padEnd(12)} ${String(r.length).padStart(5)} matches: with the adviser ${share(r.map(x => x.adviser))}, with the ${level}'s own mind ${share(r.map(x => x.mind))}, difference ${points(r.map(x => x.adviser - x.mind))}`);
      line('all', rows); PEOPLE.forEach((p, a) => line(p, rows.filter(r => r.a === a))); for (const r of new Set(rows.map(x => x.r))) line(`vs ${r}`, rows.filter(x => x.r === r));
    }
  }
}[question];
if (!ask) { console.error('Which question? expert, memory, words, character or seat'); process.exit(1); }
await inParts(import.meta.url, Number(option('jobs', '4')), async (part, parts) => ask.work(await lab(), k => k % parts === part), all => { console.log(`${question}: ${set}, ${goal}, from ${from}`); ask.total(all.flat()); });
