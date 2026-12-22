// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { BASE_MARKET_RESOURCES, MAX_INVENTORY, OVERRIDE_FATIGUE_DECAY, RESOURCE_CATEGORIES, SEASON_EFFECTS } from '../data/regions-challenges-goods';
import { computeChallengeRewardCore, computeChallengeSuccessChanceCore, getResourceMarketPrice } from '../data/types';
import { isTeamModeSelection } from './actions-and-reducer';
import { calculateRegionalTariffRate } from '../assistants/command-center';
import { type BalActor, type BalanceWorld } from '../lab/balance-lab';
import { fmtMoney } from '../data/foundations-v99';
import {
  type V99AdviceActorView, type V99AdviceSettingsView, type V99AdviceWorldView, type V99ChallengeActorView, type V99ChallengeOffer, v99ChallengeWinReward,
  v99ComputeSellPrice, v99HumanSellHandicap, v99MarketListPrice, type V99SellPriceInput,
} from '../advice/trustworthy-advice';
import { type V99BulkSaleQuote, v99DecaySupplyDemand, v99QuoteBulkSale, v99ResourceBasePrice } from '../screens/play-screen-v99';
import { isV101Match } from '../data/foundations-v101';
// </imports>
// ============================================================================
// SECTION 20BB: V10.1 ECONOMY & CHALLENGE BALANCE — NO ONE-BUTTON WINS, NO RISKLESS MARKET LOOP
// ============================================================================
// <<V101-SLOT ECON begin>>
// What a V10.1 review of the economy found (V10.1_DIAGNOSIS.md, tier 1 and tier 2):
//  * Buying from the Resource Market cost the category's base price plus a flat tariff and never moved, while a sale paid
//    the LIVE price times the region and season terms. One action buys up to 50 units and a sale is free, so a same-region
//    "buy, then sell" round trip was a riskless, compounding money engine that beat every other line of play.
//  * Every challenge on offer was worth taking: the best odds paid the same multiplier as the worst, and failure cost only
//    the wager. One button ("Do It" on the Recommended Action) won a 29-day match from $1,000 to $132,856.
//  * Several money screens told less than the truth (the challenge list showed "Reward: 1.8x" and no dollars, the Workshop
//    showed a profit for recipes that lose money, "Bonus Resources +25%" and "Conserve Action Points" promised what nothing did).
// Rule changes (market pricing, challenge odds ceiling and pay curve, challenge fatigue) are gated by isV101Match(gameState):
// a match started before V10.1, and any match started with "Classic rules (V10.0)", plays exactly as before, move for move.
// Honest text and the investment day factor apply to every match. The sections below are in that order.
// Suite v101ec (runV101EconomySelfTests).

// ---- 1. The Resource Market: a purchase is priced like the sale it competes with ------------------------------------------
/** Each unit bought pushes the price of the next unit of that resource up by this share (1%), to V101_BUY_PRESSURE_CAP. */
export const V101_BUY_PRESSURE_PER_UNIT = 0.01;
/** The most the purchase pressure can add to a unit's price (+25%, the same size as the oversupply floor on the sale side). */
export const V101_BUY_PRESSURE_CAP = 0.25;
/** The most units of one resource the pressure map remembers (a sanity bound for saves: 50 per action, a few actions a day). */
export const V101_PRESSURE_UNITS_MAX = 2000;

export function v101IsRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** gameState.purchasePressure as loaded from a save: only real resources with a positive whole number of units; null when it is not a map. */
export function sanitizePurchasePressure(raw: unknown): Record<string, number> | null {
  if (!v101IsRecord(raw)) return null;
  const out: Record<string, number> = {};
  Object.keys(raw).forEach(key => {
    const value = raw[key];
    if (!RESOURCE_CATEGORIES[key] || typeof value !== 'number' || !Number.isFinite(value)) return;
    const units = Math.min(V101_PRESSURE_UNITS_MAX, Math.floor(value));
    if (units > 0) out[key] = units;
  });
  return out;
}

/** The match's purchase pressure per resource (empty for a match that has none: an older match, or nothing bought yet). */
export function readPurchasePressure(state: unknown): Record<string, number> {
  const raw = v101IsRecord(state) ? state.purchasePressure : undefined;
  return sanitizePurchasePressure(raw) || {};
}

/** The pressure a day later: 70% kept, whole units (v99DecaySupplyDemand's rule). Returns the same object when there is none. Draws no RNG. */
export function v101DecayPurchasePressure(pressure: unknown): Record<string, number> {
  return v99DecaySupplyDemand(pressure);
}

/** What a new day changes about the pressure: fades it, in a V10.1 match only. Empty when nothing changes (so an old match's state is untouched). */
export function v101DayPressurePatch(state: unknown): { purchasePressure?: Record<string, number> } {
  if (!isV101Match(state) || !v101IsRecord(state) || !v101IsRecord(state.purchasePressure)) return {};
  const faded = v101DecayPurchasePressure(state.purchasePressure);
  return faded !== state.purchasePressure ? { purchasePressure: faded } : {};
}

