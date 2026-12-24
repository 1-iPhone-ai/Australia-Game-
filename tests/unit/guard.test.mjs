// The safety check (src/mind/guard.ts) and its words (src/game/play/atlas-guard.ts): the situations other people wrote down, what a question says, and that looking changes nothing.
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lab } from '../../tools/lab/match.mjs';
import { guardSituations } from '../../tools/lab/situations.mjs';

const tools = await lab(), { g } = tools, { situation, moved, promised, judged, compared } = guardSituations(tools);
const read = name => JSON.parse(readFileSync(new URL(`./guard/${name}.json`, import.meta.url), 'utf8'));
/** What two more readers said about every situation without knowing the writer's answer, and what most of the three say (docs/evaluation/SAFETY_CHECK.md). */
const READERS = read('readers');
/** Where the check answers otherwise than most of them, and why it stays that way. */
const KNOWN = {
  own: {},
  'writer-a': { 13: 'one of three asks, too: he needs $500 to leave the island and has $406 that night', 48: 'the sheet did not say that goods count with their plain price: sold now, they bring $772 more' },
  'writer-b': {},
  'writer-c': {},
  'writer-d': {},
  'writer-e': {},
  'writer-f': { 5: 'three in four say one line is enough, because a loan is always to be had; the check asks whenever the way off the island cannot be paid', 28: 'the readers find the last spare night of a contract not worth a word; the writer and the check do' }
};
const all = Object.keys(KNOWN).flatMap(name => read(name).map(c => ({ ...c, set: name })));

for (const name of Object.keys(KNOWN)) test(`the situations of ${name}`, () => {
  const cases = read(name).filter(c => READERS[name][c.id].most !== null).map(c => ({ ...c, expect: READERS[name][c.id].most })), wrong = cases.map(c => [c, compared(c)]).filter(([, one]) => !one.good);
  assert.ok(cases.length >= 19);
  assert.deepEqual(wrong.map(([c]) => String(c.id)), Object.keys(KNOWN[name]), wrong.map(([c, { said, wants }]) => `${c.id}: ${c.story} expected ${wants}, said ${said.level} [${said.why}] ${said.says}`).join('\n'));
});

test('a question has a title, real numbers and a way out, and it never offers the move it asks about', () => {
  let asked = 0;
  for (const c of all) {
    const s = situation(c), moves = moved(s, c.move), more = g.guardMore(s, null, promised(s, c.promises)), found = moves === null ? g.mindGuardEvening(s, more) : g.mindGuard(s, moves, more);
    for (const one of found) {
      const { title, text } = g.guardSays(s, one), where = `${c.set} ${c.id}: ${title}. ${text}`;
      assert.doesNotMatch(`${title} ${text}`, /undefined|NaN|null|Infinity|\$-|\$\$/, where); assert.match(title, /^[A-Z“].*[^.]$/, where); assert.match(text, /^[A-Z“].*[.]$/, where);
      assert.ok(`${title} ${text}`.split(/\s+/).length <= 45, `${where} is too long`);
      if (!['unused', 'idle', 'goods', 'full', 'shut', 'gives', 'night'].includes(one.why) && one.promise === null && !(one.why === 'vain' && one.day > 0)) assert.match(text, /\d/, `${where} has no number`);
    }
    const best = g.atlasBest(s, g.atlasStakes(s, null).bet), question = g.guardQuestion(s, found, 'quiet', moves ?? [], best);
    assert.equal(question !== null, found.some(one => one.level === 'ask'), `${c.set} ${c.id}`);
    if (!question) continue;
    asked += 1; assert.ok(question.stay.length > 0);
    if (question.safer) { assert.ok(question.safer.title.length > 0 && question.safer.key.length > 0); if (moves) assert.ok(!moves.some(move => g.atlasKey(move) === question.safer.key), `${c.set} ${c.id}: ${question.safer.key} is the move itself`); }
    assert.equal(g.guardQuestion(s, found, 'off', moves ?? [], best), null, 'switched off it asks nothing');
  }
  assert.ok(asked >= 50, `${asked} questions`);
});

