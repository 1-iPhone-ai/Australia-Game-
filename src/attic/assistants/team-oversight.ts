// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.
const resolveCheckpointKind = (cp: ReplayCheckpoint): ReplayCheckpointKind => cp.kind || 'day';

const REPLAY_CHECKPOINT_KIND_LABELS: Record<ReplayCheckpointKind, string> = {
  day: 'Day', match_start: 'Match Start', match_end: 'Match End', pre_risky_action: 'Pre-Risky Action',
  lead_change: 'Lead Change', endgame_start: 'Endgame Start', approval: 'Approval', treasury: 'Treasury',
  auditor_incident: 'Auditor Incident',
  turn: 'Turn', major_action: 'Major Action', post_risky_action: 'Post-Risky Action',
  contract: 'Contract', infrastructure: 'Infrastructure', expedition: 'Expedition',
  governance: 'Governance', auto_mode: 'Auto Mode', director: 'Director'
};


const createNewSequenceInterrupt = (): SequenceInterrupt => ({
  id: nextBranchId(globalDeterministicCounters, 'seqint'),
  label: 'New Interrupt',
  enabled: true,
  triggerConditionGroup: null,
  cooldownDays: 3,
  lastTriggeredDay: -1,
  action: 'pause_sequence'
});

const HUMAN_AUTOMATION_TEMPLATE_IDS = Object.keys(HUMAN_AUTOMATION_TEMPLATES);


export const AUTONOMY_LEVEL_HIERARCHY: Record<AutonomyLevel, number> = {
  off: 0,
  observe: 1,
  recommend: 2,
  assist: 3,
  supervised_auto: 4,
  full_auto: 5
};


export type AutoModeInvalidationCategory =
  | 'CASH_LIQUIDITY'
  | 'MARKET_SHIFTS'
  | 'RIVAL_CLAIMS'
  | 'ACTION_FAILURES'
  | 'MANUAL_MOVES';


export interface AutoModePlanValidityResult {
  isValid: boolean;
  triggerCategory?: AutoModeInvalidationCategory;
  reason?: string;
  details?: Record<string, any>;
}


export interface AutoModeReplanTracker {
  replansThisTurn: number;
  lastReplanTimestamp: number;
  lastFingerprint: string;
  turn: number;
}


/**
 * Utility Evaluator: Calculates goal alignment and utility bonus for candidate actions.
 */
export function evaluateAutoModeGoalUtility(
  action: { type: string; category?: string; [key: string]: any },
  primaryGoalId: AutoModePrimaryGoalId = 'balanced_strategy'
): number {
  const goalDef = AUTO_MODE_PRIMARY_GOALS[primaryGoalId as AutoModePrimaryGoalId] || AUTO_MODE_PRIMARY_GOALS.balanced_strategy;
  let bonus = goalDef.utilityBonus || 20;

  if (goalDef.apPriorityOrder && goalDef.apPriorityOrder.length > 0) {
    if (goalDef.apPriorityOrder[0] === action.type) {
      bonus += 15;
    } else if (goalDef.apPriorityOrder.includes(action.type)) {
      bonus += 10;
    }
  }

  if (action.category && goalDef.categoryWeights && goalDef.categoryWeights[action.category]) {
    bonus += Math.round(goalDef.categoryWeights[action.category] * 10);
  }

  return bonus;
}


/**
 * Evaluates active plan validity before step execution across 5 trigger categories.
 */
