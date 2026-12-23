// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import {
  ADJACENT_REGIONS, ALL_CHALLENGE_DIFFICULTIES, BANKRUPTCY_STREAK_DAYS, BANKRUPTCY_THRESHOLD, CRAFTING_RECIPES, EQUIPMENT_SHOP_REGIONS,
  getBuiltinExpeditionTargets, GRAND_TOUR_FINAL_CHALLENGE, GRAND_TOUR_FINAL_REGION, LOAN_AMOUNT, LOAN_INTEREST_RATE, MAX_ACTIVE_LOANS, MAX_INVENTORY,
  MINIMUM_WAGER, REGIONAL_RESOURCES, REGIONS, RESOURCE_CATEGORIES, RESOURCE_MARKET_RESOURCES, SEASON_EFFECTS, SHOP_ITEMS, WEATHER_EFFECTS,
  WIN_METRIC_PROFILES,
} from '../data/regions-challenges-goods';
import {
  allowsAdaptiveHandicap, computeChallengeRewardCore, computeChallengeSuccessChanceCore, type CurrentObjective, getActionPointCost, getActorTravelCost,
  getEquipmentEffects, getResourceMarketPrice, getSabotageChallengePenalty, getSabotageSellMultiplier, isEquipmentJammed, isExternalTerritory,
  normalizeActionPointId, simpleLoanRepaymentAmount,
} from '../data/types';
import { type ActorContributionStats, getGrandTourProgress, normalizeGrandTourState, updateGrandTourProgressForChallenge, type WinMetricProfile } from '../core/helpers';
import { createDefaultContributionStats, isTeamModeSelection, TEAM_PLAYER_ID } from '../rules/actions-and-reducer';
import { calculateNetWorth, getActorStats, getEffectiveItemCost } from '../rules/economy-and-teams';
import { actorHasEquipment } from '../assistants/guardian';
import { type CoPilotActionCandidate } from '../assistants/co-pilot';
import {
  calculateRegionalTariffRate, getActorRegionalStanding, getRegionalRecruitmentAvailability, getRegionControlSnapshot, getRequiredDepositToControl,
  sanitizeRegionDeposits,
} from '../assistants/command-center';
import { type ContextualActionCandidate } from '../screens/play-experience';
import { type V9Cohesion, type V9CohesionInputs } from './cohesion';
import { type ContentContext } from '../rules/scenarios-and-dilemmas';
import { isSoloRivalModeSelection } from '../rival/turn-controller';
import {
  applyReputationToShopPrice, type ChallengeApproachPlan, type ChallengeDefinition, getActorRegionalReputation, getChallengeDefinition,
  isChallengeRegionCode, listRegionChallengeDefinitions, regionalEventChallengeBonus, sanitizeUnlockedChallengeIds, scaleFavourableEventMultiplier,
  toLegacyChallenge,
} from '../rules/challenge-decisions';
import { type ChallengeContentSettingsLike } from '../rules/challenge-expansion';
import { FIRST_RUN_LABELS, FIRST_RUN_UNLOCK_ORDER, type FirstRunConcept } from '../screens/first-run';
import { fmtMoney } from '../data/foundations-v99';
import { playableDaysAfterToday } from '../rival/match-flow';
import { buildEmergencyLoanConfirmMessage, resolveChallengeAttemptAbility, type V99TurnPillPresentation } from '../screens/play-screen-v99';
import { sanitizeRulesVersion } from '../data/foundations-v100';
import { isV101Match } from '../data/foundations-v101';
import {
  v101ChooseTradeBuy, v101FatigueAfterChallenge, v101MakeBulkSaleQuoter, v101OddsCeilingFor, v101PayLine, v101PayoutFactorFor, v101QuotePurchaseFromState,
  type V101StateQuoteOptions,
} from '../rules/pay-and-challenge-balance';
import { challengePointsFor } from '../rules/content-and-daily';
import { ruleOversupply, ruleSale } from '../../kernel/arithmetic';
import { kernelTalentsOf } from '../../kernel/state';
import { adviserMoveOf } from '../play/adviser-moves';
// </imports>
// ============================================================================
// SECTION 20AR: V9.9 TRUSTWORTHY ADVICE — THE RECOMMENDED ACTION WORKS AND IS RIGHT
// ----------------------------------------------------------------------------
// Fixes that make the game's advice trustworthy: whatever the game recommends (the recommended action, the Co-Pilot,
// the briefs and coaches) must be an action that can really be taken and that is really worth taking. Helpers the
// fixes call live here; the fixes themselves are made in place and marked `// V9.9 (SECTION 20AR): …`.
// Suite v99ad (runV99TrustworthyAdviceSelfTests).
// ============================================================================

// ---- Package A1: "Do It" must do it -----------------------------------------------------------------------------------
// The recommended action's button used to fail with a developer error, spend an action for nothing, buy items that
// do not exist and, when it did work, pour a second copy of the game into the live state (after which the rival's
// turn was shown as YOUR TURN). The helpers below make a candidate say exactly what its action will do, make the
// button do that same thing (the way the player would by hand), and bring back only what the action changed.

/** The actor fields the advice helpers read. Everything is optional: fixtures and old saves are sparse. */
export interface V99AdviceActorView {
  id?: string;
  money?: number;
  currentRegion?: string;
  inventory?: unknown;
  equipment?: unknown;
  character?: { name?: string; craftingBonus?: { effect?: { sellBonus?: number; qualityBonus?: number } | null } | null } | null;
  masteryUnlocks?: unknown;
  debuffs?: unknown;
  regionalReputation?: unknown;
  isAi?: boolean;
  kind?: string;
}

/** The match-state fields the market helpers read (the reducer state, or a test fixture shaped like it). */
export interface V99AdviceWorldView {
  resourcePrices?: Record<string, number> | null;
  supplyDemand?: Record<string, number> | null;
  /** V10.1 (SECTION 20BB): the match's rules stamp and the market's purchase pressure (both absent in an older match). */
  rulesVersion?: number;
  purchasePressure?: Record<string, number> | null;
  activeEvents?: unknown;
  season?: string;
  selectedMode?: string;
}

/** The settings the market / shop helpers read. */
export interface V99AdviceSettingsView {
  challengeApproachesEnabled?: boolean;
  sabotageEnabled?: boolean;
  equipmentShopEnabled?: boolean;
  regionalStandingEnabled?: boolean;
}

export function v99IsRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function v99ActionLimitsOff(settings: unknown): boolean {
  return v99IsRecord(settings) && settings.actionLimitsEnabled === false;
}

// ---- What an action costs in actions ----------------------------------------------------------------------------------

/**
 * The action cost the rules charge for a candidate's action type — the same number the canonical engine spends
 * (getActionPointCost for a mapped type; the engine's floor of one action for an unmapped one; nothing while
 * action limits are off). Candidates used to hard-code 1, so a free action (a sale) could never pass its own check.
 */
export function v99CandidateRuleApCost(actionType: string, actor: V99AdviceActorView | null | undefined, settings: unknown): number {
  if (v99ActionLimitsOff(settings)) return 0;
  if (!normalizeActionPointId(actionType)) return 1;
  const cost = getActionPointCost(actionType, v99IsRecord(settings) ? settings : {}, Boolean(actor && (actor.isAi || actor.kind === 'ai')));
  return Number.isFinite(cost) && cost > 0 ? cost : 0;
}

/**
 * What a Resource Market purchase costs the player by hand: buyResourceFromMarket spends one action whatever the
 * configured "buy resources" cost says. The recommendation charges the same, on both execution paths. If the
 * Resource Market's own rule changes, this is the one place to change with it.
 */
export function v99MarketBuyActionCost(actor: V99AdviceActorView | null | undefined, settings: unknown): number {
  if (v99ActionLimitsOff(settings)) return 0;
  return Math.max(1, v99CandidateRuleApCost('buy_market', actor, settings));
}

/** An explicit action cost carried by a canonical market purchase (the recommendation's), else 0 (the configured rule applies). */
export function v99ExplicitMarketBuyApCost(parameters: unknown): number {
  const raw = v99IsRecord(parameters) ? parameters.apCost : undefined;
  return typeof raw === 'number' && Number.isFinite(raw) && raw > 0 ? raw : 0;
}

/**
 * A recommended sale (parameters.countsAsMarketSale) feeds the market's oversupply counter (supplyDemand) when the
 * canonical engine carries it out, exactly as a sale in the Sell Market does — otherwise the Co-Pilot could sell any number of units
 * at the full price while the player's own sales lower it. Other canonical sales are left as they were.
 */
export function v99RecordCanonicalMarketSale(liveState: unknown, nextState: unknown, item: unknown, units: number, parameters: unknown): void {
  if (!v99IsRecord(parameters) || parameters.countsAsMarketSale !== true || typeof item !== 'string' || !(units > 0)) return;
  // The engine's working copy does not carry the counter; it is read from the state the action started from and
  // written onto the result, from where the commit brings it back into the match.
  if (!v99IsRecord(liveState) || !v99IsRecord(liveState.supplyDemand) || !v99IsRecord(nextState)) return;
  nextState.supplyDemand = { ...liveState.supplyDemand, [item]: (Number(liveState.supplyDemand[item]) || 0) + units };
}

/**
 * True while an expedition to this site is under way. Launching it again replaces the running expedition's entry, so
 * the player would pay the launch cost and an action and get nothing new. A finished or aborted one may be relaunched.
 */
export function v99ExpeditionAlreadyLaunched(world: unknown, siteId: unknown): boolean {
  if (!v99IsRecord(world) || !v99IsRecord(world.activeExpeditions) || typeof siteId !== 'string' || !siteId) return false;
  const entry: unknown = world.activeExpeditions[siteId];
  if (!v99IsRecord(entry)) return false;
  return entry.status !== 'completed' && entry.status !== 'failed' && entry.status !== 'aborted';
}

/**
 * Everything the play screen's advice reads from one ranked action: what its card shows (name, cost, benefit, risk,
 * reason, button) and what decides whether it is the recommended one. The cohesion view is rebuilt only when its
 * signature changes, so the signature has to cover all of it: two different actions can share an id (the trade slot is
 * "Sell Coral" now and "Sell Opals" after the sale; the travel slot names a new destination after every move).
 */
export function v99CardSignatureOf(c: ContextualActionCandidate): Array<string | number | boolean | null> {
  const reasons: string[] = Array.isArray(c.reasons) ? c.reasons : [];
  return [
    c.id, c.legal, Math.round(c.relevance), c.label, c.apCost ?? null, c.costEstimate ?? null, c.benefit ?? null, c.risk ?? null,
    reasons[0] || c.backgroundReason || c.description || null, c.icon ?? null, c.urgency ?? null, c.confidence ?? null,
    c.execution ? c.execution.kind : null, c.navigation && typeof c.navigation.label === 'string' ? c.navigation.label : null,
    c.strategyAlignment ? c.strategyAlignment.label : null, c.backgroundRank ?? null, c.objectiveRelation ?? null
  ];
}

/**
 * What a card's main button says. "Do It" is kept for a card whose button carries out the action it names; a card that
 * only opens a screen (the next step of a goal, a "show cash actions" hint) says so instead of promising to do it.
 */
export function v99PrimaryButtonLabel(c: { label?: string; execution?: { kind?: string } | null; navigation?: { label?: string } | null } | null | undefined): string {
  const kind = c && c.execution ? c.execution.kind : undefined;
  if (kind === 'copilot_candidate') return 'Do It';
  if (kind === 'end_turn') return 'End Turn';
  const nav = c && c.navigation && typeof c.navigation.label === 'string' ? c.navigation.label.trim() : '';
  return nav && nav.length <= 24 && nav !== String((c && c.label) || '').trim() ? nav : 'Open';
}

/** The cost line of an action card: "1 action · $350", "free action", or "Free" when the card costs nothing to open. */
export function v99ActionCostLabel(apCost: number | null | undefined, moneyLabel: string | null | undefined): string {
  const action = apCost === null || apCost === undefined ? null : apCost === 0 ? 'free action' : `${apCost} action${apCost === 1 ? '' : 's'}`;
  return [action, moneyLabel || null].filter(Boolean).join(' · ') || 'Free';
}

/**
 * Sets every candidate's action cost (and the matching expected change) from the rules instead of a literal. A
 * candidate that carries its own cost in parameters.apCost (the market purchase) keeps it.
 */
export function v99NormalizeCandidateActionCosts(candidates: CoPilotActionCandidate[], actor: V99AdviceActorView | null | undefined, settings: unknown): void {
  for (const c of candidates) {
    if (!c) continue;
    const explicit: unknown = c.parameters ? c.parameters.apCost : undefined;
    const cost = typeof explicit === 'number' && Number.isFinite(explicit) ? Math.max(0, explicit) : v99CandidateRuleApCost(c.actionType, actor, settings);
    c.apCost = cost;
    c.expectedStateDelta = { ...c.expectedStateDelta, apDelta: cost > 0 ? -cost : 0 };
  }
}

// ---- What a sale pays and a purchase costs ----------------------------------------------------------------------------

/** A regional event as the sale price reads it. */
export interface V99MarketEventView { region?: string; effect?: { resourcePrice?: Record<string, number> | null } | null }

export interface V99SellPriceInput {
  resource: string;
  /** The market's price for the item today (what the Sell Market lists), before the seller's modifiers. */
  listPrice: number;
  /** Where the sale happens. */
  region: string;
  /** Units of this item already sold into the market (gameState.supplyDemand[resource]). */
  unitsAlreadySold: number;
  activeEvents: unknown;
  season: string | null | undefined;
  seller: V99AdviceActorView | null | undefined;
  /** Adaptive-handicap modifiers (both false unless the player opted into them). */
  isUnderdog: boolean;
  leaderTax: boolean;
  approachesEnabled: boolean;
  sabotageEnabled: boolean;
}

export interface V99SellPriceResult { finalPrice: number; regionalBonus: number; supplyDemandMod: number }

/** Regional demand: goods that are not local to a region sell for more there (food in the outback, luxury in the cities, energy in industry). */
export function v99RegionalDemandBonus(resource: string, region: string): number {
  const category = RESOURCE_CATEGORIES[resource];
  const local = REGIONAL_RESOURCES[region] || [];
  if (!local.includes(resource)) {
    if (category === 'food' && ['WA', 'SA', 'NT'].includes(region)) return 1.2;
    if (category === 'luxury' && ['NSW', 'VIC', 'ACT'].includes(region)) return 1.15;
    if (category === 'energy' && ['NSW', 'VIC', 'QLD'].includes(region)) return 1.1;
  }
  return 1.0;
}

/** Oversupply: every unit already sold lowers the price by 1%, to at most 25%. */
export function v99SupplyDemandModifier(unitsAlreadySold: number): number {
  return ruleOversupply(Number(unitsAlreadySold) || 0);
}

/**
 * What selling one unit pays. This is THE sale price: sellResource (the Sell Market) charges it and the "Sell …"
 * recommendation quotes it, so the card, the market and "Do It" always agree. Pure: same inputs, same price.
 */
export function v99ComputeSellPrice(i: V99SellPriceInput): V99SellPriceResult {
  const seller: V99AdviceActorView = i.seller || {};
  const region = String(i.region || '');
  const regionalBonus = v99RegionalDemandBonus(i.resource, region), supplyDemandMod = v99SupplyDemandModifier(i.unitsAlreadySold);

  const events: number[] = [];
  (Array.isArray(i.activeEvents) ? (i.activeEvents as V99MarketEventView[]) : []).forEach(event => {
    const multiplier = event && event.effect && event.effect.resourcePrice ? event.effect.resourcePrice[i.resource] : undefined;
    // Good standing where the event is strengthens a favourable price (exactly 1× at reputation 50); approaches off → as is.
    if (multiplier) events.push(i.approachesEnabled && event.region === region ? scaleFavourableEventMultiplier(multiplier, getActorRegionalReputation(seller, String(event.region))) : multiplier);
  });
  const seasonMod: unknown = i.season ? SEASON_EFFECTS[i.season]?.resourcePriceModifier?.[RESOURCE_CATEGORIES[i.resource]] : undefined;

  // What the seller brings, in the order in which each share is rounded down.
  const own: number[] = [];
  if (i.isUnderdog) own.push(1.15);
  if (i.leaderTax) own.push(0.95);
  const sale = kernelTalentsOf(seller.character).sale;
  if (sale !== 1) own.push(sale);
  if (CRAFTING_RECIPES.some(recipe => recipe.output === i.resource)) {
    const effect = seller.character && seller.character.craftingBonus ? seller.character.craftingBonus.effect : null;
    if (effect && effect.sellBonus) own.push(1 + effect.sellBonus);
    if (effect && effect.qualityBonus) own.push(1 + effect.qualityBonus);
  }
  if (Array.isArray(seller.masteryUnlocks) && seller.masteryUnlocks.includes('Investment Genius')) own.push(1.15);
  if (i.sabotageEnabled) {
    const sabotageMultiplier = getSabotageSellMultiplier(Array.isArray(seller.debuffs) ? (seller.debuffs as Array<{ type: string; remainingDays: number }>) : undefined);
    if (sabotageMultiplier < 1) own.push(sabotageMultiplier);
  }

  const finalPrice = ruleSale(Number(i.listPrice) || 0, regionalBonus, supplyDemandMod, events, typeof seasonMod === 'number' && seasonMod ? seasonMod : 1, own);
  return { finalPrice, regionalBonus, supplyDemandMod };
}

/** The price the Sell Market lists for an item today (the live market price, else its base price). */
export function v99MarketListPrice(resource: string, resourcePrices: Record<string, number> | null | undefined): number {
  return (resourcePrices ? resourcePrices[resource] : 0) || getResourceMarketPrice(resource) || 100;
}

/**
 * The adaptive-handicap sale modifiers for the human seller, exactly as the Sell Market applies them: only in a 1v1
 * rival match and only when the player opted into adaptive handicaps; +15% while behind on net worth, −5% while more
 * than twice as rich as the rival.
 */
export function v99HumanSellHandicap(world: V99AdviceWorldView | null | undefined, human: V99AdviceActorView | null | undefined, rival: V99AdviceActorView | null | undefined, settings: unknown): { isUnderdog: boolean; leaderTax: boolean } {
  if (!world || world.selectedMode !== 'ai' || !allowsAdaptiveHandicap(settings)) return { isUnderdog: false, leaderTax: false };
  const mine = calculateNetWorth(human, world.resourcePrices);
  const theirs = calculateNetWorth(rival, world.resourcePrices);
  return { isUnderdog: mine < theirs, leaderTax: mine > theirs && (theirs > 0 ? mine / theirs : 1) > 2 };
}

/** Quotes what the human would be paid for one unit of each item here and now (the handicap is worked out once). */
export function v99MakeSaleQuoter(actor: V99AdviceActorView, world: V99AdviceWorldView | null | undefined, settings: V99AdviceSettingsView | null | undefined, rival: V99AdviceActorView | null | undefined): (resource: string) => { listPrice: number; price: number } {
  const handicap = v99HumanSellHandicap(world, actor, rival, settings);
  const region = String(actor.currentRegion || '');
  return (resource: string) => {
    const listPrice = v99MarketListPrice(resource, world ? world.resourcePrices : null);
    const price = v99ComputeSellPrice({
      resource, listPrice, region,
      unitsAlreadySold: Number(world && world.supplyDemand ? world.supplyDemand[resource] : 0) || 0,
      activeEvents: world ? world.activeEvents : null, season: world ? world.season : null, seller: actor,
      isUnderdog: handicap.isUnderdog, leaderTax: handicap.leaderTax,
      approachesEnabled: Boolean(settings && settings.challengeApproachesEnabled === true), sabotageEnabled: Boolean(settings && settings.sabotageEnabled)
    }).finalPrice;
    return { listPrice, price };
  };
}

