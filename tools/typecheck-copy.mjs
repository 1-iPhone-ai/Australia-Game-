// Strict type check of any game file, with the project's own compiler options:  node tools/typecheck-copy.mjs "<file.tsx>"
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, currentGameFile } from './current-file.mjs';

const file = process.argv[2] ? path.resolve(process.argv[2]) : currentGameFile();
const dir = path.join(ROOT, 'node_modules', '.cache', 'aussie-typecheck', String(process.pid));
fs.mkdirSync(dir, { recursive: true });
try {
  fs.copyFileSync(file, path.join(dir, 'game.tsx')); // inside the repository, so "react" and its types resolve
  const base = JSON.parse(fs.readFileSync(path.join(ROOT, 'tsconfig.json'), 'utf8'));
  fs.writeFileSync(path.join(dir, 'tsconfig.json'), JSON.stringify({ compilerOptions: { ...base.compilerOptions, noEmit: true, composite: false, incremental: false }, files: ['game.tsx'] }));
  const t = Date.now();
  const r = spawnSync(process.execPath, ['--max-old-space-size=8192', path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', dir, '--pretty', 'false'], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const errors = r.stdout.split('\n').filter(l => /error TS/.test(l));
  console.log(errors.slice(0, 40).join('\n').replaceAll(`${dir}/`, ''));
  console.log(`${errors.length} type errors in ${path.basename(file)} (${Math.round((Date.now() - t) / 1000)} s)`);
  process.exitCode = errors.length || (r.status && !errors.length ? 1 : 0) ? 1 : 0;
  if (r.status && !errors.length) console.log(r.stdout.slice(0, 2000), r.stderr.slice(0, 2000));
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
