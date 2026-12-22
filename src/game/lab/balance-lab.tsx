// <imports> written by `npm run imports`: do not edit this block
import React, { useState } from 'react';
import {
  BASE_MARKET_RESOURCES, LOAN_AMOUNT, LOAN_INTEREST_RATE, MAX_ACTIVE_LOANS, MAX_INVENTORY, OVERRIDE_DAILY_CAP, PRESET_REGIONAL_CONTRACTS,
  REGIONAL_INVESTMENTS, REGIONAL_RESOURCES, REGIONS, SABOTAGE_ACTIONS,
} from '../data/regions-challenges-goods';
import {
  type ActionExecutionContext, advanceActiveRegionalContractsDay, applySimpleLoanTick, calculateActionPointOverrideCost, calculateInventoryMarketValue,
  canonicalStateFromLiveRuntime, computeChallengeRewardCore, computeChallengeSuccessChanceCore, computeDailyMarketUpdate, computeTravelCostCore,
  deliverContractObjectives, type GameAction, getActionPointCost, getResourceMarketPrice, getSabotageSellMultiplier, isTravelBlocked, mulberry32Next,
  reduceGameAction, simpleLoanRepaymentAmount,
} from '../data/types';
import { DEFAULT_GAME_SETTINGS } from '../data/default-settings';
import { globalRngRegistry } from '../core/helpers';
import { calculateActorOutstandingDebt, calculateNetWorth, getActorScaledInvestmentReturn } from '../rules/economy-and-teams';
import { contractAcceptBlocker } from '../assistants/guardian';
import { getRegionControlSnapshot, getRequiredDepositToControl, REGION_MIN_CONTROL_STAKE } from '../assistants/command-center';
import { type ContextualActionCandidate, type ContextualActionSet } from '../screens/play-experience';
import { type V9Cohesion } from '../advice/cohesion';
import { balChallengeOdds, balChallengeReward, balLiveAfterChallenge, balLiveBestBuy, balLiveBuy, balLiveEndOfDay, balLiveSaleQuote, balLiveSell, balLiveSetup } from '../rules/pay-and-challenge-balance';
// </imports>
// ============================================================================
// SECTION 20M: V9.1 STRATEGIC DEPTH & BALANCE — diagnostics, policy simulation, ROI (LAB / tests only)
// ============================================================================
// Read-only diagnostics over the EXISTING mechanics. Nothing here is canonical state and nothing here
// runs during normal play: balance simulations are invoked from LAB and self-tests only.
// The simulator does not re-implement the game: every action is executed by the canonical reducer
// (reduceGameAction) and every outcome uses the canonical formulas (computeChallengeSuccessChanceCore,
// computeChallengeRewardCore, computeTravelCostCore, calculateActionPointOverrideCost, applySimpleLoanTick,
// getActorScaledInvestmentReturn, computeDailyMarketUpdate, calculateNetWorth, getRegionControlSnapshot).

export type BalanceWinMetric = 'money' | 'net_worth' | 'regions';
export type BalanceCategory = 'income' | 'challenge' | 'travel' | 'market' | 'region' | 'investment' | 'loan' | 'override' | 'contract' | 'sabotage' | 'end';
export type BalancePolicyId =
  | 'balanced' | 'expert' | 'casual' | 'challenge_first' | 'never_challenge' | 'cash_hoard' | 'region_rush'
  | 'market_only' | 'always_borrow' | 'investment_heavy' | 'always_sabotage' | 'contract_first' | 'late_loan' | 'loan_leverage';

export interface BalanceFeatures { investments: boolean; contracts: boolean; sabotage: boolean; overrides: boolean }
export interface BalanceSimConfig {
  seed: number; days: number; apPerDay: number; winCondition: BalanceWinMetric; startingMoney: number;
  features: BalanceFeatures; label?: string;
  /** Optional starting handicap/advantage for snowball & comeback fixtures (cash added to subject). */
  subjectCashDelta?: number;
  /** V10.1 (SECTION 20BB): 'v100' / 'v101' = the lab plays the LIVE game's economy under that rules stamp (levels, seasons, the Sell Market's own sale price, bulk purchases, pay curve); absent = the lab as shipped. */
  liveEconomy?: 'v100' | 'v101';
  /** V10.1 (SECTION 20BB): the V10.1 challenge rules (odds ceiling, pay curve, fatigue) on the lab as shipped (no levels, no market model); liveEconomy already includes its stamp's rules. */
  rulesStamp?: 'v100' | 'v101';
  /** V10.1 (SECTION 20BB): with liveEconomy, the character both actors play ('Tourist', else the neutral 'Balanced'). */
  character?: string;
}

type BalanceExec =
  | { kind: 'work' } | { kind: 'challenge'; name: string; difficulty: number; type: string; reward: number; wager: number }
  | { kind: 'travel'; to: string; cost: number } | { kind: 'sell'; item: string } | { kind: 'buy'; item: string; quantity?: number }
  | { kind: 'deposit'; region: string; amount: number } | { kind: 'invest'; region: string } | { kind: 'loan' } | { kind: 'repay' }
  | { kind: 'override' } | { kind: 'accept_contract'; id: string } | { kind: 'deliver_contract'; id: string }
  | { kind: 'sabotage'; target: string; sabotageId: string; cost: number; duration: number } | { kind: 'end' };

export interface BalanceOption {
  id: string; category: BalanceCategory; label: string; apCost: number; cashCost: number;
  /** Expected contribution to the ACTIVE win metric by match end (money units; regions valued at the region price). */
  value: number; immediateCash: number; risk: number; reversible: boolean; legal: boolean; reason: string | null; exec: BalanceExec;
  /** Value components (travel: resource / positional challenge pull / region pull). */
  parts?: Record<string, number>;
}

/** Read-only per-actor snapshot (diagnostics, never saved). */
export interface StrategicBalanceSnapshot {
  day: number; actorId: string; cash: number; netWorth: number; debt: number; liquidity: number; incomePotential: number;
  apRemaining: number; regionsControlled: number; regionalInvestment: number; inventoryValue: number; activeContracts: number;
  strategicOptions: number; viableActions: number; dominantActionGap: number; winProgress: number; rivalWinProgress: number;
  riskExposure: number; recoveryCapacity: number;
}

/** How interesting a decision state is. */
export interface DecisionQualityProfile {
  legalActionCount: number; strategicallyRelevantActionCount: number; viableActionCount: number; clearlyDominantActionCount: number;
  meaningfullyDifferentAlternatives: number; actionCategoryDiversity: number; opportunityCostStrength: number;
  dominantActionGap: number; fakeChoice: boolean; bestCategory: BalanceCategory | null;
}

export interface SnowballProfile { samples: number; earlyLeaderWins: number; persistence: number; avgEarlyLeadPct: number; avgFinalLeadPct: number }
export interface RecoveryProfile { legalActions: number; incomeOptions: number; liquidAssets: number; loanAccess: boolean; regionalOpenings: number; strategicAlternatives: number; deficitPct: number; daysLeft: number; recoverable: 'likely' | 'possible' | 'unlikely' | 'effectively_lost' }

export interface BalActor {
  id: string; name: string; kind: 'human' | 'ai'; teamId: string; money: number; inventory: string[]; currentRegion: string; visitedRegions: string[];
  loans: any[]; investments: string[]; level: number; xp: number; stats: { strength: number; charisma: number; luck: number; intelligence: number };
  character: { name: string }; completedThisSeason: string[]; consecutiveWins: number; actionsUsedThisTurn: number; overridesUsedToday: number;
  overrideActionsGranted: number; debuffs: Array<{ type: string; remainingDays: number }>; masteryUnlocks: string[]; equipment: string[];
  /** V10.1 (SECTION 20BB): set only when the lab plays the live economy (liveEconomy): the rules stamp, challenge fatigue and repeat-win counts. */
  rules?: 'v100' | 'v101'; live?: boolean; fatigue?: number; mastery?: Record<string, number>;
}

export interface BalanceWorld {
  config: BalanceSimConfig; day: number; prices: Record<string, number>; trend: string; actors: Record<string, BalActor>;
  deposits: Record<string, Record<string, number>>; contracts: Record<string, any>; rng: number;
  /** V10.1 (SECTION 20BB): units sold into / bought from the market, with the live economy (liveEconomy). */
  supply?: Record<string, number>; pressure?: Record<string, number>;
  log: Array<{ day: number; actorId: string; category: BalanceCategory; label: string; value: number; apSpent: number; cashDelta: number }>;
  decisions: DecisionQualityProfile[]; snapshots: StrategicBalanceSnapshot[]; leaderByDay: Array<string | null>; predictedVsActual: Array<{ kind: string; predicted: number; actual: number }>;
}

const BAL_REGIONS = Object.keys(REGIONS).sort();
export const BAL_DEFAULT_FEATURES: BalanceFeatures = { investments: false, contracts: false, sabotage: false, overrides: true };

export function createBalanceSimConfig(o: Partial<BalanceSimConfig> = {}): BalanceSimConfig {
  return { seed: 1, days: 30, apPerDay: 3, winCondition: 'money', startingMoney: 1000, features: { ...BAL_DEFAULT_FEATURES, ...(o.features || {}) }, ...o, ...(o.features ? { features: { ...BAL_DEFAULT_FEATURES, ...o.features } } : {}) };
}

function balNext(w: BalanceWorld): number { const r = mulberry32Next(w.rng >>> 0); w.rng = r.nextState; return r.value; }

function balSettings(cfg: BalanceSimConfig): any {
  return { ...DEFAULT_GAME_SETTINGS, totalDays: cfg.days, playerActionsPerDay: cfg.apPerDay, aiActionsPerDay: cfg.apPerDay, winCondition: cfg.winCondition, actionLimitsEnabled: true, allowActionOverride: cfg.features.overrides, investmentsEnabled: cfg.features.investments, sabotageEnabled: cfg.features.sabotage, regionalContractsEnabled: cfg.features.contracts };
}

function balNewActor(id: string, name: string, kind: 'human' | 'ai', money: number, region: string): BalActor {
  return { id, name, kind, teamId: kind === 'human' ? 'team_player' : 'team_opponent', money, inventory: [], currentRegion: region, visitedRegions: [region], loans: [], investments: [], level: 1, xp: 0, stats: { strength: 3, charisma: 3, luck: 3, intelligence: 3 }, character: { name: 'Balanced' }, completedThisSeason: [], consecutiveWins: 0, actionsUsedThisTurn: 0, overridesUsedToday: 0, overrideActionsGranted: 0, debuffs: [], masteryUnlocks: [], equipment: [] };
}

