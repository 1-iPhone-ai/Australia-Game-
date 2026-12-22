// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.

/**
 * Requirement R4c: Converts detected rescue triggers into live recovery action execution
 * strictly routed through executeCoPilotActionIntent.
 */
export function executeCoPilotEmergencyRescueAction(
  gameStateOrContext: CoPilotRuntimeContext | any,
  options?: {
    actorId?: string;
    coPilotSettings?: CoPilotSettings;
    takeoverSession?: CoPilotTakeoverSession | null;
    dispatchGameState?: (action: GameStateAction) => void;
    dispatchPlayer?: (action: PlayerAction) => void;
  }
): {
  updatedState: any;
  updatedPlayer?: any;
  rescueExecuted: boolean;
  triggers: CoPilotRescueTriggerEvent[];
  executionResult?: CoPilotActionExecutionResult;
} {
  const isContext = gameStateOrContext && typeof gameStateOrContext === 'object' && 'gameState' in gameStateOrContext && 'player' in gameStateOrContext;
  const context: CoPilotRuntimeContext | null = isContext ? (gameStateOrContext as CoPilotRuntimeContext) : null;
  const gameState = context ? context.gameState : gameStateOrContext;
  const playerObj = context ? context.player : gameState?.player;

  const actorId = options?.actorId || playerObj?.id || 'player';
  const condition = evaluateHumanStrategicCondition(gameState, actorId);
  const problems = detectCoPilotProblems(gameState, condition);
  const intent = evaluateCoPilotIntentContext(gameState, problems);
  const triggers = evaluateCoPilotRescueTriggers(gameState, condition, problems, intent);

  const activeTriggers = triggers.filter(t => !t.isSuppressed);
  if (activeTriggers.length === 0 && !condition.isBankruptcyThreatened && (condition.financialScore ?? 100) >= 20) {
    return { updatedState: gameState, updatedPlayer: playerObj, rescueExecuted: false, triggers };
  }

  const primaryTrigger = activeTriggers[0];
  let actionType = 'take_loan';
  let parameters: Record<string, any> = { amount: 1000, principal: 1000 };
  let costEstimate = 0;

  if (primaryTrigger?.triggerType === 'cash_depleted' || primaryTrigger?.triggerType === 'bankruptcy_imminent' || condition.isBankruptcyThreatened) {
    actionType = 'take_loan';
    parameters = { amount: 1000, principal: 1000 };
    costEstimate = 0;
  } else if ((primaryTrigger?.triggerType as any) === 'negative_net_income') {
    actionType = 'sell';
    parameters = { category: 'inventory' };
    costEstimate = 0;
  } else if ((primaryTrigger?.triggerType as any) === 'unmet_contract_deadline') {
    actionType = 'complete_contract';
    parameters = {};
    costEstimate = 0;
  }

  const session = options?.takeoverSession || gameState?.takeoverSession;
  const runtimeInput = context || { gameState, player: playerObj, gameSettings: options?.coPilotSettings || gameState?.gameSettings };
  const { updatedState, updatedPlayer, executionResult } = executeCoPilotActionIntent(
    runtimeInput,
    {
      actionType,
      actorId,
      parameters,
      costEstimate,
      sessionToken: session?.sessionToken,
      takeoverSession: session
    },
    {
      coPilotSettings: options?.coPilotSettings || gameState?.coPilotSettings || gameState?.gameSettings?.coPilotSettings,
      dispatchGameState: options?.dispatchGameState,
      dispatchPlayer: options?.dispatchPlayer
    }
  );

  return {
    updatedState,
    updatedPlayer,
    rescueExecuted: Boolean(executionResult?.success),
    triggers,
    executionResult
  };
}


/**
 * 1. "Do It" ("Accept Top Move")
 * Executes top recommendation once via canonical executeActionWithPostconditionVerification(...)
 * without enabling persistent takeover.
 */
