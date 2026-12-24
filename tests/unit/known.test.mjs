// What the Co-Pilot knows about the player: five habits from finished matches, where they are used, and that they can be forgotten.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';

const g = await game(), store = () => { const data = new Map(); return { data, getItem: key => data.get(key) ?? null, setItem: (key, text) => { data.set(key, text); }, removeItem: key => { data.delete(key); } }; };
const likes = (change = {}) => ({ sites: 0.6, trips: 0.3, goods: 0, regions: 0.1, wages: 0, ...change }), habits = (change = {}) => ({ version: 1, matches: 4, stake: 0, reserve: 0, likes: likes(), asks: 3, handed: 0, ...change });

test('what is stored is cleaned, and storage that is blocked or was edited means that nothing is known', () => {
  for (const raw of [null, undefined, 7, 'x', [], {}, { version: 2, matches: 3 }, { version: 1, matches: 0 }]) assert.equal(g.knownClean(raw), null);
  assert.deepEqual(g.knownClean({ version: 1, matches: 2.7, stake: -9, reserve: 1e9, likes: { sites: 4, trips: 'a' }, asks: NaN, handed: -3 }), { version: 1, matches: 2, stake: -1, reserve: g.KNOWN.rich, likes: { sites: 1, trips: 0, goods: 0, regions: 0, wages: 0 }, asks: 0, handed: 0 });
  assert.deepEqual(g.knownClean(habits()), habits(), 'clean habits stay as they are');
  const broken = { getItem: () => '{', setItem: () => { throw new Error('full'); }, removeItem: () => { throw new Error('blocked'); } };
  assert.deepEqual(g.knownRead(broken), g.KNOWN_NOTHING); assert.deepEqual(g.knownRead(null), g.KNOWN_NOTHING); g.knownKeep({ ...g.KNOWN_NOTHING, last: 'x' }, broken); g.knownForget(broken); g.knownAsked('1', broken);
  const kept = store(); kept.setItem(g.KNOWN_STORAGE_KEY, JSON.stringify({ limits: { days: 7, extra: -4, chance: 'x', borrow: true, task: 'steps', keep: 900 }, last: 5, open: { match: 'a', asks: 'x' } }));
  assert.deepEqual(g.knownRead(kept), { known: null, limits: { days: 7, borrow: true }, last: '', open: { match: 'a', asks: 0 } }, 'only what belongs there');
});

test('a match is learned from once, its questions included, and forgetting leaves nothing behind', () => {
  const kept = store(), own = { stake: -1, reserve: 400, likes: likes(), handed: 2 };
  g.knownAsked('77', kept); g.knownAsked('77', kept); g.knownLearn('77', '77/90/1200', own, kept); const first = g.knownRead(kept);
  assert.deepEqual(first.known, { version: 1, matches: 1, stake: -1, reserve: 400, likes: likes(), asks: 2, handed: 2 }); assert.equal(first.open, null);
  g.knownLearn('77', '77/90/1200', own, kept); assert.deepEqual(g.knownRead(kept), first, 'the same end is not counted twice');
  g.knownAsked('78', kept); g.knownAsked('79', kept); g.knownLearn('79', '79/80/5', { stake: 1, reserve: 800, likes: null, handed: 0 }, kept);
  assert.deepEqual(g.knownRead(kept).known, { version: 1, matches: 2, stake: 0, reserve: 600, likes: likes(), asks: 1.5, handed: 1 }, 'half and half; what a match says nothing about stays');
  let k = g.knownRead(kept).known; for (let i = 0; i < 40; i++) k = g.knownAfter(k, { stake: 1, reserve: 0, likes: null, handed: 0 }, 0); assert.ok(k.stake > 0.99 && k.reserve < 1 && k.asks < 0.01, 'a new habit replaces an old one'); assert.equal(k.matches, 42);
  g.knownHanded({ ...g.PILOT_DRAFT, task: 'region', days: 7, chance: 0.2, budget: 900, region: 3 }, kept); assert.deepEqual(g.knownRead(kept).limits, { days: 7, extra: 3, spare: 1, borrow: false, chance: 0.2, floor: 0.5, land: true }, 'the region and its sum are not kept');
  g.knownHanded({ ...g.PILOT_DRAFT, task: 'money' }, kept); assert.equal(g.knownDraft(g.knownRead(kept)).task, 'money');
  // Matches that were handed over from beginning to end say nothing about stakes, reserves and likings, and are no zeros in the average later.
  const lent = { stake: null, reserve: null, likes: null, handed: 29 }, twice = g.knownAfter(g.knownAfter(null, lent, 0), lent, 0); assert.deepEqual(twice, { version: 1, matches: 2, stake: null, reserve: null, likes: null, asks: 0, handed: 29 }); assert.deepEqual(g.knownClean(JSON.parse(JSON.stringify(twice))), twice);
  assert.deepEqual(g.knownRows(twice).map(row => row.key), ['asks', 'handed']); assert.equal(g.knownStake(position(g, { kind: 'balanced', day: 9, who: 0, foe: 1, n: 1 }).s, twice), null); assert.equal(g.knownReserve(position(g, { kind: 'balanced', day: 9, who: 0, foe: 1, n: 1 }).s, twice), 0); const listed = [{ rate: 2, move: { t: 'travel' } }]; assert.equal(g.knownOrder(listed, twice), listed);
  assert.deepEqual(g.knownAfter(twice, { ...own, handed: 0 }, 0), { version: 1, matches: 3, stake: -1, reserve: 400, likes: likes(), asks: 0, handed: 29 - 29 / 3 }, 'the first match they play themselves counts in full');
  g.knownForget(kept); assert.equal(kept.data.size, 0); assert.deepEqual(g.knownDraft(g.knownRead(kept)), g.PILOT_DRAFT);
});