export function createBalanceWorld(cfg: BalanceSimConfig): BalanceWorld {
  const prices: Record<string, number> = {};
  BASE_MARKET_RESOURCES.forEach(r => { prices[r] = getResourceMarketPrice(r); });
  const contracts: Record<string, any> = {};
  if (cfg.features.contracts) PRESET_REGIONAL_CONTRACTS.forEach(c => { contracts[c.id] = JSON.parse(JSON.stringify(c)); });
  const w: BalanceWorld = { config: cfg, day: 1, prices, trend: 'stable', actors: {}, deposits: {}, contracts, rng: (cfg.seed * 2654435761) >>> 0, log: [], decisions: [], snapshots: [], leaderByDay: [], predictedVsActual: [] };
  // Deterministic, seed-varied starting regions (both actors start in different regions like live matches do).
  const a = BAL_REGIONS[Math.floor(balNext(w) * BAL_REGIONS.length)];
  let b = BAL_REGIONS[Math.floor(balNext(w) * BAL_REGIONS.length)];
  if (b === a) b = BAL_REGIONS[(BAL_REGIONS.indexOf(a) + 3) % BAL_REGIONS.length];
  w.actors.player = balNewActor('player', 'Subject', 'human', cfg.startingMoney + (cfg.subjectCashDelta || 0), a);
  w.actors.ai = balNewActor('ai', 'Rival', 'ai', cfg.startingMoney, b);
  Object.values(w.actors).forEach(actor => balLiveSetup(w, actor)); // V10.1 (SECTION 20BB): no-op unless the config plays the live economy
  return w;
}

const balRival = (id: string) => (id === 'player' ? 'ai' : 'player');
const balDaysLeft = (w: BalanceWorld) => Math.max(0, w.config.days - w.day);
function balApLeft(w: BalanceWorld, a: BalActor): number { return Math.max(0, w.config.apPerDay + a.overrideActionsGranted - a.actionsUsedThisTurn); }
function balControllerOf(w: BalanceWorld, region: string): string | null { return getRegionControlSnapshot(w.deposits[region] || {}).controllerId; }
export function balRegionsControlled(w: BalanceWorld, id: string): number { return BAL_REGIONS.filter(r => balControllerOf(w, r) === id).length; }
function balNetWorth(w: BalanceWorld, a: BalActor): number { return calculateNetWorth(a, w.prices); }

/** The active win metric for an actor (canonical definitions: cash net of debt / net worth / regions). */
export function balanceMetricValue(w: BalanceWorld, id: string): number {
  const a = w.actors[id];
  if (w.config.winCondition === 'regions') return balRegionsControlled(w, id);
  if (w.config.winCondition === 'net_worth') return balNetWorth(w, a);
  return Math.max(0, a.money - calculateActorOutstandingDebt(a));
}

function balChallengeChance(a: BalActor, c: { difficulty: number; type: string }): number {
  if (a.rules) return balChallengeOdds(a, c); // V10.1 (SECTION 20BB): the live economy (ceiling and fatigue under V10.1)
  return computeChallengeSuccessChanceCore({ difficulty: c.difficulty, type: c.type, stats: a.stats, characterName: a.character.name, level: a.level });
}
function balChallengeWager(a: BalActor): number { return Math.max(0, Math.min(500, Math.floor(a.money))); }
function balAvgRegionPrice(w: BalanceWorld, region: string): number {
  const res = (REGIONAL_RESOURCES[region] || []).filter(r => w.prices[r] !== undefined);
  return res.length ? res.reduce((s, r) => s + w.prices[r], 0) / res.length : 0;
}
function balBestChallengeEv(w: BalanceWorld, a: BalActor, region: string): number {
  const wager = balChallengeWager(a);
  return Math.max(0, ...((REGIONS[region]?.challenges || []) as any[]).filter(c => !a.completedThisSeason.includes(c.name)).map(c => {
    const p = balChallengeChance(a, c); const r = a.rules ? balChallengeReward(a, c, wager) : computeChallengeRewardCore({ wager, rewardMultiplier: c.reward, characterName: a.character.name, consecutiveWins: a.consecutiveWins, masteryCount: 1 }).reward;
    return p * r - (1 - p) * wager;
  }));
}
/** $ value of one region toward a regions win (what it costs the rival to take it back, bounded). */
function balRegionUnitValue(w: BalanceWorld): number { return w.config.winCondition === 'regions' ? 2500 : 0; }