/** What one unit costs in the Resource Market, tariff included — the same sum buyResourceFromMarket charges. */
export function v99MarketBuyUnitPrice(resource: string, actorId: string, region: string, tariffState: unknown, options?: V101StateQuoteOptions): number {
  // V10.1 (SECTION 20BB): in a V10.1 match a unit costs what v101QuoteMarketPurchase says (live price, region and season, tariff, purchase pressure); older matches keep the flat sum.
  if (isV101Match(tariffState)) return v101QuotePurchaseFromState(resource, 1, actorId, region, tariffState, options).first;
  return Math.round(getResourceMarketPrice(resource) * (1 + calculateRegionalTariffRate(actorId, region, tariffState)));
}

// ---- Candidates that describe a real action ---------------------------------------------------------------------------

export interface V99TradeCandidateInput {
  /** Candidate id (the generator's makeId(4, 'trade')). */
  id: string;
  actor: V99AdviceActorView;
  world: V99AdviceWorldView | null | undefined;
  settings: V99AdviceSettingsView | null | undefined;
  rival: V99AdviceActorView | null | undefined;
  /** The state object the Resource Market hands to the tariff rule (the reducer state). */
  tariffState: unknown;
  /** Settings the action costs are read from. */
  apSettings: unknown;
  wealthGoal: boolean;
  /** V10.1 (SECTION 20BB): the cash on hand and the cash the advice never spends; a V10.1 purchase card sizes its quantity to what is left (absent = the actor's money, no reserve). */
  cash?: number;
  reserve?: number;
  /** V10.1 (SECTION 20BB): the most one action may spend (the Co-Pilot's per-action cap); the card never proposes a purchase above it. */
  spendCap?: number;
}

/**
 * The market candidate. With a real resource in the inventory it is a sale of the best-priced one, quoted at exactly
 * what the Sell Market pays (crafted goods and equipment are never offered for sale here). Otherwise it is a purchase
 * of a real Resource Market item at its real price, and only legal when that item resells here for more than it costs
 * today — buying to lose money is never advice.
 */
export function v99BuildTradeCandidate(i: V99TradeCandidateInput): CoPilotActionCandidate {
  const actor = i.actor || {};
  const actorId = String(actor.id || 'player');
  const region = String(actor.currentRegion || 'NSW');
  const inventory: string[] = Array.isArray(actor.inventory) ? actor.inventory.filter((x): x is string => typeof x === 'string') : [];
  const quote = v99MakeSaleQuoter(actor, i.world, i.settings, i.rival);
  const base = { id: i.id, category: 'resource_trading', categoryIndex: 4, categoryName: 'Resource Management / Trade', riskFactor: 10, longTermScore: 75 };

  const sellable = Array.from(new Set(inventory.filter(item => Boolean(RESOURCE_CATEGORIES[item])))).sort();
  if (sellable.length > 0) {
    let item = sellable[0];
    let best = quote(item);
    for (const other of sellable.slice(1)) {
      const q = quote(other);
      if (q.price > best.price) { item = other; best = q; }
    }
    const apCost = v99CandidateRuleApCost('sell', actor, i.apSettings);
    if (isV101Match(i.tariffState)) {
      // V10.1 (SECTION 20BB): the card sells the whole stack of the best item in one go (a sale is one free action whatever the number of units), at the Sell Market's own
      // unit-by-unit quote — the old card sold one unit per press, after a purchase of many.
      const held = inventory.filter(x => x === item).length;
      const bulk = v101MakeBulkSaleQuoter(actor, i.world, i.settings, i.rival)(item, held);
      return {
        ...base,
        title: held > 1 ? `Sell ${held} × ${item} (${fmtMoney(bulk.total)})` : `Sell ${item} ($${best.price})`,
        description: held > 1 ? `Sell all ${held} ${item} here today, one price after another (${fmtMoney(bulk.first)} down to ${fmtMoney(bulk.last)} each).` : `Sell 1 ${item} at today's price here.`,
        actionType: 'sell',
        apCost,
        costEstimate: 0,
        expectedOutcome: `Earn ${fmtMoney(bulk.total)} from ${held} ${item}`,
        utilityScore: i.wealthGoal ? 88 : 82,
        rewardScore: 85,
        expectedStateDelta: { cashDelta: bulk.total, apDelta: apCost > 0 ? -apCost : 0 },
        isValid: bulk.total > 0,
        invalidationReason: bulk.total > 0 ? undefined : `${item} has no sale value here today`,
        adviceReason: held > 1 ? `${held} sell for ${fmtMoney(bulk.total)} here today` : `sells for $${best.price} here today`,
        parameters: { item, resource: item, commodity: item, quantity: held, price: best.price, unitPrice: best.price, listPrice: best.listPrice, countsAsMarketSale: true, v101TotalValue: bulk.total }
      };
    }
    return {
      ...base,
      title: `Sell ${item} ($${best.price})`,
      description: `Sell 1 ${item} at today's price here.`,
      actionType: 'sell',
      apCost,
      costEstimate: 0,
      expectedOutcome: `Earn $${best.price} from 1 ${item}`,
      utilityScore: i.wealthGoal ? 88 : 82,
      rewardScore: 85,
      expectedStateDelta: { cashDelta: best.price, apDelta: apCost > 0 ? -apCost : 0 },
      isValid: best.price > 0,
      invalidationReason: best.price > 0 ? undefined : `${item} has no sale value here today`,
      adviceReason: `sells for $${best.price} here today`,
      parameters: { item, resource: item, commodity: item, quantity: 1, price: best.price, unitPrice: best.price, listPrice: best.listPrice, countsAsMarketSale: true }
    };
  }

  if (isV101Match(i.tariffState)) {
    // V10.1 (SECTION 20BB): the item AND the quantity are chosen together, by the total profit of buying that many and selling them here, one unit at a time,
    // at the prices the Resource Market charges and the Sell Market pays (v101ChooseTradeBuy). The old card chose the best one-unit margin and said "1 unit".
    const stateOptions: V101StateQuoteOptions = { buyer: actor, approachesEnabled: Boolean(i.settings && i.settings.challengeApproachesEnabled === true), settings: i.settings, rival: i.rival };
    const bulkSale = v101MakeBulkSaleQuoter(actor, i.world, i.settings, i.rival);
    const cash = Number.isFinite(Number(i.cash)) ? Number(i.cash) : Number(actor.money) || 0;
    const room = MAX_INVENTORY - inventory.length;
    const best = v101ChooseTradeBuy({
      resources: RESOURCE_MARKET_RESOURCES, maxUnits: room, cash: Math.min(cash - Math.max(0, Number(i.reserve) || 0), Number.isFinite(Number(i.spendCap)) ? Number(i.spendCap) : Infinity),
      buyQuote: (resource, quantity) => v101QuotePurchaseFromState(resource, quantity, actorId, region, i.tariffState, stateOptions), saleQuote: bulkSale
    });
    const apCost101 = v99MarketBuyActionCost(actor, i.apSettings);
    const blocker101 = inventory.length >= MAX_INVENTORY ? `Inventory is full (${MAX_INVENTORY}/${MAX_INVENTORY})` : !best ? 'Nothing in the Resource Market resells here for more than it costs today' : null;
    const item101 = best ? best.resource : '';
    return {
      ...base,
      title: best ? `Buy ${best.quantity} × ${best.resource} (${fmtMoney(best.buyTotal)}) to resell` : 'Purchase Market Commodities',
      description: best
        ? `${best.quantity} ${best.resource} cost ${fmtMoney(best.buyTotal)} in the Resource Market (every unit bought makes the next dearer) and sell here for ${fmtMoney(best.saleTotal)} in all.`
        : 'Buy a commodity in the Resource Market to resell when its price is higher.',
      actionType: 'buy_market',
      apCost: apCost101,
      costEstimate: best ? best.buyTotal : 0,
      expectedOutcome: best ? `${best.quantity} ${best.resource} to sell here for ${fmtMoney(best.saleTotal)} (+${fmtMoney(best.profit)} after the sale)` : 'Acquire 1 unit of commodity inventory',
      utilityScore: best && best.profit >= 50 ? (i.wealthGoal ? 86 : 76) : 70,
      rewardScore: 80,
      expectedStateDelta: { cashDelta: best ? -best.buyTotal : 0, apDelta: apCost101 > 0 ? -apCost101 : 0 },
      isValid: !blocker101,
      invalidationReason: blocker101 || undefined,
      adviceReason: best ? `${best.quantity} cost ${fmtMoney(best.buyTotal)}, sell here for ${fmtMoney(best.saleTotal)} today` : undefined,
      parameters: { item: item101, resource: item101, commodity: item101, quantity: best ? best.quantity : 1, price: best ? best.buyFirst : 0, unitPrice: best ? best.buyFirst : 0, apCost: apCost101, v101TotalCost: best ? best.buyTotal : 0, countsAsMarketPurchase: true }
    };
  }

  let pick: { resource: string; cost: number; resale: number; margin: number } | null = null;
  for (const resource of RESOURCE_MARKET_RESOURCES) { // sorted: the first of equal margins wins, so the pick is stable
    const cost = v99MarketBuyUnitPrice(resource, actorId, region, i.tariffState);
    const resale = quote(resource).price;
    if (!pick || resale - cost > pick.margin) pick = { resource, cost, resale, margin: resale - cost };
  }
  const apCost = v99MarketBuyActionCost(actor, i.apSettings);
  const worthIt = Boolean(pick && pick.margin > 0);
  const blocker = !pick ? 'The Resource Market has nothing for sale'
    : inventory.length >= MAX_INVENTORY ? `Inventory is full (${MAX_INVENTORY}/${MAX_INVENTORY})`
      : !worthIt ? 'Nothing in the Resource Market resells here for more than it costs today'
        : null;
  const resource = pick ? pick.resource : '';
  const cost = pick ? pick.cost : 0;
  return {
    ...base,
    title: pick && worthIt ? `Buy ${pick.resource} ($${pick.cost}) to resell` : 'Purchase Market Commodities',
    description: pick && worthIt
      ? `${pick.resource} costs $${pick.cost} in the Resource Market and sells here for $${pick.resale} today.`
      : 'Buy a commodity in the Resource Market to resell when its price is higher.',
    actionType: 'buy_market',
    apCost,
    costEstimate: cost,
    expectedOutcome: pick && worthIt ? `1 ${pick.resource} to sell here for $${pick.resale} (+$${pick.margin} after the sale)` : 'Acquire 1 unit of commodity inventory',
    // A resale margin smaller than a day's wage ranks below "Work for Wages"; a real bargain keeps the old strength.
    utilityScore: pick && pick.margin >= 50 ? (i.wealthGoal ? 86 : 76) : 70,
    rewardScore: 80,
    expectedStateDelta: { cashDelta: -cost, apDelta: apCost > 0 ? -apCost : 0 },
    isValid: !blocker,
    invalidationReason: blocker || undefined,
    adviceReason: pick && worthIt ? `costs $${pick.cost}, sells here for $${pick.resale} today` : undefined,
    parameters: { item: resource, resource, commodity: resource, quantity: 1, price: cost, unitPrice: cost, apCost }
  };
}

export interface V99EquipmentCandidateInput {
  /** Candidate id (the generator's makeId(10, 'victory_path')). */
  id: string;
  actor: V99AdviceActorView;
  /** The state object the equipment shop prices against (the reducer state). */
  world: unknown;
  settings: V99AdviceSettingsView | null | undefined;
  apSettings: unknown;
  cash: number;
}

/**
 * The equipment candidate: the cheapest shop item the actor does not own, at the shop's real price, under the shop's
 * own rules (the shop must be switched on, NSW or VIC only, no duplicates, standing, affordable). It used to "buy"
 * an item that is not in the shop for a made-up $600.
 */
export function v99BuildEquipmentCandidate(i: V99EquipmentCandidateInput): CoPilotActionCandidate {
  const actor = i.actor || {};
  const actorId = String(actor.id || 'player');
  const region = String(actor.currentRegion || '');
  const owned: unknown[] = Array.isArray(actor.equipment) ? actor.equipment : [];
  const priced = SHOP_ITEMS
    .map(item => ({ item, cost: applyReputationToShopPrice(getEffectiveItemCost(item, actor, i.world), actor, region, i.settings) }))
    .sort((a, b) => (a.cost - b.cost) || (a.item.id < b.item.id ? -1 : a.item.id > b.item.id ? 1 : 0));
  const available = priced.filter(p => !owned.includes(p.item.id));
  const pick = available[0] || null;
  const shown = pick || priced[0];
  const standing = i.settings && i.settings.regionalStandingEnabled ? getRegionalRecruitmentAvailability(actorId, region, i.world) : null;
  const blocker = !(i.settings && i.settings.equipmentShopEnabled) ? 'The equipment shop is switched off in this match'
    : !EQUIPMENT_SHOP_REGIONS.includes(region) ? 'Equipment shop is only available in NSW or VIC.'
      : !pick ? 'Equipment already owned'
        : standing && !standing.available ? (standing.reason || 'Your standing here is too low for the equipment shop')
          : i.cash < pick.cost ? 'Insufficient cash for equipment'
            : v99TooLateToPayBack('buy_equipment', i.world, i.settings); // A2: gear bought on the last day can give nothing back
  const apCost = v99CandidateRuleApCost('buy_equipment', actor, i.apSettings);
  return {
    id: i.id,
    category: 'special_abilities',
    categoryIndex: 10,
    categoryName: 'Victory Path Action',
    title: `Buy ${shown.item.name} ($${shown.cost})`,
    description: `${shown.item.description} — from the equipment shop (NSW or VIC).`,
    actionType: 'buy_equipment',
    apCost,
    costEstimate: shown.cost,
    expectedOutcome: shown.item.description,
    utilityScore: 78,
    riskFactor: 20,
    rewardScore: 70,
    longTermScore: 88,
    expectedStateDelta: { cashDelta: -shown.cost, apDelta: apCost > 0 ? -apCost : 0 },
    isValid: !blocker,
    invalidationReason: blocker || undefined,
    parameters: { item: shown.item.id, itemId: shown.item.id, itemName: shown.item.name, cost: shown.cost }
  };
}

/** True for a real shop item. The canonical purchase keeps real equipment out of the sellable inventory, as the shop does. */
export function v99IsShopEquipmentId(itemId: unknown): boolean {
  return typeof itemId === 'string' && SHOP_ITEMS.some(item => item.id === itemId);
}

// ---- How the player's "Do It" is carried out --------------------------------------------------------------------------

/** 'canonical' = the engine executor; the others are done exactly as the player would do them by hand. */
export type V99DoItRoute = 'travel' | 'sell' | 'buy_market' | 'buy_equipment' | 'challenge' | 'challenge_approach' | 'region_deposit' | 'canonical';

/**
 * Travel, selling, the Resource Market and the equipment shop each have a hand-operated path with its own rules
 * (arrival resource and perk rolls, live prices, tariffs, notices). When the PLAYER presses "Do It" those run, so
 * the button and the dialog can never disagree. Everything else, and the Co-Pilot when it is in control, uses the
 * canonical executor.
 */
export function v99HumanDoItRoute(actionType: unknown): V99DoItRoute {
  const type = String(actionType || '');
  // A2: a challenge is taken the way the Challenges dialog takes it (the same roll, payout, streaks, records and notices).
  // W4B: a region stake is the Region Control panel's own deposit (its minimum, its action cost, its notices and control history).
  return type === 'travel' || type === 'sell' || type === 'buy_market' || type === 'buy_equipment' || type === 'challenge' || type === 'challenge_approach' || type === 'region_deposit' ? type : 'canonical';
}

/**
 * Carries out a by-hand route with the play screen's own handlers. Returns false when the handler for the route is
 * not there (then the canonical executor is used instead).
 */
export function v99RunHumanDoIt(route: V99DoItRoute, hands: V99HumanDoItHandlers, candidate: { targetId?: unknown; parameters?: unknown }): boolean {
  const p = v99IsRecord(candidate.parameters) ? candidate.parameters : {};
  if (route === 'travel') { hands.travel(String(candidate.targetId || p.region || '')); return true; }
  // V10.1 (SECTION 20BB): the recommendation names a quantity (a V10.1 card sells the stack / buys N); an older card has none, and the handlers get what they always got.
  if (route === 'sell') { if (Number(p.quantity) > 1) hands.sell(String(p.item || ''), Number(p.listPrice) || 0, Math.floor(Number(p.quantity))); else hands.sell(String(p.item || ''), Number(p.listPrice) || 0); return true; }
  if (route === 'buy_market') { if (Number(p.quantity) > 1) hands.buy(String(p.item || ''), Math.floor(Number(p.quantity))); else hands.buy(String(p.item || '')); return true; }
  if (route === 'buy_equipment') { hands.buyEquipment(String(p.itemId || p.item || '')); return true; }
  if (route === 'challenge') {
    if (p.touristRetry === true) { if (!hands.touristRetry) return false; hands.touristRetry(); return true; } // W4A (f3-01): the free retry is the button's own handler
    const c: unknown = p.challenge;
    if (!hands.challenge || p.resolveRoll !== true || !v99IsRecord(c) || typeof c.name !== 'string') return false;
    hands.challenge({ name: c.name, type: String(c.type || ''), difficulty: Number(c.difficulty) || 1, reward: Number(c.reward) || 1, challengeId: typeof c.challengeId === 'string' ? c.challengeId : undefined }, Number(p.wager) || 0);
    return true;
  }
  if (route === 'challenge_approach') {
    if (!hands.challengeApproach || typeof p.challengeId !== 'string' || typeof p.approachId !== 'string') return false;
    hands.challengeApproach(p.challengeId, p.approachId, Number(p.wager) || 0);
    return true;
  }
  if (route === 'region_deposit') {
    const amount = Math.floor(Number(p.amount) || 0);
    if (!hands.stakeRegion || typeof p.region !== 'string' || !(amount > 0)) return false;
    hands.stakeRegion(p.region, amount);
    return true;
  }
  return false;
}

/** The play screen's own handlers and prices, handed to "Do It" (re-assigned every render; null outside a match). */
export interface V99HumanDoItHandlers {
  travel: (region: string) => void;
  sell: (resource: string, listPrice: number, quantity?: number) => void; // V10.1 (SECTION 20BB): the optional quantity is the whole stack a V10.1 card sells
  buy: (resource: string, quantity?: number) => boolean; // V10.1 (SECTION 20BB): the optional quantity is the N a V10.1 card buys
  buyEquipment: (itemId: string) => void;
  /** What the Travel dialog would charge for this trip right now. */
  travelCost: (toRegion: string) => number;
  /** A2: takes a challenge exactly as the Challenges dialog's "Take Challenge" does, at this wager. */
  challenge?: (challenge: V99ChallengeOffer, wager: number) => void;
  /** A2: takes a challenge through one of its approaches, exactly as the approach picker does. */
  challengeApproach?: (challengeId: string, approachId: string, wager: number) => void;
  /** A2: the Challenges dialog's own odds for a challenge. */
  challengeChance?: (challenge: V99ChallengeOffer) => number;
  /** A2: the approach picker's own plans for a challenge at a wager (null when the challenge is unknown). */
  approachPlans?: (def: ChallengeDefinition, wager: number) => ChallengeApproachPlan[] | null;
  /** W3F1: presses the Emergency Loan quick action (it states the terms and asks before anything is borrowed). */
  emergencyLoan?: () => void;
  /** W3F1: presses the Repay Loan quick action. */
  repayLoan?: () => void;
  /** W4B: stakes `amount` in `region` exactly as the Region Control panel's "Deposit Money" does (only where the player stands). */
  stakeRegion?: (region: string, amount: number) => void;
  /** W4A (f3-01): presses the play screen's own "Retry (+20%, no action)" button (the Tourist's second chance). */
  touristRetry?: () => void;
}

