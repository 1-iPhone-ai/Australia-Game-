// Repair 5: projects, expeditions, relics and stay-put contracts act for the real player: his cash, his actions, his place. A press that cannot work costs nothing.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';

const t = await boot({ file: process.env.GAME_FILE });
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
const settings = { regionalContractsEnabled: true, stateInfrastructureEnabled: true, expeditionsRelicsEnabled: true, regionalStandingEnabled: true };
/** The Tasmanian stay-put contract asks for $10,000 in hand and a standing of 15 there. */
const qualify = region => t.act(l => { l.dispatchPlayer({ type: 'MERGE_STATE', payload: { currentRegion: region, money: 12000 } }); l.dispatchGameState({ type: 'LOAD_STATE', payload: { standingPerActor: { ...l.gameState.standingPerActor, [l.player.id]: { ...l.gameState.standingPerActor?.[l.player.id], TAS: 20 } } } }); });
const P = () => t.L().player, G = () => t.L().gameState;
const set = patch => t.act(l => l.dispatchPlayer({ type: 'MERGE_STATE', payload: patch }));
const show = open => t.act(l => l.updateUiState({ showInfrastructureProjectsModal: open === 'projects', showExpeditionsRelicsModal: open === 'expeditions', showRegionalContractsModal: open === 'contracts' }));
const said = words => t.L().notifications.some(n => words.test(n.message));
const purse = () => [P().money, P().actionsUsedThisTurn, P().currentRegion, P().inventory.length];
const box = title => [...document.querySelectorAll('h3,h4')].find(h => h.textContent.includes(title)).closest('.rounded-lg');

test('funding a project takes the real cash, never more than the project needs, once per press', async () => {
  await t.start({ seed: 4242, experience: 'full', settings });
  await show('projects');
  const first = Object.values(G().infrastructureProjects).find(q => q.status === 'unlocked'), put = () => G().infrastructureProjects[first.id];
  const poor = purse(); // a new match starts with $1,000
  await t.press('Invest $50k');
  assert.deepEqual([purse(), Number(put().totalInvestedMoney || 0)], [poor, 0], 'a press the player cannot pay changes nothing');
  assert.ok(said(/\$50,000.*\$1,000/), 'and says what it takes and what there is');

  await set({ money: 400000 });
  await t.press('Invest $50k');
  assert.deepEqual([P().money, P().actionsUsedThisTurn, put().totalInvestedMoney], [350000, 1, 50000]);
  const need = put().totalCost - 50000;
  assert.ok(need < 250000);
  await t.press('Invest $250k');
  assert.deepEqual([P().money, P().actionsUsedThisTurn, put().totalInvestedMoney, put().status], [350000 - need, 2, first.totalCost, 'active']);

  const second = Object.values(G().infrastructureProjects).find(q => q.status === 'unlocked');
  await set({ money: 60000 });
  await t.act(l => { l.handleFundInfrastructure(second.id, 40000); l.handleFundInfrastructure(second.id, 40000); });
  assert.deepEqual([P().money, P().actionsUsedThisTurn, G().infrastructureProjects[second.id].totalInvestedMoney], [20000, 3, 40000], 'two presses in one instant are charged once');
  assert.deepEqual(t.errors, []);
});

test('without actions left the button asks for the fee first, and fee and price are both paid', async () => {
  await t.start({ seed: 4243, experience: 'full', settings });
  await show('projects');
  const q = Object.values(G().infrastructureProjects).find(x => x.status === 'unlocked'), put = () => Number(G().infrastructureProjects[q.id].totalInvestedMoney || 0);
  const all = t.L().gameSettings.playerActionsPerDay;
  await set({ money: 50100, actionsUsedThisTurn: all });
  await t.press('Invest $50k');
  assert.deepEqual([P().money, put(), t.buttons('Pay & Continue').length], [50100, 0, 0], 'the fee is not taken when the investment behind it cannot be paid');
  await set({ money: 60000 });
  await t.press('Invest $50k');
  assert.deepEqual([P().money, put()], [60000, 0], 'nothing happens before the player agrees');
  await t.press('Pay & Continue');
  const fee = 60000 - 50000 - P().money;
  assert.ok(fee > 0 && fee <= 2000 && said(new RegExp(`\\$${fee}`)), `the fee is $${fee}`);
  assert.deepEqual([put(), P().actionsUsedThisTurn], [50000, all + 1]);
  assert.deepEqual(t.errors, []);
});