/** Every option the canonical rules allow this actor right now, with a strategic value estimate. */
export function enumerateBalanceOptions(w: BalanceWorld, id: string): BalanceOption[] {
  const a = w.actors[id];
  const cfg = w.config; const settings = balSettings(cfg);
  const ap = balApLeft(w, a); const days = balDaysLeft(w) + 1;
  const metric = cfg.winCondition;
  const out: BalanceOption[] = [];
  const push = (o: Omit<BalanceOption, 'legal' | 'reason'> & { legal?: boolean; reason?: string | null }) => out.push({ legal: true, reason: null, ...o });
  const needAp = (n: number) => (ap >= n ? null : 'No actions left');
  // Under a regions victory cash is instrumental (it funds deposits and travel), so it keeps most of its value.
  const cashW = metric === 'regions' ? 0.6 : 1;
  // Income
  push({ id: 'work', category: 'income', label: 'Work for wages', apCost: 1, cashCost: 0, value: 50 * cashW, immediateCash: 50, risk: 0, reversible: true, exec: { kind: 'work' }, legal: ap >= 1, reason: needAp(1) });
  // Challenges in the current region (retry allowed until won; once per match on success)
  ((REGIONS[a.currentRegion]?.challenges || []) as any[]).filter(c => !a.completedThisSeason.includes(c.name)).forEach(c => {
    const wager = balChallengeWager(a); const p = balChallengeChance(a, c);
    const r = a.rules ? balChallengeReward(a, c, wager) : computeChallengeRewardCore({ wager, rewardMultiplier: c.reward, characterName: a.character.name, consecutiveWins: a.consecutiveWins, masteryCount: 1 }).reward;
    const ev = p * r - (1 - p) * wager;
    push({ id: `ch_${c.name}`, category: 'challenge', label: `Challenge: ${c.name} ($${wager})`, apCost: 1, cashCost: wager, value: ev * cashW, immediateCash: ev, risk: wager > 0 ? Math.sqrt(p * (1 - p)) * (r + wager) : 0, reversible: false, exec: { kind: 'challenge', name: c.name, difficulty: c.difficulty, type: c.type, reward: c.reward, wager }, legal: ap >= 1 && wager > 0, reason: needAp(1) || (wager > 0 ? null : 'No cash to wager') });
  });
  // Travel (collects one regional resource on arrival; positions for challenges / regions / contracts)
  BAL_REGIONS.filter(r => r !== a.currentRegion).forEach(r => {
    const cost = computeTravelCostCore({ from: a.currentRegion, to: r });
    const resource = a.inventory.length < MAX_INVENTORY ? balAvgRegionPrice(w, r) : 0;
    const positional = Math.min(days - 1, 2) > 0 ? balBestChallengeEv(w, a, r) * 0.6 : 0;
    const regionPull = metric === 'regions' && balControllerOf(w, r) !== id ? balRegionUnitValue(w) * 0.25 : 0;
    const blocked = isTravelBlocked(a.debuffs);
    push({ id: `tr_${r}`, category: 'travel', label: `Travel to ${r} ($${cost})`, apCost: 1, cashCost: cost, parts: { resource, positional, regionPull }, value: resource + positional + regionPull - cost, immediateCash: resource - cost, risk: 0, reversible: true, exec: { kind: 'travel', to: r, cost }, legal: ap >= 1 && a.money >= cost && !blocked, reason: needAp(1) || (blocked ? 'Travel blocked (sabotage)' : a.money >= cost ? null : 'Cannot afford travel') });
  });
  // Market (0 AP): sell held goods; buy goods trading well below base (mean reversion)
  // V10.1 (SECTION 20BB): the live economy sells the whole stack at the Sell Market's own price (region, season, oversupply) and buys the quantity that earns the most (any number of units, one action).
  if (a.live) {
    Array.from(new Set(a.inventory)).sort().forEach(item => {
      const units = a.inventory.filter(x => x === item).length; const sale = balLiveSaleQuote(w, a, item, units);
      push({ id: `sell_${item}`, category: 'market', label: `Sell ${units} ${item} ($${sale.total})`, apCost: 0, cashCost: 0, value: metric === 'money' ? sale.total : 0, immediateCash: sale.total, risk: 0, reversible: false, exec: { kind: 'sell', item } });
    });
    const best = balLiveBestBuy(w, a);
    if (best) push({ id: `buy_${best.resource}`, category: 'market', label: `Buy ${best.quantity} ${best.resource} ($${best.buyTotal}) to resell for $${best.saleTotal}`, apCost: 1, cashCost: best.buyTotal, value: best.profit, immediateCash: best.profit, risk: best.buyTotal * 0.05, reversible: true, exec: { kind: 'buy', item: best.resource, quantity: best.quantity }, legal: ap >= 1 && a.money >= best.buyTotal && a.inventory.length < MAX_INVENTORY, reason: needAp(1) });
  }
  if (!a.live) Array.from(new Set(a.inventory)).sort().forEach(item => {
    const price = Math.floor((w.prices[item] ?? getResourceMarketPrice(item)) * getSabotageSellMultiplier(a.debuffs));
    const base = getResourceMarketPrice(item);
    const holdGain = Math.max(0, (base - price) * (1 - Math.pow(0.88, Math.min(days, 5))));
    push({ id: `sell_${item}`, category: 'market', label: `Sell ${item} ($${price})`, apCost: 0, cashCost: 0, value: metric === 'money' ? price - holdGain : -holdGain, immediateCash: price, risk: 0, reversible: false, exec: { kind: 'sell', item } });
  });
  // Canonical Resource Market purchase: always at the BASE price (plus tariff), and it uses an action. Buying is
  // for crafting/contracts; the daily price only matters when selling (no buy-low/sell-high loop exists).
  if (!a.live) BASE_MARKET_RESOURCES.filter(r => w.prices[r] !== undefined && w.prices[r] > getResourceMarketPrice(r) * 1.12).sort().slice(0, 3).forEach(item => {
    const base = getResourceMarketPrice(item); const premium = Math.floor(w.prices[item] - base);
    push({ id: `buy_${item}`, category: 'market', label: `Buy ${item} ($${base}) to resell at $${Math.floor(w.prices[item])}`, apCost: 1, cashCost: base, value: premium, immediateCash: premium, risk: base * 0.1, reversible: true, exec: { kind: 'buy', item }, legal: ap >= 1 && a.money >= base && a.inventory.length < MAX_INVENTORY, reason: needAp(1) || (a.money >= base ? null : 'Cannot afford') });
  });
  // Region control (canonical: highest deposit controls; must be in the region)
  {
    const r = a.currentRegion; const snap = getRegionControlSnapshot(w.deposits[r] || {});
    const mine = snap.controllerId === id;
    // Canonical requirement (getRequiredDepositToControl); reinforcing adds half the rival's stake as a buffer.
    const need = mine ? Math.max(1, Math.floor((snap.entries.find(e => e.playerId !== id)?.amount || 0) * 0.5)) : getRequiredDepositToControl(w.deposits, r, id);
    const contested = snap.entries.some(e => e.playerId !== id);
    const unit = metric === 'regions' ? balRegionUnitValue(w) : 0;
    push({ id: `dep_${r}`, category: 'region', label: mine ? `Reinforce ${r} (+$${need})` : `Take control of ${r} ($${need})`, apCost: 1, cashCost: need, value: (mine ? (contested ? unit * 0.3 : 0) : unit) - need * cashW, immediateCash: -need, risk: contested ? need * 0.5 : 0, reversible: false, exec: { kind: 'deposit', region: r, amount: need }, legal: ap >= 1 && a.money >= need, reason: needAp(1) || (a.money >= need ? null : 'Cannot afford deposit') });
  }
  // Investments (optional feature; canonical price/income; counted at cost in net worth)
  if (cfg.features.investments) {
    const inv = REGIONAL_INVESTMENTS[a.currentRegion];
    if (inv && !a.investments.includes(a.currentRegion)) {
      const income = getActorScaledInvestmentReturn(inv.dailyIncome, a, w.day) * Math.max(0, days - 1);
      push({ id: `inv_${a.currentRegion}`, category: 'investment', label: `Invest in ${inv.name} ($${inv.cost})`, apCost: 1, cashCost: inv.cost, value: metric === 'net_worth' ? income : income - inv.cost, immediateCash: -inv.cost, risk: inv.cost * 0.1, reversible: false, exec: { kind: 'invest', region: a.currentRegion }, legal: ap >= 1 && a.money >= inv.cost, reason: needAp(1) || (a.money >= inv.cost ? null : 'Cannot afford') });
    }
  }
  // Loans (0 AP): liquidity now for interest until repaid
  if (a.loans.length < MAX_ACTIVE_LOANS) push({ id: 'loan', category: 'loan', label: `Emergency loan (+$${LOAN_AMOUNT})`, apCost: 0, cashCost: 0, value: -Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE) * Math.max(0, days - 1), immediateCash: LOAN_AMOUNT, risk: LOAN_AMOUNT * 0.5, reversible: true, exec: { kind: 'loan' } });
  const repay = [...a.loans].sort((x, y) => x.amount - y.amount)[0];
  if (repay) { const owed = simpleLoanRepaymentAmount(repay); push({ id: 'repay', category: 'loan', label: `Repay loan ($${owed})`, apCost: 0, cashCost: owed, value: Math.floor(Math.min(repay.amount, LOAN_AMOUNT) * LOAN_INTEREST_RATE) * Math.max(0, days - 1) - (owed - Math.ceil(repay.amount)), immediateCash: -owed, risk: 0, reversible: false, exec: { kind: 'repay' }, legal: a.money >= owed, reason: a.money >= owed ? null : 'Cannot afford repayment' }); }
  // Override (canonical escalating price; only when AP is exhausted)
  if (cfg.features.overrides && ap === 0 && a.overridesUsedToday < (settings.maxDailyOverrides || OVERRIDE_DAILY_CAP)) {
    const cost = calculateActionPointOverrideCost({ ...a, netWorth: balNetWorth(w, a) }, settings, a.overridesUsedToday);
    push({ id: 'override', category: 'override', label: `Buy an extra action ($${cost})`, apCost: 0, cashCost: cost, value: -cost, immediateCash: -cost, risk: 0, reversible: false, exec: { kind: 'override' }, legal: a.money >= cost, reason: a.money >= cost ? null : 'Cannot afford override' });
  }
  // Contracts (optional feature; accept gates + deliverables are the canonical ones)
  if (cfg.features.contracts) {
    Object.values(w.contracts).forEach((c: any) => {
      if (c.status === 'available') {
        const blocker = contractAcceptBlocker(c, a, {}, balSettings(cfg));
        const eff = estimateContractEffectiveValue(c, a, w);
        push({ id: `acc_${c.id}`, category: 'contract', label: `Accept ${c.title}`, apCost: getActionPointCost('contract_accept', settings, false), cashCost: 0, value: eff.expectedValue * 0.5, immediateCash: 0, risk: eff.failureRisk * (c.rewards?.money || 0), reversible: true, exec: { kind: 'accept_contract', id: c.id }, legal: !blocker, reason: blocker });
      } else if (c.status === 'active' && c.assignedActorId === id) {
        // Sourcing: a named deliverable can be bought in one purchase (quantity) at the base price.
        (c.objectives || []).filter((o: any) => !o.completed && o.type === 'deliver_resource' && o.targetItem).forEach((o: any) => {
          const have = a.inventory.filter(x => x === o.targetItem).length;
          const qty = Math.max(0, Math.min(MAX_INVENTORY - a.inventory.length, Number(o.targetValue) - Number(o.currentProgress || 0) - have));
          const unit = getResourceMarketPrice(o.targetItem);
          if (qty > 0) push({ id: `src_${c.id}`, category: 'contract', label: `Buy ${qty} ${o.targetItem} for ${c.title}`, apCost: 1, cashCost: unit * qty, value: (c.rewards?.money || 0) * 0.2 - unit * qty * 0.1, immediateCash: -unit * qty, risk: 0, reversible: true, exec: { kind: 'buy', item: o.targetItem, quantity: qty }, legal: ap >= 1 && a.money >= unit * qty, reason: needAp(1) || (a.money >= unit * qty ? null : 'Cannot afford the deliverables') });
        });
        const probe = deliverContractObjectives(JSON.parse(JSON.stringify(c)), JSON.parse(JSON.stringify(a)), {});
        push({ id: `del_${c.id}`, category: 'contract', label: `Deliver ${c.title}`, apCost: 1, cashCost: 0, value: probe.changed ? (c.rewards?.money || 0) * 0.25 : 0, immediateCash: 0, risk: 0, reversible: false, exec: { kind: 'deliver_contract', id: c.id }, legal: ap >= 1 && probe.changed, reason: needAp(1) || (probe.changed ? null : probe.notes[0] || 'Nothing to deliver') });
      }
    });
  }
  // Sabotage (optional feature; canonical costs; damage = rival's expected lost value)
  if (cfg.features.sabotage) {
    const rival = w.actors[balRival(id)];
    SABOTAGE_ACTIONS.forEach((s: any) => {
      const dmg = /customs_hold|border_lockdown/.test(s.id) ? balBestChallengeEv(w, rival, rival.currentRegion) * 0.5 * s.duration + 150 * s.duration
        : /rumors|market_panic/.test(s.id) ? rival.inventory.reduce((t, r) => t + (w.prices[r] || 0), 0) * (s.id === 'rumors' ? 0.2 : 0.35) * 0.5
        : 100 * s.duration;
      push({ id: `sab_${s.id}`, category: 'sabotage', label: `Sabotage: ${s.name} ($${s.cost})`, apCost: 1, cashCost: s.cost, value: dmg - s.cost, immediateCash: -s.cost, risk: s.cost * 0.3, reversible: false, exec: { kind: 'sabotage', target: rival.id, sabotageId: s.id, cost: s.cost, duration: s.duration }, legal: ap >= 1 && a.money >= s.cost, reason: needAp(1) || (a.money >= s.cost ? null : 'Cannot afford') });
    });
  }
  out.push({ id: 'end', category: 'end', label: 'End turn', apCost: 0, cashCost: 0, value: 0, immediateCash: 0, risk: 0, reversible: true, legal: true, reason: null, exec: { kind: 'end' } });
  return out;
}

/** Contract economics: total effective cost, not the headline reward (Part 19). */
export function estimateContractEffectiveValue(c: any, a: { currentRegion: string } | null, w: BalanceWorld | null): { reward: number; requiredCapitalLocked: number; deliverableCost: number; travelCost: number; apEstimate: number; turns: number; failureRisk: number; expectedValue: number } {
  const reward = Number(c?.rewards?.money || 0);
  const req = c?.requirements || {};
  let deliverableCost = 0; let apEstimate = 1; let travelCost = 0;
  (c?.objectives || []).forEach((o: any) => {
    if (o.type === 'deliver_resource') {
      const price = o.targetItem ? (w?.prices[o.targetItem] ?? getResourceMarketPrice(o.targetItem)) : 120;
      deliverableCost += price * Number(o.targetValue || 0);
      apEstimate += Math.ceil(Number(o.targetValue || 0) / Math.max(1, MAX_INVENTORY)) + 1;
    } else if (o.type === 'invest_capital') { deliverableCost += Number(o.targetValue || 0); apEstimate += 1; }
    else if (o.type === 'maintain_presence') { apEstimate += 0; }
    else if (o.type === 'build_infrastructure') { deliverableCost += 50000; apEstimate += 3; }
    if (a && o.targetRegion && a.currentRegion !== o.targetRegion) travelCost = Math.max(travelCost, computeTravelCostCore({ from: a.currentRegion, to: o.targetRegion }));
  });
  const turns = Number(c?.durationTurns || req.maxDurationTurns || 10);
  const failureRisk = Math.min(0.9, (apEstimate / Math.max(1, turns * 3)) * 0.6 + (req.requiredEquipment?.length ? 0.15 : 0));
  const expectedValue = (reward - deliverableCost - travelCost) * (1 - failureRisk) - failureRisk * deliverableCost * 0.5;
  return { reward, requiredCapitalLocked: Number(req.requiredMoney || 0), deliverableCost, travelCost, apEstimate, turns, failureRisk, expectedValue: Math.round(expectedValue) };
}

