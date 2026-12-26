// The text of a button is what it does, in more than a thousand states: Classic and contested matches, every goal and character, the buttons of all three tabs.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { toMenu } from './atlas.mjs';
import { wander } from './promises.mjs';

const t = await boot({});
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const NAMES = ['Tourist', 'Businessman', 'Explorer', 'Scientist'], GOALS = ['money', 'regions', 'challenges', 'netWorth'], total = {};
for (const contested of [false, true]) for (const round of [0, 1]) for (let k = 0; k < 4; k++) { // the second round of the Classic matches has businesses
  const who = (k + round + (contested ? 1 : 0)) % 4, goal = GOALS[k];
  test(`${contested ? 'contested' : 'Classic'}, ${goal}, ${NAMES[who]}: every pressed button does what it says`, async () => {
    await toMenu(t);
    const { done, wrong } = await wander(t, { who, seed: 7300 + k * 19 + (contested ? 400 : 0) + round * 131, days: 20, tabs: true, mode: 'ai', difficulty: 'easy', settings: { winCondition: goal, contestedRules: contested, allowCashOut: true, dynamicWagerEnabled: false, investmentsEnabled: round === 1 } });
    for (const [kind, n] of Object.entries(done)) total[kind] = (total[kind] || 0) + n;
    assert.deepEqual(wrong, []); assert.deepEqual(t.errors, []);
  });
}
test('and there were more than a thousand', () => {
  const all = Object.values(total).reduce((a, b) => a + b, 0); t.log(`pressed ${all}: ${JSON.stringify(total)}`);
  assert.ok(all >= 1000, `${all} buttons pressed`); for (const kind of ['try', 'travel', 'sell', 'shop', 'craft', 'work', 'extra', 'stake', 'back', 'invest', 'decide', 'cashout', 'borrow', 'repay']) assert.ok(total[kind] >= 2, `${kind}: ${total[kind] ?? 0}`);
});
