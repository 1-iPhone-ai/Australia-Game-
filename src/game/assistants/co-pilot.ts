// <imports> written by `npm run imports`: do not edit this block
import { ADJACENT_REGIONS, recordDiag2Event, REGIONS, setCoPilotStartPhase } from '../data/regions-challenges-goods';
import { getActorTravelCost, getRemainingActionPoints } from '../data/types';
import { createDefaultCoPilotSettings } from '../data/default-settings';
import { drawGameRandom } from '../core/helpers';
import { canCoPilotActNow, isHumanActor, type ReplayEventCategory } from '../saves/save-load-replay';
import { type GameStateAction } from '../rules/actions-and-reducer';
import {
  computeCanonicalStateHash, computeTakeoverFingerprint, type CoPilotActionCategory, type CoPilotAuthorityMode, type CoPilotSettings,
  type CoPilotSeverity, type ExtendedGameState, type PlayerAction,
} from '../rival/decision-systems';
import {
  assertCoPilotSystemSeparation, computeSystemStateChecksum, contractAcceptBlocker, contractObjectivesDone, type CoPilotDetectedProblem,
  type CoPilotIntentContext, type CoPilotProblemType, type CoPilotRecommendation, type CoPilotRecoveryObjective, type CoPilotRescueTriggerEvent,
  type CoPilotRescueTriggerType, type CoPilotTakeoverScope, type CoPilotTakeoverSession, type CoPilotTakeoverStatus, detectCoPilotProblems,
  evaluateHumanStrategicCondition, formatCoPilotActionNotification, type HumanStrategicCondition, mapActionToCoPilotCategory, sanitizeCoPilotSettings,
  validateCoPilotActionPermissions,
} from './guardian';
import {
  coPilotActionsSpent, type CoPilotPlayMove, evaluateControlReturnRules, executeCoPilotActionIntent, interruptCoPilotTakeover, transitionTakeoverStatus,
  updateTakeoverSession, validateTakeoverActionWith10PointPass,
} from './command-center';
import { applyBackgroundHandoffToCoPilotCandidates } from '../advice/background-ai';
import { buildCoPilotApproachCandidates } from '../rules/challenge-decisions';
import { v99BrowserStorage } from '../data/foundations-v99';
import {
  V99_REGION_TRIP_UTILITY, v99ApproachCandidateWithRollPayout, v99BuildClassicChallengeCandidates, v99BuildEmergencyLoanCandidate,
  v99BuildEquipmentCandidate, v99BuildRegionStakeCandidate, v99BuildRepayLoanCandidate, v99BuildTouristRetryCandidate, v99BuildTradeCandidate,
  v99CandidateRuleApCost, v99ChallengesWorthTaking, v99ExpeditionAlreadyLaunched, v99FreeMoveAtTurnEnd, v99FreeMoveSignature, v99FreeMovesTaken, v99Gate,
  v99GrandTourFinaleOffer, v99GrandTourView, type V99HumanDoItHandlers, v99HumanSellHandicap, v99KeepLoanOrder, v99LastDayTravelBlocker,
  type V99LoanAdviceInput, type V99LoanRank, v99NormalizeCandidateActionCosts, v99NotADestinationBlocker, v99PlanRegionTrip, v99PlanTravel,
  v99RealExpeditionSite, v99SwitchedOffSystemBlocker, v99TooLateToPayBack, type V99TouristRetryOffer, v99TravelDestinationsFrom,
} from '../advice/trustworthy-advice';
import { resolveEffectiveMatchSeed } from '../rival/match-flow';
import { isV101Match } from '../data/foundations-v101';
import { V101_PASS_TURN_DESCRIPTION, V101_PASS_TURN_OUTCOME, V101_PASS_TURN_TITLE } from '../rules/pay-and-challenge-balance';
import { v101SessionRandomDomain } from '../rival/parity-and-recap';
import { v101CoPilotCapTouched, v101CoPilotEffectiveCap } from '../screens/settings-truth';
// </imports>
// ============================================================================
// SECTION 14: HUMAN CO-PILOT AI
// ============================================================================
export function evaluateCoPilotIntentContext(
  state: any,
  problems: CoPilotDetectedProblem[] = []
): CoPilotIntentContext {
  // 1. Defensive Extraction of State Fields
  const gs = (state || {}) as ExtendedGameState;
  const targetId = gs?.currentActorId || gs?.activeActorId || 'player';
  const actorMap = gs?.actorsById || {};
  const player: any = actorMap[targetId] || gs?.player || {};
  const actorId = player?.id || targetId;
  const evaluatedTurn = typeof gs?.turn === 'number' ? gs.turn : (gs?.day ?? 1);
  const evaluatedDay = typeof gs?.day === 'number' ? gs.day : (gs?.turn ?? 1);

  const money = typeof player?.money === 'number' ? player.money : 0;
  const creditScore = typeof player?.creditScore === 'number' ? player.creditScore : 50;

  // Calculate Total Debt (Simple Loans + Advanced Loans)
  const simpleLoans = Array.isArray(player?.loans) ? player.loans : [];
  const simpleLoansDebt = simpleLoans.reduce((sum: number, l: any) => sum + (l?.amount || 0) + (l?.accrued || 0), 0);
  const advancedLoans = Array.isArray(player?.advancedLoans) ? player.advancedLoans : [];
  const advancedLoansDebt = advancedLoans.reduce((sum: number, l: any) => sum + (l?.amount || 0) + (l?.accruedInterest || 0), 0);
  const totalDebt = simpleLoansDebt + advancedLoansDebt;

  // Calculate Capital Assets Value (Investments + Shop Items + Inventory Value)
  const investmentsCount = Array.isArray(player?.investments) ? player.investments.length : 0;
  const investmentsValue = investmentsCount * 2000;
  const equipmentCount = Array.isArray(player?.equipment) ? player.equipment.length : 0;
  const equipmentValue = equipmentCount * 750;
  const craftedValue = typeof player?.contributionStats?.craftedValue === 'number' ? player.contributionStats.craftedValue : 0;
  const totalAssets = investmentsValue + equipmentValue + craftedValue;

  // Query Activity Ledger for Recent Actions (within last 5 turns)
  const ledgerEvents: any[] = Array.isArray(state?.activityLedger?.events)
    ? state.activityLedger.events
    : Array.isArray(state?.gameActivityLedger?.events)
    ? state.gameActivityLedger.events
    : Array.isArray(state?.eventLogs)
    ? state.eventLogs
    : Array.isArray(state?.ledger?.events)
    ? state.ledger.events
    : [];

  const recentTurnCutoff = Math.max(1, evaluatedTurn - 5);
  const recentActorEvents = ledgerEvents.filter((ev: any) => {
    const evActor = ev?.actorId || ev?.participants?.actorId;
    const evTurn = ev?.turn ?? 0;
    return (!evActor || evActor === actorId) && evTurn >= recentTurnCutoff;
  });

  const recentLoanActions = recentActorEvents.filter((ev: any) => {
    const typeStr = (ev?.actionType || ev?.eventType || ev?.category || '').toLowerCase();
    return typeStr.includes('loan') || typeStr.includes('borrow') || typeStr.includes('treasury');
  });

  const recentAssetActions = recentActorEvents.filter((ev: any) => {
    const typeStr = (ev?.actionType || ev?.eventType || ev?.category || '').toLowerCase();
    return typeStr.includes('invest') || typeStr.includes('buy') || typeStr.includes('shop') || typeStr.includes('infrastructure');
  });

  const recentExpeditionActions = recentActorEvents.filter((ev: any) => {
    const typeStr = (ev?.actionType || ev?.eventType || ev?.category || '').toLowerCase();
    return typeStr.includes('expedition');
  });

  // Evaluate Active Problems (defensively handling both type and problemType properties)
  const activeProblems = Array.isArray(problems) ? problems : [];
  const getPType = (p: CoPilotDetectedProblem): string => p.type || p.problemType || '';
  const hasDebtProblem = activeProblems.some(p => getPType(p) === 'excessive_debt_burden' || getPType(p) === 'excessive_debt' || getPType(p) === 'bankruptcy_imminent' || getPType(p) === 'bankruptcy_risk');
  const hasCashProblem = activeProblems.some(p => getPType(p) === 'negative_cashflow_crisis' || getPType(p) === 'negative_cash_flow');
  const hasExpeditionProblem = activeProblems.some(p => getPType(p) === 'expedition_emergency');
  const hasContractProblem = activeProblems.some(p => getPType(p) === 'contract_failure_imminent' || getPType(p) === 'contract_failure');

  // Key Indicators & Risk Factors Accumulators
  const keyIndicators: string[] = [];
  const riskFactors: string[] = [];

  // ==========================================================================
  // PATTERN 1: Deliberate Debt for Asset Expansion
  // ==========================================================================
  if (totalDebt > 0 && (hasDebtProblem || hasCashProblem)) {
    const assetToDebtRatio = totalDebt > 0 ? totalAssets / totalDebt : 0;
    const hasRecentLoanIntake = recentLoanActions.length > 0;
    const hasRecentAssetPurchase = recentAssetActions.length > 0 || investmentsCount > 0 || equipmentCount > 0;

    if ((assetToDebtRatio >= 0.75 || hasRecentAssetPurchase) && creditScore >= 35) {
      keyIndicators.push(`Total Assets ($${totalAssets}) offset Total Debt ($${totalDebt}) with asset/debt ratio ${assetToDebtRatio.toFixed(2)}.`);
      if (hasRecentLoanIntake) keyIndicators.push(`Ledger confirms ${recentLoanActions.length} recent loan intake event(s).`);
      if (hasRecentAssetPurchase) keyIndicators.push(`Ledger/State confirms holdings: ${investmentsCount} investment(s), ${equipmentCount} equipment item(s).`);

      riskFactors.push(`High leverage: debt total is $${totalDebt}.`);

      let confidence = 0.65;
      if (assetToDebtRatio >= 1.2) confidence += 0.15;
      if (hasRecentLoanIntake && recentAssetActions.length > 0) confidence += 0.15;
      confidence = Math.min(0.95, confidence);

      return {
        isIntentionalHighRisk: true,
        primaryStrategyGoal: 'deliberate_debt_asset_expansion',
        suppressesIntervention: true,
        confidence,
        rationale: `Player intentionally expanded debt ($${totalDebt}) to acquire capital holdings ($${totalAssets} asset value, ratio ${assetToDebtRatio.toFixed(2)}). Operational debt/cash intervention suppressed.`,
        suppressedProblemTypes: ['excessive_debt_burden', 'excessive_debt', 'negative_cashflow_crisis', 'negative_cash_flow', 'bankruptcy_imminent', 'bankruptcy_risk'],
        keyIndicators,
        riskFactors,
        evaluatedTurn,
        evaluatedDay,
        actorId
      };
    }
  }

  // ==========================================================================
  // PATTERN 2: Rapid Expedition Expansion
  // ==========================================================================
  const activeExpeditions = state?.expeditionState?.activeExpeditions || state?.activeExpeditions || player?.activeExpeditions || [];
  const hasActiveExpedition = Boolean(state?.expeditionRun?.active || (Array.isArray(activeExpeditions) ? activeExpeditions.length > 0 : Boolean(activeExpeditions)));

  if (hasActiveExpedition && (hasExpeditionProblem || hasCashProblem)) {
    const recentExpCount = recentExpeditionActions.length;
    const hasGear = equipmentCount > 0;

    if (recentExpCount >= 1 || hasGear) {
      keyIndicators.push(`Active expedition push confirmed with ${recentExpCount} recent expedition leg/action(s).`);
      if (hasGear) keyIndicators.push(`Player has ${equipmentCount} gear item(s) equipped/available.`);

      riskFactors.push(`Expedition supply/hazard risk under active push.`);

      let confidence = 0.70;
      if (recentExpCount >= 3) confidence += 0.15;
      if (hasGear) confidence += 0.10;
      confidence = Math.min(0.95, confidence);

      return {
        isIntentionalHighRisk: true,
        primaryStrategyGoal: 'rapid_expedition_expansion',
        suppressesIntervention: true,
        confidence,
        rationale: `Player is executing an intentional high-risk expedition push (${recentExpCount} recent actions). Resource burn is calculated for relic/VP rewards; emergency intervention suppressed.`,
        suppressedProblemTypes: ['expedition_emergency', 'negative_cashflow_crisis', 'negative_cash_flow'],
        keyIndicators,
        riskFactors,
        evaluatedTurn,
        evaluatedDay,
        actorId
      };
    }
  }

  // ==========================================================================
  // PATTERN 3: Aggressive Regional Market Cornering
  // ==========================================================================
  if (investmentsCount >= 2 && (hasCashProblem || money < 500)) {
    keyIndicators.push(`Player owns ${investmentsCount} regional investment holdings generating passive yield.`);
    riskFactors.push(`Low liquid cash reserves ($${money}).`);

    return {
      isIntentionalHighRisk: true,
      primaryStrategyGoal: 'aggressive_regional_cornering',
      suppressesIntervention: true,
      confidence: 0.80,
      rationale: `Player has aggressively locked capital into ${investmentsCount} regional investments. Low cash reserve is intentional capital allocation; cash flow intervention suppressed.`,
      suppressedProblemTypes: ['negative_cashflow_crisis', 'negative_cash_flow', 'excessive_debt_burden', 'excessive_debt'],
      keyIndicators,
      riskFactors,
      evaluatedTurn,
      evaluatedDay,
      actorId
    };
  }

  // ==========================================================================
  // PATTERN 4: High-Yield Contract Blitz
  // ==========================================================================
  const activeContracts = state?.regionalContracts
    ? Object.values(state.regionalContracts).filter((c: any) => c?.status === 'active' && (c?.assignedActorId === actorId || !c?.assignedActorId))
    : [];

  if (activeContracts.length >= 2 && (hasCashProblem || hasContractProblem)) {
    keyIndicators.push(`Player currently executing ${activeContracts.length} active regional contracts.`);
    riskFactors.push(`Resource/cash strain from concurrent contract fulfillment.`);

    return {
      isIntentionalHighRisk: true,
      primaryStrategyGoal: 'contract_scaling_blitz',
      suppressesIntervention: true,
      confidence: 0.75,
      rationale: `Player is blitzing ${activeContracts.length} concurrent regional contracts. Short-term cash strain is intentional for contract completion rewards; intervention suppressed.`,
      suppressedProblemTypes: ['negative_cashflow_crisis', 'negative_cash_flow', 'contract_failure_imminent', 'contract_failure'],
      keyIndicators,
      riskFactors,
      evaluatedTurn,
      evaluatedDay,
      actorId
    };
  }

  // ==========================================================================
  // DEFAULT: Accidental Operational Failure
  // ==========================================================================
  if (activeProblems.length > 0) {
    activeProblems.forEach(p => riskFactors.push(`Unmitigated problem: ${getPType(p)} (${p.severity}) - ${p.description}`));
  } else {
    keyIndicators.push('All operational metrics within standard parameters.');
  }

  return {
    isIntentionalHighRisk: false,
    primaryStrategyGoal: 'operational_normal',
    suppressesIntervention: false,
    confidence: 0.85,
    rationale: activeProblems.length > 0
      ? `No high-risk strategic intent pattern detected. Operational problems (${activeProblems.map(p => getPType(p)).join(', ')}) reflect potential accidental failure; CoPilot interventions remain active.`
      : 'Standard operational state with no high-risk anomalies detected.',
    suppressedProblemTypes: [],
    keyIndicators,
    riskFactors,
    evaluatedTurn,
    evaluatedDay,
    actorId
  };
}

// CO-PILOT SYSTEM: MILESTONE 3 EVALUATORS & ENGINES

/**
 * Evaluates human strategic condition, detected problems, and intent context to produce
 * structured CoPilotRescueTriggerEvent records across 11 trigger types.
 * Integrates intentional high-risk strategy suppression & false-positive tagging.
 * Pure non-mutating evaluator with 3-System Separation Guard enforcement.
 */