/** Identifies "this action on this target" for one turn (which candidate was pressed; which one failed). */
export function v99DoItSignature(candidate: { actionType?: unknown; targetId?: unknown; parameters?: unknown } | null | undefined): string {
  if (!candidate) return '';
  const p = v99IsRecord(candidate.parameters) ? candidate.parameters : {};
  return `${String(candidate.actionType || '')}:${String(candidate.targetId || '')}:${String(p.item || p.contractId || p.projectId || '')}`;
}

/** Candidates that could not be completed this turn (kept in component state, never saved). */
export interface V99FailedDoItMemory { turnKey: string; signatures: string[] }

export const V99_NO_FAILED_DO_IT: V99FailedDoItMemory = { turnKey: '', signatures: [] };

export function v99DoItTurnKey(state: { turnCounter?: unknown; day?: unknown } | null | undefined): string {
  return `${Number(state && state.turnCounter) || 0}|${Number(state && state.day) || 0}`;
}

export function v99RememberFailedDoIt(memory: V99FailedDoItMemory | null | undefined, turnKey: string, signature: string): V99FailedDoItMemory {
  const current = memory && memory.turnKey === turnKey ? memory.signatures : [];
  return { turnKey, signatures: !signature || current.includes(signature) ? current : [...current, signature] };
}

/**
 * Marks the candidates that already failed this turn as unavailable, so the same dead recommendation is not offered
 * again until the turn changes. Returns the SAME array when there is nothing to mark.
 */
export function v99MarkFailedDoItCandidates<T extends { actionType?: unknown; targetId?: unknown; parameters?: unknown; isValid?: boolean; invalidationReason?: string }>(candidates: T[] | null | undefined, memory: V99FailedDoItMemory | null | undefined, turnKey: string): T[] {
  const list = candidates || [];
  if (!memory || memory.turnKey !== turnKey || memory.signatures.length === 0) return list;
  if (!list.some(c => c && c.isValid !== false && memory.signatures.includes(v99DoItSignature(c)))) return list;
  return list.map(c => (c && c.isValid !== false && memory.signatures.includes(v99DoItSignature(c))
    ? { ...c, isValid: false, invalidationReason: 'Could not be completed this turn' }
    : c));
}

// ---- What the player is told ------------------------------------------------------------------------------------------

/**
 * Turns an executor / verifier failure into one plain sentence. The technical reason never reaches the player (it
 * stays in the Activity Ledger payload). A failed action costs nothing, and the sentence says so.
 */
export function describeActionFailureForPlayer(raw: string | null | undefined, ctx?: { title?: string | null }): string {
  const title = String((ctx && ctx.title) || '').trim() || 'That move';
  const reason = String(raw || '');
  if (/NOT_HUMAN_PLAYER_TURN/i.test(reason)) return `${title} is only available on your turn. Nothing was spent.`;
  if (/reserve|insufficient|not enough|afford|spend(ing)? cap|maximum spend/i.test(reason)) return `${title} could not be completed — there is not enough spare cash for it right now. Nothing was spent.`;
  if (/PERMISSION|AUTHORITY|GUARDIAN|blocked|disabled|not permit/i.test(reason)) return `${title} is switched off by your assistant settings. Nothing was spent.`;
  return `${title} could not be completed. Nothing was spent.`;
}

/**
 * The line announcing a completed "Do It". When the player pressed the button it is their move ("You chose: …");
 * the Co-Pilot wording is kept for a takeover session, where the Co-Pilot really is acting.
 */
export function v99DoItAnnouncement(title: string, coPilotSessionActive: boolean, cashDelta?: number | null): string {
  const delta = typeof cashDelta === 'number' && Number.isFinite(cashDelta) && cashDelta !== 0 ? ` (${cashDelta > 0 ? '+' : '−'}${fmtMoney(Math.abs(cashDelta))})` : '';
  return `${coPilotSessionActive ? 'Accepted Co-Pilot move' : 'You chose'}: ${title}${delta}`;
}

// ---- Bringing an executor result back into the match ------------------------------------------------------------------

/** Whose turn it is and which screen is showing: an action never changes these, so they are never copied back. */
export const V99_EXECUTOR_TURN_OWNER_KEYS: readonly string[] = ['currentActorId', 'currentTurn', 'turnCounter', 'roundNumber', 'isAiTurn', 'isAiThinking', 'turnOrder', 'gameMode', 'selectedMode', 'day'];

/**
 * Keys that belong to the executor's canonical envelope, not to the match state. V9.8's "Do It" merged all of them
 * into the live state (and so into every later save): a nested copy of the game, stale copies of the player, the
 * rival and both settings objects, and a teamsById that made a solo match behave like a team match.
 */
export const V99_EXECUTOR_ENVELOPE_KEYS: readonly string[] = [
  'achievements', 'activeActorId', 'activeReconMissions', 'activeTimelineId', 'aiPlayer', 'aiRelationshipState', 'approvals', 'careerProfile',
  'counters', 'determinismReports', 'deterministicCounters', 'eventLogs', 'expeditionCampaigns', 'expeditionTargets', 'fogOfWarState',
  'gameSettings', 'gameState', 'intelInvestments', 'intelReports', 'lastMigrationResult', 'ledger', 'markets', 'match', 'mode', 'player',
  'regions', 'replay', 'replayBranchTree', 'rng', 'sequences', 'settings', 'teamStateMap', 'teamsById', 'treasury', 'turn', 'whatIfTimelines'
];

/** Actor maps a team match legitimately keeps in the match state (a solo match keeps its actors in their own stores). */
export const V99_EXECUTOR_TEAM_KEYS: readonly string[] = ['actorsById', 'teamsById', 'teamStateMap'];

function v99JsonEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  try { return JSON.stringify(a) === JSON.stringify(b); } catch { return false; }
}

/**
 * The engine numbers its ledger events from a counter that is not part of the match state, so two actions can both
 * produce "match:glevt:1". When the newest event's id is already taken it gets a suffix, keeping ids unique.
 */
export function v99EnsureUniqueLedgerHeadId(prevLedger: unknown, postLedger: unknown): unknown {
  if (!v99IsRecord(postLedger) || !Array.isArray(postLedger.events) || postLedger.events.length === 0) return postLedger;
  const head: unknown = postLedger.events[0];
  if (!v99IsRecord(head) || typeof head.id !== 'string') return postLedger;
  const taken = new Set<string>();
  const prevEvents: unknown[] = v99IsRecord(prevLedger) && Array.isArray(prevLedger.events) ? prevLedger.events : [];
  prevEvents.forEach(e => { if (v99IsRecord(e) && typeof e.id === 'string') taken.add(e.id); });
  if (!taken.has(head.id)) return postLedger;
  let n = 2;
  while (taken.has(`${head.id}:${n}`)) n += 1;
  return { ...postLedger, events: [{ ...head, id: `${head.id}:${n}` }, ...postLedger.events.slice(1)] };
}

/**
 * Projects an executor result onto the live match state: the payload holds ONLY the keys the match state already
 * has and whose content the action really changed. Never the turn-owner fields, never the canonical envelope, and
 * in a solo match never the actor maps. Unchanged slices keep their identity, so nothing else re-renders, the state
 * does not grow, and a save made afterwards is the size it was before.
 */
export function v99ProjectExecutorStateOntoMatchState(prev: Record<string, unknown> | null | undefined, post: Record<string, unknown> | null | undefined, options?: { teamMode?: boolean }): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  if (!prev || !post) return payload;
  const teamMode = Boolean(options && options.teamMode === true);
  const keys = Array.from(new Set([...(teamMode ? [...Object.keys(prev), ...V99_EXECUTOR_TEAM_KEYS] : Object.keys(prev)), 'purchasePressure'])); // V10.1 (SECTION 20BB): a V10.1 optional key the engine writes (purchasePressure) is carried back even when the match had none yet
  for (const key of keys) {
    if (V99_EXECUTOR_TURN_OWNER_KEYS.includes(key)) continue;
    const teamKey = V99_EXECUTOR_TEAM_KEYS.includes(key);
    if (teamKey ? !teamMode : V99_EXECUTOR_ENVELOPE_KEYS.includes(key)) continue;
    if (!(key in post) || v99JsonEqual(prev[key], post[key])) continue;
    payload[key] = post[key];
  }
  if ('gameActivityLedger' in payload) payload.gameActivityLedger = v99EnsureUniqueLedgerHeadId(prev.gameActivityLedger, payload.gameActivityLedger);
  return payload;
}

/** Fields the engine caches on its own copy of an actor; they go stale at once and are not part of the actor. */
export const V99_ACTOR_ENGINE_CACHE_KEYS: readonly string[] = ['netWorth'];

/** Projects the executor's copy of the acting actor onto the live actor: only what the action changed. */
export function v99ProjectExecutorActor(prev: Record<string, unknown> | null | undefined, post: Record<string, unknown> | null | undefined): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  if (!post) return payload;
  const before: Record<string, unknown> = prev || {};
  for (const key of Object.keys(post)) {
    if (!(key in before) && V99_ACTOR_ENGINE_CACHE_KEYS.includes(key)) continue;
    if (v99JsonEqual(before[key], post[key])) continue;
    payload[key] = post[key];
  }
  return payload;
}

// ---- Package A2: the advice must be right ---------------------------------------------------------------------------
// A player who followed the game's advice used to finish last: it never proposed a challenge (the action that wins
// matches), it pushed purchases belonging to systems that are switched off in the match, the biggest heading on the
// play screen ("Current focus") was untrue all match long, and alarms fired on the first day of every match. The
// helpers below put the region's challenges into the advice with the numbers the roll itself uses, keep switched-off
// systems out of it, and make the standing texts depend on what is actually the case.

/** A challenge as the Challenges dialog lists it. */
export interface V99ChallengeOffer { name: string; type: string; difficulty: number; reward: number; challengeId?: string }

/** The actor fields the challenge advice reads (all optional: fixtures and old saves are sparse). */
export interface V99ChallengeActorView extends V99AdviceActorView {
  stats?: unknown;
  startingStats?: unknown;
  level?: number;
  completedThisSeason?: unknown;
  challengesCompleted?: unknown;
  challengeMastery?: unknown;
  unlockedChallengeIds?: unknown;
  consecutiveWins?: number;
  overrideFatigue?: number;
  xp?: number;
}

/** The match-state fields the challenge advice reads. */
export interface V99ChallengeWorldView extends V99AdviceWorldView { weather?: string; day?: number }

/** The settings the challenge advice reads. */
export interface V99ChallengeSettingsView extends ChallengeContentSettingsLike, V99AdviceSettingsView {
  dynamicWagerEnabled?: boolean;
  worldRngSeed?: number | string | null;
}

function v99Strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((x): x is string => typeof x === 'string') : [];
}

