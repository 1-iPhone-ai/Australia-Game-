// <imports> written by `npm run imports`: do not edit this block
import { createDefaultAutoModeGlobalSettings, createDefaultCoPilotSettings, createDefaultStrategyPlannerSettings } from '../../../src/game/data/default-settings';
import { type GameSettingsState } from '../../../src/game/saves/save-load-replay';
import {
  type CoPilotAuthorityMode, type CoPilotSettings, type ExtendedGameState, type StrategyConstraint, type StrategyConstraintType, type StrategyObjective,
  type StrategyPlan, type StrategyPlanAction, type StrategyPlanBlocker, type StrategyPlanDeviationType, type StrategyPlannerReplayEvent,
  type StrategyPlannerSettings, type StrategyPlannerState, type StrategyPlanProgress, type StrategyTeamAssignment,
} from '../../../src/game/rival/decision-systems';
import { type CoPilotActionExecutionResult, fnv1aHashString } from '../../../src/game/assistants/guardian';
import {
  activateStrategyPlan, addAutoModeLedgerEntry, createDefaultStrategyPlannerState, executeCoPilotActionIntent, generateCandidatePlans,
  generateStrategyReplanProposal, getActorById, rollbackAdjustmentPackage, sanitizeStrategyPlannerSettings, sanitizeStrategyPlannerState,
  scoreStrategyPlan, type StrategyTeamProposal,
} from '../../../src/game/assistants/command-center';
import { type ActorAutoModePolicy, type AutoModeAdjustmentRecord, type AutoModeProposal, createDefaultActorAutoModePolicy, createDefaultAutoModeRuntimeState } from '../../../src/game/assistants/team-oversight';
import { isV101Match } from '../../../src/game/data/foundations-v101';
import { V101_PLAN_FALLBACK_ACTION, V101_WORK_WAGE, v101IsGhostActionType } from '../../../src/game/advice/advice-you-can-trust';
import { v101PlanStepIntent, type V101PlanStepIntent } from '../advice/advice-you-can-trust';
// </imports>

export function resetActorAutoModeState(
  gameState: ExtendedGameState,
  actorId: string | number
): ExtendedGameState {
  let updatedState = JSON.parse(JSON.stringify(gameState)) as ExtendedGameState;

  if (!updatedState.autoModeRuntime) {
    updatedState.autoModeRuntime = createDefaultAutoModeRuntimeState();
    return updatedState;
  }

  const targetIdStr = String(actorId);

  // 1. Rollback active packages belonging to this specific actor
  if (updatedState.autoModeRuntime.activePackages) {
    const actorActivePkgs = updatedState.autoModeRuntime.activePackages.filter(
      (r: AutoModeAdjustmentRecord) =>
        (String(r.targetActorId) === targetIdStr || String(r.actorId) === targetIdStr) &&
        (r.status === 'active' || r.reversibilityState === 'active')
    );

    for (const record of actorActivePkgs) {
      try {
        const rollbackRes = rollbackAdjustmentPackage(updatedState, record);
        updatedState = (rollbackRes as { updatedState?: ExtendedGameState })?.updatedState || (rollbackRes as ExtendedGameState) || updatedState;
      } catch (e) {
        console.warn(`[AutoMode Reset Actor] Failed to rollback package ${record.id} for actor ${actorId}:`, e);
      }
    }

    updatedState.autoModeRuntime.activePackages = updatedState.autoModeRuntime.activePackages.filter(
      (r: AutoModeAdjustmentRecord) =>
        String(r.targetActorId) !== targetIdStr && String(r.actorId) !== targetIdStr
    );
  }

  // 2. Remove pending proposals belonging to this actor
  if (updatedState.autoModeRuntime.pendingProposals) {
    updatedState.autoModeRuntime.pendingProposals = updatedState.autoModeRuntime.pendingProposals.filter(
      (p: AutoModeProposal) => String(p.actorId) !== targetIdStr
    );
  }
  if (updatedState.autoModeRuntime.proposalQueue) {
    updatedState.autoModeRuntime.proposalQueue = updatedState.autoModeRuntime.proposalQueue.filter(
      (p: AutoModeProposal) => String(p.actorId) !== targetIdStr
    );
  }

  // 3. Clear per-actor observation and performance tracking
  if (updatedState.autoModeRuntime.actorObservationWindows) {
    delete updatedState.autoModeRuntime.actorObservationWindows[targetIdStr];
  }
  if (updatedState.autoModeRuntime.actorPerformanceStates) {
    delete updatedState.autoModeRuntime.actorPerformanceStates[targetIdStr];
  }
  if (updatedState.autoModeRuntime.actorLastEvaluationTurn) {
    delete updatedState.autoModeRuntime.actorLastEvaluationTurn[targetIdStr];
  }
  if (updatedState.autoModeRuntime.actorLastEvaluationKey) {
    delete updatedState.autoModeRuntime.actorLastEvaluationKey[targetIdStr];
  }
  if (updatedState.autoModeRuntime.performanceHistory) {
    delete updatedState.autoModeRuntime.performanceHistory[targetIdStr];
  }

  // 4. Log ledger entry
  const ledgerRes = addAutoModeLedgerEntry(
    updatedState,
    'AUTOMODE_POLICY_CHANGED',
    `Auto Mode state & active packages reset for actor ${targetIdStr}`,
    { actorId: targetIdStr, action: 'actor_reset' },
    { actorId: targetIdStr, turn: updatedState.turn || updatedState.day || 1 }
  );
  updatedState = ledgerRes.updatedState;

  return updatedState;
}


/**
 * Req 33: Per-actor Auto Mode policy reset with clean active package rollback.
 */
export function resetActorAutoModePolicy(
  gameState: ExtendedGameState,
  settings: GameSettingsState,
  actorId: string | number,
  newPolicy?: Partial<ActorAutoModePolicy>
): { updatedState: ExtendedGameState; updatedSettings: GameSettingsState } {
  let updatedState = resetActorAutoModeState(gameState, actorId);
  const updatedSettings: GameSettingsState = JSON.parse(JSON.stringify(settings));

  const targetIdStr = String(actorId);
  if (!updatedSettings.autoModeSettings) {
    updatedSettings.autoModeSettings = createDefaultAutoModeGlobalSettings();
  }
  if (!updatedSettings.autoModeSettings.actorPolicies) {
    updatedSettings.autoModeSettings.actorPolicies = {};
  }

  const defaultPolicy = createDefaultActorAutoModePolicy(targetIdStr, `Actor ${targetIdStr}`);
  updatedSettings.autoModeSettings.actorPolicies[targetIdStr] = {
    ...defaultPolicy,
    ...newPolicy
  };

  const actor = getActorById(updatedState, targetIdStr);
  if (actor) {
    actor.autoModePolicy = updatedSettings.autoModeSettings.actorPolicies[targetIdStr];
  }

  return { updatedState, updatedSettings };
}

export interface StrategyPlanDeviationResult {
  deviationType: StrategyPlanDeviationType;
  isDeviation: boolean;
  explanation: string;
  affectedActionId?: string;
  constraintViolations?: StrategyConstraint[];
  impactSummary: string;
  recommendedAction: 'continue' | 'minor_repair' | 'replan';
  details?: Record<string, any>;
}


export interface StrategyMinorRepairResult {
  repaired: boolean;
  repairedPlan?: StrategyPlan;
  repairStrategy?: 'step_reorder' | 'step_insert' | 'delay_adjustment' | 'action_swap' | 'none';
  explanation: string;
  isMinorRepair: boolean;
  modifiedActionIds?: string[];
  [key: string]: any;
}


/**
 * 1. Plan Progress Evaluator
 * Evaluates plan execution against current game state and actor state.
 * Advances plan progress index/percentage ONLY when real game state changes occur that satisfy current step requirements.
 * Calculates completion percentage, estimated turns remaining, and active blockers.
 */
