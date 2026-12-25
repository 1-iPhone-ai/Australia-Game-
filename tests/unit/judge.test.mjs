// How good somebody's moves are: the better player gets the better mark, luck has no say in it, and looking changes nothing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lab, mean, PEOPLE } from '../../tools/lab/match.mjs';

const { g, rules, player, play } = await lab();

/** The mark after every day of one match, for the player in the first seat. */
function marks({ seed, name, set, goal, luck = seed }, look = () => {}) {
  const habits = new g.MindHabits(), mine = player(name, { seed }), list = []; let begun = false;
  play({ seed: luck, who: [PEOPLE[seed % 4], PEOPLE[(seed + 1 + (seed >> 2) % 3) % 4]], rules: rules({ set, goal }), players: [s => { if (!begun) { begun = true; habits.start(s); } look(s, habits); return mine(s, 0); }, player('fast')], watch: {
    move: (s, seat, move, out) => { if (out.ok) habits.read({ entry: ['m'], state: s, outcome: out }); },
    end: (s, seat) => habits.read({ entry: ['e', seat], state: s }),
    night: s => { habits.read({ entry: ['n'], state: s, night: {} }); list.push(habits.quality); }
  } });
  return list;
}

for (const [set, goal] of [['classic', 'money'], ['balanced', 'challenges'], ['australia', 'money'], ['australia', 'regions']]) test(`the better player gets the better mark (${set}, ${goal})`, t => {
  const say = {}, late = {};
  for (const name of ['adviser', 'step', 'casual']) {
    const all = Array.from({ length: 8 }, (_, i) => marks({ seed: 560000 + i, name, set, goal }));
    for (const list of all) assert.ok(list.every(x => x >= 0 && x <= 1), 'a mark is a share');
    say[name] = mean(all.map(list => list[4])); late[name] = mean(all.map(list => list[14]));
  }
  t.diagnostic(`after five days ${Object.entries(say).map(([name, x]) => `${name} ${(100 * x).toFixed(0)}%`).join(', ')}; after fifteen ${Object.values(late).map(x => (100 * x).toFixed(0)).join('/')}%`);
  assert.ok(say.adviser > say.casual + 0.1 && say.step > say.casual, 'after five days it can tell a planner from somebody who plays at random');
  assert.ok(late.adviser > late.casual + 0.1);
});

test('caution on the first days hardly counts against somebody where the sides do not meet', t => {
  // The button the adviser marks on the first day is $350 of $1,000, the best stake would be $500. From the third day on both can pay the highest one.
  const first = name => Array.from({ length: 12 }, (_, i) => marks({ seed: 562100 + i, name, set: 'balanced', goal: i % 2 ? 'netWorth' : 'money' })[0]), adviser = first('adviser'), careful = first('careful');
  t.diagnostic(`after the first day: adviser at least ${(100 * Math.min(...adviser)).toFixed(0)}%, careful ${(100 * mean(careful)).toFixed(0)}% on average`);
  assert.ok(Math.min(...adviser) > 0.94, 'whoever does what the adviser says is told so on the first evening'); assert.ok(mean(careful) > 0.8);
});

test('the dice have no say: a day of failed tries is marked like a day of won ones', () => {
  // the first day begins the same whatever the dice bring later, so the same first moves are made and only their luck differs
  const first = new Set(), won = new Set();
  for (let luck = 0; luck < 12; luck++) {
    const rows = [], habits = new g.MindHabits(); let begun = false, site = -1;
    play({ seed: 561000 + luck, who: [PEOPLE[1], PEOPLE[3]], rules: rules({ set: 'classic', goal: 'money' }), players: [s => {
      if (s.day > 1) return null; if (!begun) { begun = true; habits.start(s); }
      if (site >= 0) return null; site = s.rules.tables.sitesIn[s.sides[0].region][0]; return { t: 'challenge', site, stake: 200 };
    }, () => null], watch: { move: (s, seat, move, out) => { if (out.ok && seat === 0) { habits.read({ entry: ['m'], state: s, outcome: out }); rows.push(out.won); } }, night: s => { if (s.day === 2) { habits.read({ entry: ['n'], state: s, night: {} }); first.add(habits.quality.toFixed(9)); won.add(rows[0]); } } } });
  }
  assert.equal(won.size, 2, 'the try worked in some of these matches and failed in others'); assert.equal(first.size, 1, 'and got the same mark in all of them');
});

test('judging rolls no dice and changes nothing in the match', () => {
  const random = Math.random, draws = JSON.stringify(g.globalRngRegistry.exportStreamStates()); Math.random = () => { throw new Error('the judge rolled a die'); };
  try {
    let n = 0; const judge = new g.MindJudge();
    for (const set of ['classic', 'australia']) marks({ seed: 562001, name: 'step', set, goal: 'money' }, s => { if (++n % 7) return; const print = g.kernelPrint(s); judge.look(s); assert.equal(g.kernelPrint(s), print); });
    assert.ok(n > 60);
  } finally { Math.random = random; }
  assert.equal(JSON.stringify(g.globalRngRegistry.exportStreamStates()), draws);
});
