// <imports> written by `npm run imports`: do not edit this block
import { canCoPilotActNow } from '../../../src/game/saves/save-load-replay';
import { type CoPilotActionCategory } from '../../../src/game/rival/decision-systems';
import {
  type CoPilotDetectedProblem, type CoPilotIntentContext, type CoPilotObjectivePriority, type CoPilotObjectiveTargetMetrics, type CoPilotPlannedAction,
  type CoPilotRecommendation, type CoPilotRecoveryObjective, type CoPilotRecoveryObjectiveType, type CoPilotRescueTriggerEvent,
  type CoPilotTakeoverSession, detectCoPilotProblems, evaluateHumanStrategicCondition, type HumanStrategicCondition,
} from '../../../src/game/assistants/guardian';
import {
  applyClaimedTurnActionReset, claimCoPilotHumanTurn, type CoPilotRuntimeStepInput, type CoPilotRuntimeStepResult, evaluateCoPilotIntentContext,
  evaluateCoPilotRescueTriggers, isCoPilotManuallyStopped, resolveFreshHumanPlayer, runCoPilotAutonomousStep,
} from '../../../src/game/assistants/co-pilot';
// </imports>

/**
 * Generates a bounded CoPilotRecoveryObjective from an active CoPilotRescueTriggerEvent.
 */