/** The same map after `units` more units of `resource` were bought. The old map is not changed. */
export function v101AddPurchasePressure(pressure: unknown, resource: string, units: number): Record<string, number> {
  const base = sanitizePurchasePressure(pressure) || {};
  const added = Math.max(0, Math.floor(Number(units) || 0));
  if (!RESOURCE_CATEGORIES[resource] || added <= 0) return base;
  return { ...base, [resource]: Math.min(V101_PRESSURE_UNITS_MAX, (base[resource] || 0) + added) };
}

/** The price factor the pressure puts on a unit: 1 + 1% per unit, to +25%. */
export function v101PressureFactor(units: number): number {
  return 1 + Math.min(V101_BUY_PRESSURE_CAP, V101_BUY_PRESSURE_PER_UNIT * Math.max(0, Number(units) || 0));
}

export interface V101PurchaseQuoteInput {
  resource: string;
  /** The region the purchase is made in (the sale would be made in the same one). */
  region: string;
  quantity: number;
  /** Today's list price (what the Sell Market lists); the base price when the market has none. */
  listPrice: number;
  /** The regional standing tariff (0.10 by default). */
  tariffRate: number;
  /** Units of this resource bought into the market and not yet forgotten. */
  pressureUnits: number;
  activeEvents?: unknown;
  season?: string | null;
  /** The buyer's regional reputation (only used with challenge approaches on, exactly as a sale uses the seller's). */
  buyer?: V99AdviceActorView | null;
  approachesEnabled?: boolean;
  /** V10.1 (SECTION 20BB): the buyer holds the opt-in underdog handicap (+15% on every sale), so the purchase is priced with it as well. */
  isUnderdog?: boolean;
}

export interface V101PurchaseQuote {
  quantity: number;
  /** Price of each unit in order: every unit bought makes the next one 1% dearer (to +25%). */
  unitPrices: number[];
  total: number;
  first: number;
  last: number;
  /** The price of one unit before the tariff and the pressure: max(base, list) x the region, event and season terms the sale uses. */
  gross: number;
  tariffPercent: number;
}

/**
 * THE price of a Resource Market purchase in a V10.1 match; the Resource Market, the quantity preview, the recommendation
 * card, the Workshop label and the rival's purchases all read it. Each unit costs
 *   max(base, list price) x (the region, event and season terms a sale of the same item uses) x (1 + tariff) x (1 + pressure),
 * where the pressure is 1% for every unit already bought (and not yet forgotten), this unit included, up to +25%. The
 * terms are v99ComputeSellPrice's own, including the buyer's own character, mastery and (opted-in) underdog terms, so selling the same
 * item in the same region right after buying it pays back less than it cost, for any quantity. Pure: no RNG. Known exceptions, pinned by v101ec_25: an
 * underdog handicap the quote was not given the settings for, and a handicap that only starts because the purchase itself lowered the buyer's net worth.
 */
export function v101QuoteMarketPurchase(i: V101PurchaseQuoteInput): V101PurchaseQuote {
  const quantity = Math.max(1, Math.floor(Number(i.quantity) || 0));
  const base = getResourceMarketPrice(i.resource) || 0;
  const list = Number(i.listPrice) > 0 ? Number(i.listPrice) : base;
  // V10.1 (SECTION 20BB): the purchase is priced with the buyer's OWN sale multipliers (character, mastery, handicap), so reselling at once can never
  // pay back more than the tariff and the spread whoever the seller is. Leader tax and sabotage only LOWER a sale, so leaving them out keeps the bound.
  const buyer: V99AdviceActorView = i.buyer
    ? { regionalReputation: i.buyer.regionalReputation, character: i.buyer.character, masteryUnlocks: i.buyer.masteryUnlocks }
    : {};
  const gross = v99ComputeSellPrice({
    resource: i.resource, listPrice: Math.max(base, list), region: String(i.region || ''), unitsAlreadySold: 0, activeEvents: i.activeEvents ?? null,
    season: i.season, seller: buyer, isUnderdog: i.isUnderdog === true, leaderTax: false, approachesEnabled: i.approachesEnabled === true, sabotageEnabled: false
  }).finalPrice;
  const tariff = Math.max(0, Number(i.tariffRate) || 0);
  const pressure = Math.max(0, Math.floor(Number(i.pressureUnits) || 0));
  const unitPrices: number[] = [];
  for (let k = 0; k < quantity; k++) unitPrices.push(Math.round(gross * (1 + tariff) * v101PressureFactor(pressure + k + 1)));
  return {
    quantity, unitPrices, total: unitPrices.reduce((sum, price) => sum + price, 0), first: unitPrices[0], last: unitPrices[quantity - 1], gross,
    tariffPercent: Math.round(tariff * 100)
  };
}

export interface V101StateQuoteOptions {
  buyer?: V99AdviceActorView | null;
  approachesEnabled?: boolean;
  /** Units bought in this same tick that the state does not show yet (several purchases before the next render). */
  extraPressure?: number;
  /** V10.1 (SECTION 20BB): the match settings; with them the human buyer's opt-in underdog handicap is priced into the purchase (as it is into the sale). */
  settings?: unknown;
  /** The rival the handicap is measured against (the state's own actorsById.ai when left out). */
  rival?: V99AdviceActorView | null;
}

