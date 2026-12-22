// The class that carries out every move of a match (KernelPlay), with stand-in hands instead of the play screen:
// what it asks, what it refuses, what it writes, what it says, and that quotes and simulated moves are the same rulebook.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { CHARACTERS, generator, makers } from './sides.mjs';

const g = await game(), { person, match, settings } = makers(g);

/** A match on a table of its own: the state as the game stores it, and everything the rulebook asked the screen to do. */
function table({ you = {}, foe = {}, state = {}, who = 'Tourist', rival = 'Businessman', seed = 11, options = {}, wait = false } = {}) {
  const registry = new g.GameplayRngRegistry(seed), done = { said: [], asked: [], refused: [], ledger: [], writes: 0, records: [], news: [], closed: [], retry: [] };
  const live = { gameState: match({ resourcePrices: { ...g.BASE_RESOURCE_PRICES }, ...state }), player: person(who, you), ai: { ...person(rival, foe), id: 'ai' }, settings: { ...settings, ...options } };
  const hands = {
    live: () => ({ ...live }), dice: () => registry,
    write: change => { done.writes++; live.player = { ...live.player, ...change.player, money: live.player.money + change.cash[0] }; live.ai = { ...live.ai, ...change.ai, money: live.ai.money + change.cash[1] }; live.gameState = { ...live.gameState, ...change.match }; },
    say: note => { done.said.push(note); }, ask: (question, go) => { done.asked.push({ ...question, go }); }, blocked: () => done.wait, ledger: line => { done.ledger.push(line); }, record: (kind, value) => { done.records.push([kind, value]); },
    remember: () => {}, spare: () => false, spared: () => {}, attempted: () => {}, refused: (move, why) => { done.refused.push(why); }, retry: failed => { done.retry.push(failed); }, done: move => { done.closed.push(move.t); }, checkpoint: () => {}
  };
  done.wait = wait;
  const play = new g.KernelPlay(() => hands); play.watch(news => { done.news.push(news); });
  return { play, live, done, registry, draws: () => registry.streams && Object.values(registry.streams).reduce((sum, x) => sum + x.drawCount, 0) };
}
const T = g.kernelTables(false), site = name => T.siteOf[name], region = id => T.regionOf[id], snapshot = x => JSON.stringify([x.live.gameState, x.live.player, x.live.ai]);

test('looking and quoting write nothing and roll nothing', () => {
  const x = table(), before = snapshot(x), quotes = new g.KernelQuotes(() => x.play.look(), () => true);
  x.play.look(); x.play.secondChance(); x.play.journal();
  assert.ok(quotes); assert.equal(snapshot(x), before); assert.equal(x.done.writes, 0); assert.equal(x.draws(), 0);
});

test('a risky challenge asks first, and the answer is checked again', () => {
  const hard = T.sites.findIndex((s, k) => s.region === region('QLD') && g.kernelChance(table().play.look(), 0, k) < 0.5), x = table({ you: { stats: { strength: 1, charisma: 1, luck: 1, intelligence: 1 } } });
  const k = hard >= 0 ? hard : T.sitesIn[region('QLD')].find(i => g.kernelChance(x.play.look(), 0, i) < 0.5);
  assert.ok(k !== undefined, 'a risky site exists');
  assert.equal(x.play.press({ t: 'challenge', site: k, stake: 200 }), false); assert.equal(x.done.asked.length, 1); assert.match(x.done.asked[0].text, /% success rate\. Wager \$200\?/); assert.equal(x.done.writes, 0, 'nothing happens before the answer');
  x.live.player = { ...x.live.player, money: 60 }; x.done.asked[0].go(); // the money is gone by the time of the answer
  assert.equal(x.done.writes, 0); assert.match(x.done.refused[0], /you have \$60/);
  x.live.player = { ...x.live.player, money: 5000 }; x.done.asked[0].go();
  assert.equal(x.done.writes, 1); assert.equal(x.done.said.filter(n => n.kind !== 'warning').length, 1, 'one move, one message');
});

test('no action left: one more is offered at its price, then the move is made', () => {
  const x = table({ you: { actionsUsedThisTurn: 3 } }), to = region('NSW'), fare = g.kernelFare(x.play.look(), 0, to), price = g.kernelExtraPrice(x.play.look(), 0);
  assert.equal(x.play.press({ t: 'travel', to }, true), false); assert.equal(x.done.asked.length, 1); assert.match(x.done.asked[0].text, /\$500/);
  x.done.asked[0].go();
  assert.equal(x.live.player.currentRegion, 'NSW'); assert.equal(x.live.player.money, 5000 - fare - price); assert.equal(x.live.player.overridesUsedToday, 1);
  const poor = table({ you: { actionsUsedThisTurn: 3, money: 550 } }); poor.play.press({ t: 'travel', to }, true);
  assert.equal(poor.done.writes, 0); assert.match(poor.done.said.map(note => note.text).join(' '), /No actions left: one more costs \$500 and the trip costs \$\d+\. You have \$550\./);
});

test('while the rival plays, the buttons do nothing', () => {
  const x = table({ wait: true }), before = snapshot(x);
  assert.equal(x.play.press({ t: 'work' }), false); assert.equal(x.play.pressAll([{ t: 'sell', good: 0, units: 1 }, { t: 'sell', good: 1, units: 1 }]), false); assert.equal(snapshot(x), before);
});

