// One thing at a time plays for the player, and on the map that is the mandate: the rescue of the older Co-Pilot, the automation rules and
// Auto Mode of the older play page rest there. What the player had limited there is where the first hand-over begins.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
process.env.LIVE_EXTRA = 'setHumanAutomations';
const { boot } = await import('../../tools/live/boot.mjs'), { agree, atlas, click, matchNow, startOnAtlas, tidy, toMenu } = await import('./atlas.mjs');

const t = await boot({ clock: 'virtual' }), g = t.g;
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
const at = selector => document.querySelector(selector), mine = () => t.L().kernelGame.past().moves.filter(m => m.out.seat === 0), session = () => t.L().takeoverSession?.status ?? null, running = () => session() !== null && !['completed', 'interrupted', 'terminated', 'failed', 'disabled'].includes(session());
const judged = () => Object.keys(t.L().gameState.autoModeRuntime?.boundaryLastEvaluatedKey ?? {}).length; // which turns Auto Mode has looked at
const rule = () => ({ ...g.instantiateHumanAutomationTemplate('daily_challenge_routine', 1), enabled: true, authorityMode: 'silent_autorun' });
const older = change => ({ ...g.createDefaultCoPilotSettings(), ...change });
const begin = async (map, settings = {}) => {
  await toMenu(t); const match = { mode: 'ai', seed: 78, difficulty: 'medium' }, all = { rivalTurnPace: 'instant', contestedRules: false, ...settings };
  if (map) await startOnAtlas(t, { who: 0, ...match, settings: all }); else { await t.act(l => l.updateUiState({ selectedCharacter: 0 })); await t.start({ ...match, settings: { ...all, atlasPlayScreen: false } }); }
  await agree(t);
};
/** Everything that acts by itself is switched on, a day passes, and then the cash is gone. */
const unattended = async map => {
  await begin(map, { humanAutomationEnabled: true, autoModeSettings: { ...t.L().gameSettings.autoModeSettings, autoModeEnabled: true } });
  await t.act(l => l.setHumanAutomations([rule()]), 30); assert.ok(await t.endDay()); await agree(t); await t.settle(60);
  const seen = { day: t.L().gameState.day, moves: mine().filter(m => m.day === 2).map(m => m.out.move.t), judged: judged() }, count = mine().length;
  await t.act(l => { l.setGameSettings(was => ({ ...was, coPilotSettings: older({ coPilotEnabled: true, authorityMode: 'automatic_rescue', automaticRescueEnabled: true }) })); l.dispatchPlayer({ type: 'MERGE_STATE', payload: { money: 0 } }); }, 30);
  await t.settle(200); seen.rescue = mine().slice(count).map(m => m.out.move.t); return seen;
};

test('what acts by itself on the older play page still does', async () => {
  const seen = await unattended(false); assert.equal(seen.day, 2); assert.deepEqual(seen.moves, ['challenge'], 'the rule of the player took a site'); assert.ok(seen.judged > 0, 'Auto Mode looked at the day'); assert.equal(seen.rescue[0], 'work', 'the rescue came, for wages first');
});

test('on the map none of it does, and the window says so', async () => {
  const seen = await unattended(true); assert.equal(seen.day, 2); assert.deepEqual(seen.moves, []); assert.equal(seen.judged, 0); assert.deepEqual(seen.rescue, []); assert.equal(session(), null);
  const before = matchNow(t); assert.ok(at('.atlas-dock [data-move="end-day"]'), 'the day is the player\'s');
  await click(t, at('.atlas-strip .atlas-menu'), 20); await click(t, at('.atlas-menu-card [data-move="menu:copilot"]'), 20); await t.waitFor(() => at('.atlas-window') !== null, 2000);
  assert.match(tidy(at('.atlas-window').textContent), /The automation you set up on the older play page rests here\. On the map nothing plays for you except what you hand over in this window\./); assert.deepEqual(matchNow(t), before, 'looking changes nothing');
  await t.act(l => l.updateUiState({ showCoPilotModal: false }), 30); await t.act(l => { l.setHumanAutomations([]); l.setGameSettings(was => ({ ...was, humanAutomationEnabled: false, autoModeSettings: { ...was.autoModeSettings, autoModeEnabled: false }, coPilotSettings: older({}) })); }, 30);
  await t.act(l => l.updateUiState({ showCoPilotModal: true }), 30); await t.waitFor(() => at('.atlas-window') !== null, 2000); assert.doesNotMatch(tidy(at('.atlas-window').textContent), /older play page/, 'with nothing switched on there is nothing to say'); await t.act(l => l.updateUiState({ showCoPilotModal: false }), 30);
});

test('a Co-Pilot started on the older page gives the match back when the map opens', async () => {
  await begin(false); await t.act(l => l.requestCoPilotStart('autonomous'), 1); assert.ok(await t.waitFor(running, 5000), 'it plays');
  await t.act(l => l.setGameSettings(was => ({ ...was, atlasPlayScreen: true })), 30); assert.ok(await t.waitFor(() => at('.atlas-frame') !== null, 3000)); await t.waitFor(() => !running(), 2000); assert.equal(running(), false); await t.waitFor(() => t.myTurn() || t.over(), 20000);
  const count = mine().length; assert.ok(at('.atlas-dock [data-move="end-day"]'), 'the day is the player\'s'); await t.settle(120); assert.equal(mine().length, count, 'nothing moves by itself');
});

test('the older limits are where the first hand-over begins, and what the player hands over afterwards replaces them', async () => {
  const caps = { ...g.createDefaultCoPilotSettings().spendingCaps, minimumCashReserve: 800, maximumSpendPerAction: 450 }, limits = older({ spendingCaps: caps, limitByPlayerDaysEnabled: true, playerDayLimitCount: 4 }), draft = () => t.L().atlasDesk.read().draft;
  g.knownForget(); await begin(true, { coPilotSettings: limits }); assert.deepEqual([draft().days, draft().keep, draft().stake, draft().extra, draft().chance], [3, 800, 450, g.PILOT_DRAFT.extra, g.PILOT_DRAFT.chance]);
  await click(t, document.querySelectorAll('.atlas-tabs [role=tab]')[1], 20); await click(t, [...document.querySelectorAll('.atlas-questions button')].find(b => tidy(b.textContent) === 'Play for me'), 20);
  const chosen = label => tidy([...document.querySelectorAll('.atlas-answer [role=group]')].find(x => x.getAttribute('aria-label') === label)?.querySelector('[aria-pressed=true]')?.textContent), words = tidy(at('.atlas-answer').textContent);
  assert.equal(chosen('Play for'), '3 days'); assert.equal(chosen('Stake at most'), '$350', 'the largest button inside the older limit'); assert.match(words, /\$800/, 'the cash that stays is named');
  await t.act(l => l.atlasDesk.agree({ days: 2, keep: 300 }), 20); await click(t, at('[data-move="pilot:go"]'), 0); await t.waitFor(() => mine().length > 0 || t.L().atlasDesk.pilot.run === null, 5000); if (t.L().atlasDesk.pilot.run) await click(t, at('.atlas-dock [data-move="take-over"]'), 30);
  await begin(true, { coPilotSettings: limits }); assert.deepEqual([draft().days, draft().keep, draft().stake], [2, null, null], 'the player\'s own answers of last time: how long, but no sums'); assert.ok(atlas.moves().length > 0); assert.deepEqual(t.errors, []);
});
