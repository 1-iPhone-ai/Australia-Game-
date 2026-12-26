// How long does the page stand still after a press (master plan, P17)? A match is played in Chromium as the adviser says, and on every day everything that only
// looks is pressed as well: the tabs, the layers of the map, the adviser's questions, questions in the player's own words, and the end of the day under an open answer.
//   NODE_PATH=$(npm root -g) node tools/presses.cjs <page.html> [--contested] [--goal regions] [--level Expert] [--deal 4242] [--from 1] [--days 6] [--phone] [--slow 4] [--reopen] [--ask "one|two"] [--list 12] [--why 4] [--json out.json]
// --from     play the days before this one without looking around, so that late days are measured soon
// --days     the last day that is measured
// --reopen   at the end the page is loaded again and the match is taken back up (unless it is over)
// --why      for so many of the worst presses: what the page was doing while it stood still (needs a page that was built with --names)
// Printed: the longest standstill, how many presses took more than 50 and more than 100 milliseconds, then the worst of every kind and the worst presses.
const fs = require('fs'), { pathToFileURL } = require('url');
let playwright = null; try { playwright = require('playwright'); } catch { console.log('skipped: Playwright is not installed'); process.exit(3); }
const args = process.argv.slice(2), flag = name => args.includes(`--${name}`), option = (name, usual) => (flag(name) ? args[args.indexOf(`--${name}`) + 1] : usual);
const from = Number(option('from', '1')), last = Number(option('days', '6')), typed = option('ask', 'Is it lost?|Is it still doable? How?|Is the match decided already?').split('|').filter(Boolean);
const start = option('level', 'Medium'), goal = option('goal', 'money'), slow = Number(option('slow', '1'));