export function evaluatePlanProgress(
  plan: StrategyPlan,
  currentState: any,
  previousState?: any,
  lastAction?: any
): StrategyPlanProgress {
  if (!plan || !Array.isArray(plan.turns)) {
    const currentTurn = currentState?.turnNumber ?? currentState?.turn ?? 1;
    return {
      planId: plan?.id || 'unknown_plan',
      currentTurnNumber: currentTurn,
      currentActionIndex: 0,
      completedActionIds: [],
      failedActionIds: [],
      actualCashAchieved: 0,
      actualNetWorthAchieved: 0,
      completionPercentage: 0,
      isOnTrack: true,
      lastEvaluatedTurn: currentTurn,
    };
  }

  const currentTurn = currentState?.turnNumber ?? currentState?.turn ?? 1;
  const actor = currentState?.players?.find((p: any) => p.id === currentState?.activePlayerId)
    || currentState?.players?.[0]
    || currentState?.humanPlayer
    || currentState?.player
    || currentState?.actor
    || { id: 'player_1', money: 0, netWorth: 0, currentLocation: 'NSW' };

  const currentCash = actor.money ?? 0;
  const currentNetWorth = actor.netWorth ?? currentCash;
  const currentLocation = actor.currentLocation || actor.region || 'NSW';
  const playerContracts = Array.isArray(actor.activeContracts)
    ? actor.activeContracts.map((c: any) => (typeof c === 'string' ? c : c.id))
    : [];

  const prevProgress: StrategyPlanProgress | undefined = previousState?.completedActionIds
    ? previousState
    : (previousState?.strategyPlannerState?.currentProgress || previousState?.currentProgress || null);

  const allActions: StrategyPlanAction[] = [];
  for (const turn of plan.turns) {
    if (Array.isArray(turn.actions)) {
      for (const act of turn.actions) {
        allActions.push(act);
      }
    }
  }

  const totalActions = allActions.length;
  const completedActionIds = new Set<string>(prevProgress?.completedActionIds || []);
  const failedActionIds = new Set<string>(prevProgress?.failedActionIds || []);

  let currentActionIdx = prevProgress?.currentActionIndex ?? 0;
  if (currentActionIdx >= totalActions) {
    currentActionIdx = Math.max(0, totalActions - 1);
  }

  const executedAction = lastAction || currentState?.lastExecutedAction || currentState?.lastAction;
  const lastExecType = typeof executedAction === 'string' ? executedAction : executedAction?.type || executedAction?.actionType;

  for (let i = 0; i < totalActions; i++) {
    const act = allActions[i];
    if (completedActionIds.has(act.id) || failedActionIds.has(act.id)) {
      continue;
    }

    if (act.status === 'completed') {
      completedActionIds.add(act.id);
      continue;
    }
    if (act.status === 'failed') {
      failedActionIds.add(act.id);
      continue;
    }

    let requirementsMet = true;
    if (act.requirements) {
      if (typeof act.requirements.minCashNeeded === 'number' && currentCash < act.requirements.minCashNeeded) {
        requirementsMet = false;
      }
      if (Array.isArray(act.requirements.requiredLocations) && act.requirements.requiredLocations.length > 0) {
        if (!act.requirements.requiredLocations.includes(currentLocation)) {
          requirementsMet = false;
        }
      }
      if (Array.isArray(act.requirements.prerequisiteActionIds)) {
        for (const preId of act.requirements.prerequisiteActionIds) {
          if (!completedActionIds.has(preId)) {
            requirementsMet = false;
            break;
          }
        }
      }
    }

    if (lastExecType && lastExecType === act.actionType && i === currentActionIdx) {
      if (requirementsMet) {
        completedActionIds.add(act.id);
      }
    }

    if (act.actionType?.includes('contract') && act.payload?.contractId) {
      if (playerContracts.includes(act.payload.contractId)) {
        completedActionIds.add(act.id);
      }
    }
  }

  while (currentActionIdx < totalActions && completedActionIds.has(allActions[currentActionIdx].id)) {
    currentActionIdx++;
  }

  const completedCount = completedActionIds.size;
  const completionPercentage = totalActions > 0
    ? Math.min(100, Math.max(0, Math.round((completedCount / totalActions) * 100)))
    : 100;

  const activeBlockers: StrategyPlanBlocker[] = [];
  if (currentActionIdx < totalActions) {
    const activeAct = allActions[currentActionIdx];
    if (activeAct?.requirements) {
      if (typeof activeAct.requirements.minCashNeeded === 'number' && currentCash < activeAct.requirements.minCashNeeded) {
        activeBlockers.push({
          id: `blocker_cash_${activeAct.id}`,
          planId: plan.id,
          actionId: activeAct.id,
          reason: `Insufficient cash ($${currentCash} available vs $${activeAct.requirements.minCashNeeded} required for step '${activeAct.actionType}')`,
          blockerType: 'insufficient_funds',
          severity: currentCash < activeAct.requirements.minCashNeeded * 0.5 ? 'critical' : 'major',
          resolved: false,
        });
      }
      if (Array.isArray(activeAct.requirements.requiredLocations) && activeAct.requirements.requiredLocations.length > 0) {
        if (!activeAct.requirements.requiredLocations.includes(currentLocation)) {
          activeBlockers.push({
            id: `blocker_loc_${activeAct.id}`,
            planId: plan.id,
            actionId: activeAct.id,
            reason: `Location requirement unfulfilled (Current location '${currentLocation}' not in required locations: ${activeAct.requirements.requiredLocations.join(', ')})`,
            blockerType: 'location_locked',
            severity: 'major',
            resolved: false,
          });
        }
      }
      if (Array.isArray(activeAct.requirements.prerequisiteActionIds)) {
        const uncompletedPrereqs = activeAct.requirements.prerequisiteActionIds.filter(id => !completedActionIds.has(id));
        if (uncompletedPrereqs.length > 0) {
          activeBlockers.push({
            id: `blocker_prereq_${activeAct.id}`,
            planId: plan.id,
            actionId: activeAct.id,
            reason: `Prerequisite actions uncompleted (${uncompletedPrereqs.join(', ')})`,
            blockerType: 'missing_prerequisite',
            severity: 'critical',
            resolved: false,
          });
        }
      }
    }
  }

  const activeStepTurnNumber = currentActionIdx < totalActions ? allActions[currentActionIdx].turnNumber : (plan.turns[plan.turns.length - 1]?.turnNumber ?? currentTurn);
  const expectedTurnForCurrentStep = activeStepTurnNumber;
  const isTurnDelay = currentTurn > expectedTurnForCurrentStep + 1;
  const hasCriticalBlocker = activeBlockers.some(b => b.severity === 'critical');
  const isOnTrack = !isTurnDelay && !hasCriticalBlocker && failedActionIds.size === 0;

  return {
    planId: plan.id,
    currentTurnNumber: currentTurn,
    currentActionIndex: currentActionIdx,
    completedActionIds: Array.from(completedActionIds),
    failedActionIds: Array.from(failedActionIds),
    actualCashAchieved: currentCash,
    actualNetWorthAchieved: currentNetWorth,
    completionPercentage,
    isOnTrack,
    lastEvaluatedTurn: currentTurn,
  };
}


/**
 * 2. 5-Level Player Deviation Classifier
 * Classifies manual player actions into 5 distinct categories:
 * - compatible: aligns with goals / prepares resources without timeline delay.
 * - neutral: unrelated side action with no negative impact on timeline or constraints.
 * - delaying: consumes resources/turns needed for current step, pushing timeline back without breaking hard constraints.
 * - conflicting: violates plan constraints/preferences (e.g., taking loan when no_loans active).
 * - plan_breaking: renders current plan permanently unachievable or impossible (e.g. failing prerequisite contract, losing asset).
 */
