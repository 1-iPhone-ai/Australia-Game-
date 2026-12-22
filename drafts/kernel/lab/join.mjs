// Joins the kernel text to the end of a game file (until the source is split into modules) and prints the path.
import fs from 'node:fs';
const S = '/tmp/claude-0/s/489084604948/scratchpad/kernel';
const base = process.argv[2] || '/home/user/Australia-Game-/(V11.1) australia-game-with-ai.tsx';
const out = process.argv[3] || `${S}/joined.tsx`;
const files = (process.env.FILES || 'arithmetic,tables,state,play,night,dice,live,journal,story,expect,forage,contest,contend,tour,outlook,plan').split(',');
const text = files.map(f => `\n// ==== src/kernel/${f}.ts ====\n` + fs.readFileSync(`${S}/src/${f}.ts`, 'utf8')).join('');
fs.writeFileSync(out, fs.readFileSync(base, 'utf8') + text);
console.log(out);
