// Repair 14: links that did nothing. Eleven Find Anything results closed the box and left the screen as it was, 31 of the 92 settings sections were
// not scrolled to, "View Plan" and "Change Goal" did the same thing, and "Region Ledger Log" opened a page that is always empty.
//   GAME_FILE="<game .tsx>" node --test tests/live/r14-links-lead-somewhere.test.mjs
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';

const t = await boot({ file: process.env.GAME_FILE }); const L = t.L;
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
let scrolls = 0; window.Element.prototype.scrollIntoView = () => { scrolls++; };

const at = id => document.querySelector(`[data-testid="${id}"]`);
const key = (code, more = {}) => t.m.flushSync(() => window.dispatchEvent(new window.KeyboardEvent('keydown', { key: code, bubbles: true, cancelable: true, ...more })));
/** The words a player can read, without messages that pass by and without closed parts. */
function words() {
  const out = [];
  (function walk(n) {
    if (n.nodeType === 3) { const s = n.data.replace(/\s+/g, ' ').trim(); if (s) out.push(s); return; }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.tagName) || n.hidden || n.style?.display === 'none' || /^(notification-toast|v99-toast-lane)/.test(n.getAttribute('data-testid') || '')) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(n.tagName)) out.push(`[${/checkbox|radio/.test(n.type) ? n.checked : n.value}]`);
    if (n.tagName === 'DETAILS' && !n.open) { const s = n.querySelector(':scope > summary'); if (s) walk(s); return; }
    n.childNodes.forEach(walk);
  })(document.body);
  return out.join('\n');
}
let calm = '', fresh = {}, experience = '';
async function start(mode, settings = {}) {
  experience = mode; if (L().gameState.gameMode !== 'menu') { await t.act(l => l.handleReturnToMenu()); await t.settle(15); }
  await t.start({ seed: 4242, experience: mode, settings }); await t.settle(15); fresh = { ...L().uiState }; calm = words();
}
/** Back to the screen the match began with; a new match when something is left over. */
async function tidy() {
  await t.act(l => { if (l.askAI?.isOpen) l.askAI.toggleDrawer(); l.updateUiState({ ...Object.fromEntries(Object.keys(l.uiState).filter(k => !(k in fresh)).map(k => [k, false])), ...fresh, showFindAnything: false }); l.setExperienceLayer('play'); }, 6);
  if (words() !== calm) await start(experience);
}
const allEntries = () => t.g.v115IndexFor(t.g.v114IndexFor(t.g.buildV110FindIndex(), L().gameSettings), L().gameSettings);
/** Opens Find Anything with its key, types the entry's own title, presses the result and says what the player notices. */
async function choose(entry) {
  key('k', { ctrlKey: true }); const box = at('v110-find-input'); assert.ok(box, 'Ctrl+K opens the box');
  const type = value => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(box, value); t.m.flushSync(() => box.dispatchEvent(new window.Event('input', { bubbles: true }))); };
  let row = null; for (const text of [entry.title, `${entry.title} ${entry.keywords || ''}`]) { type(text); row = at(`v110-find-result-${entry.id}`); if (row) break; }
  assert.ok(row, `"${entry.title}" finds ${entry.id}`);
  if (row.getAttribute('aria-disabled') === 'true' || at(`v110-find-reason-${entry.id}`)) return 'says why';
  const from = t.messages.length; scrolls = 0;
  t.m.flushSync(() => row.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }))); await t.settle(15);
  const seen = words() !== calm ? 'changes the screen' : scrolls ? 'scrolls' : t.messages.length > from ? 'gives a message' : null;
  return seen || (/^(action:clear_notifications|shortcut:ctrl-shift-c)$/.test(entry.id) && !(L().notifications || []).length ? 'empties the message list' : null);
}
async function walk(entries) { const dead = []; for (const e of entries) { if (!await choose(e)) dead.push(e.id); await tidy(); } return dead; }

test('every result does something, or says why not, in a first match', async () => {
  await start('explorer'); const list = allEntries().filter(e => !['setting', 'section'].includes(e.kind)); assert.ok(list.length > 270, `${list.length} results`);
  assert.deepEqual(await walk(list), []);
});

test('the same for actions, screens and shortcuts in a Full match', async () => {
  await start('full'); assert.deepEqual(await walk(allEntries().filter(e => ['action', 'screen', 'shortcut'].includes(e.kind))), []);
  assert.deepEqual(t.errors, []);
});

test('every settings section and every setting is scrolled to', async () => {
  await start('full'); const lost = [], places = allEntries().filter(e => ['setting', 'section'].includes(e.kind)); assert.ok(places.length > 690, `${places.length} places`);
  for (const e of places) { const said = await choose(e) === 'says why'; for (let n = 0; n < 8 && !said && !scrolls; n++) await t.settle(10); if (!said && !scrolls) lost.push(e.id); await tidy(); }
  assert.deepEqual(lost, []);
});

