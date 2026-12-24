// One rulebook: the odds, pay, fares and prices are the ones the player always had, and the rival gets exactly the same in the same place.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';
import { CHARACTERS, makers } from './sides.mjs';

const g = await game(), T = g.kernelTables(false), { person, match, settings, bothSeats } = makers(g);
/** Collects differences instead of stopping at the first one. */
function table() {
  let cases = 0; const wrong = [];
  return { is(got, want, what) { cases++; if (!Object.is(got, want) && wrong.length < 8) wrong.push(`${what}: ${got} instead of ${want}`); }, end(t, least) { t.diagnostic(`${cases} cases`); assert.deepEqual(wrong, []); assert.ok(cases >= least, `${cases} cases`); } };
}
const events = left => g.REGIONAL_EVENTS.map(e => ({ ...e, remainingDays: left }));

test('odds: four characters at 32 sites in ten situations, on both seats', t => {
  const list = table(), situations = [
    ...['Sunny', 'Cloudy', 'Rainy', 'Stormy'].map(weather => ({ weather })), ...['Summer', 'Autumn', 'Winter', 'Spring'].map(season => ({ season, weather: 'Rainy' })),
    { activeEvents: events(2) }, { level: 6, tired: 0.03, weather: 'Stormy', season: 'Winter' }
  ];
  for (const name of CHARACTERS) for (const v of situations) for (let k = 0; k < T.sites.length; k++) {
    const site = T.sites[k], code = T.regions[site.region], ch = g.REGIONS[code].challenges.find(x => x.name === site.name);
    const p = person(name, { level: v.level ?? 1, overrideFatigue: v.tired ?? 0, masteryUnlocks: v.level === 6 && name === 'Scientist' ? ['Mastermind'] : [], currentRegion: code });
    const m = match({ weather: v.weather ?? 'Sunny', season: v.season ?? 'Summer', activeEvents: v.activeEvents ?? [] });
    const here = m.activeEvents.reduce((sum, e) => sum + (e.region === code ? e.effect?.challengeBonus?.[ch.type] ?? 0 : 0), 0);
    const want = g.computeChallengeSuccessChanceCore({
      difficulty: ch.difficulty, type: ch.type, stats: g.getActorStats(p), characterName: name, level: p.level, weatherEffect: g.WEATHER_EFFECTS[m.weather].challengeModifier[ch.type] || 0, seasonEffect: g.SEASON_EFFECTS[m.season].challengeModifier[ch.type] || 0,
      eventBonus: here, equipmentBonus: 0, underdogBonus: 0, leaderPenalty: 0, fatiguePenalty: p.overrideFatigue, sabotagePenalty: 0, oddsCeiling: 0.85
    });
    for (const [s, seat] of bothSeats(m, p)) list.is(g.kernelChance(s, seat, k), want, `${name} at ${site.name}, seat ${seat}, ${JSON.stringify(v).slice(0, 50)}`);
  }
  list.end(t, 2 * 1280);
});

test('pay: stakes, runs of wins, repeated sites and perks', t => {
  const list = table();
  for (const name of CHARACTERS) for (const stake of [50, 137, 500, 1850]) for (const streak of [0, 2, 4, 6, 9, 14]) for (const times of [1, 2, 3, 4, 7]) for (const lucky of [false, true]) for (const k of [0, 5, 11, 18, 29]) for (const share of [1, 0.83, 0.51]) {
    const site = T.sites[k];
    list.is(g.rulePrize(stake, site.reward, share, g.KERNEL_TALENTS[name].prize, false, lucky, streak, times), g.computeChallengeRewardCore({ wager: stake, rewardMultiplier: site.reward, characterName: name, leaderPenalty: false, luckyStreak: lucky, consecutiveWins: streak, masteryCount: times, payoutFactor: share }).reward, `${name} ${stake} ${site.name} ${streak} ${times} ${lucky} ${share}`);
  }
  list.end(t, 14400);
});

test('fares: every pair of regions, weather, season, event and perk, on both seats', t => {
  const list = table();
  for (const name of CHARACTERS) for (const masteryUnlocks of [[], ['Globe Trotter'], ['Negotiator'], ['Pathfinder'], ['Fast Travel'], ['Globe Trotter', 'Negotiator', 'Treasure Hunter']]) for (const weather of ['Sunny', 'Rainy', 'Stormy']) for (const season of ['Summer', 'Winter', 'Spring']) for (const activeEvents of [[], events(2)]) for (const from of T.regions) {
    const p = person(name, { currentRegion: from, masteryUnlocks }), m = match({ weather, season, activeEvents });
    for (const [s, seat] of bothSeats(m, p, person('Tourist'))) T.regions.forEach((to, r) => { if (to !== from) list.is(g.kernelFare(s, seat, r), g.v101RivalTravelCost(from, to, p, m, settings), `${name} ${from}-${to}, seat ${seat}, ${masteryUnlocks} ${weather} ${season}`); });
  }
  list.end(t, 2 * 24192);
});

