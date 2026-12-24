// What the player hands over (src/mind/mandate.ts): the limits hold while the planner thinks and once more right before each move, every reason to hand back stops it, and an approved step is never replaced by another.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';

const g = await game(), root = fileURLToPath(new URL('../../', import.meta.url));
const scene = (more = {}, put) => { const { s } = position(g, { kind: 'apart', day: 8, who: 0, foe: 2, n: 5, spent: 0, ...more }); put?.(s); return s; }, side = s => s.sides[0];
const NEVER = { cash: 0, chance: 0, land: false }, mandate = (more = {}) => ({ version: 1, task: 'play', region: -1, until: 29, stake: 500, keep: 0, budget: 0, actions: 3, borrow: true, stops: NEVER, ...more });
const why = (s, m, move, gained = 0) => g.mandateRefuses(s, mandate(m), gained, move), site = s => s.rules.tables.sitesIn[side(s).region].find(k => !side(s).closed[k]);

test('what stays in hand is not there for the planner, and an action or a loan that is not allowed is not for sale', () => {
  const s = scene({}, x => { side(x).cash = 2000; side(x).retry = { site: site(x), stake: 300 }; }), view = g.mandateView(s, mandate({ keep: 1500, actions: 0, borrow: false }));
  assert.equal(side(view).cash, 500); assert.equal(view.rules.extraAllowed, false); assert.equal(view.rules.noLoans, true); assert.equal(side(view).retry.stake, 300);
  assert.equal(side(g.mandateView(s, mandate({ stake: 200 }))).retry, null, 'a second try with a higher stake than allowed'); assert.equal(side(g.mandateView(s, mandate({ keep: 1800 }))).retry, null, 'or one that is not paid for');
  assert.equal(g.mandateView(s, mandate({ actions: 1 })).rules.extraMax, 1); assert.equal(side(s).cash, 2000, 'the match itself is untouched'); assert.equal(s.rules.noLoans, undefined);
  for (const [, x] of [[0, view]]) assert.ok(g.kernelRefusal(x, 0, { t: 'borrow' }) !== null && g.kernelRefusal(x, 0, { t: 'extra' }) !== null);
});

test('every limit is checked again on the finished move', () => {
  const s = scene({}, x => { side(x).cash = 2000; }), k = site(s), next = s.rules.tables.regions.findIndex((_, r) => r !== side(s).region && g.kernelFare(s, 0, r) <= 260);
  assert.equal(why(s, {}, { t: 'challenge', site: k, stake: 500 }), null); assert.match(why(s, { stake: 300 }, { t: 'challenge', site: k, stake: 310 }), /above \$300/); assert.match(why(s, { keep: 1600 }, { t: 'challenge', site: k, stake: 410 }), /\$1,600 that stay/); assert.equal(why(s, { keep: 1600 }, { t: 'challenge', site: k, stake: 400 }), null);
  assert.match(why(s, { borrow: false }, { t: 'borrow' }), /may not borrow/); assert.equal(why(s, {}, { t: 'borrow' }), null); assert.match(why(s, { actions: 0 }, { t: 'extra' }), /may not buy/); side(s).bought = 1; assert.match(why(s, { actions: 1 }, { t: 'extra' }), /No more than 1 extra action/); assert.equal(why(s, { actions: 2 }, { t: 'extra' }), null);
  assert.match(why(s, { task: 'region', region: next, budget: 100 }, { t: 'travel', to: next }), /more than the \$100/); assert.match(why(s, { task: 'region', region: next, budget: 300 }, { t: 'travel', to: next }, -200), /more than the \$300/, 'what it has spent already counts'); assert.equal(why(s, { task: 'region', region: next, budget: 300 }, { t: 'travel', to: next }, 200), null);
  for (const move of [{ t: 'challenge', site: k, stake: 50 }, { t: 'travel', to: next }, { t: 'borrow' }, { t: 'extra' }]) assert.match(why(s, { task: 'money' }, move), /not part of the task/); assert.equal(why(s, { task: 'money' }, { t: 'work' }), null);
  assert.match(why(s, {}, { t: 'challenge', site: k, stake: 5000 }), /./, 'and the rulebook has the last word');
});

