// One forecast: every place that says how the match will end says the same, and none of them knows more than the player.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { agree, atlas, click, startOnAtlas, tidy, toMenu } from './atlas.mjs';
import { ask } from './ask.mjs';

const t = await boot({});
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const tab = n => click(t, [...atlas.root().querySelectorAll('[role=tab]')][n]);
const question = async text => { await click(t, [...atlas.root().querySelectorAll('.atlas-questions button')].find(b => text.test(b.textContent))); const said = tidy(atlas.root().querySelector('.atlas-answer').textContent); return said; };
async function type(text) {
  const field = atlas.root().querySelector('.atlas-ask input'); Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(field, text);
  await t.act(() => { field.form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true })); }, 8); return tidy(atlas.root().querySelector('.atlas-answer').textContent);
}
/** Follows the adviser for some days and stops in the middle of a day, before an attempt at a site. */
async function follow(days) {
  while (!t.over()) {
    for (let n = 0; n < 12; n++) {
      const s = t.L().kernelGame.look(), move = t.g.atlasBest(s, t.g.atlasStakes(s, null).bet); if (!move) break;
      if (s.day > days && n > 0 && move.t === 'challenge') return;
      await t.act(l => { l.kernelGame.press(move); }); await agree(t);
    }
    await t.endDay();
  }
}

test('the chance to win and the likely finish are the same in every place', async () => {
  await toMenu(t); await startOnAtlas(t, { who: 2, seed: 91 }); await follow(6);
  const g = t.g, s = t.L().kernelGame.look(), said = t.L().kernelGame.outlook(), chance = g.atlasChance(said.chance), rival = tidy(t.L().kernelGame.opponent(s)), end = tidy(g.atlasAbout(s, said.ahead.at(-1)[1], true)), mine = tidy(g.atlasAbout(s, said.end[0]));
  const places = { 'the summary': atlas.text('.atlas-outlook') };
  await tab(1);
  places['the reason of the advice'] = atlas.text('.atlas-reason');
  places['"Which plan is best?"'] = await question(/^Which plan/); places['typed "am i winning"'] = await type('am i winning');
  for (const [where, text] of Object.entries(places)) assert.ok(text.includes(chance), `${where} says ${chance}: ${text}`);
  await tab(2); const plan = tidy(atlas.root().querySelector('.atlas-body').innerHTML); assert.ok(plan.includes(`Likely finish ${end}`), 'the chart names the likely finish');
  await tab(1); const five = await type('what is the plan for the next five days'); await tab(2); const outlook = tidy(g.atlasAbout(s, said.ahead[4][1], true)); assert.ok(five.includes(outlook) && atlas.text('.atlas-body').includes(outlook), 'the five-day outlook, too');

  // The old page and its windows.
  await t.act(l => l.setGameSettings(now => ({ ...now, atlasPlayScreen: false, aiCommandCenterUiEnabled: true }))); await t.settle(20); assert.equal(atlas.root(), null);
  const answer = await ask(t, 'am i winning'); assert.ok(tidy(answer.text).includes(chance), answer.text); assert.ok(tidy(answer.text).includes(mine));
  const everything = () => { const page = document.body.cloneNode(true); page.querySelectorAll('style, script').forEach(x => x.remove()); return tidy(page.textContent); };
  for (const mode of ['simple', 'detailed']) {
    await t.act(l => l.updateUiState({ showAiCommandCenterModal: true, aiCommandCenterViewMode: mode, aiCommandCenterActiveTab: 'overview' })); await t.settle(20);
    assert.match(everything(), new RegExp(`Win chance:? ?${chance}`), `the Command Center (${mode})`); assert.ok(everything().includes(`Likely finish ${end}`)); { const m = /.{0,80}(Win Probability|Win Trajectory|On Track for Day|pts delta).{0,80}/.exec(everything()); assert.equal(m?.[0] ?? '', '', 'nothing invented'); }
  }
  const best = g.atlasBest(s, g.atlasStakes(s, null).bet), advice = () => tidy(document.querySelector('[data-testid="match-advice"]')?.textContent);
  for (const change of [{ aiCommandCenterViewMode: 'simple' }, { aiCommandCenterViewMode: 'detailed', aiCommandCenterActiveTab: 'next_move' }]) { await t.act(l => l.updateUiState(change)); await t.settle(20); assert.ok(advice().includes(g.atlasMoveOf(s, best, '').title), `it recommends what the adviser recommends: ${advice()}`); assert.doesNotMatch(everything(), /Consolidate Regional|Tactical Alternative/); }
  await t.act(l => l.updateUiState({ showAiCommandCenterModal: false, showLiveControlCenter: true, liveControlCenterTab: 'simulation' })); await t.settle(20);
  const card = tidy(document.querySelector('[data-testid="match-outlook"]')?.textContent); assert.ok(card.includes(`Win chance: ${chance}`), card); assert.ok(card.includes(`${rival}: `)); assert.doesNotMatch(everything(), /% Win Prob/);
  await t.act(l => l.updateUiState({ showLiveControlCenter: false })); assert.deepEqual(t.errors, []);
});

