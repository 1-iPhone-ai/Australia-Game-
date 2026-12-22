// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { CRAFTING_RECIPES, GAME_VERSION, MAX_INVENTORY, OVERRIDE_FATIGUE_DECAY, RESOURCE_MARKET_RESOURCES } from '../../../src/game/data/regions-challenges-goods';
import {
  type ActionExecutionContext, canonicalStateFromLiveRuntime, computeChallengeRewardCore, computeChallengeSuccessChanceCore, type GameAction,
  getResourceMarketPrice, mulberry32Next, reduceGameAction,
} from '../../../src/game/data/types';
import { DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { gameStateReducer } from '../../../src/game/rules/actions-and-reducer';
import { getActorScaledInvestmentReturn } from '../../../src/game/rules/economy-and-teams';
import { playerReducer } from '../../../src/game/rival/decision-systems';
import { generateCoPilotPlayerActionCandidates } from '../../../src/game/assistants/co-pilot';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { type BalancePolicyId, type BalanceSimConfig, balBundle, createBalanceSimConfig, createBalanceWorld, runBalanceMatch } from '../../../src/game/lab/balance-lab';
import { createV95SaveFixture, prepareSaveLoadTransaction } from '../../../src/game/saves/stability-and-release-checks';
import { FIRST_RUN_CHARACTER_NAME, FIRST_RUN_GOAL, FIRST_RUN_START_REGION } from '../../../src/game/screens/first-run';
import {
  type V99AdviceActorView, type V99AdviceSettingsView, v99BuildClassicChallengeCandidates, v99BuildTradeCandidate, v99ChallengeActorUpdate,
  type V99ChallengeActorView, type V99ChallengeOffer, v99ChallengeWinReward, v99ClassicChallengeChance, v99MarketBuyUnitPrice, v99OpenChallengesFor,
  v99ProjectExecutorStateOntoMatchState, v99ResolveCanonicalChallenge, v99RunHumanDoIt,
} from '../../../src/game/advice/trustworthy-advice';
import { type V99BulkSaleQuote, v99PurchasePriceLabel, v99QuoteBulkSale, v99QuoteResourcePurchase } from '../../../src/game/screens/play-screen-v99';
import { V100_RULES_VERSION } from '../../../src/game/data/foundations-v100';
import { isV101Match, migrateSaveTo1010, V101_ADDED_STATE_KEYS, V101_RULES_VERSION } from '../../../src/game/data/foundations-v101';
import {
  investmentPayoutTurn, readPurchasePressure, sanitizePurchasePressure, V101_FATIGUE_MAX, V101_FATIGUE_PER_CHALLENGE, V101_ODDS_CEILING,
  V101_PASS_TURN_DESCRIPTION, V101_PASS_TURN_OUTCOME, V101_PASS_TURN_TITLE, V101_PAYOUT_FLOOR, V101_PRESSURE_UNITS_MAX, V101_STANDING_YIELD_TEXT,
  v101AddPurchasePressure, v101AiInvestmentTurn, v101ChallengePayoutFactor, v101ChallengeTruth, V101ChallengeTruthLine, v101ChallengeTruthText,
  v101ChooseTradeBuy, v101CraftEconomics, v101DayPressurePatch, v101ExplicitPurchaseTotal, v101ExplicitSaleTotal, v101FatigueAfterChallenge,
  v101MakeBulkSaleQuoter, v101MaterialCostFor, v101OddsCeilingFor, v101PayLine, v101PayoutFactorFor, v101PressureFactor, v101PurchaseCostEstimate,
  type V101PurchaseQuote, v101QuoteMarketPurchase, v101QuotePurchaseFromState, v101SeasonInvestmentLine, v101WorkshopValueText,
} from '../../../src/game/rules/pay-and-challenge-balance';
import { v99ElementText } from '../saves/session-safety';
// </imports>

/** The fatigue an attempt leaves behind: unchanged outside a V10.1 match. */
export function v101FatigueForMatch(state: unknown, current: unknown): number {
  const now = Number.isFinite(Number(current)) ? Math.max(0, Number(current)) : 0;
  return isV101Match(state) ? v101FatigueAfterChallenge(now) : now;
}

export function runV101EconomySelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const json = (v: unknown) => JSON.stringify(v);
  const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
  const state = (stamp: number | null, extra: Record<string, unknown> = {}): Record<string, unknown> => ({
    ...(stamp === null ? {} : { rulesVersion: stamp }), day: 3, turnCounter: 5, season: 'Summer', selectedMode: 'ai', resourcePrices: {}, supplyDemand: {}, activeEvents: [], ...extra
  });
  const s101 = (extra: Record<string, unknown> = {}) => state(V101_RULES_VERSION, extra);
  const s100 = (extra: Record<string, unknown> = {}) => state(V100_RULES_VERSION, extra);
  const neutral: V99AdviceActorView = { id: 'player', character: { name: 'Explorer' }, masteryUnlocks: [], debuffs: [], currentRegion: 'NSW', inventory: [], money: 3000 };

  check('v101ec_01_round_trip_never_pays', 'In a V10.1 match buying then selling the same item in the same region always loses at least the tariff, for every resource, region, season, price level and quantity', () => {
    const regions = ['NSW', 'WA', 'TAS'];
    const seasons = ['Summer', 'Winter'];
    let checked = 0;
    for (const resource of RESOURCE_MARKET_RESOURCES) {
      const base = getResourceMarketPrice(resource);
      for (const region of regions) for (const season of seasons) for (const level of [0.5, 1, 2]) for (const quantity of [1, 8, 50]) {
        const list = Math.round(base * level);
        const buy = v101QuoteMarketPurchase({ resource, region, quantity, listPrice: list, tariffRate: 0.1, pressureUnits: 0, season, activeEvents: [] });
        const sale = v99QuoteBulkSale({ resource, listPrice: list, region, unitsAlreadySold: 0, activeEvents: [], season, seller: neutral, isUnderdog: false, leaderTax: false, approachesEnabled: false, sabotageEnabled: false }, quantity);
        checked++;
        if (sale.total * 1.1 > buy.total + quantity) return `${resource} x${quantity} in ${region} (${season}, list ${list}): paid ${buy.total}, sold for ${sale.total}`;
        if (quantity > 1 && !(sale.total < buy.total)) return `${resource} x${quantity}: the sale ${sale.total} is not below the purchase ${buy.total}`;
      }
    }
    return checked > 1000 || `only ${checked} cases`;
  });

  check('v101ec_02_old_matches_keep_the_flat_price', 'A V10.0-stamped, an unstamped and a classic-rules match buy at the base price plus the tariff, move for move (Hydropower x50 in QLD = $132 each, $6,600), whatever the market is doing', () => {
    const live = { resourcePrices: { Hydropower: 230 }, activeEvents: [{ region: 'QLD', effect: { resourcePrice: { Hydropower: 1.4 } } }], purchasePressure: { Hydropower: 40 } };
    const stamps: Array<number | null> = [V100_RULES_VERSION, null, 999];
    const rows = stamps.map(stamp => {
      const st = state(stamp, live);
      const q = v99QuoteResourcePurchase('Hydropower', 50, 'player', 'QLD', st);
      return { unit: v99MarketBuyUnitPrice('Hydropower', 'player', 'QLD', st), q };
    });
    const bad = rows.filter(r => r.unit !== 132 || r.q.total !== 6600 || r.q.unitPrice !== 132 || r.q.lastUnitPrice !== undefined || r.q.tariffPercent !== 10);
    const estimate = v101PurchaseCostEstimate(s100(live), 'ai', 'QLD', 'Hydropower', 7) === getResourceMarketPrice('Hydropower') * 7 && v101PurchaseCostEstimate(state(null), 'ai', 'QLD', 'Hydropower', 7) === 840;
    return (bad.length === 0 && estimate && v99PurchasePriceLabel(rows[0].q) === '$132 each (incl. 10% tariff)') || json({ bad, estimate });
  });

  check('v101ec_03_one_quote_for_every_screen', 'The Resource Market row, the quantity preview, the card and the purchase all read one V10.1 quote: unit prices never fall, the total is their sum, and today\'s price, region and season move it', () => {
    const st = s101({ resourcePrices: { Gold: 240 }, season: 'Summer', purchasePressure: { Gold: 6 } });
    const one = v99MarketBuyUnitPrice('Gold', 'player', 'NSW', st);
    const many = v99QuoteResourcePurchase('Gold', 12, 'player', 'NSW', st);
    const direct = v101QuotePurchaseFromState('Gold', 12, 'player', 'NSW', st);
    const calm = v99MarketBuyUnitPrice('Gold', 'player', 'NSW', s101({ resourcePrices: { Gold: 150 } }));
    const rising = direct.unitPrices.every((p, k) => k === 0 || p >= direct.unitPrices[k - 1]);
    const label = v99PurchasePriceLabel(many);
    return (one === direct.first && many.total === direct.total && sum(direct.unitPrices) === direct.total && many.lastUnitPrice === direct.last && rising && direct.last > direct.first
      && one > calm && label.includes('rising to') && label.includes('10% tariff')) || json({ one, calm, total: many.total, first: direct.first, last: direct.last, label });
  });

  check('v101ec_04_purchase_pressure_state', 'Purchase pressure: sanitised on load, added unit by unit, faded by 30% a day in a V10.1 match only, never mutating its input', () => {
    const raw = { Gold: 12.9, Opals: -3, Coral: 'x', Nonsense: 5, Wine: 99999 };
    const clean = sanitizePurchasePressure(raw);
    const frozen = Object.freeze({ Gold: 10 });
    const added = v101AddPurchasePressure(frozen, 'Gold', 5);
    const faded = v101DayPressurePatch(s101({ purchasePressure: { Gold: 10, Wine: 1 } }));
    const old = v101DayPressurePatch(s100({ purchasePressure: { Gold: 10 } }));
    const none = v101DayPressurePatch(s101({}));
    return (json(clean) === json({ Gold: 12, Wine: V101_PRESSURE_UNITS_MAX }) && sanitizePurchasePressure(5) === null && sanitizePurchasePressure([1]) === null
      && added.Gold === 15 && frozen.Gold === 10 && json(faded) === json({ purchasePressure: { Gold: 7 } }) && json(old) === '{}' && json(none) === '{}'
      && v101PressureFactor(5) === 1.05 && v101PressureFactor(500) === 1.25 && json(readPurchasePressure(s101({ purchasePressure: { Gold: 3 } }))) === '{"Gold":3}' && json(readPurchasePressure({})) === '{}'
      && V101_ADDED_STATE_KEYS.includes('purchasePressure')) || json({ clean, added, faded, old });
  });

  check('v101ec_05_reducer_buys_and_fades', 'The match reducer adds bought units to the pressure, and the new day fades it in a V10.1 match but leaves a V10.0 match untouched (and a day still passes)', () => {
    const after = gameStateReducer({ ...s101(), purchasePressure: { Gold: 4 } }, { type: 'UPDATE_PURCHASE_PRESSURE', payload: { resource: 'Gold', amount: 6 } }) as Record<string, unknown>;
    const bought = readPurchasePressure(after).Gold;
    const nextDay101 = gameStateReducer({ ...s101(), day: 4, purchasePressure: { Gold: 10 } }, { type: 'NEXT_DAY' }) as Record<string, unknown>;
    const nextDay100 = gameStateReducer({ ...s100(), day: 4, purchasePressure: { Gold: 10 } }, { type: 'NEXT_DAY' }) as Record<string, unknown>;
    return (bought === 10 && readPurchasePressure(nextDay101).Gold === 7 && nextDay101.day === 5 && readPurchasePressure(nextDay100).Gold === 10 && nextDay100.day === 5) || json({ bought, d101: nextDay101.purchasePressure, d100: nextDay100.purchasePressure });
  });

  check('v101ec_06_card_picks_item_and_quantity_together', 'The trade choice picks the item and the quantity together by total profit (the brute-force best within cash and space), and the recommendation card, whose buy side now carries the buyer\'s own sale bonuses, finds no riskless resale for a Businessman with Investment Genius', () => {
    // v101ChooseTradeBuy on a market where a resale does pay (synthetic quoters): its N is the brute-force best, within cash and space.
    const synthBuy = (resource: string, quantity: number): V101PurchaseQuote => {
      const unit = resource === 'A' ? 100 : 60;
      const unitPrices = Array.from({ length: quantity }, (_, k) => Math.round(unit * (1 + 0.01 * (k + 1))));
      return { quantity, unitPrices, total: unitPrices.reduce((x, y) => x + y, 0), first: unitPrices[0], last: unitPrices[quantity - 1], gross: unit, tariffPercent: 10 };
    };
    const synthSale = (resource: string, quantity: number): V99BulkSaleQuote => {
      const unit = resource === 'A' ? 112 : 70;
      const unitPrices = Array.from({ length: quantity }, (_, k) => Math.floor(unit * (1 - 0.01 * k)));
      return { units: quantity, total: unitPrices.reduce((x, y) => x + y, 0), unitPrices, first: unitPrices[0], last: unitPrices[quantity - 1], regionalBonus: 1, supplyDemandModFirst: 1, supplyDemandModLast: 1 };
    };
    const cash = 1500;
    const pick = v101ChooseTradeBuy({ resources: ['A', 'B'], maxUnits: MAX_INVENTORY, cash, buyQuote: synthBuy, saleQuote: synthSale });
    let best = 0; let bestQ = 0; let bestR = '';
    for (const r of ['A', 'B']) {
      const b = synthBuy(r, MAX_INVENTORY); const sl = synthSale(r, MAX_INVENTORY); let cost = 0; let rev = 0;
      for (let q = 1; q <= MAX_INVENTORY; q++) { cost += b.unitPrices[q - 1]; rev += sl.unitPrices[q - 1]; if (cost > cash) break; if (rev - cost > best) { best = rev - cost; bestQ = q; bestR = r; } }
    }
    // The shipped card for the trader who used to be able to buy-and-resell at a profit: now nothing resells for more than it costs.
    const trader: V99AdviceActorView = { id: 'player', money: 4000, currentRegion: 'NSW', inventory: [], character: { name: 'Businessman' }, masteryUnlocks: ['Investment Genius'], debuffs: [] };
    const world = s101({ resourcePrices: {}, supplyDemand: {} });
    const settings: V99AdviceSettingsView = { challengeApproachesEnabled: false, sabotageEnabled: false };
    const card = v99BuildTradeCandidate({ id: 'trade', actor: trader, world, settings, rival: null, tariffState: world, apSettings: DEFAULT_GAME_SETTINGS, wealthGoal: false, cash: 4000, reserve: 250 });
    return (pick !== null && best > 0 && pick.resource === bestR && pick.quantity === bestQ && pick.profit === best && pick.buyTotal <= cash && pick.quantity > 1
      && card.isValid === false && /resells here for more/.test(String(card.invalidationReason))) || json({ pick, best, bestQ, bestR, valid: card.isValid, reason: card.invalidationReason });
  });

  check('v101ec_07_card_for_a_neutral_player_is_not_a_money_machine', 'A V10.1 purchase card never proposes a buy-to-resell for a neutral character (no purchase earns money), and a V10.0 card is exactly as it was (one unit, the flat price)', () => {
    const settings: V99AdviceSettingsView = { challengeApproachesEnabled: false, sabotageEnabled: false };
    const live = { resourcePrices: { Gold: 220, Coral: 40 }, supplyDemand: {} };
    const w101 = s101(live); const w100 = s100(live);
    const c101 = v99BuildTradeCandidate({ id: 't', actor: neutral, world: w101, settings, rival: null, tariffState: w101, apSettings: DEFAULT_GAME_SETTINGS, wealthGoal: false, cash: 3000, reserve: 250 });
    const c100 = v99BuildTradeCandidate({ id: 't', actor: neutral, world: w100, settings, rival: null, tariffState: w100, apSettings: DEFAULT_GAME_SETTINGS, wealthGoal: false, cash: 3000, reserve: 250 });
    const p100 = (c100.parameters || {}) as Record<string, unknown>;
    return (c101.isValid === false && /resells here for more/.test(String(c101.invalidationReason)) && c100.isValid && p100.quantity === 1 && c100.expectedOutcome.startsWith('1 ') && p100.v101TotalCost === undefined && p100.countsAsMarketPurchase === undefined
      && c100.costEstimate === v99MarketBuyUnitPrice(String(p100.resource), 'player', 'NSW', w100)) || json({ c101: [c101.isValid, c101.invalidationReason], c100: [c100.isValid, c100.title, p100.quantity] });
  });

  check('v101ec_08_sell_card_sells_the_stack', 'In a V10.1 match the sell card sells the whole stack at the Sell Market\'s unit-by-unit quote and says so; in a V10.0 match it still sells one unit', () => {
    const settings: V99AdviceSettingsView = { challengeApproachesEnabled: false, sabotageEnabled: false };
    const seller: V99AdviceActorView = { ...neutral, inventory: ['Coral', 'Coral', 'Coral', 'Coral', 'Wine'], currentRegion: 'QLD' };
    const w101 = s101({ resourcePrices: { Coral: 100, Wine: 20 } }); const w100 = s100({ resourcePrices: { Coral: 100, Wine: 20 } });
    const c101 = v99BuildTradeCandidate({ id: 't', actor: seller, world: w101, settings, rival: null, tariffState: w101, apSettings: DEFAULT_GAME_SETTINGS, wealthGoal: false });
    const c100 = v99BuildTradeCandidate({ id: 't', actor: seller, world: w100, settings, rival: null, tariffState: w100, apSettings: DEFAULT_GAME_SETTINGS, wealthGoal: false });
    const bulk = v99QuoteBulkSale({ resource: 'Coral', listPrice: 100, region: 'QLD', unitsAlreadySold: 0, activeEvents: [], season: 'Summer', seller, isUnderdog: false, leaderTax: false, approachesEnabled: false, sabotageEnabled: false }, 4);
    const p101 = (c101.parameters || {}) as Record<string, unknown>; const p100 = (c100.parameters || {}) as Record<string, unknown>;
    return (p101.quantity === 4 && p101.v101TotalValue === bulk.total && c101.expectedStateDelta.cashDelta === bulk.total && c101.title.includes('4 × Coral') && p100.quantity === 1 && c100.title.startsWith('Sell Coral') && p100.v101TotalValue === undefined)
      || json({ q101: p101.quantity, total: p101.v101TotalValue, bulk: bulk.total, t100: c100.title });
  });

  check('v101ec_09_do_it_carries_the_quantity', '"Do It" hands the card\'s quantity to the buy and sell handlers; a card without one (V10.0) calls them exactly as before', () => {
    const calls: string[] = [];
    const hands = {
      travel: () => { /* unused */ }, sell: (r: string, price: number, q?: number) => { calls.push(`sell ${r} ${price} ${q === undefined ? '-' : q}`); },
      buy: (r: string, q?: number) => { calls.push(`buy ${r} ${q === undefined ? '-' : q}`); return true; }, buyEquipment: () => { /* unused */ }, travelCost: () => 0
    };
    v99RunHumanDoIt('buy_market', hands, { parameters: { item: 'Gold', quantity: 6 } });
    v99RunHumanDoIt('buy_market', hands, { parameters: { item: 'Gold', quantity: 1 } });
    v99RunHumanDoIt('sell', hands, { parameters: { item: 'Coral', listPrice: 90, quantity: 4 } });
    v99RunHumanDoIt('sell', hands, { parameters: { item: 'Coral', listPrice: 90 } });
    return json(calls) === json(['buy Gold 6', 'buy Gold -', 'sell Coral 90 4', 'sell Coral 90 -']) || json(calls);
  });

  check('v101ec_10_canonical_engine_charges_the_quote', 'The engine charges a V10.1 purchase its quoted total and records the pressure; a purchase without the V10.1 fields costs unit price x quantity as before', () => {
    const w = createBalanceWorld(createBalanceSimConfig({ seed: 5, days: 10 }));
    const run = (parameters: Record<string, unknown>) => {
      const res = reduceGameAction(canonicalStateFromLiveRuntime(balBundle(w)), { actorId: 'player', type: 'buy_market', item: 'Coral', price: 100, parameters } as unknown as GameAction, { active: true, operation: 'buy_market', actorId: 'player' } as ActionExecutionContext);
      const next = (res && res.nextState ? res.nextState : {}) as unknown as Record<string, unknown>;
      const actors = (next.actorsById || {}) as Record<string, { money?: number; inventory?: string[] }>;
      return { ok: Boolean(res && res.success), money: actors.player && typeof actors.player.money === 'number' ? actors.player.money : NaN, held: actors.player && actors.player.inventory ? actors.player.inventory.length : -1, pressure: next.purchasePressure };
    };
    const before = w.actors.player.money;
    const v101 = run({ quantity: 3, v101TotalCost: 333, countsAsMarketPurchase: true });
    const old = run({ quantity: 3 });
    return (v101.ok && before - v101.money === 333 && v101.held === 3 && json(v101.pressure) === '{"Coral":3}' && old.ok && before - old.money === 300 && old.pressure === undefined
      && v101ExplicitPurchaseTotal({ v101TotalCost: 12.4 }) === 12 && v101ExplicitPurchaseTotal({}) === null && v101ExplicitSaleTotal({ v101TotalValue: -5 }) === null) || json({ before, v101, old });
  });

  check('v101ec_11_odds_ceiling', 'A V10.1 match caps the chance of winning a challenge at 85% (the Recommended Action, the dialog\'s formula and the rival\'s); a V10.0 match keeps 95%', () => {
    const strong = { strength: 9, charisma: 9, luck: 9, intelligence: 9 };
    const core95 = computeChallengeSuccessChanceCore({ difficulty: 1, type: 'physical', stats: strong, characterName: 'Tourist', level: 6 });
    const core85 = computeChallengeSuccessChanceCore({ difficulty: 1, type: 'physical', stats: strong, characterName: 'Tourist', level: 6, oddsCeiling: V101_ODDS_CEILING });
    const actor: V99ChallengeActorView = { id: 'player', character: { name: 'Tourist' }, stats: strong, level: 6, overrideFatigue: 0 };
    const offer: V99ChallengeOffer = { name: 'Test Run', type: 'physical', difficulty: 1, reward: 1.5 };
    const c101 = v99ClassicChallengeChance(offer, actor, s101(), null, null);
    const c100 = v99ClassicChallengeChance(offer, actor, s100(), null, null);
    const cOld = v99ClassicChallengeChance(offer, actor, state(null), null, null);
    const low = computeChallengeSuccessChanceCore({ difficulty: 3, type: 'physical', stats: { strength: 2, charisma: 2, luck: 2, intelligence: 2 }, level: 1, oddsCeiling: 0.85 });
    return (core95 === 0.95 && core85 === 0.85 && c101 === 0.85 && c100 === 0.95 && cOld === 0.95 && low < 0.4 && v101OddsCeilingFor(s101()) === 0.85 && v101OddsCeilingFor(s100()) === undefined && v101OddsCeilingFor({}) === undefined)
      || json({ core95, core85, c101, c100, cOld, low });
  });

  check('v101ec_12_pay_falls_as_odds_rise', 'The pay curve pays the full multiplier up to 50% odds, falls as the odds rise and never rises again; 90% odds do not also pay x2.4; a V10.0 payout is the multiplier exactly (pinned: Tourist, $500, x2, second win = $1,500)', () => {
    const odds = Array.from({ length: 101 }, (_, k) => k / 100);
    const factors = odds.map(v101ChallengePayoutFactor);
    const monotone = factors.every((f, k) => k === 0 || f <= factors[k - 1] + 1e-12);
    const tourist: V99ChallengeActorView = { id: 'player', character: { name: 'Tourist' }, challengeMastery: { 'Rock Carving': 1 }, consecutiveWins: 0, masteryUnlocks: [] };
    const offer: V99ChallengeOffer = { name: 'Rock Carving', type: 'physical', difficulty: 2, reward: 2 };
    const pinned = v99ChallengeWinReward(offer, tourist, 500, false);
    const sameWithFactorOne = v99ChallengeWinReward(offer, tourist, 500, false, 1);
    const curved = v99ChallengeWinReward(offer, tourist, 500, false, v101ChallengePayoutFactor(0.85));
    const firstWin = computeChallengeRewardCore({ wager: 500, rewardMultiplier: 2.4, characterName: 'Tourist', masteryCount: 1 }).reward;
    return (monotone && factors[0] === 1 && v101ChallengePayoutFactor(0.5) === 1 && v101ChallengePayoutFactor(0.85) < 0.6 && v101ChallengePayoutFactor(0.95) === V101_PAYOUT_FLOOR && v101PayoutFactorFor(s100(), 0.9) === 1 && v101PayoutFactorFor(state(null), 0.9) === 1
      && v101PayoutFactorFor(s101(), 0.9) < 0.6 && pinned === 1500 && sameWithFactorOne === 1500 && curved < 1000 && firstWin === 1440)
      || json({ monotone, f85: v101ChallengePayoutFactor(0.85), pinned, curved, firstWin });
  });

  check('v101ec_13_list_and_card_agree_in_dollars', 'The challenge list prints win, loss and average in dollars from the card\'s own functions: at the card\'s wager and odds its win equals the card\'s, with the Tourist bonus named', () => {
    const tourist: V99ChallengeActorView = { id: 'player', money: 2000, character: { name: 'Tourist' }, stats: { strength: 3, charisma: 5, luck: 4, intelligence: 3 }, level: 1, currentRegion: 'NSW', completedThisSeason: [], challengesCompleted: [], challengeMastery: {}, consecutiveWins: 0, masteryUnlocks: [], overrideFatigue: 0 };
    const world = s101({ weather: 'Sunny' });
    const cards = v99BuildClassicChallengeCandidates({ actor: tourist, world, settings: DEFAULT_GAME_SETTINGS, rival: null, cash: 2000, reserve: 0, apSettings: DEFAULT_GAME_SETTINGS, makeId: (i, slug) => `${i}_${slug}` });
    const card = cards.find(c => c.isValid) || cards[0];
    if (!card) return 'no challenge card';
    const p = (card.parameters || {}) as Record<string, unknown>;
    const offer = p.challenge as V99ChallengeOffer;
    const chance = Number(p.successChance); const wager = Number(p.wager);
    const truth = v101ChallengeTruth({ challenge: offer, actor: tourist, successChance: chance, wager, leaderPenalty: false, payoutFactor: v101PayoutFactorFor(world, chance) });
    // V10.1 (SECTION 20BB): the line is read without a renderer - the component is a plain function, so call it and read the element's props and text
    const lineEl = V101ChallengeTruthLine({ truth }) as React.ReactElement<Record<string, unknown>>;
    const html = `${v99ElementText(lineEl)}|${String(lineEl.props['data-testid'])}`;
    const flat = v101ChallengeTruth({ challenge: { ...offer, reward: 2 }, actor: tourist, successChance: 0.4, wager: 100, leaderPenalty: false });
    return (truth.win === Number(p.winReward) && truth.lose === wager && truth.average === Math.round(chance * truth.win - (1 - chance) * wager) && html.includes('Win +$') && html.includes('Tourist +20%') && html.includes('Lose -$') && html.includes('|v101-challenge-truth')
      && flat.win === 240 && flat.effectiveMultiplier === 2.4 && /Tourist \+20%/.test(v101ChallengeTruthText(flat)) && v101PayLine(2, 240, 100) === 'base ×2, ×2.4 for you' && v101PayLine(1.8, 180, 100) === 'pays ×1.8')
      || json({ win: truth.win, card: p.winReward, html });
  });

  check('v101ec_14_fatigue_and_the_canonical_roll', 'Every challenge attempted tires the actor a little, to a cap, in a V10.1 match only; the engine\'s roll of a recommended challenge applies it and pays the pay curve, a V10.0 roll neither', () => {
    const actor: V99ChallengeActorView = { id: 'player', money: 3000, character: { name: 'Tourist' }, stats: { strength: 3, charisma: 9, luck: 9, intelligence: 9 }, level: 4, currentRegion: 'NSW', completedThisSeason: [], challengesCompleted: [], challengeMastery: {}, consecutiveWins: 0, masteryUnlocks: [], overrideFatigue: 0 };
    const open = v99OpenChallengesFor(actor, 'NSW', s101(), DEFAULT_GAME_SETTINGS);
    if (open.length === 0) return 'no open challenge in NSW';
    const params = { challengeName: open[0].name, wager: 500 };
    const roll = (world: Record<string, unknown>, draw: number) => v99ResolveCanonicalChallenge(actor, params, world, DEFAULT_GAME_SETTINGS, null, () => draw);
    const w101 = roll(s101({ weather: 'Sunny' }), 0.01); const w100 = roll(s100({ weather: 'Sunny' }), 0.01);
    const lost101 = roll(s101({ weather: 'Sunny' }), 0.999);
    const upd101 = v99ChallengeActorUpdate(actor, w101); const upd100 = v99ChallengeActorUpdate(actor, w100); const updLoss = v99ChallengeActorUpdate(actor, lost101);
    const f1 = v101FatigueAfterChallenge(0); const f2 = v101FatigueAfterChallenge(f1);
    let f = 0; for (let k = 0; k < 20; k++) f = v101FatigueAfterChallenge(f);
    return (w101.ok && w100.ok && w101.successChance === 0.85 && w100.successChance > 0.85 && w101.reward < w100.reward && upd101.overrideFatigue === V101_FATIGUE_PER_CHALLENGE && updLoss.overrideFatigue === V101_FATIGUE_PER_CHALLENGE && !('overrideFatigue' in upd100)
      && f1 === V101_FATIGUE_PER_CHALLENGE && f2 > f1 && f === V101_FATIGUE_MAX && v101FatigueAfterChallenge(0.2) === 0.2 && v101FatigueForMatch(s100(), 0.02) === 0.02 && v101FatigueForMatch(s101(), 0.02) > 0.02)
      || json({ c101: w101.successChance, c100: w100.successChance, r101: w101.reward, r100: w100.reward, upd101, f1, f2, f });
  });

  check('v101ec_15_workshop_says_when_a_recipe_loses', 'The Workshop line prices the materials with the tariff, counts the 10% of crafts that fail, and calls a losing recipe a loss (Steel Ingots), in every match', () => {
    const loser = CRAFTING_RECIPES.find(r => r.id === 'steel_ingots') || CRAFTING_RECIPES.find(r => v101CraftEconomics(r, v101MaterialCostFor(s100(), 'player', 'NSW')).losesMoney);
    if (!loser) return 'no losing recipe found to check';
    const classic = v101CraftEconomics(loser, v101MaterialCostFor(s100(), 'player', 'NSW'));
    const modern = v101CraftEconomics(loser, v101MaterialCostFor(s101(), 'player', 'NSW'));
    const text = v101WorkshopValueText(classic);
    const materialsAtBase = Object.entries(loser.inputs).reduce((t, [input, count]) => t + Math.round(getResourceMarketPrice(input) * 1.1) * Number(count), 0);
    const winner = v101CraftEconomics({ output: 'Gold', inputs: { Coral: 1 } }, () => 10);
    return (classic.losesMoney && classic.materials === materialsAtBase && classic.average === Math.round(0.9 * classic.sells - classic.materials) && /a loss/.test(text) && /10% of crafts fail/.test(text) && text.includes('tariff')
      && modern.materials >= classic.materials && winner.losesMoney === false && !/a loss/.test(v101WorkshopValueText(winner))) || json({ classic, modern, text });
  });

  check('v101ec_16_investment_quotes_use_the_payout_day', 'The investment quote uses the turn the nightly payout uses (day + 1 in a two-player match, turn counter + 1 in a team match); the rival\'s ROI projection moves only in a V10.1 match', () => {
    const payout = (day: number) => getActorScaledInvestmentReturn(100, { level: 1, character: { name: 'Tourist' } }, day + 1);
    const two = { day: 20, turnCounter: 39, selectedMode: 'ai' };
    const team = { day: 20, turnCounter: 39, selectedMode: 'team_human_ai_vs_ai_ai' };
    const quoted = getActorScaledInvestmentReturn(100, { level: 1, character: { name: 'Tourist' } }, investmentPayoutTurn(two));
    const oldQuote = getActorScaledInvestmentReturn(100, { level: 1, character: { name: 'Tourist' } }, two.turnCounter);
    return (investmentPayoutTurn(two) === 21 && investmentPayoutTurn(team) === 40 && investmentPayoutTurn({}) === 2 && quoted === payout(20) && oldQuote > quoted
      && v101AiInvestmentTurn({ ...two, rulesVersion: V100_RULES_VERSION }) === 39 && v101AiInvestmentTurn({ ...two }) === 39 && v101AiInvestmentTurn({ ...two, rulesVersion: V101_RULES_VERSION }) === 21)
      || json({ quoted, old: oldQuote, p: payout(20), t: [investmentPayoutTurn(two), investmentPayoutTurn(team)] });
  });

  check('v101ec_17_no_promise_nothing_keeps', 'The season tooltip shows the yield bonus only where investments use it, the standing panel no longer prints "Yields: 125%", and the pass-turn card no longer promises an action rollover', () => {
    const spring = v101SeasonInvestmentLine('Spring', true);
    const spent = generateCoPilotPlayerActionCandidates({ gameState: s101(), player: { id: 'player', money: 1000, inventory: [], currentRegion: 'NSW', character: { name: 'Tourist' } } } as unknown as Parameters<typeof generateCoPilotPlayerActionCandidates>[0]);
    const pass = spent.candidates.find(c => c.actionType === 'conserve_ap');
    return (spring !== null && /^Investment income: \+25%$/.test(spring) && v101SeasonInvestmentLine('Spring', false) === null && !/125/.test(V101_STANDING_YIELD_TEXT) && /unchanged/.test(V101_STANDING_YIELD_TEXT)
      && !/rollover bonus|Rollover \+1/i.test(`${V101_PASS_TURN_TITLE} ${V101_PASS_TURN_DESCRIPTION} ${V101_PASS_TURN_OUTCOME}`) && /do not carry over/.test(V101_PASS_TURN_DESCRIPTION)
      && (!pass || (pass.title === V101_PASS_TURN_TITLE && !/Rollover \+1/.test(pass.expectedOutcome)))) || json({ spring, pass: pass ? pass.title : null });
  });

  check('v101ec_18_saves_carry_the_pressure_only_in_v101_matches', 'A save keeps a V10.1 match\'s purchase pressure (cleaned of junk), loads without it for an older match, and the older-version rung removes a stray copy', () => {
    const base = JSON.parse(JSON.stringify(createV95SaveFixture())) as SaveGameData;
    const withState = (gameVersion: string, extra: Record<string, unknown>): SaveGameData => ({ ...base, metadata: { ...base.metadata, gameVersion }, gameState: { ...(base.gameState as unknown as Record<string, unknown>), ...extra } as unknown as SaveGameData['gameState'] });
    const readPressure = (d: SaveGameData | null) => (d ? (d.gameState as unknown as Record<string, unknown>).purchasePressure : 'no data');
    const modern = prepareSaveLoadTransaction(json(withState(GAME_VERSION, { rulesVersion: V101_RULES_VERSION, purchasePressure: { Gold: 4.7, Junk: 9, Coral: -1 } })));
    const absent = prepareSaveLoadTransaction(json(withState(GAME_VERSION, { rulesVersion: V101_RULES_VERSION })));
    const stray = migrateSaveTo1010(withState('10.0.0', { rulesVersion: V100_RULES_VERSION, purchasePressure: { Gold: 4 } }));
    return (modern.ok && json(readPressure(modern.data)) === '{"Gold":4}' && absent.ok && readPressure(absent.data) === undefined && stray.changed && !('purchasePressure' in (stray.data.gameState as unknown as Record<string, unknown>)))
      || json({ modern: readPressure(modern.data), absent: readPressure(absent.data), stray: stray.changed });
  });

  const labFinals = (cfg: Partial<BalanceSimConfig>, policy: BalancePolicyId, seeds: number[]): number[] =>
    seeds.map(seed => runBalanceMatch(createBalanceSimConfig({ seed, days: 29, winCondition: 'net_worth', ...cfg }), policy, 'balanced').final.player).sort((a, b) => a - b);
  const labMedian = (cfg: Partial<BalanceSimConfig>, policy: BalancePolicyId, seeds: number[]): number => { const finals = labFinals(cfg, policy, seeds); return finals[Math.floor(finals.length / 2)]; };

  check('v101ec_19_lab_as_shipped_is_unchanged', 'The balance lab without the live economy gives the numbers it gave before V10.1 (seeds 3 and 7, balanced, challenge first and market only: pinned)', () => {
    const got: Record<string, number[]> = {};
    for (const seed of [3, 7]) for (const policy of ['balanced', 'challenge_first', 'market_only'] as BalancePolicyId[]) {
      const r = runBalanceMatch(createBalanceSimConfig({ seed, days: 29, winCondition: 'net_worth' }), policy, 'balanced');
      got[`${seed}_${policy}`] = [r.final.player, r.final.ai, r.apUsed];
    }
    const want = { '3_balanced': [14574, 11371, 87], '3_challenge_first': [13873, 11371, 87], '3_market_only': [4467, 12576, 338], '7_balanced': [11564, 17374, 87], '7_challenge_first': [8444, 14196, 87], '7_market_only': [16191, 21752, 452] };
    return json(got) === json(want) || json(got);
  });

  check('v101ec_20_lab_sees_the_market_loop_and_it_is_closed', 'With the live economy the lab sees the buy-and-resell loop under the V10.0 rules (it earns real money, never a loss) and finds it closed under V10.1 (it never beats its starting cash)', () => {
    const seeds = [1, 2, 3, 4, 6];
    const oldRun = labFinals({ liveEconomy: 'v100' }, 'market_only', seeds);
    const newRun = labFinals({ liveEconomy: 'v101' }, 'market_only', seeds);
    const before = oldRun[Math.floor(oldRun.length / 2)]; const after = newRun[Math.floor(newRun.length / 2)];
    return (before > 5000 && after < 1000 && newRun[newRun.length - 1] < 5000 && before > 8 * Math.max(1, after)) || json({ before, after, afterMax: newRun[newRun.length - 1] });
  });

  check('v101ec_21_no_one_button_dominates', 'After V10.1 neither the market-only nor the challenge-first policy finishes above 1.5x the balanced policy (Tourist, 29 days, 4 seeds), no sensible policy goes bankrupt, and the V10.0 challenge economy was far richer', () => {
    const seeds = [1, 2, 3, 4];
    const cfg101: Partial<BalanceSimConfig> = { liveEconomy: 'v101', character: 'Tourist' };
    const mid = (xs: number[]) => xs[Math.floor(xs.length / 2)];
    const balancedRun = labFinals(cfg101, 'balanced', seeds);
    const balanced = mid(balancedRun);
    const challenge = labMedian(cfg101, 'challenge_first', seeds);
    const market = labMedian(cfg101, 'market_only', seeds);
    const old = labMedian({ liveEconomy: 'v100', character: 'Tourist' }, 'challenge_first', seeds);
    return (challenge <= 1.5 * balanced && market <= 1.5 * balanced && balancedRun[0] > 0 && old > 1.4 * challenge) || json({ balanced, challenge, market, old, minimum: balancedRun[0] });
  });

  check('v101ec_22_mixed_play_is_not_gutted', 'The V10.1 challenge rules cost the balanced policy no more than a third on the lab as shipped (about 14% over 120 seeds: see the report) (level-1 play, 20 seeds, mean final worth; the rival plays the same rules)', () => {
    const seeds = Array.from({ length: 20 }, (_, k) => k + 1);
    const mean = (cfg: Partial<BalanceSimConfig>, list: number[]) => sum(labFinals(cfg, 'balanced', list)) / list.length;
    const v100 = mean({}, seeds); const v101 = mean({ rulesStamp: 'v101' }, seeds);
    return (v101 >= 0.65 * v100 && mean({ rulesStamp: 'v100' }, seeds.slice(0, 6)) === mean({}, seeds.slice(0, 6))) || json({ v100: Math.round(v100), v101: Math.round(v101) });
  });

  check('v101ec_23_first_run_goal_stays_reachable', 'Following the Recommended Action, the guided first match\'s goal ($2,000 and 3 challenge wins by day 7, Tourist, NSW) is reached on 90% of 30 seeds under the V10.1 rules', () => {
    const seasonOf = (d: number) => ['Summer', 'Autumn', 'Winter', 'Spring'][Math.floor((d - 1) / 7) % 4];
    const settings = { ...DEFAULT_GAME_SETTINGS };
    let reached = 0; const seeds = 30;
    for (let seed = 1; seed <= seeds; seed++) {
      let t = (seed * 977) >>> 0;
      const rnd = () => { const r = mulberry32Next(t); t = r.nextState; return r.value; };
      let p: Record<string, unknown> & { money: number; consecutiveWins: number; overrideFatigue: number; completedThisSeason: string[]; challengeMastery: Record<string, number> } = {
        id: 'player', money: 1000, level: 1, xp: 0, stats: { strength: 3, charisma: 5, luck: 4, intelligence: 3 }, character: { name: FIRST_RUN_CHARACTER_NAME }, currentRegion: FIRST_RUN_START_REGION,
        completedThisSeason: [], challengesCompleted: [], challengeMastery: {}, consecutiveWins: 0, overrideFatigue: 0, masteryUnlocks: [], inventory: [], debuffs: []
      };
      let wins = 0;
      let hit = false;
      for (let day = 1; day <= FIRST_RUN_GOAL.byDay && !hit; day++) {
        const world = { weather: 'Sunny', season: seasonOf(day), activeEvents: [], day, rulesVersion: V101_RULES_VERSION, selectedMode: 'single', resourcePrices: {} };
        for (let slot = 0; slot < 3 && !hit; slot++) {
          const cards = v99BuildClassicChallengeCandidates({ actor: p, world, settings, rival: null, cash: p.money, reserve: 0, apSettings: settings, makeId: (i, s) => `${i}_${s}` }).filter(c => c.isValid).sort((a, b) => b.utilityScore - a.utilityScore);
          const card = cards[0];
          if (!card) { p = { ...p, money: p.money + 50 }; } else {
            const q = (card.parameters || {}) as Record<string, unknown> & { challenge: V99ChallengeOffer };
            p = { ...p, overrideFatigue: v101FatigueAfterChallenge(p.overrideFatigue) };
            if (rnd() < Number(q.successChance)) {
              wins++;
              const leveled = playerReducer({ ...p, money: p.money + Number(q.winReward) }, { type: 'GAIN_XP', payload: { amount: q.challenge.difficulty * 20 } }) as typeof p;
              p = { ...leveled, consecutiveWins: p.consecutiveWins + 1, completedThisSeason: [...p.completedThisSeason, q.challenge.name], challengeMastery: { ...p.challengeMastery, [q.challenge.name]: (p.challengeMastery[q.challenge.name] || 0) + 1 } };
            } else p = { ...p, money: p.money - Number(q.wager), consecutiveWins: 0 };
          }
          if (p.money >= FIRST_RUN_GOAL.money && wins >= FIRST_RUN_GOAL.challenges) hit = true;
        }
        p = { ...p, overrideFatigue: p.overrideFatigue * OVERRIDE_FATIGUE_DECAY };
      }
      if (hit) reached++;
    }
    return reached >= Math.ceil(seeds * 0.9) || `only ${reached} of ${seeds} seeds reached the goal`;
  });

  check('v101ec_24_engine_result_comes_back_into_the_match', 'What the engine records for a recommended purchase (the pressure) is carried back into the match even when the match had none yet, and a new match or a load never inherits the old match\'s pressure', () => {
    const prev = { day: 3, money: 5, supplyDemand: {}, rulesVersion: V101_RULES_VERSION };
    const post = { ...prev, purchasePressure: { Coral: 3 } };
    const payload = v99ProjectExecutorStateOntoMatchState(prev, post, { teamMode: false });
    const after = gameStateReducer({ ...prev, purchasePressure: { Gold: 9 } }, { type: 'LOAD_STATE', payload: { rulesVersion: V101_RULES_VERSION, purchasePressure: undefined } }) as Record<string, unknown>;
    const same = v99ProjectExecutorStateOntoMatchState(post, post, { teamMode: false });
    return (json(payload.purchasePressure) === '{"Coral":3}' && after.purchasePressure === undefined && !('purchasePressure' in same)) || json({ payload, after: after.purchasePressure });
  });

  check('v101ec_25_every_seller_loses_on_a_round_trip', 'Buying then selling at once pays back less than it cost for every seller (Businessman, Investment Genius, both, the opt-in underdog handicap) even where the tariff is lowest, and a shopping list that names a resource twice is priced with the pressure of its first entry', () => {
    const sellers: Array<[string, V99AdviceActorView, boolean]> = [
      ['neutral', neutral, false],
      ['businessman', { ...neutral, character: { name: 'Businessman' } }, false],
      ['genius', { ...neutral, masteryUnlocks: ['Investment Genius'] }, false],
      ['both', { ...neutral, character: { name: 'Businessman' }, masteryUnlocks: ['Investment Genius'] }, false],
      ['underdog', neutral, true],
      ['everything', { ...neutral, character: { name: 'Businessman' }, masteryUnlocks: ['Investment Genius'] }, true]
    ];
    let checked = 0;
    for (const [label, seller, underdog] of sellers) for (const tariff of [0, 0.05, 0.1]) for (const region of ['NSW', 'WA']) for (const resource of RESOURCE_MARKET_RESOURCES) for (const quantity of [1, 8, 50]) {
      const list = getResourceMarketPrice(resource);
      const buy = v101QuoteMarketPurchase({ resource, region, quantity, listPrice: list, tariffRate: tariff, pressureUnits: 0, season: 'Summer', activeEvents: [], buyer: seller, isUnderdog: underdog });
      const sale = v99QuoteBulkSale({ resource, listPrice: list, region, unitsAlreadySold: 0, activeEvents: [], season: 'Summer', seller, isUnderdog: underdog, leaderTax: false, approachesEnabled: false, sabotageEnabled: false }, quantity);
      checked++;
      if (sale.total > buy.total) return `${label}, tariff ${tariff}, ${resource} x${quantity} in ${region}: paid ${buy.total}, sold for ${sale.total}`;
    }
    // The state-level quote prices the human's underdog handicap in when the settings and the rival are known (the same handicap the sale gets).
    const poor: V99AdviceActorView = { ...neutral, money: 100, inventory: [] };
    const rich: V99AdviceActorView = { ...neutral, id: 'ai', money: 90000, inventory: [] };
    const world = s101({ selectedMode: 'ai', actorsById: { ai: rich } });
    const adaptive: V99AdviceSettingsView = { challengeApproachesEnabled: false, sabotageEnabled: false, adaptiveAiRubberBanding: true } as V99AdviceSettingsView;
    const withHandicap = v101QuotePurchaseFromState('Gold', 10, 'player', 'NSW', world, { buyer: poor, settings: adaptive, rival: rich });
    const withoutHandicap = v101QuotePurchaseFromState('Gold', 10, 'player', 'NSW', world, { buyer: poor, settings: { ...adaptive, adaptiveAiRubberBanding: false } as V99AdviceSettingsView, rival: rich });
    const saleHandicap = v101MakeBulkSaleQuoter(poor, world, adaptive, rich)('Gold', 10);
    // A list that names Gold twice costs what one list of both entries costs (the second entry starts above the first one's pressure).
    const one = v101PurchaseCostEstimate(world, 'player', 'NSW', 'Gold', 5);
    const two = v101PurchaseCostEstimate(world, 'player', 'NSW', 'Gold', 5, 5);
    const all = v101PurchaseCostEstimate(world, 'player', 'NSW', 'Gold', 10);
    const naive = one * 2;
    return (checked > 600 && withHandicap.total > withoutHandicap.total && saleHandicap.total <= withHandicap.total && one + two === all && two > one && naive < all) || json({ checked, withHandicap: withHandicap.total, withoutHandicap: withoutHandicap.total, sale: saleHandicap.total, one, two, all });
  });

  return results;
}

