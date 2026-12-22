// Compares every action type the game sends with the types its three reducers handle.
//   node tools/check-action-types.mjs ["<game .tsx>"] [--verbose]
// Exit code 1 when a type is sent that no `case` handles, when a reducer's action parameter is not a closed union
// (then an unknown type would compile), or when that union and the `case` labels disagree.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, currentGameFile } from './current-file.mjs';

const ts = createRequire(path.join(ROOT, 'package.json'))('typescript');

/** Reducer -> the names its actions are sent through (the last word of the called expression). */
const REDUCERS = {
  gameStateReducer: ['dispatchGameState', 'setGameState', 'setGameStateOrDispatch'],
  playerReducer: ['dispatchPlayer'],
  reduceGameAction: [],
};

export function checkActionTypes(file) {
  const sf = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);
  const lineOf = n => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
  const aliases = new Map(sf.statements.filter(ts.isTypeAliasDeclaration).map(s => [s.name.text, s.type]));
  const interfaces = new Map(sf.statements.filter(ts.isInterfaceDeclaration).map(s => [s.name.text, s]));
  const name = p => (p?.name ? p.name.getText(sf).replace(/['"]/g, '') : '');
  const strip = e => { while (e && (ts.isAsExpression(e) || ts.isParenthesizedExpression(e) || ts.isSatisfiesExpression?.(e) || ts.isNonNullExpression(e))) e = e.expression; return e; };

  /** The string literals a type allows, or null when it is open (any, string, a type this script cannot follow). */
  const literalsOfType = (t, seen = new Set()) => {
    if (!t) return null;
    if (ts.isParenthesizedTypeNode(t)) return literalsOfType(t.type, seen);
    if (ts.isLiteralTypeNode(t) && ts.isStringLiteral(t.literal)) return [t.literal.text];
    if (ts.isUnionTypeNode(t)) { const parts = t.types.map(x => literalsOfType(x, seen)); return parts.some(p => !p) ? null : parts.flat(); }
    if (ts.isTypeReferenceNode(t) && !seen.has(t.typeName.getText(sf))) return literalsOfType(aliases.get(t.typeName.getText(sf)), new Set([...seen, t.typeName.getText(sf)]));
    return null;
  };
  /** The action types a parameter type allows: `{ type: Union }`, an interface with `type: Union`, or `{ [K in Union]: ... }[Union]`. */
  const actionTypesOf = t => {
    if (!t) return null;
    if (ts.isTypeReferenceNode(t)) { const n = t.typeName.getText(sf), i = interfaces.get(n); return i ? literalsOfType(i.members.find(m => name(m) === 'type')?.type) : aliases.has(n) ? actionTypesOf(aliases.get(n)) : null; }
    if (ts.isTypeLiteralNode(t)) return literalsOfType(t.members.find(m => name(m) === 'type')?.type);
    if (ts.isIndexedAccessTypeNode(t)) return literalsOfType(t.indexType);
    if (ts.isUnionTypeNode(t)) { const parts = t.types.map(actionTypesOf); return parts.some(p => !p) ? null : parts.flat(); }
    return null;
  };

  /** What the `type` of a sent action can be: strings, plus null for each value only the compiler can follow. */
  const typeValues = (e, depth = 0) => {
    e = strip(e);
    if (!e || depth > 4) return [null];
    if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) return [e.text];
    if (ts.isConditionalExpression(e)) return [...typeValues(e.whenTrue, depth), ...typeValues(e.whenFalse, depth)];
    const from = ts.isIdentifier(e) ? declared(e) : null;
    return from ? typeValues(from, depth + 1) : [null];
  };
  const actionValues = (e, depth = 0) => {
    e = strip(e);
    if (!e || depth > 4) return [null];
    if (ts.isObjectLiteralExpression(e)) {
      const p = e.properties.find(x => name(x) === 'type');
      return p && ts.isPropertyAssignment(p) ? typeValues(p.initializer, depth) : p ? typeValues(p.name, depth) : [null];
    }
    if (ts.isConditionalExpression(e)) return [...actionValues(e.whenTrue, depth), ...actionValues(e.whenFalse, depth)];
    const from = ts.isIdentifier(e) ? declared(e) : null;
    return from ? actionValues(from, depth + 1) : [null];
  };
  /** The initializer of the nearest `const` with this name, looking outwards from the use. */
  function declared(id) {
    for (let scope = id.parent; scope; scope = scope.parent) {
      const list = ts.isBlock(scope) || ts.isSourceFile(scope) || ts.isCaseClause(scope) || ts.isDefaultClause(scope) ? scope.statements : null;
      for (const s of list || []) if (ts.isVariableStatement(s) && s.declarationList.flags & ts.NodeFlags.Const) for (const d of s.declarationList.declarations) if (ts.isIdentifier(d.name) && d.name.text === id.text) return d.initializer || null;
      if (scope.parameters?.some(p => ts.isIdentifier(p.name) && p.name.text === id.text)) return null;
    }
    return null;
  }

  const out = {};
  for (const reducer of Object.keys(REDUCERS)) {
    const fn = sf.statements.find(s => ts.isFunctionDeclaration(s) && s.name?.text === reducer);
    if (!fn) { out[reducer] = { missing: true }; continue; }
    const switches = []; (function find(n) { if (ts.isSwitchStatement(n)) switches.push(n); ts.forEachChild(n, find); })(fn);
    const main = switches.sort((a, b) => (b.end - b.pos) - (a.end - a.pos))[0];
    const cases = new Set(main.caseBlock.clauses.filter(ts.isCaseClause).map(c => c.expression).filter(ts.isStringLiteral).map(e => e.text));
    out[reducer] = { cases, union: actionTypesOf(fn.parameters[1]?.type), sent: new Map(), unresolved: [] };
  }
  const where = n => { for (let p = n.parent; p; p = p.parent) { if (ts.isFunctionDeclaration(p) && p.name) return p.name.text; if (ts.isVariableDeclaration(p) && p.initializer && (ts.isArrowFunction(p.initializer) || ts.isFunctionExpression(p.initializer) || ts.isCallExpression(p.initializer))) return p.name.getText(sf).slice(0, 40); } return ''; };
  (function visit(n) {
    if (ts.isCallExpression(n)) {
      const callee = ts.isIdentifier(n.expression) ? n.expression.text : ts.isPropertyAccessExpression(n.expression) ? n.expression.name.text : '';
      for (const [reducer, senders] of Object.entries(REDUCERS)) {
        const arg = callee === reducer ? n.arguments[1] : senders.includes(callee) ? n.arguments[0] : null;
        if (!arg || out[reducer].missing) continue;
        if (callee === 'setGameState' && !ts.isObjectLiteralExpression(strip(arg))) continue; // hands over a whole state, not an action
        const at = `${lineOf(n)} ${where(n)}`.trim();
        for (const type of actionValues(arg)) if (type === null) out[reducer].unresolved.push(at); else out[reducer].sent.set(type, [...(out[reducer].sent.get(type) || []), at]);
      }
    }
    ts.forEachChild(n, visit);
  })(sf);

  const problems = [];
  for (const [reducer, r] of Object.entries(out)) {
    if (r.missing) { problems.push(`${reducer}: not found`); continue; }
    r.unhandled = [...r.sent].filter(([type]) => !r.cases.has(type));
    for (const [type, at] of r.unhandled) problems.push(`${reducer} ignores ${type}, sent from line ${at.join(', ')}`);
    if (!r.union) problems.push(`${reducer}: its action parameter is not a closed union, so an unknown type compiles`);
    else {
      const union = new Set(r.union);
      for (const type of union) if (!r.cases.has(type)) problems.push(`${reducer}: its union allows ${type}, no case handles it`);
      for (const type of r.cases) if (!union.has(type)) problems.push(`${reducer}: it handles ${type}, its union does not list it`);
    }
  }
  return { reducers: out, problems };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), given = args.find(a => !a.startsWith('--'));
  const file = given ? path.resolve(given) : currentGameFile(), { reducers, problems } = checkActionTypes(file);
  console.log(path.basename(file));
  for (const [reducer, r] of Object.entries(reducers)) if (!r.missing) {
    console.log(`  ${reducer}: ${r.cases.size} types handled, ${r.sent.size} sent by name, ${r.unhandled.length} of them ignored, ${r.unresolved.length} sends through a variable (the compiler checks those)`);
    if (args.includes('--verbose')) {
      console.log(`    handled and never sent by name: ${[...r.cases].filter(t => !r.sent.has(t)).join(', ') || 'none'}`);
      console.log(`    through a variable: ${r.unresolved.join('; ') || 'none'}`);
    }
  }
  for (const p of problems) console.log(`  MISMATCH ${p}`);
  console.log(problems.length ? `${problems.length} mismatches` : 'every type sent is handled, and an unknown type does not compile');
  process.exit(problems.length ? 1 : 0);
}
