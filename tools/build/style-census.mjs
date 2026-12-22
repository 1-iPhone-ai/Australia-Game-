// Counts the styles in the source files, so their number can only fall (plan, P15). The Atlas has a budget of its own:
// all its colours belong in src/atlas/theme.ts, so the ones written anywhere else are counted (pictures not included).
//   node tools/build/style-census.mjs            prints the numbers and fails when one is higher than tools/build/style-budget.json allows
//   node tools/build/style-census.mjs --lower    writes the lower numbers into the budget (it never raises one)
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, parse, readModules, ts } from './modules.mjs';

const BUDGET = path.join(ROOT, 'tools', 'build', 'style-budget.json'), K = ts.SyntaxKind;
const COLOUR = /^(?:[a-z-]+:)*(?:bg|text|border|ring|from|via|to|fill|stroke|divide|outline|accent|decoration|placeholder)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)(?:-\d+)?(?:\/\d+)?$/;
const SIZE = /^(?:[a-z-]+:)*text-(?:xs|sm|base|lg|xl|\dxl|\[[\d.]+(?:px|rem|em)\])$/;

const ATLAS = /src[\\/]atlas[\\/]/, PICTURES = /(theme|font|geo|postcards)\.tsx?$/;

const buttons = new Set(), sizes = new Set(); let colours = 0, buttonCount = 0;
const words = n => { const out = []; const look = x => { if (ts.isStringLiteralLike(x) || x.kind === K.TemplateHead || x.kind === K.TemplateMiddle || x.kind === K.TemplateTail) out.push(...x.text.split(/\s+/).filter(Boolean)); ts.forEachChild(x, look); }; look(n); return out; };
for (const m of readModules('game').filter(m => !ATLAS.test(m.file))) {
  const look = n => {
    if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) {
      const cls = n.attributes.properties.find(p => ts.isJsxAttribute(p) && p.name.getText() === 'className');
      const list = cls?.initializer ? words(cls.initializer) : [];
      for (const w of list) { if (SIZE.test(w)) sizes.add(w.replace(/^.*:/, '')); if (COLOUR.test(w)) colours++; }
      if (n.tagName.getText() === 'button') { buttonCount++; buttons.add(cls?.initializer ? cls.initializer.getText().replace(/\s+/g, ' ') : 'none'); }
    }
    ts.forEachChild(n, look);
  };
  look(parse(m.file, m.body));
}
const atlas = readModules('game').filter(m => ATLAS.test(m.file) && !PICTURES.test(m.file)).map(m => m.body).join('\n');
const atlasSizes = new Set([...atlas.matchAll(/font-size:([^;}]+)/g)].map(m => m[1].trim()).filter(size => size !== 'inherit')).size, atlasColours = [...atlas.matchAll(/#[0-9a-f]{3,8}\b/gi)].length;
const now = { buttonStyles: buttons.size, textSizes: sizes.size, fixedColours: colours, atlasTextSizes: atlasSizes, atlasLooseColours: atlasColours }, budget = fs.existsSync(BUDGET) ? JSON.parse(fs.readFileSync(BUDGET, 'utf8')) : null;
console.log(`${buttonCount} buttons in ${now.buttonStyles} styles, ${now.textSizes} text sizes, ${now.fixedColours} fixed colours${budget ? ` (allowed: ${budget.buttonStyles}, ${budget.textSizes}, ${budget.fixedColours})` : ''}; the Atlas: ${now.atlasTextSizes} text sizes, ${now.atlasLooseColours} colours outside its theme${budget ? ` (allowed: ${budget.atlasTextSizes}, ${budget.atlasLooseColours})` : ''}`);
if (process.argv.includes('--lower')) fs.writeFileSync(BUDGET, `${JSON.stringify(budget ? Object.fromEntries(Object.entries(now).map(([k, v]) => [k, Math.min(v, budget[k] ?? v)])) : now, null, 1)}\n`);
else if (budget) for (const [k, v] of Object.entries(now)) if (v > budget[k]) { console.log(`MORE STYLES THAN BEFORE: ${k} ${v}, allowed ${budget[k]}. Use an existing part (src/atlas) instead of a new style.`); process.exitCode = 1; }
