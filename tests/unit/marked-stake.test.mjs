// The stake that is marked on the tab. In a Classic match for points of today's rules the adviser weighs its stakes itself, up to half of the cash, and the highest button is the marked one:
// a smaller one won fewer matches in the same seat (docs/ARCHITECTURE.md). Money, net worth and matches of older versions keep the careful one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';

const g = await game(), marked = (kind, goal, cash) => { const { s } = position(g, { kind, goal, day: 6, who: 2, foe: 3, n: 450 }); s.sides[0].cash = cash; return { s, ...g.atlasStakes(s, null) }; };

test('in Classic matches for points the highest button is marked, up to half of the cash', () => {
  for (const cash of [400, 700, 1000, 1100, 5000]) {
    const { s, options, value, bet } = marked('apart', 'challenges', cash), money = marked('apart', 'money', cash); assert.equal(g.atlasWeighs(s), true); assert.equal(g.atlasWeighs(money.s), false);
    assert.equal(value, options[options.length - 1], `$${cash}: the highest button`); assert.ok(bet <= Math.max(g.MINIMUM_WAGER, cash / 2), `$${cash}: ${bet}`); assert.ok(money.bet <= bet && money.bet <= Math.max(g.MINIMUM_WAGER, cash * 0.45), `$${cash}: ${money.bet} in a match for money`);
  }
});

test('older matches and contested ones keep theirs, and a smaller stake that somebody chose stays', () => {
  for (const kind of ['balanced', 'classic', 'contested', 'meeting']) assert.equal(g.atlasWeighs(marked(kind, 'challenges', 1000).s), false, kind);
  const { s, options } = marked('apart', 'challenges', 5000); assert.equal(g.atlasStakes(s, options[0]).bet, options[0]); assert.equal(g.atlasStakes(s, null, 100).bet, 100, 'a hand-over with a limit');
});
