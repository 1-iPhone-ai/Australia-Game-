// The tab is gone at the worst moment, without a goodbye (the page's process crashes), or the page is loaded again in the middle of everything: the match
// waits on the start page and goes on where it was. Chromium sometimes forgets the localStorage of a page from the disk on the way (counted at the end);
// then the game's second home (src/game/core/second-home.ts) has to bring it back.
//   node tests/browser/closed-tab.cjs
const { pathToFileURL } = require('url'), { open, begin, finish } = require('./open.cjs');
const MOMENTS = [{ name: 'in the middle of a day' }, { name: 'while the rival plays', rival: true }, { name: 'on a contested map, in the middle of a day', contested: true }, { name: 'on a contested map, while the rival plays', contested: true, rival: true },
  { name: 'loaded again in the middle of a day', reload: true }, { name: 'loaded again on a contested map, while the rival plays', contested: true, rival: true, reload: true }];
const seen = page => page.evaluate(() => { const root = document.querySelector('[data-testid=atlas]'), text = q => (root?.querySelector(q)?.textContent ?? '').replace(/\u2060/g, ''); return { day: Number((/\d+/.exec(text('.atlas-day')) || [0])[0]), scores: [...(root?.querySelectorAll('.atlas-score b') ?? [])].map(b => b.textContent), left: root?.querySelectorAll('.atlas-pips i[data-on=true]').length ?? 0 }; });
const settle = async page => { await page.waitForTimeout(700); await page.evaluate(() => { document.querySelector('.atlas-window footer [data-move=confirm]')?.click(); document.querySelector('.atlas-reveal')?.click(); [...document.querySelectorAll('.atlas-brief button')].at(-1)?.click(); }); await page.waitForTimeout(400); };
const move = async page => { const go = page.locator('.atlas-dock .atlas-go:enabled').first(); if (await go.count()) await go.click(); await settle(page); };
const endDay = async page => { await page.keyboard.press('Space'); await page.waitForTimeout(250); await page.evaluate(() => { document.querySelector('.atlas-window footer [data-move=confirm]')?.click(); }); };
const day = (page, n) => page.waitForFunction(wanted => { const root = document.querySelector('[data-testid=atlas]'), end = root?.querySelector('.atlas-dock [data-move="end-day"]'); return Number((/\d+/.exec(root?.querySelector('.atlas-day')?.textContent ?? '') || [0])[0]) >= wanted && end && !end.disabled; }, n, { timeout: 60000 });
(async () => {
  const problems = [], facts = []; let forgotten = 0;
  const one = async ({ name, contested = false, rival = false, reload = false }) => {
    const { browser, context, page, errors } = await open({ settings: { rivalTurnPace: 'normal' } }), say = text => problems.push(`${name}: ${text}`);
    try {
      if (!(await begin(page, { contested }))) { say('the match did not begin'); return; }
      await settle(page); await move(page); await endDay(page); await day(page, 2); await settle(page); await move(page); await move(page);
      const was = await seen(page), address = page.url();
      if (rival) { await endDay(page); await page.waitForTimeout(900); } // the rival has begun, and most of its turn is still to come
      const first = () => { window.__found = Object.keys(localStorage).some(key => /recovery/.test(key)); }; let next = page; // what the browser itself still has, before the game's own script runs
      if (reload) { await page.addInitScript(first); await page.reload({ waitUntil: 'load' }); }
      else {
        const cdp = await context.newCDPSession(page); cdp.send('Page.crash').catch(() => {}); await page.waitForEvent('crash', { timeout: 10000 });
        next = await context.newPage(); next.setDefaultTimeout(15000); next.on('pageerror', e => errors.push(String(e).slice(0, 300))); await next.addInitScript(first); await next.goto(address, { waitUntil: 'load' });
      }
      if (!(await next.evaluate(() => window.__found))) forgotten++;
      const resume = next.locator('.atlas-setup [data-move="resume"]'); await resume.waitFor().catch(() => {});
      if (!(await resume.count())) { say('the start page does not offer the match'); return; }
      const offered = Number((/Day (\d+) is waiting/.exec(await next.locator('.atlas-setup').innerText()) || [0, 0])[1]); await resume.click(); await day(next, offered); await settle(next); const now = await seen(next);
      if (rival ? now.day !== was.day && now.day !== was.day + 1 : now.day !== was.day) say(`closed on day ${was.day}, opened on day ${now.day}`);
      if (now.day === was.day && (now.scores.join() !== was.scores.join() || now.left !== was.left)) say(`closed at ${was.scores.join(' / ')} with ${was.left} actions, opened at ${now.scores.join(' / ')} with ${now.left}`);
      await endDay(next); await day(next, now.day + 1).catch(() => say('the match does not go on')); facts.push(`${name}: day ${was.day} → day ${now.day}`);
      if (errors.length) say(errors[0]);
    } catch (error) { say(String(error.message).split('\n')[0]); } finally { await browser.close(); }
  };
  for (let k = 0; k < MOMENTS.length; k += 3) await Promise.all(MOMENTS.slice(k, k + 3).map(one));
  await finish({ close: async () => {} }, 'a tab that is gone', problems, `${facts.join('; ')}; the browser itself had forgotten the match ${forgotten} of ${MOMENTS.length} times`);
})().catch(e => { console.log(`FAIL a tab that is gone: ${String(e.message).split('\n')[0]}`); process.exit(1); });
