// Repair 12: advice never ends the day while goods can still be sold for free.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { playDay } from '../../tools/live/golden.mjs';
import { chooseControl } from './control.mjs';

const t = await boot({ file: process.env.GAME_FILE });
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
const left = () => t.g.getRemainingActionPoints(t.L().player, t.L().gameSettings);
const now = () => { const p = t.L().player; return JSON.stringify([t.L().gameState.day, p.money, p.currentRegion, (p.inventory || []).length, p.actionsUsedThisTurn]); };

test('following "Accept Top Move" to the end of a match leaves no goods unsold', async () => {
  for (const seed of [4301]) { // 4300 since V11.1; against the rival of V12.0 that match ends by the mercy rule on day 5
    await t.start({ seed, experience: 'full' });
    await chooseControl(t, 'Advisor'); await t.press(/INTELLIGENCE/);
    const early = []; let bag = 0, presses = 0;
    for (let k = 0; k < 400 && !t.over(); k++) {
      await t.waitFor(() => t.over() || t.myTurn()); await t.settle(9); if (t.over()) break;
      const day = t.L().gameState.day, was = now(), top = t.L().v9ActionSetView?.recommended;
      bag = (t.L().player.inventory || []).length;
      if (top?.execution?.kind === 'end_turn' && left() <= 0 && bag) early.push(`day ${day}: ${bag} unsold`);
      if (!t.buttons(/Accept Top Move/).some(b => !b.disabled)) { await t.endDay(); continue; }
      await t.press(/Accept Top Move/, { ms: 12 }); presses++;
      await t.waitFor(() => t.over() || (t.myTurn() && now() !== was), 400);
      if (!t.over() && now() === was) await t.endDay(); // it opened a screen or asked a question: the day goes on without it
    }
    assert.ok(t.over() && presses > 30, `seed ${seed}: the match was played to the end (${presses} presses)`);
    assert.deepEqual(early, [], `seed ${seed}: the advice ended days with goods unsold`);
    assert.equal(bag, 0, `seed ${seed}: goods were left in the bag at the end`);
  }
  assert.deepEqual(t.errors, []);
});

test('with no action left, the Play card and the advice quoted elsewhere are the same move', async () => {
  const apart = []; let looked = 0, withGoods = 0;
  for (const seed of [4242, 77]) {
    await t.start({ seed, experience: 'full' });
    while (!t.over() && t.L().gameState.day < 14) {
      await playDay(t, { seed, play: 'mixed' }); await t.settle(9);
      const L = t.L(), card = L.v9Cohesion?.recommended, top = L.v9ActionSetView?.recommended;
      if (!t.over() && t.myTurn() && left() <= 0) { looked++; if (L.player.inventory?.length) withGoods++; if (card?.candidateId !== top?.id) apart.push(`day ${L.gameState.day}: card "${card?.label}", advice "${top?.label}"`); }
      await t.endDay();
    }
  }
  assert.ok(looked >= 8 && withGoods >= 5, `enough finished days were seen (${looked}, ${withGoods} with goods)`);
  assert.deepEqual(apart, []);
});
