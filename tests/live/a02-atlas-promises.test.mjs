// The Atlas: every button does exactly what it shows, the result says what really happened, and the journal replays the match.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from '../../tools/live/boot.mjs';
import { wander } from './promises.mjs';

const t = await boot({});
after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const total = {};
for (const [who, name, settings] of [
  [0, 'Tourist', { winCondition: 'money', allowCashOut: false, dynamicWagerEnabled: false }], [1, 'Businessman', { winCondition: 'regions', allowCashOut: true, dynamicWagerEnabled: false }],
  [2, 'Explorer', { winCondition: 'challenges', allowCashOut: true, dynamicWagerEnabled: false }], [3, 'Scientist', { winCondition: 'netWorth', allowCashOut: true, dynamicWagerEnabled: true }]
]) {
  test(`${name}: every pressed button does what it shows, and the replay agrees every day`, async () => {
    const { done, wrong } = await wander(t, { who, seed: 1100 + who * 13, days: 9, settings });
    for (const [kind, n] of Object.entries(done)) total[kind] = (total[kind] || 0) + n;
    assert.deepEqual(wrong, []);
    assert.deepEqual(t.errors, []);
  });
}
test('and every kind of button was among them', () => {
  t.log(`pressed: ${JSON.stringify(total)}`);
  for (const kind of ['try', 'travel', 'sell', 'shop', 'craft', 'work', 'extra', 'stake', 'cashout', 'borrow', 'repay']) assert.ok(total[kind] >= 2, `${kind}: ${total[kind] ?? 0}`);
});
