// Repair 2: looking at something never draws from the game's dice and never changes the match.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { fingerprint } from '../../tools/live/golden.mjs';
import { chooseControl } from './control.mjs';

const t = await boot({ file: process.env.GAME_FILE });
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
const changed = (a, b) => [...new Set([...Object.keys(a.keys), ...Object.keys(b.keys)])].filter(k => a.keys[k] !== b.keys[k]);
/** Opens one window with its own interface switch, closes it again and says what it changed. */
async function look(name, open, close) {
  const before = fingerprint(t), dice = t.draws();
  await t.act(open); await t.act(close);
  const now = fingerprint(t), rolled = Object.entries(t.draws()).filter(([k, n]) => n !== (dice[k] || 0)).map(([k, n]) => `${k} +${n - (dice[k] || 0)}`);
  const keys = changed(before, now);
  return rolled.length || keys.length ? [`${name}: ${[...rolled.map(r => `dice ${r}`), ...keys].join(', ')}`] : [];
}

test('opening the Co-Pilot windows draws no dice on any day', async () => {
  await t.start({ seed: 4242, experience: 'full' });
  await chooseControl(t, 'Advisor');
  const found = [];
  while (!t.over() && t.L().gameState.day <= 8) {
    for (const flag of ['showCoPilotRecommendationsModal', 'showCoPilotModal']) found.push(...await look(`day ${t.L().gameState.day} ${flag}`, l => l.updateUiState({ [flag]: true }), l => l.updateUiState({ [flag]: false })));
    await t.endDay();
  }
  assert.deepEqual(found, []);
});

for (const experience of ['explorer', 'nation', 'full']) test(`every window, layer and overlay can be looked at without changing a ${experience} match`, async () => {
  await t.start({ seed: 77, experience });
  if (experience === 'full') await chooseControl(t, 'Advisor');
  const c = t.challenges()[0]; if (c) await t.act(l => l.takeChallenge(c, 100));
  await t.endDay();
  const ui = t.L().uiState, flags = Object.keys(ui).filter(k => /^show[A-Z]/.test(k) && !ui[k]), found = [];
  assert.ok(flags.length > 40, `the windows were found (${flags.length})`);
  for (const layer of ['intelligence', 'lab', 'play']) found.push(...await look(`layer ${layer}`, l => l.setExperienceLayer(layer), () => {}));
  for (const flag of flags) found.push(...await look(flag, l => l.updateUiState({ [flag]: true }), l => l.updateUiState({ [flag]: false })));
  assert.deepEqual(found, [], `${found.length} of ${flags.length + 3} screens changed the match`);
});