export function createRecoveryObjective(
  trigger: CoPilotRescueTriggerEvent,
  state: any
): CoPilotRecoveryObjective {
  const gs = state || {};
  const currentTurn = typeof gs.turn === 'number' ? gs.turn : (gs.day ?? 1);
  const currentDay = typeof gs.day === 'number' ? gs.day : (gs.turn ?? 1);
  const actorId = trigger.actorId || gs.currentActorId || 'player';

  const actorMap = gs.actorsById || {};
  const actor = actorMap[actorId] || gs.player || {};
  const cash = typeof actor.money === 'number' ? actor.money : 0;

  const simpleLoans = Array.isArray(actor.loans) ? actor.loans : [];
  const advLoans = Array.isArray(actor.advancedLoans) ? actor.advancedLoans : [];
  const totalDebt = simpleLoans.reduce((s: number, l: any) => s + (l.amount || 0) + (l.accrued || 0), 0) +
                    advLoans.reduce((s: number, l: any) => s + (l.amount || 0) + (l.accruedInterest || 0), 0);

  const makeObjId = (type: CoPilotRecoveryObjectiveType) =>
    `obj_${type}_${actorId}_t${currentTurn}`;

  let objType: CoPilotRecoveryObjectiveType;
  let priority: CoPilotObjectivePriority = 'high';
  let maxTurns = 4;
  let maxSpendAllowed = 3000;
  let allowedCategories: CoPilotActionCategory[] = ['economy'];
  let targetMetrics: CoPilotObjectiveTargetMetrics = {};
  let description = '';

  const triggerTypeKey: string = String(trigger.triggerType || trigger.type || '');

  switch (triggerTypeKey) {
    case 'bankruptcy_imminent':
      if (cash < 200) {
        objType = 'avoid_bankruptcy';
        priority = 'critical';
        maxTurns = 2;
        maxSpendAllowed = 1000;
        allowedCategories = ['loans_and_credit', 'resource_trading', 'team_governance', 'emergency_rescue'];
        targetMetrics = { minimumCash: 500 };
        description = `Emergency: Elevate liquid cash from $${cash} to $500 within 2 turns to prevent bankruptcy.`;
      } else {
        objType = 'restore_cash_reserve';
        priority = 'high';
        maxTurns = 4;
        maxSpendAllowed = 2500;
        allowedCategories = ['economy', 'resource_trading', 'contracts', 'investments'];
        targetMetrics = { minimumCash: 1500 };
        description = `Rebuild liquid cash reserve buffer to $1,500 over 4 turns.`;
      }
      break;

    case 'cash_depleted':
      objType = 'avoid_bankruptcy';
      priority = 'critical';
      maxTurns = 2;
      maxSpendAllowed = 1200;
      allowedCategories = ['loans_and_credit', 'resource_trading', 'emergency_rescue'];
      targetMetrics = { minimumCash: 300 };
      description = `Cash Depleted: Restore liquid treasury from $${cash} to at least $300 immediately.`;
      break;

    case 'severe_negative_cashflow':
      objType = 'stabilize_turn_cashflow';
      priority = 'high';
      maxTurns = 5;
      maxSpendAllowed = 3000;
      allowedCategories = ['investments', 'economy', 'infrastructure', 'resource_trading'];
      targetMetrics = { minimumNetCashflow: 0 };
      description = `Stabilize daily net cashflow to non-negative within 5 turns.`;
      break;

    case 'debt_cap_exceeded':
      objType = 'restructure_debt';
      priority = 'high';
      maxTurns = 6;
      maxSpendAllowed = 5000;
      allowedCategories = ['loans_and_credit', 'economy', 'team_governance'];
      targetMetrics = { targetMaxDebt: Math.max(1000, Math.round(totalDebt * 0.6)), minimumCreditScore: 50 };
      description = `Reduce total debt from $${totalDebt} to $${Math.max(1000, Math.round(totalDebt * 0.6))} and restore credit score.`;
      break;

    case 'contract_failure_imminent':
      objType = 'save_contract';
      priority = 'critical';
      maxTurns = 2;
      maxSpendAllowed = 2000;
      allowedCategories = ['contracts', 'travel', 'resource_trading', 'equipment_and_assets'];
      targetMetrics = { contractId: trigger.sourceProblemId || trigger.contextData?.targetContractId || '' };
      description = `Fulfill mandatory contract requirements before expiry.`;
      break;

    case 'contract_breach_active':
      objType = 'fulfill_contract_milestone';
      priority = 'high';
      maxTurns = 4;
      maxSpendAllowed = 3500;
      allowedCategories = ['contracts', 'travel', 'resource_trading', 'special_abilities'];
      targetMetrics = { targetCompletedMilestones: 2 };
      description = `Accelerate completion of key contract milestones to clear failure cascade.`;
      break;

    case 'expedition_stranded':
      if (actor.condition === 'critical' || actor.condition === 'strained' || Number(trigger.metrics?.currentValue ?? 1) <= 0.4) {
        objType = 'expedition_emergency_return';
        priority = 'critical';
        maxTurns = 2;
        maxSpendAllowed = 1500;
        allowedCategories = ['expeditions', 'travel', 'emergency_rescue'];
        targetMetrics = { expeditionStatus: 'returned', minimumCrewHealth: 30 };
        description = `Emergency recall: Return stranded expedition team safely to base.`;
      } else {
        objType = 'salvage_expedition';
        priority = 'medium';
        maxTurns = 4;
        maxSpendAllowed = 2500;
        allowedCategories = ['expeditions', 'equipment_and_assets', 'emergency_rescue'];
        targetMetrics = { targetRelicsRecovered: 1 };
        description = `Recover expedition equipment and relics from stranded site.`;
      }
      break;

    case 'expedition_supply_exhaustion':
      objType = 'resupply_expedition';
      priority = 'high';
      maxTurns = 3;
      maxSpendAllowed = 2000;
      allowedCategories = ['expeditions', 'resource_trading', 'travel', 'emergency_rescue'];
      targetMetrics = { targetSupplyLevel: 60 };
      description = `Dispatch emergency resupply to restore expedition supplies to at least 60%.`;
      break;

    case 'team_economy_collapse':
      objType = 'rebuild_team_economy';
      priority = 'high';
      maxTurns = 4;
      maxSpendAllowed = 3000;
      allowedCategories = ['team_governance', 'economy', 'resource_trading'];
      targetMetrics = { minimumTeamTreasury: 1000 };
      description = `Contribute to shared team treasury to restore balance above $1,000.`;
      break;

    case 'cascading_crisis_active':
      objType = 'resolve_cascading_crisis';
      priority = 'high';
      maxTurns = 3;
      maxSpendAllowed = 4000;
      allowedCategories = ['special_abilities', 'infrastructure', 'rival_interactions', 'emergency_rescue'];
      targetMetrics = { crisisEventId: trigger.sourceProblemId || trigger.contextData?.crisisEventId || '' };
      description = `Mitigate active regional crisis to stop collateral asset damage.`;
      break;

    case 'standing_loss_critical':
      objType = 'restore_standing';
      priority = 'medium';
      maxTurns = 5;
      maxSpendAllowed = 3000;
      allowedCategories = ['contracts', 'rival_interactions', 'special_abilities', 'resource_trading'];
      targetMetrics = { targetRegionId: trigger.contextData?.targetRegionId || '', minimumStanding: -20 };
      description = `Rebuild regional standing in ${trigger.contextData?.targetRegionId || 'region'} to at least -20.`;
      break;

    default:
      objType = 'restore_cash_reserve';
      priority = 'medium';
      maxTurns = 4;
      maxSpendAllowed = 2000;
      allowedCategories = ['economy'];
      targetMetrics = { minimumCash: 1000 };
      description = `Standard recovery: Rebuild working capital.`;
      break;
  }

  return {
    id: makeObjId(objType),
    actorId,
    type: objType,
    description,
    priority,
    targetMetrics,
    maxTurns,
    maxSpendAllowed,
    allowedActionCategories: allowedCategories,
    status: 'pending',
    progressPercentage: 0,
    targetTurn: currentTurn + maxTurns,
    createdTurn: currentTurn,
    createdDay: currentDay,
    triggerId: trigger.id,
    triggerType: triggerTypeKey,
    initialMetrics: {
      cash,
      totalDebt,
      standing: gs.standingPerActor?.[actorId] || {},
      supplies: actor.currentSupplies ?? 100
    },
    spentSoFar: 0
  };
}