export function evaluateCoPilotRescueTriggers(
  state: any,
  condition?: HumanStrategicCondition | null,
  problems?: CoPilotDetectedProblem[] | null,
  intent?: CoPilotIntentContext | null,
  callbacks?: {
    appendReplayEvent?: (category: ReplayEventCategory, fields: any) => void;
    dispatchLedgerEvent?: (category: any, fields: any) => void;
  }
): CoPilotRescueTriggerEvent[] {
  // 1. System Separation Guard Snapshot
  const initialChecksum = computeSystemStateChecksum(state);

  // 2. Defensive Initialization
  const gs = state || {};
  const evalCondition = condition || evaluateHumanStrategicCondition(gs);
  const evalProblems = problems || detectCoPilotProblems(gs, evalCondition);
  const evalIntent = intent || evaluateCoPilotIntentContext(gs, evalProblems);

  const rawFin = evalCondition?.financialBreakdown;
  const fin = {
    cashScore: typeof rawFin?.cashScore === 'number' ? rawFin.cashScore : 10,
    debtPressureScore: typeof rawFin?.debtPressureScore === 'number' ? rawFin.debtPressureScore : 100,
    dailyIncomeScore: typeof rawFin?.dailyIncomeScore === 'number' ? rawFin.dailyIncomeScore : 100,
    netWorthScore: typeof rawFin?.netWorthScore === 'number' ? rawFin.netWorthScore : 100,
    liquidityScore: typeof rawFin?.liquidityScore === 'number' ? rawFin.liquidityScore : 100,
    overallFinancialScore: typeof rawFin?.overallFinancialScore === 'number' ? rawFin.overallFinancialScore : 100,
  };

  const rawRisk = evalCondition?.riskBreakdown;
  const risk = {
    vulnerabilityScore: typeof rawRisk?.vulnerabilityScore === 'number' ? rawRisk.vulnerabilityScore : 0,
    crisisThreatScore: typeof rawRisk?.crisisThreatScore === 'number' ? rawRisk.crisisThreatScore : 0,
    debtRiskScore: typeof rawRisk?.debtRiskScore === 'number' ? rawRisk.debtRiskScore : 0,
    overallRiskIndex: typeof rawRisk?.overallRiskIndex === 'number' ? rawRisk.overallRiskIndex : 0,
  };

  const rawContract = evalCondition?.contractBreakdown;
  const contract = {
    activeContractsCount: typeof rawContract?.activeContractsCount === 'number' ? rawContract.activeContractsCount : 0,
    completedContractsCount: typeof rawContract?.completedContractsCount === 'number' ? rawContract.completedContractsCount : 0,
    failedContractsCount: typeof rawContract?.failedContractsCount === 'number' ? rawContract.failedContractsCount : 0,
    fulfillmentRate: typeof rawContract?.fulfillmentRate === 'number' ? rawContract.fulfillmentRate : 100,
    penaltyRisk: typeof rawContract?.penaltyRisk === 'number' ? rawContract.penaltyRisk : 0,
    contractSecurityScore: typeof rawContract?.contractSecurityScore === 'number' ? rawContract.contractSecurityScore : 100,
  };

  const rawExp = evalCondition?.expeditionBreakdown;
  const expBreakdown = {
    hasActiveExpedition: Boolean(rawExp?.hasActiveExpedition),
    expeditionLegProgress: typeof rawExp?.expeditionLegProgress === 'number' ? rawExp.expeditionLegProgress : 0,
    suppliesRatio: typeof rawExp?.suppliesRatio === 'number' ? rawExp.suppliesRatio : 100,
    healthConditionFactor: typeof rawExp?.healthConditionFactor === 'number' ? rawExp.healthConditionFactor : 1,
    expeditionSafetyScore: typeof rawExp?.expeditionSafetyScore === 'number' ? rawExp.expeditionSafetyScore : 100,
  };

  const rawTeam = evalCondition?.teamEconomyBreakdown;
  const team = {
    isTeamMode: Boolean(rawTeam?.isTeamMode),
    teamTreasuryBalance: typeof rawTeam?.teamTreasuryBalance === 'number' ? rawTeam.teamTreasuryBalance : 1000,
    teamEconomyScore: typeof rawTeam?.teamEconomyScore === 'number' ? rawTeam.teamEconomyScore : 100,
  };

  const actorId = evalCondition?.actorId || evalIntent?.actorId || gs?.currentActorId || 'player';
  const currentTurn = typeof gs?.turn === 'number' ? gs.turn : (gs?.day ?? 1);
  const currentDay = typeof gs?.day === 'number' ? gs.day : (gs?.turn ?? 1);

  const rawActor = gs?.actorsById?.[actorId] || (actorId === 'player' ? gs?.player : gs?.aiPlayer) || gs?.player || {};
  const cash = typeof rawActor?.money === 'number' ? rawActor.money : 0;

  const triggers: CoPilotRescueTriggerEvent[] = [];
  const makeTriggerId = (type: CoPilotRescueTriggerType) => `trig_${type}_${actorId}_t${currentTurn}`;

  const getProblem = (type: CoPilotProblemType | string) =>
    evalProblems.find(p => p.type === type || p.problemType === type);

  // Rule 1: bankruptcy_imminent
  const probBankruptcy = getProblem('bankruptcy_imminent') || getProblem('bankruptcy_risk');
  const isBankruptGrade = evalCondition?.overallStatusGrade === 'BANKRUPT';
  const isCriticalBankrupt = evalCondition?.overallStatusGrade === 'CRITICAL' && (fin.cashScore ?? 10) < 5 && (fin.debtPressureScore ?? 100) < 20;

  if (probBankruptcy || isBankruptGrade || isCriticalBankrupt || (cash < 50 && evalCondition?.isBankruptcyThreatened)) {
    triggers.push({
      id: makeTriggerId('bankruptcy_imminent'),
      triggerType: 'bankruptcy_imminent',
      actorId,
      urgency: isBankruptGrade ? 'emergency' : 'critical',
      title: 'Imminent Bankruptcy Risk',
      description: probBankruptcy?.description || `Severe insolvency danger! Cash reserves ($${cash}) depleted under extreme financial pressure.`,
      sourceProblemId: probBankruptcy?.id,
      sourceCategory: 'economy',
      metrics: {
        currentValue: cash,
        thresholdValue: 100,
        severityScore: 95,
        financialScore: evalCondition?.financialScore ?? 0
      },
      triggeredTurn: currentTurn,
      triggeredDay: currentDay,
      isSuppressed: false,
      recommendedRescueCategory: 'liquidity_bailout'
    });
  }

  // Rule 2: cash_depleted
  if (cash <= 0 || (cash < 50 && (fin.cashScore ?? 10) <= 2)) {
    triggers.push({
      id: makeTriggerId('cash_depleted'),
      triggerType: 'cash_depleted',
      actorId,
      urgency: cash <= 0 ? 'emergency' : 'critical',
      title: 'Treasury Cash Depleted',
      description: `Liquid treasury cash ($${cash}) is completely exhausted. Immediate action required to pay operational obligations.`,
      sourceCategory: 'economy',
      metrics: {
        currentValue: cash,
        thresholdValue: 50,
        severityScore: 90
      },
      triggeredTurn: currentTurn,
      triggeredDay: currentDay,
      isSuppressed: false,
      recommendedRescueCategory: 'liquidity_bailout'
    });
  }

  // Rule 3: severe_negative_cashflow
  const probCashflow = getProblem('negative_cashflow_crisis') || getProblem('negative_cash_flow');
  if (probCashflow || ((fin.dailyIncomeScore ?? 100) < 15 && cash < 400 && rawActor.inEconomicRecovery)) {
    triggers.push({
      id: makeTriggerId('severe_negative_cashflow'),
      triggerType: 'severe_negative_cashflow',
      actorId,
      urgency: 'high',
      title: 'Severe Negative Cashflow Crisis',
      description: probCashflow?.description || `Daily recurring expenses significantly exceed passive income while liquid reserves remain under $400.`,
      sourceProblemId: probCashflow?.id,
      sourceCategory: 'economy',
      metrics: {
        currentValue: cash,
        thresholdValue: 400,
        severityScore: 75
      },
      triggeredTurn: currentTurn,
      triggeredDay: currentDay,
      isSuppressed: false,
      recommendedRescueCategory: 'liquidity_bailout'
    });
  }

  // Rule 4: debt_cap_exceeded
  const probDebt = getProblem('excessive_debt_burden') || getProblem('excessive_debt');
  if (probDebt || ((fin.debtPressureScore ?? 100) < 15 && (risk.debtRiskScore ?? 0) > 70)) {
    triggers.push({
      id: makeTriggerId('debt_cap_exceeded'),
      triggerType: 'debt_cap_exceeded',
      actorId,
      urgency: 'high',
      title: 'Debt Servicing Cap Exceeded',
      description: probDebt?.description || `Total debt burden exceeds safe debt-to-asset ratio limits, causing credit score degradation.`,
      sourceProblemId: probDebt?.id,
      sourceCategory: 'economy',
      metrics: {
        currentValue: probDebt?.metrics?.currentValue || 0,
        thresholdValue: 3000,
        severityScore: 80
      },
      triggeredTurn: currentTurn,
      triggeredDay: currentDay,
      isSuppressed: false,
      recommendedRescueCategory: 'debt_restructure'
    });
  }

  // Rule 5: contract_failure_imminent
  const probContractFail = getProblem('contract_failure_imminent');
  if (probContractFail) {
    triggers.push({
      id: probContractFail.id ? `trig_${probContractFail.id}` : makeTriggerId('contract_failure_imminent'),
      triggerType: 'contract_failure_imminent',
      actorId,
      urgency: (probContractFail.metrics?.turnsRemaining ?? 2) <= 1 ? 'critical' : 'high',
      title: 'Contract Failure Imminent',
      description: probContractFail.description,
      sourceProblemId: probContractFail.id,
      sourceCategory: 'contracts',
      metrics: {
        currentValue: probContractFail.metrics?.currentValue || 0,
        turnsToFailure: probContractFail.metrics?.turnsRemaining ?? 2,
        severityScore: 85
      },
      triggeredTurn: currentTurn,
      triggeredDay: currentDay,
      isSuppressed: false,
      recommendedRescueCategory: 'contract_extension'
    });
  }

  // Rule 6: contract_breach_active
  const probContractBreach = getProblem('contract_failure');
  if (probContractBreach || (contract.penaltyRisk ?? 0) > 40 || (contract.failedContractsCount ?? 0) > 0) {
    triggers.push({
      id: makeTriggerId('contract_breach_active'),
      triggerType: 'contract_breach_active',
      actorId,
      urgency: 'high',
      title: 'Contract Breach Active',
      description: probContractBreach?.description || `Active contract breach or penalty risk exposure (${contract.penaltyRisk ?? 0}%) detected.`,
      sourceProblemId: probContractBreach?.id,
      sourceCategory: 'contracts',
      metrics: {
        currentValue: contract.failedContractsCount ?? 0,
        severityScore: 75
      },
      triggeredTurn: currentTurn,
      triggeredDay: currentDay,
      isSuppressed: false,
      recommendedRescueCategory: 'contract_extension'
    });
  }

  // Rule 7: expedition_stranded
  const expRun = gs?.expeditionRun || null;
  const isExpActive = Boolean(expRun?.active || (gs?.activeExpeditions && gs.activeExpeditions[actorId]));
  const probExp = getProblem('expedition_emergency');
  const condState = rawActor.condition || expRun?.condition || 'healthy';

  if (isExpActive && (condState === 'critical' || (expBreakdown.healthConditionFactor ?? 1) <= 0.4)) {
    triggers.push({
      id: makeTriggerId('expedition_stranded'),
      triggerType: 'expedition_stranded',
      actorId,
      urgency: 'emergency',
      title: 'Expedition Team Stranded',
      description: `Critical physical condition ('${condState}') in expedition wilderness! Expedition team is immobilized or facing physical collapse.`,
      sourceProblemId: probExp?.id,
      sourceCategory: 'expeditions',
      metrics: {
        currentValue: expBreakdown.healthConditionFactor ?? 0,
        severityScore: 95
      },
      triggeredTurn: currentTurn,
      triggeredDay: currentDay,
      isSuppressed: false,
      recommendedRescueCategory: 'expedition_airdrop'
    });
  }

  // Rule 8: expedition_supply_exhaustion
  if (isExpActive && ((expBreakdown.suppliesRatio ?? 100) <= 15 || (probExp && Number(probExp.metrics?.suppliesPct ?? 100) <= 20))) {
    triggers.push({
      id: makeTriggerId('expedition_supply_exhaustion'),
      triggerType: 'expedition_supply_exhaustion',
      actorId,
      urgency: 'high',
      title: 'Expedition Supply Exhaustion',
      description: `Expedition supplies are critically depleted (${Math.round(expBreakdown.suppliesRatio ?? 0)}% remaining). Risk of starvation and forced retreat.`,
      sourceProblemId: probExp?.id,
      sourceCategory: 'expeditions',
      metrics: {
        currentValue: expBreakdown.suppliesRatio ?? 0,
        thresholdValue: 15,
        severityScore: 85
      },
      triggeredTurn: currentTurn,
      triggeredDay: currentDay,
      isSuppressed: false,
      recommendedRescueCategory: 'expedition_airdrop'
    });
  }

  // Rule 9: team_economy_collapse
  const probTeam = getProblem('team_economy_collapse');
  if (probTeam || (team.isTeamMode && (team.teamTreasuryBalance ?? 1000) < 250 && (team.teamEconomyScore ?? 100) < 30)) {
    triggers.push({
      id: makeTriggerId('team_economy_collapse'),
      triggerType: 'team_economy_collapse',
      actorId,
      urgency: 'high',
      title: 'Team Treasury Collapse',
      description: probTeam?.description || `Shared team treasury ($${team.teamTreasuryBalance ?? 0}) is insufficient to support cooperative operations.`,
      sourceProblemId: probTeam?.id,
      sourceCategory: 'team_economy',
      metrics: {
        currentValue: team.teamTreasuryBalance ?? 0,
        thresholdValue: 250,
        severityScore: 80
      },
      triggeredTurn: currentTurn,
      triggeredDay: currentDay,
      isSuppressed: false,
      recommendedRescueCategory: 'team_subsidization'
    });
  }

  // Rule 10: cascading_crisis_active
  const probCrisis = getProblem('dynamic_crisis_hazard');
  if (probCrisis || (risk.crisisThreatScore ?? 0) > 60) {
    triggers.push({
      id: makeTriggerId('cascading_crisis_active'),
      triggerType: 'cascading_crisis_active',
      actorId,
      urgency: 'high',
      title: 'Cascading Regional Crisis Active',
      description: probCrisis?.description || `Multiple concurrent regional crisis threats are escalating vulnerability index (${risk.crisisThreatScore ?? 0}).`,
      sourceProblemId: probCrisis?.id,
      sourceCategory: 'crises',
      metrics: {
        currentValue: risk.crisisThreatScore ?? 0,
        thresholdValue: 60,
        severityScore: 75
      },
      triggeredTurn: currentTurn,
      triggeredDay: currentDay,
      isSuppressed: false,
      recommendedRescueCategory: 'crisis_mitigation'
    });
  }

  // Rule 11: standing_loss_critical
  const probStanding = getProblem('regional_standing_loss');
  if (probStanding) {
    triggers.push({
      id: probStanding.id ? `trig_${probStanding.id}` : makeTriggerId('standing_loss_critical'),
      triggerType: 'standing_loss_critical',
      actorId,
      urgency: 'medium',
      title: 'Critical Regional Standing Loss',
      description: probStanding.description,
      sourceProblemId: probStanding.id,
      sourceCategory: 'territory',
      metrics: {
        currentValue: probStanding.metrics?.currentValue || -40,
        thresholdValue: -40,
        severityScore: 70
      },
      triggeredTurn: currentTurn,
      triggeredDay: currentDay,
      isSuppressed: false,
      recommendedRescueCategory: 'diplomatic_amnesty'
    });
  }

  // 3. High-Risk Strategy Suppression & False Positive Tagging
  if (evalIntent.isIntentionalHighRisk && evalIntent.suppressesIntervention) {
    const goal = evalIntent.primaryStrategyGoal;

    triggers.forEach(trig => {
      let suppressThis = false;
      let reason = '';

      switch (goal) {
        case 'deliberate_debt_asset_expansion':
          if (
            trig.triggerType === 'debt_cap_exceeded' ||
            trig.triggerType === 'severe_negative_cashflow' ||
            trig.triggerType === 'cash_depleted'
          ) {
            suppressThis = true;
            reason = `Suppressed by intentional high-risk strategy '${goal}': Player deliberately borrowed to accumulate capital assets.`;
          } else if (trig.triggerType === 'bankruptcy_imminent' && evalCondition?.overallStatusGrade !== 'BANKRUPT') {
            suppressThis = true;
            reason = `Suppressed by intentional high-risk strategy '${goal}': Assets cover debt obligations.`;
          }
          break;

        case 'rapid_expedition_expansion':
          if (
            trig.triggerType === 'expedition_supply_exhaustion' ||
            trig.triggerType === 'severe_negative_cashflow' ||
            trig.triggerType === 'cash_depleted'
          ) {
            suppressThis = true;
            reason = `Suppressed by intentional high-risk strategy '${goal}': Player is actively pushing expedition leg for relic/VP returns.`;
          }
          break;

        case 'aggressive_regional_cornering':
          if (
            trig.triggerType === 'cash_depleted' ||
            trig.triggerType === 'severe_negative_cashflow' ||
            trig.triggerType === 'debt_cap_exceeded'
          ) {
            suppressThis = true;
            reason = `Suppressed by intentional high-risk strategy '${goal}': Capital locked in regional investments.`;
          }
          break;

        case 'contract_scaling_blitz':
          if (
            trig.triggerType === 'contract_failure_imminent' ||
            trig.triggerType === 'severe_negative_cashflow' ||
            trig.triggerType === 'cash_depleted'
          ) {
            suppressThis = true;
            reason = `Suppressed by intentional high-risk strategy '${goal}': Player blitzing concurrent regional contracts.`;
          }
          break;

        default:
          break;
      }

      if (suppressThis) {
        trig.isSuppressed = true;
        trig.isTaggedFalsePositive = true;
        trig.strategyGoal = goal;
        trig.suppressionReason = reason;
      }
    });
  }

  // 4. Verify System Separation Guard
  const finalChecksum = computeSystemStateChecksum(state);
  assertCoPilotSystemSeparation(initialChecksum, finalChecksum);

  if (callbacks?.appendReplayEvent && triggers.length > 0) {
    const stateHashBefore = typeof computeCanonicalStateHash === 'function' ? computeCanonicalStateHash(state || {}) : '';
    const stateHashAfter = stateHashBefore;
    for (const trig of triggers) {
      if (!trig.isSuppressed) {
        callbacks.appendReplayEvent('copilot_rescue_triggered', {
          actorId: trig.actorId,
          summary: `Co-Pilot rescue triggered: ${trig.title}`,
          eventType: 'copilot_rescue_triggered',
          stateHashBefore,
          stateHashAfter,
          payload: {
            matchId: state?.matchId || 'unknown_match',
            day: trig.triggeredDay,
            turn: trig.triggeredTurn,
            actorId: trig.actorId,
            stateHashBefore,
            stateHashAfter,
            rescueDetails: {
              triggerId: trig.id,
              triggerType: trig.triggerType,
              urgency: trig.urgency,
              recommendedRescueCategory: trig.recommendedRescueCategory,
              metrics: trig.metrics,
              automaticRescueEnabled: !!state?.gameSettings?.coPilotSettings?.automaticRescueEnabled,
              autoInitiatedTakeover: false
            }
          }
        });
        if (callbacks?.dispatchLedgerEvent) {
          callbacks.dispatchLedgerEvent('decision', {
            actionType: 'copilot_rescue_triggered',
            actorId: trig.actorId,
            payload: {
              triggerId: trig.id,
              triggerType: trig.triggerType,
              urgency: trig.urgency
            }
          });
        }
      }
    }
  }

  return triggers;
}