test('a habit moves the first stake by one button and keeps cash back, from the second match on', () => {
  let less = 0, more = 0, held = 0;
  for (let n = 0; n < 40; n++) for (const kind of ['balanced', 'meeting']) {
    const { s } = position(g, { kind, day: 1 + n % 29, who: n % 4, foe: (n + 1) % 4, n }), cash = s.sides[0].cash, { options, value } = g.atlasStakes(s, null), at = options.indexOf(value);
    for (const known of [null, habits(), habits({ matches: 1, stake: -1, reserve: 900 })]) { assert.equal(g.knownStake(s, known), null); assert.equal(g.knownReserve(s, known), 0); }
    const small = g.knownStake(s, habits({ stake: -0.9 })), large = g.knownStake(s, habits({ stake: 0.9 })), keep = g.knownReserve(s, habits({ reserve: 640 }));
    assert.equal(small, options[at - 1] ?? null); if (small !== null) { less++; assert.equal(g.atlasStakes(s, small).value, small); }
    if (large !== null) { more++; assert.equal(large, options[at + 1]); assert.ok(large <= cash); } else assert.ok(options[at + 1] === undefined || options[at + 1] > cash);
    assert.ok(keep <= 640 && keep <= cash / 2 && keep % 50 === 0); if (keep > 0) held++;
    assert.equal(g.pilotMandate({ s, stake: null, aim: null, known: habits({ reserve: 640 }) }, g.PILOT_DRAFT).keep, keep); assert.equal(g.pilotMandate({ s, stake: null, aim: null, known: habits({ reserve: 640 }) }, { ...g.PILOT_DRAFT, keep: 0 }).keep, 0, 'what the form says counts');
  }
  assert.ok(less > 20 && more > 0 && held > 40, `${less} ${more} ${held}`);
});

test('options that are worth about the same begin with the kind the player likes, and no others change places', () => {
  const row = (rate, t) => ({ rate, move: { t } }), list = [row(100, 'travel'), row(90, 'challenge'), row(86, 'back'), row(60, 'challenge'), row(55, 'back'), row(10, 'work')];
  assert.equal(g.knownOrder(list, null), list); assert.deepEqual(g.knownOrder(list, habits()).map(x => x.rate), [90, 100, 86, 60, 55, 10]);
  assert.deepEqual(g.knownOrder(list, habits({ likes: likes({ regions: 0.9 }) })).map(x => x.rate), [86, 90, 100, 55, 60, 10]); assert.deepEqual(g.knownOrder([], habits()), []);
});

test('the reader counts only what the player did by hand', () => {
  for (const kind of ['balanced', 'meeting']) for (const n of [3, 8]) {
    const { journal } = position(g, { kind, day: 20, who: 1, foe: 2, n }), own = new g.KnownReader(), chronicle = new g.KernelChronicle(own); chronicle.follow(journal());
    const mine = journal().entries.filter(e => e[0] === 'm' && e[2] === 0), sites = mine.filter(e => e[3][0] === 'challenge' || e[3].t === 'challenge').length, said = own.match;
    assert.ok(sites > 0 && said.likes, `${kind} ${n}`); assert.ok(Math.abs(Object.values(said.likes).reduce((a, b) => a + b, 0) - 1) < 1e-9); assert.ok(said.stake >= -1 && said.stake <= 1); assert.ok(said.reserve >= 0 && said.reserve <= g.KNOWN.rich); assert.equal(said.handed, 0);
    const lent = JSON.parse(JSON.stringify(journal())); lent.entries.forEach(e => { if (e[0] === 'm' && e[2] === 0) e[1] = 'copilot'; }); const other = new g.KnownReader(); new g.KernelChronicle(other).follow(lent);
    assert.deepEqual({ ...other.match, handed: 0 }, { stake: null, reserve: null, likes: null, handed: 0 }); assert.ok(other.match.handed >= 15, `${other.match.handed} days handed over`);
  }
});

test('what is known is told in plain words, and the reason gets shorter only for somebody who never asks', () => {
  for (const known of [habits(), habits({ matches: 1 }), habits({ stake: -1, reserve: 850, asks: 0, handed: 6 }), habits({ stake: 1, likes: likes({ regions: 0, trips: 0, sites: 1 }) }), habits({ likes: { sites: 0, trips: 0, goods: 0, regions: 0, wages: 0 } })]) {
    const rows = g.knownRows(known); assert.deepEqual(rows.map(r => r.label), ['Risk', 'Reserve', 'What you like', 'Explanations', 'Handing over']);
    for (const { text } of rows) { assert.match(text, /^[A-Z].*\.$/); assert.doesNotMatch(text, /undefined|NaN|\.\.|  |−/); } assert.ok(g.knownText(known).length < 640, g.knownText(known));
  }
  assert.match(g.knownText(null), /^Nothing yet\./); assert.equal(g.knownBrief(null), false); assert.equal(g.knownBrief(habits()), false); assert.equal(g.knownBrief(habits({ asks: 0.1 })), true); assert.equal(g.knownBrief(habits({ asks: 0, matches: 2 })), false);
  assert.equal(g.knownFirst('Pays $1.5 a day. Then more.'), 'Pays $1.5 a day.'); assert.equal(g.knownFirst('Nothing else'), 'Nothing else');
});