export function evaluateObjectiveProgress(
  objective: CoPilotRecoveryObjective,
  state: any
): { isComplete: boolean; isFailed: boolean; progress: number } {
  if (objective.status === 'completed') {
    return { isComplete: true, isFailed: false, progress: 100 };
  }
  if (objective.status === 'failed' || objective.status === 'cancelled') {
    return { isComplete: false, isFailed: true, progress: objective.progressPercentage || 0 };
  }

  const gs = state || {};
  const currentTurn = typeof gs.turn === 'number' ? gs.turn : (gs.day ?? 1);
  const actorId = objective.actorId || gs.currentActorId || 'player';
  const actorMap = gs.actorsById || {};
  const actor = actorMap[actorId] || gs.player || {};

  const cash = typeof actor.money === 'number' ? actor.money : 0;
  const initialCash = typeof objective.initialMetrics?.cash === 'number' ? objective.initialMetrics.cash : 0;

  const simpleLoans = Array.isArray(actor.loans) ? actor.loans : [];
  const advLoans = Array.isArray(actor.advancedLoans) ? actor.advancedLoans : [];
  const currentDebt = simpleLoans.reduce((s: number, l: any) => s + (l.amount || 0) + (l.accrued || 0), 0) +
                      advLoans.reduce((s: number, l: any) => s + (l.amount || 0) + (l.accruedInterest || 0), 0);
  const initialDebt = typeof objective.initialMetrics?.totalDebt === 'number' ? objective.initialMetrics.totalDebt : currentDebt;

  let isComplete = false;
  let isFailed = false;
  let progress = 0;

  switch (objective.type) {
    case 'avoid_bankruptcy': {
      const minCash = objective.targetMetrics.minimumCash ?? 500;
      progress = Math.min(100, Math.max(0, Math.round((cash / minCash) * 100)));
      isComplete = cash >= minCash;
      isFailed = (currentTurn > objective.targetTurn && !isComplete) || cash < 0;
      break;
    }

    case 'restore_cash_reserve': {
      const minCash = objective.targetMetrics.minimumCash ?? 1500;
      const targetDelta = Math.max(1, minCash - initialCash);
      const currentDelta = cash - initialCash;
      progress = Math.min(100, Math.max(0, Math.round((currentDelta / targetDelta) * 100)));
      isComplete = cash >= minCash;
      isFailed = currentTurn > objective.targetTurn && !isComplete;
      break;
    }

    case 'stabilize_turn_cashflow': {
      const investmentReturn = (actor.investments || []).length * 150;
      const dailyDebtServicing = currentDebt * 0.05;
      const netCashflow = investmentReturn - dailyDebtServicing;
      isComplete = netCashflow >= 0;
      progress = isComplete ? 100 : Math.min(99, Math.max(0, Math.round(((netCashflow + 200) / 200) * 100)));
      isFailed = currentTurn > objective.targetTurn && !isComplete;
      break;
    }

    case 'restructure_debt': {
      const targetMaxDebt = objective.targetMetrics.targetMaxDebt ?? 3000;
      const minCredit = objective.targetMetrics.minimumCreditScore ?? 50;
      const creditScore = actor.creditScore ?? 50;
      const debtReduced = Math.max(0, initialDebt - currentDebt);
      const debtToReduce = Math.max(1, initialDebt - targetMaxDebt);
      progress = Math.min(100, Math.max(0, Math.round((debtReduced / debtToReduce) * 100)));
      isComplete = currentDebt <= targetMaxDebt && creditScore >= minCredit;
      isFailed = (currentTurn > objective.targetTurn && !isComplete) || creditScore < 15;
      break;
    }

    case 'save_contract': {
      const contractId = objective.targetMetrics.contractId;
      const contractsList: any[] = Object.values(gs.regionalContracts || {});
      const contract = contractsList.find((c: any) => c.id === contractId);
      if (!contract) {
        isFailed = true;
        progress = 0;
      } else if (contract.status === 'completed') {
        isComplete = true;
        progress = 100;
      } else if (contract.status === 'failed') {
        isFailed = true;
        progress = objective.progressPercentage || 0;
      } else {
        const mandatory = (contract.objectives || []).filter((o: any) => o.isMandatory);
        const completed = mandatory.filter((o: any) => o.completed).length;
        progress = mandatory.length > 0 ? Math.round((completed / mandatory.length) * 100) : 50;
        isComplete = mandatory.length > 0 && completed === mandatory.length;
        isFailed = currentTurn > objective.targetTurn && !isComplete;
      }
      break;
    }

    case 'fulfill_contract_milestone': {
      const targetCount = objective.targetMetrics.targetCompletedMilestones ?? 2;
      const activeContractIds = gs.activeContractsByActor?.[actorId] || [];
      const contractsList: any[] = Object.values(gs.regionalContracts || {});
      const activeContracts = contractsList.filter((c: any) => activeContractIds.includes(c.id));
      let completedMilestones = 0;
      for (const c of activeContracts) {
        completedMilestones += (c.objectives || []).filter((o: any) => o.completed).length;
      }
      progress = Math.min(100, Math.round((completedMilestones / targetCount) * 100));
      isComplete = completedMilestones >= targetCount;
      isFailed = currentTurn > objective.targetTurn && !isComplete;
      break;
    }

    case 'expedition_emergency_return': {
      const isExpeditionActive = Boolean(gs.expeditionRun?.active || (gs.activeExpeditions && gs.activeExpeditions[actorId]));
      isComplete = !isExpeditionActive && actor.condition !== 'critical';
      progress = isComplete ? 100 : 30;
      isFailed = currentTurn > objective.targetTurn && !isComplete;
      break;
    }

    case 'resupply_expedition': {
      const targetLevel = objective.targetMetrics.targetSupplyLevel ?? 60;
      const supplies = actor.currentSupplies ?? 0;
      const maxSupplies = actor.maxSupplies ?? 100;
      const pct = maxSupplies > 0 ? (supplies / maxSupplies) * 100 : 0;
      progress = Math.min(100, Math.max(0, Math.round((pct / targetLevel) * 100)));
      isComplete = pct >= targetLevel;
      isFailed = (supplies <= 0) || (currentTurn > objective.targetTurn && !isComplete);
      break;
    }

    case 'salvage_expedition': {
      const relicsCount = (actor.relics || []).length;
      isComplete = relicsCount > 0;
      progress = isComplete ? 100 : 25;
      isFailed = currentTurn > objective.targetTurn && !isComplete;
      break;
    }

    case 'rebuild_team_economy': {
      const targetTreasury = objective.targetMetrics.minimumTeamTreasury ?? 1000;
      const teamMap = gs.teamsById || gs.teamStateMap || {};
      const team = teamMap[actor.teamId || ''];
      const balance = team?.treasury?.balance ?? 0;
      progress = Math.min(100, Math.max(0, Math.round((balance / targetTreasury) * 100)));
      isComplete = balance >= targetTreasury;
      isFailed = currentTurn > objective.targetTurn && !isComplete;
      break;
    }

    case 'resolve_cascading_crisis': {
      const crisisId = objective.targetMetrics.crisisEventId;
      const activeEvents: any[] = gs.activeEvents || (gs.activeDynamicEvent ? [gs.activeDynamicEvent] : []);
      const stillActive = activeEvents.some((e: any) => e.id === crisisId);
      isComplete = !stillActive;
      progress = isComplete ? 100 : 33;
      isFailed = currentTurn > objective.targetTurn && stillActive;
      break;
    }

    case 'restore_standing': {
      const regionId = objective.targetMetrics.targetRegionId || 'outback';
      const minStanding = objective.targetMetrics.minimumStanding ?? -20;
      const standingMap = gs.standingPerActor?.[actorId] || {};
      const currentStanding = typeof standingMap[regionId] === 'number' ? standingMap[regionId] : 0;
      const initialStanding = -50;
      progress = Math.min(100, Math.max(0, Math.round(((currentStanding - initialStanding) / (minStanding - initialStanding)) * 100)));
      isComplete = currentStanding >= minStanding;
      isFailed = (currentTurn > objective.targetTurn && !isComplete) || currentStanding < -80;
      break;
    }

    case 'stabilize_regional_holdings': {
      const regionId = objective.targetMetrics.targetRegionId || 'outback';
      const minInf = objective.targetMetrics.minimumInfluence ?? 40;
      const influenceMap = gs.regionalInfluence?.[actorId] || {};
      const currentInf = typeof influenceMap[regionId] === 'number' ? influenceMap[regionId] : 50;
      progress = Math.min(100, Math.max(0, Math.round((currentInf / minInf) * 100)));
      isComplete = currentInf >= minInf;
      isFailed = currentTurn > objective.targetTurn && !isComplete;
      break;
    }

    default:
      progress = 50;
      isComplete = false;
      isFailed = currentTurn > objective.targetTurn;
      break;
  }

  return { isComplete, isFailed, progress };
}


