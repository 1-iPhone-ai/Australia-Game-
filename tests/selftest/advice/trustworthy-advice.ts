// <imports> written by `npm run imports`: do not edit this block
import {
  BANKRUPTCY_STREAK_DAYS, BANKRUPTCY_THRESHOLD, DEFAULT_ACTION_POINT_COSTS, getBuiltinExpeditionTargets, GRAND_TOUR_FINAL_CHALLENGE, LOAN_AMOUNT,
  LOAN_INTEREST_RATE, MINIMUM_WAGER, PRESET_EXPEDITION_TARGETS, REGIONS, RESOURCE_CATEGORIES, SHOP_ITEMS,
} from '../../../src/game/data/regions-challenges-goods';
import {
  computeChallengeRewardCore, computeChallengeSuccessChanceCore, type CurrentObjective, type DebriefAssemblyParams, getActionPointCost,
  getActorTravelCost, getRemainingActionPoints, getResourceMarketPrice, normalizeActionPointId, type PlayerAttentionSnapshot,
} from '../../../src/game/data/types';
import { createDefaultCoPilotSettings, DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { type GameSettingsState, isHumanPlayerTurn } from '../../../src/game/saves/save-load-replay';
import { gameStateReducer, TEAM_OPPONENT_ID, TEAM_PLAYER_ID } from '../../../src/game/rules/actions-and-reducer';
import { getEffectiveItemCost } from '../../../src/game/rules/economy-and-teams';
import { type CoPilotSettings, initialGameState } from '../../../src/game/rival/decision-systems';
import {
  buildRegionControlObjective, classifyPlayerAttentionState, type CoPilotTakeoverSession, rankContextualRecommendations, resolveCurrentObjective,
  summarizeActionImpact,
} from '../../../src/game/assistants/guardian';
import {
  COPILOT_COMMITTED_ACTION_TOKENS, type CoPilotActionCandidate, type CoPilotCandidateEvaluationResult, type CoPilotRuntimeContext,
  createCoPilotRuntimeContext, generateCoPilotPlayerActionCandidates, initiateCoPilotTakeover, listLegalCoPilotCandidates, runCoPilotAutonomousStep,
} from '../../../src/game/assistants/co-pilot';
import { executeCoPilotActionIntent, getRequiredDepositToControl, sanitizeRegionDeposits, type validateTakeoverActionWith10PointPass } from '../../../src/game/assistants/command-center';
import {
  buildContextualActionSet, buildWhyActionIntelligenceAnswer, type ContextualActionCandidate, type ContextualActionInput, type ContextualActionSet,
  contextualCandidateAddressesAttention, derivePlayerControlState, type V9SelfTestResult,
} from '../../../src/game/screens/play-experience';
import { type BackgroundCoPilotHandoffPackage, type BackgroundMoveRef } from '../../../src/game/advice/background-ai';
import { createEmptyWorldReactionState, updateStrategicWindows } from '../../../src/game/world/world-reactions';
import { resolveV9GameplayCohesion, type V9Cohesion, type V9CohesionInputs, v9CohesionSignature, v9ResolveRecommendation } from '../../../src/game/advice/cohesion';
import { buildMatchContentProfile, type ContentContext, contentNeutralContext, createMatchContentState, deriveContentOpportunities } from '../../../src/game/rules/scenarios-and-dilemmas';
import { deriveFeedbackEvents, V94OutcomeHero } from '../../../src/game/screens/feedback-and-polish';
import { V95_EXISTING_SUITES } from '../../../src/game/saves/stability-and-release-checks';
import { applyReputationToShopPrice, getChallengeDefinition } from '../../../src/game/rules/challenge-decisions';
import {
  applyFirstRunPatch, buildFirstRunView, classifyFirstRunAction, createFirstRunState, filterActionSetForFirstRun, FIRST_RUN_ALL_CONCEPTS,
  FIRST_RUN_EXPLANATIONS, FIRST_RUN_LABELS, FIRST_RUN_START_REGION, FIRST_RUN_UNLOCK_ORDER, type FirstRunConcept, type FirstRunSignals,
  type FirstRunState, isFirstRunActionVisible,
} from '../../../src/game/screens/first-run';
import { fmtMoney } from '../../../src/game/data/foundations-v99';
import {
  describeActionFailureForPlayer, V99_END_TURN_FREE_MOVES_REASON, V99_END_TURN_ONLY_MOVE_REASON, V99_EXECUTOR_ENVELOPE_KEYS, V99_EXECUTOR_TURN_OWNER_KEYS,
  V99_FREE_MOVES_AT_TURN_END, V99_NO_FAILED_DO_IT, V99_REGION_STAKE_UTILITY, V99_REGION_TRIP_UTILITY, V99_REPAY_FIRST_MARGIN, V99_REPAY_FIRST_UTILITY,
  v99ActionCostLabel, v99AdviceSettingsKey, v99ApplyCanonicalChallenge, v99ApproachCandidateWithRollPayout, v99BuildClassicChallengeCandidates,
  v99BuildTouristRetryCandidate, v99CardSignatureOf, v99ChallengeActorUpdate, type V99ChallengeOffer, v99ChallengePoints, v99ChallengePointsUtility,
  v99ChallengeUtility, v99ClassicChallengeChance, v99ComputeSellPrice, v99CraftContributionValue, v99DoItAnnouncement, v99DoItIsHandOnly,
  v99DoItSignature, v99DoItTurnKey, v99DropIncomeWordingForDebt, v99EnsureUniqueLedgerHeadId, v99ExpeditionAlreadyLaunched, v99ExpeditionSiteMissing,
  v99ExplicitMarketBuyApCost, v99FirstRunAvailability, v99FirstRunConceptAvailable, v99FirstRunFinishText, v99FocusProgressForFeedback,
  v99FreeMoveAtTurnEnd, v99FreeMoveSignature, v99FreeMovesTaken, v99GrandTourFinaleOffer, v99GrandTourGoalRegions, v99GrandTourView, v99HasSellableGoods,
  v99HeaderDeclutter, v99HumanContributionAfter, type V99HumanDoItHandlers, v99HumanDoItRoute, v99HumanSellHandicap, v99InBankruptcyDanger,
  v99IsDebtAction, v99IsRecord, v99IsRolledAction, v99IsShopEquipmentId, v99IsTouristRetry, v99KeepLoanOrder, v99LastDayTravelBlocker, v99LoanCostLabel,
  v99LoanDoItRoute, v99LowLiquidityFloor, v99MarketBuyUnitPrice, v99MarkFailedDoItCandidates, v99MatchGoalWithRegionNote, v99MaxChallengeWager,
  v99NotADestinationBlocker, v99OpenChallengesFor, v99PillSaysYourTurn, v99PlanRegionTrip, v99PlanTravel, v99PlayableDaysAfterToday, v99PointsGoal,
  v99PointsGoalAlignment, v99PressQuickAction, v99PrimaryButtonLabel, v99ProjectExecutorActor, v99ProjectExecutorStateOntoMatchState, v99QuoteChallenge,
  v99RankDueRepaymentFirst, v99RealExpeditionSite, v99RecordCanonicalMarketSale, v99RegionChallengeTally, v99RegionChallengeTallyText,
  v99RegionGoalAlignment, v99RegionOwnerKey, v99RegionsGoalActive, v99RegionsMatchHasRival, v99RegionsNextStep, v99RememberFailedDoIt, v99RepayableLoans,
  v99RepayComfortMargin, v99ResolveCanonicalChallenge, v99RunHumanDoIt, v99RunLoanDoIt, type V99SellPriceInput, v99SensibleWager,
  v99ShouldAnnounceDoubleOrNothing, v99StakeCashNeeded, v99StampGrandTourWin, v99StripLeadingLabel, v99SwitchedOffSystemBlocker, v99TeachingChallengeName,
  v99TeachingOutcome, v99TeamPlanLeadLabel, v99TooLateToPayBack, v99TouristRetryKey, v99TouristRetryOffer, v99TravelDestinationsFrom,
  v99TruthfulDebtCards, v99VisibleWorldActors, v99WinLabelWithDebtNote, v99WinObjectiveNextStep, v99WinProgressText, v99WithActorNames,
} from '../../../src/game/advice/trustworthy-advice';
import {
  buildMatchDebriefReport, buildMatchEndRecord, challengeStatFigures, challengeStatRow, decisionDeadlineText, describeMatchEnd, endTurnButtonLabel,
  endTurnFinishesMatchNote, GRAND_TOUR_METRIC_LABEL, isFinalPlayableDay, isSpectatorMatch, type MatchEndCause, type MatchEndNames, type MatchEndWinner,
  matchLengthInDays, matchOverNotice, matchSideLabels, MERCY_STREAK_DAYS, mercyCountdownNotice, mercyEndingApplies, mercyHeaderWarning, mercyLeadChip,
  mercyResetNotice, type MercyRuleResult, mercyStreakCanComplete, type MercyTiming, playableDaysAfterToday, playableDaysLeft, resolveMatchEndOutcome,
  spectatorHeadline, spectatorSideName,
} from '../../../src/game/rival/match-flow';
import {
  buildEmergencyLoanConfirmMessage, resolveEndTurnPrompt, resolveTurnPillPresentation, V99_TURN_ROW_CLASS, type V99EndTurnPromptInput,
  v99SplitQuickActions,
} from '../../../src/game/screens/play-screen-v99';
import { v9TestSession } from '../screens/play-experience';
import { createSWRFixtureInputs } from '../world/world-reactions';
import { createV9Candidate, createV9CohesionFixture } from './cohesion';
import { createFeelSnapshotFixture } from '../screens/feedback-and-polish';
// </imports>

export function runV99TrustworthyAdviceSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  check('v99ad_00_registered', 'Suite v99ad is registered in V95_EXISTING_SUITES', () => V95_EXISTING_SUITES.some(s => s.id === 'v99ad') || 'v99ad is not registered');

  // ---- Package A1: "Do It" must do it -------------------------------------------------------------------------------
  type A1Obj = Record<string, unknown>;
  const a1Obj = (v: unknown): A1Obj => (v && typeof v === 'object' && !Array.isArray(v) ? (v as A1Obj) : {});
  const a1List = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
  const a1Settings = (over?: A1Obj): GameSettingsState => ({ ...(JSON.parse(JSON.stringify(DEFAULT_GAME_SETTINGS)) as GameSettingsState), ...(over || {}) } as GameSettingsState);
  const a1Player = (over?: A1Obj): A1Obj => ({ id: 'player', name: 'Tester', kind: 'human', isHuman: true, isAi: false, money: 1000, actionsUsedThisTurn: 0, currentRegion: 'QLD', inventory: [], loans: [], equipment: [], character: { name: 'Tourist' }, masteryUnlocks: [], level: 1, ...(over || {}) });
  const a1Rival = (): A1Obj => ({ id: 'ai', name: 'Rival', kind: 'ai', isHuman: false, isAi: true, money: 1100, actionsUsedThisTurn: 0, currentRegion: 'NSW', inventory: [], loans: [], equipment: [] });
  // season 'Off' is not a real season, so no seasonal price modifier applies and the expected prices below are exact.
  // Like the live match state, the fixture carries no settings object (the settings travel in the runtime context).
  const a1World = (over?: A1Obj): A1Obj => ({ day: 1, turnCounter: 1, currentActorId: 'player', currentTurn: 'player', humanPlayerId: 'player', selectedMode: 'ai', gameMode: 'game', turnOrder: ['player', 'ai'], actorsById: {}, resourcePrices: {}, supplyDemand: {}, activeEvents: [], season: 'Off', weather: 'Sunny', ...(over || {}) });
  const a1Context = (player: A1Obj, world: A1Obj, settings: GameSettingsState, teams?: A1Obj): CoPilotRuntimeContext => {
    const rival = a1Rival();
    return createCoPilotRuntimeContext(player, world, settings, null, { player, ai: rival }, rival, teams);
  };
  const a1Candidates = (player: A1Obj, world: A1Obj, settings: GameSettingsState): CoPilotActionCandidate[] => generateCoPilotPlayerActionCandidates(a1Context(player, world, settings)).candidates;
  const a1Find = (list: CoPilotActionCandidate[], type: string): CoPilotActionCandidate | undefined => list.find(c => c.actionType === type);
  /** Executes a candidate exactly as the human "Do It" hands it to the canonical executor. */
  const a1Run = (player: A1Obj, world: A1Obj, settings: GameSettingsState, c: CoPilotActionCandidate, teams?: A1Obj) => executeCoPilotActionIntent(
    a1Context(player, world, settings, teams),
    { actionType: c.actionType, actorId: 'player', parameters: c.parameters || {}, targetId: c.targetId, costEstimate: c.costEstimate || 0, expectedAPDelta: -c.apCost, expectedCashDelta: c.expectedStateDelta.cashDelta },
    { forceExecution: true }
  );
  const a1ExecuteAllValid = (player: () => A1Obj, world: () => A1Obj, settings: GameSettingsState): string[] => {
    const failures: string[] = [];
    a1Candidates(player(), world(), settings).filter(c => c.isValid).forEach(c => {
      const r = a1Run(player(), world(), settings, c);
      if (!r.executionResult.success) failures.push(`${c.actionType}: ${r.executionResult.error}`);
    });
    return failures;
  };
  const a1DevText = /Postcondition|verification|delta|mismatch|expected -?\d|Co-Pilot move|undefined|NaN/i;

  check('v99ad_01_candidate_ap_cost_follows_rules', 'Every candidate\'s action cost is the cost the rules charge (a sale is free, a market purchase costs one action like the Resource Market)', () => {
    const s = a1Settings();
    const lists = [a1Candidates(a1Player(), a1World(), s), a1Candidates(a1Player({ inventory: ['Coral'], currentRegion: 'NSW', money: 3000 }), a1World(), s)];
    const wrong: string[] = [];
    lists.forEach(list => list.forEach(c => {
      const rule = normalizeActionPointId(c.actionType) ? getActionPointCost(c.actionType, s, false) : 1;
      const expected = c.actionType === 'buy_market' ? Math.max(1, rule) : rule;
      if (c.apCost !== expected || c.expectedStateDelta.apDelta !== (expected > 0 ? -expected : 0)) wrong.push(`${c.actionType}: apCost ${c.apCost}, apDelta ${c.expectedStateDelta.apDelta}, rule ${expected}`);
    }));
    const sell = a1Find(lists[1], 'sell');
    if (!sell || sell.apCost !== 0) wrong.push(`sell apCost ${sell ? sell.apCost : 'missing'}`);
    return wrong.length === 0 || wrong.join('; ');
  });

  check('v99ad_02_candidate_ap_cost_follows_settings', 'Changed action costs and switched-off action limits reach the candidates', () => {
    const base = a1Settings();
    const custom = a1Settings({ actionPointConsumptionSettings: { ...a1Obj(base.actionPointConsumptionSettings), actionCosts: { ...DEFAULT_ACTION_POINT_COSTS, travel: 2, sell_resources: 1 }, activePresetId: 'custom' } });
    const list = a1Candidates(a1Player({ inventory: ['Coral'] }), a1World(), custom);
    const travel = a1Find(list, 'travel'); const sell = a1Find(list, 'sell');
    if (!travel || travel.apCost !== 2 || travel.expectedStateDelta.apDelta !== -2) return `travel apCost ${travel ? travel.apCost : 'missing'}`;
    if (!sell || sell.apCost !== 1) return `sell apCost ${sell ? sell.apCost : 'missing'}`;
    const off = a1Settings({ actionLimitsEnabled: false });
    const free = a1Candidates(a1Player(), a1World(), off).filter(c => c.apCost !== 0).map(c => c.actionType);
    return free.length === 0 || `with action limits off these still cost actions: ${free.join(', ')}`;
  });

  check('v99ad_03_every_legal_candidate_executes_empty_inventory', 'Day-1 fixture, empty inventory: every legal candidate passes its own checks in the executor', () => {
    const s = a1Settings();
    const failures = a1ExecuteAllValid(() => a1Player(), () => a1World(), s);
    return failures.length === 0 || failures.join(' | ');
  });

  check('v99ad_04_every_legal_candidate_executes_with_goods', 'Fixture with goods, cash and a profitable market: every legal candidate (sale included) passes its own checks', () => {
    const s = a1Settings();
    const failures = a1ExecuteAllValid(() => a1Player({ inventory: ['Coral', 'Opals'], currentRegion: 'NSW', money: 3000 }), () => a1World({ resourcePrices: { Gold: 260 } }), s)
      .concat(a1ExecuteAllValid(() => a1Player({ currentRegion: 'NSW', money: 3000 }), () => a1World({ resourcePrices: { Gold: 260 } }), s));
    return failures.length === 0 || failures.join(' | ');
  });

  check('v99ad_05_failed_action_touches_nothing', 'A failed action leaves the caller\'s player, actor map and state exactly as they were, and hands them back', () => {
    const s = a1Settings(); const player = a1Player(); const world = a1World();
    const before = JSON.stringify(player);
    const ctx = a1Context(player, world, s);
    const actorsBefore = a1Obj(ctx.actorsById).player;
    const r = executeCoPilotActionIntent(ctx, { actionType: 'work', actorId: 'player', parameters: { wage: 50, amount: 50 }, costEstimate: 0, expectedAPDelta: -2, expectedCashDelta: 50 }, { forceExecution: true });
    if (r.executionResult.success) return 'the deliberately wrong expectation was accepted';
    if (JSON.stringify(player) !== before) return `player changed: ${JSON.stringify(player)}`;
    if (a1Obj(ctx.actorsById).player !== actorsBefore || actorsBefore !== player) return 'the caller\'s actor map entry was replaced';
    if (r.updatedPlayer !== player) return 'updatedPlayer is not the caller\'s player';
    if ((r.updatedState as unknown) !== (world as unknown)) return 'updatedState is not the caller\'s state';
    return true;
  });

  check('v99ad_06_failed_action_costs_no_action', 'A failed sale (wrong price expectation) costs no action and no cash', () => {
    const s = a1Settings(); const player = a1Player({ inventory: ['Coral'] }); const world = a1World();
    const r = executeCoPilotActionIntent(a1Context(player, world, s), { actionType: 'sell', actorId: 'player', parameters: { item: 'Coral', quantity: 1, price: 150 }, costEstimate: 0, expectedAPDelta: -1, expectedCashDelta: 100 }, { forceExecution: true });
    if (r.executionResult.success) return 'expected a failure';
    return (player.actionsUsedThisTurn === 0 && player.money === 1000 && a1List(player.inventory).length === 1) || `used ${String(player.actionsUsedThisTurn)}, money ${String(player.money)}`;
  });

  check('v99ad_07_sell_candidate_is_the_markets_sale', 'The sell candidate offers the best-priced real resource at exactly the Sell Market price; equipment and crafted goods are never offered', () => {
    const s = a1Settings();
    const player = a1Player({ inventory: ['navigator_toolkit', 'Opal Jewelry', 'Wheat', 'Coral'], currentRegion: 'NSW' });
    const world = a1World();
    const sell = a1Find(a1Candidates(player, world, s), 'sell');
    if (!sell) return 'no sell candidate';
    const p = a1Obj(sell.parameters);
    if (p.item !== 'Coral') return `picked ${String(p.item)}`;
    const price = v99ComputeSellPrice({ resource: 'Coral', listPrice: 150, region: 'NSW', unitsAlreadySold: 0, activeEvents: [], season: 'Off', seller: player, isUnderdog: false, leaderTax: false, approachesEnabled: false, sabotageEnabled: false }).finalPrice;
    if (price !== 172) return `helper price ${price}`;
    if (sell.expectedStateDelta.cashDelta !== 172 || p.price !== 172 || p.listPrice !== 150) return `cashDelta ${sell.expectedStateDelta.cashDelta}, price ${String(p.price)}, listPrice ${String(p.listPrice)}`;
    return (sell.isValid && sell.costEstimate === 0 && sell.title.includes('Coral') && sell.title.includes('$172')) || `title ${sell.title}`;
  });

  check('v99ad_08_sell_executes_as_described', 'Executing the sell candidate pays exactly the quoted price, removes one unit and uses no action', () => {
    const s = a1Settings(); const player = a1Player({ inventory: ['Coral', 'Coral'], currentRegion: 'NSW' }); const world = a1World();
    const sell = a1Find(a1Candidates(player, world, s), 'sell');
    if (!sell) return 'no sell candidate';
    const r = a1Run(player, world, s, sell);
    const after = a1Obj(r.updatedPlayer);
    if (!r.executionResult.success) return String(r.executionResult.error);
    if (a1Obj(a1Obj(r.updatedState).supplyDemand).Coral !== 1) return `the sale did not count towards oversupply: ${JSON.stringify(a1Obj(r.updatedState).supplyDemand)}`;
    const second = a1Find(a1Candidates(after, a1Obj(r.updatedState), s), 'sell');
    if (!second || second.expectedStateDelta.cashDelta !== 170) return `the next unit should be quoted 1% lower (170), got ${second ? second.expectedStateDelta.cashDelta : 'none'}`;
    return (after.money === 1172 && a1List(after.inventory).length === 1 && after.actionsUsedThisTurn === 0) || `money ${String(after.money)}, inventory ${a1List(after.inventory).length}, used ${String(after.actionsUsedThisTurn)}`;
  });

  check('v99ad_09_nothing_sellable_means_no_sale', 'With only equipment or crafted goods in the inventory there is no sell candidate', () => {
    const s = a1Settings();
    const list = a1Candidates(a1Player({ inventory: ['navigator_toolkit', 'Opal Jewelry'] }), a1World(), s);
    return (!a1Find(list, 'sell') && Boolean(a1Find(list, 'buy_market'))) || 'a sale of a non-resource was offered';
  });

  check('v99ad_10_buy_candidate_real_item_and_not_offered_at_a_loss', 'The buy candidate names a real Resource Market item at its real price and is not legal when nothing resells for more', () => {
    const s = a1Settings();
    const buy = a1Find(a1Candidates(a1Player(), a1World(), s), 'buy_market');
    if (!buy) return 'no buy candidate';
    const p = a1Obj(buy.parameters); const item = String(p.item);
    if (!RESOURCE_CATEGORIES[item]) return `"${item}" is not a market resource`;
    if (buy.costEstimate !== v99MarketBuyUnitPrice(item, 'player', 'QLD', a1World()) || buy.costEstimate !== Math.round(getResourceMarketPrice(item) * 1.1)) return `cost ${buy.costEstimate}`;
    if (buy.expectedStateDelta.cashDelta !== -buy.costEstimate || p.unitPrice !== buy.costEstimate) return 'the expected cash change is not the price';
    return (buy.isValid === false && /resells/.test(String(buy.invalidationReason))) || `valid=${String(buy.isValid)} reason=${String(buy.invalidationReason)}`;
  });

  check('v99ad_11_buy_then_sell_real_profit', 'A real bargain is offered, bought at the market price for one action, and then sold for the quoted price', () => {
    const s = a1Settings(); const world = () => a1World({ resourcePrices: { Gold: 260 } });
    const player = a1Player();
    const buy = a1Find(a1Candidates(player, world(), s), 'buy_market');
    if (!buy || !buy.isValid) return `buy not legal: ${buy ? String(buy.invalidationReason) : 'missing'}`;
    if (a1Obj(buy.parameters).item !== 'Gold' || buy.costEstimate !== 165 || buy.apCost !== 1 || !buy.title.includes('Gold')) return `picked ${String(a1Obj(buy.parameters).item)} for ${buy.costEstimate} at ${buy.apCost} action(s)`;
    const r1 = a1Run(player, world(), s, buy);
    const p1 = a1Obj(r1.updatedPlayer);
    if (!r1.executionResult.success) return String(r1.executionResult.error);
    if (p1.money !== 835 || p1.actionsUsedThisTurn !== 1 || JSON.stringify(p1.inventory) !== '["Gold"]') return `after buy: money ${String(p1.money)}, used ${String(p1.actionsUsedThisTurn)}, inventory ${JSON.stringify(p1.inventory)}`;
    const sell = a1Find(a1Candidates(p1, world(), s), 'sell');
    if (!sell || sell.expectedStateDelta.cashDelta !== 260) return `sell quote ${sell ? sell.expectedStateDelta.cashDelta : 'missing'}`;
    const r2 = a1Run(p1, world(), s, sell);
    const p2 = a1Obj(r2.updatedPlayer);
    if (!r2.executionResult.success) return String(r2.executionResult.error);
    return (p2.money === 1095 && p2.actionsUsedThisTurn === 1 && a1List(p2.inventory).length === 0) || `after sell: money ${String(p2.money)}, used ${String(p2.actionsUsedThisTurn)}`;
  });

  check('v99ad_12_sell_price_steps', 'The sale price applies each rule the Sell Market applies, in order, with whole-dollar rounding at every step', () => {
    const q = (over: Partial<V99SellPriceInput>): number => v99ComputeSellPrice({ resource: 'Coral', listPrice: 150, region: 'QLD', unitsAlreadySold: 0, activeEvents: [], season: 'Off', seller: { character: { name: 'Tourist' }, masteryUnlocks: [] }, isUnderdog: false, leaderTax: false, approachesEnabled: false, sabotageEnabled: false, ...over }).finalPrice;
    const got: Array<[string, number, number]> = [
      ['plain', q({}), 150],
      ['city demand for luxury', q({ region: 'NSW' }), 172],
      ['oversupply after 10 sold', q({ region: 'NSW', unitsAlreadySold: 10 }), 154],
      ['oversupply cap', q({ unitsAlreadySold: 80 }), 112],
      ['regional event', q({ activeEvents: [{ region: 'QLD', effect: { resourcePrice: { Coral: 1.5 } } }] }), 225],
      ['regional event with neutral standing', q({ approachesEnabled: true, activeEvents: [{ region: 'QLD', effect: { resourcePrice: { Coral: 1.5 } } }] }), 225],
      ['summer luxury', q({ season: 'Summer' }), 165],
      ['underdog', q({ isUnderdog: true }), 172],
      ['leader tax', q({ leaderTax: true }), 142],
      ['Businessman', q({ seller: { character: { name: 'Businessman' }, masteryUnlocks: [] } }), 165],
      ['Investment Genius', q({ seller: { character: { name: 'Tourist' }, masteryUnlocks: ['Investment Genius'] } }), 172],
      ['market panic', q({ sabotageEnabled: true, seller: { debuffs: [{ type: 'market_panic', remainingDays: 2 }] } }), 97],
      ['market panic while sabotage is off', q({ seller: { debuffs: [{ type: 'market_panic', remainingDays: 2 }] } }), 150],
      ['food in the outback', v99ComputeSellPrice({ resource: 'Dairy', listPrice: 100, region: 'WA', unitsAlreadySold: 0, activeEvents: [], season: 'Off', seller: {}, isUnderdog: false, leaderTax: false, approachesEnabled: false, sabotageEnabled: false }).finalPrice, 120]
    ];
    const wrong = got.filter(([, a, b]) => a !== b).map(([n, a, b]) => `${n}: ${a} (expected ${b})`);
    return wrong.length === 0 || wrong.join('; ');
  });

  check('v99ad_13_sell_handicap_only_when_opted_in', 'The underdog / leader sale modifiers apply only in a 1v1 rival match with adaptive handicaps on', () => {
    const poor = { money: 500, inventory: [] }; const rich = { money: 5000, inventory: [] };
    const off = v99HumanSellHandicap({ selectedMode: 'ai' }, poor, rich, a1Settings());
    const on = v99HumanSellHandicap({ selectedMode: 'ai' }, poor, rich, a1Settings({ adaptiveAiRubberBanding: true }));
    const lead = v99HumanSellHandicap({ selectedMode: 'ai' }, rich, poor, a1Settings({ adaptiveAiRubberBanding: true }));
    const solo = v99HumanSellHandicap({ selectedMode: 'single' }, poor, rich, a1Settings({ adaptiveAiRubberBanding: true }));
    return (!off.isUnderdog && !off.leaderTax && on.isUnderdog && !on.leaderTax && !lead.isUnderdog && lead.leaderTax && !solo.isUnderdog) || JSON.stringify({ off, on, lead, solo });
  });

  check('v99ad_14_equipment_candidate_is_a_real_shop_item', 'The equipment candidate names a real shop item, promises nothing invented and is not legal while the shop is switched off', () => {
    const s = a1Settings();
    const eq = a1Find(a1Candidates(a1Player({ currentRegion: 'NSW', money: 5000 }), a1World(), s), 'buy_equipment');
    if (!eq) return 'no equipment candidate';
    const id = String(a1Obj(eq.parameters).itemId);
    if (!SHOP_ITEMS.some(i => i.id === id)) return `"${id}" is not in the shop`;
    const text = `${eq.title} ${eq.description} ${eq.expectedOutcome} ${JSON.stringify(eq.parameters)}`;
    if (/navigator_toolkit|Victory Progress|High-Tier/i.test(text)) return `invented text: ${text}`;
    return (eq.isValid === false && /switched off/.test(String(eq.invalidationReason))) || `valid=${String(eq.isValid)} reason=${String(eq.invalidationReason)}`;
  });

  check('v99ad_15_equipment_purchase_matches_the_shop', 'With the shop on, in NSW, the cheapest item is offered at the shop price and bought as equipment — not as sellable inventory', () => {
    const s = a1Settings({ equipmentShopEnabled: true });
    const player = a1Player({ currentRegion: 'NSW', money: 5000 }); const world = a1World();
    const eq = a1Find(a1Candidates(player, world, s), 'buy_equipment');
    if (!eq || !eq.isValid) return `not legal: ${eq ? String(eq.invalidationReason) : 'missing'}`;
    const id = String(a1Obj(eq.parameters).itemId);
    const cheapest = Math.min(...SHOP_ITEMS.map(i => applyReputationToShopPrice(getEffectiveItemCost(i, player, world), player, 'NSW', s)));
    if (eq.costEstimate !== cheapest) return `cost ${eq.costEstimate}, cheapest ${cheapest}`;
    const r = a1Run(player, world, s, eq);
    const after = a1Obj(r.updatedPlayer);
    if (!r.executionResult.success) return String(r.executionResult.error);
    if (!a1List(after.equipment).includes(id) || a1List(after.inventory).includes(id)) return `equipment ${JSON.stringify(after.equipment)}, inventory ${JSON.stringify(after.inventory)}`;
    if (after.money !== 5000 - cheapest) return `money ${String(after.money)}`;
    const elsewhere = a1Find(a1Candidates(a1Player({ currentRegion: 'QLD', money: 5000 }), a1World(), s), 'buy_equipment');
    const owned = a1Find(a1Candidates(a1Player({ currentRegion: 'NSW', money: 5000, equipment: SHOP_ITEMS.map(i => i.id) }), a1World(), s), 'buy_equipment');
    return (elsewhere?.isValid === false && owned?.isValid === false) || 'legal outside the shop regions or with everything owned';
  });

  check('v99ad_16_market_purchase_without_explicit_cost_unchanged', 'A canonical market purchase that carries no explicit action cost still follows the configured rule (free by default)', () => {
    const s = a1Settings(); const player = a1Player(); const world = a1World();
    const r = executeCoPilotActionIntent(a1Context(player, world, s), { actionType: 'buy_market', actorId: 'player', parameters: { item: 'Coral', quantity: 1, unitPrice: 165, price: 165 }, costEstimate: 165, expectedAPDelta: 0, expectedCashDelta: -165 }, { forceExecution: true });
    const after = a1Obj(r.updatedPlayer);
    if (!r.executionResult.success) return String(r.executionResult.error);
    return (after.actionsUsedThisTurn === 0 && after.money === 835 && v99ExplicitMarketBuyApCost({ apCost: 1 }) === 1 && v99ExplicitMarketBuyApCost({}) === 0 && v99ExplicitMarketBuyApCost(null) === 0) || `used ${String(after.actionsUsedThisTurn)}`;
  });

  // A reducer-shaped match state, as the play screen holds it in a solo rival match.
  const a1Match = (): A1Obj => ({ ...(JSON.parse(JSON.stringify(initialGameState)) as A1Obj), gameMode: 'game', selectedMode: 'ai', currentTurn: 'player', currentActorId: 'player', turnOrder: ['player', 'ai'], turnCounter: 1, day: 1, season: 'Off' });
  const a1Teams = (): A1Obj => ({ team_player: { id: 'team_player', name: 'Blue', memberIds: ['player'], money: 0 }, team_opponent: { id: 'team_opponent', name: 'Rose', memberIds: ['ai'], money: 0 } });
  const a1DoIt = (prev: A1Obj, player: A1Obj, settings: GameSettingsState, type: string): { post: A1Obj; postPlayer: A1Obj; ok: boolean; error: string } => {
    const c = a1Find(generateCoPilotPlayerActionCandidates(a1Context(player, prev, settings, a1Teams())).candidates, type);
    if (!c) return { post: {}, postPlayer: {}, ok: false, error: `no ${type} candidate` };
    const r = a1Run(player, prev, settings, c, a1Teams());
    return { post: a1Obj(r.updatedState), postPlayer: a1Obj(r.updatedPlayer), ok: r.executionResult.success === true, error: String(r.executionResult.error || '') };
  };

  check('v99ad_17_projection_keeps_the_rivals_turn', 'After a "Do It" is projected into a solo match, the rival\'s turn is the rival\'s: SET_TURN hands the turn to the rival', () => {
    const s = a1Settings(); const prev = a1Match();
    const done = a1DoIt(prev, a1Player(), s, 'work');
    if (!done.ok) return done.error;
    if (!('teamsById' in done.post) || !('player' in done.post)) return 'fixture no longer reproduces the canonical envelope';
    const next = a1Obj(gameStateReducer(prev, { type: 'LOAD_STATE', payload: v99ProjectExecutorStateOntoMatchState(prev, done.post, { teamMode: false }) }));
    const rivalTurn = a1Obj(gameStateReducer(next, { type: 'SET_TURN', payload: 'ai' }));
    if (rivalTurn.currentTurn !== 'ai' || rivalTurn.currentActorId !== 'ai') return `currentTurn ${String(rivalTurn.currentTurn)}, currentActorId ${String(rivalTurn.currentActorId)}`;
    return isHumanPlayerTurn(rivalTurn) === false || 'isHumanPlayerTurn is still true during the rival\'s turn';
  });

  check('v99ad_18_projection_adds_no_keys_and_no_weight', 'The projection adds no key to the match state, copies no envelope or turn-owner key, and the state grows only by what the action added', () => {
    const s = a1Settings(); const prev = a1Match();
    const done = a1DoIt(prev, a1Player(), s, 'start_infrastructure_project');
    if (!done.ok) return done.error;
    const payload = v99ProjectExecutorStateOntoMatchState(prev, done.post, { teamMode: false });
    const foreign = Object.keys(payload).filter(k => !(k in prev) || V99_EXECUTOR_ENVELOPE_KEYS.includes(k) || V99_EXECUTOR_TURN_OWNER_KEYS.includes(k) || k === 'actorsById');
    if (foreign.length) return `foreign keys: ${foreign.join(', ')}`;
    const next = a1Obj(gameStateReducer(prev, { type: 'LOAD_STATE', payload }));
    const added = Object.keys(next).filter(k => !(k in prev));
    if (added.length) return `added keys: ${added.join(', ')}`;
    // The state grows by the new project and its ledger entry only; merging the whole executor result (V9.8) more than doubled it.
    const before = JSON.stringify(prev).length; const after = JSON.stringify(next).length; const merged = JSON.stringify({ ...prev, ...done.post }).length;
    if (after - before > 5000) return `state grew from ${before} to ${after}`;
    return (Object.keys(done.post).length > Object.keys(prev).length + 10 && merged > before * 2) || `fixture no longer shows the envelope the projection must drop (merged ${merged} vs ${before})`;
  });

  check('v99ad_19_projection_carries_what_the_action_changed', 'The projection carries the action\'s real changes (the new project, the ledger entry) and leaves untouched slices alone', () => {
    const s = a1Settings(); const prev = a1Match();
    const done = a1DoIt(prev, a1Player(), s, 'start_infrastructure_project');
    if (!done.ok) return done.error;
    const payload = v99ProjectExecutorStateOntoMatchState(prev, done.post, { teamMode: false });
    const projects = Object.values(a1Obj(payload.infrastructureProjects)).map(a1Obj);
    if (!projects.some(p => p.regionId === 'QLD' && p.status === 'under_construction' && p.totalCost === 350)) return `no new project in the payload: ${Object.keys(payload).join(', ')}`;
    if (!('gameActivityLedger' in payload)) return 'the ledger entry was dropped';
    const untouched = ['regionDeposits', 'resourcePrices', 'negotiationCenter', 'regionalContracts', 'supplyDemand'].filter(k => k in payload);
    if (untouched.length) return `unchanged slices were copied: ${untouched.join(', ')}`;
    return (done.postPlayer.money === 650 && done.postPlayer.actionsUsedThisTurn === 1) || `player money ${String(done.postPlayer.money)}`;
  });

  check('v99ad_20_projection_team_mode_keeps_team_maps', 'A team match keeps its team and actor maps; a solo match never receives them', () => {
    const prev: A1Obj = { day: 1, regionDeposits: {}, teamsById: { team_player: { money: 0 } } };
    const post: A1Obj = { day: 1, regionDeposits: {}, teamsById: { team_player: { money: 50 } }, teamStateMap: { team_player: { money: 50 } }, actorsById: { player: { money: 50 } }, gameState: { day: 1 }, player: { money: 50 } };
    const team = v99ProjectExecutorStateOntoMatchState(prev, post, { teamMode: true });
    const solo = v99ProjectExecutorStateOntoMatchState(prev, post, { teamMode: false });
    if (Object.keys(solo).length !== 0) return `solo payload: ${Object.keys(solo).join(', ')}`;
    return (Object.keys(team).sort().join(',') === 'actorsById,teamStateMap,teamsById') || `team payload: ${Object.keys(team).sort().join(',')}`;
  });

  check('v99ad_21_ledger_ids_stay_unique', 'Two actions in a row do not produce two ledger events with the same id', () => {
    const s = a1Settings(); let state = a1Match();
    let player = a1Player();
    for (let i = 0; i < 3; i++) {
      const done = a1DoIt(state, player, s, 'work');
      if (!done.ok) return done.error;
      state = a1Obj(gameStateReducer(state, { type: 'LOAD_STATE', payload: v99ProjectExecutorStateOntoMatchState(state, done.post, { teamMode: false }) }));
      player = { ...player, ...v99ProjectExecutorActor(player, done.postPlayer), actionsUsedThisTurn: 0 };
    }
    const ids = a1List(a1Obj(state.gameActivityLedger).events).map(e => String(a1Obj(e).id));
    if (ids.length < 3) return `only ${ids.length} ledger events`;
    if (new Set(ids).size !== ids.length) return `duplicate ids: ${ids.join(', ')}`;
    const same = v99EnsureUniqueLedgerHeadId({ events: [{ id: 'x' }] }, { events: [{ id: 'y' }, { id: 'x' }] });
    return (a1Obj(a1List(a1Obj(same).events)[0]).id === 'y' && player.money === 1150) || 'an id that was already unique was changed';
  });

  check('v99ad_22_actor_projection', 'The actor projection carries what changed and not the engine\'s cached net worth', () => {
    const s = a1Settings(); const prev = a1Match();
    const player = a1Player();
    const done = a1DoIt(prev, player, s, 'work');
    if (!done.ok) return done.error;
    const patch = v99ProjectExecutorActor(player, done.postPlayer);
    if ('netWorth' in patch) return 'netWorth leaked onto the player';
    if (patch.money !== 1050 || patch.actionsUsedThisTurn !== 1) return JSON.stringify(patch);
    const extra = Object.keys(patch).filter(k => k !== 'money' && k !== 'actionsUsedThisTurn');
    if (extra.length) return `unchanged fields were copied: ${extra.join(', ')}`;
    const kept = v99ProjectExecutorActor({ netWorth: 5, money: 1 }, { netWorth: 9, money: 1 });
    return (kept.netWorth === 9 && Object.keys(kept).length === 1 && Object.keys(v99ProjectExecutorActor(player, null)).length === 0) || 'an existing netWorth field must still update';
  });

  check('v99ad_23_projection_does_not_refresh_old_pollution', 'A match state already polluted by a V9.8 "Do It" gets no fresh copies of the envelope', () => {
    const prev: A1Obj = { day: 3, regionDeposits: {}, gameState: { day: 1 }, player: { money: 1 }, aiPlayer: { money: 2 }, teamsById: { team_player: {} }, gameSettings: { a: 1 }, settings: { a: 1 }, counters: { ledgerEvent: 4 }, actorsById: { player: { money: 1 } }, currentActorId: 'player', turnCounter: 5 };
    const post: A1Obj = { day: 3, regionDeposits: { QLD: { player: 10 } }, gameState: { day: 3 }, player: { money: 9 }, aiPlayer: { money: 9 }, teamsById: { team_player: { money: 9 } }, gameSettings: { a: 2 }, settings: { a: 2 }, counters: { ledgerEvent: 5 }, actorsById: { player: { money: 9 } }, currentActorId: 'ai', turnCounter: 6 };
    const payload = v99ProjectExecutorStateOntoMatchState(prev, post, { teamMode: false });
    return (Object.keys(payload).join(',') === 'regionDeposits') || `payload: ${Object.keys(payload).join(', ')}`;
  });

  check('v99ad_24_failure_text_is_plain', 'A failed move is described in one plain sentence that never contains the technical reason', () => {
    const raws = ['Postcondition verification failed: AP delta mismatch: expected -1, got 0', 'Postcondition verification failed: Cash delta mismatch: expected 100, got 150', 'Action execution threw an exception: Cannot read properties of undefined (reading \'x\')', 'COPILOT_AUTHORITY_DENIED', 'NOT_HUMAN_PLAYER_TURN', `Cost $350 breaches minimum cash reserve floor ($250) ${'x'.repeat(400)}`, '', undefined, null];
    for (const raw of raws) {
      const line = describeActionFailureForPlayer(raw, { title: 'Sell Coral ($150)' });
      if (a1DevText.test(line.replace('Sell Coral ($150)', ''))) return `developer text in: ${line}`;
      if (!line.startsWith('Sell Coral ($150)') || !/Nothing was spent\.$/.test(line) || line.length > 160) return `unexpected sentence: ${line}`;
    }
    const generic = describeActionFailureForPlayer(undefined);
    return generic === 'That move could not be completed. Nothing was spent.' || generic;
  });

  check('v99ad_25_do_it_announcement', 'The player\'s own "Do It" is announced as their choice; the Co-Pilot wording is kept for a takeover session', () => {
    const mine = v99DoItAnnouncement('Work for Wages', false, 50);
    const spent = v99DoItAnnouncement('Construct Trade Depot in QLD', false, -350);
    const copilot = v99DoItAnnouncement('Work for Wages', true, 50);
    const flat = v99DoItAnnouncement('Accept Contract', false, 0);
    if (mine !== 'You chose: Work for Wages (+$50)' || spent !== 'You chose: Construct Trade Depot in QLD (−$350)') return `${mine} | ${spent}`;
    if (/Co-Pilot/.test(mine) || /Co-Pilot/.test(spent)) return 'Co-Pilot wording without a session';
    return (copilot.startsWith('Accepted Co-Pilot move: Work for Wages') && flat === 'You chose: Accept Contract' && v99DoItAnnouncement('X', false, null) === 'You chose: X') || `${copilot} | ${flat}`;
  });

  check('v99ad_26_do_it_route_table', 'Travel, sale, market purchase, equipment and challenges are done by hand; everything else goes through the canonical executor', () => {
    const byHand = ['travel', 'sell', 'buy_market', 'buy_equipment', 'challenge', 'challenge_approach'].filter(t => v99HumanDoItRoute(t) !== t);
    const canonical = ['work', 'start_infrastructure_project', 'invest_infrastructure_project', 'take_loan', 'emergency_loan', 'start_expedition', 'accept_regional_contract', '', null, undefined].filter(t => v99HumanDoItRoute(t) !== 'canonical');
    return (byHand.length === 0 && canonical.length === 0) || `by hand wrong: ${byHand.join(',')}; canonical wrong: ${canonical.map(String).join(',')}`;
  });

  check('v99ad_27_failed_do_it_is_not_offered_again_this_turn', 'A recommendation that failed is marked unavailable for the rest of the turn, and available again next turn', () => {
    const s = a1Settings(); const list = a1Candidates(a1Player(), a1World(), s);
    const work = a1Find(list, 'work');
    if (!work || !work.isValid) return 'fixture: work is not legal';
    const key = v99DoItTurnKey({ turnCounter: 3, day: 2 });
    const memory = v99RememberFailedDoIt(v99RememberFailedDoIt(V99_NO_FAILED_DO_IT, key, v99DoItSignature(work)), key, v99DoItSignature(work));
    if (memory.signatures.length !== 1 || memory.turnKey !== '3|2') return JSON.stringify(memory);
    const marked = v99MarkFailedDoItCandidates(list, memory, key);
    const m = a1Find(marked, 'work');
    if (!m || m.isValid !== false || m.invalidationReason !== 'Could not be completed this turn') return 'the failed candidate is still offered';
    if (marked.filter(c => c.isValid !== false).length !== list.filter(c => c.isValid !== false).length - 1 || work.isValid !== true) return 'other candidates (or the original) were changed';
    const nextTurn = v99MarkFailedDoItCandidates(list, memory, v99DoItTurnKey({ turnCounter: 4, day: 2 }));
    const fresh = v99RememberFailedDoIt(memory, '4|2', 'travel:NSW:');
    return (nextTurn === list && v99MarkFailedDoItCandidates(list, V99_NO_FAILED_DO_IT, key) === list && fresh.signatures.length === 1 && fresh.signatures[0] === 'travel:NSW:') || 'the memory outlived its turn';
  });

  check('v99ad_28_do_it_signature', 'The signature tells apart the action, its target and the item traded', () => {
    const a = v99DoItSignature({ actionType: 'sell', parameters: { item: 'Coral' } });
    const b = v99DoItSignature({ actionType: 'sell', parameters: { item: 'Opals' } });
    const c = v99DoItSignature({ actionType: 'travel', targetId: 'NSW', parameters: { region: 'NSW' } });
    return (a === 'sell::Coral' && b === 'sell::Opals' && c === 'travel:NSW:' && v99DoItSignature(null) === '' && v99DoItSignature({ actionType: 'accept_regional_contract', targetId: 'c1', parameters: { contractId: 'c1' } }) === 'accept_regional_contract:c1:c1') || `${a} ${b} ${c}`;
  });

  check('v99ad_29_free_action_says_so', 'A free action is never "only 1 AP", and its reason does not repeat its cost label ("free action (free action)"); a one-action move still reads "costs only 1 AP"', () => {
    const s = a1Settings(); const player = a1Player({ inventory: ['Coral'] });
    const recs = rankContextualRecommendations(a1Candidates(player, a1World(), s), null, { apRemaining: 3, cash: 1000, limit: 12, settings: s, actor: player, state: a1World() });
    const sell = recs.find(r => r.actionType === 'sell'); const work = recs.find(r => r.actionType === 'work');
    if (!sell || !work) return 'fixture: sell or work missing from the ranking';
    if (sell.whyPoints.includes('costs only 1 AP') || sell.whyPoints.includes('free action') || sell.apCost !== 0 || !work.whyPoints.includes('costs only 1 AP')) return `${sell.whyPoints.join('; ')} | ${work.whyPoints.join('; ')}`;
    // The row the player reads is "<why> (<cost>)": for every card the two must be different words.
    const set = buildContextualActionSet({ rankedRecommendations: recs, invalidCandidates: [], objective: null, attention: null, apRemaining: 3, isHumanTurn: true });
    const view = v9ResolveRecommendation(createV9CohesionFixture({ presentation: 'advanced', objective: null, actions: { recommendedId: set.recommended ? set.recommended.id : null, ranked: set.ranked } }));
    const rows = [...(view.recommended ? [{ label: view.recommended.label, why: view.recommended.why, cost: view.recommended.cost }] : []), ...view.useful];
    const echo = rows.filter(r => r.why.trim().toLowerCase() === r.cost.trim().toLowerCase()).map(r => `${r.label} — ${r.why} (${r.cost})`);
    const sellRow = rows.find(r => /^Sell /.test(r.label));
    if (echo.length) return echo.join('; ');
    return (!sellRow || sellRow.cost === 'free action') || `sell row cost: ${sellRow.cost}`;
  });

  check('v99ad_30_free_actions_stay_legal_with_no_actions_left', 'With no actions left a sale is still legal and a one-action move is not', () => {
    const s = a1Settings(); const player = a1Player({ inventory: ['Coral'], actionsUsedThisTurn: 3 });
    const evaluation = generateCoPilotPlayerActionCandidates(a1Context(player, a1World(), s));
    const legal = listLegalCoPilotCandidates(evaluation, 0).map(c => c.actionType);
    return (legal.includes('sell') && !legal.includes('work') && !legal.includes('travel')) || `legal at 0 actions: ${legal.join(', ')}`;
  });

  check('v99ad_31_project_named_not_numbered', 'An infrastructure project under way is recommended by its name, never by its internal id', () => {
    const s = a1Settings();
    const world = a1World({ infrastructureProjects: { 'infra_QLD_1794708910045': { id: 'infra_QLD_1794708910045', title: 'TRADE DEPOT in QLD', status: 'under_construction', regionId: 'QLD', totalCost: 350, totalInvestedMoney: 350 } } });
    const c = a1Find(a1Candidates(a1Player(), world, s), 'invest_infrastructure_project');
    if (!c) return 'no invest candidate';
    return (c.title === 'Invest in TRADE DEPOT in QLD' && !/infra_QLD_/.test(c.title)) || c.title;
  });

  check('v99ad_32_travel_fare_from_the_play_screen', 'On the play screen the travel candidate quotes the fare the Travel dialog charges; elsewhere the engine\'s fare', () => {
    const s = a1Settings(); const player = a1Player(); const world = a1World();
    const engine = a1Find(a1Candidates(player, world, s), 'travel');
    const hands: V99HumanDoItHandlers = { travel: () => undefined, sell: () => undefined, buy: () => false, buyEquipment: () => undefined, travelCost: () => 137 };
    const live = a1Find(generateCoPilotPlayerActionCandidates({ ...a1Context(player, world, s), humanRules: { current: hands } }).candidates, 'travel');
    const unset = a1Find(generateCoPilotPlayerActionCandidates({ ...a1Context(player, world, s), humanRules: { current: null } }).candidates, 'travel');
    if (!engine || !live || !unset) return 'no travel candidate';
    if (live.costEstimate !== 137 || live.expectedStateDelta.cashDelta !== -137) return `live fare ${live.costEstimate}`;
    return (engine.costEstimate === getActorTravelCost(world, player, 'QLD', String(engine.targetId), s) && unset.costEstimate === engine.costEstimate) || `engine fare ${engine.costEstimate}`;
  });

  check('v99ad_33_copilot_intent_shape_sells', 'The Co-Pilot\'s own intent shape (no cash expectation, cost 0) now completes a sale instead of failing its action check', () => {
    const s = a1Settings(); const player = a1Player({ inventory: ['Coral'] }); const world = a1World();
    const sell = a1Find(a1Candidates(player, world, s), 'sell');
    if (!sell) return 'no sell candidate';
    const r = executeCoPilotActionIntent(a1Context(player, world, s), { actionType: sell.actionType, actorId: 'player', parameters: sell.parameters, targetId: sell.targetId, costEstimate: sell.costEstimate || 0, expectedAPDelta: -(sell.apCost ?? 0) }, { forceExecution: true });
    return r.executionResult.success === true || String(r.executionResult.error);
  });

  check('v99ad_35_other_canonical_sales_unchanged', 'A canonical sale that is not a recommendation leaves the oversupply counter alone, as before', () => {
    const s = a1Settings(); const player = a1Player({ inventory: ['Coral'] }); const world = a1World();
    const r = executeCoPilotActionIntent(a1Context(player, world, s), { actionType: 'sell', actorId: 'player', parameters: { item: 'Coral', quantity: 1, price: 150 }, costEstimate: 0, expectedAPDelta: 0, expectedCashDelta: 150 }, { forceExecution: true });
    if (r.executionResult.success !== true) return String(r.executionResult.error);
    const live: A1Obj = { supplyDemand: { Coral: 3, Wine: 1 } }; const next: A1Obj = {}; const unmarked: A1Obj = {}; const noCounter: A1Obj = {};
    v99RecordCanonicalMarketSale(live, next, 'Coral', 2, { countsAsMarketSale: true });
    v99RecordCanonicalMarketSale(live, unmarked, 'Coral', 1, {});
    v99RecordCanonicalMarketSale({}, noCounter, 'Coral', 1, { countsAsMarketSale: true });
    if (JSON.stringify(next.supplyDemand) !== '{"Coral":5,"Wine":1}' || 'supplyDemand' in unmarked || 'supplyDemand' in noCounter || a1Obj(live.supplyDemand).Coral !== 3) return JSON.stringify({ next, unmarked, noCounter, live });
    return Object.keys(a1Obj(a1Obj(r.updatedState).supplyDemand)).length === 0 || JSON.stringify(a1Obj(r.updatedState).supplyDemand);
  });

  check('v99ad_36_cost_label', 'The cost line reads "free action" for a free action, never "0 actions"', () => {
    const got = [v99ActionCostLabel(0, null), v99ActionCostLabel(1, '$350'), v99ActionCostLabel(2, null), v99ActionCostLabel(null, null), v99ActionCostLabel(0, '$165'), v99ActionCostLabel(undefined, '$5')];
    const want = ['free action', '1 action · $350', '2 actions', 'Free', 'free action · $165', '$5'];
    return JSON.stringify(got) === JSON.stringify(want) || JSON.stringify(got);
  });

  check('v99ad_37_do_it_only_when_it_does_it', 'A card\'s button says "Do It" only when pressing it carries out the action; a card that opens a screen says so', () => {
    const got = [
      v99PrimaryButtonLabel({ label: 'Work for Wages', execution: { kind: 'copilot_candidate' }, navigation: { label: 'Open Market' } }),
      v99PrimaryButtonLabel({ label: 'Protect your cash lead by selling high-value resources.', execution: { kind: 'navigate' }, navigation: { label: 'Open Market' } }),
      v99PrimaryButtonLabel({ label: 'Show cash actions', execution: { kind: 'navigate' }, navigation: { label: 'Show cash actions' } }),
      v99PrimaryButtonLabel({ label: 'X', execution: { kind: 'navigate' }, navigation: { label: 'A navigation label that is far too long for a button' } }),
      v99PrimaryButtonLabel({ label: 'End Turn', execution: { kind: 'end_turn' }, navigation: null }),
      v99PrimaryButtonLabel(null)
    ];
    if (JSON.stringify(got) !== JSON.stringify(['Do It', 'Open Market', 'Open', 'Open', 'End Turn', 'Open'])) return JSON.stringify(got);
    const s = a1Settings(); const player = a1Player();
    const ranked = rankContextualRecommendations(a1Candidates(player, a1World(), s), null, { apRemaining: 3, cash: 1000, limit: 12, settings: s, actor: player, state: a1World() });
    const set = buildContextualActionSet({ rankedRecommendations: ranked, invalidCandidates: [], objective: null, attention: { state: 'needs_attention', label: 'Low liquidity', detail: 'Cash reserve is $1,000.', navigation: { id: 'nav_market', target: 'market', label: 'Show cash actions' } }, apRemaining: 3, isHumanTurn: true });
    const wrong = set.ranked.filter(c => (v99PrimaryButtonLabel(c) === 'Do It') !== (c.execution?.kind === 'copilot_candidate')).map(c => c.label);
    return (wrong.length === 0 && set.ranked.some(c => c.execution?.kind === 'navigate')) || `mislabelled: ${wrong.join(', ')}`;
  });

  // ---- Package A1, review follow-up ---------------------------------------------------------------------------------
  /** The play screen's ranked action set for a player, built the way the live screen builds it. */
  const a1ActionSet = (player: A1Obj, world: A1Obj, settings: GameSettingsState): ContextualActionSet => {
    const ranked = rankContextualRecommendations(a1Candidates(player, world, settings).filter(c => c.isValid), null, { apRemaining: 3, cash: Number(player.money) || 0, limit: 12, settings, actor: player, state: world });
    return buildContextualActionSet({ rankedRecommendations: ranked, invalidCandidates: [], objective: null, attention: null, apRemaining: 3, isHumanTurn: true });
  };
  const a1Inputs = (set: ContextualActionSet): V9CohesionInputs => createV9CohesionFixture({ objective: null, actions: { recommendedId: set.recommended ? set.recommended.id : null, ranked: set.ranked } });

  check('v99ad_38_card_signature_covers_what_the_card_shows', 'Two action lists that differ only in a card\'s name, cost or benefit have different signatures, and the view shows the new one', () => {
    const base = createV9Candidate('candidate_cat4_trade_t1', 'Sell Coral ($165)', { apCost: 0, costEstimate: null, benefit: 'Expected +$165' });
    const make = (c: ContextualActionCandidate): V9CohesionInputs => createV9CohesionFixture({ objective: null, actions: { recommendedId: c.id, ranked: [c] } });
    const sig = v9CohesionSignature(make(base));
    const variants: Array<[string, ContextualActionCandidate]> = [
      ['label', { ...base, label: 'Sell Opals ($189)' }],
      ['money cost', { ...base, costEstimate: 220 }],
      ['action cost', { ...base, apCost: 1 }],
      ['benefit', { ...base, benefit: 'Expected +$189' }],
      ['reason', { ...base, reasons: ['expected +$189'] }],
      ['risk', { ...base, risk: 'Leaves you without stock' }]
    ];
    const same = variants.filter(([, c]) => v9CohesionSignature(make(c)) === sig).map(([name]) => name);
    if (same.length) return `signature ignores: ${same.join(', ')}`;
    if (v9CohesionSignature(make({ ...base })) !== sig) return 'identical content gave a different signature';
    const shown = resolveV9GameplayCohesion(make(variants[0][1])).recommended;
    const costly = resolveV9GameplayCohesion(make({ ...base, label: 'Relocate to NSW', apCost: 1, costEstimate: 220 })).recommended;
    return (shown !== null && shown.label === 'Sell Opals ($189)' && shown.candidateId === base.id && costly !== null && costly.label === 'Relocate to NSW' && costly.cost === '1 action · $220') || JSON.stringify([shown, costly]);
  });

  check('v99ad_39_same_id_new_action_is_a_new_card', 'After a sale the trade slot keeps its id but names the next item: the signature changes, so the card cannot keep the old text', () => {
    const s = a1Settings(); const world = a1World();
    const before = a1ActionSet(a1Player({ inventory: ['Coral', 'Opals'] }), world, s);
    const firstSell = before.ranked.find(c => c.actionType === 'sell');
    if (!firstSell) return 'fixture: no sale offered';
    const sold = a1Find(a1Candidates(a1Player({ inventory: ['Coral', 'Opals'] }), world, s), 'sell');
    const soldItem = String(a1Obj(sold ? sold.parameters : null).item);
    const after = a1ActionSet(a1Player({ inventory: ['Coral', 'Opals'].filter(x => x !== soldItem) }), world, s);
    const nextSell = after.ranked.find(c => c.actionType === 'sell');
    if (!nextSell) return 'fixture: no second sale offered';
    if (firstSell.id !== nextSell.id || firstSell.label === nextSell.label) return `fixture: ids ${firstSell.id} / ${nextSell.id}, labels ${firstSell.label} / ${nextSell.label}`;
    if (v9CohesionSignature(a1Inputs(before)) === v9CohesionSignature(a1Inputs(after))) return 'same signature for two different sales';
    // Travel: the slot's id is the same for every destination.
    const fromQld = a1ActionSet(a1Player({ currentRegion: 'QLD' }), world, s).ranked.find(c => c.actionType === 'travel');
    const fromNsw = a1ActionSet(a1Player({ currentRegion: 'NSW' }), world, s).ranked.find(c => c.actionType === 'travel');
    if (!fromQld || !fromNsw) return 'fixture: no travel offered';
    if (fromQld.id !== fromNsw.id || fromQld.label === fromNsw.label) return `fixture: travel ids ${fromQld.id} / ${fromNsw.id}, labels ${fromQld.label} / ${fromNsw.label}`;
    return JSON.stringify(v99CardSignatureOf(fromQld)) !== JSON.stringify(v99CardSignatureOf(fromNsw)) || 'same card signature for two destinations';
  });

  check('v99ad_40_expedition_is_not_sold_twice', 'Once an expedition is under way its card is no longer legal that turn; before, each further press paid $250 and an action for the same expedition', () => {
    // A2: expeditions are only offered while they are switched on, and for a site whose gear and standing the actor has.
    const near = PRESET_EXPEDITION_TARGETS[PRESET_EXPEDITION_TARGETS.length - 1];
    const s = a1Settings({ expeditionModeEnabled: true }); const prev: A1Obj = { ...a1Match(), standingPerActor: { player: { [near.externalTerritoryId]: near.minStanding } } }; const player = a1Player({ equipment: [...near.requiredEquipment] });
    const first = a1Find(generateCoPilotPlayerActionCandidates(a1Context(player, prev, s, a1Teams())).candidates, 'start_expedition');
    if (!first || !first.isValid) return 'fixture: the expedition is not offered on a fresh match';
    const done = a1DoIt(prev, player, s, 'start_expedition');
    if (!done.ok) return done.error;
    const next = a1Obj(gameStateReducer(prev, { type: 'LOAD_STATE', payload: v99ProjectExecutorStateOntoMatchState(prev, done.post, { teamMode: false }) }));
    if (!a1Obj(next.activeExpeditions)[String(first.targetId)]) return 'the launched expedition did not reach the match state';
    const again = a1Find(generateCoPilotPlayerActionCandidates(a1Context({ ...player, ...v99ProjectExecutorActor(player, done.postPlayer) }, next, s, a1Teams())).candidates, 'start_expedition');
    if (!again || again.targetId !== first.targetId) return 'fixture: the second candidate is for another site';
    if (again.isValid || again.invalidationReason !== 'This expedition is already under way') return `still offered: ${String(again.isValid)} / ${String(again.invalidationReason)}`;
    const site = String(first.targetId);
    const got = [
      v99ExpeditionAlreadyLaunched({ activeExpeditions: { [site]: { status: 'in_transit' } } }, site),
      v99ExpeditionAlreadyLaunched({ activeExpeditions: { [site]: { status: 'completed' } } }, site),
      v99ExpeditionAlreadyLaunched({ activeExpeditions: { [site]: { status: 'aborted' } } }, site),
      v99ExpeditionAlreadyLaunched({ activeExpeditions: { other: { status: 'in_transit' } } }, site),
      v99ExpeditionAlreadyLaunched({}, site), v99ExpeditionAlreadyLaunched(null, site)
    ];
    return JSON.stringify(got) === JSON.stringify([true, false, false, false, false, false]) || JSON.stringify(got);
  });

  /** One Co-Pilot-style commit: the executor is given dispatchers, as the takeover pump gives them, and they are recorded. */
  const a1Commit = (state: A1Obj, player: A1Obj, settings: GameSettingsState, type: string, teams?: A1Obj): { ok: boolean; error: string; payloads: A1Obj[]; types: string[]; state: A1Obj; player: A1Obj } => {
    const payloads: A1Obj[] = []; const types: string[] = [];
    const c = a1Find(generateCoPilotPlayerActionCandidates(a1Context(player, state, settings, teams)).candidates, type);
    if (!c) return { ok: false, error: `no ${type} candidate`, payloads, types, state, player };
    const r = executeCoPilotActionIntent(
      a1Context(player, state, settings, teams),
      { actionType: c.actionType, actorId: 'player', parameters: c.parameters || {}, targetId: c.targetId, costEstimate: c.costEstimate || 0, expectedAPDelta: -c.apCost, expectedCashDelta: c.expectedStateDelta.cashDelta },
      { forceExecution: true, dispatchGameState: (action: unknown) => { const a = a1Obj(action); types.push(String(a.type)); payloads.push(a1Obj(a.payload)); }, dispatchPlayer: () => undefined }
    );
    return { ok: r.executionResult.success === true, error: String(r.executionResult.error || ''), payloads, types, state: a1Obj(r.updatedState), player: a1Obj(r.updatedPlayer) };
  };
  const a1ForeignKeys = (payload: A1Obj, match: A1Obj): string[] => Object.keys(payload).filter(k => k !== 'takeoverSession' && (!(k in match) || V99_EXECUTOR_ENVELOPE_KEYS.includes(k) || V99_EXECUTOR_TURN_OWNER_KEYS.includes(k) || k === 'actorsById'));

  check('v99ad_41_copilot_commit_carries_no_envelope', 'When the Co-Pilot plays (a commit through dispatchGameState) a solo match receives no envelope key, no turn-owner key and no actor map — on its first action and on the next', () => {
    const s = a1Settings(); const match = a1Match();
    const one = a1Commit(match, a1Player(), s, 'work', a1Teams());
    if (!one.ok) return one.error;
    if (one.types.join() !== 'COPILOT_COMMIT' || one.payloads.length !== 1) return `dispatches: ${one.types.join()}`;
    if (!('teamsById' in one.state) || !('player' in one.state)) return 'fixture no longer reproduces the canonical envelope';
    const foreign1 = a1ForeignKeys(one.payloads[0], match);
    if (foreign1.length) return `first commit carries: ${foreign1.join(', ')}`;
    // The pump keeps working on the executor's own result (envelope included) for its next action.
    const two = a1Commit(one.state, one.player, s, 'start_infrastructure_project', a1Teams());
    if (!two.ok) return two.error;
    const foreign2 = a1ForeignKeys(two.payloads[0], match);
    if (foreign2.length) return `second commit carries: ${foreign2.join(', ')}`;
    if (Object.keys(two.payloads[0]).length === 0) return 'second commit is empty: the action\'s change was lost';
    let live = a1Obj(gameStateReducer(match, { type: 'COPILOT_COMMIT', payload: one.payloads[0] }));
    live = a1Obj(gameStateReducer(live, { type: 'COPILOT_COMMIT', payload: two.payloads[0] }));
    const added = Object.keys(live).filter(k => !(k in match));
    if (added.length) return `match state gained: ${added.join(', ')}`;
    const grown = JSON.stringify(live).length - JSON.stringify(match).length;
    // Two actions add two ledger entries and one project (about 3,000 characters an action); the old commit added a second copy of the game.
    if (grown > 10000) return `match state grew by ${grown} characters: ${Object.keys(live).map(k => [k, JSON.stringify(live[k] ?? null).length - JSON.stringify(match[k] ?? null).length] as [string, number]).filter(([, d]) => d !== 0).map(([k, d]) => `${k} ${d}`).join(', ')}`;
    const rivalTurn = a1Obj(gameStateReducer(live, { type: 'SET_TURN', payload: 'ai' }));
    return (rivalTurn.currentTurn === 'ai' && rivalTurn.currentActorId === 'ai' && isHumanPlayerTurn(rivalTurn) === false) || `after the Co-Pilot's turn the rival's turn reads ${String(rivalTurn.currentTurn)} / ${String(rivalTurn.currentActorId)}`;
  });

  check('v99ad_42_copilot_commit_keeps_team_actor_maps', 'In a team match the Co-Pilot\'s commit still carries the actor map with the acting player\'s spent action (what the commit reducer syncs), and still no nested game or stale player copy', () => {
    const s = a1Settings(); const match: A1Obj = { ...a1Match(), selectedMode: 'team_human_ai_vs_ai_ai' };
    const one = a1Commit(match, a1Player(), s, 'work', a1Teams());
    if (!one.ok) return one.error;
    const payload = one.payloads[0] || {};
    const leaked = ['gameState', 'match', 'player', 'aiPlayer', 'gameSettings', 'settings', 'counters', 'deterministicCounters'].filter(k => k in payload);
    if (leaked.length) return `team commit carries: ${leaked.join(', ')}`;
    const turnKeys = V99_EXECUTOR_TURN_OWNER_KEYS.filter(k => k in payload);
    if (turnKeys.length) return `team commit carries turn-owner keys: ${turnKeys.join(', ')}`;
    const actor = a1Obj(a1Obj(payload.actorsById).player);
    const used = Number(actor.actionsUsedThisTurn); const want = Number(one.player.actionsUsedThisTurn);
    if (!(want > 0) || used !== want || Number(actor.money) !== Number(one.player.money)) return `actor map: used ${String(actor.actionsUsedThisTurn)} (player ${String(one.player.actionsUsedThisTurn)}), money ${String(actor.money)} (player ${String(one.player.money)})`;
    const live = a1Obj(gameStateReducer(match, { type: 'COPILOT_COMMIT', payload }));
    return Number(a1Obj(a1Obj(live.actorsById).player).actionsUsedThisTurn) === want || 'the reducer did not keep the spent action on the team actor';
  });

  check('v99ad_34_no_candidate_names_a_phantom_item', 'No candidate, in any fixture, trades an item the game does not have', () => {
    const s = a1Settings({ equipmentShopEnabled: true });
    const fixtures: A1Obj[] = [a1Player(), a1Player({ currentRegion: 'NSW', money: 5000 }), a1Player({ inventory: ['Coral'], currentRegion: 'VIC' }), a1Player({ inventory: ['navigator_toolkit'], currentRegion: 'NT', money: 100 })];
    const bad: string[] = [];
    fixtures.forEach(player => a1Candidates(player, a1World(), s).forEach(c => {
      const item = a1Obj(c.parameters).item;
      if ((c.actionType === 'sell' || c.actionType === 'buy_market') && !RESOURCE_CATEGORIES[String(item)]) bad.push(`${c.actionType}: ${String(item)}`);
      if (c.actionType === 'buy_equipment' && !v99IsShopEquipmentId(item)) bad.push(`buy_equipment: ${String(item)}`);
    }));
    return bad.length === 0 || bad.join(', ');
  });

  // ---- Package A2: the advice must be right -------------------------------------------------------------------------
  const a2Stats = { strength: 3, charisma: 3, luck: 3, intelligence: 3 };
  /** A Tourist on day 1 in Queensland, summer, sunny: the default match's first turn. */
  const a2Player = (over?: A1Obj): A1Obj => a1Player({ character: { name: 'Tourist', startingMoney: 1000 }, stats: a2Stats, challengesCompleted: [], completedThisSeason: [], consecutiveWins: 0, ...(over || {}) });
  const a2World = (over?: A1Obj): A1Obj => a1World({ season: 'Summer', weather: 'Sunny', ...(over || {}) });
  const a2QldNames = ['Surf at Gold Coast', 'Feed kangaroos', 'Tour Great Barrier Reef', 'Explore Daintree Rainforest'];
  const a2Surf: V99ChallengeOffer = { name: 'Surf at Gold Coast', type: 'physical', difficulty: 1, reward: 1.8 };
  const a2Challenges = (list: CoPilotActionCandidate[]): CoPilotActionCandidate[] => list.filter(c => c.actionType === 'challenge' && a1Obj(c.parameters).resolveRoll === true);
  const a2Ranked = (player: A1Obj, world: A1Obj, settings: GameSettingsState, apRemaining = 3): { set: ContextualActionSet; objective: CurrentObjective } => {
    const objective = resolveCurrentObjective(world, settings, player, null);
    const all = a1Candidates(player, world, settings);
    const ranked = rankContextualRecommendations(all, objective, { apRemaining, cash: Number(player.money) || 0, limit: 12, settings, actor: player, state: world });
    return { objective, set: buildContextualActionSet({ rankedRecommendations: ranked, invalidCandidates: all.filter(c => c.isValid === false), objective, attention: classifyPlayerAttentionState(world, settings, player, objective), apRemaining, isHumanTurn: true }) };
  };
  const a2Cohesion = (player: A1Obj, world: A1Obj, settings: GameSettingsState, apRemaining = 3): V9Cohesion => {
    const { set, objective } = a2Ranked(player, world, settings, apRemaining);
    return resolveV9GameplayCohesion(createV9CohesionFixture({
      strategy: null, background: null, ap: { finite: true, remaining: apRemaining },
      objective: { id: objective.sourceId, title: objective.title, completed: objective.progress.completed, total: objective.progress.total, next: objective.recommendedNextStep ? objective.recommendedNextStep.label : null, blocked: objective.completionState === 'blocked', progressText: objective.sourceType === 'win_condition' ? v99WinProgressText({ mine: '$1,000', rival: '$1,100', rivalName: 'Rival', daysLeft: 28 }) : null },
      actions: { recommendedId: set.recommended ? set.recommended.id : null, ranked: set.ranked }
    }));
  };

  check('v99ad_43_challenge_list_is_the_dialogs', 'The advice reads the region\'s challenges from the list the Challenges dialog shows, minus the ones already won this season', () => {
    const s = a1Settings();
    const names = v99OpenChallengesFor(a2Player(), 'QLD', a2World(), s).map(c => c.name);
    const dialog = a1List(a1Obj(REGIONS.QLD).challenges).map(c => String(a1Obj(c).name));
    if (JSON.stringify(names) !== JSON.stringify(dialog) || JSON.stringify(names) !== JSON.stringify(a2QldNames)) return `advice ${names.join(', ')} | dialog ${dialog.join(', ')}`;
    const left = v99OpenChallengesFor(a2Player({ completedThisSeason: ['Feed kangaroos', 'Surf at Gold Coast'] }), 'QLD', a2World(), s).map(c => c.name);
    if (left.join('|') !== 'Tour Great Barrier Reef|Explore Daintree Rainforest') return `after two wins: ${left.join(', ')}`;
    return (v99OpenChallengesFor(a2Player(), 'Sydney', a2World(), s).length === 0 && v99OpenChallengesFor(null, 'QLD', a2World(), s).length === 0) || 'an unknown region or a missing actor still lists challenges';
  });

  check('v99ad_44_chance_is_the_rolls_formula', 'The quoted chance is computeChallengeSuccessChanceCore fed with the dialog\'s modifiers (weather, season, events, gear, handicap, fatigue, sabotage)', () => {
    const s = a1Settings();
    const base = v99ClassicChallengeChance(a2Surf, a2Player(), a2World(), s, null);
    const want = computeChallengeSuccessChanceCore({ difficulty: 1, type: 'physical', stats: a2Stats, characterName: 'Tourist', level: 1, weatherEffect: 0.05, seasonEffect: 0.1 });
    if (Math.abs(base - want) > 1e-9 || Math.abs(base - 0.82) > 1e-9) return `sunny summer: ${base} vs ${want}`;
    const plain = v99ClassicChallengeChance(a2Surf, a2Player(), a2World({ season: 'Off', weather: 'Off' }), s, null);
    if (Math.abs(plain - 0.67) > 1e-9) return `no weather or season: ${plain}`;
    const event = v99ClassicChallengeChance(a2Surf, a2Player(), a2World({ season: 'Off', weather: 'Off', activeEvents: [{ region: 'QLD', effect: { challengeBonus: { physical: 0.1 } } }, { region: 'NSW', effect: { challengeBonus: { physical: 0.2 } } }] }), s, null);
    if (Math.abs(event - 0.77) > 1e-9) return `regional event: ${event}`;
    const tired = v99ClassicChallengeChance(a2Surf, a2Player({ overrideFatigue: 0.1 }), a2World({ season: 'Off', weather: 'Off' }), s, { isUnderdog: true, leaderTax: false });
    if (Math.abs(tired - 0.67) > 1e-9) return `fatigue 0.1 and underdog +0.1 should cancel: ${tired}`;
    const leader = v99ClassicChallengeChance(a2Surf, a2Player(), a2World({ season: 'Off', weather: 'Off' }), s, { isUnderdog: false, leaderTax: true });
    if (Math.abs(leader - 0.62) > 1e-9) return `leader penalty: ${leader}`;
    const gearBonus = (item: { effects?: unknown }): number => Number(a1Obj(a1Obj(item.effects).challengeBonus).physical) || 0;
    const gearItem = SHOP_ITEMS.find(item => gearBonus(item) > 0);
    if (gearItem) {
      const bonus = gearBonus(gearItem);
      const off = v99ClassicChallengeChance(a2Surf, a2Player({ equipment: [gearItem.id] }), a2World({ season: 'Off', weather: 'Off' }), s, null);
      const on = v99ClassicChallengeChance(a2Surf, a2Player({ equipment: [gearItem.id] }), a2World({ season: 'Off', weather: 'Off' }), a1Settings({ equipmentShopEnabled: true }), null);
      if (Math.abs(off - 0.67) > 1e-9 || Math.abs(on - Math.min(0.95, 0.67 + bonus)) > 1e-9) return `gear: shop off ${off}, shop on ${on} (bonus ${bonus})`;
    }
    return true;
  });

  check('v99ad_45_sensible_wager', 'The recommended wager is half-Kelly, at most a quarter of the cash, never into the reserve, within the dialog\'s limits, in whole $10 — and 0 for a bad bet', () => {
    const w = (cash: number, p: number, b: number, reserve = 250, maxWager = 500) => v99SensibleWager({ cash, reserve, maxWager, successChance: p, winPerDollar: b });
    if (w(1000, 0.82, 2.16) !== 250) return `82% ×2.16 at $1,000: ${w(1000, 0.82, 2.16)}`;
    if (w(1000, 0.3, 1.5) !== 0 || w(1000, 0.4, 1.5) !== 0) return 'a losing bet was given a wager';
    if (w(280, 0.82, 2.16) !== 0) return `no spare cash above the reserve: ${w(280, 0.82, 2.16)}`;
    if (w(300, 0.82, 2.16) !== MINIMUM_WAGER || w(320, 0.82, 2.16) !== 70) return `just enough spare cash: ${w(300, 0.82, 2.16)} / ${w(320, 0.82, 2.16)}`;
    if (w(10000, 0.82, 2.16) !== 500) return `the dialog's limit: ${w(10000, 0.82, 2.16)}`;
    if (w(10000, 0.82, 2.16, 250, 1200) !== 1200) return `"Bigger wagers" limit: ${w(10000, 0.82, 2.16, 250, 1200)}`;
    if (w(1000, 0.55, 1.8) !== 150) return `a thin edge is a small wager: ${w(1000, 0.55, 1.8)}`;
    for (const cash of [300, 450, 700, 1000, 1337, 2000, 3999]) {
      for (const p of [0.5, 0.6, 0.75, 0.9]) {
        const x = w(cash, p, 2);
        if (x === 0) continue;
        if (x % 10 !== 0 || x < MINIMUM_WAGER || x > 500 || x > cash - 250 || (x > MINIMUM_WAGER && x > cash * 0.25)) return `cash ${cash}, p ${p}: wager ${x}`;
      }
    }
    return (v99MaxChallengeWager({ difficulty: 2 }, { money: 300, level: 1 }, { dynamicWagerEnabled: false }) === 300 && v99MaxChallengeWager({ difficulty: 2 }, { money: 5000, level: 1 }, { dynamicWagerEnabled: false }) === 500 && v99MaxChallengeWager({ difficulty: 2 }, { money: 5000, level: 1 }, { dynamicWagerEnabled: true }) === 750) || 'the wager limit is not the dialog\'s';
  });

  check('v99ad_46_quote_uses_the_rolls_payout', 'The quoted payout is computeChallengeRewardCore for that wager (character, streak and mastery included) and the average is chance × payout − (1 − chance) × wager', () => {
    const s = a1Settings();
    const q = v99QuoteChallenge({ challenge: a2Surf, actor: a2Player(), successChance: 0.82, cash: 1000, reserve: 250, settings: s, leaderPenalty: false });
    const core = computeChallengeRewardCore({ wager: 250, rewardMultiplier: 1.8, characterName: 'Tourist', leaderPenalty: false, luckyStreak: false, consecutiveWins: 0, masteryCount: 1 }).reward;
    if (q.wager !== 250 || q.winReward !== core || q.winReward !== 540) return `wager ${q.wager}, payout ${q.winReward}, core ${core}`;
    if (Math.abs(q.expectedValue - (0.82 * 540 - 0.18 * 250)) > 1e-9 || !q.favourable) return `average ${q.expectedValue}`;
    const mastered = v99QuoteChallenge({ challenge: a2Surf, actor: a2Player({ challengeMastery: { 'Surf at Gold Coast': 1 }, consecutiveWins: 3 }), successChance: 0.82, cash: 1000, reserve: 250, settings: s, leaderPenalty: true });
    const coreMastered = computeChallengeRewardCore({ wager: mastered.wager, rewardMultiplier: 1.8, characterName: 'Tourist', leaderPenalty: true, luckyStreak: false, consecutiveWins: 3, masteryCount: 2 }).reward;
    if (mastered.winReward !== coreMastered || mastered.winReward === core) return `streak and mastery: ${mastered.winReward} vs ${coreMastered}`;
    const poor = v99QuoteChallenge({ challenge: a2Surf, actor: a2Player(), successChance: 0.2, cash: 1000, reserve: 250, settings: s, leaderPenalty: false });
    if (poor.wager !== 0 || poor.favourable || poor.expectedValue >= 0) return `20%: ${JSON.stringify(poor)}`;
    return (v99ChallengeUtility(50) === 70 && v99ChallengeUtility(-100) === 70 && v99ChallengeUtility(130) === 80 && v99ChallengeUtility(5000) === 95) || 'the rating scale moved';
  });

  check('v99ad_47_classic_challenges_are_offered', 'Default match, day 1: the two best open challenges are legal candidates that name the challenge and the wager, with the odds as the reason', () => {
    const s = a1Settings();
    const list = a2Challenges(a1Candidates(a2Player(), a2World(), s));
    if (list.length !== 2) return `${list.length} challenge candidates`;
    const bad = list.filter(c => !c.isValid || c.costEstimate !== a1Obj(c.parameters).wager || !c.title.startsWith('Take ') || !c.title.includes(`wager $${c.costEstimate}`) || !/^\d+% to win \$[\d,]+ on a \$[\d,]+ wager$/.test(String(c.adviceReason)) || !a2QldNames.includes(String(a1Obj(c.parameters).challengeName)) || c.apCost !== 1);
    if (bad.length) return bad.map(c => `${c.title} | ${String(c.adviceReason)} | valid ${String(c.isValid)} ${String(c.invalidationReason)}`).join(' ; ');
    const surf = list.find(c => a1Obj(c.parameters).challengeName === 'Surf at Gold Coast');
    if (!surf || surf.costEstimate !== 250 || surf.adviceReason !== '82% to win $540 on a $250 wager' || a1Obj(surf.parameters).winReward !== 540) return `Surf: ${surf ? `${surf.title} | ${String(surf.adviceReason)}` : 'missing'}`;
    if (new Set(list.map(c => c.id)).size !== 2 || new Set(list.map(c => v99DoItSignature(c))).size !== 2) return 'the two candidates share an id or a Do It signature';
    const live = generateCoPilotPlayerActionCandidates({ ...a1Context(a2Player(), a2World(), s), humanRules: { current: { travel: () => undefined, sell: () => undefined, buy: () => false, buyEquipment: () => undefined, travelCost: () => 220, challengeChance: () => 0.9 } } }).candidates;
    const liveList = a2Challenges(live);
    if (liveList.length !== 2 || !liveList.every(c => String(c.adviceReason).startsWith('90% to win'))) return `the play screen's own odds were not used: ${liveList.map(c => String(c.adviceReason)).join(' ; ')}`;
    const approaches = a1Candidates(a2Player(), a2World(), a1Settings({ challengeApproachesEnabled: true }));
    return (a2Challenges(approaches).length === 0 && approaches.filter(c => c.actionType === 'challenge_approach').length > 0) || 'with approaches on the classic candidates must give way to the approach candidates';
  });

  check('v99ad_48_a_challenge_is_the_recommendation', 'Default match, day 1: the recommended action is a challenge (it used to be a trade depot, a loan or wages), its cost line says what is at stake, and nothing recommended belongs to a switched-off system', () => {
    const s = a1Settings();
    const c = a2Cohesion(a2Player(), a2World(), s);
    if (!c.recommended || !c.recommended.label.startsWith('Take ') || c.recommended.doLabel !== 'Do It') return `recommended: ${c.recommended ? c.recommended.label : 'none'}`;
    if (!/^1 action · \$\d+ at stake$/.test(c.recommended.cost) || !/^\d+% to win/.test(c.recommended.why)) return `cost "${c.recommended.cost}", why "${c.recommended.why}"`;
    const offered = [c.recommended.label, ...c.useful.map(u => u.label)].join(' | ');
    if (/Trade Depot|Expedition|Commercial Loan|Contract|Equipment/i.test(offered)) return `offered: ${offered}`;
    const work = a2Ranked(a2Player(), a2World(), s).set.ranked.find(x => x.actionType === 'work');
    const top = a2Ranked(a2Player(), a2World(), s).set.ranked[0];
    return (Boolean(work) && top.actionType === 'challenge' && top.relevance > (work ? work.relevance : 0)) || `top ${top.actionType} ${top.relevance}, work ${work ? work.relevance : 'missing'}`;
  });

  check('v99ad_49_risky_or_unaffordable_challenges_are_not_advice', 'A challenge under 50%, one the spare cash cannot cover, and one that earns less than a day\'s wage are listed as unavailable with a plain reason', () => {
    const s = a1Settings();
    const weak = a2Challenges(a1Candidates(a2Player({ stats: { strength: 1, charisma: 1, luck: 1, intelligence: 1 }, character: { name: 'Explorer', startingMoney: 1000 } }), a2World({ weather: 'Off', season: 'Off' }), s));
    const risky = weak.filter(c => /^Risky today — only \d+% to win/.test(String(c.invalidationReason)));
    if (weak.some(c => c.isValid && Number(a1Obj(c.parameters).successChance) < 0.5)) return 'a challenge under 50% is offered as advice';
    if (!risky.length) return `no "risky" reason: ${weak.map(c => `${c.title}: ${String(c.isValid)} ${String(c.invalidationReason)}`).join(' ; ')}`;
    const poor = a2Challenges(a1Candidates(a2Player({ money: 280 }), a2World(), s));
    if (poor.some(c => c.isValid) || !poor.every(c => /Not enough spare cash above your \$250 reserve for the \$50 minimum wager/.test(String(c.invalidationReason)))) return `at $280: ${poor.map(c => `${String(c.isValid)} ${String(c.invalidationReason)}`).join(' ; ')}`;
    const thin = v99BuildClassicChallengeCandidates({ actor: a2Player({ money: 320, completedThisSeason: a2QldNames.filter(n => n !== 'Feed kangaroos') }), world: a2World(), settings: s, rival: null, cash: 320, reserve: 250, apSettings: s, makeId: (n, slug) => `c${n}_${slug}`, liveChance: () => 0.5 });
    if (thin.some(c => c.isValid) || !thin.some(c => /earns less than a day of paid work/.test(String(c.invalidationReason)))) return `a 50% challenge at the minimum wager: ${thin.map(c => `${String(c.isValid)} ${String(c.invalidationReason)}`).join(' ; ')}`;
    const lowCash = a2Cohesion(a2Player({ money: 280 }), a2World(), s);
    return (lowCash.recommended !== null && lowCash.recommended.label === 'Work for Wages') || `at $280 the recommendation is ${lowCash.recommended ? lowCash.recommended.label : 'none'}`;
  });

  check('v99ad_50_engine_roll_is_the_real_roll', 'The engine rolls a recommended challenge with the quoted chance and pays the quoted payout; an invalid request draws nothing', () => {
    const s = a1Settings(); const player = a2Player(); const world = a2World();
    let draws = 0;
    const roll = (value: number, params: A1Obj, actor: A1Obj = player) => v99ResolveCanonicalChallenge(actor, params, world, s, null, () => { draws += 1; return value; });
    const win = roll(0.81, { challengeName: 'Surf at Gold Coast', wager: 250 });
    const loss = roll(0.83, { challengeName: 'Surf at Gold Coast', wager: 250 });
    if (!win.ok || !win.success || win.reward !== 540 || win.xpGain !== 20 || Math.abs(win.successChance - 0.82) > 1e-9) return `win: ${JSON.stringify(win)}`;
    if (!loss.ok || loss.success || loss.reward !== 0) return `loss: ${JSON.stringify(loss)}`;
    if (draws !== 2) return `draws ${draws}`;
    const refused = [roll(0, { challengeName: 'No such challenge', wager: 250 }), roll(0, { challengeName: 'Surf at Gold Coast', wager: 20 }), roll(0, { challengeName: 'Surf at Gold Coast', wager: 501 }), roll(0, { challengeName: 'Surf at Gold Coast', wager: 250 }, a2Player({ completedThisSeason: ['Surf at Gold Coast'] })), roll(0, { challengeName: 'Surf at Gold Coast', wager: 250 }, a2Player({ currentRegion: 'NSW' }))];
    if (refused.some(r => r.ok) || draws !== 2) return `an invalid request was rolled (draws ${draws})`;
    const won = v99ChallengeActorUpdate(player, win); const lost = v99ChallengeActorUpdate(a2Player({ consecutiveWins: 4 }), loss);
    if (won.money !== 1540 || won.consecutiveWins !== 1 || a1List(won.completedThisSeason).join() !== 'Surf at Gold Coast' || a1List(won.challengesCompleted).length !== 1 || a1Obj(won.challengeMastery)['Surf at Gold Coast'] !== 1 || won.xp !== 20) return `after a win: ${JSON.stringify(won)}`;
    return (lost.money === 750 && lost.consecutiveWins === 0 && !('completedThisSeason' in lost)) || `after a loss: ${JSON.stringify(lost)}`;
  });

  check('v99ad_51_engine_takes_the_recommended_challenge', 'The Co-Pilot\'s path: the recommended challenge passes its own checks, spends one action, and ends as a win (payout, completed) or a loss (the wager) — never as an error', () => {
    const s = a1Settings(); const problems: string[] = [];
    for (let k = 0; k < 6; k++) {
      const player = a2Player(); const world = a2World({ turnCounter: 1 + k, challengeCompletions: [] });
      const c = a2Challenges(a1Candidates(player, world, s)).find(x => x.isValid);
      if (!c) return 'fixture: no legal challenge';
      const r = a1Run(player, world, s, c);
      if (!r.executionResult.success) { problems.push(String(r.executionResult.error)); continue; }
      const after = a1Obj(r.updatedPlayer); const p = a1Obj(c.parameters);
      const won = after.money === 1000 + Number(p.winReward) && a1List(after.completedThisSeason).includes(String(p.challengeName)) && a1List(a1Obj(r.updatedState).challengeCompletions).length === 1;
      const lost = after.money === 1000 - c.costEstimate && a1List(after.completedThisSeason).length === 0 && a1List(a1Obj(r.updatedState).challengeCompletions).length === 0;
      if (!(won || lost) || after.actionsUsedThisTurn !== 1) problems.push(`money ${String(after.money)}, used ${String(after.actionsUsedThisTurn)}, season ${a1List(after.completedThisSeason).join('/')}`);
      if (player.money !== 1000 || player.actionsUsedThisTurn !== 0) problems.push('the caller\'s player was changed');
    }
    return problems.length === 0 || problems.join(' | ');
  });

  check('v99ad_52_engine_takes_an_approach_challenge', 'With challenge approaches on, the Co-Pilot\'s approach challenge passes its own checks (it used to fail them every time, win or lose)', () => {
    const s = a1Settings({ challengeApproachesEnabled: true }); const problems: string[] = [];
    for (let k = 0; k < 6; k++) {
      const player = a2Player(); const world = a2World({ turnCounter: 1 + k });
      const c = a1Candidates(player, world, s).find(x => x.actionType === 'challenge_approach' && x.isValid);
      if (!c) return 'fixture: no legal approach candidate';
      // As the autonomous pump sends it (no expected cash) and as the human "Do It" sent it (the average as the expected cash).
      const pump = executeCoPilotActionIntent(a1Context(player, world, s), { actionType: c.actionType, actorId: 'player', parameters: c.parameters || {}, targetId: c.targetId, costEstimate: c.costEstimate, expectedAPDelta: -c.apCost }, { forceExecution: true });
      const human = a1Run(player, world, s, c);
      if (!pump.executionResult.success) problems.push(`pump: ${String(pump.executionResult.error)}`);
      if (!human.executionResult.success) problems.push(`human: ${String(human.executionResult.error)}`);
      if (pump.executionResult.success && a1Obj(pump.updatedPlayer).actionsUsedThisTurn !== 1) problems.push(`used ${String(a1Obj(pump.updatedPlayer).actionsUsedThisTurn)}`);
    }
    return problems.length === 0 || problems.slice(0, 3).join(' | ');
  });

  check('v99ad_53_only_rolled_actions_skip_the_cash_check', 'Only a rolled challenge is excused from the single-result cash check; every other action, and the engine\'s legacy challenge form, is checked and behaves as before', () => {
    if (!v99IsRolledAction('challenge_approach', {}) || !v99IsRolledAction('challenge', { resolveRoll: true })) return 'a rolled challenge is not recognised';
    if (v99IsRolledAction('challenge', { wager: 100 }) || v99IsRolledAction('challenge', null) || v99IsRolledAction('work', { resolveRoll: true }) || v99IsRolledAction('sell', {})) return 'something else is treated as rolled';
    const s = a1Settings();
    const wrong = executeCoPilotActionIntent(a1Context(a2Player(), a2World(), s), { actionType: 'work', actorId: 'player', parameters: { wage: 50, amount: 50 }, costEstimate: 0, expectedAPDelta: -1, expectedCashDelta: 60 }, { forceExecution: true });
    if (wrong.executionResult.success) return 'a wrong cash expectation for "work" was accepted';
    const legacy = executeCoPilotActionIntent(a1Context(a2Player(), a2World(), s), { actionType: 'challenge', actorId: 'player', parameters: { wager: 100 }, costEstimate: 0, expectedAPDelta: -1, expectedCashDelta: 200 }, { forceExecution: true });
    return (legacy.executionResult.success && a1Obj(legacy.updatedPlayer).money === 1200) || `the legacy challenge form changed: ${String(legacy.executionResult.error)} / ${String(a1Obj(legacy.updatedPlayer).money)}`;
  });

  check('v99ad_54_travel_goes_where_challenges_are_open', 'The trip targets the neighbour with the most open challenges (cheaper fare on a tie) — never simply the first neighbour — and falls back to the old target when no neighbour has any', () => {
    const s = a1Settings(); const fare = (to: string) => (to === 'VIC' ? 200 : 220);
    const neighbours = ['QLD', 'VIC', 'ACT', 'SA'];
    const plan = (actor: A1Obj, worthHere: number) => v99PlanTravel({ actor, world: a2World(), settings: s, from: 'NSW', neighbours, fare, fallback: 'QLD', worthHere });
    const fresh = plan(a2Player({ currentRegion: 'NSW' }), 2);
    if (fresh.target !== 'VIC' || fresh.openThere !== 4 || fresh.reason !== null) return `fresh: ${JSON.stringify(fresh)}`;
    const doneQld = plan(a2Player({ currentRegion: 'NSW', completedThisSeason: [...a2QldNames, 'Wine tasting tour'] }), 0);
    if (doneQld.target !== 'ACT' || !/^nothing in New South Wales is worth a wager right now — 4 are open in /.test(String(doneQld.reason))) return `QLD finished, VIC partly: ${JSON.stringify(doneQld)}`;
    const nswNames = a1List(a1Obj(REGIONS.NSW).challenges).map(c => String(a1Obj(c).name));
    const leftNone = plan(a2Player({ currentRegion: 'NSW', completedThisSeason: nswNames }), 0);
    if (!/^no challenge is left for you in New South Wales — 4 are open in Victoria$/.test(String(leftNone.reason))) return `nothing left: ${String(leftNone.reason)}`;
    const none = v99PlanTravel({ actor: a2Player({ currentRegion: 'Sydney' }), world: a2World(), settings: s, from: 'Sydney', neighbours: [], fare, fallback: 'Melbourne', worthHere: 0 });
    return (none.target === 'Melbourne' && none.reason === null) || `no neighbours: ${JSON.stringify(none)}`;
  });

  check('v99ad_55_travel_candidate_says_why', 'With nothing worth a wager here the travel candidate outranks wages and carries the reason; otherwise it stays an option, and it never ping-pongs back to a finished region', () => {
    const s = a1Settings();
    const stay = a1Find(a1Candidates(a2Player(), a2World(), s), 'travel');
    const leave = a1Find(a1Candidates(a2Player({ completedThisSeason: a2QldNames }), a2World(), s), 'travel');
    if (!stay || stay.utilityScore !== 72 || stay.adviceReason !== undefined) return `challenges here: ${stay ? `${stay.utilityScore} ${String(stay.adviceReason)}` : 'missing'}`;
    if (!leave || leave.utilityScore !== 84 || !/no challenge is left for you in Queensland/.test(String(leave.adviceReason)) || !leave.isValid) return `finished here: ${leave ? `${leave.utilityScore} ${String(leave.adviceReason)}` : 'missing'}`;
    const c = a2Cohesion(a2Player({ completedThisSeason: a2QldNames }), a2World(), s);
    if (!c.recommended || !c.recommended.label.startsWith('Relocate to ') || !/no challenge is left/.test(c.recommended.why)) return `recommended: ${c.recommended ? `${c.recommended.label} — ${c.recommended.why}` : 'none'}`;
    const nswNames = a1List(a1Obj(REGIONS.NSW).challenges).map(x => String(a1Obj(x).name));
    const back = a1Find(a1Candidates(a2Player({ currentRegion: 'NSW', completedThisSeason: [...a2QldNames, ...nswNames] }), a2World(), s), 'travel');
    return (Boolean(back) && back !== undefined && back.targetId !== 'QLD' && back.title === `Relocate to ${String(back.targetId)}`) || `from NSW with QLD finished the trip goes to ${back ? String(back.targetId) : 'nowhere'}`;
  });

  check('v99ad_56_no_cash_sinks_when_the_match_is_ending', 'On the last days of a money match nothing that cannot pay back is offered: gear, infrastructure, an expedition, or a fare with no action left to use on arrival', () => {
    const on = a1Settings({ equipmentShopEnabled: true, stateInfrastructureEnabled: true, expeditionModeEnabled: true, totalDays: 30 });
    const last = a2World({ day: 29 }); const mid = a2World({ day: 10 });
    if (v99PlayableDaysAfterToday(last, on) !== 0 || v99PlayableDaysAfterToday(mid, on) !== 19 || v99PlayableDaysAfterToday(a2World({ day: 28 }), on) !== 1 || v99PlayableDaysAfterToday(mid, {}) !== null) return 'days left are counted wrongly';
    const late = ['buy_equipment', 'start_infrastructure_project', 'invest_infrastructure_project', 'start_expedition'].filter(t => !v99TooLateToPayBack(t, last, on));
    const early = ['buy_equipment', 'start_infrastructure_project', 'invest_infrastructure_project', 'start_expedition', 'work', 'sell', 'challenge'].filter(t => v99TooLateToPayBack(t, mid, on));
    if (late.length || early.length) return `not blocked on the last day: ${late.join(',')}; blocked on day 10: ${early.join(',')}`;
    if (v99TooLateToPayBack('start_infrastructure_project', a2World({ day: 27 }), on) === null || v99TooLateToPayBack('buy_equipment', a2World({ day: 28 }), on) !== null) return 'the payback horizon is wrong';
    if (v99TooLateToPayBack('buy_equipment', last, a1Settings({ winCondition: 'regions', totalDays: 30 })) !== null) return 'a regions match is not a money match';
    if (v99LastDayTravelBlocker(last, on, 1, 1) === null || v99LastDayTravelBlocker(last, on, 2, 1) !== null || v99LastDayTravelBlocker(mid, on, 1, 1) !== null) return 'the last-day fare rule is wrong';
    const player = a2Player({ currentRegion: 'NSW', money: 5000, completedThisSeason: a1List(a1Obj(REGIONS.NSW).challenges).map(x => String(a1Obj(x).name)) });
    const sinks = a1Candidates({ ...player, actionsUsedThisTurn: 2 }, last, on).filter(c => c.isValid && c.expectedStateDelta.cashDelta < 0 && c.actionType !== 'challenge' && c.actionType !== 'buy_market');
    if (sinks.length) return `still offered on the last day with one action left: ${sinks.map(c => c.title).join(', ')}`;
    const near = PRESET_EXPEDITION_TARGETS[PRESET_EXPEDITION_TARGETS.length - 1];
    const earlier = a1Candidates({ ...player, equipment: [...near.requiredEquipment] }, { ...mid, standingPerActor: { player: { [near.externalTerritoryId]: near.minStanding } } }, on).filter(c => c.isValid && ['buy_equipment', 'start_infrastructure_project', 'start_expedition', 'travel'].includes(c.actionType)).map(c => c.actionType);
    return earlier.length === 4 || `on day 10 with the systems on these should be legal, got ${earlier.join(', ')}`;
  });

  check('v99ad_57_switched_off_systems_are_not_advice', 'Default settings: no trade depot, expedition, contract or credit line is legal, each says its system is switched off; with the systems on they are offered as before', () => {
    const off = a1Settings(); const types = ['start_infrastructure_project', 'start_expedition', 'take_loan'];
    const list = a1Candidates(a2Player({ money: 5000 }), a2World(), off);
    const wrong = types.filter(t => { const c = a1Find(list, t); return !c || c.isValid || !/switched off in this match$/.test(String(c.invalidationReason)); });
    if (wrong.length) return `default settings: ${wrong.map(t => { const c = a1Find(list, t); return `${t} ${c ? `${String(c.isValid)} ${String(c.invalidationReason)}` : 'missing'}`; }).join(' ; ')}`;
    const on = a1Settings({ stateInfrastructureEnabled: true, expeditionsRelicsEnabled: true, advancedLoansEnabled: true, regionalContractsEnabled: true });
    const near = PRESET_EXPEDITION_TARGETS[PRESET_EXPEDITION_TARGETS.length - 1];
    const listOn = a1Candidates(a2Player({ money: 5000, equipment: [...near.requiredEquipment] }), a2World({ standingPerActor: { player: { [near.externalTerritoryId]: near.minStanding } } }), on);
    const missing = types.filter(t => { const c = a1Find(listOn, t); return !c || !c.isValid; });
    if (missing.length) return `systems on: not legal ${missing.join(', ')}`;
    const contractWorld = (): A1Obj => a2World({ regionalContracts: { ag_logistics_nsw: { id: 'ag_logistics_nsw', title: 'Agricultural Logistics', status: 'available', requirements: {} } } });
    const accept = a1Find(a1Candidates(a2Player({ money: 5000 }), contractWorld(), off), 'accept_regional_contract');
    if (!accept || accept.isValid || accept.invalidationReason !== 'Regional contracts are switched off in this match' || accept.title !== 'Accept contract: Agricultural Logistics') return `contract: ${accept ? `${accept.title} / ${String(accept.isValid)} / ${String(accept.invalidationReason)}` : 'missing'}`;
    const sparse = [v99SwitchedOffSystemBlocker('start_infrastructure_project', {}), v99SwitchedOffSystemBlocker('start_expedition', { expeditionModeEnabled: false }), v99SwitchedOffSystemBlocker('take_loan', null), v99SwitchedOffSystemBlocker('work', off), v99SwitchedOffSystemBlocker('challenge', off)];
    return sparse.every(x => x === null) || `a context without the setting, or an ordinary action, was gated: ${JSON.stringify(sparse)}`;
  });

  check('v99ad_58_expedition_site_is_real', 'The expedition candidate launches a real site, never a made-up "site_<region>_<turn>", and a blocked candidate keeps its own reason when cash is short', () => {
    const site = v99RealExpeditionSite({});
    if (!site || !getBuiltinExpeditionTargets()[site.id]) return `no real site: ${JSON.stringify(site)}`;
    const own = v99RealExpeditionSite({ expeditionTargets: { zz: { id: 'zz', title: 'Zed' }, aa: { id: 'aa', title: 'Alpha' } } });
    if (!own || own.id !== 'aa' || own.title !== 'Alpha') return `the match's own sites: ${JSON.stringify(own)}`;
    const near = PRESET_EXPEDITION_TARGETS[PRESET_EXPEDITION_TARGETS.length - 1];
    const on = a1Find(a1Candidates(a2Player({ equipment: [...near.requiredEquipment] }), a2World({ standingPerActor: { player: { [near.externalTerritoryId]: near.minStanding } } }), a1Settings({ expeditionModeEnabled: true })), 'start_expedition');
    if (!on || on.targetId !== near.id || /^site_[A-Z]{2,3}_\d+$/.test(String(on.targetId)) || !on.isValid) return `candidate: ${on ? `${String(on.targetId)} ${String(on.isValid)}` : 'missing'}`;
    const poor = a1Candidates(a2Player({ money: 260 }), a2World(), a1Settings());
    const exp = a1Find(poor, 'start_expedition'); const depot = a1Find(poor, 'start_infrastructure_project');
    return (Boolean(exp) && exp !== undefined && exp.invalidationReason === 'Expeditions are switched off in this match' && Boolean(depot) && depot !== undefined && depot.invalidationReason === 'State infrastructure projects are switched off in this match') || `reasons at $260: ${exp ? String(exp.invalidationReason) : '-'} / ${depot ? String(depot.invalidationReason) : '-'}`;
  });

  check('v99ad_59_no_internal_ids_or_developer_words', 'No candidate, in any fixture, shows an internal id or developer wording in its title or its reason', () => {
    const fixtures: Array<[A1Obj, A1Obj, GameSettingsState]> = [
      [a2Player(), a2World(), a1Settings()],
      [a2Player({ money: 100 }), a2World({ activeDynamicEvent: { id: 'evt_festival_1', title: 'Cultural Festival' } }), a1Settings()],
      [a2Player({ currentRegion: 'NSW', money: 6000 }), a2World({ regionalContracts: { ag_logistics_nsw: { id: 'ag_logistics_nsw', title: 'Agricultural Logistics', status: 'active', assignedActorId: 'player' } }, actorsById: { enemy_ai_2: { id: 'enemy_ai_2', name: 'Morgan' } } }), a1Settings({ regionalContractsEnabled: true, challengeApproachesEnabled: true })]
    ];
    const bad: string[] = [];
    fixtures.forEach(([player, world, settings]) => a1Candidates(player, world, settings).forEach(c => {
      if (/[a-z]+_[a-z]+/.test(c.title)) bad.push(`title: ${c.title}`);
      const reason = String(c.invalidationReason || '');
      if (/[a-z]+_[a-z]+|minimumConfidenceThreshold|engine action|in this build|resolved outcome|undefined|NaN/.test(reason)) bad.push(`reason: ${reason}`);
    }));
    return bad.length === 0 || bad.slice(0, 4).join(' ; ');
  });

  check('v99ad_60_match_goal_is_never_blocked', 'The match goal has no fixed $50,000 target and no blocker; its next step is a short action that is true whatever the score — never "Protect your cash lead"', () => {
    const s = a1Settings(); const obj = resolveCurrentObjective(a2World(), s, a2Player(), null);
    if (obj.sourceType !== 'win_condition' || obj.id !== 'win_money') return `objective ${obj.sourceType} ${obj.id}`;
    if (obj.blockers.length !== 0 || obj.completionState !== 'active') return `blockers ${obj.blockers.join('|')}, state ${obj.completionState}`;
    const step = obj.recommendedNextStep;
    if (!step || step.label !== 'Take a challenge here' || step.actionType !== 'challenge' || !step.navigation || step.navigation.target !== 'challenges' || step.label.length > 30) return `next step: ${JSON.stringify(step)}`;
    const text = JSON.stringify(obj);
    if (/50000|50,000|Protect your cash lead|avoiding risky wagers/.test(text)) return `old text survives: ${text.slice(0, 200)}`;
    const rich = resolveCurrentObjective(a2World(), s, a2Player({ money: 90000 }), null);
    return (rich.sourceType === 'win_condition' && rich.completionState === 'active') || 'holding $90,000 "completed" the match goal';
  });

  check('v99ad_61_next_step_fits_the_position', 'The match goal\'s next step follows the position: a challenge here, travel when nothing here is worth a wager, cash first when broke, nothing to open when out of actions', () => {
    const s = a1Settings(); const w = a2World();
    const step = (actor: A1Obj, world: A1Obj = w, settings: GameSettingsState = s, left: number | null = 3) => v99WinObjectiveNextStep(String(settings.winCondition), actor, world, settings, left);
    const got = [
      step(a2Player()).label, step(a2Player({ completedThisSeason: a2QldNames })).label,
      step(a2Player({ stats: { strength: 1, charisma: 1, luck: 1, intelligence: 1 }, character: { name: 'Explorer' } }), a2World({ weather: 'Off', season: 'Off' })).label,
      step(a2Player({ money: 20 })).label, step(a2Player(), w, s, 0).label, step(a2Player(), w, a1Settings({ winCondition: 'regions' })).label,
      step(a2Player(), w, a1Settings({ challengeApproachesEnabled: true })).actionType
    ];
    const want = ['Take a challenge here', 'Travel to open challenges', 'Travel for better odds', 'Earn cash for a wager', 'No actions left today', 'Claim Queensland — stake $300' /* W4B: the regions goal names its stake (was the generic 'Contest a region', kept where stakes are not how regions are taken — v99ad_x05) */, 'challenge_approach'];
    if (JSON.stringify(got) !== JSON.stringify(want)) return JSON.stringify(got);
    if (step(a2Player(), w, s, 0).target !== null || step(a2Player({ money: 20 })).target !== null || step(a2Player({ completedThisSeason: a2QldNames })).actionType !== 'travel') return 'the step opens the wrong screen';
    const spent = resolveCurrentObjective(w, s, a2Player({ actionsUsedThisTurn: 3 }), null);
    return (spent.recommendedNextStep !== null && spent.recommendedNextStep.label === 'No actions left today' && !spent.recommendedNextStep.navigation) || `out of actions: ${JSON.stringify(spent.recommendedNextStep)}`;
  });

  check('v99ad_62_switched_off_system_never_takes_over_the_goal', 'A leftover expedition or trade depot from a switched-off system does not become the Current Focus; with the system on, or tracked by hand, it does', () => {
    const leftovers = { activeExpeditions: { site_QLD_0: { id: 'site_QLD_0', expeditionTargetId: 'site_QLD_0', status: 'in_transit', actorId: 'player' } }, infrastructureProjects: { infra_QLD_1: { id: 'infra_QLD_1', title: 'TRADE DEPOT in QLD', description: 'Infrastructure project in QLD', regionId: 'QLD', stateCode: 'QLD', requiredDevTier: 1, totalCost: 350, laborTurnsRequired: 3, currentLaborTurnsCompleted: 0, totalInvestedMoney: 350, status: 'under_construction', projectType: 'trade_depot', assignedWorkers: [], providedBonuses: [], maintenanceCostPerTurn: 10, completionTurn: 4 } } };
    const off = resolveCurrentObjective(a2World(leftovers), a1Settings(), a2Player(), null);
    if (off.sourceType !== 'win_condition') return `systems off: the goal is ${off.sourceType} "${off.title}"`;
    const exped = resolveCurrentObjective(a2World(leftovers), a1Settings({ expeditionModeEnabled: true }), a2Player(), null);
    const infra = resolveCurrentObjective(a2World(leftovers), a1Settings({ stateInfrastructureEnabled: true }), a2Player(), null);
    if (exped.sourceType !== 'expedition' || infra.sourceType !== 'infrastructure') return `systems on: ${exped.sourceType} / ${infra.sourceType}`;
    const tracked = resolveCurrentObjective(a2World(leftovers), a1Settings(), a2Player(), { id: 'infra_QLD_1', sourceType: 'infrastructure', sourceId: 'infra_QLD_1', title: 'TRADE DEPOT in QLD' });
    if (tracked.sourceType !== 'infrastructure') return `tracked by hand: ${tracked.sourceType}`;
    const legacy = resolveCurrentObjective(a2World(leftovers), {}, a2Player(), null);
    return legacy.sourceType === 'expedition' || `a context without the settings changed: ${legacy.sourceType}`;
  });

  check('v99ad_63_focus_card_shows_the_score', 'The Current Focus card shows the score line for the match goal and says "Currently blocked." only for a goal that really is blocked', () => {
    const make = (objective: V9CohesionInputs['objective']): V9CohesionInputs => createV9CohesionFixture({ strategy: null, objective, actions: { recommendedId: null, ranked: [] } });
    const goal = { id: 'money', title: 'Goal: Finish with the most money', completed: 0, total: 1, next: 'Take a challenge here', blocked: false };
    const win = resolveV9GameplayCohesion(make({ ...goal, progressText: 'You $1,000 · Rival $1,100 · 28 days left' })).focus;
    if (win.progress !== 'You $1,000 · Rival $1,100 · 28 days left' || win.detail !== null || win.next !== 'Take a challenge here') return `match goal: ${JSON.stringify(win)}`;
    const plain = resolveV9GameplayCohesion(make({ ...goal, title: 'Hold Central Heartland', completed: 1, total: 3 })).focus;
    if (plain.progress !== '1 / 3 requirements complete' || plain.detail !== null) return `an unfinished goal: ${JSON.stringify(plain)}`;
    const blocked = resolveV9GameplayCohesion(make({ ...goal, title: 'Deliver the contract', blocked: true })).focus;
    if (blocked.detail !== 'Currently blocked.') return `a blocked goal: ${JSON.stringify(blocked)}`;
    const a = v9CohesionSignature(make({ ...goal, progressText: 'You $1,000 · Rival $1,100 · 28 days left' }));
    const b = v9CohesionSignature(make({ ...goal, progressText: 'You $1,000 · Rival $1,650 · 28 days left' }));
    const c = v9CohesionSignature(make({ ...goal, blocked: true, progressText: 'You $1,000 · Rival $1,100 · 28 days left' }));
    return (a !== b && a !== c) || 'the view would not refresh when the rival\'s score or the blocked state changes';
  });

  check('v99ad_64_score_line', 'The score line names both sides and the days left, or only the player in Single Player', () => {
    const got = [
      v99WinProgressText({ mine: '$1,000', rival: '$1,100', rivalName: 'Scientist AI', daysLeft: 28 }),
      v99WinProgressText({ mine: '$1,724', rival: null, rivalName: null, daysLeft: 27 }),
      v99WinProgressText({ mine: '3', rival: '2', rivalName: null, daysLeft: 1 }),
      v99WinProgressText({ mine: '$9', rival: '$8', rivalName: 'Rival team', daysLeft: 0 }),
      v99WinProgressText({ mine: '$9', rival: null, rivalName: null, daysLeft: null }),
      v99WinProgressText({ mine: '$2,500', rival: '$2,300', rivalName: 'Rival team', daysLeft: 28, mineName: 'Your team' }),
      v99WinProgressText({ mine: '$5', rival: null, rivalName: null, daysLeft: null, mineName: null })
    ];
    const want = ['You $1,000 · Scientist AI $1,100 · 28 days left', 'You $1,724 · 27 days left', 'You 3 · Rival 2 · 1 day left', 'You $9 · Rival team $8 · last day', 'You $9', 'Your team $2,500 · Rival team $2,300 · 28 days left', 'You $5'];
    return JSON.stringify(got) === JSON.stringify(want) || JSON.stringify(got);
  });

  check('v99ad_65_low_liquidity_is_not_the_starting_cash', '"Low liquidity" is not raised at any character\'s starting cash; it is raised below half of it (or below one emergency loan), with a button only when there is something to sell', () => {
    const s = a1Settings(); const w = a2World();
    const at = (money: number, startingMoney: number, inventory: string[] = []) => classifyPlayerAttentionState(w, s, a2Player({ money, inventory, character: { name: 'Tourist', startingMoney } }), null);
    const starts = [1000, 1200, 1500].filter(m => at(m, m).state !== 'good');
    if (starts.length) return `raised at the starting cash: ${starts.join(', ')}`;
    if (v99LowLiquidityFloor({ character: { startingMoney: 1000 } }) !== 500 || v99LowLiquidityFloor({ character: { startingMoney: 1500 } }) !== 750 || v99LowLiquidityFloor({}) !== LOAN_AMOUNT) return 'the floor moved';
    const low = at(400, 1000); const lowGoods = at(400, 1000, ['Coral']);
    if (low.label !== 'Low liquidity' || low.state !== 'needs_attention' || low.navigation) return `at $400 with nothing to sell: ${JSON.stringify(low)}`;
    if (!lowGoods.navigation || lowGoods.navigation.target !== 'market') return `at $400 with goods: ${JSON.stringify(lowGoods)}`;
    return (at(499, 1000).state === 'needs_attention' && at(500, 1000).state === 'good' && at(700, 1500).state === 'needs_attention' && !v99HasSellableGoods({ inventory: ['navigator_toolkit'] })) || 'the boundary is wrong';
  });

  check('v99ad_66_pressure_point_is_relative', 'A rival is a "pressure point" only when in recovery or short of cash compared with the viewer: none on day 1 (rival $1,100, player $1,000), one when the rival has $400 against $2,000', () => {
    const windows = (playerMoney: number, rivalMoney: number, inRecovery = false, fog = false) => {
      const base = createSWRFixtureInputs();
      const inputs = createSWRFixtureInputs({ fogOfWar: fog, actors: base.actors.map(a => (a.isHuman ? { ...a, money: playerMoney } : { ...a, money: rivalMoney, inRecovery })) });
      return updateStrategicWindows(createEmptyWorldReactionState(), inputs, []).windows.filter(x => x.type === 'rival_vulnerability').length;
    };
    const got = [windows(1000, 1100), windows(1000, 1400), windows(2000, 400), windows(2000, 1300), windows(1000, 1100, true), windows(9000, 1600), windows(2000, 400, false, true)];
    if (JSON.stringify(got) !== JSON.stringify([0, 0, 1, 0, 1, 0, 0])) return JSON.stringify(got);
    const single = v99VisibleWorldActors([{ id: 'player', kind: 'human' }, { id: 'ai', kind: 'ai' }], 'single').map(a => a.id).join();
    const rivalMatch = v99VisibleWorldActors([{ id: 'player', kind: 'human' }, { id: 'ai', kind: 'ai' }], 'ai').length;
    return (single === 'player' && rivalMatch === 2) || `Single Player still shows the dormant rival: ${single} / ${rivalMatch}`;
  });

  check('v99ad_67_opportunity_names_the_rival', 'A card about another actor shows the actor\'s name, never its id ("enemy_ai_2" was printed as "enemy ai 2"), and opens diplomacy when that is on', () => {
    const profile = buildMatchContentProfile({ seed: 5, totalDays: 30 });
    const st = createMatchContentState(profile, 5, 1);
    const ctx = (names: Record<string, string> | null, diplomacy: boolean, subject: string): ContentContext => {
      const c = contentNeutralContext(5, 10);
      c.windows = [{ id: `win_vuln_${subject}`, type: 'rival_vulnerability', subject, expiresTurn: 14, reason: 'short on cash' }];
      c.diplomacy = { ...c.diplomacy, enabled: diplomacy };
      return v99WithActorNames(c, names);
    };
    const card = (names: Record<string, string> | null, diplomacy: boolean, subject: string) => deriveContentOpportunities(ctx(names, diplomacy, subject), st, 10).find(o => o.id === `opp_w_win_vuln_${subject}`);
    const named = card({ enemy_ai_2: 'Morgan', ai: 'Scientist AI' }, true, 'enemy_ai_2');
    const unnamed = card(null, false, 'enemy_ai_2');
    const legacy = card(null, false, 'ai');
    if (!named || named.title !== 'Pressure point: Morgan' || named.nav !== 'diplomacy') return `named: ${JSON.stringify(named)}`;
    if (!unnamed || unnamed.title !== 'Pressure point: A rival' || unnamed.nav !== 'map') return `unnamed: ${JSON.stringify(unnamed)}`;
    return (legacy !== undefined && legacy.title === `Pressure point: ${contentNeutralContext(5, 10).rival.name}` && ![named, unnamed, legacy].some(o => /_|enemy ai/.test(o.title))) || `legacy subject: ${JSON.stringify(legacy)}`;
  });

  check('v99ad_68_double_or_nothing_only_when_on', '"Double or Nothing available!" is announced only when the rule is on and the win is $100 or more', () => {
    const got = [v99ShouldAnnounceDoubleOrNothing(a1Settings(), 540), v99ShouldAnnounceDoubleOrNothing(a1Settings({ doubleOrNothingEnabled: true }), 540), v99ShouldAnnounceDoubleOrNothing(a1Settings({ doubleOrNothingEnabled: true }), 99), v99ShouldAnnounceDoubleOrNothing(null, 540), v99ShouldAnnounceDoubleOrNothing({}, 540)];
    return JSON.stringify(got) === JSON.stringify([false, true, false, false, false]) || JSON.stringify(got);
  });

  check('v99ad_69_first_match_teaches_only_what_exists', 'In the guided first match a tool that is switched off gets no chip and is not "next"; one line lists what is switched off; without the argument the view is the old one', () => {
    const availability = v99FirstRunAvailability(a1Settings());
    if (availability.shop !== false || availability.sabotage !== false || availability.diplomacy !== false || v99FirstRunConceptAvailable('loans', availability) !== true || v99FirstRunConceptAvailable('trade', availability) !== true) return `default availability: ${JSON.stringify(availability)}`;
    const allOn = v99FirstRunAvailability(a1Settings({ equipmentShopEnabled: true, sabotageEnabled: true, negotiationMode: true }));
    if (FIRST_RUN_UNLOCK_ORDER.some(c => !v99FirstRunConceptAvailable(c, allOn))) return 'with everything on a tool is still treated as switched off';
    let st = createFirstRunState();
    (['trade', 'crafting', 'shop', 'loans'] as FirstRunConcept[]).forEach((concept, k) => { st = applyFirstRunPatch(st, { kind: 'unlock', concept, day: 2 + k }) as FirstRunState; });
    const signals: FirstRunSignals = { day: 5, money: 1200, inventoryCount: 0, challengesWon: 1, rivalAhead: true, diplomacyOffer: false, inShopRegion: true };
    const view = buildFirstRunView(st, signals, availability); const old = buildFirstRunView(st, signals);
    const chips = view.unlocked.map(u => u.label).join(',');
    if (chips !== 'Travel,Challenges,Sell,Trade,Crafting,Loans' || view.nextLabel !== 'Teams') return `chips ${chips}, next ${String(view.nextLabel)}`;
    if (view.note !== 'Also in the game, switched off for now: Shop (Settings turns it on).' || !view.latest || view.latest.label !== 'Loans') return `note "${String(view.note)}", latest ${view.latest ? view.latest.label : 'none'}`;
    if (old.unlocked.length !== 7 || old.nextLabel !== 'Sabotage' || old.note !== null) return `without the argument: ${old.unlocked.length} chips, next ${String(old.nextLabel)}, note ${String(old.note)}`;
    const shopOnly = buildFirstRunView(applyFirstRunPatch(applyFirstRunPatch(applyFirstRunPatch(createFirstRunState(), { kind: 'unlock', concept: 'trade', day: 2 }), { kind: 'unlock', concept: 'crafting', day: 3 }), { kind: 'unlock', concept: 'shop', day: 4 }) as FirstRunState, { ...signals, day: 4 }, availability);
    return (shopOnly.latest !== null && shopOnly.latest.label === 'Crafting' && !shopOnly.unlocked.some(u => u.isNew)) || 'a switched-off tool is shown as the new one';
  });

  check('v99ad_70_first_match_texts', 'The tutorial does not print a label twice ("Trade: Trade: …") and its closing line names only the tools the match has', () => {
    const doubled = FIRST_RUN_ALL_CONCEPTS.filter(c => v99StripLeadingLabel(FIRST_RUN_LABELS[c], FIRST_RUN_EXPLANATIONS[c]).startsWith(`${FIRST_RUN_LABELS[c]}: `));
    if (doubled.length) return `still doubled: ${doubled.join(', ')}`;
    if (v99StripLeadingLabel('Trade', 'Trade: buy resources where they are cheap.') !== 'Buy resources where they are cheap.' || v99StripLeadingLabel('Sabotage', FIRST_RUN_EXPLANATIONS.sabotage) !== FIRST_RUN_EXPLANATIONS.sabotage) return 'the label is not stripped cleanly';
    const st = applyFirstRunPatch(createFirstRunState(), { kind: 'unlock', concept: 'trade', day: 2 }) as FirstRunState;
    const latest = buildFirstRunView(st, { day: 2, money: 1000, inventoryCount: 1, challengesWon: 0, rivalAhead: false, diplomacyOffer: false, inShopRegion: false }).latest;
    if (!latest || latest.label !== 'Trade' || latest.text.startsWith('Trade:')) return `latest: ${JSON.stringify(latest)}`;
    const off = v99FirstRunFinishText(v99FirstRunAvailability(a1Settings())); const on = v99FirstRunFinishText(null);
    return (on === 'Every tool is on screen now and the match carries on.' && /^Every tool this match has is on screen now/.test(off) && /Shop, Sabotage, AI diplomacy are switched off/.test(off)) || `finish: ${off} | ${on}`;
  });

  check('v99ad_71_first_match_recommends_a_challenge', 'In the guided first match the recommended action is a challenge in the starting region (it used to be "Relocate to QLD"), and the first-run filter keeps it', () => {
    const s = a1Settings(); const player = a2Player({ currentRegion: FIRST_RUN_START_REGION });
    const { set } = a2Ranked(player, a2World(), s);
    const filtered = filterActionSetForFirstRun(set, createFirstRunState());
    if (!filtered.recommended || filtered.recommended.actionType !== 'challenge' || !filtered.recommended.legal) return `first-run recommendation: ${filtered.recommended ? `${filtered.recommended.actionType} ${filtered.recommended.label}` : 'none'}`;
    if (filtered.ranked.some(c => c.actionType === 'work' || /loan|infrastructure|expedition|equipment/.test(c.actionType))) return `the first run shows: ${filtered.ranked.map(c => c.actionType).join(', ')}`;
    return classifyFirstRunAction('challenge') === 'challenge' && isFirstRunActionVisible(createFirstRunState(), 'challenge') || 'a challenge is hidden in the first run';
  });

  check('v99ad_72_out_of_actions_means_end_turn', 'With no actions left the recommended action is End Turn (it used to be the goal\'s next step, which cannot be done without actions); a free sale still comes first', () => {
    const s = a1Settings();
    const spent = a2Cohesion(a2Player({ actionsUsedThisTurn: 3 }), a2World(), s, 0);
    if (!spent.recommended || spent.recommended.label !== 'End Turn' || spent.recommended.doLabel !== 'End Turn' || spent.recommended.candidateId !== 'end_turn') return `out of actions: ${spent.recommended ? `${spent.recommended.label} [${String(spent.recommended.doLabel)}]` : 'none'}`;
    const goods = a2Cohesion(a2Player({ actionsUsedThisTurn: 3, inventory: ['Coral'] }), a2World(), s, 0);
    if (!goods.recommended || !goods.recommended.label.startsWith('Sell Coral')) return `out of actions with goods: ${goods.recommended ? goods.recommended.label : 'none'}`;
    const end = createV9Candidate('end_turn', 'End Turn', { actionType: 'end_turn', execution: { kind: 'end_turn' }, reasons: ['no Action Points left'] });
    const rivalTurn = v9ResolveRecommendation(createV9CohesionFixture({ isHumanTurn: false, strategy: null, objective: null, actions: { recommendedId: 'end_turn', ranked: [end] } }));
    return rivalTurn.recommended === null || 'End Turn is recommended during the rival\'s turn';
  });

  check('v99ad_73_candidates_refresh_when_a_switch_changes', 'The play screen\'s candidate cache key changes when a system is switched on or off, when the match rules change and when a challenge is won', () => {
    const base = v99AdviceSettingsKey(a1Settings(), a2Player());
    const changed = [
      v99AdviceSettingsKey(a1Settings({ challengeApproachesEnabled: true }), a2Player()), v99AdviceSettingsKey(a1Settings({ equipmentShopEnabled: true }), a2Player()),
      v99AdviceSettingsKey(a1Settings({ stateInfrastructureEnabled: true }), a2Player()), v99AdviceSettingsKey(a1Settings({ winCondition: 'regions' }), a2Player()),
      v99AdviceSettingsKey(a1Settings({ totalDays: 45 }), a2Player()), v99AdviceSettingsKey(a1Settings(), a2Player({ completedThisSeason: ['Feed kangaroos'] }))
    ];
    if (changed.some(k => k === base) || new Set(changed).size !== changed.length) return 'a change left the key as it was';
    return (v99AdviceSettingsKey(a1Settings(), a2Player()) === base && typeof v99AdviceSettingsKey(null, null) === 'string') || 'the key is not stable';
  });

  check('v99ad_74_do_it_takes_the_challenge_by_hand', 'The player\'s "Do It" hands a challenge to the Challenges dialog\'s own handlers with the card\'s wager; without those handlers the canonical engine is used', () => {
    const calls: string[] = [];
    const hands: V99HumanDoItHandlers = {
      travel: region => { calls.push(`travel ${region}`); }, sell: (resource, listPrice) => { calls.push(`sell ${resource} ${listPrice}`); }, buy: resource => { calls.push(`buy ${resource}`); return true; },
      buyEquipment: itemId => { calls.push(`equip ${itemId}`); }, travelCost: () => 220,
      challenge: (challenge, wager) => { calls.push(`challenge ${challenge.name} ${challenge.type} ${challenge.difficulty} ${challenge.reward} ${wager}`); },
      challengeApproach: (challengeId, approachId, wager) => { calls.push(`approach ${challengeId} ${approachId} ${wager}`); }
    };
    const s = a1Settings();
    const classic = a2Challenges(a1Candidates(a2Player(), a2World(), s)).find(c => a1Obj(c.parameters).challengeName === 'Surf at Gold Coast');
    const approach = a1Candidates(a2Player(), a2World(), a1Settings({ challengeApproachesEnabled: true })).find(c => c.actionType === 'challenge_approach');
    if (!classic || !approach) return 'fixture: candidates missing';
    const ran = [v99RunHumanDoIt(v99HumanDoItRoute(classic.actionType), hands, classic), v99RunHumanDoIt(v99HumanDoItRoute(approach.actionType), hands, approach), v99RunHumanDoIt('travel', hands, { targetId: 'NSW' }), v99RunHumanDoIt('sell', hands, { parameters: { item: 'Coral', listPrice: 150 } })];
    const ap = a1Obj(approach.parameters);
    const want = ['challenge Surf at Gold Coast physical 1 1.8 250', `approach ${String(ap.challengeId)} ${String(ap.approachId)} ${String(ap.wager)}`, 'travel NSW', 'sell Coral 150'];
    if (ran.some(x => !x) || JSON.stringify(calls) !== JSON.stringify(want)) return `${JSON.stringify(ran)} ${JSON.stringify(calls)}`;
    const bare: V99HumanDoItHandlers = { travel: () => undefined, sell: () => undefined, buy: () => false, buyEquipment: () => undefined, travelCost: () => 0 };
    const fallbacks = [v99RunHumanDoIt('challenge', bare, classic), v99RunHumanDoIt('challenge_approach', bare, approach), v99RunHumanDoIt('challenge', hands, { parameters: { wager: 100 } }), v99RunHumanDoIt('canonical', hands, classic)];
    return fallbacks.every(x => x === false) || `should fall back to the engine: ${JSON.stringify(fallbacks)}`;
  });

  check('v99ad_75_following_the_advice_takes_challenges', 'A player who only follows the top recommendation for six days takes challenges and travels to new ones — and no recommended action fails (in V9.8: wages, two trade depots, $550)', () => {
    const s = a1Settings();
    let player = a2Player(); let world = a2World({ challengeCompletions: [] });
    const taken: string[] = []; const failures: string[] = [];
    for (let day = 1; day <= 6; day++) {
      world = { ...world, day, turnCounter: day };
      player = { ...player, actionsUsedThisTurn: 0 };
      for (let action = 0; action < 6; action++) {
        const left = getRemainingActionPoints(player, s);
        const { set } = a2Ranked(player, world, s, left);
        const top = set.ranked.find(c => c.legal && c.execution !== null && c.execution.kind === 'copilot_candidate');
        if (!top || !top.execution || top.execution.kind !== 'copilot_candidate') break;
        const cand: CoPilotActionCandidate = top.execution.candidate;
        const r = a1Run(player, world, s, cand);
        if (!r.executionResult.success) { failures.push(`${cand.title}: ${String(r.executionResult.error)}`); break; }
        taken.push(cand.actionType);
        player = a1Obj(r.updatedPlayer);
        world = { ...world, ...v99ProjectExecutorStateOntoMatchState(world, a1Obj(r.updatedState), { teamMode: false }) };
      }
    }
    const challenges = taken.filter(t => t === 'challenge').length;
    if (failures.length) return failures.slice(0, 3).join(' | ');
    if (challenges < 8) return `only ${challenges} challenges in six days: ${taken.join(',')}`;
    if (taken.some(t => /infrastructure|expedition|loan|equipment/.test(t))) return `followed the advice into: ${taken.join(',')}`;
    return taken.includes('travel') || `never travelled to new challenges: ${taken.join(',')}`;
  });

  const a2Tour = (stamps: string[], over?: A1Obj): A1Obj => a2World({ selectedMode: 'grand_tour', grandTourState: { progressByActorId: { player: { stamps, finalUnlocked: false, finalCompleted: false }, ai: { stamps: ['NSW', 'VIC'], finalUnlocked: false, finalCompleted: false } }, winnerActorId: null, finalChallengeRegion: 'ACT', requiredRegions: Object.keys(REGIONS) }, ...(over || {}) });

  check('v99ad_76_grand_tour_goal_is_the_race', 'In Grand Tour the goal is the passport race (it showed "Finish with the most money"): stamp progress, and a next step that follows the race', () => {
    const s = a1Settings(); const all = Object.keys(REGIONS);
    if (v99GrandTourView(a2World(), 'player') !== null) return 'another mode is read as a Grand Tour';
    const view = v99GrandTourView(a2Tour(['QLD']), 'player');
    if (!view || view.stamps.join() !== 'QLD' || view.missing.length !== all.length - 1 || view.finalUnlocked || view.finalRegion !== 'ACT') return `view: ${JSON.stringify(view)}`;
    const obj = resolveCurrentObjective(a2Tour(['QLD']), s, a2Player(), null);
    if (obj.sourceType !== 'win_condition' || !/passport stamp/.test(obj.title) || obj.progress.completed !== 1 || obj.progress.total !== all.length + 1 || obj.blockers.length !== 0) return `objective: ${obj.title} ${JSON.stringify(obj.progress)} ${obj.blockers.join('|')}`;
    const label = (stamps: string[], region: string, left: number | null = 3) => v99WinObjectiveNextStep('money', a2Player({ currentRegion: region }), a2Tour(stamps), s, left);
    const got = [label(['QLD'], 'QLD').label, label(['QLD'], 'NSW').label, label(all, 'QLD').label, label(all, 'ACT').label, label(['QLD'], 'QLD', 0).label];
    const want = ['Travel to a missing stamp', 'Win a challenge for this stamp', 'Travel to ACT for the finale', 'Take the finale here', 'No actions left today'];
    if (JSON.stringify(got) !== JSON.stringify(want)) return JSON.stringify(got);
    if (label(['QLD'], 'QLD').actionType !== 'travel' || label(['QLD'], 'NSW').actionType !== 'challenge' || label(all, 'ACT').target !== 'challenges') return 'the step opens the wrong screen';
    const done = v99GrandTourGoalRegions({ stamps: all, required: all, missing: [], finalRegion: 'ACT', finalUnlocked: true, finalCompleted: true });
    return (done.length === 0 && v99GrandTourGoalRegions(view).length === all.length - 1 && v99GrandTourGoalRegions(null).length === 0) || 'the goal regions are wrong';
  });

  check('v99ad_77_grand_tour_advice_follows_the_stamps', 'In Grand Tour the advice wins the stamp where it stands, then travels to the cheapest missing stamp (an island included) instead of staying for more cash', () => {
    const s = a1Settings(); const all = Object.keys(REGIONS);
    const fresh = a2Cohesion(a2Player(), a2Tour([]), s);
    if (!fresh.recommended || !fresh.recommended.label.startsWith('Take ')) return `no stamp yet: ${fresh.recommended ? fresh.recommended.label : 'none'}`;
    const stamped = a2Cohesion(a2Player({ completedThisSeason: ['Surf at Gold Coast'] }), a2Tour(['QLD']), s);
    if (!stamped.recommended || !/^Relocate to (NSW|NT)$/.test(stamped.recommended.label) || !/you already hold the Queensland stamp — 7 to go/.test(stamped.recommended.why)) return `stamp held: ${stamped.recommended ? `${stamped.recommended.label} — ${stamped.recommended.why}` : 'none'}`;
    const island = a1Find(a1Candidates(a2Player({ currentRegion: 'VIC', money: 5000 }), a2Tour(all.filter(c => c !== 'TAS')), s), 'travel');
    if (!island || island.targetId !== 'TAS' || !island.isValid || island.utilityScore !== 84) return `only the island is missing: ${island ? `${String(island.targetId)} ${String(island.isValid)} ${island.utilityScore}` : 'no trip'}`;
    const finale = a1Find(a1Candidates(a2Player({ currentRegion: 'VIC', money: 5000 }), a2Tour(all), s), 'travel');
    if (!finale || finale.targetId !== 'ACT' || !/the finale is in/.test(String(finale.adviceReason))) return `every stamp held: ${finale ? `${String(finale.targetId)} ${String(finale.adviceReason)}` : 'no trip'}`;
    const other = a1Find(a1Candidates(a2Player({ completedThisSeason: ['Surf at Gold Coast'] }), a2World(), s), 'travel');
    return (other !== undefined && other.utilityScore === 72 && other.adviceReason === undefined) || 'outside Grand Tour the trip changed';
  });

  check('v99ad_78_grand_tour_finale_is_offered', 'With every stamp held, in the finale\'s region, the play screen recommends the finale itself (at any favourable odds); the engine path, which cannot stamp it, does not offer it', () => {
    const s = a1Settings(); const all = Object.keys(REGIONS);
    const tour = v99GrandTourView(a2Tour(all), 'player');
    const offer = v99GrandTourFinaleOffer(tour, 'ACT');
    if (!offer || offer.name !== GRAND_TOUR_FINAL_CHALLENGE.name || offer.type !== 'finale' || v99GrandTourFinaleOffer(tour, 'NSW') !== null || v99GrandTourFinaleOffer(v99GrandTourView(a2Tour(['QLD']), 'player'), 'ACT') !== null) return `offer: ${JSON.stringify(offer)}`;
    const player = a2Player({ currentRegion: 'ACT', money: 4000 });
    const hands: V99HumanDoItHandlers = { travel: () => undefined, sell: () => undefined, buy: () => false, buyEquipment: () => undefined, travelCost: () => 220, challenge: () => undefined, challengeChance: c => (c.type === 'finale' ? 0.4 : 0.8) };
    const screen = generateCoPilotPlayerActionCandidates({ ...a1Context(player, a2Tour(all), s), humanRules: { current: hands } }).candidates;
    const finale = screen.find(c => a1Obj(c.parameters).challengeName === GRAND_TOUR_FINAL_CHALLENGE.name);
    if (!finale || !finale.isValid || !finale.title.startsWith('Take the finale: ') || finale.utilityScore !== 95 || !/^the finale decides the race: 40% to win it/.test(String(finale.adviceReason))) return `play screen: ${finale ? `${finale.title} / ${String(finale.isValid)} ${String(finale.invalidationReason)} / ${String(finale.adviceReason)}` : 'not offered'}`;
    if (a2Challenges(screen).length !== 3) return `expected the finale and two regional challenges, got ${a2Challenges(screen).length}`;
    const ranked = rankContextualRecommendations(screen, resolveCurrentObjective(a2Tour(all), s, player, null), { apRemaining: 3, cash: 4000, limit: 12, settings: s, actor: player, state: a2Tour(all) });
    if (!ranked[0] || ranked[0].title !== finale.title) return `the finale is not the top recommendation: ${ranked[0] ? ranked[0].title : 'none'}`;
    const engine = a1Candidates(player, a2Tour(all), s);
    if (engine.some(c => a1Obj(c.parameters).challengeName === GRAND_TOUR_FINAL_CHALLENGE.name)) return 'the engine path offers a finale it cannot complete';
    const withApproaches = generateCoPilotPlayerActionCandidates({ ...a1Context(player, a2Tour(all), a1Settings({ challengeApproachesEnabled: true })), humanRules: { current: hands } }).candidates;
    return (a2Challenges(withApproaches).length === 1 && withApproaches.some(c => c.actionType === 'challenge_approach')) || 'with approaches on: the finale plus the approach candidates were expected';
  });

  check('v99ad_79_a_wager_is_never_shown_as_a_sure_result', 'A challenge card shows its odds and stakes; its average is never shown as "Expected +$…", as "what changed", or as a fix for tight cash', () => {
    const s = a1Settings();
    const { set } = a2Ranked(a2Player(), a2World(), s);
    const top = set.ranked.find(c => c.actionType === 'challenge');
    if (!top || !/^\d+% to win \$[\d,]+; a loss costs the \$[\d,]+ wager$/.test(String(top.benefit)) || top.reasons.some(r => /^expected \+/.test(r)) || !top.reasons.some(r => /^on average \+\$/.test(r))) return `card: benefit "${top ? String(top.benefit) : ''}", reasons ${top ? top.reasons.join(' | ') : 'none'}`;
    const cand = a2Challenges(a1Candidates(a2Player(), a2World(), s))[0];
    const taught = summarizeActionImpact(cand);
    if (!/% to win/.test(taught.whatChanged) || /Cash ↑/.test(taught.whatChanged)) return `teaching card: ${taught.whatChanged}`;
    const tight: PlayerAttentionSnapshot = { state: 'needs_attention', label: 'Low liquidity', detail: 'Cash reserve is $400.' };
    const work = a1Find(a1Candidates(a2Player(), a2World(), s), 'work');
    if (contextualCandidateAddressesAttention(cand, tight) || !contextualCandidateAddressesAttention(work, tight)) return 'a wager is presented as a fix for tight cash (or wages are not)';
    const sale = a1Find(a1Candidates(a2Player({ inventory: ['Coral'] }), a2World(), s), 'sell');
    if (!sale || !/^Cash ↑ \$/.test(summarizeActionImpact(sale).whatChanged)) return 'a sale lost its "Cash ↑" line';
    const approach = a1Candidates(a2Player(), a2World(), a1Settings({ challengeApproachesEnabled: true })).find(c => c.actionType === 'challenge_approach');
    return (approach !== undefined && /^\d+% to win \$[\d,]+$/.test(String(approach.adviceReason))) || `approach card reason: ${approach ? String(approach.adviceReason) : 'missing'}`;
  });

  // ---- Package A2, review follow-up ---------------------------------------------------------------------------------

  check('v99ad_80_travel_from_an_island_goes_to_a_region', 'From Tasmania (no neighbours) the trip goes to a real region — it used to be "Melbourne", a place that is no region — and a destination that is no region is never legal', () => {
    const s = a1Settings(); const all = Object.keys(REGIONS);
    const fromTas = v99TravelDestinationsFrom('TAS');
    if (fromTas.length !== all.length - 1 || fromTas.includes('TAS') || fromTas.some(code => !REGIONS[code])) return `from TAS: ${fromTas.join()}`;
    if (v99TravelDestinationsFrom('NSW').join() !== 'QLD,VIC,SA,ACT' || v99TravelDestinationsFrom('Sydney').length !== 0 || v99TravelDestinationsFrom('AAT').length !== all.length) return `neighbours: ${v99TravelDestinationsFrom('NSW').join()} / ${v99TravelDestinationsFrom('Sydney').join()} / ${v99TravelDestinationsFrom('AAT').join()}`;
    if (v99NotADestinationBlocker('Melbourne') === null || v99NotADestinationBlocker(undefined) === null || v99NotADestinationBlocker('VIC') !== null) return 'the destination check is wrong';
    const tasNames = a1List(a1Obj(REGIONS.TAS).challenges).map(c => String(a1Obj(c).name));
    const everyName = all.reduce<string[]>((names, code) => [...names, ...a1List(a1Obj(REGIONS[code]).challenges).map(c => String(a1Obj(c).name))], []);
    const positions: Array<[string, A1Obj]> = [['fresh', a2Player({ currentRegion: 'TAS' })], ['finished here', a2Player({ currentRegion: 'TAS', completedThisSeason: tasNames })], ['finished everywhere', a2Player({ currentRegion: 'TAS', completedThisSeason: everyName })]];
    for (const [label, player] of positions) {
      const trip = a1Find(a1Candidates(player, a2World(), s), 'travel');
      if (!trip || !REGIONS[String(trip.targetId)] || trip.targetId === 'TAS' || trip.title !== `Relocate to ${String(trip.targetId)}` || !trip.isValid) return `${label}: ${trip ? `${trip.title} ${String(trip.isValid)} ${String(trip.invalidationReason)}` : 'missing'}`;
      if (label === 'finished here' && (trip.utilityScore !== 84 || !/^no challenge is left for you in Tasmania — \d+ are open in /.test(String(trip.adviceReason)))) return `finished here: ${trip.utilityScore} ${String(trip.adviceReason)}`;
      const r = a1Run(player, a2World(), s, trip);
      const after = a1Obj(r.updatedPlayer);
      if (!r.executionResult.success || after.currentRegion !== trip.targetId || after.money !== 1000 - trip.costEstimate) return `${label}: the trip ended in ${String(after.currentRegion)} with $${String(after.money)} (${String(r.executionResult.error)})`;
    }
    const noOpen = v99PlanTravel({ actor: a2Player({ currentRegion: 'TAS', completedThisSeason: everyName }), world: a2World(), settings: s, from: 'TAS', neighbours: ['VIC', 'NSW'], fare: to => (to === 'NSW' ? 300 : 400), fallback: 'Melbourne', worthHere: 0 });
    if (noOpen.target !== 'NSW' || noOpen.reason !== null) return `nothing open anywhere: ${JSON.stringify(noOpen)}`;
    const mainland = a1Find(a1Candidates(a2Player(), a2World(), s), 'travel');
    return (mainland !== undefined && ['NSW', 'NT'].includes(String(mainland.targetId)) && mainland.isValid) || `the mainland trip changed: ${mainland ? String(mainland.targetId) : 'missing'}`;
  });

  check('v99ad_81_engine_win_earns_the_grand_tour_stamp', 'Grand Tour: a challenge the Co-Pilot wins earns the region\'s passport stamp (it used up the challenge and earned none); a loss, and a win in any other mode, change nothing', () => {
    const s = a1Settings();
    const stampsOf = (state: unknown, who = 'player'): string[] => a1List(a1Obj(a1Obj(a1Obj(a1Obj(state).grandTourState).progressByActorId)[who]).stamps).map(String);
    const apply = (started: A1Obj, draw: number): A1Obj => { const working: A1Obj = {}; const ok = v99ApplyCanonicalChallenge(a2Player(), { challengeName: 'Surf at Gold Coast', wager: 250 }, working, started, s, () => draw); return ok ? working : { failed: true }; };
    const won = apply(a2Tour(['NSW']), 0);
    if (stampsOf(won).join() !== 'NSW,QLD' || stampsOf(won, 'ai').join() !== 'NSW,VIC' || a1Obj(won.grandTourState).winnerActorId !== null) return `win: ${JSON.stringify(won.grandTourState)}`;
    const lost = apply(a2Tour(['NSW']), 0.999);
    if (lost.failed || 'grandTourState' in lost) return `a loss touched the race: ${JSON.stringify(lost)}`;
    const elsewhere = apply(a2World({ grandTourState: a1Obj(a2Tour(['NSW'])).grandTourState }), 0);
    if (elsewhere.failed || 'grandTourState' in elsewhere) return 'a win outside Grand Tour touched the race';
    // The approach roll of the engine calls the same helper; the finale is never completed by a region's own challenge.
    const working: A1Obj = { selectedMode: 'grand_tour' };
    v99StampGrandTourWin(working, a2Tour(Object.keys(REGIONS).filter(code => code !== 'ACT')), a2Player({ currentRegion: 'ACT' }), 'Tour Parliament House');
    const mine = a1Obj(a1Obj(a1Obj(working.grandTourState).progressByActorId).player);
    if (stampsOf(working).length !== Object.keys(REGIONS).length || mine.finalUnlocked !== true || mine.finalCompleted !== false || a1Obj(working.grandTourState).winnerActorId !== null) return `last stamp: ${JSON.stringify(working.grandTourState)}`;
    // Through the executor, classic and with approaches on: the stamp follows the outcome, and the commit carries it into the match.
    const problems: string[] = []; let wins = 0;
    [s, a1Settings({ challengeApproachesEnabled: true })].forEach((settings, mode) => {
      for (let k = 0; k < 6; k++) {
        const player = a2Player(); const world = a2Tour([], { turnCounter: 1 + k, challengeCompletions: [] });
        const c = (mode === 0 ? a2Challenges(a1Candidates(player, world, settings)) : a1Candidates(player, world, settings).filter(x => x.actionType === 'challenge_approach')).find(x => x.isValid);
        if (!c) { problems.push(`fixture: no legal candidate (mode ${mode})`); return; }
        const r = a1Run(player, world, settings, c);
        if (!r.executionResult.success) { problems.push(String(r.executionResult.error)); continue; }
        const wonIt = a1List(a1Obj(r.updatedPlayer).completedThisSeason).length === 1;
        if (wonIt) wins += 1;
        const got = stampsOf(r.updatedState).join();
        if (got !== (wonIt ? 'QLD' : '')) problems.push(`mode ${mode}, ${wonIt ? 'win' : 'loss'}: stamps "${got}"`);
        const carried = v99ProjectExecutorStateOntoMatchState(world, a1Obj(r.updatedState), { teamMode: false });
        if (('grandTourState' in carried) !== wonIt) problems.push(`mode ${mode}: the commit ${wonIt ? 'drops' : 'invents'} the race state`);
      }
    });
    if (wins === 0) problems.push('fixture: no win in twelve rolls');
    return problems.length === 0 || problems.slice(0, 3).join(' | ');
  });

  check('v99ad_82_approach_card_quotes_what_the_roll_pays', 'With challenge approaches on the card\'s win amount is the roll\'s own payout (a Tourist\'s +20% included; it quoted the bare wager × multiplier), and a win pays exactly that', () => {
    const s = a1Settings({ challengeApproachesEnabled: true });
    const quoteOf = (c: CoPilotActionCandidate, characterName = 'Tourist', consecutiveWins = 0): { quoted: number; bare: number; roll: number; fee: number } | null => {
      const p = a1Obj(c.parameters); const def = getChallengeDefinition(String(p.challengeId));
      const approach = def ? def.approaches.find(a => a.id === p.approachId) : undefined;
      const m = /^(\d+)% to win \$([\d,]+)/.exec(String(c.expectedOutcome)); // W4A (f1-05): amounts carry thousands separators
      if (!def || !approach || !m) return null;
      return { quoted: Number(m[2].replace(/,/g, '')), bare: Math.floor(Number(p.wager) * approach.rewardMultiplier), fee: approach.upfrontCost, roll: computeChallengeRewardCore({ wager: Number(p.wager), rewardMultiplier: approach.rewardMultiplier, characterName, consecutiveWins, masteryCount: 1 }).reward };
    };
    const tourist = a1Candidates(a2Player(), a2World(), s).filter(c => c.actionType === 'challenge_approach');
    if (tourist.length === 0) return 'fixture: no approach candidate';
    for (const c of tourist) {
      const q = quoteOf(c);
      if (!q || q.quoted !== q.roll || q.quoted !== Math.floor(q.bare * 1.2) || String(c.adviceReason) !== String(c.expectedOutcome).split(';')[0]) return `Tourist: ${JSON.stringify(q)} / ${String(c.adviceReason)} / ${String(c.expectedOutcome)}`;
    }
    const explorer = a1Candidates(a2Player({ character: { name: 'Explorer', startingMoney: 1000 } }), a2World(), s).find(c => c.actionType === 'challenge_approach');
    const eq = explorer ? quoteOf(explorer, 'Explorer') : null;
    if (!eq || eq.quoted !== eq.bare || eq.quoted !== eq.roll) return `Explorer (no bonus): ${JSON.stringify(eq)}`;
    const streak = a1Candidates(a2Player({ consecutiveWins: 4 }), a2World(), s).find(c => c.actionType === 'challenge_approach');
    const sq = streak ? quoteOf(streak, 'Tourist', 4) : null;
    if (!sq || sq.quoted !== sq.roll || sq.quoted <= Math.floor(sq.bare * 1.2)) return `on a streak: ${JSON.stringify(sq)}`;
    if (v99ApproachCandidateWithRollPayout(a2Challenges(a1Candidates(a2Player(), a2World(), a1Settings()))[0], a2Player(), false).expectedOutcome !== a2Challenges(a1Candidates(a2Player(), a2World(), a1Settings()))[0].expectedOutcome) return 'a classic challenge card was rewritten';
    const problems: string[] = []; let wins = 0;
    for (let k = 0; k < 8; k++) {
      const player = a2Player(); const world = a2World({ turnCounter: 1 + k });
      const c = a1Candidates(player, world, s).find(x => x.actionType === 'challenge_approach' && x.isValid);
      const q = c ? quoteOf(c) : null;
      if (!c || !q) return 'fixture: no legal approach candidate';
      const r = a1Run(player, world, s, c);
      const after = a1Obj(r.updatedPlayer);
      if (!r.executionResult.success || a1List(after.completedThisSeason).length !== 1) continue;
      wins += 1;
      if (after.money !== 1000 + q.quoted - q.fee) problems.push(`quoted $${q.quoted} (fee $${q.fee}), cash went 1000 → ${String(after.money)}`);
    }
    if (wins === 0) problems.push('fixture: no win in eight rolls');
    return problems.length === 0 || problems.slice(0, 3).join(' | ');
  });

  check('v99ad_83_expedition_only_within_reach', 'With expeditions on, the expedition candidate is legal only for a site whose gear, standing and level the actor has (it offered the Antarctic vault to an actor with no gear)', () => {
    const s = a1Settings({ expeditionModeEnabled: true });
    const bare = a1Find(a1Candidates(a2Player(), a2World(), s), 'start_expedition');
    if (!bare || bare.isValid || bare.invalidationReason !== 'No expedition site is within your reach yet') return `no gear: ${bare ? `${String(bare.isValid)} ${String(bare.invalidationReason)}` : 'missing'}`;
    const site = PRESET_EXPEDITION_TARGETS[1];
    const standing = { standingPerActor: { player: { [site.externalTerritoryId]: site.minStanding } } };
    const missing = [
      v99ExpeditionSiteMissing(site, a2World(), a2Player()).length,
      v99ExpeditionSiteMissing(site, a2World(standing), a2Player()).length,
      v99ExpeditionSiteMissing(site, a2World(), a2Player({ equipment: [...site.requiredEquipment] })).length,
      v99ExpeditionSiteMissing(site, a2World(standing), a2Player({ equipment: [...site.requiredEquipment] })).length,
      v99ExpeditionSiteMissing({ ...site, unlockLevel: 4 }, a2World(standing), a2Player({ equipment: [...site.requiredEquipment], level: 3 })).length,
      v99ExpeditionSiteMissing(null, a2World(), a2Player()).length
    ];
    if (missing.join() !== `${site.requiredEquipment.length + 1},${site.requiredEquipment.length},1,0,1,1`) return `missing counts: ${missing.join()}`;
    const geared = a2Player({ equipment: [...site.requiredEquipment] });
    const noStanding = a1Find(a1Candidates(geared, a2World(), s), 'start_expedition');
    if (!noStanding || noStanding.isValid) return 'gear without the standing was enough';
    const ready = a1Find(a1Candidates(geared, a2World(standing), s), 'start_expedition');
    if (!ready || !ready.isValid || ready.targetId !== site.id || ready.title !== `Launch ${site.name}`) return `ready: ${ready ? `${ready.title} ${String(ready.isValid)} ${String(ready.invalidationReason)}` : 'missing'}`;
    const reachable = v99RealExpeditionSite(a2World(standing), geared); const unfiltered = v99RealExpeditionSite(a2World(standing));
    if (!reachable || reachable.id !== site.id || !unfiltered || v99RealExpeditionSite(a2World(), a2Player()) !== null) return `site lookup: ${JSON.stringify(reachable)} / ${JSON.stringify(unfiltered)}`;
    const off = a1Find(a1Candidates(geared, a2World(standing), a1Settings()), 'start_expedition');
    return (off !== undefined && off.invalidationReason === 'Expeditions are switched off in this match') || `switched off: ${off ? String(off.invalidationReason) : 'missing'}`;
  });

  // ---- Package W3F1: advice you can trust near zero cash; endings and countdowns that agree ---------------------------
  const wLoan = (accrued: number, amount: number = LOAN_AMOUNT): A1Obj => ({ id: 'loan_1', amount, accrued });
  const wSpent = (over?: A1Obj): A1Obj => a1Player({ actionsUsedThisTurn: 3, ...(over || {}) }); // no action left this turn
  const wText = (node: unknown): string => {
    if (node === null || node === undefined || typeof node === 'boolean') return '';
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(wText).join('');
    const props = (node as { props?: { children?: unknown } }).props;
    return props ? wText(props.children) : '';
  };
  const wPerDay = Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE);
  const wNames = (over?: Partial<MatchEndNames>): MatchEndNames => ({ rivalSide: 'Businessman AI', metricLabel: 'Most Money', regionsGoal: false, teamMode: false, ...(over || {}) });

  check('v99ad_w01_loan_named_and_priced', 'The loan candidate carries the game\'s own name and its real terms; "Emergency Commercial Micro-Loan" and "restore a cash floor" are gone', () => {
    const s = a1Settings();
    const list = a1Candidates(wSpent({ money: 30 }), a1World(), s);
    const loan = a1Find(list, 'emergency_loan');
    if (!loan) return 'no loan candidate under the bankruptcy line';
    if (getRemainingActionPoints(wSpent(), s) !== 0) return 'fixture: actions were left';
    if (loan.title !== `Emergency Loan (${fmtMoney(LOAN_AMOUNT)})`) return `title: ${loan.title}`;
    if (loan.description !== buildEmergencyLoanConfirmMessage(LOAN_AMOUNT, LOAN_INTEREST_RATE)) return `description: ${loan.description}`;
    if (!String(loan.adviceReason).includes(`${fmtMoney(wPerDay)} a day`) || !loan.expectedOutcome.includes(`${fmtMoney(wPerDay)} a day interest`)) return `terms missing: ${String(loan.adviceReason)} / ${loan.expectedOutcome}`;
    const stale = list.filter(c => /Micro-Loan|cash floor/i.test(`${c.title} ${c.description} ${String(c.adviceReason || '')}`)).map(c => c.title);
    return stale.length === 0 || `old wording: ${stale.join(', ')}`;
  });

  check('v99ad_w02_loan_not_offered_above_the_line', 'At $120 and at $220 (the reported cases) the loan is not offered: wages are, and the top recommendation is not a loan', () => {
    const s = a1Settings();
    for (const money of [120, 220, BANKRUPTCY_THRESHOLD]) {
      const evaluation = generateCoPilotPlayerActionCandidates(a1Context(a1Player({ money }), a1World(), s));
      const loan = a1Find(evaluation.candidates, 'emergency_loan');
      if (!loan || loan.isValid || !/^Not needed/.test(String(loan.invalidationReason))) return `$${money}: ${loan ? `${String(loan.isValid)} ${String(loan.invalidationReason)}` : 'missing'}`;
      const work = a1Find(evaluation.candidates, 'work');
      if (!work || !work.isValid) return `$${money}: wages not offered`;
      if (!evaluation.topRecommendation || evaluation.topRecommendation.actionType === 'emergency_loan') return `$${money}: top is ${evaluation.topRecommendation ? evaluation.topRecommendation.title : 'nothing'}`;
      // with no action left nothing free is pushed either: the card falls back to End Turn
      const spent = listLegalCoPilotCandidates(generateCoPilotPlayerActionCandidates(a1Context(wSpent({ money }), a1World(), s)), 0).filter(c => c.actionType === 'emergency_loan');
      if (spent.length) return `$${money}, no actions: the loan is still legal`;
    }
    return true;
  });

  check('v99ad_w03_loan_first_only_in_real_danger', 'Under the line with an action left the loan ranks below wages; with no action left and nothing to sell it is first', () => {
    const s = a1Settings();
    const early = generateCoPilotPlayerActionCandidates(a1Context(a1Player({ money: 30 }), a1World(), s));
    const loanEarly = a1Find(early.candidates, 'emergency_loan');
    if (!loanEarly || !loanEarly.isValid || loanEarly.utilityScore !== 70) return `with actions: ${loanEarly ? `${String(loanEarly.isValid)} ${loanEarly.utilityScore}` : 'missing'}`;
    const legalEarly = listLegalCoPilotCandidates(early, 3).map(c => c.actionType);
    if (legalEarly.indexOf('work') < 0 || legalEarly.indexOf('work') > legalEarly.indexOf('emergency_loan')) return `order with actions: ${legalEarly.join(',')}`;
    if (early.topRecommendation && early.topRecommendation.actionType === 'emergency_loan') return 'the loan is the top recommendation while a wage can be earned';
    const ranked = rankContextualRecommendations(early.candidates, null, { apRemaining: 3, cash: 30, limit: 12, settings: s });
    const iWork = ranked.findIndex(r => r.actionType === 'work'), iLoan = ranked.findIndex(r => r.actionType === 'emergency_loan');
    if (iWork < 0 || (iLoan >= 0 && iLoan < iWork)) return `card order: work ${iWork}, loan ${iLoan}`;
    const danger = generateCoPilotPlayerActionCandidates(a1Context(wSpent({ money: 30 }), a1World(), s));
    const loanDanger = a1Find(danger.candidates, 'emergency_loan');
    if (!loanDanger || !loanDanger.isValid || loanDanger.utilityScore !== 90 || !/bankruptcy line/.test(String(loanDanger.adviceReason))) return `danger: ${loanDanger ? `${String(loanDanger.isValid)} ${loanDanger.utilityScore} ${String(loanDanger.adviceReason)}` : 'missing'}`;
    const first = listLegalCoPilotCandidates(danger, 0)[0];
    return (first !== undefined && first.actionType === 'emergency_loan') || `first legal in danger: ${first ? first.title : 'none'}`;
  });

  check('v99ad_w04_danger_rule', 'Real danger = under the line, nothing to sell, no action to earn with, and a day-end that counts', () => {
    const base = { cash: 30, sellableGoods: false, canStillEarn: false, lineMatters: true };
    const got = [v99InBankruptcyDanger(base), v99InBankruptcyDanger({ ...base, cash: BANKRUPTCY_THRESHOLD }), v99InBankruptcyDanger({ ...base, sellableGoods: true }), v99InBankruptcyDanger({ ...base, canStillEarn: true }), v99InBankruptcyDanger({ ...base, lineMatters: false })];
    if (got.join() !== 'true,false,false,false,false') return got.join();
    const s = a1Settings();
    const goods = a1Find(a1Candidates(wSpent({ money: 30, inventory: ['Coral'], currentRegion: 'NSW' }), a1World(), s), 'emergency_loan');
    if (!goods || goods.utilityScore !== 70) return `with goods to sell: ${goods ? goods.utilityScore : 'missing'}`;
    const full = a1Find(a1Candidates(wSpent({ money: 30, loans: [wLoan(125), wLoan(125), wLoan(125)] }), a1World(), s), 'emergency_loan');
    return (full !== undefined && !full.isValid && full.invalidationReason === 'Emergency loan limit reached') || `at the loan limit: ${full ? String(full.invalidationReason) : 'missing'}`;
  });

  check('v99ad_w05_no_loan_on_the_final_day', 'On the final day a loan only costs its interest: not offered, unless tonight would complete the bankruptcy count', () => {
    const s = a1Settings({ totalDays: 10 });
    const last = a1Find(a1Candidates(wSpent({ money: 30 }), a1World({ day: 9 }), s), 'emergency_loan');
    if (!last || last.isValid || !/match ends today/.test(String(last.invalidationReason))) return `final day: ${last ? `${String(last.isValid)} ${String(last.invalidationReason)}` : 'missing'}`;
    const streak = a1Find(a1Candidates(wSpent({ money: 30 }), a1World({ day: 9, bankruptcyTracker: { player: BANKRUPTCY_STREAK_DAYS - 1, ai: 0 } }), s), 'emergency_loan');
    if (!streak || !streak.isValid || streak.utilityScore !== 90) return `final day, count about to complete: ${streak ? `${String(streak.isValid)} ${streak.utilityScore}` : 'missing'}`;
    const before = a1Find(a1Candidates(wSpent({ money: 30 }), a1World({ day: 8 }), s), 'emergency_loan');
    return (before !== undefined && before.isValid && before.utilityScore === 90) || 'the day before the final day changed';
  });

  check('v99ad_w06_repay_is_built_from_the_loans_list', 'A charged emergency loan with cash to spare: "Repay Loan" exists, is the top recommendation, and its reason says the score is money minus loans', () => {
    const s = a1Settings();
    const evaluation = generateCoPilotPlayerActionCandidates(a1Context(a1Player({ money: 1983, loans: [wLoan(125)] }), a1World({ day: 8 }), s));
    const repay = a1Find(evaluation.candidates, 'repay_emergency_loan');
    if (!repay) return 'no repay candidate (the loans list was not read)';
    if (!repay.isValid || repay.title !== `Repay Loan (${fmtMoney(LOAN_AMOUNT)})` || repay.utilityScore !== 97 || repay.apCost !== 0) return `${repay.title} valid ${String(repay.isValid)} utility ${repay.utilityScore} ap ${repay.apCost} (${String(repay.invalidationReason)})`;
    if (!/money minus what you owe/.test(String(repay.adviceReason)) || !String(repay.adviceReason).includes(`${fmtMoney(wPerDay)}-a-day interest`)) return `reason: ${String(repay.adviceReason)}`;
    if (!evaluation.topRecommendation || evaluation.topRecommendation.actionType !== 'repay_emergency_loan') return `top: ${evaluation.topRecommendation ? evaluation.topRecommendation.title : 'none'}`;
    const views = v99RepayableLoans({ loans: [wLoan(125, 700), wLoan(0), 'junk', { amount: 0 }] });
    if (views.length !== 2 || views[0].amount !== 500 || views[0].owed !== LOAN_AMOUNT + wPerDay || views[0].charged || views[1].owed !== 700 || !views[1].charged || views[1].dailyInterest !== wPerDay) return `loan views: ${JSON.stringify(views)}`;
    const netWorth = a1Find(a1Candidates(a1Player({ money: 1983, loans: [wLoan(125)] }), a1World({ day: 8 }), a1Settings({ winCondition: 'netWorth' })), 'repay_emergency_loan');
    const regions = a1Find(a1Candidates(a1Player({ money: 1983, loans: [wLoan(125)] }), a1World({ day: 8 }), a1Settings({ winCondition: 'regions' })), 'repay_emergency_loan');
    return (netWorth !== undefined && /net worth already counts/.test(String(netWorth.adviceReason)) && regions !== undefined && !/score|net worth/.test(String(regions.adviceReason))) || `other goals: ${String(netWorth && netWorth.adviceReason)} | ${String(regions && regions.adviceReason)}`;
  });

  check('v99ad_w07_repay_first_on_the_final_day', 'Final day, a charged loan, cash that just covers it: repaying is first (it saves tonight\'s interest) — unless it would complete a bankruptcy count', () => {
    const s = a1Settings({ totalDays: 10 });
    const evaluation = generateCoPilotPlayerActionCandidates(a1Context(a1Player({ money: 620, loans: [wLoan(375)] }), a1World({ day: 9 }), s));
    const repay = a1Find(evaluation.candidates, 'repay_emergency_loan');
    if (!repay || !repay.isValid || repay.utilityScore !== 97 || !/^the match ends today/.test(String(repay.adviceReason)) || !/saves the \$125 interest charged tonight/.test(String(repay.adviceReason))) return `final day: ${repay ? `${String(repay.isValid)} ${repay.utilityScore} ${String(repay.adviceReason)} ${String(repay.invalidationReason)}` : 'missing'}`;
    if (!evaluation.topRecommendation || evaluation.topRecommendation.actionType !== 'repay_emergency_loan') return `top on the final day: ${evaluation.topRecommendation ? evaluation.topRecommendation.title : 'none'}`;
    const poor = a1Find(a1Candidates(a1Player({ money: 520, loans: [wLoan(375)] }), a1World({ day: 9 }), s), 'repay_emergency_loan');
    if (!poor || !poor.isValid) return 'final day: repaying down to $20 was refused although no count can complete';
    const count = a1Find(a1Candidates(a1Player({ money: 520, loans: [wLoan(375)] }), a1World({ day: 9, bankruptcyTracker: { player: BANKRUPTCY_STREAK_DAYS - 1, ai: 0 } }), s), 'repay_emergency_loan');
    return (count !== undefined && !count.isValid && /bankruptcy line/.test(String(count.invalidationReason))) || `count about to complete: ${count ? String(count.isValid) : 'missing'}`;
  });

  check('v99ad_w08_repay_only_when_it_saves_something', 'A loan taken today is not pushed back at once (same cost tomorrow); too little cash says what is needed; tight cash keeps repayment below the best moves', () => {
    const s = a1Settings();
    const fresh = a1Find(a1Candidates(a1Player({ money: 3000, loans: [wLoan(0)] }), a1World(), s), 'repay_emergency_loan');
    if (!fresh || fresh.isValid || !/^Taken today/.test(String(fresh.invalidationReason))) return `fresh loan: ${fresh ? `${String(fresh.isValid)} ${String(fresh.invalidationReason)}` : 'missing'}`;
    const short = a1Find(a1Candidates(a1Player({ money: 300, loans: [wLoan(125)] }), a1World(), s), 'repay_emergency_loan');
    if (!short || short.isValid || short.invalidationReason !== `Need ${fmtMoney(LOAN_AMOUNT)} to repay this loan`) return `short of cash: ${short ? String(short.invalidationReason) : 'missing'}`;
    const underLine = a1Find(a1Candidates(a1Player({ money: 520, loans: [wLoan(125)] }), a1World(), s), 'repay_emergency_loan');
    if (!underLine || underLine.isValid || !/bankruptcy line/.test(String(underLine.invalidationReason))) return `would end under the line: ${underLine ? String(underLine.isValid) : 'missing'}`;
    const tight = a1Find(a1Candidates(a1Player({ money: 700, loans: [wLoan(125)] }), a1World(), s), 'repay_emergency_loan');
    if (!tight || !tight.isValid || tight.utilityScore !== 71 || !/you keep \$200 after repaying/.test(String(tight.adviceReason))) return `tight cash: ${tight ? `${String(tight.isValid)} ${tight.utilityScore} ${String(tight.adviceReason)}` : 'missing'}`;
    const comfy = a1Find(a1Candidates(a1Player({ money: LOAN_AMOUNT + v99RepayComfortMargin(250), loans: [wLoan(125)] }), a1World(), s), 'repay_emergency_loan');
    const none = a1Find(a1Candidates(a1Player({ money: 3000 }), a1World(), s), 'repay_emergency_loan');
    return (comfy !== undefined && comfy.utilityScore === 97 && none === undefined && v99RepayComfortMargin(250) === LOAN_AMOUNT && v99RepayComfortMargin(900) === 900) || `comfortable ${comfy ? comfy.utilityScore : 'missing'}, without a loan ${none ? 'offered' : 'absent'}`;
  });

  check('v99ad_w09_loan_moves_execute_in_the_engine', 'For the Co-Pilot in control: the repay candidate clears the loan and pays what the button would; the danger loan lends $500 into the loans list', () => {
    const s = a1Settings();
    const debtor = a1Player({ money: 1983, loans: [wLoan(125)] });
    const repay = a1Find(a1Candidates(debtor, a1World({ day: 8 }), s), 'repay_emergency_loan');
    if (!repay) return 'no repay candidate';
    const paid = a1Run(debtor, a1World({ day: 8 }), s, repay);
    const afterRepay = a1Obj(paid.updatedPlayer);
    if (!paid.executionResult.success) return `repay failed: ${String(paid.executionResult.error)}`;
    if (afterRepay.money !== 1983 - LOAN_AMOUNT || a1List(afterRepay.loans).length !== 0 || afterRepay.actionsUsedThisTurn !== 0) return `after repay: money ${String(afterRepay.money)}, loans ${a1List(afterRepay.loans).length}, actions used ${String(afterRepay.actionsUsedThisTurn)}`;
    const broke = wSpent({ money: 30 });
    const loan = a1Find(a1Candidates(broke, a1World(), s), 'emergency_loan');
    if (!loan || !loan.isValid) return 'no loan candidate in danger';
    const lent = a1Run(broke, a1World(), s, loan);
    const afterLoan = a1Obj(lent.updatedPlayer);
    if (!lent.executionResult.success) return `loan failed: ${String(lent.executionResult.error)}`;
    return (afterLoan.money === 30 + LOAN_AMOUNT && a1List(afterLoan.loans).length === 1) || `after loan: money ${String(afterLoan.money)}, loans ${a1List(afterLoan.loans).length}`;
  });

  check('v99ad_w10_do_it_presses_the_loan_buttons', 'The player\'s "Do It" on a loan or a repayment presses the play screen\'s own button; everything else is left to the other routes', () => {
    const calls: string[] = [];
    const hands: V99HumanDoItHandlers = { travel: () => undefined, sell: () => undefined, buy: () => false, buyEquipment: () => undefined, travelCost: () => 0, emergencyLoan: () => { calls.push('loan'); }, repayLoan: () => { calls.push('repay'); } };
    const bare: V99HumanDoItHandlers = { travel: () => undefined, sell: () => undefined, buy: () => false, buyEquipment: () => undefined, travelCost: () => 0 };
    const ran = [v99RunLoanDoIt('emergency_loan', hands), v99RunLoanDoIt('repay_emergency_loan', hands), v99RunLoanDoIt('take_loan', hands), v99RunLoanDoIt('work', hands), v99RunLoanDoIt('emergency_loan', bare), v99RunLoanDoIt('emergency_loan', null), v99RunLoanDoIt(null, hands)];
    if (ran.join() !== 'true,true,false,false,false,false,false' || calls.join() !== 'loan,repay') return `ran ${ran.join()} calls ${calls.join()}`;
    if (v99LoanDoItRoute('emergency_loan') !== 'emergency_loan' || v99LoanDoItRoute('repay_emergency_loan') !== 'repay_emergency_loan' || v99LoanDoItRoute('repay_loan') !== null) return 'route table';
    let pressed = 0;
    const actions = [{ id: 'emergency_loan', disabled: false, action: () => { pressed += 1; } }, { id: 'repay_emergency_loan', disabled: true, action: () => { pressed += 10; } }, { id: 'broken' }];
    const got = [v99PressQuickAction(actions, 'emergency_loan'), v99PressQuickAction(actions, 'repay_emergency_loan'), v99PressQuickAction(actions, 'sell_resources'), v99PressQuickAction(actions, 'broken'), v99PressQuickAction(null, 'emergency_loan')];
    return (got.join() === 'pressed,disabled,missing,missing,missing' && pressed === 1) || `${got.join()} pressed ${pressed}`;
  });

  check('v99ad_w11_loan_cards_say_what_they_cost', 'A loan\'s card never reads "free action", "no extra cash required" or "expected +$500"; a repayment shows what it pays', () => {
    const s = a1Settings();
    const danger = generateCoPilotPlayerActionCandidates(a1Context(wSpent({ money: 30 }), a1World(), s));
    const loanRow = rankContextualRecommendations(danger.candidates, null, { apRemaining: 0, cash: 30, limit: 12, settings: s }).find(r => r.actionType === 'emergency_loan');
    if (!loanRow) return 'the loan is not on the card in real danger';
    const banned = loanRow.whyPoints.filter(w => w === 'no extra cash required' || w === 'strong expected return' || /^expected \+\$/.test(w));
    if (banned.length || !/bankruptcy line/.test(loanRow.reason)) return `loan card: ${loanRow.whyPoints.join(' | ')}`;
    const cost = String(v99LoanCostLabel('emergency_loan'));
    if (!cost.includes(`${fmtMoney(wPerDay)} a day interest`) || /free action/.test(cost) || v99LoanCostLabel('repay_emergency_loan') !== null || v99LoanCostLabel('sell') !== null) return `cost label: ${cost}`;
    const debtor = a1Player({ money: 1983, loans: [wLoan(125)] });
    const repayRow = rankContextualRecommendations(a1Candidates(debtor, a1World({ day: 8 }), s), null, { apRemaining: 3, cash: 1983, limit: 12, settings: s })[0];
    if (!repayRow || repayRow.actionType !== 'repay_emergency_loan' || repayRow.whyPoints.includes('no extra cash required')) return `repay card: ${repayRow ? `${repayRow.title} | ${repayRow.whyPoints.join(' | ')}` : 'missing'}`;
    const cards = [
      createV9Candidate('loan', 'Emergency Loan', { actionType: 'emergency_loan', benefit: 'Expected +$500', costEstimate: 0, execution: { kind: 'copilot_candidate', candidate: a1Find(danger.candidates, 'emergency_loan') } }),
      createV9Candidate('repay', 'Repay Loan', { actionType: 'repay_emergency_loan', benefit: null, costEstimate: 0, execution: { kind: 'copilot_candidate', candidate: repayRow.candidate } }),
      createV9Candidate('sell', 'Sell Coral', { actionType: 'sell', benefit: 'Expected +$165', costEstimate: 0, execution: { kind: 'copilot_candidate', candidate: { expectedOutcome: 'x' } } })
    ];
    v99TruthfulDebtCards(cards);
    if (!String(cards[0].benefit).includes('a day interest until repaid') || cards[0].costEstimate !== 0) return `loan card benefit: ${String(cards[0].benefit)}`;
    if (cards[1].costEstimate !== LOAN_AMOUNT || !String(cards[1].benefit).startsWith('Loan cleared')) return `repay card: ${String(cards[1].costEstimate)} ${String(cards[1].benefit)}`;
    const why = ['x', 'no extra cash required', 'expected +$500', 'on average +$40', 'strong expected return'];
    const keep = [...why]; v99DropIncomeWordingForDebt('sell', keep); v99DropIncomeWordingForDebt('emergency_loan', why);
    return (cards[2].benefit === 'Expected +$165' && keep.length === 5 && why.join() === 'x' && v99IsDebtAction('take_loan') && !v99IsDebtAction('work')) || `other cards touched: ${String(cards[2].benefit)} / ${why.join()}`;
  });

  check('v99ad_w12_days_left_one_arithmetic', 'The advice\'s "days after today" is the match flow\'s count: 0 exactly on the final day, and the last day played is matchLengthInDays', () => {
    for (const total of [2, 3, 7, 10, 30, 60]) {
      const last = matchLengthInDays(total);
      for (let day = 1; day <= total; day++) {
        const advice = v99PlayableDaysAfterToday({ day }, { totalDays: total });
        const flow = playableDaysAfterToday(day, total);
        if (advice !== flow || flow !== Math.max(0, last - day)) return `day ${day} of ${total}: advice ${String(advice)}, flow ${flow}`;
        if ((flow === 0) !== isFinalPlayableDay(day, total)) return `day ${day} of ${total}: ${flow} days after today but final-day is ${String(isFinalPlayableDay(day, total))}`;
        if (day < total && playableDaysLeft(day, total) !== flow + 1) return `day ${day} of ${total}: ${playableDaysLeft(day, total)} to play, ${flow} after today`;
      }
    }
    return (v99PlayableDaysAfterToday({ day: 3 }, {}) === null && v99PlayableDaysAfterToday({}, { totalDays: 10 }) === null && v99PlayableDaysAfterToday({ day: 1 }, { totalDays: 1 }) === 0 && playableDaysAfterToday(9, 10) === 0 && playableDaysAfterToday(8, 10) === 1 && playableDaysAfterToday(NaN, 10) === 0) || 'edge cases';
  });

  check('v99ad_w13_mercy_knows_the_day_limit', 'A mercy streak is announced only while it can still end the match early: nothing on day 9 of 10, nothing for a 1-day lead on day 7 of 10', () => {
    const t = (day: number, totalDays: number = 10): MercyTiming => ({ day, totalDays });
    const can = [mercyStreakCanComplete(1, t(9)), mercyStreakCanComplete(1, t(7)), mercyStreakCanComplete(1, t(5)), mercyStreakCanComplete(4, t(8)), mercyStreakCanComplete(4, t(9)), mercyStreakCanComplete(2, t(6)), mercyStreakCanComplete(2, t(7)), mercyStreakCanComplete(1), mercyStreakCanComplete(1, null), mercyStreakCanComplete(3, t(29, 30)), mercyStreakCanComplete(3, t(27, 30))];
    if (can.join() !== 'false,false,true,true,false,true,false,true,true,false,true') return `can complete: ${can.join()}`;
    const rival = { player: 0, ai: 1 }, mine = { player: 1, ai: 0 };
    if (mercyCountdownNotice(rival, wNames(), t(9)) !== null || mercyCountdownNotice(mine, wNames(), t(7)) !== null) return 'a countdown that cannot complete was announced';
    if (mercyHeaderWarning(rival, 'game', false, t(9)) !== null) return 'the red chip stayed on the final day';
    const early = mercyCountdownNotice(rival, wNames(), t(5)), plain = mercyCountdownNotice(rival, wNames());
    if (!early || !plain || early.message !== plain.message || !early.message.endsWith('Close the gap or the match ends in 4 more days.')) return `feasible wording changed: ${early ? early.message : 'null'}`;
    const chip = mercyHeaderWarning(rival, 'game', false, t(5)), chipPlain = mercyHeaderWarning(rival, 'game');
    return (chip !== null && chipPlain !== null && chip.label === chipPlain.label && chip.detail === chipPlain.detail) || 'the red chip changed where the streak can complete';
  });

  check('v99ad_w14_mercy_ending_matches_the_countdown', 'The mercy rule ends a match only before the day limit — exactly the days its countdown was announced for', () => {
    if (mercyEndingApplies('player', 10, 10) !== null || mercyEndingApplies('rival', 10, 10) !== null || mercyEndingApplies('player', 9, 10) !== 'player' || mercyEndingApplies('rival', 5, 30) !== 'rival' || mercyEndingApplies(null, 5, 30) !== null) return 'boundary';
    for (const total of [6, 10, 30]) {
      for (let day = 1; day < total; day++) {
        for (let count = 1; count < MERCY_STREAK_DAYS; count++) {
          const endsOnNewDay = day + (MERCY_STREAK_DAYS - count); // the day that begins when the count reaches five
          const announced = mercyStreakCanComplete(count, { day, totalDays: total });
          const ends = mercyEndingApplies('player', endsOnNewDay, total) === 'player';
          if (announced !== ends) return `day ${day} of ${total}, count ${count}: announced ${String(announced)}, ends early ${String(ends)}`;
        }
      }
    }
    return true;
  });

  check('v99ad_w15_mercy_lead_chip', 'A leading player\'s own streak has a header chip every day it runs (the daily toast can be pushed out of the lane); a count never shown is not reported as reset', () => {
    const chip = mercyLeadChip({ player: 3, ai: 0 }, 'game', { timing: { day: 12, totalDays: 30 } });
    if (!chip || chip.label !== 'Mercy rule: 3 of 5 days your way — win in 2 more' || chip.detail !== 'You have led 5-to-1 for 3 days. If it holds, the match ends as a win in 2 more days.') return `chip: ${JSON.stringify(chip)}`;
    const team = mercyLeadChip({ player: 4, ai: 0 }, 'game', { teamMode: true, regionsGoal: true });
    if (!team || team.detail !== 'Your team has held a decisive majority of regions for 4 days. If it holds, the match ends as a win in 1 more day.') return `team chip: ${JSON.stringify(team)}`;
    const none = [mercyLeadChip({ player: 0, ai: 2 }, 'game'), mercyLeadChip({ player: 3, ai: 0 }, 'menu'), mercyLeadChip({ player: 5, ai: 0 }, 'game'), mercyLeadChip({ player: 1, ai: 0 }, 'game', { timing: { day: 7, totalDays: 10 } }), mercyLeadChip(null, 'game')];
    if (none.some(c => c !== null)) return `chip shown where none belongs: ${JSON.stringify(none)}`;
    const header = resolveV9GameplayCohesion(createV9CohesionFixture({ notice: chip })).header;
    if (!header.notice || header.notice.label !== chip.label || v9CohesionSignature(createV9CohesionFixture({ notice: chip })) === v9CohesionSignature(createV9CohesionFixture())) return 'the chip does not reach the header (or the view is not rebuilt for it)';
    const stopped: MercyRuleResult = { suspended: null, tracker: { player: 0, ai: 0 }, ended: null };
    const shown = mercyResetNotice({ player: 1, ai: 0 }, stopped, wNames(), { day: 6, totalDays: 10 });   // was announced on day 5
    const hidden = mercyResetNotice({ player: 1, ai: 0 }, stopped, wNames(), { day: 8, totalDays: 10 });  // day 7: never announced
    const legacy = mercyResetNotice({ player: 1, ai: 0 }, stopped, wNames());
    return (shown !== null && hidden === null && legacy !== null && shown.message === legacy.message) || `reset notices: ${String(shown && shown.message)} / ${String(hidden && hidden.message)}`;
  });

  check('v99ad_w16_game_over_notice_is_the_end_line', 'The Game Over notification starts with the very sentence the end screen prints, names the rival, and says who finished ahead', () => {
    const names = wNames();
    const causes: Array<[MatchEndCause, MatchEndWinner | null]> = [['day_limit', null], ['player_bankrupt', 'opponent'], ['rival_bankrupt', 'player'], ['mercy_player', 'player'], ['mercy_rival', 'opponent'], ['grand_tour_finale', 'player']];
    for (const [cause, winner] of causes) {
      const record = buildMatchEndRecord(cause, winner, 9);
      const endLine = resolveMatchEndOutcome(record, { playerWon: true, reason: '', playerValue: 1, aiValue: 0, decidingMetric: 'money' }, { ...names, solo: false }).endLine;
      const notice = matchOverNotice({ record, names });
      if (!endLine || !notice.message.startsWith(`Match over. ${endLine}`)) return `${cause}: ${notice.message}`;
      if (/[.!] AI wins|against You|Game Over|dominated/.test(notice.message)) return `${cause}: old wording — ${notice.message}`;
    }
    const mercy = matchOverNotice({ record: buildMatchEndRecord('mercy_rival', 'opponent', 12), names });
    if (mercy.type !== 'ai' || mercy.message !== 'Match over. Ended early on day 12 by the mercy rule: Businessman AI led you 5-to-1 on most money for 5 days in a row. Businessman AI wins.') return mercy.message;
    const won = matchOverNotice({ record: buildMatchEndRecord('day_limit', null, 9), names, standing: { playerWon: true, metricLabel: 'Most Money', tieBreak: false, playerValue: '$9,006', rivalValue: '$7,176' } });
    if (won.type !== 'success' || won.message !== "Match over. The match ran its full length: 9 days played. You finished ahead on most money: $9,006 against Businessman AI's $7,176.") return won.message;
    const lost = matchOverNotice({ record: buildMatchEndRecord('day_limit', null, 9), names, standing: { playerWon: false, metricLabel: 'Net Worth', tieBreak: true, playerValue: '$1,000', rivalValue: '$5,439' } });
    if (lost.type !== 'ai' || lost.message !== 'Match over. The match ran its full length: 9 days played. Businessman AI won the tie-break on net worth: $5,439 against your $1,000.') return lost.message;
    const broke = matchOverNotice({ record: buildMatchEndRecord('player_bankrupt', 'opponent', 4), names });
    const solo = matchOverNotice({ record: buildMatchEndRecord('day_limit', null, 29), names, solo: true });
    const soloBroke = matchOverNotice({ record: buildMatchEndRecord('player_bankrupt', 'opponent', 4), names, solo: true });
    const tour = matchOverNotice({ record: buildMatchEndRecord('day_limit', null, 29), names, standing: { playerWon: false, metricLabel: GRAND_TOUR_METRIC_LABEL, tieBreak: true, playerValue: '', rivalValue: '' }, detail: 'Businessman AI wins the Grand Tour tie-break. More stamps.' });
    return (broke.type === 'error' && broke.message.endsWith('Businessman AI wins.') && solo.type === 'success' && solo.message === 'Match over. The match ran its full length: 29 days played.'
      && soloBroke.type === 'error' && soloBroke.message.endsWith('The run is over.') && !/wins/.test(soloBroke.message) && tour.type === 'ai' && tour.message.endsWith('Businessman AI wins the Grand Tour tie-break. More stamps.')) || `${broke.message} | ${solo.message} | ${soloBroke.message} | ${tour.message}`;
  });

  check('v99ad_w17_one_challenge_count', 'The stats row counts the wins the debrief counts ("23 (16 different)"), not the number of different challenges', () => {
    const names = ['A', 'B', 'C', 'A', 'B', 'A'];
    const player = { id: 'player', challengesCompleted: names, challengeMastery: { A: 3, B: 2, C: 1 } };
    const log = [...names.map(n => ({ playerId: 'player', challengeName: n })), { playerId: 'ai', challengeName: 'A' }, { playerId: 'ai', challengeName: 'D' }];
    const figures = challengeStatFigures({ challengeCompletions: log }, player, ['player']);
    if (figures.won !== 6 || figures.different !== 3) return `figures: ${JSON.stringify(figures)}`;
    const report = buildMatchDebriefReport({ gameState: { selectedMode: 'ai', day: 10, netWorthHistory: [], challengeCompletions: log, matchEnd: { cause: 'day_limit', winner: null, day: 9 } }, gameSettings: a1Settings({ totalDays: 10 }), player, aiPlayer: { id: 'ai', name: 'Businessman AI' }, teamsById: {}, eventLogs: [], regionalStandingData: {}, outcome: { playerWon: true, reason: '', playerValue: 5, aiValue: 1, decidingMetric: 'money' } } as unknown as DebriefAssemblyParams);
    if (!report.facts || report.facts.playerChallengeWins !== figures.won || !report.facts.lines.includes('Challenges won: you 6, Businessman AI 2.')) return `debrief: ${JSON.stringify(report.facts && report.facts.lines)}`;
    const solo = matchSideLabels('ai', null, null, 'Businessman AI');
    const row = challengeStatRow(figures, solo, 'Tester');
    if (row.label !== 'Challenges Won:' || row.value !== '6 (3 different)') return `row: ${JSON.stringify(row)}`;
    const noLog = challengeStatFigures({}, player, ['player']);                         // a save from before the log
    const noRepeats = challengeStatRow(challengeStatFigures({}, { challengesCompleted: ['A', 'B'] }, ['player']), solo, 'Tester');
    const team = challengeStatRow(figures, matchSideLabels('team_human_ai_vs_ai_ai', "Tester's Team", 'Rose Team', 'Scientist AI'), 'Tester');
    const watched = challengeStatRow(figures, matchSideLabels('team_ai_vs_ai', 'Azure Team', 'Rose Team', 'Scientist AI'), 'Tourist AI');
    return (noLog.won === 6 && noLog.different === 3 && noRepeats.value === '2' && team.label === 'Your own challenges won:' && watched.label === "Tourist AI's challenges won:") || `${JSON.stringify(noLog)} ${noRepeats.value} ${team.label} ${watched.label}`;
  });

  check('v99ad_w18_end_turn_on_the_final_day', 'On the final day every End Turn says that it finishes the match, and the question counts the unused actions', () => {
    const input: V99EndTurnPromptInput = { apLeft: 3, unsoldCount: 0, cash: 1000, inTransit: false, skipConfirm: false, bankruptcyThreshold: BANKRUPTCY_THRESHOLD, forcedSale: null };
    const last = resolveEndTurnPrompt({ ...input, finalDay: true });
    if (last.kind !== 'unused_actions' || last.type !== 'endDay' || last.title !== 'Finish the match?' || last.confirmText !== 'Finish match' || last.message !== 'This is the final day — ending your turn finishes the match. You still have 3 actions left (cash $1,000). Finish the match anyway?') return `final day: ${JSON.stringify(last)}`;
    const usual = resolveEndTurnPrompt(input), flagOff = resolveEndTurnPrompt({ ...input, finalDay: false });
    if (usual.title !== 'End Turn?' || usual.confirmText !== 'End Turn' || usual.message !== 'You still have 3 actions left this turn (cash $1,000). End your turn anyway?' || JSON.stringify(usual) !== JSON.stringify(flagOff)) return `any other day changed: ${JSON.stringify(usual)}`;
    const one = resolveEndTurnPrompt({ ...input, apLeft: 1, unsoldCount: 2, finalDay: true });
    if (!one.message.includes('1 action left (cash $1,000, 2 unsold resources)')) return `one action: ${one.message}`;
    const sale = resolveEndTurnPrompt({ ...input, apLeft: 0, cash: 40, unsoldCount: 1, forcedSale: { soldCount: 1, cash: 90 }, finalDay: true });
    if (sale.kind !== 'forced_sale' || sale.confirmText !== 'Finish match' || !sale.message.includes('This is the final day — ending your turn finishes the match.')) return `forced sale: ${JSON.stringify(sale)}`;
    if (resolveEndTurnPrompt({ ...input, apLeft: 0, finalDay: true }).kind !== 'none' || resolveEndTurnPrompt({ ...input, skipConfirm: true, finalDay: true }).kind !== 'none') return 'asks with nothing unused, or asks automation';
    if (endTurnFinishesMatchNote(9, 10) === null || endTurnFinishesMatchNote(8, 10) !== null || endTurnButtonLabel(9, 10) !== 'End Turn — finish match') return 'labels';
    const end = createV9Candidate('end_turn', 'End Turn', { actionType: 'end_turn', execution: { kind: 'end_turn' }, reasons: ['no Action Points left — ending your turn is the only move'] });
    const card = (day: number) => resolveV9GameplayCohesion(createV9CohesionFixture({ day, totalDays: 10, ap: { finite: true, remaining: 0 }, actions: { recommendedId: null, ranked: [end] } })).recommended;
    const lastCard = card(9), usualCard = card(8);
    return (lastCard !== null && lastCard.label === 'End Turn — finish match' && lastCard.doLabel === 'Finish match' && /finishes the match/.test(lastCard.why) && usualCard !== null && usualCard.label === 'End Turn' && usualCard.doLabel === 'End Turn' && !/finishes/.test(usualCard.why))
      || `advice card: ${JSON.stringify(lastCard)} / ${JSON.stringify(usualCard)}`;
  });

  check('v99ad_w19_match_goal_is_never_complete_early', 'Moving the focus off the match goal reads "New focus: …" — never "✓ Goal: Finish with the most money — Complete"', () => {
    const win = v99FocusProgressForFeedback('win_condition', { completed: 0, total: 1 }, 'active');
    const winAhead = v99FocusProgressForFeedback('win_condition', { completed: 1, total: 1 }, 'completed');
    if (win.focusTotal !== 0 || win.focusCompleted || winAhead.focusTotal !== 0 || winAhead.focusCompleted || winAhead.focusDone !== 0) return `match goal progress: ${JSON.stringify([win, winAhead])}`;
    const other = v99FocusProgressForFeedback('contract', { completed: 2, total: 3 }, 'completed');
    if (other.focusDone !== 2 || other.focusTotal !== 3 || !other.focusCompleted) return `other goals changed: ${JSON.stringify(other)}`;
    const before = createFeelSnapshotFixture({ focusId: 'win', focusTitle: 'Goal: Finish with the most money', ...win });
    const after = createFeelSnapshotFixture({ focusId: 'control_QLD', focusTitle: 'Control Queensland', focusDone: 2, focusTotal: 2, focusCompleted: false });
    const events = deriveFeedbackEvents(before, after, 1000).filter(e => e.subject === 'focus');
    if (events.length !== 1 || events[0].kind !== 'focus_changed' || events[0].title !== 'New focus: Control Queensland') return `banner: ${events.map(e => `${e.kind} ${e.title} ${e.lines.join('/')}`).join(' | ')}`;
    // V9.8's snapshot of the same goal (0 of 1) is what produced the false "Complete"; a real goal still completes.
    const v98 = deriveFeedbackEvents(createFeelSnapshotFixture({ focusId: 'win', focusTitle: 'Goal: Finish with the most money', focusDone: 0, focusTotal: 1, focusCompleted: false }), after, 1000).find(e => e.subject === 'focus');
    const real = deriveFeedbackEvents(createFeelSnapshotFixture({ focusDone: 2, focusTotal: 3 }), createFeelSnapshotFixture({ focusId: 'obj_b', focusTitle: 'Reach $15K', focusDone: 0, focusTotal: 1 }), 1000).find(e => e.kind === 'objective_completed');
    const takingTheLead = deriveFeedbackEvents(createFeelSnapshotFixture({ focusId: 'win', focusTitle: 'Goal', ...win }), createFeelSnapshotFixture({ focusId: 'win', focusTitle: 'Goal', ...winAhead }), 1000).filter(e => e.subject === 'focus');
    return (v98 !== undefined && v98.kind === 'objective_completed' && real !== undefined && real.title === '✓ Protect NSW' && takingTheLead.length === 0) || 'the old snapshot, a real goal, or taking the lead';
  });

  check('v99ad_w20_sides_by_name', 'Team results name the two teams; a match that was only watched has no "you", no VICTORY and no advice', () => {
    const solo = matchSideLabels('ai', 'Blue', 'Rose', 'Businessman AI');
    const team = matchSideLabels('team_human_ai_vs_ai_ai', "Tester's Team", 'Rose Team', 'Scientist AI');
    const watched = matchSideLabels('team_ai_vs_ai', 'Azure Team', 'Rose Team', 'Scientist AI');
    if (solo.you !== 'You' || solo.rival !== 'Businessman AI' || solo.spectator || team.you !== "Tester's Team" || team.rival !== 'Rose Team' || team.youInText !== 'your team' || team.spectator || watched.you !== 'Azure Team' || watched.youInText !== 'Azure Team' || !watched.spectator) return JSON.stringify([solo, team, watched]);
    if (spectatorHeadline(watched, true) !== 'AZURE TEAM WON' || spectatorHeadline(watched, false) !== 'ROSE TEAM WON' || spectatorHeadline(team, true) !== null || spectatorHeadline(null, true) !== null) return 'headline';
    if (spectatorSideName('team_ai_vs_ai', '') !== 'The first team' || spectatorSideName('ai', 'x') !== null || !isSpectatorMatch('team_ai_vs_ai') || isSpectatorMatch('team_human_ai_vs_ai_ai')) return 'spectator rule';
    const names = wNames({ rivalSide: 'Rose Team', teamMode: true, playerSide: 'Azure Team' });
    const line = describeMatchEnd(buildMatchEndRecord('mercy_player', 'player', 5), names);
    if (line !== 'Ended early on day 5 by the mercy rule: Azure Team led Rose Team 5-to-1 on most money for 5 days in a row.') return line;
    const notice = matchOverNotice({ record: buildMatchEndRecord('day_limit', null, 9), names, standing: { playerWon: true, metricLabel: 'Most Money', tieBreak: false, playerValue: '$1,133', rivalValue: '$64' } });
    if (notice.type !== 'info' || /\b[Yy]ou\b|Your team/.test(notice.message) || !notice.message.endsWith("Azure Team finished ahead on most money: $1,133 against Rose Team's $64.")) return notice.message;
    const count = mercyCountdownNotice({ player: 2, ai: 0 }, names);
    if (!count || /\byou\b|your team|as a win/.test(count.message) || !count.message.startsWith('Mercy rule: Azure Team has led Rose Team')) return `mercy for a spectator: ${count ? count.message : 'null'}`;
    const teamHero = wText(V94OutcomeHero({ won: true, winLabel: 'Most Money', metricLabel: 'Most Money', you: '$10,196', rival: '$76', rivalName: team.rival, youName: team.you, reason: '', turningPoints: [], lesson: null }));
    const watchedHero = wText(V94OutcomeHero({ won: true, winLabel: 'Most Money', metricLabel: 'Most Money', you: '$1,133', rival: '$64', rivalName: watched.rival, youName: watched.you, headline: spectatorHeadline(watched, true), reason: '', turningPoints: [], lesson: 'x' }));
    const plainHero = wText(V94OutcomeHero({ won: true, winLabel: 'Most Money', metricLabel: 'Most Money', you: '$20', rival: '$4', rivalName: 'Scientist AI', reason: '', turningPoints: [], lesson: null }));
    return (teamHero.includes("▲ Tester's Team $10,196") && teamHero.includes('◆ Rose Team $76') && teamHero.includes('VICTORY') && watchedHero.includes('AZURE TEAM WON') && !watchedHero.includes('VICTORY') && !/▲ You/.test(watchedHero)
      && plainHero.includes('▲ You $20') && plainHero.includes('VICTORY')) || `${teamHero} | ${watchedHero} | ${plainHero}`;
  });

  check('v99ad_w21_debrief_for_teams_and_spectators', 'The debrief names the rival TEAM in a team match, and speaks about two teams (never "you") when the human only watched', () => {
    const history = [{ day: 1, playerWorth: 2000, aiWorth: 2000 }, { day: 2, playerWorth: 2600, aiWorth: 2100 }, { day: 3, playerWorth: 3000, aiWorth: 1900 }];
    const wins = (id: string, n: number) => Array.from({ length: n }, (_, k) => ({ playerId: id, turn: k + 1 }));
    const report = (mode: string) => buildMatchDebriefReport({
      gameState: { selectedMode: mode, day: 4, netWorthHistory: history, challengeCompletions: [...wins('player', 2), ...wins('ally', 3), ...wins('ai', 1), ...wins('enemy', 4)], matchEnd: { cause: 'day_limit', winner: null, day: 3 } },
      gameSettings: a1Settings({ totalDays: 4 }), player: { id: 'player', name: 'Tourist AI' }, aiPlayer: { id: 'ai', name: 'Scientist AI' },
      teamsById: { [TEAM_PLAYER_ID]: { name: 'Azure Team', actorIds: ['player', 'ally'] }, [TEAM_OPPONENT_ID]: { name: 'Rose Team', actorIds: ['ai', 'enemy'] } }, eventLogs: [], regionalStandingData: {},
      outcome: { playerWon: false, reason: '', playerValue: 3000, aiValue: 1900, decidingMetric: 'money' }
    } as unknown as DebriefAssemblyParams);
    const team = report('team_human_ai_vs_ai_ai'), watched = report('team_ai_vs_ai');
    if (team.opponentRead.opponentName !== 'Rose Team' || !team.opponentRead.keyAdaptations[0].includes('(your team: 5)') || !team.facts || !team.facts.sides || team.facts.sides.you !== 'Azure Team' || team.facts.sides.spectator) return `team: ${team.opponentRead.opponentName} / ${team.opponentRead.keyAdaptations[0]}`;
    if (!team.facts.lines.includes('Challenges won: your team 5, Rose Team 5.')) return `team lines: ${team.facts.lines.join(' | ')}`;
    const text = [...(watched.facts ? watched.facts.lines : []), ...watched.swingPoints.map(sp => sp.description), ...watched.opponentRead.keyAdaptations].join(' ');
    if (/\b[Yy]ou\b|[Yy]ours?\b|[Yy]our team/.test(text)) return `watched match still says "you": ${text}`;
    if (!watched.facts || !watched.facts.sides || !watched.facts.sides.spectator || watched.facts.nextTime !== null) return 'watched: sides or advice';
    return (watched.facts.lines.includes('Challenges won: Azure Team 5, Rose Team 5.') && watched.facts.lines.some(l => l.startsWith("Rose Team won: $1,900 against Azure Team's $3,000")) && watched.facts.lines.some(l => l.startsWith('Azure Team was ahead on net worth'))) || watched.facts.lines.join(' | ');
  });

  check('v99ad_w22_header_for_a_watched_match', 'All-AI teams: the header names the acting AI and says WATCHING — never "YOUR TURN — YOU\'RE PLAYING — 3 actions"; a played match is untouched', () => {
    const watched = resolveV9GameplayCohesion(createV9CohesionFixture({ spectator: true, isHumanTurn: true, currentActorName: 'Tourist AI', teamMode: true })).header;
    if (watched.turnLabel !== "TOURIST AI'S TURN" || watched.controlLabel !== 'WATCHING' || watched.controlTone !== 'waiting' || watched.apLabel !== '' || watched.whoseTurn !== 'other') return JSON.stringify(watched);
    const other = resolveV9GameplayCohesion(createV9CohesionFixture({ spectator: true, isHumanTurn: false, currentActorName: 'Scientist AI', teamMode: true })).header;
    if (other.turnLabel !== "SCIENTIST AI'S TURN" || other.controlLabel !== 'WATCHING') return JSON.stringify(other);
    const played = resolveV9GameplayCohesion(createV9CohesionFixture()).header;
    if (played.turnLabel !== 'YOUR TURN' || played.controlLabel !== "YOU'RE PLAYING" || played.apLabel !== '2 actions' || played.notice !== null) return JSON.stringify(played);
    return v9CohesionSignature(createV9CohesionFixture({ spectator: true })) !== v9CohesionSignature(createV9CohesionFixture()) || 'the view is not rebuilt when the match is a watched one';
  });

  check('v99ad_w23_human_contributions', 'A human\'s challenge win, sale and craft are added to their contribution record (team end screen: "$0 earned • 0 challenges" after eight wins)', () => {
    const one = v99HumanContributionAfter(undefined, 'challenge', 540);
    if (one.moneyEarned !== 540 || one.challengesCompleted !== 1 || one.craftedValue !== 0 || one.regionsInvested !== 0) return JSON.stringify(one);
    const two = v99HumanContributionAfter(one, 'sale', 165.4);
    const three = v99HumanContributionAfter(two, 'craft', v99CraftContributionValue(750, 0.2));
    const four = v99HumanContributionAfter({ ...three, regionsInvested: 780, supportGiven: 2 }, 'challenge', -5);
    if (two.moneyEarned !== 705 || two.challengesCompleted !== 1 || three.craftedValue !== 900 || three.moneyEarned !== 705) return JSON.stringify([two, three]);
    return (four.challengesCompleted === 2 && four.moneyEarned === 705 && four.regionsInvested === 780 && four.supportGiven === 2 && v99CraftContributionValue(undefined, undefined) === 0 && one !== two) || JSON.stringify(four);
  });

  check('v99ad_w24_preview_counts_and_net_label', 'Region Preview: "N available • M done this season" from the Challenges window\'s list; the Most Money label says "net of loans" when a loan is owed', () => {
    const s = a1Settings();
    const all = v99RegionChallengeTally(a2Player(), 'TAS', a2World(), s);
    const names = v99OpenChallengesFor(a2Player(), 'TAS', a2World(), s).map(c => c.name);
    if (all.done !== 0 || all.open !== names.length || names.length < 2) return `fresh: ${JSON.stringify(all)} of ${names.length}`;
    const some = v99RegionChallengeTally(a2Player({ completedThisSeason: [names[0]], challengesCompleted: [names[0]] }), 'TAS', a2World(), s);
    const done = v99RegionChallengeTally(a2Player({ completedThisSeason: names, challengesCompleted: names }), 'TAS', a2World(), s);
    const newSeason = v99RegionChallengeTally(a2Player({ completedThisSeason: [], challengesCompleted: names }), 'TAS', a2World(), s);
    if (some.open !== names.length - 1 || some.done !== 1 || done.open !== 0 || done.done !== names.length || newSeason.open !== names.length || newSeason.done !== 0) return JSON.stringify([some, done, newSeason]);
    if (v99OpenChallengesFor(a2Player({ completedThisSeason: names, challengesCompleted: names }), 'TAS', a2World(), s).length !== done.open) return 'the preview and the advice disagree';
    if (v99RegionChallengeTallyText(done) !== `0 available • ${names.length} done this season` || v99RegionChallengeTally(a2Player(), 'Sydney', a2World(), s).open !== 0) return v99RegionChallengeTallyText(done);
    return (v99WinLabelWithDebtNote('Most Money', 'money', [0, 500]) === 'Most Money (net of loans)' && v99WinLabelWithDebtNote('Most Money', 'money', [0, 0]) === 'Most Money' && v99WinLabelWithDebtNote('Net Worth', 'netWorth', [500]) === 'Net Worth' && v99WinLabelWithDebtNote('Most Money', 'money', []) === 'Most Money') || 'net label';
  });

  check('v99ad_w25_low_cash_fixtures_still_execute', 'Every candidate the advice calls legal near zero cash, and with a loan, still passes its own checks in the executor', () => {
    const s = a1Settings();
    const failures = [
      ...a1ExecuteAllValid(() => a1Player({ money: 30 }), () => a1World(), s),
      ...a1ExecuteAllValid(() => wSpent({ money: 30 }), () => a1World(), s),
      ...a1ExecuteAllValid(() => a1Player({ money: 220 }), () => a1World(), s),
      ...a1ExecuteAllValid(() => a1Player({ money: 1983, loans: [wLoan(125)] }), () => a1World({ day: 8 }), s)
    ];
    return failures.length === 0 || failures.join(' | ');
  });

  check('v99ad_w26_due_repayment_is_first_on_the_card', 'On the play screen a due repayment outranks a challenge that "advances the goal"; a repayment that would leave cash tight does not', () => {
    const s = a1Settings({ totalDays: 10 });
    const objective = { id: 'win', sourceType: 'win_condition', sourceId: 'win', title: 'Goal: Finish with the most money', description: 'Win challenges to earn money.', priority: 10, progress: { completed: 0, total: 1 }, requirements: [], blockers: [], recommendedNextStep: { id: 'next', label: 'Take a challenge', actionType: 'challenge', navigation: null }, completionState: 'active' } as unknown as CurrentObjective;
    const setFor = (money: number, day: number) => {
      const candidates = a1Candidates(a2Player({ money, loans: [wLoan(125)] }), a2World({ day }), s);
      const ranked = rankContextualRecommendations(candidates, objective, { apRemaining: 3, cash: money, limit: 12, settings: s });
      return buildContextualActionSet({ rankedRecommendations: ranked, invalidCandidates: [], objective, attention: null, apRemaining: 3, isHumanTurn: true });
    };
    const due = setFor(1983, 7);
    const challenge = due.ranked.find(c => c.actionType === 'challenge');
    if (!challenge) return 'fixture: no challenge on the card';
    if (!due.recommended || due.recommended.actionType !== 'repay_emergency_loan') return `recommended: ${due.recommended ? due.recommended.label : 'none'} (${due.ranked.map(c => `${c.label} ${c.relevance}`).join(' | ')})`;
    if (due.recommended.relevance < challenge.relevance + V99_REPAY_FIRST_MARGIN || !due.recommended.scoreBreakdown.some(f => /stops the daily loan interest/.test(f.factor))) return `lift: repay ${due.recommended.relevance}, challenge ${challenge.relevance}`;
    const view = resolveV9GameplayCohesion(createV9CohesionFixture({ day: 7, totalDays: 10, cash: 1983, objective: { id: 'win', title: objective.title, completed: 0, total: 1, next: 'Take a challenge', blocked: false }, actions: { recommendedId: due.recommended.id, ranked: due.ranked } })).recommended;
    if (!view || view.label !== `Repay Loan (${fmtMoney(LOAN_AMOUNT)})` || view.cost !== `free action · ${fmtMoney(LOAN_AMOUNT)}` || view.doLabel !== 'Do It' || !/money minus what you owe/.test(view.why)) return `card: ${JSON.stringify(view)}`;
    const lastDay = setFor(620, 9);
    if (!lastDay.recommended || lastDay.recommended.actionType !== 'repay_emergency_loan') return `final day: ${lastDay.recommended ? lastDay.recommended.label : 'none'}`;
    const tight = setFor(700, 7);
    const tightRepay = tight.ranked.find(c => c.actionType === 'repay_emergency_loan');
    if (!tight.recommended || tight.recommended.actionType === 'repay_emergency_loan' || !tightRepay || tightRepay.scoreBreakdown.some(f => /stops the daily loan interest/.test(f.factor))) return `tight cash: ${tight.recommended ? tight.recommended.label : 'none'}`;
    const before = [createV9Candidate('a', 'A', { relevance: 120 }), createV9Candidate('b', 'B', { relevance: 80 })];
    v99RankDueRepaymentFirst(before);
    return (before[0].relevance === 120 && before[1].relevance === 80) || 'cards without a due repayment were re-ranked';
  });

  check('v99ad_w27_each_thing_said_once', 'Default layout: YOUR TURN and YOU\'RE PLAYING are each drawn once; the classic layout is untouched', () => {
    const mine = resolveV9GameplayCohesion(createV9CohesionFixture()).header;
    const rival = resolveV9GameplayCohesion(createV9CohesionFixture({ isHumanTurn: false, currentActorName: 'Scientist AI' })).header;
    const copilot = resolveV9GameplayCohesion(createV9CohesionFixture({ control: { owner: 'copilot', headline: 'Co-Pilot', copilotHoldsControl: true, rescue: false, actionProgress: null, currentActionLabel: null } })).header;
    const watched = resolveV9GameplayCohesion(createV9CohesionFixture({ spectator: true, currentActorName: 'Tourist AI' })).header;
    const d = (header: typeof mine, pillDocked: boolean, classicLayout: boolean = false) => { const r = v99HeaderDeclutter({ classicLayout, pillDocked, header }); return `${r.turnLabel ? 'T' : '-'}${r.controlChip ? 'C' : '-'}`; };
    const got = [d(mine, true), d(mine, false), d(rival, true), d(copilot, true), d(watched, true), d(mine, true, true), d(rival, true, true)];
    // my turn: both left to the pill and the control strip; no pill that says YOUR TURN (Single Player, Scenario Mode, teams): the label stays;
    // rival's turn: the label names the rival, the "WAITING FOR" chip only repeats it; Co-Pilot / WATCHING chips stay.
    return got.join() === 'TC,-C,-C,T-,--,--,--' || got.join();
  });

  check('v99ad_w30_copilot_in_control_keeps_the_loan_order', 'With the Co-Pilot in control and a Background AI handoff: a due repayment is still the first move, and a loan outside real danger stays under the wage', () => {
    const s = a1Settings();
    const rival = a1Rival();
    const move = (actionType: string): BackgroundMoveRef => ({ actionId: `m_${actionType}`, label: actionType, actionType, reason: 'prepared' });
    const handoff = (types: string[], avoidDebt: boolean = false): Pick<BackgroundCoPilotHandoffPackage, 'status' | 'recommendedSequence' | 'focusRegion' | 'avoidDebt' | 'reserve'> => ({ status: 'ready', recommendedSequence: types.map(move), focusRegion: null, avoidDebt, reserve: 250 });
    const run = (player: A1Obj, world: A1Obj, session: CoPilotTakeoverSession | null): CoPilotCandidateEvaluationResult => generateCoPilotPlayerActionCandidates(createCoPilotRuntimeContext(player, world, s, session, { player, ai: rival }, rival));
    const active = v9TestSession({ status: 'active' });
    const util = (list: CoPilotActionCandidate[], type: string): number => { const c = a1Find(list, type); return c && c.isValid ? c.utilityScore : NaN; };
    // 1. a charged loan, cash to spare, and a handoff that prepared other moves (they collect +12 / +6)
    for (const avoidDebt of [false, true]) {
      const debtor = a1Player({ money: 1983, loans: [wLoan(125)] });
      const taken = run(debtor, a1World({ day: 8, backgroundAI: { coPilotHandoffPackage: handoff(['work', 'challenge', 'travel', 'buy_market'], avoidDebt) } }), active);
      const repay = a1Find(taken.candidates, 'repay_emergency_loan');
      if (!repay || !repay.isValid || repay.v99LoanRank !== 'first') return `avoidDebt ${String(avoidDebt)}: repay ${repay ? `${String(repay.isValid)} ${String(repay.v99LoanRank)}` : 'missing'}`;
      if (!(util(taken.candidates, 'work') > 70)) return `the handoff did not re-score the pool (work ${util(taken.candidates, 'work')})`;
      const others = taken.candidates.filter(c => c.isValid && c !== repay).reduce((max, c) => Math.max(max, c.utilityScore), 0);
      if (!taken.topRecommendation || taken.topRecommendation.actionType !== 'repay_emergency_loan' || repay.utilityScore <= others || repay.utilityScore < V99_REPAY_FIRST_UTILITY) return `avoidDebt ${String(avoidDebt)}: top ${taken.topRecommendation ? taken.topRecommendation.title : 'none'}, repay ${repay.utilityScore} against ${others}`;
    }
    // 2. under the line with actions left, and a handoff that lists the loan before the wage
    const poor = a1Player({ money: 30 });
    const lifted = run(poor, a1World({ backgroundAI: { coPilotHandoffPackage: handoff(['emergency_loan', 'work']) } }), active);
    const loan = a1Find(lifted.candidates, 'emergency_loan');
    if (!loan || !loan.isValid || loan.v99LoanRank !== 'after_wage') return `loan with a session: ${loan ? `${String(loan.isValid)} ${String(loan.v99LoanRank)}` : 'missing'}`;
    if (!(util(lifted.candidates, 'work') > loan.utilityScore) || !lifted.topRecommendation || lifted.topRecommendation.actionType === 'emergency_loan') return `with a session: wage ${util(lifted.candidates, 'work')}, loan ${loan.utilityScore}, top ${lifted.topRecommendation ? lifted.topRecommendation.title : 'none'}`;
    // 3. the helper alone: only flagged loan moves move, only when something was re-scored past them
    const cand = (actionType: string, utilityScore: number, over?: Partial<CoPilotActionCandidate>): CoPilotActionCandidate => ({ id: actionType, category: 'x', categoryIndex: 3, categoryName: 'x', title: actionType, description: '', actionType, apCost: 0, costEstimate: 0, expectedOutcome: '', utilityScore, riskFactor: 0, rewardScore: 0, longTermScore: 0, expectedStateDelta: { cashDelta: 0, apDelta: 0 }, isValid: true, ...(over || {}) });
    const after = (pool: CoPilotActionCandidate[]): string => { v99KeepLoanOrder(pool); return pool.map(c => c.utilityScore).join(); };
    const got = [
      after([cand('challenge', 101), cand('repay_emergency_loan', 97, { v99LoanRank: 'first' }), cand('work', 82)]),           // lifted past the challenge
      after([cand('challenge', 101), cand('repay_emergency_loan', 82, { v99LoanRank: 'first' })]),                             // a handoff penalty is undone too
      after([cand('challenge', 95), cand('repay_emergency_loan', 97, { v99LoanRank: 'first' })]),                              // already first: unchanged
      after([cand('challenge', 101), cand('repay_emergency_loan', 71)]),                                                       // tight cash: stays where it is
      after([cand('challenge', 101), cand('repay_emergency_loan', 97, { v99LoanRank: 'first', isValid: false })]),             // not valid: untouched
      after([cand('work', 76), cand('emergency_loan', 82, { v99LoanRank: 'after_wage' })]),                                    // held under the wage
      after([cand('work', 70), cand('emergency_loan', 70, { v99LoanRank: 'after_wage' })]),                                    // equal: the list order decides, as before
      after([cand('work', 76), cand('emergency_loan', 102)]),                                                                  // real danger: untouched
      after([cand('work', 76, { isValid: false }), cand('emergency_loan', 82, { v99LoanRank: 'after_wage' })]),                // no wage on offer: untouched
      after([])
    ];
    const want = ['101,102,82', '101,102', '95,97', '101,71', '101,97', '76,75', '70,70', '76,102', '76,82', ''];
    if (JSON.stringify(got) !== JSON.stringify(want)) return JSON.stringify(got);
    // 4. without a session the numbers of w03 / w06 hold: the helper changes nothing where nothing was re-scored
    const plainRepay = a1Find(run(a1Player({ money: 1983, loans: [wLoan(125)] }), a1World({ day: 8, backgroundAI: { coPilotHandoffPackage: handoff(['challenge']) } }), null).candidates, 'repay_emergency_loan');
    const plainLoan = a1Find(run(a1Player({ money: 30 }), a1World({ backgroundAI: { coPilotHandoffPackage: handoff(['emergency_loan']) } }), null).candidates, 'emergency_loan');
    const dangerLoan = a1Find(run(wSpent({ money: 30 }), a1World(), null).candidates, 'emergency_loan');
    return (plainRepay !== undefined && plainRepay.utilityScore === V99_REPAY_FIRST_UTILITY && plainLoan !== undefined && plainLoan.utilityScore === 70 && dangerLoan !== undefined && dangerLoan.utilityScore === 90 && dangerLoan.v99LoanRank === undefined)
      || `no session: repay ${plainRepay ? plainRepay.utilityScore : 'missing'}, loan ${plainLoan ? plainLoan.utilityScore : 'missing'}, danger ${dangerLoan ? `${dangerLoan.utilityScore} ${String(dangerLoan.v99LoanRank)}` : 'missing'}`;
  });

  check('v99ad_w29_turn_label_stays_without_a_pill', 'Single Player and Scenario Mode draw no turn pill and the team pill names the actor, so the header keeps "YOUR TURN" there; the sticky turn row keeps its End Turn', () => {
    const mine = resolveV9GameplayCohesion(createV9CohesionFixture()).header;
    const docked = resolveTurnPillPresentation({ inPlayLayer: true, soloAiMatch: false, classicLayout: false });
    const says = [v99PillSaysYourTurn(docked, true, false), v99PillSaysYourTurn(docked, false, false), v99PillSaysYourTurn(docked, true, true), v99PillSaysYourTurn('floating', true, false), v99PillSaysYourTurn('none', true, false)];
    if (docked !== 'docked' || says.join() !== 'true,false,false,false,false') return `${docked}: ${says.join()}`;
    const hidden = (competitive: boolean, team: boolean, classicLayout: boolean = false): boolean => v99HeaderDeclutter({ classicLayout, pillDocked: v99PillSaysYourTurn(resolveTurnPillPresentation({ inPlayLayer: true, soloAiMatch: competitive && !team, classicLayout }), competitive, team), header: mine }).turnLabel;
    // rival match: the pill says YOUR TURN; no rival to take turns with, or a team pill: the header says it; classic: as V9.8
    const got = [hidden(true, false), hidden(false, false), hidden(true, true), hidden(true, false, true), hidden(false, false, true)];
    if (got.join() !== 'true,false,false,false,false') return `label hidden: ${got.join()}`;
    // The turn row is sticky from 1024 px up, so its End Turn serves the scroll positions where the header's is gone.
    const row = v99SplitQuickActions([{ id: 'challenges' }, { id: 'end_turn' }, { id: 'emergency_loan' }]);
    return (/\blg:sticky\b/.test(V99_TURN_ROW_CLASS) && row.endTurn !== null) || `row class "${V99_TURN_ROW_CLASS}", End Turn slot ${row.endTurn ? 'kept' : 'missing'}`;
  });

  check('v99ad_w28_decision_deadline_within_the_match', 'A decision\'s deadline is never a day the match does not have ("Decide by day 10" of a 10-day setting whose last day is 9)', () => {
    const got = [decisionDeadlineText(10, matchLengthInDays(10)), decisionDeadlineText(9, 9), decisionDeadlineText(8, 9), decisionDeadlineText(14, 29), decisionDeadlineText(12), decisionDeadlineText(12, null), decisionDeadlineText(12, 0)];
    const want = ['Decide by day 9 — the final day', 'Decide by day 9 — the final day', 'Decide by day 8', 'Decide by day 14', 'Decide by day 12', 'Decide by day 12', 'Decide by day 12'];
    return JSON.stringify(got) === JSON.stringify(want) || JSON.stringify(got);
  });

  // ---- Package W4B1: a regions match is advised as one ------------------------------------------------------------------
  const xFares: Record<string, number> = { NSW: 100, VIC: 150, SA: 300, NT: 220, WA: 400, TAS: 350, ACT: 120, QLD: 90 };
  const xStaked: string[] = [];
  const xHands: V99HumanDoItHandlers = { travel: () => undefined, sell: () => undefined, buy: () => false, buyEquipment: () => undefined, travelCost: to => xFares[to] ?? 200, stakeRegion: (region, amount) => { xStaked.push(`${region}:${amount}`); } };
  const xRegions = (over?: A1Obj): GameSettingsState => a1Settings({ winCondition: 'regions', ...(over || {}) });
  const xScreen = (player: A1Obj, world: A1Obj, settings: GameSettingsState, hands: V99HumanDoItHandlers | null = xHands): CoPilotCandidateEvaluationResult => generateCoPilotPlayerActionCandidates({ ...a1Context(player, world, settings), humanRules: { current: hands } });

  check('v99ad_x01_regions_goal_proposes_the_stake', 'On a "Most regions" goal the play screen\'s advice proposes the stake that takes the region the player stands in — the deposit handler\'s own minimum ($300 for an empty region, one more than the rival\'s stake otherwise) — first, and only with the cash for the stake, the reserve and the working cash', () => {
    const empty = xScreen(a2Player(), a2World(), xRegions());
    const claim = a1Find(empty.candidates, 'region_deposit');
    if (!claim || !claim.isValid || claim.title !== 'Claim Queensland — stake $300' || claim.costEstimate !== 300 || claim.targetId !== 'QLD' || claim.utilityScore !== V99_REGION_STAKE_UTILITY || a1Obj(claim.parameters).amount !== 300 || a1Obj(claim.parameters).region !== 'QLD') return `empty region: ${claim ? `${claim.title} valid ${String(claim.isValid)} ${claim.invalidationReason || ''} $${claim.costEstimate}` : 'no stake candidate'}`;
    if (!empty.topRecommendation || empty.topRecommendation.actionType !== 'region_deposit') return `not first: ${empty.topRecommendation ? empty.topRecommendation.title : 'none'}`;
    if (claim.apCost !== getActionPointCost('regional_deposit', xRegions(), false) || !String(claim.adviceReason).includes('you hold 0, Rival 0')) return `cost ${claim.apCost} / reason ${String(claim.adviceReason)}`;
    const held = a1Find(xScreen(a2Player(), a2World({ regionDeposits: { QLD: { ai: 300 }, NSW: { ai: 450 } } }), xRegions()).candidates, 'region_deposit');
    const back = a1Find(xScreen(a2Player(), a2World({ regionDeposits: { QLD: { player: 300, ai: 500 } } }), xRegions()).candidates, 'region_deposit');
    const tied = a1Find(xScreen(a2Player(), a2World({ regionDeposits: { QLD: { player: 300, ai: 300 } } }), xRegions()).candidates, 'region_deposit');
    const titles = [held ? `${held.title}|${held.costEstimate}` : '-', back ? `${back.title}|${back.costEstimate}` : '-', tied ? `${tied.title}|${tied.costEstimate}` : '-'];
    const want = ['Take Queensland from Rival — stake $301|301', 'Take back Queensland — stake $201|201', 'Secure Queensland — stake $1 more|1'];
    if (JSON.stringify(titles) !== JSON.stringify(want) || !held || !String(held.adviceReason).includes('one region more for you, one fewer for them')) return JSON.stringify(titles);
    // the amounts are the ones the deposit handler accepts
    const accepted = [[{}, 300], [{ QLD: { ai: 300 }, NSW: { ai: 450 } }, 301], [{ QLD: { player: 300, ai: 500 } }, 201], [{ QLD: { player: 300, ai: 300 } }, 1]].every(([deposits, amount]) => getRequiredDepositToControl(sanitizeRegionDeposits(deposits), 'QLD', 'player') === amount);
    if (!accepted) return 'the proposed stake is not the price of control';
    // short of cash: listed with what is missing, never proposed
    const short = a1Find(xScreen(a2Player({ money: 600 }), a2World(), xRegions()).candidates, 'region_deposit');
    if (!short || short.isValid || !String(short.invalidationReason).includes('earn $50 more first')) return `short of cash: ${short ? `${String(short.isValid)} ${String(short.invalidationReason)}` : 'missing'}`;
    const exact = a1Find(xScreen(a2Player({ money: v99StakeCashNeeded(300, 250) }), a2World(), xRegions()).candidates, 'region_deposit');
    if (!exact || !exact.isValid || v99StakeCashNeeded(300, 250) !== 650) return `at the line: ${exact ? String(exact.invalidationReason) : 'missing'}`;
    return true;
  });

  check('v99ad_x02_stake_only_where_it_belongs', 'No stake is proposed on a money goal, in Grand Tour, in Negotiation mode, for a region the player already controls, or to the Co-Pilot in control (whose engine deposit would not book control)', () => {
    const stake = (list: CoPilotActionCandidate[]) => a1Find(list, 'region_deposit') !== undefined;
    const got = [
      stake(xScreen(a2Player(), a2World(), a1Settings()).candidates),
      stake(xScreen(a2Player(), a2Tour([]), xRegions()).candidates),
      stake(xScreen(a2Player(), a2World(), xRegions({ negotiationMode: true })).candidates),
      stake(xScreen(a2Player(), a2World({ regionDeposits: { QLD: { player: 300 } } }), xRegions()).candidates),
      stake(a1Candidates(a2Player(), a2World(), xRegions())),
      stake(xScreen(a2Player(), a2World(), xRegions(), { ...xHands, stakeRegion: undefined }).candidates),
      stake(xScreen(a2Player(), a2World({ selectedMode: 'single' }), xRegions()).candidates)
    ];
    const active = [v99RegionsGoalActive(a2World(), xRegions()), v99RegionsGoalActive(a2World(), a1Settings()), v99RegionsGoalActive(a2Tour([]), xRegions()), v99RegionsGoalActive(a2World(), xRegions({ negotiationMode: true })), v99RegionsGoalActive(null, xRegions()), v99RegionsGoalActive(a2World(), null)];
    const keys = [v99RegionOwnerKey(a2World(), a2Player()), v99RegionOwnerKey(a2World({ selectedMode: 'team_human_ai_vs_ai_ai' }), a2Player({ teamId: 'team_player' })), v99RegionOwnerKey(a2World({ selectedMode: 'team_human_ai_vs_ai_ai' }), a2Player()), v99RegionOwnerKey(null, null)];
    // Single Player Mode has nobody to hold the other regions: the card counts the player's only
    const reasonIn = (mode: string) => String((a1Find(xScreen(a2Player(), a2World({ selectedMode: mode }), xRegions()).candidates, 'region_deposit') || { adviceReason: 'no stake candidate' }).adviceReason);
    const reasons = [reasonIn('single'), reasonIn('ai'), reasonIn('scenario'), reasonIn('team_human_ai_vs_ai_ai')];
    const counts = reasons.map(r => r.slice(r.lastIndexOf('(')));
    const allHeld = Object.keys(REGIONS).reduce<A1Obj>((all, code) => ({ ...all, [code]: { player: 300 } }), {});
    const holding = [v99RegionsNextStep(a2Player(), a2World({ selectedMode: 'single', regionDeposits: allHeld }), xRegions()), v99RegionsNextStep(a2Player(), a2World({ regionDeposits: allHeld }), xRegions())].map(s => (s ? s.detail.includes('rival') : null));
    const rivals = ['single', 'ai', 'grand_tour', 'scenario', 'team_human_ai_vs_ai_ai', 'team_ai_vs_ai', ''].map(mode => v99RegionsMatchHasRival({ selectedMode: mode })).concat(v99RegionsMatchHasRival(null));
    return (got.join() === 'false,false,false,false,false,false,true' && active.join() === 'true,false,false,false,false,false' && keys.join() === 'player,team_player,team_player,player'
      && counts.join('|') === '(you hold 0)|(you hold 0, Rival 0)|(you hold 0, Rival 0)|(you hold 0, the rival team 0)' && !/rival/i.test(reasons[0]) && holding.join() === 'false,true'
      && rivals.join() === 'false,true,true,true,true,true,false,false')
      || JSON.stringify({ got, active, keys, counts, holding, rivals });
  });

  check('v99ad_x03_next_region_is_the_cheapest_way_ahead', 'Once the player holds the region it stands in, the journey goes where one more region costs least: an empty region, or one the rival took when winning it back is cheaper per region gained; only within reach of the cash, and never while there is something to take here', () => {
    const trip = (deposits: A1Obj, money: number = 3000, region: string = 'QLD') => v99PlanRegionTrip({ actor: a2Player({ money, currentRegion: region }), world: a2World({ regionDeposits: deposits }), settings: xRegions(), cash: money, reserve: 250, rivalName: 'Rival', fare: to => xFares[to] ?? 200 });
    const emptyMap = trip({ QLD: { player: 300 } });                                             // every other region is empty: the cheapest fare
    const rivalNear = trip({ QLD: { player: 300 }, VIC: { ai: 300 } });                          // VIC: (150 + 301) / 2 = 225.5 a region; NSW: 100 + 300 = 400
    const outStaked = trip({ QLD: { player: 300 }, SA: { player: 300, ai: 400 }, VIC: { ai: 300 } }); // SA: (300 + 101) / 2 = 200.5
    const dearRival = trip({ QLD: { player: 300 }, VIC: { ai: 2000 } });                         // VIC: (150 + 2001) / 2 — the empty region is cheaper
    const got = [emptyMap ? `${emptyMap.target}:${emptyMap.required}` : '-', rivalNear ? `${rivalNear.target}:${rivalNear.required}` : '-', outStaked ? `${outStaked.target}:${outStaked.required}` : '-', dearRival ? `${dearRival.target}:${dearRival.required}` : '-'];
    if (got.join() !== 'NSW:300,VIC:301,SA:101,NSW:300') return got.join();
    if (!rivalNear || !rivalNear.reason.includes('counts twice') || !outStaked || !outStaked.reason.includes('out-staked you in South Australia') || !emptyMap || !emptyMap.reason.includes('New South Wales can be claimed for $300')) return `reasons: ${[emptyMap && emptyMap.reason, rivalNear && rivalNear.reason, outStaked && outStaked.reason].join(' | ')}`;
    // reach: fare + stake + reserve + working cash; one dollar short and there is no journey for a region
    const reach = [trip({ QLD: { player: 300 } }, 100 + 650), trip({ QLD: { player: 300 } }, 100 + 649), trip({}, 3000), v99PlanRegionTrip({ actor: a2Player(), world: a2World({ regionDeposits: { QLD: { player: 300 } } }), settings: a1Settings(), cash: 3000, reserve: 250, fare: () => 100 })];
    if (reach.map(r => (r ? r.target : '-')).join() !== 'NSW,-,-,-') return `reach: ${reach.map(r => (r ? r.target : '-')).join()}`;
    // on the play screen: the travel card is that journey, above a journey to open challenges, and never while a stake is on offer here
    const holding = xScreen(a2Player({ money: 3000 }), a2World({ regionDeposits: { QLD: { player: 300 }, VIC: { ai: 300 } } }), xRegions());
    const go = a1Find(holding.candidates, 'travel');
    const first = xScreen(a2Player({ money: 3000 }), a2World(), xRegions());
    const firstTrip = a1Find(first.candidates, 'travel');
    return (go !== undefined && go.isValid && go.targetId === 'VIC' && go.utilityScore === V99_REGION_TRIP_UTILITY && String(go.adviceReason).includes('counts twice') && go.costEstimate === 150
      && firstTrip !== undefined && firstTrip.utilityScore < V99_REGION_TRIP_UTILITY && V99_REGION_TRIP_UTILITY > 84 && V99_REGION_STAKE_UTILITY > 95)
      || `travel card: ${go ? `${String(go.targetId)} ${go.utilityScore} ${String(go.adviceReason)}` : 'missing'} / before the claim: ${firstTrip ? firstTrip.utilityScore : 'missing'}`;
  });

  check('v99ad_x04_do_it_presses_the_deposit', '"Do It" on a stake runs the play screen\'s own deposit with the region and the amount on the card; without that handler (the Co-Pilot in control) or without an amount it runs nothing', () => {
    xStaked.length = 0;
    const claim = a1Find(xScreen(a2Player(), a2World({ regionDeposits: { QLD: { ai: 300 } } }), xRegions()).candidates, 'region_deposit');
    if (!claim) return 'no stake candidate';
    const route = v99HumanDoItRoute(claim.actionType);
    const ran = [v99RunHumanDoIt(route, xHands, claim), v99RunHumanDoIt('region_deposit', { ...xHands, stakeRegion: undefined }, claim), v99RunHumanDoIt('region_deposit', xHands, { targetId: 'QLD', parameters: { region: 'QLD', amount: 0 } }), v99RunHumanDoIt('region_deposit', xHands, { targetId: 'QLD', parameters: {} })];
    return (route === 'region_deposit' && ran.join() === 'true,false,false,false' && xStaked.join() === 'QLD:301' && v99DoItSignature(claim) === 'region_deposit:QLD:' && v99HumanDoItRoute('cashout_region') === 'canonical')
      || JSON.stringify({ route, ran, xStaked });
  });

  check('v99ad_x05_regions_next_step', 'The focus card of a regions match names the next step: the stake here, the cash it still takes, the journey to the next region, or holding what is held; a money match keeps its own steps', () => {
    const step = (player: A1Obj, world: A1Obj, settings: GameSettingsState = xRegions()) => v99WinObjectiveNextStep(String(settings.winCondition), player, world, settings, 3);
    const everything = Object.keys(REGIONS).reduce<A1Obj>((all, code) => ({ ...all, [code]: { player: 300 } }), {});
    const rows = [
      step(a2Player(), a2World()), step(a2Player(), a2World({ regionDeposits: { QLD: { ai: 300 } } })), step(a2Player({ money: 500 }), a2World()),
      step(a2Player({ money: 3000 }), a2World({ regionDeposits: { QLD: { player: 300 } } })), step(a2Player({ money: 400 }), a2World({ regionDeposits: { QLD: { player: 300 } } })),
      step(a2Player(), a2World({ regionDeposits: everything })), step(a2Player(), a2World(), a1Settings())
    ];
    const got = rows.map(r => `${r.label}|${String(r.actionType)}`);
    const want = ['Claim Queensland — stake $300|region_deposit', 'Take Queensland — stake $301|region_deposit', 'Earn the $300 stake for Queensland|challenge', `${rows[3].label}|travel`, 'Earn cash for the next stake|challenge', 'Hold your regions|null', 'Take a challenge here|challenge'];
    if (JSON.stringify(got) !== JSON.stringify(want) || !/^Travel to .+ and stake \$300$/.test(rows[3].label)) return JSON.stringify(got);
    if (step(a2Player(), a2World(), xRegions({ negotiationMode: true })).label !== 'Contest a region') return 'Negotiation mode lost the generic regions step';
    const focus = resolveCurrentObjective(a2World(), xRegions(), a2Player(), null);
    return (focus.sourceType === 'win_condition' && focus.recommendedNextStep !== null && focus.recommendedNextStep.label === 'Claim Queensland — stake $300' && focus.recommendedNextStep.actionType === 'region_deposit') || `focus: ${focus.sourceType} ${JSON.stringify(focus.recommendedNextStep)}`;
  });

  check('v99ad_x06_match_goal_stays_the_focus', 'A stake where the player stands no longer replaces the match goal: the focus stays on the win condition with the region as a side note; a region tracked by hand is still the focus, and under it only a stake there or the journey there "advances" it — never a day of wages', () => {
    const s = a1Settings();
    const world = a2World({ regionDeposits: { QLD: { player: 300 } } });
    const auto = resolveCurrentObjective(world, s, a2Player(), null);
    if (auto.sourceType !== 'win_condition' || !auto.description.includes('Side note — Hold the highest deposit in QLD (you $300 vs rival $0)') || !auto.requirements.some(r => r.id === 'region_note' && r.satisfied) || auto.completionState !== 'active') return `automatic focus: ${auto.sourceType} "${auto.title}" — ${auto.description}`;
    const contested = resolveCurrentObjective(a2World({ regionDeposits: { QLD: { player: 300, ai: 500 } } }), s, a2Player(), null);
    if (contested.sourceType !== 'win_condition' || contested.completionState !== 'active' || !contested.requirements.some(r => r.id === 'region_note' && !r.satisfied)) return `out-staked: ${contested.sourceType} ${contested.completionState}`;
    const plain = resolveCurrentObjective(a2World(), s, a2Player(), null);
    if (plain.sourceType !== 'win_condition' || plain.requirements.length !== 1 || plain.description.includes('Side note')) return 'a match with no stake gained a side note';
    const tracked = resolveCurrentObjective(world, s, a2Player(), { id: 'ctrl_QLD', sourceType: 'region_control', sourceId: 'QLD', title: 'Control Queensland' });
    if (tracked.sourceType !== 'region_control' || tracked.title !== 'Control Queensland') return `tracked by hand: ${tracked.sourceType}`;
    if (v99MatchGoalWithRegionNote(null, tracked) !== tracked || v99MatchGoalWithRegionNote(plain, null) !== plain || v99MatchGoalWithRegionNote(null, null) !== null) return 'the note helper does not fall back';
    const align = [
      v99RegionGoalAlignment(tracked, { actionType: 'work' }, 24), v99RegionGoalAlignment(tracked, { actionType: 'region_deposit', targetId: 'QLD' }, 49), v99RegionGoalAlignment(tracked, { actionType: 'travel', targetId: 'QLD' }, 16),
      v99RegionGoalAlignment(tracked, { actionType: 'travel', targetId: 'NSW' }, 16), v99RegionGoalAlignment(plain, { actionType: 'work' }, 24), v99RegionGoalAlignment(null, { actionType: 'work' }, 24)
    ];
    if (align.join() !== '0,49,16,0,24,24') return `alignment: ${align.join()}`;
    const ranked = rankContextualRecommendations(a1Candidates(a2Player(), world, s), tracked, { apRemaining: 3, cash: 1000, limit: 12, settings: s, actor: a2Player(), state: world });
    const wage = ranked.find(r => r.actionType === 'work');
    return (wage !== undefined && wage.objectiveAlignment === 0 && !wage.whyPoints.some(w => w.includes('Control Queensland'))) || `wages under a tracked region: ${wage ? `${wage.objectiveAlignment} ${wage.whyPoints.join('; ')}` : 'not ranked'}`;
  });

  // ---- Package W4B1: the Co-Pilot in control makes a due free move before it ends the turn --------------------------
  check('v99ad_x07_free_move_at_turn_end_table', 'With no action left the Co-Pilot still makes a repayment that is due or takes a loan in real danger — the best one first, never the same one twice, two at most; a repayment in tight cash, a loan outside danger, a sale and turn bookkeeping are left alone', () => {
    const cand = (actionType: string, utilityScore: number, over?: Partial<CoPilotActionCandidate>): CoPilotActionCandidate => ({ id: actionType, category: 'x', categoryIndex: 3, categoryName: 'x', title: actionType, description: '', actionType, apCost: 0, costEstimate: 0, expectedOutcome: '', utilityScore, riskFactor: 0, rewardScore: 0, longTermScore: 0, expectedStateDelta: { cashDelta: 0, apDelta: 0 }, isValid: true, ...(over || {}) });
    const pick = (list: CoPilotActionCandidate[], taken: string[] = []): string => { const c = v99FreeMoveAtTurnEnd({ candidates: list }, taken); return c ? c.actionType : '-'; };
    const repay = cand('repay_emergency_loan', 97, { v99LoanRank: 'first' }), danger = cand('emergency_loan', 90);
    const got = [
      pick([cand('work', 70, { apCost: 1 }), repay]), pick([danger, repay]), pick([danger]), pick([repay], ['repay_emergency_loan:']), pick([repay, danger], ['repay_emergency_loan:']),
      pick([repay, danger], ['repay_emergency_loan:', 'emergency_loan:']), pick([cand('repay_emergency_loan', 71)]), pick([cand('emergency_loan', 70, { v99LoanRank: 'after_wage' })]),
      pick([cand('sell', 80), cand('end_turn_prep', 60), cand('conserve_ap', 65)]), pick([{ ...repay, isValid: false }]), pick([{ ...repay, apCost: 1 }]), pick([]), v99FreeMoveAtTurnEnd(null, []) === null ? '-' : 'x'
    ];
    const want = ['repay_emergency_loan', 'repay_emergency_loan', 'emergency_loan', '-', 'emergency_loan', '-', '-', '-', '-', '-', '-', '-', '-'];
    const taken = [v99FreeMovesTaken({ v99FreeMovesAtTurnEnd: { turnKey: 'player:8', signatures: ['a:', 'b:'] } }, 'player:8').join(), v99FreeMovesTaken({ v99FreeMovesAtTurnEnd: { turnKey: 'player:7', signatures: ['a:'] } }, 'player:8').join(), v99FreeMovesTaken({}, 'player:8').join(), v99FreeMovesTaken(null, 'player:8').join()];
    return (JSON.stringify(got) === JSON.stringify(want) && taken.join('|') === 'a:,b:|||' && V99_FREE_MOVES_AT_TURN_END === 2 && v99FreeMoveSignature(repay) === 'repay_emergency_loan:') || JSON.stringify({ got, taken });
  });

  check('v99ad_x08_copilot_repays_after_the_last_action', 'The takeover step, out of actions: a due repayment is carried out and the step asks to run once more; the second time nothing is due and the turn ends; with nothing due the turn ends at once, as before; the last action of a turn hands on to the due repayment instead of ending the turn', () => {
    COPILOT_COMMITTED_ACTION_TOKENS.clear();
    const coPilot: CoPilotSettings = { ...createDefaultCoPilotSettings(), coPilotEnabled: true, authorityMode: 'full_co_pilot', maxActionsPerTurn: 3, minimumConfidenceThreshold: 0 };
    const s = a1Settings({ coPilotSettings: coPilot, playerActionsPerDay: 3, actionLimitsEnabled: true });
    const cand = (actionType: string, utilityScore: number, apCost: number, over?: Partial<CoPilotActionCandidate>): CoPilotActionCandidate => ({ id: `x08_${actionType}`, category: 'loans_and_credit', categoryIndex: 3, categoryName: 'x', title: actionType, description: '', actionType, apCost, costEstimate: 0, expectedOutcome: '', utilityScore, riskFactor: 0, rewardScore: 0, longTermScore: 0, expectedStateDelta: { cashDelta: 0, apDelta: -apCost }, isValid: true, ...(over || {}) });
    const evaluation = (list: CoPilotActionCandidate[]): CoPilotCandidateEvaluationResult => ({ candidates: list, topRecommendation: list.filter(c => c.isValid).sort((a, b) => b.utilityScore - a.utilityScore)[0] || null, saferAlternative: null, bestLongTermAlternative: null, aggressiveAlternative: null, categoriesEvaluatedCount: 13 });
    const used = (ctx: unknown): number => { const player = v99IsRecord(ctx) && v99IsRecord(ctx.player) ? ctx.player : {}; return Number(player.actionsUsedThisTurn) || 0; };
    // the loan becomes "due" once the last action is spent (as when that action's winnings make it affordable)
    const offers = (repayDue: boolean) => (ctx: unknown): CoPilotCandidateEvaluationResult => {
      const left = 3 - used(ctx);
      return evaluation([cand('work', 70, 1, { isValid: left >= 1, invalidationReason: left >= 1 ? undefined : 'Insufficient Action Points' }), ...(repayDue && left <= 0 ? [cand('repay_emergency_loan', V99_REPAY_FIRST_UTILITY, 0, { v99LoanRank: 'first' })] : [])]);
    };
    const log: string[] = [];
    const execute = ((ctx: { gameState?: unknown; player?: unknown }, intent: { actionId?: string; actionType?: string }) => {
      const before = v99IsRecord(ctx.player) ? ctx.player : {};
      const player = { ...before, actionsUsedThisTurn: used(ctx) + (intent.actionType === 'work' ? 1 : 0) };
      log.push(String(intent.actionType));
      return { updatedState: { ...(v99IsRecord(ctx.gameState) ? ctx.gameState : {}), player }, updatedPlayer: player, executionResult: { actionId: intent.actionId, actionType: intent.actionType, status: 'verified', success: true, verifiedDeltas: { apDelta: intent.actionType === 'work' ? -1 : 0 } } };
    }) as unknown as typeof executeCoPilotActionIntent;
    const pass = (() => ({ isValid: true, valid: true })) as unknown as typeof validateTakeoverActionWith10PointPass;
    const state = (usedActions: number): A1Obj => { const player = a1Player({ money: 1983, actionsUsedThisTurn: usedActions, loans: [wLoan(125)] }); return a1World({ day: 8, turnCounter: 8, player, gameSettings: s }); };
    const step = (world: A1Obj, session: CoPilotTakeoverSession, repayDue: boolean) => runCoPilotAutonomousStep({ gameState: world, player: a1Obj(world.player), gameSettings: s, session, settings: coPilot, generateCandidates: offers(repayDue) as unknown as typeof generateCoPilotPlayerActionCandidates, executeIntent: execute, validatePass: pass });
    const session = () => initiateCoPilotTakeover(state(0), { id: 'x08', type: 'tactical_optimization', title: 'T', description: 'T', confidenceScore: 90, reasoningSummary: 'T', multiTurnPlanSequence: [], teachingExplanation: 'T', targetActorId: 'player', generatedTurn: 8, priorityWeight: 1, category: 'economy' }, { id: 'x08_obj', actorId: 'player', type: 'rebuild_team_economy', description: 'T', priority: 'high', targetMetrics: {}, maxTurns: 10, maxSpendAllowed: 10000, allowedActionCategories: [], status: 'active', progressPercentage: 0, targetTurn: 10, createdTurn: 1 }, 'continuous', coPilot);
    // A whole turn as the controller runs it: step until the step says stop, then one more step (what End Turn would find).
    const play = (repayDue: boolean): { steps: string[]; after: string; made: string; log: string } => {
      COPILOT_COMMITTED_ACTION_TOKENS.clear();
      log.length = 0;
      let world = state(0), live = session();
      const steps: string[] = [];
      for (let i = 0; i < 8; i++) {
        const r = step(world, live, repayDue);
        steps.push(`${r.kind}:${String(r.actionType || r.reason || '')}:${r.continueTurn ? 'go' : 'stop'}`);
        world = r.gameState; live = r.session;
        if (!r.continueTurn) break;
      }
      const extra = step(world, live, repayDue);
      const made = live.v99FreeMovesAtTurnEnd;
      COPILOT_COMMITTED_ACTION_TOKENS.clear();
      return { steps, after: `${extra.kind}:${String(extra.reason || '')}`, made: made ? made.signatures.join() : '', log: log.join() };
    };
    // 1. the last action hands on to the repayment that became due; it is made once, then the turn ends
    const due = play(true);
    const wantDue = ['action_committed:work:go', 'action_committed:work:go', 'action_committed:work:go', 'action_committed:repay_emergency_loan:stop'];
    if (JSON.stringify(due.steps) !== JSON.stringify(wantDue) || due.after !== 'end_turn:ap_exhausted' || due.made !== 'repay_emergency_loan:' || due.log !== 'work,work,work,repay_emergency_loan') return `repayment due: ${JSON.stringify(due)}`;
    // 2. nothing due: the turn ends with the last action, as before
    const plain = play(false);
    const wantPlain = ['action_committed:work:go', 'action_committed:work:go', 'action_committed:work:stop'];
    return (JSON.stringify(plain.steps) === JSON.stringify(wantPlain) && plain.after === 'end_turn:ap_exhausted' && plain.made === '' && plain.log === 'work,work,work') || `nothing due: ${JSON.stringify(plain)}`;
  });

  // ---- Package W4B1 (leftovers 11 and 17) ------------------------------------------------------------------------------
  check('v99ad_x09_why_answer_in_the_players_words', 'The "Why?" answer of a recommendation is built from that recommendation — its own reason, its cost, what it brings — and ends by saying what "Do It" does, in plain words (no "canonical executor")', () => {
    const s = xRegions();
    const world = a2World();
    const ranked = rankContextualRecommendations(xScreen(a2Player(), world, s).candidates, resolveCurrentObjective(world, s, a2Player(), null), { apRemaining: 3, cash: 1000, limit: 12, settings: s, actor: a2Player(), state: world });
    const set = buildContextualActionSet({ rankedRecommendations: ranked, invalidCandidates: [], objective: resolveCurrentObjective(world, s, a2Player(), null), attention: null, apRemaining: 3, isHumanTurn: true });
    const stake = set.ranked.find(c => c.actionType === 'region_deposit'), wager = set.ranked.find(c => c.actionType === 'challenge');
    if (!stake || !wager || !set.recommended || set.recommended.id !== stake.id) return `ranked: ${set.ranked.map(c => c.label).join(' / ')}`;
    const control = derivePlayerControlState({ gameSettings: s, gameState: world, takeoverSession: null, isHumanTurn: true });
    const whyStake = buildWhyActionIntelligenceAnswer({ query: 'q', candidate: stake, actionSet: set, control }).lines.join(' | ');
    const whyWager = buildWhyActionIntelligenceAnswer({ query: 'q', candidate: wager, actionSet: set, control }).lines.join(' | ');
    const ok = whyStake.includes('$300 is the stake that takes control of Queensland') && whyStake.includes('Cost: $300') && whyStake.includes('You control Queensland') && whyStake.includes('spends nothing if it is not')
      && /\d+% to win \$[\d,]+ on a \$\d+ wager/.test(whyWager) && whyWager.includes('the roll decides') && !/canonical executor|Guardian protections/.test(whyStake + whyWager);
    return ok || `${whyStake} ### ${whyWager}`;
  });
  check('v99ad_x10_team_plan_of_a_watched_match', 'The "Team plan" block of a match the human only watches names the lead AI instead of saying "You"; a played match keeps "You"', () => {
    const team = { mission: 'Hold the coast', you: 'No active task', mates: [{ name: 'Scientist AI', focus: 'Team income' }], issue: null, youName: 'Tourist AI' };
    const watched = resolveV9GameplayCohesion(createV9CohesionFixture({ spectator: true, teamMode: true, team })).team;
    const played = resolveV9GameplayCohesion(createV9CohesionFixture({ teamMode: true, team })).team;
    const unnamed = resolveV9GameplayCohesion(createV9CohesionFixture({ spectator: true, teamMode: true, team: { ...team, youName: null } })).team;
    return (watched !== null && watched.lines[0] === 'Tourist AI — No active task' && played !== null && played.lines[0] === 'You — No active task' && unnamed !== null && unnamed.lines[0] === 'Lead AI — No active task'
      && v99TeamPlanLeadLabel(false, 'Tourist AI') === 'You' && v99TeamPlanLeadLabel(undefined, null) === 'You') || JSON.stringify({ watched, played, unnamed });
  });
  // ---- W4A (final review) ----------------------------------------------------------------------------------------------
  check('v99ad_z01_tourist_retry_is_advised', 'f3-01: a failed challenge, a Tourist with a use left and no actions: the top card is the free retry (same wager, +20%), not End Turn; no offer = no card', () => {
    const s = a1Settings();
    const failed = { challenge: { name: 'Explore Daintree Rainforest', type: 'physical', difficulty: 3, reward: 3 }, wager: 500, approachPlan: null };
    const tourist = { character: { name: 'Tourist' }, specialAbilityUses: 1 };
    const offer = v99TouristRetryOffer(failed, tourist);
    const none = [v99TouristRetryOffer(null, tourist), v99TouristRetryOffer(failed, { character: { name: 'Explorer' }, specialAbilityUses: 1 }), v99TouristRetryOffer(failed, { character: { name: 'Tourist' }, specialAbilityUses: 0 }), v99TouristRetryOffer({ ...failed, wager: 0 }, tourist)];
    if (!offer || none.some(o => o !== null)) return `offer: ${JSON.stringify({ offer, none })}`;
    const retry = v99BuildTouristRetryCandidate({ offer, actor: a2Player({ money: 1724 }), world: a2World(), settings: s, rival: null, cash: 1724, makeId: (n, slug) => `c${n}_${slug}`, liveChance: () => 0.62 });
    const p = a1Obj(retry.parameters);
    if (!retry.isValid || retry.apCost !== 0 || retry.costEstimate !== 500 || p.touristRetry !== true || Math.abs(Number(p.successChance) - 0.82) > 1e-9 || !retry.title.startsWith('Retry Explore Daintree Rainforest (+20%, no action) — wager $500') || !v99IsTouristRetry(retry)) return `candidate: ${retry.title} ${JSON.stringify(p)}`;
    const capped = v99BuildTouristRetryCandidate({ offer, actor: a2Player(), world: a2World(), settings: s, rival: null, cash: 1724, makeId: (n, slug) => `c${n}_${slug}`, liveChance: () => 0.9 });
    const risky = v99BuildTouristRetryCandidate({ offer, actor: a2Player(), world: a2World(), settings: s, rival: null, cash: 1724, makeId: (n, slug) => `c${n}_${slug}`, liveChance: () => 0.2 });
    const poor = v99BuildTouristRetryCandidate({ offer, actor: a2Player(), world: a2World(), settings: s, rival: null, cash: 300, makeId: (n, slug) => `c${n}_${slug}`, liveChance: () => 0.62 });
    if (Math.abs(Number(a1Obj(capped.parameters).successChance) - 0.95) > 1e-9 || risky.isValid || poor.isValid) return 'cap / risky / cash';
    // The generator lists it only when the play screen hands the offer in, and it survives "no actions left".
    const hands: V99HumanDoItHandlers = { travel: () => undefined, sell: () => undefined, buy: () => false, buyEquipment: () => undefined, travelCost: () => 100, challenge: () => undefined, challengeChance: () => 0.62, touristRetry: () => undefined };
    const spent = a2Player({ money: 1724, actionsUsedThisTurn: 3, actionPoints: 0 });
    const withOffer = generateCoPilotPlayerActionCandidates({ ...a1Context(spent, a2World(), s), humanRules: { current: hands }, touristRetry: offer }).candidates.filter(c => v99IsTouristRetry(c));
    const without = generateCoPilotPlayerActionCandidates({ ...a1Context(spent, a2World(), s), humanRules: { current: hands } }).candidates.filter(c => v99IsTouristRetry(c));
    if (withOffer.length !== 1 || !withOffer[0].isValid || without.length !== 0) return `generator: ${withOffer.length} (${withOffer[0] ? String(withOffer[0].invalidationReason) : ''}) / ${without.length}`;
    const set = buildContextualActionSet({ rankedRecommendations: [{ id: retry.id, actionType: 'challenge', title: retry.title, candidate: retry, apCost: 0, costEstimate: 500, whyPoints: [String(retry.adviceReason)], objectiveAlignment: 0 }], objective: null, attention: null, apRemaining: 0, isHumanTurn: true } as unknown as ContextualActionInput);
    const end = set.ranked.find(a => a.id === 'end_turn');
    const plain = buildContextualActionSet({ rankedRecommendations: [], objective: null, attention: null, apRemaining: 0, isHumanTurn: true } as unknown as ContextualActionInput);
    const run: string[] = [];
    const viaRetry = v99RunHumanDoIt('challenge', { ...hands, touristRetry: () => { run.push('retry'); }, challenge: () => { run.push('paid'); } }, retry);
    return (set.recommended !== null && set.recommended.id === retry.id && end !== undefined && end.reasons[0] === V99_END_TURN_FREE_MOVES_REASON && plain.recommended !== null && plain.recommended.id === 'end_turn'
      && plain.recommended.reasons[0] === V99_END_TURN_ONLY_MOVE_REASON && viaRetry && run.join() === 'retry' && v99TouristRetryKey(offer) !== v99TouristRetryKey(null))
      || JSON.stringify({ top: set.recommended ? set.recommended.id : null, end: end ? end.reasons : null, run });
  });
  check('v99ad_z02_money_reads_one_way', 'f1-05: the advice prints money as the toasts do ("$1,320", never "$1320"), and a negative amount reads "-$200"', () => {
    const rich = a2Player({ money: 20000 });
    const cards = v99BuildClassicChallengeCandidates({ actor: rich, world: a2World(), settings: a1Settings({ dynamicWagerEnabled: true }), rival: null, cash: 20000, reserve: 250, apSettings: a1Settings(), makeId: (n, slug) => `c${n}_${slug}` });
    const texts = cards.flatMap(c => [c.title, c.description, String(c.expectedOutcome), String(c.adviceReason)]);
    const raw = texts.filter(t => /\$\d{4,}/.test(t));
    const grouped = texts.some(t => /\$\d{1,3},\d{3}/.test(t));
    return (cards.length > 0 && raw.length === 0 && grouped && fmtMoney(-200) === '-$200') || JSON.stringify({ raw, sample: texts.slice(0, 4) });
  });
  check('v99ad_z03_points_goal_is_advised_in_points', 'f3-06: under "Most challenge points" challenges are ranked by the points they add on average and the card says so; a sale or a wage no longer "advances" the goal', () => {
    const money = a1Settings(), points = a1Settings({ winCondition: 'challenges' });
    const build = (s: GameSettingsState) => v99BuildClassicChallengeCandidates({ actor: a2Player(), world: a2World(), settings: s, rival: null, cash: 1000, reserve: 250, apSettings: s, makeId: (n, slug) => `c${n}_${slug}`, liveChance: c => (c.difficulty >= 3 ? 0.62 : 0.8) });
    const byMoney = build(money), byPoints = build(points);
    const worth = (c: CoPilotActionCandidate) => Number(a1Obj(c.parameters).successChance) * Number(a1Obj(c.parameters).points);
    if (byPoints.length !== 2 || byPoints.some(c => a1Obj(c.parameters).points === undefined) || byMoney.some(c => a1Obj(c.parameters).points !== undefined)) return `points on cards: ${JSON.stringify(byPoints.map(c => c.parameters))}`;
    if (worth(byPoints[0]) < worth(byPoints[1]) || byPoints[0].utilityScore < byPoints[1].utilityScore || Number(a1Obj(byPoints[0].parameters).difficulty) < 3) return `order: ${byPoints.map(c => `${c.title} ${c.utilityScore}`).join(' | ')}`;
    if (!byPoints.every(c => /^\d+% for \+\d+ points? \(and \$[\d,]+\) on a \$[\d,]+ wager$/.test(String(c.adviceReason))) || byMoney.some(c => /points?/.test(String(c.adviceReason)))) return `reason: ${byPoints.map(c => String(c.adviceReason)).join(' | ')}`;
    const goal = { sourceType: 'win_condition' };
    const align = [v99PointsGoalAlignment(goal, { actionType: 'sell' }, 16, points), v99PointsGoalAlignment(goal, { actionType: 'work' }, 8, points), v99PointsGoalAlignment(goal, { actionType: 'challenge' }, 24, points), v99PointsGoalAlignment(goal, { actionType: 'travel' }, 8, points),
      v99PointsGoalAlignment(goal, { actionType: 'sell' }, 16, money), v99PointsGoalAlignment({ sourceType: 'region_control' }, { actionType: 'sell' }, 16, points), v99PointsGoalAlignment(null, { actionType: 'sell' }, 16, points)];
    return (align.join() === '0,0,24,8,16,16,16' && v99ChallengePointsUtility(0.5, 1) === 81 && v99ChallengePointsUtility(0.95, 3) === 95 && v99ChallengePoints({ name: 'no such challenge', difficulty: 2 }) === 2 && !v99PointsGoal(money) && v99PointsGoal(points)) || `alignment: ${align.join()}`;
  });
  check('v99ad_z04_what_happened_says_the_result', 'f1-12 / f3-04: after a challenge the "What happened" card leads with the result the toast gave (lost or won); without one it is "What you did"', () => {
    const card = { whatHappened: 'Take Tour the Blue Mountains — wager $500' };
    const notes = [{ message: 'Tour the Blue Mountains failed. Lost $500', day: 1 }, { message: 'Day 2 begins', day: 2 }, { message: 'Wine tasting tour completed! Won $1,020', day: 2 }];
    const got = [v99TeachingOutcome(card, notes, 1), v99TeachingOutcome(card, notes, 2), v99TeachingOutcome({ whatHappened: 'Take Wine tasting tour — wager $300' }, notes, 2), v99TeachingOutcome({ whatHappened: 'Relocate to NSW' }, notes, 2), v99TeachingOutcome(card, null, 1), v99TeachingOutcome(null, notes, 1)];
    const names = [v99TeachingChallengeName('Take the finale: National Champion — wager $400'), v99TeachingChallengeName('Retry Explore Daintree Rainforest (+20%, no action) — wager $500'), v99TeachingChallengeName('Sell Opals ($152)')];
    return (JSON.stringify(got) === JSON.stringify(['Tour the Blue Mountains failed. Lost $500', null, 'Wine tasting tour completed! Won $1,020', null, null, null]) && JSON.stringify(names) === JSON.stringify(['National Champion', 'Explore Daintree Rainforest', null])) || JSON.stringify({ got, names });
  });
  check('v99ad_z05_hand_only_do_it_and_team_stakes', "A region stake and the Tourist's free retry are only ever carried out by the play screen's own handlers; in a team mode the region note counts the team's stake as yours", () => {
    const kinds = [v99DoItIsHandOnly('region_deposit', {}), v99DoItIsHandOnly('challenge', { parameters: { touristRetry: true } }), v99DoItIsHandOnly('challenge', { parameters: {} }), v99DoItIsHandOnly('travel', {}), v99DoItIsHandOnly('canonical', null)];
    const team = buildRegionControlObjective({ selectedMode: 'team_human_ai_vs_ai_ai', regionDeposits: { QLD: { team_player: 300, team_ai: 100 } } }, { id: 'player', teamId: 'team_player', currentRegion: 'QLD' });
    const solo = buildRegionControlObjective({ selectedMode: 'ai', regionDeposits: { QLD: { player: 300, ai: 500 } } }, { id: 'player', currentRegion: 'QLD' });
    const teamLabel = team?.requirements.find(r => r.id === 'lead')?.label || '', soloLabel = solo?.requirements.find(r => r.id === 'lead')?.label || '';
    return (kinds.join() === 'true,true,false,false,false' && teamLabel.includes('you $300 vs rival $100') && soloLabel.includes('you $300 vs rival $500')) || JSON.stringify({ kinds, teamLabel, soloLabel });
  });
  return results;
}