export function executeCoPilotDoItAction(
  gameState: any,
  recommendation: CoPilotRecommendation | CoPilotActionCandidate,
  options?: { actorId?: string; actionName?: string }
): {
  updatedState: any;
  success: boolean;
  verificationResult: any;
} {
  const actorId = options?.actorId || (recommendation as any).targetActorId || gameState?.humanPlayerId || gameState?.player?.id || "player_1";
  const recObj = ("multiTurnPlanSequence" in recommendation)
    ? (recommendation as CoPilotRecommendation)
    : convertCandidateToRecommendation(recommendation as CoPilotActionCandidate, actorId, gameState?.turnCounter || 1);

  const firstAction = recObj.multiTurnPlanSequence?.[0];
  const actionType = firstAction?.actionType || recObj.type || "copilot_do_it";
  const costEstimate = firstAction?.costEstimate || 0;
  const parameters = firstAction?.parameters || {};
  const rawApCost = typeof (recommendation as any)?.apCost === 'number'
    ? (recommendation as any).apCost
    : (typeof (firstAction as any)?.apCost === 'number'
      ? (firstAction as any).apCost
      : (typeof (recObj as any)?.apCost === 'number'
        ? (recObj as any).apCost
        : getActionPointCost(actionType, gameState?.gameSettings || {})));
  const expectedAPDelta = typeof rawApCost === 'number' ? -rawApCost : -(getActionPointCost(actionType, gameState?.gameSettings || {}) ?? 0);
  const expectedCashDelta = (recommendation as any)?.expectedCashDelta !== undefined
    ? (recommendation as any).expectedCashDelta
    : (firstAction?.expectedCashDelta !== undefined
      ? firstAction.expectedCashDelta
      : (costEstimate ? -costEstimate : undefined));

  const session = gameState?.takeoverSession;
  const { updatedState, executionResult } = executeCoPilotActionIntent(
    gameState,
    {
      actionType,
      actorId,
      parameters,
      targetId: firstAction?.targetId,
      costEstimate,
      expectedCashDelta,
      expectedAPDelta,
      recommendationId: recObj.id,
      sessionToken: session?.sessionToken,
      takeoverSession: session
    }
  );

  return {
    updatedState,
    success: Boolean(executionResult.success),
    verificationResult: {
      success: Boolean(executionResult.success),
      error: executionResult.error,
      failureReason: executionResult.failureReason,
      stateHashBefore: executionResult.stateHashBefore,
      stateHashAfter: executionResult.stateHashAfter,
      preStateHash: executionResult.stateHashBefore,
      postStateHash: executionResult.stateHashAfter,
      verifiedDeltas: executionResult.verifiedDeltas
    }
  };
}

/**
 * 2. "Do It + Continue"
 * Executes top recommendation AND engages persistent takeover (mode: 'continuous', status: 'active_player_turn').
 */
export function executeCoPilotDoItAndContinueAction(
  gameState: any,
  recommendation: CoPilotRecommendation | CoPilotActionCandidate,
  settings?: CoPilotSettings,
  options?: { actorId?: string; objective?: CoPilotRecoveryObjective }
): {
  updatedState: any;
  success: boolean;
  verificationResult: any;
  takeoverSession: CoPilotTakeoverSession;
} {
  const actorId = options?.actorId || (recommendation as any).targetActorId || gameState?.humanPlayerId || gameState?.player?.id || 'player_1';
  const recObj = ('multiTurnPlanSequence' in recommendation)
    ? (recommendation as CoPilotRecommendation)
    : convertCandidateToRecommendation(recommendation as CoPilotActionCandidate, actorId, gameState?.turnCounter || 1);

  const execRes = executeCoPilotDoItAction(gameState, recObj, { actorId });
  const postState = execRes.updatedState;

  const coPilotSettings = settings || gameState?.coPilotSettings || createDefaultCoPilotSettings();
  const dummyObjective: CoPilotRecoveryObjective = options?.objective || {
    id: `obj_continuous_${Date.now()}`,
    actorId,
    type: 'rebuild_team_economy',
    description: 'Co-Pilot manages turn operations continuously until human intervention.',
    priority: 'medium',
    targetMetrics: {},
    maxTurns: 10,
    maxSpendAllowed: 10000,
    allowedActionCategories: ['economy'],
    status: 'active',
    progressPercentage: 0,
    targetTurn: (postState?.turnCounter || 1) + 10,
    createdTurn: postState?.turnCounter || 1
  };

  const takeoverSession = initiateCoPilotTakeover(
    postState,
    recObj,
    dummyObjective,
    'continuous',
    { ...coPilotSettings, coPilotEnabled: true, authorityMode: 'full_co_pilot' }
  );

  postState.takeoverSession = takeoverSession;

  return {
    updatedState: postState,
    success: execRes.success,
    verificationResult: execRes.verificationResult,
    takeoverSession
  };
}


/**
 * 3. "Take Over This Turn"
 * Engages takeover with single-turn limit (player_days: 1 or single_turn: true).
 */