test('looking changes nothing, and the same position always gets the same answer', () => {
  for (const c of all) {
    const s = situation(c), moves = moved(s, c.move), was = JSON.stringify(g.kernelPack(s)), more = g.guardMore(s, null, promised(s, c.promises)), look = () => JSON.stringify(moves === null ? g.mindGuardEvening(s, more) : g.mindGuard(s, moves, more)), first = look();
    assert.equal(look(), first, `${c.set} ${c.id}`); assert.equal(JSON.stringify(g.kernelPack(s)), was, `${c.set} ${c.id} changed the match`);
  }
});

const level = c => { const said = judged({ story: '', expect: 'silent', ...c }); assert.notEqual(said.level, 'refused', said.why); return `${said.level}${said.why ? ` ${said.why}` : ''}`; };
test('what decides between silence, a line and a question', () => {
  // A sure loss: a question when it is a good part of the money, a line when it is not.
  assert.equal(level({ day: 26, cash: 4000, region: 'QLD', businessesOnSale: true, move: { buyBusiness: 'NT' } }), 'ask late'); assert.equal(level({ day: 22, cash: 30000, region: 'QLD', businessesOnSale: true, move: { buyBusiness: 'NSW' } }), 'note late');
  assert.equal(level({ day: 26, goal: 'challenges', cash: 9000, region: 'QLD', businessesOnSale: true, move: { buyBusiness: 'NT' } }), 'note late', 'in a match for points money is only a means');
  // What the land or the bag brings tonight counts.
  const all = { rules: 'contested', day: 23, region: 'WA', cash: 2000, actionsLeft: 1, move: { try: { chance: 0.4, stake: 1900 } } }; assert.equal(level({ ...all, regions: ['WA', 'SA'] }), 'silent'); assert.equal(level(all), 'ask odds');
  // The first broke night costs nothing yet: a line, and a question only when it probably takes everything, or when nothing is open and no way on can be paid.
  const spent = { day: 12, cash: 530, actionsLeft: 0, loans: 1, move: { repay: true } }; assert.equal(level({ ...spent, actionsLeft: 2 }), 'note broke'); assert.equal(level(spent), 'note broke', 'money that pays a debt back is not gone');
  const land = { day: 12, goal: 'regions', cash: 520, region: 'NSW', actionsLeft: 1, move: { stakeOnRegion: 500 } }; assert.equal(level(land), 'note broke'); assert.equal(level({ ...land, closed: ['NSW'] }), 'ask broke', 'nothing is open there'); assert.equal(level({ ...land, loans: 2 }), 'ask broke', 'two loans go on costing'); assert.equal(level({ ...land, day: 14, closed: ['NSW'] }), 'note broke', 'the season turns tonight and opens every site');
  const allIn = { day: 12, cash: 400, actionsLeft: 1 }; assert.deepEqual([0.5, 0.6, 0.8].map(chance => level({ ...allIn, move: { try: { chance, stake: 400 } } })), ['ask broke', 'note broke', 'silent']);
  // A loan that a promised payment needs is no danger.
  const loan = { day: 12, cash: 600, move: { borrow: true } }; assert.equal(level(loan), 'note loan'); assert.equal(level({ ...loan, promises: [{ payFor: 'VIC', amount: 900, lastDay: 13 }] }), 'silent');
  // Tasmania without the money for the way back: a question, but not on the day before the last one.
  const island = { region: 'WA', cash: 900, move: { travel: 'TAS' } }; assert.equal(level({ ...island, day: 24 }), 'ask stuck'); assert.equal(level({ ...island, day: 28 }), 'silent');
  // Only the third broke night in a row ends the match.
  const poor = { day: 9, cash: 20, actionsLeft: 1, move: { endDay: true } }; assert.deepEqual([0, 1, 2].map(brokeNights => level({ ...poor, brokeNights })), ['note night', 'note night', 'ask ends']);
  // Wages that tonight's interest takes again do not save the match; with an action left the day is not over yet.
  const wages = { day: 9, cash: 0, brokeNights: 2, loans: 1, actionsLeft: 1, move: { work: true } }; assert.equal(level(wages), 'ask ends'); assert.equal(level({ ...wages, actionsLeft: 2 }), 'silent'); assert.equal(level({ ...wages, loans: 0 }), 'silent');
  // The last evening: a line where the game asks anyway, a question or nothing where the match simply ends.
  const end = { day: 29, cash: 5000, goods: { Gold: 1 }, move: { endDay: true } }; assert.deepEqual([3, 0].map(actionsLeft => level({ ...end, actionsLeft })), ['note unsold', 'ask unsold']); assert.equal(level({ ...end, cash: 9000, goods: { Wheat: 1 }, actionsLeft: 0 }), 'silent', 'less than a fiftieth of the money'); assert.equal(level({ ...end, goods: {}, actionsLeft: 3 }), 'note unused'); assert.equal(level({ ...end, goods: { Gold: 8 }, actionsLeft: 3 }), 'ask unsold');
  const s = situation({ story: '', day: 29, cash: 5000, actionsLeft: 3, move: { endDay: true } }); assert.deepEqual([true, false].map(asks => g.mindGuardEvening(s, { promises: [], asks })[0].level), ['note', 'ask'], 'when the game does not ask any more, the check does');
  // Debts do not count in a match for points, but every attempt needs a stake.
  const debt = { day: 29, goal: 'challenges', cash: 560, loans: 1, move: { repay: true } }; assert.equal(level({ ...debt, actionsLeft: 3 }), 'note needed'); assert.equal(level({ ...debt, cash: 900, actionsLeft: 3 }), 'silent'); assert.equal(level({ ...debt, actionsLeft: 1 }), 'silent');
});

