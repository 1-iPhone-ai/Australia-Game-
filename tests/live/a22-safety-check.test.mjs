// The safety check on the map: one question before a move that could strand or ruin the player, with a safer move and "Do it anyway".
// It never stops anybody, it does not ask twice for the same reason on a day, and it can be switched off. Beside it: the morning hint.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { agree, atlas, click, matchNow, replayAgrees, startOnAtlas, tidy, toMenu } from './atlas.mjs';

const t = await boot({ clock: 'virtual' }), g = t.g;
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
const at = selector => document.querySelector(selector), money = () => t.L().playerRef.current.money, now = () => t.L().kernelGame.look(), left = () => atlas.actions()[0];
const give = (cash, more = {}) => t.act(l => l.dispatchPlayer({ type: 'MERGE_STATE', payload: { money: cash, inventory: [], ...more } }), 30);
const broke = nights => t.act(l => l.dispatchGameState({ type: 'UPDATE_GAME_STATE', payload: { bankruptcyTracker: { ...(l.gameState.bankruptcyTracker ?? {}), player: nights } } }), 30);
const asked = () => at('[data-testid="atlas-question"]'), text = () => tidy(asked()?.textContent), answer = key => click(t, at(`[data-testid="atlas-question"] footer [data-move="${key}"]`), 40);
const closeIt = () => click(t, at('[data-testid="atlas-question"] header button'), 40), end = () => click(t, at('.atlas-dock [data-move="end-day"]'), 40);
const tab = n => click(t, document.querySelectorAll('.atlas-tabs [role=tab]')[n], 20), stake = n => click(t, [...document.querySelectorAll('.atlas-segments button')].find(b => tidy(b.textContent) === `$${n}`), 20);
const press = name => { t.m.flushSync(() => window.dispatchEvent(new window.KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }))); return t.settle(40); };
/** The attempts that can be pressed here, with their odds. */
const tries = () => [...document.querySelectorAll('.atlas-site [data-move^="try:"]')].map(b => ({ b, key: b.dataset.move, chance: g.kernelChance(now(), 0, Number(b.dataset.move.split(':')[1])) })), poor = () => tries().find(x => x.chance < 0.495);
const last = () => t.L().kernelGame.past().moves.at(-1).out;
const begin = async (more = {}) => { await toMenu(t); await startOnAtlas(t, { who: 0, seed: 77, mode: 'ai', difficulty: 'medium', ...more, settings: { rivalTurnPace: 'instant', moveCheck: 'quiet', ...more.settings } }); };

test('a large stake on poor odds is asked about once, and every button does what it says', async () => {
  await begin(); await tab(0); await give(560); await stake(500);
  const first = poor(); assert.ok(first, 'a site with poor odds is open'); const before = matchNow(t);
  await click(t, first.b, 40); assert.match(text(), /^A lot of money on poor odds/); assert.match(text(), /You would stake \$500 of your \$560, and it fails \d+% of the time/); assert.deepEqual(matchNow(t), before, 'the question changes nothing');
  await closeIt(); assert.equal(asked(), null); assert.deepEqual(matchNow(t), before, 'closing it neither');
  await click(t, poor().b, 40); assert.match(tidy(at('[data-testid="atlas-question"] footer [data-move="safer"]').textContent), /instead/);
  await answer('safer'); assert.equal(asked(), null); assert.equal(last().move.t, 'challenge'); assert.ok(last().move.stake < 500, `$${last().move.stake}`); assert.equal(left(), 2);

  await begin(); await tab(0); await give(560); await stake(500); const again = poor(); assert.equal(again.key, first.key, 'the same match again'); await click(t, again.b, 40); assert.ok(asked()); await answer('confirm');
  assert.equal(`try:${last().move.site}:${last().move.stake}`, again.key, 'exactly this move'); assert.equal(left(), 2); assert.equal(asked(), null);
  await give(560); await stake(500); const second = poor(); assert.ok(second && second.key.endsWith(':again'), 'the Tourist may try again'); assert.equal(g.mindGuard(now(), [{ ...last().move, retry: true }], { promises: [], land: false, final: null })[0]?.level, 'ask', 'as dangerous as before');
  await click(t, second.b, 40); assert.equal(asked(), null, 'the same reason is not asked about twice on a day'); assert.equal(last().move.retry, true);
  assert.deepEqual(t.errors, []);
});