export interface CoPilotActionCandidate {
  id: string;
  category: CoPilotActionCategory | string;
  categoryIndex: number; // 1 to 13
  categoryName: string;
  title: string;
  description: string;
  actionType: string;
  apCost: number;
  costEstimate: number;
  expectedOutcome: string;
  utilityScore: number;
  riskFactor: number; // 0-100
  rewardScore: number; // 0-100
  longTermScore: number; // 0-100
  expectedStateDelta: {
    cashDelta: number;
    apDelta: number;
    standingDelta?: number;
    influenceDelta?: number;
    progressDelta?: number;
  };
  isValid: boolean;
  invalidationReason?: string;
  recommendationType?: 'top' | 'safer' | 'best_long_term' | 'aggressive' | 'standard';
  actionFn?: (state: any) => any;
  targetId?: string;
  parameters?: Record<string, any>;
  /** V9.9 (SECTION 20AR): the candidate's own reason, in the card's words ("82% to win $540 on a $250 wager"); shown before the generic ones. */
  adviceReason?: string;
  /** V9.9 (SECTION 20AR, W3F1): a loan move's place in the ranking, decided when it is built and kept through later re-scoring (v99KeepLoanOrder). */
  v99LoanRank?: V99LoanRank;
}

export interface CoPilotCandidateEvaluationResult {
  candidates: CoPilotActionCandidate[];
  topRecommendation: CoPilotActionCandidate | null;
  saferAlternative: CoPilotActionCandidate | null;
  bestLongTermAlternative: CoPilotActionCandidate | null;
  aggressiveAlternative: CoPilotActionCandidate | null;
  categoriesEvaluatedCount: number;
}

/**
 * Converts a CoPilotActionCandidate into a CoPilotRecommendation structure.
 */
export function convertCandidateToRecommendation(
  candidate: CoPilotActionCandidate,
  actorId: string = 'player',
  currentTurn: number = 1
): CoPilotRecommendation {
  return {
    id: candidate.id || `rec_${Date.now()}`,
    type: (candidate.actionType as any) || 'tactical_optimization',
    title: candidate.title,
    description: candidate.description,
    confidenceScore: Math.min(99, Math.max(50, Math.round(candidate.utilityScore))),
    reasoningSummary: candidate.expectedOutcome || candidate.description,
    multiTurnPlanSequence: [
      {
        stepNumber: 1,
        actionType: candidate.actionType,
        costEstimate: candidate.costEstimate,
        expectedOutcome: candidate.expectedOutcome,
        riskFactor: candidate.riskFactor,
        targetId: candidate.targetId,
        parameters: candidate.parameters,
        apCost: candidate.apCost ?? 1
      }
    ],
    teachingExplanation: `Executing ${candidate.title} optimizes turn AP and maintains safety margin.`,
    targetActorId: actorId,
    generatedTurn: currentTurn,
    priorityWeight: candidate.utilityScore,
    category: (candidate.category as any) || 'economy',
    apCost: candidate.apCost
  };
}

export function listLegalCoPilotCandidates(
  evaluation: { candidates?: CoPilotActionCandidate[] } | null | undefined,
  apLeft?: number
): CoPilotActionCandidate[] {
  return (evaluation?.candidates || [])
    .filter((c: any) => c && c.isValid !== false && (apLeft === undefined || (c.apCost ?? 1) <= apLeft))
    .sort((a: any, b: any) => (b.utilityScore || 0) - (a.utilityScore || 0));
}

/**
 * Authoritative Co-Pilot Runtime Context.
 * Combines top-level React player state, global game state, and game settings.
 */
// CPFIX2: Extend CoPilotRuntimeContext to carry real component actorsById memo, aiPlayer, and teamsById
export interface CoPilotRuntimeContext {
  player: any;
  gameState: any;
  gameSettings: any;
  takeoverSession?: CoPilotTakeoverSession | null;
  actorsById?: Record<string, any>;
  aiPlayer?: any;
  teamsById?: Record<string, any>;
  /** V9.9 (SECTION 20AR): the play screen's own prices (the fare the Travel dialog charges). Absent outside the component. */
  humanRules?: { current: V99HumanDoItHandlers | null } | null;
  /** V9.9 (SECTION 20AR, W4A — f3-01): the Tourist's free retry while the play screen offers it (null / absent = no offer). */
  touristRetry?: V99TouristRetryOffer | null;
}

export function createCoPilotRuntimeContext(
  player: any,
  gameState: any,
  gameSettings: any,
  takeoverSession?: CoPilotTakeoverSession | null,
  actorsById?: Record<string, any>,
  aiPlayer?: any,
  teamsById?: Record<string, any>
): CoPilotRuntimeContext {
  return {
    player: player || {},
    gameState: gameState || {},
    gameSettings: gameSettings || gameState?.gameSettings || {},
    takeoverSession: takeoverSession ?? null,
    actorsById: (actorsById && Object.keys(actorsById).length > 0) ? actorsById : (gameState?.actorsById && Object.keys(gameState.actorsById).length > 0 ? gameState.actorsById : undefined),
    aiPlayer: aiPlayer || gameState?.aiPlayer || (actorsById?.ai) || undefined,
    teamsById: (teamsById && Object.keys(teamsById).length > 0) ? teamsById : (gameState?.teamsById && Object.keys(gameState.teamsById).length > 0 ? gameState.teamsById : undefined)
  };
}

/**
 * Evaluates game state and generates Co-Pilot player action candidates across ALL 13 categories.
 * Ranks candidates and categorizes Top Recommendation, Safer Alternative, Best Long-Term Alternative,
 * and Aggressive Alternative based on player primary goal, AP cost, money reserve floor, spending cap,
 * Guardian constraints, and expected state delta.
 */