/** v101QuoteMarketPurchase fed from the match state (list prices, events, season, standing tariff, purchase pressure). */
export function v101QuotePurchaseFromState(resource: string, quantity: number, actorId: string, region: string, state: unknown, options?: V101StateQuoteOptions): V101PurchaseQuote {
  const s: Record<string, unknown> = v101IsRecord(state) ? state : {};
  const prices = v101IsRecord(s.resourcePrices) ? (s.resourcePrices as Record<string, number>) : null;
  const rival = options?.rival !== undefined ? options.rival : (v101IsRecord(s.actorsById) ? (s.actorsById as Record<string, unknown>).ai as V99AdviceActorView | undefined : undefined);
  const underdog = actorId === 'player' && options?.buyer && options.settings
    ? v99HumanSellHandicap({ selectedMode: typeof s.selectedMode === 'string' ? s.selectedMode : undefined, resourcePrices: prices }, options.buyer, rival, options.settings).isUnderdog
    : false;
  return v101QuoteMarketPurchase({
    isUnderdog: underdog,
    resource, region, quantity, listPrice: v99MarketListPrice(resource, prices), tariffRate: calculateRegionalTariffRate(actorId, region, state),
    pressureUnits: (readPurchasePressure(state)[resource] || 0) + Math.max(0, Math.floor(Number(options?.extraPressure) || 0)),
    activeEvents: s.activeEvents, season: typeof s.season === 'string' ? s.season : null, buyer: options?.buyer, approachesEnabled: options?.approachesEnabled === true
  });
}

/** What a purchase the canonical engine carries out costs in total, when the recommendation says so (parameters.v101TotalCost); else null (unit price x quantity, as before). */
export function v101ExplicitPurchaseTotal(parameters: unknown): number | null {
  const raw = v101IsRecord(parameters) ? parameters.v101TotalCost : undefined;
  return typeof raw === 'number' && Number.isFinite(raw) && raw > 0 ? Math.round(raw) : null;
}

/** What a sale the canonical engine carries out pays in total, when the recommendation says so (parameters.v101TotalValue); else null (unit price x units, as before). */
export function v101ExplicitSaleTotal(parameters: unknown): number | null {
  const raw = v101IsRecord(parameters) ? parameters.v101TotalValue : undefined;
  return typeof raw === 'number' && Number.isFinite(raw) && raw > 0 ? Math.round(raw) : null;
}

/**
 * A recommended purchase (parameters.countsAsMarketPurchase) adds to the market's purchase pressure when the canonical
 * engine carries it out, exactly as buying by hand does. Written onto the engine's result from the state the action started from.
 */
export function v101RecordCanonicalMarketPurchase(liveState: unknown, nextState: unknown, item: unknown, units: number, parameters: unknown): void {
  if (!v101IsRecord(parameters) || parameters.countsAsMarketPurchase !== true || typeof item !== 'string' || !(units > 0) || !v101IsRecord(nextState)) return;
  nextState.purchasePressure = v101AddPurchasePressure(v101IsRecord(liveState) ? liveState.purchasePressure : undefined, item, units);
}

export interface V101TradePick { resource: string; quantity: number; buyTotal: number; buyFirst: number; saleTotal: number; saleFirst: number; profit: number }

/**
 * The best purchase to resell in the same region: the item AND the quantity together, the one with the most profit
 * (what the units sell for one by one, minus what they cost one by one), within `maxUnits` and the cash. The quotes are
 * the ones the Resource Market charges and the Sell Market pays, so the card's numbers are the numbers the market gives.
 * The first of equal profits wins (resources are tried in the given order), the smaller quantity on a tie. null when nothing earns money.
 */
export function v101ChooseTradeBuy(i: { resources: readonly string[]; maxUnits: number; cash: number; buyQuote: (resource: string, quantity: number) => V101PurchaseQuote; saleQuote: (resource: string, quantity: number) => V99BulkSaleQuote }): V101TradePick | null {
  const cap = Math.max(0, Math.min(MAX_INVENTORY, Math.floor(Number(i.maxUnits) || 0)));
  if (cap < 1) return null;
  let best: V101TradePick | null = null;
  for (const resource of i.resources) {
    const buy = i.buyQuote(resource, cap);
    const sale = i.saleQuote(resource, cap);
    let cost = 0; let revenue = 0;
    for (let q = 1; q <= cap; q++) {
      cost += buy.unitPrices[q - 1];
      revenue += sale.unitPrices[q - 1] || 0;
      if (cost > i.cash) break;
      const profit = revenue - cost;
      if (profit > 0 && (!best || profit > best.profit)) best = { resource, quantity: q, buyTotal: cost, buyFirst: buy.unitPrices[0], saleTotal: revenue, saleFirst: sale.unitPrices[0] || 0, profit };
    }
  }
  return best;
}

