// The source files of the game: which files there are, in which order they are joined, and what each one uses from the others.
// Every module starts with a block of imports that `npm run imports` writes. The rest of the file is yours.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = process.env.GAME_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const ts = createRequire(path.join(ROOT, 'package.json'))('typescript');
/** The lists of files, in joining order. The game never uses a name from the tests; the tests use everything. */
export const ORDER = { game: 'src/order.json', tests: 'tests/selftest/order.json' };
export const OPEN = '// <imports> written by `npm run imports`: do not edit this block\n', CLOSE = '// </imports>\n';

/** Splits a module into its block of imports and its own code. */
export function parts(text) {
  if (!text.startsWith('// <imports>')) return { head: '', body: text };
  const end = text.indexOf(CLOSE);
  if (end < 0) throw new Error('a block of imports without its closing line');
  return { head: text.slice(0, end + CLOSE.length), body: text.slice(end + CLOSE.length) };
}

/** Every module of a list, in joining order: [{ file: path from the root, head, body }]. */
export function readModules(list = 'game') {
  const order = path.join(ROOT, ORDER[list]), dir = path.posix.dirname(ORDER[list]);
  if (!fs.existsSync(order)) return [];
  return JSON.parse(fs.readFileSync(order, 'utf8')).map(name => { const file = path.posix.join(dir, name); return { file, list, ...parts(fs.readFileSync(path.join(ROOT, file), 'utf8')) }; });
}

const K = ts.SyntaxKind;
/** True when this identifier uses a name (and does not declare one, name a property or label something). */
export function uses(id) {
  const p = id.parent;
  switch (p.kind) {
    case K.PropertyAccessExpression: return p.expression === id;
    case K.QualifiedName: return p.left === id;
    case K.PropertyAssignment: return p.initializer === id;
    case K.BindingElement: return p.initializer === id;
    case K.JsxAttribute: case K.JsxNamespacedName: case K.PropertySignature: case K.MethodSignature: case K.MethodDeclaration: case K.GetAccessor: case K.SetAccessor:
    case K.LabeledStatement: case K.BreakStatement: case K.ContinueStatement: case K.NamedTupleMember: case K.TypeParameter: case K.ImportSpecifier: case K.ExportSpecifier: case K.NamespaceImport: case K.ImportClause: case K.MetaProperty: return false;
    case K.PropertyDeclaration: case K.EnumMember: case K.VariableDeclaration: case K.Parameter: return p.initializer === id;
    case K.FunctionDeclaration: case K.FunctionExpression: case K.ClassDeclaration: case K.ClassExpression: case K.InterfaceDeclaration: case K.TypeAliasDeclaration: case K.EnumDeclaration: case K.ModuleDeclaration: return p.name !== id;
    case K.JsxOpeningElement: case K.JsxSelfClosingElement: case K.JsxClosingElement: return !/^[a-z]/.test(id.text);
    default: return true;
  }
}
/** True when a function, block or type around the identifier declares the same name. */
export function hidden(id) {
  const name = id.escapedText;
  for (let n = id.parent; n && n.kind !== K.SourceFile; n = n.parent) {
    if (n.locals?.has(name)) return true;
    if ((n.kind === K.FunctionExpression || n.kind === K.ClassExpression) && n.name?.escapedText === name) return true;
  }
  return false;
}
const inType = id => { for (let n = id, p = n.parent; p; n = p, p = p.parent) { if (ts.isTypeNode(p) || p.kind === K.InterfaceDeclaration || p.kind === K.TypeAliasDeclaration) return !(p.kind === K.ExpressionWithTypeArguments && p.expression === n && p.parent.token === K.ExtendsKeyword && ts.isClassLike(p.parent.parent)); if (ts.isExpression(p) || ts.isStatement(p)) return false; } return false; };