function v99Finite(value: unknown, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

/** True only when the setting is present and switched off. A context with no such setting (a sparse fixture) is left as it was. */
export function v99SwitchedOff(settings: unknown, key: string): boolean {
  return v99IsRecord(settings) && settings[key] === false;
}

// ---- Challenges in the advice -----------------------------------------------------------------------------------------

/**
 * The challenges this actor can still take in a region: the same list function the Challenges dialog, the challenge
 * board and the rival use (classic list, follow-ups with approaches on, the board with "More challenges"), minus the
 * ones already won this season.
 */
export function v99OpenChallengesFor(actor: V99ChallengeActorView | null | undefined, region: string, world: V99ChallengeWorldView | null | undefined, settings: V99ChallengeSettingsView | null | undefined): V99ChallengeOffer[] {
  if (!actor || !isChallengeRegionCode(region)) return [];
  const season = v99Strings(actor.completedThisSeason);
  const defs = listRegionChallengeDefinitions(region, {
    settings: settings || null, completedNames: v99Strings(actor.challengesCompleted), unlockedIds: sanitizeUnlockedChallengeIds(actor.unlockedChallengeIds),
    day: v99Finite(world ? world.day : undefined, 1) || 1, seed: v99Finite(settings ? settings.worldRngSeed : undefined, 1) || 1, seasonNames: season
  });
  return defs.filter(def => !season.includes(def.name)).map(def => { const c = toLegacyChallenge(def); return { name: c.name, type: c.type, difficulty: c.difficulty, reward: c.reward, challengeId: c.challengeId }; });
}

/**
 * The chance of winning a challenge, from the same formula the roll uses (computeChallengeSuccessChanceCore) fed with
 * the same modifiers the Challenges dialog feeds it: weather, season, regional events, equipment (when the shop is
 * on and the gear is not jammed), the opt-in handicap terms, override fatigue and sabotage.
 */
export function v99ClassicChallengeChance(challenge: V99ChallengeOffer, actor: V99ChallengeActorView, world: V99ChallengeWorldView | null | undefined, settings: V99ChallengeSettingsView | null | undefined, handicap: { isUnderdog: boolean; leaderTax: boolean } | null | undefined): number {
  const type = String(challenge.type || '');
  const debuffs = Array.isArray(actor.debuffs) ? (actor.debuffs as Array<{ type: string; remainingDays: number }>) : undefined;
  const weatherEffect = world && typeof world.weather === 'string' ? v99Finite(WEATHER_EFFECTS[world.weather]?.challengeModifier?.[type], 0) : 0;
  const seasonEffect = world && typeof world.season === 'string' ? v99Finite(SEASON_EFFECTS[world.season]?.challengeModifier?.[type], 0) : 0;
  const eventBonus = regionalEventChallengeBonus(world ? world.activeEvents : null, String(actor.currentRegion || ''), type);
  const sabotage = Boolean(settings && settings.sabotageEnabled);
  const gear = settings && settings.equipmentShopEnabled && !(sabotage && isEquipmentJammed(debuffs)) ? getEquipmentEffects(v99Strings(actor.equipment)) : null;
  return computeChallengeSuccessChanceCore({
    difficulty: v99Finite(challenge.difficulty, 1), type, stats: getActorStats(actor), talents: kernelTalentsOf(actor.character), level: v99Finite(actor.level, 0),
    weatherEffect, seasonEffect, eventBonus, equipmentBonus: gear ? v99Finite(gear.challengeBonus[type], 0) : 0,
    underdogBonus: handicap && handicap.isUnderdog ? 0.1 : 0, leaderPenalty: handicap && handicap.leaderTax ? 0.05 : 0,
    fatiguePenalty: v99Finite(actor.overrideFatigue, 0), sabotagePenalty: sabotage ? getSabotageChallengePenalty(debuffs) : 0,
    oddsCeiling: v101OddsCeilingFor(world) // V10.1 (SECTION 20BB): 85% in a V10.1 match
  });
}

/** What a win pays on a wager: the roll's own payout function (computeChallengeRewardCore) with the actor's streak and mastery. */
export function v99ChallengeWinReward(challenge: V99ChallengeOffer, actor: V99ChallengeActorView, wager: number, leaderPenalty: boolean, payoutFactor?: number): number {
  const mastery = v99IsRecord(actor.challengeMastery) ? v99Finite(actor.challengeMastery[challenge.name], 0) : 0;
  return computeChallengeRewardCore({
    wager, rewardMultiplier: v99Finite(challenge.reward, 1), talents: kernelTalentsOf(actor.character), leaderPenalty,
    luckyStreak: v99Strings(actor.masteryUnlocks).includes('Lucky Streak'), consecutiveWins: v99Finite(actor.consecutiveWins, 0), masteryCount: mastery + 1,
    payoutFactor // V10.1 (SECTION 20BB): the pay curve (absent = 1, the old payout)
  }).reward;
}

/** The most the Challenges dialog lets this actor wager: $500 (the scaled limit with "Bigger wagers") and never more than the cash in hand. */
export function v99MaxChallengeWager(challenge: { difficulty: number }, actor: { money?: number; level?: number }, settings: { dynamicWagerEnabled?: boolean } | null | undefined): number {
  const limit = settings && settings.dynamicWagerEnabled ? Math.min(2000, 500 + v99Finite(actor.level, 0) * 50 + v99Finite(challenge.difficulty, 0) * 100) : 500;
  return Math.max(0, Math.min(Math.floor(v99Finite(actor.money, 0)), limit));
}

/**
 * A sensible wager for these odds: half of the Kelly stake (the share of the bankroll that grows cash fastest), never
 * more than a quarter of the cash in hand, never into the cash reserve, within the dialog's limits, in whole $10.
 * 0 when the odds do not favour the player or the spare cash does not cover the minimum wager.
 */
export function v99SensibleWager(i: { cash: number; reserve: number; maxWager: number; successChance: number; winPerDollar: number }): number {
  const p = Math.max(0, Math.min(1, v99Finite(i.successChance, 0)));
  const b = v99Finite(i.winPerDollar, 0);
  if (!(b > 0) || !(p > 0)) return 0;
  const kelly = p - (1 - p) / b;
  if (!(kelly > 1e-9)) return 0;
  const spare = Math.floor(Math.min(v99Finite(i.maxWager, 0), v99Finite(i.cash, 0) - Math.max(0, v99Finite(i.reserve, 0))));
  if (spare < MINIMUM_WAGER) return 0;
  const stake = Math.min(spare, Math.floor(v99Finite(i.cash, 0) * Math.min(kelly / 2, 0.25)));
  return Math.max(MINIMUM_WAGER, Math.floor(stake / 10) * 10);
}

export interface V99ChallengeQuote {
  successChance: number;
  /** The recommended wager; 0 when the challenge is not worth a wager or cannot be afforded. */
  wager: number;
  /** What a win pays on that wager (on the minimum wager when none is recommended). */
  winReward: number;
  /** The average result of taking it at that wager: chance × payout − (1 − chance) × wager. */
  expectedValue: number;
  /** True when the odds and the payout favour the player at any wager. */
  favourable: boolean;
}

/** Odds, a sensible wager and the payout for one challenge. Pure: the same inputs always give the same quote. */
export function v99QuoteChallenge(i: { challenge: V99ChallengeOffer; actor: V99ChallengeActorView; successChance: number; cash: number; reserve: number; settings: V99ChallengeSettingsView | null | undefined; leaderPenalty: boolean; payoutFactor?: number }): V99ChallengeQuote {
  const winPerDollar = v99ChallengeWinReward(i.challenge, i.actor, 100, i.leaderPenalty, i.payoutFactor) / 100;
  const p = Math.max(0, Math.min(1, v99Finite(i.successChance, 0)));
  const favourable = winPerDollar > 0 && p - (1 - p) / winPerDollar > 1e-9;
  const wager = v99SensibleWager({ cash: i.cash, reserve: i.reserve, maxWager: v99MaxChallengeWager(i.challenge, i.actor, i.settings), successChance: p, winPerDollar });
  const shown = wager > 0 ? wager : MINIMUM_WAGER;
  const winReward = v99ChallengeWinReward(i.challenge, i.actor, shown, i.leaderPenalty, i.payoutFactor);
  return { successChance: p, wager, winReward, expectedValue: p * winReward - (1 - p) * shown, favourable };
}

/** How strongly a challenge is recommended, on the scale the other candidates use: a day's wage ($50) is 70, +$400 on average is the top. */
export function v99ChallengeUtility(expectedValue: number): number {
  return Math.max(70, Math.min(95, Math.round(70 + (v99Finite(expectedValue, 0) - 50) / 8)));
}

export interface V99ChallengeCandidatesInput {
  actor: V99ChallengeActorView;
  world: V99ChallengeWorldView | null | undefined;
  settings: V99ChallengeSettingsView | null | undefined;
  rival: V99AdviceActorView | null | undefined;
  cash: number;
  /** Cash the advice never wagers (the Co-Pilot's minimum cash reserve). */
  reserve: number;
  apSettings: unknown;
  makeId: (catIdx: number, slug: string) => string;
  /** The Challenges dialog's own odds for a challenge (the play screen hands it in; absent elsewhere). */
  liveChance?: ((challenge: V99ChallengeOffer) => number) | null;
  /** The Grand Tour finale, when it is on offer where the actor stands (v99GrandTourFinaleOffer). Listed first. */
  finale?: V99ChallengeOffer | null;
  /** False = only the finale (with approaches on, the region's own challenges come from the approach candidates). */
  regionChallenges?: boolean;
}

/**
 * Up to two "Take <challenge>" candidates for the classic game: the region's open challenges with the best average
 * result at a sensible wager. The odds are the dialog's, the payout is the roll's, and the title says what is staked.
 * A challenge whose odds do not favour the player, or that the spare cash cannot cover, is listed as not available
 * with the reason. The generator's usual checks (actions left, cash reserve, spending caps) still apply afterwards.
 */
export function v99BuildClassicChallengeCandidates(i: V99ChallengeCandidatesInput): CoPilotActionCandidate[] {
  const actor = i.actor || {};
  const region = String(actor.currentRegion || '');
  const handicap = v99HumanSellHandicap(i.world, actor, i.rival, i.settings);
  const apCost = v99CandidateRuleApCost('challenge', actor, i.apSettings);
  const quoteFor = (challenge: V99ChallengeOffer, finale: boolean) => {
    const live = i.liveChance ? i.liveChance(challenge) : NaN;
    const successChance = Number.isFinite(live) ? live : v99ClassicChallengeChance(challenge, actor, i.world, i.settings, handicap);
    return { challenge, finale, quote: v99QuoteChallenge({ challenge, actor, successChance, cash: i.cash, reserve: i.reserve, settings: i.settings, leaderPenalty: handicap.leaderTax, payoutFactor: v101PayoutFactorFor(i.world, successChance) }) }; // V10.1 (SECTION 20BB): the card quotes the pay curve the roll pays
  };
  // W4A (f3-06): on a points goal the best challenges are the ones that add the most points on average (dollars break ties).
  const byPoints = v99PointsGoal(i.settings);
  const pointsOf = (x: { challenge: V99ChallengeOffer; quote: V99ChallengeQuote }) => (byPoints ? x.quote.successChance * v99ChallengePoints(x.challenge, i.world) : 0);
  const regional = i.regionChallenges === false ? [] : v99OpenChallengesFor(actor, region, i.world, i.settings)
    .map(challenge => quoteFor(challenge, false))
    .sort((a, b) => (pointsOf(b) - pointsOf(a)) || (b.quote.expectedValue - a.quote.expectedValue) || (a.challenge.name < b.challenge.name ? -1 : a.challenge.name > b.challenge.name ? 1 : 0))
    .slice(0, 2);
  return [...(i.finale ? [quoteFor(i.finale, true)] : []), ...regional]
    .map(({ challenge, quote, finale }) => {
      const pct = Math.round(quote.successChance * 100);
      const stake = quote.wager > 0 ? quote.wager : MINIMUM_WAGER;
      // Advice is for wagers the game itself does not call risky (it asks "are you sure?" under 50%) and that beat a day's wage on average.
      // The Grand Tour finale is the race itself: it is offered at any odds that favour the player (the dialog still asks to confirm a risky one).
      const blocker = !quote.favourable || (!finale && quote.successChance < 0.5) ? `Risky today — only ${pct}% to win (pays ×${challenge.reward})`
        : quote.wager <= 0 ? `Not enough spare cash above your $${Math.max(0, Math.round(i.reserve))} reserve for the $${MINIMUM_WAGER} minimum wager`
          : !finale && !byPoints && quote.expectedValue < V99_DAY_WAGE ? 'Not worth a wager today — on average it earns less than a day of paid work'
            : null;
      // W4A (f1-05): money as everywhere else ("$1,320"); (f3-06): on a points goal the card says what the win adds to the score.
      const points = v99ChallengePoints(challenge, i.world);
      const winText = fmtMoney(quote.winReward), stakeText = fmtMoney(stake);
      const pointsText = `+${points} point${points === 1 ? '' : 's'}`;
      const slug = String(challenge.challengeId || challenge.name).toLowerCase().replace(/[^a-z0-9]+/g, '_');
      return {
        id: i.makeId(5, `take_${slug}`),
        category: 'challenges',
        categoryIndex: 5,
        categoryName: 'Challenge / Quest Execution',
        title: finale ? `Take the finale: ${challenge.name} — wager ${stakeText}` : `Take ${challenge.name} — wager ${stakeText}`,
        description: `${challenge.type} challenge, difficulty ${challenge.difficulty}, ${v101PayLine(challenge.reward, quote.winReward, stake)}: ${pct}% to win ${winText}${byPoints && !finale ? ` and ${pointsText}` : ''}; a loss costs the ${stakeText} wager.`,
        actionType: 'challenge',
        apCost,
        costEstimate: stake,
        expectedOutcome: `${pct}% to win ${winText}; a loss costs the ${stakeText} wager`,
        utilityScore: finale ? 95 : byPoints ? v99ChallengePointsUtility(quote.successChance, points) : v99ChallengeUtility(quote.expectedValue),
        riskFactor: finale ? 0 : Math.round((1 - quote.successChance) * 100),
        rewardScore: finale ? 100 : pct,
        longTermScore: 60,
        expectedStateDelta: { cashDelta: Math.round(quote.expectedValue), apDelta: apCost > 0 ? -apCost : 0 },
        isValid: !blocker,
        invalidationReason: blocker || undefined,
        targetId: String(challenge.challengeId || challenge.name),
        adviceReason: finale ? `the finale decides the race: ${pct}% to win it (and ${winText}) on a ${stakeText} wager` : byPoints ? `${pct}% for ${pointsText} (and ${winText}) on a ${stakeText} wager` : `${pct}% to win ${winText} on a ${stakeText} wager`,
        parameters: {
          challengeName: challenge.name, challengeId: challenge.challengeId, wager: stake, difficulty: challenge.difficulty, type: challenge.type, rewardMultiplier: challenge.reward,
          region, successChance: quote.successChance, winReward: quote.winReward, resolveRoll: true, challenge: { ...challenge }, ...(byPoints ? { points } : {})
        }
      };
    });
}

/**
 * An approach candidate whose card quotes what a win really pays: the roll's own payout function on the approach's
 * multiplier, with the character bonus, the streak and the mastery of the challenge. The card used to quote the bare
 * wager × multiplier, 20% short of what a Tourist is paid. Other candidates come back unchanged. `leaderPenalty` is
 * the player's own roll's leader tax (the engine's approach roll has none).
 */
export function v99ApproachCandidateWithRollPayout(candidate: CoPilotActionCandidate, actor: V99ChallengeActorView, leaderPenalty: boolean): CoPilotActionCandidate {
  if (candidate.actionType !== 'challenge_approach') return candidate;
  const p: Record<string, unknown> = v99IsRecord(candidate.parameters) ? candidate.parameters : {};
  const def = typeof p.challengeId === 'string' ? getChallengeDefinition(p.challengeId) : null;
  const approach = def ? def.approaches.find(a => a.id === p.approachId) : undefined;
  const wager = Math.floor(v99Finite(p.wager, 0));
  let expectedOutcome = String(candidate.expectedOutcome || '');
  if (def && approach && wager > 0) {
    const win = v99ChallengeWinReward({ name: def.name, type: '', difficulty: def.difficulty, reward: approach.rewardMultiplier }, actor || {}, wager, leaderPenalty);
    expectedOutcome = expectedOutcome.replace(/to win \$[\d,]+/, `to win ${fmtMoney(win)}`); // W4A (f1-05): one money format
  }
  return { ...candidate, expectedOutcome, adviceReason: candidate.adviceReason || expectedOutcome.split(';')[0] || undefined };
}

/** What "Work for Wages" pays: the sure thing a wager has to beat on average to be advice. */
export const V99_DAY_WAGE = 50;

/** How many of the region's challenge candidates are worth taking now (available, and rated at least as high as a day's wage). */
export function v99ChallengesWorthTaking(candidates: readonly CoPilotActionCandidate[]): number {
  return candidates.filter(c => c.isValid !== false && c.utilityScore >= 70).length;
}

/** The settings whose switches decide which candidates are offered. */
const V99_ADVICE_SETTING_KEYS: readonly string[] = ['challengeApproachesEnabled', 'expandedChallengeContentEnabled', 'proceduralChallengesEnabled', 'dynamicWagerEnabled', 'equipmentShopEnabled', 'sabotageEnabled', 'stateInfrastructureEnabled', 'expeditionModeEnabled', 'expeditionsRelicsEnabled', 'regionalContractsEnabled', 'advancedLoansEnabled', 'actionLimitsEnabled'];

/**
 * What the candidate list depends on besides the state fingerprint: the system switches above, the win condition and
 * match length, and how many challenges the actor has won this season. The play screen keeps its candidates until
 * this (or the state fingerprint) changes — without it, switching a system on or off left the old offers on screen.
 */
export function v99AdviceSettingsKey(settings: unknown, actor: unknown): string {
  const s = v99IsRecord(settings) ? settings : {};
  const flags = V99_ADVICE_SETTING_KEYS.map(k => (s[k] === true ? '1' : s[k] === false ? '0' : '-')).join('');
  const won = v99IsRecord(actor) ? v99Strings(actor.completedThisSeason).length : 0;
  return `|${flags}|${String(s.winCondition ?? '')}|${String(s.totalDays ?? '')}|${won}`;
}

/** An action whose result is rolled (a challenge): what it does to cash is one of two outcomes, not one known number. */
export function v99IsRolledAction(actionType: unknown, parameters: unknown): boolean {
  return actionType === 'challenge_approach' || (actionType === 'challenge' && v99IsRecord(parameters) && parameters.resolveRoll === true);
}

export interface V99CanonicalChallengeResult { ok: boolean; reason: string | null; success: boolean; name: string; wager: number; reward: number; xpGain: number; successChance: number; fatigueAfter?: number /* V10.1 (SECTION 20BB): the actor's fatigue after this attempt (a V10.1 match only) */ }

/**
 * The challenge-relevant part of the engine's state. The engine's working copy keeps only the slices it knows, so the
 * weather, season, events, day and mode are read from it first and otherwise from the state the action started from
 * (each of them may also sit under `gameState`).
 */
export function v99ChallengeWorldOf(workingState: unknown, startedFrom?: unknown): { world: V99ChallengeWorldView; rival: V99AdviceActorView | null } {
  const sources: Array<Record<string, unknown>> = [];
  [workingState, startedFrom].forEach(state => {
    if (!v99IsRecord(state)) return;
    sources.push(state);
    if (v99IsRecord(state.gameState)) sources.push(state.gameState);
  });
  const first = (key: string, ok: (v: unknown) => boolean): unknown => { for (const src of sources) { if (ok(src[key])) return src[key]; } return undefined; };
  const text = (key: string): string | undefined => { const v = first(key, x => typeof x === 'string' && x.length > 0); return typeof v === 'string' ? v : undefined; };
  const priceSource = first('resourcePrices', v99IsRecord);
  const resourcePrices: Record<string, number> = {};
  if (v99IsRecord(priceSource)) Object.keys(priceSource).forEach(k => { const v: unknown = priceSource[k]; if (typeof v === 'number') resourcePrices[k] = v; });
  const rival = first('aiPlayer', v99IsRecord);
  return {
    world: { weather: text('weather'), season: text('season'), selectedMode: text('selectedMode'), activeEvents: first('activeEvents', Array.isArray), day: v99Finite(first('day', x => typeof x === 'number'), 1), resourcePrices, rulesVersion: sanitizeRulesVersion(first('rulesVersion', x => typeof x === 'number')) ?? undefined }, // V10.1 (SECTION 20BB): the match's rules stamp
    rival: v99IsRecord(rival) ? rival : null
  };
}

/**
 * Rolls a recommended regional challenge for the canonical engine (the Co-Pilot's path): the challenge must be open
 * for the actor where they stand, the wager within the dialog's limits, the odds and the payout are the same
 * functions the player's own roll uses. `draw` is called once, and only when the request is valid. Mutates nothing.
 */
export function v99ResolveCanonicalChallenge(actor: V99ChallengeActorView, parameters: unknown, world: V99ChallengeWorldView | null | undefined, settings: V99ChallengeSettingsView | null | undefined, rival: V99AdviceActorView | null | undefined, draw: () => number): V99CanonicalChallengeResult {
  const p = v99IsRecord(parameters) ? parameters : {};
  const name = typeof p.challengeName === 'string' ? p.challengeName : '';
  const fail = (reason: string): V99CanonicalChallengeResult => ({ ok: false, reason, success: false, name, wager: 0, reward: 0, xpGain: 0, successChance: 0 });
  const challenge = v99OpenChallengesFor(actor, String(actor.currentRegion || ''), world, settings).find(c => c.name === name);
  if (!challenge) return fail('That challenge is not open here');
  const wager = Math.floor(v99Finite(p.wager, 0));
  if (wager < MINIMUM_WAGER || wager > v99MaxChallengeWager(challenge, actor, settings)) return fail('The wager is outside the limits');
  const handicap = v99HumanSellHandicap(world, actor, rival, settings);
  const successChance = v99ClassicChallengeChance(challenge, actor, world, settings, handicap);
  const success = draw() < successChance;
  // V10.1 (SECTION 20BB): in a V10.1 match the win pays the pay curve for these odds and every attempt tires the actor a little (as the player's own roll does).
  const fatigueAfter = isV101Match(world) ? v101FatigueAfterChallenge(actor.overrideFatigue) : undefined;
  return { ok: true, reason: null, success, name, wager, reward: success ? v99ChallengeWinReward(challenge, actor, wager, handicap.leaderTax, v101PayoutFactorFor(world, successChance)) : 0, xpGain: success ? v99Finite(challenge.difficulty, 1) * 20 : 0, successChance, ...(fatigueAfter !== undefined ? { fatigueAfter } : {}) };
}

/** The actor fields a rolled challenge changes (what the player's own roll changes: cash, streak, experience, completion, mastery). */
export function v99ChallengeActorUpdate(actor: V99ChallengeActorView, result: V99CanonicalChallengeResult): Record<string, unknown> {
  const money = v99Finite(actor.money, 0);
  if (!result.success) return { money: Math.max(0, money - result.wager), consecutiveWins: 0, ...(result.fatigueAfter !== undefined ? { overrideFatigue: result.fatigueAfter } : {}) };
  const completed = v99Strings(actor.challengesCompleted);
  const season = v99Strings(actor.completedThisSeason);
  const mastery: Record<string, unknown> = v99IsRecord(actor.challengeMastery) ? actor.challengeMastery : {};
  return {
    money: money + result.reward, xp: v99Finite(actor.xp, 0) + result.xpGain, consecutiveWins: v99Finite(actor.consecutiveWins, 0) + 1,
    challengesCompleted: [...completed, result.name], completedThisSeason: season.includes(result.name) ? season : [...season, result.name],
    challengeMastery: { ...mastery, [result.name]: v99Finite(mastery[result.name], 0) + 1 },
    ...(result.fatigueAfter !== undefined ? { overrideFatigue: result.fatigueAfter } : {}) // V10.1 (SECTION 20BB)
  };
}

/**
 * The canonical engine's branch for a recommended regional challenge: rolls it, writes the result onto the acting
 * actor (and the engine's other copies of that actor) and spends the action. Returns false, changing nothing, when
 * the request is not valid.
 */
export function v99ApplyCanonicalChallenge(actor: (V99ChallengeActorView & { actionsUsedThisTurn?: number }) | null | undefined, parameters: unknown, workingState: unknown, startedFrom: unknown, settings: V99ChallengeSettingsView | null | undefined, draw: () => number): boolean {
  if (!actor) return false;
  const { world, rival } = v99ChallengeWorldOf(workingState, startedFrom);
  const result = v99ResolveCanonicalChallenge(actor, parameters, world, settings, rival, draw);
  if (!result.ok) return false;
  const update = v99ChallengeActorUpdate(actor, result);
  update.actionsUsedThisTurn = v99Finite(actor.actionsUsedThisTurn, 0) + v99CandidateRuleApCost('challenge', actor, settings);
  const state = v99IsRecord(workingState) ? workingState : {};
  const copies: unknown[] = [actor, state.player, state.aiPlayer, ...(v99IsRecord(state.actorsById) ? Object.values(state.actorsById) : [])];
  copies.forEach(target => { if (v99IsRecord(target) && (target === actor || target.id === actor.id)) Object.assign(target, update); });
  // A win is entered in the match's challenge log, as the player's own win is (the engine has no clock: timestamp 0).
  // The working copy does not carry the log: it is read from the state the action started from and written onto the
  // result, from where the commit brings it back into the match.
  const log: unknown = v99IsRecord(startedFrom) ? startedFrom.challengeCompletions : undefined;
  if (result.success && Array.isArray(log)) {
    state.challengeCompletions = [...log, { id: `chal_comp_engine_${world.day || 1}_${log.length + 1}`, playerId: String(actor.id || 'player'), challengeName: result.name, region: String(actor.currentRegion || ''), turn: world.day || 1, timestamp: 0 }];
  }
  if (result.success) v99StampGrandTourWin(state, startedFrom, actor, result.name);
  return true;
}

/**
 * Grand Tour: a challenge the engine wins for an actor (a Co-Pilot turn) earns the region's passport stamp, as the
 * player's own win does. Without it the Co-Pilot used up the region's challenges for the season while the race stood
 * still. Written onto the engine's result, from where the commit brings it back into the match; a no-op in every
 * other mode. The finale is never taken here: the engine only rolls a region's own challenges.
 */
export function v99StampGrandTourWin(workingState: unknown, startedFrom: unknown, actor: V99ChallengeActorView | null | undefined, challengeName: string): void {
  if (!v99IsRecord(workingState) || !actor) return;
  const { world } = v99ChallengeWorldOf(workingState, startedFrom);
  if (world.selectedMode !== 'grand_tour') return;
  const region = String(actor.currentRegion || '');
  if (!REGIONS[region]) return;
  const sources: unknown[] = [workingState, workingState.gameState, v99IsRecord(startedFrom) ? startedFrom : null, v99IsRecord(startedFrom) ? startedFrom.gameState : null];
  const holder = sources.find(src => v99IsRecord(src) && v99IsRecord(src.grandTourState));
  workingState.grandTourState = updateGrandTourProgressForChallenge(normalizeGrandTourState(v99IsRecord(holder) ? holder.grandTourState : null), String(actor.id || 'player'), region, challengeName);
}

// ---- Where to go when nothing is left here ----------------------------------------------------------------------------

/**
 * The regions the travel advice may choose between from where the actor stands: the neighbours, or — from a place
 * with none (Tasmania is an island; so are the external territories) — every other region, as in the Travel dialog.
 * An unknown place gives none. The advice used to keep a made-up "Melbourne" for Tasmania: its "Do It" charged the
 * fare and left the player in a region that does not exist.
 */
export function v99TravelDestinationsFrom(from: string): string[] {
  const adjacency: Readonly<Record<string, readonly string[]>> = ADJACENT_REGIONS;
  const near = Object.prototype.hasOwnProperty.call(adjacency, from) ? adjacency[from] : [];
  if (near.length > 0) return [...near];
  return REGIONS[from] || isExternalTerritory(from) ? Object.keys(REGIONS).filter(code => code !== from) : [];
}

/** Why a travel candidate cannot be taken because its destination is not a region of the map (null when it is one). */
export function v99NotADestinationBlocker(target: unknown): string | null {
  return typeof target === 'string' && Boolean(REGIONS[target]) ? null : 'No destination is available from here';
}

export interface V99TravelPlan {
  /** The neighbouring region to travel to. */
  target: string;
  /** Open challenges waiting in the target region. */
  openThere: number;
  /** Why this trip is worth it, in the card's words; null when the trip is only an option. */
  reason: string | null;
}

/**
 * Picks where the travel candidate goes. It used to be "the first neighbour in the list", so two neighbours sent the
 * player back and forth. Now: the neighbour with the most challenges still open for this actor, then the cheaper
 * fare, then the list order. When nothing where the actor stands is worth a wager, the trip gets a reason.
 */
export function v99PlanTravel(i: { actor: V99ChallengeActorView; world: V99ChallengeWorldView | null | undefined; settings: V99ChallengeSettingsView | null | undefined; from: string; neighbours: readonly string[]; fare: (to: string) => number; fallback: string; /** Challenges worth taking where the actor stands (v99ChallengesWorthTaking). */ worthHere: number; /** Grand Tour progress (null in other modes). */ tour?: V99GrandTourView | null }): V99TravelPlan {
  const actor = i.actor || {};
  // Grand Tour: the next stamp (or the finale) decides where to go — the cheapest of the regions the race still needs,
  // neighbour or not. While the stamp of the region the actor stands in is still to be won, the usual rule applies.
  const goals = v99GrandTourGoalRegions(i.tour).filter(code => code !== i.from);
  if (i.tour && goals.length > 0 && !(v99GrandTourGoalRegions(i.tour).includes(i.from) && i.worthHere > 0)) {
    let pick: { target: string; fare: number } | null = null;
    for (const to of goals) {
      const fare = v99Finite(i.fare(to), 0);
      if (!pick || fare < pick.fare) pick = { target: to, fare };
    }
    if (pick) {
      const target = pick.target;
      return {
        target, openThere: v99OpenChallengesFor(actor, target, i.world, i.settings).length,
        reason: i.tour.finalUnlocked ? `you hold every stamp — the finale is in ${v99RegionName(target)}`
          : i.tour.stamps.includes(i.from) ? `you already hold the ${v99RegionName(i.from)} stamp — ${i.tour.missing.length} to go, ${v99RegionName(target)} is the cheapest trip`
            : `nothing in ${v99RegionName(i.from)} is worth a wager right now — the ${v99RegionName(target)} stamp is the cheapest trip`
      };
    }
  }
  let best: { target: string; open: number; fare: number } | null = null;
  for (const to of i.neighbours) {
    const open = v99OpenChallengesFor(actor, to, i.world, i.settings).length;
    const fare = v99Finite(i.fare(to), 0);
    if (!best || open > best.open || (open === best.open && fare < best.fare)) best = { target: to, open, fare };
  }
  // The caller's fallback used to be a place name that is no region ("Melbourne") when the actor stood on an island.
  if (!best || best.open <= 0) return { target: best && !REGIONS[i.fallback] ? best.target : i.fallback, openThere: 0, reason: null };
  const here = REGIONS[i.from] ? String(REGIONS[i.from].name || i.from) : i.from;
  const there = REGIONS[best.target] ? String(REGIONS[best.target].name || best.target) : best.target;
  const leftHere = v99OpenChallengesFor(actor, i.from, i.world, i.settings).length;
  return {
    target: best.target, openThere: best.open,
    reason: i.worthHere > 0 ? null : `${leftHere === 0 ? `no challenge is left for you in ${here}` : `nothing in ${here} is worth a wager right now`} — ${best.open} ${best.open === 1 ? 'is' : 'are'} open in ${there}`
  };
}

// ---- Systems that are switched off, and purchases that cannot pay back ------------------------------------------------

/**
 * Why a candidate is unavailable because the system it belongs to is switched off in this match (null when it is on,
 * or when the context carries no such setting). The advice used to offer — and "Do It" used to carry out — a $350
 * trade depot, a $250 expedition, contracts and a $1,000 credit line while every one of those systems was off: money
 * spent on things with no screen, no progress and no payout.
 */
export function v99SwitchedOffSystemBlocker(actionType: string, settings: unknown): string | null {
  if (actionType === 'start_infrastructure_project' || actionType === 'invest_infrastructure_project') return v99SwitchedOff(settings, 'stateInfrastructureEnabled') ? 'State infrastructure projects are switched off in this match' : null;
  if (actionType === 'start_expedition') return v99SwitchedOff(settings, 'expeditionModeEnabled') && v99SwitchedOff(settings, 'expeditionsRelicsEnabled') ? 'Expeditions are switched off in this match' : null;
  if (actionType === 'accept_regional_contract' || actionType === 'fulfill_regional_contract') return v99SwitchedOff(settings, 'regionalContractsEnabled') ? 'Regional contracts are switched off in this match' : null;
  if (actionType === 'take_loan') return v99SwitchedOff(settings, 'advancedLoansEnabled') ? 'Bank loans are switched off in this match' : null;
  return null;
}

/** Days of play left after today; null when the match length is unknown. The match ends when the day counter reaches its length. */
export function v99PlayableDaysAfterToday(world: unknown, settings: unknown): number | null {
  const total = v99Finite(v99IsRecord(settings) ? settings.totalDays : undefined, NaN);
  const day = v99Finite(v99IsRecord(world) ? world.day : undefined, NaN);
  if (!Number.isFinite(total) || !Number.isFinite(day) || total <= 0) return null;
  return playableDaysAfterToday(day, total); // V9.9 (W3F1): the match flow's own count (SECTION 20AS), so the two can never disagree
}

/** How many further days a purchase needs before it can give anything back. */
const V99_PAYBACK_DAYS: Readonly<Record<string, number>> = { start_infrastructure_project: 3, invest_infrastructure_project: 3, start_expedition: 2, buy_equipment: 1 };

/**
 * Why a purchase is not worth making this late in a match decided on money or net worth: it cannot pay back before
 * the match ends (null when it still can, when the match length is unknown, or for other ways to win).
 */
export function v99TooLateToPayBack(actionType: string, world: unknown, settings: unknown): string | null {
  const need = V99_PAYBACK_DAYS[actionType];
  if (need === undefined) return null;
  const metric = v99IsRecord(settings) ? settings.winCondition : undefined;
  if (metric !== undefined && metric !== 'money' && metric !== 'netWorth') return null;
  const left = v99PlayableDaysAfterToday(world, settings);
  if (left === null || left >= need) return null;
  return left === 0 ? 'The match ends today — this could not pay back' : 'The match ends before this could pay back';
}

/**
 * Travel on the last day of a money match is only worth its fare when there is still an action left to use at the
 * destination. Otherwise the fare is simply lost.
 */
export function v99LastDayTravelBlocker(world: unknown, settings: unknown, actionsLeft: number, travelCost: number): string | null {
  const metric = v99IsRecord(settings) ? settings.winCondition : undefined;
  if (metric !== undefined && metric !== 'money' && metric !== 'netWorth') return null;
  if (v99PlayableDaysAfterToday(world, settings) !== 0) return null;
  return actionsLeft > travelCost ? null : 'The match ends today — the fare could not pay back';
}

/** Spreads a blocker into a candidate: `{ isValid: false, invalidationReason }`, or `{ isValid: true }` when there is none. */
export function v99Gate(...blockers: Array<string | null | undefined>): { isValid: boolean; invalidationReason?: string } {
  const reason = blockers.find(b => typeof b === 'string' && b.length > 0);
  return reason ? { isValid: false, invalidationReason: reason } : { isValid: true };
}

/**
 * The expedition site the expedition candidate may launch: a real site from the match (or the built-in list), never a
 * made-up one. The candidate used to invent "site_<region>_<turn>", pay $250 for it and leave an expedition nothing
 * ever completed.
 */
export function v99RealExpeditionSite(world: unknown, /** Only a site this actor meets the requirements of (gear held, standing, level). */ reachableBy?: V99ChallengeActorView | null): { id: string; title: string } | null {
  const own: unknown = v99IsRecord(world) ? world.expeditionTargets : null;
  const pool: Record<string, unknown> = v99IsRecord(own) && Object.keys(own).length > 0 ? own : getBuiltinExpeditionTargets();
  for (const key of Object.keys(pool).sort()) {
    const site: unknown = pool[key];
    if (!v99IsRecord(site)) continue;
    if (reachableBy && v99ExpeditionSiteMissing(site, world, reachableBy).length > 0) continue;
    const id = typeof site.id === 'string' && site.id ? site.id : key;
    return { id, title: String(site.title || site.name || 'the expedition') };
  }
  return null;
}

/**
 * What the actor still lacks for an expedition site, in the words of the goal tracker: the level, the standing in the
 * site's territory and each piece of required gear (empty when the site is within reach). The expedition candidate
 * used to be offered for the first site in the list whatever it required — the Antarctic vault, for an actor with no
 * gear at all.
 */
export function v99ExpeditionSiteMissing(site: unknown, world: unknown, actor: V99ChallengeActorView | null | undefined): string[] {
  if (!v99IsRecord(site)) return ['an expedition site'];
  const missing: string[] = [];
  const level = v99Finite(site.unlockLevel, 0);
  if (level > 0 && v99Finite(actor ? actor.level : undefined, 1) < level) missing.push(`level ${level}`);
  const standing = v99Finite(site.minStanding, 0);
  if (standing > 0 && getActorRegionalStanding(world, String((actor && actor.id) || 'player'), String(site.externalTerritoryId || '')) < standing) missing.push(`standing ${standing} in ${String(site.externalTerritoryId || 'its territory')}`);
  v99Strings(site.requiredEquipment).forEach(gear => { if (!actorHasEquipment(actor, gear)) missing.push(gear); });
  return missing;
}

/** True when an automatic goal of this kind belongs to a system that is switched off (a player-tracked goal is left alone). */
export function v99ObjectiveSystemOff(kind: 'expedition' | 'infrastructure' | 'contract', settings: unknown): boolean {
  if (kind === 'expedition') return v99SwitchedOff(settings, 'expeditionModeEnabled') && v99SwitchedOff(settings, 'expeditionsRelicsEnabled');
  if (kind === 'infrastructure') return v99SwitchedOff(settings, 'stateInfrastructureEnabled');
  return v99SwitchedOff(settings, 'regionalContractsEnabled');
}

// ---- A "Current focus" that is true -----------------------------------------------------------------------------------

/** The passport race as the advice reads it. */
export interface V99GrandTourView { stamps: string[]; required: string[]; missing: string[]; finalRegion: string; finalUnlocked: boolean; finalCompleted: boolean }

/**
 * The actor's Grand Tour progress; null in every other mode. Grand Tour is decided by the finale and the passport
 * stamps, yet its play screen showed the money goal and money advice — a race the player was never shown.
 */
export function v99GrandTourView(state: unknown, actorId: string): V99GrandTourView | null {
  if (!v99IsRecord(state) || state.selectedMode !== 'grand_tour') return null;
  const tour = normalizeGrandTourState(state.grandTourState);
  const mine = getGrandTourProgress(tour, actorId);
  const required = tour.requiredRegions.length ? [...tour.requiredRegions] : Object.keys(REGIONS);
  return { stamps: [...mine.stamps], required, missing: required.filter(code => !mine.stamps.includes(code)), finalRegion: String(tour.finalChallengeRegion || GRAND_TOUR_FINAL_REGION), finalUnlocked: mine.finalUnlocked, finalCompleted: mine.finalCompleted };
}

/** The Grand Tour finale as a challenge offer, when the actor holds every stamp and stands in the finale's region; else null. */
export function v99GrandTourFinaleOffer(tour: V99GrandTourView | null | undefined, region: string): V99ChallengeOffer | null {
  if (!tour || !tour.finalUnlocked || tour.finalCompleted || region !== tour.finalRegion) return null;
  return { name: GRAND_TOUR_FINAL_CHALLENGE.name, type: GRAND_TOUR_FINAL_CHALLENGE.type, difficulty: GRAND_TOUR_FINAL_CHALLENGE.difficulty, reward: GRAND_TOUR_FINAL_CHALLENGE.reward };
}

/** Where the race goes next: the finale's region once every stamp is held, otherwise the regions whose stamp is missing. */
export function v99GrandTourGoalRegions(tour: V99GrandTourView | null | undefined): string[] {
  if (!tour || tour.finalCompleted) return [];
  return tour.finalUnlocked ? [tour.finalRegion] : tour.missing;
}

const v99RegionName = (code: string): string => (REGIONS[code] ? String(REGIONS[code].name || code) : code);


/**
 * The next step of the match goal, as a short action and where it happens. The match goal used to be "blocked" until
 * the player held $50,000, with the next step "Protect your cash lead … avoiding risky wagers" whatever the score —
 * a sentence that warned the player off the one action that wins, and whose button opened an empty Sell Market.
 */
export function v99WinObjectiveNextStep(metric: string, actor: V99ChallengeActorView | null | undefined, world: V99ChallengeWorldView | null | undefined, settings: V99ChallengeSettingsView | null | undefined, actionsLeft?: number | null): { label: string; detail: string; target: 'challenges' | 'travel' | 'map' | null; navLabel: string; actionType: string | null } {
  if (typeof actionsLeft === 'number' && actionsLeft <= 0) return { label: 'No actions left today', detail: 'End your turn — your actions come back tomorrow.', target: null, navLabel: '', actionType: null };
  const region = String((actor && actor.currentRegion) || '');
  const approaches = v99Flag(settings, 'challengeApproachesEnabled');
  const open = v99OpenChallengesFor(actor, region, world, settings);
  // Grand Tour: the race is for stamps and the finale, not for cash.
  const tour = v99GrandTourView(world, String((actor && actor.id) || 'player'));
  const goals = v99GrandTourGoalRegions(tour);
  if (tour && goals.length > 0) {
    if (tour.finalUnlocked) {
      return region === tour.finalRegion
        ? { label: 'Take the finale here', detail: 'You hold every stamp. Win the National Champion challenge here to finish the race.', target: 'challenges', navLabel: 'Open Challenges', actionType: 'challenge' }
        : { label: `Travel to ${tour.finalRegion} for the finale`, detail: `You hold every stamp. The finale is in ${v99RegionName(tour.finalRegion)}.`, target: 'travel', navLabel: 'Open Travel', actionType: 'travel' };
    }
    if (goals.includes(region) && open.length > 0) return { label: 'Win a challenge for this stamp', detail: `One challenge won in ${v99RegionName(region)} earns its passport stamp (${tour.stamps.length} of ${tour.required.length} so far).`, target: 'challenges', navLabel: 'Open Challenges', actionType: approaches ? 'challenge_approach' : 'challenge' };
    return { label: 'Travel to a missing stamp', detail: `${goals.length} stamp${goals.length === 1 ? '' : 's'} to go: ${goals.join(', ')}.`, target: 'travel', navLabel: 'Open Travel', actionType: 'travel' };
  }
  if (metric === 'regions') return v99RegionsNextStep(actor, world, settings) /* V9.9 (SECTION 20AR, W4B): the stake, the cash it takes, or the journey to the next region */ || { label: 'Contest a region', detail: 'Hold the highest deposit in more regions than your rival: reinforce a close region or contest the nearest one.', target: 'map', navLabel: 'Open Map', actionType: null };
  const what = metric === 'challenges' ? 'Every challenge you win counts towards the result.' : metric === 'netWorth' ? 'Challenge winnings are the fastest way to grow what you are worth.' : 'Challenge winnings are the fastest way to grow your cash.';
  if (actor && typeof actor.money === 'number' && actor.money < MINIMUM_WAGER) return { label: 'Earn cash for a wager', detail: `${what} Work for wages or sell what you carry until you can cover the $${MINIMUM_WAGER} minimum wager.`, target: null, navLabel: '', actionType: null };
  // "Good odds" is the game's own line: under 50% the Challenges dialog asks "are you sure?". (The opt-in handicap terms need the rival and are left out here.)
  const good = approaches || !actor ? open.length : open.filter(c => v99ClassicChallengeChance(c, actor, world, settings, null) >= 0.5).length;
  if (good > 0) return { label: 'Take a challenge here', detail: `${what} Pick one with good odds and a wager you can afford to lose.`, target: 'challenges', navLabel: 'Open Challenges', actionType: approaches ? 'challenge_approach' : 'challenge' };
  if (open.length > 0) return { label: 'Travel for better odds', detail: `${what} What is left here is risky today — more challenges are open in another region.`, target: 'travel', navLabel: 'Open Travel', actionType: 'travel' };
  return { label: 'Travel to open challenges', detail: `${what} Nothing is left for you here — travel to a region where challenges are still open.`, target: 'travel', navLabel: 'Open Travel', actionType: 'travel' };
}

function v99Flag(settings: unknown, key: string): boolean {
  return v99IsRecord(settings) && settings[key] === true;
}

/**
 * The score line under the match goal: both sides' values and the days left ("You $1,000 · Scientist AI $1,100 ·
 * 28 days left"), or the player's own value when there is no rival. Built from the same numbers as the header.
 */
export function v99WinProgressText(i: { mine: string; rival: string | null; rivalName: string | null; daysLeft: number | null; /** Whose value `mine` is: "You" unless given ("Your team" in team modes, where it is the team's total). */ mineName?: string | null }): string {
  const parts = [`${i.mineName || 'You'} ${i.mine}`];
  if (i.rival !== null) parts.push(`${i.rivalName || 'Rival'} ${i.rival}`);
  if (i.daysLeft !== null) parts.push(i.daysLeft <= 0 ? 'last day' : `${i.daysLeft} day${i.daysLeft === 1 ? '' : 's'} left`);
  return parts.join(' · ');
}

// ---- Alarms that are real ---------------------------------------------------------------------------------------------

/**
 * The cash level below which "Low liquidity" is raised: the size of one emergency loan, or half of what the character
 * started the match with if that is more. The old fixed $1,500 was above every character's starting cash, so the
 * alarm was up from the first second of every match.
 */
export function v99LowLiquidityFloor(actor: unknown): number {
  const character: unknown = v99IsRecord(actor) ? actor.character : null;
  const start = v99Finite(v99IsRecord(character) ? character.startingMoney : undefined, 0);
  return Math.max(LOAN_AMOUNT, Math.floor(start / 2));
}

/** True when the actor carries something the Sell Market buys (so "Show cash actions" has something to show). */
export function v99HasSellableGoods(actor: unknown): boolean {
  return v99IsRecord(actor) && v99Strings(actor.inventory).some(item => Boolean(RESOURCE_CATEGORIES[item]));
}

/**
 * A rival is a "pressure point" when it is in recovery, or when it is short of cash both in absolute terms and
 * compared with the viewer (under 60% of the viewer's cash). The old rule (under $1,500, whoever the viewer) flagged
 * every rival on day 1 of every match, although rivals start with more cash than the player.
 */
export function v99RivalIsPressurePoint(rival: { money: number; inRecovery: boolean }, viewer: { money: number }): boolean {
  return rival.inRecovery || (rival.money < 1500 && rival.money < 0.6 * viewer.money);
}

/** In Single Player there is no rival: the dormant rival actor is left out of what the world-reaction systems see. */
export function v99VisibleWorldActors<T extends { id?: unknown; kind?: unknown }>(actors: readonly T[], selectedMode: unknown): T[] {
  if (selectedMode !== 'single') return [...actors];
  return actors.filter(a => a.kind === 'human' || String(a.id) === 'player');
}

/** The name shown for the subject of an opportunity about another actor: its display name, never its internal id. */
export function v99OpportunitySubjectName(subject: string, names: Readonly<Record<string, string>> | null | undefined, rivalName: string): string {
  const known = names ? names[subject] : undefined;
  if (typeof known === 'string' && known && known !== subject) return known;
  return /^(ai|team_opponent|ai_|rival)/i.test(subject) ? rivalName : 'A rival';
}

/** Adds the actor display names to a content context (the builder itself does not know them). */
export function v99WithActorNames(ctx: ContentContext, names: Record<string, string> | null | undefined): ContentContext {
  return names ? { ...ctx, actorNames: names } : ctx;
}

/** "Double or Nothing available!" is announced only when the rule is on (its button exists only then) and the win is big enough. */
export function v99ShouldAnnounceDoubleOrNothing(settings: unknown, reward: number): boolean {
  return v99IsRecord(settings) && settings.doubleOrNothingEnabled === true && reward >= 100;
}

// ---- The guided first match teaches only what exists ------------------------------------------------------------------

/**
 * Which tutorial concepts exist in this match. Shop, sabotage and AI diplomacy have their own switches (all off by
 * default); "Loans" is the emergency loan, which is always there. A concept that is switched off is still passed in
 * order, but it is not announced as "unlocked" and gets no chip.
 */
export function v99FirstRunAvailability(settings: unknown): Partial<Record<FirstRunConcept, boolean>> {
  const on = (key: string) => v99IsRecord(settings) && settings[key] === true;
  return { shop: on('equipmentShopEnabled'), sabotage: on('sabotageEnabled'), diplomacy: on('negotiationMode') };
}

export function v99FirstRunConceptAvailable(concept: FirstRunConcept, availability: Partial<Record<FirstRunConcept, boolean>> | null | undefined): boolean {
  return !availability || availability[concept] !== false;
}

/** The line shown for concepts that exist in the game but are switched off in this match; null when there are none yet. */
export function v99FirstRunSwitchedOffNote(unlocked: readonly FirstRunConcept[], availability: Partial<Record<FirstRunConcept, boolean>> | null | undefined): string | null {
  const off = unlocked.filter(c => !v99FirstRunConceptAvailable(c, availability)).map(c => FIRST_RUN_LABELS[c]);
  return off.length ? `Also in the game, switched off for now: ${off.join(', ')} (Settings turns ${off.length === 1 ? 'it' : 'them'} on).` : null;
}

/** An explanation without its own label in front ("Trade: buy…" → "buy…", capitalised), so the panel does not print "Trade: Trade: …". */
export function v99StripLeadingLabel(label: string, text: string): string {
  const prefix = `${label}: `;
  if (!text.startsWith(prefix)) return text;
  const rest = text.slice(prefix.length);
  return rest.charAt(0).toUpperCase() + rest.slice(1);
}

/** What the end of the guided first match says is on screen now: only the tools this match really has. */
export function v99FirstRunFinishText(availability: Partial<Record<FirstRunConcept, boolean>> | null | undefined): string {
  const off = FIRST_RUN_UNLOCK_ORDER.filter(c => !v99FirstRunConceptAvailable(c, availability)).map(c => FIRST_RUN_LABELS[c]);
  return off.length
    ? `Every tool this match has is on screen now and the match carries on. ${off.join(', ')} ${off.length === 1 ? 'is' : 'are'} switched off — Settings turns ${off.length === 1 ? 'it' : 'them'} on.`
    : 'Every tool is on screen now and the match carries on.';
}

// V10.1 (SECTION 20BI): ---- W4A (final review, f3-01): the advice knows the Tourist's free retry ------------------------------------------------------
// V9.9 repaired the Tourist's "Retry (+20%, no action)" button and the advice separately: after a lost challenge the card
// said End Turn was "the only move" (or proposed a paid second attempt) while the free retry was on offer below the fold.

/** The retry as the play screen offers it: the challenge that has just failed, the same wager, and how it was taken. */
export interface V99TouristRetryOffer { challenge: V99ChallengeOffer; wager: number; baseChance: number | null; rewardMultiplier: number; /** What the second try adds to the odds (0 in a match since V11.5; absent = 0.2). */ bonus?: number }

/** The offer behind the play screen's retry button (its own condition: a failed challenge, a Tourist, an ability use left). Null = no button. */
export function v99TouristRetryOffer(failed: { challenge?: unknown; wager?: unknown; approachPlan?: { successChance?: unknown; rewardMultiplier?: unknown } | null } | null | undefined, actor: { character?: { name?: unknown } | null; specialAbilityUses?: unknown } | null | undefined): V99TouristRetryOffer | null {
  const c: unknown = failed ? failed.challenge : null;
  if (!failed || !v99IsRecord(c) || typeof c.name !== 'string' || !actor || !actor.character || actor.character.name !== 'Tourist' || !(Number(actor.specialAbilityUses) > 0)) return null;
  const wager = Math.floor(Number(failed.wager) || 0);
  if (!(wager > 0)) return null;
  const plan = failed.approachPlan || null;
  const challenge: V99ChallengeOffer = { name: c.name, type: String(c.type || ''), difficulty: Number(c.difficulty) || 1, reward: Number(c.reward) || 1, challengeId: typeof c.challengeId === 'string' ? c.challengeId : undefined };
  const planChance = plan ? Number(plan.successChance) : NaN, planReward = plan ? Number(plan.rewardMultiplier) : NaN;
  const bonus = kernelTalentsOf(actor.character).second;
  return { challenge, wager, baseChance: Number.isFinite(planChance) ? planChance : null, rewardMultiplier: Number.isFinite(planReward) && planReward > 0 ? planReward : challenge.reward, ...(bonus === 0.2 ? {} : { bonus }) };
}

/** Part of the advice fingerprint: the candidates are rebuilt when the retry comes on offer or goes away. */
export function v99TouristRetryKey(offer: V99TouristRetryOffer | null | undefined): string {
  return offer ? `|retry:${offer.challenge.name}:${offer.wager}` : '';
}

export const V99_TOURIST_RETRY_UTILITY = 96;

/**
 * "Retry <challenge> (+20%, no action)": the second chance exactly as the button gives it — the same wager, the odds
 * with Tourist Luck (resolveChallengeAttemptAbility), no action — ranked above another paid attempt and, with no
 * actions left, above End Turn. Not advice when the odds stay risky even with the +20%.
 */
export function v99BuildTouristRetryCandidate(i: { offer: V99TouristRetryOffer; actor: V99ChallengeActorView; world: V99ChallengeWorldView | null | undefined; settings: V99ChallengeSettingsView | null | undefined; rival: V99AdviceActorView | null | undefined; cash: number; makeId: (catIdx: number, slug: string) => string; liveChance?: ((challenge: V99ChallengeOffer) => number) | null }): CoPilotActionCandidate {
  const { offer } = i;
  const actor = i.actor || {};
  const handicap = v99HumanSellHandicap(i.world, actor, i.rival, i.settings);
  const live = i.liveChance ? i.liveChance(offer.challenge) : NaN;
  const base = offer.baseChance !== null ? offer.baseChance : Number.isFinite(live) ? live : v99ClassicChallengeChance(offer.challenge, actor, i.world, i.settings, handicap);
  const plain = offer.bonus === 0, gain = plain ? '' : '+20%, ', shown = Math.max(0, Math.min(1, v99Finite(base, 0))); // V11.5: a second try at the same odds
  const chance = plain ? shown : resolveChallengeAttemptAbility({ activeAbility: null, override: 'Tourist Luck', baseChance: shown, difficulty: offer.challenge.difficulty }).chance;
  const win = v99ChallengeWinReward({ ...offer.challenge, reward: offer.rewardMultiplier }, actor, offer.wager, handicap.leaderTax);
  const expected = chance * win - (1 - chance) * offer.wager;
  const pct = Math.round(chance * 100);
  const blocker = i.cash < offer.wager ? `Not enough cash for the ${fmtMoney(offer.wager)} wager`
    : chance < 0.5 || expected <= 0 ? (plain ? `Risky — only ${pct}% to win` : `Risky even with Tourist Luck — only ${pct}% to win`) : null;
  const slug = String(offer.challenge.challengeId || offer.challenge.name).toLowerCase().replace(/[^a-z0-9]+/g, '_');
  return {
    id: i.makeId(5, `retry_${slug}`),
    category: 'challenges',
    categoryIndex: 5,
    categoryName: 'Challenge / Quest Execution',
    title: `Retry ${offer.challenge.name} (${gain}no action) — wager ${fmtMoney(offer.wager)}`,
    description: `Tourist Luck: a second try at the challenge that just failed${plain ? '' : ', at +20%'}. ${pct}% to win ${fmtMoney(win)}; a loss costs the ${fmtMoney(offer.wager)} wager. It uses no action.`,
    actionType: 'challenge',
    apCost: 0,
    costEstimate: offer.wager,
    expectedOutcome: `${pct}% to win ${fmtMoney(win)}; a loss costs the ${fmtMoney(offer.wager)} wager`,
    utilityScore: V99_TOURIST_RETRY_UTILITY,
    riskFactor: Math.round((1 - chance) * 100),
    rewardScore: pct,
    longTermScore: 60,
    expectedStateDelta: { cashDelta: Math.round(expected), apDelta: 0 },
    isValid: !blocker,
    invalidationReason: blocker || undefined,
    targetId: `retry:${String(offer.challenge.challengeId || offer.challenge.name)}`,
    adviceReason: `Tourist Luck: ${pct}% to win ${fmtMoney(win)} on a ${fmtMoney(offer.wager)} wager — and it uses no action`,
    parameters: { challengeName: offer.challenge.name, challengeId: offer.challenge.challengeId, wager: offer.wager, difficulty: offer.challenge.difficulty, type: offer.challenge.type, rewardMultiplier: offer.rewardMultiplier, successChance: chance, winReward: win, resolveRoll: true, touristRetry: true, apCost: 0, challenge: { ...offer.challenge } }
  };
}

/** True for the retry candidate above. */
export function v99IsTouristRetry(candidate: { parameters?: unknown } | null | undefined): boolean {
  return Boolean(candidate) && v99IsRecord(candidate?.parameters) && candidate?.parameters.touristRetry === true;
}

/**
 * True for the two kinds of advice that only the play screen's own handlers may carry out: a region stake (the engine's
 * deposit does not book control) and the Tourist's free retry (the button's own handler). They are done by hand even
 * when the press interrupted a Co-Pilot takeover, and never fall through to the canonical executor.
 */
export function v99DoItIsHandOnly(route: V99DoItRoute, candidate: { parameters?: unknown } | null | undefined): boolean {
  return route === 'region_deposit' || v99IsTouristRetry(candidate);
}

export const V99_END_TURN_ONLY_MOVE_REASON = 'no Action Points left — ending your turn is the only move';
export const V99_END_TURN_FREE_MOVES_REASON = 'no Action Points left — only free moves remain';

/**
 * Last step of the contextual action set, before it is sorted: the free retry leads (also over "End Turn" when no
 * action is left), and "End Turn" stops calling itself "the only move" while any free move is on the list.
 */
export function v99FreeMovesBeforeEndTurn(actionable: ContextualActionCandidate[]): void {
  const isCandidate = (a: ContextualActionCandidate) => a.execution?.kind === 'copilot_candidate';
  const top = actionable.reduce((max, a) => Math.max(max, Number(a.relevance) || 0), 0);
  actionable.forEach(a => {
    if (!isCandidate(a) || a.execution?.kind !== 'copilot_candidate' || !v99IsTouristRetry(a.execution.candidate) || a.relevance > top) return;
    a.scoreBreakdown = [...(a.scoreBreakdown || []), { factor: 'Free second chance (Tourist Luck)', points: top + 1 - a.relevance }];
    a.relevance = top + 1;
    a.urgency = 'high';
  });
  const anyFree = actionable.some(a => isCandidate(a) && Number(a.apCost) === 0);
  const end = actionable.find(a => a.id === 'end_turn');
  if (end && anyFree && end.reasons[0] === V99_END_TURN_ONLY_MOVE_REASON) end.reasons = [V99_END_TURN_FREE_MOVES_REASON, ...end.reasons.slice(1)];
}

// V10.1 (SECTION 20BI): ---- W4A (final review, f3-06): "Most challenge points" is advised in points -----------------------------------------------
/** True when the match is won on challenge points (a challenge is worth its difficulty: computeActorChallengeScore). */
export function v99PointsGoal(settings: unknown): boolean {
  return v99IsRecord(settings) && settings.winCondition === 'challenges';
}
/** The points a challenge adds to the score when it is won. */
export function v99ChallengePoints(challenge: { name?: unknown; difficulty?: unknown }, world?: unknown): number {
  // V10.1 (SECTION 20BJ): in a V10.1 match the advice quotes what the scoreboard pays (challengePointsFor, the same helper).
  if (isV101Match(world)) return challengePointsFor(challenge.name, challenge.difficulty);
  const listed = typeof challenge.name === 'string' ? ALL_CHALLENGE_DIFFICULTIES[challenge.name] : undefined;
  return Math.max(1, Math.floor(Number(listed) || Number(challenge.difficulty) || 1));
}
/** How strongly a challenge is recommended on a points goal: by the points it adds on average (0.5 → 81, 2.85 → 95), always above a day's wage. */
export function v99ChallengePointsUtility(successChance: number, points: number): number {
  return Math.max(78, Math.min(95, Math.round(78 + 6 * v99Finite(successChance, 0) * v99Finite(points, 1))));
}
/**
 * On a points goal only what wins challenge points — a challenge, or the journey to open ones — "advances the goal";
 * a sale or a day of wages adds cash and says so. For any other goal the alignment is returned as it is.
 */
export function v99PointsGoalAlignment(objective: { sourceType?: unknown } | null | undefined, candidate: { actionType?: unknown } | null | undefined, alignment: number, settings: unknown): number {
  if (!objective || objective.sourceType !== 'win_condition' || !candidate || !v99PointsGoal(settings)) return alignment;
  const type = String(candidate.actionType || '');
  return type === 'challenge' || type === 'challenge_approach' || type === 'travel' ? alignment : 0;
}

// V10.1 (SECTION 20BI): ---- W4A (final review, f1-12 / f3-04): "What happened" says what happened --------------------------------------------------
// The card repeated the advice ("Take X — wager $500 … 72% to win $1,320") whether the challenge was won or lost, and
// stayed through the rival's turn and the next day. It now leads with the result the toast gave, and ends with the turn.

/** The challenge a "Take … / Retry …" card names, or null for any other action. */
export function v99TeachingChallengeName(whatHappened: unknown): string | null {
  const m = /^(?:Take the finale: |Take |Retry )(.+?)(?: \(\+20%, no action\))? — wager \$/.exec(String(whatHappened || ''));
  return m ? m[1] : null;
}
/** The result line of the card: the newest notice of today that reports this challenge won or lost (the toast's own sentence). */
export function v99TeachingOutcome(teaching: { whatHappened?: unknown } | null | undefined, notes: ReadonlyArray<{ message?: unknown; day?: unknown }> | null | undefined, day: number): string | null {
  const name = teaching ? v99TeachingChallengeName(teaching.whatHappened) : null;
  if (!name || !Array.isArray(notes)) return null;
  for (let k = notes.length - 1; k >= 0; k--) {
    const n = notes[k];
    const message = n ? String(n.message || '') : '';
    if (n && Number(n.day) === Number(day) && (message.startsWith(`${name} failed. Lost `) || message.startsWith(`${name} completed! Won `))) return message;
  }
  return null;
}
/** The card's first lines: the result when there is one ("What happened"), otherwise what the player did ("What you did"). */
export const V99TeachingLines: React.FC<{ teaching: { whatHappened?: unknown }; notes: ReadonlyArray<{ message?: unknown; day?: unknown }> | null | undefined; day: number }> = ({ teaching, notes, day }) => {
  const outcome = v99TeachingOutcome(teaching, notes, day);
  const rolled = v99TeachingChallengeName(teaching.whatHappened) !== null;
  return (
    <>
      <div className="font-semibold" data-testid="v99-teaching-heading">{outcome || !rolled ? 'What happened' : 'What you did'}</div>
      {outcome && <div className="font-semibold" data-testid="v99-teaching-outcome">{outcome}</div>}
      <div>{String(teaching.whatHappened || '')}</div>
    </>
  );
};

// ---- Package W3F1: advice you can trust near zero cash --------------------------------------------------------------
// Below the Co-Pilot's $250 reserve the advice used to offer the 25%-a-day emergency loan as a "free action" under a
// name found nowhere else in the game, "Do It" borrowed $500 with no question, and repaying was never suggested: the
// repay candidate was built from a `debt` number while emergency loans live in the `loans` list. The helpers below
// name and price the loan truthfully, offer it only under the bankruptcy line (first only when nothing else can lift
// the player over it), build "Repay Loan" from the loans list, and send both through the play screen's own buttons.

/** One emergency loan as the advice reads it: what repaying costs now, what a day of it costs, whether it was ever charged. */
export interface V99LoanView { amount: number; owed: number; dailyInterest: number; charged: boolean }

/** The actor's repayable emergency loans, smallest first — the order the Repay Loan button and the engine repay them in. */
export function v99RepayableLoans(actor: unknown): V99LoanView[] {
  const loans: unknown[] = v99IsRecord(actor) && Array.isArray(actor.loans) ? actor.loans : [];
  return loans
    .filter((l): l is Record<string, unknown> => v99IsRecord(l) && Number(l.amount) > 0)
    .sort((a, b) => Number(a.amount) - Number(b.amount))
    .map(l => {
      const amount = Number(l.amount);
      const principal = typeof l.principal === 'number' && l.principal > 0 ? l.principal : Math.min(amount, LOAN_AMOUNT);
      return { amount, owed: simpleLoanRepaymentAmount(l), dailyInterest: Math.floor(principal * LOAN_INTEREST_RATE), charged: Number(l.accrued || 0) > 0 };
    });
}

/** Borrowing or repaying: money that moves without being income or spending (the card must not call it "expected +$500" or "no cash required"). */
export function v99IsDebtAction(actionType: unknown): boolean {
  const type = String(actionType || '');
  return type === 'emergency_loan' || type === 'repay_emergency_loan' || type === 'take_loan' || type === 'take_advanced_loan' || type === 'draw_credit_line' || type === 'repay_loan' || type === 'repay_advanced_loan';
}

/** The cost line of a loan's card (null for every other action): what it really costs, since it uses no action. */
export function v99LoanCostLabel(actionType: unknown): string | null {
  return actionType === 'emergency_loan' ? `${fmtMoney(Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE))} a day interest until repaid (uses no action)` : null;
}

/** What a card shows as its cash cost when the candidate carries none (a repayment is not "spending": it is exempt from the spending caps). */
export function v99CardCashCost(candidate: { actionType?: unknown; parameters?: unknown } | null | undefined): number {
  if (!candidate || candidate.actionType !== 'repay_emergency_loan' || !v99IsRecord(candidate.parameters)) return 0;
  return Math.max(0, v99Finite(candidate.parameters.repaymentAmount, 0));
}

/** Removes the generic income wording from a debt action's reasons, in place (a loan is not "expected +$500", a repayment not "no extra cash required"). */
export function v99DropIncomeWordingForDebt(actionType: unknown, whyPoints: string[]): void {
  if (!v99IsDebtAction(actionType)) return;
  for (let k = whyPoints.length - 1; k >= 0; k--) {
    if (whyPoints[k] === 'no extra cash required' || whyPoints[k] === 'strong expected return' || /^(expected|on average) \+\$/.test(whyPoints[k])) whyPoints.splice(k, 1);
  }
}

/** The cards of debt actions, corrected in place: the benefit is the candidate's own outcome line, and a repayment shows the cash it pays. */
export function v99TruthfulDebtCards(cards: ContextualActionCandidate[]): void {
  for (const card of cards) {
    if (!card || !v99IsDebtAction(card.actionType) || !card.execution || card.execution.kind !== 'copilot_candidate') continue;
    const candidate: unknown = card.execution.candidate;
    if (!v99IsRecord(candidate)) continue;
    card.benefit = typeof candidate.expectedOutcome === 'string' && candidate.expectedOutcome ? candidate.expectedOutcome : null;
    if (!card.costEstimate) card.costEstimate = v99CardCashCost(candidate);
  }
  v99RankDueRepaymentFirst(cards);
}

/** The utility of a repayment that is the first thing to do (the final day, or cash that comfortably covers it). */
export const V99_REPAY_FIRST_UTILITY = 97;
/** More than every bonus the play screen's recommendation can add to another card (strategy 25, objective 6, analysis 5, critical 20). */
export const V99_REPAY_FIRST_MARGIN = 60;

/**
 * A repayment that is due goes first on the play screen. It is a free action, so nothing else is given up for it —
 * but a challenge that "advances the current goal" collects more ranking points than any utility can, and "Repay
 * Loan" sat third under two wagers while the loan charged $125 a day. Only the order changes; the lift is listed
 * in the card's score breakdown.
 */
export function v99RankDueRepaymentFirst(cards: ContextualActionCandidate[]): void {
  const due = cards.find(card => {
    if (!card || card.actionType !== 'repay_emergency_loan' || !card.legal || !card.execution || card.execution.kind !== 'copilot_candidate') return false;
    const candidate: unknown = card.execution.candidate;
    return v99IsRecord(candidate) && v99Finite(candidate.utilityScore, 0) >= V99_REPAY_FIRST_UTILITY;
  });
  if (!due) return;
  const best = cards.reduce((max, card) => (card !== due && card && Number.isFinite(card.relevance) ? Math.max(max, card.relevance) : max), 0);
  const lift = Math.ceil(best + V99_REPAY_FIRST_MARGIN - due.relevance);
  if (lift > 0) {
    due.relevance += lift;
    due.scoreBreakdown = [...due.scoreBreakdown, { factor: 'A free action that stops the daily loan interest', points: lift }];
  }
  due.urgency = 'high';
}

export interface V99LoanAdviceInput {
  actor: unknown;
  world: unknown;
  settings: unknown;
  cash: number;
  /** The Co-Pilot's cash reserve (default $250). */
  reserve: number;
  /** Actions left this turn. */
  actionsLeft: number;
  /** The settings the action costs are read from (the generator's apSettings). */
  apSettings: unknown;
  makeId: (catIdx: number, slug: string) => string;
}

function v99LoanSituation(i: V99LoanAdviceInput): { finalDay: boolean; streak: number; scoreIsMoney: boolean; lineMatters: boolean } {
  const finalDay = v99PlayableDaysAfterToday(i.world, i.settings) === 0;
  const tracker: unknown = v99IsRecord(i.world) ? i.world.bankruptcyTracker : null;
  const streak = Math.max(0, Math.floor(v99Finite(v99IsRecord(tracker) ? tracker.player : undefined, 0)));
  const metric = v99IsRecord(i.settings) ? i.settings.winCondition : undefined;
  // On the last day the bankruptcy line only matters if tonight's day-end would be the one that completes the streak.
  return { finalDay, streak, scoreIsMoney: metric === undefined || metric === 'money' || metric === 'netWorth', lineMatters: !finalDay || streak >= BANKRUPTCY_STREAK_DAYS - 1 };
}

/**
 * True when the actor is in real bankruptcy danger: under the bankruptcy line, nothing to sell, and no action left to
 * earn a wage with — only then is a 25%-a-day loan the first thing to do. (At $120 with a challenge and wages on offer
 * the old candidate was still the top recommendation.)
 */
export function v99InBankruptcyDanger(i: { cash: number; sellableGoods: boolean; canStillEarn: boolean; lineMatters: boolean }): boolean {
  return i.cash < BANKRUPTCY_THRESHOLD && !i.sellableGoods && !i.canStillEarn && i.lineMatters;
}

/**
 * The emergency loan as a candidate: the game's own name ("Emergency Loan ($500)"), its real terms in the reason and
 * the description, available only under the bankruptcy line and first only in real danger. Above the line it is
 * listed as not needed — the button stays in Quick Actions for a player who wants one anyway.
 */
export function v99BuildEmergencyLoanCandidate(i: V99LoanAdviceInput): CoPilotActionCandidate {
  const perDay = Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE);
  const held = v99IsRecord(i.actor) && Array.isArray(i.actor.loans) ? i.actor.loans.length : 0;
  const s = v99LoanSituation(i);
  const underLine = i.cash < BANKRUPTCY_THRESHOLD;
  const danger = v99InBankruptcyDanger({ cash: i.cash, sellableGoods: v99HasSellableGoods(i.actor), canStillEarn: v99ActionLimitsOff(i.apSettings) || i.actionsLeft >= Math.max(1, v99CandidateRuleApCost('work', v99IsRecord(i.actor) ? i.actor : null, i.apSettings)), lineMatters: s.lineMatters });
  const blocker = held >= MAX_ACTIVE_LOANS ? 'Emergency loan limit reached'
    : !underLine ? `Not needed — you are above the ${fmtMoney(BANKRUPTCY_THRESHOLD)} bankruptcy line, and the loan costs ${fmtMoney(perDay)} a day`
      : !s.lineMatters ? 'The match ends today — a loan would only cost its interest'
        : null;
  return {
    id: i.makeId(3, 'emergency_loan'),
    category: 'loans_and_credit',
    categoryIndex: 3,
    categoryName: 'Financial / Banking',
    title: `Emergency Loan (${fmtMoney(LOAN_AMOUNT)})`,
    description: buildEmergencyLoanConfirmMessage(LOAN_AMOUNT, LOAN_INTEREST_RATE),
    actionType: 'emergency_loan',
    apCost: 0,
    costEstimate: 0,
    expectedOutcome: `+${fmtMoney(LOAN_AMOUNT)} now; ${fmtMoney(perDay)} a day interest until repaid`,
    utilityScore: danger ? 90 : 70,
    riskFactor: 30,
    rewardScore: 60,
    longTermScore: 40,
    expectedStateDelta: { cashDelta: LOAN_AMOUNT, apDelta: 0 },
    isValid: !blocker,
    invalidationReason: blocker || undefined,
    adviceReason: danger
      ? `you have ${fmtMoney(i.cash)}, under the ${fmtMoney(BANKRUPTCY_THRESHOLD)} bankruptcy line, with nothing to sell and no action left — borrows ${fmtMoney(LOAN_AMOUNT)} at ${fmtMoney(perDay)} a day until repaid`
      : `borrows ${fmtMoney(LOAN_AMOUNT)} now at ${fmtMoney(perDay)} a day interest (${Math.round(LOAN_INTEREST_RATE * 100)}%) until repaid — earn or sell first if you can`,
    parameters: { principal: LOAN_AMOUNT, amount: LOAN_AMOUNT },
    ...(danger ? {} : { v99LoanRank: 'after_wage' as const })
  };
}