/** What the sale of `count` units of an item would pay the human here and now (the sale price, the Sell Market's own). */
export function v101MakeBulkSaleQuoter(actor: V99AdviceActorView, world: V99AdviceWorldView | null | undefined, settings: V99AdviceSettingsView | null | undefined, rival: V99AdviceActorView | null | undefined): (resource: string, count: number) => V99BulkSaleQuote {
  const handicap = v99HumanSellHandicap(world, actor, rival, settings);
  const region = String(actor.currentRegion || '');
  return (resource: string, count: number) => v99QuoteBulkSale({
    resource, listPrice: v99MarketListPrice(resource, world ? world.resourcePrices : null), region,
    unitsAlreadySold: Number(world && world.supplyDemand ? world.supplyDemand[resource] : 0) || 0,
    activeEvents: world ? world.activeEvents : null, season: world ? world.season : null, seller: actor,
    isUnderdog: handicap.isUnderdog, leaderTax: handicap.leaderTax,
    approachesEnabled: Boolean(settings && settings.challengeApproachesEnabled === true), sabotageEnabled: Boolean(settings && settings.sabotageEnabled)
  }, count);
}

/** What `quantity` units of a resource would cost an actor: the V10.1 quote in a V10.1 match, else base price x quantity (the figure the AI's planning has always used). */
export function v101PurchaseCostEstimate(state: unknown, actorId: string, region: string, resource: string, quantity: number, extraPressure: number = 0, buyer?: V99AdviceActorView | null): number {
  const units = Math.max(1, Math.floor(Number(quantity) || 0));
  // V10.1 (SECTION 20BB): extraPressure = units of this resource already counted earlier in the same shopping list (the charge adds them to the pressure, so the estimate must too)
  return isV101Match(state) ? v101QuotePurchaseFromState(resource, units, actorId, region, state, { extraPressure, buyer }).total : getResourceMarketPrice(resource) * units;
}

/** The line under the Resource Market's cost in a V10.1 match: how the price moves. */
export const V101_MARKET_PRESSURE_NOTE = "Prices follow today's market, this region and the season. Every unit you buy makes the next one 1% dearer (up to +25%); that fades over a few days. Selling the same goods straight back here loses the tariff and the spread.";


// ---- 2. Challenges: a decision, not a free button ------------------------------------------------------------------------
// The skeptic's constraints: no per-region diminishing returns (a challenge can be won once per season already) and no
// wager cap tied to level (that would raise the $500 cap). What changes, in a V10.1 match only:
//  (a) the odds ceiling is 85%, not 95% (the Tourist at level 5 sat on 95% for everything);
//  (b) the pay multiplier falls as the odds rise (a risk-reward curve): the long shots keep their full multiplier, a sure
//      thing pays less, so 90% odds no longer also pay 2.4x;
//  (c) every challenge attempted tires the actor a little (the existing override-fatigue plumbing of the odds formula:
//      -1% odds per attempt, to -5%, halved each night), so the same button pressed three times in a turn is worse each time.
// V10.1 (SECTION 20BB): HONEST SCOPE. This is a RELATIVE balance change, not the removal of a free bet. Every shipped challenge still has a positive expected
// value for a Tourist at levels 1, 3 and 6 after the ceiling and the curve (about +$9 to +$160 per $100 wagered, up to the $500 cap); a challenge is a
// skill-and-odds bet the player is meant to win more often than not. What changed is how much better it is than everything else: the same button no
// longer pays 2.4x at 95%, and pressing it again and again tires the actor. Challenge approaches, when switched on, keep their own multipliers and caps.
/** The most a challenge's chance of winning can be in a V10.1 match (V10.0: 95%). */
export const V101_ODDS_CEILING = 0.85;
/** Below these odds a challenge pays its full multiplier; above, the pay falls V101_PAYOUT_SLOPE per point of odds, to V101_PAYOUT_FLOOR. */
export const V101_PAYOUT_KNEE = 0.5;
export const V101_PAYOUT_SLOPE = 1.4;
export const V101_PAYOUT_FLOOR = 0.45;
/** Each challenge attempted adds this to the actor's fatigue (it lowers every later challenge's odds by the same amount), to V101_FATIGUE_MAX. */
export const V101_FATIGUE_PER_CHALLENGE = 0.01;
export const V101_FATIGUE_MAX = 0.05;

/** The odds ceiling for the match: 85% in a V10.1 match, undefined (the formula's own 95%) in any other. */
export function v101OddsCeilingFor(state: unknown): number | undefined {
  return isV101Match(state) ? V101_ODDS_CEILING : undefined;
}

/** The share of a challenge's multiplier a win pays at these odds: 1 up to 50%, then falling to 0.45 (at 89%+). Pure. */
export function v101ChallengePayoutFactor(successChance: number): number {
  const p = Math.max(0, Math.min(1, Number(successChance) || 0));
  if (p <= V101_PAYOUT_KNEE) return 1;
  return Math.max(V101_PAYOUT_FLOOR, 1 - (p - V101_PAYOUT_KNEE) * V101_PAYOUT_SLOPE);
}