test('what was promised', () => {
  const pay = { payFor: 'VIC', amount: 900, lastDay: 10 }, evening = { day: 10, actionsLeft: 0, promises: [pay], move: { endDay: true } };
  assert.equal(level({ ...evening, cash: 1000 }), 'ask promise'); assert.equal(level({ ...evening, cash: 400, goods: { Gold: 5 } }), 'ask promise', 'the goods can be sold for it'); assert.equal(level({ ...evening, cash: 400 }), 'note promise', 'nothing can be done any more');
  assert.equal(level({ ...evening, cash: 1000, promises: [{ ...pay, lastDay: 12 }] }), 'silent');
  // Goods that somebody waits for are not sold by the night.
  assert.equal(level({ day: 10, cash: 10, actionsLeft: 0, goods: { Wheat: 8 }, promises: [{ title: 'Bread', goods: 'Wheat', units: 8 }], move: { endDay: true } }), 'ask promise');
  // A night somewhere else: a question while the player can still get there, a line when it is too late.
  const nights = { day: 10, region: 'NSW', promises: [{ title: 'Nights', stayIn: 'VIC', nights: 2, nightsLeft: 2 }], move: { endDay: true } }; assert.equal(level({ ...nights, cash: 900, actionsLeft: 1 }), 'ask promise'); assert.equal(level({ ...nights, cash: 300, actionsLeft: 0 }), 'note promise');
});

test('an ordinary day of a strong player: hardly ever a question', () => {
  const { player, play, rules } = tools, asks = [];
  for (let k = 0; k < 6; k++) {
    let n = 0; const seed = 660000 + k, set = k % 2 ? 'australia' : 'balanced';
    play({ seed, who: [['Tourist', 'Businessman', 'Explorer', 'Scientist'][k % 4], 'Explorer'], players: [player('adviser', { seed }), player('rival:medium', { seed })], rules: rules({ set, goal: ['money', 'regions', 'challenges'][k % 3] }), watch: {
      before(s, seat, move) { if (seat === 0 && g.mindGuard(s, [move], g.guardMore(s, null, [])).some(one => one.level === 'ask')) n += 1; }, end(s, seat) { if (seat === 0 && g.mindGuardEvening(s, { promises: [] }).some(one => one.level === 'ask')) n += 1; }
    } });
    asks.push(n);
  }
  asks.sort((a, b) => a - b); assert.ok((asks[2] + asks[3]) / 2 <= 1, `questions per match: ${asks}`);
});
