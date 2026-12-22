// Bundles the joined game file for headless kernel work (no page, no component mounted) and returns every top-level name.
//   import { game } from './kb.mjs'; const g = await game();
import { build } from '/home/user/Australia-Game-/node_modules/esbuild/lib/main.js';
import crypto from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { execFileSync } from 'node:child_process';
const S = '/tmp/claude-0/s/489084604948/scratchpad/kernel', ROOT = '/home/user/Australia-Game-';
export async function bundle(base = process.env.BASE) {
  const file = `${S}/.cache/joined-${process.pid}.tsx`; fs.mkdirSync(`${S}/.cache`, { recursive: true }); execFileSync(process.execPath, [`${S}/join.mjs`, base || '/home/user/Australia-Game-/(V11.1) australia-game-with-ai.tsx', file]);
  const source = fs.readFileSync(file, 'utf8'); fs.rmSync(file, { force: true });
  const key = crypto.createHash('sha1').update(source).digest('hex').slice(0, 12), out = `${S}/.cache/${key}.mjs`;
  if (fs.existsSync(out)) return out;
  fs.mkdirSync(`${S}/.cache`, { recursive: true });
  const names = new Set(); for (const m of source.matchAll(/^(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function\*?|class|const|let|var|enum)\s+([A-Za-z_$][\w$]*)/gm)) names.add(m[1]);
  await build({ stdin: { contents: `${source}\nexport const __all: Record<string, any> = {${[...names].map(n => `get ${n}(){return ${n} as any}`).join(',')}};\n`, loader: 'tsx', resolveDir: ROOT, sourcefile: 'joined.tsx' },
    bundle: true, platform: 'node', format: 'esm', outfile: `${out}.${process.pid}`, jsx: 'automatic', logLevel: 'error', charset: 'utf8', nodePaths: [path.join(ROOT, 'node_modules')], absWorkingDir: ROOT, define: { 'process.env.NODE_ENV': '"production"' },
    banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" } });
  fs.renameSync(`${out}.${process.pid}`, out);
  for (const f of fs.readdirSync(`${S}/.cache`).filter(f => f.endsWith('.mjs')).filter(f => f !== `${key}.mjs`).map(f => ({ f, t: fs.statSync(`${S}/.cache/${f}`).mtimeMs })).sort((a, b) => b.t - a.t).slice(6)) fs.rmSync(`${S}/.cache/${f.f}`, { force: true });
  return out;
}
export async function game(base) { return (await import(pathToFileURL(await bundle(base)).href)).__all; }
