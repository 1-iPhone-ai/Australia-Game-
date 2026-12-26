// The checks that need a real browser. Playwright is not a dependency of the game; without it they are skipped (exit code 3).
//   node tools/browser-checks.mjs [--only pictures,keyboard,touch,offline,day-one,readable,large-text,closed-tab,same-match,play-on,anything]
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { ROOT } from './current-file.mjs';

const node = process.execPath, only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null;
let shared = ''; try { shared = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(); } catch { /* no npm: only the repository's own packages */ }
const places = [path.join(ROOT, 'node_modules'), shared, ...(process.env.NODE_PATH ?? '').split(path.delimiter)].filter(Boolean);
try { createRequire(import.meta.url).resolve('playwright', { paths: places }); } catch { console.log('Playwright is not installed: npm install -g playwright && npx playwright install chromium'); process.exit(3); }

const page = path.join(ROOT, '.build', 'page', 'australia-game.html'), out = path.join(ROOT, '.build', 'checks'), env = { ...process.env, NODE_PATH: places.join(path.delimiter), GAME_PAGE: page };
fs.mkdirSync(out, { recursive: true });
execFileSync(node, ['tools/build/release.mjs', '--page', page], { cwd: ROOT, stdio: 'inherit' }); // the page these checks look at is made from the source as it is now
const CHECKS = { pictures: ['tools/atlas/compare.cjs', path.join(out, 'atlas')], keyboard: ['tests/browser/keyboard.cjs'], touch: ['tests/browser/touch.cjs'], offline: ['tests/browser/offline.cjs', path.join(out, 'offline')], 'day-one': ['tests/browser/day-one.cjs', path.join(out, 'day-one')], readable: ['tests/browser/readable.cjs'], 'large-text': ['tests/browser/readable.cjs', 'both', '1.5'], 'closed-tab': ['tests/browser/closed-tab.cjs'], 'same-match': ['tests/browser/same-match.cjs'], 'play-on': ['tests/browser/play-on.cjs'], anything: ['tests/browser/anything.cjs'] };
const results = await Promise.all(Object.entries(CHECKS).filter(([name]) => !only || only.includes(name)).map(([name, args]) => new Promise(resolve => {
  const started = Date.now(), child = spawn(node, args, { cwd: ROOT, env }); let text = '';
  for (const stream of [child.stdout, child.stderr]) stream.on('data', data => { text += data; });
  child.on('close', code => { console.log(`--- ${name} (${Math.round((Date.now() - started) / 1000)} s)\n${text.trim()}`); resolve(code); });
})));
console.log(results.every(code => code === 0) ? `${results.length} of ${results.length} browser checks passed` : `${results.filter(code => code !== 0).length} browser checks failed`);
process.exit(results.every(code => code === 0) ? 0 : 1);
