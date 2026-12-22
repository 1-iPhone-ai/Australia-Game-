// Repair 5 in a match that began before version 11.1: its rules stay as they were (these buttons never reach the player's cash, goods or actions), but no message claims otherwise.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';

const t = await boot({ file: process.env.GAME_FILE });
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
const P = () => t.L().player, G = () => t.L().gameState;
const set = patch => t.act(l => l.dispatchPlayer({ type: 'MERGE_STATE', payload: patch }));
const show = open => t.act(l => l.updateUiState({ showInfrastructureProjectsModal: open === 'projects', showExpeditionsRelicsModal: open === 'expeditions', showRegionalContractsModal: open === 'contracts' }));
const box = title => [...document.querySelectorAll('h3,h4')].find(h => h.textContent.includes(title)).closest('.rounded-lg');
const purse = () => JSON.stringify([P().money, P().actionsUsedThisTurn, P().currentRegion, P().inventory, P().currentSupplies, P().xp]);
/** Presses a button and returns what the game said about it. */
async function press(match, scope) { const had = new Set(t.L().notifications.map(n => n.id)); await t.press(match, scope && { scope }); return t.L().notifications.filter(n => !had.has(n.id)).map(n => n.message).join(' | '); }

test('contracts, projects and expeditions of an older match', async () => {
  await t.start({ seed: 4242, experience: 'full', settings: { regionalContractsEnabled: true, stateInfrastructureEnabled: true, expeditionsRelicsEnabled: true } });
  const save = JSON.parse(JSON.stringify(t.L().buildSaveData('older match'))), stay = save.gameState.regionalContracts.eco_trail_tas;
  Object.assign(save.gameState, { rulesVersion: 1010 }); save.metadata.gameVersion = '11.0.0';
  Object.assign(stay, { status: 'active', assignedActorId: 'player' }); stay.objectives.forEach(o => { o.currentProgress = o.targetValue; o.completed = true; }); // a finished contract, ready to collect
  await t.act(l => l.applyLoadedState(t.g.validateSaveDataCore(save)), 30);
  assert.equal(G().rulesVersion, 1010);
  await set({ money: 200000, currentRegion: 'TAS', inventory: ['Seafood', 'Seafood', 'Seafood'] });
  const honest = /does not touch your cash or goods/, claims = /You (invested|paid|were paid)|\+\$\d/;
  const check = async (what, match, scope) => { const was = purse(), words = await press(match, scope); assert.equal(purse(), was, `${what}: the player is untouched, as before`); assert.doesNotMatch(words, claims, what); return words; };

  await show('projects');
  assert.match(await check('funding', 'Invest $50k'), honest);
  await show('expeditions');
  assert.match(await check('launching', 'Launch New Expedition'), honest);

  await show('contracts');
  assert.match(await check('collecting', 'Complete & Fulfill Contract', box(stay.title)), honest);
  assert.equal(G().regionalContracts.eco_trail_tas.status, 'completed', 'the contract closes without a payment, as before');

  const goods = Object.values(G().regionalContracts).find(c => c.status === 'available' && c.objectives[0].type === 'deliver_resource' && c.requirements.requiredMoney <= 1000), now = () => G().regionalContracts[goods.id];
  await set({ currentRegion: goods.objectives[0].targetRegion, inventory: Array(goods.objectives[0].targetValue).fill(goods.objectives[0].targetItem) });
  await check('signing', 'Accept Contract', box(goods.title));
  assert.equal(now().status, 'active', 'a contract can be signed, as before');
  const words = await check('delivering', 'Deliver / Progress', box(goods.title));
  assert.equal(now().objectives[0].currentProgress || 0, 0, 'and still cannot be delivered to');
  assert.ok(words, 'the player hears that nothing was delivered');
  assert.deepEqual(t.errors, []);
});
