// The line in the morning that nobody asked for: only what is lost tonight and can still be kept today, true to the rules, and never what the recommendation says already.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';

const g = await game(), REGIONS = [0, 1, 2, 3, 4, 5, 6, 7];
/** A quiet contested day where nobody holds anything, then what `put` makes of it. */
const scene = (day, put, n = 4) => { const { s } = position(g, { kind: 'meeting', day, who: 0, foe: 2, n }); s.sides.forEach(side => { side.influence.fill(0); side.backed = undefined; }); s.owners.fill(-1); s.sides[1].region = 6; put?.(s); return s; };
const lead = (s, r, mine, theirs = 0) => { s.sides[0].influence[r] = mine; s.sides[1].influence[r] = theirs; };

test('on the last day of a season it names the regions that the night takes, and only those', () => {
  let said = 0;
  for (const day of [6, 7, 8, 13, 14, 15, 20, 21, 22, 27, 28, 29]) for (const lands of [[], [0], [1, 5], [0, 2, 4, 7]]) for (const height of [2, 3, 4, 6]) {
    const s = scene(day, x => lands.forEach(r => lead(x, r, height))), hint = g.atlasHint(s, 'Explorer'), after = g.kernelCopy(s); if (day < 29) g.kernelExpectNight(after);
    const lost = day >= 29 ? [] : REGIONS.filter(r => g.kernelHolder(s, r) === 0 && g.kernelHolder(after, r) !== 0);
    assert.deepEqual([...(hint?.regions ?? [])].sort(), lost, `day ${day}, ${lands.length} regions with ${height}`); if (!hint) continue;
    said++; assert.ok([7, 14, 21].includes(day)); assert.match(hint.text, /^Tonight half of all influence is gone\. Unless you strengthen (it|them) today, you lose [A-Z]/); assert.match(hint.move.key, /^go:[A-Z]{2,3}$/); assert.match(hint.move.title, /^Show [A-Z]{2,3}$/); assert.equal(hint.move.spoken, `${hint.move.title}: ${g.atlasRegionName(s, hint.regions[0])}`);
    assert.ok(hint.text.includes(g.atlasRegionName(s, hint.regions[0]))); assert.ok(lost.every(r => g.kernelIncome(s, hint.regions[0]) >= g.kernelIncome(s, r)), 'the way leads to the region that pays most');
  }
  assert.ok(said >= 15, String(said));
});

test('a rival that stands in your region is told when one backing wipes out your lead, and it can pay for it', () => {
  const s = scene(10, x => { lead(x, 6, 2); x.sides[1].cash = 5000; }), hint = g.atlasHint(s, 'Explorer');
  assert.deepEqual(hint, { key: 'shaky 6', text: `Explorer stands in ${g.atlasRegionName(s, 6)}: one backing today, and you no longer hold it`, move: { key: `go:${g.atlasRegionId(s, 6)}`, title: 'Show VIC', spoken: `Show VIC: ${g.atlasRegionName(s, 6)}` }, regions: [6] });
  const taken = g.kernelCopy(s); g.kernelPlay(taken, 1, { t: 'back', region: 6 }, () => 0.5); assert.notEqual(g.kernelHolder(taken, 6), 0, 'and that is so');
  for (const [why, put] of [['a larger lead', x => lead(x, 6, 5)], ['no money', x => { x.sides[1].cash = 0; }], ['it stands elsewhere', x => { x.sides[1].region = 0; }], ['nobody holds it', x => lead(x, 6, 1)], ['it is the rival’s', x => lead(x, 6, 0, 3)], ['the match is over', x => { x.over = { reason: 'days', winner: 0, decidedBy: null }; }]]) {
    const other = g.kernelCopy(s); put(other); assert.equal(g.atlasHint(other, 'Explorer'), null, why);
  }
  assert.equal(g.atlasHint(s, ''), null, 'nobody else plays'); assert.equal(g.atlasHint(position(g, { kind: 'balanced', day: 7 }).s, 'Explorer'), null, 'Classic has no influence');
});

test('it is silent when the recommended move takes care of it, or when hints are switched off', () => {
  const s = scene(10, x => { lead(x, 6, 2); x.sides[1].cash = 5000; }), hint = g.atlasHint(s, 'Explorer'), site = s.rules.tables.sitesIn[6][0]; s.sides[0].region = 6;
  for (const [move, done] of [[{ t: 'back', region: 6 }, true], [{ t: 'travel', to: 6 }, true], [{ t: 'challenge', site, stake: 100 }, true], [{ t: 'back', region: 5 }, false], [{ t: 'work' }, false], [null, false]]) assert.equal(g.atlasHintDone(s, hint, move), done, JSON.stringify(move));
  assert.equal(g.atlasHintDone(s, { ...hint, regions: [6, 1] }, { t: 'back', region: 6 }), false, 'one of two is not enough');
  assert.equal(g.atlasHintsWanted(g.DEFAULT_GAME_SETTINGS), true); assert.equal(g.atlasHintsWanted({ ...g.DEFAULT_GAME_SETTINGS, aiCommunicationProactiveEnabled: false }), false); assert.equal(g.atlasHintsWanted({ aiCommunicationEnabled: false }), false);
});
