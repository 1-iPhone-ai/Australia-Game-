// Parity tables: the kernel's odds and prices against the functions the live game uses today.
import { boot } from '/home/user/Australia-Game-/tools/live/boot.mjs';
const say = console.log.bind(console);
const t = await boot({ file: '/tmp/claude-0/s/489084604948/scratchpad/kernel/joined.tsx' });
const g = t.g;
const T = g.kernelTables(false);
let n = 0, bad = 0; const show = [];
const eq = (a, b, what) => { n++; if (!Object.is(a, b) && !(a === b)) { bad++; if (show.length < 12) show.push(`${what}: kernel ${a} live ${b}`); } };
const chars = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];
const live = (over = {}) => ({ rulesVersion: 1110, selectedMode: 'ai', day: 5, season: 'Summer', weather: 'Sunny', marketTrend: 'stable', resourcePrices: {}, supplyDemand: {}, activeEvents: [], regionDeposits: {}, bankruptcyTracker: {}, dominanceTracker: {}, ...over });
const person = (c, over = {}) => { const ch = g.CHARACTERS.find(x => x.name === c); return { id: 'player', character: ch, money: 5000, currentRegion: 'QLD', level: 1, xp: 0, stats: { ...ch.startingStats }, inventory: [], loans: [], masteryUnlocks: [], challengeMastery: {}, completedThisSeason: [], challengesCompleted: [], visitedRegions: ['QLD'], consecutiveWins: 0, overrideFatigue: 0, ...over }; };
const settings = { ...g.DEFAULT_SETTINGS ?? {}, totalDays: 30 };
// ---- 1,280 odds: 4 characters x 32 sites x (weather + season + event + level + tired variants), and the pay
const variants = [];
for (const weather of ['Sunny', 'Cloudy', 'Rainy', 'Stormy']) variants.push({ weather });
for (const season of ['Summer', 'Autumn', 'Winter', 'Spring']) variants.push({ season, weather: 'Rainy' });
variants.push({ activeEvents: g.REGIONAL_EVENTS.map(e => ({ ...e, remainingDays: 2 })) }, { level: 6, tired: .03, weather: 'Stormy', season: 'Winter' });
for (const c of chars) for (const v of variants) {
  const p0 = person(c, { level: v.level ?? 1, overrideFatigue: v.tired ?? 0, masteryUnlocks: v.level === 6 && c === 'Scientist' ? ['Mastermind'] : [] });
  const gs = live({ weather: v.weather ?? 'Sunny', season: v.season ?? 'Summer', activeEvents: v.activeEvents ?? [] });
  for (let k = 0; k < T.sites.length; k++) {
    const site = T.sites[k], code = T.regions[site.region], p = { ...p0, currentRegion: code };
    const s = g.kernelRead({ gameState: gs, player: p, ai: person('Businessman', { id: 'ai' }), settings });
    const ch = g.REGIONS[code].challenges.find(x => x.name === site.name);
    const w = g.WEATHER_EFFECTS[gs.weather].challengeModifier[ch.type] || 0, se = g.SEASON_EFFECTS[gs.season].challengeModifier[ch.type] || 0;
    let ev = 0; gs.activeEvents.forEach(e => { if (e.region === code && e.effect?.challengeBonus?.[ch.type]) ev += e.effect.challengeBonus[ch.type]; });
    const old = g.computeChallengeSuccessChanceCore({ difficulty: ch.difficulty, type: ch.type, stats: g.getActorStats(p), characterName: c, level: p.level, weatherEffect: w, seasonEffect: se, eventBonus: ev, equipmentBonus: 0, underdogBonus: 0, leaderPenalty: 0, fatiguePenalty: p.overrideFatigue, sabotagePenalty: 0, oddsCeiling: .85 });
    const now = g.kernelChance(s, 0, k);
    eq(now, old, `odds ${c} ${site.name} ${JSON.stringify(v).slice(0, 60)}`);
  }
}
say('odds', n, 'cases,', bad, 'different'); const odds = n;
// ---- pay: stakes x streaks x times won x perks
for (const c of chars) for (const stake of [50, 137, 500, 1850]) for (const streak of [0, 2, 4, 6, 9, 14]) for (const times of [1, 2, 3, 4, 7]) for (const lucky of [false, true]) for (const k of [0, 5, 11, 18, 29]) for (const factor of [1, .83, .51]) {
  const site = T.sites[k];
  eq(g.rulePrize(stake, site.reward, factor, c === 'Tourist', c === 'Businessman', false, lucky, streak, times), g.computeChallengeRewardCore({ wager: stake, rewardMultiplier: site.reward, characterName: c, leaderPenalty: false, luckyStreak: lucky, consecutiveWins: streak, masteryCount: times, payoutFactor: factor }).reward, `pay ${c} ${stake} ${streak} ${times} ${lucky}`);
}
say('pay', n - odds, 'cases,', bad, 'different so far'); let mark = n;
// ---- fares
for (const c of chars) for (const skills of [[], ['Globe Trotter'], ['Negotiator'], ['Pathfinder'], ['Fast Travel'], ['Globe Trotter', 'Negotiator', 'Treasure Hunter']]) for (const weather of ['Sunny', 'Rainy', 'Stormy']) for (const season of ['Summer', 'Winter', 'Spring']) for (const events of [[], [{ ...g.REGIONAL_EVENTS.find(e => e.id === 'outback_drought'), remainingDays: 2 }]]) for (const from of T.regions) {
  const p = person(c, { currentRegion: from, masteryUnlocks: skills }), gs = live({ weather, season, activeEvents: events });
  const s = g.kernelRead({ gameState: gs, player: p, ai: person('Tourist', { id: 'ai' }), settings });
  T.regions.forEach((to, r) => { if (to !== from) eq(g.kernelFare(s, 0, r), g.v101RivalTravelCost(from, to, p, gs, settings), `fare ${c} ${from}-${to} ${skills} ${weather} ${season}`); });
}
say('fares', n - mark, 'cases,', bad, 'different so far'); mark = n;
// ---- 13,440 sale prices: 4 characters x 21 goods x 8 regions x 4 seasons x 5 kinds
const kinds = [{}, { sold: 7 }, { sold: 40, skills: ['Investment Genius'] }, { events: g.REGIONAL_EVENTS.map(e => ({ ...e, remainingDays: 1 })) }, { list: 177, sold: 3 }];
for (const c of chars) for (const season of g.KERNEL_SEASONS) for (const kind of kinds) for (const region of T.regions) {
  const p = person(c, { currentRegion: region, masteryUnlocks: kind.skills ?? [] });
  const prices = {}; T.goods.slice(0, T.priced).forEach((good, i) => { prices[good] = kind.list ?? T.basePrice[i] + i * 3; });
  const gs = live({ season, activeEvents: kind.events ?? [], resourcePrices: prices, supplyDemand: Object.fromEntries(T.goods.map(x => [x, kind.sold ?? 0])) });
  const s = g.kernelRead({ gameState: gs, player: p, ai: person('Tourist', { id: 'ai' }), settings });
  for (let good = 0; good < T.priced; good++) eq(g.kernelUnitSale(s, 0, good, s.sold[good]), g.v99ComputeSellPrice({ resource: T.goods[good], listPrice: prices[T.goods[good]], region, unitsAlreadySold: kind.sold ?? 0, activeEvents: gs.activeEvents, season, seller: p, isUnderdog: false, leaderTax: false, approachesEnabled: false, sabotageEnabled: false }).finalPrice, `sale ${c} ${T.goods[good]} ${region} ${season}`);
}
say('sale prices', n - mark, 'cases,', bad, 'different so far'); mark = n;
// ---- purchases and crafted goods
for (const c of chars) for (const region of T.regions) for (const good of [0, 5, 9, 14, 20]) for (const already of [0, 12, 40]) for (const units of [1, 6]) {
  const p = person(c, { currentRegion: region }), prices = { [T.goods[good]]: 90 + good * 7 }, gs = live({ resourcePrices: prices, purchasePressure: already ? { [T.goods[good]]: already } : {}, season: 'Winter' });
  const s = g.kernelRead({ gameState: gs, player: p, ai: person('Tourist', { id: 'ai' }), settings });
  eq(g.kernelPurchase(s, 0, good, units).join(), g.v101QuotePurchaseFromState(T.goods[good], units, 'player', region, gs, { buyer: p, settings }).unitPrices.join(), `buy ${c} ${T.goods[good]} ${region}`);
}
for (const c of chars) for (const r of T.recipes) for (const region of T.regions) {
  const p = person(c, { currentRegion: region }), gs = live(), name = T.goods[r.output];
  const s = g.kernelRead({ gameState: gs, player: p, ai: person('Tourist', { id: 'ai' }), settings });
  eq(g.kernelUnitSale(s, 0, r.output, 0), g.v99ComputeSellPrice({ resource: name, listPrice: g.v99ResourceReferencePrice(name, {}), region, unitsAlreadySold: 0, activeEvents: [], season: 'Summer', seller: p, isUnderdog: false, leaderTax: false, approachesEnabled: false, sabotageEnabled: false }).finalPrice, `crafted ${c} ${name} ${region}`);
}
say('purchases and crafted goods', n - mark, 'cases,', bad, 'different so far');
show.forEach(x => say('  ', x));
say(n, 'cases in all,', bad, 'different; sites', T.sites.length, 'goods', T.goods.length, 'recipes', T.recipes.length);
await t.unmount?.();
process.exit(bad ? 1 : 0);
