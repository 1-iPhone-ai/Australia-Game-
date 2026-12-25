// Classic matches for regions: both sides reach for the same regions with money, the other side answers every evening, and whoever leads by far for five
// nights wins early. The adviser and the Expert look some evenings ahead there, with a value of an evening that was learned from whole matches.
import test from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { newRules, position } from './scenes.mjs';

const g = await game(), apart = (day, n, more = {}) => position(g, { kind: 'apart', goal: 'regions', day, n, who: n % 4, foe: (n + 1 + n % 3) % 4, level: 'hard', adviser: true, spent: 0, ...more });
/** The same position with the two sides changing places. */
const turned = s => {
  const c = g.kernelCopy(s), n = c.rules.tables.regions.length; c.sides.reverse();
  for (let r = 0; r < n; r++) [c.stakes[r], c.stakes[n + r]] = [c.stakes[n + r], c.stakes[r]];
  return c;
};
/** Gives a side these regions, each with a stake of that size. */
const give = (s, seat, regions, amount = 300) => { const n = s.rules.tables.regions.length; for (const r of regions) { s.stakes[(1 - seat) * n + r] = 0; s.stakes[seat * n + r] = amount; } };

test('only new Classic matches for regions against one rival are planned this way', () => {
  const plans = (kind, goal, more = {}) => { const { rules, talents } = newRules(g, kind, { goal }); return g.mindFights(g.kernelNewMatch('Tourist', 'Scientist', { ...rules, ...more }, ['QLD', 'NSW'], talents)); };
  assert.equal(plans('apart', 'regions'), true);
  for (const kind of ['classic', 'balanced', 'contested', 'meeting']) assert.equal(plans(kind, 'regions'), false, `${kind}: keeps its planner`);
  for (const goal of ['money', 'netWorth', 'challenges']) assert.equal(plans('apart', goal), false, `${goal}: nobody can take anything away there`);
  assert.equal(plans('apart', 'regions', { talks: true }), false, 'regions change hands by agreement there');
  assert.equal(plans('apart', 'regions', { duel: false }), false, 'nobody answers');
});

test('an evening is worth to one side what it costs the other', () => {
  for (const day of [3, 9, 17, 24, 28]) for (const n of [1, 2]) {
    const { s } = apart(day, n), other = turned(s), mine = g.mindGroundScore(s, 0);
    assert.ok(Math.abs(mine + g.mindGroundScore(s, 1)) < 1e-9, `day ${day}: one number, seen from both sides`);
    assert.ok(Math.abs(mine + g.mindGroundScore(other, 0)) < 1e-9, `day ${day}: the same table with the seats changed`);
    assert.ok(g.mindGroundSigns(s).every(Number.isFinite));
  }
});

test('early on a full purse says more than a region, on the last evening it is the other way round', () => {
  const { s } = apart(3, 1), worth = (state, change) => { const c = g.kernelCopy(state), was = g.mindGroundScore(c, 0); change(c); return g.mindGroundScore(c, 0) - was; };
  const free = s.rules.tables.regions.map((_, r) => r).filter(r => g.kernelHolder(s, r) === null)[0]; assert.ok(free !== undefined, 'on day 3 some region belongs to nobody');
  s.sides[0].cash = 1500; s.sides[1].cash = 1500;
  const land = c => give(c, 0, [free]), purse = c => { c.sides[0].cash += 1500; };
  assert.ok(worth(s, purse) > worth(s, land), 'day 3'); s.day = 29; assert.ok(worth(s, land) > 3 * worth(s, purse), 'day 29');
});

test('the count of nights towards an early win matters, and it runs on in the thought-out nights', () => {
  const { s } = apart(9, 1), n = s.rules.tables.regions.length; s.stakes.fill(0); give(s, 1, [0, 1, 2, 3, 4, 5]); give(s, 0, [7]); // 1 : 6
  const by = nights => { const c = g.kernelCopy(s); c.sides[1].aheadNights = nights; return g.mindGroundScore(c, 0); };
  assert.ok(by(0) > by(2) && by(2) > by(4), 'the nearer, the worse');
  const late = g.kernelCopy(s); late.day = 27; late.sides[1].aheadNights = 0; const none = g.kernelCopy(late); none.rules = { ...none.rules, mercy: false };
  assert.equal(g.mindGroundScore(late, 0), g.mindGroundScore(none, 0), 'five nights do not fit any more: the rule means nothing');
  const c = g.kernelCopy(s); c.sides[1].aheadNights = 1; g.kernelExpectNight(c); assert.equal(c.sides[1].aheadNights, 2); assert.equal(c.sides[0].aheadNights, 0);
  give(c, 0, [0, 1, 2]); g.kernelExpectNight(c); assert.equal(c.sides[1].aheadNights, 0, `4 : 3 of ${n} is no such lead`);
});

