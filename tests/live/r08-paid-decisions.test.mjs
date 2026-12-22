// Repair 8: a decision that costs money says before the choice what it brings back, and brings it back: once, on the day it named, also after a save and a load.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';

const t = await boot({ file: process.env.GAME_FILE });
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
const P = () => t.L().player, G = () => t.L().gameState, C = () => G().contentState;
const priceOf = c => c.effects.reduce((sum, e) => sum + (e.k === 'cash' ? Math.max(0, -e.amount) : 0), 0);
const money = text => Number(text.replace(/[$,]/g, ''));
/** Cash for the player, and as much for the rival: a lead of five to one would end the match early. */
const give = sum => t.act(l => { l.dispatchPlayer({ type: 'UPDATE_MONEY', payload: sum - P().money }); l.setAiPlayer(p => ({ ...p, money: Math.max(p.money, sum) })); });
/** Plays on to a day; a match that ends before it is a mistake of the test. */
const until = async day => { while (G().day < day) { assert.ok(!t.over(), `the match ended on day ${G().day}`); await t.endDay(); } };
let count = 0;
/** Puts a decision on the table the way the day's plan does. */
const table = (templateId, regionId) => t.act(l => l.dispatchGameState({ type: 'APPLY_CONTENT_STEP', payload: s => ({ contentState: { ...s.contentState, activeDilemma: { id: `v93d_${templateId}_${regionId}_d${s.day}_${count++}`, templateId, regionId, openedDay: s.day, expiresDay: s.day + 3, evidence: [] } } }) }));
const option = id => document.querySelector(`[data-testid="v93-choice-${id}"]`);
const choose = id => t.press('Choose', { scope: option(id) });
const fareTo = region => t.L().calculateTravelCost(P().currentRegion, region);
const messagesOf = async fn => { const had = new Set(t.L().notifications.map(n => n.id)); await fn(); return t.L().notifications.filter(n => !had.has(n.id)).map(n => n.message).join(' | '); };
async function reload(change = x => x) {
  const save = change(JSON.parse(JSON.stringify(t.L().buildSaveData('decision'))));
  await t.act(l => l.applyLoadedState(t.g.validateSaveDataCore(save)), 30);
}
const PROMISE = /Pays back (\$[\d,]+) on day (\d+), plus (\$[\d,]+) for each challenge you win in (.+?) before then \(up to (\d+)\)/;

test('a decision that came up in play: what the card promises is what the player gets', async () => {
  await t.start({ seed: 4242, experience: 'full' });
  const paid = () => C().activeDilemma?.choices.find(c => priceOf(c) > 0);
  for (let k = 0; k < 20 && !paid(); k++) await t.endDay();
  const d = C().activeDilemma, c = paid(), day = G().day;
  assert.ok(c, 'a decision with a price came up');
  await give(9000);
  const card = option(c.id).textContent, [, back, payDay, each] = card.match(PROMISE) || [];
  assert.ok(back, `the card says what comes back: ${card}`);
  const words = await messagesOf(() => choose(c.id));
  assert.equal(P().money, 9000 - priceOf(c));
  assert.ok(words.includes(card.match(PROMISE)[0]), `the message repeats it: ${words}`);
  assert.equal(C().activeDilemma, null);

  // some challenges in that region, played for real
  const won = () => G().challengeCompletions.filter(x => x.playerId === 'player' && x.region === d.regionId).length;
  const start = won();
  for (let k = 0; k < 3; k++) {
    await t.act(l => l.dispatchPlayer({ type: 'MERGE_STATE', payload: { currentRegion: d.regionId } }));
    for (let n = 0; n < 3 && t.challenges()[0]; n++) await t.act(l => l.takeChallenge(t.challenges()[0], 50), 20);
    await t.endDay();
  }
  const wins = Math.min(5, won() - start);
  assert.ok(wins > 0, 'at least one was won');
  await t.press(/INTELLIGENCE/);
  assert.ok(t.text('[data-testid="v93-situations"]').includes(`pays you ${back} on day ${payDay}`), 'Situations shows what is still owed');
  await t.press(/PLAY/);
  await reload();

  const owed = money(back) + wins * money(each);
  await until(Number(payDay) - 1);
  const before = P().money, paidWords = await messagesOf(() => t.endDay());
  assert.equal(G().day, Number(payDay));
  assert.equal(P().money, before + owed, `${back} and ${wins} x ${each}`);
  assert.ok(paidWords.includes(`$${owed.toLocaleString('en-AU')}`), paidWords);
  await reload(); await t.settle(40);
  assert.equal(P().money, before + owed, 'loading the save of that day pays nothing again');
  await t.endDay();
  assert.equal(P().money, before + owed, 'nor does the next day');
  assert.ok(Number(payDay) - day <= 8);
  assert.deepEqual(t.errors, []);
});

