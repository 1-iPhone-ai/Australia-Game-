// Writes src/atlas/font.ts: Overpass as a data address, plus a fallback for the rare case that it cannot be decoded.
//   NODE_PATH=$(npm root -g) node tools/atlas/make-font.cjs
// The fallback is Arial (or its metric twin Liberation Sans), stretched and shifted by measured amounts so that lines break in
// the same places: `size-adjust` from the width of the game's own words, the rest from the two fonts' heights.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const file = path.join(ROOT, 'assets/fonts/overpass-latin-wght-normal.woff2');
const data = fs.readFileSync(file).toString('base64');
const WORDS = 'Day 12 of 29, Autumn. You hold it: +$120 a day. 74% win $599, lose $500. Travel here, $300. The next few days. Best value. Who holds it. Regions, fares, wages. Queensland Western Australia Adviser Plan End day';
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage();
  await page.setContent(`<style>@font-face{font-family:O;font-weight:100 900;src:url(data:font/woff2;base64,${data}) format('woff2')}</style><canvas></canvas>`);
  const found = await page.evaluate(async words => {
    await Promise.all([400, 600, 700, 800].map(w => document.fonts.load(`${w} 100px O`)));
    const c = document.querySelector('canvas').getContext('2d'), of = (font, weight) => { c.font = `${weight} 100px ${font}`; const m = c.measureText(words); return [m.width, m.fontBoundingBoxAscent, m.fontBoundingBoxDescent]; };
    // Arial has two weights: 400 stands in for 400, 700 for everything bolder.
    return { regular: [of('O', 400), of('Liberation Sans', 400)], bold: [of('O', 700), of('Liberation Sans', 700)], heavy: [of('O', 800), of('Liberation Sans', 800)] };
  }, WORDS);
  await browser.close();
  const pc = v => `${(v * 100).toFixed(1)}%`;
  const face = (weight, [o, a]) => { const s = o[0] / a[0]; return `@font-face{font-family:'Overpass Fallback';font-weight:${weight};src:local('Arial${weight === '400' ? '' : ' Bold'}'),local('Liberation Sans${weight === '400' ? '' : ' Bold'}'),local('Helvetica Neue${weight === '400' ? '' : ' Bold'}');size-adjust:${pc(s)};ascent-override:${pc(o[1] / 100 / s)};descent-override:${pc(o[2] / 100 / s)};line-gap-override:0%}`; };
  const css = face('400', found.regular) + face('600 800', found.bold);
  const text = `// <imports> written by \`npm run imports\`: do not edit this block
// </imports>
// Made by tools/atlas/make-font.cjs from assets/fonts/overpass-latin-wght-normal.woff2. Do not edit by hand.
// Overpass, SIL Open Font Licence 1.1 (assets/fonts/OVERPASS-OFL.txt), under the name "Overpass Atlas".
export const ATLAS_FONT_CSS = \`@font-face{font-family:'Overpass Atlas';font-style:normal;font-weight:100 900;font-display:block;src:url(data:font/woff2;base64,${data}) format('woff2')}${css}\`;
`;
  fs.writeFileSync(path.join(ROOT, 'src/atlas/font.ts'), text);
  console.log(`src/atlas/font.ts ${(text.length / 1024).toFixed(0)} KB; Overpass against Arial: width ${pc(found.regular[0][0] / found.regular[1][0])} regular, ${pc(found.bold[0][0] / found.bold[1][0])} bold, ${pc(found.heavy[0][0] / found.heavy[1][0])} heavy; ascent ${found.regular[0][1]}, descent ${found.regular[0][2]}`);
})();
