// The line in the morning that nobody asked for (src/game/play/atlas-hint.ts): how often is it said, and how often does it come true?
//   node tools/lab/hints.mjs [--players adviser,casual,fast] [--levels medium,hard,expert] [--goal money] [--matches 40 per player and level] [--from 0] [--jobs 3]
// Said = shown on the screen: not on two mornings in a row, and not when the recommended move takes care of it.
// "Came true" = the region was no longer the player's the next morning; "avoided" = the player did something there that day and still holds it.
// The master plan (P10) asks for at most one message a turn, of which at least 90% come true or are avoided by acting.
import { inParts, lab, option, PEOPLE } from './match.mjs';

const list = (name, otherwise) => option(name, otherwise).split(','), players = list('players', 'adviser,casual,fast'), levels = list('levels', 'medium,hard,expert'), goal = option('goal', 'money'), matches = Number(option('matches', '40')), from = Number(option('from', '0'));
await inParts(import.meta.url, Number(option('jobs', '3')), async (part, parts) => {
  const { g, player, play, rules } = await lab(), rule = rules({ set: 'australia', goal }), rows = [];
  for (const who of players) for (const level of levels) for (let k = part; k < matches; k += parts) {
    const seed = 680000 + from + k, a = k % 4, b = (a + 1 + (k >> 2) % 3) % 4, adviser = player('adviser'), one = { who, level, said: 0, silent: 0, again: 0, days: 0, fading: [0, 0, 0], shaky: [0, 0, 0], examples: [] };
    let open = null, last = '', day = 0; const acted = new Set();
    const settle = s => { // the next morning
      if (!open) return;
      for (const r of open.regions) { const lost = g.kernelHolder(s, r) !== 0; one[open.key.split(' ')[0]][lost ? 0 : acted.has(r) ? 1 : 2]++; }
      open = null;
    };
    play({ seed, who: [PEOPLE[a], PEOPLE[b]], rules: rule, players: [player(who, { seed }), player(`rival:${level}`, { seed: seed + 0.5 })], watch: {
      before(s, seat) {
        if (seat !== 0 || s.day === day) return;
        day = s.day; one.days++; settle(s); acted.clear();
        const hint = g.atlasHint(s, PEOPLE[b]), key = hint?.key ?? '';
        if (hint && key === last) one.again++; else if (hint && g.atlasHintDone(s, hint, adviser(s, 0))) one.silent++; else if (hint) { one.said++; open = hint; if (one.examples.length < 1) one.examples.push(`day ${s.day}: ${hint.text}.`); }
        last = key;
      },
      move(s, seat, m, out) { if (seat === 0 && out.ok && ['challenge', 'back', 'invest'].includes(m.t)) acted.add(s.sides[0].region); }
    } });
    rows.push(one);
  }
  return rows;
}, all => {
  const rows = all.flat(), sum = f => rows.reduce((n, x) => n + f(x), 0);
  const say = (title, some) => {
    const add = f => some.reduce((n, x) => n + f(x), 0), of = kind => { const [lost, kept, wrong] = [0, 1, 2].map(i => add(x => x[kind][i])), n = lost + kept + wrong; return `${kind} ${n} regions: ${n ? Math.round(100 * lost / n) : '-'}% lost, ${n ? Math.round(100 * kept / n) : '-'}% kept by acting, ${n ? Math.round(100 * wrong / n) : '-'}% wrong`; };
    console.log(`${title.padEnd(18)} ${(add(x => x.said) / some.length).toFixed(1)} hints a match (${some.length} matches; ${add(x => x.silent)} left out because the recommendation says it, ${add(x => x.again)} because it was said the day before)\n${' '.repeat(19)}${of('fading')}; ${of('shaky')}`);
  };
  for (const who of players) for (const level of levels) say(`${who}, ${level}`, rows.filter(x => x.who === who && x.level === level));
  say('all', rows);
  for (const x of rows.filter(x => x.examples.length).slice(0, 4)) console.log(`   ${x.examples[0]}`);
  if (sum(x => x.said) === 0) console.log('no hint at all');
});