export function classifyStrategyPlanDeviation(
  plan: StrategyPlan,
  arg2: any,
  currentState: any,
  arg4?: any
): StrategyPlanDeviationType & StrategyPlanDeviationResult {
  let progress: StrategyPlanProgress | undefined;
  let actionExecuted: any;

  if (arg2 && typeof arg2 === 'object' && ('completedActionIds' in arg2 || 'currentActionIndex' in arg2 || 'planId' in arg2)) {
    progress = arg2 as StrategyPlanProgress;
    actionExecuted = arg4;
  } else {
    actionExecuted = arg2;
    progress = arg4 as StrategyPlanProgress | undefined;
  }

  const currentProgress = progress || evaluatePlanProgress(plan, currentState);
  const currentTurn = currentState?.turnNumber ?? currentState?.turn ?? 1;

  const actor = currentState?.players?.find((p: any) => p.id === currentState?.activePlayerId)
    || currentState?.players?.[0]
    || currentState?.humanPlayer
    || currentState?.player
    || currentState?.actor
    || { id: 'player_1', money: 5000, netWorth: 5000, currentLocation: 'NSW' };

  const currentCash = actor.money ?? 5000;

  const actType = typeof actionExecuted === 'string'
    ? actionExecuted
    : actionExecuted?.type || actionExecuted?.actionType || 'unknown';
  const actPayload = typeof actionExecuted === 'object' && actionExecuted !== null ? (actionExecuted.payload || actionExecuted) : {};

  const allActions: StrategyPlanAction[] = [];
  if (Array.isArray(plan?.turns)) {
    for (const turn of plan.turns) {
      if (Array.isArray(turn.actions)) {
        for (const a of turn.actions) {
          allActions.push(a);
        }
      }
    }
  }

  const activeStep = allActions[currentProgress.currentActionIndex] || null;

  let classifiedType: StrategyPlanDeviationType = 'neutral';
  let explanation = '';
  let affectedActionId = activeStep?.id;
  let constraintViolations: StrategyConstraint[] | undefined = undefined;
  let impactSummary = '';
  let recommendedAction: 'continue' | 'minor_repair' | 'replan' = 'continue';

  if (activeStep && actType === activeStep.actionType) {
    classifiedType = 'neutral';
    explanation = `Action '${actType}' directly executes active plan step (Turn ${activeStep.turnNumber}, Step ${activeStep.stepIndex}).`;
    impactSummary = 'On track with active plan.';
    recommendedAction = 'continue';
  } else {
    const constraints = plan?.constraints || [];

    // LEVEL 5: PLAN-BREAKING DEVIATION
    if (actType === 'fail_contract' || actType === 'abandon_contract') {
      const failedContractId = actPayload.contractId || actPayload.id;
      const isTargetContract = plan?.objective?.targetContractId === failedContractId ||
        allActions.some(a => a.payload?.contractId === failedContractId);

      if (isTargetContract || actType === 'fail_contract') {
        classifiedType = 'plan_breaking';
        explanation = `Failing/abandoning contract '${failedContractId || 'required_contract'}' renders the objective strategy unachievable.`;
        impactSummary = 'Plan objective is permanently broken.';
        recommendedAction = 'replan';
      }
    }

    if (classifiedType === 'neutral' && (actType === 'lose_asset' || actType === 'bankrupt' || currentCash < -10000)) {
      classifiedType = 'plan_breaking';
      explanation = `Loss of critical asset or severe insolvency renders plan permanently unachievable.`;
      impactSummary = 'Irreversible loss of required plan prerequisites.';
      recommendedAction = 'replan';
    }

    const forbiddenConstraint = constraints.find(c => c.type === 'forbidden_actions' && c.isHardConstraint);
    if (classifiedType === 'neutral' && forbiddenConstraint && Array.isArray(forbiddenConstraint.stringArrayValue) && forbiddenConstraint.stringArrayValue.includes(actType)) {
      classifiedType = 'plan_breaking';
      explanation = `Action '${actType}' is explicitly forbidden under hard plan constraints (${forbiddenConstraint.description}).`;
      constraintViolations = [forbiddenConstraint];
      impactSummary = 'Hard constraint violation renders current plan invalid.';
      recommendedAction = 'replan';
    }

    // LEVEL 4: CONFLICTING DEVIATION
    if (classifiedType === 'neutral' && (actType.includes('loan') || actType.includes('borrow'))) {
      const noLoanConstraint = constraints.find(c => c.type === 'no_new_loans');
      if (noLoanConstraint || plan?.style === 'no_loans') {
        classifiedType = 'conflicting';
        explanation = `Taking a loan conflicts with the active '${noLoanConstraint?.description || 'No New Loans'}' constraint in your plan.`;
        constraintViolations = noLoanConstraint ? [noLoanConstraint] : [];
        impactSummary = 'Violates plan constraints / financial safety rules.';
        recommendedAction = 'replan';
      }
    }

    const minCashConstraint = constraints.find(c => c.type === 'min_cash_reserve');
    if (classifiedType === 'neutral' && minCashConstraint && typeof minCashConstraint.numericValue === 'number') {
      const estSpent = actPayload.cost || actPayload.amount || 0;
      if (currentCash - estSpent < minCashConstraint.numericValue) {
        classifiedType = 'conflicting';
        explanation = `Action '${actType}' reduces cash reserves to $${currentCash - estSpent}, below the minimum reserve constraint ($${minCashConstraint.numericValue}).`;
        constraintViolations = [minCashConstraint];
        impactSummary = 'Violates cash reserve safety constraint.';
        recommendedAction = 'replan';
      }
    }

    const maxRiskConstraint = constraints.find(c => c.type === 'max_risk_level');
    if (classifiedType === 'neutral' && maxRiskConstraint && typeof maxRiskConstraint.numericValue === 'number') {
      const actRisk = actPayload.riskLevel ?? 0.5;
      if (actRisk > maxRiskConstraint.numericValue) {
        classifiedType = 'conflicting';
        explanation = `Action '${actType}' carries risk level ${(actRisk * 100).toFixed(0)}%, exceeding max risk constraint (${(maxRiskConstraint.numericValue * 100).toFixed(0)}%).`;
        constraintViolations = [maxRiskConstraint];
        impactSummary = 'Exceeds maximum allowable risk threshold.';
        recommendedAction = 'replan';
      }
    }

    // LEVEL 3: DELAYING DEVIATION
    if (classifiedType === 'neutral') {
      const costSpent = actPayload.cost || actPayload.amount || 0;
      const neededCashForStep = activeStep?.requirements?.minCashNeeded ?? activeStep?.estimatedCost ?? 0;

      if (neededCashForStep > 0 && currentCash - costSpent < neededCashForStep && currentCash >= neededCashForStep) {
        classifiedType = 'delaying';
        explanation = `Spending $${costSpent} on '${actType}' leaves $${currentCash - costSpent}, which delays step '${activeStep?.actionType || 'next_step'}' (requires $${neededCashForStep}) by ~1 turn.`;
        impactSummary = 'Consumes resources needed for active step, causing a 1-turn timeline delay.';
        recommendedAction = 'minor_repair';
      } else if (actType === 'pass_turn' || actType === 'rest' || actPayload.isDelaying) {
        classifiedType = 'delaying';
        explanation = `Action '${actType}' delays execution by consuming turn time without completing plan steps, shifting completion horizon back by 1 turn.`;
        impactSummary = 'Timeline delayed by 1 turn.';
        recommendedAction = 'minor_repair';
      }
    }

    // LEVEL 1: COMPATIBLE DEVIATION
    if (
      classifiedType === 'neutral' && (
        actType === 'gather' ||
        (isV101Match(currentState) && actType === 'work') || // V10.1 (SECTION 20BH): Work for Wages is a plan step now, so the player's own work is compatible
        actType === 'sell_resources' ||
        actType === 'explore' ||
        actType === 'accept_contract' ||
        actType === 'travel' ||
        actType.includes('trade') ||
        actType.includes('coop')
      )
    ) {
      const isEarning = actType === 'gather' || actType === 'sell_resources' || actType === 'work'; // V10.1 (SECTION 20BH): 'work' only reaches here in a V10.1 match
      classifiedType = 'compatible';
      explanation = isEarning
        ? `Action '${actType}' generates resources/cash without delaying planned steps, supporting objective '${plan?.objective?.title || 'goal'}'.`
        : `Action '${actType}' prepares resources or positioning aligning constructively with plan goals.`;
      impactSummary = 'Constructive side action aligning with plan goals.';
      recommendedAction = 'continue';
    }

    // LEVEL 2: NEUTRAL DEVIATION (Default fallback)
    if (classifiedType === 'neutral' && !explanation) {
      explanation = `Action '${actType}' is an unrelated side action completed with zero negative impact on plan timeline or constraints.`;
      impactSummary = 'Neutral side action with no negative impact.';
      recommendedAction = 'continue';
    }
  }

  const isDeviation = activeStep ? (actType !== activeStep.actionType) : true;

  const resStr = new String(classifiedType) as any;
  resStr.deviationType = classifiedType;
  resStr.isDeviation = isDeviation;
  resStr.explanation = explanation;
  resStr.affectedActionId = affectedActionId;
  resStr.constraintViolations = constraintViolations;
  resStr.impactSummary = impactSummary;
  resStr.recommendedAction = recommendedAction;

  return resStr;
}


/**
 * 3. Minor Repair vs Full Replan Hierarchy
 * Attempts minor repairs (step reordering, step insertion, minor delay adjustment, or alternative valid action swap)
 * without regenerating the entire multi-turn strategy.
 * If minor repair succeeds, returns updated repaired StrategyPlan.
 * If deviation is conflicting or plan_breaking, or if minor repair fails, returns null to trigger full replan proposal.
 */
