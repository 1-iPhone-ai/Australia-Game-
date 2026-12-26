// The Atlas at the end of a match: the map stays, the winner is named, the reasons add up, and there is a way to the next match.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { agree, atlas, click, lookAround, matchNow, replayAgrees, startOnAtlas, tidy } from './atlas.mjs';

const t = await boot({});
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
const signed = text => { const m = /([−+]?)\$?([\d,.]+)/.exec(tidy(text)); return m ? (m[1] === '−' ? -1 : 1) * Number(m[2].replace(/,/g, '')) : NaN; };

/** Plays with the button of the action bar until the match is over. */
async function playOut() {
  const cash = {};
  for (let day = 0; day < 40 && !t.over(); day++) {
    cash[t.L().gameState.day] = [t.L().playerRef.current.money, t.L().aiPlayerRef.current.money];
    for (let n = 0; n < 14; n++) { const go = atlas.root()?.querySelector('.atlas-dock .atlas-go:enabled'); if (!go) break; await click(t, go, 4); await agree(t); }
    if (!await t.endDay()) throw new Error(`stuck on day ${t.L().gameState.day}`);
  }
  return cash;
}

for (const [who, name, mode, goal] of [[0, 'Tourist', 'ai', 'money'], [1, 'Businessman', 'ai', 'netWorth'], [2, 'Explorer', 'ai', 'regions'], [3, 'Scientist', 'ai', 'challenges'], [0, 'Tourist alone', 'single', 'money']]) {
  test(`${name}, ${goal}: a whole match ends on the map with reasons that add up`, async () => {
    await startOnAtlas(t, { who, seed: 321 + who, mode, settings: { winCondition: goal } });
    const cash = await playOut(), root = atlas.root();
    assert.ok(root, 'the Atlas is still on the screen');
    assert.equal(t.L().gameState.gameMode, 'end');
    replayAgrees(t, cash);
    assert.ok(root.querySelectorAll('[data-place]').length === 8, 'with its map');
    const end = root.querySelector('.atlas-dock .atlas-dark'), [you, foe] = atlas.scores();
    assert.ok(end.disabled, 'End day is off');
    assert.equal(tidy(root.querySelector('[role=tab][aria-selected=true]').textContent), 'Adviser');
    if (mode === 'single') { assert.match(atlas.text('.atlas-dock'), /You finished with \$[\d,]+\./); assert.equal(foe, undefined); }
    else {
      const says = atlas.text('.atlas-dock'), lead = you - foe;
      assert.match(says, lead > 0 ? /You won the match/ : lead < 0 ? /\S+ won the match/ : /won the match/, `${says} at ${you} to ${foe}`);
      assert.match(atlas.text('.atlas-questions [aria-pressed=true]'), lead > 0 ? /^Why did you win\?$/ : lead < 0 ? /^Why did you lose\?$/ : /^Why did you (win|lose)\?$/);
      const bars = [...root.querySelectorAll('.atlas-answer .atlas-bars li b')].map(b => signed(b.textContent));
      if (goal === 'money') { const names = [...root.querySelectorAll('.atlas-answer .atlas-bars li span:first-child')].map(e => tidy(e.textContent)); assert.equal(bars.length, names.includes('Extra actions') ? 4 : 3, names.join(', ')); assert.equal(bars.reduce((a, b) => a + b, 0), lead, `${bars.join(' + ')} is the lead of ${lead}`); }
    }
    const before = matchNow(t);
    await lookAround(t);
    assert.deepEqual(matchNow(t), before, 'looking around after the match changes nothing');
    assert.deepEqual(t.errors, []);
  });
}

test('the full results open beside it, and the way back to the map', async () => {
  await startOnAtlas(t, { who: 0, seed: 55, mode: 'ai', settings: { winCondition: 'money' } });
  await playOut();
  await click(t, atlas.button('results'));
  assert.equal(atlas.root(), null, 'the results take the whole page');
  assert.match(t.text('body'), /Return to Menu/);
  await t.press('Back to the map');
  assert.match(atlas.text('.atlas-dock'), /won the match/);
});
test('"New match" starts another one like it', async () => {
  const seed = t.g.globalRngRegistry.masterSeed;
  await click(t, atlas.button('new-match'));
  await t.waitFor(() => t.L().gameState.gameMode === 'game' && t.L().gameState.day === 1); await t.settle();
  assert.match(atlas.text('.atlas-day'), /^Day 1/, 'on the Atlas again');
  assert.notEqual(t.g.globalRngRegistry.masterSeed, seed, 'with dice of its own');
  assert.equal(t.L().gameStateLiveRef.current.journal?.entries.length ?? 0, 0, 'and an empty journal');
  assert.deepEqual(t.errors, []);
});
