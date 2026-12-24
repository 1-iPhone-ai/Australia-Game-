// Runs every check of the repository, one after the other (each uses several processes itself).   npm test [-- --only imports,types,...]
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './current-file.mjs';

const node = process.execPath, jobs = process.env.JOBS || '3', only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null;
const unit = path.join(ROOT, 'tests', 'unit');
const CHECKS = [
  ['imports', 'the import blocks of the source files are up to date', [node, 'tools/build/imports.mjs', '--check']],
  ['starts', 'the joined file starts as it stands: every constant is defined before it is read', [node, 'tools/build/loads.mjs']],
  ['types', 'strict type check of the source files and the self-tests', [node, '--max-old-space-size=8192', 'node_modules/typescript/bin/tsc', '-p', 'tsconfig.json', '--pretty', 'false']],
  ['actions', 'no action type without a handler', [node, 'tools/check-action-types.mjs']],
  ['styles', 'no more styles than before', [node, 'tools/build/style-census.mjs']],
  ['settings', 'the table of every setting in the docs is up to date', [node, 'tools/settings-table.mjs', '--check']],
  ['self', 'the self-tests and the release check', [node, 'tools/selftest/parallel.mjs', '--jobs', jobs]],
  ...(fs.existsSync(unit) ? [['unit', 'tests of the rules, the forecast and the planner', [node, '--test', `--test-concurrency=${jobs}`, 'tests/unit/*.test.mjs']]] : []),
  ['live', 'the real buttons in the mounted game', [node, '--test', `--test-concurrency=${jobs}`, 'tests/live/*.test.mjs']],
  ['golden', 'recorded matches, day by day', [node, 'tools/live/golden.mjs', '--jobs', jobs]],
  ['saves', 'matches saved by older versions play on as they would have there', [node, 'tools/live/old-saves.mjs', '--jobs', jobs]],
  ['browser', 'the Atlas in Chromium: pictures, a match by keyboard, the page without a network', [node, 'tools/browser-checks.mjs']],
  ['release', 'the delivered files are what the source gives', [node, 'tools/build/release.mjs', '--check']],
];
let bad = 0, skips = 0;
for (const [name, what, [cmd, ...args]] of CHECKS) {
  if (only && !only.includes(name)) continue;
  const t = Date.now(), run = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28, env: { ...process.env, LIVE_CLOCK: process.env.LIVE_CLOCK || 'virtual' } }), ok = run.status === 0, skipped = name === 'browser' && run.status === 3; // 3 = no Playwright here
  const full = `${run.stdout}${run.stderr ? `\n--- messages of the program ---\n${run.stderr}` : ''}`, lines = `${run.stdout}${ok ? '' : run.stderr}`.trim().split('\n').filter(l => l.trim());
  const log = path.join(ROOT, '.build', 'checks', `${name}.txt`), tests = name === 'live' || name === 'unit';
  fs.mkdirSync(path.dirname(log), { recursive: true });
  fs.writeFileSync(log, full);
  if (skipped) { console.log(`SKIP  ${name.padEnd(8)} ${what}\n        ${lines.at(-1)}`); skips++; continue; }
  const failed = tests ? lines.filter(l => /^not ok /.test(l)) : [], shown = ok ? [tests ? lines.filter(l => /^# (tests|pass|fail)|^ℹ (tests|pass|fail)/.test(l)).join(', ') : lines.at(-1) || ''] : failed.length ? failed : lines.slice(-40);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name.padEnd(8)} ${what} (${((Date.now() - t) / 1000).toFixed(0)} s)\n${shown.map(l => `        ${l.slice(0, 260)}`).join('\n')}${ok ? '' : `\n        everything it printed: ${path.relative(ROOT, log)}`}`);
  if (!ok) bad++;
}
console.log(`${bad ? `${bad} checks failed` : 'all checks passed'}${skips ? `, ${skips} skipped` : ''}`);
process.exitCode = bad ? 1 : 0;