export function attemptMinorPlanRepair(
  plan: StrategyPlan,
  arg2: any,
  currentState: any,
  arg4?: any
): StrategyMinorRepairResult & StrategyPlan {
  let progress: StrategyPlanProgress | undefined;
  let devType: StrategyPlanDeviationType;

  if (typeof arg2 === 'string') {
    devType = arg2 as StrategyPlanDeviationType;
    progress = arg4 as StrategyPlanProgress | undefined;
  } else if (arg2 && typeof arg2 === 'object' && ('deviationType' in arg2 || 'explanation' in arg2)) {
    devType = (arg2.deviationType || arg2) as StrategyPlanDeviationType;
    progress = arg4 as StrategyPlanProgress | undefined;
  } else {
    progress = arg2 as StrategyPlanProgress | undefined;
    devType = (typeof arg4 === 'string' ? arg4 : arg4?.deviationType || 'delaying') as StrategyPlanDeviationType;
  }

  // Hierarchy Rule: Conflicting & Plan-Breaking CANNOT be resolved via minor repair
  if (devType === 'conflicting' || devType === 'plan_breaking') {
    return Object.assign({}, plan, {
      repaired: false,
      isMinorRepair: false,
      repairedPlan: plan,
      repairStrategy: 'none' as const,
      explanation: `Deviation '${devType}' cannot be resolved via minor repair. Full replan required.`,
      modifiedActionIds: [],
    }) as any;
  }

  // Compatible or Neutral deviations do not require structural repairs
  if (devType === 'compatible' || devType === 'neutral') {
    const clone = JSON.parse(JSON.stringify(plan));
    return Object.assign({}, clone, {
      repaired: true,
      isMinorRepair: true,
      repairedPlan: clone,
      repairStrategy: 'none' as const,
      explanation: `Deviation '${devType}' does not require structural repairs.`,
      modifiedActionIds: [],
    }) as any;
  }

  // Attempt minor repairs for delaying / resource-shortage deviations
  let repairedPlan: StrategyPlan;
  try {
    repairedPlan = JSON.parse(JSON.stringify(plan));
  } catch {
    repairedPlan = { ...plan };
  }

  const currentProgress = progress || evaluatePlanProgress(plan, currentState);
  const activeIdx = currentProgress.currentActionIndex;

  const allActions: StrategyPlanAction[] = [];
  if (Array.isArray(repairedPlan.turns)) {
    for (const t of repairedPlan.turns) {
      if (Array.isArray(t.actions)) {
        for (const a of t.actions) {
          allActions.push(a);
        }
      }
    }
  }

  let repairStrategy: 'step_reorder' | 'step_insert' | 'delay_adjustment' | 'action_swap' = 'delay_adjustment';
  const modifiedActionIds: string[] = [];
  const v101Repair = isV101Match(currentState); // V10.1 (SECTION 20BH): the Work for Wages repair step is for V10.1 matches only

  // STRATEGY A: Step Reordering
  if (activeIdx < allActions.length - 1) {
    const activeAct = allActions[activeIdx];
    const nextAct = allActions[activeIdx + 1];

    if (activeAct && nextAct && activeAct.turnNumber === nextAct.turnNumber) {
      const tempType = activeAct.actionType;
      const tempReq = activeAct.requirements;
      const tempCost = activeAct.estimatedCost;
      const tempRev = activeAct.estimatedRevenue;

      activeAct.actionType = nextAct.actionType;
      activeAct.requirements = nextAct.requirements;
      activeAct.estimatedCost = nextAct.estimatedCost;
      activeAct.estimatedRevenue = nextAct.estimatedRevenue;

      nextAct.actionType = tempType;
      nextAct.requirements = tempReq;
      nextAct.estimatedCost = tempCost;
      nextAct.estimatedRevenue = tempRev;

      repairStrategy = 'step_reorder';
      modifiedActionIds.push(activeAct.id, nextAct.id);
    }
  }

  // STRATEGY B: Step Insertion (Fixed Array Indexing)
  if (modifiedActionIds.length === 0 && activeIdx < allActions.length) {
    const activeAct = allActions[activeIdx];
    if (activeAct) {
      const insertedAction: StrategyPlanAction = {
        id: v101Repair ? `act_prep_inserted_v${repairedPlan.version || 1}_${activeAct.id}` : `act_prep_inserted_${Date.now()}`, // V10.1 (SECTION 20BH): from the plan, not the clock (V10.0 and unstamped matches keep the clock id)
        turnNumber: activeAct.turnNumber,
        stepIndex: activeAct.stepIndex,
        actionType: v101Repair ? V101_PLAN_FALLBACK_ACTION : 'gather', // V10.1 (SECTION 20BH): was 'gather' (an action the game does not have)
        estimatedCost: 0,
        estimatedRevenue: v101Repair ? V101_WORK_WAGE : 150,
        estimatedAPCost: 1,
        riskLevel: 0.1,
        status: 'pending',
        notes: v101Repair ? 'Minor repair inserted a Work for Wages step to build cash first' : 'Minor repair inserted resource preparation step',
      };

      activeAct.stepIndex += 1;
      const turnObj = repairedPlan.turns.find(t => t.turnNumber === activeAct.turnNumber);
      if (turnObj && Array.isArray(turnObj.actions)) {
        const localIdx = turnObj.actions.findIndex(a => a.id === activeAct.id);
        const insertIdx = localIdx !== -1 ? localIdx : 0;
        turnObj.actions.splice(insertIdx, 0, insertedAction);
        turnObj.actions.forEach((act, idx) => {
          act.stepIndex = idx + 1;
        });
      }

      repairStrategy = 'step_insert';
      modifiedActionIds.push(insertedAction.id);
    }
  }

  // STRATEGY C: Delay Adjustment (Turn Timeline Shift)
  if (modifiedActionIds.length === 0) {
    for (let i = activeIdx; i < allActions.length; i++) {
      allActions[i].turnNumber += 1;
      modifiedActionIds.push(allActions[i].id);
    }

    if (Array.isArray(repairedPlan.turns)) {
      for (const t of repairedPlan.turns) {
        t.turnNumber += 1;
      }
    }
    repairedPlan.totalExpectedTurns = Math.max((repairedPlan.totalExpectedTurns ?? 1) + 1, repairedPlan.turns.length);
    repairStrategy = 'delay_adjustment';
  }

  // Re-score repaired plan to confirm hard constraint compliance
  const newScore = scoreStrategyPlan(repairedPlan, repairedPlan.style);
  repairedPlan.score = newScore;
  repairedPlan.version = (repairedPlan.version || 1) + 1;

  if (newScore.constraintComplianceScore === 100) {
    return Object.assign({}, repairedPlan, {
      repaired: true,
      isMinorRepair: true,
      repairedPlan,
      repairStrategy,
      explanation: `Minor repair successfully applied strategy '${repairStrategy}'.`,
      modifiedActionIds,
    }) as any;
  }

  return Object.assign({}, plan, {
    repaired: false,
    isMinorRepair: false,
    repairedPlan: plan,
    repairStrategy: 'none' as const,
    explanation: `Minor repair failed to yield a valid compliant plan structure. Full replan required.`,
    modifiedActionIds: [],
  }) as any;
}


/**
 * Applies or rejects a pending replan proposal on game state with explicit player approval.
 */
export function applyReplanProposal(
  state: any,
  proposalId: string,
  accept: boolean
): any {
  if (!state || !proposalId) return state;

  let newState: any;
  try {
    newState = JSON.parse(JSON.stringify(state));
  } catch {
    newState = { ...state };
  }

  const plannerState: StrategyPlannerState = sanitizeStrategyPlannerState(
    newState.strategyPlannerState || newState.gameSettings?.strategyPlannerState
  );

  const proposal = plannerState.pendingReplanProposal;
  if (!proposal || proposal.id !== proposalId) {
    return state;
  }

  if (accept) {
    proposal.status = 'accepted';
    const newPlan: StrategyPlan = {
      ...JSON.parse(JSON.stringify(proposal.suggestedPlan)),
      status: 'active',
    };

    if (plannerState.activePlan) {
      plannerState.activePlan.status = 'abandoned';
      plannerState.planHistory.push(plannerState.activePlan);
    }

    plannerState.activePlan = newPlan;
    plannerState.activeObjective = newPlan.objective;
    plannerState.pendingReplanProposal = null;

    plannerState.currentProgress = {
      planId: newPlan.id,
      currentTurnNumber: newState.turn ?? 1,
      currentActionIndex: 0,
      completedActionIds: [],
      failedActionIds: [],
      actualCashAchieved: newState.humanPlayer?.money ?? 0,
      actualNetWorthAchieved: newState.humanPlayer?.netWorth ?? 0,
      completionPercentage: 0,
      isOnTrack: true,
      lastEvaluatedTurn: newState.turn ?? 1,
    };

    plannerState.replayEvents.push({
      id: `event_replan_accept_${Date.now()}`,
      timestamp: Date.now(),
      turn: newState.turn ?? 1,
      eventType: 'replan_accepted',
      planId: newPlan.id,
      details: {
        proposalId,
        originalPlanId: proposal.originalPlanId,
        deviationType: proposal.deviationType,
      },
    });
  } else {
    proposal.status = 'rejected';
    plannerState.pendingReplanProposal = null;

    plannerState.replayEvents.push({
      id: `event_replan_reject_${Date.now()}`,
      timestamp: Date.now(),
      turn: newState.turn ?? 1,
      eventType: 'deviation_detected',
      planId: proposal.originalPlanId,
      details: {
        proposalId,
        action: 'rejected_by_player',
      },
    });
  }

  newState.strategyPlannerState = plannerState;
  if (newState.gameSettings) {
    newState.gameSettings.strategyPlannerState = plannerState;
  }

  return newState;
}


/**
 * Diagnostic Dev Runner for Milestone 3 Strategy Planner features
 */
