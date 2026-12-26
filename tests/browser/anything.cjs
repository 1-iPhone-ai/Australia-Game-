// Somebody presses whatever can be seen, in any order. Nothing they do may break the page, show a word like "NaN", make the
// screen wider than it is, leave a screen without a way on, or leave a match that cannot go on.
//   node tests/browser/anything.cjs [sessions] [presses in each] [first seed]        (npm test: 5 sessions of 250 presses)
// The presses come from the seed, and so does the match. How fast the computer is can still change what is there to press.
const { open, finish } = require('./open.cjs');
const [sessions = 5, presses = 250, first = 1] = process.argv.slice(2).map(Number);
const KINDS = [
  { form: 'desktop', match: ['Against a rival', 'Contested Australia'] }, { form: 'small phone', match: ['Against a rival', 'Classic'] }, { form: 'older page', match: 'AI Opponent Mode' }, { form: 'phone', match: ['Grand Tour'] }, { form: 'desktop', match: ['Scenario'] },
  { form: 'phone', match: ['Against a rival', 'Contested Australia'] }, { form: 'older page', match: 'Team Mode: Human' }, { form: 'small phone', match: ['Grand Tour'] }, { form: 'phone', match: ['On your own'] }, { form: 'desktop', match: ['Against a rival', 'Classic'] },
  { form: 'small phone', match: ['Against a rival', 'Contested Australia'] }, { form: 'older page', match: 'Grand Tour' }, { form: 'phone', match: ['Scenario'] }, { form: 'desktop', match: ['On your own'] }
];
const TYPED = ['what should i do?', 'why am i behind', 'where is the rival', 'sell all my wool', 'is tasmania worth it', 'asdf qwer', 'play the next two days', 'how much is a trip to wa', 'stop that', '', '???', '1200', 'opal'];
/** Expected on the console: the delivered page has no self-tests to run, and a browser may refuse the clipboard. */
const EXPECTED = /self-tests are not part of the delivered game|writeText/;

