// A tab that is closed while the Co-Pilot plays: the match is the player's again, a standing order stays, and nothing moves by itself.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TIMER_SCALE } from '../../tools/live/boot.mjs';
import { agree, atlas, click, matchNow, replayAgrees, startOnAtlas, tidy, toMenu } from './atlas.mjs';
import { inPage, openPage, playPage } from './page.mjs';

const pilot = t => t.L().atlasDesk.pilot, mine = t => t.L().kernelGame.past().moves.filter(m => m.out.seat === 0), body = () => tidy(document.querySelector('.atlas-body')?.textContent), answer = () => tidy(document.querySelector('.atlas-answer')?.textContent);
const until = async (t, done, limit) => { for (let n = 0; n < limit / 100; n++) { if (done()) return true; await t.sleep(100 * TIMER_SCALE); } return done(); };
const pages = {
  async shut(t, { mode, contested }) {
    await toMenu(t); await startOnAtlas(t, { who: 1, seed: 91, mode, settings: { rivalTurnPace: 'normal', contestedRules: contested } }); await agree(t);
    const s = () => t.L().kernelGame.look();
    await t.act(l => l.atlasDesk.hand(t.g.pilotMandate({ s: s(), stake: null, aim: l.kernelGame.aim(), known: null }, { ...t.g.PILOT_DRAFT, task: 'money', days: 0 })), 20); // the standing order
    t.m.flushSync(() => t.L().atlasDesk.hand(t.g.pilotMandate({ s: s(), stake: null, aim: t.L().kernelGame.aim(), known: null }, { ...t.g.PILOT_DRAFT, days: 7, chance: 0, floor: 0, land: false })));
    assert.ok(await until(t, () => t.L().gameState.day === 2 && mine(t).filter(m => m.day === 2).length >= 1, 120000), 'it plays the second day'); await t.settle(12);
    return { day: t.L().gameState.day, moves: mine(t).length, playing: pilot(t).run !== null, order: pilot(t).told.order, journal: matchNow(t).journal };
  },
  async again(t) {
    const start = document.querySelector('[data-testid="atlas-setup"]'); assert.match(tidy(start?.textContent), /Day \d+ is waiting/);
    await click(t, start.querySelector('[data-move=resume]')); await t.waitFor(() => t.L().gameState.gameMode === 'game'); await t.settle(20);
    const run = pilot(t).told.run, order = pilot(t).told.order, first = { day: t.L().gameState.day, moves: mine(t).length, over: run?.over ?? null, order, playing: pilot(t).run !== null, busy: /^Playing for you/.test(body()) }, was = JSON.stringify(matchNow(t));
    await until(t, () => false, 20000); first.still = JSON.stringify(matchNow(t)) === was; first.buttons = atlas.moves().length;
    await click(t, document.querySelectorAll('.atlas-tabs [role=tab]')[1], 20); await click(t, [...document.querySelectorAll('.atlas-questions button')].find(b => tidy(b.textContent) === 'Play for me'), 20); first.says = answer();
    const cash = {}; assert.ok(await t.endDay()); await agree(t); cash[t.L().gameState.day] = [t.L().playerRef.current.money, t.L().aiPlayerRef.current.money]; first.next = t.L().gameState.day; first.evening = mine(t).filter(m => m.day === first.day && m.by === 'copilot').length;
    const go = document.querySelector('.atlas-dock .atlas-go:enabled'); if (go) { await click(t, go, 20); await agree(t); } replayAgrees(t, cash); return first;
  }
};

if (inPage) await playPage(pages);
else test('the tab is closed while days are handed over', { concurrency: 2 }, async all => {
  await Promise.all([{ mode: 'ai', contested: false }, { mode: 'ai', contested: true }].map(given => all.test(given.contested ? 'on a contested map' : 'in a Classic match', async () => {
    const shut = await openPage(import.meta.url, 'shut', { given }); assert.equal(shut.result.playing, true); assert.deepEqual(shut.errors, []);
    const again = await openPage(import.meta.url, 'again', { storage: shut.storage, atlas: true }), { result } = again; assert.deepEqual(again.errors, []);
    assert.equal(result.day, shut.result.day, 'the same day'); assert.equal(result.moves, shut.result.moves, 'every move it made is there'); assert.equal(result.playing, false, 'nobody plays for the player any more'); assert.equal(result.busy, false);
    assert.equal(result.over?.why, 'loaded'); assert.match(result.says, /^The match was opened again, so it is yours\./); assert.equal(result.still, true, 'nothing moves by itself'); assert.ok(result.buttons > 0, 'the player can go on');
    assert.deepEqual(result.order, shut.result.order, 'the standing order is as it was'); assert.equal(result.next, result.day + 1);
  })));
});
