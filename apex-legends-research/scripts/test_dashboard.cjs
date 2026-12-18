// Headless smoke test: every section renders without console errors; filters/compare/download work. Usage: node scripts/test_dashboard.js [screens_dir]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const file = 'file://' + path.resolve(__dirname, '../dashboard/apex_dashboard.html');
  const outDir = process.argv[2];
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, acceptDownloads: true });
  const p = await ctx.newPage(); const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); }); p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await p.goto(file); await p.waitForSelector('nav button');
  const views = await p.$$eval('nav button', bs => bs.map(x => x.textContent));
  const report = [];
  for (const v of views) {
    await p.click(`nav button:text-is("${v}")`); await p.waitForTimeout(150);
    const warn = await p.$$eval('#view .warn b', e => e.filter(x => x.textContent.startsWith('Render error')).length);
    const len = await p.$eval('#view', e => e.innerText.length); const svgs = await p.$$eval('#view svg', e => e.length); const rows = await p.$$eval('#view tbody tr', e => e.length);
    report.push({ view: v, renderErrors: warn, textLen: len, svgs, tableRows: rows });
    if (outDir) await p.screenshot({ path: path.join(outDir, v.replace(/\W+/g, '_') + '.png'), fullPage: false });
  }
  console.table(report);
  // filters: change season range and legend, ensure re-render ok
  await p.click('nav button:text-is("Legend Explorer")');
  const sels = await p.$$('#filters select'); await sels[0].selectOption({ index: 10 }); await p.waitForTimeout(100);
  await p.click('nav button:text-is("Event Encyclopedia")'); const evRows = await p.$$eval('#view tbody tr', e => e.length);
  console.log('event rows with season-from=S10:', evRows);
  await p.click('#filters button:text-is("Reset")');
  // table search + download
  await p.click('nav button:text-is("Patch Archive")'); await p.fill('#view input[type=search] >> nth=0', 'hotfix'); await p.waitForTimeout(100);
  const dl = p.waitForEvent('download'); await p.click('#view button:text-is("Download CSV") >> nth=0'); const d = await dl; console.log('download:', d.suggestedFilename());
  // compare view change
  await p.click('nav button:text-is("Historical Comparison")'); const cs = await p.$$('#view select'); await cs[0].selectOption({ index: 3 }); await p.waitForTimeout(100);
  console.log('compare text length', await p.$eval('#view', e => e.innerText.length));
  // theme toggle
  await p.click('#filters button:text-is("Theme")'); console.log('theme:', await p.$eval('html', e => e.dataset.theme));
  console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'NO CONSOLE ERRORS');
  await b.close(); process.exit(errs.length || report.some(r => r.renderErrors) ? 1 : 0);
})();