export const parse = (name, text) => ts.createSourceFile(name, text, ts.ScriptTarget.ES2022, true, name.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.TSX);
/** The names a statement declares at the top of its module: [name, 'type' | 'value', exported]. */
export function declares(s) {
  const out = (s.modifiers || []).some(m => m.kind === K.ExportKeyword);
  if (ts.isVariableStatement(s)) { const names = []; const add = b => { if (ts.isIdentifier(b)) names.push([b.text, 'value', out]); else b.elements.forEach(e => e.name && add(e.name)); }; s.declarationList.declarations.forEach(d => add(d.name)); return names; }
  if (ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s)) return [[s.name.text, 'type', out]];
  if ((ts.isFunctionDeclaration(s) || ts.isClassDeclaration(s) || ts.isEnumDeclaration(s) || ts.isModuleDeclaration(s)) && s.name) return [[s.name.text, 'value', out]];
  return [];
}
/** What one module declares and which names it uses that it does not declare itself (name -> used as a value?). */
export function read(name, body) {
  const sf = parse(name, body), own = new Map(), wanted = new Map(); let jsx = false;
  ts.bindSourceFile(sf, { target: ts.ScriptTarget.ES2022 });
  for (const s of sf.statements) for (const [n, kind, out] of declares(s)) { const o = own.get(n) || { type: false, value: false, exported: out }; o[kind] = true; own.set(n, o); }
  const look = n => {
    if (n.kind === K.JsxElement || n.kind === K.JsxSelfClosingElement || n.kind === K.JsxFragment) jsx = true;
    if (n.kind === K.Identifier) { if (!own.has(n.text) && uses(n) && !hidden(n)) wanted.set(n.text, wanted.get(n.text) || !inType(n)); return; }
    ts.forEachChild(n, look);
  };
  sf.statements.forEach(look);
  return { sf, own, wanted, jsx };
}

/** The names the game takes from React, read from its first module (the only one with a hand-written import). */
export function reactNames(body) {
  const line = parse('react.ts', body).statements.find(ts.isImportDeclaration), names = new Map([['React', 'value']]);
  for (const e of line.importClause.namedBindings.elements) names.set(e.name.text, e.isTypeOnly || /^[A-Z]/.test(e.name.text) ? 'type' : 'value');
  return names;
}

const wrap = names => { const lines = ['']; for (const n of names) { if (lines.at(-1).length + n.length > 150) lines.push(''); lines[lines.length - 1] += (lines.at(-1) ? ' ' : '') + n + ','; } return lines; };
const statement = (names, from) => { const lines = wrap(names); return lines.length === 1 ? `import { ${lines[0].slice(0, -1)} } from '${from}';\n` : `import {\n${lines.map(l => `  ${l}\n`).join('')}} from '${from}';\n`; };

/** Works out the block of imports of every module (needs `info` = read(...) on each) and reports what cannot be right. */
export function importBlocks(modules, react) {
  const home = new Map(), problems = [], unexported = new Map();
  for (const m of modules) for (const n of m.info.own.keys()) { if (home.has(n)) problems.push(`${n} is declared in ${home.get(n).file} and in ${m.file}`); else home.set(n, m); }
  for (const m of modules) {
    const from = new Map(), fromReact = [];
    for (const [n, value] of m.info.wanted) {
      const h = home.get(n);
      if (h) {
        if (m.list === 'game' && h.list === 'tests') problems.push(`${m.file} uses ${n} from the tests (${h.file})`);
        if (!from.has(h)) from.set(h, []); from.get(h).push(value && h.info.own.get(n).value ? n : `type ${n}`);
        if (!h.info.own.get(n).exported) unexported.set(n, h.file);
      } else if (react.has(n)) fromReact.push(n);
    }
    const rel = h => { const r = path.posix.relative(path.posix.dirname(m.file), h.file).replace(/\.tsx?$/, ''); return r.startsWith('.') ? r : `./${r}`; };
    const named = fromReact.filter(n => n !== 'React').sort();
    let head = OPEN;
    if (fromReact.length) head += `import ${[...(fromReact.includes('React') ? ['React'] : []), ...(named.length ? [`{ ${named.map(n => (react.get(n) === 'type' ? `type ${n}` : n)).join(', ')} }`] : [])].join(', ')} from 'react';\n`;
    for (const h of modules) if (from.has(h)) head += statement(from.get(h).sort((a, b) => a.replace(/^type /, '').localeCompare(b.replace(/^type /, ''))), rel(h));
    m.newHead = head + CLOSE;
  }
  return { problems, unexported };
}
