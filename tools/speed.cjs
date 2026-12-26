// How fast the game is, measured on a whole match in a production build (master plan, P17). The same script measures V11.0 and V12.0:
// it plays the recommended move until no action is left, ends the day, and waits until the player can act again.
//   NODE_PATH=$(npm root -g) node tools/speed.cjs <page.html, folder or address> [--mode explorer|full] [--pace instant|normal|fast] [--days 30] [--older] [--contested] [--deal 4242] [--slow 4] [--skip] [--json out.json]
// --older      the older play page (V11.0 has no other)
// --skip       at the calm pace: press "Skip" as soon as it is there
// --deal       a fixed match number; the trail printed at the end (both scores of every morning) must be the same on every computer
// --slow       the computer this many times slower, from the press on "Start match" on
// Printed: End Turn until the player can act (from the key press to the first drawn frame), script time, the longest freezes while the page opens, while the
// match starts and while it is played, memory after a garbage collection, redraws.
const http = require('http'), fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
let playwright = null; try { playwright = require('playwright'); } catch { console.log('skipped: Playwright is not installed'); process.exit(3); }
const args = process.argv.slice(2), page0 = args[0], flag = name => args.includes(`--${name}`), option = (name, usual) => (flag(name) ? args[args.indexOf(`--${name}`) + 1] : usual);
const mode = option('mode', 'explorer'), pace = option('pace', 'instant'), last = Number(option('days', '30')), older = flag('older'), slow = Number(option('slow', '1'));
const median = list => { const s = [...list].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0; }, most = list => Math.max(0, ...list), ms = n => `${Math.round(n)} ms`;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };

(async () => {
  let address = page0, server = null;
  if (!/^[a-z]+:\/\//.test(page0)) {
    if (fs.statSync(page0).isDirectory()) {
      server = http.createServer((q, r) => { const file = path.join(page0, decodeURIComponent(q.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); fs.readFile(file, (e, body) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }); r.end(body); }); });
      await new Promise(done => server.listen(0, '127.0.0.1', done)); address = `http://127.0.0.1:${server.address().port}/`;
    } else address = pathToFileURL(page0).href;
  }
  const browser = await playwright.chromium.launch({ executablePath: process.env.CHROMIUM || undefined }), context = await browser.newContext({ viewport: { width: 1360, height: 850 } });
  if (process.env.TAILWIND) await context.route('https://cdn.tailwindcss.com/**', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(process.env.TAILWIND, 'utf8') })); // V11.0 loads its styles from there
  const page = await context.newPage(), errors = []; page.on('pageerror', e => errors.push(String(e).slice(0, 300))); page.setDefaultTimeout(15000);
  await page.addInitScript(given => {
    const P = window.__P = { commits: 0, long: [] };
    window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { renderers: new Map(), supportsFiber: true, inject() { return 1; }, onScheduleFiberRoot() {}, onCommitFiberRoot() { P.commits++; }, onCommitFiberUnmount() {} };
    try { new PerformanceObserver(l => { for (const e of l.getEntries()) P.long.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ entryTypes: ['longtask'] }); } catch { /* not every browser has it */ }
    try {
      if (localStorage.getItem('aussie-adventure.v96.first-run')) return;
      localStorage.setItem('aussie-adventure.v96.first-run', JSON.stringify({ version: 1, status: 'returning', at: 0 }));
      localStorage.setItem('aussie-adventure.v120.map-screen', JSON.stringify({ version: 1 }));
      localStorage.setItem('aussie-adventure.v99.profile-settings', JSON.stringify({ version: 1, settings: { rivalTurnPace: given.pace, experienceMode: given.mode, ...(given.older ? { atlasPlayScreen: false } : {}) } }));
    } catch { /* a page without storage */ }
    /** What stands on the page: the day, whether the player can act, whether it is over. */
    window.__see = older => {
      if (older) { const t = document.body.innerText, d = /Day (\d+) \/ (\d+)/.exec(t), left = /(\d+) actions? left today/.exec(t); return { day: d ? Number(d[1]) : 0, left: left ? Number(left[1]) : 0, mine: /YOUR TURN/.test(t) && !!left, over: !left && /Play Again|Final|Match over|Victory|Defeat|You (won|lost)/i.test(t) }; }
      const root = document.querySelector('[data-testid=atlas]'), text = q => (root && root.querySelector(q) ? root.querySelector(q).textContent : '');
      const end = root && root.querySelector('.atlas-dock [data-move="end-day"]');
      return { scores: root ? [...root.querySelectorAll('.atlas-score b')].map(b => b.textContent) : [], day: Number((/\d+/.exec(text('.atlas-day')) || [0])[0]), left: root ? root.querySelectorAll('.atlas-pips i[data-on=true]').length : 0, mine: !!end && !end.disabled, go: !!(root && root.querySelector('.atlas-dock .atlas-go:enabled')), over: !!document.querySelector('.atlas-frame[data-over=true]') };
    };
    /** Answers a question of the game's own with its last button, the one that goes on. */
    window.__agree = older => { const root = document.querySelector('[data-testid=atlas]'), d = [...document.querySelectorAll('[role=alertdialog],[role=dialog]')].filter(x => x.getBoundingClientRect().width > 0 && !(root && root.contains(x))).at(-1); if (!d) return false; const b = [...d.querySelectorAll('button')].filter(x => !x.disabled).at(-1); if (b) b.click(); return !!b; };
    /** Resolves on the first frame drawn after the player can act again on a later day (or the match is over): milliseconds since the key was pressed. */
    window.__until = (older, day) => new Promise(done => {
      let began = null; const press = e => { if (e.code === 'Space' && began === null) began = performance.now(); }; window.addEventListener('keydown', press, true);
      const tick = () => { const s = window.__see(older); if (began !== null && ((s.day > day && s.mine) || s.over)) { window.removeEventListener('keydown', press, true); requestAnimationFrame(() => setTimeout(() => done({ ms: performance.now() - began, ...s }), 0)); } else if (began !== null && performance.now() - began > 60000) done({ ms: -1, ...s }); else requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
  }, { pace, mode, older });
  const cdp = await context.newCDPSession(page); await cdp.send('Performance.enable'); await cdp.send('HeapProfiler.enable'); const pressed = async () => { if (slow > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow }); await page.evaluate(() => { window.__P.pressed = performance.now(); }); };
  const t0 = Date.now(); await page.goto(address, { waitUntil: 'load' }); await page.waitForSelector('button', { timeout: 60000 }); const first = Date.now() - t0; await page.waitForTimeout(1200);
  if (older) {
    await page.click('button:has-text("Keep the new layout")', { timeout: 1500 }).catch(() => {});
    if (mode !== 'explorer') await page.locator('button', { hasText: mode === 'full' ? 'Full' : 'Nation' }).filter({ hasText: /national systems|exactly as it played/ }).first().click();
    await page.click('button:has-text("AI Opponent Mode")'); await page.waitForTimeout(300); await pressed(); await page.locator('button', { hasText: 'Medium' }).last().click(); await page.waitForSelector('[data-testid="v9-play-hud"]');
  } else {
    if (mode !== 'explorer') { // a rule of the match: chosen in the settings before it starts, and never remembered
      await page.locator('.atlas-links [data-move="settings"]').first().click(); const list = page.locator('[data-setting="experienceMode"] select'); await list.waitFor(); await list.selectOption(mode); await page.waitForTimeout(200);
      if ((await list.inputValue()) !== mode) throw new Error(`the mode ${mode} cannot be chosen`); await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    }
    if (flag('contested')) { await page.locator('[data-setting="contested"] label', { hasText: 'Contested Australia' }).click(); await page.waitForTimeout(150); }
    if (option('deal')) { await page.locator('.atlas-setup details.atlas-more summary').click(); await page.locator('[data-setting="deal"] input').fill(option('deal')); await page.waitForTimeout(150); }
    await pressed(); await page.locator('.atlas-setup [data-move="start"]').click(); await page.waitForSelector('[data-testid=atlas]');
  }
  await page.waitForTimeout(2500 * Math.min(slow, 3));
  const metrics = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value])), heap = async () => { await cdp.send('HeapProfiler.collectGarbage'); await cdp.send('HeapProfiler.collectGarbage'); return Math.round((await metrics()).JSHeapUsedSize / 1e5) / 10; };
  const see = () => page.evaluate(o => window.__see(o), older), count = () => page.evaluate(() => ({ commits: window.__P.commits, n: window.__P.long.length }));
  const heaps = [[1, await heap()]], days = [], moves = [], start = Date.now();
  const before = await page.evaluate(() => { const { long, pressed: at } = window.__P, list = [long.filter(x => x[0] < at).map(x => x[1]), long.filter(x => x[0] >= at).map(x => x[1])]; long.length = 0; return list; }), trail = [];
  /** Waits until nothing on the page has changed for a while: a slow computer gets the time it needs, and the same buttons are pressed as on a fast one. */
  const rest = async least => { await page.waitForTimeout(least); if (slow > 1 || option('deal')) await page.evaluate(() => new Promise(done => { let was = '', same = 0; const look = () => { const now = document.body.innerText; same = now === was ? same + 1 : 0; was = now; if (same >= 3) done(); else setTimeout(look, 60); }; look(); })); };
  for (let guard = 0; guard < 60; guard++) {
    let now = await see(); if (now.scores) trail.push([now.day, ...now.scores]); if (now.over || now.day >= last) break;
    if (!older) { const card = page.locator('.atlas-brief .atlas-go, .atlas-brief button').last(); if (await page.locator('.atlas-brief').count()) await card.click().catch(() => {}); }
    for (let k = 0; k < 9; k++) {
      now = await see(); if (now.left < 1) break;
      const button = older ? page.locator('button', { hasText: /^Do It$/ }).first() : page.locator('.atlas-dock .atlas-go:enabled').first(); if (!(await button.count())) break;
      if (!older && (await button.getAttribute('data-move')) === 'end-day') break;
      const a = await metrics(), n = (await count()).n; await button.click({ timeout: 1500 * slow }).catch(() => {}); await rest(450);
      const z = await metrics(), long = await page.evaluate(from => window.__P.long.slice(from).map(x => x[1]), n); moves.push({ day: now.day, script: (z.ScriptDuration - a.ScriptDuration) * 1000, long: most(long) });
      if (older) { if (await page.locator('[role=dialog]').count()) await page.keyboard.press('Escape'); } else { await page.evaluate(() => window.__agree()); const result = page.locator('.atlas-reveal'); if (await result.count()) await result.first().click({ timeout: 800 }).catch(() => {}); }
      await rest(100);
    }
    if ([10, 20].includes(now.day)) heaps.push([now.day, await heap()]);
    const a = await metrics(), n = await count(), wait = page.evaluate(([o, d]) => window.__until(o, d), [older, now.day]); await page.waitForTimeout(80);
    await page.keyboard.press('Space');
    const asked = older ? setTimeout(() => { page.evaluate(() => /End your turn anyway|End Turn\?/.test(document.body.innerText)).then(x => { if (x) page.keyboard.press('Enter').catch(() => {}); }).catch(() => {}); }, 120) : setTimeout(() => { page.evaluate(() => window.__agree()).catch(() => {}); }, 120);
    if (flag('skip')) await page.locator('[data-move="skip"]').first().click({ timeout: 4000 }).catch(() => {});
    const said = await wait; clearTimeout(asked); const z = await metrics(), m = await count(), long = await page.evaluate(from => window.__P.long.slice(from).map(x => x[1]), n.n);
    days.push({ day: now.day, ms: said.ms, script: (z.ScriptDuration - a.ScriptDuration) * 1000, layout: (z.LayoutDuration - a.LayoutDuration + z.RecalcStyleDuration - a.RecalcStyleDuration) * 1000, commits: m.commits - n.commits, long: most(long) });
    if (said.ms < 0) { console.log(`stuck on day ${now.day}`); break; } if (said.over) break; await rest(150);
  }
  { const end = await see(); heaps.push([end.day, await heap()]); if (end.scores) trail.push([end.day, ...end.scores]); }
  const stored = await page.evaluate(() => Object.keys(localStorage).map(k => [k, localStorage.getItem(k).length]).sort((a, b) => b[1] - a[1]).slice(0, 4)), long = await page.evaluate(() => window.__P.long.map(x => x[1]).sort((a, b) => b - a).slice(0, 8));
  const all = { page: page0, mode, pace, older, contested: flag('contested'), slow, days: days.length, first, endTurn: { median: median(days.map(d => d.ms)), worst: most(days.map(d => d.ms)) }, script: { median: median(days.map(d => d.script)), worst: most(days.map(d => d.script)) }, layout: median(days.map(d => d.layout)), commits: median(days.map(d => d.commits)), move: { median: median(moves.map(d => d.long)), worst: most(moves.map(d => d.long)), script: median(moves.map(d => d.script)) }, opening: before[0], starting: before[1], long, heaps, stored, trail, errors };
  console.log(`${mode}, ${pace}${older ? ', older page' : ''}${flag('contested') ? ', contested' : ''}${slow > 1 ? `, ${slow} times slower` : ''}: ${days.length} days in ${Math.round((Date.now() - start) / 1000)} s; first button after ${first} ms`);
  console.log(`  End Turn until you can act: median ${ms(all.endTurn.median)}, worst ${ms(all.endTurn.worst)}; script ${ms(all.script.median)} (worst ${ms(all.script.worst)}), layout and style ${ms(all.layout)}, redraws ${all.commits}`);
  console.log(`  a move: longest block median ${ms(all.move.median)}, worst ${ms(all.move.worst)}, script ${ms(all.move.script)} (${moves.length} moves)`);
  const freezes = list => (list.length ? `${[...list].sort((a, b) => b - a).slice(0, 8).join(', ')} ms` : 'none');
  console.log(`  longest freezes: in play ${freezes(long)}; when the match starts ${freezes(before[1])}; while the page opens ${freezes(before[0])}`); console.log(`  memory after a collection: ${heaps.map(([d, mb]) => `day ${d}: ${mb} MB`).join(', ')}`);
  console.log(`  stored: ${stored.map(([k, n]) => `${k.replace('aussie-adventure.', '')} ${Math.round(n / 1024)} KB`).join(', ')}`); if (errors.length) console.log(`  errors: ${errors.slice(0, 3).join(' | ')}`);
  if (option('deal') && trail.length) console.log(`  trail ${require('crypto').createHash('sha256').update(JSON.stringify(trail)).digest('hex').slice(0, 16)}: ${trail.at(-1).join(' / ')}`);
  if (option('json')) fs.writeFileSync(option('json'), JSON.stringify({ ...all, perDay: days, perMove: moves }, null, 1));
  await browser.close(); if (server) server.close();
})().catch(e => { console.log(`failed: ${String(e.message).split('\n')[0]}`); process.exit(1); });
