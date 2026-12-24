// Everything on the Atlas can be named, touched and read: on every screen and in every window each control has a name for a screen reader,
// is at least 44 by 44 pixels on a touch screen, and each text stands out from its ground (WCAG AA: 4.5 to 1, large text 3 to 1).
// On a touch screen, where no pointer rests on anything, a tap on a switched-off button says why it is off.
//   node tests/browser/readable.cjs [phone|desktop]
const { open, finish } = require('./open.cjs');
const RULES = ['Businesses', 'Equipment', 'Sabotage', 'The bank', 'Regional contracts', 'Regions by agreement', 'Double or nothing'];

/** In the page: which controls are too small to touch, and which texts are too faint. */
const look = touch => {
  const bad = new Set(), shown = e => e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && e.getBoundingClientRect().width > 1, say = e => `${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? `.${e.className.split(' ')[0]}` : ''} "${(e.getAttribute('aria-label') || e.textContent || e.name || '').replace(/\s+/g, ' ').trim().slice(0, 40)}"`;
  const top = [...document.querySelectorAll('[aria-modal=true]')].filter(shown).pop() ?? document.querySelector('.atlas-frame') ?? document.body; // what stands in front
  if (touch) for (const e of top.querySelectorAll('button, a[href], select, input, textarea, summary, [role=button], [role=tab], [role=option], [data-place]')) {
    const area = e.matches('input[type=radio], input[type=checkbox]') ? e.closest('label') ?? e : e; if (!shown(area)) continue;
    const r = area.getBoundingClientRect(), high = e.matches('input[type=range]') ? 30 : 43.5; // a slider is dragged along its length
    if (r.width < 43.5 || r.height < high) bad.add(`too small to touch: ${say(e)} ${Math.round(r.width)} × ${Math.round(r.height)}`);
  }
  const read = text => { const [r, g, b, a = 1] = (text.match(/[\d.]+/g) ?? [0, 0, 0, 0]).map(Number); return { r, g, b, a }; }, over = (up, down) => ({ r: up.r * up.a + down.r * (1 - up.a), g: up.g * up.a + down.g * (1 - up.a), b: up.b * up.a + down.b * (1 - up.a), a: 1 });
  const light = ({ r, g, b }) => { const [x, y, z] = [r, g, b].map(v => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * x + 0.7152 * y + 0.0722 * z; };
  const ground = e => { const layers = []; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.backgroundImage !== 'none') return null; const c = read(s.backgroundColor); if (c.a > 0) layers.push(c); if (c.a === 1) break; } return layers.reverse().reduce((down, up) => over(up, down), { r: 255, g: 255, b: 255, a: 1 }); };
  const check = (e, colour, words) => {
    const under = ground(e); if (!under || e.closest('svg') || e.closest(':disabled, [aria-disabled=true], [data-off=true]')) return;
    for (let x = e; x && x !== top; x = x.parentElement) colour = { ...colour, a: colour.a * Number(getComputedStyle(x).opacity) }; // what is faded counts as faint
    const s = getComputedStyle(e), [a, b] = [light(over(colour, under)), light(under)], ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), size = parseFloat(s.fontSize), large = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700);
    if (ratio < (large ? 3 : 4.5) - 0.005) bad.add(`too faint: "${words.slice(0, 40)}" ${ratio.toFixed(2)} to 1 (${s.color} on ${Object.values(under).slice(0, 3).map(Math.round)}) in ${say(e)}`);
    if (size < 12.99) bad.add(`too small to read: "${words.slice(0, 40)}" ${size} pixels`);
  };
  const walk = document.createTreeWalker(top, NodeFilter.SHOW_TEXT); let texts = 0;
  while (walk.nextNode()) { const e = walk.currentNode.parentElement, words = walk.currentNode.data.replace(/\s+/g, ' ').trim(); if (words === '' || e.matches('style, script, option') || !shown(e)) continue; texts++; check(e, read(getComputedStyle(e).color), words); }
  for (const e of top.querySelectorAll('input[placeholder]')) if (shown(e) && e.value === '') check(e, read(getComputedStyle(e, '::placeholder').color), e.placeholder);
  const ids = [...document.querySelectorAll('[id]')].map(e => e.id), twice = ids.filter((id, i) => id !== '' && ids.indexOf(id) !== i); if (twice.length > 0) bad.add(`the id ${twice[0]} stands twice`);
  return { bad: [...bad], texts, wide: document.documentElement.scrollWidth - innerWidth };
};
const NAMED = new Set(['button', 'link', 'textbox', 'searchbox', 'combobox', 'listbox', 'option', 'switch', 'checkbox', 'radio', 'slider', 'tab', 'tablist', 'dialog', 'alertdialog', 'image', 'img', 'spinbutton', 'radiogroup']);

