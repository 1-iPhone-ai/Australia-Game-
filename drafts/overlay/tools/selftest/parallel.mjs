// Runs every self-test suite, the five extra suites and the full release check, split over several processes.
//   node tools/selftest/parallel.mjs [--file "<game .tsx>"] [--jobs 4] [--out report.json] [--suites id1,id2]
// Same suites, same isolation and same pass rules as node-run.mjs. Only the waiting is shorter: one bundle, several workers.
import { build } from 'esbuild';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ROOT, currentGameFile } from '../current-file.mjs';

const self = fileURLToPath(import.meta.url);
const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(`--${name}`); return i >= 0 && args[i + 1] ? args[i + 1] : dflt; };
const TIMES = path.join(path.dirname(self), 'timings.json');

const norm = raw => {
  const r = raw;
  const arr = Array.isArray(r) ? r : (r?.results || r?.tests || (r?.categories ? r.categories.flatMap(c => c.results || c.tests || []) : []) || []);
  return arr.map(t => ({ id: String(t.id || t.testId || t.name || '?'), name: String(t.name || t.id || '?'), passed: t.passed === true || t.pass === true || t.status === 'pass' || t.status === 'passed', detail: String(t.detail ?? t.message ?? t.reason ?? t.errorMessage ?? '') }));
};
const EXTRAS = {
  'x:v95own': G => G.v95WithIsolatedGlobals(() => G.runV95ReleaseReadinessSelfTests({ stressTurns: 30 })),
  'x:v96em-direct': G => G.runV96ExperienceModesSelfTests(),
  'x:gi2-async': G => G.runGameIntelligence2AsyncSelfTests(),
  'x:gi21-async': G => G.runGameIntelligence21AsyncSelfTests(),
  'x:v96-fidelity-async': G => G.runV96HumanVsAiFidelitySelfTests(),
};

if (args[0] === '--worker') {
  const [, bundle, listFile, resultFile] = args;
  const store = new Map();
  globalThis.localStorage = { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => { store.set(k, String(v)); }, removeItem: k => { store.delete(k); }, clear: () => store.clear(), key: i => [...store.keys()][i] ?? null, get length() { return store.size; } };
  globalThis.window = globalThis.window || globalThis;
  globalThis.window.localStorage = globalThis.localStorage;
  const G = await import(pathToFileURL(bundle).href);
  const out = [];
  for (const id of JSON.parse(fs.readFileSync(listFile, 'utf8'))) {
    const t = Date.now(); const entry = { id, rows: [], error: '', release: null, ms: 0 };
    try {
      if (id === 'x:release') {
        const rel = await G.runV95ReleaseCheck('full');
        entry.release = { status: rel.report.status, totals: rel.report.totals, failed: (rel.checks || []).filter(c => !c.passed).map(c => `${c.section} ${c.name}: ${String(c.detail).slice(0, 200)}`) };
      } else if (EXTRAS[id]) entry.rows = norm(await EXTRAS[id](G));
      else { const spec = G.V95_EXISTING_SUITES.find(s => s.id === id); entry.rows = norm(G.v95WithIsolatedGlobals(() => spec.run())); }
    } catch (err) { entry.error = err instanceof Error ? err.stack || err.message : String(err); }
    entry.ms = Date.now() - t; out.push(entry);
  }
  fs.writeFileSync(resultFile, JSON.stringify(out));
  process.exit(0);
}

