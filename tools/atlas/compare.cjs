// Picture check: the approved concept and the Atlas component, drawn from the same moment of the same match, side by side.
//   NODE_PATH=$(npm root -g) node tools/atlas/compare.cjs [outDir] [--only desktop-1360,phone-390]
// For every size and moment it reports how much of the picture differs, writes reference | component | difference, and fails when
// the difference is above the limit recorded for that size. Differences made on purpose are listed in docs/atlas/DIFFERENCES.md.
// Layouts the concept does not have (a phone held sideways, long names, four players) are compared with our own approved pictures
// in tests/atlas/own; `--update` replaces those after someone has looked at them.
const { chromium } = require('playwright');
const { buildSync } = require('esbuild');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), args = process.argv.slice(2), at = args.indexOf('--only');
const update = args.includes('--update') && !!args.splice(args.indexOf('--update'), 1);
const only = at >= 0 ? args.splice(at, 2)[1].split(',') : null, OUT = path.resolve(args[0] || path.join(ROOT, 'node_modules/.cache/atlas'));
const PAGE = 'file://' + path.join(ROOT, 'V12.0_UI_CONCEPTS.html') + '#atlas';
const FONT = fs.readFileSync(path.join(ROOT, 'assets/fonts/overpass-latin-wght-normal.woff2')), VIEW = fs.readFileSync(path.join(__dirname, 'concept-view.js'), 'utf8');
const SIZES = [['desktop-1360', { width: 1360, height: 1000 }, true], ['phone-390', { width: 390, height: 844 }, true], ['phone-320', { width: 320, height: 640 }], ['phone-430', { width: 430, height: 932 }], ['tablet-820', { width: 820, height: 1180 }], ['landscape-844', { width: 844, height: 390 }, false, true], ['landscape-667', { width: 667, height: 375 }, false, true], ['desktop-1000', { width: 1000, height: 700 }, false, true], ['desktop-1920', { width: 1920, height: 1080 }, false, true]].filter(s => !only || only.includes(s[0]));
const LIMIT = JSON.parse(fs.readFileSync(path.join(__dirname, 'compare-limits.json'), 'utf8'));
const TAS = 5, OWN = path.join(ROOT, 'tests/atlas/own');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const script = buildSync({ entryPoints: [path.join(__dirname, 'harness.tsx')], bundle: true, write: false, format: 'iife', jsx: 'automatic', target: 'es2022', nodePaths: [path.join(ROOT, 'node_modules')], define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'error' }).outputFiles[0].text;
  const browser = await chromium.launch(), rows = [], errors = [];
  const shoot = async ([label, viewport, full, own]) => {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' }), page = await context.newPage(), ours = await context.newPage(), judge = await context.newPage();
    for (const [name, p] of [['concept', page], ['component', ours]]) p.on('pageerror', e => errors.push(`${label} ${name}: ${e.message}`));
    await page.route(/fonts\.googleapis\.com/, r => r.fulfill({ contentType: 'text/css', body: "@font-face{font-family:Overpass;font-weight:100 900;src:url(https://fonts.gstatic.com/overpass.woff2) format('woff2')}" }));
    await page.route(/fonts\.gstatic\.com/, r => r.fulfill({ contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: FONT }));
    await page.goto(PAGE); await page.evaluate(() => document.fonts.ready); await page.addStyleTag({ content: '.wrap,.band{display:none!important}' }); await page.waitForTimeout(400); await page.evaluate(VIEW);
    await ours.setContent(`<!DOCTYPE html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#fff}</style><div id="root"></div>`); await ours.addScriptTag({ content: script });
    const stage = page.locator('#stage .mock');
    const compare = async name => {
      if (only && process.env.STATE && !name.startsWith(process.env.STATE)) return;
      await page.mouse.move(0, 0); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(80);
      const { view, ui } = await page.evaluate(() => window.conceptView()), box = await stage.boundingBox();
      await ours.evaluate(([v, u, h]) => { if (h) document.documentElement.style.setProperty('--atlas-height', h + 'px'); window.__show(v, u); }, [view, ui, own ? 0 : Math.round(box.height)]);
      await ours.evaluate(() => document.fonts.load('700 16px "Overpass Atlas"')); await ours.evaluate(() => scrollTo(0, 0)); await ours.waitForTimeout(120);
      const mine = own ? await ours.screenshot({ type: 'png' }) : await ours.locator('.atlas').screenshot({ type: 'png' }), kept = path.join(OWN, `${label}-${name}.png`);
      if (own && (update || !fs.existsSync(kept))) { fs.mkdirSync(OWN, { recursive: true }); fs.writeFileSync(kept, mine); rows.push({ label: `${label}-${name}`, share: 0, sizes: [[viewport.width, viewport.height]], limit: 0, ok: true, note: 'new own picture' }); return; }
      const ref = own ? fs.readFileSync(kept) : await stage.screenshot({ type: 'png' });
      const result = await judge.evaluate(async ([a, b]) => {
        const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/png;base64,' + src; }), [A, B] = await Promise.all([load(a), load(b)]);
        const w = Math.max(A.width, B.width), h = Math.max(A.height, B.height), read = i => { const c = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true }); c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.drawImage(i, 0, 0); return c.getImageData(0, 0, w, h); };
        const p = read(A), q = read(B), out = new OffscreenCanvas(w * 3 + 40, h), c = out.getContext('2d'), d = c.createImageData(w, h); let off = 0;
        for (let i = 0; i < p.data.length; i += 4) { const e = Math.max(Math.abs(p.data[i] - q.data[i]), Math.abs(p.data[i + 1] - q.data[i + 1]), Math.abs(p.data[i + 2] - q.data[i + 2])); const bad = e > 40; if (bad) off++; d.data[i] = bad ? 220 : 235; d.data[i + 1] = d.data[i + 2] = bad ? 0 : 235; d.data[i + 3] = 255; }
        c.fillStyle = '#888'; c.fillRect(0, 0, out.width, h); c.drawImage(A, 0, 0); c.drawImage(B, w + 20, 0); c.putImageData(d, w * 2 + 40, 0);
        const blob = await out.convertToBlob({ type: 'image/jpeg', quality: 0.85 }), bytes = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768));
        return { share: off / (w * h), sizes: [[A.width, A.height], [B.width, B.height]], image: btoa(s) };
      }, [ref.toString('base64'), mine.toString('base64')]);
      fs.writeFileSync(path.join(OUT, `${label}-${name}.jpg`), Buffer.from(result.image, 'base64'));
      const limit = LIMIT[`${label}-${name}`] ?? LIMIT[label] ?? LIMIT.default;
      rows.push({ label: `${label}-${name}`, share: result.share, sizes: result.sizes, limit, ok: result.share <= limit });
    };
    const select = r => page.evaluate(n => document.querySelector(`.map [data-sel="${n}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })), r);
    await compare('1-region');
    if (own) { await page.evaluate(() => { stress = true; }); await compare('2-long-names'); await page.evaluate(() => { stress = false; }); }
    if (full) {
      await select(TAS); await compare('2-region-tas');
      await page.click('[data-tab=adviser]'); await compare('3-adviser');
      await page.click('[data-ask=foe]'); await page.waitForTimeout(150); await compare('4-adviser-rival');
      await page.click('[data-tab=plan]'); await compare('5-plan');
      await page.click('[data-layer=value]'); await compare('6-layer-value'); await page.click('[data-layer=rival]'); await compare('7-layer-rival'); await page.click('[data-layer=hold]');
      const day = await page.evaluate(() => g.day);
      await page.evaluate(() => { while (g.ap > 0 && best() && best().t !== 'c') act(strip(best()), true); if (g.ap < 1) end(true); while (best().t !== 'c') act(strip(best()), true); });
      // The concept closes a result after 1.4 seconds. That timer is held back until both pictures are taken, however busy the computer is.
      await page.evaluate(() => { const start = window.setTimeout; window.setTimeout = (run, ms, ...rest) => (ms >= 1000 ? (window.__close = () => { window.setTimeout = start; run(); }, 0) : start(run, ms, ...rest)); });
      await page.click('.dock .go'); await page.waitForTimeout(500); await compare('8-action-result'); await page.evaluate(() => window.__close()); await page.waitForFunction(() => !busy);
      await page.evaluate(() => { while (g.ap > 0) act(strip(best()), true); }); const from = Math.max(day, await page.evaluate(() => g.day));
      await page.click('.dock [data-end]'); await page.waitForFunction(d => g.day > d && !busy, from, { timeout: 15000 }); await page.waitForTimeout(150); await compare('9-morning-after-rival');
    }
    await page.evaluate(() => { for (let i = 0; i < 90 && !g.over; i++) { if (g.ap > 0) act(strip(best()), true); else end(true); } });
    await select(TAS); await page.click('[data-tab=adviser]'); await page.click('[data-ask=why]'); await page.waitForTimeout(200); await compare('x-final-tas-adviser');
    await context.close();
  };
  await Promise.all(SIZES.map(shoot)); await browser.close();
  rows.sort((a, b) => a.label.localeCompare(b.label));
  for (const r of rows) console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.label.padEnd(38)} ${(r.share * 100).toFixed(2)}% differs (limit ${(r.limit * 100).toFixed(1)}%)  ${r.sizes.map(s => s.join('x')).join(' and ')}${r.note ? `  ${r.note}` : ''}`);
  console.log(`${rows.filter(r => r.ok).length} of ${rows.length} pictures within their limit; errors: ${errors.length ? errors.join(' | ') : 'none'}; pictures in ${OUT}`);
  process.exit(errors.length || rows.some(r => !r.ok) ? 1 : 0);
})();