test('"View Plan" and "Change Goal" open the two things they name', async () => {
  await start('explorer'); const card = () => at('v9-cohesion-play');
  await t.press(/^View Plan$/, { scope: card() }); await t.settle(20);
  assert.equal(L().experienceLayer, 'intelligence'); assert.ok(scrolls > 0, 'the plan comes into view'); const plan = words();
  assert.match(plan, /requirements completed/); assert.doesNotMatch(plan, /Clear tracked goal/);
  await tidy(); scrolls = 0; await t.press(/^Change Goal$/, { scope: card() }); await t.settle(20);
  assert.equal(L().experienceLayer, 'intelligence'); assert.ok(scrolls > 0, 'the goals come into view'); assert.match(words(), /Clear tracked goal/);
});

test('Alt+S opens the planner, as the help says', async () => {
  await start('explorer'); key('s', { altKey: true, code: 'KeyS' }); await t.settle(15); assert.notEqual(words(), calm);
});

test('the region log is offered only when there is one, and shows that region', async () => {
  const map = { uxAssistPackEnabled: true, interactiveMapEnabled: true };
  await start('full', { ...map, gameActivityLedgerEnabled: false }); await t.act(l => l.updateUiState({ selectedInteractiveRegion: 'QLD' }), 12);
  assert.match(t.text(), /Queensland/); assert.equal(t.buttons(/Region Ledger Log/).length, 0, 'nothing is recorded, so there is no log to open');
  await t.act(l => l.updateUiState({ showGameActivityLedgerDashboard: true }), 12); assert.match(at('v111-ledger-off').textContent, /Recording is off/);
  await t.press(/Start recording/, { scope: at('v111-ledger-off') }); assert.equal(L().gameSettings.gameActivityLedgerEnabled, true); assert.equal(at('v111-ledger-off'), null);
  await start('full', { ...map, gameActivityLedgerEnabled: true });
  await t.act(l => l.takeChallenge(t.challenges()[0], 100), 30); await t.act(l => l.travelToRegion('NSW'), 30); if (t.buttons(/Confirm/).length) await t.press(/Confirm/); await t.endDay();
  const recorded = L().gameState.gameActivityLedger.events, there = recorded.filter(e => /New South Wales|\bNSW\b/.test(`${e.summary} ${JSON.stringify(e.payload || {})}`));
  assert.ok(there.length > 0 && there.length < recorded.length, `${there.length} of ${recorded.length} entries are about New South Wales`);
  await t.act(l => l.updateUiState({ selectedInteractiveRegion: 'NSW' }), 12); await t.press(/Region Ledger Log/); await t.settle(12);
  const shown = [...document.querySelectorAll('div')].find(d => d.textContent.trim() === 'Filtered Events').nextElementSibling.textContent;
  assert.equal(Number(shown), there.length);
});

test('every tab of the activity ledger opens, and a profile tells what was recorded', async () => {
  await start('full', { gameActivityLedgerEnabled: true });
  const known = [...document.querySelectorAll('button')].length; assert.ok(known > 0);
  for (let day = 0; day < 3; day++) { for (let n = 0; n < 3; n++) { const game = L().kernelGame, s = game.look(), move = t.g.atlasBest(s, t.g.atlasStakes(s, null).bet); if (move) await t.act(l => { l.kernelGame.press(move); }, 12); } await t.endDay(); }
  await t.act(l => l.updateUiState({ showGameActivityLedgerDashboard: true }), 12);
  const first = t.buttons(/Activity Overview/).at(-1), bar = first.parentElement, tabs = [...bar.querySelectorAll('button')].map(b => b.textContent.trim()); assert.equal(tabs.length, 10);
  for (const tab of tabs) { [...bar.querySelectorAll('button')].find(b => b.textContent.trim() === tab).click(); await t.settle(12); assert.ok(bar.isConnected, `"${tab}" broke the page`); assert.doesNotMatch(bar.parentElement.parentElement.textContent, /NaN|undefined|\[object/, tab); }
  const events = L().gameState.gameActivityLedger.events, moves = who => events.filter(e => e.category === 'action' && e.actorId === who); [...bar.querySelectorAll('button')].find(b => /Actor Profiles/.test(b.textContent)).click(); await t.settle(12);
  const box = bar.parentElement.parentElement, who = [...box.querySelectorAll('select')].find(s => [...s.options].some(o => o.value === 'ai')); assert.deepEqual([...who.options].map(o => o.value), ['player', 'ai']);
  for (const id of ['player', 'ai']) {
    who.value = id; who.dispatchEvent(new window.Event('change', { bubbles: true })); await t.settle(12);
    const all = moves(id), worked = all.filter(e => e.payload.success !== false).length, sites = all.filter(e => e.actionType === 'challenge'), text = box.textContent; assert.ok(all.length > 0, id);
    assert.ok(text.includes(`${worked} of ${all.length}`), `${id}: ${worked} of ${all.length}`); assert.ok(text.includes(`${sites.filter(e => e.payload.success !== false).length} of ${sites.length}`), id);
    const money = all.reduce((sum, e) => sum + (e.payload.stateDelta?.numericDeltas?.moneyDelta ?? 0), 0); assert.ok(text.includes(`${money < 0 ? '−' : '+'}$${Math.abs(Math.round(money)).toLocaleString('en-AU')}`), `${id}: ${money}`);
  }
});