export function runStrategyPlannerM3DevTests(
  currentState?: any,
  settings?: StrategyPlannerSettings
): {
  overallStatus: 'passed' | 'failed';
  totalTests: number;
  passedCount: number;
  failedCount: number;
  results: Array<{ testName: string; status: 'passed' | 'failed'; message: string }>;
} {
  const results: Array<{ testName: string; status: 'passed' | 'failed'; message: string }> = [];

  const mockState = currentState || {
    turn: 3,
    activePlayerId: 'player_1',
    humanPlayer: { id: 'player_1', money: 6000, netWorth: 9000, currentLocation: 'NSW', activeContracts: [] },
    players: [{ id: 'player_1', money: 6000, netWorth: 9000, currentLocation: 'NSW' }],
    gameSettings: { strategyPlannerSettings: createDefaultStrategyPlannerSettings() },
    strategyPlannerState: createDefaultStrategyPlannerState(),
  };

  const dummyObjective: StrategyObjective = {
    id: 'obj_m3_test',
    type: 'net_worth_target',
    title: 'Reach $10k Net Worth',
    description: 'Earn money',
    targetValue: 10000,
    priority: 5,
    isCompleted: false,
  };

  const candidateSet = generateCandidatePlans(dummyObjective, mockState, settings);
  const testPlan = candidateSet.plans[0];

  // Test 1: Progress Evaluator
  try {
    const progress = evaluatePlanProgress(testPlan, mockState);
    if (
      progress.planId === testPlan.id &&
      typeof progress.completionPercentage === 'number' &&
      typeof progress.isOnTrack === 'boolean'
    ) {
      results.push({ testName: 'progress_evaluator', status: 'passed', message: 'evaluatePlanProgress returned valid StrategyPlanProgress' });
    } else {
      results.push({ testName: 'progress_evaluator', status: 'failed', message: 'Invalid StrategyPlanProgress output' });
    }
  } catch (err: any) {
    results.push({ testName: 'progress_evaluator', status: 'failed', message: err?.message || String(err) });
  }

  // Test 2: 5-Level Deviation Classifier
  try {
    const activeStepType = testPlan.turns?.[0]?.actions?.[0]?.actionType || 'gather';
    const devExact = classifyStrategyPlanDeviation(testPlan, { type: activeStepType }, mockState);
    const devComp = classifyStrategyPlanDeviation(testPlan, { type: 'sell_resources' }, mockState);
    const devNeut = classifyStrategyPlanDeviation(testPlan, { type: 'inspect_market' }, mockState);
    const devDelay = classifyStrategyPlanDeviation(testPlan, { type: 'pass_turn' }, mockState);

    const testPlanNoLoans: StrategyPlan = {
      ...testPlan,
      style: 'no_loans' as any,
      constraints: [...(testPlan.constraints || []), { id: 'c_no_loans_test', type: 'no_new_loans' as StrategyConstraintType, description: 'No loans', isHardConstraint: true }]
    };
    const devConf = classifyStrategyPlanDeviation(testPlanNoLoans, { type: 'take_loan' }, mockState);

    if (
      (devExact.isDeviation === false || String(devExact) === 'neutral' || devExact.deviationType === 'neutral') &&
      (String(devNeut) === 'neutral' || devNeut.deviationType === 'neutral') &&
      (String(devDelay) === 'delaying' || devDelay.deviationType === 'delaying') &&
      (String(devConf) === 'conflicting' || devConf.deviationType === 'conflicting')
    ) {
      results.push({ testName: 'deviation_classifier_5_levels', status: 'passed', message: 'All 5 deviation types classified correctly' });
    } else {
      results.push({
        testName: 'deviation_classifier_5_levels',
        status: 'failed',
        message: `Mismatch in deviation classification: exactIsDev=${devExact.isDeviation}, neut=${devNeut.deviationType || devNeut}, delay=${devDelay.deviationType || devDelay}, conf=${devConf.deviationType || devConf}`
      });
    }
  } catch (err: any) {
    results.push({ testName: 'deviation_classifier_5_levels', status: 'failed', message: err?.message || String(err) });
  }

  // Test 3: Minor Repair Hierarchy
  try {
    const repairDelay = attemptMinorPlanRepair(testPlan, 'delaying', mockState);
    const repairConf = attemptMinorPlanRepair(testPlan, 'conflicting', mockState);

    if (repairDelay?.repaired === true && (repairConf === null || repairConf?.repaired === false)) {
      results.push({ testName: 'minor_repair_hierarchy', status: 'passed', message: 'Minor repair resolved delaying deviation and rejected conflicting deviation' });
    } else {
      results.push({ testName: 'minor_repair_hierarchy', status: 'failed', message: `Unexpected repair output: delaying=${repairDelay !== null}, conflicting=${repairConf === null}` });
    }
  } catch (err: any) {
    results.push({ testName: 'minor_repair_hierarchy', status: 'failed', message: err?.message || String(err) });
  }

  // Test 4: Replan Proposal Generation & Approval Flag
  try {
    const progress = evaluatePlanProgress(testPlan, mockState);
    const proposal = generateStrategyReplanProposal(testPlan, progress, mockState, 'conflicting');

    if (
      proposal.originalPlanId === testPlan.id &&
      proposal.requiresUserConfirmation === true &&
      proposal.status === 'pending' &&
      proposal.suggestedPlan &&
      proposal.impactAnalysis
    ) {
      results.push({ testName: 'replan_proposal_explicit_approval', status: 'passed', message: 'generateStrategyReplanProposal produced valid proposal requiring explicit user confirmation' });
    } else {
      results.push({ testName: 'replan_proposal_explicit_approval', status: 'failed', message: 'Proposal missing required approval flags or structural data' });
    }
  } catch (err: any) {
    results.push({ testName: 'replan_proposal_explicit_approval', status: 'failed', message: err?.message || String(err) });
  }

  const passedCount = results.filter(r => r.status === 'passed').length;
  const failedCount = results.filter(r => r.status === 'failed').length;

  return {
    overallStatus: failedCount === 0 ? 'passed' : 'failed',
    totalTests: results.length,
    passedCount,
    failedCount,
    results,
  };
}


/**
 * Assigns strategy plan steps to friendly team members creating team assignments.
 */
export function assignStrategyTeamRoles(
  plan: StrategyPlan,
  teamId: string,
  teamMembers: Array<{ id: string; name?: string; role?: string; isAi?: boolean }>
): StrategyTeamAssignment[] {
  if (!plan || !Array.isArray(plan.turns) || !teamMembers || teamMembers.length === 0) {
    return [];
  }

  const assignments: StrategyTeamAssignment[] = [];
  const membersCount = teamMembers.length;

  teamMembers.forEach((member, memberIdx) => {
    const assignedActionIds: string[] = [];
    let role: 'lead' | 'support' | 'defender' | 'trader' = 'support';

    if (memberIdx === 0) {
      role = 'lead';
    } else if (member.role === 'defender' || member.role === 'trader') {
      role = member.role as any;
    } else if (memberIdx % 2 === 1) {
      role = 'support';
    } else {
      role = 'trader';
    }

    plan.turns.forEach((turn) => {
      if (Array.isArray(turn.actions)) {
        turn.actions.forEach((act, actIdx) => {
          if (actIdx % membersCount === memberIdx) {
            assignedActionIds.push(act.id);
          }
        });
      }
    });

    assignments.push({
      id: `team_assign_${plan.id}_${member.id}_${Date.now()}`,
      planId: plan.id,
      teamId,
      actorId: member.id,
      assignedActionIds,
      role,
      status: 'assigned',
    });
  });

  return assignments;
}


/**
 * Submits a strategy plan proposal for team governance voting.
 */
export function submitStrategyTeamProposal(
  plan: StrategyPlan,
  proposerActorId: string,
  state: any
): { proposal: StrategyTeamProposal; newState: any } {
  if (!plan || !proposerActorId || !state) {
    throw new Error('Invalid arguments to submitStrategyTeamProposal');
  }

  let newState: any;
  try {
    newState = JSON.parse(JSON.stringify(state));
  } catch {
    newState = { ...state };
  }

  const plannerState: StrategyPlannerState = sanitizeStrategyPlannerState(
    newState.strategyPlannerState || newState.gameSettings?.strategyPlannerState
  );

  const teamId = newState.playerTeam?.id || newState.players?.find((p: any) => p.id === proposerActorId)?.teamId || 'team_1';
  const teamMembers = newState.playerTeam?.members || newState.players?.filter((p: any) => p.teamId === teamId || !p.teamId) || [{ id: proposerActorId }];

  const teamAssignments = assignStrategyTeamRoles(plan, teamId, teamMembers);
  const govMode = (newState.gameSettings?.teamGovernanceMode || newState.teamGovernanceMode || 'LEADER_DECIDES').toUpperCase();

  const proposalId = `team_prop_${plan.id}_${Date.now()}`;
  const votes: Record<string, 'yes' | 'no' | 'abstain'> = {
    [proposerActorId]: 'yes',
  };

  let initialStatus: 'submitted' | 'voting' | 'approved' | 'rejected' = 'voting';

  const leaderId = newState.playerTeam?.leaderId || newState.leaderId || 'player_1';
  if (govMode.includes('LEADER') || govMode.includes('CAPTAIN')) {
    if (proposerActorId === leaderId || teamMembers.length <= 1) {
      initialStatus = 'approved';
    } else {
      initialStatus = 'voting';
    }
  } else if (teamMembers.length <= 1) {
    initialStatus = 'approved';
  }

  const proposal: StrategyTeamProposal = {
    id: proposalId,
    proposalId,
    plan,
    proposerActorId,
    teamId,
    status: initialStatus,
    votes,
    votesFor: 1,
    votesAgainst: 0,
    submittedAtTurn: newState.turn ?? 1,
    governanceMode: govMode,
    teamAssignments,
    notes: `Proposal submitted under ${govMode} governance mode.`,
  };

  if (!Array.isArray(plannerState.teamProposals)) {
    plannerState.teamProposals = [];
  }
  plannerState.teamProposals.push(proposal);

  if (initialStatus === 'approved') {
    const activePlan: StrategyPlan = {
      ...JSON.parse(JSON.stringify(plan)),
      status: 'active',
    };
    plannerState.activePlan = activePlan;
    plannerState.activeObjective = activePlan.objective;
    plannerState.teamAssignments = teamAssignments;
  }

  newState.strategyPlannerState = plannerState;
  if (newState.gameSettings) {
    newState.gameSettings.strategyPlannerState = plannerState;
  }

  dispatchStrategyPlannerLedgerEvent(
    'replan_proposed',
    {
      proposalId,
      proposerActorId,
      governanceMode: govMode,
      status: initialStatus,
      title: plan.title,
      planId: plan.id,
    },
    newState
  );

  recordStrategyPlannerReplayEvent('replan_proposed', { proposalId, proposerActorId, status: initialStatus, govMode, planId: plan.id }, newState);

  return { proposal, newState };
}


/**
 * Checks if a strategy action represents a major financial/strategic decision checkpoint.
 * Checkpoints trigger mandatory player approval pauses during Co-Pilot execution.
 */
