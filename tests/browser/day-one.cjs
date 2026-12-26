// The first screen of a match keeps to its budget: at most 25 controls and 180 words, the whole map in sight, nothing wider than the screen.
// The morning of day 10 keeps to 30 controls and 250 words, with the morning's card and after it is closed; the days before are played with the button of the action bar.
// Classic, contested and the guided first match, on a desktop, a laptop and two phones. The setup before it keeps to the same number of controls.
//   node tests/browser/day-one.cjs [folder for pictures]
const fs = require('fs'), path = require('path');
const { open, begin, finish } = require('./open.cjs');
const CONTROLS = 25, WORDS = 180, SETUP_WORDS = 210, LATER = { day: 10, controls: 30, words: 250 };
const SCREENS = [{ name: 'desktop', width: 1360, height: 1000 }, { name: 'laptop', width: 1366, height: 768 }, { name: 'phone', phone: true }, { name: 'small phone', phone: true, small: true }];

/** What somebody sees without touching anything. */
const look = page => {
  const root = document.querySelector(`[data-testid="${page}"]`), seen = e => e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && e.getBoundingClientRect().width > 0;
  const controls = [...root.querySelectorAll('button, a[href], select, input, textarea, summary, [role=button], [tabindex="0"]')].filter(e => seen(e) && !e.disabled);
  const places = [...root.querySelectorAll('[data-place]')].map(e => { const r = e.querySelector('.atlas-fill').getBoundingClientRect(); /* the shape itself: the area that can be touched is larger */ return { place: e.dataset.place, in: r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 }; });
  return { controls: controls.length, words: root.innerText.split(/\s+/).filter(word => /[\p{L}\p{N}]/u.test(word)).length, places: places.length, hidden: places.filter(x => !x.in).map(x => x.place), wide: document.documentElement.scrollWidth - document.documentElement.clientWidth }; // on an emulated phone innerWidth grows with what sticks out
};

(async () => {
  const problems = [], facts = [], out = process.argv[2];
  for (const screen of SCREENS) for (const kind of ['classic', 'contested', 'first match']) {
    const name = `${kind}, ${screen.name}`, { browser, page, errors } = await open({ ...screen, first: kind === 'first match', settings: kind === 'first match' ? {} : { rivalTurnPace: 'instant' } });
    if (screen.small) await page.setViewportSize({ width: 320, height: 640 });
    if (kind === 'classic') {
      const x = await page.evaluate(look, 'atlas-setup'); facts.push(`setup, ${screen.name} ${x.controls} controls and ${x.words} words`);
      if (x.controls > CONTROLS) problems.push(`the setup, ${screen.name}: ${x.controls} controls, ${CONTROLS} are allowed`);
      if (x.words > SETUP_WORDS) problems.push(`the setup, ${screen.name}: ${x.words} words, ${SETUP_WORDS} are allowed`);
      if (x.wide > 0) problems.push(`the setup, ${screen.name}: ${x.wide} pixels wider than the screen`);
    }
    if (!(kind === 'first match' ? await page.waitForSelector('[data-testid="atlas"]').then(() => true, () => false) : await begin(page, { contested: kind === 'contested' }))) problems.push(`${name}: the Atlas did not open`);
    else {
      await page.waitForTimeout(700); const x = await page.evaluate(look, 'atlas'); facts.push(`${name} ${x.controls} controls and ${x.words} words`);
      if (x.controls > CONTROLS) problems.push(`${name}: ${x.controls} controls, ${CONTROLS} are allowed`);
      if (x.words > WORDS) problems.push(`${name}: ${x.words} words, ${WORDS} are allowed`);
      if (x.places !== 8 || x.hidden.length > 0) problems.push(`${name}: ${x.hidden.length > 0 ? `${x.hidden.join(', ')} lie outside the screen` : `${x.places} regions on the map`}`);
      if (x.wide > 0) problems.push(`${name}: ${x.wide} pixels wider than the screen`);
      const picture = async more => { if (out) { fs.mkdirSync(out, { recursive: true }); await page.screenshot({ path: path.join(out, `${`${name}${more}`.replace(/\W+/g, '-')}.png`) }); } }; await picture('');
      if (kind !== 'first match' && screen.name !== 'laptop') {
        const yes = async () => { const button = page.locator('.atlas-window [data-move=confirm]'); if (await button.count()) { await button.first().click(); await page.waitForTimeout(80); } }, today = () => page.evaluate(() => Number(/Day (\d+)/.exec(document.querySelector('.atlas-summary').textContent)[1]));
        while (await today() < LATER.day && await page.locator('[data-move="end-day"]').count()) {
          for (let n = 0; n < 5; n++) { const go = page.locator('.atlas-dock .atlas-go:enabled'); if (!await go.count()) break; await go.first().click({ timeout: 2000 }).catch(() => {}); for (let k = 0; k < 3; k++) { await page.waitForTimeout(80); await yes(); } }
          const day = await today(); await page.locator('[data-move="end-day"]').click(); await page.waitForTimeout(80); await yes();
          if (!await page.waitForFunction(was => Number(/Day (\d+)/.exec(document.querySelector('.atlas-summary').textContent)[1]) > was && document.querySelector('[data-move="end-day"]:enabled') !== null, day, { timeout: 60000 }).then(() => true, () => false)) break;
        }
        await page.waitForTimeout(500); const day = await today(), y = await page.evaluate(look, 'atlas'); await picture(` day ${day}`); if (day !== LATER.day) problems.push(`${name}: the match stopped on day ${day}`);
        await page.evaluate(() => document.querySelector('.atlas-brief button')?.click()); await page.waitForTimeout(250); const z = await page.evaluate(look, 'atlas'); await picture(` day ${day} card closed`); facts.push(`${name} on day ${day} ${y.controls} controls and ${y.words} words, ${z.controls} and ${z.words} with the card closed`);
        for (const [when, seen] of [['', y], [' with the card closed', z]]) { if (seen.controls > LATER.controls) problems.push(`${name}, day ${day}${when}: ${seen.controls} controls, ${LATER.controls} are allowed`); if (seen.words > LATER.words) problems.push(`${name}, day ${day}${when}: ${seen.words} words, ${LATER.words} are allowed`); if (seen.wide > 0) problems.push(`${name}, day ${day}${when}: ${seen.wide} pixels wider than the screen`); }
      }
    }
    problems.push(...errors.slice(0, 3).map(e => `${name}: ${e}`));
    await browser.close();
  }
  await finish({ close: async () => {} }, 'the first screen of a match', problems, facts.join('; '));
})().catch(e => { console.log(`FAIL the first screen of a match: ${String(e.stack || e).slice(0, 600)}`); process.exit(1); });
