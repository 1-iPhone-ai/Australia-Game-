// A match on the shared rulebook goes into a save file in the middle of a day, another match is played, the file is loaded, and the match ends exactly as if nothing had happened.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { loadFile } from '../../tools/live/old-saves.mjs';
import { agree, matchNow, replayAgrees, toMenu } from './atlas.mjs';

const t = await boot({});
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

/** Plays by the adviser's choice, whatever screen is on. `stop(day, moves)` = leave everything as it is. */
async function play(cash = {}, stop = () => false) {
  while (!t.over()) {
    const day = t.L().gameState.day; cash[day] ??= [t.L().playerRef.current.money, t.L().aiPlayerRef.current.money];
    for (let n = 0; n < 24; n++) {
      if (stop(day, n)) return cash;
      const s = t.L().kernelGame.look(), move = t.g.atlasBest(s, t.g.atlasStakes(s, null).bet); if (!move) break;
      await t.act(l => { l.kernelGame.press(move); }); await agree(t);
    }
    assert.ok(await t.endDay());
  }
  return cash;
}

for (const { name, who, seed, atlasPlayScreen, settings, mode = 'ai' } of [
  { name: 'Businessman on the old page', who: 1, seed: 814, atlasPlayScreen: false },
  { name: 'Tourist on the Atlas, for regions', who: 0, seed: 812, atlasPlayScreen: true, settings: { winCondition: 'regions' } },
  { name: 'Explorer alone, on the Atlas', who: 2, seed: 813, atlasPlayScreen: true, mode: 'single' }
]) test(name, async () => {
  const begin = async over => { await toMenu(t); await t.act(l => l.updateUiState({ selectedCharacter: who })); await t.start({ mode, seed, settings: { winCondition: 'money', ...settings, atlasPlayScreen, ...over } }); };
  await begin(); const whole = await play(); replayAgrees(t, whole); const end = matchNow(t);
  assert.equal(t.L().gameState.rulesVersion, mode === 'ai' ? t.g.V120_RULES_VERSION : t.g.V115_RULES_VERSION);

  await begin(); await play({}, (day, n) => day === 6 && n === 2); assert.ok(!t.over(), 'the match is still going on when it is saved');
  const text = JSON.stringify(t.L().buildSaveData('In the middle'), null, 2), there = matchNow(t), size = Math.round(text.length / 1024);
  await toMenu(t); await t.start({ mode: 'ai', seed: 5, settings: { winCondition: 'money' } }); await play({}, day => day === 2); // something else in between
  await loadFile(t, text);
  assert.deepEqual(matchNow(t), there, 'the match as it was saved');
  const cash = await play(); delete cash[6]; replayAgrees(t, cash);
  assert.deepEqual(matchNow(t).state, end.state, 'the same end'); assert.deepEqual(matchNow(t).dice, end.dice, 'with the same dice');
  for (const [day, want] of Object.entries(cash)) assert.deepEqual(want, whole[day], `the same cash on day ${day}`);
  assert.deepEqual(t.errors, []); assert.ok(size < 900, `${size} KB`);
});
