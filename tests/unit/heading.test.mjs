// Where the rival goes next, and what the chronicle of a match keeps for the answers. The arrows on the map come from
// public facts alone, use no dice and never claim more than was measured; the nights, the unused actions and the first
// morning are those of the match itself.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';

const g = await game(), T = g.kernelTables(false), LEVELS = ['easy', 'medium', 'hard', 'expert'];
const many = change => Array.from({ length: 28 }, (_, i) => position(g, { day: 1 + i, who: i % 4, foe: (i + 1 + (i >> 2)) % 4, n: 60 + i, ...change(i) })).filter(x => !x.s.over);
const POSITIONS = many(i => ({ goal: ['money', 'netWorth', 'challenges', 'regions'][i % 4] }));
const CONTESTED = many(i => ({ goal: ['money', 'netWorth', 'challenges', 'regions'][i % 4], kind: 'contested', n: 160 + i }));
/** Since V12.0: against the rival that thinks for itself, by Classic rules and on the contested map. */
const APART = many(i => ({ goal: ['money', 'netWorth', 'challenges', 'regions'][i % 4], kind: 'apart', n: 260 + i })), MEETING = many(i => ({ goal: ['money', 'netWorth', 'challenges', 'regions'][i % 4], kind: 'meeting', level: LEVELS[(i >> 2) % 4], n: 360 + i }));

test('the arrows add up, stay below what was measured and are the same every time', () => {
  for (const { s, registry } of [...POSITIONS, ...CONTESTED, ...APART, ...MEETING]) for (const level of LEVELS) {
    const before = g.kernelPrint(s), dice = JSON.stringify(registry.exportStreamStates()), list = g.mindHeading(s, 1, level);
    assert.deepEqual(g.mindHeading(s, 1, level), list); assert.equal(g.kernelPrint(s), before); assert.equal(JSON.stringify(registry.exportStreamStates()), dice);
    assert.ok(list.length <= 3); assert.ok(list.reduce((sum, x) => sum + x.chance, 0) <= 1 + 1e-9);
    list.forEach(({ region, chance }, i) => { assert.ok(chance >= 0.08 && chance <= 0.9, `${chance}`); assert.ok(i === 0 || list[i - 1].chance >= chance); assert.notEqual(region, s.sides[1].region); assert.ok(s.rules.contest || g.mindPlans(s) || g.kernelFare(s, 1, region) <= s.sides[1].cash, 'a trip it can pay'); }); // one that thinks for itself may earn the fare first
  }
});

test('on the last day of a match for money nobody travels any more', () => {
  for (const goal of ['money', 'netWorth']) assert.deepEqual(g.mindHeading(position(g, { day: 29, who: 0, foe: 3, n: 90, goal }).s, 1), []);
  assert.deepEqual(g.mindHeading(position(g, { day: 5, who: 0, foe: 3, n: 91, over: true }).s, 1), []);
});

test('the arrows follow what everybody can see of the rival, and nothing of yours', () => {
  let moved = 0; const all = [...POSITIONS, ...APART].filter(x => x.s.rules.goal !== 'regions');
  for (const { s } of all) {
    const list = g.mindHeading(s, 1), mine = g.kernelCopy(s), its = g.kernelCopy(s); if (list.length === 0) continue;
    Object.assign(mine.sides[0], { cash: 77, region: (s.sides[0].region + 3) % 8, points: 1, goods: mine.sides[0].goods.map(() => 2) }); assert.deepEqual(g.mindHeading(mine, 1), list, 'your side does not matter');
    for (const site of T.sitesIn[list[0].region]) its.sides[1].closed[site] = 1; // it has just won everything there
    const after = g.mindHeading(its, 1).find(x => x.region === list[0].region)?.chance ?? 0; if (after < list[0].chance || s.day % 7 === 0) moved++;
  }
  assert.ok(moved >= all.length * 0.6, `${moved} of ${all.length}`);
});

