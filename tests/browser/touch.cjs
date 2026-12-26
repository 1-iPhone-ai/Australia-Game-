// The game under a finger, at six sizes of a touch screen (emulated, with real touch events):
//   a tap in the middle of the free area of a region, and one on its letters, selects that region and changes nothing in the match;
//   no region has less free room than a finger needs (WCAG 2.2: 24 by 24 pixels; the small ones reach over the sea or have a callout);
//   a finger that moves over the map scrolls the page, and one over the panel scrolls the panel;
//   the end of every tab can be scrolled clear of the action bar;
//   a whole day can be played with taps alone.
//   node tests/browser/touch.cjs
const { open, begin, finish } = require('./open.cjs');
const FORMS = [['phone 390', 390, 844], ['phone 430', 430, 932], ['phone 320', 320, 640], ['tablet', 820, 1180], ['phone sideways', 844, 390], ['small phone sideways', 667, 375]], ROOM = 24;
const PLACES = ['WA', 'NT', 'SA', 'QLD', 'NSW', 'VIC', 'ACT', 'TAS'];

/** For every region the largest square a finger can hit without touching a neighbour, its middle, and where the letters stand. */
const room = places => {
  const svg = document.querySelector('[data-place]').ownerSVGElement, map = svg.getBoundingClientRect(), step = 4, grid = [], out = {};
  for (let y = map.top + step / 2; y < map.bottom; y += step) { const row = []; for (let x = map.left + step / 2; x < map.right; x += step) row.push(y < 0 || y > innerHeight ? '' : document.elementFromPoint(x, y)?.closest('[data-place]')?.dataset.place ?? ''); grid.push(row); }
  for (const place of places) {
    const size = grid.map(row => row.map(() => 0)); let best = 0, middle = null;
    grid.forEach((row, y) => row.forEach((here, x) => {
      if (here !== place) return;
      size[y][x] = 1 + (x > 0 && y > 0 ? Math.min(size[y - 1][x], size[y][x - 1], size[y - 1][x - 1]) : 0);
      if (size[y][x] > best) { best = size[y][x]; middle = [map.left + (x + 1 - best / 2) * step, map.top + (y + 1 - best / 2) * step]; }
    }));
    const letters = [...svg.querySelectorAll('text')].find(text => text.textContent.trim() === place)?.getBoundingClientRect();
    out[place] = { side: best * step, middle, letters: letters ? [letters.left + letters.width / 2, letters.top + letters.height / 2] : null };
  }
  return out;
};

(async () => {
  const problems = [], facts = [];
  for (const [name, width, height] of FORMS) {
    const { browser, context, page, errors } = await open({ phone: true, settings: { rivalTurnPace: 'instant' } }), wide = width > height; await page.setViewportSize({ width, height });
    await begin(page); await page.waitForTimeout(700);
    const tap = async at => { await page.touchscreen.tap(...at); await page.waitForTimeout(120); }, tapOn = async selector => { const one = page.locator(selector).first(); await one.scrollIntoViewIfNeeded(); await one.tap(); await page.waitForTimeout(150); };
    const first = () => page.evaluate(() => document.querySelector('.atlas-frame [role=tab]').textContent.trim()), state = () => page.evaluate(() => `${document.querySelector('.atlas-summary').textContent} ${document.querySelector('.atlas-pips')?.getAttribute('aria-label')}`);
    const before = await state(), spots = await page.evaluate(room, PLACES); let least = ['', Infinity];
    for (const place of PLACES) {
      const { side, middle, letters } = spots[place]; if (side < least[1]) least = [place, side];
      if (side < ROOM) problems.push(`${name}: ${place} has only ${side} free pixels for a finger`);
      for (const [what, at] of [['the middle', middle], ['the letters', letters]]) if (at) { await tap(at); const now = await first(); if (now !== place) problems.push(`${name}: a tap on ${what} of ${place} selected ${now}`); }
    }
    if (await state() !== before) problems.push(`${name}: selecting regions changed the match`);

    const hand = await context.newCDPSession(page); /** A finger that is put down, moves up by 200 pixels and is lifted. */
    const swipe = async selector => {
      const box = await page.locator(selector).first().boundingBox(), x = box.x + box.width / 2, from = Math.min(height - 100, box.y + box.height * 0.7);
      await hand.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: from }] });
      for (let k = 1; k <= 10; k++) { await hand.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: from - k * 20 }] }); await page.waitForTimeout(16); }
      await hand.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(400);
    };
    const scrolled = () => page.evaluate(() => [scrollY, document.querySelector('.atlas-body').scrollTop]);
    if (!wide) { await swipe('.atlas-map'); if ((await scrolled())[0] < 60) problems.push(`${name}: a finger over the map does not scroll the page (${(await scrolled())[0]} px)`); }
    await page.locator('.atlas-frame [role=tab]').nth(1).tap(); await page.waitForTimeout(150);
    if (wide) { await swipe('.atlas-body'); if ((await scrolled())[1] < 60) problems.push(`${name}: a finger over the panel does not scroll it (${(await scrolled())[1]} px)`); }
    for (const tab of [0, 1, 2]) {
      await page.locator('.atlas-frame [role=tab]').nth(tab).tap(); await page.waitForTimeout(150);
      const under = await page.evaluate(() => {
        scrollTo(0, document.documentElement.scrollHeight); const body = document.querySelector('.atlas-body'), bar = document.querySelector('.atlas-dock').getBoundingClientRect(); body.scrollTop = body.scrollHeight;
        const last = [...body.querySelectorAll('button, p, li, dd, td, input, summary, small')].filter(e => e.checkVisibility()).map(e => e.getBoundingClientRect()).filter(r => r.width > 0 && r.right > bar.left && r.left < bar.right);
        return Math.round(Math.max(0, ...last.map(r => r.bottom)) - bar.top);
      });
      if (under > 1) problems.push(`${name}: the end of tab ${tab + 1} stays ${under} pixels behind the action bar`);
    }

    const day = () => page.evaluate(() => Number(/Day (\d+)/.exec(document.querySelector('.atlas-summary').textContent)[1])), yes = async () => { const button = page.locator('.atlas-window [data-move=confirm]'); if (await button.count()) await tapOn('.atlas-window [data-move=confirm]'); };
    let taps = 0; for (; taps < 12; taps++) { if (!await page.locator('.atlas-dock .atlas-go:enabled').count()) break; await tapOn('.atlas-dock .atlas-go:enabled'); await yes(); await page.waitForTimeout(250); }
    await tapOn('.atlas-dock [data-move="end-day"]'); await yes(); await page.waitForFunction(() => /Day 2/.test(document.querySelector('.atlas-summary').textContent), null, { timeout: 15000 }).catch(() => {});
    if (await day() !== 2) problems.push(`${name}: still day ${await day()} after a day of taps`);
    if (await page.locator('.atlas-brief button').count()) { await tapOn('.atlas-brief button:last-of-type'); if (await page.locator('.atlas-brief').count()) problems.push(`${name}: the morning's card did not close`); }
    for (const e of errors) problems.push(`${name}: ${e}`);
    facts.push(`${name} (least room ${least[1]} px, ${least[0]}; ${taps} moves)`); await browser.close();
  }
  await finish({ close: () => {} }, 'a finger', problems, `every region at ${facts.join(', ')}`);
})().catch(e => { console.log(`FAIL a finger: ${String(e.stack).split('\n').slice(0, 3).join(' ')}`); process.exit(1); });
