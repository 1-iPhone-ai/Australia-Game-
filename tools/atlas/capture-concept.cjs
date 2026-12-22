// Captures the Atlas concept's own game area (no page heading, selectors, phone frame or outer space) as the visual reference.
//   NODE_PATH=$(npm root -g) node tools/atlas/capture-concept.cjs [outDir]
// The concept is opened exactly as it is in the repository. Overpass comes from assets/fonts, so the result does not depend on a network.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), OUT = path.resolve(process.argv[2] || path.join(ROOT, 'docs/atlas/reference'));
const PAGE = 'file://' + path.join(ROOT, 'V12.0_UI_CONCEPTS.html') + '#atlas';
const FONT = fs.readFileSync(path.join(ROOT, 'assets/fonts/overpass-latin-wght-normal.woff2'));
const SIZES = [
  ['desktop-1360', { width: 1360, height: 1000 }, 'full'], ['phone-390', { width: 390, height: 844 }, 'full'],
  ['phone-320', { width: 320, height: 640 }, 'short'], ['phone-430', { width: 430, height: 932 }, 'short'],
  ['tablet-820', { width: 820, height: 1180 }, 'short'], ['landscape-844', { width: 844, height: 390 }, 'short'],
];
const TAS = 5;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch(), errors = [], made = [];
  const shoot = async (label, viewport, set) => {
    const context = await browser.newContext({ viewport, deviceScaleFactor: set === 'full' ? 2 : 1, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(`${label}: ${e.message}`));
    await page.route(/fonts\.googleapis\.com/, r => r.fulfill({ contentType: 'text/css', body: "@font-face{font-family:Overpass;font-weight:100 900;src:url(https://fonts.gstatic.com/overpass.woff2) format('woff2')}" }));
    await page.route(/fonts\.gstatic\.com/, r => r.fulfill({ contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: FONT }));
    await page.goto(PAGE); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500);
    if (!await page.evaluate(() => document.fonts.check('700 16px Overpass'))) errors.push(`${label}: Overpass did not load`);
    const stage = page.locator('#stage .mock');
    const at = async name => { await page.mouse.move(0, 0); await page.waitForTimeout(150); const file = `${label}-${name}.jpg`; await stage.screenshot({ path: path.join(OUT, file), type: 'jpeg', quality: 90 }); made.push(file); };
    const select = r => page.evaluate(n => document.querySelector(`.map [data-sel="${n}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })), r);
    const finish = () => page.evaluate(() => { for (let i = 0; i < 90 && !g.over; i++) { if (g.ap > 0) act(strip(best()), true); else end(true); } });
    await at('1-region');
    if (set === 'full') {
      await select(TAS); await at('2-region-tas');
      await page.click('[data-tab=adviser]'); await at('3-adviser');
      await page.click('[data-ask=foe]'); await page.waitForTimeout(200); await at('4-adviser-rival');
      await page.click('[data-tab=plan]'); await at('5-plan');
      await page.click('[data-layer=value]'); await at('6-layer-value'); await page.click('[data-layer=rival]'); await at('7-layer-rival'); await page.click('[data-layer=hold]');
      const day = await page.evaluate(() => g.day);
      await page.evaluate(() => { while (g.ap > 0 && best() && best().t !== 'c') act(strip(best()), true); if (g.ap < 1) end(true); while (best().t !== 'c') act(strip(best()), true); });
      await page.click('.dock .go'); await page.waitForTimeout(700); await at('8-action-result'); await page.waitForFunction(() => !busy);
      await page.evaluate(() => { while (g.ap > 0) act(strip(best()), true); }); const from = Math.max(day, await page.evaluate(() => g.day));
      await page.click('.dock [data-end]'); await page.waitForFunction(d => g.day > d && !busy, from, { timeout: 15000 }); await page.waitForTimeout(200); await at('9-morning-after-rival');
    }
    await finish(); await select(TAS); await page.click('[data-tab=adviser]'); await page.click('[data-ask=why]'); await page.waitForTimeout(250); await at(set === 'full' ? 'x-final-tas-adviser' : '2-final-tas-adviser');
    if (label === 'desktop-1360' || label === 'phone-390') {
      const box = await page.evaluate(() => { const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(), m = document.querySelector('.mock').getBoundingClientRect(); return [b.x - m.x, b.y - m.y, b.width, b.height].map(v => Math.round(v * 10) / 10); }; return { mock: r('.mock'), race: r('.race'), layers: r('.layers'), sheet: r('.sheet'), tabs: r('.tabs'), dock: r('.dock'), map: r('.map') }; });
      fs.writeFileSync(path.join(OUT, `${label}-boxes.json`), JSON.stringify(box, null, 1));
    }
    await context.close();
  };
  await Promise.all(SIZES.map(([label, viewport, set]) => shoot(label, viewport, set)));
  await browser.close();
  console.log(`${made.length} captures in ${path.relative(ROOT, OUT) || OUT}; errors: ${errors.length ? errors.join(' | ') : 'none'}`);
  process.exit(errors.length ? 1 : 0);
})();
