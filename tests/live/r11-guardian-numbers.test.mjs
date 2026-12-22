// Row 11: with Guardian switched on, "3 unused Action Points" stood beside End Turn all day, also with all three used. The 3 was made up, and so were
// a $300 fare, a $100 daily upkeep and "no contracts". Guardian may only speak about ending the turn when the player ends it, with the real numbers.
//   GAME_FILE="<game .tsx>" node --test tests/live/r11-guardian-numbers.test.mjs
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
process.env.LIVE_EXTRA = 'updateActorState';
const { boot } = await import('../../tools/live/boot.mjs');
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const t = await boot({ file: process.env.GAME_FILE }), g = t.g;
const left = () => g.getRemainingActionPoints(t.L().player, t.L().gameSettings);
/** Everything Guardian says on the screen, with its Details open. */
const says = async () => {
  for (const b of t.buttons(/^Details$/)) { t.m.flushSync(() => b.click()); }
  await t.settle(10);
  return [...document.querySelectorAll('div.backdrop-blur-xs')].filter(d => /🛡️/.test(d.textContent)).map(d => d.textContent.replace(/\s+/g, ' ').trim());
};
const question = () => (document.querySelector('[role="alertdialog"]')?.textContent || '').replace(/\s+/g, ' ');
const pressEndTurn = () => t.press(/^⏭ End Turn/, { ms: 20 });
async function match({ settings = {}, experience = 'explorer', player = {}, state = {} } = {}) {
  if (!t.over()) await t.act(l => l.handleReturnToMenu());
  await t.start({ seed: 4242, experience, settings: { guardianAiSettings: { ...g.createDefaultGuardianAiSettings(), enabled: true }, actionLimitsEnabled: true, ...settings } });
  await t.act(l => { l.updateActorState('player', p => ({ ...p, money: 8000, ...player })); l.dispatchGameState({ type: 'LOAD_STATE', payload: state }); }, 40);
}

test('all three actions used with the real buttons: Guardian does not claim that any are left', async () => {
  await match();
  for (let n = 0; n < 9 && left() > 0; n++) await t.press(/^Do It$/); // a sale on the way uses no action
  assert.equal(left(), 0);
  assert.deepEqual((await says()).filter(s => /Unspent|unused/.test(s)), []);
  const day = t.L().gameState.day;
  await pressEndTurn(); assert.equal(question(), '', 'nothing is left, so nothing is asked');
  assert.ok(await t.waitFor(() => t.L().gameState.day > day), 'the day ends');
});

test('the warning comes when the player ends the turn, with the number that is really left, and goes when the turn goes on', async () => {
  await match();
  assert.deepEqual(await says(), [], 'the turn has only begun: nobody is ending it');
  await t.press(/^Do It$/); assert.equal(left(), 2);
  assert.deepEqual(await says(), []);
  await pressEndTurn();
  assert.match(question(), /You still have 2 actions left this turn/);
  const warned = await says(); assert.equal(warned.length, 1); assert.match(warned[0], /Ending turn with 2 unused Action Points.*Unspent AP: 2$/);
  assert.ok(question().includes(warned[0]), 'and it stands in the question, not behind it');
  await t.press(/^Cancel$/); assert.deepEqual(await says(), []); assert.equal(left(), 2);
  const day = t.L().gameState.day;
  await pressEndTurn(); await t.press(/^End Turn$/, { scope: document.querySelector('[role="alertdialog"]') });
  assert.ok(await t.waitFor(() => t.L().gameState.day > day), 'and "End Turn" still ends it');
  assert.deepEqual(t.errors, []);
});

test('no action limit: there is no number of unused actions to warn about', async () => {
  await match({ settings: { actionLimitsEnabled: false }, player: { money: 30, inventory: ['Coral', 'Coral'] } });
  assert.equal(left(), Infinity); assert.deepEqual(await says(), []);
  await pressEndTurn(); assert.match(question(), /End turn with a forced sale/);
  assert.deepEqual(await says(), []); assert.ok(!/Infinity|unused/.test(question()), question());
  await t.press(/^Cancel$/);
});

test('nearly broke and nobody travels: no warning about a trip with a made-up price', async () => {
  await match({ player: { money: 120 } });
  assert.deepEqual((await says()).filter(s => /[Tt]ravel/.test(s)), []);
});

test('a contract that ends tonight is named while something can still be done about it, and it does end', async () => {
  const id = 'ag_logistics_nsw';
  await match({ experience: 'full' });
  const contract = t.L().gameState.regionalContracts[id];
  const accepted = turnsRemaining => ({ turnCounter: t.L().gameState.turnCounter + 2, regionalContracts: { ...t.L().gameState.regionalContracts, [id]: { ...contract, status: 'active', assignedActorId: 'player', turnsRemaining } } });
  await t.act(l => l.dispatchGameState({ type: 'LOAD_STATE', payload: accepted(4) }), 40);
  await pressEndTurn(); assert.ok(!(await says()).some(s => s.includes(contract.title)), 'four days left: no alarm'); await t.press(/^Cancel$/);
  await t.act(l => l.dispatchGameState({ type: 'LOAD_STATE', payload: accepted(1) }), 40);
  await pressEndTurn();
  const warned = await says(); assert.match(warned[0] || '', new RegExp(`Ending turn while contract '${contract.title}' expires.*Turns remaining: 1Available AP: 3`));
  assert.ok(!/fine/.test(warned.join(' ')), 'and no fine is announced, because the game charges none');
  const cash = t.L().player.money, day = t.L().gameState.day;
  await t.press(/^End Turn$/, { scope: document.querySelector('[role="alertdialog"]') });
  assert.ok(await t.waitFor(() => t.L().gameState.day > day)); await t.settle(30);
  assert.equal(t.L().gameState.regionalContracts[id].status, 'expired'); assert.equal(t.L().player.money, cash, 'indeed no fine');
});

test('the Co-Pilot\'s last action is known as the last one; a match from before 11.1 is judged as it was', async () => {
  const guardianAiSettings = { ...g.createDefaultGuardianAiSettings(), enabled: true, protectionLevel: 'strategic_caution' };
  await match({ settings: { guardianAiSettings } });
  const pilot = { ...g.createDefaultCoPilotSettings(), coPilotEnabled: true, authorityMode: 'full_co_pilot' };
  const judge = async (used, older) => {
    await t.act(l => { l.updateActorState('player', p => ({ ...p, actionsUsedThisTurn: used })); if (older) l.dispatchGameState({ type: 'LOAD_STATE', payload: { rulesVersion: 1010 } }); });
    const l = t.L(); g.GUARDIAN_EVALUATION_CACHE.clear();
    return g.validateCoPilotActionPermissions(pilot, { type: 'travel', actorId: 'player', data: { targetRegion: 'NSW', cost: 220 }, cost: 220 }, { ...l.gameState, player: l.player, gameSettings: l.gameSettings });
  };
  assert.equal((await judge(0)).allowed, true, 'three actions left');
  const last = await judge(2); assert.equal(last.allowed, false, 'the last action: this protection level wants to be asked'); assert.equal(last.code, 'GUARDIAN_CONFIRMATION_REQUIRED');
  assert.equal((await judge(2, true)).allowed, true, 'an older match keeps its rules');
});