export function evaluatePlanValidity(
  plan: AutoModePlan,
  gameState: any,
  actorId?: string | number,
  context?: any
): AutoModePlanValidityResult {
  if (!plan || !plan.steps || plan.steps.length === 0) {
    return { isValid: false, triggerCategory: 'ACTION_FAILURES', reason: 'Plan is empty or undefined' };
  }

  const players = gameState?.players || gameState?.actorProfiles || [];
  const actor = (actorId !== undefined && players.length > 0)
    ? (players.find((p: any) => String(p.id) === String(actorId)) || players[0])
    : (players[0] || { cash: 1000, ap: 4 });

  const actorCash = typeof actor.cash === 'number' ? actor.cash : 1000;
  const currentStepIndex = Math.min(plan.steps.length - 1, Math.max(0, plan.currentStepIndex || 0));
  const currentStep = plan.steps[currentStepIndex];

  // Category 1: CASH_LIQUIDITY
  const cashFloor = plan.cashReserveFloor ?? 500;
  if (actorCash < cashFloor) {
    return {
      isValid: false,
      triggerCategory: 'CASH_LIQUIDITY',
      reason: `Liquid cash ($${actorCash}) fell below reserve floor ($${cashFloor})`
    };
  }

  if (currentStep) {
    const stepCashCost = currentStep.estimatedCashCost || currentStep.estimatedCost || 0;
    if (actorCash < stepCashCost) {
      return {
        isValid: false,
        triggerCategory: 'CASH_LIQUIDITY',
        reason: `Insufficient cash ($${actorCash}) for planned step '${currentStep.title}' requiring $${stepCashCost}`
      };
    }
  }

  // Category 2: MARKET_SHIFTS
  if (context?.marketShiftRatio && Math.abs(context.marketShiftRatio) > 0.20) {
    return {
      isValid: false,
      triggerCategory: 'MARKET_SHIFTS',
      reason: `Market prices shifted by ${(context.marketShiftRatio * 100).toFixed(1)}% (>20% threshold)`
    };
  }
  if (context?.marketPricesChanged === true) {
    return {
      isValid: false,
      triggerCategory: 'MARKET_SHIFTS',
      reason: 'Commodity market prices shifted significantly, invalidating step profitability'
    };
  }

  // Category 3: RIVAL_CLAIMS
  if (context?.rivalClaimedTarget === true || (currentStep?.targetId && context?.claimedTargetId === currentStep.targetId)) {
    return {
      isValid: false,
      triggerCategory: 'RIVAL_CLAIMS',
      reason: `Target '${currentStep?.targetId || 'resource'}' claimed by rival player`
    };
  }

  // Category 4: ACTION_FAILURES
  if (currentStep?.status === 'failed' || context?.actionFailed === true) {
    return {
      isValid: false,
      triggerCategory: 'ACTION_FAILURES',
      reason: `Plan step '${currentStep?.title || 'action'}' failed execution validation: ${context?.actionError || 'execution error'}`
    };
  }

  // Category 5: MANUAL_MOVES
  if (context?.manualMoveExecuted === true || context?.playerManualAction === true) {
    return {
      isValid: false,
      triggerCategory: 'MANUAL_MOVES',
      reason: 'Human player executed manual move mid-turn, altering state'
    };
  }

  return { isValid: true };
}


/**
 * Dynamic Replanning Engine with 4-Layer Infinite Loop Guard.
 */
export function replanAutoModePlan(
  plan: AutoModePlan,
  gameState: any,
  actorId?: string | number,
  options?: {
    context?: any;
    tracker?: AutoModeReplanTracker;
    forcedGoal?: AutoModePrimaryGoalId;
  }
): {
  plan: AutoModePlan;
  tracker: AutoModeReplanTracker;
  replanned: boolean;
  reason?: string;
} {
  const currentTurn = gameState?.currentTurn ?? gameState?.turn ?? 1;

  const tracker: AutoModeReplanTracker = options?.tracker || {
    replansThisTurn: 0,
    lastReplanTimestamp: 0,
    lastFingerprint: '',
    turn: currentTurn
  };

  if (tracker.turn !== currentTurn) {
    tracker.replansThisTurn = 0;
    tracker.turn = currentTurn;
  }

  // Layer 1: Turn Replan Counter (maxReplansPerTurn = 3)
  if (tracker.replansThisTurn >= 3) {
    const safeHoldPlan: AutoModePlan = {
      ...plan,
      status: 'failed',
      invalidatedReason: 'Max replans per turn reached (3) — falling back to safe hold'
    };
    return {
      plan: safeHoldPlan,
      tracker,
      replanned: false,
      reason: 'Max replans per turn reached (3)'
    };
  }

  // Layer 2: Replan Cooldown (500ms timestamp guard)
  const now = Date.now();
  if (tracker.lastReplanTimestamp > 0 && (now - tracker.lastReplanTimestamp) < 500) {
    const cooldownPlan: AutoModePlan = {
      ...plan,
      status: 'replanning',
      invalidatedReason: 'Replan cooldown active (500ms)'
    };
    return {
      plan: cooldownPlan,
      tracker,
      replanned: false,
      reason: 'Replan cooldown active'
    };
  }

  // Layer 3: State Fingerprinting
  const players = gameState?.players || gameState?.actorProfiles || [];
  const actor = (actorId !== undefined && players.length > 0)
    ? (players.find((p: any) => String(p.id) === String(actorId)) || players[0])
    : (players[0] || { cash: 1000, ap: 4 });
  const actorCash = actor?.cash ?? 1000;
  const actorAp = actor?.ap ?? actor?.actionPoints ?? 4;
  const stateFingerprint = `${currentTurn}:${actorCash}:${actorAp}:${plan?.primaryGoal || 'balanced_strategy'}:${plan?.planId || 'p0'}`;

  if (tracker.lastFingerprint === stateFingerprint && tracker.replansThisTurn > 0) {
    const fingerprintLoopPlan: AutoModePlan = {
      ...plan,
      status: 'failed',
      invalidatedReason: 'State fingerprint loop detected — falling back to safe hold'
    };
    return {
      plan: fingerprintLoopPlan,
      tracker,
      replanned: false,
      reason: 'State fingerprint loop detected'
    };
  }

  // Layer 4: Fallback Hierarchy to Safe Hold
  tracker.replansThisTurn += 1;
  tracker.lastReplanTimestamp = now;
  tracker.lastFingerprint = stateFingerprint;

  try {
    const newPlan = generateAutoModePlan(gameState, actorId, {
      primaryGoal: options?.forcedGoal || plan?.primaryGoal || 'balanced_strategy',
      cashReserveFloor: plan?.cashReserveFloor
    });

    if (newPlan && newPlan.steps && newPlan.steps.length > 0) {
      return {
        plan: newPlan,
        tracker,
        replanned: true
      };
    }
  } catch (err: any) {
    // fall through to safe hold
  }

  const fallbackSafeHoldPlan: AutoModePlan = {
    planId: `plan_safe_hold_${Date.now()}`,
    primaryGoal: plan?.primaryGoal || 'balanced_strategy',
    goalLabel: 'Safe Hold',
    generatedTurn: currentTurn,
    horizonTurns: 1,
    status: 'failed',
    steps: [{
      stepId: 'safe_hold_step_1',
      sequenceOrder: 1,
      title: 'Safe Hold / End Turn',
      category: 'defense',
      actionType: 'end_turn',
      status: 'pending',
      apCost: 0,
      estimatedCost: 0,
      estimatedCashCost: 0,
      targetTurnOffset: 0,
      expectedImpact: 'Safe state hold due to replanning failure',
      outcomeMetrics: { expectedNetWorthChange: 0, expectedApRemaining: 0, expectedCashRemaining: actorCash }
    }],
    currentStepIndex: 0,
    totalSteps: 1,
    totalApCost: 0,
    totalCashCost: 0,
    estimatedNetWorthDelta: 0,
    cashReserveFloor: plan?.cashReserveFloor || 500,
    rationale: 'Replanning failed — fallback safe hold activated.',
    confidenceScore: 50,
    invalidatedReason: 'Replanning failed to construct legal plan'
  };

  return {
    plan: fallbackSafeHoldPlan,
    tracker,
    replanned: false,
    reason: 'Safe hold fallback activated'
  };
}


