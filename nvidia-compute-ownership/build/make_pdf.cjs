// usage: node make_pdf.js input.html output.pdf
const { chromium } = require('playwright');
(async () => {
  const [,, inp, out] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + require('path').resolve(inp), { waitUntil: 'load' });
  await p.pdf({ path: out, format: 'Letter', printBackground: true, displayHeaderFooter: true,
    headerTemplate: '<div style="font-size:7pt;width:100%;text-align:right;color:#888;margin-right:0.75in;font-family:Arial">Nvidia: From Selling Compute to Owning Compute</div>',
    footerTemplate: '<div style="font-size:7pt;width:100%;text-align:center;color:#888;font-family:Arial"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
    margin: { top: '0.8in', bottom: '0.85in', left: '0.75in', right: '0.75in' } });
  await b.close();
})();
