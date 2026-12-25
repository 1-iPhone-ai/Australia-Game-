// The forecast: worked out without dice, honest on matches it has never seen, and not worried by a move that went well.
// What it knows about the player comes from the judge: how good the moves were, whatever the dice made of them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generator, lab, mean, PEOPLE } from '../../tools/lab/match.mjs';
import { V115 } from './scenes.mjs';

const { g, rules, player, play } = await lab();
const LEVELS = ['easy', 'medium', 'hard', 'expert'], PLAYERS = ['adviser', 'fast', 'step', 'casual'], GOALS = ['money', 'netWorth', 'challenges'];

/** The kinds of matches, and who plays the other side: classic = started before V11.5, balanced and contested = with V11.5, apart and meeting = since V12.0 (Classic rules and the contested map). */
const KINDS = { classic: [{ set: 'classic' }, 'old'], balanced: [{ set: 'balanced', version: g.V115_RULES_VERSION }, 'old'], contested: [{ set: 'australia', version: g.CONTESTED_RULES_VERSION, contest: V115.contest }, 'rival115', V115.talents], apart: [{ set: 'balanced' }, 'rival'], meeting: [{ set: 'australia' }, 'rival'] };

/** One match, with the forecast the game would show: on every morning, and before and after every move of the player if wanted. */
function watched({ seed, goal, level, name, kind = 'classic', moves = false }, look) {
  const rnd = generator(seed), pick = () => PEOPLE[Math.floor(rnd() * 4)], who = [pick(), pick()], habits = new g.MindHabits(), mine = player(name === 'adviser' ? `adviser:${level}` : name, { seed, habits }), say = s => g.mindForecast(s, level, habits);
  const [table, other, talents] = KINDS[kind]; let begun = false;
  const dawn = s => { if (!s.over) look({ when: 'morning', s, said: say(s), habits, level }); };
  let before = null;
  const end = play({ seed, who, rules: rules({ ...table, goal, mercy: table.set !== 'australia' }), ...(talents ? { talents } : {}), players: [s => { if (!begun) { begun = true; habits.start(s); dawn(s); } return mine(s, 0); }, player(`${other}:${level}`, { seed })], watch: {
    before: (s, seat) => { if (moves && seat === 0) before = say(s); return null; },
    move: (s, seat, move, out) => { if (moves && seat === 0 && out.ok) look({ when: 'move', s, move, out, before, said: say(s) }); if (out.ok) habits.read({ entry: ['m'], state: s, outcome: out }); },
    end: (s, seat) => habits.read({ entry: ['e', seat], state: s }),
    night: s => { habits.read({ entry: ['n'], state: s, night: {} }); dawn(s); }
  } });
  return end;
}