export function generateCoPilotPlayerActionCandidates(
  gameStateOrContext: CoPilotRuntimeContext | any,
  player?: any,
  settings?: any,
  activePlan?: any
): CoPilotCandidateEvaluationResult {
  const isContext = gameStateOrContext && typeof gameStateOrContext === 'object' && 'gameState' in gameStateOrContext && 'player' in gameStateOrContext;
  const context: CoPilotRuntimeContext | null = isContext ? (gameStateOrContext as CoPilotRuntimeContext) : null;

  const gs = context ? context.gameState : (gameStateOrContext || {});
  const gameSettings = context ? context.gameSettings : (settings || gs.gameSettings || {});
  const candidateActorId = context?.player?.id || player?.id || gs?.humanPlayerId || 'player_1';
  const actorObj = context?.player || player || gs?.player || (gs?.actorsById && candidateActorId ? gs.actorsById[candidateActorId] : null) || {};
  const actorId = actorObj?.id || candidateActorId;

  const currentTurn = typeof gs.turn === 'number' ? gs.turn : (typeof gs.turnCounter === 'number' ? gs.turnCounter : (gs.day ?? 1));

  const cash = typeof actorObj.money === 'number' ? actorObj.money : (gs.player?.money ?? 1000);
  // Never use a leftover remaining-pool on actor.actionPoints — that marks every 1-AP candidate
  // invalid and the executor then silent-skips at 0/3. HUD/source of truth is actionsUsedThisTurn.
  const apSettings = context?.gameSettings || gs.gameSettings || (gameSettings?.playerActionsPerDay !== undefined ? gameSettings : gs);
  const ap = getRemainingActionPoints(actorObj, apSettings);
  const currentRegion = actorObj.currentRegion || actorObj.location || gs.player?.currentRegion || 'Sydney';
  const actorDebt = typeof actorObj.debt === 'number' ? actorObj.debt : (typeof actorObj.loans === 'number' ? actorObj.loans : 0);

  const coPilotSettings = settings || gameSettings?.coPilotSettings || gs.coPilotSettings || createDefaultCoPilotSettings();
  const spendingCaps = coPilotSettings?.spendingCaps || {};
  const minReserveFloor = typeof spendingCaps.minimumCashReserve === 'number' ? spendingCaps.minimumCashReserve : 250; // CPFIX1: Default reserve floor fallback 250
  const maxSpendPerAction = typeof spendingCaps.maximumSpendPerAction === 'number' ? spendingCaps.maximumSpendPerAction : 2500;

  const goal = activePlan?.primaryGoal || 'balanced';

  const candidates: CoPilotActionCandidate[] = [];

  const makeId = (catIdx: number, slug: string) => `candidate_cat${catIdx}_${slug}_t${currentTurn}`;

  // Category 1: Movement / Travel
  let travelTarget = 'Melbourne';
  if (typeof ADJACENT_REGIONS === 'object' && (ADJACENT_REGIONS as any)[currentRegion]) {
    const adj = (ADJACENT_REGIONS as any)[currentRegion];
    if (Array.isArray(adj) && adj.length > 0) {
      travelTarget = adj[0];
    }
  } else if (typeof REGIONS === 'object') {
    const validRegions = Object.keys(REGIONS).filter(r => r !== currentRegion);
    if (validRegions.length > 0) travelTarget = validRegions[0];
  }
  // V9.9 (SECTION 20AR): on the play screen the fare is the one the Travel dialog charges, so the card and the trip agree.
  const v99FareTo = (to: string): number => {
    const live = context?.humanRules?.current ? context.humanRules.current.travelCost(to) : null;
    return typeof live === 'number' && Number.isFinite(live) ? live : (typeof getActorTravelCost === 'function' ? getActorTravelCost(gs, actorObj, currentRegion, to, gameSettings) : 50);
  };
  // V9.9 (SECTION 20AR): the trip goes where challenges are still open for this actor (it used to be the first neighbour
  // in the list, which sent the player back and forth between two regions), and says why when nothing is left here.
  const v99Rival = context?.aiPlayer || gs?.actorsById?.ai || null;
  const v99Neighbours: string[] = v99TravelDestinationsFrom(currentRegion); // an island (Tasmania) has no neighbours: every other region is a destination
  // V9.9 (SECTION 20AR): the region's challenges (pushed in Category 5 below). The classic game's own challenges were
  // never proposed — the single action that wins matches — so a player who followed the advice ended a week on wages
  // while the rival won thousands. With approaches on, the play screen hands in the picker's own plans (livePlans), so
  // the card shows the odds the roll will use.
  const v99Tour = v99GrandTourView(gs, String(actorId));
  // The Grand Tour finale is offered on the play screen only (it is the player's own to take; the engine cannot stamp it).
  const v99Finale = context?.humanRules?.current?.challenge ? v99GrandTourFinaleOffer(v99Tour, currentRegion) : null;
  const v99ClassicInput = { actor: actorObj, world: gs, settings: gameSettings, rival: v99Rival, cash, reserve: minReserveFloor, apSettings, makeId, liveChance: context?.humanRules?.current?.challengeChance || null, finale: v99Finale };
  const v99ChallengeCandidates: CoPilotActionCandidate[] = gameSettings?.challengeApproachesEnabled === true
    ? [...(v99Finale ? v99BuildClassicChallengeCandidates({ ...v99ClassicInput, regionChallenges: false }) : []), ...buildCoPilotApproachCandidates({ actor: actorObj, world: gs, cash, reserve: minReserveFloor, apRemaining: ap, makeId, settings: gameSettings, seed: resolveEffectiveMatchSeed(gs, Number(gameSettings?.worldRngSeed) || 1) /* V9.9 (SECTION 20AS): the match's seed */, livePlans: context?.humanRules?.current?.approachPlans || null })]
    : v99BuildClassicChallengeCandidates(v99ClassicInput);
  // V9.9 (SECTION 20AR, W4B): on a regions goal the play screen's advice stakes regions and travels to the next one to
  // take (v99BuildRegionStakeCandidate, v99PlanRegionTrip). Only where the play screen's own deposit can carry it out.
  const v99RegionAdvice = context?.humanRules?.current?.stakeRegion ? { actor: actorObj, world: gs, settings: gameSettings, cash, reserve: minReserveFloor, rivalName: typeof v99Rival?.name === 'string' ? v99Rival.name : null } : null;
  const v99Stake = v99RegionAdvice ? v99BuildRegionStakeCandidate({ ...v99RegionAdvice, apSettings, makeId }) : null;
  const v99RegionTrip = v99RegionAdvice ? v99PlanRegionTrip({ ...v99RegionAdvice, fare: v99FareTo }) : null;
  const v99Trip = v99RegionTrip ? { target: v99RegionTrip.target, openThere: 0, reason: v99RegionTrip.reason } : v99PlanTravel({ actor: actorObj, world: gs, settings: gameSettings, from: currentRegion, neighbours: v99Neighbours, fare: v99FareTo, fallback: travelTarget, worthHere: v99ChallengesWorthTaking(v99ChallengeCandidates), tour: v99Tour });
  travelTarget = v99Trip.target;
  const travelCost = v99FareTo(travelTarget);
  candidates.push({
    id: makeId(1, 'travel'),
    category: 'travel',
    categoryIndex: 1,
    categoryName: 'Movement / Travel',
    title: `Relocate to ${travelTarget}`,
    description: `Travel from ${currentRegion} to ${travelTarget} to expand market access and access local regional opportunities.`,
    actionType: 'travel',
    apCost: 1,
    costEstimate: travelCost,
    expectedOutcome: `Establish operational presence in ${travelTarget}`,
    utilityScore: v99RegionTrip ? V99_REGION_TRIP_UTILITY : goal === 'territory' ? 88 : (v99Trip.reason ? 84 : 72), // V9.9 (SECTION 20AR): a trip to open challenges, with none left here, outranks a day's wage (W4B: a trip to the next region to take ranks above it)
    riskFactor: 10,
    rewardScore: 65,
    longTermScore: 72,
    expectedStateDelta: { cashDelta: -travelCost, apDelta: -1, influenceDelta: 5 },
    ...v99Gate(v99NotADestinationBlocker(travelTarget), v99LastDayTravelBlocker(gs, gameSettings, ap, v99CandidateRuleApCost('travel', actorObj, apSettings))), // V9.9 (SECTION 20AR): only to a real region; no fare on the last day unless an action is left to use on arrival
    targetId: travelTarget,
    adviceReason: v99Trip.reason || undefined,
    parameters: { destinationRegion: travelTarget, region: travelTarget }
  });
  if (v99Stake) candidates.push(v99Stake); // V9.9 (SECTION 20AR, W4B): the stake that takes the region the player stands in

  // Category 2: Infrastructure / Development
  const existingProjects = gs.infrastructureProjects ? Object.values(gs.infrastructureProjects) : [];
  const inProgressProject: any = existingProjects.find((p: any) => p.status === 'under_construction' || p.status === 'in_progress');
  let infraActionType = 'start_infrastructure_project';
  let infraParams: any = { region: currentRegion, infrastructureType: 'trade_depot', capitalAmount: 350 };
  let infraTitle = `Construct Trade Depot in ${currentRegion}`;
  let infraDesc = `Build regional trade depot facility to increase passive turn revenue and cargo capacity in ${currentRegion}.`;
  let infraCost = 350;

  if (inProgressProject) {
    infraActionType = 'invest_infrastructure_project';
    infraParams = { projectId: inProgressProject.id, amount: 350 };
    infraTitle = `Invest in ${inProgressProject.title || inProgressProject.name || 'the infrastructure project under way'}`; // V9.9 (SECTION 20AR): the project's name, never its internal id
    infraDesc = `Contribute $350 capital towards completing project ${inProgressProject.name || inProgressProject.id}.`;
    infraCost = 350;
  }

  candidates.push({
    id: makeId(2, 'infrastructure'),
    category: 'infrastructure',
    categoryIndex: 2,
    categoryName: 'Infrastructure / Development',
    title: infraTitle,
    description: infraDesc,
    actionType: infraActionType,
    apCost: 1,
    costEstimate: infraCost,
    expectedOutcome: `Advance regional infrastructure tier in ${currentRegion}`,
    utilityScore: goal === 'wealth' ? 92 : (goal === 'territory' ? 85 : 82),
    riskFactor: 15,
    rewardScore: 80,
    longTermScore: 95,
    expectedStateDelta: { cashDelta: -infraCost, apDelta: -1, influenceDelta: 15 },
    // V9.9 (SECTION 20AR): not offered while State Infrastructure is switched off (no screen, no progress, no payout), nor too late to pay back.
    ...v99Gate(v99SwitchedOffSystemBlocker(infraActionType, gameSettings), v99TooLateToPayBack(infraActionType, gs, gameSettings)),
    parameters: infraParams
  });

  // Category 3: Financial / Banking
  // V9.9 (SECTION 20AR, W3F1): emergency loans live in the `loans` list, which `actorDebt` never saw, so repaying one was
  // never proposed. "Repay Loan" is built from the list (the engine repays it only while no legacy `debt` is owed).
  const v99LoanInput: V99LoanAdviceInput = { actor: actorObj, world: gs, settings: gameSettings, cash, reserve: minReserveFloor, actionsLeft: ap, apSettings, makeId };
  const v99Repay = actorDebt > 0 && !context?.humanRules?.current ? null : v99BuildRepayLoanCandidate(v99LoanInput);
  if (v99Repay) candidates.push(v99Repay);
  let v99LateLoan: CoPilotActionCandidate | null = null;
  if (actorDebt > 0) {
    const repayAmount = Math.min(500, actorDebt);
    candidates.push({
      id: makeId(3, 'repay_loan'),
      category: 'loans_and_credit',
      categoryIndex: 3,
      categoryName: 'Financial / Banking',
      title: 'Repay Commercial Loan Debt Principal',
      description: `Pay down $${repayAmount} of your commercial credit. What you owe counts against your result.`, // V9.9 (SECTION 20AR): this credit carries no interest and no rating; the text no longer claims it does
      actionType: 'repay_loan',
      apCost: 1,
      costEstimate: repayAmount,
      expectedOutcome: `Reduce debt service drain by paydown of ${repayAmount}`,
      utilityScore: cash < minReserveFloor ? 65 : 78,
      riskFactor: 5,
      rewardScore: 70,
      longTermScore: 88,
      expectedStateDelta: { cashDelta: -repayAmount, apDelta: -1 },
      isValid: true,
      parameters: { repaymentAmount: repayAmount, amount: repayAmount }
    });
  } else if (cash >= minReserveFloor) {
    candidates.push({
      id: makeId(3, 'take_loan'),
      category: 'loans_and_credit',
      categoryIndex: 3,
      categoryName: 'Financial / Banking',
      title: 'Take Commercial Loan',
      description: 'Draw a $1,000 credit line to expand working capital.',
      actionType: 'take_loan',
      apCost: 1,
      costEstimate: 0,
      expectedOutcome: 'Expand working capital by $1,000',
      utilityScore: 75,
      riskFactor: 15,
      rewardScore: 75,
      longTermScore: 75,
      expectedStateDelta: { cashDelta: 1000, apDelta: -1 },
      ...v99Gate(v99SwitchedOffSystemBlocker('take_loan', gameSettings)), // V9.9 (SECTION 20AR): no credit line while Bank loans are switched off (it had no interest, no repayment and no entry on any screen)
      parameters: { principal: 1000, amount: 1000 }
    });
  } else {
    // V9.9 (SECTION 20AR, W3F1): the emergency loan under the game's own name with its real terms; offered only under
    // the bankruptcy line and first only in real danger (it was "Emergency Commercial Micro-Loan", a "free action",
    // and the top recommendation at $120 with a challenge and wages on offer). Outside real danger it is listed
    // after "Work for Wages", so equal scores resolve to the wage.
    const v99Loan = v99BuildEmergencyLoanCandidate(v99LoanInput);
    if (v99Loan.isValid && v99Loan.utilityScore < 90) v99LateLoan = v99Loan; else candidates.push(v99Loan);
  }

  // Category 4: Resource Management / Trade
  // V9.9 (SECTION 20AR): the market candidate is a real trade at the market's real price. It used to sell the first
  // inventory entry for a flat $100 at "1 AP" (a sale is free, so it could never pass its own check) or buy
  // 'minerals', which the Resource Market does not sell.
  candidates.push(v99BuildTradeCandidate({ id: makeId(4, 'trade'), actor: actorObj, world: gs, settings: gameSettings, rival: context?.aiPlayer || gs?.actorsById?.ai || null, tariffState: gs, apSettings, wealthGoal: goal === 'wealth', cash, reserve: minReserveFloor, spendCap: maxSpendPerAction })); // V10.1 (SECTION 20BB): the quantity is sized to the spare cash
  // Always-legal income fallback (same 'work' action the team AI actors use: +$50 wage, 1 AP).
  // Without it, once cash sits at the reserve floor with debt outstanding every remaining
  // candidate is a costed one and the turn ends at 0/3 forever.
  candidates.push({
    id: makeId(4, 'work'),
    category: 'resource_trading',
    categoryIndex: 4,
    categoryName: 'Resource Management / Trade',
    title: 'Work for Wages',
    description: 'Take a day of paid regional work for guaranteed wage income.',
    actionType: 'work',
    apCost: 1,
    costEstimate: 0,
    expectedOutcome: 'Earn $50 wage income',
    // Lowest utility of the executable set, but not below the default 0.70 confidence threshold
    // (utility/100), or the fallback would be filtered out exactly when it is needed.
    utilityScore: 70,
    riskFactor: 0,
    rewardScore: 40,
    longTermScore: 40,
    expectedStateDelta: { cashDelta: 50, apDelta: -1 },
    isValid: true,
    adviceReason: 'a sure $50 for one action', // V9.9 (SECTION 20AR): what it is, instead of the generic "costs only 1 AP"
    parameters: { wage: 50, amount: 50 }
  });
  if (v99LateLoan) candidates.push(v99LateLoan); // V9.9 (SECTION 20AR, W3F1): the loan outside real danger ranks after the wage

  // Category 5: Challenge / Quest Execution
  const regContracts = gs.regionalContracts || (gs as ExtendedGameState).gameState?.regionalContracts || {};
  const contractList: any[] = Object.values(regContracts);
  const activeContract = contractList.find((c: any) => c.status === 'active' && (c.assignedActorId === actorId || !c.assignedActorId));
  const availableContract = contractList.find((c: any) => c.status === 'available');
  // Legality gates. The canonical engine's accept/fulfill cases only check contract status, so
  // an ungated candidate accepted a $15k-requirement contract with $1,000 and then collected the
  // $35,000 payout on Day 1 with 0/50 grain delivered. Fulfil requires every mandatory objective
  // done; accept requires the contract's own requirements (money / equipment / standing).

  if (activeContract) {
    // V9.9 (SECTION 20AR): contracts are not offered while Regional Contracts is switched off; the card names the contract, never its internal id.
    const fulfilBlocker = v99SwitchedOffSystemBlocker('fulfill_regional_contract', gameSettings) || (contractObjectivesDone(activeContract) ? null : 'Contract objectives not yet completed');
    candidates.push({
      id: makeId(5, 'challenge'),
      category: 'contracts',
      categoryIndex: 5,
      categoryName: 'Challenge / Quest Execution',
      title: `Fulfill contract: ${activeContract.title || 'your active contract'}`,
      description: `Deliver required deliverables to complete active contract ${activeContract.title || activeContract.id}.`,
      actionType: 'fulfill_regional_contract',
      apCost: 1,
      costEstimate: 0,
      expectedOutcome: `Earn contract completion payout and regional standing`,
      utilityScore: 92,
      riskFactor: 15,
      rewardScore: 90,
      longTermScore: 86,
      expectedStateDelta: { cashDelta: activeContract.rewards?.money || 450, apDelta: -1, standingDelta: 10 },
      isValid: !fulfilBlocker,
      invalidationReason: fulfilBlocker || undefined,
      targetId: activeContract.id,
      parameters: { contractId: activeContract.id }
    });
  } else if (availableContract) {
    const acceptBlocker = v99SwitchedOffSystemBlocker('accept_regional_contract', gameSettings) || contractAcceptBlocker(availableContract, actorObj, gs); // V9.9 (SECTION 20AR)
    candidates.push({
      id: makeId(5, 'challenge'),
      category: 'contracts',
      categoryIndex: 5,
      categoryName: 'Challenge / Quest Execution',
      title: `Accept contract: ${availableContract.title || 'a regional contract'}`, // V9.9 (SECTION 20AR): the contract's name, never its internal id
      description: `Accept regional contract ${availableContract.title || availableContract.id} to lock in reward milestones.`,
      actionType: 'accept_regional_contract',
      apCost: 1,
      costEstimate: 0,
      expectedOutcome: `Lock in contract deliverable rewards`,
      utilityScore: 88,
      riskFactor: 15,
      rewardScore: 85,
      longTermScore: 84,
      expectedStateDelta: { cashDelta: 0, apDelta: -1 },
      isValid: !acceptBlocker,
      invalidationReason: acceptBlocker || undefined,
      targetId: availableContract.id,
      parameters: { contractId: availableContract.id }
    });
  } else {
    // No active or available contract: the engine no-ops on this synthetic id (AP delta 0), which
    // failed post-condition verification every time it was picked. Kept for the plan/UI listing
    // but never executable.
    const sampleContractId = contractList[0]?.id || `contract_${currentRegion}_${currentTurn}`;
    candidates.push({
      id: makeId(5, 'challenge'),
      category: 'contracts',
      categoryIndex: 5,
      categoryName: 'Challenge / Quest Execution',
      title: 'Fulfill Regional Contract Milestone',
      description: 'Deliver required materials to complete active contract deliverable before deadline.',
      actionType: 'fulfill_regional_contract',
      apCost: 1,
      costEstimate: 150,
      expectedOutcome: 'Earn contract payout and +10 Regional Standing',
      utilityScore: 85,
      riskFactor: 15,
      rewardScore: 88,
      longTermScore: 85,
      expectedStateDelta: { cashDelta: 450, apDelta: -1, standingDelta: 10 },
      isValid: false,
      invalidationReason: 'No active contract to fulfil',
      parameters: { contractId: sampleContractId }
    });
  }

  // V9.6 (SECTION 20AH): approach challenges — the Co-Pilot names the best approach, its odds and the chain it advances.
  // V9.9 (SECTION 20AR): approach candidates as before, or — new — the classic game's own challenges (both built above, before the trip is planned).
  // An approach card quotes what the roll pays (character bonus, streak and mastery included), not the bare wager × multiplier.
  const v99ApproachLeaderTax = context?.humanRules?.current ? v99HumanSellHandicap(gs, actorObj, v99Rival, gameSettings).leaderTax : false;
  v99ChallengeCandidates.forEach(c => { candidates.push(v99ApproachCandidateWithRollPayout(c, actorObj, v99ApproachLeaderTax)); });
  // V9.9 (SECTION 20AR, W4A — f3-01): the Tourist's free retry, while the play screen offers it and can carry it out.
  if (context?.touristRetry && context?.humanRules?.current?.touristRetry) candidates.push(v99BuildTouristRetryCandidate({ offer: context.touristRetry, actor: actorObj, world: gs, settings: gameSettings, rival: v99Rival, cash, makeId, liveChance: context.humanRules.current.challengeChance || null }));

  // Category 6: Expedition / Discovery
  // V9.9 (SECTION 20AR): a real expedition site or none. The candidate used to invent "site_<region>_<turn>" and was
  // offered while expeditions were switched off: $250 for an expedition with no screen that nothing ever completed.
  const v99Site = v99RealExpeditionSite(gs, actorObj); // a site whose gear and standing the actor has
  const targetExped: any = v99Site;
  const expedSiteId = v99Site ? v99Site.id : `site_${currentRegion}_${currentTurn}`;
  const expedCost = 250;
  candidates.push({
    id: makeId(6, 'expedition'),
    category: 'expeditions',
    categoryIndex: 6,
    categoryName: 'Expedition / Discovery',
    title: targetExped?.title ? `Launch ${targetExped.title}` : 'Dispatch Inland Discovery Expedition',
    description: 'Send exploration team into target territory to survey ancient artifact sites.',
    actionType: 'start_expedition',
    apCost: 1,
    costEstimate: expedCost,
    expectedOutcome: 'Recover rare relic artifact and unlock strategic research data',
    utilityScore: goal === 'discovery' ? 95 : 81,
    riskFactor: 35,
    rewardScore: 95,
    longTermScore: 85,
    expectedStateDelta: { cashDelta: -expedCost, apDelta: -1, progressDelta: 25 },
    // V9.9 (SECTION 20AR): one expedition per site. The site id is the same all turn and launching again overwrote the
    // running expedition, so every further press paid $250 and an action for nothing new.
    ...v99Gate(v99SwitchedOffSystemBlocker('start_expedition', gameSettings), v99Site ? null : (v99RealExpeditionSite(gs) ? 'No expedition site is within your reach yet' : 'No expedition site is available'), v99ExpeditionAlreadyLaunched(gs, expedSiteId) ? 'This expedition is already under way' : null, v99TooLateToPayBack('start_expedition', gs, gameSettings)),
    targetId: expedSiteId,
    parameters: { siteId: expedSiteId, targetId: expedSiteId }
  });

  // Category 7: Competitive Action / Sabotage / Intel
  const allActors = gs.actorsById ? Object.values(gs.actorsById) : [];
  const rivalActor: any = allActors.find((a: any) => a.id !== actorId);
  const rivalTargetId = rivalActor?.id || 'actor_rival_1';
  const intelCost = 200;
  candidates.push({
    id: makeId(7, 'competitive'),
    category: 'rival_interactions',
    categoryIndex: 7,
    categoryName: 'Competitive Action / Sabotage / Intel',
    title: `Challenge Rival Operations (${rivalActor?.name || 'your rival'})`, // V9.9 (SECTION 20AR): the rival's name, never its internal id
    description: `Engage ${rivalActor?.name || 'your rival'} in a competitive challenge for market control.`,
    actionType: 'challenge',
    apCost: 1,
    costEstimate: intelCost,
    expectedOutcome: 'Gain advantage in regional market share over rival actor',
    utilityScore: 79,
    riskFactor: 25,
    rewardScore: 85,
    longTermScore: 70,
    expectedStateDelta: { cashDelta: -intelCost, apDelta: -1 },
    // The canonical 'challenge' case treats a missing isWin as a win and pays wager*2, so this
    // synthetic candidate was a guaranteed +$400 per AP. Not executable until it carries a resolved
    // outcome; kept in the list for the plan/UI.
    isValid: false,
    invalidationReason: 'Not available — a rival cannot be challenged directly in this version', // V9.9 (SECTION 20AR): plain words
    targetId: rivalTargetId,
    parameters: { targetActorId: rivalTargetId, targetTeamId: rivalActor?.teamId }
  });

  // Category 8: Policy / Governance
  const activeProposals = gs.activeProposals || [];
  if (activeProposals.length > 0) {
    const prop = activeProposals[0];
    candidates.push({
      id: makeId(8, 'policy'),
      category: 'team_governance',
      categoryIndex: 8,
      categoryName: 'Policy / Governance',
      title: `Vote on Policy Proposal ${prop.id}`,
      description: `Cast team governance vote on proposal ${prop.title || prop.id}.`,
      actionType: 'vote',
      apCost: 1,
      costEstimate: 0,
      expectedOutcome: 'Participate in team policy governance decision',
      utilityScore: 83,
      riskFactor: 5,
      rewardScore: 75,
      longTermScore: 92,
      expectedStateDelta: { cashDelta: 0, apDelta: -1 },
      isValid: true,
      parameters: { proposalId: prop.id }
    });
  } else {
    // The engine debits the donor even when the recipient id does not exist, so the placeholder
    // 'teammate' target destroyed $100 per use. Only valid with a real same-team recipient.
    const teammate: any = allActors.find((a: any) => a && a.id !== actorId && a.teamId && a.teamId === actorObj.teamId);
    candidates.push({
      id: makeId(8, 'policy'),
      category: 'team_governance',
      categoryIndex: 8,
      categoryName: 'Policy / Governance',
      title: 'Transfer Treasury Funds to Teammate',
      description: 'Provide $100 capital support transfer to teammate to maintain team economic balance.',
      actionType: 'give_cash',
      apCost: 1,
      costEstimate: 100,
      expectedOutcome: '+100 capital transfer to team member in need',
      utilityScore: 80,
      riskFactor: 5,
      rewardScore: 75,
      longTermScore: 90,
      expectedStateDelta: { cashDelta: -100, apDelta: -1 },
      isValid: Boolean(teammate),
      invalidationReason: teammate ? undefined : 'No teammate available to receive funds',
      targetId: teammate?.id,
      parameters: { amount: 100, targetActorId: teammate?.id || 'teammate' }
    });
  }

  // Category 9: Disaster Response / Risk Mitigation
  const activeEvent = gs.activeDynamicEvent;
  const crisisCost = 200;
  candidates.push({
    id: makeId(9, 'disaster_response'),
    category: 'emergency_rescue',
    categoryIndex: 9,
    categoryName: 'Disaster Response / Risk Mitigation',
    title: activeEvent?.title ? `Mitigate Hazard: ${activeEvent.title}` : 'Deploy Emergency Crisis Relief Protocol',
    description: 'Fund regional hazard mitigation to restore lost standing and protect infrastructure.',
    actionType: 'emergency_rescue',
    apCost: 1,
    costEstimate: crisisCost,
    expectedOutcome: 'Reduce regional crisis severity index and gain standing bonus',
    utilityScore: activeEvent ? 94 : 87,
    riskFactor: 15,
    rewardScore: 75,
    longTermScore: 85,
    expectedStateDelta: { cashDelta: -crisisCost, apDelta: -1, standingDelta: 20 },
    // The engine's 'emergency_rescue' only writes activeDynamicEvent.severity, which nothing reads
    // (dynamic events are booms/festivals/shortages with no severity), so the action is a pure
    // $200 + 1 AP sink — Co-Pilot spent 3 AP a turn "mitigating" a Cultural Festival. Kept in the
    // list for the panel, never executable until the engine gives it an effect.
    isValid: false,
    invalidationReason: activeEvent ? 'Not available — this event needs no relief effort' : 'No active crisis to mitigate', // V9.9 (SECTION 20AR): plain words
    parameters: { crisisId: activeEvent?.id, region: currentRegion }
  });

  // Category 10: Victory Path Action
  // V9.9 (SECTION 20AR): a real shop item at the shop's real price, under the shop's own rules (switched on, NSW or
  // VIC, no duplicates, affordable). It used to "buy" 'navigator_toolkit', which no shop sells, for a made-up $600.
  candidates.push(v99BuildEquipmentCandidate({ id: makeId(10, 'victory_path'), actor: actorObj, world: gs, settings: gameSettings, apSettings, cash }));

  // Category 11: Turn Management
  candidates.push({
    id: makeId(11, 'turn_management'),
    category: 'turn_management',
    categoryIndex: 11,
    categoryName: 'Turn Management',
    title: 'Complete Turn Operations & Queue Maintenance',
    description: 'Finalize current turn actions, execute maintenance checks, and prepare next turn sequence.',
    actionType: 'end_turn_prep',
    apCost: 0,
    costEstimate: 0,
    expectedOutcome: 'Ensure clean turn transition with zero unassigned AP loss',
    utilityScore: 60,
    riskFactor: 0,
    rewardScore: 50,
    longTermScore: 50,
    expectedStateDelta: { cashDelta: 0, apDelta: 0 },
    isValid: true
  });

  // Category 12: Pass / Conserve AP
  candidates.push({
    id: makeId(12, 'pass'),
    category: 'pass',
    categoryIndex: 12,
    categoryName: 'Pass / Conserve AP',
    title: V101_PASS_TURN_TITLE, // V10.1 (SECTION 20BB): was "Conserve Action Points for Next Turn" / "Rollover +1 AP": unused actions have never carried over
    description: V101_PASS_TURN_DESCRIPTION,
    actionType: 'conserve_ap',
    apCost: 0,
    costEstimate: 0,
    expectedOutcome: V101_PASS_TURN_OUTCOME,
    utilityScore: 65,
    riskFactor: 0,
    rewardScore: 55,
    longTermScore: 62,
    expectedStateDelta: { cashDelta: 0, apDelta: 0 },
    isValid: true
  });

  // Category 13: Emergency Restructure
  candidates.push({
    id: makeId(13, 'emergency_restructure'),
    category: 'emergency_restructure',
    categoryIndex: 13,
    categoryName: 'Emergency Restructure',
    title: 'Execute Emergency Capital Restructuring',
    description: 'Liquidate non-essential assets and restructure debt obligations during financial distress.',
    actionType: 'emergency_restructure',
    apCost: 1,
    costEstimate: 0,
    expectedOutcome: 'Stabilize operational cashflow and reduce debt pressure index',
    utilityScore: cash < minReserveFloor ? 95 : 70,
    riskFactor: 20,
    rewardScore: 70,
    longTermScore: 80,
    expectedStateDelta: { cashDelta: 500, apDelta: -1 },
    // 'emergency_restructure' has no case in reduceGameAction: the default branch marks it executed
    // and charges 1 AP for nothing. Never executable.
    isValid: false,
    invalidationReason: 'Not available in this version' // V9.9 (SECTION 20AR): plain words
  });

  // V9.9 (SECTION 20AR): every candidate's action cost comes from the rules the engine charges, not from a literal.
  v99NormalizeCandidateActionCosts(candidates, actorObj, apSettings);

  // Apply constraints (AP cost, cash reserve floor, spend caps, Guardian constraints)
  const guardianSafetyEnabled = coPilotSettings?.guardianSafetyEnabled ?? true;
  const blockedCategories: string[] = coPilotSettings?.blockedCategories || [];
  const maxRiskTolerance = typeof coPilotSettings?.maxRiskTolerance === 'number' ? coPilotSettings.maxRiskTolerance : 100;

  const maxSpendPerTurn = typeof spendingCaps.maximumSpendPerTurn === 'number' ? spendingCaps.maximumSpendPerTurn : 10000;
  const currentTurnSpend = (context?.takeoverSession?.spentThisPlayerTurn) || 0;
  const minConfidence = typeof coPilotSettings?.minimumConfidenceThreshold === 'number' ? coPilotSettings.minimumConfidenceThreshold : 0;

  for (const c of candidates) {
    // V9.9 (SECTION 20AR): a candidate that is already unavailable keeps its own reason ("Expeditions are switched off
    // in this match"); it used to be replaced by a spending-cap line that suggested more cash would make it available.
    if (c.isValid === false && c.invalidationReason) continue;
    const mapped = mapActionToCoPilotCategory({ type: c.actionType, actionId: c.actionType });
    const confidence01 = typeof (c as any).confidenceScore === 'number' ? (c as any).confidenceScore : ((c.utilityScore || 0) / 100);
    if (ap < c.apCost) {
      c.isValid = false;
      c.invalidationReason = `Insufficient Action Points (${ap} available, ${c.apCost} required)`;
    } else if (c.costEstimate > 0 && (cash - c.costEstimate) < minReserveFloor) {
      c.isValid = false;
      c.invalidationReason = `Cost $${c.costEstimate} breaches minimum cash reserve floor ($${minReserveFloor})`;
    } else if (c.costEstimate > maxSpendPerAction) {
      c.isValid = false;
      c.invalidationReason = `Cost $${c.costEstimate} exceeds maximum spend per action cap ($${maxSpendPerAction})`;
    } else if (c.costEstimate > 0 && maxSpendPerTurn > 0 && (currentTurnSpend + c.costEstimate) > maxSpendPerTurn) {
      c.isValid = false;
      c.invalidationReason = `Cost $${c.costEstimate} would exceed maximum spend per turn cap ($${maxSpendPerTurn})`;
    } else if (coPilotSettings?.categoryToggles && mapped.category && coPilotSettings.categoryToggles[mapped.category] === false) {
      c.isValid = false;
      c.invalidationReason = `Action category '${mapped.categoryLabel}' (${mapped.category}) is disabled in Co-Pilot settings`;
    } else if (coPilotSettings?.permissionToggles && mapped.permissionToggleKey && coPilotSettings.permissionToggles[mapped.permissionToggleKey] === false) {
      c.isValid = false;
      c.invalidationReason = `Permission toggle '${mapped.permissionToggleKey}' is disabled in Co-Pilot settings`;
    } else if (minConfidence > 0 && confidence01 < minConfidence) {
      c.isValid = false;
      c.invalidationReason = `Rated ${Math.round(confidence01 * 100)}%, below the ${Math.round(minConfidence * 100)}% your Co-Pilot settings ask for`; // V9.9 (SECTION 20AR): plain words (was "Candidate confidence (0.60) is below minimumConfidenceThreshold (0.7)")
    } else if (guardianSafetyEnabled && blockedCategories.includes(c.category as string)) {
      c.isValid = false;
      c.invalidationReason = `Action category '${c.category}' is blocked by Guardian Safety constraints`;
    } else if (guardianSafetyEnabled && c.riskFactor > maxRiskTolerance) {
      c.isValid = false;
      c.invalidationReason = `Risk factor (${c.riskFactor}) exceeds Guardian maximum risk tolerance (${maxRiskTolerance})`;
    }
  }

  const validCandidates = candidates.filter(c => c.isValid);
  const activeValid = validCandidates.filter(c => typeof c.categoryIndex === 'number' && c.categoryIndex >= 1 && c.categoryIndex <= 10);
  const candidatePool = activeValid.length > 0 ? activeValid : validCandidates;
  // Background AI handoff: while the player has delegated control to Co-Pilot, the prepared strategic context
  // nudges the ranking of Co-Pilot's OWN valid candidates. Validity, authority and execution are unchanged.
  const handoffSession = context?.takeoverSession;
  if (handoffSession && !['terminated', 'disabled', 'interrupted', 'paused'].includes(String(handoffSession.status))) {
    applyBackgroundHandoffToCoPilotCandidates(candidatePool, (gs as any)?.backgroundAI?.coPilotHandoffPackage);
  }
  v99KeepLoanOrder(candidatePool); // V9.9 (SECTION 20AR, W3F1): a due repayment stays first and a loan outside real danger stays under the wage, whatever the handoff added

  const utilitySorted = [...candidatePool].sort((a, b) => b.utilityScore - a.utilityScore);
  const topRecommendation = utilitySorted.length > 0 ? utilitySorted[0] : null;
  if (topRecommendation) {
    topRecommendation.recommendationType = 'top';
  }

  const saferSorted = [...candidatePool].sort((a, b) => a.riskFactor - b.riskFactor);
  let saferAlternative = saferSorted.find(c => c.id !== topRecommendation?.id) || saferSorted[0] || null;
  if (saferAlternative) {
    saferAlternative = { ...saferAlternative, recommendationType: 'safer' };
  }

  const longTermSorted = [...candidatePool].sort((a, b) => b.longTermScore - a.longTermScore);
  let bestLongTermAlternative = longTermSorted.find(c => c.id !== topRecommendation?.id && c.id !== saferAlternative?.id) || longTermSorted[0] || null;
  if (bestLongTermAlternative) {
    bestLongTermAlternative = { ...bestLongTermAlternative, recommendationType: 'best_long_term' };
  }

  const aggressiveSorted = [...candidatePool].sort((a, b) => b.rewardScore - a.rewardScore);
  let aggressiveAlternative = aggressiveSorted.find(c => c.id !== topRecommendation?.id && c.id !== saferAlternative?.id && c.id !== bestLongTermAlternative?.id) || aggressiveSorted[0] || null;
  if (aggressiveAlternative) {
    aggressiveAlternative = { ...aggressiveAlternative, recommendationType: 'aggressive' };
  }

  return {
    candidates,
    topRecommendation,
    saferAlternative,
    bestLongTermAlternative,
    aggressiveAlternative,
    categoriesEvaluatedCount: 13
  };
}


