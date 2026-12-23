// The first screen of a match keeps to its budget: at most 25 controls and 180 words, the whole map in sight, nothing wider than the screen.
// Classic and contested, on a desktop and on two phones, started from the main menu.
//   node tests/browser/day-one.cjs [folder for pictures]
const fs = require('fs'), path = require('path');
const { open, finish } = require('./open.cjs');
const CONTROLS = 25, WORDS = 180;
const SCREENS = [{ name: 'desktop', width: 1360, height: 820 }, { name: 'phone', phone: true }, { name: 'small phone', phone: true, small: true }];

/** What somebody sees without touching anything. */
const look = () => {
  const root = document.querySelector('[data-testid="atlas"]'), seen = e => e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && e.getBoundingClientRect().width > 0;
  const controls = [...root.querySelectorAll('button, a[href], select, input, textarea, summary, [role=button], [tabindex="0"]')].filter(e => seen(e) && !e.disabled);
  const places = [...root.querySelectorAll('[data-place]')].map(e => { const r = e.querySelector('.atlas-fill').getBoundingClientRect(); /* the shape itself: the area that can be touched is larger */ return { place: e.dataset.place, in: r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 }; });
  return { controls: controls.length, words: root.innerText.split(/\s+/).filter(word => /[\p{L}\p{N}]/u.test(word)).length, places: places.length, hidden: places.filter(x => !x.in).map(x => x.place), wide: document.documentElement.scrollWidth - innerWidth };
};

(async () => {
  const problems = [], facts = [], out = process.argv[2];
  for (const screen of SCREENS) for (const contested of [false, true]) {
    const name = `${contested ? 'contested' : 'classic'}, ${screen.name}`, { browser, page, errors } = await open({ ...screen, settings: { atlasPlayScreen: true } });
    if (screen.small) await page.setViewportSize({ width: 320, height: 640 });
    await page.click('button:has-text("AI Opponent Mode")'); await page.waitForTimeout(300);
    if (contested) { await page.click('[data-testid="rules-contested"]'); await page.waitForTimeout(150); }
    await page.locator('button', { hasText: 'Medium' }).last().click();
    if (!(await page.waitForSelector('[data-testid="atlas"]').catch(() => null))) problems.push(`${name}: the Atlas did not open`);
    else {
      await page.waitForTimeout(700); const x = await page.evaluate(look); facts.push(`${name} ${x.controls} controls and ${x.words} words`);
      if (x.controls > CONTROLS) problems.push(`${name}: ${x.controls} controls, ${CONTROLS} are allowed`);
      if (x.words > WORDS) problems.push(`${name}: ${x.words} words, ${WORDS} are allowed`);
      if (x.places !== 8 || x.hidden.length > 0) problems.push(`${name}: ${x.hidden.length > 0 ? `${x.hidden.join(', ')} lie outside the screen` : `${x.places} regions on the map`}`);
      if (x.wide > 0) problems.push(`${name}: ${x.wide} pixels wider than the screen`);
      if (out) { fs.mkdirSync(out, { recursive: true }); await page.screenshot({ path: path.join(out, `${name.replace(/\W+/g, '-')}.png`) }); }
    }
    problems.push(...errors.slice(0, 3).map(e => `${name}: ${e}`));
    await browser.close();
  }
  await finish({ close: async () => {} }, 'the first screen of a match', problems, facts.join('; '));
})().catch(e => { console.log(`FAIL the first screen of a match: ${String(e.stack || e).slice(0, 600)}`); process.exit(1); });