/**
 * Generates CoPilot recommendations across 8 CoPilotRecommendationType formats.
 * Integrates candidate decision ranking, recovery safety checks, and deterministic tie-breaking. Draws no dice.
 */
export function generateCoPilotRecommendations(
  state: any,
  condition?: HumanStrategicCondition | null,
  problems: CoPilotDetectedProblem[] = [],
  intent?: CoPilotIntentContext | null,
  triggers: CoPilotRescueTriggerEvent[] = [],
  objectives: CoPilotRecoveryObjective[] = []
): CoPilotRecommendation[] {
  const recommendations: CoPilotRecommendation[] = [];
  const gs = state || {};
  const evalCondition = condition || evaluateHumanStrategicCondition(gs);
  const evalProblems = (problems && Array.isArray(problems)) ? problems : detectCoPilotProblems(gs, evalCondition);
  const evalIntent = intent || evaluateCoPilotIntentContext(gs, evalProblems);
  const evalTriggers = triggers || evaluateCoPilotRescueTriggers(gs, evalCondition, evalProblems, evalIntent);

  const currentTurn = typeof gs.turn === 'number' ? gs.turn : (gs.day ?? 1);
  const actorId = evalCondition?.actorId || evalIntent?.actorId || gs.currentActorId || 'player';

  // V11.1: these numbers only make ids. They used to be drawn from the rival's dice, so reading a recommendation changed the rival's next move.
  const getDeterministicSeed = (salt: number) => 1000 + salt;

  // Rule 1: urgent_rescue
  if (
    evalCondition?.isBankruptcyThreatened ||
    (evalCondition?.financialScore ?? 0) < 20 ||
    triggers.some(t => (t.triggerType === 'bankruptcy_imminent' || t.triggerType === 'cash_depleted') && !t.isSuppressed)
  ) {
    const seed = getDeterministicSeed(1);
    const planSteps: CoPilotPlannedAction[] = [
      {
        stepNumber: 1,
        actionType: 'take_loan',
        costEstimate: 0,
        expectedOutcome: 'Emergency liquidity injection via bank micro-loan',
        riskFactor: 35
      },
      {
        stepNumber: 2,
        actionType: 'sell',
        costEstimate: 0,
        expectedOutcome: 'Liquidate surplus inventory items for cash reserve buffer',
        riskFactor: 10
      }
    ];

    recommendations.push({
      id: `rec_urgent_rescue_${currentTurn}_${seed}`,
      type: 'urgent_rescue',
      title: 'Emergency Insolvency Rescue Plan',
      description: `Immediate financial intervention required to prevent default. Cash score: ${(evalCondition?.financialBreakdown?.cashScore ?? 10)}.`,
      confidenceScore: 95,
      reasoningSummary: 'Liquid reserves are severely depleted. Taking an emergency micro-loan combined with surplus inventory liquidation prevents immediate default.',
      multiTurnPlanSequence: planSteps,
      safestAlternative: {
        id: `alt_safe_${currentTurn}_${seed}`,
        title: 'Asset Liquidation Only',
        description: 'Sell excess inventory without taking on new loan debt obligations.',
        tradeoffSummary: 'Avoids interest expense but yields lower immediate cash reserve.',
        expectedRewardScore: 60,
        riskScore: 15,
        planSequence: [planSteps[1]]
      },
      highestRewardAlternative: {
        id: `alt_reward_${currentTurn}_${seed}`,
        title: 'Maximum Leverage Turnaround',
        description: 'Take maximum available loan tier and invest directly into high-margin crafting.',
        tradeoffSummary: 'High potential income yield but increases daily debt service burden.',
        expectedRewardScore: 90,
        riskScore: 75,
        planSequence: planSteps
      },
      teachingExplanation: 'Maintaining a minimum cash reserve buffer equal to 2 turns of operating expense prevents forced asset liquidations during unexpected market dips.',
      targetActorId: actorId,
      generatedTurn: currentTurn,
      priorityWeight: 100,
      category: 'economy'
    });
  }

  // Rule 2: strategic_recovery
  if (
    (evalCondition?.overallStatusGrade === 'WARNING' || evalCondition?.overallStatusGrade === 'CRITICAL') &&
    !recommendations.some(r => r.type === 'urgent_rescue')
  ) {
    const seed = getDeterministicSeed(2);
    recommendations.push({
      id: `rec_strat_recov_${currentTurn}_${seed}`,
      type: 'strategic_recovery',
      title: 'Operational Cashflow Restructuring Plan',
      description: 'Stabilize recurring turn cashflow by optimizing trade routes and high-margin crafting.',
      confidenceScore: 85,
      reasoningSummary: 'Overall strategic grade is currently impaired. Shifting to high-efficiency recipe crafting restores operational profitability within 3 turns.',
      multiTurnPlanSequence: [
        {
          stepNumber: 1,
          actionType: 'craft',
          costEstimate: 150,
          expectedOutcome: 'Craft high-margin regional goods for trade profit',
          riskFactor: 15
        },
        {
          stepNumber: 2,
          actionType: 'sell',
          costEstimate: 0,
          expectedOutcome: 'Sell crafted items at local market hub',
          riskFactor: 10
        }
      ],
      safestAlternative: {
        id: `alt_safe_recov_${currentTurn}_${seed}`,
        title: 'Conservative Resource Trading',
        description: 'Trade raw commodities directly rather than investing in crafting recipes.',
        tradeoffSummary: 'Lower profit margin but requires zero initial craft capital.',
        expectedRewardScore: 65,
        riskScore: 10,
        planSequence: [{ stepNumber: 1, actionType: 'sell', costEstimate: 0, expectedOutcome: 'Sell surplus raw materials', riskFactor: 10 }]
      },
      teachingExplanation: 'Diversifying income between passive investments and trade margins builds a resilient economic base against event shocks.',
      targetActorId: actorId,
      generatedTurn: currentTurn,
      priorityWeight: 85,
      category: 'economy'
    });
  }

  // Rule 3: contract_preservation
  if (
    evalCondition?.hasFailingContracts ||
    (evalCondition?.contractSecurity ?? 100) < 40 ||
    triggers.some(t => (t.triggerType === 'contract_failure_imminent' || t.triggerType === 'contract_breach_active') && !t.isSuppressed)
  ) {
    const seed = getDeterministicSeed(3);
    recommendations.push({
      id: `rec_contract_${currentTurn}_${seed}`,
      type: 'contract_preservation',
      title: 'Contract Deliverable Fulfillment Plan',
      description: 'Prioritize acquiring missing contract deliverables before deadline expiration.',
      confidenceScore: 90,
      reasoningSummary: 'Contract completion deadline is approaching. Fulfilling deliverables avoids penalty fines and regional standing loss.',
      multiTurnPlanSequence: [
        {
          stepNumber: 1,
          actionType: 'buy_market',
          costEstimate: 300,
          expectedOutcome: 'Spot-purchase missing contract deliverables from regional market',
          riskFactor: 20
        },
        {
          stepNumber: 2,
          actionType: 'fulfill_contract',
          costEstimate: 0,
          expectedOutcome: 'Deliver goods to complete active contract milestone',
          riskFactor: 5
        }
      ],
      teachingExplanation: 'Keeping contract security above 80% unlocks high-tier regional contracts with bonus payout multipliers.',
      targetActorId: actorId,
      generatedTurn: currentTurn,
      priorityWeight: 90,
      category: 'contracts'
    });
  }

  // Rule 4: expedition_salvage
  if (
    evalCondition?.isExpeditionEndangered ||
    (evalCondition?.expeditionSafety ?? 100) < 35 ||
    triggers.some(t => (t.triggerType === 'expedition_stranded' || t.triggerType === 'expedition_supply_exhaustion') && !t.isSuppressed)
  ) {
    const seed = getDeterministicSeed(4);
    recommendations.push({
      id: `rec_exped_${currentTurn}_${seed}`,
      type: 'expedition_salvage',
      title: 'Expedition Safety & Resupply Protocol',
      description: 'Dispatch emergency supply drop or execute tactical retreat to protect expedition crew.',
      confidenceScore: 88,
      reasoningSummary: 'Expedition hazard risk is elevated. Resupplying or retreating preserves crew condition and recovered relic artifacts.',
      multiTurnPlanSequence: [
        {
          stepNumber: 1,
          actionType: 'resupply_expedition',
          costEstimate: 200,
          expectedOutcome: 'Replenish expedition supplies to safe operating levels',
          riskFactor: 25
        }
      ],
      safestAlternative: {
        id: `alt_safe_exped_${currentTurn}_${seed}`,
        title: 'Emergency Orderly Retreat',
        description: 'Recall expedition team immediately to base camp.',
        tradeoffSummary: 'Forfeits further exploration legs but guarantees crew survival.',
        expectedRewardScore: 50,
        riskScore: 5,
        planSequence: [{ stepNumber: 1, actionType: 'travel', costEstimate: 50, expectedOutcome: 'Retreat to safe base station', riskFactor: 5 }]
      },
      teachingExplanation: 'Never let expedition supplies fall below 20% when exploring deep inland territories.',
      targetActorId: actorId,
      generatedTurn: currentTurn,
      priorityWeight: 92,
      category: 'expeditions'
    });
  }

  // Rule 5: financial_restructuring
  if (
    (evalCondition?.financialBreakdown?.debtPressureScore ?? 100) < 30 ||
    triggers.some(t => t.triggerType === 'debt_cap_exceeded' && !t.isSuppressed)
  ) {
    const seed = getDeterministicSeed(5);
    recommendations.push({
      id: `rec_debt_${currentTurn}_${seed}`,
      type: 'financial_restructuring',
      title: 'Debt Consolidation & Repayment Strategy',
      description: 'Pay down high-interest loan principal to improve credit rating and reduce interest drain.',
      confidenceScore: 80,
      reasoningSummary: 'Interest payments are burdening daily profits. Early debt repayment raises credit score and unlocks lower interest rates.',
      multiTurnPlanSequence: [
        {
          stepNumber: 1,
          actionType: 'repay_loan',
          costEstimate: 500,
          expectedOutcome: 'Repay high-interest debt principal',
          riskFactor: 10
        }
      ],
      teachingExplanation: 'Maintaining credit score above 70 halves interest rates on commercial credit lines.',
      targetActorId: actorId,
      generatedTurn: currentTurn,
      priorityWeight: 75,
      category: 'loans_and_credit'
    });
  }

  // Rule 6: risk_mitigation
  if (
    (evalCondition?.riskIndex ?? 0) > 65 ||
    triggers.some(t => (t.triggerType === 'cascading_crisis_active' || t.triggerType === 'standing_loss_critical') && !t.isSuppressed)
  ) {
    const seed = getDeterministicSeed(6);
    recommendations.push({
      id: `rec_risk_${currentTurn}_${seed}`,
      type: 'risk_mitigation',
      title: 'Regional Crisis Hazard Mitigation',
      description: 'Deploy emergency mitigation abilities and build regional standing buffers.',
      confidenceScore: 82,
      reasoningSummary: 'Vulnerability index is high due to active regional crises. Mitigating hazards protects regional infrastructure assets.',
      multiTurnPlanSequence: [
        {
          stepNumber: 1,
          actionType: 'mitigate_crisis',
          costEstimate: 250,
          expectedOutcome: 'Reduce regional crisis severity index',
          riskFactor: 15
        }
      ],
      teachingExplanation: 'Proactively resolving regional crisis hazards prevents cascading economic penalties across connected provinces.',
      targetActorId: actorId,
      generatedTurn: currentTurn,
      priorityWeight: 78,
      category: 'crises'
    });
  }

  // Rule 7: tactical_optimization
  if (
    (evalCondition?.overallStatusGrade === 'STABLE' || evalCondition?.overallStatusGrade === 'GOOD') &&
    recommendations.length === 0
  ) {
    const seed = getDeterministicSeed(7);
    recommendations.push({
      id: `rec_tactical_${currentTurn}_${seed}`,
      type: 'tactical_optimization',
      title: 'Action Point & Trade Optimization',
      description: 'Optimize turn action point usage by combining travel and market transactions.',
      confidenceScore: 75,
      reasoningSummary: 'Operations are stable. Batching trade movements maximizes return per action point.',
      multiTurnPlanSequence: [
        {
          stepNumber: 1,
          actionType: 'travel',
          costEstimate: 30,
          expectedOutcome: 'Move to high-demand regional trading hub',
          riskFactor: 5
        },
        {
          stepNumber: 2,
          actionType: 'sell',
          costEstimate: 0,
          expectedOutcome: 'Sell commodities at regional price peak',
          riskFactor: 5
        }
      ],
      teachingExplanation: 'Consolidating trade trips saves action points for expansion investments.',
      targetActorId: actorId,
      generatedTurn: currentTurn,
      priorityWeight: 60,
      category: 'travel'
    });
  }

  // Rule 8: opportunity_boost
  if (
    evalCondition?.overallStatusGrade === 'EXCELLENT' ||
    ((evalCondition?.financialScore ?? 0) >= 75 && recommendations.length < 2)
  ) {
    const seed = getDeterministicSeed(8);
    recommendations.push({
      id: `rec_opportunity_${currentTurn}_${seed}`,
      type: 'opportunity_boost',
      title: 'Regional Asset Expansion Opportunity',
      description: 'Leverage strong cash reserves to acquire regional investment assets and infrastructure.',
      confidenceScore: 88,
      reasoningSummary: 'Liquid treasury is strong ($' + (((evalCondition?.financialBreakdown?.cashScore ?? 10) * 20) || 2000) + '). Investing in passive income assets accelerates win condition progress.',
      multiTurnPlanSequence: [
        {
          stepNumber: 1,
          actionType: 'invest',
          costEstimate: 1000,
          expectedOutcome: 'Acquire regional business investment for permanent passive daily income',
          riskFactor: 10
        }
      ],
      highestRewardAlternative: {
        id: `alt_reward_opp_${currentTurn}_${seed}`,
        title: 'Infrastructure Blitz',
        description: 'Build regional transport infrastructure to boost all connected trade yields.',
        tradeoffSummary: 'Higher upfront cost but creates compounding long-term returns.',
        expectedRewardScore: 95,
        riskScore: 20,
        planSequence: [{ stepNumber: 1, actionType: 'build_infrastructure', costEstimate: 2000, expectedOutcome: 'Construct trade infrastructure', riskFactor: 20 }]
      },
      teachingExplanation: 'Reinvesting excess cash reserves into passive assets compounds your victory margin.',
      targetActorId: actorId,
      generatedTurn: currentTurn,
      priorityWeight: 70,
      category: 'investments'
    });
  }

  recommendations.sort((a, b) => b.priorityWeight - a.priorityWeight); // V11.1: equal weights keep the order they were found in (no dice)

  return recommendations;
}