/** Decision quality of one decision state (Parts 4–7). */
export function evaluateDecisionQuality(optionsIn: BalanceOption[]): DecisionQualityProfile {
  // Viability = reasonable benefit AND acceptable downside (Part 5): judge options on risk-adjusted value.
  const options = optionsIn.map(o => ({ ...o, value: o.value - o.risk * 0.15 }));
  const legal = options.filter(o => o.legal && o.category !== 'end');
  const relevant = legal.filter(o => o.value > 0 || o.category === 'region' || o.category === 'contract');
  const sorted = [...legal].sort((x, y) => y.value - x.value);
  const best = sorted[0]?.value ?? 0; const second = sorted[1]?.value ?? 0;
  const scale = Math.max(50, Math.abs(best));
  const viable = legal.filter(o => o.value > 0 && o.value >= best * 0.5);
  const gap = best > 0 ? (best - Math.max(0, second)) / scale : 0;
  const cats = new Set(viable.map(o => o.category));
  const distinct = viable.filter((o, k) => viable.findIndex(x => x.category === o.category) === k).length;
  return {
    legalActionCount: legal.length, strategicallyRelevantActionCount: relevant.length, viableActionCount: viable.length,
    clearlyDominantActionCount: gap >= 0.6 && best > 100 ? 1 : 0, meaningfullyDifferentAlternatives: Math.max(0, distinct - 1),
    actionCategoryDiversity: cats.size, opportunityCostStrength: best > 0 ? Math.max(0, Math.min(1, second / best)) : 0,
    dominantActionGap: Math.round(gap * 100) / 100, fakeChoice: legal.length >= 6 && viable.length <= 1, bestCategory: (sorted[0]?.category as BalanceCategory) || null
  };
}

// ---- Policies: scripted TEST TOOLS (not AI). A brain-dead policy that dominates = a balance smell. ----------------
const POLICY_BIAS: Record<BalancePolicyId, Partial<Record<BalanceCategory, number>>> = {
  balanced: {}, expert: {}, casual: {},
  challenge_first: { challenge: 3000 }, never_challenge: { challenge: -1e9 },
  cash_hoard: { challenge: -1e9, travel: -1e9, region: -1e9, investment: -1e9, sabotage: -1e9, override: -1e9, loan: -1e9, contract: -1e9 },
  region_rush: { region: 3000 }, market_only: { challenge: -1e9, market: 2000 }, always_borrow: {}, investment_heavy: { investment: 3000 },
  always_sabotage: { sabotage: 3000 }, contract_first: { contract: 3000 }, late_loan: {}, loan_leverage: {}
};

function balScore(policy: BalancePolicyId, o: BalanceOption, w: BalanceWorld, a: BalActor): number {
  if (!o.legal) return -Infinity;
  const bias = POLICY_BIAS[policy][o.category] || 0;
  let v = o.value;
  if (policy === 'casual') v = o.immediateCash; // myopic: immediate cash only, no opportunity cost
  if (policy === 'balanced') v = o.value - o.risk * 0.1;
  if (policy === 'expert') {
    // Planning horizon + opportunity cost: long-term value, AP value, risk sized to the lead.
    const lead = balanceMetricValue(w, a.id) - balanceMetricValue(w, balRival(a.id));
    v = o.value - o.risk * (lead > 0 ? 0.25 : 0.02);
    if (o.category === 'travel') v += balBestChallengeEv(w, a, (o.exec as any).to) * 0.3;
  }
  if (policy === 'region_rush' && o.category === 'region' && (o.exec as any).amount > a.money * 0.9) v -= 1000;
  if (policy === 'region_rush' && o.category === 'travel' && balControllerOf(w, (o.exec as any).to) !== a.id) v += 800;
  if (policy === 'investment_heavy' && o.category === 'travel' && REGIONAL_INVESTMENTS[(o.exec as any).to] && !a.investments.includes((o.exec as any).to)) v += 600;
  if (policy === 'always_borrow' && o.category === 'loan' && o.exec.kind === 'loan') v += 1e6;
  if (policy === 'always_borrow' && o.exec.kind === 'repay') v -= 1e6;
  if (policy === 'never_challenge' && o.category === 'travel') v -= (o.parts?.positional || 0);
  if (policy === 'loan_leverage') {
    // Borrow only to fund a positive-EV wager today, repay before the day ends (intraday leverage test).
    const ap = balApLeft(w, a);
    const wagerable = ((REGIONS[a.currentRegion]?.challenges || []) as any[]).some(c => !a.completedThisSeason.includes(c.name));
    if (o.exec.kind === 'loan') v = ap > 0 && wagerable && a.money < 500 ? 1e5 : -1e9;
    if (o.exec.kind === 'repay') v = ap === 0 ? 1e5 : -1e9;
  }
  if (policy === 'late_loan' && o.exec.kind === 'loan') v = balDaysLeft(w) === 0 ? 1e6 : -1e9;
  if (policy === 'late_loan' && o.exec.kind === 'repay') v -= 1e6;
  if (policy === 'contract_first' && o.category === 'travel') {
    const target = Object.values(w.contracts).find((c: any) => c.status === 'active' && c.assignedActorId === a.id)?.objectives?.find((x: any) => !x.completed)?.targetRegion;
    if (target && (o.exec as any).to === target) v += 2500;
  }
  if (o.category === 'end') return policy === 'cash_hoard' ? 0.5 : 0; // ends only when nothing better
  return v + bias;
}

function balPick(policy: BalancePolicyId, w: BalanceWorld, id: string): { option: BalanceOption; options: BalanceOption[] } {
  const options = enumerateBalanceOptions(w, id);
  const a = w.actors[id];
  const scored = options.map(o => ({ o, s: balScore(policy, o, w, a) })).filter(x => Number.isFinite(x.s)).sort((x, y) => y.s - x.s || x.o.id.localeCompare(y.o.id));
  const top = scored[0];
  // Zero-AP options with non-positive value are not taken (prevents 0-AP churn); End is the floor.
  if (!top || (top.o.apCost === 0 && top.s <= 0 && top.o.category !== 'end')) return { option: options.find(o => o.category === 'end')!, options };
  return { option: top.o, options };
}

// ---- Execution through the canonical reducer --------------------------------------------------------------
export function balBundle(w: BalanceWorld): any {
  // The reducer only reads the action-point/limit settings; carrying the full 36 KB settings object three times
  // per step made each simulated action ~4× slower without changing any outcome.
  const full = balSettings(w.config);
  const settings = { actionLimitsEnabled: full.actionLimitsEnabled, actionPointConsumptionSettings: full.actionPointConsumptionSettings, playerActionsPerDay: full.playerActionsPerDay, aiActionsPerDay: full.aiActionsPerDay, totalDays: full.totalDays, winCondition: full.winCondition, allowActionOverride: full.allowActionOverride, overrideCost: full.overrideCost, maxDailyOverrides: full.maxDailyOverrides, equipmentShopEnabled: full.equipmentShopEnabled, regionalStandingEnabled: full.regionalStandingEnabled };
  return {
    gameState: { day: w.day, turnCounter: w.day, currentActorId: 'player', selectedMode: 'ai', regionDeposits: JSON.parse(JSON.stringify(w.deposits)), regionalContracts: w.contracts, infrastructureProjects: {}, expeditionTargets: {}, expeditionCampaigns: {}, gameSettings: settings, markets: { resourcePrices: { ...w.prices } } },
    gameSettings: settings,
    player: w.actors.player, aiPlayer: w.actors.ai,
    actorsById: { player: w.actors.player, ai: w.actors.ai }
  };
}

function balReduce(w: BalanceWorld, id: string, action: any): boolean {
  const res = reduceGameAction(canonicalStateFromLiveRuntime(balBundle(w)), { actorId: id, ...action } as GameAction, { active: true, operation: String(action.type), actorId: id } as ActionExecutionContext);
  if (!res || !res.success || !res.nextState) return false;
  const ns: any = res.nextState;
  const next = ns.actorsById?.[id];
  if (next) {
    const a = w.actors[id];
    a.money = next.money; a.inventory = [...(next.inventory || [])]; a.currentRegion = next.currentRegion; a.visitedRegions = [...(next.visitedRegions || a.visitedRegions)];
    a.loans = [...(next.loans || [])]; a.investments = [...(next.investments || [])]; a.actionsUsedThisTurn = Number(next.actionsUsedThisTurn || 0);
    a.xp = Number(next.xp || a.xp); a.consecutiveWins = Number(next.consecutiveWins ?? a.consecutiveWins);
  }
  const other = ns.actorsById?.[balRival(id)];
  if (other) { w.actors[balRival(id)].debuffs = [...(other.debuffs || [])]; w.actors[balRival(id)].money = other.money; }
  if (ns.gameState?.regionDeposits) w.deposits = JSON.parse(JSON.stringify(ns.gameState.regionDeposits));
  const rc = ns.regionalContracts || ns.gameState?.regionalContracts;
  if (rc) w.contracts = JSON.parse(JSON.stringify(rc));
  return true;
}

export function balExecute(w: BalanceWorld, id: string, o: BalanceOption): boolean {
  const a = w.actors[id];
  const e = o.exec;
  const before = a.money;
  let ok = false;
  switch (e.kind) {
    case 'work': ok = balReduce(w, id, { type: 'work', parameters: { wage: 50 } }); break;
    case 'challenge': {
      const p = balChallengeChance(a, e);
      const win = balNext(w) < p;
      const xpBefore = a.xp;
      const r = a.rules ? balChallengeReward(a, e, e.wager) : computeChallengeRewardCore({ wager: e.wager, rewardMultiplier: e.reward, characterName: a.character.name, consecutiveWins: a.consecutiveWins, masteryCount: 1 }).reward;
      ok = balReduce(w, id, { type: 'challenge', price: e.wager, parameters: { wager: e.wager, isWin: win, reward: r, challengeName: e.name } });
      if (ok && win) { a.completedThisSeason = [...a.completedThisSeason, e.name]; a.consecutiveWins += 1; } // canonical COMPLETE_CHALLENGE on success only
      if (ok && !win) a.consecutiveWins = 0;
      if (ok && a.rules) balLiveAfterChallenge(a, e, win, xpBefore); // V10.1 (SECTION 20BB): experience, repeat wins and fatigue in the live economy
      break;
    }
    case 'travel': {
      ok = balReduce(w, id, { type: 'travel', targetRegion: e.to, price: e.cost, parameters: { cost: e.cost } });
      if (ok) { const res = REGIONAL_RESOURCES[e.to] || []; if (res.length && a.inventory.length < MAX_INVENTORY) a.inventory = [...a.inventory, res[Math.floor(balNext(w) * res.length)]]; }
      break;
    }
    case 'sell': ok = a.live ? balLiveSell(w, a, e.item) : balReduce(w, id, { type: 'sell', item: e.item, price: Math.floor((w.prices[e.item] ?? getResourceMarketPrice(e.item)) * getSabotageSellMultiplier(a.debuffs)), parameters: { quantity: 1 } }); break;
    case 'buy': ok = a.live ? balLiveBuy(w, a, e.item, e.quantity || 1) : balReduce(w, id, { type: 'buy_market', item: e.item, price: getResourceMarketPrice(e.item), parameters: { quantity: e.quantity || 1 } }); break;
    case 'deposit': ok = balReduce(w, id, { type: 'region_deposit', targetRegion: e.region, investmentAmount: e.amount }); break;
    case 'invest': ok = balReduce(w, id, { type: 'invest', targetRegion: e.region }); break;
    case 'loan': ok = balReduce(w, id, { type: 'emergency_loan' }); break;
    case 'repay': ok = balReduce(w, id, { type: 'repay_emergency_loan' }); break;
    case 'override': {
      const cost = calculateActionPointOverrideCost({ ...a, netWorth: balNetWorth(w, a) }, balSettings(w.config), a.overridesUsedToday);
      if (a.money >= cost) { a.money -= cost; a.overridesUsedToday += 1; a.overrideActionsGranted += 1; ok = true; } // canonical USE_ACTION_OVERRIDE
      break;
    }
    case 'accept_contract': ok = balReduce(w, id, { type: 'accept_regional_contract', parameters: { contractId: e.id } }); break;
    case 'deliver_contract': ok = balReduce(w, id, { type: 'deliver_contract_objectives', parameters: { contractId: e.id } }); break;
    case 'sabotage': ok = balReduce(w, id, { type: 'sabotage', targetActorId: e.target, price: e.cost, parameters: { sabotageId: e.sabotageId, duration: e.duration } }); break;
    case 'end': ok = true; break;
  }
  if (ok && e.kind !== 'end') {
    w.log.push({ day: w.day, actorId: id, category: o.category, label: o.label, value: Math.round(o.value), apSpent: o.apCost, cashDelta: a.money - before });
    if (e.kind === 'work' || e.kind === 'sell' || e.kind === 'loan') w.predictedVsActual.push({ kind: e.kind, predicted: o.immediateCash, actual: a.money - before });
  }
  return ok;
}

