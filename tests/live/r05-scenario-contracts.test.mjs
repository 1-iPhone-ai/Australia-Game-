// Repair 5: the goods contract of the two contract scenarios is finished with the player's own goods, place, actions and cash, through the buttons.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';

const t = await boot({ file: process.env.GAME_FILE });
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
const ID = 'v93_qld_mining_export_QLD_d1'; // 5 Coal to Queensland within 7 days, $1,000 in hand to sign, pays $850
const P = () => t.L().player, contract = () => t.L().gameState.regionalContracts[ID], done = () => contract().objectives[0].currentProgress;
const coal = () => P().inventory.filter(x => x === 'Coal').length;
const said = words => t.L().notifications.some(n => words.test(n.message));
const card = () => [...document.querySelectorAll('h4')].find(h => h.textContent === contract().title).closest('.rounded-lg');
const contracts = open => t.act(l => l.updateUiState({ showRegionalContractsModal: open }));
const buy = n => t.act(l => l.buyResourceFromMarket('Coal', n, 'player', { consumeAction: true }));
const state = () => { const p = P(); return JSON.stringify([p.money, p.actionsUsedThisTurn, p.inventory, p.currentRegion, p.xp, contract().status, done()]); };
async function reload() {
  const saved = JSON.stringify(t.L().buildSaveData('contract'));
  await t.act(l => l.applyLoadedState(t.g.validateSaveDataCore(JSON.parse(saved))), 30);
}

test('Export Economy: signed, delivered in two parts with a save and a load between them, and paid once', async () => {
  await t.start({ scenario: 'v93_export_economy' });
  assert.equal(P().currentRegion, 'QLD');
  await contracts(true);
  const cash = P().money;
  await t.press('Accept Contract', { scope: card() });
  assert.deepEqual([contract().status, contract().assignedActorId, P().money, P().actionsUsedThisTurn], ['active', P().id, cash, 0], 'signing is free');
  const empty = state();
  await t.press('Deliver / Progress', { scope: card() });
  assert.equal(state(), empty, 'a delivery without goods changes nothing');

  await buy(3);
  const paidForThree = P().money, used = P().actionsUsedThisTurn;
  assert.equal(coal(), 3);
  await t.press('Deliver / Progress', { scope: card() });
  assert.deepEqual([coal(), done(), P().money, P().actionsUsedThisTurn], [0, 3, paidForThree, used + 1], 'three Coal and one action are gone, nothing is paid yet');

  await reload();
  assert.deepEqual([coal(), done(), P().money, contract().status], [0, 3, paidForThree, 'active'], 'the delivery is in the save');

  await contracts(false); await t.endDay(); await contracts(true);
  await buy(3);
  const before = P().money, usedToday = P().actionsUsedThisTurn, xp = P().xp;
  await t.press('Deliver / Progress', { scope: card() });
  assert.deepEqual([coal(), done(), contract().status], [1, 5, 'completed'], 'only the two units still owed are taken');
  assert.deepEqual([P().money, P().actionsUsedThisTurn], [before + 850, usedToday + 1], 'paid once, for one action');
  assert.ok(P().xp > xp && said(/\$850/), 'experience and a message that names the sum');

  await reload();
  assert.deepEqual([P().money, contract().status, coal()], [before + 850, 'completed', 1]);
  await contracts(false); await t.endDay();
  assert.equal(P().money, before + 850, 'and not a second time the next day');
  assert.deepEqual(t.errors, []);
});

test('Commodity Boom: the same contract from the other side of the country', async () => {
  await t.start({ scenario: 'v93_commodity_boom' });
  assert.equal(P().currentRegion, 'WA');
  await contracts(true); await t.press('Accept Contract', { scope: card() }); await contracts(false);
  assert.equal(contract().status, 'active');
  await t.act(l => l.sellResource('Iron Ore', l.gameState.resourcePrices['Iron Ore'], { confirmed: true, quantity: 8 }));
  await t.act(l => l.travelToRegion('QLD', { confirmed: true }), 40);
  assert.equal(P().currentRegion, 'QLD');
  await t.endDay();
  await buy(5);
  assert.equal(coal(), 5, 'the player can afford the goods');
  const before = P().money, used = P().actionsUsedThisTurn;
  await contracts(true); await t.press('Deliver / Progress', { scope: card() });
  assert.deepEqual([contract().status, coal(), P().money, P().actionsUsedThisTurn], ['completed', 0, before + 850, used + 1]);
  assert.deepEqual(t.errors, []);
});

test('signing asks for the cash the player really has', async () => {
  await t.start({ scenario: 'v93_commodity_boom' });
  await t.act(l => l.travelToRegion('QLD', { confirmed: true }), 40); // the fare takes the player below the $1,000 the contract asks for
  const cash = P().money;
  assert.ok(cash < 1000, `${cash}`);
  await contracts(true);
  assert.ok(t.buttons('Accept Contract', card()).every(b => b.disabled), 'the button is closed');
  await t.act(l => l.handleAcceptContract(ID)); // a press that reaches the handler all the same
  assert.deepEqual([contract().status, P().money], ['available', cash]);
  assert.ok(said(/requires \$1,000/), 'and the refusal names what is missing');
});

test('a contract the Co-Pilot signed is delivered to by the player\'s own button', async () => {
  await t.start({ scenario: 'v93_export_economy' });
  await t.act(l => { l.dispatchPlayer({ type: 'MERGE_STATE', payload: { currentRegion: 'QLD', inventory: ['Coal', 'Coal'] } }); l.dispatchGameState({ type: 'LOAD_STATE', payload: { regionalContracts: { [ID]: l.gameState.regionalContracts[ID] } } }); }); // the only contract on offer
  const step = t.g.generateCoPilotPlayerActionCandidates(t.L().coPilotRuntimeContext).candidates.find(c => c.actionType === 'accept_regional_contract');
  await t.act(l => l.executeCoPilotRecommendationAsHuman({ ...step, multiTurnPlanSequence: [step] }, { exact: true }), 40);
  assert.deepEqual([contract().status, contract().assignedActorId], ['active', 'player']);
  const cash = P().money;
  await contracts(true); await t.press('Deliver / Progress', { scope: card() });
  assert.deepEqual([contract().objectives[0].currentProgress, P().inventory.length, P().money], [2, 0, cash]);
  assert.deepEqual(t.errors, []);
});
