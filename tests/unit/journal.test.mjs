// The journal: random matches with every kind of move are played with the match's own dice, written down, packed as JSON
// and played again. They must land on the same state every night. Beside them the match is kept in the form the game
// stores (two people and the match record), and reading that back must give the state it was written from.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { CHARACTERS, generator } from './sides.mjs';

const g = await game(), T = g.kernelTables(false);
const FREE = /retry|over|push|run/; // kept by the journal or worked out again, not in the stored form

/** A random move, legal or not (the rulebook refuses what is not). */
function anyMove(s, seat, rnd, contested, recipe) {
  const me = s.sides[seat], r = rnd(), open = T.sitesIn[me.region].filter(x => !me.closed[x]), bag = me.goods.map((n, good) => [n, good]).filter(([n]) => n > 0);
  if (me.retry && rnd() < 0.4) return { t: 'challenge', site: me.retry.site, stake: me.retry.stake, retry: true };
  if (r < 0.4 && open.length) { const site = open[Math.floor(rnd() * open.length)]; return { t: 'challenge', site, stake: Math.min(g.kernelStakeLimit(s, seat, site), Math.max(50, Math.floor(me.cash * rnd() * 0.5))), ...(rnd() < 0.2 && me.abilityLeft > 0 ? { ability: true } : {}) }; }
  if (r < 0.62) return { t: 'travel', to: Math.floor(rnd() * 8) };
  if (r < 0.72 && bag.length) { const [n, good] = bag[Math.floor(rnd() * bag.length)]; return { t: 'sell', good, units: 1 + Math.floor(rnd() * n) }; }
  if (r < 0.78) return { t: 'buy', good: Math.floor(rnd() * T.priced), units: 1 + Math.floor(rnd() * 3) };
  if (r < 0.84) { // one recipe per match, so that its goods come together
    const missing = T.recipes[recipe].inputs.find(([good, n]) => me.goods[good] < n);
    return missing && !T.crafted[missing[0]] ? { t: 'buy', good: missing[0], units: missing[1] - me.goods[missing[0]] } : { t: 'craft', recipe };
  }
  if (contested && g.kernelAsked(s) && me.answer === undefined && rnd() < 0.5) return { t: 'decide', option: Math.floor(rnd() * 3) };
  if (r < 0.88) return contested ? { t: rnd() < 0.5 ? 'back' : 'invest', region: me.region } : { t: 'stake', region: me.region, amount: 300 };
  if (r < 0.91) return { t: 'extra' };
  return r < 0.94 ? { t: 'work' } : r < 0.96 ? { t: 'borrow' } : { t: 'repay', loan: 0 };
}

