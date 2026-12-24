// The Grand Tour and the scenarios are played on the Atlas from the first morning to the result: with its own buttons, the
// final and the decisions of a region included, and every one of these matches replays from its journal.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { agree, atlas, click, lookAround, matchNow, replayAgrees, startOnAtlas, tidy, toMenu } from './atlas.mjs';

const t = await boot({}), g = t.g;
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
const root = () => atlas.root(), body = () => tidy(root().querySelector('.atlas-body')?.textContent), tab = async n => { const one = root().querySelectorAll('[role=tab]')[n]; if (one.getAttribute('aria-selected') !== 'true') await click(t, one, 4); };

/** Plays with the button of the action bar until the match is over. `morning` runs at the start of every day. */
async function playOut(morning = async () => {}) {
  const cash = {};
  for (let day = 0; day < 48 && !t.over(); day++) {
    cash[t.L().gameState.day] = [t.L().playerRef.current.money, t.L().aiPlayerRef.current.money];
    await morning(t.L().gameState.day);
    for (let n = 0; n < 24 && !t.over(); n++) { const go = root()?.querySelector('.atlas-dock .atlas-go:enabled'); if (!go) break; await click(t, go, 6); await agree(t); await t.settle(2); }
    if (!t.over() && !await t.endDay()) throw new Error(`stuck on day ${t.L().gameState.day}`);
  }
  await t.settle(20);
  return cash;
}

test('a whole Grand Tour: stamps on the map, the final in Canberra, the result and another tour', async () => {
  let wins = 0, mornings = 0;
  for (const [who, seed, difficulty] of [[0, 77, 'medium'], [2, 78, 'hard'], [3, 79, 'expert']]) {
    await toMenu(t); await startOnAtlas(t, { who, seed, mode: 'grand_tour', difficulty });
    assert.match(atlas.text('.atlas-score'), /0 stamps/); assert.equal(tidy(root().querySelector('[role=group][aria-label="Map shows"] button').textContent), 'Stamps');
    let asked = 0;
    const cash = await playOut(async () => {
      const l = t.L(), s = l.kernelGame.look(), aim = l.kernelGame.aim(), progress = g.getGrandTourProgress(l.gameState.grandTourState, 'player'); mornings++;
      assert.equal(g.mindFinalChance(s, 0).toFixed(6), l.calculateSuccessChance(g.GRAND_TOUR_FINAL_CHALLENGE).toFixed(6), 'the screen names the odds the final really has');
      const said = l.evaluateGrandTourOutcome(l.player, l.aiPlayer, l.gameState.grandTourState), count = g.atlasTourCount(s, aim.tour); assert.equal(count.won, said.playerWon, `day ${s.day}: ${said.reason}`);
      assert.equal(atlas.text('.atlas-score'), tidy(root().querySelector('.atlas-score').textContent)); assert.match(atlas.text('.atlas-summary'), new RegExp(`${progress.stamps.length} stamp`));
      if (mornings % 4 === 1) { const before = matchNow(t); await lookAround(t); assert.deepEqual(matchNow(t), before, 'looking changes nothing'); }
      if (progress.finalUnlocked) asked++;
    });
    const end = g.readMatchEnd(t.L().gameState), won = end.winner === 'player'; if (won) wins++;
    assert.ok(root(), 'the map stays'); assert.ok(root().querySelector('.atlas-dock .atlas-dark').disabled, 'End day is off'); await tab(1);
    assert.match(body(), won ? /You won the final on day \d+, and with it the Grand Tour\.|You win the Grand Tour/ : /wins? the (Grand Tour|final)|won the final/); assert.match(atlas.text('.atlas-questions [aria-pressed=true]'), /race|ahead|behind|win|lose/i);
    replayAgrees(t, cash); void asked;
    await click(t, atlas.button('new-match')); await t.waitFor(() => t.L().gameState.gameMode === 'game' && t.L().gameState.day === 1); await t.settle();
    assert.equal(t.L().gameState.selectedMode, 'grand_tour'); assert.match(atlas.text('.atlas-score'), /0 stamps/, 'no stamp is left over'); assert.deepEqual(t.errors, []);
  }
  assert.ok(wins >= 1, `${wins} of 3 tours won by following the adviser`);
});