/** The comfort a repayment must leave behind before it is the first thing to do: the reserve, or what the loan lent. */
export function v99RepayComfortMargin(reserve: number): number {
  return Math.max(v99Finite(reserve, 0), LOAN_AMOUNT);
}

/**
 * "Repay Loan" from the loans list (null with no emergency loan). It is first on the final day and whenever cash
 * comfortably covers it — for a loan that has been charged interest, so repaying really saves the next charge; a loan
 * taken today costs the same to repay tomorrow, so it is not offered yet. It never leaves the player under the
 * bankruptcy line. The reason says what the score counts: money NET of loans.
 */
export function v99BuildRepayLoanCandidate(i: V99LoanAdviceInput): CoPilotActionCandidate | null {
  const loan = v99RepayableLoans(i.actor)[0];
  if (!loan) return null;
  const s = v99LoanSituation(i);
  const after = i.cash - loan.owed;
  const metric = v99IsRecord(i.settings) ? i.settings.winCondition : undefined;
  const blocker = i.cash < loan.owed ? `Need ${fmtMoney(loan.owed)} to repay this loan`
    : !loan.charged ? `Taken today — repaying costs the same tomorrow (${fmtMoney(loan.owed)} in all)`
      : after < BANKRUPTCY_THRESHOLD && s.lineMatters ? `Repaying now would leave you under the ${fmtMoney(BANKRUPTCY_THRESHOLD)} bankruptcy line`
        : null;
  const first = s.finalDay || after >= v99RepayComfortMargin(i.reserve);
  const interest = `${fmtMoney(loan.dailyInterest)}`;
  const scoreClause = !s.scoreIsMoney ? '' : metric === 'netWorth' ? ' — your net worth already counts the loan against you' : ' — your score is your money minus what you owe';
  const reason = s.finalDay
    ? `the match ends today${scoreClause}; repaying now saves the ${interest} interest charged tonight`
    : first
      ? `stops the ${interest}-a-day interest${scoreClause}, so paying back ${fmtMoney(loan.owed)} costs your result nothing`
      : `stops the ${interest}-a-day interest; you keep ${fmtMoney(Math.max(0, after))} after repaying`;
  return {
    id: i.makeId(3, 'repay_emergency_loan'),
    category: 'loans_and_credit',
    categoryIndex: 3,
    categoryName: 'Financial / Banking',
    title: `Repay Loan (${fmtMoney(loan.owed)})`,
    description: `Repay the emergency loan (${fmtMoney(loan.owed)}) and stop its ${interest}-a-day interest.`,
    actionType: 'repay_emergency_loan',
    apCost: 0,
    // Not spending: a repayment lowers cash and debt together, so it is exempt from the reserve floor and the caps.
    costEstimate: 0,
    expectedOutcome: `Loan cleared: no more ${interest}-a-day interest`,
    utilityScore: first ? V99_REPAY_FIRST_UTILITY : 71,
    riskFactor: 0,
    rewardScore: 65,
    longTermScore: 90,
    expectedStateDelta: { cashDelta: -loan.owed, apDelta: 0 },
    isValid: !blocker,
    invalidationReason: blocker || undefined,
    adviceReason: reason,
    parameters: { repaymentAmount: loan.owed, amount: loan.owed },
    ...(first ? { v99LoanRank: 'first' as const } : {})
  };
}

