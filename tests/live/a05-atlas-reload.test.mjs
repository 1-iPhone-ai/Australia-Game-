// Closing the tab: a match that is shut in the middle of a day, with a second chance open, or while the rival plays, goes on from the start page and ends exactly as it would have.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agree, atlas, click, matchNow, replayAgrees, startOnAtlas, tidy, toMenu } from './atlas.mjs';
import { inPage, openPage, playPage } from './page.mjs';

const SETTINGS = { winCondition: 'money', allowCashOut: false, dynamicWagerEnabled: false };
/** Plays like somebody who follows the action bar. `stop` is asked before every press; true = leave everything as it is. */
async function play(t, cash, stop = () => false) {
  while (!t.over()) {
    const l = t.L(); cash[l.gameState.day] = [l.playerRef.current.money, l.aiPlayerRef.current.money];
    for (let k = 0; k < 20; k++) {
      if (stop()) return;
      const go = atlas.root().querySelector('.atlas-dock .atlas-go:enabled'); if (!go) break;
      await click(t, go, 12); await agree(t);
    }
    if (stop('evening')) return;
    assert.ok(await t.endDay());
  }
}
const pages = {
  async whole(t, { who, seed, mode, contested = false }) { const cash = {}; await toMenu(t); await startOnAtlas(t, { who, seed, mode, settings: { ...SETTINGS, contestedRules: contested } }); await play(t, cash); replayAgrees(t, cash); return { now: matchNow(t), cash }; },
  /** Plays until the moment asked for, then the tab is gone. */
  async until(t, { who, seed, mode, moment, contested = false }) {
    await toMenu(t); await startOnAtlas(t, { who, seed, mode, settings: { ...SETTINGS, contestedRules: contested } });
    let used = 0;
    await play(t, {}, when => {
      const day = t.L().gameState.day;
      if (moment === 'second chance') return day >= 3 && t.L().kernelGame.secondChance() !== null;
      if (moment === 'middle of a day') return day === 5 && ++used === 3;
      return when === 'evening' && day === 4;
    });
    const day = t.L().gameState.day, open = t.L().kernelGame.secondChance();
    if (moment === 'rival plays') { await t.act(l => l.handleEndTurn({ skipConfirm: true }), 2); const busy = await t.waitFor(() => t.L().gameState.currentTurn === 'ai' && (t.L().aiPlayerRef.current.actionsUsedThisTurn > 0 || t.L().gameState.isAiThinking), 3000); assert.ok(busy, 'the rival is playing'); }
    return { day, open, moves: matchNow(t).journal, cash: [t.L().playerRef.current.money, t.L().aiPlayerRef.current.money] };
  },
  /** A new tab: the start page offers the match, and it goes on. */
  async again(t) {
    const cash = {}, start = document.querySelector('[data-testid="atlas-setup"]'); assert.ok(start, 'the start page with the map');
    assert.match(tidy(start.textContent), /Day \d+ is waiting/);
    await click(t, start.querySelector('[data-move=resume]')); await t.waitFor(() => t.L().gameState.gameMode === 'game'); await t.settle(20);
    assert.ok(atlas.root(), 'on the Atlas, as before');
    const first = { day: t.L().gameState.day, open: t.L().kernelGame.secondChance(), offer: atlas.moves().some(b => /:again$/.test(b.dataset.move)), cash: [t.L().playerRef.current.money, t.L().aiPlayerRef.current.money] };
    await play(t, cash);
    delete cash[first.day]; // noted in the middle of that day, not in the morning
    replayAgrees(t, cash);
    return { first, now: matchNow(t), cash };
  }
};

if (inPage) await playPage(pages);
else {
  const MATCHES = [{ who: 0, seed: 611, mode: 'ai', moment: 'second chance' }, { who: 2, seed: 612, mode: 'ai', moment: 'middle of a day' }, { who: 1, seed: 613, mode: 'ai', moment: 'rival plays' }, { who: 3, seed: 614, mode: 'single', moment: 'middle of a day' },
    { who: 0, seed: 615, mode: 'ai', moment: 'second chance', contested: true }, { who: 3, seed: 616, mode: 'ai', moment: 'rival plays', contested: true }];
  test('a closed tab loses nothing', { concurrency: 2 }, async all => { await Promise.all(MATCHES.map(given => all.test(`${['Tourist', 'Businessman', 'Explorer', 'Scientist'][given.who]}${given.mode === 'single' ? ' alone' : given.contested ? ' on a contested map' : ''}: the tab closes (${given.moment}) and the match ends as if it had not`, async () => {
    const [whole, shut] = await Promise.all([openPage(import.meta.url, 'whole', { given }), openPage(import.meta.url, 'until', { given })]);
    const again = await openPage(import.meta.url, 'again', { storage: shut.storage, atlas: true });
    const { first } = again.result;
    assert.equal(first.day, shut.result.day, 'the same day');
    assert.deepEqual(first.open, shut.result.open, 'the same second chance');
    if (given.moment === 'second chance') { assert.ok(first.open); assert.ok(first.offer, 'and its button is there'); }
    if (given.moment !== 'rival plays') assert.deepEqual(first.cash, shut.result.cash);
    assert.deepEqual(again.result.now.state, whole.result.now.state, 'the same end');
    for (const [day, cash] of Object.entries(again.result.cash)) assert.deepEqual(cash, whole.result.cash[day], `the same cash on day ${day}`);
    assert.deepEqual([...whole.errors, ...shut.errors, ...again.errors], []);
  }))); });
}