/** The pay factor for the match: 1 outside a V10.1 match (so the payout is the multiplier, as before), the curve inside one. `successChance` is the odds shown for the challenge (before any one-off ability). */
export function v101PayoutFactorFor(state: unknown, successChance: number): number {
  return isV101Match(state) ? v101ChallengePayoutFactor(successChance) : 1;
}

/** The actor's fatigue after one more challenge attempt: +1%, to 5% (a fatigue already above 5% from overrides is left alone). */
export function v101FatigueAfterChallenge(current: unknown): number {
  const now = Number.isFinite(Number(current)) ? Math.max(0, Number(current)) : 0;
  return now >= V101_FATIGUE_MAX ? now : Math.min(V101_FATIGUE_MAX, now + V101_FATIGUE_PER_CHALLENGE);
}

/** What one challenge is worth to the player at a wager: the dollars the list shows (the same numbers as the Recommended Action's card). */
export interface V101ChallengeTruth {
  /** Odds as shown (whole percent). */
  chancePct: number;
  wager: number;
  /** What a win pays: v99ChallengeWinReward, the Co-Pilot card's function. */
  win: number;
  /** What a loss costs: the wager. */
  lose: number;
  /** chance x win - (1 - chance) x wager, whole dollars. */
  average: number;
  baseMultiplier: number;
  /** What a win really pays per dollar wagered (win / wager, one decimal place). */
  effectiveMultiplier: number;
  /** Plain-language reasons the win differs from the base multiplier ("Tourist +20%"). */
  notes: string[];
}

/**
 * The list's numbers for one challenge: dollars won and lost at the wager, from the same functions the recommendation uses
 * (v99ChallengeWinReward with the live odds). `payoutFactor` is 1 outside a V10.1 match.
 */
export function v101ChallengeTruth(i: { challenge: V99ChallengeOffer; actor: V99ChallengeActorView; successChance: number; wager: number; leaderPenalty: boolean; payoutFactor?: number }): V101ChallengeTruth {
  const wager = Math.max(0, Math.floor(Number(i.wager) || 0));
  const p = Math.max(0, Math.min(1, Number(i.successChance) || 0));
  const factor = Number.isFinite(i.payoutFactor) && (i.payoutFactor as number) > 0 ? (i.payoutFactor as number) : 1;
  const win = v99ChallengeWinReward(i.challenge, i.actor, wager, i.leaderPenalty, factor);
  const mastery = v101IsRecord(i.actor.challengeMastery) ? Number(i.actor.challengeMastery[i.challenge.name]) || 0 : 0;
  const parts = computeChallengeRewardCore({
    wager, rewardMultiplier: Number(i.challenge.reward) || 1, characterName: i.actor.character ? i.actor.character.name : null, leaderPenalty: i.leaderPenalty,
    luckyStreak: Array.isArray(i.actor.masteryUnlocks) && i.actor.masteryUnlocks.includes('Lucky Streak'), consecutiveWins: Number(i.actor.consecutiveWins) || 0, masteryCount: mastery + 1, payoutFactor: factor
  });
  const notes: string[] = [];
  const character = i.actor.character ? i.actor.character.name : null;
  if (character === 'Tourist') notes.push('Tourist +20%');
  if (character === 'Businessman') notes.push('Businessman +10%');
  if (i.leaderPenalty) notes.push('leading by a lot -10%');
  if (parts.luckyStreakBonus > 0) notes.push(`Lucky Streak +${Math.round(parts.luckyStreakBonus * 100)}%`);
  if (parts.streakBonus > 0) notes.push(`win streak +${Math.round(parts.streakBonus * 100)}%`);
  if (parts.masteryBonus > 0) notes.push(`${parts.masteryLabel || 'mastery'} +${Math.round(parts.masteryBonus * 100)}%`);
  if (factor < 1) notes.push(`pay trimmed ${Math.round((1 - factor) * 100)}% for ${Math.round(p * 100)}% odds`);
  return {
    chancePct: Math.round(p * 100), wager, win, lose: wager, average: Math.round(p * win - (1 - p) * wager), baseMultiplier: Number(i.challenge.reward) || 1,
    effectiveMultiplier: wager > 0 ? Math.round((win / wager) * 10) / 10 : Number(i.challenge.reward) || 1, notes
  };
}

/** "Win +$1,920 (x3.8 with Tourist +20%) · Lose -$500 · on average +$410 at 74%" — the one line the challenge list prints under the wager. */
export function v101ChallengeTruthText(t: V101ChallengeTruth): string {
  const avg = `${t.average >= 0 ? '+' : '-'}${fmtMoney(Math.abs(t.average))}`;
  const how = t.notes.length > 0 ? ` (x${t.effectiveMultiplier} with ${t.notes.join(', ')})` : ` (x${t.effectiveMultiplier})`;
  return `Win +${fmtMoney(t.win)}${how} · Lose -${fmtMoney(t.lose)} · on average ${avg} at ${t.chancePct}%`;
}