test('a trip that strands the player is asked about', async () => {
  await begin({ seed: 78 }); await give(900); await click(t, at('[data-place="TAS"]'), 30); const trip = at('.atlas-body [data-move^="travel:"]'); assert.ok(trip);
  await click(t, trip, 40); assert.match(text(), /^You would be stuck there/); assert.notEqual(t.L().playerRef.current.currentRegion, 'TAS'); await answer('confirm');
  assert.equal(t.L().playerRef.current.currentRegion, 'TAS'); assert.equal(asked(), null, 'one question, not two'); assert.deepEqual(t.errors, []);
});

test('the evening: a third broke night is asked about by button and by key, and the match goes on or ends as chosen', async () => {
  await begin({ seed: 79 }); await give(20); await broke(2);
  await end(); assert.match(text(), /^The match would end tonight/); assert.equal(t.L().gameState.day, 1); await closeIt();
  await press(' '); assert.match(text(), /^The match would end tonight/, 'the space bar asks the same'); assert.match(tidy(at('[data-testid="atlas-question"] footer [data-move="safer"]').textContent), /Work for wages/, 'one action is enough to be safe');
  await answer('safer'); assert.equal(money(), 70); assert.equal(asked(), null); await give(0, { loans: [] }); await end(); assert.match(tidy(at('[data-testid="atlas-question"] footer [data-move="safer"]').textContent), /Work for wages/, '$50 are just enough');
  await closeIt(); await give(0, { loans: [{ id: 'one', amount: 500, accrued: 0 }] }); await end(); assert.match(tidy(at('[data-testid="atlas-question"] footer [data-move="safer"]').textContent), /Borrow \$500/, 'wages do not pay the interest'); await closeIt(); await give(20, { loans: [] }); await end(); await answer('safer'); assert.equal(asked(), null); assert.equal(t.L().gameState.day, 1, 'the safer move does not end the day');
  await give(20, { loans: [] }); await broke(2); await end(); await answer('confirm'); await t.waitFor(() => t.over(), 60000); assert.ok(t.over(), 'without the safer move the match ends'); assert.deepEqual(t.errors, []);
});

test('the setting: never, real danger, every cost', async () => {
  await begin({ settings: { moveCheck: 'off' } }); await tab(0); await give(560); await stake(500); await click(t, poor().b, 40); assert.equal(asked(), null, 'switched off'); assert.equal(left(), 2);
  const r = () => now().rules.tables.regions.indexOf('TAS'), costs = (s = now()) => g.mindGuard(s, [{ t: 'travel', to: r() }], { promises: [], land: false, final: null });
  /** So much cash that the way on can be paid, but no stake beside it. */
  const tight = () => { for (let cash = 900; cash < 2500; cash += 10) { const s = g.kernelCopy(now()); s.sides[0].cash = cash; const found = costs(s); if (found.length > 0 && found.every(x => x.level === 'note')) return cash; } return assert.fail('no such sum'); };
  for (const care of ['quiet', 'careful']) {
    await begin({ seed: 80, settings: { moveCheck: care } }); await give(1000); await give(tight()); await click(t, at('[data-place="TAS"]'), 30); const found = costs(); assert.ok(found.length > 0 && found.every(x => x.level === 'note'), 'a cost, no danger: ' + JSON.stringify(found));
    assert.match(tidy(at('.atlas-body').textContent), /and the way on costs at least \$\d+/, 'it stands beside the button'); await click(t, at('.atlas-body [data-move^="travel:"]'), 40);
    assert.equal(asked() !== null, care === 'careful', care); if (asked()) await answer('confirm'); assert.equal(t.L().playerRef.current.currentRegion, 'TAS');
  }
  assert.deepEqual(t.errors, []);
});

test('unused actions: the game asks as before, with the note of the check instead of the older Guardian', async () => {
  await begin({ seed: 81, settings: { guardianAiSettings: { ...g.createDefaultGuardianAiSettings(), enabled: true } } }); await give(900, { loans: [{ id: 'a', amount: 500, accrued: 125 }] });
  await end(); assert.match(text(), /End the day\?/); assert.doesNotMatch(text(), /Guardian|AP\b/); const evening = g.mindGuardEvening(now(), { promises: [] }), said = tidy(at('[data-testid="atlas-question"] [role=alert]')?.textContent);
  assert.equal(said, evening.length > 0 ? tidy(g.guardNote(now(), evening)) : ''); await answer('confirm'); await t.waitFor(() => t.L().gameState.day === 2 && t.myTurn(), 60000); assert.equal(t.L().gameState.day, 2); assert.deepEqual(t.errors, []);
});

