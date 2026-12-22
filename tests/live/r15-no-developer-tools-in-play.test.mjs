// Repair 15: "Migration", "Determinism" and "Diagnostics" stood on the PLAY screen of a first match, beside version labels and internal names
// such as enemy_ai_2. PLAY must show none of them, in any experience mode; the tools themselves stay in the LAB.
//   GAME_FILE="<game .tsx>" node --test tests/live/r15-no-developer-tools-in-play.test.mjs
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';

const t = await boot({ file: process.env.GAME_FILE }); const L = t.L;
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
window.Element.prototype.scrollIntoView = () => {};

const TOOL = /migration|determinis|diagnostic|auditor|pipeline inspector|telemetry|test xp/i;
const INTERNAL = [[/\b[a-z0-9]+_[a-z0-9_]+\b/, 'an internal name'], [/\bV\d+\.\d+/, 'a version label'], [/\b[a-z]+[A-Z][a-zA-Z]+\b/, 'a name from the code'], [/\bGI\b|AssistScope|undefined|NaN|\[object/, 'a debug word']];
const mine = () => (L().gameState.currentActorId ?? 'player') === 'player' && !L().gameState.isAiThinking;
async function start(experience, mode = 'ai') {
  if (L().gameState.gameMode !== 'menu') { await t.act(l => l.handleReturnToMenu()); await t.settle(15); }
  await t.start({ seed: 4242, experience, mode }); await t.waitFor(mine); await t.settle(15);
}
/** Every piece of text on the page, closed parts included. */
function texts() {
  const out = [], walk = n => { if (n.nodeType === 3) { const s = n.data.replace(/\s+/g, ' ').trim(); if (s) out.push(s); } else if (n.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(n.tagName)) n.childNodes.forEach(walk); };
  walk(document.body); return out;
}
/** Everything PLAY holds: its closed parts, the More menu and the system breakdown are opened first. */
async function openEverything() {
  document.querySelectorAll('details').forEach(d => { d.open = true; }); await t.settle(10);
  for (const label of [/^⋯\s*More/, /Show system breakdown/]) if (t.buttons(label).length) await t.press(label);
  await t.settle(15);
}

for (const [experience, mode] of [['explorer', 'ai'], ['nation', 'ai'], ['full', 'ai'], ['explorer', 'team_human_ai_vs_ai_ai'], ['full', 'team_human_ai_vs_ai_ai']]) {
  test(`${experience}, ${mode === 'ai' ? 'one on one' : 'in teams'}: PLAY has no developer tool and no internal name`, async () => {
    await start(experience, mode);
    for (const when of ['on the first day', 'on the second day']) {
      await openEverything();
      const tools = t.buttons(/./).map(b => (b.textContent || b.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim()).filter(s => TOOL.test(s));
      assert.deepEqual(tools, [], `developer buttons ${when}`);
      assert.deepEqual(texts().flatMap(s => { const bad = INTERNAL.find(([re]) => re.test(s)); return bad ? [`${bad[1]}: ${s.slice(0, 120)}`] : []; }), [], `texts ${when}`);
      if (when === 'on the first day') { const day = L().gameState.day; t.m.flushSync(() => L().handleEndTurn({ skipConfirm: true })); assert.ok(await t.waitFor(() => L().gameState.day > day && mine(), 60000), 'the day ends'); await t.settle(15); }
    }
    assert.deepEqual(t.errors, []);
  });
}

test('the LAB still opens all three tools', async () => {
  await start('explorer');
  for (const [card, title] of [[/^Save Migration/, /Save Migration & Schema Hub/], [/^Determinism Audit/, /Determinism Verification Audit/], [/^Diagnostics Drawer/, /Diagnostics/]]) {
    await t.act(l => l.setExperienceLayer('lab'), 15); const before = { ...L().uiState };
    await t.press(card, { scope: document.querySelector('[data-testid="v9-lab"]') }); await t.settle(15);
    assert.match([...document.querySelectorAll('h1,h2,h3')].map(h => h.textContent).join(' | '), title); assert.notDeepEqual(L().uiState, before);
    await t.act(l => l.updateUiState({ showSaveMigrationModal: false, showDeterminismAuditModal: false, showAutoModeDiagnosticsDrawer: false }), 15);
  }
});

test('the career window has no test button', async () => {
  await start('full'); await t.press(/^👑 Career$/); await t.settle(10);
  assert.match(t.text(), /Career Progression & Achievements/); assert.deepEqual(t.buttons(/Test XP|Claim/).map(b => b.textContent.trim()), []);
});