test('on a contested map the arrows know that a site you win is closed to the rival, too', () => { // a region without open sites may still be worth a trip: to back it, for a decision, or because nobody can win it back any more
  let less = 0, asked = 0; const more = [];
  for (const { s } of [...CONTESTED, ...MEETING]) {
    if (s.day % 7 === 0 || s.day > 27) continue;
    const list = g.mindHeading(s, 1, 'hard'); if (list.length === 0) continue;
    const top = list[0], then = g.kernelCopy(s); for (const site of T.sitesIn[top.region]) for (const side of then.sides) side.closed[site] = 1;
    const after = g.mindHeading(then, 1, 'hard').find(x => x.region === top.region)?.chance ?? 0;
    asked++; if (after < top.chance) less++; if (after > top.chance + 0.1) more.push(`${T.regions[top.region]}: from ${top.chance} to ${after}`);
  }
  assert.ok(asked > 24 && less > asked / 2, `${less} of ${asked}`); assert.ok(more.length <= asked / 20, more.join('; '));
});

test('they listen to what the rival says, never to what it hides', () => {
  let said = 0, other = 0;
  for (const { s, words, notes } of MEETING) {
    const level = 'medium', plain = JSON.stringify(g.atlasHeading(s, level)), claim = words.claim; if (!claim) { assert.equal(JSON.stringify(g.atlasHeading(s, level, words)), plain); continue; }
    said++; const heard = JSON.stringify(g.atlasHeading(s, level, words)); if (heard !== plain) other++;
    for (const aim of ['east', 'west', 'income', 'sprint', null]) assert.equal(JSON.stringify(g.atlasHeading(s, level, { ...words, aim, plan: aim })), heard); // what it really is after is not handed over, and would not matter
    assert.ok(!('aim' in words), 'the screen is not told the real aim'); void notes;
  }
  assert.ok(said >= 8, `${said} announcements`); assert.ok(other >= said / 4, `${other} of ${said} changed the arrows`);
});

test('the chronicle keeps every night, the actions left over and the first morning', () => {
  for (const n of [3, 4, 5]) {
    const { s, past } = position(g, { day: 12, who: n % 4, foe: (n + 1) % 4, n, spent: 2 });
    assert.equal(past.nights.length, 11); assert.deepEqual(past.nights.map(x => x.day), Array.from({ length: 11 }, (_, i) => i + 2));
    assert.deepEqual(past.nights.filter(x => x.season !== undefined && x.season !== null).map(x => x.day), [8], 'the season turned once');
    assert.equal(past.first.day, 1); assert.equal(past.first.sides[0].cash, past.cash[0]); assert.equal(past.first.sides[0].level, 1); assert.notEqual(past.first, s);
    // Cash of a side = its start, its moves and its nights.
    for (const seat of [0, 1]) { const moves = past.moves.filter(m => m.out.seat === seat).reduce((sum, m) => sum + m.out.cash, 0), nights = past.nights.reduce((sum, x) => sum + x.sides[seat].cash, 0); assert.ok(Math.abs(past.cash[seat] + moves + nights - s.sides[seat].cash) < 0.01, `seat ${seat}`); }
    for (const { day, actions } of past.unused) { assert.ok(day >= 1 && day < 12); assert.ok(actions >= 1); }
  }
});

test('a plan without a region never goes there', () => {
  let trips = 0;
  for (const { s, stake } of many(() => ({ goal: 'money' })).slice(0, 14)) for (let avoid = 0; avoid < T.regions.length; avoid += 3) {
    const style = { ...g.MIND_STEADY, avoid }, x = g.kernelCopy(s);
    for (const move of [g.mindTour(x, 0, style), g.mindForage(x, 0, style)]) if (move?.t === 'travel') { trips++; assert.notEqual(move.to, avoid); }
    const { steps } = g.atlasSteps(s, stake, 4, 30, style); for (const step of steps) assert.ok(!step.title.includes(`to ${g.atlasRegionName(s, avoid)}`), step.title);
  }
  assert.ok(trips > 10, `${trips} trips looked at`);
});
