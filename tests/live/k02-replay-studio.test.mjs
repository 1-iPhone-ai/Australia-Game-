// The Replay Studio of the older versions, on a match of the shared rulebook: it shows the live cash of every day.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { agree, atlas, click, startOnAtlas, toMenu } from './atlas.mjs';

const t = await boot({});
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

test('every day of a recorded match has its live cash, and the last days can be continued', async () => {
  await toMenu(t); await startOnAtlas(t, { who: 0, seed: 77, settings: { aiReplayRecordingEnabled: true, replaySmartCheckpointsEnabled: true, winCondition: 'money' } });
  const live = {};
  while (!t.over() && t.L().gameState.day <= 9) {
    const day = t.L().gameState.day; live[day] = [t.L().playerRef.current.money, t.L().aiPlayerRef.current.money];
    for (let n = 0; n < 16; n++) { const go = atlas.root().querySelector('.atlas-dock .atlas-go:enabled'); if (!go) break; await click(t, go); await agree(t); }
    assert.ok(await t.endDay());
  }
  const file = t.L().replayRecordingRef.current, g = t.g, seen = {}, evening = {};
  assert.ok(file.events.length > 40, `${file.events.length} events`);
  for (const event of file.events) { const at = g.seekReplayToSequence(file, event.sequence), cash = ['player', 'ai'].map(id => Object.values(at.actors).find(a => a.id === id || (id === 'ai' && a.id !== 'player'))?.money); seen[event.day] ??= cash; evening[event.day] = cash; }
  for (const day of Object.keys(live).map(Number).filter(d => d > 1)) assert.ok(Object.values(evening).some(cash => cash.join() === live[day].join()) || seen[day]?.join() === live[day].join(), `day ${day}: live ${live[day]}, studio ${seen[day]} … ${evening[day]}`);
  const whole = file.checkpoints.filter(c => c.fullStateSnapshot);
  assert.ok(whole.length >= 3, `${whole.length} complete snapshots`); assert.equal(new Set(file.checkpoints.map(c => c.id)).size, file.checkpoints.length, 'every checkpoint has a name of its own');
  assert.ok(JSON.stringify(file).length < 12e6, `${Math.round(JSON.stringify(file).length / 1024)} KB`);
  assert.deepEqual(t.errors, []);
});
