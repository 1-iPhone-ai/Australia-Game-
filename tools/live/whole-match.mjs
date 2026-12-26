// Whole matches in the real, mounted game, played by somebody who presses the recommended move until there is none and then ends the day.
// It says what such a match brings: who won, how many messages a day shows unasked, and how large the autosave is. A measurement, not a test.
//
//   node tools/live/whole-match.mjs [--rules classic|contested] [--goal money|netWorth|challenges|regions] [--difficulty easy|medium|hard|expert]
//       [--experience explorer|nation|full] [--from 1910000] [--matches 4] [--jobs 2] [--sizes 10,28,29] [--say]
//
// The character changes with every match: Tourist, Businessman, Explorer, Scientist. The game chooses the rival. --say prints every message.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { boot } from './boot.mjs';
import { agree, atlas, click, startOnAtlas, tidy, toMenu } from '../../tests/live/atlas.mjs';

const args = process.argv.slice(2), flag = name => args.includes(`--${name}`), option = (name, usual) => (flag(name) ? args[args.indexOf(`--${name}`) + 1] : usual);
const say = text => process.stdout.write(`${text}\n`), mean = list => list.reduce((a, b) => a + b, 0) / Math.max(1, list.length), one = n => n.toFixed(1);
const from = Number(option('from', '1910000')), matches = Number(option('matches', '4')), jobs = Math.min(matches, Number(option('jobs', '2')));
const WHO = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];

if (!flag('part')) {
  const lines = [], run = part => new Promise(done => {
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), ...args, '--part', String(part)], { stdio: ['ignore', 'pipe', 'inherit'] });
    let text = ''; child.stdout.on('data', d => { text += d; const rows = text.split('\n'); text = rows.pop(); for (const row of rows) { if (row.startsWith('{')) { const m = JSON.parse(row); lines.push(m); say(m.text); } else say(row); } });
    child.on('exit', code => { if (code) process.exitCode = 1; done(); });
  });
  await Promise.all(Array.from({ length: jobs }, (_, part) => run(part)));
  const days = lines.flatMap(m => m.days);
  say(`${lines.filter(m => m.won === 1).length} of ${lines.length} matches won, ${lines.reduce((a, m) => a + m.errors, 0)} errors; ${one(mean(days))} messages a day, more than 8 on ${days.filter(n => n > 8).length} of ${days.length} days`);
} else {
  const t = await boot({ clock: 'virtual', atlas: true }), sizes = option('sizes', '10,28,29').split(',').map(Number);
  for (let i = Number(option('part')); i < matches; i += jobs) {
    const seen = new Set(), days = new Map(), add = (day, kind, text) => { if (!days.has(day)) days.set(day, []); days.get(day).push([kind, text]); }, saved = [], errors = t.errors.length;
    let card = '', line = '';
    const look = () => {
      const day = t.L().gameState.day, once = (kind, text) => { const key = `${day}|${kind}|${text}`; if (!seen.has(key)) { seen.add(key); add(day, kind, text); } };
      for (const row of document.querySelectorAll('.atlas-lane .atlas-notice span')) once('loose', tidy(row.textContent));
      const rows = [...document.querySelectorAll('.atlas-brief li')].map(row => tidy(row.textContent)), all = rows.join('|');
      if (all && all !== card) for (const row of rows) once('morning', row);
      card = all;
      const own = [...document.querySelectorAll('.atlas-notice')].find(row => !row.closest('.atlas-lane')), told = own ? tidy(own.textContent) : '';
      if (told && told !== line) add(day, 'answer', told); // what the game says to a move of one's own
      line = told;
    };
    await toMenu(t); t.g.knownForget();
    await startOnAtlas(t, { who: i % 4, seed: from + i, mode: 'ai', difficulty: option('difficulty', 'medium'), experience: option('experience', 'explorer'), settings: { contestedRules: option('rules', 'classic') === 'contested', winCondition: option('goal', 'money'), moveCheck: 'off', rivalTurnPace: 'instant' } });
    const watch = new window.MutationObserver(look); watch.observe(document.body, { childList: true, subtree: true, characterData: true });
    const over = () => t.over() || !!document.querySelector('.atlas-frame[data-over=true]'), steps = () => t.L().gameStateLiveRef.current.journal?.entries.length ?? 0;
    while (!over()) {
      const day = t.L().gameState.day;
      for (let idle = 0; idle < 5 && !over();) {
        const go = document.querySelector('.atlas-dock .atlas-go:enabled'), before = steps(); if (!go) break;
        await click(t, go, 6); await agree(t); idle = steps() > before ? 0 : idle + 1;
      }
      if (sizes.includes(day)) {
        const texts = ['a', 'b'].map(k => localStorage.getItem(`aussie-adventure.v99.recovery.${k}`)).filter(Boolean), at = text => Number(/"savedAt":(\d+)/.exec(text)?.[1] ?? 0);
        if (texts.length) saved.push(`day ${day} ${Math.round(texts.sort((a, b) => at(b) - at(a))[0].length / 1024)} KB`);
      }
      if (!over() && !await t.endDay(60000)) { say(`match ${from + i} is stuck on day ${day}`); break; }
    }
    look(); watch.disconnect();
    const count = [...days.values()].map(rows => rows.length), kind = name => one(mean([...days.values()].map(rows => rows.filter(([k]) => k === name).length))), end = document.querySelector('.atlas-summary')?.textContent ?? '';
    const won = /Won/.test(end) ? 1 : /Lost/.test(end) ? 0 : 0.5, scores = atlas.scores().map(n => n.toLocaleString('en')).join(' to '), rival = WHO.find(name => (t.L().aiPlayerRef.current.character?.name ?? t.L().aiPlayerRef.current.name ?? '').includes(name)) ?? 'rival';
    say(JSON.stringify({ won, errors: t.errors.length - errors, days: count, text: `${from + i} ${WHO[i % 4]} against ${rival}: ${['lost', 'a draw', 'won'][won * 2]} ${scores} on day ${t.L().gameState.day}; ${one(mean(count))} messages a day (morning ${kind('morning')}, answers ${kind('answer')}, loose ${kind('loose')}), at most ${Math.max(...count)}; autosave ${saved.join(', ') || 'not looked at'}; errors ${t.errors.length - errors}` }));
    if (flag('say')) for (const [day, rows] of days) say(`  day ${day}\n${rows.map(([k, text]) => `    ${k}: ${text}`).join('\n')}`);
  }
  process.exit(0);
}
