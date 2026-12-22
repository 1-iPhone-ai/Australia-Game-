// One-time step (V11.2): cuts the single game file at its own section headings into modules, puts the self-tests into tests/selftest
// and the code that nothing uses into src/attic. Not one line is rewritten: only the word `export` is added where another file needs a name.
//   node tools/build/once/split.mjs "<single file>" <folder to write to>
import fs from 'node:fs';
import path from 'node:path';
import { ts, parse, declares, read, importBlocks, reactNames, uses, hidden, ORDER } from '../modules.mjs';
import { NAMES } from './section-names.mjs';

const [file, out] = process.argv.slice(2), text = fs.readFileSync(file, 'utf8'), t0 = Date.now(), K = ts.SyntaxKind;
const sf = parse('game.tsx', text), lineStarts = sf.getLineStarts();
const isComment = l => /^\s*(\/\/|\/\*|\*)/.test(l), lineText = l => text.slice(lineStarts[l], lineStarts[l + 1] ?? text.length).trimEnd();

// 1. The section headings: only comment lines between two statements count.
const cuts = []; let prevEnd = 0;
for (const s of sf.statements) {
  const a = sf.getLineAndCharacterOfPosition(prevEnd).line, b = sf.getLineAndCharacterOfPosition(s.getStart(sf)).line;
  for (let l = a; l <= b; l++) {
    const line = lineText(l), m = /^\s*(?:\/\/|\/\*|\*)?\s*[=─-]*\s*(?:V\d[\d.]*\s*)?SECTION\s+(\d+[A-Z]{0,2})\b[:\s.—–-]*(.*)/.exec(line);
    if (!m || !isComment(line) || lineStarts[l] < prevEnd || /^(shape:|'s table)/.test(m[2]) || /real places, 2–3|'s table\)/.test(m[2])) continue;
    let from = l; while (from > a && /^\s*(\/\/|\/\*|\*)\s*[=─-]{8,}/.test(lineText(from - 1)) && lineStarts[from - 1] >= prevEnd) from--;
    cuts.push({ at: lineStarts[from], id: m[1], title: m[2].replace(/[=*/\s─-]+$/, '') });
  }
  prevEnd = s.end;
}
const seen = {}, sections = cuts.map((c, i) => {
  const k = (seen[c.id] = (seen[c.id] || 0) + 1), name = NAMES[k > 1 ? `${c.id}#${k}` : c.id];
  if (!name) throw new Error(`no name for section ${c.id} (${k}): ${c.title}`);
  return { name, body: text.slice(i ? c.at : 0, cuts[i + 1]?.at ?? text.length) };
});