test('several moves are one decision: all of them, or none', () => {
  const recipe = T.recipes.findIndex(r => r.inputs.length >= 2 && r.inputs.every(([good]) => !T.crafted[good])), need = T.recipes[recipe].inputs.map(([good, units]) => ({ t: 'buy', good, units }));
  const x = table({ you: { money: 50000 } }); assert.equal(x.play.pressAll(need), true); assert.equal(x.done.writes, need.length); assert.equal(x.live.player.inventory.length, need.reduce((sum, m) => sum + m.units, 0));
  const tired = table({ you: { money: 50000, actionsUsedThisTurn: 2 } }); assert.equal(tired.play.pressAll(need), false); assert.equal(tired.done.writes, 0); assert.equal(tired.done.refused[0], 'Not enough actions left today.');
});

test('the Co-Pilot says whose move it was, once, and never asks', () => {
  const x = table({ you: { inventory: ['Coral', 'Coral', 'Sugar'] } }), out = x.play.automatic('sell', { resource: 'Coral', quantity: 2, reason: 'prices are high' });
  assert.equal(out.ok, true); assert.equal(out.cash, x.live.player.money - 5000); assert.equal(x.done.asked.length, 0); assert.equal(x.done.said.length, 1);
  assert.match(x.done.said[0].text, /^🤖 Co-Pilot: Sold 2 × Coral for \$\d+ \(prices are high\)/); assert.equal(x.done.said[0].by, 'copilot');
  assert.equal(x.play.journal().entries.at(-1)[1], 'copilot', 'and the journal knows it too');
  assert.equal(x.play.automatic('sabotage', {}), null, 'what the rulebook does not know stays with the older code');
});

test('the rival keeps its reserve when it shops, and its refused moves cost nothing', () => {
  const x = table({ foe: { money: 300 } }), before = snapshot(x);
  assert.deepEqual(x.play.rival('buy_market', { resource: 'Gold', quantity: 1 }, null), { ok: false, free: false, abilityUsed: false }); assert.equal(snapshot(x), before); assert.equal(x.done.said.length, 0);
});

test('whole matches: every move is written once, told once, and quoted before it is made', t => {
  let moves = 0, longest = 0; const kinds = new Set();
  for (let n = 0; n < 24; n++) {
    const rnd = generator(300 + n), x = table({ who: CHARACTERS[n % 4], rival: CHARACTERS[(n + 1) % 4], seed: 900 + n, state: { day: 1 }, you: { money: 1500 }, foe: { money: 1500, currentRegion: 'NSW' } });
    const quotes = new g.KernelQuotes(() => x.play.look(), () => true); let ended = false;
    for (let day = 0; day < 12 && !ended; day++) {
      for (const seat of [0, 1]) {
        for (let i = 0; i < 10; i++) {
          const s = x.play.look(), r = rnd(), me = s.sides[seat], move = r < 0.1 ? { t: 'stake', region: me.region, amount: 300 } : r < 0.16 ? { t: 'borrow' } : r < 0.2 ? { t: 'work' } : g.mindForage(s, seat);
          if (!move) break;
          const said = x.done.said.length, writes = x.done.writes, purse = [x.live.player.money, x.live.ai.money], key = g.atlasKey(move);
          const quoted = move.t === 'travel' ? quotes.fare(seat, me.region, move.to) : move.t === 'challenge' ? quotes.chance(seat, move.site) : null;
          const out = x.play.play(seat, move, seat === 0 ? 'hand' : 'rival');
          if (!out.ok) { assert.equal(x.done.writes, writes, 'a refused move writes nothing'); if (r >= 0.2) break; continue; }
          moves++; kinds.add(move.t); assert.equal(x.done.writes, writes + 1, `${key}: one stroke`);
          const now = [x.live.player.money, x.live.ai.money]; assert.equal(now[seat] - purse[seat], out.cash, `${key}: the purse and the result agree`); assert.equal(now[1 - seat], purse[1 - seat], 'the other side keeps its money');
          const told = x.done.said.slice(said).filter(note => (note.kind !== 'warning' || move.t === 'extra') && !/Double or Nothing/.test(note.text)); assert.ok(told.length >= 1 && (seat === 1 ? told.every(note => note.text.startsWith('🤖 ')) : told.length === 1), `${key}: one message, not ${told.map(note => note.text).join(' | ')}`); longest = Math.max(longest, told[0].text.length);
          if (move.t === 'travel' && quoted !== null) assert.equal(-out.cash, quoted, 'the fare is the quoted one');
          if (move.t === 'challenge' && typeof quoted === 'number') assert.ok(Math.abs((quoted > 1 ? quoted / 100 : quoted) - out.chance) < 0.2, 'the odds are the quoted ones');
        }
        x.play.endTurn(seat);
      }
      ended = x.play.night().night.ending !== null;
    }
    const journal = x.play.journal(), final = g.kernelReplay(journal, undefined, new g.GameplayRngRegistry(journal.seed)), now = x.play.look();
    assert.equal(g.kernelPrint(final), g.kernelPrint(now), 'the journal leads to the same match');
  }
  t.diagnostic(`${moves} moves (${[...kinds].sort().join(', ')}), longest message ${longest} characters`);
});
