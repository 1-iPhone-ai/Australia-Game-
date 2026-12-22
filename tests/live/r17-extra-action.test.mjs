// Found with the shared rulebook: paying for one more action, then a trip or a stake that the rest of the cash cannot pay.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';

const t = await boot({ file: process.env.GAME_FILE });
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
/** No action left, and this much cash. */
const broke = (money, overrideFatigue = 0) => t.act(l => l.dispatchPlayer({ type: 'MERGE_STATE', payload: { money, overrideFatigue, actionsUsedThisTurn: 3, overrideActionsGranted: 0, overridesUsedToday: 0 } }));
const state = () => { const p = t.L().player; return { cash: p.money, region: p.currentRegion, used: p.actionsUsedThisTurn, bought: p.overridesUsedToday || 0 }; };

test('a trip that the cash left after the extra action cannot pay is not offered', async () => {
  await t.start({ seed: 11 });
  const fare = t.L().calculateTravelCost('WA');
  await broke(500 + fare - 10);
  const before = state(), said = await t.act(l => l.travelToRegion('WA', { confirmed: true }));
  if (t.buttons('Pay & Continue').length) await t.press('Pay & Continue');
  assert.deepEqual(state(), before, 'nothing was paid and nobody moved');
  assert.match(said.join(' '), /(going over the limit|one more) costs \$500 and the trip costs/);
  await broke(500 + fare);
  await t.act(l => l.travelToRegion('WA', { confirmed: true })); await t.press('Pay & Continue');
  assert.deepEqual(state(), { cash: 0, region: 'WA', used: 4, bought: 1 }, 'with enough for both, both are paid');
});

test('a stake that the cash left after the extra action cannot pay is not offered', async () => {
  await t.start({ seed: 11 });
  const c = t.challenges().slice().sort((a, b) => a.difficulty - b.difficulty)[0];
  await broke(560);
  const before = state(), said = await t.act(l => l.takeChallenge(c, 100));
  for (const b of ['Pay & Continue', 'Take Challenge']) if (t.buttons(b).length) await t.press(b);
  assert.deepEqual(state(), before);
  assert.match(said.join(' '), /(going over the limit|one more) costs \$500 and the stake on this challenge costs \$100/);
});

test('after the extra action is paid, a risky challenge still asks its question', async () => {
  await t.start({ seed: 11 });
  const c = t.challenges().slice().sort((a, b) => b.difficulty - a.difficulty)[0];
  await broke(2000, 0.3); // very tired
  assert.ok(t.L().calculateSuccessChance(c) < 0.5, 'a risky challenge');
  await t.act(l => l.takeChallenge(c, 100)); await t.press('Pay & Continue');
  assert.equal(state().cash, 1500, 'the action is paid');
  assert.ok(t.buttons('Take Challenge').length, 'the question about the risk is on the screen');
  await t.press('Take Challenge');
  assert.equal(state().used, 4, 'the challenge was played');
  assert.notEqual(state().cash, 1500);
});