test('a scenario that needs standing is won on the Atlas, starts again as it was, and gives your own rules back', async () => {
  await toMenu(t); await t.act(l => l.setGameSettings(s => ({ ...s, totalDays: 22, winCondition: 'netWorth' })));
  await startOnAtlas(t, { who: 0, scenario: 'diplomatic_blitz' });
  assert.equal(tidy(root().querySelector('[role=tab]').textContent), 'ACT', 'the panel shows where the scenario begins');
  await tab(2); assert.match(body(), /Diplomatic Blitz.*Diplomatic Goodwill.*Best 0 of 10/); assert.match(atlas.text('.atlas-summary'), /Goals.*0 of 2/);
  let chosen = 0;
  const cash = await playOut(async () => {
    await tab(1); const open = t.L().atlasDesk.regional; if (!open) return;
    const want = [...open.options].sort((a, b) => b.standing - a.standing)[0], button = root().querySelector(`.atlas-today button[data-move="choose:${want.key}"]`); assert.ok(button, 'every option has its button');
    if (button.disabled) { assert.match(button.title, /^That costs \$[\d,]+; you have \$[\d,]+\.$/); return; }
    const had = t.L().player.money; await click(t, button, 20); chosen++;
    assert.equal(t.L().player.money, had - want.price, 'it costs what it says'); assert.match(atlas.text('.atlas-news'), /^You chose “/); assert.equal(root().querySelector('.atlas-today button[data-move^="choose:"]'), null, 'and is decided');
  });
  assert.ok(chosen >= 2, `${chosen} decisions`); assert.equal(t.L().gameState.scenarioOutcome.isVictory, true, t.L().gameState.scenarioOutcome.reason);
  await tab(1); assert.match(body(), /You did it: both goals were met on day \d+\./); assert.match(atlas.text('.atlas-summary'), /Won/); replayAgrees(t, cash);
  await click(t, atlas.button('new-match')); await t.waitFor(() => t.L().gameState.gameMode === 'game' && t.L().gameState.day === 1 && t.L().gameState.selectedMode === 'scenario'); await t.settle(20);
  assert.equal(t.L().gameSettings.selectedScenarioId, 'diplomatic_blitz'); assert.match(atlas.text('.atlas-summary'), /0 of 2/); assert.equal(t.L().player.money, 5000);
  await toMenu(t); await t.settle(20); assert.deepEqual([t.L().gameSettings.totalDays, t.L().gameSettings.winCondition], [22, 'netWorth'], 'your own rules are back'); assert.deepEqual(t.errors, []);
});

test('"Renewable Energy Revolution": offers can be made and count when the rival accepts them; regions are not for sale there', async () => {
  await toMenu(t); await startOnAtlas(t, { who: 0, scenario: 'renewable_energy_revolution' });
  const goal = () => t.L().kernelGame.aim().goals.find(one => one.type === 'governance_proposals_passed'); assert.equal(goal().has, 0);
  for (const region of ['VIC', 'NSW', 'SA', 'WA', 'NT']) {
    if (goal().done) break;
    let sent; await t.act(l => { sent = l.createProposal({ to: 'ai', region, termType: 'cash', termDetails: { cashAmount: 1400 } }); }, 20); assert.equal(sent, true, 'the offer goes out');
    await t.endDay();
  }
  assert.ok(goal().done, `${goal().has} of ${goal().needs} accepted`); await tab(2); assert.match(body(), /Governance Accord.*Done/);
  await tab(0); const row = root().querySelector('button[data-move^="stake:"]'); if (row) { assert.ok(row.disabled); assert.match(row.title, /by agreement, not by stakes/); }
  const menu = t.L().atlasDesk; await t.act(() => menu.menu(true)); assert.ok(root().querySelector('[data-move="menu:negotiate"]'), 'the menu leads to the offers'); await t.act(() => menu.menu(false)); assert.deepEqual(t.errors, []);
});

