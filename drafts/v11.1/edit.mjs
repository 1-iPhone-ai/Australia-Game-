// node edit.mjs edits.mjs  — exact replacements in the V11.1 file; every `find` must occur exactly once (or `count` times).
import fs from 'node:fs'; import path from 'node:path';
const FILE = process.env.TARGET || '/home/user/Australia-Game-/(V11.1) australia-game-with-ai.tsx';
const { edits } = await import(path.resolve(process.argv[2]));
let src = fs.readFileSync(FILE, 'utf8'); const bad = [], done = [];
for (const [i, e] of edits.entries()) {
  const want = e.count ?? 1; let n = 0, at = -1;
  for (let p = src.indexOf(e.find); p >= 0; p = src.indexOf(e.find, p + e.find.length)) { n++; if (at < 0) at = p; }
  if (n !== want) { bad.push(`#${i} ${e.name || ''}: found ${n} times, wanted ${want}: ${JSON.stringify(e.find.slice(0, 110))}`); continue; }
  const line = src.slice(0, at).split('\n').length;
  src = src.split(e.find).join(e.put); done.push(`#${i} ${e.name || ''} line ${line}`);
}
if (bad.length) { console.log('NOTHING WRITTEN\n' + bad.join('\n')); process.exit(1); }
if (process.env.DRY) { console.log('dry run ok\n' + done.join('\n')); process.exit(0); }
fs.writeFileSync(FILE, src); console.log(done.join('\n'));