test('every option with a price brings something back, and none is a free win', async () => {
  const all = t.g.DILEMMA_TEMPLATE_REGISTRY.flatMap(d => t.g.scaleDilemmaChoices(d, 1).filter(c => priceOf(c) > 0).map(c => [d, c]));
  assert.equal(all.length, 26);
  for (const part of [all.slice(0, 13), all.slice(13)]) {
    await t.start({ seed: 77, experience: 'full' });
    let owed = 0;
    for (const [d, c] of part) {
      await give(9000); await table(d.id, d.regions[0]);
      const found = option(c.id).textContent.match(PROMISE);
      assert.ok(found, `${d.id}.${c.id}: ${option(c.id).textContent}`);
      const back = money(found[1]), top = back + Number(found[5]) * money(found[3]);
      assert.ok(back >= priceOf(c) * 0.59 && back < priceOf(c), `${d.id}.${c.id}: ${back} for sure, no pure loss and no sure win`);
      assert.ok(top > priceOf(c) * 1.2 && top < priceOf(c) * 1.6, `${d.id}.${c.id}: at best ${top} for ${priceOf(c)}`);
      await choose(c.id);
      assert.equal(P().money, 9000 - priceOf(c)); owed += back;
    }
    await until(8);
    const before = P().money; await t.endDay();
    assert.equal(P().money, before + owed, 'all of them were paid on day 9');
  }
  assert.deepEqual(t.errors, []);
});

test('options that promise cheaper access halve the fare until the pay day', async () => {
  await t.start({ seed: 4243, experience: 'full' });
  await t.act(l => l.dispatchPlayer({ type: 'MERGE_STATE', payload: { currentRegion: 'VIC' } }));
  for (const [template, choice, region] of [['wa_diversify', 'hedge', 'WA'], ['nt_frontier_investment', 'logistics', 'NT']]) {
    await give(9000); await table(template, region);
    assert.match(option(choice).textContent, /cost half until then/);
    const fare = fareTo(region);
    await choose(choice);
    assert.ok(Math.abs(fareTo(region) - fare / 2) <= 1, `${fare} -> ${fareTo(region)}`);
  }
  const before = P().money, fare = fareTo('WA');
  await t.act(l => l.travelToRegion('WA', { confirmed: true }), 40);
  assert.equal(P().money, before - fare, 'and that is the fare the trip charges');
  await until(9);
  assert.deepEqual(G().activeEvents.filter(e => String(e.id).startsWith('v111')), []);
});

test('charged once for two presses in one instant, and not at all without the cash', async () => {
  await t.start({ seed: 4244, experience: 'full' });
  await table('qld_export_capacity_crunch', 'QLD'); // $1,500; a new match has $1,000
  assert.ok(t.buttons('Choose', option('automated')).every(b => b.disabled));
  await t.act(l => l.chooseContentDilemma('automated'));
  assert.equal(P().money, 1000); assert.ok(C().activeDilemma);
  await give(5000);
  await t.act(l => { l.chooseContentDilemma('automated'); l.chooseContentDilemma('automated'); });
  assert.equal(P().money, 3500);
  assert.equal(C().resolved.length, 1);
});

test('where nothing can come back, the card calls it a gift and names the price', async () => {
  await t.start({ seed: 4245, experience: 'full' });
  await give(9000);
  await t.act(l => l.dispatchGameState({ type: 'LOAD_STATE', payload: { day: 29, contentState: { ...G().contentState, lastPlannedDay: 29 } } })); // the last day that is played
  await table('boom_overheat', 'NSW');
  const price = priceOf(t.g.scaleDilemmaChoices(t.g.DILEMMA_TEMPLATE_BY_ID.boom_overheat, 29).find(c => c.id === 'capacity'));
  assert.ok(option('capacity').textContent.includes(`This is a gift: it costs $${price.toLocaleString('en-AU')}`), option('capacity').textContent);
  assert.match(option('ride').textContent, /cash, goods, trips and odds stay as they are/);
});

test('a late decision is paid on the last day that is played, so the money counts', async () => {
  await t.start({ seed: 4247, experience: 'full' });
  await t.act(l => l.dispatchGameState({ type: 'LOAD_STATE', payload: { day: 27, contentState: { ...G().contentState, lastPlannedDay: 27 } } }));
  await give(9000); await table('qld_export_capacity_crunch', 'QLD');
  const [, back, payDay] = option('partnership').textContent.match(PROMISE);
  assert.equal(payDay, '29');
  await choose('partnership'); await t.endDay();
  const before = P().money; await t.endDay();
  assert.deepEqual([G().day, P().money], [29, before + money(back)]);
  await t.endDay();
  assert.ok(t.over()); assert.equal(P().money, before + money(back));
});

test('a match from before version 11.1 keeps its rules, and its card says that the money is a gift', async () => {
  await t.start({ seed: 4246, experience: 'full' });
  await reload(save => { save.gameState.rulesVersion = 1010; save.metadata.gameVersion = '11.0.0'; return save; });
  assert.equal(G().rulesVersion, 1010);
  await give(9000); await table('wa_diversify', 'WA');
  const fare = fareTo('WA');
  assert.ok(option('hedge').textContent.includes('This is a gift: it costs $1,000'), option('hedge').textContent);
  const words = await messagesOf(() => choose('hedge'));
  assert.match(words, /gift/); assert.doesNotMatch(words, /Pays back/);
  assert.equal(P().money, 8000); assert.equal(fareTo('WA'), fare);
  for (let k = 0; k < 10; k++) await t.endDay();
  assert.equal(P().money, 8000, 'nothing comes back, as before');
  assert.equal(C().resolved[0].deal, undefined);
  assert.deepEqual(t.errors, []);
});
