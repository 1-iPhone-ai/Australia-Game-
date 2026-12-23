// Does the joined file start as it stands?   node tools/build/loads.mjs [file.tsx]     (without a file: what src/ gives now, with and without the self-tests)
// The one page is made by a bundler that forgives a constant which is read further up than it is defined; the file on its own, and the dev server, do not:
// there the game would stop before its first line. So the file is loaded here untouched, every line of it that runs at the start.
import { transform } from 'esbuild';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from './modules.mjs';
import { joinGame } from './join.mjs';

/** Loads the source as one module in a process of its own. Returns '' or what went wrong. */
export async function loads(text) {
  const { code } = await transform(text, { loader: 'tsx', jsx: 'automatic', format: 'esm', target: 'es2022', charset: 'utf8', legalComments: 'none', define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.DEV': 'false', 'import.meta.env.PROD': 'true', 'import.meta.env.MODE': '"production"' } });
  const file = path.join(ROOT, '.build', `loads-${process.pid}.mjs`); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, code);
  try {
    const run = spawnSync(process.execPath, ['--input-type=module', '-e', `import(${JSON.stringify(pathToFileURL(file).href)}).then(() => process.exit(0), e => { console.error(String(e && e.message || e)); process.exit(1); });`], { encoding: 'utf8', timeout: 120000 });
    return run.status === 0 ? '' : (run.stderr.trim().split('\n').at(-1) || `ended with ${run.status ?? run.signal}`).slice(0, 400);
  } finally { fs.rmSync(file, { force: true }); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const t = Date.now(), name = process.argv[2], all = name ? [[path.basename(name), fs.readFileSync(name, 'utf8')]] : [['the game', await joinGame({ tests: false })], ['the game with its self-tests', await joinGame({ tests: true })]];
  for (const [what, text] of all) { const why = await loads(text); console.log(`${what}: ${why ? `DOES NOT START: ${why}` : 'starts as it stands'}`); if (why) process.exitCode = 1; }
  console.log(`${((Date.now() - t) / 1000).toFixed(1)} s`);
}