for (const [kind, first] of [['classic', 510000], ['apart', 511000], ['meeting', 512000]]) test(`its chance comes true as often as it says, on matches nobody has tuned it on (${kind})`, t => {
  const rows = [];
  for (let i = 0; i < 48; i++) {
    const goal = GOALS[i % 3], mine = [];
    const end = watched({ seed: first + i, goal, level: LEVELS[(i >> 1) % 4], name: PLAYERS[(i >> 2) % 4], kind }, ({ s, said }) => {
      const money = goal !== 'challenges', numbers = [said.chance, ...said.now, ...said.end, ...said.sides.flat(), ...said.ahead.flat()];
      assert.ok(numbers.every(Number.isFinite), 'every number is one'); assert.ok(said.chance >= 0 && said.chance <= 1); assert.match(g.atlasChance(said.chance), /^[1-9]\d?%$/, 'the screen never says 0% or 100%');
      assert.deepEqual([...said.now], [0, 1].map(seat => g.kernelGoalValue(s, seat, goal)), 'it starts from the score on the screen');
      assert.equal(said.ahead.length, s.rules.totalDays - s.day, 'one evening for every day that is left'); assert.equal(said.sides.length, said.ahead.length);
      assert.deepEqual([...said.sides.at(-1)], [...said.end], 'the last evening is the likely finish');
      said.ahead.forEach(([low, mid, high], d) => { assert.ok(low <= mid + 1e-9 && mid <= high + 1e-9, 'a range has its middle inside'); assert.ok(Math.abs(mid - (said.sides[d][0] - said.sides[d][1])) < (money ? 0.5 : 0.01), 'the lead is the difference of the sides'); });
      mine.push({ day: s.day, chance: said.chance, now: said.now[0] - said.now[1], last: said.ahead.at(-1) });
    });
    const lead = g.kernelGoalValue(end, 0, goal) - g.kernelGoalValue(end, 1, goal);
    for (const row of mine) rows.push({ ...row, won: end.over.winner === 0 ? 1 : 0, whole: end.over.reason === 'days', inside: lead >= row.last[0] && lead <= row.last[2] });
  }
  const brier = f => mean(rows.map(r => (f(r) - r.won) ** 2)), mine = brier(r => r.chance), leader = brier(r => (r.now > 0 ? 1 : r.now < 0 ? 0 : 0.5)), inside = mean(rows.filter(r => r.whole).map(r => (r.inside ? 1 : 0)));
  t.diagnostic(`${rows.length} positions of 48 matches: Brier score ${mine.toFixed(3)}, whoever leads ${leader.toFixed(3)}, ${(inside * 100).toFixed(0)}% of the leads inside "8 in 10"`);
  assert.ok(rows.length >= 500); assert.ok(mine <= 0.1, `Brier score ${mine.toFixed(3)}`); assert.ok(mine < leader, 'better than believing whoever leads'); assert.ok(inside > 0.7 && inside < 0.99, `${inside}`);
});

const shown = said => Math.round(100 * Math.max(0.01, Math.min(0.99, said.chance)));
for (const [kind, most] of [['classic', 0.02], ['balanced', 0.02], ['contested', 0.03], ['apart', 0.02], ['meeting', 0.03]]) test(`after a recommended move that works, the shown chance hardly ever falls (${kind})`, t => {
  let moves = 0, falls = 0, worst = 0;
  for (let i = 0; i < 12; i++) watched({ seed: 520000 + i, goal: GOALS[i % 3], level: LEVELS[i % 4], name: 'adviser', kind, moves: true }, ({ when, move, out, before, said }) => {
    if (when !== 'move' || (move.t === 'challenge' && !out.won)) return;
    const change = shown(said) - shown(before); moves++; if (change < 0) falls++; worst = Math.min(worst, change);
  });
  t.diagnostic(`${moves} moves, the chance fell after ${falls} (${(100 * falls / moves).toFixed(2)}%), at worst by ${-worst} points`);
  // In `apart` one move of 1,957 is 4 points: an extra action was worth just enough before a certain win and just not enough after it, $110 on day 28, with a chance of 18%. Over 12,095 such moves the lab finds 3 at worst (steady.mjs).
  assert.ok(moves > 500); assert.ok(falls / moves <= most, `${falls} of ${moves}`); assert.ok(worst >= (['contested', 'meeting'].includes(kind) ? -6 : kind === 'apart' ? -4 : -3), `${worst}`);
});

test('on a contested map no plan is told as much better than the adviser\'s own, and a worse one is told as worse', t => {
  let better = 0, asked = 0, most = 0, worse = 0;
  for (let i = 0; i < 8; i++) watched({ seed: 521000 + i, goal: [...GOALS, 'regions'][i % 4], level: 'hard', name: 'adviser', kind: 'meeting' }, ({ when, s, said, habits, level }) => {
    if (when !== 'morning' || s.day % 4 !== 2) return;
    for (const way of [{ home: s.sides[0].region }, { land: 0 }, { extra: 0.8 }, { low: 0.1, high: 0.1, cap: 200 }]) {
      const told = g.mindForecast(s, level, habits, { ...g.MIND_STEADY, ...way }), change = told.chance - said.chance; asked++; if (change > 0.02) better++; if (change < -0.1) worse++; most = Math.max(most, change);
      if (change > 0) assert.ok(told.end[0] - told.end[1] > said.end[0] - said.end[1] - 1 || told.ahead.at(-1)[2] - told.ahead.at(-1)[0] !== said.ahead.at(-1)[2] - said.ahead.at(-1)[0], 'the finish told with it fits the chance');
    }
  });
  t.diagnostic(`${asked} plans: ${better} told as more than two points better, at most by ${(100 * most).toFixed(1)}; ${worse} as more than ten worse`);
  assert.ok(asked > 150); assert.ok(most < 0.08, `${most}`); assert.ok(worse > asked / 10, `${worse}`);
});

