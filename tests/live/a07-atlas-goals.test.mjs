// The Atlas in a match that is not about money: the adviser plays for what the match counts, and says so.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { agree, atlas, click, matchNow, startOnAtlas, tidy, toMenu } from './atlas.mjs';

const t = await boot({});
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
const state = () => t.L().kernelGame.look(), go = () => atlas.root()?.querySelector('.atlas-dock .atlas-go:enabled');
const openTab = async n => click(t, atlas.root().querySelectorAll('[role=tab]')[n]);

test('regions: following the adviser takes regions, at the price it names', async () => {
  await toMenu(t); await startOnAtlas(t, { who: 1, seed: 7301, settings: { winCondition: 'regions' } });
  const g = t.g, told = []; let most = 0;
  for (let day = 0; day < 9 && !t.over(); day++) {
    for (let n = 0; n < 16; n++) {
      const button = go(); if (!button) break;
      const stake = /^stake:(\d+):(\d+)$/.exec(button.dataset.move);
      if (stake) {
        await openTab(1);
        const reason = atlas.text('.atlas-body p'), before = state(), region = Number(stake[1]), name = tidy(button.textContent), holder = g.kernelHolder(before, region);
        assert.match(name, /^Hold /); assert.match(reason, /^This match counts regions\./);
        assert.match(reason, holder === 1 ? / holds .+: \$[\d,]+ takes it over, one more for you and one less for / : /Nobody holds .+ yet: \$[\d,]+ takes it\./);
        await click(t, atlas.root().querySelector('.atlas-sheet button.atlas-main')); await agree(t);
        const now = state();
        assert.equal(g.kernelHolder(now, region), 0, `${name}: the region is yours`); assert.equal(before.sides[0].cash - now.sides[0].cash, Number(stake[2]), 'for the amount on the button');
        assert.match(atlas.root().querySelector(`[data-place="${now.rules.tables.regions[region]}"]`).getAttribute('aria-label'), /you hold it/);
        told.push(reason);
      } else { await click(t, button); await agree(t); }
    }
    most = Math.max(most, g.kernelGoalValue(state(), 0, 'regions'));
    assert.ok(await t.endDay());
  }
  assert.ok(told.length >= 4, `${told.length} regions taken in nine days`); assert.ok(most >= 3, `at most ${most} held at once`);
  assert.deepEqual(t.errors, []);
});

test('the plan and the other good moves speak of regions too', async () => {
  while (!t.over() && !go()) assert.ok(await t.endDay());
  await openTab(2);
  const plan = atlas.text('.atlas-sheet'), s = state();
  assert.match(plan, /These steps bring \+\d+ regions? by the end of day \d+, unless \S+ stakes more\.|The next few days/);
  for (const row of atlas.root().querySelectorAll('.atlas-facts li')) { const text = tidy(row.textContent); if (/^Travel to /.test(text)) assert.match(text, /fare\. (You hold it|(Nobody|\S+) holds it: \$[\d,]+ takes it)/); }
  assert.equal(atlas.scores()[0], t.g.kernelGoalValue(s, 0, 'regions'));
});

test('remarks of the older assistants stay in the message history', async () => {
  const before = matchNow(t).state;
  await t.act(l => l.addNotification('🧠 A remark about the match', 'warning', true, 'system', true));
  assert.ok(t.messages.some(m => /A remark about the match/.test(m.text)), 'it is a message like any other');
  assert.ok(!document.body.textContent.includes('A remark about the match'), 'but it does not cover the map');
  await t.act(l => l.addNotification('Something needs your attention', 'warning', true, 'system'));
  assert.ok(document.body.textContent.includes('Something needs your attention'), 'a warning is shown');
  assert.deepEqual(matchNow(t).state, before);
});

test('challenges: points stand beside the money, and the adviser collects them', async () => {
  await toMenu(t); await startOnAtlas(t, { who: 3, seed: 7302, settings: { winCondition: 'challenges' } });
  assert.match(tidy(atlas.root().querySelector('.atlas-site-text').textContent), /^(100% win \$[\d,]+ and \d points?(?!, lose)|\d+% win \$[\d,]+ and \d points?, lose \$[\d,]+)/); // the Scientist's first site here is a certain win, and that risks nothing
  for (let day = 0; day < 5; day++) {
    for (let n = 0; n < 24; n++) {
      const button = go(); if (!button) break;
      const site = /^try:(\d+):/.exec(button.dataset.move), points = t.g.kernelGoalValue(state(), 0, 'challenges');
      await click(t, button); await agree(t);
      if (site) { const won = state().sides[0].closed[Number(site[1])] === 1; assert.equal(t.g.kernelGoalValue(state(), 0, 'challenges') - points, won ? state().rules.tables.sites[Number(site[1])].points : 0); }
    }
    assert.ok(await t.endDay());
  }
  const [you, foe] = atlas.scores();
  assert.equal(you, t.g.kernelGoalValue(state(), 0, 'challenges')); assert.ok(you > foe, `${you} points against ${foe}`);
  assert.deepEqual(t.errors, []);
});
