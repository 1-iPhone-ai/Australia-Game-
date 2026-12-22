// The Atlas: whatever a player opens, filters or asks there leaves the match exactly as it was, also while the rival is playing.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { agree, atlas, click, lookAround, matchNow, startOnAtlas } from './atlas.mjs';

const t = await boot({});
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

test('everything on day one can be looked at without changing the match', async () => {
  await startOnAtlas(t, { seed: 31 });
  const before = matchNow(t), pressed = await lookAround(t);
  assert.ok(pressed > 40, `${pressed} things were pressed`);
  assert.deepEqual(matchNow(t), before);
  assert.deepEqual(t.errors, []);
});

/** Plays some days with the adviser's button. With `look`, everything is opened and closed after every move and again and again while the rival plays. */
async function play(look, who, seed, days) {
  await startOnAtlas(t, { who, seed });
  await click(t, atlas.root().querySelector('.atlas-body [role=group] button:last-child')); // the stake is a choice, not a look: both players settle on the largest
  const log = [];
  let looks = 0;
  while (t.L().gameState.day <= days && !t.over()) {
    for (let n = 0; n < 12; n++) {
      if (look) looks += await lookAround(t);
      const go = atlas.root().querySelector('.atlas-dock .atlas-go:enabled');
      if (!go) break;
      await click(t, go); await agree(t);
    }
    const day = t.L().gameState.day;
    await t.act(l => l.handleEndTurn({ skipConfirm: true }), 1);
    for (let n = 0; n < 4000 && t.L().gameState.day === day && !t.over(); n++) { if (look && n % 3 === 0 && looks < 9000) looks += await lookAround(t); await t.sleep(4); }
    await t.waitFor(() => t.myTurn() || t.over()); await t.settle();
    log.push(matchNow(t));
  }
  return { log, looks };
}
for (const [who, name] of [[0, 'Tourist'], [3, 'Scientist']]) test(`a ${name}'s match goes the same way whether the player looks around or not`, async () => {
  const plain = await play(false, who, 77, 3), curious = await play(true, who, 77, 3);
  assert.ok(curious.looks > 600, `${curious.looks} things were pressed`);
  assert.equal(curious.log.length, 3);
  assert.deepEqual(curious.log, plain.log);
  assert.deepEqual(t.errors, []);
});