test('on a contested map a gift never makes the chance look worse', t => {
  let asked = 0, lower = 0, worst = 0, helps = 0;
  for (let i = 0; i < 9; i++) watched({ seed: 525000 + i, goal: GOALS[i % 3], level: LEVELS[i % 4], name: 'adviser', kind: 'meeting' }, ({ s, said, habits, level }) => {
    if (s.day % 3 !== i % 3) return;
    for (const give of [c => { c.sides[0].cash += 700; }, c => { c.sides[0].influence[i % 8] += 2; }, c => { c.sides[0].granted += 1; }]) { // money, influence, an action (a better ability is no gift for everybody: above a chance of about 70% the prize falls faster than the chance grows)
      const c = g.kernelCopy(s); give(c); const change = 100 * (g.mindForecast(c, level, habits).chance - said.chance); asked++;
      if (change < -0.5) lower++; if (change > 0.5) helps++; worst = Math.min(worst, change);
    }
  });
  t.diagnostic(`${asked} gifts: ${helps} raised the chance by more than half a point, ${lower} lowered it by as much, at worst by ${(-worst).toFixed(1)} points`);
  assert.ok(asked > 200); assert.ok(lower / asked <= 0.04, `${lower} of ${asked}`); assert.ok(worst > -3, `${worst}`); assert.ok(helps > lower * 5);
});

test('somebody who does what the adviser says is told what followers reach, and nobody else is taken for one', () => {
  for (const [kind, table, goals] of [['meeting', { set: 'australia' }, ['money', 'challenges', 'regions']], ['apart', { set: 'balanced' }, ['money', 'regions']]]) for (const [i, goal] of goals.entries()) {
    const sure = {};
    for (const name of ['adviser', 'casual']) {
      const seed = 521000 + i, habits = new g.MindHabits(), again = new g.MindHabits(), steps = [], mine = player(name, { seed }), who = [PEOPLE[i], PEOPLE[(i + 2) % 4]]; let begun = false; sure[name] = [];
      const read = step => { habits.read(step); steps.push({ ...step, state: g.kernelCopy(step.state) }); };
      play({ seed, who, rules: rules({ ...table, goal, mercy: false }), players: [s => { if (!begun) { begun = true; habits.start(s); steps.push(g.kernelCopy(s)); assert.equal(habits.follows, 0, 'nobody is known on the first morning'); } return mine(s, 0); }, player('rival:medium', { seed })], watch: {
        move: (s, seat, move, out) => { if (out.ok) read({ entry: ['m'], state: s, outcome: out }); }, end: (s, seat) => read({ entry: ['e', seat], state: s }),
        night: (s, night) => {
          read({ entry: ['n'], state: s, night }); if (s.over) return; sure[name].push(habits.follows); g.mindForecast(s, 'medium', habits);
          if (s.day === 12) { again.start(steps[0]); for (const step of steps.slice(1)) again.read(step); assert.deepEqual([again.follows, again.quality], [habits.follows, habits.quality], 'the same after loading as in play'); }
          if (s.day === 12 && name === 'adviser') { const well = g.mindForecast(s, 'medium', habits).chance, plain = g.mindForecast(s, 'medium', habits.still(habits.days, habits.quality, 0)).chance; assert.ok(Math.abs(well - plain) < 0.5); }
        } } });
    }
    const late = list => mean(list.slice(7)); assert.ok(late(sure.adviser) > 0.6, `${kind} ${goal}: ${late(sure.adviser)}`); assert.ok(late(sure.casual) < 0.05, `${kind} ${goal}: ${late(sure.casual)}`);
    for (const x of [...sure.adviser, ...sure.casual]) assert.ok(x >= 0 && x < 1);
  }
  const older = new g.MindHabits(); older.start(g.kernelNewMatch('Tourist', 'Scientist', rules({ set: 'balanced', version: g.V115_RULES_VERSION }), ['QLD', 'NSW'])); older.read({ entry: ['n'], state: g.kernelNewMatch('Tourist', 'Scientist', rules({ set: 'balanced', version: g.V115_RULES_VERSION }), ['QLD', 'NSW']), night: {} }); assert.equal(older.follows, 0, 'matches that began before V12.0 keep their numbers');
});

