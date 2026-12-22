// Compiles the styles the game uses (the Tailwind classes in its own text) into one stylesheet that ships inside the game.
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { transform } from 'esbuild';
import { ROOT } from './modules.mjs';

const CACHE = path.join(ROOT, 'node_modules', '.cache', 'aussie-styles');
/** `texts` = the source files. The same words in them always give the same stylesheet. */
export async function gameStyles(texts) {
  const need = createRequire(path.join(process.env.STYLES_ROOT || ROOT, 'package.json')), postcss = need('postcss'), tailwind = need('tailwindcss');
  const { defaultExtractor } = need('tailwindcss/lib/lib/defaultExtractor'), extract = defaultExtractor({ tailwindConfig: { separator: ':', prefix: '' } });
  fs.mkdirSync(CACHE, { recursive: true });
  const words = new Set(), hash = t => crypto.createHash('sha1').update(t).digest('hex').slice(0, 16);
  for (const t of texts) { // the words of a file are kept until the file changes
    const kept = path.join(CACHE, `${hash(t)}.words`);
    if (!fs.existsSync(kept)) { const found = new Set(); for (const line of t.split('\n')) for (const w of extract(line)) if (w.length < 120 && /^[a-z[\-!*]/.test(w)) found.add(w); fs.writeFileSync(kept, [...found].sort().join('\n')); }
    for (const w of fs.readFileSync(kept, 'utf8').split('\n')) if (w) words.add(w);
  }
  const raw = [...words].sort().join('\n'), file = path.join(CACHE, `${hash(raw)}.css`);
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
  const out = await postcss([tailwind({ content: [{ raw, extension: 'txt' }], theme: { extend: {} }, plugins: [] })]).process('@tailwind base;\n@tailwind components;\n@tailwind utilities;\n', { from: undefined });
  const css = (await transform(out.css, { loader: 'css', minifyWhitespace: true, legalComments: 'none' })).code.trim();
  fs.writeFileSync(`${file}.${process.pid}`, css); fs.renameSync(`${file}.${process.pid}`, file);
  return css;
}