test('each reason to hand back stops it before the next move', () => {
  const s = scene({ kind: 'meeting' }, x => { side(x).cash = 2000; side(x).influence.fill(0); x.sides[1].influence.fill(0); side(x).influence[3] = 4; }), begin = (more, chance = 0.6) => g.mandateBegin(s, mandate(more), chance, 0), ends = (run, chance = 0.6, x = s) => g.mandateEnds(x, run, () => chance)?.why ?? null;
  assert.deepEqual([...begin({}).start.lands], [3]); assert.equal(ends(begin({})), null);
  assert.equal(ends(begin({ until: 7 })), 'time'); assert.equal(ends(begin({ until: 8 })), null, 'its last day is a whole day');
  assert.equal(ends(begin({ stops: { ...NEVER, cash: 2001 } })), 'cash'); assert.equal(ends(begin({ stops: { ...NEVER, cash: 2000 } })), null);
  assert.equal(ends(begin({ stops: { ...NEVER, chance: 0.1 } }), 0.5), 'chance'); assert.equal(ends(begin({ stops: { ...NEVER, chance: 0.1 } }), 0.51), null); assert.equal(ends(begin({ stops: { ...NEVER, chance: 0.1 } }, null), 0.1), null, 'a match without a win chance has no such limit');
  const run = begin({ stops: { ...NEVER, land: true } }), lost = g.kernelCopy(s); lost.sides[1].influence[3] = 9; assert.equal(ends(run), null); assert.equal(ends(run, 0.6, lost), 'land'); lost.sides[1].influence[3] = 4; assert.equal(ends(run, 0.6, lost), null, 'a region that nobody holds was not taken');
  assert.equal(ends(begin({ task: 'region', region: 3 })), 'done'); const over = g.kernelCopy(s); over.over = { reason: 'days', winner: 0, decidedBy: 'money' }; assert.equal(ends(begin({}), 0.6, over), 'over');
  let asked = 0; g.mandateEnds(s, begin({}), () => { asked++; return 0.1; }); assert.equal(asked, 0, 'the forecast is only asked when it matters');
});

test('an approved step is made as it was approved, or the player is asked again', () => {
  const s = scene({}, x => { side(x).cash = 2000; side(x).tired = 0; }), k = site(s), chance = g.kernelChance(s, 0, k), to = s.rules.tables.regions.findIndex((_, r) => r !== side(s).region && g.kernelFare(s, 0, r) <= 260), fare = g.kernelFare(s, 0, to);
  const attempt = { move: { t: 'challenge', site: k, stake: 300 }, title: 'Try it', chance, cost: 300 }, trip = { move: { t: 'travel', to }, title: 'Go there', chance: 1, cost: fare }, run = steps => g.mandateBegin(s, mandate({ task: 'steps', steps }), null, 0), next = (x, r, made = 0) => g.mandateNext(x, r, 0, made, () => null, () => { throw new Error('nobody thinks of something else'); });
  assert.deepEqual(next(s, run([attempt, trip])), { do: 'move', move: attempt.move, step: 0 }); assert.deepEqual(next(s, run([attempt, trip]), 1), { do: 'move', move: trip.move, step: 1 }); assert.equal(next(s, run([attempt, trip]), 2).end.why, 'done');
  // The price went up, the odds went down, the money is gone.
  assert.match(g.mandateHolds(s, { ...trip, cost: fare - 1 }), /^It costs \$\d+ now, not \$\d+\.$/); assert.equal(g.mandateHolds(s, { ...trip, cost: fare + 50 }), null); assert.match(g.mandateHolds(s, { ...attempt, chance: chance + 0.05 }), /^Its chance is \d+% now, not \d+%\.$/); assert.equal(g.mandateHolds(s, { ...attempt, chance: chance + 0.02 }), null, 'one attempt more tires by a point');
  const poor = g.kernelCopy(s); side(poor).cash = 100; const stuck = next(poor, run([attempt])); assert.equal(stuck.do, 'back'); assert.equal(stuck.end.why, 'stuck'); assert.equal(stuck.end.step, 0); assert.ok(stuck.end.text.length > 0);
  // What is done already needs no second time.
  const won = g.kernelCopy(s); side(won).closed[k] = 1; side(won).wins[k] = 1; assert.deepEqual(next(won, run([attempt, trip])), { do: 'move', move: trip.move, step: 1 }); const there = g.kernelCopy(s); side(there).region = to; assert.equal(next(there, run([trip])).end.why, 'done');
});