export function pumpCoPilotAutonomousTurn(
  input: CoPilotRuntimeStepInput,
  maxSteps: number = 12
): { results: CoPilotRuntimeStepResult[]; finalSession: CoPilotTakeoverSession; finalState: any; finalPlayer: any; trace: string[] } {
  const results: CoPilotRuntimeStepResult[] = [];
  let current = input;
  for (let i = 0; i < maxSteps; i++) {
    const result = runCoPilotAutonomousStep(current);
    results.push(result);
    current = {
      ...current,
      gameState: result.gameState,
      player: result.player,
      session: result.session,
      executionGeneration: result.executionGeneration ?? current.executionGeneration
    };
    if (result.kind !== 'action_committed' || !result.continueTurn) break;
  }
  const last = results[results.length - 1];
  return {
    results,
    finalSession: last?.session ?? input.session,
    finalState: last?.gameState ?? input.gameState,
    finalPlayer: last?.player ?? input.player,
    trace: results.map(r => r.actionType || r.kind)
  };
}


export function runClaimedCoPilotTurn(
  input: CoPilotRuntimeStepInput,
  maxSteps: number = 12
): { results: CoPilotRuntimeStepResult[]; finalSession: CoPilotTakeoverSession; finalState: any; finalPlayer: any; trace: string[] } {
  let session = input.session;
  let gameState = input.gameState;
  const playerSeed = input.player;
  if (session && !isCoPilotManuallyStopped(session) && canCoPilotActNow(gameState, playerSeed)) {
    session = claimCoPilotHumanTurn(session, gameState, 'runClaimedCoPilotTurn');
    gameState = applyClaimedTurnActionReset(gameState, session);
  }
  return pumpCoPilotAutonomousTurn({
    ...input,
    session,
    gameState,
    player: resolveFreshHumanPlayer(gameState, playerSeed)
  }, maxSteps);
}

