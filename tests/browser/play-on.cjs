// A finished match in a real browser: it is read once more without a pause that can be felt, says on which day it turned and what the player's own choices
// cost, and is played on from the morning of that day, which the browser has kept in a database of its own.
//   node tests/browser/play-on.cjs
const { open, begin, finish } = require('./open.cjs');
const seen = page => page.evaluate(() => { const root = document.querySelector('[data-testid=atlas]'), text = q => (root?.querySelector(q)?.textContent ?? '').replace(/\u2060/g, ''), end = root?.querySelector('.atlas-dock [data-move="end-day"]'); return { day: Number((/\d+/.exec(text('.atlas-day')) || [0])[0]), scores: [...(root?.querySelectorAll('.atlas-score b') ?? [])].map(b => b.textContent.replace(/\u2060/g, '')), over: /won the match|ran out/.test(text('.atlas-dock')), mine: !!end && !end.disabled, body: root?.querySelector('.atlas-body')?.innerText.replace(/\u2060/g, '').replace(/\s+/g, ' ') ?? '' }; });
const settle = async (page, ms = 120) => { await page.waitForTimeout(ms); await page.evaluate(() => { document.querySelector('.atlas-window footer [data-move=confirm]')?.click(); document.querySelector('.atlas-reveal')?.click(); [...document.querySelectorAll('.atlas-brief button.atlas-plain')].at(-1)?.click(); }); await page.waitForTimeout(40); };
const kept = page => page.evaluate(() => new Promise(done => { const ask = indexedDB.open('aussie-adventure-mornings'); ask.onerror = () => done([]); ask.onsuccess = () => { const db = ask.result; if (!db.objectStoreNames.contains('mornings')) { db.close(); done([]); return; } const all = db.transaction('mornings').objectStore('mornings').getAllKeys(); all.onsuccess = () => { db.close(); done(all.result.map(key => Number(String(key).split(' ')[0])).sort((a, b) => a - b)); }; }; }));
/** Ends the day as somebody at the keyboard does: a press that only closed a card is made again. */
const ends = async (page, was) => { for (let k = 0; k < 300; k++) { if (k % 30 === 0 && (await seen(page)).mine) { await page.evaluate(() => { document.activeElement?.blur?.(); }); await page.keyboard.press('Space'); } await page.waitForTimeout(50); await page.evaluate(() => { document.querySelector('.atlas-window footer [data-move=confirm]')?.click(); }); const now = await seen(page); if (now.over || (now.day > was && now.mine)) return now; } throw new Error(`day ${was} does not end`); };

(async () => {
  const problems = [], facts = [];
  await Promise.all([false, true].map(async contested => {
    const name = contested ? 'contested' : 'Classic', say = text => problems.push(`${name}: ${text}`), { browser, page, errors, asked } = await open({ settings: { rivalTurnPace: 'instant', moveCheck: 'off' }, width: 1360 });
    try {
      await page.evaluate(() => { window.__long = []; new PerformanceObserver(list => { for (const e of list.getEntries()) window.__long.push([e.startTime, e.duration]); }).observe({ entryTypes: ['longtask'] }); });
      if (!(await begin(page, { contested }))) { say('the match did not begin'); return; }
      await settle(page, 600); let now = await seen(page);
      while (!now.over) { // two of three days follow the adviser for a while, the others end at once
        for (let n = 0; n < (now.day % 3 === 0 ? 0 : 3); n++) { const go = page.locator('.atlas-dock .atlas-go:enabled').first(); if (!(await go.count())) break; await go.evaluate(b => b.click()); await settle(page); }
        await page.evaluate(() => { window.__ended = performance.now(); }); now = await ends(page, now.day);
      }
      const last = now.day, days = await kept(page), missing = Array.from({ length: last }, (_, i) => i + 1).filter(d => !days.includes(d)); if (missing.length > 0) say(`of ${last} mornings ${missing.join(', ')} ${missing.length === 1 ? 'was' : 'were'} not kept`);
      const when = pattern => page.waitForFunction(text => new RegExp(text).test(document.querySelector('.atlas-body')?.textContent ?? '') && performance.now() - window.__ended, pattern, { timeout: 20000 }).then(h => h.jsonValue(), () => null);
      const turned = await when('It turned on day|decided on the last day|never really behind|the favourite from the first'), chosen = await when('of your \\d+ decisions were not the adviser'); if (turned === null || chosen === null) say(`the match is not read to its end: ${(await seen(page)).body.slice(0, 200)}`);
      await page.waitForTimeout(300); const long = await page.evaluate(() => Math.round(Math.max(0, ...window.__long.filter(([at]) => at >= window.__ended).map(([, ms]) => ms)))); if (long > 400) say(`a pause of ${long} ms while the match is read`);
      // The morning of that day, looked at and then played on.
      const on = page.locator('.atlas-body [data-move^="play-on:"]').first(), day = Number(((await on.getAttribute('data-move')) ?? ':0').split(':')[1]); if (!(day >= 1 && day <= last)) say(`the button leads to day ${day}`);
      await page.locator('.atlas-body [data-move="day:1"]').click(); await page.waitForTimeout(250); for (let k = 1; k < day; k++) { await page.locator('.atlas-dock [data-move="day:' + (k + 1) + '"]').click(); await page.waitForTimeout(80); }
      const was = await seen(page); await page.locator(`.atlas-dock [data-move="play-on:${day}"]`).click(); for (let k = 0; k < 100 && (await seen(page)).over !== false || !(await seen(page)).mine; k++) await page.waitForTimeout(50);
      await settle(page); const then = await seen(page); if (then.day !== day || then.scores.join() !== was.scores.join()) say(`looked at day ${day} with ${was.scores.join(' / ')}, played on from day ${then.day} with ${then.scores.join(' / ')}`);
      const next = await ends(page, day); await settle(page, 400); const left = (await kept(page)).length, wanted = next.over ? last : day + 1; if (left !== wanted) say(`${left} mornings are kept after the first new night, and not ${wanted}`);
      if (asked.length > 0) say(`it asked for ${asked[0]}`); if (errors.length > 0) say(errors[0]);
      facts.push(`${name}: ${last} days, the day it turned after ${Math.round(turned)} ms, the choices after ${Math.round(chosen)} ms, longest pause ${long} ms, played on from day ${day}`);
    } catch (error) { say(String(error.message).split('\n')[0]); } finally { await browser.close(); }
  }));
  await finish({ close: async () => {} }, 'a finished match', problems, facts.join('; '));
})().catch(e => { console.log(`FAIL a finished match: ${String(e.message).split('\n')[0]}`); process.exit(1); });
