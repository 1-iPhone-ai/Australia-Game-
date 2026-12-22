// Unknown action types: the game sent 18 kinds of action that no reducer handled, so buttons in the Guardian Center, the Command Center and the
// Co-Pilot window answered a press with nothing, and the team AI paid an action for moves that did not happen. Now a type that no reducer
// handles is a compile error, and every control changes what it shows.
//   GAME_FILE="<game .tsx>" node --test tests/live/r16-action-types.test.mjs
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { checkActionTypes } from '../../tools/check-action-types.mjs';
import { currentGameFile } from '../../tools/current-file.mjs';
import { boot } from '../../tools/live/boot.mjs';

const ts = createRequire(import.meta.url)('typescript');
const FILE = process.env.GAME_FILE || currentGameFile();
const t = await boot({ file: FILE }); const L = t.L;
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

test('every type that is sent is handled', () => assert.deepEqual(checkActionTypes(FILE).problems, []));

test('an unknown type does not compile, for each of the three reducers', () => {
  const source = readFileSync(FILE, 'utf8'), sf = ts.createSourceFile('game.tsx', source, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);
  const types = new Map(sf.statements.filter(s => ts.isTypeAliasDeclaration(s) || ts.isInterfaceDeclaration(s)).map(s => [s.name.text, s.getText(sf).replace(/^export /, '')]));
  for (const [reducer, known] of [['gameStateReducer', `{ type: 'UPDATE_GAME_STATE', payload: {} }`], ['playerReducer', `{ type: 'UPDATE_MONEY', payload: 1 }`], ['reduceGameAction', `{ type: 'travel', actorId: 'player' }`]]) {
    const parameter = sf.statements.find(s => ts.isFunctionDeclaration(s) && s.name?.text === reducer).parameters[1].type.getText(sf);
    const needed = new Map(); (function need(text) { for (const n of text.match(/\b[A-Z]\w+\b/g) || []) if (types.has(n) && !needed.has(n)) { needed.set(n, types.get(n)); need(types.get(n)); } })(parameter);
    const program = `${[...needed.values()].join('\n')}\ndeclare function send(action: ${parameter}): void;\nsend(${known});\nsend(${known.replace(/type: '\w+'/, "type: 'NOT_A_TYPE'")});\nexport {};\n`;
    const host = ts.createCompilerHost({}), read = host.getSourceFile.bind(host);
    host.getSourceFile = (name, ...rest) => name === 'send.ts' ? ts.createSourceFile(name, program, ts.ScriptTarget.ES2022, true) : read(name, ...rest);
    const p = ts.createProgram(['send.ts'], { strict: true, noEmit: true, skipLibCheck: true, target: ts.ScriptTarget.ES2022, types: [] }, host), last = program.split('\n').findIndex(l => l.includes('NOT_A_TYPE'));
    const errors = p.getSemanticDiagnostics(p.getSourceFile('send.ts')).filter(d => d.file.text.slice(0, d.start).split('\n').length - 1 >= last - 1);
    assert.deepEqual(errors.map(d => d.file.text.slice(0, d.start).split('\n').length - 1), [last], `${reducer}: only the unknown type is refused`);
  }
});

test('the Guardian Center takes back overrides and feedback', async () => {
  await t.start({ seed: 4242, experience: 'full' }); await t.settle(12);
  const override = n => ({ id: `ov_${n}`, riskCategory: 'economic', actionType: `travel_${n}`, scope: 'match', turnCreated: 1 });
  await t.act(l => l.dispatchGameState({ type: 'UPDATE_GAME_STATE', payload: { activeSessionOverrides: [1, 2, 3].map(override), guardianFalsePositiveFeedbackLogs: [{ feedbackId: 'fp_1', category: 'economic', actionType: 'travel', turn: 1 }] } }), 10);
  await t.act(l => l.updateUiState({ showGuardianAiCenter: true }), 15);
  await t.press(/^Session Overrides \(3\)$|^Overrides \(3\)$/); await t.press(/^Revoke$/);
  assert.deepEqual(L().gameState.activeSessionOverrides.map(o => o.id), ['ov_2', 'ov_3']);
  await t.press(/^Clear All Overrides$/); assert.equal(L().gameState.activeSessionOverrides.length, 0);
  await t.press(/Audit|False/, { nth: 0 }); await t.press(/^Reset All Sensitivity$/); assert.equal(L().gameState.guardianFalsePositiveFeedbackLogs.length, 0);
  await t.act(l => l.updateUiState({ showGuardianAiCenter: false }), 10);
});

test('the Command Center changes the settings it shows', async () => {
  await t.act(l => l.handleReturnToMenu(), 15); await t.start({ seed: 4242, experience: 'full', settings: { aiCommandCenterUiEnabled: true } }); await t.settle(12);
  t.m.flushSync(() => window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'c', code: 'KeyC', altKey: true, bubbles: true, cancelable: true }))); await t.settle(20);
  await t.press(/Detailed/); await t.press(/⚙️\s*Settings/, { scope: [...document.querySelectorAll('[role="dialog"]')].at(-1) }); await t.settle(10);
  const row = name => [...document.querySelectorAll('div')].filter(d => d.textContent.startsWith(name) && d.querySelector('input,select')).at(-1);
  const select = row('Default View Mode').querySelector('select'); Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set.call(select, 'developer');
  t.m.flushSync(() => select.dispatchEvent(new window.Event('change', { bubbles: true }))); await t.settle(10);
  assert.equal(L().gameSettings.commandCenterSettings.defaultViewMode, 'developer');
  t.m.flushSync(() => row('Enable Command Center').querySelector('input').click()); await t.settle(10);
  assert.equal(L().gameSettings.aiCommandCenterUiEnabled, false, 'its on/off box is the switch in Settings');
});

test('the team AI does not pay an action for a move that does nothing', async () => {
  await t.act(l => l.handleReturnToMenu(), 15); await t.start({ seed: 4242, experience: 'full', mode: 'team_human_ai_vs_ai_ai' }); await t.settle(12);
  const before = JSON.stringify([L().gameState.activeExpeditions, L().actorsById.ally_ai.money, L().actorsById.ally_ai.actionsUsedThisTurn]);
  for (const action of [{ type: 'launch_expedition', data: { templateId: 'outback_survey', region: 'NT' } }, { type: 'buy_supplies', data: { expeditionId: 'x' } }, { type: 'start_narrative_story_leg', data: {} }]) {
    let done; await t.act(l => { done = l.executeTeamAiAction('ally_ai', { description: action.type, score: 1, ...action }); }, 12);
    assert.ok(!(await done), `${action.type} is reported as not done`);
  }
  assert.equal(JSON.stringify([L().gameState.activeExpeditions, L().actorsById.ally_ai.money, L().actorsById.ally_ai.actionsUsedThisTurn]), before);
});