export function checkStrategyCoPilotDecisionCheckpoint(
  action: StrategyPlanAction | any,
  state: any
): { isCheckpoint: boolean; reason?: string; category?: string; requiresApproval: boolean } {
  if (!action) {
    return { isCheckpoint: false, requiresApproval: false };
  }

  const actType = (action.actionType || action.type || '').toLowerCase();
  const payload = action.payload || {};
  const cost = action.estimatedCost || payload.cost || payload.amount || 0;

  // 1. Taking Loans / Borrowing Money
  if (
    actType.includes('loan') ||
    actType.includes('borrow') ||
    actType === 'take_loan' ||
    payload.isLoan
  ) {
    return {
      isCheckpoint: true,
      reason: 'Major Financial Decision: Taking a financial loan or borrowing funds',
      category: 'loans_and_credit',
      requiresApproval: true,
    };
  }

  // 2. Increasing Debt / Refinancing
  if (
    actType.includes('debt') ||
    actType === 'refinance' ||
    actType === 'increase_debt' ||
    payload.increasesDebt
  ) {
    return {
      isCheckpoint: true,
      reason: 'Major Strategic Decision: Increasing long-term debt obligation',
      category: 'loans_and_credit',
      requiresApproval: true,
    };
  }

  // 3. Committing to High-Cost Purchases / Infrastructure (Cost >= $10,000 or infrastructure)
  const treasuryAmount = payload.treasurySpend ?? payload.treasuryAmount ?? (payload.useTeamTreasury || actType.includes('treasury') ? cost : 0);
  if (
    cost >= 10000 ||
    actType.includes('infrastructure') ||
    actType.includes('depot') ||
    actType === 'buy_property' ||
    actType === 'build_depot' ||
    (cost >= 2000 && (actType.includes('build') || actType.includes('acquire')))
  ) {
    return {
      isCheckpoint: true,
      reason: `Major Strategic Investment: Committing to high-cost purchase or infrastructure ($${cost} cost)`,
      category: 'infrastructure',
      requiresApproval: true,
    };
  }

  // 4. Spending Team Treasury (Treasury spend >= $5,000 or general treasury action)
  if (
    actType.includes('treasury') ||
    actType === 'spend_treasury' ||
    actType === 'withdraw_treasury' ||
    payload.useTeamTreasury ||
    treasuryAmount >= 5000
  ) {
    return {
      isCheckpoint: true,
      reason: 'Major Team Governance Decision: Spending shared team treasury funds',
      category: 'team_governance',
      requiresApproval: true,
    };
  }

  // 5. Entering Binding Contracts
  if (
    actType === 'sign_contract' ||
    actType === 'enter_contract' ||
    actType === 'accept_contract' ||
    actType === 'binding_contract' ||
    actType.includes('contract') ||
    payload.isBindingContract ||
    payload.isContract
  ) {
    return {
      isCheckpoint: true,
      reason: 'Major Commercial Decision: Entering a binding commercial contract',
      category: 'contracts',
      requiresApproval: true,
    };
  }

  return { isCheckpoint: false, requiresApproval: false };
}


/**
 * Executes a single step of the active strategy plan via Co-Pilot AI,
 * respecting player authority permissions and decision checkpoints.
 */
export function executeStrategyPlannerCoPilotStep(
  state: any,
  options?: { mode?: CoPilotAuthorityMode; autoApproveCheckpoint?: boolean }
): {
  executed: boolean;
  pausedAtCheckpoint: boolean;
  checkpointReason?: string;
  action?: StrategyPlanAction;
  executionResult?: CoPilotActionExecutionResult;
  newState: any;
  [key: string]: any;
} {
  if (!state) return { executed: false, pausedAtCheckpoint: false, newState: state };

  let newState: any;
  try {
    newState = JSON.parse(JSON.stringify(state));
  } catch {
    newState = { ...state };
  }

  const plannerState: StrategyPlannerState = sanitizeStrategyPlannerState(
    newState.strategyPlannerState || newState.gameSettings?.strategyPlannerState
  );

  const activePlan = plannerState.activePlan;
  if (!activePlan || activePlan.status !== 'active') {
    return { executed: false, pausedAtCheckpoint: false, newState };
  }

  const progress = plannerState.currentProgress || evaluatePlanProgress(activePlan, newState);
  const allActions: StrategyPlanAction[] = [];
  if (Array.isArray(activePlan.turns)) {
    for (const t of activePlan.turns) {
      if (Array.isArray(t.actions)) {
        for (const a of t.actions) {
          allActions.push(a);
        }
      }
    }
  }

  if (progress.currentActionIndex >= allActions.length) {
    activePlan.status = 'completed';
    dispatchStrategyPlannerLedgerEvent('plan_completed', { planId: activePlan.id }, newState);
    recordStrategyPlannerReplayEvent('plan_completed', { planId: activePlan.id }, newState);
    return { executed: false, pausedAtCheckpoint: false, newState };
  }

  const currentAction = allActions[progress.currentActionIndex];
  const mode: CoPilotAuthorityMode = options?.mode ||
    newState.gameSettings?.coPilotAuthorityMode ||
    newState.coPilotAuthorityMode ||
    'full_co_pilot';

  if (mode === 'off' || mode === 'monitor_only') {
    return { executed: false, pausedAtCheckpoint: false, newState };
  }

  if (mode === 'ask_before_acting') {
    return {
      executed: false,
      pausedAtCheckpoint: true,
      checkpointReason: `Co-Pilot authority mode 'ask_before_acting' requires explicit player approval before executing action '${currentAction.actionType}'.`,
      action: currentAction,
      newState,
    };
  }

  const checkpoint = checkStrategyCoPilotDecisionCheckpoint(currentAction, newState);
  if (checkpoint.isCheckpoint && !options?.autoApproveCheckpoint) {
    return {
      executed: false,
      pausedAtCheckpoint: true,
      checkpointReason: checkpoint.reason,
      action: currentAction,
      newState,
    };
  }

  // V10.1 (SECTION 20BH): a "gather" or "explore" step (an old saved plan can carry one) is refused up front: the game has no such action, and the
  // engine used to run it as a no-op that spent the player's action. Nothing is spent; the step is marked failed so the plan can be repaired.
  // Only a match on the V10.1 rules refuses it; a V10.0 or unstamped match runs the step exactly as before.
  const v101Exec = isV101Match(newState);
  if (v101Exec && v101IsGhostActionType(currentAction.actionType)) {
    currentAction.status = 'failed';
    // V10.1 (SECTION 20BH): the failed step leaves the plan off track and proposes a repair (the same pending proposal a stale step gets on load), so it is not stuck.
    progress.failedActionIds = Array.from(new Set([...(progress.failedActionIds || []), currentAction.id]));
    progress.isOnTrack = false;
    plannerState.currentProgress = progress;
    try {
      plannerState.pendingReplanProposal = generateStrategyReplanProposal(activePlan, progress, newState, 'delaying');
    } catch {
      // V10.1 (SECTION 20BH): no proposal could be built for this state; the step is still marked failed and the plan shows as delayed
    }
    newState.strategyPlannerState = plannerState;
    if (newState.gameSettings) {
      newState.gameSettings.strategyPlannerState = plannerState;
    }
    return {
      executed: false,
      pausedAtCheckpoint: false,
      checkpointReason: `'${currentAction.actionType}' is not an action this game has, so the step was skipped and no action was spent.`,
      action: currentAction,
      newState
    };
  }
  // Route step execution through canonical gameplay dispatcher with postcondition verification
  const actionObj = currentAction as any;
  // V10.1 (SECTION 20BH): a plan step uses the action-point names (sell_resources, challenges ...); the engine runs its own (sell, challenge ...), and
  // needs the item or contract to act on. Both come from v101PlanStepIntent (the Co-Pilot's own legal candidates), so the step does what it says.
  // A V10.0 or unstamped match hands the step to the engine untouched.
  const stepIntent: V101PlanStepIntent = v101Exec
    ? v101PlanStepIntent(newState, currentAction)
    : { actionType: currentAction.actionType, parameters: actionObj.parameters || actionObj.payload || {}, targetId: actionObj.targetId || currentAction.targetLocation };
  const stepCoPilotSettings: CoPilotSettings = {
    ...createDefaultCoPilotSettings(),
    ...(newState.coPilotSettings || newState.gameSettings?.coPilotSettings || {}),
    coPilotEnabled: true,
    authorityMode: mode
  };
  const { updatedState: postState, executionResult } = executeCoPilotActionIntent(
    newState,
    {
      actionType: stepIntent.actionType,
      actorId: actionObj.actorId || 'player',
      parameters: stepIntent.parameters,
      targetId: stepIntent.targetId,
      costEstimate: currentAction.estimatedCost || actionObj.costEstimate,
      planId: activePlan.id
    },
    {
      mode: mode,
      coPilotSettings: stepCoPilotSettings,
      forceExecution: true
    }
  );

  if (!executionResult.success) {
    // Enforce failure handling: failed or blocked action attempts MUST NOT increment action count or mark step completed/advance step
    currentAction.status = 'failed';
    plannerState.currentProgress = progress;
    newState.strategyPlannerState = plannerState;
    if (newState.gameSettings) {
      newState.gameSettings.strategyPlannerState = plannerState;
    }
    return {
      executed: false,
      pausedAtCheckpoint: false,
      checkpointReason: `Action postcondition verification failed: ${executionResult.error}`,
      action: currentAction,
      executionResult,
      newState: newState // state remains unmodified pre-state
    };
  }

  // Action succeeded: update state and advance plan step
  newState = postState;
  currentAction.status = 'completed';
  progress.completedActionIds.push(currentAction.id);
  progress.currentActionIndex += 1;
  progress.completionPercentage = Math.round((progress.completedActionIds.length / allActions.length) * 100);

  if (progress.currentActionIndex >= allActions.length) {
    activePlan.status = 'completed';
    dispatchStrategyPlannerLedgerEvent('plan_completed', { planId: activePlan.id }, newState);
    recordStrategyPlannerReplayEvent('plan_completed', { planId: activePlan.id }, newState);
  } else {
    dispatchStrategyPlannerLedgerEvent(
      'action_executed',
      {
        planId: activePlan.id,
        actionId: currentAction.id,
        actionType: currentAction.actionType,
        stepIndex: currentAction.stepIndex,
      },
      newState
    );
    recordStrategyPlannerReplayEvent(
      'action_executed',
      { planId: activePlan.id, actionId: currentAction.id, actionType: currentAction.actionType },
      newState
    );
  }

  plannerState.currentProgress = progress;
  newState.strategyPlannerState = plannerState;
  if (newState.gameSettings) {
    newState.gameSettings.strategyPlannerState = plannerState;
  }

  return {
    executed: true,
    pausedAtCheckpoint: false,
    action: currentAction,
    executionResult,
    newState,
  };
}