// CO-PILOT SYSTEM: MILESTONE 4 TAKEOVER STATE MACHINE & CONTROL RETURN RULES

export const COPILOT_COMMITTED_ACTION_TOKENS = new Set<string>();

export function rememberCoPilotActionToken(token?: string): boolean {
  if (!token) return true;
  if (COPILOT_COMMITTED_ACTION_TOKENS.has(token)) return false;
  COPILOT_COMMITTED_ACTION_TOKENS.add(token);
  return true;
}

export const COPILOT_EXECUTABLE_STATUSES: readonly CoPilotTakeoverStatus[] = [
  'active',
  'active_player_turn',
  'planning',
  'ready',
  'executing',
  'verifying',
  'replanning',
  'resuming',
  'ending_player_turn',
  'waiting_for_other_players',
  'awaiting_approval'
];

export const COPILOT_TERMINAL_STATUSES: readonly CoPilotTakeoverStatus[] = [
  'terminated',
  'disabled',
  'completed',
  'failed',
  'interrupted'
];

export const COPILOT_NON_EXECUTING_AUTHORITY_MODES: readonly CoPilotAuthorityMode[] = [
  'off',
  'monitor_only',
  'warnings',
  'recommendations'
];

export function resolveCanonicalCoPilotSettings(
  settings?: Partial<CoPilotSettings> | null,
  state?: any,
  gameSettings?: any
): CoPilotSettings {
  const nested =
    settings ||
    gameSettings?.coPilotSettings ||
    state?.gameSettings?.coPilotSettings ||
    state?.coPilotSettings ||
    state?.settings?.coPilotSettings;
  const sanitized = sanitizeCoPilotSettings(nested);
  const topEnabled = gameSettings?.coPilotEnabled ?? state?.gameSettings?.coPilotEnabled ?? state?.coPilotEnabled;
  const topMode = gameSettings?.coPilotAuthorityMode ?? state?.gameSettings?.coPilotAuthorityMode ?? state?.coPilotAuthorityMode;
  if (topEnabled === false) {
    sanitized.coPilotEnabled = false;
  }
  if (typeof topMode === 'string' && COPILOT_NON_EXECUTING_AUTHORITY_MODES.includes(topMode as CoPilotAuthorityMode)) {
    if (sanitized.authorityMode === 'full_co_pilot' && topMode === 'off') {
      sanitized.authorityMode = 'off';
      sanitized.coPilotEnabled = false;
    }
  }
  return sanitized;
}

export function isCoPilotManuallyStopped(session: CoPilotTakeoverSession | null | undefined): boolean {
  if (!session) return false;
  // Only an explicit human Stop / Take Control / Disable latches Resume.
  // False SET_TURN interrupts and execution-failure interrupts must NOT look like "You are in control".
  return Boolean(session.manualStopLatched || session.isInterruptedByPlayer);
}

export function isCoPilotAutoResumable(session: CoPilotTakeoverSession | null | undefined): boolean {
  if (!session || isCoPilotManuallyStopped(session)) return false;
  if (COPILOT_AUTO_RESUME_STATUSES.includes(session.status)) return true;
  if (session.status === 'interrupted' && !session.manualStopLatched && !session.isInterruptedByPlayer) return true;
  return false;
}

export function isCoPilotHumanTurnOwner(state: any, turnOrActorId: any): boolean {
  if (turnOrActorId === undefined || turnOrActorId === null) return false;
  if (turnOrActorId === 'player' || turnOrActorId === 0 || turnOrActorId === '0' || turnOrActorId === 'human') return true;
  const idStr = String(turnOrActorId);
  if (idStr === 'ai' || idStr.toLowerCase().startsWith('ai_') || idStr.toLowerCase().startsWith('ai-')) return false;
  const humanId = state?.humanPlayerId ?? state?.player?.id ?? state?.humanPlayer?.id;
  if (humanId !== undefined && (turnOrActorId === humanId || idStr === String(humanId))) return true;
  return typeof isHumanActor === 'function' ? isHumanActor(turnOrActorId, state) : false;
}

