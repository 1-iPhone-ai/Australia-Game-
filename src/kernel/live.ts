// <imports> written by `npm run imports`: do not edit this block
import { type KernelEvent, kernelRecord, type KernelTables } from './tables';
import { type KernelBoard, kernelNewMatch, type KernelPlot, type KernelRules, type KernelSide, type KernelState } from './state';
import { kernelBackedToday, type KernelDice } from './play';
import { kernelOpen } from './night';
// </imports>
// Between the rulebook and the live match. kernelRead (state.ts) turns the match into the rulebook's numbers; the
// functions here write a move or a night back. Only what changed is written, so everything the rulebook has no number
// for (names, equipment, contracts, the optional systems) stays exactly as it was.

/** An actor or a match as the screen keeps it. */
export type KernelLive = Readonly<Record<string, unknown>>;

const kernelNames = (value: unknown): string[] => (Array.isArray(value) ? value.map(String) : []);

/** The bag after goods came and went: the first ones of a kind leave, new ones go to the end. */
function kernelBag(bag: readonly unknown[], before: readonly number[], after: readonly number[], t: KernelTables, order: readonly number[]): unknown[] {
  const out = [...bag];
  const come: number[] = [];
  for (let g = 0; g < after.length; g++) {
    let change = after[g] - before[g];
    for (; change < 0; change++) { const at = out.indexOf(t.goods[g]); if (at >= 0) out.splice(at, 1); }
    for (; change > 0; change--) come.push(g);
  }
  // In the order they were found, where the move says so.
  for (const g of order) { const at = come.indexOf(g); if (at >= 0) { come.splice(at, 1); out.push(t.goods[g]); } }
  for (const g of come) out.push(t.goods[g]);
  return out;
}

/** The fields of a side that a move or a night changed, in the live match's own form. `gained` = goods in the order they were found. */
export function kernelSidePatch(raw: KernelLive, before: KernelSide, after: KernelSide, t: KernelTables, gained: readonly number[] = []): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const put = (field: string, was: unknown, now: unknown): void => { if (was !== now) out[field] = now; };
  put('money', before.cash, after.cash);
  if (after.region !== before.region) out.currentRegion = t.regions[after.region];
  if (after.visited !== before.visited) {
    const known = kernelNames(raw.visitedRegions);
    out.visitedRegions = [...known, ...t.regions.filter((code, r) => (after.visited & (1 << r)) !== 0 && !known.includes(code))];
  }
  put('level', before.level, after.level);
  put('xp', before.xp, after.xp);
  if (after.stats !== before.stats && after.stats.some((value, i) => value !== before.stats[i])) {
    out.stats = { ...kernelRecord(raw.stats), strength: after.stats[0], charisma: after.stats[1], luck: after.stats[2], intelligence: after.stats[3] };
  }
  if (after.perks !== before.perks) {
    const known = kernelNames(raw.masteryUnlocks);
    out.masteryUnlocks = [...known, ...after.who.masteries.filter(([, bit, name]) => (after.perks & bit) !== 0 && (before.perks & bit) === 0 && !known.includes(name)).map(([, , name]) => name)];
  }
  put('actionsUsedThisTurn', before.used, after.used);
  put('overrideActionsGranted', before.granted, after.granted);
  put('overridesUsedToday', before.bought, after.bought);
  put('overrideFatigue', before.tired, after.tired);
  put('consecutiveWins', before.streak, after.streak);
  put('specialAbilityUses', before.abilityLeft, after.abilityLeft);
  put('usedFreeChallengeThisTurn', before.freeTryUsed, after.freeTryUsed);
  put('tripsToday', before.trips, after.trips);
  put('stipendCooldown', before.fundWait, after.fundWait);
  if (after.goods.some((count, g) => count !== before.goods[g])) out.inventory = kernelBag(Array.isArray(raw.inventory) ? raw.inventory : [], before.goods, after.goods, t, gained);
  const won: string[] = [];
  for (let k = 0; k < after.wins.length; k++) for (let i = before.wins[k]; i < after.wins[k]; i++) won.push(t.sites[k].name);
  if (won.length > 0) {
    const mastery: Record<string, unknown> = { ...kernelRecord(raw.challengeMastery) };
    for (const name of won) mastery[name] = after.wins[t.siteOf[name]];
    out.challengeMastery = mastery;
    out.challengesCompleted = [...kernelNames(raw.challengesCompleted), ...won];
  }
  if (after.closed.some((shut, k) => shut !== before.closed[k] && (shut === 0 || after.wins[k] !== before.wins[k]))) {
    // A season reopens every site; a win closes one more. (A site the other side won stays on that side's list: kernelRead closes it to both.)
    const open = before.closed.some((shut, k) => shut === 1 && after.closed[k] === 0);
    const kept = open ? kernelNames(raw.completedThisSeason).filter(name => t.siteOf[name] !== undefined && after.closed[t.siteOf[name]] === 1) : kernelNames(raw.completedThisSeason);
    out.completedThisSeason = [...kept, ...t.sites.filter((site, k) => after.closed[k] === 1 && won.includes(site.name) && !kept.includes(site.name)).map(site => site.name)];
  }
  if (after.assets !== before.assets) {
    const known = kernelNames(raw.investments);
    out.investments = [...known, ...t.regions.filter((code, r) => ((after.assets ?? 0) & (1 << r)) !== 0 && !known.includes(code))];
  }
  if (after.loans !== before.loans) {
    const known = new Map((Array.isArray(raw.loans) ? raw.loans : []).map(loan => [String(kernelRecord(loan).id ?? ''), kernelRecord(loan)] as const));
    out.loans = after.loans.map(loan => ({ ...(known.get(loan.id) ?? {}), ...loan }));
  }
  return out;
}