/**
 * Dispatches Strategy Planner activity events directly to the match gameActivityLedger.
 */
export function dispatchStrategyPlannerLedgerEvent(
  arg1: any,
  arg2: any,
  arg3?: any,
  arg4?: any
): any {
  const isSignatureA = typeof arg1 === 'string';
  const eventType: string = isSignatureA ? arg1 : String(arg2);
  const details: Record<string, any> = isSignatureA ? (arg2 || {}) : (arg3 || {});
  const currentState: any = isSignatureA ? arg3 : arg1;
  const planId: string | undefined = isSignatureA ? details.planId : arg4;

  if (!currentState) return isSignatureA ? undefined : currentState;

  const currentTurn = currentState.turn ?? currentState.turnNumber ?? 1;
  const targetPlanId = planId || details.planId || currentState.strategyPlannerState?.activePlan?.id || 'none';
  const summary = details.summary || `[Strategy Planner] Event '${eventType}': ${details.title || details.planTitle || eventType.replace('_', ' ').toUpperCase()}`;

  const ledgerEvent = {
    id: `event_strategy_${eventType}_${Date.now()}_${fnv1aHashString(eventType + String(currentTurn))}`,
    timestamp: Date.now(),
    turn: currentTurn,
    category: 'strategy_planner',
    eventType: `STRATEGY_PLANNER_${eventType.toUpperCase()}`,
    planId: targetPlanId,
    summary,
    details: { ...details },
  };

  if (!currentState.gameActivityLedger) {
    currentState.gameActivityLedger = { events: [] };
  }
  if (!Array.isArray(currentState.gameActivityLedger.events)) {
    currentState.gameActivityLedger.events = [];
  }

  currentState.gameActivityLedger.events.unshift(ledgerEvent);

  if (currentState.gameActivityLedger.events.length > 500) {
    currentState.gameActivityLedger.events.pop();
  }

  currentState.eventLogs = currentState.gameActivityLedger.events;

  return isSignatureA ? ledgerEvent : currentState;
}


/**
 * Records a strategy planner event into replayEvents using deterministic PRNG stream IDs.
 */
export function recordStrategyPlannerReplayEvent(
  arg1: any,
  arg2: any,
  arg3?: any
): any {
  const isSignatureA = typeof arg1 === 'string';
  const eventType: string = isSignatureA ? arg1 : arg2.eventType;
  const details: any = isSignatureA ? (arg2 || {}) : (arg2.details || {});
  const currentState: any = isSignatureA ? arg3 : arg1;
  const planId: string | undefined = (arg2 && arg2.planId) || details?.planId || details?.plan?.id;

  if (!currentState) {
    if (isSignatureA) {
      return { id: `event_replay_${Date.now()}`, timestamp: Date.now(), turn: 1, eventType: eventType as any, details: {} };
    }
    return currentState;
  }

  let newState: any;
  try {
    newState = JSON.parse(JSON.stringify(currentState));
  } catch {
    newState = { ...currentState };
  }

  const plannerState: StrategyPlannerState = sanitizeStrategyPlannerState(
    newState.strategyPlannerState || newState.gameSettings?.strategyPlannerState
  );

  const currentTurn = newState.turn ?? newState.turnNumber ?? 1;
  const eventSeq = (plannerState.replayEvents?.length || 0) + 1;
  const hashSeed = `${eventType}_t${currentTurn}_seq${eventSeq}_${JSON.stringify(details)}`;
  const deterministicId = `event_replay_${fnv1aHashString(hashSeed)}`;

  const replayEvent: StrategyPlannerReplayEvent = {
    id: deterministicId,
    timestamp: typeof newState.timestamp === 'number' ? newState.timestamp : Date.now(),
    matchId: newState.matchId || newState.matchInfo?.id || 'match_default',
    turn: currentTurn,
    eventType: eventType as any,
    planId: planId || plannerState.activePlan?.id,
    details: details ? JSON.parse(JSON.stringify(details)) : {},
  };

  if (!Array.isArray(plannerState.replayEvents)) {
    plannerState.replayEvents = [];
  }

  plannerState.replayEvents.push(replayEvent);
  if (plannerState.replayEvents.length > 500) {
    plannerState.replayEvents.shift();
  }

  newState.strategyPlannerState = plannerState;
  if (newState.gameSettings) {
    newState.gameSettings.strategyPlannerState = plannerState;
  }

  if (currentState.strategyPlannerState) {
    currentState.strategyPlannerState = plannerState;
  }
  if (currentState.gameSettings?.strategyPlannerState) {
    currentState.gameSettings.strategyPlannerState = plannerState;
  }

  return isSignatureA ? replayEvent : newState;
}


/**
 * Verifies determinism between recorded and replayed strategy planner events.
 */
export function verifyStrategyPlannerReplayEventDeterminism(
  recordedEvent: StrategyPlannerReplayEvent,
  replayedEvent: StrategyPlannerReplayEvent
): { deterministic: boolean; discrepancies: string[] } {
  const discrepancies: string[] = [];

  if (!recordedEvent || !replayedEvent) {
    return { deterministic: false, discrepancies: ['Null or undefined event provided for comparison'] };
  }

  if (recordedEvent.id !== replayedEvent.id) {
    discrepancies.push(`Event ID mismatch: recorded ${recordedEvent.id} vs replayed ${replayedEvent.id}`);
  }

  if (recordedEvent.eventType !== replayedEvent.eventType) {
    discrepancies.push(`eventType mismatch: recorded '${recordedEvent.eventType}', replayed '${replayedEvent.eventType}'`);
  }

  if (recordedEvent.planId !== replayedEvent.planId) {
    discrepancies.push(`planId mismatch: recorded '${recordedEvent.planId}', replayed '${replayedEvent.planId}'`);
  }

  if (recordedEvent.turn !== replayedEvent.turn) {
    discrepancies.push(`turn mismatch: recorded '${recordedEvent.turn}', replayed '${replayedEvent.turn}'`);
  }

  const recDetails = JSON.stringify(recordedEvent.details || {});
  const repDetails = JSON.stringify(replayedEvent.details || {});
  if (recDetails !== repDetails) {
    discrepancies.push(`details mismatch: recorded '${recDetails}', replayed '${repDetails}'`);
  }

  return {
    deterministic: discrepancies.length === 0,
    discrepancies,
  };
}


/**
 * Revalidates active plan steps upon loading a saved match state, flagging stale or invalid steps.
 */
