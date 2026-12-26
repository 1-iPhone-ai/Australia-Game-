// A win that is certain (the Scientist's "Calculate Odds") risks nothing: in a new match it takes the largest stake there is, on the tab, in the advice and for the Co-Pilot,
// unless the player chose less or hands over with a limit. Matches of older versions stay as they were.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';

const g = await game(), side = s => s.sides[0];
/** A Scientist in the morning with `cash`, who stands beside an open site that Calculate Odds makes certain. */
function scene(kind, cash, more = {}) {
  const x = position(g, { kind, day: 6, who: 3, foe: 1, n: 71, spent: 0, ...more }), { s } = x, me = side(s), easy = s.rules.tables.sites.findIndex(site => site.difficulty <= me.who.talents.sure);
  me.cash = cash; me.region = s.rules.tables.sites[easy].region; me.closed[easy] = 0; me.abilityLeft = 1; me.retry = null; return { ...x, easy, limit: g.kernelStakeLimit(s, 0, easy) };
}
/** What the tab says about a site. */
const row = (x, stake = null) => g.atlasRegionView({ ...x, stake, ui: { ...x.ui, region: g.atlasRegionId(x.s, side(x.s).region) } }).sites.find(one => one.key === String(x.easy));

test('on the tab a certain win takes the largest stake, says why, and names nothing to lose', () => {
  for (const kind of ['apart', 'meeting']) for (const cash of [430, 700, 2500]) {
    const x = scene(kind, cash), { bet } = g.atlasStakes(x.s, null), offer = g.atlasOffer(x.s, x.easy, bet), most = Math.floor(Math.min(cash, x.limit) / 10) * 10, one = row(x);
    assert.equal(offer.chance, 1); assert.equal(offer.move.ability, true); assert.equal(offer.move.stake, most, `${kind} $${cash}`); assert.equal(one.lose, undefined); assert.equal(one.chance, 1);
    if (most > bet) assert.ok(one.note.includes(`Nothing is at risk, so it takes ${g.atlasCash(most)}.`), one.note); else assert.doesNotMatch(one.note, /at risk/);
    const copy = g.kernelCopy(x.s), out = g.kernelPlay(copy, 0, offer.move, () => 0.9999); assert.ok(out.ok && out.won, 'it is won whatever the dice say'); assert.ok(side(copy).cash > cash);
  }
});

test('a smaller stake that the player chose stays what it is, and other sites keep the marked one', () => {
  for (const kind of ['apart', 'meeting']) {
    const x = scene(kind, 2500), { options, bet } = g.atlasStakes(x.s, null), least = options[0]; assert.ok(least < bet);
    assert.equal(g.atlasOffer(x.s, x.easy, g.atlasStakes(x.s, least).bet).move.stake, least); assert.doesNotMatch(row(x, least).note, /at risk/);
    side(x.s).abilityLeft = 0; const plain = g.atlasOffer(x.s, x.easy, bet); assert.ok(plain.chance < 1); assert.equal(plain.move.stake, bet); assert.equal(row(x).lose, g.atlasCash(bet));
  }
});

test('the adviser takes it the same way; a hand-over with a limit keeps to its limit', () => {
  let taken = 0, tasks = 0;
  for (const kind of ['apart', 'meeting']) for (const cash of [430, 700, 1200]) {
    const x = scene(kind, cash), { s } = x, about = { s, ahead: x.ahead, foresee: x.foresee, aim: null }, best = g.atlasAdvice({ ...about, stake: null }), most = Math.floor(Math.min(cash, x.limit) / 10) * 10;
    if (best?.t === 'challenge' && best.ability) { taken++; assert.equal(best.stake, Math.floor(Math.min(cash, g.kernelStakeLimit(s, 0, best.site)) / 10) * 10, `${kind} $${cash}`); }
    const held = g.atlasAdvice({ ...about, stake: null, most: 200 }); if (held?.t === 'challenge') assert.ok(held.stake <= 200, `${kind} $${cash}: ${held.stake} with a limit of 200`);
    // Bringing a region under control: a certain win takes all the money that is free, up to the limit of the order; any other attempt less than half of it.
    if (kind !== 'meeting') continue;
    const run = g.mandateBegin(s, { version: 1, task: 'region', region: side(s).region, until: 29, stake: 300, keep: 100, budget: 0, actions: 0, borrow: false, stops: { cash: 0, chance: 0, land: false } }, null, 0);
    side(s).backed = 1 << side(s).region; const next = g.mandateNext(s, run, 0, 0, () => null, () => null); assert.equal(next.do, 'move'); assert.equal(next.move.t, 'challenge');
    tasks++; const free = cash - 100; assert.equal(next.move.stake, Math.floor(Math.min(300, free * (next.move.ability ? 1 : 0.45)) / 10) * 10, `$${cash}: ${JSON.stringify(next.move)}`);
  }
  assert.ok(taken >= 3, `${taken} certain wins advised`); assert.ok(tasks === 3, `${tasks} attempts for a region`);
});

test('matches of older versions keep the marked stake', () => {
  for (const kind of ['balanced', 'contested']) for (const cash of [430, 700, 2500]) {
    const x = scene(kind, cash), { bet } = g.atlasStakes(x.s, null); assert.equal(g.atlasSureStake(x.s, bet), bet); assert.equal(g.atlasOffer(x.s, x.easy, bet).move.stake, Math.max(50, Math.min(bet, x.limit)));
  }
});

test('nothing at risk is nothing to ask about, and it says nothing about how much somebody dares', () => {
  for (const kind of ['apart', 'meeting']) for (const cash of [430, 700]) {
    const x = scene(kind, cash), { move } = g.atlasOffer(x.s, x.easy, g.atlasStakes(x.s, null).bet), found = g.mindGuard(x.s, [move], g.guardMore(x.s, null, []));
    assert.deepEqual(found.filter(one => ['odds', 'broke', 'ends', 'late'].includes(one.why)), [], `${kind} $${cash}`);
  }
  // Somebody who plays just as the adviser says uses the marked stake, also when the certain wins of the day take more.
  for (const n of [3, 5, 9]) {
    const { journal, s } = position(g, { kind: 'apart', day: 22, who: 3, foe: 2, n, adviser: true }), own = new g.KnownReader(); new g.KernelChronicle(own).follow(journal());
    const sure = journal().entries.filter(e => e[0] === 'm' && e[2] === 0 && e[3].ability === true).length; assert.ok(sure >= 5, `${sure} certain wins until day ${s.day}`); assert.ok(own.match.stake === null || Math.abs(own.match.stake) < 0.1, `seed ${n}: ${own.match.stake}`);
  }
});
