// Pictures of a whole match on the one-page game in Chromium: the setup, day one, a region, the adviser, the result of a move, the rival's turn, the morning,
// day 12 with "Why am I ahead?", the plan, a layer and a question of one's own, and the end. Somebody who presses the recommended move plays it.
//   NODE_PATH=$(npm root -g) node tools/atlas/match.cjs <page.html> <folder> <desktop|phone> [--rules contested|classic] [--who Tourist|Businessman|Explorer|Scientist]
//       [--goal money|netWorth|challenges|regions] [--deal 4242]
// "deal" is the match number of the setup: the same number gives the same match. To be looked at by a person; nothing is compared.
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
let playwright = null; try { playwright = require('playwright'); } catch { console.log('skipped: Playwright is not installed'); process.exit(3); }
const args = process.argv.slice(2), [file, folder, form] = args, phone = form === 'phone', option = (name, usual) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : usual);
const DEVICE = phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1360, height: 780 }, deviceScaleFactor: 2 };

(async () => {
  fs.mkdirSync(folder, { recursive: true });
  const browser = await playwright.chromium.launch(), page = await (await browser.newContext(DEVICE)).newPage(), errors = []; let count = 0;
  page.on('pageerror', e => errors.push(String(e).slice(0, 200))); page.setDefaultTimeout(15000);
  await page.addInitScript(() => { // somebody who has played before: no guided first match
    if (localStorage.getItem('aussie-adventure.v96.first-run')) return;
    localStorage.setItem('aussie-adventure.v96.first-run', JSON.stringify({ version: 1, status: 'returning', at: 0 })); localStorage.setItem('aussie-adventure.v120.map-screen', JSON.stringify({ version: 1 }));
  });
  const wait = ms => page.waitForTimeout(ms), blur = () => page.evaluate(() => document.activeElement?.blur?.()), tab = i => page.locator('.atlas-frame [role=tab]').nth(i).click();
  const day = () => page.evaluate(() => Number((/\d+/.exec(document.querySelector('.atlas-day')?.textContent ?? '') ?? [0])[0])), over = () => page.evaluate(() => !!document.querySelector('.atlas-frame[data-over=true]'));
  const agree = () => page.evaluate(() => document.querySelector('.atlas-window [data-move=confirm]')?.click()), toPanel = () => page.evaluate(() => document.querySelector('.atlas-body')?.scrollIntoView({ block: 'start', behavior: 'instant' }));
  const toTop = () => page.evaluate(() => { scrollTo(0, 0); for (const box of document.querySelectorAll('.atlas-panel, .atlas-body, .atlas-panel *')) if (box.scrollTop > 0) box.scrollTop = 0; });
  const picture = async (name, asItIs = false) => { if (!asItIs) { await toTop(); await wait(500); } await page.screenshot({ path: path.join(folder, `${phone ? 'phone-390' : 'desktop-1360'}-${String(++count).padStart(2, '0')}-${name}.jpg`), type: 'jpeg', quality: 74 }); };
  /** Waits until the words on the screen have stood still for a moment. */
  const rest = () => page.evaluate(() => new Promise(done => { let was = '', same = 0; const look = () => { const now = document.body.innerText; same = now === was ? same + 1 : 0; was = now; if (same >= 3) done(); else setTimeout(look, 60); }; look(); }));
  const closeCard = async () => { const button = page.locator('.atlas-brief button'); if (await button.count()) { await button.last().click().catch(() => {}); await wait(300); } };

  await page.goto(pathToFileURL(path.resolve(file)).href); await page.waitForSelector('.atlas-setup');
  if (option('rules', 'contested') === 'contested') { await page.locator('[data-setting="contested"] label', { hasText: 'Contested Australia' }).click(); await wait(400); }
  if (option('who')) {
    await page.locator('.atlas-setup [role=tab]', { hasText: 'You' }).click(); await page.locator('[data-setting="who"] label', { hasText: option('who') }).click();
    await page.locator('.atlas-setup [role=tab]', { hasText: 'Match' }).click(); await wait(200);
  }
  const more = page.locator('.atlas-setup details.atlas-more summary'); await more.click(); await page.locator('[data-setting="deal"] input').fill(option('deal', '4242')); await wait(200);
  if (option('goal')) { await page.locator('[data-setting="set:winCondition"] select').selectOption(option('goal')); await wait(200); }
  await more.click(); await blur(); await picture('setup');
  await page.locator('.atlas-setup [data-move="start"]').click(); await page.waitForSelector('[data-testid=atlas]'); await wait(5200); await picture('day-one');
  await page.locator('[data-place="TAS"]').first().dispatchEvent('click'); await tab(0); await picture('a-region');
  await page.locator('[data-place="QLD"]').first().dispatchEvent('click'); await tab(1); await picture('the-adviser');

  let seen = false;
  const playDay = async () => {
    for (let k = 0; k < 30 && !await over(); k++) {
      const go = page.locator('.atlas-dock .atlas-go:enabled'); if (!await go.count()) break;
      await go.first().click().catch(() => {}); await wait(250); await agree();
      if (!seen && await page.locator('.atlas-reveal .atlas-wheel').count()) { // the card names the outcome when the pointer has come to rest
        await page.waitForFunction(() => { const text = document.querySelector('.atlas-reveal b'); return !text || getComputedStyle(text).opacity === '1'; }); seen = true; await picture('the-result', true);
      }
      await rest();
    }
  };
  const endDay = async (look = null) => {
    const today = await day(); await page.evaluate(() => { document.activeElement?.blur?.(); document.querySelector('.atlas-dock [data-move="end-day"]')?.click(); }); await wait(250); await agree(); if (look) await look();
    for (let k = 0; k < 600 && (await day()) <= today && !await over(); k++) { if (!look) await page.evaluate(() => document.querySelector('.atlas-dock [data-move="skip"]')?.click()); await wait(40); }
    await rest();
  };
  await playDay(); await endDay(async () => { await wait(1100); await picture('the-rival-moves'); }); await picture('the-morning');
  while ((await day()) < 12 && !await over()) { await closeCard(); await playDay(); await endDay(); }
  if (!await over()) {
    await closeCard(); await tab(1); await page.locator('.atlas-questions button').first().click(); await wait(500); await picture('why-the-lead-day-12'); await tab(2); await picture('the-plan-day-12');
    const layer = i => page.locator('[role=group][aria-label="Map shows"] button').nth(i).click(); await layer(1); await picture('best-value-day-12'); await layer(0); await tab(1);
    const field = page.locator('.atlas-ask input').first(); await field.click(); await wait(900); await field.fill('should i go to tasmania next?'); await field.press('Enter'); await wait(700); await blur(); if (phone) await toPanel(); await wait(500);
    await picture('a-question-of-your-own', true);
  }
  while (!await over()) { await closeCard(); await playDay(); if (!await over()) await endDay(); if (await day() > 35) break; }
  await page.waitForFunction(() => /decisions? (were|was) not/.test(document.querySelector('.atlas-body')?.textContent ?? ''), null, { timeout: 15000 }).catch(() => {}); // the look back at one's own choices is worked out in small steps
  await tab(1); await wait(400); await picture('the-end'); if (phone) { await toPanel(); await wait(500); await picture('the-end-read-on', true); }
  console.log(`${form}: ${count} pictures, day ${await day()}, scores ${(await page.evaluate(() => [...document.querySelectorAll('.atlas-score b')].map(b => b.textContent))).join(' and ')}, errors: ${errors.join(' | ') || 'none'}`);
  await browser.close(); if (errors.length) process.exitCode = 1;
})().catch(e => { console.log(`failed: ${String(e.stack).split('\n').slice(0, 3).join(' ')}`); process.exit(1); });