export const COPILOT_AUTO_RESUME_STATUSES: readonly CoPilotTakeoverStatus[] = [
  'waiting_for_other_players',
  'resuming',
  'paused'
];

export function isCoPilotAuthorityExecutable(settings: CoPilotSettings | null | undefined): boolean {
  const s = sanitizeCoPilotSettings(settings);
  if (!s.coPilotEnabled) return false;
  if (COPILOT_NON_EXECUTING_AUTHORITY_MODES.includes(s.authorityMode)) return false;
  if (s.authorityMode === 'automatic_rescue' && !s.automaticRescueEnabled) return false;
  return s.authorityMode === 'ask_before_acting' || s.authorityMode === 'automatic_rescue' || s.authorityMode === 'full_co_pilot';
}

export function isCoPilotSessionExecutable(session: CoPilotTakeoverSession | null | undefined): boolean {
  if (!session) return false;
  if (isCoPilotManuallyStopped(session)) return false;
  if (!session.sessionToken) return false;
  if (COPILOT_TERMINAL_STATUSES.includes(session.status)) return false;
  if (session.status === 'blocked' || session.status === 'disabled') return false;
  if (session.status === 'paused') return false;
  return COPILOT_EXECUTABLE_STATUSES.includes(session.status);
}

export function shouldHoldCoPilotUntilNextHumanTurn(
  session: CoPilotTakeoverSession | null | undefined,
  state: any
): boolean {
  if (!session) return false;
  const turnKey = getCoPilotHumanTurnKey(state, session.targetActorId);
  return Boolean(session.endTurnIssuedForTurnKey && session.endTurnIssuedForTurnKey === turnKey);
}

export function getCoPilotHumanTurnKey(state: any, actorId?: string): string {
  const tc = state?.turnCounter ?? state?.turn ?? state?.day ?? 0;
  const actor = actorId || state?.humanPlayerId || state?.currentActorId || 'player';
  // 1v1 modes (ai / grand_tour / scenario) rotate turns with SET_TURN, which never bumps
  // turnCounter — only `day` moves (advanceDay runs before the hand-back). Without the day the
  // human's second turn had the same key as the first, so Co-Pilot treated it as already ended
  // and never resumed. Team mode bumps turnCounter per actor, so the combined key stays unique.
  const day = typeof state?.day === 'number' ? `:d${state.day}` : '';
  return `${actor}:${tc}${day}`;
}

export function resetHumanTurnActionsInState(state: any, humanId?: string): { player: any; actorsById: any } {
  const id = humanId || state?.humanPlayerId || state?.player?.id || 'player';
  let player = state?.player;
  if (player) {
    player = { ...player, actionsUsedThisTurn: 0, overrideActionsGranted: 0, usedFreeChallengeThisTurn: false };
  }
  let actorsById = state?.actorsById;
  if (actorsById) {
    actorsById = { ...actorsById };
    const keys = new Set([id, 'player', '0', state?.humanPlayerId].filter((k: any) => k !== undefined && k !== null).map(String));
    for (const k of Object.keys(actorsById)) {
      const actor = actorsById[k];
      if (keys.has(String(k)) || (actor?.id !== undefined && keys.has(String(actor.id)))) {
        actorsById[k] = { ...actor, actionsUsedThisTurn: 0, overrideActionsGranted: 0, usedFreeChallengeThisTurn: false };
      }
    }
  }
  return { player, actorsById };
}

export function syncHumanPlayerIntoGameState(state: any, player: any): any {
  if (!state || !player) return state;
  const hid = player.id || state.humanPlayerId || 'player';
  let next = { ...state, player: { ...(state.player || {}), ...player } };
  if (next.actorsById) {
    const actorsById = { ...next.actorsById };
    const keys = [hid, 'player', '0', state.humanPlayerId].filter(Boolean);
    for (const k of keys) {
      if (actorsById[k]) {
        actorsById[k] = {
          ...actorsById[k],
          ...player,
          actionsUsedThisTurn: player.actionsUsedThisTurn,
          overrideActionsGranted: player.overrideActionsGranted
        };
      }
    }
    next = { ...next, actorsById };
  }
  return next;
}

export function resolveCoPilotTurnOrder(state: any, payloadTurnOrder?: any): string[] {
  if (Array.isArray(payloadTurnOrder) && payloadTurnOrder.length > 0) return payloadTurnOrder;
  if (Array.isArray(state?.turnOrder) && state.turnOrder.length > 0) return state.turnOrder;
  if (state?.teamsById && Object.keys(state.teamsById).length > 0) {
    return ['player', 'ai', 'ally_ai', 'enemy_ai_2'];
  }
  return ['player', 'ai'];
}

export function resolveNextNonHumanActorId(state: any, order?: string[]): string {
  const turnOrder = resolveCoPilotTurnOrder(state, order);
  const current = state?.currentActorId || 'player';
  let idx = turnOrder.indexOf(current);
  if (idx < 0) idx = 0;
  for (let step = 1; step <= turnOrder.length; step += 1) {
    const id = turnOrder[(idx + step) % turnOrder.length];
    if (!id) continue;
    if (id === 'player' || id === '0' || id === state?.humanPlayerId) continue;
    if (typeof isCoPilotHumanTurnOwner === 'function' && isCoPilotHumanTurnOwner(state, id)) continue;
    return id;
  }
  return 'ai';
}

export function isNonExecutorAdvanceBlocked(state: any, payload?: any): boolean {
  if (payload?.fromCoPilotExecutor) return false;
  const session = payload?.takeoverSession || state?.takeoverSession;
  if (!session || isCoPilotManuallyStopped(session)) return false;
  if (session.status === 'terminated' || session.status === 'disabled' || session.status === 'completed' || session.status === 'failed') return false;
  const currentIsHuman = (typeof isCoPilotHumanTurnOwner === 'function' && isCoPilotHumanTurnOwner(state, state?.currentActorId))
    || state?.currentTurn === 'player'
    || state?.currentActorId === 'player';
  if (!currentIsHuman) return false;
  // Live Co-Pilot on the human turn: team-AI / stale ADVANCE must not skip Robin, even if claimHeld
  // is still false at the instant Explorer finishes (claim is taken in the same reducer step).
  return true;
}

export function claimCoPilotHumanTurn(
  session: CoPilotTakeoverSession,
  state: any,
  writer: string = 'claim'
): CoPilotTakeoverSession {
  if (!session || isCoPilotManuallyStopped(session)) return session;
  const turnKey = getCoPilotHumanTurnKey(state, session.targetActorId);
  if (session.claimHeld && session.claimedTurnKey === turnKey) {
    return session;
  }
  const resumed = typeof applyCoPilotHumanTurnResume === 'function'
    ? applyCoPilotHumanTurnResume(session, state, writer)
    : session;
  const claimed: CoPilotTakeoverSession = {
    ...resumed,
    claimHeld: true,
    claimedTurnKey: turnKey,
    humanTurnClaimEpoch: (resumed.humanTurnClaimEpoch || 0) + 1,
    status: (resumed.status === 'waiting_for_other_players' || resumed.status === 'paused' || resumed.status === 'resuming' || resumed.status === 'interrupted' || resumed.status === 'replanning' || resumed.status === 'ending_player_turn')
      ? 'active'
      : resumed.status
  };
  recordDiag2Event('COPILOT_CLAIM', {
    writer,
    claimedTurnKey: turnKey,
    epoch: claimed.humanTurnClaimEpoch,
    currentActorId: state?.currentActorId,
    turnCounter: state?.turnCounter ?? state?.turn
  });
  return claimed;
}

export function releaseCoPilotHumanTurnClaim(
  session: CoPilotTakeoverSession | null | undefined,
  writer: string = 'release'
): CoPilotTakeoverSession {
  if (!session) return session as any;
  if (!session.claimHeld) return session;
  recordDiag2Event('COPILOT_CLAIM_RELEASE', {
    writer,
    claimedTurnKey: session.claimedTurnKey,
    epoch: session.humanTurnClaimEpoch
  });
  return { ...session, claimHeld: false };
}

export function applyClaimedTurnActionReset(state: any, session: CoPilotTakeoverSession | null | undefined): any {
  if (!state || !session?.claimHeld) return state;
  if ((session.actionsThisHumanTurn || 0) > 0) return state;
  const player = resolveFreshHumanPlayer(state);
  const used = Number(player?.actionsUsedThisTurn) || 0;
  if (used <= 0) return state;
  const reset = resetHumanTurnActionsInState(state, player?.id);
  recordDiag2Event('COPILOT_CLAIM_RESET_AP', { prevUsed: used, writer: 'claim_safety' });
  return {
    ...state,
    player: reset.player || state.player,
    actorsById: reset.actorsById || state.actorsById
  };
}

export function mintCoPilotSessionToken(state?: any): string {
  const timestamp = Date.now();
  // V10.1 (SECTION 20BC): in a V10.1 match the token's draw is not taken from the rival's AIReasoning stream.
  const rand = typeof drawGameRandom === 'function' ? drawGameRandom(state, v101SessionRandomDomain(state), 'deterministic') : 0.5;
  const randSuffix = Math.floor(rand * 1000000).toString(36);
  return `cptoken_${timestamp}_${randSuffix}`;
}

export function resolveFreshHumanPlayer(gameState: any, fallbackPlayer?: any): any {
  const humanId = gameState?.humanPlayerId || fallbackPlayer?.id || gameState?.player?.id || 'player';
  return (
    (gameState?.actorsById && (gameState.actorsById[humanId] || gameState.actorsById.player || gameState.actorsById['0'])) ||
    gameState?.humanPlayer ||
    gameState?.player ||
    fallbackPlayer ||
    {}
  );
}

export function applyCoPilotHumanTurnResume(
  session: CoPilotTakeoverSession,
  state: any,
  writer: string = 'applyCoPilotHumanTurnResume'
): CoPilotTakeoverSession {
  if (!session || isCoPilotManuallyStopped(session)) {
    return session;
  }
  if (COPILOT_TERMINAL_STATUSES.includes(session.status) && !isCoPilotAutoResumable(session)) {
    return session;
  }
  const turnKey = getCoPilotHumanTurnKey(state, session.targetActorId);
  if (shouldHoldCoPilotUntilNextHumanTurn(session, state)) {
    return session;
  }
  if (session.lastHumanTurnResumeKey === turnKey) {
    if (isCoPilotAutoResumable(session) || COPILOT_AUTO_RESUME_STATUSES.includes(session.status)) {
      return transitionTakeoverStatus({
        ...session,
        spentThisPlayerTurn: 0,
        actionsThisHumanTurn: session.actionsThisHumanTurn || 0,
        returnReason: session.returnReason === 'manual_player_interrupt' ? undefined : session.returnReason
      }, 'active', undefined, state, writer);
    }
    return session;
  }
  const alreadyStarted = Boolean(session.lastHumanTurnResumeKey);
  const resumed: CoPilotTakeoverSession = {
    ...session,
    currentTurnCount: alreadyStarted ? (session.currentTurnCount || 0) + 1 : (session.currentTurnCount || 0),
    playerDaysCompleted: alreadyStarted ? (session.playerDaysCompleted || 0) + 1 : (session.playerDaysCompleted || 0),
    spentThisPlayerTurn: 0,
    actionsThisHumanTurn: 0,
    ...(session.actionsSpentThisTurn === undefined ? {} : { actionsSpentThisTurn: 0 }),
    lastUpdatedTurn: state?.turnCounter ?? state?.turn ?? session.lastUpdatedTurn,
    lastHumanTurnResumeKey: turnKey,
    endTurnIssuedForTurnKey: undefined,
    returnReason: undefined,
    returnSummary: undefined,
    isInterruptedByPlayer: false,
    manualStopLatched: false
  };
  recordDiag2Event('COPILOT_RESUME', {
    currentActorId: state?.currentActorId,
    turnCounter: state?.turnCounter ?? state?.turn,
    currentTurnCount: resumed.currentTurnCount,
    sessionToken: resumed.sessionToken,
    writer
  });
  return transitionTakeoverStatus(resumed, 'active', undefined, state, writer);
}

export function resumeCoPilotTakeoverSession(
  session: CoPilotTakeoverSession | null | undefined,
  state: any,
  settings: CoPilotSettings,
  isHumanTurn: boolean
): CoPilotTakeoverSession {
  const safeSettings = resolveCanonicalCoPilotSettings(settings, state);
  if (!isCoPilotAuthorityExecutable(safeSettings)) {
    const dummyRec: CoPilotRecommendation = {
      id: `rec_resume_blocked_${Date.now()}`,
      type: 'tactical_optimization',
      title: 'Resume blocked',
      description: 'Co-Pilot is not in an executable authority mode.',
      confidenceScore: 0,
      reasoningSummary: 'Authority disabled',
      multiTurnPlanSequence: [],
      teachingExplanation: '',
      targetActorId: state?.humanPlayerId || 'player',
      generatedTurn: state?.turnCounter || 1,
      priorityWeight: 0,
      category: 'economy'
    };
    const dummyObj: CoPilotRecoveryObjective = {
      id: `obj_resume_blocked_${Date.now()}`,
      actorId: state?.humanPlayerId || 'player',
      type: 'rebuild_team_economy',
      description: 'Blocked resume',
      priority: 'low',
      targetMetrics: {},
      maxTurns: 0,
      maxSpendAllowed: 0,
      allowedActionCategories: [],
      status: 'cancelled',
      progressPercentage: 0,
      targetTurn: 0,
      createdTurn: state?.turnCounter || 1
    };
    return initiateCoPilotTakeover(state, dummyRec, dummyObj, 'continuous', safeSettings);
  }

  const targetStatus: CoPilotTakeoverStatus = isHumanTurn ? 'planning' : 'waiting_for_other_players';
  if (session && (!COPILOT_TERMINAL_STATUSES.includes(session.status) || session.status === 'interrupted' || session.status === 'paused')) {
    const next: CoPilotTakeoverSession = {
      ...session,
      status: targetStatus,
      manualStopLatched: false,
      isInterruptedByPlayer: false,
      returnReason: undefined,
      returnSummary: undefined,
      sessionToken: session.sessionToken || mintCoPilotSessionToken(state),
      executionGeneration: (session.executionGeneration || 0) + 1,
      endTurnIssuedForTurnKey: undefined,
      endedTimestamp: undefined
    };
    const transitioned = transitionTakeoverStatus(next, targetStatus, undefined, state, 'ui_resume');
    return isHumanTurn ? claimCoPilotHumanTurn(transitioned, state, 'ui_resume') : releaseCoPilotHumanTurnClaim(transitioned, 'ui_resume');
  }

  if (session && (session.status === 'interrupted' || session.status === 'paused' || session.status === 'terminated' || session.status === 'completed' || session.status === 'failed')) {
    const next: CoPilotTakeoverSession = {
      ...session,
      manualStopLatched: false,
      isInterruptedByPlayer: false,
      returnReason: undefined,
      returnSummary: undefined,
      sessionToken: mintCoPilotSessionToken(state),
      executionGeneration: (session.executionGeneration || 0) + 1,
      endedTimestamp: undefined,
      endTurnIssuedForTurnKey: undefined,
      lastHumanTurnResumeKey: isHumanTurn ? getCoPilotHumanTurnKey(state, session.targetActorId) : session.lastHumanTurnResumeKey
    };
    const transitioned = transitionTakeoverStatus(next, targetStatus, undefined, state, 'ui_resume');
    return isHumanTurn ? claimCoPilotHumanTurn(transitioned, state, 'ui_resume') : releaseCoPilotHumanTurnClaim(transitioned, 'ui_resume');
  }

  const actorId = state?.humanPlayerId || state?.player?.id || 'player';
  const dummyRec: CoPilotRecommendation = {
    id: `rec_resume_${Date.now()}`,
    type: 'tactical_optimization',
    title: 'Autonomous Turn Operations',
    description: 'Resumed autonomous takeover operations',
    confidenceScore: 95,
    reasoningSummary: 'Explicit human resume',
    multiTurnPlanSequence: [],
    teachingExplanation: 'Resumed autonomous operations',
    targetActorId: actorId,
    generatedTurn: state?.turnCounter || state?.turn || 1,
    priorityWeight: 90,
    category: 'economy'
  };
  const dummyObj: CoPilotRecoveryObjective = {
    id: `obj_resume_${Date.now()}`,
    actorId,
    type: 'rebuild_team_economy',
    description: 'Autonomous Turn Operations',
    priority: 'high',
    targetMetrics: {},
    maxTurns: 10,
    maxSpendAllowed: 10000,
    allowedActionCategories: [],
    status: 'active',
    progressPercentage: 0,
    targetTurn: (state?.turnCounter || state?.turn || 1) + 10,
    createdTurn: state?.turnCounter || state?.turn || 1
  };
  return initiateCoPilotTakeover(state, dummyRec, dummyObj, safeSettings.defaultTakeoverScope || 'continuous', safeSettings);
}