test('the second try at the final has the odds its button names: the same as the first one, 20 points more under the rules before V11.5', async () => {
  for (const [rules, more] of [[undefined, 0], [1130, 0.2]]) {
    let tried = false;
    for (const seed of [81, 82, 83, 84, 85, 86, 87, 88]) {
      globalThis.__newestRules = rules; await toMenu(t); await startOnAtlas(t, { who: 0, seed, mode: 'grand_tour', difficulty: 'easy' }); globalThis.__newestRules = undefined; if (rules) assert.equal(t.L().gameState.rulesVersion, rules);
      const { grandTourState: tour } = t.L().gameState, mine = g.getGrandTourProgress(tour, 'player'), odds = [], stop = g.subscribeGameFeel(event => { if (event.kind === 'challenge' && event.actor === 'human') odds.push(event); });
      await t.act(l => { l.dispatchGameState({ type: 'UPDATE_GAME_STATE', payload: { grandTourState: { ...tour, progressByActorId: { ...tour.progressByActorId, player: { ...mine, stamps: [...tour.requiredRegions], finalUnlocked: true } } } } }); l.dispatchPlayer({ type: 'MERGE_STATE', payload: { currentRegion: 'ACT', money: 4000 } }); }); await t.settle(20);
      const press = async key => { const button = root().querySelector(`button[data-move^="${key}"]`); assert.ok(button && !button.disabled, `${key} can be pressed`); const site = button.closest('.atlas-site'), named = Number(/(\d+)%/.exec(site?.textContent ?? button.textContent)[1]) / 100; await click(t, button, 20); await agree(t); await t.settle(20); return named; };
      await tab(0); const first = await press('final:50'); assert.equal(odds.length, 1); assert.ok(Math.abs(odds[0].odds - first) < 0.0051, `the first try: ${first} named, ${odds[0].odds} rolled`);
      if (odds[0].success) { stop(); continue; }
      await tab(0); const again = await press('final:50:again'); stop(); assert.equal(odds.length, 2); assert.ok(Math.abs(odds[1].odds - again) < 0.0051, `the second try: ${again} named, ${odds[1].odds} rolled`);
      assert.ok(Math.abs(odds[1].odds - (odds[0].odds - 0.01 + more)) < 0.0051, `${odds[1].odds} after ${odds[0].odds}: one point less for the tiredness of the first try`); tried = true; break;
    }
    assert.ok(tried, 'a first try failed'); assert.deepEqual(t.errors, []);
  }
});

test('a decision in an ordinary match: its price, what it pays back, and the day it does', async () => {
  let paid = 0;
  for (const seed of [401, 402, 403, 404, 405, 406]) {
    if (paid >= 2) break;
    await toMenu(t); await startOnAtlas(t, { who: 3, seed, mode: 'ai', difficulty: 'easy', settings: { winCondition: 'money', totalDays: 30 } });
    let owed = null, seen = 0;
    await playOut(async day => {
      const desk = g.regionalDesk(t.L().gameState, t.L().gameSettings);
      if (owed && day === owed.payDay) { const told = t.messages.filter(m => m.day === day && m.text.includes('paid') && /\$/.test(m.text)).map(m => m.text); assert.ok(told.length > 0 || t.messages.some(m => m.day >= day - 1 && /pays? back|paid back/i.test(m.text)), `day ${day}: the money comes with a message`); assert.equal(desk.owed.length, 0); paid++; owed = null; }
      if (!owed && desk.open && ++seen) {
        await tab(1); const want = desk.open.options.find(one => one.pays >= 0 && one.price < t.L().player.money * 0.6); if (!want) return;
        await click(t, root().querySelector(`button[data-move="choose:${want.key}"]`), 20); const now = g.regionalDesk(t.L().gameState, t.L().gameSettings); assert.equal(now.open, null); assert.equal(now.owed.length, 1); owed = { payDay: now.owed[0].day };
        await tab(2); assert.match(body(), /Your decisions pay back/); await tab(1);
      }
    });
  }
  assert.ok(paid >= 1, `${paid} decisions were paid back`); assert.deepEqual(t.errors, []);
});