const kernelUnitsPatch = (raw: unknown, before: readonly number[], after: readonly number[], t: KernelTables): Record<string, number> | null => {
  if (!after.some((units, g) => units !== before[g])) return null;
  const out = { ...(kernelRecord(raw) as Record<string, number>) };
  for (let g = 0; g < after.length; g++) if (after[g] !== before[g]) { if (after[g] > 0) out[t.goods[g]] = after[g]; else delete out[t.goods[g]]; }
  return out;
};

const KERNEL_SEATS = ['player', 'ai'] as const;

/** An event as the live match keeps it. */
export const kernelLiveEvent = (event: KernelEvent): Record<string, unknown> => ({ ...event.source, remainingDays: event.left });

/** What lies on the map of a match with days in sight or contested regions, in the live match's own form. Undefined when there is neither. */
export function kernelBoardOf(s: KernelState): KernelBoard | undefined {
  const t = s.rules.tables;
  if (!s.rules.contest && s.rules.forecast === 0) return undefined;
  const regions: Record<string, KernelPlot> = {};
  if (s.rules.contest) t.regions.forEach((code, r) => {
    const backed = s.sides.map(side => kernelBackedToday(side, r)), plot: KernelPlot = {
      ...(s.owners[r] >= 0 ? { owner: KERNEL_SEATS[s.owners[r]] } : {}), ...(s.levels[r] > 0 ? { steps: s.levels[r] } : {}),
      ...(s.sides[0].influence[r] !== 0 ? { player: s.sides[0].influence[r] } : {}), ...(s.sides[1].influence[r] !== 0 ? { ai: s.sides[1].influence[r] } : {}),
      ...(backed[0] || backed[1] ? { backed: backed[0] && backed[1] ? 'both' : backed[0] ? 'player' : 'ai' } : {})
    };
    if (Object.keys(plot).length > 0) regions[code] = plot;
  });
  return {
    skies: s.skies.map(sky => ({ weather: t.weathers[sky.weather], event: sky.event ? kernelLiveEvent(sky.event) : null })),
    ...(s.star >= 0 ? { star: t.regions[s.star] } : {}), ...(s.rules.contest ? { regions } : {}),
    ...(s.asked ? { asked: { kind: s.asked.kind, region: t.regions[s.asked.region], ...(s.asked.other >= 0 ? { other: t.regions[s.asked.other] } : {}), day: s.asked.day, seen: s.asked.seen, player: s.sides[0].answer, ai: s.sides[1].answer } } : {})
  };
}
const kernelSameNumbers = (a: readonly number[], b: readonly number[]): boolean => a.length === b.length && a.every((value, i) => value === b[i]);