export function shouldEmitCoPilotNotification(
  settings: CoPilotSettings | null | undefined,
  severity: CoPilotSeverity | string
): boolean {
  const s = sanitizeCoPilotSettings(settings);
  const rank: Record<string, number> = { info: 0, warning: 1, critical: 2, emergency: 3 };
  const threshold = rank[s.notificationSeverityThreshold] ?? 0;
  const sev = rank[String(severity)] ?? 0;
  return sev >= threshold;
}

export function isCoPilotNotificationPersistent(
  settings: CoPilotSettings | null | undefined,
  severity: CoPilotSeverity | string
): boolean {
  const s = sanitizeCoPilotSettings(settings);
  if (!s.autoDismissNonCriticalNotifications) return false;
  const rank: Record<string, number> = { info: 0, warning: 1, critical: 2, emergency: 3 };
  return (rank[String(severity)] ?? 0) >= 2;
}

export interface CoPilotRuntimeStepInput {
  gameState: any;
  player?: any;
  gameSettings?: any;
  session: CoPilotTakeoverSession;
  settings?: CoPilotSettings;
  executionGeneration?: number;
  manualStopLatched?: boolean;
  dispatchGameState?: (action: GameStateAction) => void;
  dispatchPlayer?: (action: PlayerAction) => void;
  executeIntent?: typeof executeCoPilotActionIntent;
  playMove?: CoPilotPlayMove;
  generateCandidates?: typeof generateCoPilotPlayerActionCandidates;
  validatePass?: typeof validateTakeoverActionWith10PointPass;
  callbacks?: {
    addNotification?: (message: string, type?: any, persistent?: boolean, subtype?: any, meta?: any) => void;
    appendReplayEvent?: (category: ReplayEventCategory, fields: any) => void;
    dispatchLedgerEvent?: (category: any, fields: any) => void;
    setCoPilotDeduplicationSet?: (s: Set<string>) => void;
    coPilotDeduplicationSet?: Set<string>;
  };
}

export interface CoPilotRuntimeStepResult {
  kind: 'action_committed' | 'end_turn' | 'wait' | 'cancelled' | 'return_control' | 'awaiting_approval' | 'blocked';
  session: CoPilotTakeoverSession;
  gameState: any;
  player: any;
  reason?: string;
  actionType?: string;
  continueTurn: boolean;
  executionGeneration?: number;
}

function emitCoPilotStepNotification(
  input: CoPilotRuntimeStepInput,
  settings: CoPilotSettings,
  message: string,
  type: string,
  severity: CoPilotSeverity = 'info'
) {
  if (!input.callbacks?.addNotification) return;
  if (!shouldEmitCoPilotNotification(settings, severity)) return;
  const persistent = isCoPilotNotificationPersistent(settings, severity);
  input.callbacks.addNotification(message, type, persistent, 'copilot');
}

export function runCoPilotAutonomousStep(input: CoPilotRuntimeStepInput): CoPilotRuntimeStepResult {
  let settings = resolveCanonicalCoPilotSettings(input.settings, input.gameState, input.gameSettings);
  if (settings.coPilotEnabled && settings.authorityMode === 'automatic_rescue' && settings.automaticRescueEnabled) {
    // A takeover session in On Request / rescue authority exists only because the player pressed
    // Start Co-Pilot or a rescue trigger fired. The category gate for this mode admits solely
    // `emergency_rescue` (needs an active event), so the takeover could never take a loan, sell or
    // work — it ended every turn at 0/3. Within the session it acts with full authority; the
    // session scope ('current_turn') is what bounds it.
    settings = { ...settings, authorityMode: 'full_co_pilot' };
  }
  let session = input.session;
  let gameState = input.gameState;
  let player = resolveFreshHumanPlayer(gameState, input.player);
  const generation = input.executionGeneration ?? session?.executionGeneration ?? 0;

  const cancel = (reason: string): CoPilotRuntimeStepResult => {
    recordDiag2Event('COPILOT_CANCELLED_STALE_EXECUTION', {
      reason,
      executionGeneration: generation,
      sessionToken: session?.sessionToken,
      currentActorId: gameState?.currentActorId,
      turnCounter: gameState?.turnCounter ?? gameState?.turn
    });
    return { kind: 'cancelled', session, gameState, player, reason, continueTurn: false, executionGeneration: generation };
  };

  if (input.manualStopLatched || isCoPilotManuallyStopped(session)) {
    return cancel('manual_stop_latched');
  }
  if (!isCoPilotAuthorityExecutable(settings)) {
    return cancel('authority_not_executable');
  }
  const canActPre = canCoPilotActNow(gameState, player);
  if (session && !isCoPilotManuallyStopped(session) && isCoPilotAutoResumable(session) && canActPre) {
    session = applyCoPilotHumanTurnResume(session, gameState, 'copilot_step_resume');
  }
  if (session && (shouldHoldCoPilotUntilNextHumanTurn(session, gameState) || session.status === 'waiting_for_other_players')) {
    return { kind: 'wait', session, gameState, player, reason: 'waiting_for_other_players', continueTurn: false, executionGeneration: generation };
  }
  if (!isCoPilotSessionExecutable(session)) {
    return cancel('session_not_executable');
  }
  if ((input.executionGeneration !== undefined && session.executionGeneration !== undefined && input.executionGeneration !== session.executionGeneration)) {
    return cancel('generation_mismatch');
  }

  const canAct = canCoPilotActNow(gameState, player);
  if (!canAct) {
    if (session.status !== 'waiting_for_other_players' && !COPILOT_TERMINAL_STATUSES.includes(session.status) && !isCoPilotManuallyStopped(session)) {
      session = releaseCoPilotHumanTurnClaim(session, 'copilot_step_wait');
      session = transitionTakeoverStatus(session, 'waiting_for_other_players', undefined, gameState, 'copilot_step');
    }
    return { kind: 'wait', session, gameState, player, reason: 'not_human_turn', continueTurn: false, executionGeneration: generation };
  }

  if (!session.claimHeld) {
    session = claimCoPilotHumanTurn(session, gameState, 'copilot_step_claim');
  }
  gameState = applyClaimedTurnActionReset(gameState, session);
  player = resolveFreshHumanPlayer(gameState, player);

  if (isCoPilotAutoResumable(session) || session.status === 'waiting_for_other_players' || session.status === 'resuming' || session.status === 'paused') {
    session = applyCoPilotHumanTurnResume(session, gameState, 'copilot_step_resume');
  }
  if (session.status === 'planning' || session.status === 'ready' || session.status === 'replanning') {
    session = transitionTakeoverStatus(session, 'active', undefined, gameState, 'copilot_step');
  }

  const evalResult = evaluateControlReturnRules(session, gameState, settings);
  if (evalResult.shouldReturnControl) {
    const isLimit = evalResult.reason === 'max_turns_reached' || evalResult.reason === 'max_actions_reached' || evalResult.reason === 'max_spend_reached' || evalResult.reason === 'objective_completed';
    if (evalResult.reason === 'manual_player_interrupt' || evalResult.reason === 'emergency_override' || evalResult.reason === 'permission_denied') {
      session = interruptCoPilotTakeover(session, evalResult.reason, gameState, input.callbacks);
      return { kind: 'return_control', session, gameState, player, reason: evalResult.reason, continueTurn: false, executionGeneration: generation };
    }
    if (isLimit && (session.actionsThisHumanTurn || 0) === 0) {
      // The limit was reached on a previous turn and this is the player's fresh turn (e.g. a
      // 'current_turn' On-Request takeover that already played its turn). Ending the turn here
      // would take a whole turn away from the player: complete the session and hand control back.
      session = transitionTakeoverStatus({ ...session, returnSummary: evalResult.returnSummary }, 'completed', evalResult.reason, gameState, 'copilot_step_return');
      session = releaseCoPilotHumanTurnClaim(session, 'copilot_step_return');
      recordDiag2Event('COPILOT_RETURN_CONTROL', { reason: evalResult.reason, scope: session.scope, writer: 'copilot_step_return' });
      const notify = input.callbacks?.addNotification;
      if (typeof notify === 'function') {
        notify(`🤖 Co-Pilot handed control back: ${evalResult.returnSummary || evalResult.reason}`, 'info', true);
      }
      return { kind: 'return_control', session, gameState, player, reason: evalResult.reason, continueTurn: false, executionGeneration: generation };
    }
    session = transitionTakeoverStatus(session, 'ending_player_turn', evalResult.reason, gameState, 'copilot_step_return');
    session.returnSummary = evalResult.returnSummary;
    return { kind: 'end_turn', session, gameState, player, reason: evalResult.reason || (isLimit ? 'limit_reached' : 'return_control'), continueTurn: false, executionGeneration: generation };
  }

  const gameSettings = input.gameSettings || gameState?.gameSettings || {};
  const ap = getRemainingActionPoints(player, gameSettings);
  const actionsThisTurn = coPilotActionsSpent(session).turn;
  // V10.1 (SECTION 20BG): in a V10.1 match the Co-Pilot's cap means "up to your actions per day" unless the player lowered it on purpose;
  // before, the default 3 ended the turn with actions left (a player at 5 lost 2 every turn). Older and Classic matches keep the old cap.
  const maxPerTurn = v101CoPilotEffectiveCap({ copilotCap: settings.maxActionsPerTurn, capTouched: v101CoPilotCapTouched(v99BrowserStorage()), actionsPerDay: gameSettings?.playerActionsPerDay, overridesGranted: player?.overrideActionsGranted, actionLimitsEnabled: gameSettings?.actionLimitsEnabled, v101: isV101Match(gameState) });

  recordDiag2Event('COPILOT_LOOP_BEGIN', {
    currentActorId: gameState?.currentActorId,
    turnCounter: gameState?.turnCounter ?? gameState?.turn,
    sessionStatus: session.status,
    ap,
    executionGeneration: generation,
    actionsThisHumanTurn: actionsThisTurn
  });
  recordDiag2Event('AP-CHECK', {
    actionsUsedThisTurn: player?.actionsUsedThisTurn,
    actionsUsedType: typeof player?.actionsUsedThisTurn,
    overrideActionsGranted: player?.overrideActionsGranted,
    overrideType: typeof player?.overrideActionsGranted,
    actionPoints: player?.actionPoints,
    actionPointsType: typeof player?.actionPoints,
    playerActionsPerDay: gameSettings?.playerActionsPerDay,
    actionLimitsEnabled: gameSettings?.actionLimitsEnabled,
    ap,
    currentActorId: gameState?.currentActorId,
    turnCounter: typeof gameState?.turnCounter === 'number' ? gameState.turnCounter : (typeof gameState?.turn === 'number' ? gameState.turn : (gameState?.day ?? 1)),
    resolvedFrom: 'runCoPilotAutonomousStep'
  });

  // V9.9 (SECTION 20AR, W4B): out of actions — a free move that is due (a repayment the last action made affordable, a
  // loan in real danger) is still made before the turn ends: at most V99_FREE_MOVES_AT_TURN_END, never the same one twice.
  const v99FreeTurnKey = getCoPilotHumanTurnKey(gameState, session.targetActorId);
  const v99FreeMove = ap <= 0 || actionsThisTurn >= maxPerTurn
    ? v99FreeMoveAtTurnEnd((input.generateCandidates || generateCoPilotPlayerActionCandidates)(createCoPilotRuntimeContext(player, gameState, gameSettings, session), player, settings), v99FreeMovesTaken(session, v99FreeTurnKey))
    : null;
  if ((ap <= 0 || actionsThisTurn >= maxPerTurn) && !v99FreeMove) {
    const reason = ap <= 0 ? 'ap_exhausted' : 'max_actions_per_turn';
    session = transitionTakeoverStatus(session, 'ending_player_turn', reason === 'ap_exhausted' ? 'max_actions_reached' : 'max_actions_reached', gameState, 'copilot_step');
    return { kind: 'end_turn', session, gameState, player, reason, continueTurn: false, executionGeneration: generation };
  }

  const generate = input.generateCandidates || generateCoPilotPlayerActionCandidates;
  const context = createCoPilotRuntimeContext(player, gameState, gameSettings, session);
  setCoPilotStartPhase('generate_begin');
  const candidatesResult = generate(context, player, settings);
  setCoPilotStartPhase('generate_done');
  const candidateList: CoPilotActionCandidate[] = [];
  const topCandidate = candidatesResult?.topRecommendation;
  if (topCandidate && topCandidate.isValid) candidateList.push(topCandidate);
  if (Array.isArray(candidatesResult?.candidates)) {
    const others = candidatesResult.candidates
      .filter(c => c && c.isValid && c.id !== topCandidate?.id)
      .sort((a, b) => (b.utilityScore ?? 0) - (a.utilityScore ?? 0));
    candidateList.push(...others);
  }
  if (v99FreeMove) candidateList.splice(0, candidateList.length, v99FreeMove); // V9.9 (SECTION 20AR, W4B): out of actions, only the due free move is on offer

  if (!candidateList.length) {
    const firstInvalid = candidatesResult?.candidates?.find(c => !c.isValid && c.invalidationReason);
    const idleReason = firstInvalid?.invalidationReason || 'No valid candidate actions available';
    recordDiag2Event('COPILOT_NO_LEGAL_ACTION', { reason: idleReason, attempts: 0 });
    session = transitionTakeoverStatus(session, 'ending_player_turn', 'invalid_action_rejected', gameState, 'copilot_step');
    (session as any).idleReason = idleReason;
    (session as any).lastInvalidationReason = idleReason;
    return { kind: 'end_turn', session, gameState, player, reason: idleReason, continueTurn: false, executionGeneration: generation };
  }

  session = transitionTakeoverStatus(session, 'executing', undefined, gameState, 'copilot_step');
  const MAX_VALIDATION_ATTEMPTS = 5;
  const maxAttempts = Math.min(MAX_VALIDATION_ATTEMPTS, candidateList.length);
  const humanActorId = player?.id || session.targetActorId || gameState?.humanPlayerId || 'player';
  const execute = input.executeIntent || executeCoPilotActionIntent;
  const currentTurnSpend = session.spentThisPlayerTurn || 0;
  let selectedCandidate: CoPilotActionCandidate | null = null;
  let selectedActionIntent: any = null;
  let lastRejectionReason = 'Validation failed';
  const rejectionSignatures = new Set<string>();
  // A candidate whose execution already failed this human turn is skipped on the replan; without
  // this the same top candidate was re-selected, failed again, and the turn dead-ended at 0/3.
  const currentTurnKey = getCoPilotHumanTurnKey(gameState, session.targetActorId);
  const priorFailedSigs: string[] = (session as any).failedActionSignaturesTurnKey === currentTurnKey
    ? ((session as any).failedActionSignatures || [])
    : [];
  priorFailedSigs.forEach(s => rejectionSignatures.add(s));
  // validateCoPilotActionPermissions reads the actor from the *state* (players / actorsById /
  // player). In team mode the reducer state carries none of those until the first commit syncs the
  // human in, so its cash read as $0 and every costed candidate failed the reserve check (0/3 AP).
  const permissionState = syncHumanPlayerIntoGameState(gameState, player);

  for (let attemptIdx = 0; attemptIdx < maxAttempts; attemptIdx++) {
    const candidate = candidateList[attemptIdx];
    const sig = `${candidate.actionType}:${candidate.targetId || ''}:${candidate.costEstimate || 0}`;
    if (rejectionSignatures.has(sig)) continue;
    const actionUniqueId = `${candidate.id || 'action'}_${session.id}_${session.actionsExecutedCount || 0}_${attemptIdx}`;
    const actionIntent = {
      actionId: actionUniqueId,
      actionToken: actionUniqueId,
      type: candidate.actionType,
      actionType: candidate.actionType,
      actorId: humanActorId,
      parameters: candidate.parameters,
      targetId: candidate.targetId,
      costEstimate: candidate.costEstimate || 0,
      expectedAPDelta: -(candidate.apCost ?? 0),
      sessionToken: session.sessionToken,
      takeoverSession: session,
      executionGeneration: generation
    };
    const validationPass = (input.validatePass || validateTakeoverActionWith10PointPass)(
      context,
      humanActorId,
      actionIntent,
      gameSettings
    );
    const permCheck = validateCoPilotActionPermissions(settings, { type: candidate.actionType, actorId: humanActorId, data: candidate.parameters || {}, cost: candidate.costEstimate || 0, costEstimate: candidate.costEstimate }, permissionState, currentTurnSpend);
    if (validationPass.isValid && permCheck.allowed) {
      selectedCandidate = candidate;
      selectedActionIntent = actionIntent;
      recordDiag2Event('COPILOT_ACTION_SELECTED', { actionType: candidate.actionType, attempt: attemptIdx + 1, maxAttempts });
      break;
    }
    rejectionSignatures.add(sig);
    lastRejectionReason = (!permCheck.allowed ? permCheck.reason : null) || validationPass.rejectionReason || 'Validation failed';
    recordDiag2Event('CANDIDATE-REJECT', {
      actionType: candidate.actionType,
      category: candidate.category,
      reason: lastRejectionReason,
      failedCheck: validationPass.validationResult?.failedCheckName || permCheck.code || 'VALIDATION_FAILED',
      attempt: attemptIdx + 1,
      maxAttempts,
      currentActorId: humanActorId,
      turnCounter: typeof gameState?.turnCounter === 'number' ? gameState.turnCounter : (typeof gameState?.turn === 'number' ? gameState.turn : (gameState?.day ?? 1))
    });
  }

  if (!selectedCandidate || !selectedActionIntent) {
    recordDiag2Event('COPILOT_NO_LEGAL_ACTION', { reason: lastRejectionReason, attempts: maxAttempts });
    session = transitionTakeoverStatus(session, 'ending_player_turn', 'invalid_action_rejected', gameState, 'copilot_step');
    (session as any).idleReason = lastRejectionReason;
    (session as any).lastInvalidationReason = lastRejectionReason;
    (session as any).noLegalActionExhausted = true;
    return { kind: 'end_turn', session, gameState, player, reason: lastRejectionReason, continueTurn: false, executionGeneration: generation };
  }

  const commitToken = selectedActionIntent.actionToken || selectedActionIntent.actionId;
  if (!rememberCoPilotActionToken(commitToken)) {
    return { kind: 'blocked', session, gameState, player, reason: 'duplicate_action_token', continueTurn: true, executionGeneration: generation };
  }

  if (!isCoPilotSessionExecutable(session) || input.manualStopLatched) {
    return cancel('cancelled_before_commit');
  }

  const { updatedState, updatedPlayer, executionResult } = execute(
    { gameState, player, gameSettings, takeoverSession: session },
    selectedActionIntent,
    {
      coPilotSettings: settings,
      mode: settings.authorityMode,
      dispatchPlayer: input.dispatchPlayer,
      dispatchGameState: input.dispatchGameState,
      playMove: input.playMove,
      currentTurnSpend
    }
  );

  const isSuccess = Boolean(executionResult?.success) && !executionResult?.error;
  if (!isSuccess) {
    if (commitToken) COPILOT_COMMITTED_ACTION_TOKENS.delete(commitToken);
    const currentFailures = ((session as any).consecutiveFailures || 0) + 1;
    (session as any).consecutiveFailures = currentFailures;
    (session as any).failedActionSignatures = [
      ...priorFailedSigs,
      `${selectedCandidate.actionType}:${selectedCandidate.targetId || ''}:${selectedCandidate.costEstimate || 0}`
    ];
    (session as any).failedActionSignaturesTurnKey = currentTurnKey;
    recordDiag2Event('COPILOT_REPLAN', { reason: 'execution_failed', ap, actionsThisHumanTurn: actionsThisTurn, consecutiveFailures: currentFailures, failedAction: selectedCandidate.actionType, error: executionResult?.error });
    if (currentFailures >= 2) {
      session = transitionTakeoverStatus(session, 'ending_player_turn', 'invalid_action_rejected', gameState, 'copilot_step');
      session.lastActionError = executionResult?.error || 'Action execution failed';
      (session as any).idleReason = executionResult?.error || 'Action execution failed';
      return { kind: 'end_turn', session, gameState: updatedState || gameState, player: updatedPlayer || player, reason: executionResult?.error || 'execution_failed', continueTurn: false, executionGeneration: generation };
    }
    session = updateTakeoverSession(session, selectedCandidate.costEstimate || 0, gameState.turnCounter || gameState.turn || 1, selectedCandidate.actionType, updatedState, input.callbacks, false);
    session = transitionTakeoverStatus(session, 'replanning', undefined, gameState, 'copilot_step');
    return { kind: 'blocked', session, gameState: updatedState || gameState, player: updatedPlayer || player, reason: executionResult?.error || 'execution_failed', continueTurn: true, executionGeneration: generation };
  }

  gameState = updatedState || gameState;
  player = updatedPlayer || resolveFreshHumanPlayer(gameState, player);
  gameState = syncHumanPlayerIntoGameState(gameState, player);
  player = resolveFreshHumanPlayer(gameState, player);
  session = updateTakeoverSession(
    session,
    selectedCandidate.costEstimate || 0,
    gameState.turnCounter || gameState.turn || 1,
    selectedCandidate.actionType,
    gameState,
    input.callbacks,
    true,
    executionResult.byRulebook ? executionResult.APSpent ?? 0 : undefined
  );
  (session as any).consecutiveFailures = 0;
  session.lastExecutionResult = executionResult;
  session.status = 'active';
  if (v99FreeMove) session.v99FreeMovesAtTurnEnd = { turnKey: v99FreeTurnKey, signatures: [...v99FreeMovesTaken(session, v99FreeTurnKey), v99FreeMoveSignature(v99FreeMove)] }; // V9.9 (SECTION 20AR, W4B)

  const token = selectedActionIntent.actionToken || selectedActionIntent.actionId;
  if (token) {
    if (!session.executedActionTokens) session.executedActionTokens = [];
    if (!session.executedActionTokens.includes(token)) session.executedActionTokens.push(token);
  }

  recordDiag2Event('COPILOT_ACTION_COMMITTED', {
    actionType: selectedCandidate.actionType,
    apRemaining: getRemainingActionPoints(player, gameSettings),
    actionsThisHumanTurn: session.actionsThisHumanTurn,
    actionsExecutedCount: session.actionsExecutedCount
  });

  if (input.callbacks?.addNotification && !executionResult.byRulebook && shouldEmitCoPilotNotification(settings, 'info')) { // V11.3: the shared rulebook told it already
    const alreadyNotified = token && session.notifiedActionTokens?.includes(token);
    if (!alreadyNotified) {
      if (!session.notifiedActionTokens) session.notifiedActionTokens = [];
      if (token) session.notifiedActionTokens.push(token);
      const notif = formatCoPilotActionNotification(
        selectedCandidate.actionType,
        selectedCandidate.parameters || {},
        executionResult.verifiedDeltas,
        input.player,
        player
      );
      emitCoPilotStepNotification(input, settings, notif.message, notif.type, 'info');
    }
  }

  const postEval = evaluateControlReturnRules(session, gameState, settings);
  const apAfter = getRemainingActionPoints(player, gameSettings);
  const turnActsAfter = coPilotActionsSpent(session).turn;
  // V9.9 (SECTION 20AR, W4B): with the last action spent the step runs once more while a due free move is waiting.
  const v99Stopping = postEval.shouldReturnControl || (session.status as CoPilotTakeoverSession['status']) === 'completing';
  const v99FreeNext = !v99Stopping && !(apAfter > 0 && turnActsAfter < maxPerTurn)
    ? v99FreeMoveAtTurnEnd(generate(createCoPilotRuntimeContext(player, gameState, gameSettings, session), player, settings), v99FreeMovesTaken(session, v99FreeTurnKey))
    : null;
  const shouldContinue = !postEval.shouldReturnControl && ((apAfter > 0 && turnActsAfter < maxPerTurn) || v99FreeNext !== null) && (session.status as CoPilotTakeoverSession['status']) !== 'completing';

  if (!shouldContinue) {
    const reason = postEval.reason || (apAfter <= 0 ? 'ap_exhausted' : (turnActsAfter >= maxPerTurn ? 'max_actions_per_turn' : 'turn_complete'));
    recordDiag2Event('COPILOT_REPLAN', { reason, ap: apAfter, actionsThisHumanTurn: turnActsAfter });
    return {
      kind: 'action_committed',
      session,
      gameState,
      player,
      reason,
      actionType: selectedCandidate.actionType,
      continueTurn: false,
      executionGeneration: generation
    };
  }

  recordDiag2Event('COPILOT_REPLAN', { reason: 'continue', ap: apAfter, actionsThisHumanTurn: turnActsAfter });
  session = transitionTakeoverStatus(session, 'replanning', undefined, gameState, 'copilot_step');
  return {
    kind: 'action_committed',
    session,
    gameState,
    player,
    actionType: selectedCandidate.actionType,
    continueTurn: true,
    executionGeneration: generation
  };
}