test('the forecast, the advice and the answers read only what the player can see', () => {
  const l = t.L(), g = t.g, live = { gameState: { ...l.gameStateLiveRef.current, worldReaction: l.swrState }, player: l.playerRef.current, ai: l.aiPlayerRef.current, settings: l.gameSettings }, read = new Set();
  const watch = (value, into) => new Proxy(value, { get: (o, key) => { if (typeof key === 'string') into.add(key); return o[key]; }, has: (o, key) => { if (typeof key === 'string') into.add(key); return key in o; }, ownKeys: () => { throw new Error('nobody goes through everything'); } });
  const s = g.kernelRead({ ...live, gameState: watch(live.gameState, read) }), hidden = /memor|mood|personal|plan|strateg|relation|communicat|intent|seed|rng|thought|reason|goal|target/i;
  assert.deepEqual([...read].filter(key => hidden.test(key)), [], 'of the match nothing hidden is read');
  for (const key of ['day', 'season', 'weather', 'marketTrend', 'resourcePrices', 'regionDeposits']) assert.ok(read.has(key), key);

  // The same position with another rival behind the same board: another memory, mood and seed, other dice to come.
  const say = () => { const k = t.L().kernelGame, now = k.look(); return JSON.stringify([k.outlook(), g.atlasBest(now, g.atlasStakes(now, null).bet), g.atlasHeading(now), g.kernelPrint(now)]); }, before = say();
  assert.equal(g.kernelPrint(s), g.kernelPrint(t.L().kernelGame.look()));
  const dice = g.globalRngRegistry.exportStreamStates();
  const secret = Object.fromEntries(Object.keys(live.gameState).filter(key => hidden.test(key) || /^ai[A-Z]/.test(key) && key !== 'aiDifficulty' && key !== 'aiPlayer').map(key => [key, undefined])); assert.ok(Object.keys(secret).length > 5, Object.keys(secret).join(' '));
  const inside = Object.fromEntries(Object.keys(live.ai).filter(key => hidden.test(key)).map(key => [key, 'planted']));
  return t.act(x => { x.dispatchGameState({ type: 'UPDATE_GAME_STATE', payload: { ...secret, matchSeed: 424242, aiMemoriesByActor: { ai: { planted: true } }, aiMood: 'planted' } }); x.setAiPlayer(was => ({ ...was, ...inside, personality: 'planted', memory: ['planted'], strategy: 'planted' })); }).then(() => {
    assert.equal(t.L().aiPlayerRef.current.memory[0], 'planted'); assert.equal(t.L().gameState.matchSeed, 424242);
    for (let n = 0; n < 9; n++) for (const stream of ['Combat', 'Mining', 'RivalLuck', 'AIReasoning', 'Markets']) g.globalRngRegistry.draw(stream);
    try { assert.equal(say(), before, 'says exactly the same'); } finally { g.globalRngRegistry.importStreamStates(dice); }
  });
});
