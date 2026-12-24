// A whole match on the Atlas with nothing but the keyboard: Tab, Shift+Tab, arrows, Enter, Escape. Every stop must be visible, and no press may lose the focus.
// node tests/browser/keyboard.cjs      (GAME_PAGE = another page to test)
const { open, finish } = require('./open.cjs');

(async () => {
  const started = Date.now(), { browser, page, errors } = await open({ settings: { rivalTurnPace: 'instant' } });
  const problems = [], count = { tabs: 0, moves: 0, days: 0, asked: 0, stops: 0 };
  const note = text => { if (!problems.includes(text)) problems.push(text); };
  const key = name => page.keyboard.press(name), pause = ms => page.waitForTimeout(ms);
  /** What the keyboard is on. */
  const at = () => page.evaluate(() => {
    const e = document.activeElement; if (!e || e === document.body) return null;
    const drawn = e.matches('input[type=radio], input[type=checkbox]') && e.labels && e.labels[0] ? e.nextElementSibling || e.labels[0] : e; // a choice is drawn beside its input
    const box = drawn.getBoundingClientRect(), look = getComputedStyle(drawn), inside = e.closest('[data-testid^=atlas]'), mid = document.elementFromPoint(box.left + box.width / 2, box.top + Math.min(box.height / 2, 20));
    return {
      move: e.dataset ? e.dataset.move || '' : '', place: e.dataset ? e.dataset.place || '' : '', go: e.classList.contains('atlas-go'), role: e.getAttribute('role') || e.tagName.toLowerCase(),
      text: (e.getAttribute('aria-label') || (drawn === e ? (e.labels && e.labels[0]) || e : e.labels[0]).textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80), atlas: !!inside,
      ring: (look.outlineStyle !== 'none' && parseFloat(look.outlineWidth) >= 2) || !!e.querySelector('[data-ring]') || e.namespaceURI.endsWith('svg'), shown: box.width > 0 && box.height > 0 && box.bottom > 0 && box.top < innerHeight && (!mid || (drawn === e ? e : e.labels[0]).contains(mid) || mid.contains(drawn) || e.namespaceURI.endsWith('svg'))
    };
  });
  const look = stop => { if (!stop || !stop.atlas) return; count.stops++; if (!stop.ring) note(`no visible focus on "${stop.text}"`); if (!stop.shown) note(`out of sight: "${stop.text}"`); };
  /** Presses Tab until the wanted thing has the focus. */
  const tabTo = async (name, want, { limit = 70, back = false } = {}) => {
    for (let k = 0; k <= limit; k++) { const stop = await at(); look(stop); if (stop && want(stop)) return stop; await key(back ? 'Shift+Tab' : 'Tab'); count.tabs++; }
    throw new Error(`"${name}" cannot be reached with Tab`);
  };
  const state = () => page.evaluate(() => {
    const root = document.querySelector('[data-testid=atlas]'), text = q => (root && root.querySelector(q) ? root.querySelector(q).textContent.trim() : '');
    const ask = [...document.querySelectorAll('[role=alertdialog],[role=dialog]')].find(d => d.getBoundingClientRect().width > 0 && !root?.contains(d));
    return { atlas: !!root, day: Number((/\d+/.exec(text('.atlas-day')) || [0])[0]), over: !!document.querySelector('.atlas-frame[data-over=true]'), brief: !!root?.querySelector('.atlas-brief'), result: !!root?.querySelector('.atlas-reveal'), go: !!root?.querySelector('.atlas-dock .atlas-go:enabled'), end: root?.querySelector('.atlas-dock .atlas-dark')?.dataset.move || '', ask: ask ? ask.textContent.trim().replace(/\s+/g, ' ').slice(0, 90) : '' };
  });
  const kept = async after => { const stop = await at(); if (!stop) note(`the focus is lost after ${after}`); };

  // From the setup to the first day: another character with the arrow keys, then the start.
  await tabTo('the questions', s => s.role === 'tab'); await key('ArrowRight'); await tabTo('the characters', s => /Tourist/.test(s.text) && s.role === 'input'); await key('ArrowDown'); const who = await at(); look(who); if (!who || !/Businessman/.test(who.text)) note(`the arrow keys do not choose a character (${who && who.text})`);
  await key('ArrowUp'); await tabTo('Start match', s => s.move === 'start'); await key('Enter');
  await page.waitForSelector('[data-testid=atlas]'); await pause(700);

  // The map: arrows go from place to place, Enter opens one.
  await tabTo('the map', s => s.place !== ''); const first = (await at()).place;
  await key('ArrowRight'); const second = await at(); look(second); if (!second || second.place === first) note('the arrow keys do not move on the map');
  await key('Enter'); await pause(120);
  const opened = await page.evaluate(() => document.querySelector('[role=tab][aria-selected=true]').textContent.trim()); if (second && opened !== second.place && opened !== 'ACT') note(`Enter on ${second.place} opened ${opened}`);
  // The three tabs: one stop, arrows between them.
  await tabTo('the tabs', s => s.role === 'tab'); await key('ArrowRight'); let stop = await at(); if (!stop || stop.text !== 'Adviser') note(`the arrow keys do not move between the tabs (${stop && stop.text})`);
  await key('ArrowRight'); stop = await at(); if (!stop || stop.text !== 'Plan') note('the Plan tab cannot be reached with the arrow keys'); await key('ArrowLeft');
  // The menu opens, closes with Escape and gives the focus back.
  await tabTo('Menu', s => /^Menu/.test(s.text), { back: true }); await key('Enter'); await pause(200); if (!(await page.locator('.atlas-menu-card').count())) note('Enter does not open the menu');
  await key('Escape'); await pause(200); stop = await at(); if (!stop || !/^Menu/.test(stop.text)) note('Escape does not lead back to the menu button');

  for (let guard = 0; guard < 700; guard++) {
    const now = await state();
    if (now.ask) { // a question of the game's own ("Sell 3 of these?"): the answer that goes on is the last button
      count.asked++; const last = await page.evaluate(() => { const d = [...document.querySelectorAll('[role=alertdialog],[role=dialog]')].at(-1), b = [...d.querySelectorAll('button')].filter(x => !x.disabled); return b.at(-1).textContent.trim(); });
      await tabTo(`the answer "${last}"`, s => s.text === last, { limit: 20 }); await key('Enter'); await pause(120); continue;
    }
    if (now.over) break;
    if (now.brief) { await tabTo('Start the day', s => /Start the day/.test(s.text), { limit: 40 }); await key('Enter'); await pause(60); await kept('the morning card'); continue; }
    if (now.go) {
      await tabTo('the adviser’s move', s => s.go); await key('Enter'); count.moves++;
      await page.waitForFunction(() => document.querySelector('.atlas-reveal') || document.querySelector('[role=alertdialog],[role=dialog]') || document.querySelector('.atlas-news>*'), null, { timeout: 700 }).catch(() => {});
      if ((await state()).result) { await key('Escape'); await pause(40); if ((await state()).result) note('Escape does not close a result'); }
      if (!(await state()).ask) await kept('a move'); continue;
    }
    if (now.end !== 'end-day') { await pause(120); continue; }
    await tabTo('End day', s => s.move === 'end-day'); await key('Enter'); await pause(150);
    if ((await state()).ask) continue;
    await page.waitForFunction(day => { const root = document.querySelector('[data-testid=atlas]'), n = Number((/\d+/.exec(root.querySelector('.atlas-day').textContent) || [0])[0]); return n > day || document.querySelector('.atlas-frame[data-over=true]') || document.querySelector('[role=alertdialog],[role=dialog]'); }, now.day, { timeout: 30000 });
    count.days++; await pause(80); if (!(await state()).ask) await kept('the end of a day');
  }
  const end = await state(); if (!end.over) note('the match did not end');
  // Another match, and out of it.
  await tabTo('New match', s => s.move === 'new-match'); await key('Enter'); await page.waitForFunction(() => /Day 1\D/.test(document.querySelector('[data-testid=atlas] .atlas-day')?.textContent + ' ') && !document.querySelector('.atlas-frame[data-over=true]'), null, { timeout: 15000 }); await pause(500);
  await tabTo('Menu', s => /^Menu/.test(s.text)); await key('Enter'); await pause(200); await tabTo('Leave the match', s => /Leave the match/.test(s.text), { limit: 25 }); await key('Enter'); await pause(500);
  if (!(await state()).ask && (await state()).atlas) note('leaving the match does nothing');
  for (const e of errors) note(`error on the page: ${e}`);
  await finish(browser, 'a whole match with the keyboard alone', problems, `${count.days} days, ${count.moves} moves, ${count.asked} questions answered, ${count.tabs} presses of Tab, ${count.stops} stops looked at, ${Math.round((Date.now() - started) / 1000)} s`);
})().catch(e => { console.log(`FAIL a whole match with the keyboard alone: ${e.message.slice(0, 500)}`); process.exit(1); });
