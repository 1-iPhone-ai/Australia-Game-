// Opens the game in Chromium for the checks in this folder. Playwright is not a dependency of the game: install it yourself or point NODE_PATH at it.
//   GAME_PAGE   the page to test: an address or the path of the one-page build (default: release/australia-game.html)
const path = require('path'), { pathToFileURL } = require('url');
let playwright = null;
try { playwright = require('playwright'); } catch { console.log('skipped: Playwright is not installed'); process.exit(3); }
const PAGE = process.env.GAME_PAGE || path.join(__dirname, '../../release/australia-game.html');

/** One browser page with the game's start page on it. `settings` = what this browser has stored as the player's preferences; `first` = nobody has played here before, so the game begins with the guided first match. */
exports.open = async ({ phone = false, width = 1360, height = 850, settings = {}, offline = false, storage = {}, first = false } = {}) => {
  const browser = await playwright.chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
  const context = await browser.newContext(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width, height } });
  const page = await context.newPage(), errors = [], asked = [];
  page.on('pageerror', e => errors.push(String(e).slice(0, 400)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 400)); });
  page.on('request', r => { if (/^(https?|wss?):/.test(r.url())) asked.push(r.url().slice(0, 120)); });
  if (offline) await context.setOffline(true);
  await page.addInitScript(given => {
    try {
      if (given.first || localStorage.getItem('aussie-adventure.v96.first-run')) return;
      localStorage.setItem('aussie-adventure.v96.first-run', JSON.stringify({ version: 1, status: 'returning', at: 0 }));
      localStorage.setItem('aussie-adventure.v120.map-screen', JSON.stringify({ version: 1 })); // has read the note about the map
      if (Object.keys(given.settings).length) localStorage.setItem('aussie-adventure.v99.profile-settings', JSON.stringify({ version: 1, settings: given.settings }));
      for (const [k, v] of Object.entries(given.storage)) localStorage.setItem(k, v);
    } catch { /* a page without storage */ }
  }, { settings, storage, first });
  page.setDefaultTimeout(15000);
  await page.goto(/^[a-z]+:\/\//.test(PAGE) ? PAGE : pathToFileURL(PAGE).href, { waitUntil: 'load' });
  await page.waitForSelector('button'); await page.waitForTimeout(700);
  return { browser, context, page, errors, asked };
};
/** Starts a match from the setup, on Medium. */
exports.begin = async (page, { contested = false } = {}) => {
  if (contested) { await page.locator('[data-setting="contested"] label', { hasText: 'Contested Australia' }).click(); await page.waitForTimeout(150); }
  await page.locator('.atlas-setup [data-move="start"]').click();
  return page.waitForSelector('[data-testid="atlas"]').then(() => true, () => false);
};
/** Ends the check: says what failed and closes the browser. */
exports.finish = async (browser, name, problems, facts) => {
  await browser.close();
  console.log(`${problems.length ? 'FAIL' : 'PASS'} ${name}: ${facts}`);
  for (const p of problems.slice(0, 20)) console.log(`  - ${p}`);
  process.exit(problems.length ? 1 : 0);
};
