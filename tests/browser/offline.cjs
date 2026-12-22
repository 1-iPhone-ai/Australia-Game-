// The one-page build from the disk with the network switched off: it has to start, look right and play, and ask for nothing.
//   node tests/browser/offline.cjs [folder for pictures]
const fs = require('fs'), path = require('path');
const { open, finish } = require('./open.cjs');
(async () => {
  const problems = [], out = process.argv[2], begun = Date.now();
  if (/^[a-z]+:\/\//.test(process.env.GAME_PAGE || '')) { console.log('skipped: this check needs a file, not an address'); process.exit(3); }
  const { browser, page, errors, asked } = await open({ offline: true, settings: { atlasPlayScreen: true } }), ready = Date.now() - begun;
  const picture = async name => { if (out) { fs.mkdirSync(out, { recursive: true }); await page.screenshot({ path: path.join(out, `${name}.png`) }); } };
  await picture('menu');
  await page.click('button:has-text("AI Opponent Mode")'); await page.waitForTimeout(300);
  await page.locator('button', { hasText: 'Medium' }).last().click();
  await page.waitForSelector('[data-testid="atlas"]').catch(() => {}); await page.waitForTimeout(700);
  if (!(await page.locator('[data-testid="atlas"]').count())) problems.push('the Atlas did not open');
  else {
    const font = await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(f => /Overpass/.test(f.family) && f.status === 'loaded').length; });
    if (font < 1) problems.push('the Overpass font inside the page was not used');
    await picture('day1');
    await page.locator('button[data-move="end-day"]').click(); // one day without a move, the rival's turn included
    await page.locator('[role=alertdialog] button, [role=dialog] button', { hasText: 'End Turn' }).first().click(); // "You still have 3 actions left"
    await page.waitForFunction(() => /Day 2/.test(document.querySelector('[data-testid="atlas"]')?.textContent ?? ''), null, { timeout: 60000 }).catch(() => problems.push('day 2 was not reached'));
    await picture('day2');
  }
  if (errors.length) problems.push(...errors.slice(0, 5).map(e => `error: ${e}`));
  if (asked.length) problems.push(...asked.slice(0, 5).map(u => `asked the network for ${u}`));
  await finish(browser, 'the page without a network', problems, `first button after ${ready} ms, ${asked.length} requests, ${errors.length} errors`);
})().catch(e => { console.log(`FAIL the page without a network: ${String(e.stack || e).slice(0, 600)}`); process.exit(1); });