/** The challenge list's money line (every match). Stateless. */
export function V101ChallengeTruthLine({ truth, className }: { truth: V101ChallengeTruth; className?: string }): React.ReactElement {
  return (
    <div className={className || 'text-xs opacity-90'} data-testid="v101-challenge-truth" aria-live="polite">
      {v101ChallengeTruthText(truth)}
    </div>
  );
}

/** The pay phrase of a challenge card: the base multiplier, and what a win really pays per dollar when that differs ("base ×2, ×2.4 for you"). */
export function v101PayLine(baseMultiplier: number, win: number, stake: number): string {
  const base = Number(baseMultiplier) || 1;
  const effective = stake > 0 ? Math.round((win / stake) * 10) / 10 : base;
  return Math.abs(effective - Math.round(base * 10) / 10) < 0.05 ? `pays ×${base}` : `base ×${base}, ×${effective} for you`;
}


// ---- 3. Screens that tell the truth about money (every match) ---------------------------------------------------------------
/** What a craft really earns on average: what it sells for, less what its materials cost to buy and the share of crafts that fail (the materials are lost). */
export interface V101CraftEconomics {
  /** The reference sale value of the output (what the Workshop has always shown). */
  sells: number;
  /** What the materials cost to buy in the Resource Market, tariff included, at the quoted prices. */
  materials: number;
  /** Chance a craft succeeds (90% for most characters). */
  successChance: number;
  /** successChance x sells - materials: the average result of one craft from bought materials. */
  average: number;
  /** True when the average is below zero. */
  losesMoney: boolean;
}

/**
 * The Workshop's honest numbers for a recipe. `materialCost(resource, count)` is what `count` units of an input cost
 * in the Resource Market for this match (v101QuoteMarketPurchase in a V10.1 match, base price plus the tariff in an older one).
 */
export function v101CraftEconomics(recipe: { output: string; inputs: object }, materialCost: (resource: string, count: number) => number, successChance: number = 0.9): V101CraftEconomics {
  const sells = v99ResourceBasePrice(recipe.output);
  const materials = Object.entries(recipe.inputs).reduce((sum, [input, count]) => sum + materialCost(input, Math.max(1, Math.floor(Number(count) || 0))), 0);
  const chance = Math.max(0, Math.min(1, Number(successChance) || 0));
  const average = Math.round(chance * sells - materials);
  return { sells, materials, successChance: chance, average, losesMoney: average < 0 };
}

/** The Workshop's value line: "Sells for about $700; the materials cost about $660 to buy (tariff included), and 1 craft in 10 fails and loses them: on average -$30 a craft." */
export function v101WorkshopValueText(e: V101CraftEconomics): string {
  const failing = Math.round((1 - e.successChance) * 100);
  const avg = `${e.average >= 0 ? '+' : '-'}${fmtMoney(Math.abs(e.average))}`;
  return `Sells for about ${fmtMoney(e.sells)}. Materials cost about ${fmtMoney(e.materials)} to buy (tariff included); ${failing}% of crafts fail and lose them. On average ${avg} a craft${e.losesMoney ? ' - a loss' : ''}.`;
}

/**
 * The materials' price for the Workshop label: the V10.1 purchase quote in a V10.1 match; in an older match the base
 * price plus the standing tariff, which is what the Resource Market charges there.
 */
export function v101MaterialCostFor(state: unknown, actorId: string, region: string, options?: V101StateQuoteOptions): (resource: string, count: number) => number {
  return (resource: string, count: number) => {
    if (!RESOURCE_CATEGORIES[resource]) return Math.round(getResourceMarketPrice(resource) || 0) * count;
    if (isV101Match(state)) return v101QuotePurchaseFromState(resource, count, actorId, region, state, options).total;
    return Math.round(getResourceMarketPrice(resource) * (1 + calculateRegionalTariffRate(actorId, region, state))) * count;
  };
}

/** "Conserve Action Points": the actions left over at the end of a turn do NOT carry into the next one, and this says so. */
export const V101_PASS_TURN_TITLE = 'Pass the Rest of Your Actions';
export const V101_PASS_TURN_DESCRIPTION = 'End your turn without using the actions you have left. Unused actions do not carry over: every turn starts with its full number again.';
export const V101_PASS_TURN_OUTCOME = 'Your turn ends; the unused actions are lost (there is no rollover)';

/** The Spring/Summer/Autumn/Winter tooltip's income line: the season's yield bonus is real only for investment income, so it is shown only when investments are on. */
export function v101SeasonInvestmentLine(season: string, investmentsEnabled: boolean): string | null {
  if (!investmentsEnabled) return null;
  const bonus = Number(SEASON_EFFECTS[season]?.bonusResourceChance) || 0;
  return `Investment income: ${bonus >= 0 ? '+' : '-'}${Math.round(Math.abs(bonus) * 100)}%`;
}

/** The regional standing panel's yield cell: standing sets travel costs and the tariff, never the yields (nothing reads the old "Yields: 125%" figure). */
export const V101_STANDING_YIELD_TEXT = 'Yields: unchanged';