/** In the page: presses one thing that can be seen, new things sooner than known ones. */
const press = ({ a, b, known, older }) => {
  const seen = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 2 && r.height > 2 && c.visibility !== 'hidden' && c.display !== 'none' && Number(c.opacity) > 0.05; };
  const front = [...document.querySelectorAll(older ? '.fixed.inset-0,[role=dialog],[role=alertdialog]' : '.atlas-window,[role=dialog],[role=alertdialog]')].filter(seen), layer = e => Number(getComputedStyle(e).zIndex) || 0, top = older ? front.sort((x, y) => layer(x) - layer(y)).at(-1) : front.at(-1), scope = top?.querySelector('button') ? top : document;
  const said = e => ((e.getAttribute('aria-label') ?? e.title ?? '') || e.dataset?.move || e.dataset?.place || (e.textContent ?? '')).replace(/\s+/g, ' ').trim().slice(0, 70), nameOf = e => `${e.tagName.toLowerCase()} "${said(e).replace(/\d+/g, '#')}"`;
  const leaves = older ? /Return to menu|Main Menu|Quit|Reload|Export|Download|Import|Atlas|Factory|Load Game|Clear all/i : /^(new-match|leave|main-menu|menu:(leave|new|main-menu|old-page|older|results)|older|old-page|results)$/;
  const all = [...scope.querySelectorAll('button:not(:disabled),[role=tab],summary,select,input:not([type=file]):not(:disabled),textarea,[data-place]')].filter(e => seen(e) && !e.closest('[aria-hidden=true]') && !leaves.test(older ? `${e.textContent} ${e.getAttribute('aria-label') ?? ''}` : e.dataset?.move ?? ''));
  if (all.length === 0) return { none: document.body.innerText.replace(/\s+/g, ' ').slice(0, 160) || 'an empty page' };
  const old = new Set(known), weight = e => (e.dataset?.move === 'end-day' ? 2 : e.classList.contains('atlas-go') ? 4 : old.has(nameOf(e)) ? 0.3 : 3), total = all.reduce((n, e) => n + weight(e), 0); let at = a * total, e = all[0]; for (const x of all) { at -= weight(x); if (at <= 0) { e = x; break; } }
  const name = nameOf(e), set = (type, value) => { Object.getOwnPropertyDescriptor(type.prototype, 'value').set.call(e, value); for (const what of ['input', 'change']) e.dispatchEvent(new Event(what, { bubbles: true })); };
  if (e.tagName === 'SELECT') { const list = [...e.options].filter(o => !o.disabled); if (list.length) set(HTMLSelectElement, list[Math.floor(b * list.length)].value); return { name }; }
  if (e.type === 'range') { const low = Number(e.min || 0); set(HTMLInputElement, String(Math.round(low + b * (Number(e.max || 100) - low)))); return { name }; }
  if (e.tagName === 'TEXTAREA' || (e.tagName === 'INPUT' && !['checkbox', 'radio', 'button'].includes(e.type))) { e.focus(); return { name, type: true }; }
  e.scrollIntoView({ block: 'center', behavior: 'instant' }); if (e.dataset?.place) e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); else e.click(); return { name };
};
/** In the page: what must never be seen. */
const look = older => {
  const page = document.documentElement, text = document.body.innerText, map = !!document.querySelector('[data-testid=atlas],.atlas-setup'), bad = (older || !map ? /NaN|\bundefined\b|(?<!1e999 → )Infinity|\[object / : /NaN|\bundefined\b|\bnull\b|(?<!1e999 → )Infinity|\[object |\$-/).exec(text), wide = page.scrollWidth - page.clientWidth;
  const out = !older && wide > 1 && map ? [...document.querySelectorAll('body *')].filter(e => !e.closest('svg') && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().right > page.clientWidth + 1).at(-1) : null;
  return { word: bad ? text.slice(Math.max(0, bad.index - 60), bad.index + 40).replace(/\s+/g, ' ') : '', wide: out ? `${wide} pixels wider than the screen: ${out.tagName.toLowerCase()}.${String(out.className).split(' ')[0]} "${(out.textContent ?? '').replace(/\s+/g, ' ').slice(0, 60)}"` : '', day: (/\d+/.exec(document.querySelector('.atlas-day')?.textContent ?? '') ?? [''])[0], over: !!document.querySelector('.atlas-frame[data-over=true]'), setup: !!document.querySelector('.atlas-setup'), atlas: !!document.querySelector('[data-testid=atlas]') };
};

(async () => {
  const problems = [], controls = new Set(); let count = 0, days = 0, last = null;
  for (let n = 0; n < sessions; n++) {
    const seed = first + n, { form, match } = KINDS[n % KINDS.length], older = form === 'older page', size = form === 'small phone' ? { width: 320, height: 640 } : form === 'phone' ? { width: 390, height: 844 } : { width: 1360, height: 800 }, trail = [], told = new Set(), seen = new Set();
    let v = seed * 7919 + 77; const random = () => { v = (v + 0x6D2B79F5) | 0; let x = Math.imul(v ^ (v >>> 15), 1 | v); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    const say = what => { const key = what.replace(/\d+/g, '#').slice(0, 90); if (told.has(key)) return; told.add(key); problems.push(`${form}, ${Array.isArray(match) ? match.at(-1) : match}, seed ${seed}: ${what.slice(0, 400)}\n      after ${trail.slice(-5).join(' > ')}`); };
    const { browser, page, errors } = await open({ ...(form === 'phone' || form === 'small phone' ? { phone: true } : size), settings: { rivalTurnPace: 'instant', ...(older ? { atlasPlayScreen: false, experienceMode: 'full', gameActivityLedgerEnabled: true, matchJournalEnabled: true } : {}) } });
    if (last) await last.close(); last = browser; page.setDefaultTimeout(8000); if (form === 'small phone') await page.setViewportSize(size); page.on('dialog', box => box.dismiss().catch(() => {})); let read = 0;
    /** A match begins on the page that is there; its dice come from the seed. */
    const begin = async () => {
      if (older) {
        await page.click('button:has-text("Keep the new layout")', { timeout: 700 }).catch(() => {}); await page.locator('button', { hasText: 'Full' }).filter({ hasText: 'exactly as it played' }).first().click({ timeout: 2000 }).catch(() => {});
        await page.locator(`button:has-text("${match}")`).first().click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(400); const medium = page.locator('button', { hasText: 'Medium' }).last(); if (!await page.locator('[data-testid="v9-play-hud"]').count() && await medium.count()) await medium.click({ timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(700); return;
      }
      for (const name of match) await page.locator('.atlas-setup label', { hasText: name }).first().click({ timeout: 2000 }).catch(() => {});
      await page.evaluate(() => { const more = document.querySelector('.atlas-setup details.atlas-more'); if (more) more.open = true; }); await page.locator('[data-setting="deal"] input').fill(String(seed), { timeout: 1500 }).catch(() => {});
      await page.locator('.atlas-setup [data-move="start"]').click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(300); await page.evaluate(() => document.querySelector('.atlas-window [data-move=confirm]')?.click()); await page.waitForSelector('[data-testid=atlas]', { timeout: 6000 }).catch(() => {});
    };
    await begin(); let empty = 0;
    for (let k = 0; k < presses; k++) {
      const did = await page.evaluate(press, { a: random(), b: random(), known: [...seen], older }).catch(() => ({ name: 'the page moved on' })); count++;
      if (did.none) { if (++empty > 12) { say(`nothing left to press: ${did.none}`); break; } await page.keyboard.press('Escape'); await page.waitForTimeout(250); continue; }
      empty = 0; seen.add(did.name); controls.add(`${older} ${did.name}`); trail.push(did.name);
      if (did.type) { await page.keyboard.type(TYPED[Math.floor(random() * TYPED.length)]).catch(() => {}); if (random() < 0.8) await page.keyboard.press('Enter').catch(() => {}); }
      if (random() < 0.04) { const key = ['Escape', 'Tab', 'ArrowRight', 'ArrowDown', '?', 'a', 'p', 'r', 'm'][Math.floor(random() * 9)]; trail.push(`key ${key}`); await page.evaluate(() => { if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName ?? '')) document.activeElement.blur(); }).catch(() => {}); await page.keyboard.press(key).catch(() => {}); }
      if (!older && random() < 0.008) { trail.push('turned the device'); await page.setViewportSize({ width: size.height, height: size.width }); await page.waitForTimeout(150); await page.setViewportSize(size); }
      await page.waitForTimeout(25); const now = await page.evaluate(look, older).catch(() => null);
      for (; read < errors.length; read++) if (!EXPECTED.test(errors[read])) say(`error: ${errors[read].split('\n').slice(0, 3).join(' ')}`);
      if (!now) continue; if (now.word) say(`"…${now.word}…"`); if (now.wide) say(now.wide); if (now.day) { if (now.day !== trail.day) days++; trail.day = now.day; }
      if (now.setup && !older) { trail.push('a new match'); await begin(); } else if (now.over && random() < 0.05) { trail.push('new match'); await page.evaluate(() => document.querySelector('[data-move="new-match"]')?.click()); await page.waitForTimeout(400); }
    }
    // Whatever was open is closed, an older window as well (the Co-Pilot waits as long as one is open), and then the day still ends when it is asked to.
    if (!older) {
      for (let k = 0; k < 8 && await page.locator('.atlas-window,[role=alertdialog],[role=dialog]').count(); k++) { await page.keyboard.press('Escape'); await page.waitForTimeout(150); }
      await page.locator('.atlas-dock[data-days=true] button', { hasText: 'Now' }).click({ timeout: 500 }).catch(() => {}); // somebody who looks back at an earlier day returns to the match first
      const before = await page.evaluate(look, false); let moved = !before.atlas || before.over;
      for (let k = 0; k < 60 && !moved; k++) { await page.evaluate(() => { document.querySelector('.atlas-window [data-move=confirm]')?.click(); document.querySelector('[data-move="skip"]')?.click(); document.querySelector('.atlas-dock [data-move="end-day"]:enabled')?.click(); }); await page.waitForTimeout(250); const now = await page.evaluate(look, false); moved = now.day !== before.day || now.over || !now.atlas; }
      if (!moved) say(`day ${before.day} does not end: ${await page.evaluate(() => `${document.querySelector('.atlas-dock')?.innerText ?? ''} | ${[...document.querySelectorAll('.atlas-window')].map(w => w.innerText).join(' || ')}`.replace(/\s+/g, ' ').slice(0, 300))}`);
    }
    if (process.env.SHOT && told.size > 0) await page.screenshot({ path: `${process.env.SHOT}-${seed}.png` });
  }
  await finish(last, 'presses at random', problems, `${sessions} sessions, ${count} presses on ${controls.size} different controls, ${days} days`);
})().catch(e => { console.log(`FAIL presses at random: ${String(e.stack).split('\n').slice(0, 3).join(' ')}`); process.exit(1); });