/** Where a loan move belongs in the ranking: a repayment that is due goes first; a loan outside real danger goes after the wage. */
export type V99LoanRank = 'first' | 'after_wage';

/**
 * Keeps the loan moves where they were built to be, in place, after everything else has been scored. With the
 * Co-Pilot in control the Background AI's handoff re-scores the pool (up to +15 for the moves it prepared): challenges
 * rose above a due repayment, so the Co-Pilot spent its three actions and never repaid while the loan charged $125 a
 * day; and a loan the handoff listed rose above "Work for Wages", so it borrowed first with actions unused. A due
 * repayment (v99LoanRank 'first') is lifted above every other valid move — it is a free action, so nothing is given
 * up — and a loan outside real danger ('after_wage') is held just under the best valid wage. Nothing else moves, and
 * without a re-scoring nothing changes at all.
 */
export function v99KeepLoanOrder(pool: CoPilotActionCandidate[]): void {
  const valid = pool.filter(c => Boolean(c) && c.isValid);
  const best = (keep: (c: CoPilotActionCandidate) => boolean): number | null => valid.reduce<number | null>((max, c) => (keep(c) && Number.isFinite(c.utilityScore) && (max === null || c.utilityScore > max) ? c.utilityScore : max), null);
  for (const c of valid) {
    if (c.actionType !== 'emergency_loan' || c.v99LoanRank !== 'after_wage') continue;
    const wage = best(o => o.actionType === 'work');
    if (wage !== null && c.utilityScore > wage) c.utilityScore = wage - 1;
  }
  for (const c of valid) {
    if (c.actionType !== 'repay_emergency_loan' || c.v99LoanRank !== 'first') continue;
    const others = best(o => o !== c);
    c.utilityScore = Math.max(v99Finite(c.utilityScore, 0), V99_REPAY_FIRST_UTILITY, others === null ? 0 : others + 1);
  }
}