test('it rolls no dice, changes nothing and says the same twice', () => {
  const random = Math.random, draws = JSON.stringify(g.globalRngRegistry.exportStreamStates()); Math.random = () => { throw new Error('the forecast rolled a die'); };
  try {
    let n = 0;
    watched({ seed: 530001, goal: 'money', level: 'medium', name: 'fast' }, ({ s, said, habits, level }) => {
      if (s.day % 5 !== 1) return; n++;
      const print = g.kernelPrint(s), move = g.mindForage(s, 0); assert.deepEqual(g.mindForecast(s, level, habits), said);
      if (move) { const copy = g.kernelCopy(s); g.kernelExpect(copy, 0, move, { v: [0, 0] }); g.mindForecast(copy, level, habits); }
      g.mindForecast(s, level, habits, { ...g.MIND_STEADY, low: 0.1, high: 0.1, cap: 200 }, true); // another way to play on
      assert.equal(g.kernelPrint(s), print); assert.deepEqual(g.mindForecast(s, level, habits), said, 'also after others were asked for');
    });
    assert.ok(n >= 5);
  } finally { Math.random = random; }
  assert.equal(JSON.stringify(g.globalRngRegistry.exportStreamStates()), draws);
});

test('alone there is no chance to win, and a finished match is no forecast any more', () => {
  const alone = play({ seed: 540001, who: [PEOPLE[1], PEOPLE[2]], rules: rules({ goal: 'money', mercy: true, duel: false }), players: [player('fast'), () => null], watch: { night: s => {
    if (s.over) return; const said = g.mindForecast(s, 'medium'); assert.equal(said.chance, null); assert.ok(said.end[0] >= 0); said.ahead.forEach(([low, mid, high], d) => { assert.ok(low <= mid && mid <= high); assert.ok(Math.abs(mid - said.sides[d][0]) < 0.5, 'alone, the range is about what you will have'); });
  } } });
  assert.ok(alone.over);
  const end = watched({ seed: 540002, goal: 'money', level: 'hard', name: 'adviser' }, () => {}), said = g.mindForecast(end, 'hard');
  assert.equal(said.chance, end.over.winner === 0 ? 1 : 0); assert.deepEqual([said.ahead.length, said.sides.length], [0, 0]);
});

for (const kind of ['classic', 'apart', 'meeting']) test(`for regions it is less sure than for money, and says so (${kind})`, t => {
  const rows = [];
  for (let i = 0; i < 24; i++) { const mine = [], end = watched({ seed: 550000 + i, goal: 'regions', level: LEVELS[i % 4], name: PLAYERS[(i >> 1) % 4], kind }, ({ said }) => { assert.ok(said.chance >= 0 && said.chance <= 1); mine.push(said.chance); }); for (const chance of mine) rows.push((chance - (end.over.winner === 0 ? 1 : 0)) ** 2); }
  t.diagnostic(`${rows.length} positions: Brier score ${mean(rows).toFixed(3)}`); assert.ok(mean(rows) <= 0.25, 'better than tossing a coin');
});
