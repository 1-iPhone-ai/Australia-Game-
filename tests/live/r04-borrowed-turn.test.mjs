// Repair 4: "Let Co-Pilot take this turn" borrows one turn. The control mode the player had comes back, however the turn ends.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { chooseControl } from './control.mjs';

const t = await boot({ file: process.env.GAME_FILE });
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
const mode = () => { const s = t.L().gameSettings; return { control: t.g.resolvePlayerControlMode(s, t.L().gameState), on: Boolean(s.coPilotSettings?.coPilotEnabled), authority: s.coPilotSettings?.authorityMode, rescue: Boolean(s.coPilotSettings?.automaticRescueEnabled), profile: s.smartSettingsProfile?.coPilotMode, level: s.smartSettingsProfile?.assistanceLevel }; };
const borrow = async () => { if (!t.buttons(/Let Co-Pilot take this turn|Take Over This Turn/i).length) await t.press('Change control'); await t.press(/Let Co-Pilot take this turn|Take Over This Turn/i, { ms: 1 }); };
const session = () => t.L().takeoverSession?.status;

for (const name of ['Manual', 'Advisor', 'Assistant']) test(`the turn is played and the ${name} mode comes back`, async () => {
  await t.start({ seed: 4242, experience: 'full' });
  if (name !== 'Manual') await chooseControl(t, name);
  const before = mode(), day = t.L().gameState.day;
  await borrow();
  assert.ok(await t.waitFor(() => session() && session() !== 'completed', 5000), 'the Co-Pilot took the turn');
  await t.waitFor(() => t.L().gameState.day > day && t.myTurn(), 20000); await t.settle(60);
  assert.deepEqual(mode(), before);
  await t.settle(200); assert.equal(t.L().player.actionsUsedThisTurn || 0, 0, 'the next turn is the player\'s');
  assert.deepEqual(mode(), before);
});

test('taking control back in the middle of the turn brings the mode back', async () => {
  await t.start({ seed: 4243, experience: 'full' });
  const before = mode();
  await borrow(); await t.waitFor(() => session() && !['completed', 'interrupted'].includes(session()), 5000);
  await t.act(l => l.handleTakeControl()); await t.settle(60);
  assert.deepEqual(mode(), before);
});

test('a mode the player chooses during the borrowed turn stays', async () => {
  await t.start({ seed: 4244, experience: 'full' });
  await borrow(); await t.waitFor(() => session() && !['completed', 'interrupted'].includes(session()), 5000);
  await t.act(l => l.setPlayerControlMode('advisor')); await t.settle(60);
  assert.equal(mode().control, 'advisor');
});

test('leaving the match, and saving it, during the borrowed turn keep the player\'s mode', async () => {
  await t.start({ seed: 4245, experience: 'full' });
  const before = mode();
  await borrow(); await t.waitFor(() => session() && !['completed', 'interrupted'].includes(session()), 5000);
  const save = t.L().buildSaveData('borrowed');
  assert.equal(save.gameSettings.coPilotSettings?.authorityMode, before.authority);
  assert.equal(save.gameSettings.smartSettingsProfile?.coPilotMode, before.profile);
  await t.act(l => l.handleReturnToMenu()); await t.settle(60);
  if (!t.over()) await t.start({ seed: 4246, experience: 'full', settings: { coPilotSettings: t.L().gameSettings.coPilotSettings } });
  assert.deepEqual(mode(), before);
});