test('the morning points out one thing at most, leads there, and does not repeat itself', async () => {
  await begin({ seed: 7303, who: 2, settings: { contestedRules: true, moveCheck: 'off' } }); let shown = 0, before = ''; const cash = { 1: [money(), t.L().aiPlayerRef.current.money] };
  for (let day = 1; day <= 15 && !t.over(); day++) {
    const seen = document.querySelectorAll('.atlas-hint'); assert.ok(seen.length <= 1, 'one line at most');
    if (seen.length === 1) {
      const line = tidy(seen[0].querySelector('span').textContent), button = seen[0].querySelector('button'), was = matchNow(t); assert.notEqual(line, before, 'not the same on two mornings in a row'); before = line; shown++;
      assert.match(line, /^(Tonight half of all influence is gone|\w+ stands in )/); await click(t, button, 20); assert.deepEqual(matchNow(t), was, 'looking changes nothing'); assert.equal(at('.atlas-brief'), null);
      assert.equal(`go:${t.L().atlasDesk.read().ui.region}`, button.dataset.move); assert.equal(atlas.tab(), t.L().atlasDesk.read().ui.region);
    } else before = '';
    for (let n = 0; n < 10 && !t.over(); n++) { const go = at('.atlas-dock .atlas-go:enabled'); if (!go || go.dataset.move?.startsWith('extra')) break; await click(t, go, 6); await agree(t); }
    assert.ok(await t.endDay(60000), `day ${day} ends`); if (!t.over()) cash[t.L().gameState.day] = [money(), t.L().aiPlayerRef.current.money];
  }
  assert.ok(shown >= 1, 'at least one hint in fifteen days'); replayAgrees(t, cash); assert.deepEqual(t.errors, []);
});

test('who looked at the plan in the evening is told in the morning when it changed, and why', async () => {
  await begin({ seed: 7304, who: 1, settings: { contestedRules: true, moveCheck: 'off' } }); const cash = { 1: [money(), t.L().aiPlayerRef.current.money] }, seen = { told: 0, silent: 0 };
  const line = () => [...document.querySelectorAll('.atlas-body p')].map(p => tidy(p.textContent)).find(words => words.startsWith('Yesterday this day')) ?? '', rests = [4, 7]; // days on which nobody looks at the plan
  for (let day = 1; day <= 11 && !t.over(); day++) {
    const { morning } = t.L().atlasDesk;
    if (rests.includes(day)) await tab(0); else {
      await tab(2); const was = matchNow(t), words = line();
      if (day === 1 || rests.includes(day - 1) || day === 10) { assert.equal(morning, null, `day ${day}`); assert.equal(words, ''); }
      else { assert.equal(morning?.day, day, `day ${day}`); if (words === '') seen.silent++; else { seen.told++; assert.ok(words.startsWith(`Yesterday this day was to begin with “${morning.title}”. `), words); assert.notEqual(tidy(at('.atlas-steps li b')?.textContent), morning.title); } }
      assert.deepEqual(matchNow(t), was, 'looking changes nothing');
    }
    if (day === 9) { // away from the plan, and not back to it
      const { regions } = now().rules.tables, own = regions.findIndex((_, r) => r !== now().sides[0].region && g.kernelRefusal(now(), 0, { t: 'travel', to: r }) === null && !t.L().atlasDesk.planned.some(step => step.move.t === 'travel' && step.move.to === r)); await click(t, at(`[data-place="${regions[own]}"]`), 30);
      await click(t, at('.atlas-body [data-move^="travel:"]'), 40); await agree(t); assert.equal(now().sides[0].region, own); await tab(0);
    }
    else for (let n = 0; n < 10 && !t.over(); n++) { const go = at('.atlas-dock .atlas-go:enabled'); if (!go || go.dataset.move?.startsWith('extra')) break; await click(t, go, 6); await agree(t); }
    if (day !== 9 && !rests.includes(day)) await tab(2); if (rests.includes(day + 1)) await tab(0); assert.ok(await t.endDay(60000), `day ${day} ends`); await agree(t); if (!t.over()) cash[t.L().gameState.day] = [money(), t.L().aiPlayerRef.current.money];
  }
  assert.ok(seen.told >= 1 && seen.silent >= 1, JSON.stringify(seen)); await click(t, at('.atlas-dock .atlas-go:enabled') ?? at('.atlas-dock [data-move="end-day"]'), 20); await agree(t); replayAgrees(t, cash); assert.deepEqual(t.errors, []);
});