function balTakeTurn(w: BalanceWorld, id: string, policy: BalancePolicyId): void {
  for (let guard = 0; guard < 40; guard++) {
    const { option, options } = balPick(policy, w, id);
    if (id === 'player' && option.apCost > 0) w.decisions.push(evaluateDecisionQuality(options));
    if (option.category === 'end') break;
    if (!balExecute(w, id, option)) break;
  }
}

function balEndOfDay(w: BalanceWorld): void {
  const settings = balSettings(w.config);
  Object.values(w.actors).forEach(a => {
    const tick = applySimpleLoanTick(a); a.money = tick.money; a.loans = tick.loans;
    if (w.config.features.investments) a.money += (a.investments || []).reduce((s, r) => s + (REGIONAL_INVESTMENTS[r] ? getActorScaledInvestmentReturn(REGIONAL_INVESTMENTS[r].dailyIncome, a, w.day) : 0), 0);
    a.actionsUsedThisTurn = 0; a.overridesUsedToday = 0; a.overrideActionsGranted = 0;
    a.debuffs = a.debuffs.map(d => ({ ...d, remainingDays: d.remainingDays - 1 })).filter(d => d.remainingDays > 0);
  });
  if (w.config.features.contracts) {
    const next = advanceActiveRegionalContractsDay(w.contracts, { player: w.actors.player.currentRegion, ai: w.actors.ai.currentRegion });
    if (next) w.contracts = next;
  }
  balLiveEndOfDay(w); // V10.1 (SECTION 20BB): oversupply, purchase pressure, fatigue and seasons in the live economy (no-op otherwise)
  const upd = computeDailyMarketUpdate(w.day + 1, w.prices, w.trend, null);
  w.prices = upd.nextPrices; w.trend = upd.nextTrend;
  void settings;
}

function balSnapshot(w: BalanceWorld, id: string): StrategicBalanceSnapshot {
  const a = w.actors[id]; const opts = enumerateBalanceOptions(w, id); const dq = evaluateDecisionQuality(opts);
  const debt = calculateActorOutstandingDebt(a); const nw = balNetWorth(w, a);
  const mine = balanceMetricValue(w, id); const theirs = balanceMetricValue(w, balRival(id));
  const rec = buildRecoveryProfile(w, id);
  return { day: w.day, actorId: id, cash: a.money, netWorth: Math.round(nw), debt, liquidity: a.money - debt, incomePotential: Math.round(opts.filter(o => o.legal && o.apCost > 0).map(o => o.immediateCash).sort((x, y) => y - x).slice(0, w.config.apPerDay).reduce((s, v) => s + Math.max(0, v), 0)), apRemaining: balApLeft(w, a), regionsControlled: balRegionsControlled(w, id), regionalInvestment: BAL_REGIONS.reduce((s, r) => s + Math.floor((w.deposits[r] || {})[id] || 0), 0), inventoryValue: Math.round(calculateInventoryMarketValue(a.inventory, w.prices)), activeContracts: Object.values(w.contracts).filter((c: any) => c.status === 'active' && c.assignedActorId === id).length, strategicOptions: dq.legalActionCount, viableActions: dq.viableActionCount, dominantActionGap: dq.dominantActionGap, winProgress: mine, rivalWinProgress: theirs, riskExposure: Math.round(opts.filter(o => o.legal).reduce((s, o) => Math.max(s, o.risk), 0)), recoveryCapacity: rec.strategicAlternatives };
}

export function buildRecoveryProfile(w: BalanceWorld, id: string): RecoveryProfile {
  const a = w.actors[id]; const opts = enumerateBalanceOptions(w, id).filter(o => o.legal && o.category !== 'end');
  const mine = balanceMetricValue(w, id); const theirs = balanceMetricValue(w, balRival(id));
  const deficitPct = theirs > 0 ? Math.max(0, (theirs - mine) / theirs) : 0;
  const daysLeft = balDaysLeft(w);
  const income = opts.filter(o => o.value > 0 && (o.category === 'income' || o.category === 'challenge' || o.category === 'market' || o.category === 'investment'));
  const alternatives = new Set(opts.filter(o => o.value > 0).map(o => o.category)).size;
  // Best-case catch-up: top positive values per AP for the remaining days (optimistic bound, not a forecast).
  const perDay = opts.filter(o => o.apCost > 0 && o.value > 0).map(o => o.value).sort((x, y) => y - x).slice(0, w.config.apPerDay).reduce((s, v) => s + v, 0);
  const gap = theirs - mine;
  const recoverable: RecoveryProfile['recoverable'] = gap <= 0 ? 'likely' : w.config.winCondition === 'regions' ? (daysLeft * w.config.apPerDay >= gap ? 'possible' : 'effectively_lost') : perDay * daysLeft * 0.5 >= gap ? 'possible' : perDay * daysLeft >= gap ? 'unlikely' : 'effectively_lost';
  return { legalActions: opts.length, incomeOptions: income.length, liquidAssets: a.money + Math.round(calculateInventoryMarketValue(a.inventory, w.prices)), loanAccess: a.loans.length < MAX_ACTIVE_LOANS, regionalOpenings: BAL_REGIONS.filter(r => balControllerOf(w, r) !== id).length, strategicAlternatives: alternatives, deficitPct: Math.round(deficitPct * 100) / 100, daysLeft, recoverable };
}

export interface BalanceMatchResult {
  config: BalanceSimConfig; subjectPolicy: BalancePolicyId; rivalPolicy: BalancePolicyId; winner: 'player' | 'ai' | 'tie';
  final: { player: number; ai: number }; decidedDay: number; earlyLeader: string | null; categoryCounts: Record<string, number>; apUsed: number; apAvailable: number;
  loansTaken: number; overridesBought: number; decisions: { count: number; avgViable: number; fakeChoiceRate: number; dominantRate: number; avgDiversity: number; avgOpportunityCost: number };
  cashByPhase: { early: number; mid: number; late: number }; snapshots: StrategicBalanceSnapshot[]; wastedAp: number; predictedVsActualMismatches: number; recoveryAtMid: RecoveryProfile | null;
}

/** Run one deterministic match: `subject` (player slot) vs `rival` (ai slot). Global RNG streams are restored after. */
export function runBalanceMatch(cfg: BalanceSimConfig, subject: BalancePolicyId, rival: BalancePolicyId = 'balanced'): BalanceMatchResult {
  const savedStreams = JSON.parse(JSON.stringify(globalRngRegistry.streams)); const savedSeed = globalRngRegistry.masterSeed;
  try {
    globalRngRegistry.initStreams((cfg.seed * 7919 + 17) >>> 0);
    const w = createBalanceWorld(cfg);
    const early = Math.max(1, Math.round(cfg.days * 0.25)); const mid = Math.max(1, Math.round(cfg.days * 0.5)); const late = Math.max(1, Math.round(cfg.days * 0.75));
    let earlyLeader: string | null = null; let recoveryAtMid: RecoveryProfile | null = null;
    const cash: number[] = [];
    for (w.day = 1; w.day <= cfg.days; w.day++) {
      // Alternate who moves first each day (no fixed first-mover advantage).
      const order = w.day % 2 === 1 ? ['player', 'ai'] : ['ai', 'player'];
      order.forEach(id => balTakeTurn(w, id, id === 'player' ? subject : rival));
      const pv = balanceMetricValue(w, 'player'); const av = balanceMetricValue(w, 'ai');
      w.leaderByDay.push(pv > av ? 'player' : av > pv ? 'ai' : null);
      cash.push(w.actors.player.money);
      if (w.day === early) { earlyLeader = w.leaderByDay[w.leaderByDay.length - 1]; w.snapshots.push(balSnapshot(w, 'player'), balSnapshot(w, 'ai')); }
      if (w.day === mid) { w.snapshots.push(balSnapshot(w, 'player'), balSnapshot(w, 'ai')); const trailing = pv < av ? 'player' : av < pv ? 'ai' : null; if (trailing) recoveryAtMid = buildRecoveryProfile(w, trailing); }
      if (w.day === cfg.days) w.snapshots.push(balSnapshot(w, 'player'), balSnapshot(w, 'ai'));
      if (w.day < cfg.days) balEndOfDay(w);
    }
    w.day = cfg.days;
    const pv = balanceMetricValue(w, 'player'); const av = balanceMetricValue(w, 'ai');
    const winner = pv > av ? 'player' : av > pv ? 'ai' : 'tie';
    let decidedDay = 1;
    for (let d = w.leaderByDay.length - 1; d >= 0; d--) { if (w.leaderByDay[d] !== w.leaderByDay[w.leaderByDay.length - 1]) { decidedDay = d + 2; break; } }
    const mine = w.log.filter(l => l.actorId === 'player');
    const categoryCounts: Record<string, number> = {};
    mine.forEach(l => { categoryCounts[l.category] = (categoryCounts[l.category] || 0) + 1; });
    const dq = w.decisions;
    const avg = (f: (d: DecisionQualityProfile) => number) => (dq.length ? Math.round((dq.reduce((s, d) => s + f(d), 0) / dq.length) * 100) / 100 : 0);
    const phaseAvg = (from: number, to: number) => { const xs = cash.slice(from, to); return xs.length ? Math.round(xs.reduce((s, v) => s + v, 0) / xs.length) : 0; };
    return {
      config: cfg, subjectPolicy: subject, rivalPolicy: rival, winner, final: { player: Math.round(pv), ai: Math.round(av) }, decidedDay, earlyLeader,
      categoryCounts, apUsed: mine.reduce((s, l) => s + l.apSpent, 0), apAvailable: cfg.days * cfg.apPerDay,
      loansTaken: mine.filter(l => l.category === 'loan' && /loan/i.test(l.label) && !/Repay/.test(l.label)).length, overridesBought: mine.filter(l => l.category === 'override').length,
      decisions: { count: dq.length, avgViable: avg(d => d.viableActionCount), fakeChoiceRate: avg(d => (d.fakeChoice ? 1 : 0)), dominantRate: avg(d => d.clearlyDominantActionCount), avgDiversity: avg(d => d.actionCategoryDiversity), avgOpportunityCost: avg(d => d.opportunityCostStrength) },
      cashByPhase: { early: phaseAvg(0, early), mid: phaseAvg(early, late), late: phaseAvg(late, cfg.days) }, snapshots: w.snapshots,
      wastedAp: mine.filter(l => l.apSpent > 0 && l.value <= 0).reduce((s, l) => s + l.apSpent, 0),
      predictedVsActualMismatches: w.predictedVsActual.filter(x => Math.abs(x.predicted - x.actual) > 1).length, recoveryAtMid
    };
  } finally {
    globalRngRegistry.streams = savedStreams; globalRngRegistry.masterSeed = savedSeed;
  }
}