(async () => {
  const browser = await playwright.chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
  const context = await browser.newContext(flag('phone') ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1360, height: 850 } });
  const page = await context.newPage(), wait = ms => page.waitForTimeout(ms), errors = [], rows = []; page.on('pageerror', e => errors.push(String(e).slice(0, 200))); page.setDefaultTimeout(15000);
  await page.addInitScript(() => {
    window.__long = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__long.push([Math.round(e.duration), e.startTime]); }).observe({ entryTypes: ['longtask'] });
    if (localStorage.getItem('aussie-adventure.v96.first-run')) return;
    localStorage.setItem('aussie-adventure.v96.first-run', JSON.stringify({ version: 1, status: 'returning', at: 0 })); localStorage.setItem('aussie-adventure.v120.map-screen', JSON.stringify({ version: 1 }));
    localStorage.setItem('aussie-adventure.v99.profile-settings', JSON.stringify({ version: 1, settings: { rivalTurnPace: 'instant' } }));
  });
  await page.goto(pathToFileURL(args[0]).href, { waitUntil: 'load' }); await page.waitForSelector('.atlas-setup'); await wait(3000); // the page warms up while nobody presses anything
  if (flag('contested')) { await page.locator('[data-setting="contested"] label', { hasText: 'Contested Australia' }).click(); await wait(300); }
  const setupTab = async name => { await page.locator('.atlas-setup [role=tab]', { hasText: name }).click(); await wait(200); };
  if (start !== 'Medium') { await setupTab('Rival'); await page.locator('[data-setting="level"] label', { hasText: start }).first().click(); await setupTab('Match'); }
  await page.locator('.atlas-setup details.atlas-more summary').click(); await page.locator('[data-setting="deal"] input').fill(option('deal', '4242')); await wait(200);
  if (goal !== 'money') { await page.locator('[data-setting="set:winCondition"] select').selectOption(goal); await wait(200); }
  if (slow > 1) await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: slow });

  // What the page does while it stands still: every function with the time it was at work, itself or through others.
  const why = Number(option('why', '0')), client = why > 0 ? await context.newCDPSession(page) : null; if (client) { await client.send('Performance.enable'); await client.send('Profiler.enable'); await client.send('Profiler.setSamplingInterval', { interval: 200 }); }
  const watch = async () => { if (client) await client.send('Profiler.start'); };
  const watched = async long => {
    if (!client) return undefined;
    const { profile } = await client.send('Profiler.stop'), { metrics } = await client.send('Performance.getMetrics'), opened = metrics.find(m => m.name === 'NavigationStart').value * 1000, [ms, start] = [...long].sort((a, b) => b[0] - a[0])[0] ?? [0, 0], nodes = new Map(profile.nodes.map(n => [n.id, n])), up = new Map(), time = new Map(); if (ms < 50) return undefined;
    for (const n of profile.nodes) for (const c of n.children ?? []) up.set(c, n.id);
    let at = profile.startTime / 1000 - opened; // where the profile begins on the page's own clock
    profile.samples.forEach((id, k) => { const took = profile.timeDeltas[k] / 1000; at += took; if (at < start || at > start + ms) return; const seen = new Set(); for (let n = id; n !== undefined; n = up.get(n)) { const name = nodes.get(n).callFrame.functionName; if (name && !seen.has(name)) { seen.add(name); time.set(name, (time.get(name) ?? 0) + took); } } });
    return [...time].filter(([name, took]) => took >= 3 && name !== '(root)').sort((a, b) => b[1] - a[1]).map(([name, took]) => `${name} ${took.toFixed(0)}`).join(', ');
  };
  const day = () => page.evaluate(() => Number((/\d+/.exec(document.querySelector('.atlas-day')?.textContent ?? '') ?? [0])[0])), over = () => page.evaluate(() => !!document.querySelector('.atlas-frame[data-over=true]'));
  /** Presses one thing, waits until the page has come to rest and notes how long it stood still at most. `find` runs in the page: it presses and says what (or false when there is nothing to press). */
  const press = async (kind, find, rest = 90, about = undefined) => {
    const at = await day(); await page.evaluate(() => { window.__long.length = 0; }); await watch(); const did = await page.evaluate(find, about); if (!did) { if (client) await client.send('Profiler.stop'); return false; }
    await wait(rest * slow); await page.waitForFunction(() => !document.querySelector('.atlas-answer[aria-busy=true]')).catch(() => {}); await wait(30);
    const tasks = await page.evaluate(() => [...window.__long]), long = tasks.map(([ms]) => ms); rows.push({ day: at, kind, what: typeof did === 'string' ? did : '', ms: Math.max(0, ...long), long, why: await watched(tasks) }); return true;
  };
  const nth = ([selector, i]) => { const b = document.querySelectorAll(selector)[i]; if (b) b.click(); return b ? b.textContent || true : false; }, tab = (i, name) => press(`tab ${name}`, nth, 90, ['.atlas-tabs [role=tab]', i]);
  const ask = async text => { await page.evaluate(() => document.querySelector('.atlas-ask input')?.focus()); await press('typing a question', words => { const field = document.querySelector('.atlas-ask input'); if (!field) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(field, words); field.dispatchEvent(new Event('input', { bubbles: true })); return words; }, 90, text); await press('typed question', words => { document.querySelector('.atlas-ask button').click(); return words; }, 140, text); };
  /** The game's own question before a move or before the evening is answered with its last button, the one that goes on. */
  const agree = async () => { await page.evaluate(() => { const d = [...document.querySelectorAll('[role=alertdialog],[role=dialog],[data-testid="atlas-question"]')].filter(x => x.getBoundingClientRect().width > 0).at(-1); if (d) [...d.querySelectorAll('button')].at(-1)?.click(); }); await wait(120); await page.evaluate(() => document.querySelector('.atlas-reveal')?.click()); await wait(40); };
  const close = () => page.evaluate(() => { const b = [...document.querySelectorAll('.atlas-brief button')].at(-1); if (b) b.click(); return !!b; });

  await press('start of the match', nth, 1500, ['.atlas-setup [data-move="start"]', 0]);
  for (let guard = 0; guard < 60 && !(await over()) && (await day()) <= last; guard++) {
    const today = await day(), looks = today >= from;
    if (!looks) { await close(); await wait(60); }
    else {
      await press('morning card', () => { const b = [...document.querySelectorAll('.atlas-brief button')].at(-1); if (b) b.click(); return !!b; }); await tab(2, 'Plan'); await tab(0, 'region');
      for (const i of [0, 1, 2, 0]) await press('layer of the map', nth, 90, ['[role=group][aria-label="Map shows"] button', i]);
      await tab(1, 'Adviser'); const own = '.atlas-pad > .atlas-questions button'; for (let i = 0, n = await page.evaluate(q => document.querySelectorAll(q).length, own); i < n; i++) await press("adviser's question", nth, 90, [own, i]);
      for (const text of typed) await ask(text);
    }
    for (let k = 0; k < 14 && !(await over()) && (await day()) === today; k++) {
      const move = () => { const b = document.querySelector('.atlas-dock .atlas-go:enabled'); if (!b || b.dataset.move === 'end-day') return false; b.click(); return b.dataset.move; };
      if (looks ? await press('move', move, 160) : await page.evaluate(move)) { if (!looks) await wait(160); await agree(); continue; }
      if (looks && typed.length > 0) { await tab(1, 'Adviser'); await ask(typed[0]); }
      if (looks) await press('end of the day', nth, 500, ['.atlas-dock [data-move="end-day"]', 0]); else { await page.evaluate(nth, ['.atlas-dock [data-move="end-day"]', 0]); await wait(300); }
      await agree();
    }
  }
  const reached = await day();
  if (flag('reopen') && !(await over())) {
    await page.reload({ waitUntil: 'load' }); await page.waitForSelector('.atlas-setup [data-move="resume"]'); await wait(1500); const opening = await page.evaluate(() => window.__long.map(([ms]) => ms)); rows.push({ day: reached, kind: 'the page opens again', what: '', ms: Math.max(0, ...opening), long: opening });
    await press('match taken back up', nth, 1500, ['.atlas-setup [data-move="resume"]', 0]); await close(); await wait(100); await tab(1, 'Adviser'); if (typed.length > 0) await ask(typed[0]); await press('move', () => { const b = document.querySelector('.atlas-dock .atlas-go:enabled'); if (b) b.click(); return b ? b.dataset.move : false; }, 160);
  }

  const worst = [...rows].sort((a, b) => b.ms - a.ms), over100 = list => list.filter(r => r.ms > 100).length, more = n => rows.filter(r => r.ms > n).length, kinds = new Map(); for (const r of rows) kinds.set(r.kind, [...(kinds.get(r.kind) ?? []), r]);
  const what = `${flag('contested') ? 'contested' : 'Classic'}, ${goal}, ${start}, deal ${option('deal', '4242')}${flag('phone') ? ', phone (emulated)' : ''}${slow > 1 ? `, ${slow} times slower` : ''}, days ${from} to ${reached}`;
  console.log(`${what}: ${rows.length} presses; longest standstill ${worst[0].ms} ms; over 100 ms ${more(100)}, over 50 ms ${more(50)}${errors.length ? `; ERRORS ${errors.length}: ${errors[0]}` : ''}`);
  for (const [kind, list] of [...kinds].sort((a, b) => Math.max(...b[1].map(r => r.ms)) - Math.max(...a[1].map(r => r.ms)))) { const most = Math.max(...list.map(r => r.ms)); if (most > 0) console.log(`  ${String(most).padStart(4)} ms at most, ${over100(list)} of ${list.length} over 100: ${kind}`); }
  for (const r of worst.slice(0, Number(option('list', '6')))) if (r.ms > 0) console.log(`       day ${r.day}: ${r.long.join(' + ')} ms, ${r.kind}${r.what ? ` "${r.what}"` : ''}`);
  for (const r of worst.slice(0, why)) if (r.why) console.log(`       what day ${r.day}, ${r.kind}, ${r.ms} ms, was spent on: ${r.why.slice(0, 1800)}`);
  if (option('json')) fs.writeFileSync(option('json'), JSON.stringify({ what, rows }, null, 1));
  await browser.close();
})().catch(e => { console.log(`failed: ${String(e.message).split('\n')[0]}`); process.exit(1); });
