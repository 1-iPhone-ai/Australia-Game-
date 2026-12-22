// The journal, tested without the screen: random matches are played with the match's own dice, written down, packed as
// JSON, played again, and must land on the same state every night. Also: pack → unpack → pack is the identity, and the
// live form (kernelSidePatch, kernelMatchPatch) read back gives the state that was written.
//   node jour1.mjs <matches> [contested]
import { game } from './kb.mjs';
const g = await game(process.env.GAME_BASE);
const [n = '60', contested = ''] = process.argv.slice(2), N = Number(n);
const T = g.kernelTables(false), chars = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];
const live = (s, was, seat) => ({ id: seat ? 'ai' : 'player', name: 'x', character: { name: s.sides[seat].who.name }, money: 0, currentRegion: 'QLD', visitedRegions: ['QLD'], level: 1, xp: 0, stats: { strength: 0, charisma: 0, luck: 0, intelligence: 0 }, masteryUnlocks: [], inventory: [], challengeMastery: {}, completedThisSeason: [], challengesCompleted: [], loans: [], ...was });
let bad = 0, moves = 0, nights = 0, bytes = 0, ms = 0, trips = 0; const kinds = {};
const complain = text => { if (bad++ < 12) console.log('  ✗', text); };
for (let m = 0; m < N; m++) {
  let v = m * 7919 + 77; const rnd = () => { v = (v + 0x6D2B79F5) | 0; let x = Math.imul(v ^ (v >>> 15), 1 | v); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const rules = g.kernelRules({ version: 1110, ...(contested ? { contest: g.CONTEST_AUSTRALIA, forecast: 3 } : {}) });
  const registry = new g.GameplayRngRegistry(1000 + m), dice = g.kernelMatchDice(registry);
  let s = g.kernelNewMatch(chars[m % 4], chars[(m >> 2) % 4], rules, [T.regions[Math.floor(rnd() * 8)], T.regions[Math.floor(rnd() * 8)]]);
  if (contested) g.kernelOpen(s, dice);
  let journal = g.kernelJournal(s, registry); const entries = [];
  // The live match beside it: two actors and the match record, written move by move.
  const actors = [0, 1].map(seat => { const zero = { ...g.kernelNewSide(T, s.sides[seat].who.name, T.regions[s.sides[seat].region]), influence: [] }; const raw = live(s, { money: zero.cash, currentRegion: T.regions[zero.region], visitedRegions: [T.regions[zero.region]], stats: { strength: zero.stats[0], charisma: zero.stats[1], luck: zero.stats[2], intelligence: zero.stats[3] }, specialAbilityUses: zero.abilityLeft }, seat); return { ...raw, ...g.kernelSidePatch(raw, zero, s.sides[seat], T) }; });
  let match = { day: 1, season: 'Summer', weather: 'Sunny', marketTrend: 'stable', resourcePrices: Object.fromEntries(T.goods.slice(0, T.priced).map((good, i) => [good, T.basePrice[i]])), supplyDemand: {}, activeEvents: [], regionDeposits: {}, bankruptcyTracker: { player: 0, ai: 0 }, dominanceTracker: { player: 0, ai: 0 }, rulesVersion: 1110, currentTurn: 'player', selectedMode: 'ai' };
  const settings = { ...g.DEFAULT_GAME_SETTINGS };
  const check = (before, after, gained, what) => {
    [0, 1].forEach(seat => { actors[seat] = { ...actors[seat], ...g.kernelSidePatch(actors[seat], before.sides[seat], after.sides[seat], T, seat === after.turn ? gained : []) }; });
    match = { ...match, ...g.kernelMatchPatch(match, before, after), currentTurn: after.turn ? 'ai' : 'player' };
    if (contested) return;
    const again = g.kernelRead({ gameState: match, player: actors[0], ai: actors[1], settings }, rules); trips++;
    for (const [path, value] of g.kernelDiffer(g.kernelPack(after), g.kernelPack(again))) if (!/retry|over|push|run/.test(path)) complain(`match ${m} ${what}: ${path} read back as ${JSON.stringify(value)}`);
  };
  while (!s.over) {
    for (const seat of [0, 1]) {
      s.turn = seat;
      for (let k = 0; k < 12; k++) {
        const me = s.sides[seat], r = rnd(), open = T.sitesIn[me.region].filter(x => !me.closed[x]), bag = me.goods.map((c, i) => [c, i]).filter(([c]) => c > 0);
        let move = null;
        if (r < 0.4 && open.length) { const site = open[Math.floor(rnd() * open.length)]; move = { t: 'challenge', site, stake: Math.min(g.kernelStakeLimit(s, seat, site), Math.max(50, Math.floor(me.cash * rnd() * 0.5))), ...(rnd() < 0.2 && me.abilityLeft > 0 ? { ability: true } : {}) }; if (me.retry && rnd() < 0.8) move = { t: 'challenge', site: me.retry.site, stake: me.retry.stake, retry: true }; }
        else if (r < 0.62) move = { t: 'travel', to: Math.floor(rnd() * 8) };
        else if (r < 0.72 && bag.length) { const [c, good] = bag[Math.floor(rnd() * bag.length)]; move = { t: 'sell', good, units: 1 + Math.floor(rnd() * c) }; }
        else if (r < 0.78) move = { t: 'buy', good: Math.floor(rnd() * T.priced), units: 1 + Math.floor(rnd() * 3) };
        else if (r < 0.82) move = { t: 'craft', recipe: Math.floor(rnd() * T.recipes.length) };
        else if (r < 0.86) move = contested ? { t: rnd() < 0.5 ? 'back' : 'invest', region: me.region } : { t: 'stake', region: me.region, amount: 300 };
        else if (r < 0.9) move = { t: 'extra' }; else if (r < 0.93) move = { t: 'work' }; else if (r < 0.96) move = { t: 'borrow' }; else move = { t: 'repay', loan: 0 };
        if (!move) continue;
        const before = g.kernelCopy(s), out = g.kernelPlay(s, seat, move, dice);
        if (!out.ok) continue;
        entries.push(['m', seat ? 'rival' : 'hand', seat, move]); moves++; kinds[move.t] = (kinds[move.t] ?? 0) + 1;
        check(before, s, out.gained ?? [], JSON.stringify(move));
        // Now and then something outside the rulebook pays money or rolls a die.
        if (rnd() < 0.03) { const mark = g.kernelMark(s, registry); s.sides[0].cash += 137; registry.draw('RandomEvents'); entries.push(...g.kernelOutside(mark, s, registry)); actors[0] = { ...actors[0], money: s.sides[0].cash }; }
      }
      const before = g.kernelCopy(s); g.kernelEndTurn(s, seat); entries.push(['e', seat]); check(before, s, [], 'end turn');
    }
    const before = g.kernelCopy(s); g.kernelNight(s, dice); entries.push(g.kernelNightEntry(s)); nights++;
    check(before, s, [], `night to ${s.day}`);
  }
  journal = JSON.parse(JSON.stringify({ ...journal, entries })); bytes += JSON.stringify(journal).length;
  const pack = g.kernelPack(s); if (g.kernelDiffer(pack, g.kernelPack(g.kernelUnpack(pack))).length) complain(`match ${m}: pack and unpack differ: ${JSON.stringify(g.kernelDiffer(pack, g.kernelPack(g.kernelUnpack(pack))).slice(0, 3))}`);
  const t0 = performance.now(); let seen = 0;
  const end = g.kernelReplay(journal, step => { if (step.night) { seen++; if (!step.agrees) { complain(`match ${m} night ${step.state.day}: replay ${step.state.sides[0].cash}/${step.state.sides[1].cash}, match ${step.entry[2]}/${step.entry[3]}`); return true; } } if (step.outcome && !step.outcome.ok) { complain(`match ${m}: the replay refused ${JSON.stringify(step.entry[3])}: ${step.outcome.why}`); return true; } });
  ms += performance.now() - t0;
  if (g.kernelPrint(end) !== g.kernelPrint(s)) complain(`match ${m}: the replay ends elsewhere`);
}
console.log(JSON.stringify({ matches: N, contested: Boolean(contested), moves, nights, readBack: trips, wrong: bad, journalBytes: Math.round(bytes / N), replayMs: +(ms / N).toFixed(1), kinds }));
process.exit(bad ? 1 : 0);