export interface BalancePolicyRow { policy: BalancePolicyId; matches: number; winRate: number; avgFinal: number; avgRivalFinal: number; avgDecidedDay: number; avgFakeChoice: number; avgViable: number; avgDominant: number; wastedAp: number; categoryShare: Record<string, number> }

/** Policy vs the balanced baseline across a seed matrix (Part 61–63). */
export function runBalancePolicyMatrix(policies: BalancePolicyId[], seeds: number[], base: Partial<BalanceSimConfig> = {}): BalancePolicyRow[] {
  return policies.map(policy => {
    const rs = seeds.map(seed => runBalanceMatch(createBalanceSimConfig({ ...base, seed }), policy, 'balanced'));
    const n = rs.length || 1;
    const cats: Record<string, number> = {}; let total = 0;
    rs.forEach(r => Object.entries(r.categoryCounts).forEach(([k, v]) => { cats[k] = (cats[k] || 0) + v; total += v; }));
    Object.keys(cats).forEach(k => { cats[k] = Math.round((cats[k] / Math.max(1, total)) * 100) / 100; });
    return {
      policy, matches: rs.length, winRate: Math.round((rs.filter(r => r.winner === 'player').length / n) * 100) / 100,
      avgFinal: Math.round(rs.reduce((s, r) => s + r.final.player, 0) / n), avgRivalFinal: Math.round(rs.reduce((s, r) => s + r.final.ai, 0) / n),
      avgDecidedDay: Math.round((rs.reduce((s, r) => s + r.decidedDay, 0) / n) * 10) / 10, avgFakeChoice: Math.round((rs.reduce((s, r) => s + r.decisions.fakeChoiceRate, 0) / n) * 100) / 100,
      avgViable: Math.round((rs.reduce((s, r) => s + r.decisions.avgViable, 0) / n) * 100) / 100, avgDominant: Math.round((rs.reduce((s, r) => s + r.decisions.dominantRate, 0) / n) * 100) / 100,
      wastedAp: Math.round((rs.reduce((s, r) => s + r.wastedAp, 0) / n) * 10) / 10, categoryShare: cats
    };
  });
}

/** Early leader persistence across seeds (Part 42). A lead should matter without deciding the match. */
export function buildSnowballProfile(seeds: number[], base: Partial<BalanceSimConfig> = {}, subject: BalancePolicyId = 'balanced', rival: BalancePolicyId = 'balanced'): SnowballProfile {
  const rs = seeds.map(seed => runBalanceMatch(createBalanceSimConfig({ ...base, seed }), subject, rival));
  const withLeader = rs.filter(r => r.earlyLeader);
  const kept = withLeader.filter(r => r.earlyLeader === r.winner).length;
  const pct = (r: BalanceMatchResult, snapIdx: number) => { const p = r.snapshots[snapIdx]; const a = r.snapshots[snapIdx + 1]; if (!p || !a) return 0; const hi = Math.max(p.winProgress, a.winProgress, 1); return Math.abs(p.winProgress - a.winProgress) / hi; };
  return { samples: withLeader.length, earlyLeaderWins: kept, persistence: withLeader.length ? Math.round((kept / withLeader.length) * 100) / 100 : 0, avgEarlyLeadPct: Math.round((rs.reduce((s, r) => s + pct(r, 0), 0) / Math.max(1, rs.length)) * 100) / 100, avgFinalLeadPct: Math.round((rs.reduce((s, r) => s + pct(r, 4), 0) / Math.max(1, rs.length)) * 100) / 100 };
}

// ---- Economic ROI inspector (Part 75) — cost, AP, time, payout, payback, risk, conditions. No "best" ranking. ----------
export interface EconomicRoiRow { mechanic: string; cost: string; ap: number; time: string; payout: string; secondary: string; paybackTurns: number | null; risk: string; conditions: string; verdict: string }

export function buildEconomicRoiTable(settings: any = DEFAULT_GAME_SETTINGS): EconomicRoiRow[] {
  const days = Number(settings.totalDays || 30);
  const rows: EconomicRoiRow[] = [];
  const base = { strength: 3, charisma: 3, luck: 3, intelligence: 3 };
  rows.push({ mechanic: 'Work for wages', cost: '$0', ap: 1, time: 'instant', payout: '$50', secondary: 'none', paybackTurns: 0, risk: 'none', conditions: 'always', verdict: 'Safe floor; low value per action.' });
  [1, 2, 3].forEach(d => {
    const c = { difficulty: d, type: 'physical', reward: d === 1 ? 1.6 : d === 2 ? 2.2 : 3.0 };
    const p = computeChallengeSuccessChanceCore({ difficulty: d, type: 'physical', stats: base, level: 1 });
    const r = computeChallengeRewardCore({ wager: 500, rewardMultiplier: c.reward, masteryCount: 1 }).reward;
    const ev = Math.round(p * r - (1 - p) * 500);
    rows.push({ mechanic: `Challenge (difficulty ${d}, ×${c.reward})`, cost: '$500 wager', ap: 1, time: 'instant', payout: `${Math.round(p * 100)}%: +$${r} / ${Math.round((1 - p) * 100)}%: −$500`, secondary: 'XP, streaks; once per match on success', paybackTurns: 0, risk: `σ≈$${Math.round(Math.sqrt(p * (1 - p)) * (r + 500))}`, conditions: 'be in the region; wager capped at $500 (dynamic wager off)', verdict: `EV ${ev >= 0 ? '+' : ''}$${ev}/action; supply limited to each region's challenges` });
  });
  rows.push({ mechanic: 'Double or Nothing', cost: 'last reward at stake', ap: 0, time: 'instant', payout: '50%: ×2 / 50%: lose it', secondary: 'variance tool', paybackTurns: null, risk: 'high', conditions: 'right after a won challenge', verdict: 'Zero EV — useful when behind, wrong when ahead.' });
  rows.push({ mechanic: 'Travel (adjacent / long-haul / TAS)', cost: `$${computeTravelCostCore({ from: 'NSW', to: 'VIC' })} / $${computeTravelCostCore({ from: 'NSW', to: 'WA' })} / $${computeTravelCostCore({ from: 'NSW', to: 'TAS' })}`, ap: 1, time: 'instant', payout: '1 regional resource', secondary: 'positions for challenges, deposits, contracts', paybackTurns: null, risk: 'none', conditions: 'not blocked by sabotage', verdict: 'Positioning cost; value depends on what is there.' });
  rows.push({ mechanic: 'Region control deposit', cost: 'rival deposit + $1 ($1 if empty)', ap: 1, time: 'instant', payout: '+1 controlled region', secondary: 'not counted in net worth; retake costs the rival your deposit + $1', paybackTurns: null, risk: 'contestable until the end', conditions: 'be in the region', verdict: 'Pure sink outside a regions victory; an auction inside it.' });
  rows.push({ mechanic: 'Region cash-out (setting)', cost: 'lose control', ap: 1, time: 'instant', payout: '50% of your deposit back', secondary: 'frees liquidity', paybackTurns: null, risk: 'none', conditions: 'allowCashOut on; you control it', verdict: 'Never profitable to cycle (−50%); a real keep-or-liquidate decision.' });
  Object.entries(REGIONAL_INVESTMENTS).forEach(([code, inv]) => {
    const pay = Math.ceil(inv.cost / inv.dailyIncome);
    rows.push({ mechanic: `Investment: ${inv.name} (${code})`, cost: `$${inv.cost}`, ap: 1, time: `${pay} days to pay back`, payout: `$${inv.dailyIncome}/day`, secondary: 'counted at cost in net worth', paybackTurns: pay, risk: 'capital locked for the match', conditions: 'investments setting on; be in region', verdict: pay > days ? 'Never pays back in cash before the match ends' : `Pays back by day ${pay + 1} if bought on day 1` });
  });
  rows.push({ mechanic: 'Emergency loan', cost: `$${Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE)}/day interest`, ap: 0, time: 'until repaid', payout: `+$${LOAN_AMOUNT} now`, secondary: 'netted out of cash victory', paybackTurns: 4, risk: 'interest compounds if unpaid', conditions: `max ${MAX_ACTIVE_LOANS} active`, verdict: 'Solves a liquidity problem for 4 days of interest per day kept.' });
  [0, 1, 2].forEach(n => rows.push({ mechanic: `Action override #${n + 1}`, cost: `$${calculateActionPointOverrideCost({ netWorth: 5000, money: 5000 }, settings, n)} (at $5K net worth)`, ap: -1, time: 'today', payout: '+1 action', secondary: 'fatigue lowers challenge odds', paybackTurns: null, risk: 'none', conditions: `max ${settings.maxDailyOverrides || OVERRIDE_DAILY_CAP}/day`, verdict: 'Worth it only when the extra action beats its price.' }));
  PRESET_REGIONAL_CONTRACTS.forEach(c => {
    const e = estimateContractEffectiveValue(c, null, null);
    rows.push({ mechanic: `Contract: ${c.title}`, cost: `needs $${(c.requirements?.requiredMoney || 0).toLocaleString('en-AU')} on hand; deliverables ≈$${e.deliverableCost.toLocaleString('en-AU')}`, ap: e.apEstimate, time: `${e.turns} turns once accepted`, payout: `$${e.reward.toLocaleString('en-AU')}`, secondary: 'standing, regional development', paybackTurns: null, risk: `${Math.round(e.failureRisk * 100)}% est. failure`, conditions: 'contracts setting on; requirements met', verdict: `Effective EV ≈$${e.expectedValue.toLocaleString('en-AU')}` });
  });
  SABOTAGE_ACTIONS.forEach((s: any) => rows.push({ mechanic: `Sabotage: ${s.name}`, cost: `$${s.cost}`, ap: 1, time: `${s.duration} day(s)`, payout: s.description, secondary: 'denies rival value', paybackTurns: null, risk: 'reveals hostility', conditions: 'sabotage setting on', verdict: 'Situational: worth it only when the rival has value to lose right now.' }));
  return rows;
}