const started = Date.now();
const file = path.resolve(opt('file', currentGameFile({ tests: true })));
const jobs = Math.max(1, Number(opt('jobs', Math.min(4, os.cpus().length))));
const only = opt('suites', '');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aussie-par-'));
const bundle = path.join(tmp, 'game.mjs');
await build({
  stdin: { contents: `export * from ${JSON.stringify(file)};\nimport { renderToStaticMarkup as __v101r } from 'react-dom/server';\nglobalThis.__v101RenderStatic = __v101r;\n`, resolveDir: ROOT, sourcefile: 'entry.js', loader: 'js' },
  bundle: true, platform: 'node', format: 'esm', outfile: bundle, jsx: 'automatic', sourcemap: false, logLevel: 'error', nodePaths: [path.join(ROOT, 'node_modules')], absWorkingDir: ROOT,
  banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" }, define: { 'process.env.NODE_ENV': '"development"' },
});
// The list of suites comes from the bundle itself, in a short-lived process, so this script never has to know their names.
const ids = await new Promise((resolve, reject) => {
  const child = spawn(process.execPath, ['--input-type=module', '-e', `globalThis.window=globalThis;globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){},clear(){},key:()=>null,length:0};const G=await import(${JSON.stringify(pathToFileURL(bundle).href)});process.stdout.write('IDS'+JSON.stringify(G.V95_EXISTING_SUITES.map(s=>s.id))+'\\n');process.exit(0)`], { stdio: ['ignore', 'pipe', 'inherit'] });
  let text = ''; child.stdout.on('data', d => { text += d; });
  child.on('close', () => { const m = /IDS(\[.*\])/.exec(text); if (m) resolve(JSON.parse(m[1])); else reject(new Error('could not read the suite list')); });
});
let tasks = [...ids, ...Object.keys(EXTRAS), 'x:release'];
if (only) { const want = new Set(only.split(',')); tasks = tasks.filter(t => want.has(t)); }
const times = fs.existsSync(TIMES) ? JSON.parse(fs.readFileSync(TIMES, 'utf8')) : {};
const bins = Array.from({ length: jobs }, () => ({ total: 0, list: [] }));
[...tasks].sort((a, b) => (times[b] ?? 500) - (times[a] ?? 500)).forEach(t => { const bin = bins.reduce((x, y) => (y.total < x.total ? y : x)); bin.total += times[t] ?? 500; bin.list.push(t); });
const results = (await Promise.all(bins.filter(b => b.list.length).map((bin, i) => new Promise((resolve, reject) => {
  const list = path.join(tmp, `list${i}.json`), res = path.join(tmp, `res${i}.json`);
  fs.writeFileSync(list, JSON.stringify(bin.list));
  const child = spawn(process.execPath, [self, '--worker', bundle, list, res], { stdio: ['ignore', 'ignore', 'pipe'] });
  let err = ''; child.stderr.on('data', d => { err = (err + d).slice(-4000); });
  child.on('close', code => (fs.existsSync(res) ? resolve(JSON.parse(fs.readFileSync(res, 'utf8'))) : reject(new Error(`worker ${i} ended with code ${code}: ${err.slice(-800)}`))));
})))).flat();
const byId = new Map(results.map(r => [r.id, r]));
const rows = tasks.flatMap(id => byId.get(id).rows.map(r => ({ suite: id.replace(/^x:/, ''), ...r })));
const errors = results.filter(r => r.error).map(r => `${r.id}: ${r.error}`);
const failed = rows.filter(r => !r.passed);
const release = byId.get('x:release')?.release;
if (args.includes('--save-times')) fs.writeFileSync(TIMES, JSON.stringify(Object.fromEntries(results.map(r => [r.id, r.ms])), null, 1));
console.log(`${path.basename(file)}: total=${rows.length} passed=${rows.length - failed.length} failed=${failed.length} errors=${errors.length} suites=${ids.length} in ${((Date.now() - started) / 1000).toFixed(0)} s on ${jobs} processes`);
if (release) console.log(`release(full): status=${release.status} checks=${release.totals.checks} passed=${release.totals.passed} failed=${release.totals.failed}`);
(release?.failed || []).forEach(f => console.log(`  RELEASE FAIL ${f}`));
failed.slice(0, 60).forEach(f => console.log(`  FAIL ${f.suite} ${f.id}: ${f.name} — ${f.detail.slice(0, 240)}`));
errors.forEach(e => console.log(`  ERROR ${e.slice(0, 400)}`));
const outFile = opt('out', '');
if (outFile) fs.writeFileSync(outFile, JSON.stringify({ file: path.basename(file), total: rows.length, failed: failed.length, failures: failed, errors, release, rows }, null, 1));
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(failed.length || errors.length || (release && release.totals.failed) ? 1 : 0);