test('a region under a budget: what it needs, or in one sentence why it cannot be won', () => {
  const s = scene({ goal: 'regions' }, x => { side(x).cash = 3000; x.stakes.fill(0); }), here = side(s).region, run = more => g.mandateBegin(s, mandate({ task: 'region', region: here, budget: 1000, ...more }), null, 0), next = (x, r, gained = 0) => g.mandateNext(x, r, gained, 0, () => null, () => null);
  assert.deepEqual(next(s, run({})), { do: 'move', move: { t: 'stake', region: here, amount: 300 } }); const dear = g.kernelCopy(s); dear.stakes[8 + here] = 1200;
  const back = next(dear, run({})); assert.equal(back.end.why, 'stuck'); assert.match(back.end.text, /^It takes \$1,2\d0 now\. Your limit is \$1,000\.$/); assert.match(next(dear, run({}), -300).end.text, /\$700 of your \$1,000 are left/);
  assert.deepEqual(next(s, run({ keep: 2900 })), { do: 'day' }, 'the cash that stays goes before the region');
});

test('the standing order: goods that nobody waits for, the cheapest loan, then wages up to the agreed number', () => {
  const s = scene({}, x => { side(x).cash = 700; side(x).goods.fill(0); side(x).goods[2] = 6; side(x).goods[5] = 2; side(x).held = 8; side(x).loans = [{ id: 'a', amount: 500, accrued: 0 }, { id: 'b', amount: 500, accrued: 125 }]; side(x).used = 1; }), order = mandate({ task: 'money', actions: 1, borrow: false });
  const kept = good => (good === 2 ? 4 : 0); assert.deepEqual(g.mandateMoney(s, order, 0, kept), { t: 'sell', good: 2, units: 2 }); side(s).goods[2] = 4; assert.deepEqual(g.mandateMoney(s, order, 0, kept), { t: 'sell', good: 5, units: 2 }); side(s).goods[5] = 0;
  assert.deepEqual(g.mandateMoney(s, order, 0, kept), { t: 'repay', loan: 1 }, 'the one that costs less to close'); assert.deepEqual(g.mandateMoney(s, { ...order, keep: 400 }, 0, kept), { t: 'work' }, 'the cash that stays goes first'); side(s).loans = [];
  assert.deepEqual(g.mandateMoney(s, order, 0, kept), { t: 'work' }); assert.equal(g.mandateMoney(s, order, 1, kept), null); assert.equal(g.mandateMoney(s, { ...order, actions: 0 }, 0, kept), null); assert.equal(g.mandateMoney({ ...s, turn: 1 }, order, 0, kept), null, 'only in the player\'s own turn');
});

test('as a save keeps it: whoever was playing has handed back, the standing order stays, and nonsense is dropped', () => {
  const s = scene(), run = g.mandateBegin(s, mandate({ until: 12 }), 0.55, 9), order = mandate({ task: 'money', actions: 2, borrow: false }), kept = g.delegationClean(JSON.parse(JSON.stringify({ run, order })));
  assert.equal(kept.run.over.why, 'loaded'); assert.equal(kept.run.over.day, 8); assert.deepEqual(kept.order, order); assert.deepEqual(kept.run.mandate, run.mandate); assert.deepEqual(kept.run.start, run.start);
  const ended = { ...run, over: { why: 'cash', day: 9 } }; assert.equal(g.delegationClean({ run: ended, order: null }).run.over.why, 'cash', 'one that had ended keeps its reason');
  for (const raw of [undefined, null, 7, 'x', [], {}, { run: { mandate: { version: 2 } } }, { order: { version: 1, task: 'rob a bank' } }]) assert.equal(g.delegationClean(raw), undefined, JSON.stringify(raw));
  const odd = g.delegationClean({ order: { version: 1, task: 'play' }, run: { mandate: { version: 1, task: 'play', stake: -5, keep: 'many', actions: 3.7, until: 1e9, region: 99 }, start: 4, over: { why: 'because' } } }); assert.equal(odd.order, null, 'only "look after my money" is a standing order'); assert.deepEqual([odd.run.mandate.stake, odd.run.mandate.keep, odd.run.mandate.actions, odd.run.mandate.region], [0, 0, 3, -1]);
});

test('whole matches under random mandates, watched by an auditor that knows nothing of this code: not one move outside the limits', () => {
  const said = spawnSync(process.execPath, ['tools/lab/pilot.mjs', '--matches', '2', '--jobs', '1', '--from', '900'], { cwd: root, encoding: 'utf8', timeout: 280000 }); assert.equal(said.status, 0, said.stderr);
  assert.match(said.stdout, /^16 matches, \d+ mandates, \d+ moves/m, said.stdout); assert.match(said.stdout, /^Moves outside the limits: 0$/m, said.stdout);
});
