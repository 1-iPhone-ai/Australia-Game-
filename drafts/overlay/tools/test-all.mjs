// Runs every check of the repository, one after the other (each uses several processes itself).   npm test [-- --only imports,types,...]
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './current-file.mjs';

const node = process.execPath, jobs = process.env.JOBS || '3', only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null;
const unit = path.join(ROOT, 'tests', 'unit');
const CHECKS = [
  ['imports', 'the import blocks of the source files are up to date', [node, 'tools/build/imports.mjs', '--check']],
  ['types', 'strict type check of the source files and the self-tests', [node, '--max-old-space-size=8192', 'node_modules/typescript/bin/tsc', '-p', 'tsconfig.json', '--pretty', 'false']],
  ['actions', 'no action type without a handler', [node, 'tools/check-action-types.mjs']],
  ['styles', 'no more styles than before', [node, 'tools/build/style-census.mjs']],
  ['self', 'the self-tests and the release check', [node, 'tools/selftest/parallel.mjs', '--jobs', jobs]],
  ...(fs.existsSync(unit) ? [['unit', 'tests of the rules, the forecast and the planner', [node, '--test', `--test-concurrency=${jobs}`, 'tests/unit/']]] : []),
  ['live', 'the real buttons in the mounted game', [node, '--test', `--test-concurrency=${jobs}`, 'tests/live/']],
  ['golden', 'recorded matches, day by day', [node, 'tools/live/golden.mjs', '--jobs', jobs]],
  ['release', 'the delivered files are what the source gives', [node, 'tools/build/release.mjs', '--check']],
];
let bad = 0;
for (const [name, what, [cmd, ...args]] of CHECKS) {
  if (only && !only.includes(name)) continue;
  const t = Date.now(), run = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28, env: { ...process.env, LIVE_CLOCK: process.env.LIVE_CLOCK || 'virtual' } }), ok = run.status === 0;
  const lines = `${run.stdout}${ok ? '' : run.stderr}`.trim().split('\n').filter(l => l.trim());
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name.padEnd(8)} ${what} (${((Date.now() - t) / 1000).toFixed(0)} s)${ok ? `\n        ${(name === 'live' || name === 'unit' ? lines.filter(l => /^# (tests|pass|fail)|^ℹ (tests|pass|fail)/.test(l)).join(', ') : lines.at(-1) || '').slice(0, 220)}` : `\n${lines.slice(-40).map(l => `        ${l.slice(0, 260)}`).join('\n')}`}`);
  if (!ok) bad++;
}
console.log(bad ? `${bad} checks failed` : 'all checks passed');
process.exitCode = bad ? 1 : 0;