/** The two loan moves the player's "Do It" carries out with the play screen's own buttons (null for everything else). */
export type V99LoanDoItRoute = 'emergency_loan' | 'repay_emergency_loan';
export function v99LoanDoItRoute(actionType: unknown): V99LoanDoItRoute | null {
  return actionType === 'emergency_loan' || actionType === 'repay_emergency_loan' ? actionType : null;
}

/**
 * Presses the play screen's own loan button for a recommendation: the Emergency Loan button (which states the terms and
 * asks) or the Repay Loan button. Returns false when it is not a loan move or the handlers are not there (then the
 * caller's other routes apply). v99HumanDoItRoute keeps answering 'canonical' for these types; this is asked first.
 */
export function v99RunLoanDoIt(actionType: unknown, hands: V99HumanDoItHandlers | null | undefined): boolean {
  const route = v99LoanDoItRoute(actionType);
  if (!route || !hands) return false;
  const press = route === 'emergency_loan' ? hands.emergencyLoan : hands.repayLoan;
  if (!press) return false;
  press();
  return true;
}

// V10.1 (SECTION 20BI): ---- W3F1: a header and a goal banner that are true ----------------------------------------------------------------

/**
 * The header's extras. `notice` is copied through. In a match the human only watches (all-AI teams) the header named
 * the first AI's turn "YOUR TURN — YOU'RE PLAYING — 3 actions"; it now names the acting AI and says WATCHING.
 */
export function v99ApplyHeaderExtras(header: V9Cohesion['header'], i: Pick<V9CohesionInputs, 'notice' | 'spectator' | 'currentActorName'>): void {
  header.notice = i.notice || null;
  if (i.spectator !== true) return;
  header.turnLabel = `${String(i.currentActorName || 'AI').toUpperCase()}'S TURN`;
  header.whoseTurn = 'other';
  header.controlLabel = 'WATCHING';
  header.controlTone = 'waiting';
  header.apLabel = '';
}

/**
 * The focus progress the feedback banner compares. The match's win-condition goal reports no steps: it is decided when
 * the match ends, so it is never announced as "✓ Goal: Finish with the most money — Complete" when the focus moves on
 * (taking a region on day 1 did that, while behind 5 to 1) — the move is worded as a new focus. Other goals are unchanged.
 */
export function v99FocusProgressForFeedback(sourceType: unknown, progress: { completed?: unknown; total?: unknown } | null | undefined, completionState: unknown): { focusDone: number; focusTotal: number; focusCompleted: boolean } {
  if (sourceType === 'win_condition') return { focusDone: 0, focusTotal: 0, focusCompleted: false };
  return { focusDone: Number(progress?.completed || 0), focusTotal: Number(progress?.total || 0), focusCompleted: completionState === 'completed' };
}

// V10.1 (SECTION 20BI): ---- W3F1: each thing said once (default layout) --------------------------------------------------------------------

/**
 * Which header statements the DEFAULT play layout does not draw a second time. Above the fold the screen said YOUR
 * TURN twice (header, docked pill) and YOU'RE PLAYING twice (control strip, header chip). The header's turn label is
 * left to the docked pill directly below it on the player's own turn (the pill is also the live region that announces
 * the turn); the header chip is left out where it only repeats — "YOU'RE PLAYING" (the control strip above says it)
 * and "WAITING FOR X" (the turn label beside it says "X'S TURN"). Co-Pilot, rescue and WATCHING chips stay. The classic
 * layout (classicPlayScreenLayout) draws everything exactly as V9.8. Hidden statements stay in the page (sr-only,
 * aria-hidden) so nothing that reads them by test id breaks.
 */
export function v99HeaderDeclutter(i: { classicLayout: boolean; pillDocked: boolean; header: Pick<V9Cohesion['header'], 'whoseTurn' | 'controlTone' | 'controlLabel'> }): { turnLabel: boolean; controlChip: boolean } {
  if (i.classicLayout) return { turnLabel: false, controlChip: false };
  return {
    turnLabel: i.pillDocked && i.header.whoseTurn === 'you',
    controlChip: i.header.controlTone === 'you' || (i.header.controlTone === 'waiting' && /^WAITING FOR /.test(i.header.controlLabel))
  };
}

/**
 * True when the docked turn pill is on screen AND reads "YOUR TURN" on the player's turn — only then does the header's
 * label repeat it. The pill exists only in the competitive modes (renderTurnIndicator draws nothing otherwise), so in
 * Single Player and Scenario Mode the presentation is 'docked' but nothing is drawn; and in the team modes the pill
 * names the actor and the team ("Tester • Tester's Team") instead. In all of those the header keeps "YOUR TURN".
 */
export function v99PillSaysYourTurn(presentation: V99TurnPillPresentation, competitiveMode: boolean, teamMode: boolean): boolean {
  return presentation === 'docked' && competitiveMode && !teamMode;
}

// V10.1 (SECTION 20BI): ---- W3F1: counts and labels that say what they count --------------------------------------------------------------

/**
 * The Region Preview's two challenge counts, from the list the Challenges window shows and by its rule (a challenge
 * won this season is done until the season turns). The preview said "4 available • 0 completed" for a region whose
 * four challenges were all done this season: "available" was the size of the region's list and "completed" looked at
 * another list than the window does.
 */
export function v99RegionChallengeTally(actor: V99ChallengeActorView | null | undefined, region: string, world: V99ChallengeWorldView | null | undefined, settings: V99ChallengeSettingsView | null | undefined, seed?: number): { open: number; done: number } {
  if (!actor || !isChallengeRegionCode(region)) return { open: 0, done: 0 };
  const season = v99Strings(actor.completedThisSeason);
  const defs = listRegionChallengeDefinitions(region, {
    settings: settings || null, completedNames: v99Strings(actor.challengesCompleted), unlockedIds: sanitizeUnlockedChallengeIds(actor.unlockedChallengeIds),
    day: v99Finite(world ? world.day : undefined, 1) || 1, seed: v99Finite(seed, v99Finite(settings ? settings.worldRngSeed : undefined, 1)) || 1, seasonNames: season
  });
  const open = defs.filter(def => !season.includes(def.name)).length;
  return { open, done: defs.length - open };
}

/** "2 available • 2 done this season" — the preview's line. */
export function v99RegionChallengeTallyText(tally: { open: number; done: number }): string {
  return `${tally.open} available • ${tally.done} done this season`;
}

/**
 * The "Most Money" figure is cash NET of loans (a rival holding $500 of borrowed cash scores $0). Where that figure
 * stands beside raw cash the label says so, whenever a loan makes the two differ.
 */
export function v99WinLabelWithDebtNote(label: string, metric: unknown, debts: ReadonlyArray<number | null | undefined>): string {
  return metric === 'money' && debts.some(d => typeof d === 'number' && d > 0) ? `${label} (net of loans)` : label;
}

// V10.1 (SECTION 20BI): ---- W3F1: the human's own contributions in a team match ------------------------------------------------------------
export type V99HumanContributionKind = 'challenge' | 'sale' | 'craft';

/**
 * The contribution record after one of the human's own actions: a challenge won (its reward and one challenge), a sale
 * (its price) or a craft (the item's value). "Individual Contributions" on the team end screen showed the human with
 * $0 earned and 0 challenges after winning eight: only the AI actors' paths recorded theirs.
 */
export function v99HumanContributionAfter(stats: unknown, kind: V99HumanContributionKind, amount: number): ActorContributionStats {
  const base: ActorContributionStats = { ...createDefaultContributionStats(), ...(v99IsRecord(stats) ? (stats as Partial<ActorContributionStats>) : {}) };
  const add = Number.isFinite(amount) && amount > 0 ? Math.round(amount) : 0;
  if (kind === 'challenge') return { ...base, moneyEarned: (Number(base.moneyEarned) || 0) + add, challengesCompleted: (Number(base.challengesCompleted) || 0) + 1 };
  if (kind === 'sale') return { ...base, moneyEarned: (Number(base.moneyEarned) || 0) + add };
  return { ...base, craftedValue: (Number(base.craftedValue) || 0) + add };
}

/** What a craft is worth in the contribution record: the recipe's value with the character's quality bonus (the AI path's figure). */
export function v99CraftContributionValue(baseValue: unknown, qualityBonus: unknown): number {
  return Math.round(v99Finite(baseValue, 0) * (1 + v99Finite(qualityBonus, 0)));
}

/** Presses a Quick Action by id, exactly as a click on its button would. 'missing': not on offer now; 'disabled': shown but unavailable. */
export function v99PressQuickAction(actions: ReadonlyArray<{ id?: string; disabled?: boolean; action?: () => void }> | null | undefined, id: string): 'pressed' | 'disabled' | 'missing' {
  const found = (actions || []).find(a => a && a.id === id);
  if (!found || typeof found.action !== 'function') return 'missing';
  if (found.disabled) return 'disabled';
  found.action();
  return 'pressed';
}