/**
 * The turn number the nightly investment payout uses, so the quote on screen is the money that arrives. A two-player
 * match pays with the day the night ends into (day + 1); a team match with the turn counter + 1. The quotes used the turn
 * counter in every mode, which a two-player match advances on every actor switch (up to 11% more than was paid by day 28).
 */
export function investmentPayoutTurn(state: { day?: unknown; turnCounter?: unknown; selectedMode?: unknown } | null | undefined): number {
  const day = Math.max(1, Math.floor(Number(state?.day) || 1));
  const counter = Math.floor(Number(state?.turnCounter) || 0);
  return isTeamModeSelection(typeof state?.selectedMode === 'string' ? state.selectedMode : null) ? (counter > 0 ? counter : day) + 1 : day + 1;
}

/** The turn the AI's investment ROI projects from: the honest payout turn in a V10.1 match, the old turn counter in an older one (its choices must not change). */
export function v101AiInvestmentTurn(state: { day?: unknown; turnCounter?: unknown; selectedMode?: unknown; rulesVersion?: unknown } | null | undefined): number {
  return isV101Match(state) ? investmentPayoutTurn(state) : (Number(state?.turnCounter) || Number(state?.day) || 1);
}


// ---- 4. The balance lab sees the market loop and the one-button challenge ---------------------------------------------------
// The lab (SECTION 20M) priced a Resource Market purchase at one unit per action, listed at most three items trading well
// above base, sold at the list price with no region or oversupply terms and kept every actor at level 1 for the whole match,
// so it reported "no buy-low/sell-high loop exists" and a healthy challenge economy while the live game had both problems.
// With `liveEconomy: 'v100' | 'v101'` in the config the lab plays the live game's economy under that rules stamp instead:
// seasons (a challenge can be won again each season), experience and levels (+1 to every stat per level), the Sell Market's
// own sale price (region demand, season, oversupply: v99QuoteBulkSale), a Resource Market purchase of any quantity at the
// stamp's own price (flat base + tariff for V10.0, v101QuoteMarketPurchase for V10.1), purchase pressure, the odds ceiling,
// the pay curve and challenge fatigue. Without it the lab is exactly what it was (every existing lab test keeps its numbers).

/** Starting stats of the characters the lab can play (the live CHARACTERS table). */
const V101_LAB_STATS: Record<string, { strength: number; charisma: number; luck: number; intelligence: number }> = {
  Tourist: { strength: 3, charisma: 5, luck: 4, intelligence: 3 }
};

/** The season on a day, as the live match rolls it (7 days each: Summer, Autumn, Winter, Spring). */
export function v101LabSeason(day: number): string {
  return ['Summer', 'Autumn', 'Winter', 'Spring'][Math.floor((Math.max(1, day) - 1) / 7) % 4];
}

/** Sets an actor up for the live economy (the lab's own actor, mutated). */
export function balLiveSetup(w: BalanceWorld, a: BalActor): void {
  const rules = w.config.liveEconomy || w.config.rulesStamp;
  if (!rules) return;
  a.rules = rules;
  a.fatigue = 0;
  a.mastery = {};
  if (!w.config.liveEconomy) return;
  a.live = true;
  const name = w.config.character && V101_LAB_STATS[w.config.character] ? w.config.character : 'Balanced';
  a.character = { name };
  if (V101_LAB_STATS[name]) a.stats = { ...V101_LAB_STATS[name] };
  w.supply = {};
  w.pressure = {};
}

/** The odds of an actor winning a challenge in the lab: the canonical formula, with the V10.1 ceiling and fatigue when the lab plays V10.1. */
export function balChallengeOdds(a: BalActor, c: { difficulty: number; type: string }): number {
  return computeChallengeSuccessChanceCore({
    difficulty: c.difficulty, type: c.type, stats: a.stats, characterName: a.character.name, level: a.level,
    ...(a.rules === 'v101' ? { fatiguePenalty: a.fatigue || 0, oddsCeiling: V101_ODDS_CEILING } : {})
  });
}

/** What a win pays an actor in the lab: the canonical payout, with the repeat-win mastery of the live game and, in V10.1, the pay curve. */
export function balChallengeReward(a: BalActor, c: { name?: string; difficulty: number; type: string; reward: number }, wager: number): number {
  const mastery = a.live && c.name ? (a.mastery?.[c.name] || 0) + 1 : 1;
  return computeChallengeRewardCore({
    wager, rewardMultiplier: c.reward, characterName: a.character.name, consecutiveWins: a.consecutiveWins, masteryCount: mastery,
    ...(a.rules === 'v101' ? { payoutFactor: v101ChallengePayoutFactor(balChallengeOdds(a, c)) } : {})
  }).reward;
}

function balLiveSaleInput(w: BalanceWorld, a: BalActor, item: string): V99SellPriceInput {
  return {
    resource: item, listPrice: w.prices[item] ?? getResourceMarketPrice(item), region: a.currentRegion, unitsAlreadySold: (w.supply || {})[item] || 0,
    activeEvents: null, season: v101LabSeason(w.day), seller: a, isUnderdog: false, leaderTax: false, approachesEnabled: false, sabotageEnabled: false
  };
}