test('sale prices: four characters, 21 goods, eight regions, four seasons, five markets, on both seats', t => {
  const list = table(), markets = [{}, { sold: 7 }, { sold: 40, masteryUnlocks: ['Investment Genius'] }, { activeEvents: events(1) }, { price: 177, sold: 3 }];
  for (const name of CHARACTERS) for (const season of g.KERNEL_SEASONS) for (const v of markets) for (const region of T.regions) {
    const p = person(name, { currentRegion: region, masteryUnlocks: v.masteryUnlocks ?? [] }), resourcePrices = {};
    T.goods.slice(0, T.priced).forEach((good, i) => { resourcePrices[good] = v.price ?? T.basePrice[i] + i * 3; });
    const m = match({ season, activeEvents: v.activeEvents ?? [], resourcePrices, supplyDemand: Object.fromEntries(T.goods.map(x => [x, v.sold ?? 0])) });
    for (const [s, seat] of bothSeats(m, p, person('Tourist'))) for (let good = 0; good < T.priced; good++) {
      const want = g.v99ComputeSellPrice({ resource: T.goods[good], listPrice: resourcePrices[T.goods[good]], region, unitsAlreadySold: v.sold ?? 0, activeEvents: m.activeEvents, season, seller: p, isUnderdog: false, leaderTax: false, approachesEnabled: false, sabotageEnabled: false }).finalPrice;
      list.is(g.kernelUnitSale(s, seat, good, s.sold[good]), want, `${name} sells ${T.goods[good]} in ${region}, seat ${seat}`);
    }
  }
  list.end(t, 2 * 13440);
});

test('purchases and crafted goods, on both seats', t => {
  const list = table();
  for (const name of CHARACTERS) for (const region of T.regions) for (const good of [0, 5, 9, 14, 20]) for (const already of [0, 12, 40]) for (const units of [1, 6]) {
    const p = person(name, { currentRegion: region }), m = match({ resourcePrices: { [T.goods[good]]: 90 + good * 7 }, purchasePressure: already ? { [T.goods[good]]: already } : {}, season: 'Winter' });
    const want = g.v101QuotePurchaseFromState(T.goods[good], units, 'player', region, m, { buyer: p, settings }).unitPrices.join();
    for (const [s, seat] of bothSeats(m, p, person('Tourist'))) list.is(g.kernelPurchase(s, seat, good, units).join(), want, `${name} buys ${T.goods[good]} in ${region}, seat ${seat}`);
  }
  for (const name of CHARACTERS) for (const r of T.recipes) for (const region of T.regions) {
    const p = person(name, { currentRegion: region }), good = T.goods[r.output], m = match();
    const want = g.v99ComputeSellPrice({ resource: good, listPrice: g.v99ResourceReferencePrice(good, {}), region, unitsAlreadySold: 0, activeEvents: [], season: 'Summer', seller: p, isUnderdog: false, leaderTax: false, approachesEnabled: false, sabotageEnabled: false }).finalPrice;
    for (const [s, seat] of bothSeats(m, p, person('Tourist'))) list.is(g.kernelUnitSale(s, seat, r.output, 0), want, `${name} sells ${good} in ${region}, seat ${seat}`);
  }
  list.end(t, 2 * 1664);
});

test("the planner's quick lists say what the rulebook says one by one, whatever was asked before", t => {
  const list = table(), into = new Float64Array(64), all = [], goals = ['money', 'netWorth', 'challenges', 'regions'];
  ['classic', 'balanced', 'contested', 'apart', 'meeting'].forEach((kind, j) => { for (let i = 0; i < 8; i++) {
    const { s } = position(g, { kind, day: 2 + 3 * i, who: (i + j) % 4, foe: (i + j + 1) % 4, n: 700 + 10 * j + i, goal: goals[i % 4] }), half = g.kernelCopy(s);
    for (const seat of [0, 1]) for (let n = 0; n < 5; n++) { const move = g.mindForage(half, seat); if (move) g.kernelExpect(half, seat, move, { v: [0, 0] }); } // on averages: parts of wins, of influence and of actions
    const eased = Object.assign(g.kernelCopy(half), { rules: { ...s.rules, handicap: true } }); all.push(s, half, eased);
  } });
  for (const s of all) for (const seat of [0, 1]) {
    g.kernelChances(s, seat, into); g.mindSurvey(s, seat, g.MIND_STEADY, 0);
    T.sites.forEach((site, k) => {
      if (s.sides[seat].closed[k] > 0.95) return;
      const one = g.kernelChance(s, seat, k), stake = g.mindStake(s, seat, k, one, g.MIND_STEADY); list.is(into[k], one, `the chance at ${site.name}`);
      if (stake > 0) list.is(g.mindChallenge(s, s.sides[seat], k, 0).stake, stake, `the stake at ${site.name}`);
    });
  }
  const say = s => JSON.stringify([0, 1].map(seat => [g.mindForage(s, seat), s.rules.contest ? g.mindEvening(s, seat) : 0])), once = all.map(say);
  assert.deepEqual([...all].reverse().map(say).reverse(), once, 'what is kept between two questions never changes an answer');
  list.end(t, 5000);
});