export function applyAutonomyLevelToSettings(
  level: AutonomyLevel,
  currentSettings: GameSettingsState,
  currentProfile?: SmartSettingsProfile
): { updatedSettings: GameSettingsState; updatedProfile: SmartSettingsProfile } {
  const { permissionMode, automation, autoModeEnabled } = mapAutonomyLevelToPermission(level);

  const updatedAutoModeSettings: AutoModeGlobalSettings = {
    ...(currentSettings.autoModeSettings || createDefaultAutoModeGlobalSettings()),
    autoModeEnabled,
    enabled: autoModeEnabled,
    permissionMode,
    permission: permissionMode
  };

  const updatedSettings: GameSettingsState = {
    ...currentSettings,
    autoModeSettings: updatedAutoModeSettings
  };

  const baseProfile = currentProfile || currentSettings.smartSettingsProfile || createDefaultSmartSettingsProfile();
  const updatedProfile: SmartSettingsProfile = {
    ...baseProfile,
    automation,
    autoModeEnabled,
    autoModePermissionMode: permissionMode
  };

  return { updatedSettings, updatedProfile };
}


export type AutoBalanceState = Exclude<AutoModePerformanceState, 'struggling'> | 'critical_behind';


export type AutoModeAdjustmentStatus =
  | 'proposed'
  | 'awaiting_approval'
  | 'active'
  | 'completed'
  | 'reversed'
  | 'expired'
  | 'rejected'
  | 'failed';


export type AutoModeAdjustment = {
  id: string;
  actorId?: string | number;
  teamId?: string;
  category: string;
  packageId?: string;
  reason: string;
  previousValues: Record<string, unknown>;
  newValues: Record<string, unknown>;
  strength: number;
  confidence: number;
  createdTurn: number;
  evaluationTurn: number;
  expiresTurn?: number;
  reversible: boolean;
  approved: boolean;
  approvalRequired: boolean;
  expectedImpact: string;
  actualImpact?: string;
  status: AutoModeAdjustmentStatus;
};


export function isAutoModeOpponentActor(actorId: string | number, actor?: ActorState | ExtendedActorState | null): boolean {
  const id = String(actorId);
  const teamId = String(actor?.teamId || '');
  return id === 'ai' || id === 'enemy_ai_2' || id === '1' || teamId === 'team_opponent' || teamId.includes('opponent') || teamId.includes('enemy');
}


export function getActorAutoModeOverlay(
  gameState: GameState | ExtendedGameState | null | undefined,
  actorId: string | number,
  actor?: ActorState | ExtendedActorState | null
): AutoModeActorOverlay {
  const gs = gameState as ExtendedGameState | undefined;
  const id = String(actorId);
  const fromRuntime = gs?.autoModeRuntime?.actorOverlays?.[id];
  const fromActor = (actor as { autoModeOverlay?: AutoModeActorOverlay } | undefined)?.autoModeOverlay
    || (gs ? (getActorById(gs, id) as { autoModeOverlay?: AutoModeActorOverlay } | null)?.autoModeOverlay : undefined);
  return { ...(fromRuntime || {}), ...(fromActor || {}) };
}