// 2. What does the running game need, what only the self-tests, and what nobody?
const all = [], home = new Map();
for (const m of sections) {
  m.sf = parse('m.tsx', m.body); ts.bindSourceFile(m.sf, { target: ts.ScriptTarget.ES2022 });
  for (const s of m.sf.statements) {
    const e = { m, s, names: declares(s).map(d => d[0]), type: ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s), bytes: s.end - s.getFullStart(), effect: ts.isExpressionStatement(s) || ts.isIfStatement(s) || ts.isBlock(s) || ts.isForOfStatement(s) || ts.isTryStatement(s) };
    all.push(e); for (const n of e.names) { if (!home.has(n)) home.set(n, []); home.get(n).push(e); }
  }
}
for (const e of all) { e.uses = new Set(); const look = n => { if (n.kind === K.Identifier && home.has(n.text) && !e.names.includes(n.text)) e.uses.add(n.text); ts.forEachChild(n, look); }; look(e.s); }
const TEST = /SelfTest|DevTests|RegressionTest|_TESTS$|Checks$|Fixture|FIXTURE|_REAL_V\d+_SAVE|_OLD_SAVES|runV95ReleaseCheck/i, PART = /Panel|Section|Modal|Button|Drawer|View$/;
const STAY = new Set(['createV95SaveFixture', 'clearCustomSettingsPresetsCache']); // the "Measure performance" button uses the first; the second resets a variable of its own file
const isTest = e => e.names.some(n => (/^run\w*(SelfTests|DevTests)$/.test(n) || (TEST.test(n) && !PART.test(n) && e.bytes > 400)) && !STAY.has(n)) && !e.type;
const walk = (roots, stop) => { const got = new Set(roots), queue = [...roots]; while (queue.length) { const e = queue.pop(); if (stop?.(e)) continue; for (const n of e.uses) for (const d of home.get(n)) if (!got.has(d)) { got.add(d); queue.push(d); } } return got; };
const game = walk(all.filter(e => e.names.includes('AustraliaGameRoot') || e.effect || ts.isExportAssignment(e.s) || ts.isImportDeclaration(e.s)), isTest), tested = walk(all.filter(isTest));
for (const e of all) e.to = isTest(e) ? 'tests' : game.has(e) || e.names.some(n => STAY.has(n)) ? 'game' : tested.has(e) ? 'tests' : 'attic';
const size = to => { const l = all.filter(e => e.to === to); return `${(l.reduce((a, e) => a + e.bytes, 0) / 1048576).toFixed(2)} MB in ${l.length}`; };
console.log(`${sections.length} sections; the game ${size('game')} statements, the self-tests ${size('tests')}, used by nothing ${size('attic')}`);

// The developer screens reach the self-tests through one door (core/self-tests-door), so the game itself never needs them.
const moved = new Set(all.filter(e => e.to === 'tests').flatMap(e => e.names)), doors = new Set();
const viaDoor = (e, from, to) => {
  const marks = [];
  const look = n => {
    if (n.kind === K.Identifier && moved.has(n.text) && uses(n) && !hidden(n)) { doors.add(n.text); marks.push([n.getStart(e.m.sf), n.parent.kind === K.ShorthandPropertyAssignment ? `${n.text}: gameSelfTests.` : 'gameSelfTests.']); }
    ts.forEachChild(n, look);
  };
  look(e.s);
  let text = e.m.body.slice(from, to); for (const [at, put] of marks.sort((a, b) => b[0] - a[0])) text = text.slice(0, at - from) + put + text.slice(at - from);
  return text;
};

// 3. Cut every section into pieces. A piece is a statement with the comment that stands directly above it; section headings and loose comments stay with the game.
const trees = { game: [], tests: [], attic: [] };
for (const m of sections) {
  const put = { game: '', tests: '', attic: '' }; let at = 0;
  const entries = all.filter(e => e.m === m);
  entries.forEach((e, i) => {
    const start = e.s.getStart(m.sf), lead = m.body.slice(at, start);
    let keep = 0; const blank = [...lead.matchAll(/\n[ \t]*\n/g)].at(-1); if (blank) keep = blank.index + blank[0].length;
    const banner = [...lead.matchAll(/^[ \t]*(?:\/\/|\/\*|\*)[^\n]*(?:SECTION\s+\d|[=─-]{8,})[^\n]*\n/gm)].at(-1); if (banner) keep = Math.max(keep, banner.index + banner[0].length);
    let end = e.s.end; const rest = /^[ \t]*(?:;[ \t]*)?(?:\/\/[^\n]*|\/\*[^\n]*?\*\/[ \t]*)?(?=\n|$)/.exec(m.body.slice(end)); if (rest) end += rest[0].length; if (m.body[end] === '\n') end++;
    put.game += lead.slice(0, keep);
    put[e.to] += lead.slice(keep) + (e.to === 'game' ? viaDoor(e, start, end) : m.body.slice(start, end)) + (e.to === 'game' ? '' : /\n$/.test(m.body.slice(start, end)) ? '\n' : '\n\n');
    at = end; if (i === entries.length - 1) put.game += m.body.slice(at);
  });
  if (!entries.length) put.game = m.body;
  for (const to of Object.keys(trees)) if (put[to].trim() && (to === 'game' || all.some(e => e.m === m && e.to === to))) trees[to].push({ name: m.name, body: to === 'game' ? put[to].replace(/\n{4,}/g, '\n\n\n') : put[to] });
}