// ---- Package W4B1: a regions match is advised as one ----------------------------------------------------------------
// Under "Most regions" the advice never proposed a stake: a player who followed it held 0 regions against the rival's 6
// after twelve days, with $32,915 unspent. On a regions goal the play screen's advice now proposes the stake that takes
// control where the player stands (the deposit handler's own minimum), travels to the region where one more region
// costs least — an empty one, or one the rival took, whichever is cheaper per region gained — and its "Do It" presses
// the Region Control panel's own deposit. The Co-Pilot in control is not offered a stake (the engine's deposit does not
// book control), so it does not travel for one either.

/** What a stake must leave on top of the cash reserve: two minimum wagers, so the next challenge can still be staked. */
export const V99_STAKE_WORKING_CASH = 2 * MINIMUM_WAGER;
/** How strongly a stake that takes a region is advised on a regions goal: above every challenge (95 at most), under a due repayment (97). */
export const V99_REGION_STAKE_UTILITY = 96;
/** A journey to a region the player can then take: above a journey to open challenges (84), under the best challenges. */
export const V99_REGION_TRIP_UTILITY = 90;

/** True when regions held decide the match and stakes are how regions are taken (not in Grand Tour, not in Negotiation mode). */
export function v99RegionsGoalActive(world: unknown, settings: unknown): boolean {
  if (!v99IsRecord(world) || !v99IsRecord(settings) || settings.negotiationMode === true) return false;
  const profile = typeof settings.winCondition === 'string' ? (WIN_METRIC_PROFILES as Record<string, WinMetricProfile | undefined>)[settings.winCondition] : undefined;
  return profile !== undefined && profile.goalKind === 'regions' && world.selectedMode !== 'grand_tour';
}

/** The key an actor's stakes are booked under: its team in a team mode, the actor itself otherwise (the deposit handler's rule). */
export function v99RegionOwnerKey(world: unknown, actor: unknown): string {
  const a = v99IsRecord(actor) ? actor : {};
  const mode = v99IsRecord(world) && typeof world.selectedMode === 'string' ? world.selectedMode : '';
  return isTeamModeSelection(mode) ? String(a.teamId || TEAM_PLAYER_ID) : String(a.id || 'player');
}

/** One region the owner does not control, and what taking it costs. */
export interface V99RegionStakeOption {
  region: string;
  /** The smallest stake that takes control (getRequiredDepositToControl — the amount the deposit handler accepts). */
  required: number;
  /** What the owner has already staked there. */
  mine: number;
  /** Who controls it now (null: nobody). */
  holder: string | null;
  /** The highest stake in the region. */
  highest: number;
  /** Regions gained on the other side by taking it: 2 when somebody loses the region as the owner gains it, else 1. */
  swing: number;
}

/** Every region `ownerKey` does not control, in map order, with the real price of control. */
export function v99RegionStakeOptions(world: unknown, ownerKey: string): V99RegionStakeOption[] {
  const deposits = sanitizeRegionDeposits(v99IsRecord(world) ? world.regionDeposits : undefined);
  const out: V99RegionStakeOption[] = [];
  for (const region of Object.keys(REGIONS)) {
    const entry = deposits[region] || {};
    const snapshot = getRegionControlSnapshot(entry);
    if (snapshot.controllerId === ownerKey) continue;
    out.push({ region, required: getRequiredDepositToControl(deposits, region, ownerKey), mine: Math.max(0, Math.floor(Number(entry[ownerKey]) || 0)), holder: snapshot.controllerId, highest: snapshot.highestDeposit, swing: snapshot.controllerId ? 2 : 1 });
  }
  return out;
}

/** How many regions `ownerKey` controls, and how many everybody else does. */
export function v99RegionsHeld(world: unknown, ownerKey: string): { mine: number; others: number } {
  const options = v99RegionStakeOptions(world, ownerKey);
  return { mine: Object.keys(REGIONS).length - options.length, others: options.filter(o => o.holder !== null).length };
}

/** The cash the advice never spends: the Co-Pilot's minimum cash reserve ($250 unless the player changed it). */
export function v99AdviceReserve(settings: unknown): number {
  const coPilot = v99IsRecord(settings) && v99IsRecord(settings.coPilotSettings) ? settings.coPilotSettings : null;
  const caps = coPilot && v99IsRecord(coPilot.spendingCaps) ? coPilot.spendingCaps : null;
  return caps && typeof caps.minimumCashReserve === 'number' && Number.isFinite(caps.minimumCashReserve) ? Math.max(0, caps.minimumCashReserve) : 250;
}

/** What the regions advice reads. */
export interface V99RegionAdviceInput {
  actor: unknown;
  world: unknown;
  settings: unknown;
  cash: number;
  /** Cash the advice never spends (the Co-Pilot's minimum cash reserve). */
  reserve: number;
  /** The rival's name for the card; "the rival team" is used in a team mode. */
  rivalName?: string | null;
}

function v99RegionRivalName(i: V99RegionAdviceInput): string {
  const mode = v99IsRecord(i.world) && typeof i.world.selectedMode === 'string' ? i.world.selectedMode : '';
  return isTeamModeSelection(mode) ? 'the rival team' : String(i.rivalName || 'your rival');
}

/** False in a match nobody else plays in (Single Player Mode): the regions advice then names no rival. */
export function v99RegionsMatchHasRival(world: unknown): boolean {
  const mode = v99IsRecord(world) && typeof world.selectedMode === 'string' ? world.selectedMode : '';
  return isSoloRivalModeSelection(mode) || isTeamModeSelection(mode);
}

/** The cash a stake of `required` takes before the advice proposes it: the stake, the reserve and the working cash. */
export function v99StakeCashNeeded(required: number, reserve: number): number {
  return Math.max(0, v99Finite(required, 0)) + Math.max(0, v99Finite(reserve, 0)) + V99_STAKE_WORKING_CASH;
}

/**
 * "Claim <region> — stake $300" where the actor stands: the smallest stake that takes control, as a candidate whose
 * "Do It" is the Region Control panel's own deposit. A region the rival holds is taken (back) with one dollar more than
 * its stake — one region more for the player and one fewer for the rival. Listed as not available, with what is
 * missing, while the cash does not cover the stake, the reserve and the working cash. null when regions do not decide
 * the match, when the actor stands nowhere on the map, or when it already controls the region.
 */
export function v99BuildRegionStakeCandidate(i: V99RegionAdviceInput & { apSettings: unknown; makeId: (catIdx: number, slug: string) => string }): CoPilotActionCandidate | null {
  if (!v99RegionsGoalActive(i.world, i.settings)) return null;
  const actor = v99IsRecord(i.actor) ? i.actor : {};
  const region = String(actor.currentRegion || '');
  if (!REGIONS[region]) return null;
  const ownerKey = v99RegionOwnerKey(i.world, actor);
  const option = v99RegionStakeOptions(i.world, ownerKey).find(o => o.region === region);
  if (!option) return null;
  const name = v99RegionName(region);
  const rival = v99RegionRivalName(i);
  const stake = fmtMoney(option.required);
  const held = v99RegionsHeld(i.world, ownerKey);
  const need = v99StakeCashNeeded(option.required, i.reserve);
  const blocker = i.cash < need ? `A ${stake} stake takes ${name}, and the advice keeps ${fmtMoney(need - option.required)} for reserve and wagers — earn ${fmtMoney(need - i.cash)} more first` : null;
  const taken = option.holder !== null;
  const title = taken ? (option.mine > 0 ? `Take back ${name} — stake ${stake}` : `Take ${name} from ${rival} — stake ${stake}`) : option.mine > 0 ? `Secure ${name} — stake ${stake} more` : `Claim ${name} — stake ${stake}`;
  const reason = taken
    ? (option.mine > 0
      ? `${rival} out-staked you in ${name} (${fmtMoney(option.highest)} against your ${fmtMoney(option.mine)}): ${stake} more takes it back — one region more for you, one fewer for them`
      : `${rival} holds ${name} with ${fmtMoney(option.highest)}: a ${stake} stake takes it — one region more for you, one fewer for them`)
    : `regions decide this match: ${stake} is the stake that takes control of ${name} (you hold ${held.mine}${v99RegionsMatchHasRival(i.world) ? `, ${rival} ${held.others}` : ''})`;
  const apCost = v99CandidateRuleApCost('regional_deposit', { isAi: actor.isAi === true, kind: typeof actor.kind === 'string' ? actor.kind : undefined }, i.apSettings);
  return {
    id: i.makeId(10, 'region_stake'),
    category: 'region_control',
    categoryIndex: 10,
    categoryName: 'Victory Path Action',
    title,
    description: `Deposit ${stake} in ${name} — the smallest stake that gives you control. Deposits are spent; the highest total controls the region.`,
    actionType: 'region_deposit',
    apCost,
    costEstimate: option.required,
    expectedOutcome: `You control ${name} (${held.mine + 1} region${held.mine + 1 === 1 ? '' : 's'})`,
    utilityScore: V99_REGION_STAKE_UTILITY,
    riskFactor: 5,
    rewardScore: 85,
    longTermScore: 92,
    expectedStateDelta: { cashDelta: -option.required, apDelta: apCost > 0 ? -apCost : 0, influenceDelta: 10 },
    isValid: !blocker,
    invalidationReason: blocker || undefined,
    targetId: region,
    adviceReason: reason,
    // apCost: the deposit handler charges the "regional deposit" action cost; the candidate carries it so the card agrees.
    parameters: { region, regionCode: region, amount: option.required, apCost }
  };
}

/** A journey whose purpose is the next region. */
export interface V99RegionTrip { target: string; fare: number; required: number; reason: string }

/**
 * Where to go for the next region, once nothing is left to take where the actor stands: the region where one more
 * region on the scoreboard costs least (fare plus stake, halved when the rival loses the region as the player gains
 * it — so winning back an out-staked region is preferred whenever that is the cheaper way to stay ahead), then the
 * cheaper fare, then map order. Only regions whose fare, stake, reserve and working cash the actor can pay. null when
 * regions do not decide the match, while there is something to take here, or when no region is within reach.
 */
export function v99PlanRegionTrip(i: V99RegionAdviceInput & { fare: (to: string) => number }): V99RegionTrip | null {
  if (!v99RegionsGoalActive(i.world, i.settings)) return null;
  const actor = v99IsRecord(i.actor) ? i.actor : {};
  const from = String(actor.currentRegion || '');
  const options = v99RegionStakeOptions(i.world, v99RegionOwnerKey(i.world, actor));
  if (!REGIONS[from] || options.some(o => o.region === from)) return null;
  let best: { option: V99RegionStakeOption; fare: number; each: number } | null = null;
  for (const option of options) {
    const fare = v99Finite(i.fare(option.region), NaN);
    if (!Number.isFinite(fare) || fare < 0 || i.cash < fare + v99StakeCashNeeded(option.required, i.reserve)) continue;
    const each = (fare + option.required) / option.swing;
    if (!best || each < best.each - 1e-9 || (Math.abs(each - best.each) <= 1e-9 && fare < best.fare)) best = { option, fare, each };
  }
  if (!best) return null;
  const { option, fare } = best;
  const here = v99RegionName(from), there = v99RegionName(option.region), rival = v99RegionRivalName(i);
  const reason = option.holder !== null
    ? (option.mine > 0
      ? `you hold ${here}; ${rival} out-staked you in ${there} — ${fmtMoney(option.required)} there takes it back (one more for you, one fewer for them)`
      : `you hold ${here}; taking ${there} from ${rival} costs ${fmtMoney(option.required)} there and counts twice (one more for you, one fewer for them)`)
    : `you hold ${here}; ${there} can be claimed for ${fmtMoney(option.required)}`;
  return { target: option.region, fare, required: option.required, reason };
}

/**
 * The next step of a regions goal, in the focus card's words: the stake where the player stands, the cash it still
 * takes, or the journey to the next region. null when regions do not decide the match (the caller keeps its line).
 */
export function v99RegionsNextStep(actor: unknown, world: unknown, settings: unknown): { label: string; detail: string; target: 'challenges' | 'travel' | 'map' | null; navLabel: string; actionType: string | null } | null {
  if (!v99RegionsGoalActive(world, settings)) return null;
  const a = v99IsRecord(actor) ? actor : {};
  const region = String(a.currentRegion || '');
  const cash = v99Finite(a.money, 0);
  const reserve = v99AdviceReserve(settings);
  const ownerKey = v99RegionOwnerKey(world, a);
  const options = v99RegionStakeOptions(world, ownerKey);
  const held = v99RegionsHeld(world, ownerKey);
  const challengeType = v99Flag(settings, 'challengeApproachesEnabled') ? 'challenge_approach' : 'challenge';
  const here = options.find(o => o.region === region);
  if (here) {
    const name = v99RegionName(region);
    const need = v99StakeCashNeeded(here.required, reserve);
    if (cash >= need) return { label: `${here.holder !== null ? 'Take' : 'Claim'} ${name} — stake ${fmtMoney(here.required)}`, detail: `Regions decide this match. ${fmtMoney(here.required)} is the stake that takes control of ${name} — deposit it in the Region Control panel.`, target: 'map', navLabel: 'Open Map', actionType: 'region_deposit' };
    return { label: `Earn the ${fmtMoney(here.required)} stake for ${name}`, detail: `Taking ${name} needs ${fmtMoney(need)} in hand (the stake plus your reserve) — you have ${fmtMoney(cash)}. Challenge winnings are the fastest way there.`, target: 'challenges', navLabel: 'Open Challenges', actionType: challengeType };
  }
  if (options.length === 0) return { label: 'Hold your regions', detail: `You control all ${held.mine} regions.${v99RegionsMatchHasRival(world) ? ' Keep cash in hand to answer a rival stake.' : ''}`, target: 'map', navLabel: 'Open Map', actionType: null };
  const trip = v99PlanRegionTrip({ actor: a, world, settings, cash, reserve, fare: to => getActorTravelCost(world, a, region, to, settings) });
  if (trip) return { label: `Travel to ${v99RegionName(trip.target)} and stake ${fmtMoney(trip.required)}`, detail: `You hold ${held.mine} region${held.mine === 1 ? '' : 's'}. A stake is made where you stand: ${v99RegionName(trip.target)} is the cheapest region to take next.`, target: 'travel', navLabel: 'Open Travel', actionType: 'travel' };
  return { label: 'Earn cash for the next stake', detail: `You hold ${held.mine} region${held.mine === 1 ? '' : 's'}. The next one takes a fare and a stake you cannot pay yet — challenge winnings are the fastest way there.`, target: 'challenges', navLabel: 'Open Challenges', actionType: challengeType };
}

// ---- Package W4B1: the match goal stays the focus ----------------------------------------------------------------------
// A stake where the player stood used to replace the match goal ("Control Queensland 2 / 2 — Next: Defend this region"
// in a match decided on money), and under that focus every card with the word "regional" in it "advanced Control
// Queensland" — a day of wages included.

/**
 * The automatic focus: the match goal, with the region the player stands in as a side note when a stake is held there
 * (or the rival holds one). The region goal itself is returned only when there is no match goal; a player who wants a
 * region as the focus still tracks it by hand.
 */
export function v99MatchGoalWithRegionNote(win: CurrentObjective | null, region: CurrentObjective | null): CurrentObjective | null {
  if (!win) return region;
  if (!region) return win;
  const lead = region.requirements.find(r => r.id === 'lead');
  if (!lead) return win;
  return { ...win, description: `${win.description} Side note — ${lead.label}.`, requirements: [...win.requirements, { ...lead, id: 'region_note', label: `Side note — ${lead.label}` }] };
}

/**
 * What a card's wording has in common with a "Control <region>" goal counts only for the actions that are about that
 * region's control: a stake or a cash-out, and the journey to it. For any other goal the alignment is returned as it is.
 */
export function v99RegionGoalAlignment(objective: { sourceType?: unknown; sourceId?: unknown } | null | undefined, candidate: { actionType?: unknown; targetId?: unknown } | null | undefined, alignment: number): number {
  if (!objective || objective.sourceType !== 'region_control' || !candidate) return alignment;
  if (candidate.actionType === 'region_deposit' || candidate.actionType === 'cashout_region') return alignment;
  if (candidate.actionType === 'travel' && candidate.targetId === objective.sourceId) return alignment;
  return 0;
}

// ---- Package W4B1: the Co-Pilot in control makes a due free move before it ends the turn -----------------------------
// The takeover step ended the turn as soon as the last action was spent, so a repayment that the last action made
// affordable — or a loan in real danger after a lost wager — waited a day (and the loan charged its interest).

/** At most this many free moves are made after the last action of one turn. */
export const V99_FREE_MOVES_AT_TURN_END = 2;

export function v99FreeMoveSignature(candidate: { actionType?: unknown; targetId?: unknown } | null | undefined): string {
  return candidate ? `${String(candidate.actionType || '')}:${String(candidate.targetId || '')}` : '';
}

/** The free moves already made after the last action of the turn `turnKey` (none for another turn or an old session). */
export function v99FreeMovesTaken(session: { v99FreeMovesAtTurnEnd?: { turnKey: string; signatures: string[] } } | null | undefined, turnKey: string): string[] {
  const made = session ? session.v99FreeMovesAtTurnEnd : undefined;
  return made && made.turnKey === turnKey && Array.isArray(made.signatures) ? made.signatures.filter(s => typeof s === 'string') : [];
}

/**
 * The free move the Co-Pilot still makes with no action left: a repayment that is due (v99LoanRank 'first') or an
 * emergency loan in real danger — valid, costing no action, not made already this turn. null when there is none or
 * V99_FREE_MOVES_AT_TURN_END have been made. Everything else that is free (a sale, turn bookkeeping) is left alone.
 */
export function v99FreeMoveAtTurnEnd(evaluation: { candidates?: CoPilotActionCandidate[] } | null | undefined, taken: readonly string[]): CoPilotActionCandidate | null {
  if (taken.length >= V99_FREE_MOVES_AT_TURN_END) return null;
  const due = ((evaluation && evaluation.candidates) || []).filter(c => Boolean(c) && c.isValid === true && c.apCost === 0
    && ((c.actionType === 'repay_emergency_loan' && c.v99LoanRank === 'first') || (c.actionType === 'emergency_loan' && c.v99LoanRank !== 'after_wage' && c.utilityScore >= 90))
    && !taken.includes(v99FreeMoveSignature(c)));
  return due.reduce<CoPilotActionCandidate | null>((best, c) => (!best || c.utilityScore > best.utilityScore ? c : best), null);
}


// ---- Package W4B1 (leftovers 11 and 17) -------------------------------------------------------------------------------
/**
 * The last line of a "Why?" answer: what pressing "Do It" does, in the player's words. (The answer itself is built from
 * the recommendation's own reason, cost, odds and expected result; this line described the engine: "runs through the
 * canonical executor, which re-checks legality, Action Points, cash reserve, spending caps and Guardian protections".)
 */
export function v99WhyDoItLine(candidate: { actionType?: unknown; parameters?: unknown } | null | undefined): string {
  if (candidate && v99IsRolledAction(candidate.actionType, candidate.parameters) && adviserMoveOf(candidate)?.riskFactor !== 0) return '"Do It" takes the challenge at this wager: the roll decides, and nothing beyond the wager is at stake.';
  if (adviserMoveOf(candidate)) return '"Do It" plays exactly this. If anything has changed since, nothing is played and you are told.';
  return '"Do It" checks once more that the move is still allowed — your actions, your cash reserve, your spending limits — and spends nothing if it is not.';
}

/**
 * Who the first line of the "Team plan" block is about: "You" in a match the human plays; in a match the human only
 * watches, the lead AI by its name (the block said "You — No active task" about an AI the player was watching).
 */
export function v99TeamPlanLeadLabel(spectator: boolean | undefined, leadName: string | null | undefined): string {
  return spectator === true ? String(leadName || 'Lead AI') : 'You';
}


