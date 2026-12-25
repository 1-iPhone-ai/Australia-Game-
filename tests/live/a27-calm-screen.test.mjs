// A move draws the game once and is thought through once. What only the older play page shows rests while the map is open, and wakes up when that page is.
// One drawing has to be enough: what an older part of the game changes stands on the map with it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
process.env.LIVE_EXTRA = 'bgAdvisorActive'; const { boot } = await import('../../tools/live/boot.mjs');
import { agree, atlas, click, startOnAtlas, toMenu } from './atlas.mjs';

const t = await boot({ atlas: true, clock: 'virtual' }), drawn = async go => { const before = globalThis.__renders; await go(); return globalThis.__renders - before; };
const lessons = () => JSON.stringify(t.L().gameSettings.guidedLearning ?? null), forecast = () => t.L().kernelGame.outlook();

for (const [name, experience, contestedRules] of [['Classic', 'explorer', false], ['every system of the country', 'full', false], ['contested', 'explorer', true]]) test(`the calm screen: ${name}`, async () => {
  await toMenu(t); await startOnAtlas(t, { who: 1, seed: 4242, mode: 'ai', difficulty: 'Medium', experience, settings: { rivalTurnPace: 'instant', moveCheck: 'off', contestedRules } }); await agree(t); await t.settle(30);
  const taught = lessons(), moves = [];
  for (let day = 0; day < 2; day++) {
    for (let k = 0; k < 5; k++) {
      const main = document.querySelector('.atlas-dock .atlas-go'); if (!main || main.disabled || /^(end-day|now|day:|pilot:)/.test(main.dataset.move)) break;
      await t.settle(300); const was = forecast(), n = await drawn(() => click(t, main, 400)); await agree(t); const reveal = document.querySelector('.atlas-reveal'); if (reveal) await click(t, reveal, 50);
      assert.ok(forecast() !== was, 'a move changes what is to be expected'); moves.push(n);
    }
    const now = forecast();
    await t.act(l => { l.dispatchPlayer({ type: 'MERGE_STATE', payload: {} }); l.dispatchGameState({ type: 'UPDATE_GAME_STATE', payload: {} }); l.setGameSettings(s => ({ ...s })); }); assert.ok(forecast() === now, 'new objects that say the same: the position is not thought through again');
    for (const tab of [2, 0, 1]) await click(t, atlas.root().querySelectorAll('[role=tab]')[tab]); assert.ok(forecast() === now, 'looking around changes nothing');
    assert.ok(await t.endDay(60000)); await agree(t);
  }
  // The move itself, what the world makes of it (an effect of its own), and within the ten seconds that pass here a message that leaves; before the first press the mark of what is saved as well.
  assert.ok(moves.length >= 4 && Math.max(...moves) <= 4, `drawings per move: ${moves.join(' ')}`); assert.ok(lessons() === taught, 'nobody sees the lessons of the older page, so none is ticked off');
  if (!contestedRules) { // contested matches are played on the map only
    assert.equal(t.L().bgAdvisorActive, false, 'nor does its adviser think'); await t.act(l => l.setGameSettings(s => ({ ...s, atlasPlayScreen: false }))); await t.settle(300);
    assert.equal(atlas.root(), null); assert.equal(t.L().bgAdvisorActive, true, 'its adviser is awake'); assert.ok(lessons() !== taught, 'and its lessons go on where the match stands');
    await t.act(l => l.setGameSettings(s => ({ ...s, atlasPlayScreen: true }))); await t.settle(300); assert.ok(atlas.root()); assert.equal(t.L().bgAdvisorActive, false);
  }
  assert.deepEqual(t.errors, []);
});

test('what an older part of the game changes stands on the map at once', async () => {
  await toMenu(t); await startOnAtlas(t, { who: 0, seed: 4242, mode: 'ai', difficulty: 'Medium', settings: { rivalTurnPace: 'instant', moveCheck: 'off' } }); await agree(t); await t.settle(300);
  const { atlasDesk: desk, kernelGame: game } = t.L(), play = desk.press, shown = async () => { let seen = null; desk.press = (key, s) => { seen = s; }; await click(t, document.querySelector('.atlas-dock .atlas-go')); desk.press = play; return seen; };
  for (const [what, change, says] of [
    ['the money of the player', l => l.dispatchPlayer({ type: 'MERGE_STATE', payload: { money: 4321 } }), /\$4,321/], ['the money of the rival', l => l.setAiPlayer(prev => ({ ...prev, money: 5432 })), /\$5,432/],
    ['the tiredness of a try outside the rulebook', l => l.dispatchPlayer({ type: 'MERGE_STATE', payload: { overrideFatigue: 3 } }), /\$4,321/]
  ]) {
    await t.act(change); assert.match(atlas.text('.atlas-summary'), says, what);
    assert.ok(t.g.kernelText(await shown()) === t.g.kernelText(game.look()), `${what}: the buttons are made from the match as it is now`);
  }
  assert.deepEqual(t.errors, []);
});

test('a result that still stands on the screen when the day ends does not hold back the new day', async () => {
  await toMenu(t); await startOnAtlas(t, { who: 3, seed: 606, mode: 'ai', difficulty: 'Medium', settings: { rivalTurnPace: 'instant', moveCheck: 'off', contestedRules: false } }); await agree(t); await t.settle(300);
  let covered = 0;
  for (let day = 1; day < 6; day++) {
    for (let k = 0; k < 6 && t.L().atlasDesk.read().reveal === null; k++) { const main = document.querySelector('.atlas-dock .atlas-go'); if (!main || main.disabled || /^(end-day|now|day:|pilot:)/.test(main.dataset.move)) break; await click(t, main, 1); await agree(t); }
    if (t.L().atlasDesk.read().reveal !== null) covered++;
    assert.ok(await t.endDay(60000)); const l = t.L();
    assert.equal(l.atlasDesk.read().reveal, null); assert.equal(atlas.text('.atlas-day b'), `Day ${day + 1}`);
    assert.deepEqual(atlas.scores(), [l.playerRef.current.money, l.aiPlayerRef.current.money], `the scores of day ${day + 1}`);
  }
  assert.ok(covered >= 3, `days that ended with a result on the screen: ${covered}`); assert.deepEqual(t.errors, []);
});