const DOOR = `// The door to the self-tests. They live in tests/selftest and are joined to the game only for development and testing.
// The developer screens call them here by name; in the delivered game every call answers with one line that says so.
const GAME_SELF_TESTS = new Map<string, (...args: any[]) => any>();
export const GAME_TESTS_LEFT_OUT = 'The self-tests are not part of the delivered game. In the source folder, run: npm test';

export function registerSelfTests(tests: Record<string, (...args: any[]) => any>): void {
  for (const [name, run] of Object.entries(tests)) GAME_SELF_TESTS.set(name, run);
}

export const gameSelfTests: Record<string, (...args: any[]) => any> = new Proxy({}, {
  get: (_target, name) => (...args: any[]) => {
    const run = GAME_SELF_TESTS.get(String(name));
    if (run) return run(...args);
    const row = { id: String(name), name: GAME_TESTS_LEFT_OUT, passed: false, status: 'skipped', skipped: true, detail: String(name) };
    return Object.assign([row], { results: [row], tests: [row], categories: [], success: false, summary: GAME_TESTS_LEFT_OUT, overallStatus: 'skipped', passedCount: 0, failedCount: 0, totalTests: 0, executionTimeMs: 0 });
  }
});

`;
trees.game.splice(1, 0, { name: 'core/self-tests-door', body: DOOR });
trees.tests.push({ name: 'register', body: `// Hands the self-tests to the developer screens (src/game/core/self-tests-door.ts).\nregisterSelfTests({\n${[...doors].sort().map(n => `  ${n},`).join('\n')}\n});\n` });

// 4. Write the files with their imports.
const react = reactNames(trees.game[0].body), base = { game: 'src/game', tests: 'tests/selftest', attic: 'src/attic' };
for (const [to, list] of Object.entries(trees)) for (const m of list) { m.list = to; m.info = read('m.tsx', m.body); m.file = `${base[to]}/${m.name}.${m.info.jsx ? 'tsx' : 'ts'}`; }
const run = [...trees.game, ...trees.tests], { problems, unexported } = importBlocks(run.slice(1), react);
console.log('problems:', problems.length, problems.slice(0, 12)); console.log('names that now carry the word export:', unexported.size);
for (const dir of Object.values(base)) fs.rmSync(path.join(out, dir), { recursive: true, force: true });
for (const m of [...run, ...trees.attic]) {
  const add = m.list === 'attic' ? [] : m.info.sf.statements.filter(s => declares(s).some(([n, , e]) => !e && unexported.get(n) === m.file)).map(s => s.getStart(m.info.sf)).sort((a, b) => b - a);
  let body = m.body; for (const p of add) body = `${body.slice(0, p)}export ${body.slice(p)}`;
  const f = path.join(out, m.file); fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, (m.list === 'attic' ? '// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.\n' : m === trees.game[0] ? '' : m.newHead) + body);
}
const write = (list, order) => { fs.mkdirSync(path.dirname(path.join(out, order)), { recursive: true }); fs.writeFileSync(path.join(out, order), `${JSON.stringify(list.map(m => path.posix.relative(path.posix.dirname(order), m.file)), null, 1)}\n`); };
write(trees.game, ORDER.game); write(trees.tests, ORDER.tests);
fs.writeFileSync(path.join(out, 'split.json'), JSON.stringify({ exported: [...unexported.keys()], tests: all.filter(e => e.to === 'tests').flatMap(e => e.names), attic: all.filter(e => e.to === 'attic').flatMap(e => e.names) }));
console.log(`${trees.game.length} game files, ${trees.tests.length} test files, ${trees.attic.length} files put aside (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