/** The board a new match begins with: the first days in sight and the first star region are rolled before the first move. */
export function kernelNewBoard(rules: KernelRules, dice: KernelDice): KernelBoard | undefined {
  const s = kernelNewMatch('', '', rules);
  kernelOpen(s, dice);
  return kernelBoardOf(s);
}

/** The fields of the match itself that a move or a night changed. */
export function kernelMatchPatch(raw: KernelLive, before: KernelState, after: KernelState): Record<string, unknown> {
  const t = after.rules.tables, n = t.regions.length, out: Record<string, unknown> = {};
  if (after.day !== before.day) out.day = after.day;
  if (after.season !== before.season) out.season = t.seasons[after.season];
  if (after.weather !== before.weather) out.weather = t.weathers[after.weather];
  if (after.trend !== before.trend) out.marketTrend = after.trend;
  if (after.prices.some((price, g) => price !== before.prices[g])) {
    const prices: Record<string, unknown> = { ...kernelRecord(raw.resourcePrices) };
    after.prices.forEach((price, g) => { prices[t.goods[g]] = price; });
    out.resourcePrices = prices;
  }
  const sold = kernelUnitsPatch(raw.supplyDemand, before.sold, after.sold, t);
  if (sold) out.supplyDemand = sold;
  const bought = kernelUnitsPatch(raw.purchasePressure, before.bought, after.bought, t);
  if (bought) out.purchasePressure = bought;
  if (after.events !== before.events) out.activeEvents = after.events.map(kernelLiveEvent);
  if (after.skies !== before.skies || after.star !== before.star || after.asked !== before.asked || !kernelSameNumbers(after.owners, before.owners) || !kernelSameNumbers(after.levels, before.levels)
    || after.sides.some((side, seat) => side.backed !== before.sides[seat].backed || side.answer !== before.sides[seat].answer) || !kernelSameNumbers(after.sides[0].influence, before.sides[0].influence) || !kernelSameNumbers(after.sides[1].influence, before.sides[1].influence)) out.matchBoard = kernelBoardOf(after);
  if (after.stakes.some((stake, i) => stake !== before.stakes[i])) {
    const deposits: Record<string, unknown> = { ...kernelRecord(raw.regionDeposits) };
    t.regions.forEach((code, r) => {
      if (after.stakes[r] === before.stakes[r] && after.stakes[n + r] === before.stakes[n + r]) return;
      const { player: _mine, ai: _theirs, ...others } = kernelRecord(deposits[code]);
      const now = { ...others, ...(after.stakes[r] > 0 ? { player: after.stakes[r] } : {}), ...(after.stakes[n + r] > 0 ? { ai: after.stakes[n + r] } : {}) };
      if (Object.keys(now).length > 0) deposits[code] = now; else delete deposits[code];
    });
    out.regionDeposits = deposits;
  }
  const [me, rival] = after.sides, [was, wasRival] = before.sides;
  if (me.brokeNights !== was.brokeNights || rival.brokeNights !== wasRival.brokeNights) out.bankruptcyTracker = { ...kernelRecord(raw.bankruptcyTracker), player: me.brokeNights, ai: rival.brokeNights };
  if (me.aheadNights !== was.aheadNights || rival.aheadNights !== wasRival.aheadNights) out.dominanceTracker = { ...kernelRecord(raw.dominanceTracker), player: me.aheadNights, ai: rival.aheadNights };
  return out;
}