// ---- V9.1 balance change record + final summary (Parts 90, 54) -----------------------------------------------

export interface BalanceChangeRecord { id: string; kind: 'correctness' | 'tuning'; system: string; parameter: string; before: string; after: string; problem: string; evidence: string; expectedEffect: string; risk: string }

/** Every V9.1 change with its rationale. Evidence numbers come from the deterministic policy matrix (8 seeds). */
export const V91_BALANCE_CHANGES: BalanceChangeRecord[] = [
  { id: 'C1', kind: 'correctness', system: 'Regional contracts', parameter: 'accept / fulfil / objective progress', before: 'accept ignored requirements; fulfil paid the full reward with 0 objectives done; AI advanced objectives by an arbitrary delta; AI accept/progress were silent no-ops reported as success', after: 'accept checks requirements; objectives progress only from real deliverables (resources in region, capital, infrastructure, presence); fulfil requires every objective; AI uses the same reducer path', problem: 'A $15K-requirement contract paid $35K on day 1 with 0/50 deliveries', evidence: 'Reproduced through the human "Complete & Fulfill" button path (reducer)', expectedEffect: 'Contracts become commitments with capital/AP/travel cost', risk: 'Contracts are harder; offset by C9' },
  { id: 'C2', kind: 'correctness', system: 'Action Points', parameter: 'override price', before: 'two curves (validator: base×1.5ⁿ×⌊NW/50K⌋; quick actions/AI: base×2ⁿ×wealth 1–3×)', after: 'one canonical calculateActionPointOverrideCost for every actor and path', problem: 'The same override cost different amounts depending on the button / actor', evidence: 'Code audit', expectedEffect: 'Escalation is predictable and equal', risk: 'none' },
  { id: 'C3', kind: 'correctness', system: 'Net worth', parameter: 'simple-loan debt', before: 'amount + accrued', after: 'amount (what is still owed)', problem: 'Paid interest was counted as debt a second time', evidence: 'After 4 days a $500 loan counted as $1,000 debt', expectedEffect: 'Accurate net worth', risk: 'none' },
  { id: 'C4', kind: 'correctness', system: 'Loans', parameter: 'emergency loan', before: 'no repayment path; reducer path granted $1,000 untracked interest-free debt', after: 'repay by principal (0 AP, like taking one); every path creates the same $500 @25%/day loan', problem: 'Interest-only forever; Co-Pilot/AI loans were free', evidence: 'Code audit', expectedEffect: 'Loans are a recoverable tool', risk: 'none' },
  { id: 'C5', kind: 'correctness', system: 'AI fairness', parameter: 'hidden catch-up / anti-leader effects', before: 'active under "Smarter Decisions Only": AI-only $200 stipend, +$300 Investor Interest, −10% leader "market correction", underdog travel/odds/price bonuses', after: 'only with opted-in adaptive handicaps; under fair profiles the AI takes the same emergency loan the human can', problem: 'Hidden rubber-banding and an AI-only income source contradict the fairness profile', evidence: 'Code audit (4 mechanisms)', expectedEffect: 'Equal numbers; recovery from decisions', risk: 'Broke AIs now carry debt instead of free cash' },
  { id: 'C6', kind: 'correctness', system: 'Investments', parameter: 'reducer invest', before: 'wrote the amount as a region deposit (free control), default price $100', after: 'canonical price, one per region, no deposit side effect', problem: 'Co-Pilot/AI investments bought region control the human purchase never did', evidence: 'Code audit', expectedEffect: 'Parity', risk: 'none' },
  { id: 'C7', kind: 'correctness', system: 'Action Points', parameter: 'reducer AP floor', before: 'every executed action cost ≥1 AP', after: 'actions the rules make free (sell, buy, loan, accept) are free on every path', problem: 'Co-Pilot/AI paid 1 AP for what cost the human 0; candidates predicted apDelta 0', evidence: 'Predicted-vs-actual audit', expectedEffect: 'Parity and truthful previews', risk: 'none' },
  { id: 'C8', kind: 'correctness', system: 'Victory (cash)', parameter: 'money metric', before: 'cash', after: 'cash net of outstanding loans', problem: 'Three emergency loans on the final day added $1,500 of "cash" for 0 AP', evidence: 'late_loan policy', expectedEffect: 'No end-of-match borrowing exploit', risk: 'none' },
  { id: 'C9', kind: 'correctness', system: 'Regional contracts', parameter: 'requirements tied to disabled systems', before: 'equipment required with the shop off; standing required with standing off', after: 'waived only when the settings say that system is off', problem: 'Half the contracts could never be accepted in default settings (dead content)', evidence: 'contract_first never accepted a contract (0 contract actions)', expectedEffect: 'Contracts are reachable (late) opportunities', risk: 'none' },
  { id: 'C10', kind: 'correctness', system: 'Region control', parameter: 'solo AI deposits', before: 'solo AI deposited in any region remotely', after: 'deposits only where it stands (like the human and team AIs); remote targets become travel reasons', problem: 'The AI skipped travel cost/AP the human pays', evidence: 'Code audit', expectedEffect: 'Equal rules', risk: 'AI region play needs travel' },
  { id: 'T1', kind: 'tuning', system: 'Loans', parameter: 'interest base', before: '25% of the capitalised amount (compounds when unpaid)', after: '25% of the principal (unpaid interest still becomes debt, linearly)', problem: 'Debt spiral: one unpayable $500 loan exceeded $4,600 in 10 days', evidence: 'casual −$92,990 NW, always_borrow −$235,493 NW (baseline); after: −$1,826 / −$1,600', expectedEffect: 'Borrowing is costly but recoverable', risk: 'Loans slightly cheaper for defaulting players' },
  { id: 'T2', kind: 'tuning', system: 'Region control', parameter: 'minimum stake to control', before: '$1', after: `$${REGION_MIN_CONTROL_STAKE}`, problem: 'Regions victory decided by the last deposit of the match', evidence: 'baseline: 100% of region matches decided on day 30, mirror match won by the last mover 100%; after: decided on day 11–19, rush-only 0.13 win', expectedEffect: 'Control is a capital commitment with counterplay (cash-out, contest)', risk: 'Small legacy deposits (<$300) no longer control a region' },
  { id: 'T3', kind: 'tuning', system: 'Loans', parameter: 'same-day repayment', before: 'free', after: 'one day of interest', problem: 'Zero-AP intraday leverage (borrow → wager → repay)', evidence: 'loan_leverage 0.63 vs balanced 0.50; after: 0.50', expectedEffect: 'Leverage has a price', risk: 'none' }
];

export const V91_BALANCE_SUMMARY = {
  imbalanced: [
    'Contracts paid out without delivery; AI contract actions did nothing (correctness).',
    'Regions victory was a $1 auction decided by the final deposit.',
    'Loans: unrepayable, compounding death spiral, free intraday leverage, end-of-match cash inflation.',
    'Hidden rubber-banding and an AI-only stipend under "fair" profiles.'
  ],
  intentionallyAsymmetric: [
    'Challenges are the strongest cash engine (+EV per wager) but each is once per match and region-bound, so supply forces travel decisions.',
    'Sabotage is niche (high cost, short effect) — a denial tool, not an engine.',
    'Contracts need $10K+ on hand: late-game opportunities, not openers.',
    'Investments are counted at cost in net worth (illiquid but safe); in cash games they must be bought early to pay back.',
    'Double or Nothing is zero-EV variance — right when behind, wrong when ahead.'
  ],
  tests: 'runStrategicDepthBalanceSelfTests (policy matrix, exploits, fairness, determinism).'
};

// ---- Strategic Balance report (LAB; bounded; never runs during normal play) --------------------------------------

export interface StrategicBalanceReport {
  config: { days: number; apPerDay: number; winCondition: BalanceWinMetric; seeds: number };
  policies: BalancePolicyRow[]; flags: Array<{ id: string; severity: 'info' | 'warning'; text: string }>;
  snowball: SnowballProfile; roi: EconomicRoiRow[]; utilization: Array<{ category: string; share: number; status: 'overused' | 'healthy' | 'underused' | 'nearly_unused' }>;
  decisionQuality: { avgViable: number; fakeChoiceRate: number; dominantRate: number };
}