/** What the lab's Sell Market pays for `count` units (the live sale price, unit by unit). */
export function balLiveSaleQuote(w: BalanceWorld, a: BalActor, item: string, count: number): V99BulkSaleQuote {
  return v99QuoteBulkSale(balLiveSaleInput(w, a, item), count);
}

/** What the lab's Resource Market charges for `quantity` units, by the rules the lab plays (V10.0: flat base + 10% tariff; V10.1: the V10.1 quote). */
function balLiveBuyQuote(w: BalanceWorld, a: BalActor, item: string, quantity: number): V101PurchaseQuote {
  const units = Math.max(1, Math.floor(quantity));
  if (a.rules === 'v101') {
    return v101QuoteMarketPurchase({ resource: item, region: a.currentRegion, quantity: units, listPrice: w.prices[item] ?? getResourceMarketPrice(item), tariffRate: 0.1, pressureUnits: (w.pressure || {})[item] || 0, season: v101LabSeason(w.day) });
  }
  const unit = Math.round(getResourceMarketPrice(item) * 1.1);
  const unitPrices = Array.from({ length: units }, () => unit);
  return { quantity: units, unitPrices, total: unit * units, first: unit, last: unit, gross: getResourceMarketPrice(item), tariffPercent: 10 };
}

/** The lab's best purchase to resell here: the item and quantity together (the same chooser the Recommended Action's card uses). */
export function balLiveBestBuy(w: BalanceWorld, a: BalActor): V101TradePick | null {
  return v101ChooseTradeBuy({
    resources: BASE_MARKET_RESOURCES, maxUnits: MAX_INVENTORY - a.inventory.length, cash: a.money,
    buyQuote: (item, quantity) => balLiveBuyQuote(w, a, item, quantity),
    saleQuote: (item, quantity) => balLiveSaleQuote(w, a, item, quantity)
  });
}

export function balLiveSell(w: BalanceWorld, a: BalActor, item: string): boolean {
  const units = a.inventory.filter(x => x === item).length;
  if (units < 1) return false;
  const quote = balLiveSaleQuote(w, a, item, units);
  a.inventory = a.inventory.filter(x => x !== item);
  a.money += quote.total;
  w.supply = { ...(w.supply || {}), [item]: ((w.supply || {})[item] || 0) + units };
  return true;
}

export function balLiveBuy(w: BalanceWorld, a: BalActor, item: string, quantity: number): boolean {
  const room = MAX_INVENTORY - a.inventory.length;
  const units = Math.min(Math.max(1, Math.floor(quantity)), room);
  if (units < 1) return false;
  const quote = balLiveBuyQuote(w, a, item, units);
  if (a.money < quote.total) return false;
  a.money -= quote.total;
  a.inventory = [...a.inventory, ...Array.from({ length: units }, () => item)];
  a.actionsUsedThisTurn += 1;
  if (a.rules === 'v101') w.pressure = v101AddPurchasePressure(w.pressure, item, units);
  return true;
}

/** What a challenge attempt does to an actor in the lab: experience and levels on a win, repeat-win mastery, and (V10.1) fatigue on every attempt. */
export function balLiveAfterChallenge(a: BalActor, c: { name: string; difficulty: number }, won: boolean, xpBefore: number = a.xp): void {
  if (a.rules === 'v101') a.fatigue = v101FatigueAfterChallenge(a.fatigue);
  if (!won || !a.live) return;
  a.mastery = { ...(a.mastery || {}), [c.name]: ((a.mastery || {})[c.name] || 0) + 1 };
  let xp = xpBefore + c.difficulty * 20; // V10.1 (SECTION 20BB): from the experience BEFORE the attempt (balReduce has already copied the reducer's own xp into the actor; adding to it would count a win twice)
  while (xp >= a.level * 100) {
    xp -= a.level * 100;
    a.level += 1;
    a.stats = { strength: a.stats.strength + 1, charisma: a.stats.charisma + 1, luck: a.stats.luck + 1, intelligence: a.stats.intelligence + 1 };
  }
  a.xp = xp;
}

/** The end of a lab day in the live economy: oversupply and purchase pressure fade, fatigue halves, a new season frees the challenges. */
export function balLiveEndOfDay(w: BalanceWorld): void {
  const live = Boolean(w.config.liveEconomy);
  if (live) {
    w.supply = v99DecaySupplyDemand(w.supply);
    if (w.config.liveEconomy === 'v101') w.pressure = v101DecayPurchasePressure(w.pressure);
  }
  const newSeason = v101LabSeason(w.day) !== v101LabSeason(w.day + 1);
  Object.values(w.actors).forEach(a => {
    if (a.rules) a.fatigue = Math.max(0, (a.fatigue || 0) * OVERRIDE_FATIGUE_DECAY);
    if (live && newSeason) a.completedThisSeason = [];
  });
}


// ---- Self-tests (suite v101ec) --------------------------------------------------------------------------------------------
// <<V101-SLOT ECON end>>

