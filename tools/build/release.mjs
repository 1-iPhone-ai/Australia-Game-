// Builds what is delivered, all from the files in src/:
//   (V…) australia-game-with-ai.tsx     the whole game as one source file, styles and font inside, no self-tests
//   release/australia-game.html         the same game as one page: open it with a double-click, no server and no internet needed
//   npm run release            writes both, and checks that a second run gives exactly the same files and that the source file starts as it stands
//   npm run release -- --check writes nothing, fails when the files in the repository are not what src/ gives
//   npm run release -- --page <file>  only the one page, to that file: for a look at work in progress and for the browser checks (with --names every function keeps its name: for a profile)
import { build } from 'esbuild';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './modules.mjs';
import { joinGame } from './join.mjs';
import { loads } from './loads.mjs';

const check = process.argv.includes('--check'), names = process.argv.includes('--names'), sha = t => crypto.createHash('sha256').update(t).digest('hex'), started = Date.now();
const text = await joinGame({ tests: false });
if (sha(text) !== sha(await joinGame({ tests: false }))) throw new Error('two joins of the same source differ');
const version = /GAME_VERSION:\s*"([^"]+)"/.exec(text)[1], stage = /BUILD_STAGE: string = "([^"]*)"/.exec(text)[1], short = `V${version.split('.').slice(0, 2).join('.')}`, label = `${short}${stage ? ` ${stage}` : ''}`;
const tsx = `// Aussie Adventure ${label}: the whole game in one file. Built from src/ by \`npm run release\`; edit the files there, not this one.\n${text}`;

const page = async () => {
  const entry = path.join(ROOT, '.build', 'game.delivery.tsx'); fs.mkdirSync(path.dirname(entry), { recursive: true }); if (!fs.existsSync(entry) || fs.readFileSync(entry, 'utf8') !== text) fs.writeFileSync(entry, text);
  const out = await build({
    stdin: { contents: `import { createRoot } from 'react-dom/client';\nimport { createElement } from 'react';\nimport Game from ${JSON.stringify(entry)};\ncreateRoot(document.getElementById('root')!).render(createElement(Game));\n`, resolveDir: ROOT, loader: 'tsx' },
    bundle: true, write: false, minify: !names, minifySyntax: true, format: 'iife', target: 'es2022', jsx: 'automatic', charset: 'utf8', legalComments: 'none', logLevel: 'error',
    define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.DEV': 'false', 'import.meta.env.PROD': 'true', 'import.meta.env.MODE': '"production"' }, nodePaths: [path.join(ROOT, 'node_modules')], absWorkingDir: ROOT,
  });
  const script = out.outputFiles[0].text.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
  return `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">\n<title>Aussie Adventure ${label}</title>\n<link rel="icon" href="data:,">\n</head>\n<body>\n<div id="root"></div>\n<script>\n${script}</script>\n</body>\n</html>\n`;
};
const html = await page(), only = process.argv.indexOf('--page');
if (only >= 0) {
  const file = path.resolve(ROOT, process.argv[only + 1]);
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, html);
  console.log(`${path.relative(ROOT, file)}  ${(Buffer.byteLength(html) / 1e6).toFixed(2)} MB  ${label}, ${((Date.now() - started) / 1000).toFixed(0)} s`);
  process.exit(0);
}
if (sha(html) !== sha(await page())) throw new Error('two builds of the same source differ');
const stops = await loads(tsx);
if (stops) throw new Error(`the source file does not start as it stands: ${stops}`);

const files = [[path.join(ROOT, `(${short}) australia-game-with-ai.tsx`), tsx], [path.join(ROOT, 'release', 'australia-game.html'), html]];
for (const [file, content] of files) {
  const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === content;
  if (!check && !same) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, content); }
  if (check && !same) process.exitCode = 1;
  console.log(`${path.relative(ROOT, file)}  ${(Buffer.byteLength(content) / 1e6).toFixed(2)} MB  sha256 ${sha(content).slice(0, 16)}  ${same ? 'unchanged' : check ? 'OUT OF DATE' : 'written'}`);
}
const outside = [...html.matchAll(/(?:src|href)=["'](https?:\/\/[^"']+)["']/g)].map(m => m[1]).filter(u => !/^https?:\/\/(www\.)?w3\.org/.test(u));
console.log(`version ${version}${stage ? ` ${stage}` : ''}, ${((Date.now() - started) / 1000).toFixed(0)} s${outside.length ? `; links in the text of the game: ${[...new Set(outside)].slice(0, 5).join(', ')}` : ''}`);