export function buildStrategicBalanceReport(o: { winCondition?: BalanceWinMetric; days?: number; apPerDay?: number; seeds?: number[]; features?: Partial<BalanceFeatures> } = {}): StrategicBalanceReport {
  const seeds = o.seeds || [1, 2, 3, 4];
  const base: Partial<BalanceSimConfig> = { winCondition: o.winCondition || 'money', days: o.days || 30, apPerDay: o.apPerDay || 3, features: { ...BAL_DEFAULT_FEATURES, ...(o.features || {}) } };
  const list: BalancePolicyId[] = ['balanced', 'challenge_first', 'never_challenge', 'cash_hoard', 'region_rush', 'market_only', 'always_borrow', 'casual', 'expert'];
  if (base.features!.investments) list.push('investment_heavy');
  if (base.features!.sabotage) list.push('always_sabotage');
  if (base.features!.contracts) list.push('contract_first');
  const policies = runBalancePolicyMatrix(list, seeds, base);
  const flags: StrategicBalanceReport['flags'] = [];
  const simple = new Set<BalancePolicyId>(['challenge_first', 'never_challenge', 'cash_hoard', 'region_rush', 'market_only', 'always_borrow', 'investment_heavy', 'always_sabotage', 'contract_first']);
  policies.forEach(p => {
    if (simple.has(p.policy) && p.winRate >= 0.8) flags.push({ id: `dominant_${p.policy}`, severity: 'warning', text: `One-dimensional policy "${p.policy}" wins ${Math.round(p.winRate * 100)}% vs the balanced baseline — investigate why before tuning.` });
    if (p.avgFakeChoice >= 0.5) flags.push({ id: `fake_${p.policy}`, severity: 'warning', text: `"${p.policy}" faces fake choices in ${Math.round(p.avgFakeChoice * 100)}% of decisions (many legal, ≤1 viable).` });
  });
  const bal = policies.find(p => p.policy === 'balanced');
  if (bal && bal.avgDecidedDay >= (base.days || 30) - 1) flags.push({ id: 'last_turn', severity: 'warning', text: 'Matches are decided on the final day — check last-turn exploits.' });
  if (bal && bal.avgDecidedDay <= (base.days || 30) * 0.15) flags.push({ id: 'early_decided', severity: 'info', text: `Leader is settled by day ${bal.avgDecidedDay} — watch for an empty endgame.` });
  const shares: Record<string, number> = {};
  policies.filter(p => p.policy === 'balanced' || p.policy === 'expert').forEach(p => Object.entries(p.categoryShare).forEach(([k, v]) => { shares[k] = (shares[k] || 0) + v / 2; }));
  const cats = ['income', 'challenge', 'travel', 'market', 'region', ...(base.features!.investments ? ['investment'] : []), 'loan', 'override', ...(base.features!.contracts ? ['contract'] : []), ...(base.features!.sabotage ? ['sabotage'] : [])];
  const utilization = cats.map(c => { const share = Math.round((shares[c] || 0) * 100) / 100; return { category: c, share, status: (share >= 0.5 ? 'overused' : share >= 0.05 ? 'healthy' : share > 0 ? 'underused' : 'nearly_unused') as 'overused' | 'healthy' | 'underused' | 'nearly_unused' }; });
  const all = policies.filter(p => p.policy === 'balanced' || p.policy === 'expert');
  return {
    config: { days: base.days!, apPerDay: base.apPerDay!, winCondition: base.winCondition!, seeds: seeds.length },
    policies, flags, snowball: buildSnowballProfile(seeds, base), roi: buildEconomicRoiTable({ ...DEFAULT_GAME_SETTINGS, totalDays: base.days }), utilization,
    decisionQuality: { avgViable: Math.round((all.reduce((s, p) => s + p.avgViable, 0) / Math.max(1, all.length)) * 100) / 100, fakeChoiceRate: Math.round((all.reduce((s, p) => s + p.avgFakeChoice, 0) / Math.max(1, all.length)) * 100) / 100, dominantRate: Math.round((all.reduce((s, p) => s + p.avgDominant, 0) / Math.max(1, all.length)) * 100) / 100 }
  };
}

// ---- Gameplay explanation of real tradeoffs (Part 95) — never balance telemetry --------------------------------

/** "What doing this costs you": the opportunity cost of a candidate in the current moment. */
export function buildDecisionTradeoffLines(i: {
  candidate: ContextualActionCandidate; actionSet: ContextualActionSet | null; apRemaining: number | null;
  cohesion: V9Cohesion | null; daysLeft: number | null; cash: number;
}): string[] {
  const c = i.candidate; const out: string[] = [];
  const others = (i.actionSet?.ranked || []).filter(x => x.id !== c.id && x.legal && x.execution?.kind !== 'end_turn');
  const ap = c.apCost || 0;
  if (ap > 0 && i.apRemaining !== null && Number.isFinite(i.apRemaining)) {
    const left = Math.max(0, i.apRemaining - ap);
    const alt = others.filter(x => (x.apCost || 0) > 0).slice(0, 2).map(x => x.label);
    out.push(left === 0 ? `It uses your last action${alt.length ? ` — ${alt.join(' and ')} would have to wait` : ''}.` : `It uses ${ap} of your ${i.apRemaining} actions${alt.length ? `, leaving ${left} for ${alt.join(' or ')}` : ''}.`);
  }
  const due = (i.cohesion?.upcoming || []).filter(u => u.turnsLeft <= 1);
  if (due.length) out.push(`${due[0].text} is due ${due[0].turnsLeft <= 0 ? 'now' : 'next turn'} and stays unanswered this turn.`);
  const pressure = (i.cohesion?.status || []).find(s => s.tone === 'bad');
  if (pressure) out.push(`${pressure.text.replace(/ high$/, '')} goes unanswered while you do this.`);
  if (c.costEstimate && c.costEstimate > 0) {
    const after = i.cash - c.costEstimate;
    out.push(`It spends $${Math.round(c.costEstimate).toLocaleString('en-AU')}, leaving $${Math.round(after).toLocaleString('en-AU')}${after < 500 ? ' — little cushion for the next opportunity' : ''}.`);
  }
  if (i.daysLeft !== null && i.daysLeft <= 5 && /invest|infrastructure|build/i.test(c.actionType)) out.push(`Only ${i.daysLeft} day(s) remain — a long-payback investment may not return its cost before the match ends.`);
  if (c.risk && /high|moderate/i.test(c.risk)) out.push(`Risk: ${c.risk}.`);
  const alt = c.sourceSystem === 'Adviser' ? undefined : others[0]; // V11.4: its own reasons name the next best move
  if (alt && Math.abs((alt.relevance || 0) - (c.relevance || 0)) <= 10) out.push(`${alt.label} is close behind — which is better depends on ${alt.strategyAlignment?.label === 'high' ? 'your strategy' : 'what you want to protect this turn'}.`);
  return out.slice(0, 5);
}

// ---- LAB: Strategic Balance Inspector (Part 93) -------------------------------------------------------------------

export const StrategicBalanceInspector: React.FC<{ theme: any; winCondition: BalanceWinMetric; days: number; apPerDay: number; features: Partial<BalanceFeatures> }> = ({ theme, winCondition, days, apPerDay, features }) => {
  const [report, setReport] = useState<StrategicBalanceReport | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const run = () => { setBusy(true); window.setTimeout(() => { try { setReport(buildStrategicBalanceReport({ winCondition, days, apPerDay, features })); } finally { setBusy(false); } }, 20); };
  const label = 'text-[11px] font-semibold uppercase tracking-wider opacity-70 mt-2';
  return (
    <section aria-labelledby="sbi-h" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} mt-4 text-xs`} data-testid="strategic-balance-inspector">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="sbi-h" className="font-bold text-sm">⚖️ Strategic Balance Inspector</h2>
        <span className="opacity-70">{winCondition.replace('_', ' ')} · {days} days × {apPerDay} actions</span>
        <button type="button" className="underline" aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? 'Hide' : 'Inspect'}</button>
        {open && <button type="button" className={`${theme.buttonSecondary} px-2 py-0.5 rounded`} disabled={busy} onClick={run} data-testid="sbi-run">{busy ? 'Simulating…' : report ? 'Re-run simulation' : 'Run policy simulation'}</button>}
      </div>
      {open && (
        <div className="space-y-1 mt-2">
          <p className="opacity-80">Deterministic policy simulations on the canonical reducer and formulas. Diagnostics only — nothing here changes the match.</p>
          <div className={label}>Balance change record</div>
          <ul className="space-y-0.5">{V91_BALANCE_CHANGES.map(c => <li key={c.id}><b>{c.id}</b> {c.system} — {c.parameter}: {c.before} → {c.after}. <span className="opacity-75">Evidence: {c.evidence}</span></li>)}</ul>
          <div className={label}>Intentionally asymmetric</div>
          <ul className="list-disc pl-4">{V91_BALANCE_SUMMARY.intentionallyAsymmetric.map(t => <li key={t}>{t}</li>)}</ul>
          {report && (
            <>
              <div className={label}>Policy simulation (vs balanced baseline, {report.config.seeds} seeds)</div>
              <table className="w-full text-[11px]" data-testid="sbi-policies"><thead><tr className="opacity-70"><th className="text-left">Policy</th><th>Win</th><th>Final</th><th>Rival</th><th>Decided day</th><th>Viable</th><th>Fake</th></tr></thead>
                <tbody>{report.policies.map(p => <tr key={p.policy}><td>{p.policy}</td><td className="text-center">{Math.round(p.winRate * 100)}%</td><td className="text-center">{p.avgFinal.toLocaleString('en-AU')}</td><td className="text-center">{p.avgRivalFinal.toLocaleString('en-AU')}</td><td className="text-center">{p.avgDecidedDay}</td><td className="text-center">{p.avgViable}</td><td className="text-center">{Math.round(p.avgFakeChoice * 100)}%</td></tr>)}</tbody></table>
              <div className={label}>Findings</div>
              {report.flags.length ? report.flags.map(f => <div key={f.id} className={f.severity === 'warning' ? 'text-amber-300' : ''}>• {f.text}</div>) : <div>No dominant simple policy and no fake-choice hotspots in this configuration.</div>}
              <div className={label}>Mechanic utilization (balanced + expert)</div>
              <div>{report.utilization.map(u => `${u.category} ${Math.round(u.share * 100)}% (${u.status.replace('_', ' ')})`).join(' · ')}</div>
              <div className={label}>Snowball &amp; decision quality</div>
              <div>Early leader (25%) won {report.snowball.earlyLeaderWins}/{report.snowball.samples} · lead at 25% {Math.round(report.snowball.avgEarlyLeadPct * 100)}% → final {Math.round(report.snowball.avgFinalLeadPct * 100)}% · viable options/decision {report.decisionQuality.avgViable} · fake-choice rate {Math.round(report.decisionQuality.fakeChoiceRate * 100)}%</div>
              <div className={label}>Economic ROI</div>
              <table className="w-full text-[11px]"><tbody>{report.roi.map(r => <tr key={r.mechanic} className="align-top"><td className="pr-2 font-semibold">{r.mechanic}</td><td className="pr-2">{r.cost}</td><td className="pr-2">{r.payout}</td><td className="pr-2 opacity-80">{r.verdict}</td></tr>)}</tbody></table>
            </>
          )}
        </div>
      )}
    </section>
  );
};

// ---- Self-tests ----------------------------------------------------------------------------------------------------


