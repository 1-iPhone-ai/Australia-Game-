// Looking back on the Atlas: every day already played is shown with the cash, the places and the reasons of that morning, and nothing changes the match.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { agree, atlas, click, matchNow, startOnAtlas, tidy } from './atlas.mjs';

const t = await boot({});
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));
const signed = text => { const m = /([−+]?)\$?([\d,.]+)/.exec(tidy(text)); return m ? (m[1] === '−' ? -1 : 1) * Number(m[2].replace(/,/g, '')) : NaN; };
const tabTo = name => click(t, [...atlas.root().querySelectorAll('[role=tab]')].find(b => tidy(b.textContent) === name));
const mornings = {};

/** Plays `days` days with the action bar's button, or to the end of the match, and notes every morning. */
async function play(days) {
  for (let n = 0; n < days && !t.over(); n++) {
    const l = t.L();
    mornings[l.gameState.day] = { cash: [l.playerRef.current.money, l.aiPlayerRef.current.money], at: [l.playerRef.current.currentRegion, l.aiPlayerRef.current.currentRegion], won: (l.playerRef.current.completedThisSeason || []).length, scores: atlas.scores() };
    for (let k = 0; k < 14; k++) { const go = atlas.root().querySelector('.atlas-dock .atlas-go:enabled'); if (!go) break; await click(t, go, 4); await agree(t); }
    assert.ok(await t.endDay());
  }
}
/** Holds the day on the screen against the morning noted when it was played. */
async function sameAsPlayed(day) {
  const was = mornings[day], root = atlas.root();
  assert.equal(atlas.text('.atlas-day b'), `Day ${day}`);
  assert.deepEqual(atlas.scores(), was.scores, `the scores of day ${day}`);
  assert.deepEqual(atlas.scores(), was.cash, `the cash of day ${day}`);
  assert.equal(atlas.moves().length, 0, 'nothing can be played on an earlier day');
  assert.match(atlas.text('.atlas-body h3'), new RegExp(`^Day ${day}, as it was`));
  assert.ok(root.querySelectorAll('.atlas-log li').length > 0, `something happened on day ${day}`);
  await click(t, [...root.querySelectorAll('.atlas-questions button')][0]);
  const bars = [...atlas.root().querySelectorAll('.atlas-answer .atlas-bars li b')].map(b => signed(b.textContent));
  const gap = was.cash[0] - was.cash[1];
  if (day > 1) assert.equal(bars.reduce((a, b) => a + b, 0), gap, `the reasons of day ${day} add up`);
  else { // nobody had moved yet: only the cash both sides began with differed
    assert.equal(bars.length, 0);
    const said = atlas.text('.atlas-answer'), much = Math.abs(gap).toLocaleString('en-US');
    assert.ok(gap === 0 ? said.includes('You started level') : said.includes(`You started $${much} ${gap > 0 ? 'ahead: you began' : 'behind: '}`) && said.includes('with more cash'), said);
  }
  await click(t, [...atlas.root().querySelectorAll('.atlas-questions button')][0]);
}

test('in the middle of a match, the days before can be looked at and the match goes on as it was', async () => {
  await startOnAtlas(t, { who: 3, seed: 606, settings: { winCondition: 'money' } });
  await tabTo('Plan');
  assert.equal(atlas.root().querySelector('[data-move^="day:"]'), null, 'on the first day there is nothing to look back on');
  await play(4);
  const before = matchNow(t);
  await click(t, atlas.root().querySelector('.atlas-brief button'));
  await tabTo('Plan');
  await click(t, atlas.button('day:4'));
  await sameAsPlayed(4);
  assert.ok(atlas.button('day:5').disabled, 'today is not over yet');
  for (const day of [3, 2, 1]) { await click(t, atlas.button(`day:${day}`)); await sameAsPlayed(day); }
  assert.ok(atlas.button('day:0').disabled, 'nothing was played before day 1');
  await click(t, atlas.button('now'));
  assert.equal(atlas.text('.atlas-day b'), 'Day 5');
  assert.ok(atlas.moves().length > 0, 'the match can go on');
  assert.deepEqual(matchNow(t), before, 'looking back changed nothing');
});

test('after the match, every day can be watched again, with the cash it had', async () => {
  await play(40);
  assert.ok(t.over());
  const before = matchNow(t), last = Math.max(...Object.keys(mornings).map(Number));
  await click(t, atlas.button('day:1'));
  for (let day = 1; day <= last; day++) { await sameAsPlayed(day); if (day < last) await click(t, atlas.button(`day:${day + 1}`)); }
  assert.ok(atlas.button(`day:${last + 1}`).disabled);
  await click(t, atlas.button('now'));
  assert.match(atlas.text('.atlas-dock'), /won the match/);
  assert.deepEqual(matchNow(t), before);
  t.log(`days watched again: ${last}`);
});

test('"Watch Replay" on the results page leads to the first day, and there is a way back to the map', async () => {
  await click(t, atlas.button('results'));
  assert.equal(atlas.root(), null);
  await t.press('Watch Replay');
  await sameAsPlayed(1);
  await click(t, atlas.button('now')); await click(t, atlas.button('results'));
  await t.press('Back to the map');
  assert.match(atlas.text('.atlas-dock'), /won the match/);
  await t.act(l => l.setGameSettings({ ...l.gameSettings, atlasPlayScreen: false }));
  assert.equal(atlas.root() === null, false, 'the chosen page stays');
  assert.deepEqual(t.errors, []);
});

test('a player of the old page can watch the match on the map too', async () => {
  for (const key of Object.keys(mornings)) delete mornings[key];
  await t.start({ seed: 42, settings: { atlasPlayScreen: false, totalDays: 30 } });
  assert.equal(atlas.root(), null);
  const l0 = t.L(); mornings[1] = { cash: [l0.playerRef.current.money, l0.aiPlayerRef.current.money], scores: [l0.playerRef.current.money, l0.aiPlayerRef.current.money] };
  while (!t.over()) { const c = t.challenges()[0]; if (c && t.L().gameState.day < 3) await t.act(l => l.takeChallenge(c, 100)); await agree(t); assert.ok(await t.endDay()); }
  assert.equal(atlas.root(), null, 'the old results page comes first');
  await t.press('Watch Replay');
  await sameAsPlayed(1);
  assert.deepEqual(t.errors, []);
});