(async () => {
  const found = new Map(), facts = [], problems = { push: (...list) => { for (const [where, what] of list) found.set(what, [...(found.get(what) ?? []), where]); } }; // each fault once, with the screens it stands on
  for (const form of process.argv[2] ? [process.argv[2]] : ['phone', 'desktop']) {
    const phone = form === 'phone', { browser, context, page, errors } = await open(phone ? { phone } : { width: 1360, height: 1000 }), ax = await context.newCDPSession(page); let screens = 0, texts = 0, controls = 0;
    const all = async (where, open = true) => {
      if (open) await page.evaluate(() => { for (const more of document.querySelectorAll('details')) more.open = true; }); await page.waitForTimeout(120);
      const { nodes } = await ax.send('Accessibility.getFullAXTree'), x = await page.evaluate(look, phone); screens++; texts += x.texts;
      for (const node of nodes) { if (node.ignored || !NAMED.has(node.role?.value)) continue; controls++; if ((node.name?.value ?? '').trim() === '') { const { node: dom } = await ax.send('DOM.describeNode', { backendNodeId: node.backendDOMNodeId }).catch(() => ({ node: {} })); problems.push([`${form}, ${where}`, `a ${node.role.value} without a name (${dom.localName} ${(dom.attributes ?? []).join(' ').slice(0, 80)})`]); } }
      problems.push(...x.bad.map(one => [`${form}, ${where}`, one])); if (x.wide > 0) problems.push([`${form}, ${where}`, `${x.wide} pixels wider than the screen`]);
    };
    const press = async (selector, wait = 250) => { await page.locator(selector).first().click(); await page.waitForTimeout(wait); }, choose = async text => { await page.locator('.atlas-setup label', { hasText: text }).first().click(); await page.waitForTimeout(120); };
    /** Taps what is switched off, a few of each kind, and expects its reason in `told`. */
    let asked = 0; const reasons = async (where, inside, told) => {
      const off = await page.locator(`${inside} button:disabled[title][data-move]`).evaluateAll(list => list.filter(b => b.title && b.getBoundingClientRect().width > 0).map(b => [b.dataset.move, b.title])), seen = {};
      for (const [key, why] of off) {
        const kind = key.split(':')[0]; if ((seen[kind] = (seen[kind] ?? 0) + 1) > 2) continue;
        const button = page.locator(`${inside} button:disabled[data-move="${key}"]`).first(); await button.evaluate(one => one.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(150);
        const now = await button.boundingBox(); await page.touchscreen.tap(now.x + now.width / 2, now.y + now.height / 2); await page.waitForTimeout(250); asked++;
        const said = await page.evaluate(place => (document.querySelector(place)?.textContent ?? '').trim(), told); if (!said.includes(why)) problems.push([`${form}, ${where}`, `a tap on ${key}, which is off, does not say "${why.slice(0, 60)}"`]);
      }
      return off.length;
    };
    const tabs = async (where, of) => { const n = await page.locator(`${of} [role=tab]`).count(); for (let i = 0; i < n; i++) { await page.locator(`${of} [role=tab]`).nth(i).click(); await page.waitForTimeout(120); await all(`${where}, tab ${i + 1}`); } };
    const leave = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(200); };

    // The setup and the windows it leads to.
    await choose('Contested Australia'); await tabs('setup, contested', '.atlas-setup'); await page.locator('.atlas-setup [role=tab]').first().click(); await choose('Scenario'); await tabs('setup, scenario', '.atlas-setup');
    for (const [name, button] of [['saves', 'load'], ['settings', 'settings'], ['help', 'help']]) { await press(`.atlas-links [data-move="${button}"]`); await tabs(name, '.atlas-window'); await all(name); await leave(); }
    await press('.atlas-setup .atlas-menu'); await all('menu of the setup'); await press('.atlas-menu-card [data-move="menu:find"]'); await all('search'); await page.keyboard.type('perth'); await page.waitForTimeout(200); await all('search with results'); await leave();

    // A match with every rule that has a page of its own, then a contested one with a rival that talks and listens.
    await page.locator('.atlas-setup [role=tab]').first().click(); await choose('Against a rival'); await choose('Classic'); await page.evaluate(() => { document.querySelector('.atlas-setup details').open = true; }); await page.waitForTimeout(150);
    for (const rule of RULES) await page.evaluate(name => { for (const row of document.querySelectorAll('.atlas-setup [data-setting]')) { const field = row.querySelector('input[role=switch]'); if (field && !field.checked && row.textContent.startsWith(name)) field.click(); } }, rule);
    for (const kind of ['every rule', 'contested']) {
      if (kind === 'contested') { await choose('Contested Australia'); await page.locator('.atlas-setup [role=tab]').nth(2).click(); await choose('Hard'); }
      await press('.atlas-setup [data-move="start"]', 1200); await page.evaluate(() => document.querySelector('.atlas-window [data-move=confirm]')?.click()); await page.waitForSelector('[data-testid="atlas"]'); await page.waitForTimeout(500);
      await tabs(`${kind}, day 1`, '.atlas-frame'); await page.locator('.atlas-frame [role=tab]').nth(1).click();
      for (let q = 0; q < await page.locator('.atlas-questions button').count(); q++) { await page.locator('.atlas-questions button').nth(q).click(); await page.waitForTimeout(150); await all(`${kind}, question ${q + 1}`); }
      await press('.atlas-strip .atlas-menu'); await all(`${kind}, menu`); const rows = await page.locator('.atlas-menu-card [data-move^="menu:"]').evaluateAll(list => list.filter(b => !b.disabled).map(b => b.dataset.move)); await leave();
      for (const row of rows.filter(key => !/find|help|settings|save|copilot|old-page|main-menu/.test(key))) { await press('.atlas-strip .atlas-menu'); await press(`.atlas-menu-card [data-move="${row}"]`, 350); await all(`${kind}, ${row.slice(5)}`); await leave(); }
      if (phone && kind === 'every rule') {
        for (let n = 0; n < 6; n++) { const go = page.locator('.atlas-dock .atlas-go:enabled'); if (!await go.count()) break; await go.first().tap(); await page.waitForTimeout(350); if (await page.locator('.atlas-window [data-move=confirm]').count()) await page.locator('.atlas-window [data-move=confirm]').first().tap(); await page.waitForTimeout(1700); }
        await page.locator('.atlas-frame [role=tab]').first().click(); await page.evaluate(() => { for (const more of document.querySelectorAll('.atlas-body details')) more.open = true; }); await page.waitForTimeout(200);
        if (await reasons('the panel with nothing left to do', '.atlas-body', '.atlas-news') === 0) problems.push([form, 'no button is off after the last action']);
        await press('.atlas-strip .atlas-menu'); await press('.atlas-menu-card [data-move="menu:market"]', 350); await page.locator('.atlas-window input[type=range]').evaluate(one => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(one, one.max); one.dispatchEvent(new Event('input', { bubbles: true })); }); await page.waitForTimeout(200);
        if (await reasons('market', '.atlas-window', '.atlas-window-news') === 0) problems.push([form, 'fifty of one good can be paid for on day one']); await leave();
      }
      await press('[data-move="end-day"]'); if (await page.locator('.atlas-window [data-move=confirm]').count()) { await all(`${kind}, the question before the day ends`); await press('.atlas-window [data-move=confirm]'); }
      await page.waitForSelector('.atlas-brief', { timeout: 30000 }); await page.waitForTimeout(300); await tabs(`${kind}, morning`, '.atlas-frame');
      await press('.atlas-strip .atlas-menu'); await press('.atlas-menu-card [data-move="menu:leave"]', 350); await all(`${kind}, the question before leaving`); await page.locator('.atlas-window footer button').first().click(); await page.waitForSelector('.atlas-setup'); await page.waitForTimeout(400); await all('setup, a match is waiting');
      await page.evaluate(() => document.querySelector('.atlas-setup [data-move=drop]')?.click()); await page.waitForTimeout(300); await page.evaluate(() => document.querySelector('.atlas-window [data-move=confirm]')?.click()); await page.waitForTimeout(300);
    }
    problems.push(...errors.slice(0, 3).map(e => [form, e])); facts.push(`${form}: ${screens} screens, ${controls} named controls, ${texts} texts${asked > 0 ? `, ${asked} switched-off buttons asked why` : ''}`); await browser.close();
  }
  await finish({ close: async () => {} }, 'names, sizes and contrast', [...found].map(([what, where]) => `${what}: ${where[0]}${where.length > 1 ? ` and ${where.length - 1} more` : ''}`), facts.join('; '));
})().catch(e => { console.log(`FAIL names, sizes and contrast: ${String(e.stack || e).slice(0, 700)}`); process.exit(1); });