test('the adviser breaks a lead that would end the match, instead of going on with its round', () => {
  let saved = 0, cases = 0;
  for (let k = 0; k < 13; k++) {
    const { s } = apart(7 + k, 1 + k % 3, { who: k % 4, foe: (k + 2) % 4 }), t = s.rules.tables, here = s.sides[0].region; if (s.over) continue; s.stakes.fill(0);
    give(s, 1, [here, ...t.regions.map((_, r) => r).filter(r => r !== here && r !== t.regions.indexOf('TAS'))].slice(0, 5), 300); s.sides[1].aheadNights = 4; s.sides[0].cash = 3000; s.sides[1].cash = 2500; // tonight the match would be over
    cases++; assert.ok(g.kernelLeads('regions', 5, 0));
    const c = g.kernelCopy(s); for (let move = 0; move < 8; move++) { const next = g.atlasBest(c, g.atlasStakes(c, null).bet); if (next === null) break; g.kernelExpect(c, 0, next, { v: [0, 0], strict: true }); }
    const held = [0, 1].map(seat => t.regions.filter((_, r) => g.kernelHolder(c, r) === seat).length);
    if (!g.kernelLeads('regions', held[1], held[0])) saved++;
  }
  assert.ok(cases >= 10, `${cases} positions`); assert.equal(saved, cases, 'every one of these matches goes on');
});

test('higher stakes are moves of their own, never more than the cash, and none for a region already held', () => {
  let seen = 0;
  for (const day of [4, 10, 18]) for (const n of [1, 2, 3]) {
    const { s } = apart(day, n), here = s.sides[0].region, stakes = g.mindGroundStakes(s, 0);
    if (g.kernelHolder(s, here) === 0) { assert.deepEqual(stakes, []); continue; }
    for (const move of stakes) { assert.equal(g.kernelRefusal({ ...s, turn: 0 }, 0, move), null, JSON.stringify(move)); assert.ok(move.amount <= s.sides[0].cash && move.amount % 10 === 0); }
    if (stakes.length > 1) { seen++; assert.ok(stakes[0].amount >= g.kernelStakeToTake(s, 0, here)); }
  }
  assert.ok(seen >= 3, `${seen} positions with a choice`);
  const { rules, talents } = newRules(g, 'apart', { goal: 'money' }); assert.deepEqual(g.mindGroundStakes(g.kernelNewMatch('Tourist', 'Scientist', rules, ['QLD', 'NSW'], talents), 0), []);
});

test('as long as nobody has chosen an amount, an attempt takes up to half of the cash; a chosen amount and a limit always hold', () => {
  for (const day of [2, 9, 17, 25]) for (const cash of [60, 300, 740, 990, 1600, 9000]) {
    const { s } = apart(day, 1), side = s.sides[0]; side.cash = cash; side.retry = null; const free = g.atlasStakes(s, null), move = g.atlasBest(s, free.bet);
    assert.equal(free.value, free.options.at(-1)); assert.equal(free.bet, Math.max(50, Math.min(500, Math.floor(cash / 20) * 10)), `$${cash}`);
    if (move?.t === 'challenge') assert.ok(move.stake <= free.bet, `${move.stake} of $${cash}`);
    for (const chosen of free.options) { const { value, bet } = g.atlasStakes(s, chosen), next = g.atlasBest(s, bet); assert.equal(value, chosen); if (next?.t === 'challenge') assert.ok(next.stake <= chosen); }
    assert.ok(g.atlasStakes(s, null, 120).bet <= 120);
  }
});

test('thinking changes nothing, and thinks the same twice', () => {
  for (const day of [5, 14, 23]) {
    const { s } = apart(day, 2), was = g.kernelPrint(s), one = g.atlasBest(s, g.atlasStakes(s, null).bet), two = g.atlasBest(s, g.atlasStakes(s, null).bet);
    assert.deepEqual(one, two); assert.equal(g.kernelPrint(s), was);
  }
});

test('the forecast of such a match goes by the same signs: the purse, firm regions and the early end move it', () => {
  const { s, foresee } = apart(12, 1), chance = change => { const c = g.kernelCopy(s); change(c); return foresee(c).chance; };
  const plain = chance(() => {}); assert.ok(plain > 0 && plain < 1);
  assert.ok(chance(c => { c.sides[0].cash += 4000; }) >= plain, 'more cash'); assert.ok(chance(c => { c.sides[1].cash += 4000; }) <= plain, 'a rival with more cash');
});
