// Where the Atlas is offered, going to the old page and back, buttons that were overtaken, and "Skip".
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { agree, atlas, click, matchNow, startOnAtlas, tidy, toMenu } from './atlas.mjs';

const t = await boot({ atlas: true });
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
const BASE = { winCondition: 'money', allowCashOut: false, dynamicWagerEnabled: false, externalTerritoriesEnabled: false, classicRulesV100: false, atlasPlayScreen: true };
const offered = () => !!document.querySelector('[data-testid="atlas-open"]');
const settingText = () => { const l = t.L(); return t.g.atlasMisfit(l.gameState, l.gameSettings, l.wp8State?.active === true); };

test('every match against one rival, alone, on tour or in a scenario is played on the Atlas; team matches, older rules and the territories stay on the old page', async () => {
  assert.equal(t.L().gameState.gameMode, 'game', 'a new browser begins with its first match');
  assert.ok(atlas.root(), 'on the Atlas'); assert.ok(atlas.root().querySelector('.atlas-lesson'), 'which teaches it'); assert.equal(settingText(), '');
  for (const match of [{ mode: 'ai' }, { mode: 'ai', settings: { contestedRules: true } }, { mode: 'single' }, { mode: 'grand_tour' }, ...t.g.PRESET_GAME_SCENARIOS.map(one => ({ scenario: one.id }))]) {
    await toMenu(t); await t.start({ seed: 77, ...match, settings: { ...BASE, contestedRules: false, ...match.settings } });
    assert.ok(atlas.root(), `on the Atlas: ${JSON.stringify(match)}`); assert.equal(settingText(), ''); assert.equal(atlas.root().querySelector('.atlas-lesson'), null, 'without lessons');
    assert.equal(tidy(atlas.root().querySelector('[role=tab]').textContent), t.L().playerRef.current.currentRegion, 'and the panel shows where you stand');
  }
  const places = [[{ mode: 'team_human_ai_vs_ai_ai' }, /Team matches/], [{ settings: { classicRulesV100: true } }, /older rules/], [{ settings: { externalTerritoriesEnabled: true } }, /territories/]];
  for (const [match, why] of places) {
    await toMenu(t);
    await t.start({ seed: 77, ...match, settings: { ...BASE, contestedRules: false, ...match.settings } });
    assert.equal(atlas.root(), null, `no Atlas: ${JSON.stringify(match)}`);
    assert.equal(offered(), false, 'and no button that leads there');
    assert.match(settingText(), why);
    assert.ok(t.buttons(/End Turn/).length > 0, 'the old page is there');
  }
  assert.deepEqual(t.errors, []);
});

test('to the old page and back: the same match, the same place on the map', async () => {
  await toMenu(t);
  await startOnAtlas(t, { who: 2, seed: 78, settings: BASE });
  await click(t, atlas.root().querySelector('.atlas-dock .atlas-go')); await agree(t);
  await click(t, atlas.root().querySelector('[data-place="TAS"]'));
  const before = matchNow(t), shown = atlas.title();
  await click(t, atlas.root().querySelector('.atlas-menu')); await click(t, atlas.button('menu:old-page')); await t.sleep(5); await t.settle(20);
  assert.equal(atlas.root(), null);
  assert.ok(offered(), 'the old page has a button that leads to the Atlas');
  assert.deepEqual(matchNow(t), before);
  await click(t, document.querySelector('[data-testid="atlas-open"]'));
  assert.equal(atlas.title(), shown, 'Tasmania is still open');
  assert.deepEqual(matchNow(t), before, 'the same match');
  assert.equal(JSON.parse(localStorage.getItem('aussie-adventure.v99.profile-settings') ?? '{}')?.settings?.atlasPlayScreen ?? true, true, 'the choice is kept in this browser');
  await click(t, atlas.root().querySelector('.atlas-dock .atlas-go')); await agree(t);
  assert.ok(matchNow(t).journal > before.journal, 'and it goes on');
});

test('a button that was overtaken does nothing but say so', async () => {
  await toMenu(t);
  await startOnAtlas(t, { who: 1, seed: 79, settings: BASE });
  const button = atlas.moves().find(b => /^try:/.test(b.dataset.move)); assert.ok(button);
  const cash = t.L().playerRef.current.money;
  // Three hours of work, faster than the screen can be drawn, and then the old button.
  await t.act(l => { for (let k = 0; k < 3; k++) l.kernelGame.press({ t: 'work' }, true); button.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })); });
  assert.equal(t.L().playerRef.current.money, cash + 150, 'only the work was done');
  assert.match(atlas.text('.atlas-news'), /That changed a moment ago|No actions left/);
  assert.equal(atlas.actions()[0], 0);
  const { entries } = t.L().gameStateLiveRef.current.journal;
  assert.equal(entries.filter(e => e[0] === 'm' && e[1] === 'hand').length, 3);
});

test('"Skip" shows the rival\'s turn at once and changes nothing in it', async () => {
  const nights = [];
  for (const skip of [false, true]) {
    await toMenu(t);
    await startOnAtlas(t, { who: 0, seed: 80, settings: BASE });
    const from = t.clock.now(), day = t.L().gameState.day;
    await click(t, atlas.button('end-day')); await agree(t);
    await t.waitFor(() => atlas.button('skip'), 4000);
    if (skip) await click(t, atlas.button('skip'));
    assert.ok(await t.waitFor(() => t.L().gameState.day > day && t.myTurn(), 30000)); await t.settle(20);
    nights.push({ took: t.clock.now() - from, now: matchNow(t) });
    assert.equal(atlas.text('.atlas-day b'), 'Day 2');
  }
  assert.deepEqual(nights[1].now, nights[0].now, 'the same turn');
  assert.ok(nights[1].took < nights[0].took * 0.6, `quicker: ${Math.round(nights[0].took)} ms, skipped ${Math.round(nights[1].took)} ms`);
  t.log(`the rival's turn takes ${Math.round(nights[0].took)} ms, skipped ${Math.round(nights[1].took)} ms`);
  assert.deepEqual(t.errors, []);
});
