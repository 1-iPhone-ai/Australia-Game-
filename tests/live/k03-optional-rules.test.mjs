// Every optional rule at once: shop, sabotage, investments, bank loans, double or nothing, selling a stake back, a rival with abilities.
// They change a rulebook match from outside, so this is where its journal, its ledger and the rival's moves could go wrong.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { agree, replayAgrees, toMenu } from './atlas.mjs';

const t = await boot({});
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const OPTIONS = {
  doubleOrNothingEnabled: true, investmentsEnabled: true, equipmentShopEnabled: true, sabotageEnabled: true, allowCashOut: true, dynamicWagerEnabled: true, advancedLoansEnabled: true,
  aiSpecialAbilitiesEnabled: true, aiUsesMarketModifiers: true, aiAffectsEconomy: true, gameActivityLedgerEnabled: true, gameActivityLedgerMaxEvents: 5000, winCondition: 'netWorth'
};
/** Presses a button of the old play page, if it is there. */
const pressIfThere = async label => { if (!t.buttons(label).some(b => !b.disabled)) return false; await t.press(label); return true; };

// Seeds whose matches last to day 30 with V12.0's rival (the mercy rule ends 914 early).
for (const [who, seed, difficulty] of [[0, 916, 'medium'], [1, 912, 'hard'], [3, 913, 'expert']]) test(`${['Tourist', 'Businessman', 'Explorer', 'Scientist'][who]} against ${difficulty}: a whole match with all of them`, async () => {
  await toMenu(t); await t.act(l => l.updateUiState({ selectedCharacter: who })); await t.start({ mode: 'ai', seed, difficulty, experience: 'full', settings: { ...OPTIONS, atlasPlayScreen: false } });
  const game = t.L().kernelGame, play = game.rival.bind(game), refused = [], asked = [], cash = {}, done = { double: 0, invest: 0, shop: 0, sabotage: 0, loan: 0, cashout: 0 }; let shopping = 3;
  game.rival = (type, data, ability) => { const out = play(type, data, ability); if (out) { asked.push(type); if (!out.ok) refused.push(`day ${t.L().gameState.day}: ${type} ${JSON.stringify(data).slice(0, 160)}`); } return out; };
  const lines = () => (t.L().gameState.gameActivityLedger?.events ?? []).filter(e => (e.actorId ?? e.payload?.actorId) === 'player' && (e.category ?? e.payload?.category) === 'action');
  const money = () => t.L().playerRef.current.money;
  const outside = async (name, run) => { const before = money(); await t.act(run, 12); if (money() !== before) done[name]++; };
  while (!t.over()) {
    const day = t.L().gameState.day; cash[day] = [money(), t.L().aiPlayerRef.current.money];
    for (let n = 0; n < 24 && !t.over(); n++) {
      const s = game.look(), move = t.g.atlasBest(s, t.g.atlasStakes(s, null).bet); if (!move) break;
      const before = game.journal()?.entries.length ?? 0, told = lines().length;
      await t.act(l => { l.kernelGame.press(move); }); await agree(t);
      const mine = (game.journal()?.entries ?? []).slice(before).filter(e => e[0] === 'm' && e[2] === 0).length;
      if (move.t === 'invest') done.invest++; // since V12.0 the adviser buys businesses itself
      assert.equal(lines().length - told, mine, `one line in the ledger for each of ${mine} moves (${JSON.stringify(move)})`);
      if (move.t === 'challenge' && t.L().gameState.doubleOrNothingAvailable && day % 2 === 0) { const had = money(), at = lines().length; if (await pressIfThere(/Double or Nothing/)) { assert.notEqual(money(), had); assert.equal(lines().length - at, 1, 'double or nothing is booked once'); done.double++; } }
      if (n === 0 && day % 5 === 2 && money() > 4500) await outside('invest', l => l.buyInvestment(l.playerRef.current.currentRegion));
      // The shop is in two regions only: it is visited when the way leads there, and from day 10 on once on purpose.
      if (n === 0 && day >= 10 && done.shop === 0 && money() > 3500 && !['NSW', 'VIC'].includes(t.L().playerRef.current.currentRegion)) { await t.act(l => { l.kernelGame.press({ t: 'travel', to: s.rules.tables.regionOf.NSW }, true); }); await agree(t); }
      if (day >= shopping && money() > 1800 && ['NSW', 'VIC'].includes(t.L().playerRef.current.currentRegion)) { const own = t.L().playerRef.current.equipment ?? [], item = [...t.g.SHOP_ITEMS].filter(one => !own.includes(one.id)).sort((a, b) => a.cost - b.cost)[0]; await outside('shop', l => l.buyEquipment(item.id)); shopping = day + 5; }
      if (n === 0 && day % 5 === 4 && money() > 2500) await outside('sabotage', l => l.useSabotage(t.g.SABOTAGE_ACTIONS[day % t.g.SABOTAGE_ACTIONS.length].id, 'ai'));
      if (n === 0 && day === 6) await outside('loan', l => l.takeAdvancedLoan('quick_cash'));
      // A stake every fifth day, and the oldest one is sold back a few days later, where it lies.
      const now = game.look(), here = now.sides[0].region;
      if (n === 0 && day % 5 === 0 && now.sides[0].cash > 1500 && t.g.kernelActionsLeft(now, 0) > 0) { await t.act(l => { l.kernelGame.press({ t: 'stake', region: here, amount: 300 }, true); }); await agree(t); }
      else if (now.stakes[here] > 0 && done.cashout < 2 && day % 5 !== 0) { const had = money(); await t.act(l => { l.kernelGame.press({ t: 'cashout', region: here }, true); }); await agree(t); if (money() > had) done.cashout++; }
    }
    assert.ok(await t.endDay(60000), `day ${day} ends`);
  }
  const entries = replayAgrees(t, cash);
  t.log(`${difficulty}: day ${t.L().gameState.day}, ${entries.length} entries, rival's moves ${asked.length}, used ${JSON.stringify(done)}`);
  assert.deepEqual(refused, [], 'every move the rival chose could be made');
  assert.ok(asked.length > 30, `${asked.length} moves of the rival's`);
  assert.ok(Object.values(done).every(times => times > 0), `every optional rule was used: ${JSON.stringify(done)}`);
  assert.deepEqual(t.errors, []);
});
