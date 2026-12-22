// Writes the block of imports at the top of every source file.   npm run imports          (after an edit that uses a new name)
//                                                                npm run imports -- --check (changes nothing, fails when a block is out of date)
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, importBlocks, reactNames, read, readModules, declares } from './modules.mjs';

const check = process.argv.includes('--check'), t = Date.now(), modules = [...readModules('game'), ...readModules('tests')];
const react = reactNames(modules[0].body); modules.shift();
for (const m of modules) m.info = read(m.file, m.body);
const { problems, unexported } = importBlocks(modules, react);
let changed = 0;
for (const m of modules) {
  // a name that another file uses needs the word `export`
  const add = m.info.sf.statements.filter(s => declares(s).some(([n, , out]) => !out && unexported.get(n) === m.file)).map(s => s.getStart(m.info.sf)).sort((a, b) => b - a);
  let body = m.body; for (const p of add) body = `${body.slice(0, p)}export ${body.slice(p)}`;
  if (m.head === m.newHead && body === m.body) continue;
  changed++; if (check) console.log(`out of date: ${m.file}`); else fs.writeFileSync(path.join(ROOT, m.file), m.newHead + body);
}
for (const p of problems.slice(0, 40)) console.log(`PROBLEM ${p}`);
console.log(`${modules.length} files, ${changed} ${check ? 'out of date' : 'updated'}, ${problems.length} problems (${((Date.now() - t) / 1000).toFixed(1)} s)`);
process.exitCode = problems.length || (check && changed) ? 1 : 0;