test('an expedition is paid for by the player, uses his supplies and brings its money home to him', async () => {
  await t.start({ seed: 4242, experience: 'full', settings });
  await show('expeditions');
  const poor = purse();
  if (t.buttons('Launch New Expedition').some(b => !b.disabled)) await t.press('Launch New Expedition');
  assert.deepEqual([purse(), Object.keys(G().activeExpeditions || {}).length], [poor, 0], '$1,000 does not pay for an expedition');

  await set({ money: 20000 });
  await t.press('Launch New Expedition');
  const team = () => Object.values(G().activeExpeditions).find(e => e.actorId === P().id);
  assert.deepEqual([P().money, P().actionsUsedThisTurn, team().status], [20000 - 9500, 1, 'preparing']); // the window's first site, Coral Sea, costs $9,500
  const supplies = P().currentSupplies, region = P().currentRegion;
  for (let k = 0; k < 4 && ['preparing', 'in_transit', 'exploring'].includes(team().status); k++) { await set({ actionsUsedThisTurn: 0 }); await t.press('Advance / Resolve'); assert.equal(P().actionsUsedThisTurn, 1); }
  assert.ok(P().currentSupplies < supplies, 'supplies were used');
  assert.equal(P().currentRegion, region);
  assert.equal(P().money, 10500 + (team().status === 'completed' ? team().collectedMoney : 0), `${team().status}: the cash is what the expedition found`);
  const over = purse();
  await t.act(l => l.handleResolveExpeditionNode(team().id));
  assert.deepEqual(purse(), over, 'a finished expedition pays once');

  const relic = t.g.PRESET_RELIC_ITEMS[0];
  await t.act(l => l.dispatchGameState({ type: 'LOAD_STATE', payload: { relicInventoryByActor: { [P().id]: [relic] } } }));
  const cash = P().money;
  await t.press(/^Equip/);
  assert.ok(Object.values(G().equippedRelicsByActor[P().id]).some(r => r?.id === relic.id));
  assert.equal(P().money, cash);
  assert.deepEqual(t.errors, []);
});

test('a decision on an expedition costs the real player what it says', async () => {
  await t.start({ seed: 4244, experience: 'full', settings });
  const L = t.L(), r = t.g.reduceGameAction({ gameState: L.gameState, player: L.player, actorsById: { player: L.player }, gameSettings: L.gameSettings }, { type: 'start_narrative_story_leg', actorId: 'player', parameters: {} }, { active: true, operation: 'story', actorId: 'player' });
  await t.act(l => l.dispatchGameState({ type: 'LOAD_STATE', payload: { activeExpeditions: r.nextState.activeExpeditions } }));
  await show('expeditions');
  const option = 'Full Throttle Through the Gale'; // costs $2,000 and 15 supplies
  await set({ money: 1500, currentSupplies: 100 });
  assert.ok(t.buttons(option).every(b => b.disabled), 'not open to a player with $1,500');
  await set({ money: 5000 });
  assert.ok(t.buttons(option).some(b => !b.disabled), 'open to a player with $5,000');
  await t.press(option);
  assert.deepEqual([P().money, P().currentSupplies, P().actionsUsedThisTurn], [3000, 85, 1]);
  assert.deepEqual(t.errors, []);
});

test('a contract for staying in a place counts the player\'s own days and pays him once', async () => {
  await t.start({ seed: 4245, experience: 'full', settings });
  await qualify('TAS'); await show('contracts');
  const c = () => G().regionalContracts.eco_trail_tas, title = c().title, standing = () => t.g.getActorRegionalStanding(G(), P().id, 'TAS');
  await t.press('Accept Contract', { scope: box(title) });
  assert.deepEqual([c().status, P().money], ['active', 12000], 'signing takes nothing');
  await show(null); await set({ money: 1500 }); // twelve times the rival's cash would end the match early
  for (let k = 0; k < c().objectives[0].targetValue; k++) await t.endDay();
  await show('contracts');
  const cash = P().money, reward = c().rewards.money, stood = standing();
  assert.ok(reward > 0);
  await t.press('Complete & Fulfill Contract', { scope: box(title) });
  assert.deepEqual([c().status, P().money, standing()], ['completed', cash + reward, stood + c().rewards.regionalStandingBoost]);
  assert.ok(said(new RegExp(`\\$${reward.toLocaleString('en-AU')}`)));
  await t.act(l => l.handleFulfillContract('eco_trail_tas'));
  assert.equal(P().money, cash + reward, 'a second press pays nothing');
  assert.deepEqual(t.errors, []);
});

test('a contract that runs out says so and stays in the list', async () => {
  await t.start({ seed: 4246, experience: 'full', settings });
  await qualify('QLD'); await show('contracts');
  const id = 'eco_trail_tas', title = G().regionalContracts[id].title;
  await t.press('Accept Contract', { scope: box(title) });
  assert.equal(G().regionalContracts[id].status, 'active');
  await set({ money: 1500 });
  await t.act(l => l.dispatchGameState({ type: 'LOAD_STATE', payload: { regionalContracts: { ...l.gameState.regionalContracts, [id]: { ...l.gameState.regionalContracts[id], turnsRemaining: 1 } } } })); // its last day
  const cash = P().money; await show(null); await t.endDay(); await show('contracts');
  assert.deepEqual([G().regionalContracts[id].status, P().money], ['expired', cash]);
  assert.ok(t.L().notifications.some(n => n.message.includes(title) && /missed/i.test(n.message)), 'a message names the contract that was missed');
  assert.ok(document.body.textContent.includes(`${title} (expired)`), 'and the window still shows it');
  assert.deepEqual(t.errors, []);
});