export function executeCoPilotTakeOverThisTurnAction(
  gameState: any,
  recommendation?: CoPilotRecommendation | CoPilotActionCandidate | null,
  settings?: CoPilotSettings,
  options?: { actorId?: string; objective?: CoPilotRecoveryObjective }
): {
  updatedState: any;
  takeoverSession: CoPilotTakeoverSession;
} {
  const actorId = options?.actorId || (recommendation as any)?.targetActorId || gameState?.humanPlayerId || gameState?.player?.id || 'player_1';
  const recObj = recommendation
    ? (('multiTurnPlanSequence' in recommendation) ? (recommendation as CoPilotRecommendation) : convertCandidateToRecommendation(recommendation as CoPilotActionCandidate, actorId, gameState?.turnCounter || 1))
    : {
        id: `rec_turn_${Date.now()}`,
        type: 'tactical_optimization' as const,
        title: 'Single Turn Takeover',
        description: 'Co-Pilot manages current turn operations.',
        confidenceScore: 90,
        reasoningSummary: 'Single turn takeover engaged for current turn.',
        multiTurnPlanSequence: [],
        teachingExplanation: 'Co-Pilot operates for remainder of this turn.',
        targetActorId: actorId,
        generatedTurn: gameState?.turnCounter || 1,
        priorityWeight: 80,
        category: 'economy' as const
      };

  const coPilotSettings = settings || gameState?.coPilotSettings || gameState?.gameSettings?.coPilotSettings || createDefaultCoPilotSettings();
  const dummyObjective: CoPilotRecoveryObjective = options?.objective || {
    id: `obj_single_turn_${Date.now()}`,
    actorId,
    type: 'rebuild_team_economy',
    description: 'Co-Pilot executes remaining actions for current turn only.',
    priority: 'medium',
    targetMetrics: {},
    maxTurns: 1,
    maxSpendAllowed: 5000,
    allowedActionCategories: ['economy'],
    status: 'active',
    progressPercentage: 0,
    targetTurn: (gameState?.turnCounter || 1),
    createdTurn: gameState?.turnCounter || 1
  };

  const takeoverSession = initiateCoPilotTakeover(
    gameState,
    recObj,
    dummyObjective,
    'current_turn',
    { ...coPilotSettings, playerDayLimitCount: 1, limitByPlayerDaysEnabled: true }
  );

  let updatedState = {
    ...gameState,
    takeoverSession
  };

  if (takeoverSession.status === 'active' && recObj.multiTurnPlanSequence?.length) {
    const firstAction = recObj.multiTurnPlanSequence[0];
    const actionType = firstAction.actionType || recObj.type || 'takeover_step';
    const rawApCost = typeof (recObj as any)?.apCost === 'number'
      ? (recObj as any).apCost
      : (typeof (firstAction as any)?.apCost === 'number'
        ? (firstAction as any).apCost
        : getActionPointCost(actionType, updatedState?.gameSettings || {}));
    const expectedAPDelta = typeof rawApCost === 'number' ? -rawApCost : -(getActionPointCost(actionType, updatedState?.gameSettings || {}) ?? 0);
    const expectedCashDelta = (firstAction as any)?.expectedCashDelta !== undefined
      ? (firstAction as any).expectedCashDelta
      : (firstAction.costEstimate ? -firstAction.costEstimate : undefined);
    const { updatedState: postState, executionResult } = executeCoPilotActionIntent(
      updatedState,
      {
        actionType,
        actorId,
        parameters: firstAction.parameters || {},
        targetId: firstAction.targetId,
        costEstimate: firstAction.costEstimate || 0,
        expectedAPDelta,
        expectedCashDelta,
        recommendationId: recObj.id,
        sessionToken: takeoverSession.sessionToken,
        takeoverSession
      }
    );
    if (executionResult.success && postState) {
      updatedState = postState;
    }
  }

  return {
    updatedState,
    takeoverSession: updatedState.takeoverSession || takeoverSession
  };
}


/**
 * 4. "Take Over…"
 * Triggers takeover configuration with continuous default (♾️ Until I Take Control)
 * and optional limit toggles (actions, days, objectives).
 */