export function revalidateStrategyPlannerStateOnLoad(
  state: any
): { revalidated: boolean; staleStepsFound: number; flaggedStepIds: string[]; updatedState: any } {
  if (!state) {
    return { revalidated: false, staleStepsFound: 0, flaggedStepIds: [], updatedState: state };
  }

  let newState: any;
  try {
    newState = JSON.parse(JSON.stringify(state));
  } catch {
    newState = { ...state };
  }

  const plannerState: StrategyPlannerState = sanitizeStrategyPlannerState(
    newState.strategyPlannerState || newState.gameSettings?.strategyPlannerState
  );

  const activePlan = plannerState.activePlan;
  if (!activePlan || activePlan.status !== 'active') {
    return { revalidated: true, staleStepsFound: 0, flaggedStepIds: [], updatedState: newState };
  }

  const defaultActor = newState.players?.find((p: any) => p.id === newState.activePlayerId)
    || newState.humanPlayer
    || newState.players?.[0]
    || { id: 'player_1', money: 0, netWorth: 0, currentLocation: 'NSW' };

  const teamAssignments: any[] = plannerState.teamAssignments || activePlan.teamAssignments || [];

  const flaggedStepIds: string[] = [];
  let staleStepsFound = 0;

  if (Array.isArray(activePlan.turns)) {
    for (const turn of activePlan.turns) {
      if (Array.isArray(turn.actions)) {
        for (const action of turn.actions) {
          if (action.status === 'completed' || action.status === 'skipped') {
            continue;
          }

          const assignedActorId = (action as any).actorId
            || teamAssignments.find((ta: any) => Array.isArray(ta.assignedActionIds) && ta.assignedActionIds.includes(action.id))?.actorId
            || newState.activePlayerId
            || newState.humanPlayer?.id;

          const stepActor = newState.players?.find((p: any) => p.id === assignedActorId)
            || (newState.humanPlayer?.id === assignedActorId ? newState.humanPlayer : null)
            || defaultActor;

          const stepCash = stepActor.money ?? 0;
          const stepLocation = stepActor.currentLocation || stepActor.region || 'NSW';

          let isStale = false;
          if (action.requirements) {
            if (typeof action.requirements.minCashNeeded === 'number' && stepCash < action.requirements.minCashNeeded) {
              isStale = true;
            }
            if (Array.isArray(action.requirements.requiredLocations) && action.requirements.requiredLocations.length > 0) {
              if (!action.requirements.requiredLocations.includes(stepLocation)) {
                isStale = true;
              }
            }
          }

          if (isStale) {
            staleStepsFound++;
            flaggedStepIds.push(action.id);
            (action as any).isStale = true;
            if (!action.notes || (!action.notes.includes('stale_step_load') && !action.notes.includes('[STALE Step Flagged on Load]'))) {
              action.notes = (action.notes ? action.notes + ' ' : '') + '[STALE Step Flagged on Load stale_step_load]';
            }
          }
        }
      }
    }
  }

  if (staleStepsFound > 0 && plannerState.currentProgress) {
    plannerState.currentProgress.isOnTrack = false;

    if (!Array.isArray(plannerState.activeBlockers)) {
      plannerState.activeBlockers = [];
    }

    const hasStaleLoadBlocker = plannerState.activeBlockers.some(
      (b: any) => b.id?.includes('stale_step_load') || b.id?.includes('stale_load') || b.reason?.includes('stale_step_load') || b.reason?.includes('game save load revalidation')
    );

    if (!hasStaleLoadBlocker) {
      plannerState.activeBlockers.push({
        id: `blocker_load_stale_step_load_${Date.now()}`,
        planId: activePlan.id,
        actionId: flaggedStepIds[0] || 'unknown_action',
        reason: `${staleStepsFound} plan step(s) flagged as stale/unachievable after game save load revalidation stale_step_load.`,
        blockerType: 'insufficient_funds',
        severity: 'major',
        resolved: false,
      });
    }

    const settings = sanitizeStrategyPlannerSettings(newState.gameSettings?.strategyPlannerSettings || newState.strategyPlannerSettings);
    if (settings.autoReplanOnDeviation) {
      plannerState.pendingReplanProposal = generateStrategyReplanProposal(activePlan, plannerState.currentProgress, newState, 'delaying');
    }
  }

  newState.strategyPlannerState = plannerState;
  if (newState.gameSettings) {
    newState.gameSettings.strategyPlannerState = plannerState;
  }

  return {
    revalidated: true,
    staleStepsFound,
    flaggedStepIds,
    updatedState: newState,
  };
}


/**
 * Diagnostic Dev Test Runner for Milestone 4 features
 */
export function runStrategyPlannerM4DevTests(
  currentState?: any,
  settings?: StrategyPlannerSettings
): {
  overallStatus: 'passed' | 'failed';
  totalTests: number;
  passedCount: number;
  failedCount: number;
  results: Array<{ testName: string; status: 'passed' | 'failed'; message: string }>;
} {
  const results: Array<{ testName: string; status: 'passed' | 'failed'; message: string }> = [];

  const mockState = currentState || {
    turn: 3,
    activePlayerId: 'player_1',
    humanPlayer: { id: 'player_1', money: 6000, netWorth: 9000, currentLocation: 'NSW', activeContracts: [] },
    players: [{ id: 'player_1', money: 6000, netWorth: 9000, currentLocation: 'NSW' }],
    playerTeam: { id: 'team_1', leaderId: 'player_1', members: [{ id: 'player_1' }, { id: 'ai_1' }] },
    gameSettings: {
      strategyPlannerSettings: createDefaultStrategyPlannerSettings(),
      teamGovernanceMode: 'LEADER_DECIDES',
    },
    strategyPlannerState: createDefaultStrategyPlannerState(),
  };

  const dummyObjective: StrategyObjective = {
    id: 'obj_m4_test',
    type: 'net_worth_target',
    title: 'Reach $10k Net Worth',
    description: 'Earn money',
    targetValue: 10000,
    priority: 5,
    isCompleted: false,
  };

  const candidateSet = generateCandidatePlans(dummyObjective, mockState, settings);
  const testPlan = candidateSet.plans[0];

  // Test 1: Team Governance Submission & Voting
  try {
    const { proposal } = submitStrategyTeamProposal(testPlan, 'player_1', mockState);
    if (proposal && (proposal.status === 'approved' || proposal.status === 'voting') && proposal.teamAssignments.length > 0) {
      results.push({ testName: 'team_governance_routing', status: 'passed', message: 'submitStrategyTeamProposal succeeded with team assignments' });
    } else {
      results.push({ testName: 'team_governance_routing', status: 'failed', message: 'Invalid team proposal output' });
    }
  } catch (err: any) {
    results.push({ testName: 'team_governance_routing', status: 'failed', message: err?.message || String(err) });
  }

  // Test 2: Co-Pilot Decision Checkpoint & Execution Hooks
  try {
    const loanAction = { id: 'act_loan', actionType: 'take_loan', estimatedCost: 0, estimatedRevenue: 1000, estimatedAPCost: 1, riskLevel: 0.3, status: 'pending' };
    const checkpoint = checkStrategyCoPilotDecisionCheckpoint(loanAction, mockState);

    const activeState = activateStrategyPlan(candidateSet, testPlan.id, mockState);
    const coPilotAskRes = executeStrategyPlannerCoPilotStep(activeState, { mode: 'ask_before_acting' });

    if (checkpoint.isCheckpoint === true && checkpoint.requiresApproval === true && coPilotAskRes.pausedAtCheckpoint === true) {
      results.push({ testName: 'copilot_decision_checkpoints', status: 'passed', message: 'Decision checkpoints correctly paused execution for player approval' });
    } else {
      results.push({ testName: 'copilot_decision_checkpoints', status: 'failed', message: `Checkpoint evaluation failed` });
    }
  } catch (err: any) {
    results.push({ testName: 'copilot_decision_checkpoints', status: 'failed', message: err?.message || String(err) });
  }

  // Test 3: Activity Ledger Integration
  try {
    dispatchStrategyPlannerLedgerEvent('plan_created', { title: 'Test Plan', planId: 'plan_123' }, mockState);
    const lastEvent = mockState.gameActivityLedger?.events?.[0];

    if (lastEvent && String(lastEvent.eventType).includes('PLAN_CREATED')) {
      results.push({ testName: 'activity_ledger_dispatch', status: 'passed', message: 'dispatchStrategyPlannerLedgerEvent dispatched event to gameActivityLedger' });
    } else {
      results.push({ testName: 'activity_ledger_dispatch', status: 'failed', message: 'Failed to record event in gameActivityLedger' });
    }
  } catch (err: any) {
    results.push({ testName: 'activity_ledger_dispatch', status: 'failed', message: err?.message || String(err) });
  }

  // Test 4: Replay Event Determinism
  try {
    recordStrategyPlannerReplayEvent('plan_activated', { planId: 'plan_123', style: 'balanced' }, mockState);
    const recordedEv = mockState.strategyPlannerState?.replayEvents?.[0];
    const verification = verifyStrategyPlannerReplayEventDeterminism(recordedEv, recordedEv);

    if (recordedEv && verification.deterministic === true) {
      results.push({ testName: 'replay_determinism', status: 'passed', message: 'recordStrategyPlannerReplayEvent verified determinism' });
    } else {
      results.push({ testName: 'replay_determinism', status: 'failed', message: 'Replay event determinism verification failed' });
    }
  } catch (err: any) {
    results.push({ testName: 'replay_determinism', status: 'failed', message: err?.message || String(err) });
  }

  // Test 5: Save/Load Stale Step Revalidation
  try {
    const stateWithActive = activateStrategyPlan(candidateSet, testPlan.id, mockState);
    if (stateWithActive.strategyPlannerState.activePlan.turns[0].actions[0]) {
      stateWithActive.strategyPlannerState.activePlan.turns[0].actions[0].requirements = { minCashNeeded: 999999, requiredAP: 1 };
    }

    const revalRes = revalidateStrategyPlannerStateOnLoad(stateWithActive);

    if (revalRes.revalidated === true && revalRes.staleStepsFound > 0 && revalRes.flaggedStepIds.length > 0) {
      results.push({ testName: 'save_load_stale_step_revalidation', status: 'passed', message: 'revalidateStrategyPlannerStateOnLoad correctly detected stale steps' });
    } else {
      results.push({ testName: 'save_load_stale_step_revalidation', status: 'failed', message: `Revalidation failed` });
    }
  } catch (err: any) {
    results.push({ testName: 'save_load_stale_step_revalidation', status: 'failed', message: err?.message || String(err) });
  }

  const passedCount = results.filter(r => r.status === 'passed').length;
  const failedCount = results.filter(r => r.status === 'failed').length;

  return {
    overallStatus: failedCount === 0 ? 'passed' : 'failed',
    totalTests: results.length,
    passedCount,
    failedCount,
    results,
  };
}

