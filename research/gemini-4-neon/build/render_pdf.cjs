// Usage: node render_pdf.js in.html out.pdf
const { chromium } = require('playwright');
(async () => {
  const [,, inp, out] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + require('path').resolve(inp), { waitUntil: 'networkidle' });
  await p.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true, outline: true, tagged: true,
    displayHeaderFooter: true,
    headerTemplate: '<div style="font-size:6.5pt;color:#9aa0a6;width:100%;padding:0 16mm;font-family:Inter">Gemini 4 Neon: Google\'s AI Leadership &amp; Strategic Impact</div>',
    footerTemplate: '<div style="font-size:6.5pt;color:#9aa0a6;width:100%;padding:0 16mm;font-family:Inter;display:flex;justify-content:space-between"><span>Research cutoff 17 Dec 2026 · Evidence-graded</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>' });
  await b.close();
})();