/**
 * Initializes a new CoPilotTakeoverSession state machine instance.
 * Calculates financial caps, turn limits, and action limits based on the requested scope,
 * active objective, and active CoPilotSettings.
 */
export function initiateCoPilotTakeover(
  contextOrState: CoPilotRuntimeContext | any,
  recommendation: CoPilotRecommendation,
  objective: CoPilotRecoveryObjective,
  scope: CoPilotTakeoverScope,
  settings?: CoPilotSettings,
  callbacks?: {
    appendReplayEvent?: (category: ReplayEventCategory, fields: any) => void;
    dispatchLedgerEvent?: (category: any, fields: any) => void;
    skipClaim?: boolean;
  }
): CoPilotTakeoverSession {
  const isContext = contextOrState && typeof contextOrState === 'object' && 'gameState' in contextOrState;
  const context: CoPilotRuntimeContext | null = isContext ? (contextOrState as CoPilotRuntimeContext) : null;
  const state = context ? context.gameState : contextOrState;
  const playerObj = context?.player || {};
  const gameSettings = context?.gameSettings || state?.gameSettings;
  const activeSettings = resolveCanonicalCoPilotSettings(settings, state, gameSettings);

  const currentTurn = typeof state?.turn === 'number' ? state.turn : (typeof state?.turnCounter === 'number' ? state.turnCounter : (state?.day ?? 1));
  const targetActorId = playerObj?.id || recommendation?.targetActorId || objective?.actorId || state?.humanPlayerId || 'player_1';
  const timestamp = Date.now();
  const rand = typeof drawGameRandom === 'function' ? drawGameRandom(state, v101SessionRandomDomain(state, gameSettings), 'deterministic') : 0.5; // V10.1 (SECTION 20BC): not the rival's stream in a V10.1 match
  const randSuffix = Math.floor(rand * 1000000).toString(36);
  const sessionId = `takeover_session_${timestamp}_${randSuffix}`;

  if (!isCoPilotAuthorityExecutable(activeSettings)) {
    return {
      id: sessionId,
      targetActorId,
      scope,
      activeObjective: objective,
      activePlan: recommendation,
      startTurn: currentTurn,
      currentTurnCount: 0,
      maxTurnsAllowed: 0,
      totalSpent: 0,
      spentThisPlayerTurn: 0,
      totalSpentThisTakeover: 0,
      executedActionTokens: [],
      maxSpendAllowed: 0,
      actionsExecutedCount: 0,
      maxActionsAllowed: 0,
      status: 'terminated',
      returnReason: 'permission_denied',
      startedTimestamp: timestamp,
      lastUpdatedTurn: currentTurn,
      executedActionTypes: []
    };
  }

  // Derive initial operational limits based on takeover scope
  let maxTurnsAllowed = 1;
  let maxActionsAllowed = 1;
  let maxSpendAllowed = activeSettings.spendingCaps?.maximumSpendPerAction || 2500;

  // V10.1 (SECTION 20BG): the same cap rule as runCoPilotAutonomousStep (a V10.1 match: up to the match's actions per day unless lowered on purpose).
  const perTurnActionLimit = v101CoPilotEffectiveCap({ copilotCap: activeSettings.maxActionsPerTurn, capTouched: v101CoPilotCapTouched(v99BrowserStorage()), actionsPerDay: gameSettings?.playerActionsPerDay, overridesGranted: playerObj?.overrideActionsGranted, actionLimitsEnabled: gameSettings?.actionLimitsEnabled, v101: isV101Match(state) });
  const perTurnSpendLimit = activeSettings.spendingCaps?.maximumSpendPerTurn || 10000;

  switch (scope) {
    case 'single_action': {
      maxTurnsAllowed = 1;
      maxActionsAllowed = 1;
      const plannedStepCost = recommendation?.multiTurnPlanSequence?.[0]?.costEstimate || 0;
      maxSpendAllowed = Math.min(
        activeSettings.spendingCaps?.maximumSpendPerAction || 2500,
        Math.max(plannedStepCost, objective?.maxSpendAllowed || 2500)
      );
      break;
    }

    case 'current_turn': {
      maxTurnsAllowed = 1;
      maxActionsAllowed = perTurnActionLimit;
      maxSpendAllowed = Math.min(perTurnSpendLimit, objective?.maxSpendAllowed || perTurnSpendLimit);
      break;
    }

    case 'until_objective_complete': {
      const objTurns = Math.max(1, objective?.maxTurns || 3);
      maxTurnsAllowed = objTurns;
      maxActionsAllowed = objTurns * perTurnActionLimit;
      maxSpendAllowed = objective?.maxSpendAllowed && objective.maxSpendAllowed > 0
        ? Math.min(objective.maxSpendAllowed, perTurnSpendLimit * objTurns)
        : perTurnSpendLimit * objTurns;
      break;
    }

    case 'fixed_number_of_turns': {
      const turns = Math.max(1, objective?.maxTurns || 2);
      maxTurnsAllowed = turns;
      maxActionsAllowed = turns * perTurnActionLimit;
      maxSpendAllowed = perTurnSpendLimit * turns;
      break;
    }

    case 'continuous': {
      maxTurnsAllowed = activeSettings.limitByPlayerDaysEnabled ? (activeSettings.playerDayLimitCount || 3) : Infinity;
      maxActionsAllowed = activeSettings.limitByActionsEnabled ? (activeSettings.actionLimitCount || 5) : Infinity;
      maxSpendAllowed = Infinity;
      break;
    }
  }

  const sessionToken = mintCoPilotSessionToken(state);
  const activeSession: CoPilotTakeoverSession = {
    id: sessionId,
    sessionToken,
    executionGeneration: 1,
    targetActorId,
    scope,
    activeObjective: { ...objective, status: 'active' },
    activePlan: recommendation,
    startTurn: currentTurn,
    currentTurnCount: 0,
    maxTurnsAllowed,
    totalSpent: 0,
    spentThisPlayerTurn: 0,
    totalSpentThisTakeover: 0,
    executedActionTokens: [],
    maxSpendAllowed,
    actionsExecutedCount: 0,
    actionsThisHumanTurn: 0,
    maxActionsAllowed,
    status: 'active',
    returnReason: undefined,
    startedTimestamp: timestamp,
    lastUpdatedTurn: currentTurn,
    lastHumanTurnResumeKey: getCoPilotHumanTurnKey(state, targetActorId),
    executedActionTypes: [],
    manualStopLatched: false,
    claimHeld: false,
    claimedTurnKey: undefined,
    humanTurnClaimEpoch: 1
  };

  const stateHashBefore = typeof computeTakeoverFingerprint === 'function' ? computeTakeoverFingerprint(state || {}) : '';
  const stateHashAfter = stateHashBefore;

  if (callbacks?.appendReplayEvent) {
    callbacks.appendReplayEvent('copilot_takeover_started', {
      actorId: targetActorId,
      summary: `Co-Pilot takeover initiated (${scope})`,
      eventType: 'copilot_takeover_started',
      stateHashBefore,
      stateHashAfter,
      payload: {
        matchId: state?.matchId || 'unknown_match',
        day: state?.day || 1,
        turn: currentTurn,
        actorId: targetActorId,
        stateHashBefore,
        stateHashAfter,
        takeoverStartedDetails: {
          sessionId,
          scope,
          startTurn: currentTurn,
          maxTurnsAllowed,
          maxSpendAllowed,
          maxActionsAllowed,
          authorityMode: activeSettings.authorityMode || 'full_co_pilot',
          objectiveType: objective?.type,
          triggeredBy: 'manual_player'
        }
      }
    });
  }

  if (callbacks?.dispatchLedgerEvent) {
    callbacks.dispatchLedgerEvent('copilot_action', {
      actionType: 'copilot_takeover_started',
      actorId: targetActorId,
      payload: {
        sessionId,
        scope,
        startTurn: currentTurn,
        maxTurnsAllowed,
        maxSpendAllowed,
        maxActionsAllowed
      }
    });
  }

  if (callbacks?.skipClaim) {
    return activeSession;
  }

  const humanOwnsTurn = typeof canCoPilotActNow === 'function' ? canCoPilotActNow(state) : (state?.currentTurn === 'player' || state?.currentActorId === 'player');
  return humanOwnsTurn ? claimCoPilotHumanTurn(activeSession, state, 'initiate') : activeSession;
}

/**
 * Immutably updates a CoPilotTakeoverSession following action execution or turn progression.
 * Increments spent amounts and action counts, and updates status if caps are reached.
 */