/** A match by the rules of `version`: 1130 (V11.3), 1150 (balanced characters, days in sight) or 1200 (contested). */
function playAndCheck(n, version) {
  const wrong = [], kinds = {}, contested = version >= g.CONTESTED_RULES_VERSION; let nights = 0, bytes = 0;
  const rnd = generator(n), registry = new g.GameplayRngRegistry(1000 + n), dice = g.kernelMatchDice(registry), who = [CHARACTERS[n % 4], CHARACTERS[(n >> 2) % 4]];
  const settings = { ...g.DEFAULT_GAME_SETTINGS }, matchTerms = g.v115TermsForNewMatch(version, who[0], who[1]);
  const rules = g.kernelReadRules({ rulesVersion: version, selectedMode: 'ai', matchTerms }, settings);
  const s = g.kernelNewMatch(who[0], who[1], rules, [T.regions[Math.floor(rnd() * 8)], T.regions[Math.floor(rnd() * 8)]]);
  if (matchTerms) s.sides = s.sides.map((side, seat) => ({ ...side, who: g.kernelCharacter(who[seat], matchTerms.talents[seat ? 'ai' : 'player']) }));
  g.kernelOpen(s, dice);
  const start = g.kernelJournal(s, registry), entries = [];
  // the same match as the game stores it, written move by move
  const people = [0, 1].map(seat => {
    const zero = { ...g.kernelNewSide(T, who[seat], T.regions[s.sides[seat].region]), influence: [] };
    const raw = {
      id: seat ? 'ai' : 'player', name: 'x', character: { name: who[seat] }, money: zero.cash, currentRegion: T.regions[zero.region], visitedRegions: [T.regions[zero.region]], level: 1, xp: 0, stats: { strength: 0, charisma: 0, luck: 0, intelligence: 0 }, masteryUnlocks: [],
      inventory: [], challengeMastery: {}, completedThisSeason: [], challengesCompleted: [], loans: [], specialAbilityUses: zero.abilityLeft
    };
    return { ...raw, ...g.kernelSidePatch(raw, { ...zero, xp: -1, stats: [-1, -1, -1, -1] }, s.sides[seat], T, []), money: s.sides[seat].cash };
  });
  let record = {
    day: 1, season: 'Summer', weather: 'Sunny', marketTrend: 'stable', resourcePrices: Object.fromEntries(T.goods.slice(0, T.priced).map((good, i) => [good, T.basePrice[i]])), supplyDemand: {}, activeEvents: [], regionDeposits: {},
    bankruptcyTracker: { player: 0, ai: 0 }, dominanceTracker: { player: 0, ai: 0 }, rulesVersion: version, currentTurn: 'player', selectedMode: 'ai',
    ...(matchTerms ? { matchTerms, matchBoard: g.kernelBoardOf(s) } : {})
  };
  const check = (before, gained, what) => {
    [0, 1].forEach(seat => { people[seat] = { ...people[seat], ...g.kernelSidePatch(people[seat], before.sides[seat], s.sides[seat], T, seat === s.turn ? gained : []), money: s.sides[seat].cash }; });
    record = { ...record, ...g.kernelMatchPatch(record, before, s), currentTurn: s.turn ? 'ai' : 'player' };
    if (contested && rnd() < 0.1) { record = JSON.parse(JSON.stringify(record)); record.matchTerms = g.kernelCleanTerms(record.matchTerms); record.matchBoard = g.kernelCleanBoard(record.matchBoard); } // now and then the match is saved and loaded
    const again = g.kernelRead({ gameState: record, player: people[0], ai: people[1], settings });
    for (const [path, value] of g.kernelDiffer(g.kernelPack(s), g.kernelPack(again))) if (!FREE.test(path)) wrong.push(`${what}: ${path} read back as ${JSON.stringify(value)}`);
  };
  while (!s.over) {
    for (const seat of [0, 1]) {
      s.turn = seat;
      for (let k = 0; k < 12; k++) {
        const move = anyMove(s, seat, rnd, contested, n % T.recipes.length), before = g.kernelCopy(s), out = g.kernelPlay(s, seat, move, dice);
        if (!out.ok) { assert.equal(g.kernelPrint(s), g.kernelPrint(before), `a refused move changes nothing: ${JSON.stringify(move)}`); continue; }
        entries.push(['m', seat ? 'rival' : 'hand', seat, move]); kinds[move.t] = (kinds[move.t] ?? 0) + 1;
        check(before, out.gained ?? [], JSON.stringify(move));
        if (rnd() < 0.03) { // now and then something outside the rulebook pays money and rolls a die
          const mark = g.kernelMark(s, registry); s.sides[0].cash += 137; registry.draw('RandomEvents'); entries.push(...g.kernelOutside(mark, s, registry)); people[0] = { ...people[0], money: s.sides[0].cash };
        }
      }
      const before = g.kernelCopy(s); g.kernelEndTurn(s, seat); entries.push(['e', seat]); check(before, [], 'end of a turn');
    }
    const before = g.kernelCopy(s); g.kernelNight(s, dice); entries.push(g.kernelNightEntry(s)); nights++; check(before, [], `night to day ${s.day}`);
  }
  const journal = JSON.parse(JSON.stringify({ ...start, entries })), pack = g.kernelPack(s); bytes = JSON.stringify(journal).length;
  assert.deepEqual(g.kernelDiffer(pack, g.kernelPack(g.kernelUnpack(pack))), [], 'packing and unpacking changes nothing');
  let seen = 0;
  const end = g.kernelReplay(journal, step => {
    if (step.night) { seen++; if (!step.agrees) { wrong.push(`the replay differs on day ${step.state.day}`); return true; } }
    if (step.outcome && !step.outcome.ok) { wrong.push(`the replay refused ${JSON.stringify(step.entry[3])}: ${step.outcome.why}`); return true; }
  });
  assert.deepEqual(wrong.slice(0, 5), [], `match ${n}`);
  assert.equal(seen, nights); assert.equal(g.kernelPrint(end), g.kernelPrint(s), 'the replay ends in the same state');
  return { kinds, nights, bytes };
}

for (const [version, name] of [[1130, 'matches from before V11.5'], [1150, 'matches with the balanced characters and days in sight'], [1200, 'contested matches of V11.5'], [1160, 'matches since V12.0'], [1210, 'contested matches since V12.0']]) test(`${name} are read back from what the game stores after every move, and replayed to the same state every night`, t => {
  const all = {}, contested = version >= 1200; let nights = 0, bytes = 0; const N = 32;
  for (let n = 0; n < N; n++) { const one = playAndCheck(n, version); nights += one.nights; bytes += one.bytes; for (const [k, v] of Object.entries(one.kinds)) all[k] = (all[k] ?? 0) + v; }
  t.diagnostic(`${N} matches, ${nights} nights, ${Object.entries(all).map(([k, v]) => `${k} ${v}`).join(', ')}, ${(bytes / N / 1000).toFixed(1)} KB per journal`);
  for (const kind of ['challenge', 'travel', 'sell', 'buy', 'craft', 'extra', 'work', 'borrow', 'repay', ...(contested ? ['back', 'invest', 'decide'] : ['stake'])]) assert.ok(all[kind] > 0, `${kind} was played`);
});