export function executeCoPilotTakeOverConfigAction(
  gameState: any,
  recommendation?: CoPilotRecommendation | CoPilotActionCandidate | null,
  customConfig?: {
    scope?: CoPilotTakeoverScope;
    maxTurns?: number;
    maxActions?: number;
    maxSpend?: number;
    limitByActionsEnabled?: boolean;
    limitByPlayerDaysEnabled?: boolean;
    limitByObjectiveEnabled?: boolean;
  },
  settings?: CoPilotSettings,
  options?: { actorId?: string }
): {
  updatedState: any;
  takeoverSession: CoPilotTakeoverSession;
} {
  const actorId = options?.actorId || (recommendation as any)?.targetActorId || 'player';
  const recObj = recommendation
    ? (('multiTurnPlanSequence' in recommendation) ? (recommendation as CoPilotRecommendation) : convertCandidateToRecommendation(recommendation as CoPilotActionCandidate, actorId, gameState?.turnCounter || 1))
    : {
        id: `rec_config_${Date.now()}`,
        type: 'tactical_optimization' as const,
        title: 'Custom Configured Takeover',
        description: 'Co-Pilot manages operations under custom limits.',
        confidenceScore: 85,
        reasoningSummary: 'Custom takeover session initiated.',
        multiTurnPlanSequence: [],
        teachingExplanation: 'Co-Pilot operates within user-specified limits.',
        targetActorId: actorId,
        generatedTurn: gameState?.turnCounter || 1,
        priorityWeight: 85,
        category: 'economy' as const
      };

  const scope: CoPilotTakeoverScope = customConfig?.scope || 'continuous';
  const coPilotSettings = {
    ...(settings || gameState?.coPilotSettings || gameState?.gameSettings?.coPilotSettings || createDefaultCoPilotSettings()),
    limitByActionsEnabled: customConfig?.limitByActionsEnabled ?? (customConfig?.maxActions !== undefined),
    actionLimitCount: customConfig?.maxActions ?? 5,
    limitByPlayerDaysEnabled: customConfig?.limitByPlayerDaysEnabled ?? (customConfig?.maxTurns !== undefined),
    playerDayLimitCount: customConfig?.maxTurns ?? 3
  };

  const dummyObjective: CoPilotRecoveryObjective = {
    id: `obj_config_${Date.now()}`,
    actorId,
    type: 'rebuild_team_economy',
    description: 'Custom takeover limits.',
    priority: 'medium',
    targetMetrics: {},
    maxTurns: customConfig?.maxTurns || 5,
    maxSpendAllowed: customConfig?.maxSpend || 10000,
    allowedActionCategories: ['economy'],
    status: 'active',
    progressPercentage: 0,
    targetTurn: (gameState?.turnCounter || 1) + (customConfig?.maxTurns || 5),
    createdTurn: gameState?.turnCounter || 1
  };

  const takeoverSession = initiateCoPilotTakeover(
    gameState,
    recObj,
    dummyObjective,
    scope,
    coPilotSettings
  );

  let updatedState = {
    ...gameState,
    takeoverSession
  };

  if (takeoverSession.status === 'active' && recObj.multiTurnPlanSequence?.length) {
    const firstAction = recObj.multiTurnPlanSequence[0];
    const actionType = firstAction.actionType || recObj.type || 'takeover_step';
    const { updatedState: postState, executionResult } = executeCoPilotActionIntent(
      updatedState,
      {
        actionType,
        actorId,
        parameters: firstAction.parameters || {},
        targetId: firstAction.targetId,
        costEstimate: firstAction.costEstimate || 0,
        recommendationId: recObj.id,
        sessionToken: takeoverSession.sessionToken,
        takeoverSession
      }
    );
    if (executionResult.success && postState) {
      updatedState = postState;
    }
  }

  return {
    updatedState,
    takeoverSession: updatedState.takeoverSession || takeoverSession
  };
}


export function isCoPilotHumanTurnClaimHeld(session: CoPilotTakeoverSession | null | undefined, state?: any): boolean {
  if (!session?.claimHeld || isCoPilotManuallyStopped(session)) return false;
  if (state) {
    const currentKey = getCoPilotHumanTurnKey(state, session.targetActorId);
    if (session.claimedTurnKey && session.claimedTurnKey !== currentKey) return false;
  }
  return true;
}


export function resolveNextActorInOrder(currentId: string | null | undefined, order: string[]): string {
  const turnOrder = (Array.isArray(order) && order.length > 0) ? order : ['player', 'ai'];
  let idx = turnOrder.indexOf(currentId || 'player');
  if (idx < 0) idx = 0;
  return turnOrder[(idx + 1) % turnOrder.length] || 'player';
}

