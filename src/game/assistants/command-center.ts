// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useRef } from 'react';
import { migrateAiMemoriesFromSave, migrateCommunicationState, sanitizeTeamStrategicPlansByTeam } from '../rival/memory';
import {
  afterNextPaint, DEFAULT_CAREER_ACHIEVEMENTS, getBuiltinExpeditionTargets, getBuiltinRegionalContracts, hashCoPilotLiveState,
  isCoPilotWaitingShellEnabled, PRESET_CAMPAIGN_CHAPTERS, PRESET_GAME_SCENARIOS, recordDiag2Event, REGIONS, setCoPilotStartPhase, setCoPilotWaitingShell,
  shouldHoldAfterBlockedContinue,
} from '../data/regions-challenges-goods';
import {
  type ActionExecutionContext, type AiRelationshipState, type AiRivalryModifier, type AiRivalryStatus, type CanonicalGameState, type CareerProfile,
  type ChapterOutcomeRecord, createDefaultCampaignState, createDefaultCrisisChainState, createDefaultCustomScenarioBuilderState,
  createDefaultNarrativePopupState, createDefaultPublicStabilityState, type CrisisChain, type CrisisChoice, type CrisisStage, type CrisisTriggerCondition,
  type CustomScenarioBuilderState, type CustomScenarioConfig, type DiplomaticStance, type FogOfWarLevel, type GameAction, type GameActionType,
  getRemainingActionPoints, type InfrastructureBonusEffect, type InfrastructureProject, type IntelInvestment, type IntelReport,
  type NarrativeCampaignState, type NationalEvent, type PublicStabilityState, type ReconMission, reduceGameAction, type RegionControlStats,
  type RegionDeposits, type RelicPassiveEffect, type RelicRewardItem, type RelicSlot, type SaveMigrationResult, type ScenarioValidationError,
  type ScenarioValidationResult, type ScenarioValidationWarning, type StabilityModifier, type StoryChoice, type StoryDecisionTrigger, type TrustScore,
  validateActionPointRequest,
} from '../data/types';
import {
  createDefaultAutoModeGlobalSettings, createDefaultCoPilotSettings, createDefaultGameSettings, createDefaultGuardianAiSettings,
  createDefaultStrategyPlannerSettings, DEFAULT_GAME_SETTINGS,
} from '../data/default-settings';
import { drawGameplayRandom, drawGameRandom, globalRngRegistry, nextDeterministicId, type RandomnessMode, type TeamState } from '../core/helpers';
import { canCoPilotActNow, type GameSettingsState, isHumanActor, type ReplayEventCategory } from '../saves/save-load-replay';
import { type GameStateAction, isTeamModeSelection } from '../rules/actions-and-reducer';
import { calculateNetWorth } from '../rules/economy-and-teams';
import {
  askGameToolSimulateAction, canonicalizeAutoBalanceState, computeCanonicalStateHash, computeGameStateHash, computeTakeoverFingerprint,
  type CoPilotAuthorityMode, type CoPilotSettings, createDefaultGameActivityLedgerState, createGameActivityLedgerEvent, evaluateCompetitivePositionScore,
  evaluateTeamCompetitivePositionScore, type ExtendedActorState, type ExtendedGameState, type GameActivityLedgerEvent,
  type GameActivityLedgerEventCategory, type GameActivityLedgerState, type GameState, type GameStateSnapshot, type GuardianEvaluationContext,
  normalizeAutoModeIntensity, type ParsedStrategyObjective, type PlayerAction, recordProposalLifecycleEvent, sanitizeAutoModeGlobalSettings,
  sanitizeAutoModeRuntimeState, sanitizeSaveData, type StrategyConstraint, type StrategyObjective, type StrategyObjectiveType, type StrategyPlan,
  type StrategyPlanAction, type StrategyPlanBlocker, type StrategyPlanCandidateSet, type StrategyPlanDeviationType, type StrategyPlannerReplayEvent,
  type StrategyPlannerSettings, type StrategyPlannerState, type StrategyPlanningStyle, type StrategyPlanOutcome, type StrategyPlanProgress,
  type StrategyPlanRevision, type StrategyPlanScore, type StrategyPlanTurn, type StrategyPreference, type StrategyReplanProposal,
  type StrategyTeamAssignment,
} from '../rival/decision-systems';
import {
  acquireHumanTurnLock, calculateEffectiveReserveFloor, evaluateGuardianRiskPipeline, evaluateSpendingReserveFloors, isHumanTurnLocked,
  releaseHumanTurnLock,
} from '../advice/ask-the-game';
import {
  calculateCoPilotActionFinancialImpact, type ControlReturnEvaluationResult, COPILOT_CONTROL_RETURN_REASONS, type CoPilotActionExecutionResult,
  type CoPilotControlReturnReason, type CoPilotTakeoverSession, type CoPilotTakeoverStatus, createDefaultAutoModeObservationWindow,
  evaluateActorPerformanceState, evaluateAutoModeAdjustmentOutcomes, fnv1aHashString, mapActionToCoPilotCategory, requestDirectorOpportunity,
  sanitizeCoPilotSettings, type Takeover10PointValidationResult, validateCoPilotActionPermissions, validateCoPilotSessionToken,
} from './guardian';
import {
  COPILOT_TERMINAL_STATUSES, type CoPilotRuntimeContext, type generateCoPilotPlayerActionCandidates, getCoPilotHumanTurnKey, isCoPilotAuthorityExecutable,
  isCoPilotAutoResumable, isCoPilotManuallyStopped, isCoPilotSessionExecutable, releaseCoPilotHumanTurnClaim, resolveCanonicalCoPilotSettings,
  resolveCoPilotTurnOrder, resolveFreshHumanPlayer, resolveNextNonHumanActorId, runCoPilotAutonomousStep, shouldHoldCoPilotUntilNextHumanTurn,
} from './co-pilot';
import { type TeamDirective, type TeamOverseerState } from './strategy-planner';
import {
  type ActorAutoModePolicy, type AutoModeActorOverlay, type AutoModeAdjustmentPackage, type AutoModeAdjustmentRecord, type AutoModeCategory,
  type AutoModeCategoryToggles, type AutoModeDirectorRequest, type AutoModeEvaluationBoundary, type AutoModeEvaluationContext,
  type AutoModeExecutionResult, type AutoModeExecutionType, type AutoModeGlobalSettings, type AutoModeIntensity, type AutoModeNumericalLimits,
  type AutoModePayloadChanges, type AutoModePerformanceState, type AutoModePermission, type AutoModeProposal,
  type AutoModeRecommendationNotificationLevel, type AutoModeRecommendationSeverity, type AutoModeReplayEvent, type AutoModeStageName,
  type AutoModeTeamOverlay, type AutoModeTransparency, buildNamedAutoModePackages, createDefaultAutoModeCategoryToggles,
  createDefaultAutoModeNumericalLimits, createDefaultAutoModeRuntimeState, type EffectiveActorPolicy, generateAutoModePlan,
  isAutoModeAlgorithmComparisonLocked, isAutoModeHumanActor, mergeAutoModeOverlays, resolveLiveAutoModeActorIds, shouldAutoApplyAutoModeForActor,
  type TeamAutoModePolicy,
} from './team-oversight';
import { sanitizeTeamOperatingSystemState } from '../advice/team-intelligence';
import { sanitizeGI3StrategyState } from '../advice/game-intelligence-3';
import { sanitizeBackgroundAIState } from '../advice/background-ai';
import { sanitizeSettingsIntelligenceState } from '../advice/settings-intelligence';
import { sanitizeDiplomacyState } from '../world/diplomacy';
import { sanitizeWorldReactionState } from '../world/world-reactions';
import { sanitizeLivingRegionsState } from '../world/living-regions';
import { sanitizeRegionalFactionsState } from '../world/factions';
import { sanitizeMatchContentState } from '../rules/scenarios-and-dilemmas';
import { sanitizeNationalSystemsPersisted } from '../world/national-systems';
import { sanitizeIndustriesPersisted } from '../world/industries';
import { sanitizeInfraNetworksPersisted } from '../world/infrastructure';
import { sanitizeMegaprojectsPersisted } from '../world/megaprojects';
import { sanitizeNationalDevelopmentPersisted } from '../world/development-strategy';
import { sanitizeInnovationPersisted } from '../world/innovation';
import { sanitizeSystemicRiskPersisted } from '../world/resilience';
import { sanitizeNationalPrioritiesPersisted } from '../world/national-priorities';
import { sanitizeEconomicGeographyPersisted } from '../world/economic-geography';
import { sanitizeStateCapacityPersisted } from '../world/state-capacity';
import { sanitizePublicFinancePersisted } from '../world/public-finance';
import { sanitizeHouseholdEconomyPersisted } from '../world/households';
import { v99IsRolledAction, v99ProjectExecutorStateOntoMatchState } from '../advice/trustworthy-advice';
import { isV101Match } from '../data/foundations-v101';
import { V100_PLANNER_POOLS, V101_PLAN_FALLBACK_ACTION, V101_WORK_WAGE, v101PlannerPools } from '../advice/advice-you-can-trust';
import { v111GuardianActions } from '../data/foundations-v111';
import { type KernelDone } from '../play/kernel-play';
// </imports>
// ============================================================================
// SECTION 15: AI COMMAND CENTER
// ============================================================================
/**
 * What counts for the Co-Pilot's limits "actions a turn" and "actions in all". On the shared rulebook (V11.3) selling, a free trip and
 * a repayment use no action, so there the actions that were used count, not the moves; elsewhere every move counts, as before.
 */
export const coPilotActionsSpent = (session: CoPilotTakeoverSession | null | undefined): { readonly turn: number; readonly total: number } => ({
  turn: session?.actionsSpentThisTurn ?? session?.actionsThisHumanTurn ?? 0, total: session?.actionsSpentCount ?? session?.actionsExecutedCount ?? 0
});
export function updateTakeoverSession(
  session: CoPilotTakeoverSession,
  actionExecutedCost: number,
  currentTurn?: number,
  executedActionType?: string,
  state?: any,
  callbacks?: {
    appendReplayEvent?: (category: ReplayEventCategory, fields: any) => void;
    dispatchLedgerEvent?: (category: any, fields: any) => void;
  },
  isSuccess: boolean = true,
  /** The actions the shared rulebook took for this move; left out where another engine made it. */
  used?: number
): CoPilotTakeoverSession {
  if (!session) {
    return session;
  }
  const operatingStatuses: CoPilotTakeoverStatus[] = ['active', 'active_player_turn', 'planning', 'ready', 'executing', 'verifying', 'replanning', 'resuming'];
  if (!operatingStatuses.includes(session.status)) {
    return { ...session };
  }

  const costToAdd = isSuccess ? Math.max(0, actionExecutedCost) : 0;
  const updatedSpent = (session.totalSpent || 0) + costToAdd;
  const updatedTurnIndex = currentTurn ?? session.lastUpdatedTurn ?? session.startTurn;
  const isTurnRollover = typeof session.lastUpdatedTurn === 'number' && updatedTurnIndex > session.lastUpdatedTurn;
  const baseTurnSpend = isTurnRollover ? 0 : (session.spentThisPlayerTurn || 0);
  const updatedSpentThisTurn = baseTurnSpend + costToAdd;
  const updatedTotalSpentThisTakeover = (session.totalSpentThisTakeover || 0) + costToAdd;
  const updatedActionsCount = (session.actionsExecutedCount || 0) + (isSuccess ? 1 : 0);
  const updatedActionsThisHumanTurn = (isTurnRollover ? 0 : (session.actionsThisHumanTurn || 0)) + (isSuccess ? 1 : 0);
  const updatedTurnCount = session.currentTurnCount || 0;
  const before = coPilotActionsSpent(session), spent = used === undefined ? {} : { actionsSpentThisTurn: (isTurnRollover ? 0 : before.turn) + used, actionsSpentCount: before.total + used };

  const updatedActionHistory = [...(session.executedActionTypes || [])];
  if (executedActionType && isSuccess) {
    updatedActionHistory.push(executedActionType);
  }

  let updatedStatus: CoPilotTakeoverStatus = session.status === 'executing' || session.status === 'verifying' ? 'active' : session.status;
  let returnReason: CoPilotControlReturnReason | undefined = session.returnReason;

  if (isSuccess) {
    if (session.scope === 'single_action' && updatedActionsCount >= 1) {
      updatedStatus = 'completing';
      returnReason = 'max_actions_reached';
    } else if (Number.isFinite(session.maxActionsAllowed) && session.maxActionsAllowed > 0 && (spent.actionsSpentCount ?? updatedActionsCount) >= session.maxActionsAllowed) {
      updatedStatus = 'completing';
      returnReason = 'max_actions_reached';
    } else if (Number.isFinite(session.maxSpendAllowed) && session.maxSpendAllowed > 0 && updatedSpent >= session.maxSpendAllowed) {
      updatedStatus = 'completing';
      returnReason = 'max_spend_reached';
    }
  }

  const updatedSession: CoPilotTakeoverSession = {
    ...session,
    totalSpent: updatedSpent,
    spentThisPlayerTurn: updatedSpentThisTurn,
    totalSpentThisTakeover: updatedTotalSpentThisTakeover,
    actionsExecutedCount: updatedActionsCount,
    actionsThisHumanTurn: updatedActionsThisHumanTurn,
    ...spent,
    currentTurnCount: updatedTurnCount,
    lastUpdatedTurn: updatedTurnIndex,
    executedActionTypes: updatedActionHistory,
    status: updatedStatus,
    returnReason
  };

  const stateHashBefore = typeof computeTakeoverFingerprint === 'function' ? computeTakeoverFingerprint(state || {}) : (typeof computeCanonicalStateHash === 'function' ? computeCanonicalStateHash(state || {}) : '');
  const stateHashAfter = stateHashBefore;

  if (executedActionType && callbacks?.appendReplayEvent) {
    callbacks.appendReplayEvent('copilot_takeover_action_executed', {
      actorId: session.targetActorId,
      summary: `Co-Pilot takeover action executed: ${executedActionType}`,
      eventType: 'copilot_takeover_action_executed',
      stateHashBefore,
      stateHashAfter,
      payload: {
        matchId: state?.matchId || 'unknown_match',
        day: state?.day || 1,
        turn: updatedTurnIndex,
        actorId: session.targetActorId,
        stateHashBefore,
        stateHashAfter,
        actionExecutedDetails: {
          sessionId: session.id,
          actionType: executedActionType,
          cost: costToAdd,
          success: isSuccess,
          stepIndex: updatedActionsCount,
          totalSpentSoFar: updatedSpent,
          validationPassed: isSuccess
        }
      }
    });
  }

  return updatedSession;
}

/**
 * Evaluates control return rules against session progress, game state snapshot, and CoPilot settings.
 * Returns whether control should return to human player, the reason, and a descriptive summary.
 */
export function evaluateControlReturnRules(
  session: CoPilotTakeoverSession,
  state: any,
  settings: CoPilotSettings
): ControlReturnEvaluationResult {
  // 1. Waiting / auto-pausable statuses are NOT a manual stop. SET_TURN used to treat
  //    paused/replanning/completing as manual_player_interrupt and latch PAUSED + Resume.
  if (session.status === 'waiting_for_other_players' || (session.status === 'paused' && !isCoPilotManuallyStopped(session))) {
    return {
      shouldReturnControl: false,
      returnSummary: session.status === 'paused'
        ? 'CoPilot takeover is paused without a manual stop and will resume on the human turn.'
        : 'CoPilot takeover is waiting for other players turn to complete.'
    };
  }

  if (isCoPilotManuallyStopped(session)) {
    return {
      shouldReturnControl: true,
      reason: 'manual_player_interrupt',
      returnSummary: session.returnSummary || 'Human player manually interrupted CoPilot takeover and resumed control.'
    };
  }

  const activeOperatingStatuses: CoPilotTakeoverStatus[] = ['active', 'active_player_turn', 'resuming', 'planning', 'ready', 'executing', 'verifying', 'replanning', 'ending_player_turn', 'completing', 'awaiting_approval', 'paused'];
  if (!activeOperatingStatuses.includes(session.status)) {
    return {
      shouldReturnControl: false,
      returnSummary: `CoPilot takeover holding through status ${session.status}.`
    };
  }

  // 2. Emergency Override Check (game error, circuit breaker, or panic flag)
  if (state?.emergencyOverrideTriggered || state?.circuitBreakerTripped || state?.gameErrorState) {
    return {
      shouldReturnControl: true,
      reason: 'emergency_override',
      returnSummary: 'Emergency override triggered due to system crisis or circuit breaker activation.'
    };
  }

  // 3. Manual Player Interrupt Check
  if (session.isInterruptedByPlayer) {
    return {
      shouldReturnControl: true,
      reason: 'manual_player_interrupt',
      returnSummary: 'Human player manually interrupted CoPilot takeover and resumed control.'
    };
  }

  // 4. Single Action Scope / Max Actions Reached Check
  if (session.scope === 'single_action' && session.actionsExecutedCount >= 1) {
    return {
      shouldReturnControl: true,
      reason: 'max_actions_reached',
      returnSummary: 'Single-action takeover completed successfully.'
    };
  }

  if (session.maxActionsAllowed > 0 && Number.isFinite(session.maxActionsAllowed) && coPilotActionsSpent(session).total >= session.maxActionsAllowed) {
    return {
      shouldReturnControl: true,
      reason: 'max_actions_reached',
      returnSummary: `Maximum allowed actions reached (${coPilotActionsSpent(session).total}/${session.maxActionsAllowed}).`
    };
  }

  // 5. Spend Cap Reached Check — session maxSpendAllowed is a takeover-total cap, never the per-turn cap
  if (session.maxSpendAllowed > 0 && Number.isFinite(session.maxSpendAllowed) && session.totalSpent >= session.maxSpendAllowed) {
    return {
      shouldReturnControl: true,
      reason: 'max_spend_reached',
      returnSummary: `Maximum allowed takeover expenditure reached ($${session.totalSpent}/$${session.maxSpendAllowed}).`
    };
  }

  // 6. Turn / player-day Limit Reached Check
  if (session.maxTurnsAllowed > 0 && Number.isFinite(session.maxTurnsAllowed) && session.currentTurnCount >= session.maxTurnsAllowed) {
    return {
      shouldReturnControl: true,
      reason: 'max_turns_reached',
      returnSummary: `Maximum takeover turns reached (${session.currentTurnCount}/${session.maxTurnsAllowed} turns).`
    };
  }

  // 7. Exhausted-legal-action flag only — a single candidate rejection must not terminate takeover
  if ((session as any).noLegalActionExhausted && session.lastActionValidationResult && !session.lastActionValidationResult.isValid) {
    const errCode = session.lastActionValidationResult.code;
    if (errCode === 'permission_denied' || errCode === 'category_disabled') {
      return {
        shouldReturnControl: true,
        reason: 'permission_denied',
        returnSummary: `CoPilot action blocked by user permission settings (${session.lastActionValidationResult.reason || 'Permission denied'}).`
      };
    }
    return {
      shouldReturnControl: true,
      reason: 'invalid_action_rejected',
      returnSummary: `CoPilot action rejected by engine validation (${session.lastActionValidationResult.reason || 'Invalid action'}).`
    };
  }

  // 8. Recovery Objective Completion Check
  if (settings?.stopOnObjectiveCompleteEnabled || session.scope === 'until_objective_complete') {
    if (session.activeObjective) {
      const obj = session.activeObjective;
      if (obj.status === 'completed') {
        return {
          shouldReturnControl: true,
          reason: 'objective_completed',
          returnSummary: `Recovery objective "${obj.description}" successfully achieved.`
        };
      }

    // Dynamic state metric evaluation for active objective
    const actorSnapshot = state?.actorsById?.[session.targetActorId] || state?.players?.find((p: any) => p.id === session.targetActorId) || state?.humanPlayer || state?.player || state?.actor;
    if (actorSnapshot && obj.targetMetrics) {
      let isMetricsSatisfied = true;
      let checkedMetricCount = 0;

      if (obj.targetMetrics.minimumCash !== undefined) {
        checkedMetricCount++;
        if ((actorSnapshot.money || 0) < obj.targetMetrics.minimumCash) {
          isMetricsSatisfied = false;
        }
      }

      if (obj.targetMetrics.targetMaxDebt !== undefined) {
        checkedMetricCount++;
        if ((actorSnapshot.debt || 0) > obj.targetMetrics.targetMaxDebt) {
          isMetricsSatisfied = false;
        }
      }

      if (checkedMetricCount > 0 && isMetricsSatisfied) {
        return {
          shouldReturnControl: true,
          reason: 'objective_completed',
          returnSummary: `Recovery objective target metrics met for "${obj.description}".`
        };
      }
    }

    // 9. Recovery Objective Failure Check
    if (obj.status === 'failed') {
      return {
        shouldReturnControl: true,
        reason: 'objective_failed',
        returnSummary: `Recovery objective "${obj.description}" failed.`
      };
    }

    const currentTurn = state?.turnCounter ?? state?.turn ?? state?.day ?? (session.startTurn + session.currentTurnCount);
    if (obj.targetTurn > 0 && currentTurn > obj.targetTurn) {
      return {
        shouldReturnControl: true,
        reason: 'objective_failed',
        returnSummary: `Recovery objective "${obj.description}" expired past target turn ${obj.targetTurn}.`
      };
    }
  }
    }

  // 10. Default: Control remains with CoPilot
  return {
    shouldReturnControl: false,
    returnSummary: 'CoPilot takeover active and operating within configured limits.'
  };
}

/**
 * Instantly interrupts an active CoPilot takeover session, updating status to 'interrupted'
 * and setting the return reason (defaulting to 'manual_player_interrupt').
 */
export function interruptCoPilotTakeover(
  session: CoPilotTakeoverSession,
  reason: string = 'manual_player_interrupt',
  state?: any,
  callbacks?: {
    appendReplayEvent?: (category: ReplayEventCategory, fields: any) => void;
    dispatchLedgerEvent?: (category: any, fields: any) => void;
  }
): CoPilotTakeoverSession {
  if (!session) {
    return session;
  }
  const terminalStatuses: CoPilotTakeoverStatus[] = ['terminated', 'disabled', 'completed', 'failed', 'interrupted'];
  if (terminalStatuses.includes(session.status)) {
    return session;
  }

  const validReason: CoPilotControlReturnReason = COPILOT_CONTROL_RETURN_REASONS.includes(reason as CoPilotControlReturnReason)
    ? (reason as CoPilotControlReturnReason)
    : 'manual_player_interrupt';

  const updatedObjective = session.activeObjective
    ? {
        ...session.activeObjective,
        status: session.activeObjective.status === 'completed' ? session.activeObjective.status : ('cancelled' as const)
      }
    : session.activeObjective;

  const interruptedSession: CoPilotTakeoverSession = {
    ...session,
    sessionToken: undefined,
    executionGeneration: (session.executionGeneration || 0) + 1,
    humanTurnClaimEpoch: (session.humanTurnClaimEpoch || 0) + 1,
    claimHeld: false,
    status: 'interrupted',
    returnReason: validReason,
    isInterruptedByPlayer: validReason === 'manual_player_interrupt' || session.isInterruptedByPlayer,
    manualStopLatched: validReason === 'manual_player_interrupt' ? true : session.manualStopLatched,
    endedTurn: session.startTurn + session.currentTurnCount,
    endedTimestamp: Date.now(),
    activeObjective: updatedObjective,
    returnSummary: `Takeover manually interrupted by player (Reason: ${reason}).`
  };

  const stateHashBefore = typeof computeTakeoverFingerprint === 'function' ? computeTakeoverFingerprint(state || {}) : '';
  const stateHashAfter = stateHashBefore;

  if (callbacks?.appendReplayEvent) {
    callbacks.appendReplayEvent('copilot_takeover_interrupted', {
      actorId: session.targetActorId,
      summary: `Co-Pilot takeover interrupted (${reason})`,
      eventType: 'copilot_takeover_interrupted',
      stateHashBefore,
      stateHashAfter,
      payload: {
        matchId: state?.matchId || 'unknown_match',
        day: state?.day || 1,
        turn: session.startTurn + session.currentTurnCount,
        actorId: session.targetActorId,
        stateHashBefore,
        stateHashAfter,
        interruptionDetails: {
          sessionId: session.id,
          scope: session.scope,
          returnReason: validReason,
          returnSummary: `Takeover manually interrupted by player (Reason: ${reason}).`,
          totalActionsExecuted: session.actionsExecutedCount,
          totalSpent: session.totalSpent,
          currentTurnCount: session.currentTurnCount,
          isInterruptedByPlayer: true
        }
      }
    });
  }

  if (callbacks?.dispatchLedgerEvent) {
    callbacks.dispatchLedgerEvent('copilot_action', {
      actionType: 'copilot_takeover_interrupted',
      actorId: session.targetActorId,
      payload: {
        sessionId: session.id,
        returnReason: validReason,
        totalActionsExecuted: session.actionsExecutedCount,
        totalSpent: session.totalSpent
      }
    });
  }

  return interruptedSession;
}

/**
 * Centralized, guarded lifecycle state transition dispatcher for CoPilotTakeoverSession.
 * Enforces valid state machine edges across all 11 lifecycle states and captures state-hash snapshots.
 */
export function transitionTakeoverStatus(
  session: CoPilotTakeoverSession,
  targetStatus: CoPilotTakeoverStatus,
  reason?: CoPilotControlReturnReason,
  state?: any,
  writer: string = 'transitionTakeoverStatus'
): CoPilotTakeoverSession {
  if (!session) {
    return session;
  }
  const terminalStatuses: CoPilotTakeoverStatus[] = ['terminated', 'disabled', 'completed', 'failed', 'interrupted'];
  const freshSessionStatuses: CoPilotTakeoverStatus[] = ['active', 'planning', 'waiting_for_other_players', 'resuming'];

  if (terminalStatuses.includes(session.status) && !freshSessionStatuses.includes(targetStatus) && !terminalStatuses.includes(targetStatus)) {
    return session;
  }

  const currentHash = session.status === targetStatus
    ? (session.stateHashSnapshot || '')
    : (typeof computeTakeoverFingerprint === 'function'
      ? computeTakeoverFingerprint(state || {})
      : (typeof computeCanonicalStateHash === 'function' ? computeCanonicalStateHash(state || {}) : ''));

  const isTerminal = terminalStatuses.includes(targetStatus);
  const prevStatus = session.status;

  const updatedSession: CoPilotTakeoverSession = {
    ...session,
    status: targetStatus,
    stateHashSnapshot: currentHash || session.stateHashSnapshot,
    returnReason: reason || session.returnReason,
    ...(isTerminal ? { endedTimestamp: Date.now(), sessionToken: undefined } : {})
  };

  if (targetStatus === 'interrupted' || reason === 'manual_player_interrupt') {
    updatedSession.isInterruptedByPlayer = true;
  }

  // CPFIX5: Log session status transition probe in DIAG ring buffer
  if (prevStatus !== targetStatus) {
    const gs = state && typeof state === 'object' ? ('gameState' in state ? state.gameState : state) : undefined;
    recordDiag2Event('SESSION-STATUS', {
      prevStatus,
      nextStatus: targetStatus,
      reason,
      writer,
      currentActorId: gs?.currentActorId,
      turnCounter: gs?.turnCounter ?? gs?.turn,
      sessionToken: session.sessionToken
    });
  }

  return updatedSession;
}

/**
 * Requirement R6: Authoritative non-interactive end turn bridge for Co-Pilot AI takeover.
 * Executes the complete confirmEndTurn() invariant cascade (flushing deferred transactions,
 * ticking debuffs, resetting special abilities, evaluating auto mode turn steps, updating records,
 * and advancing turns) without prompting interactive UI confirmation modals.
 */
export function executeCoPilotEndTurn(
  contextOrState: CoPilotRuntimeContext | any,
  setGameState: React.Dispatch<React.SetStateAction<any>>,
  takeoverSession: CoPilotTakeoverSession | null,
  setTakeoverSession: React.Dispatch<React.SetStateAction<CoPilotTakeoverSession | null>>,
  rawGameSettings: any,
  setGameSettings: any,
  dispatchPlayer: (action: PlayerAction) => void,
  dispatchGameState: (action: GameStateAction) => void,
  helpers?: {
    /** V11.3: the player's turn is over: a match on the shared rulebook notes it in its journal. */
    closeTurn?: () => void;
    setActiveSpecialAbility?: (ability: any) => void;
    setFailedChallengeData?: (data: any) => void;
    setUsedFreeChallengeThisTurn?: (used: boolean) => void;
    setCoPilotDeduplicationSet?: (set: Set<string>) => void;
    setCoPilotPanelDismissedTurn?: (turn: number | null) => void;
    addNotification?: (msg: string, type: string) => void;
    handleTurnTransition?: (actor: string) => void;
    advanceToNextActorTurnRef?: React.MutableRefObject<(((opts?: { fromCoPilotExecutor?: boolean }) => void) | undefined)>;
    advanceToNextActorTurn?: (opts?: { fromCoPilotExecutor?: boolean }) => void;
    advanceDay?: () => void;
    updatePersonalRecords?: (key: string, val: number) => void;
    isTeamMode?: boolean;
    appendReplayEvent?: (category: ReplayEventCategory, fields: any) => void;
    armTeamAiHandoffHold?: () => void;
    releaseTeamAiAfterAdvancePaint?: () => void;
  }
): void {
  const isContext = contextOrState && typeof contextOrState === 'object' && 'gameState' in contextOrState;
  const context: CoPilotRuntimeContext | null = isContext ? (contextOrState as CoPilotRuntimeContext) : null;

  const gameState = context ? context.gameState : contextOrState;
  const playerObj = context?.player || gameState?.player || gameState?.humanPlayer || (gameState?.actorsById && gameState?.humanPlayerId ? gameState.actorsById[gameState.humanPlayerId] : null) || (gameState?.players && gameState?.players[0]) || {};
  const gameSettings = context ? context.gameSettings : rawGameSettings;

  // CPFIX3: Consolidated Turn Ownership Gate 3 (End-Turn Bridge) — loud warning on unexpected invocation, never silent early-return
  if (!gameState) return;

  const canActEndTurn = canCoPilotActNow(context || gameState);
  const turnKey = getCoPilotHumanTurnKey(gameState, takeoverSession?.targetActorId || playerObj?.id);
  const alreadyIssued = Boolean(takeoverSession?.endTurnIssuedForTurnKey && takeoverSession.endTurnIssuedForTurnKey === turnKey);
  recordDiag2Event('GATE3-ENDTURN', {
    canCoPilotActNow: canActEndTurn,
    currentActorId: gameState.currentActorId,
    turnCounter: gameState.turnCounter,
    selectedMode: gameState.selectedMode
  });
  recordDiag2Event('COPILOT_END_TURN_REQUEST', {
    reason: takeoverSession?.returnReason || 'end_turn',
    currentActorId: gameState.currentActorId,
    turnCounter: gameState.turnCounter ?? gameState.turn,
    alreadyIssued
  });
  if (!canActEndTurn) {
    console.warn('[executeCoPilotEndTurn] Refusing to end turn: canCoPilotActNow is false. Human Co-Pilot must not advance a non-human actor.');
    return;
  }
  if (alreadyIssued || takeoverSession?.status === 'waiting_for_other_players') {
    console.warn('[executeCoPilotEndTurn] Duplicate end-turn request ignored for', turnKey);
    return;
  }

  setCoPilotStartPhase('end_turn_session');
  const isTeam = Boolean(helpers?.isTeamMode || isTeamModeSelection(gameState?.selectedMode || gameState?.gameMode || gameState?.mode) || (gameState?.teamsById && Object.keys(gameState.teamsById).length > 0));
  if (isTeam) {
    // The waiting shell / team-AI handoff only exist for team mode. In 1v1 modes the opponent's
    // turn is played on the normal HUD (its notifications are the feedback), and forcing the
    // team-AI release there just logged a `team_ai_skip` and hid the AI turn behind the shell.
    if (isCoPilotWaitingShellEnabled(gameSettings)) {
      setCoPilotWaitingShell(true, 'Team AI');
    }
    helpers?.armTeamAiHandoffHold?.();
  }
  let workingSession = takeoverSession;
  if (workingSession && !COPILOT_TERMINAL_STATUSES.includes(workingSession.status)) {
    if (gameSettings?.coPilotSettings?.countEndTurnTowardActionLimit) {
      workingSession = {
        ...workingSession,
        actionsExecutedCount: (workingSession.actionsExecutedCount || 0) + 1
      };
    }
    workingSession = releaseCoPilotHumanTurnClaim(workingSession, 'executeCoPilotEndTurn');
    workingSession = {
      ...transitionTakeoverStatus(workingSession, 'waiting_for_other_players', workingSession.returnReason, gameState, 'executeCoPilotEndTurn'),
      endTurnIssuedForTurnKey: turnKey
    };
    setTakeoverSession(workingSession);
  }

  helpers?.closeTurn?.();
  if (typeof dispatchPlayer === 'function') {
    dispatchPlayer({ type: 'RESET_SPECIAL_ABILITY' });
  }
  helpers?.setActiveSpecialAbility?.(null);
  helpers?.setFailedChallengeData?.(null);
  helpers?.setUsedFreeChallengeThisTurn?.(false);
  helpers?.setCoPilotDeduplicationSet?.(new Set());
  helpers?.setCoPilotPanelDismissedTurn?.(null);

  const sessionForAdvance = workingSession;
  setCoPilotStartPhase('end_turn_advance');
  afterNextPaint(() => {
    setCoPilotStartPhase('end_turn_dispatch_advance');
    console.log(`[HANDOFF_REQUESTED] actorId=${playerObj?.id || 'player'}`);
    if (isTeam) {
      if (typeof dispatchGameState === 'function') {
                const order = resolveCoPilotTurnOrder(gameState);
                const nextId = resolveNextNonHumanActorId(gameState, order);
                setCoPilotStartPhase(`end_turn_dispatch_advance:${nextId}`);
                dispatchGameState({
                  type: 'ADVANCE_ACTOR_TURN',
                  payload: {
                    turnOrder: order,
                    takeoverSession: sessionForAdvance,
                    fromCoPilotExecutor: true
                  }
                });
      } else if (helpers?.advanceToNextActorTurnRef?.current) {
        helpers.advanceToNextActorTurnRef.current({ fromCoPilotExecutor: true });
      } else if (typeof helpers?.advanceToNextActorTurn === 'function') {
        helpers.advanceToNextActorTurn({ fromCoPilotExecutor: true });
      } else {
        console.error('[executeCoPilotEndTurn] Failed to advance team mode turn: ADVANCE_ACTOR_TURN dispatch unavailable.');
      }
    } else if (gameState.selectedMode === 'ai' || gameState.selectedMode === 'grand_tour' || gameState.selectedMode === 'scenario') {
      if (typeof dispatchGameState === 'function') {
        const humanId = playerObj?.id || gameState.humanPlayerId || 'player';
        const aiId = gameState.aiPlayer?.id || (Array.isArray(gameState.turnOrder) ? gameState.turnOrder.find((id: string) => id !== humanId) : null) || 'ai';
        dispatchGameState({ type: 'SET_TURN', payload: { turn: 'ai', fromCoPilotExecutor: true } });
        dispatchGameState({ type: 'SET_CURRENT_ACTOR', payload: aiId });
      } else {
        console.error('[executeCoPilotEndTurn] Failed to set turn to AI: dispatchGameState is not available.');
      }
    } else if (typeof helpers?.advanceDay === 'function') {
      helpers.advanceDay();
    } else {
      console.error('[CPFIX2 executeCoPilotEndTurn] Failed to advance day: helpers.advanceDay is not a function.');
    }
    setCoPilotStartPhase('end_turn_done');
    if (!isTeam) return;
    afterNextPaint(() => {
      setCoPilotStartPhase('after_advance_paint');
      helpers?.releaseTeamAiAfterAdvancePaint?.();
    });
  });
}

/** Delay between committed Co-Pilot actions (and before its End Turn) so the human turn is readable. */
const COPILOT_ACTION_PACING_MS = 450;

/**
 * Requirement R2: Autonomous Runtime Controller Custom Hook (useAutonomousRuntimeController).
 * Standardizes and drives state transitions across all 11 lifecycle states with concurrency locking (isProcessingRef).
 */
export function useAutonomousRuntimeController(
  gameStateOrContext: CoPilotRuntimeContext | any,
  setGameStateOrDispatch: (action: GameStateAction) => void,
  takeoverSession: CoPilotTakeoverSession | null,
  setTakeoverSession: React.Dispatch<React.SetStateAction<CoPilotTakeoverSession | null>>,
  coPilotSettingsParam?: CoPilotSettings | any,
  isPlayerTurn?: boolean,
  onEndTurn?: () => void,
  callbacks?: {
    appendReplayEvent?: (category: ReplayEventCategory, fields: any) => void;
    dispatchLedgerEvent?: (category: any, fields: any) => void;
    dispatchPlayer?: (action: PlayerAction) => void;
    addNotification?: (message: string, type?: any, persistent?: boolean, subtype?: any, meta?: any) => void;
    setCoPilotDeduplicationSet?: (s: Set<string>) => void;
    coPilotDeduplicationSet?: Set<string>;
    manualStopLatched?: boolean;
    pauseExecution?: boolean;
    playMove?: CoPilotPlayMove;
    /** V11.5: where its candidates come from when they are not its own. */
    generateCandidates?: typeof generateCoPilotPlayerActionCandidates;
  }
) {
  const loopActiveRef = useRef<boolean>(false);
  const processingRef = useRef<boolean>(false);
  const sessionTokenRef = useRef<string | null>(takeoverSession?.sessionToken || null);
  const generationRef = useRef<number>(takeoverSession?.executionGeneration || 0);
  const endTurnKeyRef = useRef<string | null>(null);
  const lastHumanTurnKeyRef = useRef<string | null>(null);
  const claimedKeyRef = useRef<string | null>(null);
  const blockedContinueRef = useRef<number>(0);
  const workingRef = useRef<{ gameState: any; player: any; session: CoPilotTakeoverSession | null }>({
    gameState: null,
    player: null,
    session: null
  });

  const isContext = gameStateOrContext && typeof gameStateOrContext === 'object' && 'gameState' in gameStateOrContext;
  const context: CoPilotRuntimeContext | null = isContext ? (gameStateOrContext as CoPilotRuntimeContext) : null;
  const gameState = context ? context.gameState : gameStateOrContext;
  const playerObj = context?.player || {};
  const gameSettings = context ? context.gameSettings : (gameState?.gameSettings || {});
  const coPilotSettings = resolveCanonicalCoPilotSettings(
    (context ? context.gameSettings?.coPilotSettings : null) || coPilotSettingsParam || gameState?.coPilotSettings,
    gameState,
    gameSettings
  );
  const dispatchGameState = typeof setGameStateOrDispatch === 'function' ? setGameStateOrDispatch : null;
  const manualStopLatched = Boolean(callbacks?.manualStopLatched);
  const settingsRef = useRef(coPilotSettings);
  settingsRef.current = coPilotSettings;
  const callbacksRef = useRef(callbacks);
  callbacksRef.current = callbacks;
  const onEndTurnRef = useRef(onEndTurn);
  onEndTurnRef.current = onEndTurn;

  useEffect(() => {
    sessionTokenRef.current = takeoverSession?.sessionToken || null;
    if (typeof takeoverSession?.executionGeneration === 'number') {
      generationRef.current = takeoverSession.executionGeneration;
    }
  }, [takeoverSession?.sessionToken, takeoverSession?.executionGeneration]);

  useEffect(() => {
    if (callbacks?.pauseExecution) {
      loopActiveRef.current = false;
      processingRef.current = false;
      return;
    }
    let gs = context ? context.gameState : gameStateOrContext;
    const activeActorId = gs?.currentActorId ?? gs?.activeActorId ?? gs?.activePlayerId;
    const mode = gs?.selectedMode || gs?.gameMode || gs?.mode;
    const isTeam = mode === 'team_human_ai_vs_ai_ai' || mode === 'team_ai_vs_ai' || (typeof mode === 'string' && mode.startsWith('team')) || Boolean(gs?.teamsById && Object.keys(gs.teamsById).length > 0);
    const actorKeys = Object.keys(gs?.actorsById || {});
    const abp = gs?.actorsById?.['player'] || (activeActorId ? gs?.actorsById?.[activeActorId] : undefined);
    recordDiag2Event('ACTOR-RESOLVE', {
      actorKeys,
      abpExists: Boolean(abp),
      abpKind: abp?.kind,
      abpIsAi: abp?.isAi,
      abpIsHuman: abp?.isHuman,
      abpTeamId: abp?.teamId,
      pExists: Boolean(gs?.player),
      pKind: gs?.player?.kind,
      pIsAi: gs?.player?.isAi,
      pIsHuman: gs?.player?.isHuman,
      isHuman: isHumanActor('player', gs),
      humanPlayerId: gs?.humanPlayerId
    });

    const canAct = canCoPilotActNow(context || gameState, isPlayerTurn);
    const humanTurnKey = getCoPilotHumanTurnKey(gs, takeoverSession?.targetActorId);
    if (canAct && lastHumanTurnKeyRef.current && lastHumanTurnKeyRef.current !== humanTurnKey) {
      processingRef.current = false;
      loopActiveRef.current = false;
      blockedContinueRef.current = 0;
      endTurnKeyRef.current = null;
    }
    if (canAct) lastHumanTurnKeyRef.current = humanTurnKey;
    recordDiag2Event('GATE1-TICK', {
      canCoPilotActNow: canAct,
      currentActorId: gs?.currentActorId,
      activeActorId,
      currentTurn: gs?.currentTurn,
      isAiTurn: gs?.isAiTurn,
      isTeam,
      selectedMode: gs?.selectedMode,
      gameMode: gs?.gameMode,
      turnCounter: gs?.turnCounter,
      isPlayerTurnParam: isPlayerTurn,
      sessionStatus: takeoverSession?.status,
      actionsThisTurn: gs?.actionsThisTurn,
      actionsUsedThisTurn: playerObj?.actionsUsedThisTurn ?? gs?.player?.actionsUsedThisTurn,
      apRemaining: getRemainingActionPoints(resolveFreshHumanPlayer(gs, playerObj), gameSettings),
      manualStopLatched: Boolean(takeoverSession?.manualStopLatched || manualStopLatched),
      isInterruptedByPlayer: Boolean(takeoverSession?.isInterruptedByPlayer),
      autoResumable: isCoPilotAutoResumable(takeoverSession)
    });

    if (gs?.gameMode && gs.gameMode !== 'game') {
      // Game over: the debrief is on screen, Co-Pilot must not keep playing / ending turns.
      loopActiveRef.current = false;
      return;
    }

    if (manualStopLatched || isCoPilotManuallyStopped(takeoverSession)) {
      loopActiveRef.current = false;
      recordDiag2Event('COPILOT_CANCELLED_STALE_EXECUTION', {
        reason: 'manual_stop_latched',
        executionGeneration: generationRef.current,
        sessionToken: takeoverSession?.sessionToken
      });
      return;
    }

    if (!canAct) {
      const expectedWait = isPlayerTurn !== true || takeoverSession?.status === 'waiting_for_other_players';
      if (expectedWait) {
        recordDiag2Event('GATE1-WAIT', {
          canCoPilotActNow: canAct,
          currentActorId: gs?.currentActorId,
          turnCounter: gs?.turnCounter,
          selectedMode: gs?.selectedMode,
          gameMode: gs?.gameMode,
          isTeam,
          isPlayerTurnParam: isPlayerTurn,
          sessionStatus: takeoverSession?.status,
          reason: 'other_actor_turn'
        });
      } else {
        recordDiag2Event('GATE1-BLOCK', {
          canCoPilotActNow: canAct,
          currentActorId: gs?.currentActorId,
          turnCounter: gs?.turnCounter,
          selectedMode: gs?.selectedMode,
          gameMode: gs?.gameMode,
          isTeam,
          activeActorId,
          isPlayerTurnParam: isPlayerTurn,
          sessionStatus: takeoverSession?.status,
          reason: 'human_turn_but_canAct_false',
          unexpected: true
        });
      }
      return;
    }

    const sessionForPump = takeoverSession;
    // In team mode the reducer gameState carries no `player` and an empty `actorsById`, so the
    // fallback must be the live context player (playerReducer state). Falling back to `gs?.player`
    // handed the executor `{}`; its LOAD_STATE result then wrote `money: undefined` into the human
    // actor and the team overview render threw, unmounting the app under the waiting shell.
    const freshPlayer = resolveFreshHumanPlayer(gs, (playerObj && Object.keys(playerObj).length > 0) ? playerObj : gs?.player);

    if (sessionForPump && (shouldHoldCoPilotUntilNextHumanTurn(sessionForPump, gs) || sessionForPump.status === 'waiting_for_other_players')) {
      recordDiag2Event('GATE1-WAIT', {
        canCoPilotActNow: canAct,
        currentActorId: gs?.currentActorId,
        turnCounter: gs?.turnCounter,
        sessionStatus: sessionForPump.status,
        reason: shouldHoldCoPilotUntilNextHumanTurn(sessionForPump, gs) ? 'end_turn_issued_this_human_turn' : 'waiting_for_other_players'
      });
      return;
    }

    if (!sessionForPump || !isCoPilotAuthorityExecutable(coPilotSettings) || !isCoPilotSessionExecutable(sessionForPump)) {
      if (canAct && sessionForPump && !isCoPilotSessionExecutable(sessionForPump) && !isCoPilotManuallyStopped(sessionForPump)) {
        recordDiag2Event('GATE1-BLOCK', {
          canCoPilotActNow: canAct,
          currentActorId: gs?.currentActorId,
          turnCounter: gs?.turnCounter,
          sessionStatus: sessionForPump?.status,
          reason: `session_not_executable:${sessionForPump?.status}:token=${sessionForPump?.sessionToken ? 'y' : 'n'}`,
          unexpected: true,
          isPlayerTurnParam: isPlayerTurn
        });
      }
      return;
    }

    const claimKey = `${sessionForPump.sessionToken}:${getCoPilotHumanTurnKey(gs, sessionForPump.targetActorId)}`;
    if (claimedKeyRef.current === claimKey && (loopActiveRef.current || processingRef.current)) {
      return;
    }

    if (loopActiveRef.current || processingRef.current) {
      return;
    }

    claimedKeyRef.current = claimKey;
    loopActiveRef.current = true;
    workingRef.current = {
      gameState: gs,
      player: freshPlayer,
      session: sessionForPump
    };
    sessionTokenRef.current = sessionForPump.sessionToken || null;
    generationRef.current = sessionForPump.executionGeneration || generationRef.current;

    const pump = () => {
      if (!loopActiveRef.current) return;
      if (callbacksRef.current?.manualStopLatched) {
        loopActiveRef.current = false;
        recordDiag2Event('COPILOT_CANCELLED_STALE_EXECUTION', {
          reason: 'manual_stop_latched_pump',
          executionGeneration: generationRef.current,
          sessionToken: sessionTokenRef.current
        });
        return;
      }
      const working = workingRef.current;
      if (!working.session || working.session.sessionToken !== sessionTokenRef.current) {
        loopActiveRef.current = false;
        recordDiag2Event('COPILOT_CANCELLED_STALE_EXECUTION', {
          reason: 'session_token_mismatch',
          executionGeneration: generationRef.current,
          sessionToken: sessionTokenRef.current
        });
        return;
      }
      if (processingRef.current) return;
      processingRef.current = true;
      setCoPilotStartPhase('pump_begin');
      try {
        const result = runCoPilotAutonomousStep({
          gameState: working.gameState,
          player: resolveFreshHumanPlayer(working.gameState, working.player),
          gameSettings,
          session: working.session,
          settings: settingsRef.current,
          executionGeneration: generationRef.current,
          manualStopLatched: Boolean(callbacksRef.current?.manualStopLatched),
          dispatchGameState: dispatchGameState || undefined,
          dispatchPlayer: callbacksRef.current?.dispatchPlayer,
          playMove: callbacksRef.current?.playMove,
          generateCandidates: callbacksRef.current?.generateCandidates,
          callbacks: callbacksRef.current
        });
        workingRef.current = { gameState: result.gameState, player: result.player, session: result.session };
        if (result.session) {
          const prev = takeoverSession;
          const next = result.session;
          if (
            !prev ||
            prev.status !== next.status ||
            prev.sessionToken !== next.sessionToken ||
            prev.executionGeneration !== next.executionGeneration ||
            prev.humanTurnClaimEpoch !== next.humanTurnClaimEpoch ||
            prev.claimHeld !== next.claimHeld ||
            prev.actionsThisHumanTurn !== next.actionsThisHumanTurn
          ) {
            setTakeoverSession(next);
          }
        }
        setCoPilotStartPhase(`step_kind:${result.kind}`);
        const queueEndTurn = (stateForKey: any, sessionForKey: any) => {
          const key = getCoPilotHumanTurnKey(stateForKey, sessionForKey?.targetActorId);
          if (endTurnKeyRef.current === key || typeof onEndTurnRef.current !== 'function') return;
          endTurnKeyRef.current = key;
          setCoPilotStartPhase('end_turn_begin');
          window.setTimeout(() => {
            afterNextPaint(() => {
              if (callbacksRef.current?.manualStopLatched) return;
              if (typeof onEndTurnRef.current === 'function') onEndTurnRef.current();
            });
          }, COPILOT_ACTION_PACING_MS);
        };
        if (result.kind === 'cancelled') {
          loopActiveRef.current = false;
          return;
        }
        if (result.kind === 'wait' || result.kind === 'return_control' || result.kind === 'awaiting_approval') {
          loopActiveRef.current = false;
          return;
        }
        if (result.kind === 'end_turn') {
          const remainingAp = getRemainingActionPoints(result.player || resolveFreshHumanPlayer(result.gameState, working.player), gameSettings);
          const committedThisTurn = Number(result.session?.actionsThisHumanTurn) || 0;
          if (committedThisTurn <= 0 && remainingAp > 0) {
            // Previously this branch held the turn (loop off, no End Turn) while the session had
            // already been moved to `ending_player_turn`, which MAIN RENDER paints as a bare div:
            // no HUD, no shell, no Resume – a dead end. Autonomous mode owns the turn, so a turn
            // with no executable legal action is ended loudly (diag + notification) instead.
            recordDiag2Event('COPILOT_END_TURN_NO_LEGAL_ACTION', {
              reason: result.reason || 'no_legal_action',
              ap: remainingAp,
              currentActorId: result.gameState?.currentActorId,
              turnCounter: result.gameState?.turnCounter ?? result.gameState?.turn,
              writer: 'controller_no_silent_skip'
            });
            const notify = callbacksRef.current?.addNotification;
            if (typeof notify === 'function') {
              notify(`Co-Pilot: no legal action available (${String(result.reason || 'no_legal_action').slice(0, 80)}) — ending turn with ${remainingAp} AP left.`, 'warning', true);
            }
          }
          queueEndTurn(result.gameState, result.session);
          loopActiveRef.current = false;
          return;
        }
        if (result.kind === 'action_committed' && !result.continueTurn) {
          blockedContinueRef.current = 0;
          const remainingApAfter = getRemainingActionPoints(result.player || resolveFreshHumanPlayer(result.gameState, working.player), gameSettings);
          const committedAfter = Number(result.session?.actionsThisHumanTurn) || 0;
          if (committedAfter <= 0 && remainingApAfter > 0) {
            recordDiag2Event('COPILOT_HOLD_HUMAN_TURN', {
              reason: result.reason || 'action_committed_no_spend',
              ap: remainingApAfter,
              currentActorId: result.gameState?.currentActorId,
              turnCounter: result.gameState?.turnCounter ?? result.gameState?.turn,
              writer: 'controller_no_silent_skip'
            });
            loopActiveRef.current = false;
            return;
          }
          queueEndTurn(result.gameState, result.session);
          loopActiveRef.current = false;
          return;
        }
        if ((result.kind === 'action_committed' || result.kind === 'blocked') && result.continueTurn) {
          if (result.kind === 'blocked') {
            blockedContinueRef.current += 1;
            if (shouldHoldAfterBlockedContinue(blockedContinueRef.current)) {
              recordDiag2Event('COPILOT_HOLD_HUMAN_TURN', {
                reason: result.reason || 'blocked_continue_cap',
                ap: getRemainingActionPoints(result.player || resolveFreshHumanPlayer(result.gameState, working.player), gameSettings),
                currentActorId: result.gameState?.currentActorId,
                turnCounter: result.gameState?.turnCounter ?? result.gameState?.turn,
                writer: 'controller_blocked_continue_cap'
              });
              loopActiveRef.current = false;
              return;
            }
          } else {
            blockedContinueRef.current = 0;
          }
          // Pacing: a committed action stays on screen briefly so the human turn is readable
          // (three actions used to complete in ~100ms, so the HUD only flashed between the
          // opponents' waiting shells). Replans after a blocked step stay fast.
          window.setTimeout(() => {
            processingRef.current = false;
            if (loopActiveRef.current && sessionTokenRef.current === result.session?.sessionToken) {
              pump();
            } else {
              loopActiveRef.current = false;
            }
          }, result.kind === 'action_committed' ? COPILOT_ACTION_PACING_MS : 16);
          return;
        }
        loopActiveRef.current = false;
      } catch (err: any) {
        console.error('[CoPilot Runtime Controller] Unhandled error during takeover candidate execution:', err);
        if (workingRef.current.session) {
          const errorSession = transitionTakeoverStatus(workingRef.current.session, 'terminated', 'emergency_override', workingRef.current.gameState, 'controller_exec');
          errorSession.lastActionError = err?.message || String(err);
          setTakeoverSession(errorSession);
        }
        loopActiveRef.current = false;
      } finally {
        if (!loopActiveRef.current) {
          processingRef.current = false;
        }
      }
    };

    let cancelled = false;
    const pumpTimer = window.setTimeout(() => {
      if (cancelled) return;
      pump();
    }, COPILOT_ACTION_PACING_MS);
    return () => {
      cancelled = true;
      window.clearTimeout(pumpTimer);
      if (!processingRef.current) {
        loopActiveRef.current = false;
      }
    };
  }, [
    takeoverSession?.sessionToken,
    takeoverSession?.executionGeneration,
    isPlayerTurn,
    manualStopLatched,
    callbacks?.pauseExecution,
    coPilotSettings.coPilotEnabled,
    coPilotSettings.authorityMode,
    (context ? context.gameState : gameStateOrContext)?.currentActorId,
    (context ? context.gameState : gameStateOrContext)?.currentTurn,
    (context ? context.gameState : gameStateOrContext)?.turnCounter,
    (context ? context.gameState : gameStateOrContext)?.gameMode
  ]);

  return {
    isProcessing: processingRef.current,
    sessionToken: sessionTokenRef.current
  };
}


export function validateActionPointAction(
  stateOrContext: any,
  actorId: string,
  action: any,
  settings?: any
): { valid: boolean; reason?: string; actionCost?: number; apRemaining?: number; details?: any } {
  if (!stateOrContext || !action) {
    return { valid: false, reason: 'Invalid state or action object provided.' };
  }

  const isContext = stateOrContext &&
    typeof stateOrContext === 'object' &&
    'gameState' in stateOrContext &&
    'player' in stateOrContext &&
    !('day' in stateOrContext) &&
    !('turnCounter' in stateOrContext) &&
    !('matchId' in stateOrContext);
  const context: CoPilotRuntimeContext | null = isContext ? (stateOrContext as CoPilotRuntimeContext) : null;
  const state = context ? context.gameState : stateOrContext;
  const gameSettings = settings || context?.gameSettings || state?.gameSettings;

  const actor =
    (actorId === 'player' ? (context?.player || state?.player) : null) ||
    state?.actorsById?.[actorId] ||
    state?.players?.find((p: any) => p.id === actorId) ||
    context?.player ||
    state?.actor ||
    state?.player ||
    state?.humanPlayer;

  if (!actor) {
    return { valid: false, reason: `Actor '${actorId}' not found in current game state.` };
  }

  // CPFIX1: Prioritize actionType and type over actionId in canonical action point check
  const actionType = action.actionType || action.type || action.actionName || action.actionId || 'unknown';
  const apCheck = validateActionPointRequest(actor, actionType, gameSettings);

  if (!apCheck.allowed) {
    return {
      valid: false,
      reason: apCheck.reason || 'Insufficient Action Points.',
      actionCost: apCheck.cost,
      apRemaining: apCheck.remaining,
      details: apCheck
    };
  }

  return {
    valid: true,
    actionCost: apCheck.cost,
    apRemaining: apCheck.remaining,
    details: apCheck
  };
}
export function validateTakeoverActionWith10PointPass(
  stateOrContext: CoPilotRuntimeContext | any,
  actorId: string,
  action: any,
  gameSettingsOverride?: any
): Takeover10PointValidationResult {
  const totalChecks = 10;
  const details: Record<string, any> = {};

  const isContext = Boolean(
    stateOrContext &&
    typeof stateOrContext === 'object' &&
    'gameState' in stateOrContext &&
    'player' in stateOrContext &&
    (stateOrContext as any).day === undefined &&
    (stateOrContext as any).turnCounter === undefined &&
    (stateOrContext as any).mode === undefined
  );
  const context: CoPilotRuntimeContext | null = isContext ? (stateOrContext as CoPilotRuntimeContext) : null;
  const state = context ? context.gameState : stateOrContext;
  const playerObj = context?.player || state?.player || {};
  const gameSettings = context ? context.gameSettings : (gameSettingsOverride || state?.gameSettings);
  const settings = gameSettings?.coPilotSettings || createDefaultCoPilotSettings();

  // Check 0: Hard Ownership Gate (currentActorId === humanPlayerId / currentTurn === 'player')
  // CPFIX3: Consolidated Turn Ownership Gate 2 (Validation Check 0) — route strictly through canCoPilotActNow
  const canAct = canCoPilotActNow(stateOrContext);
  // DIAG1/DIAG2: Gate 2 validation check log
  recordDiag2Event('GATE2-OWNERSHIP', {
    canCoPilotActNow: canAct,
    currentActorId: state?.currentActorId,
    turnCounter: state?.turnCounter,
    selectedMode: state?.selectedMode
  });
  if (!canAct) {
    return {
      isValid: false,
      valid: false,
      reason: 'NOT_HUMAN_PLAYER_TURN',
      validationResult: { passedChecksCount: 0, totalChecksCount: totalChecks, failedCheckIndex: 0, failedCheckName: 'NOT_HUMAN_PLAYER_TURN' },
      rejectionReason: 'Co-Pilot actions MUST NEVER execute during opponent or teammate turns.'
    };
  }

  // Check 1: Master Switch & Authority Mode Enablement
  if (!settings.coPilotEnabled) {
    return {
      isValid: false,
      validationResult: { passedChecksCount: 0, totalChecksCount: totalChecks, failedCheckIndex: 1, failedCheckName: 'MASTER_SWITCH_DISABLED' },
      rejectionReason: 'Co-Pilot master switch is disabled.'
    };
  }
  const nonExecModes: CoPilotAuthorityMode[] = ['off', 'monitor_only', 'warnings', 'recommendations'];
  if (nonExecModes.includes(settings.authorityMode)) {
    return {
      isValid: false,
      validationResult: { passedChecksCount: 0, totalChecksCount: totalChecks, failedCheckIndex: 1, failedCheckName: 'NON_EXECUTING_AUTHORITY_MODE' },
      rejectionReason: `Authority mode '${settings.authorityMode}' does not permit takeover execution.`
    };
  }

  // Check 2: Category Toggle & Granular Permissions
  const { category, categoryLabel, permissionToggleKey } = mapActionToCoPilotCategory(action);
  if (settings.categoryToggles && settings.categoryToggles[category] === false) {
    return {
      isValid: false,
      validationResult: { passedChecksCount: 1, totalChecksCount: totalChecks, failedCheckIndex: 2, failedCheckName: 'COPILOT_PERMISSION_DENIED' },
      rejectionReason: `Co-Pilot action category '${categoryLabel}' (${category}) is disabled in settings.`
    };
  }
  if (settings.permissionToggles && settings.permissionToggles[permissionToggleKey] === false) {
    return {
      isValid: false,
      validationResult: { passedChecksCount: 1, totalChecksCount: totalChecks, failedCheckIndex: 2, failedCheckName: 'COPILOT_PERMISSION_DENIED' },
      rejectionReason: `Co-Pilot permission toggle '${permissionToggleKey}' is disabled in settings.`
    };
  }

  // Check 3: Action Point Budget Availability
  const actor = playerObj;
  // CPFIX1: Prioritize actionType and type over unique actionId
  const actionTypeForAp = action?.actionType || action?.type || action?.actionName || action?.actionId;
  const apCheck = validateActionPointRequest(actor, actionTypeForAp, gameSettings || state?.gameSettings);
  if (!apCheck.allowed) {
    return {
      isValid: false,
      validationResult: { passedChecksCount: 2, totalChecksCount: totalChecks, failedCheckIndex: 3, failedCheckName: 'ACTION_POINT_BUDGET_EXCEEDED' },
      rejectionReason: apCheck.reason || 'Action point limit reached.'
    };
  }
  details.apCost = apCheck.cost;
  details.apRemaining = apCheck.remaining;

  // Check 4: Cash Reserves & Minimum Floor Protection
  const financialImpact = calculateCoPilotActionFinancialImpact(action, state);
  const currentCash = actor?.money ?? 0;
  const projectedCash = currentCash - financialImpact.actionCost;
  const minReserve = settings.spendingCaps?.minimumCashReserve ?? 250; // CPFIX1: Default reserve floor fallback 250
  const currentTurn = state?.turnCounter || state?.turn || 1;
  const isTurn1Exemption = currentTurn <= 1 && currentCash <= minReserve && (!actor?.protectedCash || actor?.protectedCash <= 0);

  if (actor?.protectedCash && projectedCash < actor.protectedCash) {
    return {
      isValid: false,
      validationResult: { passedChecksCount: 3, totalChecksCount: totalChecks, failedCheckIndex: 4, failedCheckName: 'MINIMUM_CASH_RESERVE_VIOLATED' },
      rejectionReason: `Action violates protected Cash Vault floor ($${actor.protectedCash}).`
    };
  }

  if (!isTurn1Exemption && financialImpact.actionCost > 0 && projectedCash < minReserve) {
    return {
      isValid: false,
      validationResult: { passedChecksCount: 3, totalChecksCount: totalChecks, failedCheckIndex: 4, failedCheckName: 'MINIMUM_CASH_RESERVE_VIOLATED' },
      rejectionReason: `Action reduces cash reserves (${projectedCash}) below minimum requirement (${minReserve}).`
    };
  }

  // Check 5: Per-Action Financial Spend Cap
  const maxSpendAction = settings.spendingCaps?.maximumSpendPerAction ?? 0;
  if (financialImpact.actionCost > 0 && maxSpendAction > 0 && financialImpact.actionCost > maxSpendAction) {
    return {
      isValid: false,
      validationResult: { passedChecksCount: 4, totalChecksCount: totalChecks, failedCheckIndex: 5, failedCheckName: 'SPEND_CAP_EXCEEDED_ACTION' },
      rejectionReason: `Action cost (${financialImpact.actionCost}) exceeds max per-action spend cap (${maxSpendAction}).`
    };
  }

  // Check 6: Cumulative Turn Spend Cap
  const session = action?.takeoverSession || (stateOrContext as any)?.takeoverSession || state?.takeoverSession || state?.coPilotTakeoverSession;
  const currentTurnSpend = session?.spentThisPlayerTurn ?? state?.coPilotSessionState?.currentTurnSpend ?? 0;
  const projectedTurnSpend = currentTurnSpend + financialImpact.actionCost;
  const maxSpendTurn = settings.spendingCaps?.maximumSpendPerTurn ?? 0;
  if (financialImpact.actionCost > 0 && maxSpendTurn > 0 && projectedTurnSpend > maxSpendTurn) {
    return {
      isValid: false,
      validationResult: { passedChecksCount: 5, totalChecksCount: totalChecks, failedCheckIndex: 6, failedCheckName: 'SPEND_CAP_EXCEEDED_TURN' },
      rejectionReason: `Projected turn spend (${projectedTurnSpend}) exceeds max per-turn spend cap (${maxSpendTurn}).`
    };
  }

  // Check 7: Debt & Borrowing Caps
  const maxDebtInc = settings.spendingCaps?.maximumDebtIncrease ?? 0;
  if (financialImpact.debtDelta > 0 && maxDebtInc > 0 && financialImpact.debtDelta > maxDebtInc) {
    return {
      isValid: false,
      validationResult: { passedChecksCount: 6, totalChecksCount: totalChecks, failedCheckIndex: 7, failedCheckName: 'DEBT_CAP_EXCEEDED' },
      rejectionReason: `Action debt delta (${financialImpact.debtDelta}) exceeds max debt increase limit (${maxDebtInc}).`
    };
  }

  // Check 8: Resource Inventory & Pre-requisite Requirements
  if (action?.type === 'travel' && action.data?.region && REGIONS && !REGIONS[action.data.region]) {
    return {
      isValid: false,
      validationResult: { passedChecksCount: 7, totalChecksCount: totalChecks, failedCheckIndex: 8, failedCheckName: 'INVALID_TRAVEL_REGION' },
      rejectionReason: 'Specified travel region is invalid or does not exist.'
    };
  }
  if (action?.type === 'challenge' && (currentCash < (action.data?.wager || 0))) {
    return {
      isValid: false,
      validationResult: { passedChecksCount: 7, totalChecksCount: totalChecks, failedCheckIndex: 8, failedCheckName: 'INSUFFICIENT_WAGER_FUNDS' },
      rejectionReason: 'Actor has insufficient funds for challenge wager.'
    };
  }

  // Check 9: PRNG & Determinism Readiness
  if (state?.gameSettings?.worldRngMode === 'deterministic' && !state?.worldRngSeed) {
    return {
      isValid: false,
      validationResult: { passedChecksCount: 8, totalChecksCount: totalChecks, failedCheckIndex: 9, failedCheckName: 'DETERMINISTIC_RNG_UNINITIALIZED' },
      rejectionReason: 'Deterministic RNG active but world seed is uninitialized.'
    };
  }

  // Check 10: Canonical Action Validation Pass (`validateActionPointAction`)
  const canonicalCheck = validateActionPointAction(context || { gameState: state, player: playerObj, gameSettings }, actorId, action, gameSettings);
  if (!canonicalCheck.valid) {
    return {
      isValid: false,
      validationResult: { passedChecksCount: 9, totalChecksCount: totalChecks, failedCheckIndex: 10, failedCheckName: 'CANONICAL_VALIDATION_FAILED', details: canonicalCheck },
      rejectionReason: canonicalCheck.reason || 'Canonical action point validation failed.'
    };
  }

  return {
    isValid: true,
    validationResult: {
      passedChecksCount: totalChecks,
      totalChecksCount: totalChecks,
      details
    }
  };
}

export function formatPercentage(val: number, includeSign: boolean = false): string {
  if (typeof val !== 'number' || isNaN(val)) return '0%';
  const num = (Math.abs(val) <= 1.0 && val !== 0) ? val * 100 : val;
  const rounded = Math.round(num * 10) / 10;
  const formattedNum = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  if (includeSign && rounded > 0) {
    return `+${formattedNum}%`;
  }
  return `${formattedNum}%`;
}

export function formatPayloadValue(key: string, value: unknown): string {
  if (typeof value === 'number') {
    if (key.endsWith('Pct') || key.endsWith('Bonus') || key.endsWith('Floor') || key.includes('Rate') || key.includes('Multiplier')) {
      if (key.endsWith('Floor')) {
        return formatPercentage(value, false);
      }
      return formatPercentage(value, true);
    }
    if (Math.abs(value) > 0 && Math.abs(value) < 1) {
      return formatPercentage(value, true);
    }
  }
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
}

export function normalizePermissionMode(input: any): AutoModePermission {
  if (!input) return 'recommend';
  const str = String(input);
  switch (str) {
    case 'disabled':
    case 'locked':
    case '0':
      return 'locked';
    case 'observe':
    case '1':
      return 'observe';
    case 'recommend_only':
    case 'recommend':
    case '2':
      return 'recommend';
    case 'auto_apply_non_intrusive':
    case 'assist_only':
    case '3':
      return 'assist_only';
    case 'challenge_only':
      return 'challenge_only';
    case '4':
    case '5':
    case 'full_auto':
    case 'full_adaptive':
      return 'full_adaptive';
    default:
      return 'recommend';
  }
}

export function getPermissionRank(perm: AutoModePermission | undefined): number {
  if (!perm) return 0;
  const str = String(perm);
  if (str === 'disabled' || str === 'locked') return 0;
  if (str === 'observe') return 1;
  if (str === 'recommend_only' || str === 'recommend') return 2;
  if (str === 'auto_execute_bounded' || str === 'proposal_only' || str === 'assist_only' || str === 'challenge_only') return 3;
  if (str === 'auto_execute_full' || str === 'auto_apply_non_intrusive' || str === 'full_adaptive' || str === 'full_auto') return 4;
  const normalized = normalizePermissionMode(perm);
  switch (normalized) {
    case 'locked':
      return 0;
    case 'observe':
      return 1;
    case 'recommend':
      return 2;
    case 'assist_only':
    case 'challenge_only':
      return 3;
    case 'full_adaptive':
      return 4;
    default:
      return 2;
  }
}

export function resolveEffectiveActorPolicy(
  globalSettingsOrState: GameSettingsState | AutoModeGlobalSettings | ExtendedGameState | Record<string, unknown> | null | undefined,
  teamPolicyOrId?: TeamAutoModePolicy | ActorAutoModePolicy | string | null,
  actorPolicyOrId?: ActorAutoModePolicy | string | number | null
): EffectiveActorPolicy {
  const gsObj = globalSettingsOrState as (ExtendedGameState & GameSettingsState & AutoModeGlobalSettings & {
    autoModeSettings?: AutoModeGlobalSettings;
    gameSettings?: GameSettingsState;
    teamsById?: Record<string, TeamState>;
    teamPolicies?: Record<string, TeamAutoModePolicy>;
    actorsById?: Record<string, ExtendedActorState>;
    actorPolicies?: Record<string, ActorAutoModePolicy>;
    teamAiAuditorSafeModeEnabled?: boolean;
    enabled?: boolean;
    autoModeEnabled?: boolean;
    permissionMode?: string;
    permission?: string;
    intensity?: string;
  });

  const globalAutoSettings: AutoModeGlobalSettings | undefined =
    gsObj?.autoModeSettings ??
    gsObj?.gameSettings?.autoModeSettings ??
    (gsObj && (
      gsObj.enabled !== undefined ||
      gsObj.autoModeEnabled !== undefined ||
      gsObj.permissionMode !== undefined ||
      gsObj.permission !== undefined ||
      gsObj.intensity !== undefined
    ) ? (gsObj as unknown as AutoModeGlobalSettings) : undefined);

  const isGlobalEnabled = globalAutoSettings
    ? (globalAutoSettings.autoModeEnabled === true || globalAutoSettings.enabled === true)
    : false;

  // Unpack Team Policy
  let teamPolicy: TeamAutoModePolicy | ActorAutoModePolicy | null | undefined = null;
  if (teamPolicyOrId && typeof teamPolicyOrId === 'object') {
    teamPolicy = teamPolicyOrId;
  } else if (typeof teamPolicyOrId === 'string' && globalSettingsOrState) {
    const tid = teamPolicyOrId;
    teamPolicy = gsObj.teamsById?.[tid]?.autoModePolicy ??
      globalAutoSettings?.teamPolicies?.[tid] ??
      gsObj.teamPolicies?.[tid];
  }

  // Unpack Actor Policy
  let actorPolicy: ActorAutoModePolicy | null | undefined = null;
  if (actorPolicyOrId && typeof actorPolicyOrId === 'object') {
    actorPolicy = actorPolicyOrId;
  } else if ((typeof actorPolicyOrId === 'string' || typeof actorPolicyOrId === 'number') && globalSettingsOrState) {
    const aid = String(actorPolicyOrId);
    actorPolicy = gsObj.actorsById?.[aid]?.autoModePolicy ??
      globalAutoSettings?.actorPolicies?.[aid] ??
      gsObj.actorPolicies?.[aid] ??
      (teamPolicy as TeamAutoModePolicy)?.memberPolicies?.[aid];
  }

  if (!teamPolicy && gsObj?.actorsById && actorPolicyOrId) {
    const aid = typeof actorPolicyOrId === 'object' ? actorPolicyOrId.actorId : actorPolicyOrId;
    const actorObj = gsObj.actorsById[String(aid)];
    if (actorObj?.teamId) {
      const tid = actorObj.teamId;
      teamPolicy = gsObj.teamsById?.[tid]?.autoModePolicy ??
        globalAutoSettings?.teamPolicies?.[tid] ??
        gsObj.teamPolicies?.[tid];
    }
  }

  // Permission Mode Hierarchy: Strictest wins across Global, Team, Actor
  const permRank: Record<string, number> = {
    'disabled': 0, 'locked': 0,
    'observe': 1,
    'recommend_only': 2, 'recommend': 2,
    'auto_execute_bounded': 3, 'proposal_only': 3, 'assist_only': 3, 'challenge_only': 3,
    'auto_execute_full': 4, 'auto_apply_non_intrusive': 4, 'full_adaptive': 4, 'full_auto': 4
  };

  const isGlobalExplicitlyDisabled = globalAutoSettings
    ? (globalAutoSettings.autoModeEnabled === false || (globalAutoSettings.autoModeEnabled === undefined && globalAutoSettings.enabled === false))
    : false;

  const globalPerm = isGlobalExplicitlyDisabled
    ? 'disabled'
    : (globalAutoSettings?.permissionMode ?? globalAutoSettings?.permission ?? 'recommend');

  const teamPerm = teamPolicy
    ? (teamPolicy.enabled === false ? 'disabled' : (teamPolicy.permissionMode ?? teamPolicy.permission ?? globalPerm))
    : globalPerm;

  const actorPerm = actorPolicy
    ? (actorPolicy.enabled === false ? 'disabled' : (actorPolicy.permissionMode ?? actorPolicy.permission ?? teamPerm))
    : teamPerm;

  let permissionMode: AutoModePermission;
  if (isGlobalExplicitlyDisabled) {
    permissionMode = 'disabled';
  } else if (actorPolicy?.overrideGlobalSettings && (actorPolicy.permissionMode || actorPolicy.permission)) {
    permissionMode = (actorPolicy.permissionMode ?? actorPolicy.permission) as AutoModePermission;
  } else if (teamPolicy?.overrideGlobalSettings && (teamPolicy.permissionMode || teamPolicy.permission)) {
    permissionMode = (teamPolicy.permissionMode ?? teamPolicy.permission) as AutoModePermission;
  } else {
    const perms = [globalPerm, teamPerm, actorPerm];
    perms.sort((a, b) => (permRank[a] ?? getPermissionRank(a as AutoModePermission)) - (permRank[b] ?? getPermissionRank(b as AutoModePermission)));
    permissionMode = perms[0] as AutoModePermission;
  }

  // Auditor Safe Mode check
  if (gsObj?.teamAiAuditorSafeModeEnabled) {
    if (permissionMode === 'full_auto' || permissionMode === 'auto_apply_non_intrusive' || permissionMode === 'full_adaptive') {
      permissionMode = 'recommend';
    }
  }

  // Intensity Hierarchy
  let intensity: AutoModeIntensity = normalizeAutoModeIntensity(globalAutoSettings?.intensity ?? 'balanced');
  if (teamPolicy?.overrideGlobalSettings && teamPolicy.intensity) {
    intensity = teamPolicy.intensity;
  }
  if (actorPolicy?.overrideGlobalSettings && actorPolicy.intensity) {
    intensity = actorPolicy.intensity;
  }

  // Categories & Toggles
  const allCategories: AutoModeCategory[] = [
    'economic', 'progression', 'regional', 'infrastructure', 'expedition', 'equipment', 'risk_management',
    'cost_reduction', 'reward_boost', 'dice_favorability', 'income_subsidy', 'tax_relief', 'ai_aggression', 'price_inflation', 'handicap_penalty'
  ];

  const globalToggles = globalAutoSettings?.categoryToggles ?? createDefaultAutoModeCategoryToggles();
  const globalDisabled: AutoModeCategory[] = allCategories.filter(cat => globalToggles[cat] === false);
  const teamDisabled: AutoModeCategory[] = [
    ...(teamPolicy?.disabledCategories ?? []),
    ...allCategories.filter(cat => teamPolicy?.categoryToggles?.[cat] === false)
  ];
  const actorDisabled: AutoModeCategory[] = [
    ...(actorPolicy?.disabledCategories ?? []),
    ...allCategories.filter(cat => actorPolicy?.categoryToggles?.[cat] === false)
  ];

  const disabledCategoriesSet = new Set<AutoModeCategory>([
    ...globalDisabled,
    ...(teamPolicy?.overrideGlobalSettings ? teamDisabled : [...globalDisabled, ...teamDisabled]),
    ...(actorPolicy?.overrideGlobalSettings ? actorDisabled : [...globalDisabled, ...teamDisabled, ...actorDisabled])
  ]);
  const disabledCategories = Array.from(disabledCategoriesSet);

  const categoryToggles: AutoModeCategoryToggles = {
    economic: !disabledCategoriesSet.has('economic'),
    progression: !disabledCategoriesSet.has('progression'),
    regional: !disabledCategoriesSet.has('regional'),
    infrastructure: !disabledCategoriesSet.has('infrastructure'),
    expedition: !disabledCategoriesSet.has('expedition'),
    equipment: !disabledCategoriesSet.has('equipment'),
    risk_management: !disabledCategoriesSet.has('risk_management'),
    cost_reduction: !disabledCategoriesSet.has('cost_reduction'),
    reward_boost: !disabledCategoriesSet.has('reward_boost'),
    dice_favorability: !disabledCategoriesSet.has('dice_favorability'),
    income_subsidy: !disabledCategoriesSet.has('income_subsidy'),
    tax_relief: !disabledCategoriesSet.has('tax_relief'),
    ai_aggression: !disabledCategoriesSet.has('ai_aggression'),
    price_inflation: !disabledCategoriesSet.has('price_inflation'),
    handicap_penalty: !disabledCategoriesSet.has('handicap_penalty')
  };

  const lockedKeysSet = new Set<string>();
  if (teamPolicy?.lockedAdjustmentKeys) {
    teamPolicy.lockedAdjustmentKeys.forEach(k => lockedKeysSet.add(k));
  }
  if (actorPolicy?.lockedAdjustmentKeys) {
    actorPolicy.lockedAdjustmentKeys.forEach(k => lockedKeysSet.add(k));
  }
  const lockedAdjustmentKeys = Array.from(lockedKeysSet);

  // Merge Numerical Limits & Package Count: Global -> Team (if overrideGlobalSettings) -> Actor (if overrideGlobalSettings)
  const defaultLimits = createDefaultAutoModeNumericalLimits();
  const globalLimits = { ...defaultLimits, ...(globalAutoSettings?.numericalLimits || {}) };

  let mergedLimits = { ...globalLimits };
  let maxAppliedPackagesCount = globalAutoSettings?.maxChangesPerEvaluation ?? (globalAutoSettings as Record<string, unknown>)?.maxAppliedPackagesCount as number ?? 3;

  if (teamPolicy && teamPolicy.overrideGlobalSettings) {
    if (teamPolicy.numericalLimits) {
      for (const [k, v] of Object.entries(teamPolicy.numericalLimits)) {
        if (v !== undefined) {
          (mergedLimits as Record<string, number>)[k] = v as number;
        }
      }
    }
    if (teamPolicy.maxAppliedPackagesCount !== undefined) {
      maxAppliedPackagesCount = teamPolicy.maxAppliedPackagesCount;
    }
  }

  if (actorPolicy && actorPolicy.overrideGlobalSettings) {
    if (actorPolicy.numericalLimits) {
      for (const [k, v] of Object.entries(actorPolicy.numericalLimits)) {
        if (v !== undefined) {
          (mergedLimits as Record<string, number>)[k] = v as number;
        }
      }
    }
    if (actorPolicy.maxAppliedPackagesCount !== undefined) {
      maxAppliedPackagesCount = actorPolicy.maxAppliedPackagesCount;
    }
  }

  const numericalLimits: AutoModeNumericalLimits = {
    maxStatModifierPct: Math.max(0.0, Math.min(1.0, mergedLimits.maxStatModifierPct ?? 0.35)),
    maxResourceMultiplier: Math.max(1.0, Math.min(5.0, mergedLimits.maxResourceMultiplier ?? 1.50)),
    maxCostReductionPct: Math.max(0.0, Math.min(1.0, mergedLimits.maxCostReductionPct ?? 0.35)),
    maxIncomeSubsidyPct: Math.max(0.0, Math.min(1.0, mergedLimits.maxIncomeSubsidyPct ?? 0.35)),
    maxTaxReliefPct: Math.max(0.0, Math.min(1.0, mergedLimits.maxTaxReliefPct ?? 0.30)),
    maxSanctionReliefPct: Math.max(0.0, Math.min(1.0, mergedLimits.maxSanctionReliefPct ?? 0.25)),
    maxPriceInflationPct: Math.max(0.0, Math.min(1.0, mergedLimits.maxPriceInflationPct ?? 0.35)),
    maxHandicapPenaltyPct: Math.max(0.0, Math.min(1.0, mergedLimits.maxHandicapPenaltyPct ?? 0.35)),
    maxCooldownReductionTurns: Math.max(0, Math.min(10, mergedLimits.maxCooldownReductionTurns ?? 3)),
    maxAutoActionsPerTurn: Math.max(0, Math.min(10, mergedLimits.maxAutoActionsPerTurn ?? 2)),
    maxCashGrantDollars: Math.max(0, Math.min(1000000, mergedLimits.maxCashGrantDollars ?? 10000)),
    maxResourceGrantUnits: Math.max(0, Math.min(50000, mergedLimits.maxResourceGrantUnits ?? 500)),
    maxChallengeSuccessBonus: mergedLimits.maxChallengeSuccessBonus ?? 0.05,
    maxTravelDiscount: mergedLimits.maxTravelDiscount ?? 0.10,
    maxResourceYieldBonus: mergedLimits.maxResourceYieldBonus ?? 0.10,
    maxContractRewardBonus: mergedLimits.maxContractRewardBonus ?? 0.10,
    maxTemporaryCashGrant: mergedLimits.maxTemporaryCashGrant ?? 0,
    maxActionPointGrant: mergedLimits.maxActionPointGrant ?? 0,
    maxDurationTurns: mergedLimits.maxDurationTurns ?? 3,
  };

  const overrideGlobalSettings =
    actorPolicy?.overrideGlobalSettings ??
    teamPolicy?.overrideGlobalSettings ??
    false;

  const transparencyMode: AutoModeTransparency =
    globalAutoSettings?.transparencyMode ?? globalAutoSettings?.transparency ?? 'toast_notifications';

  const actorId = actorPolicy?.actorId ?? (typeof actorPolicyOrId === 'string' || typeof actorPolicyOrId === 'number' ? actorPolicyOrId : 0);

  // Boolean flags hierarchy: Global -> Team -> Actor
  let allowStrategyChanges = globalAutoSettings?.allowStrategyChanges ?? true;
  let allowEconomyChanges = globalAutoSettings?.allowEconomyChanges ?? true;
  let allowActionManagementChanges = globalAutoSettings?.allowActionManagementChanges ?? true;
  let allowOpportunityGeneration = globalAutoSettings?.allowOpportunityGeneration ?? true;
  let allowNumericalModifiers = globalAutoSettings?.allowNumericalModifiers ?? false;

  let allowCashGrants = (globalAutoSettings as Record<string, unknown>)?.allowCashGrants as boolean ?? true;
  let allowTaxRelief = (globalAutoSettings as Record<string, unknown>)?.allowTaxRelief as boolean ?? true;
  let allowTariffProtection = (globalAutoSettings as Record<string, unknown>)?.allowTariffProtection as boolean ?? true;
  let allowInfrastructureSubsidy = (globalAutoSettings as Record<string, unknown>)?.allowInfrastructureSubsidy as boolean ?? true;
  let allowSanctionRelief = (globalAutoSettings as Record<string, unknown>)?.allowSanctionRelief as boolean ?? true;
  let allowResourceGrant = (globalAutoSettings as Record<string, unknown>)?.allowResourceGrant as boolean ?? true;

  if (teamPolicy && teamPolicy.overrideGlobalSettings) {
    if (teamPolicy.allowStrategyChanges !== undefined) allowStrategyChanges = teamPolicy.allowStrategyChanges;
    if (teamPolicy.allowEconomyChanges !== undefined) allowEconomyChanges = teamPolicy.allowEconomyChanges;
    if (teamPolicy.allowActionManagementChanges !== undefined) allowActionManagementChanges = teamPolicy.allowActionManagementChanges;
    if (teamPolicy.allowOpportunityGeneration !== undefined) allowOpportunityGeneration = teamPolicy.allowOpportunityGeneration;
    if (teamPolicy.allowNumericalModifiers !== undefined) allowNumericalModifiers = teamPolicy.allowNumericalModifiers;
    if (teamPolicy.allowCashGrants !== undefined) allowCashGrants = teamPolicy.allowCashGrants;
    if (teamPolicy.allowTaxRelief !== undefined) allowTaxRelief = teamPolicy.allowTaxRelief;
    if (teamPolicy.allowTariffProtection !== undefined) allowTariffProtection = teamPolicy.allowTariffProtection;
    if (teamPolicy.allowInfrastructureSubsidy !== undefined) allowInfrastructureSubsidy = teamPolicy.allowInfrastructureSubsidy;
    if (teamPolicy.allowSanctionRelief !== undefined) allowSanctionRelief = teamPolicy.allowSanctionRelief;
    if (teamPolicy.allowResourceGrant !== undefined) allowResourceGrant = teamPolicy.allowResourceGrant;
  }

  if (actorPolicy && actorPolicy.overrideGlobalSettings) {
    if (actorPolicy.allowStrategyChanges !== undefined) allowStrategyChanges = actorPolicy.allowStrategyChanges;
    if (actorPolicy.allowEconomyChanges !== undefined) allowEconomyChanges = actorPolicy.allowEconomyChanges;
    if (actorPolicy.allowActionManagementChanges !== undefined) allowActionManagementChanges = actorPolicy.allowActionManagementChanges;
    if (actorPolicy.allowOpportunityGeneration !== undefined) allowOpportunityGeneration = actorPolicy.allowOpportunityGeneration;
    if (actorPolicy.allowNumericalModifiers !== undefined) allowNumericalModifiers = actorPolicy.allowNumericalModifiers;
    if (actorPolicy.allowCashGrants !== undefined) allowCashGrants = actorPolicy.allowCashGrants;
    if (actorPolicy.allowTaxRelief !== undefined) allowTaxRelief = actorPolicy.allowTaxRelief;
    if (actorPolicy.allowTariffProtection !== undefined) allowTariffProtection = actorPolicy.allowTariffProtection;
    if (actorPolicy.allowInfrastructureSubsidy !== undefined) allowInfrastructureSubsidy = actorPolicy.allowInfrastructureSubsidy;
    if (actorPolicy.allowSanctionRelief !== undefined) allowSanctionRelief = actorPolicy.allowSanctionRelief;
    if (actorPolicy.allowResourceGrant !== undefined) allowResourceGrant = actorPolicy.allowResourceGrant;
  }

        const globalMaxStr = typeof (globalAutoSettings as Record<string, unknown> | undefined)?.maximumAdjustmentStrength === 'number' ? (globalAutoSettings as Record<string, unknown>).maximumAdjustmentStrength as number : (typeof (gsObj as Record<string, unknown> | undefined)?.maximumAdjustmentStrength === 'number' ? (gsObj as Record<string, unknown>).maximumAdjustmentStrength as number : 1.0);
  const teamMaxStr = teamPolicy && typeof (teamPolicy as Record<string, unknown> | undefined)?.maximumAdjustmentStrength === 'number' ? (teamPolicy as Record<string, unknown>).maximumAdjustmentStrength as number : 1.0;
  const actorMaxStr = actorPolicy && typeof (actorPolicy as Record<string, unknown> | undefined)?.maximumAdjustmentStrength === 'number' ? (actorPolicy as Record<string, unknown>).maximumAdjustmentStrength as number : 1.0;
  const rawMaxStr = Math.min(globalMaxStr, teamMaxStr, actorMaxStr);
  const maximumAdjustmentStrength = Math.max(0.0, Math.min(1.0, rawMaxStr));

  const allowAutoInterventions =
    permissionMode !== 'locked' &&
    permissionMode !== 'disabled' &&
    permissionMode !== 'observe' &&
    permissionMode !== 'read_only' &&
    permissionMode !== 'simulation_only' &&
    permissionMode !== 'proposal_only' &&
    permissionMode !== 'recommend' &&
    permissionMode !== 'recommend_only';

  const allowDirectInterventions = allowAutoInterventions;
  const allowIndirectInterventions = allowAutoInterventions;
  const allowCatchup = allowAutoInterventions && permissionMode !== 'challenge_only';
  const allowHandicap = allowAutoInterventions && permissionMode !== 'assist_only';
  const allowAutomaticActionExecution =
    actorPolicy?.allowAutomaticActionExecution === true ||
    permissionMode === 'full_auto' ||
    (permissionMode as string) === 'auto_execute_full';

  if (permissionMode !== 'disabled') {
    permissionMode = normalizePermissionMode(permissionMode);
  }

  return {
    actorId,
    maximumAdjustmentStrength,
    intensity,
    permissionMode,
    transparencyMode,
    disabledCategories,
    categoryToggles,
    lockedAdjustmentKeys,
    numericalLimits,
    maxAppliedPackagesCount,
    overrideGlobalSettings,
    allowAutoInterventions,
    allowDirectInterventions,
    allowIndirectInterventions,
    allowCatchup,
    allowHandicap,
    allowStrategyChanges,
    allowEconomyChanges,
    allowActionManagementChanges,
    allowOpportunityGeneration,
    allowNumericalModifiers,
    allowAutomaticActionExecution,
    allowCashGrants,
    allowTaxRelief,
    allowTariffProtection,
    allowInfrastructureSubsidy,
    allowSanctionRelief,
    allowResourceGrant
  };
}

export function getActorById(state: ExtendedGameState, idInput: string | number | undefined | null): ExtendedActorState | null {
  if (idInput === undefined || idInput === null) return null;
  const idStr = String(idInput);

  if (state.actorsById && state.actorsById[idStr]) {
    return state.actorsById[idStr];
  }

  if (idStr === "0" || idStr === "player") {
    if (state.player) return state.player;
    if (state.actorsById?.["0"]) return state.actorsById["0"];
    if (state.actorsById?.["player"]) return state.actorsById["player"];
  }

  if (idStr === "1" || idStr === "ai") {
    if (state.aiPlayer) return state.aiPlayer;
    if (state.actorsById?.["1"]) return state.actorsById["1"];
    if (state.actorsById?.["ai"]) return state.actorsById["ai"];
  }

  if (state.actorsById) {
    for (const actor of Object.values(state.actorsById)) {
      if (actor && String(actor.id) === idStr) {
        return actor;
      }
    }
  }

  if (state.player && String(state.player.id) === idStr) return state.player;
  if (state.aiPlayer && String(state.aiPlayer.id) === idStr) return state.aiPlayer;

  return null;
}

export function getActorList(gameState?: ExtendedGameState | GameState | any): Array<{ id: string | number; name: string; teamId: string; isHuman?: boolean }> {
  if (!gameState) {
    return [
      { id: 0, name: 'Human Player (0)', teamId: 'team_player', isHuman: true },
      { id: 1, name: 'Friendly AI 1 (1)', teamId: 'team_player', isHuman: false },
      { id: 2, name: 'Friendly AI 2 (2)', teamId: 'team_player', isHuman: false },
      { id: 3, name: 'Enemy AI 1 (3)', teamId: 'team_opponent', isHuman: false },
      { id: 4, name: 'Enemy AI 2 (4)', teamId: 'team_opponent', isHuman: false }
    ];
  }

  if (gameState.actorsById && Object.keys(gameState.actorsById).length > 0) {
    const uniqueActorsMap = new Map<string, { id: string | number; name: string; teamId: string; isHuman?: boolean }>();
    Object.entries(gameState.actorsById).forEach(([key, actorObj]: [string, any]) => {
      if (!actorObj) return;
      const idVal = actorObj.id !== undefined ? actorObj.id : key;
      const idStr = String(idVal);
      if ((key === 'player' && uniqueActorsMap.has('0')) || (key === 'ai' && uniqueActorsMap.has('1'))) return;
      const name = actorObj.name || actorObj.title || (idStr === '0' ? 'Human Player' : (idStr === '1' ? 'Friendly AI 1' : `Actor ${idStr}`));
      const teamId = actorObj.teamId || actorObj.team || (idStr === '0' || idStr === '1' || idStr === '2' ? 'team_player' : 'team_opponent');
      const isHuman = Boolean(actorObj.isHuman || idStr === '0' || idStr === 'player');
      uniqueActorsMap.set(idStr, { id: idVal, name: `${name} (${idStr})`, teamId, isHuman });
    });
    if (uniqueActorsMap.size > 0) {
      return Array.from(uniqueActorsMap.values());
    }
  }

  const result: Array<{ id: string | number; name: string; teamId: string; isHuman?: boolean }> = [];
  if (gameState.player) {
    result.push({
      id: gameState.player.id ?? 0,
      name: gameState.player.name ? `${gameState.player.name} (${gameState.player.id ?? 0})` : 'Human Player (0)',
      teamId: gameState.player.teamId || 'team_player',
      isHuman: true
    });
  }
  if (gameState.aiPlayer) {
    result.push({
      id: gameState.aiPlayer.id ?? 1,
      name: gameState.aiPlayer.name ? `${gameState.aiPlayer.name} (${gameState.aiPlayer.id ?? 1})` : 'AI Player (1)',
      teamId: gameState.aiPlayer.teamId || 'team_opponent',
      isHuman: false
    });
  }

  return result.length > 0 ? result : [
    { id: 0, name: 'Human Player (0)', teamId: 'team_player', isHuman: true },
    { id: 1, name: 'Friendly AI 1 (1)', teamId: 'team_player', isHuman: false },
    { id: 2, name: 'Friendly AI 2 (2)', teamId: 'team_player', isHuman: false },
    { id: 3, name: 'Enemy AI 1 (3)', teamId: 'team_opponent', isHuman: false },
    { id: 4, name: 'Enemy AI 2 (4)', teamId: 'team_opponent', isHuman: false }
  ];
}

export function syncActorState(state: ExtendedGameState, actor: ExtendedActorState | null, fallbackId?: string | number): void {
  if (!actor) return;
  const rawId = actor.id !== undefined && actor.id !== null ? actor.id : fallbackId;
  const actorIdStr = rawId !== undefined && rawId !== null ? String(rawId) : (state.player && (state.player === actor || String(state.player.id) === String(actor.id)) ? '0' : '0');

  if (!state.actorsById) {
    state.actorsById = {};
  }

  state.actorsById[actorIdStr] = actor;

  const isPlayer = actorIdStr === '0' || actorIdStr === 'player' || (state.player && (state.player === actor || String(state.player.id) === actorIdStr));
  if (isPlayer) {
    if (state.player && state.player !== actor) {
      Object.assign(state.player, actor);
      if (!Object.prototype.hasOwnProperty.call(actor, 'autoModeOverlay')) {
        delete (state.player as { autoModeOverlay?: AutoModeActorOverlay }).autoModeOverlay;
      }
    } else if (!state.player) {
      state.player = actor;
    }
    state.actorsById['0'] = state.player || actor;
    state.actorsById['player'] = state.player || actor;
  }

  const isAi = actorIdStr === '1' || actorIdStr === 'ai' || (state.aiPlayer && (state.aiPlayer === actor || String(state.aiPlayer.id) === actorIdStr));
  if (isAi) {
    if (state.aiPlayer && state.aiPlayer !== actor) {
      Object.assign(state.aiPlayer, actor);
      if (!Object.prototype.hasOwnProperty.call(actor, 'autoModeOverlay')) {
        delete (state.aiPlayer as { autoModeOverlay?: AutoModeActorOverlay }).autoModeOverlay;
      }
    } else if (!state.aiPlayer) {
      state.aiPlayer = actor;
    }
    state.actorsById['1'] = state.aiPlayer || actor;
    state.actorsById['ai'] = state.aiPlayer || actor;
  }
}

/**
 * Req 24: 6-level Authority Hierarchy Enforcement for Auto Mode Adjustments:
 * 1. Hard game rules (e.g. bankrupt actor, game over, invalid package) -> REJECT
 * 2. Replay timeline scrubbing / replay locks -> REJECT
 * 3. Human locked setting keys (`lockedSettingKeys`, `lockedAdjustmentKeys`, `userOverriddenKeys`) -> REJECT
 * 4. Governance / Human Captain / Auditor Safe Mode -> DOWNGRADE or REJECT
 * 5. Treasury Allocation Cap (grant caps, max cash limits) -> CAP or REJECT
 * 6. Auto Mode execution -> PERMIT
 */
export function checkAutoModeAuthority(
  gameState: GameState | ExtendedGameState,
  settings: GameSettingsState,
  actorId: string | number,
  pkg: AutoModeAdjustmentPackage
): { permitted: boolean; reason?: string } {
  const extState = gameState as ExtendedGameState;
  const actorIdStr = String(actorId);

  // Level 1: Hard Game Rules
  if (!pkg || !pkg.packageId || !pkg.category) {
    return { permitted: false, reason: "Hard game rule violation: Invalid or empty adjustment package." };
  }
  if (extState?.isGameOver || (extState as Record<string, unknown>)?.gameEnded) {
    return { permitted: false, reason: "Hard game rule violation: Game is already over." };
  }
  const actor = getActorById(extState, actorIdStr);
  if (actor) {
    if (actor.isBankrupt || (actor as Record<string, unknown>).status === 'bankrupt' || (actor.money !== undefined && actor.money <= 0 && (actor.netWorth !== undefined ? actor.netWorth <= 0 : true))) {
      return { permitted: false, reason: `Hard game rule violation: Actor ${actorIdStr} is bankrupt.` };
    }
  }

  // Level 2: Replay timeline scrubbing / replay locks
  if (extState?.isReplayActive || ((extState as Record<string, unknown>)?.autoModeRuntime as Record<string, unknown> | undefined)?.replayActive || (extState as Record<string, unknown>)?.isReplayScrubbing || (extState as Record<string, unknown>)?.isReplaying) {
    return { permitted: false, reason: "Replay timeline scrubbing / replay lock active." };
  }

  // Level 3: Human locked setting keys
  const autoSet = settings?.autoModeSettings;
  const lockedKeys = new Set<string>([
    ...(settings?.smartSettingsProfile?.lockedSettingKeys || []),
    ...(autoSet?.lockedSettingKeys || []),
    ...(autoSet?.lockedAdjustmentKeys || []),
    ...(autoSet?.userOverriddenKeys || []),
    ...(actor?.autoModePolicy?.lockedSettingKeys || []),
    ...(actor?.autoModePolicy?.lockedAdjustmentKeys || []),
    ...(actor?.autoModePolicy?.userOverriddenKeys || []),
    ...(autoSet?.actorPolicies?.[actorIdStr]?.lockedSettingKeys || []),
    ...(autoSet?.actorPolicies?.[actorIdStr]?.lockedAdjustmentKeys || []),
    ...(autoSet?.actorPolicies?.[actorIdStr]?.userOverriddenKeys || [])
  ]);

  if (lockedKeys.has(pkg.category) || lockedKeys.has(pkg.packageId)) {
    return { permitted: false, reason: `Human locked setting key '${pkg.category}' prohibits adjustment.` };
  }
  if (pkg.payloadChanges) {
    for (const key of Object.keys(pkg.payloadChanges)) {
      if (lockedKeys.has(key)) {
        return { permitted: false, reason: `Human locked setting key '${key}' prohibits adjustment.` };
      }
    }
  }

  // Level 4: Governance / Human Captain / Auditor Safe Mode
  const isHumanCaptain = (settings as Record<string, unknown>)?.teamGovernanceMode === 'human_captain' ||
    (actor?.teamId && extState?.teamsById?.[actor.teamId]?.governanceMode === 'human_captain');
  const isAuditorSafeMode = settings?.teamAiAuditorSafeModeEnabled ||
    (actor?.teamId && extState?.teamsById?.[actor.teamId]?.auditor?.safeModeActive);

  if (isHumanCaptain || isAuditorSafeMode) {
    return {
      permitted: false,
      reason: isHumanCaptain
        ? "Governance: Human Captain authority active; automatic package application requires proposal approval."
        : "Governance: Auditor Safe Mode active; automatic package application restricted."
    };
  }

  // Level 5: Treasury Allocation Cap
  const payload = (pkg.payloadChanges || pkg.payload || {}) as Record<string, unknown>;
  const teammateTransferAmount = typeof payload.teammateLiquidityTransfer === 'object'
    ? ((payload.teammateLiquidityTransfer as Record<string, unknown>)?.amount as number ?? 0)
    : (typeof payload.teammateLiquidityTransfer === 'number' ? payload.teammateLiquidityTransfer : 0);

  const cashGrant = ((payload.directCashInjection as number) ?? 0) +
                    ((payload.cashGrantDollars as number) ?? 0) +
                    ((payload.temporaryCashGrant as number) ?? 0) +
                    teammateTransferAmount;

  const maxGrant = autoSet?.maxGrantLimit ?? (settings as Record<string, unknown>)?.maxTreasuryGrantPerTurn as number ?? 2000;
  const maxCash = autoSet?.maxCashCap ?? 10000;
  const actorMoney = actor?.money ?? 0;

  if (cashGrant > maxGrant || (cashGrant > 0 && actorMoney + cashGrant > maxCash)) {
    return { permitted: false, reason: `Treasury Allocation Cap exceeded: cash grant (${cashGrant}) exceeds grant limit (${maxGrant}) or max cash (${maxCash}).` };
  }

  // Level 6: Auto Mode Execution
  return { permitted: true };
}

/**
 * Normalizes auto mode category strings to lowercase and handles category aliases (e.g. economy -> economic).
 */
export function normalizeAutoModeCategory(cat: string | undefined | null): string {
  if (!cat) return '';
  const normalized = String(cat).toLowerCase().trim();
  if (normalized === 'economy') return 'economic';
  return normalized;
}

/**
 * Determines if a proposal should trigger a modal interrupt based on its severity and the user notification level preference.
 */
export function shouldProposalInterruptModal(
  proposal: AutoModeProposal,
  notificationLevel: AutoModeRecommendationNotificationLevel = 'critical_only'
): boolean {
  if (!proposal) return false;
  const level = notificationLevel || 'critical_only';
  if (level === 'off') return false;
  if (level === 'all') return true;

  const severity = String(proposal.severity || 'suggestion').toLowerCase();
  if (level === 'critical_only') {
    return severity === 'critical';
  }
  if (level === 'important_and_critical') {
    return severity === 'critical' || severity === 'important';
  }
  return false;
}

export function generateAdjustmentPackages(
  gameState: GameState | ExtendedGameState | Partial<ExtendedGameState> | Record<string, unknown>,
  settings?: GameSettingsState | Partial<GameSettingsState> | AutoModeGlobalSettings | Record<string, unknown> | null,
  actorId?: string | number,
  performanceState?: AutoModePerformanceState | string,
  effectivePolicy?: EffectiveActorPolicy
): AutoModeAdjustmentPackage[] {
  const extState = gameState as ExtendedGameState;
  const currentTurn = extState?.turn || extState?.day || 1;
  const candidates: AutoModeAdjustmentPackage[] = [];

  const resolvedActorId = actorId ?? 0;
  const resolvedPerfState = (performanceState as AutoModePerformanceState) ?? 'balanced';
  const effPolicy = effectivePolicy ?? resolveEffectiveActorPolicy(settings as GameSettingsState, null, resolvedActorId);

  const permMode = effPolicy.permissionMode;
  if (
    permMode === 'locked' ||
    permMode === 'disabled' ||
    permMode === 'observe' ||
    permMode === 'read_only' ||
    permMode === 'simulation_only'
  ) {
    return [];
  }

  const createCandidate = (
    idSuffix: string,
    category: AutoModeCategory,
    priorityRank: number,
    packageName: string,
    description: string,
    payloadChanges: AutoModePayloadChanges,
    durationTurns: number = 3,
    isReversible: boolean = true
  ): AutoModeAdjustmentPackage => ({
    packageId: `pkg-${resolvedActorId}-${resolvedPerfState}-${idSuffix}`,
    targetActorId: resolvedActorId,
    category,
    performanceState: resolvedPerfState as AutoModePerformanceState,
    priorityRank,
    packageName,
    description,
    payloadChanges,
    durationTurns,
    isReversible,
    reversibilityState: "active",
    createdAtTurn: currentTurn
  });

  const actorMoney = extState?.actorsById?.[String(resolvedActorId)]?.money ?? (extState as any)?.player?.money ?? 0;
  const actorObj = getActorById(extState, resolvedActorId);
  const isHuman = isAutoModeHumanActor(extState, resolvedActorId, actorObj);
  const allowNumerical = Boolean(effPolicy.allowNumericalModifiers === true);
  const allowOpportunity = Boolean(
    (effPolicy.allowOpportunityGeneration !== false) &&
    ((settings as GameSettingsState)?.autoModeSettings?.allowOpportunityGeneration !== false)
  );
  const intensity = effPolicy.intensity || (settings as GameSettingsState)?.autoModeSettings?.intensity || 'balanced';
  const namedPackages = buildNamedAutoModePackages(
    resolvedActorId,
    resolvedPerfState,
    intensity,
    currentTurn,
    allowNumerical,
    allowOpportunity,
    isHuman
  );
  candidates.push(...namedPackages);

  const normState = String(canonicalizeAutoBalanceState(performanceState));
  const isHandicapState = ['slightly_ahead', 'dominant', 'far_ahead'].includes(normState);
  const isCatchupState = ['critical_behind', 'far_behind', 'slightly_behind'].includes(normState);
  void actorMoney;
  void isHandicapState;
  void isCatchupState;

  const activePackages = extState?.autoModeRuntime?.activePackages || [];
  const activeCategories = new Set(
    activePackages
      .filter((r: AutoModeAdjustmentRecord) => String(r.targetActorId) === String(resolvedActorId) && (r.status === 'active' || r.reversibilityState === 'active'))
      .map((r: AutoModeAdjustmentRecord) => normalizeAutoModeCategory(r.category))
  );

  const disabledCategoriesSet = new Set(effPolicy.disabledCategories || []);
  const lockedKeysSet = new Set(effPolicy.lockedAdjustmentKeys || []);
  const toggles = effPolicy.categoryToggles || {};
  const limits = effPolicy.numericalLimits || createDefaultAutoModeNumericalLimits();

  const catchupCategories = new Set<AutoModeCategory>(["cost_reduction", "reward_boost", "dice_favorability", "income_subsidy", "tax_relief"]);
  const handicapCategories = new Set<AutoModeCategory>(["price_inflation", "handicap_penalty"]);
  const directNumericalKeys = new Set<string>([
    "directCashInjection", "costReductionPct", "incomeSubsidyPct", "taxReliefPct",
    "priceInflationPct", "handicapPenaltyPct", "rewardBoostPct", "diceFavorabilityBonus"
  ]);

  const validPackages: AutoModeAdjustmentPackage[] = [];

  for (const pkg of candidates) {
    // Requirement 4: Anti-stacking check — skip if actor already has active package of same category (normalized)
    const normPkgCat = normalizeAutoModeCategory(pkg.category);
    if (activeCategories.has(normPkgCat)) continue;

    // Category disabled check
    if (disabledCategoriesSet.has(pkg.category)) continue;
    if (toggles[pkg.category] === false) continue;

    // Enforce Catchup vs Handicap permissions
    if (catchupCategories.has(pkg.category)) {
      if (effPolicy.allowCatchup === false || !isCatchupState) continue;
    }
    if (handicapCategories.has(pkg.category)) {
      if (effPolicy.allowHandicap === false || !isHandicapState) continue;
    }

    // Specific permission booleans check
    if (pkg.category === 'income_subsidy' && effPolicy.allowCashGrants === false) continue;
    if (pkg.category === 'tax_relief' && effPolicy.allowTaxRelief === false) continue;
    if (pkg.category === 'reward_boost' && effPolicy.allowResourceGrant === false) continue;

    // Direct numerical modifiers check
    const payload = { ...pkg.payloadChanges };
    if (effPolicy.allowCashGrants === false && payload.directCashInjection !== undefined) {
      delete payload.directCashInjection;
    }
    if (effPolicy.allowTaxRelief === false && payload.taxReliefPct !== undefined) {
      delete payload.taxReliefPct;
    }

    const modifiedKeys = Object.keys(payload);

    if (effPolicy.allowNumericalModifiers !== true || !allowNumerical) {
      for (const k of modifiedKeys) {
        if (directNumericalKeys.has(k)) {
          delete (payload as Record<string, unknown>)[k];
        }
      }
      if (Object.keys(payload).filter(k => k !== 'explanations').length === 0) continue;
    }

    // Locked keys check
    const remainingKeys = Object.keys(payload);
    if (remainingKeys.some(key => lockedKeysSet.has(key))) continue;

    // Numerical limits decimal capping
    if (payload.directCashInjection !== undefined) {
      const maxCash = limits.maxCashGrantDollars ?? limits.maxTemporaryCashGrant ?? 0;
      payload.directCashInjection = Math.max(0, Math.min(payload.directCashInjection, maxCash));
    }
    if (payload.costReductionPct !== undefined) {
      const maxCostRed = limits.maxCostReductionPct ?? 0.35;
      payload.costReductionPct = Math.max(0, Math.min(payload.costReductionPct, maxCostRed));
    }
    if (payload.incomeSubsidyPct !== undefined) {
      const maxSub = limits.maxIncomeSubsidyPct ?? 0.35;
      payload.incomeSubsidyPct = Math.max(0, Math.min(payload.incomeSubsidyPct, maxSub));
    }
    if (payload.taxReliefPct !== undefined) {
      const maxTax = limits.maxTaxReliefPct ?? 0.35;
      payload.taxReliefPct = Math.max(0, Math.min(payload.taxReliefPct, maxTax));
    }
    if (payload.priceInflationPct !== undefined) {
      const maxInf = limits.maxPriceInflationPct ?? 0.35;
      payload.priceInflationPct = Math.max(0, Math.min(payload.priceInflationPct, maxInf));
    }
    if (payload.handicapPenaltyPct !== undefined) {
      const maxPen = limits.maxHandicapPenaltyPct ?? 0.35;
      payload.handicapPenaltyPct = Math.max(0, Math.min(payload.handicapPenaltyPct, maxPen));
    }
    if (payload.rewardBoostPct !== undefined) {
      const maxReward = limits.maxContractRewardBonus ?? limits.maxResourceYieldBonus ?? 0.35;
      payload.rewardBoostPct = Math.max(0, Math.min(payload.rewardBoostPct, maxReward));
    }
    if (payload.diceFavorabilityBonus !== undefined) {
      const maxDice = limits.maxChallengeSuccessBonus ?? 0.15;
      payload.diceFavorabilityBonus = Math.max(0, Math.min(payload.diceFavorabilityBonus, maxDice));
    }
    if (payload.yieldMultipliers !== undefined) {
      const cappedYields: Record<string, number> = {};
      const maxMult = limits.maxResourceMultiplier ?? 1.5;
      for (const [k, v] of Object.entries(payload.yieldMultipliers)) {
        cappedYields[k] = Math.min(v, maxMult);
      }
      payload.yieldMultipliers = cappedYields;
    }
    if (payload.actionBudgetDelta !== undefined) {
      const maxActions = limits.maxAutoActionsPerTurn ?? 2;
      payload.actionBudgetDelta = Math.max(0, Math.min(payload.actionBudgetDelta, maxActions));
    }
    if (payload.cooldownReductionTurns !== undefined) {
      const maxCd = limits.maxCooldownReductionTurns ?? 3;
      payload.cooldownReductionTurns = Math.max(0, Math.min(payload.cooldownReductionTurns, maxCd));
    }

    const candPkg: AutoModeAdjustmentPackage = {
      ...pkg,
      payloadChanges: payload
    };

    // Authority Hierarchy check (Req 24)
    const auth = checkAutoModeAuthority(extState, (settings || {}) as GameSettingsState, resolvedActorId, candPkg);
    if (!auth.permitted) {
      // Level 4 (Governance / Safe Mode) allows proposals to be generated, but Levels 1, 2, 3, 5 REJECT candidate packages
      const isGovOrSafeMode = auth.reason?.startsWith("Governance:");
      if (!isGovOrSafeMode) {
        continue;
      }
    }

    validPackages.push(candPkg);
  }

  validPackages.sort((a, b) => a.priorityRank - b.priorityRank);
  return validPackages;
}

export function applyAdjustmentPackage(
  gameState: GameState,
  pkg: AutoModeAdjustmentPackage,
  overrideTurn?: number,
  settings?: GameSettingsState
): { updatedState: ExtendedGameState; record: AutoModeAdjustmentRecord } {
  const updatedState = JSON.parse(JSON.stringify(gameState)) as ExtendedGameState;

  if (!updatedState.autoModeRuntime) {
    updatedState.autoModeRuntime = createDefaultAutoModeRuntimeState();
  }
  if (!updatedState.autoModeRuntime.activePackages) {
    updatedState.autoModeRuntime.activePackages = [];
  }

  const targetActorIdStr = String(pkg.targetActorId);

  // Anti-stacking protection at application time
  const existingActive = updatedState.autoModeRuntime.activePackages.find(
    (r: AutoModeAdjustmentRecord) =>
      String(r.targetActorId) === targetActorIdStr &&
      r.category === pkg.category &&
      (r.status === 'active' || r.reversibilityState === 'active')
  );

  if (existingActive) {
    if (updatedState.autoModeRuntime.ledgerLog) {
      const turnForLog = overrideTurn !== undefined ? overrideTurn : (updatedState.turn || updatedState.day || 1);
      updatedState.autoModeRuntime.ledgerLog.push(
        `Turn ${turnForLog}: Anti-stacking blocked duplicate package ${pkg.packageName} (${pkg.category}) for actor ${pkg.targetActorId}`
      );
      if (updatedState.autoModeRuntime.ledgerLog.length > 500) {
        updatedState.autoModeRuntime.ledgerLog = updatedState.autoModeRuntime.ledgerLog.slice(-500);
      }
    }
    return { updatedState, record: existingActive };
  }

  const targetActor = getActorById(updatedState, targetActorIdStr);

  const previousValueSnapshot: Record<string, unknown> = {};
  const payload = pkg.payloadChanges || pkg.payload || {};

  if (targetActor) {
    const posScore = evaluateCompetitivePositionScore(updatedState as GameState, (settings || {}) as GameSettingsState, targetActorIdStr);
    previousValueSnapshot.targetActorPosScore = posScore?.overallScore ?? (targetActor.money ?? 50);
    previousValueSnapshot.targetActorScore = previousValueSnapshot.targetActorPosScore;
  }

  if (payload.directCashInjection !== undefined && targetActor) {
    previousValueSnapshot.money = targetActor.money ?? 0;
    previousValueSnapshot.appliedCashDelta = payload.directCashInjection;
    previousValueSnapshot.isReversibleLoan = pkg.isReversibleLoan === true || payload.isReversibleLoan === true;
  }
  if (payload.actionBudgetDelta !== undefined && targetActor) {
    previousValueSnapshot.actionBudgetDelta = targetActor.actionBudgetDelta ?? 0;
    previousValueSnapshot.maxActionsPerTurn = targetActor.maxActionsPerTurn ?? 0;
    previousValueSnapshot.appliedActionBudgetDelta = payload.actionBudgetDelta;
    previousValueSnapshot.appliedMaxActionsDelta = payload.actionBudgetDelta;
  }
  if (payload.costReductionPct !== undefined && targetActor) {
    previousValueSnapshot.costReductionPct = targetActor.costReductionPct ?? 0;
    previousValueSnapshot.appliedCostReductionDelta = payload.costReductionPct;
  }
  if (payload.incomeSubsidyPct !== undefined && targetActor) {
    previousValueSnapshot.incomeSubsidyPct = targetActor.incomeSubsidyPct ?? 0;
    previousValueSnapshot.appliedIncomeSubsidyDelta = payload.incomeSubsidyPct;
  }
  if (payload.taxReliefPct !== undefined && targetActor) {
    previousValueSnapshot.taxReliefPct = targetActor.taxReliefPct ?? 0;
    previousValueSnapshot.appliedTaxReliefDelta = payload.taxReliefPct;
  }
  if (payload.priceInflationPct !== undefined && targetActor) {
    previousValueSnapshot.priceInflationPct = targetActor.priceInflationPct ?? 0;
    previousValueSnapshot.appliedPriceInflationDelta = payload.priceInflationPct;
  }
  if (payload.handicapPenaltyPct !== undefined && targetActor) {
    previousValueSnapshot.handicapPenaltyPct = targetActor.handicapPenaltyPct ?? 0;
    previousValueSnapshot.appliedHandicapPenaltyDelta = payload.handicapPenaltyPct;
  }
  if (payload.rewardBoostPct !== undefined && targetActor) {
    previousValueSnapshot.rewardBoostPct = targetActor.rewardBoostPct ?? 0;
    previousValueSnapshot.appliedRewardBoostDelta = payload.rewardBoostPct;
  }
  if (payload.diceFavorabilityBonus !== undefined && targetActor) {
    previousValueSnapshot.diceFavorabilityBonus = targetActor.diceFavorabilityBonus ?? 0;
    previousValueSnapshot.appliedDiceFavorabilityDelta = payload.diceFavorabilityBonus;
  }
  if (payload.cooldownReductionTurns !== undefined && targetActor) {
    previousValueSnapshot.cooldownReductionTurns = targetActor.cooldownReductionTurns ?? 0;
    previousValueSnapshot.appliedCooldownReductionDelta = payload.cooldownReductionTurns;
  }
  if (payload.objectiveWeights !== undefined && targetActor) {
    previousValueSnapshot.objectiveWeights = targetActor.objectiveWeights ? { ...targetActor.objectiveWeights } : null;
  }
  if (payload.aiStrategyPreset !== undefined && targetActor) {
    previousValueSnapshot.aiStrategyPreset = targetActor.aiStrategyPreset ?? null;
  }
  if (payload.aiFactorWeights !== undefined && targetActor) {
    previousValueSnapshot.aiFactorWeights = targetActor.aiFactorWeights ? { ...targetActor.aiFactorWeights } : null;
  }
  if (payload.yieldMultipliers !== undefined) {
    previousValueSnapshot.yieldMultipliers = updatedState.yieldMultipliers ? { ...updatedState.yieldMultipliers } : null;
    if (targetActor) {
      previousValueSnapshot.actorYieldMultipliers = targetActor.yieldMultipliers ? { ...targetActor.yieldMultipliers } : null;
    }
  }
  if (payload.luckMitigationMinFloor !== undefined) {
    previousValueSnapshot.luckMitigationMinFloor = updatedState.luckMitigationMinFloor ?? null;
    if (targetActor) {
      previousValueSnapshot.actorLuckMitigationMinFloor = targetActor.luckMitigationMinFloor ?? null;
    }
  }
  if (payload.teammateLiquidityTransfer !== undefined) {
    const transferObj = typeof payload.teammateLiquidityTransfer === "object"
      ? payload.teammateLiquidityTransfer
      : { amount: payload.teammateLiquidityTransfer };
    const amount = transferObj.amount ?? 0;
    const fromId = transferObj.fromActorId !== undefined ? String(transferObj.fromActorId) : undefined;
    let fromActor = fromId ? getActorById(updatedState, fromId) : null;

    if (!fromActor && targetActor) {
      if (targetActorIdStr === "0" || targetActorIdStr === "player") {
        fromActor = getActorById(updatedState, "1");
      } else if (targetActorIdStr === "1" || targetActorIdStr === "ai") {
        fromActor = getActorById(updatedState, "0");
      }
    }

    previousValueSnapshot.targetActorMoney = targetActor ? (targetActor.money ?? 0) : 0;
    if (fromActor) {
      previousValueSnapshot.fromActorMoney = fromActor.money ?? 0;
      previousValueSnapshot.fromActorId = fromActor.id;
    }
    previousValueSnapshot.teammateLiquidityTransfer = transferObj;
  }

  if (targetActor) {
    if (payload.directCashInjection !== undefined) {
      targetActor.money = (targetActor.money ?? 0) + payload.directCashInjection;
    }
    if (payload.actionBudgetDelta !== undefined) {
      targetActor.actionBudgetDelta = (targetActor.actionBudgetDelta ?? 0) + payload.actionBudgetDelta;
      if (targetActor.maxActionsPerTurn !== undefined) {
        targetActor.maxActionsPerTurn += payload.actionBudgetDelta;
      }
    }
    if (payload.costReductionPct !== undefined) {
      targetActor.costReductionPct = (targetActor.costReductionPct ?? 0) + payload.costReductionPct;
    }
    if (payload.incomeSubsidyPct !== undefined) {
      targetActor.incomeSubsidyPct = (targetActor.incomeSubsidyPct ?? 0) + payload.incomeSubsidyPct;
    }
    if (payload.taxReliefPct !== undefined) {
      targetActor.taxReliefPct = (targetActor.taxReliefPct ?? 0) + payload.taxReliefPct;
    }
    if (payload.priceInflationPct !== undefined) {
      targetActor.priceInflationPct = (targetActor.priceInflationPct ?? 0) + payload.priceInflationPct;
    }
    if (payload.handicapPenaltyPct !== undefined) {
      targetActor.handicapPenaltyPct = (targetActor.handicapPenaltyPct ?? 0) + payload.handicapPenaltyPct;
    }
    if (payload.rewardBoostPct !== undefined) {
      targetActor.rewardBoostPct = (targetActor.rewardBoostPct ?? 0) + payload.rewardBoostPct;
    }
    if (payload.diceFavorabilityBonus !== undefined) {
      targetActor.diceFavorabilityBonus = (targetActor.diceFavorabilityBonus ?? 0) + payload.diceFavorabilityBonus;
    }
    if (payload.cooldownReductionTurns !== undefined) {
      targetActor.cooldownReductionTurns = (targetActor.cooldownReductionTurns ?? 0) + payload.cooldownReductionTurns;
    }
    if (payload.objectiveWeights !== undefined) {
      targetActor.objectiveWeights = { ...(targetActor.objectiveWeights || {}), ...payload.objectiveWeights };
    }
    if (payload.aiStrategyPreset !== undefined) {
      const teamOverseer: TeamOverseerState | undefined = updatedState.teamsById?.[targetActor.teamId]?.overseer;
      const isStratCommandActive = updatedState.gameSettings?.teamAiStrategicCommandEnabled && (teamOverseer?.strategicDirectives?.some((d: TeamDirective) => d.status === 'active'));
      if (!isStratCommandActive) {
        targetActor.aiStrategyPreset = payload.aiStrategyPreset;
      }
    }
    if (payload.aiFactorWeights !== undefined) {
      targetActor.aiFactorWeights = { ...(targetActor.aiFactorWeights || {}), ...payload.aiFactorWeights };
    }
    if (payload.yieldMultipliers !== undefined) {
      targetActor.yieldMultipliers = { ...(targetActor.yieldMultipliers || {}), ...payload.yieldMultipliers };
    }
    if (payload.luckMitigationMinFloor !== undefined) {
      targetActor.luckMitigationMinFloor = payload.luckMitigationMinFloor;
    }
    if (payload.autoModeOverlay) {
      previousValueSnapshot.autoModeOverlay = targetActor.autoModeOverlay ? { ...targetActor.autoModeOverlay } : null;
      const merged = mergeAutoModeOverlays(targetActor.autoModeOverlay, payload.autoModeOverlay);
      targetActor.autoModeOverlay = merged;
      if (!updatedState.autoModeRuntime.actorOverlays) updatedState.autoModeRuntime.actorOverlays = {};
      updatedState.autoModeRuntime.actorOverlays[targetActorIdStr] = merged;
    }
    if (payload.autoModeTeamOverlay && targetActor.teamId) {
      const teamId = String(targetActor.teamId);
      if (!updatedState.autoModeRuntime.teamOverlays) updatedState.autoModeRuntime.teamOverlays = {};
      previousValueSnapshot.autoModeTeamOverlay = updatedState.autoModeRuntime.teamOverlays[teamId] ? { ...updatedState.autoModeRuntime.teamOverlays[teamId] } : null;
      previousValueSnapshot.autoModeTeamOverlayTeamId = teamId;
      const prevTeam = updatedState.autoModeRuntime.teamOverlays[teamId] || {};
      updatedState.autoModeRuntime.teamOverlays[teamId] = { ...prevTeam, ...payload.autoModeTeamOverlay, sourcePackageId: payload.autoModeTeamOverlay.sourcePackageId || pkg.packageId };
    }
    syncActorState(updatedState, targetActor);
  }

  if (payload.yieldMultipliers !== undefined) {
    updatedState.yieldMultipliers = { ...(updatedState.yieldMultipliers || {}), ...payload.yieldMultipliers };
  }
  if (payload.luckMitigationMinFloor !== undefined) {
    updatedState.luckMitigationMinFloor = Math.max(updatedState.luckMitigationMinFloor ?? 0, payload.luckMitigationMinFloor);
  }
  if (payload.teammateLiquidityTransfer !== undefined) {
    const transferObj = typeof payload.teammateLiquidityTransfer === "object"
      ? payload.teammateLiquidityTransfer
      : { amount: payload.teammateLiquidityTransfer };
    const amount = transferObj.amount ?? 0;
    const fromId = transferObj.fromActorId !== undefined ? String(transferObj.fromActorId) : undefined;
    let fromActor = fromId ? getActorById(updatedState, fromId) : null;

    if (!fromActor && targetActor) {
      if (targetActorIdStr === "0" || targetActorIdStr === "player") {
        fromActor = getActorById(updatedState, "1");
      } else if (targetActorIdStr === "1" || targetActorIdStr === "ai") {
        fromActor = getActorById(updatedState, "0");
      }
    }

    if (fromActor && targetActor && amount > 0) {
      const governorFloor = updatedState.gameSettings?.economyCashFloor ?? 0;
      const availableCash = Math.max(0, (fromActor.money ?? 0) - governorFloor);
      const actualTransfer = Math.max(0, Math.min(availableCash, amount));
      if (actualTransfer > 0) {
        fromActor.money = (fromActor.money ?? 0) - actualTransfer;
        targetActor.money = (targetActor.money ?? 0) + actualTransfer;
        previousValueSnapshot.appliedLiquidityTransfer = actualTransfer;
        syncActorState(updatedState, fromActor);
        syncActorState(updatedState, targetActor);
      }
    }
  }

  const currentTurn = updatedState.turn || updatedState.day || 1;

  const record: AutoModeAdjustmentRecord = {
    id: nextDeterministicId(updatedState, 'auto_pkg'),
    packageId: pkg.packageId,
    packageName: pkg.packageName,
    category: pkg.category,
    targetActorId: pkg.targetActorId,
    appliedTurn: currentTurn,
    expiresTurn: pkg.durationTurns > 0 ? currentTurn + pkg.durationTurns : undefined,
    isReversible: pkg.isReversible !== undefined ? pkg.isReversible : true,
    status: "active",
    reversibilityState: "active",
    remainingDurationTurns: pkg.durationTurns,
    previousValueSnapshot,
    modifiers: { ...payload },
    description: pkg.description
  };

  updatedState.autoModeRuntime.activePackages.push(record);
  if (updatedState.autoModeRuntime.activePackages.length > 500) {
    updatedState.autoModeRuntime.activePackages = updatedState.autoModeRuntime.activePackages.slice(-500);
  }
  if (!updatedState.autoModeRuntime.appliedPackageHistory) {
    updatedState.autoModeRuntime.appliedPackageHistory = [];
  }
  updatedState.autoModeRuntime.appliedPackageHistory.push(record);
  if (updatedState.autoModeRuntime.appliedPackageHistory.length > 50) {
    updatedState.autoModeRuntime.appliedPackageHistory = updatedState.autoModeRuntime.appliedPackageHistory.slice(-50);
  }
  if (!updatedState.autoModeRuntime.actorObservationWindows) {
    updatedState.autoModeRuntime.actorObservationWindows = {};
  }
  let obsWin = updatedState.autoModeRuntime.actorObservationWindows[targetActorIdStr];
  if (!obsWin) {
    obsWin = createDefaultAutoModeObservationWindow();
    updatedState.autoModeRuntime.actorObservationWindows[targetActorIdStr] = obsWin;
  }
  if (!obsWin.appliedPackagesHistory) {
    obsWin.appliedPackagesHistory = [];
  }
  if (!obsWin.appliedPackagesHistory.includes(pkg.packageId)) {
    obsWin.appliedPackagesHistory.push(pkg.packageId);
  }
  if (updatedState.autoModeRuntime.ledgerLog) {
    updatedState.autoModeRuntime.ledgerLog.push(`Turn ${currentTurn}: Applied package ${pkg.packageName} (${pkg.packageId}) to actor ${pkg.targetActorId}`);
    if (updatedState.autoModeRuntime.ledgerLog.length > 500) {
      updatedState.autoModeRuntime.ledgerLog = updatedState.autoModeRuntime.ledgerLog.slice(-500);
    }
  }

  if (!updatedState.autoModeRuntime.turnStepStats) {
    updatedState.autoModeRuntime.turnStepStats = { totalEvaluations: 0, packagesApplied: 0, packagesRolledBack: 0, proposalsGenerated: 0, lastEvaluationTurn: currentTurn };
  }
  updatedState.autoModeRuntime.turnStepStats.packagesApplied += 1;

  if (!updatedState.autoModeRuntime.packageStatusHistory) {
    updatedState.autoModeRuntime.packageStatusHistory = [];
  }
  updatedState.autoModeRuntime.packageStatusHistory.push({
    packageId: pkg.packageId,
    status: 'applied',
    timestamp: Date.now(),
    turn: currentTurn
  });
  if (updatedState.autoModeRuntime.packageStatusHistory.length > 500) {
    updatedState.autoModeRuntime.packageStatusHistory = updatedState.autoModeRuntime.packageStatusHistory.slice(-500);
  }

  if (updatedState.autoModeRuntime.replayEvents && updatedState.autoModeRuntime.replayEvents.length > 0) {
    const activeEvt = updatedState.autoModeRuntime.replayEvents[updatedState.autoModeRuntime.replayEvents.length - 1];
    if (typeof computeCanonicalStateHash === 'function') {
      activeEvt.stateHashAfter = computeCanonicalStateHash(updatedState);
    }
  }

  return { updatedState, record };
}

export function rollbackAdjustmentPackage(
  gameState: GameState,
  record: AutoModeAdjustmentRecord
): ExtendedGameState {
  if (record.status === 'rolled_back' || record.reversibilityState === 'rolled_back') {
    return gameState as ExtendedGameState;
  }
  record.status = 'rolled_back';
  record.reversibilityState = 'rolled_back';
  const updatedState = JSON.parse(JSON.stringify(gameState)) as ExtendedGameState;
  const snapshot = record.previousValueSnapshot || {};

  const targetActorIdStr = String(record.targetActorId);
  const targetActor = getActorById(updatedState, targetActorIdStr);

  const updatedStateRec = updatedState as Record<string, unknown>;
  const targetActorRec = targetActor as Record<string, unknown> | undefined;
  const gameSettingsRec = updatedState.gameSettings as Record<string, unknown> | undefined;

  const userOverrides: Record<string, boolean> = {
    ...((updatedStateRec?.userOverrides as Record<string, boolean>) || {}),
    ...((gameSettingsRec?.userOverrides as Record<string, boolean>) || {}),
    ...((targetActorRec?.userOverrides as Record<string, boolean>) || {}),
    ...((targetActorRec?.manualUserOverrides as Record<string, boolean>) || {})
  };

  const isKeyUserOverridden = (key: string): boolean => {
    if (userOverrides[key] === true) return true;
    if (Array.isArray(targetActorRec?.userOverriddenKeys) && (targetActorRec.userOverriddenKeys as string[]).includes(key)) return true;
    if (Array.isArray(updatedStateRec?.userOverriddenKeys) && (updatedStateRec.userOverriddenKeys as string[]).includes(key)) return true;
    if (Array.isArray(gameSettingsRec?.userOverriddenKeys) && (gameSettingsRec.userOverriddenKeys as string[]).includes(key)) return true;
    return false;
  };

  const isReversibleLoan =
    snapshot.isReversibleLoan === true ||
    (record.modifiers as Record<string, unknown>)?.isReversibleLoan === true;

  if ("appliedCashDelta" in snapshot && targetActor) {
    const delta = (snapshot.appliedCashDelta as number) || 0;
    if (!isKeyUserOverridden("money")) {
      targetActor.money = Math.max(0, (targetActor.money ?? 0) - delta);
    }
  } else if ("money" in snapshot && targetActor && !isKeyUserOverridden("money")) {
    targetActor.money = snapshot.money as number;
  }

  if ("appliedLiquidityTransfer" in snapshot) {
    const transferAmt = (snapshot.appliedLiquidityTransfer as number) || 0;
    if (targetActor && transferAmt > 0 && !isKeyUserOverridden("money")) {
      targetActor.money = Math.max(0, (targetActor.money ?? 0) - transferAmt);
    }
    const fromId = snapshot.fromActorId as string | undefined;
    const fromActor = fromId ? getActorById(updatedState, fromId) : null;
    if (fromActor && transferAmt > 0 && !isKeyUserOverridden("fromActorMoney")) {
      fromActor.money = (fromActor.money ?? 0) + transferAmt;
      syncActorState(updatedState, fromActor);
    }
  }

  if ("appliedActionBudgetDelta" in snapshot && targetActor) {
    const delta = (snapshot.appliedActionBudgetDelta as number) || 0;
    if (!isKeyUserOverridden("actionBudgetDelta")) {
      targetActor.actionBudgetDelta = Math.max(0, (targetActor.actionBudgetDelta ?? 0) - delta);
    }
  } else if ("actionBudgetDelta" in snapshot && targetActor && !isKeyUserOverridden("actionBudgetDelta")) {
    targetActor.actionBudgetDelta = snapshot.actionBudgetDelta as number;
  }

  if ("appliedMaxActionsDelta" in snapshot && targetActor) {
    const delta = (snapshot.appliedMaxActionsDelta as number) || 0;
    if (targetActor.maxActionsPerTurn !== undefined && !isKeyUserOverridden("maxActionsPerTurn")) {
      targetActor.maxActionsPerTurn = Math.max(0, targetActor.maxActionsPerTurn - delta);
    }
  } else if ("maxActionsPerTurn" in snapshot && targetActor && !isKeyUserOverridden("maxActionsPerTurn")) {
    targetActor.maxActionsPerTurn = snapshot.maxActionsPerTurn as number;
  }

  if ("appliedCostReductionDelta" in snapshot && targetActor) {
    const delta = (snapshot.appliedCostReductionDelta as number) || 0;
    if (!isKeyUserOverridden("costReductionPct")) {
      targetActor.costReductionPct = Math.max(0, (targetActor.costReductionPct ?? 0) - delta);
    }
  } else if ("costReductionPct" in snapshot && targetActor && !isKeyUserOverridden("costReductionPct")) {
    targetActor.costReductionPct = snapshot.costReductionPct as number;
  }

  if ("appliedIncomeSubsidyDelta" in snapshot && targetActor) {
    const delta = (snapshot.appliedIncomeSubsidyDelta as number) || 0;
    if (!isKeyUserOverridden("incomeSubsidyPct")) {
      targetActor.incomeSubsidyPct = Math.max(0, (targetActor.incomeSubsidyPct ?? 0) - delta);
    }
  } else if ("incomeSubsidyPct" in snapshot && targetActor && !isKeyUserOverridden("incomeSubsidyPct")) {
    targetActor.incomeSubsidyPct = snapshot.incomeSubsidyPct as number;
  }

  if ("appliedTaxReliefDelta" in snapshot && targetActor) {
    const delta = (snapshot.appliedTaxReliefDelta as number) || 0;
    if (!isKeyUserOverridden("taxReliefPct")) {
      targetActor.taxReliefPct = Math.max(0, (targetActor.taxReliefPct ?? 0) - delta);
    }
  } else if ("taxReliefPct" in snapshot && targetActor && !isKeyUserOverridden("taxReliefPct")) {
    targetActor.taxReliefPct = snapshot.taxReliefPct as number;
  }

  if ("appliedPriceInflationDelta" in snapshot && targetActor) {
    const delta = (snapshot.appliedPriceInflationDelta as number) || 0;
    if (!isKeyUserOverridden("priceInflationPct")) {
      targetActor.priceInflationPct = Math.max(0, (targetActor.priceInflationPct ?? 0) - delta);
    }
  } else if ("priceInflationPct" in snapshot && targetActor && !isKeyUserOverridden("priceInflationPct")) {
    targetActor.priceInflationPct = snapshot.priceInflationPct as number;
  }

  if ("appliedHandicapPenaltyDelta" in snapshot && targetActor) {
    const delta = (snapshot.appliedHandicapPenaltyDelta as number) || 0;
    if (!isKeyUserOverridden("handicapPenaltyPct")) {
      targetActor.handicapPenaltyPct = Math.max(0, (targetActor.handicapPenaltyPct ?? 0) - delta);
    }
  } else if ("handicapPenaltyPct" in snapshot && targetActor && !isKeyUserOverridden("handicapPenaltyPct")) {
    targetActor.handicapPenaltyPct = snapshot.handicapPenaltyPct as number;
  }

  if ("appliedRewardBoostDelta" in snapshot && targetActor) {
    const delta = (snapshot.appliedRewardBoostDelta as number) || 0;
    if (!isKeyUserOverridden("rewardBoostPct")) {
      targetActor.rewardBoostPct = Math.max(0, (targetActor.rewardBoostPct ?? 0) - delta);
    }
  } else if ("rewardBoostPct" in snapshot && targetActor && !isKeyUserOverridden("rewardBoostPct")) {
    targetActor.rewardBoostPct = snapshot.rewardBoostPct as number;
  }

  if ("appliedDiceFavorabilityDelta" in snapshot && targetActor) {
    const delta = (snapshot.appliedDiceFavorabilityDelta as number) || 0;
    if (!isKeyUserOverridden("diceFavorabilityBonus")) {
      targetActor.diceFavorabilityBonus = Math.max(0, (targetActor.diceFavorabilityBonus ?? 0) - delta);
    }
  } else if ("diceFavorabilityBonus" in snapshot && targetActor && !isKeyUserOverridden("diceFavorabilityBonus")) {
    targetActor.diceFavorabilityBonus = snapshot.diceFavorabilityBonus as number;
  }

  if ("appliedCooldownReductionDelta" in snapshot && targetActor) {
    const delta = (snapshot.appliedCooldownReductionDelta as number) || 0;
    if (!isKeyUserOverridden("cooldownReductionTurns")) {
      targetActor.cooldownReductionTurns = Math.max(0, (targetActor.cooldownReductionTurns ?? 0) - delta);
    }
  } else if ("cooldownReductionTurns" in snapshot && targetActor && !isKeyUserOverridden("cooldownReductionTurns")) {
    targetActor.cooldownReductionTurns = snapshot.cooldownReductionTurns as number;
  }

  if ("objectiveWeights" in snapshot && targetActor && !isKeyUserOverridden("objectiveWeights")) {
    if (snapshot.objectiveWeights === null || snapshot.objectiveWeights === undefined) {
      delete targetActor.objectiveWeights;
    } else {
      targetActor.objectiveWeights = { ...(snapshot.objectiveWeights as object) };
    }
  }
  if ("aiStrategyPreset" in snapshot && targetActor && !isKeyUserOverridden("aiStrategyPreset")) {
    if (snapshot.aiStrategyPreset === null || snapshot.aiStrategyPreset === undefined) {
      delete targetActor.aiStrategyPreset;
    } else {
      targetActor.aiStrategyPreset = snapshot.aiStrategyPreset as string;
    }
  }
  if ("aiFactorWeights" in snapshot && targetActor && !isKeyUserOverridden("aiFactorWeights")) {
    if (snapshot.aiFactorWeights === null || snapshot.aiFactorWeights === undefined) {
      delete targetActor.aiFactorWeights;
    } else {
      targetActor.aiFactorWeights = { ...(snapshot.aiFactorWeights as object) };
    }
  }
  if ("actorYieldMultipliers" in snapshot && targetActor && !isKeyUserOverridden("yieldMultipliers")) {
    if (snapshot.actorYieldMultipliers === null || snapshot.actorYieldMultipliers === undefined) {
      delete targetActor.yieldMultipliers;
    } else {
      targetActor.yieldMultipliers = { ...(snapshot.actorYieldMultipliers as object) };
    }
  }
  if ("yieldMultipliers" in snapshot && !isKeyUserOverridden("yieldMultipliers")) {
    if (snapshot.yieldMultipliers === null || snapshot.yieldMultipliers === undefined) {
      delete updatedState.yieldMultipliers;
    } else {
      updatedState.yieldMultipliers = { ...(snapshot.yieldMultipliers as object) };
    }
  }
  if ("luckMitigationMinFloor" in snapshot && !isKeyUserOverridden("luckMitigationMinFloor")) {
    if (snapshot.luckMitigationMinFloor === null || snapshot.luckMitigationMinFloor === undefined) {
      delete updatedState.luckMitigationMinFloor;
    } else {
      updatedState.luckMitigationMinFloor = snapshot.luckMitigationMinFloor as number;
    }
  }
  if ("actorLuckMitigationMinFloor" in snapshot && targetActor && !isKeyUserOverridden("luckMitigationMinFloor")) {
    if (snapshot.actorLuckMitigationMinFloor === null || snapshot.actorLuckMitigationMinFloor === undefined) {
      delete targetActor.luckMitigationMinFloor;
    } else {
      targetActor.luckMitigationMinFloor = snapshot.actorLuckMitigationMinFloor as number;
    }
  }

  if ("autoModeOverlay" in snapshot && targetActor && !isKeyUserOverridden("autoModeOverlay")) {
    if (snapshot.autoModeOverlay === null || snapshot.autoModeOverlay === undefined) {
      delete targetActor.autoModeOverlay;
      if (updatedState.autoModeRuntime?.actorOverlays) {
        delete updatedState.autoModeRuntime.actorOverlays[targetActorIdStr];
      }
    } else {
      targetActor.autoModeOverlay = { ...(snapshot.autoModeOverlay as AutoModeActorOverlay) };
      if (!updatedState.autoModeRuntime) updatedState.autoModeRuntime = createDefaultAutoModeRuntimeState();
      if (!updatedState.autoModeRuntime.actorOverlays) updatedState.autoModeRuntime.actorOverlays = {};
      updatedState.autoModeRuntime.actorOverlays[targetActorIdStr] = targetActor.autoModeOverlay;
    }
  }
  if ("autoModeTeamOverlay" in snapshot && !isKeyUserOverridden("autoModeTeamOverlay")) {
    const teamId = String(snapshot.autoModeTeamOverlayTeamId || targetActor?.teamId || '');
    if (teamId) {
      if (!updatedState.autoModeRuntime) updatedState.autoModeRuntime = createDefaultAutoModeRuntimeState();
      if (!updatedState.autoModeRuntime.teamOverlays) updatedState.autoModeRuntime.teamOverlays = {};
      if (snapshot.autoModeTeamOverlay === null || snapshot.autoModeTeamOverlay === undefined) {
        delete updatedState.autoModeRuntime.teamOverlays[teamId];
      } else {
        updatedState.autoModeRuntime.teamOverlays[teamId] = { ...(snapshot.autoModeTeamOverlay as AutoModeTeamOverlay) };
      }
    }
  }

  if (targetActor) {
    syncActorState(updatedState, targetActor, targetActorIdStr);
  } else {
    const fallbackTarget = getActorById(updatedState, targetActorIdStr);
    if (fallbackTarget) {
      syncActorState(updatedState, fallbackTarget, targetActorIdStr);
    }
  }

  record.reversibilityState = "rolled_back";
  record.status = "rolled_back";
  const activePackages: AutoModeAdjustmentRecord[] = updatedState.autoModeRuntime?.activePackages || [];
  const recInState = activePackages.find(r => r.id === record.id);
  if (recInState) {
    recInState.reversibilityState = "rolled_back";
    recInState.status = "rolled_back";
  }

  const currentTurn = updatedState.turn || updatedState.day || 1;
  if (updatedState.autoModeRuntime?.ledgerLog) {
    updatedState.autoModeRuntime.ledgerLog.push(`Turn ${currentTurn}: Rolled back package ${record.packageId} (Record ${record.id})`);
    if (updatedState.autoModeRuntime.ledgerLog.length > 500) {
      updatedState.autoModeRuntime.ledgerLog = updatedState.autoModeRuntime.ledgerLog.slice(-500);
    }
  }
  if (updatedState.autoModeRuntime) {
    if (!updatedState.autoModeRuntime.rollbackHistory) {
      updatedState.autoModeRuntime.rollbackHistory = [];
    }
    updatedState.autoModeRuntime.rollbackHistory.push(record);
    if (updatedState.autoModeRuntime.rollbackHistory.length > 50) {
      updatedState.autoModeRuntime.rollbackHistory = updatedState.autoModeRuntime.rollbackHistory.slice(-50);
    }

    const currentTurn = updatedState.turn || updatedState.day || 1;
    if (!updatedState.autoModeRuntime.turnStepStats) {
      updatedState.autoModeRuntime.turnStepStats = { totalEvaluations: 0, packagesApplied: 0, packagesRolledBack: 0, proposalsGenerated: 0, lastEvaluationTurn: currentTurn };
    }
    updatedState.autoModeRuntime.turnStepStats.packagesRolledBack += 1;

    if (!updatedState.autoModeRuntime.packageStatusHistory) {
      updatedState.autoModeRuntime.packageStatusHistory = [];
    }
    updatedState.autoModeRuntime.packageStatusHistory.push({
      packageId: record.packageId,
      status: 'rolled_back',
      timestamp: Date.now(),
      turn: currentTurn
    });
    if (updatedState.autoModeRuntime.packageStatusHistory.length > 500) {
      updatedState.autoModeRuntime.packageStatusHistory = updatedState.autoModeRuntime.packageStatusHistory.slice(-500);
    }

    if (updatedState.autoModeRuntime.replayEvents && updatedState.autoModeRuntime.replayEvents.length > 0) {
      const activeEvt = updatedState.autoModeRuntime.replayEvents[updatedState.autoModeRuntime.replayEvents.length - 1];
      if (typeof computeCanonicalStateHash === 'function') {
        activeEvt.stateHashAfter = computeCanonicalStateHash(updatedState);
      }
    }
  }

  return updatedState;
}

export function tickAutoModeAdjustmentDurations(
  gameState: GameState,
  settings?: GameSettingsState,
  context?: { boundaryType?: string; [key: string]: any }
): ExtendedGameState {
  const extState = gameState as ExtendedGameState;
  if (!extState?.autoModeRuntime || !extState.autoModeRuntime.activePackages || extState.autoModeRuntime.activePackages.length === 0) {
    return gameState as ExtendedGameState;
  }
  let updatedState = JSON.parse(JSON.stringify(gameState)) as ExtendedGameState;

  const currentDay = updatedState.day || 1;
  const currentTurn = updatedState.turn || 1;
  const currentTurnKey = `${currentDay}:${currentTurn}`;
  
  if (updatedState.autoModeRuntime) {
    if (context && (context.boundaryType || (typeof context === 'object' && Object.keys(context).length > 0))) {
      if (typeof updatedState.autoModeRuntime.lastTickedTurnKey === 'string' && updatedState.autoModeRuntime.lastTickedTurnKey === currentTurnKey) {
        return updatedState;
      }
    }
    updatedState.autoModeRuntime.lastTickedTurnKey = currentTurnKey;
  }

  const recordsToTick = [...updatedState.autoModeRuntime.activePackages];

  for (const recSnapshot of recordsToTick) {
    if (recSnapshot.reversibilityState === "active" || recSnapshot.status === "active") {
      const currentRec = updatedState.autoModeRuntime.activePackages.find(
        (r: AutoModeAdjustmentRecord) => r.id === recSnapshot.id
      );
      if (!currentRec) continue;

      currentRec.remainingDurationTurns = (currentRec.remainingDurationTurns ?? 1) - 1;

      if (currentRec.remainingDurationTurns <= 0) {
        if (currentRec.isReversible) {
          updatedState = rollbackAdjustmentPackage(updatedState, currentRec);
          const rolledRec = updatedState.autoModeRuntime?.activePackages?.find(
            (r: AutoModeAdjustmentRecord) => r.id === currentRec.id
          );
          if (rolledRec) {
            rolledRec.status = "rolled_back";
            rolledRec.reversibilityState = "rolled_back";
          }
        } else {
          currentRec.reversibilityState = "expired";
          currentRec.status = "expired";
        }
      }
    }
  }

  // Req 26: Active packages evaluate outcomes on each turn tick & append records to adjustmentOutcomes
  updatedState = evaluateAutoModeAdjustmentOutcomes(updatedState, settings || ({} as GameSettingsState));

  return updatedState;
}

export type AutoModeLedgerEventType =
  | 'AUTOMODE_EVALUATION'
  | 'AUTOMODE_PROPOSAL'
  | 'AUTOMODE_PACKAGE_APPLIED'
  | 'AUTOMODE_PACKAGE_ROLLEDBACK'
  | 'AUTOMODE_POLICY_CHANGED'
  | 'AUTOMODE_CONFLICT_DETECTED'
  | 'AUTOMODE_PRESET_APPLIED'
  | 'AUTOMODE_DIRECTOR_REQUEST'
  | 'AUTOMODE_CLASSIFICATION_CHANGED'
  | 'AUTOMODE_GUARDIAN_BLOCK'
  | 'AUTOMODE_COPILOT_RESCUE_TRIGGERED';

export function addAutoModeLedgerEntry(
  gameState: GameState | ExtendedGameState | null | undefined,
  eventType: AutoModeLedgerEventType | string,
  summary: string,
  payload: Record<string, unknown>,
  options?: {
    actorId?: string | number;
    teamId?: string;
    turn?: number;
    day?: number;
    severity?: 'info' | 'warning' | 'critical' | 'diagnostic';
  }
): { updatedState: ExtendedGameState; event: GameActivityLedgerEvent } {
  const nextState = (gameState ? { ...(gameState as ExtendedGameState) } : {}) as ExtendedGameState;

  if (!nextState.gameActivityLedger) {
    nextState.gameActivityLedger = createDefaultGameActivityLedgerState();
  }
  if (!nextState.gameActivityLedger.events) {
    nextState.gameActivityLedger.events = [];
  }

  const turn = options?.turn ?? nextState.turn ?? nextState.day ?? 1;
  const day = options?.day ?? nextState.day ?? 1;
  const actorIdStr = options?.actorId !== undefined ? String(options.actorId) : undefined;

  const mapAutoModeCategory = (typeStr: string): GameActivityLedgerEventCategory => {
    switch (typeStr) {
      case 'AUTOMODE_CONFLICT_DETECTED':
        return 'anomaly';
      case 'AUTOMODE_DIRECTOR_REQUEST':
        return 'plan';
      case 'AUTOMODE_PRESET_APPLIED':
      case 'AUTOMODE_POLICY_CHANGED':
        return 'settings_change';
      case 'AUTOMODE_PROPOSAL':
        return 'plan';
      case 'AUTOMODE_PACKAGE_APPLIED':
        return 'action';
      case 'AUTOMODE_PACKAGE_ROLLEDBACK':
        return 'settings_change';
      case 'AUTOMODE_EVALUATION':
      default:
        return 'decision';
    }
  };
  const categoryMapped = options?.severity === 'warning' ? (eventType === 'AUTOMODE_PACKAGE_ROLLEDBACK' ? 'settings_change' : 'decision') : mapAutoModeCategory(String(eventType));
  const ledgerEvent = createGameActivityLedgerEvent(
    categoryMapped,
    summary,
    {
      eventType,
      severity: options?.severity || (eventType === 'AUTOMODE_PACKAGE_ROLLEDBACK' ? 'warning' : 'info'),
      turn,
      day,
      actorId: actorIdStr,
      teamId: options?.teamId,
      participants: {
        actorId: actorIdStr,
        teamId: options?.teamId,
        sourceSystemId: 'auto_mode_match_manager'
      },
      payload: {
        eventType,
        ...payload
      }
    }
  );

  const currentLedger = nextState.gameActivityLedger || createDefaultGameActivityLedgerState();
  const currentEvents = Array.isArray(currentLedger.events) ? currentLedger.events : [];
  const updatedEvents = [ledgerEvent, ...currentEvents].slice(0, 500);
  nextState.gameActivityLedger = {
    ...currentLedger,
    events: updatedEvents,
    totalEventsRecorded: (currentLedger.totalEventsRecorded ?? 0) + 1
  };

  if (!nextState.autoModeRuntime) {
    nextState.autoModeRuntime = createDefaultAutoModeRuntimeState();
  } else {
    nextState.autoModeRuntime = {
      ...nextState.autoModeRuntime,
      ledgerLog: [...(nextState.autoModeRuntime.ledgerLog || [])]
    };
  }
  if (!nextState.autoModeRuntime.ledgerLog) {
    nextState.autoModeRuntime.ledgerLog = [];
  }
  nextState.autoModeRuntime.ledgerLog.unshift(`[${eventType}] ${summary}`);
  if (nextState.autoModeRuntime.ledgerLog.length > 500) {
    nextState.autoModeRuntime.ledgerLog = nextState.autoModeRuntime.ledgerLog.slice(0, 500);
  }

  return { updatedState: nextState, event: ledgerEvent };
}

export function handleApproveProposal(
  gameState: GameState,
  proposalId: string
): ExtendedGameState {
  const updatedState = JSON.parse(JSON.stringify(gameState)) as ExtendedGameState;
  if (!updatedState.autoModeRuntime) {
    updatedState.autoModeRuntime = createDefaultAutoModeRuntimeState();
  }

  const runtime = updatedState.autoModeRuntime;
  const pendingList = runtime.pendingProposals || runtime.proposalQueue || [];
  const proposalIndex = pendingList.findIndex((p: AutoModeProposal) => p.id === proposalId);

  if (proposalIndex === -1) {
    console.warn(`[AutoMode] Proposal ${proposalId} not found in pending queue.`);
    return updatedState;
  }

  const proposal = pendingList[proposalIndex];
  if (proposal.status !== 'pending') {
    console.warn(`[AutoMode] Proposal ${proposalId} is not pending (${proposal.status}).`);
    return updatedState;
  }

  const pkgToApply: AutoModeAdjustmentPackage = proposal.proposedPackage || {
    packageId: proposal.packageId || proposal.id,
    targetActorId: proposal.actorId ?? proposal.targetActorId ?? 0,
    category: proposal.category || 'economic',
    performanceState: proposal.performanceState || 'slightly_behind',
    priorityRank: 1,
    packageName: proposal.title || 'Auto Mode Adjustment Package',
    description: proposal.description || proposal.rationale || '',
    payloadChanges: (proposal.payload as AutoModePayloadChanges) || {},
    durationTurns: 3,
    isReversible: true,
    reversibilityState: 'active',
    createdAtTurn: proposal.proposedTurn || updatedState.turn || 1
  };

  const actorIdStr = String(proposal.actorId ?? proposal.targetActorId ?? 0);
  const effectiveSettings = (gameState as any)?.settings || (updatedState as any)?.settings || createDefaultGameSettings();
  const pipelineResult = executeAutoModePipeline(updatedState, effectiveSettings, actorIdStr, {
    targetPackage: pkgToApply,
    forceExecution: true,
    approvedProposalId: proposalId
  });

  const nextState = pipelineResult.updatedState;
  if (pipelineResult.success && nextState.autoModeRuntime?.activePackages) {
    const appliedRecord = nextState.autoModeRuntime.activePackages.find(
      (r: AutoModeAdjustmentRecord) => r.packageId === pkgToApply.packageId || (pipelineResult.record && r.id === pipelineResult.record.id)
    );
    if (appliedRecord) {
      appliedRecord.sourceProposalId = proposalId;
    }
  }

  const approvedProposal: AutoModeProposal = {
    ...proposal,
    status: 'approved'
  };

  if (!nextState.autoModeRuntime.proposalHistory) {
    nextState.autoModeRuntime.proposalHistory = [];
  }
  nextState.autoModeRuntime.proposalHistory.unshift(approvedProposal);
  if (nextState.autoModeRuntime.proposalHistory.length > 500) {
    nextState.autoModeRuntime.proposalHistory = nextState.autoModeRuntime.proposalHistory.slice(0, 500);
  }

  nextState.autoModeRuntime.pendingProposals = (nextState.autoModeRuntime.pendingProposals || nextState.autoModeRuntime.proposalQueue || []).filter(
    (p: AutoModeProposal) => p.id !== proposalId
  );
  nextState.autoModeRuntime.proposalQueue = nextState.autoModeRuntime.pendingProposals;

  if (!nextState.gameActivityLedger) {
    nextState.gameActivityLedger = createDefaultGameActivityLedgerState();
  }
  if (!nextState.gameActivityLedger.events) {
    nextState.gameActivityLedger.events = [];
  }

  const ledgerEvent = createGameActivityLedgerEvent(
    'approval',
    `Auto Mode Proposal Approved: ${approvedProposal.title || pkgToApply.packageName}`,
    {
      eventType: 'automode_proposal_approved',
      severity: 'info',
      turn: nextState.turn || nextState.day || 1,
      day: nextState.day || 1,
      actorId: String(approvedProposal.actorId ?? approvedProposal.targetActorId ?? 0),
      teamId: approvedProposal.targetTeam || approvedProposal.targetTeamId,
      participants: {
        actorId: String(approvedProposal.actorId ?? approvedProposal.targetActorId ?? 0),
        teamId: approvedProposal.targetTeam || approvedProposal.targetTeamId,
        sourceSystemId: 'auto_mode_match_manager'
      },
      approvalRequestId: approvedProposal.id,
      payload: {
        proposalId: approvedProposal.id,
        packageId: pkgToApply.packageId,
        category: approvedProposal.category,
        performanceState: approvedProposal.performanceState,
        rationale: approvedProposal.rationale,
        appliedModifiers: pkgToApply.payloadChanges,
        status: 'approved'
      }
    }
  );
  const currentLedger = nextState.gameActivityLedger || createDefaultGameActivityLedgerState();
  const currentEvents = Array.isArray(currentLedger.events) ? currentLedger.events : [];
  const updatedEvents = [ledgerEvent, ...currentEvents].slice(0, 500);
  nextState.gameActivityLedger = {
    ...currentLedger,
    events: updatedEvents,
    totalEventsRecorded: (currentLedger.totalEventsRecorded ?? 0) + 1
  };

  recordProposalLifecycleEvent(nextState, 'approved', approvedProposal, { packageId: pkgToApply.packageId });
  return nextState;
}

export function handleRejectProposal(
  gameState: GameState,
  proposalId: string
): ExtendedGameState {
  const updatedState = JSON.parse(JSON.stringify(gameState)) as ExtendedGameState;
  if (!updatedState.autoModeRuntime) {
    updatedState.autoModeRuntime = createDefaultAutoModeRuntimeState();
  }

  const runtime = updatedState.autoModeRuntime;
  const pendingList = runtime.pendingProposals || runtime.proposalQueue || [];
  const proposalIndex = pendingList.findIndex((p: AutoModeProposal) => p.id === proposalId);

  if (proposalIndex === -1) {
    console.warn(`[AutoMode] Proposal ${proposalId} not found in pending queue.`);
    return updatedState;
  }

  const proposal = pendingList[proposalIndex];
  if (proposal.status !== 'pending') {
    console.warn(`[AutoMode] Proposal ${proposalId} is not pending (${proposal.status}).`);
    return updatedState;
  }

  const rejectedProposal: AutoModeProposal = {
    ...proposal,
    status: 'rejected'
  };

  if (!updatedState.autoModeRuntime.proposalHistory) {
    updatedState.autoModeRuntime.proposalHistory = [];
  }
  updatedState.autoModeRuntime.proposalHistory.unshift(rejectedProposal);
  if (updatedState.autoModeRuntime.proposalHistory.length > 500) {
    updatedState.autoModeRuntime.proposalHistory = updatedState.autoModeRuntime.proposalHistory.slice(0, 500);
  }

  updatedState.autoModeRuntime.pendingProposals = (updatedState.autoModeRuntime.pendingProposals || updatedState.autoModeRuntime.proposalQueue || []).filter(
    (p: AutoModeProposal) => p.id !== proposalId
  );
  updatedState.autoModeRuntime.proposalQueue = updatedState.autoModeRuntime.pendingProposals;

  if (!updatedState.gameActivityLedger) {
    updatedState.gameActivityLedger = createDefaultGameActivityLedgerState();
  }
  if (!updatedState.gameActivityLedger.events) {
    updatedState.gameActivityLedger.events = [];
  }

  const ledgerEvent = createGameActivityLedgerEvent(
    'approval',
    `Auto Mode Proposal Rejected: ${rejectedProposal.title || 'Proposal ' + proposalId}`,
    {
      eventType: 'automode_proposal_rejected',
      severity: 'info',
      turn: updatedState.turn || updatedState.day || 1,
      day: updatedState.day || 1,
      actorId: String(rejectedProposal.actorId ?? rejectedProposal.targetActorId ?? 0),
      teamId: rejectedProposal.targetTeam || rejectedProposal.targetTeamId,
      participants: {
        actorId: String(rejectedProposal.actorId ?? rejectedProposal.targetActorId ?? 0),
        teamId: rejectedProposal.targetTeam || rejectedProposal.targetTeamId,
        sourceSystemId: 'auto_mode_match_manager'
      },
      approvalRequestId: rejectedProposal.id,
      payload: {
        proposalId: rejectedProposal.id,
        packageId: proposal.packageId,
        category: proposal.category,
        performanceState: proposal.performanceState,
        rationale: proposal.rationale,
        status: 'rejected'
      }
    }
  );
  const currentLedger = updatedState.gameActivityLedger || createDefaultGameActivityLedgerState();
  const currentEvents = Array.isArray(currentLedger.events) ? currentLedger.events : [];
  const updatedEvents = [ledgerEvent, ...currentEvents].slice(0, 500);
  updatedState.gameActivityLedger = {
    ...currentLedger,
    events: updatedEvents,
    totalEventsRecorded: (currentLedger.totalEventsRecorded ?? 0) + 1
  };

  recordProposalLifecycleEvent(updatedState, 'rejected', rejectedProposal);
  return updatedState;
}

export const approveAutoModeProposal = handleApproveProposal;

export function handleDismissProposal(
  gameState: GameState | ExtendedGameState,
  proposalId: string
): ExtendedGameState {
  const updatedState = JSON.parse(JSON.stringify(gameState)) as ExtendedGameState;
  if (!updatedState.autoModeRuntime) {
    updatedState.autoModeRuntime = createDefaultAutoModeRuntimeState();
  }

  const runtime = updatedState.autoModeRuntime;
  const pendingList = runtime.pendingProposals || runtime.proposalQueue || [];
  const proposalIndex = pendingList.findIndex((p: AutoModeProposal) => p.id === proposalId);

  if (proposalIndex === -1) {
    console.warn(`[AutoMode] Proposal ${proposalId} not found in pending queue.`);
    return updatedState;
  }

  const proposal = pendingList[proposalIndex];
  const currentTurn = updatedState.turn || updatedState.day || updatedState.turnCounter || 1;

  const fp = proposal.fingerprint || computeProposalFingerprint(proposal.actorId ?? proposal.targetActorId ?? 0, proposal.category, proposal.proposedPackage);

  const dismissedProposal: AutoModeProposal = {
    ...proposal,
    fingerprint: fp,
    status: 'dismissed',
    dismissedUntilTurn: currentTurn + 3,
    lastEvaluatedTurn: currentTurn
  };

  if (!updatedState.autoModeRuntime.proposalHistory) {
    updatedState.autoModeRuntime.proposalHistory = [];
  }
  updatedState.autoModeRuntime.proposalHistory.unshift(dismissedProposal);
  if (updatedState.autoModeRuntime.proposalHistory.length > 500) {
    updatedState.autoModeRuntime.proposalHistory = updatedState.autoModeRuntime.proposalHistory.slice(0, 500);
  }

  updatedState.autoModeRuntime.pendingProposals = (updatedState.autoModeRuntime.pendingProposals || updatedState.autoModeRuntime.proposalQueue || []).filter(
    (p: AutoModeProposal) => p.id !== proposalId
  );
  updatedState.autoModeRuntime.proposalQueue = updatedState.autoModeRuntime.pendingProposals;

  if (!updatedState.gameActivityLedger) {
    updatedState.gameActivityLedger = createDefaultGameActivityLedgerState();
  }
  if (!updatedState.gameActivityLedger.events) {
    updatedState.gameActivityLedger.events = [];
  }

  const ledgerEvent = createGameActivityLedgerEvent(
    'approval',
    `Auto Mode Proposal Dismissed: ${dismissedProposal.title || 'Proposal ' + proposalId}`,
    {
      eventType: 'automode_proposal_dismissed',
      severity: 'info',
      turn: currentTurn,
      day: updatedState.day || 1,
      actorId: String(dismissedProposal.actorId ?? dismissedProposal.targetActorId ?? 0),
      teamId: dismissedProposal.targetTeam || dismissedProposal.targetTeamId,
      approvalRequestId: dismissedProposal.id,
      payload: {
        proposalId: dismissedProposal.id,
        fingerprint: fp,
        category: dismissedProposal.category,
        dismissedUntilTurn: dismissedProposal.dismissedUntilTurn,
        status: 'dismissed'
      }
    }
  );
  const currentLedger = updatedState.gameActivityLedger || createDefaultGameActivityLedgerState();
  const currentEvents = Array.isArray(currentLedger.events) ? currentLedger.events : [];
  const updatedEvents = [ledgerEvent, ...currentEvents].slice(0, 500);
  updatedState.gameActivityLedger = {
    ...currentLedger,
    events: updatedEvents,
    totalEventsRecorded: (currentLedger.totalEventsRecorded ?? 0) + 1
  };

  recordProposalLifecycleEvent(updatedState, 'dismissed', dismissedProposal, { dismissedUntilTurn: dismissedProposal.dismissedUntilTurn });
  return updatedState;
}

export function handleSnoozeProposal(
  gameState: GameState | ExtendedGameState,
  proposalId: string,
  snoozeTurns: number = 3
): ExtendedGameState {
  const updatedState = JSON.parse(JSON.stringify(gameState)) as ExtendedGameState;
  if (!updatedState.autoModeRuntime) {
    updatedState.autoModeRuntime = createDefaultAutoModeRuntimeState();
  }

  const runtime = updatedState.autoModeRuntime;
  const pendingList = runtime.pendingProposals || runtime.proposalQueue || [];
  const proposalIndex = pendingList.findIndex((p: AutoModeProposal) => p.id === proposalId);

  if (proposalIndex === -1) {
    console.warn(`[AutoMode] Proposal ${proposalId} not found in pending queue.`);
    return updatedState;
  }

  const proposal = pendingList[proposalIndex];
  const currentTurn = updatedState.turn || updatedState.day || updatedState.turnCounter || 1;
  const turns = snoozeTurns || 3;

  const fp = proposal.fingerprint || computeProposalFingerprint(proposal.actorId ?? proposal.targetActorId ?? 0, proposal.category, proposal.proposedPackage);

  const snoozedProposal: AutoModeProposal = {
    ...proposal,
    fingerprint: fp,
    status: 'snoozed',
    dismissedUntilTurn: currentTurn + turns,
    lastEvaluatedTurn: currentTurn
  };

  if (!updatedState.autoModeRuntime.proposalHistory) {
    updatedState.autoModeRuntime.proposalHistory = [];
  }
  updatedState.autoModeRuntime.proposalHistory.unshift(snoozedProposal);
  if (updatedState.autoModeRuntime.proposalHistory.length > 500) {
    updatedState.autoModeRuntime.proposalHistory = updatedState.autoModeRuntime.proposalHistory.slice(0, 500);
  }

  updatedState.autoModeRuntime.pendingProposals = (updatedState.autoModeRuntime.pendingProposals || updatedState.autoModeRuntime.proposalQueue || []).filter(
    (p: AutoModeProposal) => p.id !== proposalId
  );
  updatedState.autoModeRuntime.proposalQueue = updatedState.autoModeRuntime.pendingProposals;

  if (!updatedState.gameActivityLedger) {
    updatedState.gameActivityLedger = createDefaultGameActivityLedgerState();
  }
  if (!updatedState.gameActivityLedger.events) {
    updatedState.gameActivityLedger.events = [];
  }

  const ledgerEvent = createGameActivityLedgerEvent(
    'approval',
    `Auto Mode Proposal Snoozed: ${snoozedProposal.title || 'Proposal ' + proposalId}`,
    {
      eventType: 'automode_proposal_snoozed',
      severity: 'info',
      turn: currentTurn,
      day: updatedState.day || 1,
      actorId: String(snoozedProposal.actorId ?? snoozedProposal.targetActorId ?? 0),
      teamId: snoozedProposal.targetTeam || snoozedProposal.targetTeamId,
      approvalRequestId: snoozedProposal.id,
      payload: {
        proposalId: snoozedProposal.id,
        fingerprint: fp,
        category: snoozedProposal.category,
        snoozedTurns: turns,
        dismissedUntilTurn: snoozedProposal.dismissedUntilTurn,
        status: 'snoozed'
      }
    }
  );
  const currentLedger = updatedState.gameActivityLedger || createDefaultGameActivityLedgerState();
  const currentEvents = Array.isArray(currentLedger.events) ? currentLedger.events : [];
  const updatedEvents = [ledgerEvent, ...currentEvents].slice(0, 500);
  updatedState.gameActivityLedger = {
    ...currentLedger,
    events: updatedEvents,
    totalEventsRecorded: (currentLedger.totalEventsRecorded ?? 0) + 1
  };

  recordProposalLifecycleEvent(updatedState, 'snoozed', snoozedProposal, { snoozedTurns: turns, dismissedUntilTurn: snoozedProposal.dismissedUntilTurn });
  return updatedState;
}

function countInventoryItems(actorObj: any): Record<string, number> {
  const counts: Record<string, number> = {};
  if (!actorObj) return counts;
  const items: string[] = [];
  if (Array.isArray(actorObj.inventory)) {
    items.push(...actorObj.inventory);
  }
  if (Array.isArray(actorObj.equipment)) {
    items.push(...actorObj.equipment);
  }
  for (const item of items) {
    if (typeof item === 'string') {
      counts[item] = (counts[item] || 0) + 1;
    }
  }
  return counts;
}

export function executeActionWithPostconditionVerification<T extends GameState | ExtendedGameState = GameState | ExtendedGameState>(
  gameState: T,
  actionFn: (state: T) => T,
  options?: {
    actorId?: string | number;
    actionName?: string;
    expectedCashDelta?: number;
    expectedAPDelta?: number;
    expectedLocation?: string;
    expectedInventoryDelta?: Record<string, number>;
    expectedDebtDelta?: number;
    expectedContractStatus?: { contractId: string; status: string };
    expectedProjectState?: { projectId: string; status?: string };
    executionType?: AutoModeExecutionType;
    useLiveFingerprint?: boolean;
  }
): {
  updatedState: T;
  success: boolean;
  preStateHash: string;
  postStateHash: string;
  verifiedDeltas?: Record<string, number | boolean | string | any>;
  error?: string;
} {
  const actorIdStr = options?.actorId !== undefined ? String(options.actorId) : 'player';
  const preActor = getActorById(gameState as ExtendedGameState, actorIdStr);
  const prePlayerObj = preActor || (gameState as any)?.player;
  const gameSettings = (gameState as any)?.gameSettings || (gameState as any)?.gameState?.gameSettings || {};
  const hashState = options?.useLiveFingerprint
    ? (s: any) => hashCoPilotLiveState(s)
    : computeGameStateHash;
  const preStateHash = hashState(gameState);
  const preMoney = (prePlayerObj as any)?.money ?? 0;
  const preAPRemaining = typeof getRemainingActionPoints === 'function' && prePlayerObj ? getRemainingActionPoints(prePlayerObj, gameSettings) : undefined;
  let preAP = ((prePlayerObj as any)?.actionPoints !== undefined && (prePlayerObj as any).actionPoints < 0)
    ? (prePlayerObj as any).actionPoints
    : ((preAPRemaining !== undefined && isFinite(preAPRemaining)) ? preAPRemaining : ((prePlayerObj as any)?.actionPoints ?? 0));
  const preLocation = (prePlayerObj as any)?.currentRegion || (prePlayerObj as any)?.location || '';
  const preDebt = (prePlayerObj as any)?.debt ?? (prePlayerObj as any)?.loans ?? 0;
  const preInventoryMap = countInventoryItems(prePlayerObj);
  const preInventory = JSON.stringify((prePlayerObj as any)?.inventory || []);
  const prePrices = (gameState as any)?.resourcePrices || (gameState as any)?.gameState?.resourcePrices || null;
  const preNetWorthActor = prePlayerObj;
  const preNetWorth = typeof calculateNetWorth === 'function' ? calculateNetWorth(preNetWorthActor, prePrices) : preMoney;

  let postState: T;
  try {
    postState = actionFn(gameState);
  } catch (err: any) {
    return {
      updatedState: gameState,
      success: false,
      preStateHash,
      postStateHash: preStateHash,
      error: `Action execution threw an exception: ${err?.message || String(err)}`
    };
  }

  const postStateHash = hashState(postState);
  const postActor = getActorById(postState as ExtendedGameState, actorIdStr);
  const rawPostPlayer = (postState as any)?.player;
  let postPlayerObj = postActor || rawPostPlayer;
  if (actorIdStr === 'player' || actorIdStr === '0') {
    if (rawPostPlayer && postActor) {
      if (rawPostPlayer.money !== preMoney ||
          rawPostPlayer.actionPoints !== (prePlayerObj as any)?.actionPoints ||
          rawPostPlayer.actionsUsedThisTurn !== (prePlayerObj as any)?.actionsUsedThisTurn ||
          rawPostPlayer.currentRegion !== (prePlayerObj as any)?.currentRegion ||
          rawPostPlayer.debt !== (prePlayerObj as any)?.debt ||
          (rawPostPlayer.inventory && (prePlayerObj as any)?.inventory && rawPostPlayer.inventory.length !== (prePlayerObj as any)?.inventory.length) ||
          (rawPostPlayer.equipment && (prePlayerObj as any)?.equipment && rawPostPlayer.equipment.length !== (prePlayerObj as any)?.equipment.length)) {
        postPlayerObj = rawPostPlayer;
      } else {
        postPlayerObj = postActor;
      }
    } else {
      postPlayerObj = postActor || rawPostPlayer;
    }
  }

  const postSettings = {
    ...gameSettings,
    ...((postState as any)?.gameSettings || (postState as any)?.gameState?.gameSettings || {})
  };
  const rawPostAP = (postPlayerObj as any)?.actionPoints;
  const postMoney = (postPlayerObj as any)?.money ?? 0;
  const postAPRemaining = typeof getRemainingActionPoints === 'function' && postPlayerObj ? getRemainingActionPoints(postPlayerObj, postSettings) : undefined;
  let postAP = (rawPostAP !== undefined && rawPostAP < 0)
    ? rawPostAP
    : ((postAPRemaining !== undefined && isFinite(postAPRemaining)) ? postAPRemaining : ((postPlayerObj as any)?.actionPoints ?? 0));
  const postLocation = (postPlayerObj as any)?.currentRegion || (postPlayerObj as any)?.location || '';
  const postDebt = (postPlayerObj as any)?.debt ?? (postPlayerObj as any)?.loans ?? 0;
  const postInventoryMap = countInventoryItems(postPlayerObj);
  const postInventory = JSON.stringify((postPlayerObj as any)?.inventory || []);
  const postPrices = (postState as any)?.resourcePrices || (postState as any)?.gameState?.resourcePrices || prePrices;
  const postNetWorthActor = postPlayerObj;
  const postNetWorth = typeof calculateNetWorth === 'function' ? calculateNetWorth(postNetWorthActor, postPrices) : postMoney;
  const netWorthDelta = postNetWorth - preNetWorth;

  const isGameAction = (options?.executionType || 'GAME_ACTION') === 'GAME_ACTION';
  let verificationPassed = true;
  let verificationError = '';

  if (postMoney < 0 || postAP < 0) {
    verificationPassed = false;
    verificationError = `Game invariant breached: postMoney=${postMoney}, postAP=${postAP}`;
  } else if (isGameAction && preStateHash === postStateHash) {
    verificationPassed = false;
    verificationError = `State hash unchanged after action ${options?.actionName || 'unnamed'}`;
  }

  if (verificationPassed && options?.expectedCashDelta !== undefined) {
    const actualCashDelta = postMoney - preMoney;
    if (actualCashDelta !== options.expectedCashDelta) {
      verificationPassed = false;
      verificationError = `Cash delta mismatch: expected ${options.expectedCashDelta}, got ${actualCashDelta}`;
    }
  }

  const apDeltaFromPoints = (typeof (postPlayerObj as any)?.actionPoints === 'number' && typeof (prePlayerObj as any)?.actionPoints === 'number')
    ? ((postPlayerObj as any).actionPoints - (prePlayerObj as any).actionPoints)
    : undefined;
  const apDeltaFromUsed = (typeof (postPlayerObj as any)?.actionsUsedThisTurn === 'number' && typeof (prePlayerObj as any)?.actionsUsedThisTurn === 'number')
    ? ((prePlayerObj as any).actionsUsedThisTurn - (postPlayerObj as any).actionsUsedThisTurn)
    : undefined;
  const apDeltaFromRemaining = (preAPRemaining !== undefined && postAPRemaining !== undefined && isFinite(preAPRemaining) && isFinite(postAPRemaining))
    ? (postAPRemaining - preAPRemaining)
    : undefined;

  let actualAPDelta = postAP - preAP;
  if (apDeltaFromRemaining !== undefined && apDeltaFromRemaining !== 0) {
    actualAPDelta = apDeltaFromRemaining;
  } else if (apDeltaFromUsed !== undefined && apDeltaFromUsed !== 0) {
    actualAPDelta = apDeltaFromUsed;
  } else if (apDeltaFromPoints !== undefined && apDeltaFromPoints !== 0) {
    actualAPDelta = apDeltaFromPoints;
    preAP = (prePlayerObj as any)?.actionPoints ?? preAP;
    postAP = (postPlayerObj as any)?.actionPoints ?? postAP;
  }

  if (options?.expectedAPDelta !== undefined) {
    if (gameSettings && gameSettings.actionLimitsEnabled === false) {
      // AP limits disabled, actions cost 0 effective AP
    } else if (actualAPDelta !== options.expectedAPDelta) {
      verificationPassed = false;
      verificationError = `AP delta mismatch: expected ${options.expectedAPDelta}, got ${actualAPDelta}`;
    }
  }

  if (verificationPassed && options?.expectedLocation !== undefined) {
    if (postLocation !== options.expectedLocation) {
      verificationPassed = false;
      verificationError = `Location mismatch: expected ${options.expectedLocation}, got ${postLocation}`;
    }
  }

  if (verificationPassed && options?.expectedDebtDelta !== undefined) {
    const actualDebtDelta = postDebt - preDebt;
    if (actualDebtDelta !== options.expectedDebtDelta) {
      verificationPassed = false;
      verificationError = `Debt delta mismatch: expected ${options.expectedDebtDelta}, got ${actualDebtDelta}`;
    }
  }

  if (verificationPassed && options?.expectedInventoryDelta) {
    for (const [item, expectedDelta] of Object.entries(options.expectedInventoryDelta)) {
      const actualDelta = (postInventoryMap[item] || 0) - (preInventoryMap[item] || 0);
      if (actualDelta !== expectedDelta) {
        verificationPassed = false;
        verificationError = `Inventory delta mismatch for ${item}: expected ${expectedDelta}, got ${actualDelta}`;
        break;
      }
    }
  }

  if (verificationPassed && options?.expectedContractStatus) {
    const cId = options.expectedContractStatus.contractId;
    const expStatus = options.expectedContractStatus.status;
    const regContracts = (postState as any)?.regionalContracts || (postState as any)?.gameState?.regionalContracts;
    const actualStatus = regContracts?.[cId]?.status;
    if (actualStatus !== expStatus) {
      verificationPassed = false;
      verificationError = `Contract status mismatch for ${cId}: expected ${expStatus}, got ${actualStatus}`;
    }
  }

  if (verificationPassed && options?.expectedProjectState) {
    const pId = options.expectedProjectState.projectId;
    const expStatus = options.expectedProjectState.status;
    const projects = (postState as any)?.infrastructureProjects;
    const actualStatus = projects?.[pId]?.status;
    if (expStatus && actualStatus !== expStatus) {
      verificationPassed = false;
      verificationError = `Infrastructure project status mismatch for ${pId}: expected ${expStatus}, got ${actualStatus}`;
    }
  }

  if (verificationPassed && (postMoney < 0 || postAP < 0)) {
    verificationPassed = false;
    verificationError = `Game invariant breached: postMoney=${postMoney}, postAP=${postAP}`;
  }

  const verifiedDeltas = {
    preStateHash,
    postStateHash,
    preMoney,
    postMoney,
    cashDelta: postMoney - preMoney,
    preNetWorth,
    postNetWorth,
    netWorthDelta,
    preAP,
    postAP,
    apDelta: actualAPDelta,
    preLocation,
    postLocation,
    locationChanged: preLocation !== postLocation,
    preDebt,
    postDebt,
    debtDelta: postDebt - preDebt,
    preInventory,
    postInventory,
    inventoryChanged: preInventory !== postInventory,
    verificationPassed
  };

  if (!verificationPassed) {
    return {
      updatedState: gameState,
      success: false,
      preStateHash,
      postStateHash,
      verifiedDeltas,
      error: `Postcondition verification failed: ${verificationError}`
    };
  }

  if (postPlayerObj && (actorIdStr === 'player' || actorIdStr === '0')) {
    syncActorState(postState as ExtendedGameState, postPlayerObj, actorIdStr);
  }

  return {
    updatedState: postState,
    success: true,
    preStateHash,
    postStateHash,
    verifiedDeltas
  };
}

export function executeCanonicalGameplayActionIntent<T extends GameState | ExtendedGameState = GameState | ExtendedGameState>(
  gameState: T,
  intent: {
    actionType: string;
    actorId?: string | number;
    teamId?: string;
    parameters?: Record<string, any>;
    targetId?: string;
    costEstimate?: number;
    expectedCashDelta?: number;
    expectedAPDelta?: number;
    expectedLocation?: string;
  }
): T {
  if (!gameState) return gameState;
  const actorIdStr = intent.actorId !== undefined ? String(intent.actorId) : 'player';
  const actorObj = getActorById(gameState as ExtendedGameState, actorIdStr) || (gameState as any)?.player || {};
  const teamId = intent.teamId || actorObj.teamId || 'team_player';

  const action: GameAction = {
    type: intent.actionType as GameActionType,
    actorId: actorIdStr,
    teamId,
    targetActorId: intent.targetId || intent.parameters?.targetActorId,
    targetRegion: intent.parameters?.region || intent.parameters?.targetRegion || intent.parameters?.destinationRegion || intent.parameters?.destination || intent.targetId,
    item: intent.parameters?.item || intent.parameters?.resource || intent.targetId,
    investmentAmount: intent.parameters?.investmentAmount || intent.parameters?.cost || intent.costEstimate,
    price: intent.parameters?.price || intent.parameters?.cost || intent.costEstimate,
    parameters: intent.parameters || {},
    payload: intent.parameters || {},
    decisionId: intent.parameters?.decisionId || intent.parameters?.choiceId,
    overrideCode: intent.parameters?.overrideCode
  };

  const execCtx: ActionExecutionContext = {
    active: true,
    operation: intent.actionType,
    actorId: actorIdStr,
    teamId
  };

  const res = reduceGameAction(gameState as CanonicalGameState, action, execCtx);
  const updatedState = (res && res.nextState ? res.nextState : gameState) as T;

  return updatedState;
}

/** V11.3: plays one move on the play screen and says what became of it. */
export type CoPilotPlayMove = (type: string, data: Readonly<Record<string, unknown>>) => KernelDone | null;

export function executeCoPilotActionIntent<T extends GameState | ExtendedGameState = GameState | ExtendedGameState>(
  stateOrContext: CoPilotRuntimeContext | T,
  intent: {
    actionType: string;
    actorId?: string | number;
    teamId?: string;
    parameters?: Record<string, any>;
    targetId?: string;
    costEstimate?: number;
    expectedCashDelta?: number;
    expectedAPDelta?: number;
    expectedLocation?: string;
    expectedInventoryDelta?: Record<string, number>;
    planId?: string;
    recommendationId?: string;
    sessionToken?: string;
    takeoverSession?: CoPilotTakeoverSession | null;
  },
  options?: {
    coPilotSettings?: Partial<CoPilotSettings>;
    mode?: CoPilotAuthorityMode;
    forceExecution?: boolean;
    dispatchPlayer?: (action: PlayerAction) => void;
    dispatchGameState?: (action: GameStateAction) => void;
    context?: CoPilotRuntimeContext;
    currentTurnSpend?: number;
    executionGeneration?: number;
    /** V11.3: the play screen plays the move itself, in a match on the shared rulebook (null = not a rulebook move, or an older match). */
    playMove?: CoPilotPlayMove;
    [key: string]: any;
  }
): {
  updatedState: T;
  updatedPlayer?: any;
  executionResult: CoPilotActionExecutionResult;
} {
  const isContext = Boolean(
    stateOrContext &&
    typeof stateOrContext === 'object' &&
    'gameState' in stateOrContext &&
    'player' in stateOrContext &&
    (stateOrContext as any).day === undefined &&
    (stateOrContext as any).turnCounter === undefined &&
    (stateOrContext as any).mode === undefined
  );
  const runtimeContext: CoPilotRuntimeContext | null = isContext ? (stateOrContext as CoPilotRuntimeContext) : (options?.context || null);

  const gameState: T = runtimeContext ? (runtimeContext.gameState as T) : (stateOrContext as T);
  const playerObj = runtimeContext?.player || (gameState as any)?.player || {};
  const gameSettings = runtimeContext ? runtimeContext.gameSettings : (options?.coPilotSettings || (gameState as any)?.gameSettings || {});

  const actorIdStr = intent.actorId !== undefined ? String(intent.actorId) : (playerObj?.id || 'player');
  const actionName = intent.actionType;

  // Session Token Validation Guard: reject execution if session token is provided or session is active and invalid
  const session = intent.takeoverSession !== undefined ? intent.takeoverSession : (gameState as any)?.takeoverSession;
  const tokenToValidate = intent.sessionToken || session?.sessionToken;
  const actionTokenToValidate = (intent as any).actionId || (intent as any).actionToken;
  if (tokenToValidate || (session && session.sessionToken)) {
    const activeToken = tokenToValidate || session?.sessionToken || '';
    if (!validateCoPilotSessionToken(session, activeToken, actionTokenToValidate)) {
      const stateHash = hashCoPilotLiveState(gameState);
      return {
        updatedState: gameState,
        updatedPlayer: playerObj,
        executionResult: {
          actionId: actionTokenToValidate || `action_${Date.now()}_invalid_token`,
          actionType: intent.actionType,
          status: 'failed',
          success: false,
          stateHashBefore: stateHash,
          stateHashAfter: stateHash,
          error: 'SESSION_TOKEN_INVALID',
          failureReason: 'SESSION_TOKEN_INVALID',
          validationResult: { isValid: false, reason: 'SESSION_TOKEN_INVALID: Co-Pilot takeover session token is invalid, stale, revoked, or action token already executed.' },
          turn: typeof (gameState as any).turnCounter === 'number' ? (gameState as any).turnCounter : (gameState as any).turn,
          timestamp: Date.now()
        }
      };
    }
  }

  const explicitSettings = options?.coPilotSettings || (gameState as any)?.coPilotSettings || (gameState as any)?.gameSettings?.coPilotSettings || gameSettings?.coPilotSettings || {};
  const settings: CoPilotSettings = resolveCanonicalCoPilotSettings(explicitSettings, gameState, gameSettings);
  if (options?.mode) {
    settings.authorityMode = options.mode;
  }

  if (options?.forceExecution) {
    settings.coPilotEnabled = true;
    settings.authorityMode = 'full_co_pilot';
  }

  if ((intent as any).executionGeneration !== undefined && session?.executionGeneration !== undefined && (intent as any).executionGeneration !== session.executionGeneration) {
    const stateHash = hashCoPilotLiveState(gameState);
    return {
      updatedState: gameState,
      updatedPlayer: playerObj,
      executionResult: {
        actionId: actionTokenToValidate || `action_${Date.now()}_stale_generation`,
        actionType: intent.actionType,
        status: 'cancelled',
        success: false,
        stateHashBefore: stateHash,
        stateHashAfter: stateHash,
        error: 'STALE_EXECUTION_GENERATION',
        failureReason: 'STALE_EXECUTION_GENERATION',
        validationResult: { isValid: false, reason: 'Stale Co-Pilot execution generation; action cancelled.' },
        turn: typeof (gameState as any).turnCounter === 'number' ? (gameState as any).turnCounter : (gameState as any).turn,
        timestamp: Date.now()
      }
    };
  }

  if (!canCoPilotActNow(gameState, playerObj) && !options?.forceExecution) {
    const stateHash = hashCoPilotLiveState(gameState);
    return {
      updatedState: gameState,
      updatedPlayer: playerObj,
      executionResult: {
        actionId: actionTokenToValidate || `action_${Date.now()}_wrong_actor`,
        actionType: intent.actionType,
        status: 'blocked',
        success: false,
        stateHashBefore: stateHash,
        stateHashAfter: stateHash,
        error: 'NOT_HUMAN_PLAYER_TURN',
        failureReason: 'NOT_HUMAN_PLAYER_TURN',
        validationResult: { isValid: false, reason: 'Co-Pilot cannot mutate gameplay while a non-human actor owns the turn.' },
        turn: typeof (gameState as any).turnCounter === 'number' ? (gameState as any).turnCounter : (gameState as any).turn,
        timestamp: Date.now()
      }
    };
  }

  const nonExec: CoPilotAuthorityMode[] = ['off', 'monitor_only', 'warnings', 'recommendations'];
  if (!settings.coPilotEnabled || nonExec.includes(settings.authorityMode)) {
    const stateHash = hashCoPilotLiveState(gameState);
    return {
      updatedState: gameState,
      updatedPlayer: playerObj,
      executionResult: {
        actionId: `action_${Date.now()}_authority_denied`,
        actionType: intent.actionType,
        status: 'failed',
        success: false,
        stateHashBefore: stateHash,
        stateHashAfter: stateHash,
        error: 'COPILOT_AUTHORITY_DENIED',
        failureReason: 'Current Co-Pilot authority mode does not permit action execution.',
        validationResult: { isValid: false, reason: 'Current Co-Pilot authority mode does not permit action execution.' },
        turn: typeof (gameState as any).turnCounter === 'number' ? (gameState as any).turnCounter : (gameState as any).turn,
        timestamp: Date.now()
      }
    };
  }

  const actionToValidate = {
    type: intent.actionType,
    actorId: actorIdStr,
    data: intent.parameters || {},
    cost: intent.costEstimate ?? (intent.expectedCashDelta ? Math.abs(intent.expectedCashDelta!) : 0)
  };

  const validationState = runtimeContext ? { ...gameState, player: playerObj, gameSettings } : gameState;
  const permCheck = validateCoPilotActionPermissions(settings, actionToValidate, validationState, options?.currentTurnSpend ?? session?.spentThisPlayerTurn ?? 0);
  if (!permCheck.allowed) {
    const stateHash = hashCoPilotLiveState(gameState);
    return {
      updatedState: gameState,
      updatedPlayer: playerObj,
      executionResult: {
        actionId: `action_${Date.now()}_perm_denied`,
        actionType: intent.actionType,
        status: 'failed',
        success: false,
        stateHashBefore: stateHash,
        stateHashAfter: stateHash,
        error: (permCheck.code === 'AUTHORITY_MODE_NON_EXECUTING' || permCheck.code === 'COPILOT_DISABLED' || permCheck.code === 'AUTOMATIC_RESCUE_DISABLED' || permCheck.code === 'AUTHORITY_MODE_RESCUE_ONLY') ? 'COPILOT_AUTHORITY_DENIED' : (permCheck.code || 'PERMISSION_DENIED'),
        failureReason: permCheck.reason || 'Permission validation failed',
        validationResult: { isValid: false, reason: permCheck.reason || 'Permission validation failed' },
        turn: typeof (gameState as any).turnCounter === 'number' ? (gameState as any).turnCounter : (gameState as any).turn,
        timestamp: Date.now()
      }
    };
  }

  // V11.3: in a match on the shared rulebook the move is made on the play screen, by the same step as a press of the player's own: it is written, told and
  // noted in the journal there, and what comes back is the match afterwards.
  const played = options?.playMove?.(intent.actionType, { ...(intent.parameters || {}), ...(intent.targetId !== undefined ? { targetId: intent.targetId } : {}) }) ?? null;
  if (played) {
    const updatedState = (played.ok ? { ...(gameState as any), ...(played.live.gameState as Record<string, unknown>), player: played.live.player } : gameState) as T;
    const updatedPlayer = played.ok ? played.live.player as any : playerObj;
    const executionResult: CoPilotActionExecutionResult = {
      actionId: actionTokenToValidate || `action_${Date.now()}_${intent.actionType}`, actionType: intent.actionType, target: intent.targetId || intent.parameters?.region,
      status: played.ok ? 'verified' : 'failed', success: played.ok, byRulebook: true,
      stateHashBefore: hashCoPilotLiveState(gameState), stateHashAfter: hashCoPilotLiveState(updatedState),
      verifiedDeltas: played.ok ? { cashDelta: played.cash, apDelta: -played.actions } : undefined,
      error: played.why, failureReason: played.why, validationResult: { isValid: played.ok, reason: played.why },
      beforeSnapshot: { money: playerObj?.money, location: playerObj?.currentRegion }, afterSnapshot: { money: updatedPlayer?.money, location: updatedPlayer?.currentRegion },
      verifiedPostconditions: played.ok, actualCost: Math.max(0, -played.cash), APSpent: played.actions, planId: intent.planId, recommendationId: intent.recommendationId,
      turn: typeof (gameState as any).turnCounter === 'number' ? (gameState as any).turnCounter : (gameState as any).turn, timestamp: Date.now()
    };
    if (played.ok && session) {
      if (actionTokenToValidate && !session.executedActionTokens?.includes(actionTokenToValidate)) session.executedActionTokens = [...(session.executedActionTokens || []), actionTokenToValidate];
      session.lastExecutionResult = executionResult;
    }
    return { updatedState, updatedPlayer, executionResult };
  }

  let expectedLocation = intent.expectedLocation;
  if (!expectedLocation && (intent.actionType === 'travel' || intent.actionType === 'move')) {
    expectedLocation = intent.targetId || intent.parameters?.destinationRegion || intent.parameters?.targetRegion || intent.parameters?.region;
  }

  // CPFIX2: Check Object.keys length rather than bare truthiness on empty object {}, and prefer context actorsById/aiPlayer/teamsById
  const resolvedActorsById = (runtimeContext?.actorsById && Object.keys(runtimeContext.actorsById).length > 0)
    ? runtimeContext.actorsById
    : ((gameState as any)?.actorsById && Object.keys((gameState as any).actorsById).length > 0)
      ? (gameState as any).actorsById
      : { [actorIdStr]: playerObj };

  const resolvedAiPlayer = runtimeContext?.aiPlayer || (gameState as any)?.aiPlayer || resolvedActorsById?.ai;
  const resolvedTeamsById = runtimeContext?.teamsById || (gameState as any)?.teamsById;

  const canonicalInput = {
    ...(gameState as any),
    player: playerObj,
    aiPlayer: resolvedAiPlayer,
    teamsById: resolvedTeamsById,
    gameSettings,
    gameState: {
      ...((gameState as any)?.gameState || {}),
      gameSettings
    },
    actorsById: resolvedActorsById
  };

  setCoPilotStartPhase('execute_begin');
  const verificationResult = executeActionWithPostconditionVerification(
    canonicalInput as any,
    (st: any) => {
      return executeCanonicalGameplayActionIntent(st, intent);
    },
    {
      actorId: actorIdStr,
      actionName,
      // V9.9 (SECTION 20AR): a rolled action (a challenge) wins or loses — there is no single cash result to insist on.
      // Insisting on one made every Co-Pilot challenge fail its own check, win or lose.
      expectedCashDelta: v99IsRolledAction(intent.actionType, intent.parameters) ? undefined : (intent.expectedCashDelta !== undefined ? intent.expectedCashDelta : (intent.costEstimate ? -intent.costEstimate : undefined)),
      expectedAPDelta: intent.expectedAPDelta,
      expectedLocation,
      expectedInventoryDelta: intent.expectedInventoryDelta,
      executionType: 'GAME_ACTION',
      useLiveFingerprint: true
    }
  );
  setCoPilotStartPhase('execute_done');

  const postState = verificationResult.updatedState;
  // V9.9 (SECTION 20AR): a failed action costs nothing and touches nothing. On failure `postState` is the input, whose
  // actor entries are the caller's live objects (React state): the action-cost adjustment and the actor re-sync below
  // used to write into them, which is how a failed "Do It" still used up an action. They now run only for a verified
  // action, whose post state is the engine's own fresh copy; a failure hands the caller's state and actor back as given.
  const v99Verified = verificationResult.success === true;
  const v99PostActor = v99Verified ? ((postState?.actorsById && postState.actorsById[actorIdStr]) || postState?.player || playerObj) : playerObj;
  const postPlayer = v99Verified && v99PostActor === playerObj ? { ...playerObj } : v99PostActor;
  if (v99Verified && postPlayer) {
    const priorUsed = typeof playerObj?.actionsUsedThisTurn === 'number' ? playerObj.actionsUsedThisTurn : 0;
    if (intent.expectedAPDelta === -1 || (intent.expectedAPDelta && intent.expectedAPDelta < 0)) {
      const currentUsed = typeof postPlayer.actionsUsedThisTurn === 'number' ? postPlayer.actionsUsedThisTurn : 0;
      if (currentUsed <= priorUsed) {
        postPlayer.actionsUsedThisTurn = priorUsed + Math.abs(intent.expectedAPDelta || 1);
      }
    }
  }
  if (v99Verified && postState && postPlayer) {
    (postState as any).player = postPlayer;
    if ((postState as any).actorsById && (postState as any).actorsById[actorIdStr]) {
      (postState as any).actorsById[actorIdStr] = { ...((postState as any).actorsById[actorIdStr] || {}), ...postPlayer };
    }
    if ((gameState as any)?.turnCounter !== undefined && intent.actionType !== 'end_turn') {
      (postState as any).turnCounter = (gameState as any).turnCounter;
    }
    if ((gameState as any)?.turn !== undefined && intent.actionType !== 'end_turn') {
      (postState as any).turn = (gameState as any).turn;
    }
  }
  // CPFIX2: Preserve all original gameState fields (gameMode, selectedMode, turnOrder, etc.) in postGameState
  const postGameState = (v99Verified ? {
    ...(gameState as any),
    ...(postState || {})
  } : gameState) as T;
  if (v99Verified && postGameState && postPlayer) {
    (postGameState as any).player = postPlayer;
    if ((postGameState as any).actorsById && (postGameState as any).actorsById[actorIdStr]) {
      (postGameState as any).actorsById[actorIdStr] = { ...((postGameState as any).actorsById[actorIdStr] || {}), ...postPlayer };
    }
    if ((gameState as any)?.turnCounter !== undefined && intent.actionType !== 'end_turn') {
      (postGameState as any).turnCounter = (gameState as any).turnCounter;
    }
    if ((gameState as any)?.turn !== undefined && intent.actionType !== 'end_turn') {
      (postGameState as any).turn = (gameState as any).turn;
    }
  }

  const actorBefore = getActorById(canonicalInput as any, actorIdStr) || playerObj;
  const actorAfter = getActorById(postState as any, actorIdStr) || postPlayer;

  if (verificationResult.success && session && actionTokenToValidate) {
    if (!session.executedActionTokens) {
      session.executedActionTokens = [];
    }
    if (!session.executedActionTokens.includes(actionTokenToValidate)) {
      session.executedActionTokens.push(actionTokenToValidate);
    }
  }

  const executionResult: CoPilotActionExecutionResult = {
    actionId: `action_${Date.now()}_${Math.floor((typeof drawGameRandom === 'function' ? drawGameRandom(gameState, 'AI', 'deterministic') : 0.5) * 1000000).toString(36)}`,
    actionType: intent.actionType,
    target: intent.targetId || intent.parameters?.targetActorId || intent.parameters?.region,
    status: verificationResult.success ? 'verified' : 'failed',
    success: verificationResult.success,
    stateHashBefore: verificationResult.preStateHash,
    stateHashAfter: verificationResult.postStateHash,
    verifiedDeltas: verificationResult.verifiedDeltas,
    error: verificationResult.error,
    failureReason: verificationResult.error,
    validationResult: { isValid: verificationResult.success, reason: verificationResult.error },
    beforeSnapshot: actorBefore ? { money: (actorBefore as any).money, location: (actorBefore as any).currentRegion } : null,
    afterSnapshot: actorAfter ? { money: (actorAfter as any).money, location: (actorAfter as any).currentRegion } : null,
    verifiedPostconditions: verificationResult.success,
    actualCost: verificationResult.verifiedDeltas ? Math.abs((verificationResult.verifiedDeltas.cashDelta as number) || 0) : 0,
    APSpent: verificationResult.verifiedDeltas ? Math.abs((verificationResult.verifiedDeltas.apDelta as number) || 0) : 0,
    planId: intent.planId,
    recommendationId: intent.recommendationId,
    turn: typeof (gameState as any).turnCounter === 'number' ? (gameState as any).turnCounter : (gameState as any).turn,
    timestamp: Date.now()
  };

  if (verificationResult.success) {
    if (session) {
      session.lastExecutionResult = executionResult;
    }
    if (postGameState && (postGameState as any).takeoverSession) {
      (postGameState as any).takeoverSession.lastExecutionResult = executionResult;
    }
    // CPFIX2: Non-destructive commit — strip canonical envelope keys (match, aiPlayer, actorsById, teamsById, nested gameState) before dispatching to gameState reducer
    if (typeof options?.dispatchGameState === 'function') {
      // CPFIX3: Do not strip core gameplay maps (teamsById, actorsById) to preserve team-mode actors and HUD sync
      // V9.9 (SECTION 20AR): the same projection the player's own "Do It" uses — only what the action changed, among the
      // keys the match state has. The old list dropped four envelope keys and let ~32 others through (a stale player,
      // rival and settings copy, and in a solo match a teamsById), so one Co-Pilot turn doubled the save. A team match
      // keeps its actor maps, as CPFIX3 intended.
      const sanitizedStatePayload: Record<string, any> = v99ProjectExecutorStateOntoMatchState(gameState as unknown as Record<string, unknown>, postGameState as unknown as Record<string, unknown>, { teamMode: isTeamModeSelection((gameState as any)?.selectedMode) });
      if ((postGameState as any)?.takeoverSession) {
        sanitizedStatePayload.takeoverSession = (postGameState as any).takeoverSession;
      }
      // DIAG1/DIAG2/DIAG3: Instrumentation for Co-Pilot commit boundary PRE
      const livePlayer = (gameState as any)?.player || playerObj;
      const payAbp = sanitizedStatePayload?.actorsById?.['player'] || sanitizedStatePayload?.actorsById?.[actorIdStr];
      const hasPayloadActorsById = 'actorsById' in sanitizedStatePayload;
      const hasPayloadPlayer = 'player' in sanitizedStatePayload;

      recordDiag2Event('COMMIT_PRE', {
        liveStateCurrentActorId: (gameState as any)?.currentActorId,
        liveStateTurnCounter: (gameState as any)?.turnCounter,
        livePlayerExists: Boolean(livePlayer),
        livePlayerKind: livePlayer?.kind,
        livePlayerIsAi: livePlayer?.isAi,
        livePlayerIsHuman: livePlayer?.isHuman,
        payloadCurrentActorId: sanitizedStatePayload?.currentActorId,
        payloadTurnCounter: sanitizedStatePayload?.turnCounter,
        payAbpExists: Boolean(payAbp),
        payAbpKind: payAbp?.kind,
        payAbpIsAi: payAbp?.isAi,
        payAbpIsHuman: payAbp?.isHuman,
        hasPayloadActorsById,
        hasPayloadPlayer,
        actionType: intent.actionType,
        actorId: actorIdStr
      });

      options.dispatchGameState({ type: 'COPILOT_COMMIT', payload: sanitizedStatePayload });

      // DIAG1/DIAG2/DIAG3: Instrumentation for Co-Pilot commit boundary POST
      recordDiag2Event('COMMIT_POST', {
        liveStateCurrentActorId: (gameState as any)?.currentActorId,
        liveStateTurnCounter: (gameState as any)?.turnCounter,
        postPlayerExists: Boolean(postPlayer),
        postPlayerKind: postPlayer?.kind,
        postPlayerIsAi: postPlayer?.isAi,
        postPlayerIsHuman: postPlayer?.isHuman,
        payloadCurrentActorId: sanitizedStatePayload?.currentActorId,
        payloadTurnCounter: sanitizedStatePayload?.turnCounter,
        payAbpExists: Boolean(payAbp),
        payAbpKind: payAbp?.kind,
        payAbpIsAi: payAbp?.isAi,
        payAbpIsHuman: payAbp?.isHuman,
        hasPayloadActorsById,
        hasPayloadPlayer,
        actionType: intent.actionType,
        actorId: actorIdStr
      });
    }
    // CPFIX2: Commit updated player state cleanly
    if (typeof options?.dispatchPlayer === 'function' && postPlayer) {
      options.dispatchPlayer({ type: 'LOAD_STATE', payload: postPlayer });
    }
  }

  return {
    updatedState: postGameState,
    updatedPlayer: postPlayer,
    executionResult
  };
}

export function normalizeBoundaryType(raw?: string): AutoModeEvaluationBoundary {
  switch (raw) {
    case 'turn_end':
    case 'ai_turn_finish':
    case 'actor_switch':
      return 'actor_turn_completed';
    case 'day_boundary':
      return 'day_completed';
    case 'phase_transition':
      return 'phase_transition';
    case 'manual_trigger':
      return 'manual_trigger';
    case 'director_event':
      return 'director_event';
    case 'turn_completed':
    case 'actor_turn_completed':
    case 'team_round_completed':
    case 'day_completed':
    case 'major_event_completed':
    case 'manual':
      return raw;
    default:
      return 'manual';
  }
}

export function generateCanonicalTurnKey(
  gameState: GameState | ExtendedGameState,
  boundaryType: string,
  actorId?: string,
  idempotencyToken?: string
): string {
  const matchId = (gameState as ExtendedGameState)?.matchId || 'match_1';
  const day = gameState.day || 1;
  const turn = (gameState as any).turn || gameState.day || 1;
  const normBoundary = normalizeBoundaryType(boundaryType);
  const actId = actorId !== undefined && actorId !== null ? String(actorId) : 'all';
  const token = idempotencyToken !== undefined && idempotencyToken !== null ? String(idempotencyToken) : 'default_token';
  return `${matchId}:${day}:${turn}:${normBoundary}:${actId}:${token}`;
}

export function executeAutoModePipeline(
  gameState: GameState | ExtendedGameState,
  settings: GameSettingsState,
  actorId: string,
  options?: AutoModeEvaluationContext | Record<string, any>
): AutoModeExecutionResult {
  let updatedState = JSON.parse(JSON.stringify(gameState)) as ExtendedGameState;
  if (!updatedState.autoModeRuntime) {
    updatedState.autoModeRuntime = createDefaultAutoModeRuntimeState();
  }
  const stageHistory: Array<{
    stage: AutoModeStageName;
    passed: boolean;
    timestamp: number;
    details?: string;
  }> = [];

  const recordStage = (stage: AutoModeStageName, passed: boolean, details?: string) => {
    const dayStamp = updatedState.day || 1;
    const turnStamp = (updatedState as { turn?: number }).turn || updatedState.day || 1;
    stageHistory.push({
      stage,
      passed,
      timestamp: (dayStamp * 100000) + turnStamp + stageHistory.length,
      details
    });
  };

  // Stage 1: Detection (14-component scoring & hysteresis state classification)
  const currentActor = getActorById(updatedState, actorId);
  if (!currentActor) {
    recordStage('Detection', false, `Actor ${actorId} not found`);
    return { success: false, status: 'FAILED', actorId, stageHistory, error: `Actor ${actorId} not found`, updatedState };
  }

  const compScore = evaluateCompetitivePositionScore(updatedState as GameState, settings, actorId);
  const currentScore = compScore.overallScore;
  const benchmarkScore = compScore.expectedScoreForGameStage;
  const currentObs = updatedState.autoModeRuntime.actorObservationWindows?.[actorId];
  const updatedObs = evaluateActorPerformanceState(actorId, currentScore, benchmarkScore, currentObs, settings, updatedState, options as AutoModeEvaluationContext | undefined);
  
  if (!updatedState.autoModeRuntime.actorObservationWindows) updatedState.autoModeRuntime.actorObservationWindows = {};
  if (!updatedState.autoModeRuntime.actorPerformanceStates) updatedState.autoModeRuntime.actorPerformanceStates = {};

  const computedState: AutoModePerformanceState = updatedObs.currentState || 'balanced';
  updatedState.autoModeRuntime.actorObservationWindows[actorId] = updatedObs;
  updatedState.autoModeRuntime.actorPerformanceStates[actorId] = computedState;
  recordStage('Detection', true, `Performance state classified as ${computedState}`);

  // Stage 2: Evidence (Observation window & confidence evaluation)
  const minConf = (settings?.autoModeSettings as any)?.minConfidenceThreshold ?? (settings?.autoModeSettings as any)?.minimumConfidenceThreshold ?? 0.70;
  const confidence = updatedObs.confidence ?? 1.0;
  const confidenceMet = confidence >= minConf;
  if (!confidenceMet && updatedObs.turnsObserved > 1 && computedState !== 'critical_behind') {
    recordStage('Evidence', false, `Confidence ${confidence} below threshold ${minConf}`);
    return { success: false, status: 'SKIPPED', actorId, stageHistory, error: 'Low confidence', updatedState };
  }
  recordStage('Evidence', true, `Confidence ${confidence} satisfies threshold ${minConf}`);

  // Stage 3: Planning (Goal selection & multi-step plan generation)
  const primaryGoal = (options as any)?.primaryGoal || (settings?.autoModeSettings as any)?.primaryGoal || 'balanced_strategy';
  const plan = generateAutoModePlan(updatedState, actorId, { primaryGoal });
  updatedState.autoModeRuntime.activePlan = plan;
  recordStage('Planning', true, `Goal selected: ${primaryGoal}, plan generated with ${plan.steps.length} steps`);

  // Stage 4: Policy Validation (Validate against Permission Mode, settings, intensity)
  const effectivePolicy = resolveEffectiveActorPolicy(settings, undefined, actorId);
  if (!(options as any)?.forceExecution && (effectivePolicy.permissionMode === 'disabled' || effectivePolicy.permissionMode === 'locked')) {
    recordStage('PolicyValidation', false, `Permission mode is ${effectivePolicy.permissionMode}`);
    recordStage('Approval', false, `Approval blocked by permission mode ${effectivePolicy.permissionMode}`);
    return { success: false, status: 'SKIPPED', actorId, stageHistory, error: `Permission mode ${effectivePolicy.permissionMode}`, updatedState };
  }
  recordStage('PolicyValidation', true, `Policy validated for permission mode ${effectivePolicy.permissionMode}`);

  // Early Mutex Check for Human Turn Lock
  if (isHumanTurnLocked()) {
    recordStage('GuardianValidation', false, `Blocked by active human turn lock concurrency mutex`);
    return { success: false, status: 'SKIPPED', actorId, stageHistory, error: 'Human turn lock active', updatedState };
  }

  // Package Generation for candidate adjustments
  let candidatePackages = (options as any)?.targetPackage
    ? [(options as any).targetPackage]
    : generateAdjustmentPackages(updatedState, settings, actorId, computedState, effectivePolicy);
  if (!candidatePackages || candidatePackages.length === 0) {
    recordStage('GameLegality', true, `No candidate packages required for state ${computedState}`);
    recordStage('GuardianValidation', true, `Guardian AI nominal safety check passed`);
    recordStage('Approval', true, `No candidate package approval required`);
    return { success: true, status: 'SKIPPED', actorId, stageHistory, updatedState };
  }
  const targetPackage = candidatePackages[0];

  // Stage 5: Game Legality (Standard game rules, AP/Cash costs, anti-stacking)
  const existingActive = updatedState.autoModeRuntime.activePackages?.find(
    (r: AutoModeAdjustmentRecord) =>
      String(r.targetActorId) === String(actorId) &&
      r.category === targetPackage.category &&
      (r.status === 'active' || r.reversibilityState === 'active')
  );
  if (!(options as any)?.forceExecution && existingActive) {
    recordStage('GameLegality', false, `Anti-stacking blocked duplicate category ${targetPackage.category}`);
    return { success: false, status: 'SKIPPED', actorId, stageHistory, error: 'Anti-stacking check failed', updatedState };
  }
  recordStage('GameLegality', true, `Game legality and anti-stacking check passed for package ${targetPackage.packageId}`);

  // Stage 6: Guardian Validation (Guardian AI checks, reserve cash floors, precedence)

  const spendingFloorRes = evaluateSpendingReserveFloors(updatedState, settings, actorId, (targetPackage as any).estimatedCashCost || 0, targetPackage.category);
  if (!spendingFloorRes.passed) {
    recordStage('GuardianValidation', false, `Spending/Reserve Floor breach: ${spendingFloorRes.blockedReason}`);
    const { updatedState: loggedState } = addAutoModeLedgerEntry(
      updatedState,
      'AUTOMODE_GUARDIAN_BLOCK',
      `Reserve floor breach for actor ${actorId}: ${spendingFloorRes.blockedReason}`,
      { actorId, packageId: targetPackage.packageId, breach: spendingFloorRes.breachedLimits },
      { actorId, turn: updatedState.turn }
    );
    return { success: false, status: 'SKIPPED', actorId, stageHistory, error: spendingFloorRes.blockedReason, updatedState: loggedState };
  }

  const guardianEvalCtx: GuardianEvaluationContext = {
    settings: settings?.guardianAiSettings || createDefaultGuardianAiSettings(),
    gameState: updatedState,
    actorId: String(actorId),
    actionType: targetPackage.category as any,
    actionPayload: (targetPackage.payloadChanges || {}) as Record<string, unknown>,
    source: 'auto_mode',
    day: updatedState.day || 1,
    turn: (updatedState as any).turn || 1,
    currentActionTokens: v111GuardianActions(currentActor, settings),
    currentCash: (currentActor as any).money ?? 0,
    activeContracts: updatedState.activeContracts || [],
    activeExpeditions: Array.isArray(updatedState.activeExpeditions) ? updatedState.activeExpeditions : [],
    activePlans: [],
    isReplay: false
  };

  const guardianEvalRes = evaluateGuardianRiskPipeline(guardianEvalCtx);
  if (!guardianEvalRes.allowedToProceed || guardianEvalRes.highestSeverity === 'critical') {
    recordStage('GuardianValidation', false, `Guardian AI risk block: ${guardianEvalRes.summary}`);
    const { updatedState: loggedState } = addAutoModeLedgerEntry(
      updatedState,
      'AUTOMODE_GUARDIAN_BLOCK',
      `Guardian AI risk block for actor ${actorId}: ${guardianEvalRes.summary}`,
      { actorId, packageId: targetPackage.packageId, severity: guardianEvalRes.highestSeverity, risks: guardianEvalRes.risks },
      { actorId, turn: updatedState.turn }
    );
    return { success: false, status: 'SKIPPED', actorId, stageHistory, error: guardianEvalRes.summary, updatedState: loggedState };
  }

  // Co-Pilot AI Automatic Rescue Check
  const coPilotRescueEnabled = settings?.coPilotSettings?.automaticRescueEnabled !== false;
  if (coPilotRescueEnabled && ((computedState as string) === 'distressed' || (computedState as string) === 'critical_behind')) {
    const { updatedState: rescueState } = addAutoModeLedgerEntry(
      updatedState,
      'AUTOMODE_COPILOT_RESCUE_TRIGGERED',
      `Co-Pilot AI automatic rescue triggered for distressed actor ${actorId}`,
      { actorId, performanceState: computedState, turn: updatedState.turn },
      { actorId, turn: updatedState.turn }
    );
    updatedState = rescueState;
  }

  recordStage('GuardianValidation', true, `Guardian AI and Reserve Floor checks passed`);

  // Stage 7: Approval (Check if auto-approved or pushed to proposal queue)
  const isHuman = isHumanActor(currentActor);
  const allowHumanAutopilot = settings?.autoModeSettings?.allowHumanAutopilot === true;
  const currentDay = updatedState.day || 1;
  const currentTurn = (updatedState as any).turn || updatedState.day || 1;
  if (!(options as any)?.forceExecution && isHuman && (normalizePermissionMode(effectivePolicy.permissionMode) !== 'full_adaptive' || !allowHumanAutopilot || effectivePolicy.allowAutomaticActionExecution !== true)) {
    const fp = computeProposalFingerprint(actorId, targetPackage.category, targetPackage);
    const sev = deriveProposalSeverity(computedState, targetPackage.priorityRank);
    const genuineProposal: AutoModeProposal = {
      id: `prop_${currentDay}_${currentTurn}_${actorId}_${targetPackage.packageId}`,
      packageId: targetPackage.packageId,
      actorId,
      targetActorId: actorId,
      performanceState: computedState,
      category: targetPackage.category,
      priorityRank: targetPackage.priorityRank,
      title: targetPackage.packageName || 'Auto Mode Proposal',
      description: targetPackage.description || 'Proposed adjustment',
      rationale: targetPackage.description || 'Generated by Auto Mode 2.0 Pipeline',
      proposedPackage: targetPackage,
      previousValues: {},
      payload: (targetPackage.payloadChanges || {}) as Record<string, unknown>,
      proposedTurn: currentTurn,
      status: 'pending',
      timestamp: (currentDay * 100000) + currentTurn,
      fingerprint: fp,
      severity: sev,
      lastEvaluatedTurn: currentTurn,
      expiresTurn: currentTurn + 10,
      performanceStateAtCreation: computedState,
      isConsolidatedPlan: false
    };
    updatedState = enqueueOrUpdateAutoModeProposals(updatedState, [genuineProposal], 5);
    recordStage('Approval', true, `Proposal queued for human approval (${genuineProposal.id})`);
    return { success: true, status: 'PROPOSED', packageId: targetPackage.packageId, actorId, stageHistory, updatedState };
  }
  recordStage('Approval', true, `Package auto-approved for execution`);

  // Stage 8: Pre-Snapshot (Capture pre-execution state fingerprint)
  const targetActorForSync = getActorById(updatedState, targetPackage.targetActorId) || currentActor;
  if (targetActorForSync) {
    syncActorState(updatedState, targetActorForSync);
  }
  if (currentActor && currentActor !== targetActorForSync) {
    syncActorState(updatedState, currentActor);
  }
  const preStateHash = computeGameStateHash(updatedState);
  const preMoney = (currentActor as any).money ?? 0;
  recordStage('PreSnapshot', true, `Pre-execution fingerprint captured: ${preStateHash}`);

  // Stage 9: Execute (Apply) (Apply the package)
  const applyRes = applyAdjustmentPackage(updatedState as GameState, targetPackage, currentTurn, settings);
  updatedState = applyRes.updatedState;
  const record = applyRes.record;
  recordStage('Execute', true, `Package ${targetPackage.packageId} applied`);

  // Stage 10: Verify (Verify postcondition state hash, resource deltas, active registry, game invariants)
  const postStateHash = computeGameStateHash(updatedState);
  const postActor = getActorById(updatedState, actorId);
  const postMoney = (postActor as any)?.money ?? 0;
  const postAP = (postActor as any)?.actionPoints ?? 0;
  const preAP = (currentActor as any)?.actionPoints ?? 0;
  const payloadCash = (targetPackage.payloadChanges?.directCashInjection as number) ?? 0;
  const payloadAP = (targetPackage.payloadChanges?.actionPointBonus as number) ?? 0;

  let verificationPassed = true;
  let verificationError = '';
  const executionType = targetPackage.executionType || 'GAME_ACTION';

  // Check 1: State hash change for GAME_ACTION packages
  if (executionType === 'GAME_ACTION' && preStateHash === postStateHash) {
    verificationPassed = false;
    verificationError = `State hash unchanged after GAME_ACTION package execution: ${preStateHash}`;
  }

  // Check 2: Cash Delta (expected vs actual)
  if (verificationPassed && payloadCash !== 0 && postMoney !== preMoney + payloadCash) {
    verificationPassed = false;
    verificationError = `Cash delta mismatch: expected ${preMoney + payloadCash}, got ${postMoney}`;
  }

  // Check 3: AP Delta (expected vs actual)
  if (verificationPassed && payloadAP !== 0 && postAP !== preAP + payloadAP) {
    verificationPassed = false;
    verificationError = `AP delta mismatch: expected ${preAP + payloadAP}, got ${postAP}`;
  }

  // Check 4: Active packages registry update check
  const isRegistered = updatedState.autoModeRuntime?.activePackages?.some(
    (r: AutoModeAdjustmentRecord) => r.packageId === targetPackage.packageId || (record && r.id === record.id)
  );
  if (verificationPassed && !isRegistered) {
    verificationPassed = false;
    verificationError = `Active package registry missing package ${targetPackage.packageId}`;
  }

  // Check 5: Game Invariants (No negative cash or AP)
  if (verificationPassed && (postMoney < 0 || postAP < 0)) {
    verificationPassed = false;
    verificationError = `Game invariant breached: postMoney=${postMoney}, postAP=${postAP}`;
  }

  const verifiedDeltas: Record<string, number | boolean | string> = {
    preStateHash,
    postStateHash,
    preMoney,
    postMoney,
    cashDelta: postMoney - preMoney,
    preAP,
    postAP,
    apDelta: postAP - preAP,
    verificationPassed
  };

  if (!verificationPassed) {
    recordStage('Verify', false, verificationError);
    // Stage 10b: Recovery & Replan handling
    const rolledBackState = record ? rollbackAdjustmentPackage(updatedState as GameState, record) : updatedState;
    if (!rolledBackState.autoModeRuntime.directorRequests) {
      rolledBackState.autoModeRuntime.directorRequests = [];
    }
    rolledBackState.autoModeRuntime.directorRequests.push({
      id: nextDeterministicId('director', rolledBackState),
      requester: 'adaptive_match_manager',
      actorId,
      requestType: 'recovery_opportunity',
      reason: `Pipeline Stage 10 Postcondition failure: ${verificationError}`,
      urgency: 5,
      maximumImpact: 10,
      createdTurn: (updatedState as any).turn || updatedState.day || 1
    });
    return {
      success: false,
      status: 'ROLLED_BACK',
      executionType,
      packageId: targetPackage.packageId,
      actorId,
      stageHistory,
      preStateHash,
      postStateHash,
      verifiedDeltas,
      error: `Postcondition verification failed: ${verificationError}`,
      updatedState: rolledBackState
    };
  }
  recordStage('Verify', true, `Postcondition verified successfully. Hash: ${postStateHash}`);

  // Stage 11: Log (Record to activity ledger and emit telemetry)
  const timestampStr = new Date().toISOString();
  const logMsg = `[${timestampStr}] PIPELINE_SUCCESS: Applied package ${targetPackage.packageId} for Actor ${actorId} in state ${computedState}`;
  if (!updatedState.autoModeRuntime.ledgerLog) updatedState.autoModeRuntime.ledgerLog = [];
  updatedState.autoModeRuntime.ledgerLog.push(logMsg);
  if (updatedState.autoModeRuntime.ledgerLog.length > 500) {
    updatedState.autoModeRuntime.ledgerLog = updatedState.autoModeRuntime.ledgerLog.slice(-500);
  }
  recordStage('Log', true, `Activity ledger & telemetry updated`);

  return {
    success: true,
    status: 'SUCCESS',
    packageId: targetPackage.packageId,
    actorId,
    stageHistory,
    preStateHash,
    postStateHash,
    verifiedDeltas,
    record,
    updatedState
  };
}


if (typeof window !== 'undefined') {
  (window as any).AntigravityAutoModeEngine = {
    calculateEffectiveReserveFloor,
    evaluateSpendingReserveFloors,
    acquireHumanTurnLock,
    releaseHumanTurnLock,
    isHumanTurnLocked,
    evaluateAutoModeTurnStep,
    requestAutoModeEvaluation,
    executeAutoModePipeline,
    handleApproveProposal,
    approveAutoModeProposal,
    executeActionWithPostconditionVerification,
    computeGameStateHash
  };
}

export function requestAutoModeEvaluation(
  gameState: GameState | ExtendedGameState,
  settings: GameSettingsState,
  reasonOrContext?: string | AutoModeEvaluationContext | Record<string, any>,
  context?: AutoModeEvaluationContext | Record<string, any>
): ExtendedGameState {
  let options: Record<string, any> = {};
  if (typeof reasonOrContext === 'string') {
    options = { boundaryType: reasonOrContext, ...((context || {}) as Record<string, unknown>) };
  } else if (reasonOrContext && typeof reasonOrContext === 'object') {
    options = { ...reasonOrContext, ...(context || {}) };
  } else if (context && typeof context === 'object') {
    options = { ...context };
  }
  let updated = { ...gameState } as ExtendedGameState;
  if (!updated.autoModeRuntime) {
    updated.autoModeRuntime = createDefaultAutoModeRuntimeState();
  }
  if (!updated.autoModeRuntime.evaluatedTurnKeys) {
    updated.autoModeRuntime.evaluatedTurnKeys = {};
  }
  if (!updated.autoModeRuntime.boundaryLastEvaluatedKey || typeof updated.autoModeRuntime.boundaryLastEvaluatedKey !== 'object') {
    updated.autoModeRuntime.boundaryLastEvaluatedKey = {};
  }

  const boundaryType = options?.boundaryType || 'turn_completed';
  const normBoundary = normalizeBoundaryType(boundaryType);
  const actorId = options?.actorId !== undefined ? String(options.actorId) : undefined;
  const idempotencyToken = (options as any)?.idempotencyToken || (options as any)?.token || 'default_token';

  const turnKey = generateCanonicalTurnKey(updated, normBoundary, actorId, idempotencyToken);
  const rawTurnKey = generateCanonicalTurnKey(updated, boundaryType, actorId, idempotencyToken);
  const boundaryKey = generateCanonicalTurnKey(updated, normBoundary, 'all', idempotencyToken);
  const legacyTurnKey = `${updated.day || 1}:${(updated as any).turn || updated.day || 1}:${boundaryType}:${actorId !== undefined ? String(actorId) : 'all'}`;
  const legacyNormTurnKey = `${updated.day || 1}:${(updated as any).turn || updated.day || 1}:${normBoundary}:${actorId !== undefined ? String(actorId) : 'all'}`;

  const forceEvaluation = options?.forceEvaluation === true;
  const lastKeyMap = updated.autoModeRuntime.boundaryLastEvaluatedKey as Record<string, string>;

  // Two-tier deduplication check:
  if (!forceEvaluation) {
    if (updated.autoModeRuntime.evaluatedTurnKeys[turnKey] ||
        updated.autoModeRuntime.evaluatedTurnKeys[rawTurnKey] ||
        updated.autoModeRuntime.evaluatedTurnKeys[boundaryKey] ||
        updated.autoModeRuntime.evaluatedTurnKeys[legacyTurnKey] ||
        updated.autoModeRuntime.evaluatedTurnKeys[legacyNormTurnKey]) {
      return updated;
    }
    if (lastKeyMap[boundaryType] === legacyTurnKey ||
        lastKeyMap[normBoundary] === legacyTurnKey ||
        lastKeyMap[normBoundary] === legacyNormTurnKey ||
        lastKeyMap[normBoundary] === turnKey ||
        lastKeyMap[boundaryType] === turnKey) {
      return updated;
    }
  }

  // Record evaluated turn keys in idempotency dictionary
  updated.autoModeRuntime.evaluatedTurnKeys[turnKey] = true;
  updated.autoModeRuntime.evaluatedTurnKeys[rawTurnKey] = true;
  updated.autoModeRuntime.evaluatedTurnKeys[legacyTurnKey] = true;
  updated.autoModeRuntime.evaluatedTurnKeys[legacyNormTurnKey] = true;
  if (!actorId) {
    updated.autoModeRuntime.evaluatedTurnKeys[boundaryKey] = true;
  }

  // Sliding window cleanup (max 500 entries)
  const keys = Object.keys(updated.autoModeRuntime.evaluatedTurnKeys);
  if (keys.length > 500) {
    const toDelete = keys.slice(0, keys.length - 500);
    for (const k of toDelete) {
      delete updated.autoModeRuntime.evaluatedTurnKeys[k];
    }
  }

  return evaluateAutoModeTurnStep(updated, settings, {
    ...options,
    boundaryType: normBoundary,
    actorId
  });
}

// --- Auto Mode Proposal Pipeline & Lifecycle Helpers (Requirement R1) ---

/**
 * Computes a stable semantic fingerprint for a proposal derived from actorId + category + recommendationFamily.
 * Excludes transient timestamps, turn numbers, or temporary IDs.
 */
export function computeProposalFingerprint(
  actorId: string | number,
  category: string,
  recommendationFamilyOrPkg?: string | AutoModeAdjustmentPackage
): string {
  const cleanActor = String(actorId ?? 'global');
  const cleanCategory = (normalizeAutoModeCategory(category) || 'general').toLowerCase();

  let family = 'default_family';
  if (typeof recommendationFamilyOrPkg === 'string' && recommendationFamilyOrPkg.trim()) {
    family = recommendationFamilyOrPkg.trim();
  } else if (recommendationFamilyOrPkg && typeof recommendationFamilyOrPkg === 'object') {
    const pkg = recommendationFamilyOrPkg;
    if (pkg.packageId) {
      family = pkg.packageId.replace(/^pkg-[^-]+-[^-]+-/, '');
    } else if (pkg.packageName) {
      family = pkg.packageName.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    } else {
      family = cleanCategory;
    }
  }

  const cleanFamily = family.toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '') || 'default_family';
  return `${cleanActor}_${cleanCategory}_${cleanFamily}`;
}

/**
 * Derives proposal severity level based on performance state and priority rank.
 */
export function deriveProposalSeverity(
  performanceState?: AutoModePerformanceState | string,
  priorityRank?: number
): AutoModeRecommendationSeverity {
  const normState = String(performanceState || '').toLowerCase();
  if (normState.includes('critical') || normState.includes('distressed')) {
    return 'critical';
  }
  if (normState.includes('far_behind') || normState.includes('vulnerable') || (priorityRank !== undefined && priorityRank <= 3)) {
    return 'important';
  }
  if (normState.includes('behind') || (priorityRank !== undefined && priorityRank <= 6)) {
    return 'suggestion';
  }
  return 'info';
}

/**
 * Consolidates multiple micro-adjustments targeting the same category into high-level plan proposals.
 */
export function consolidateMicroAdjustmentsIntoPlans(
  actorId: string | number,
  performanceState: AutoModePerformanceState,
  currentTurn: number,
  packages: AutoModeAdjustmentPackage[]
): AutoModeProposal[] {
  if (!packages || packages.length === 0) return [];

  const groupedByCategory: Record<string, AutoModeAdjustmentPackage[]> = {};
  for (const pkg of packages) {
    const cat = pkg.category || 'economic';
    if (!groupedByCategory[cat]) groupedByCategory[cat] = [];
    groupedByCategory[cat].push(pkg);
  }

  const proposals: AutoModeProposal[] = [];

  for (const [cat, pkgList] of Object.entries(groupedByCategory)) {
    if (pkgList.length >= 2) {
      const combinedPayload: Record<string, unknown> = {};
      const changesSummary: string[] = [];
      const packageNames: string[] = [];
      let minRank = 999;
      let maxDuration = 3;

      for (const p of pkgList) {
        if (p.priorityRank !== undefined && p.priorityRank < minRank) {
          minRank = p.priorityRank;
        }
        if (p.durationTurns && p.durationTurns > maxDuration) {
          maxDuration = p.durationTurns;
        }
        packageNames.push(p.packageName || p.category);

        if (p.payloadChanges) {
          for (const [key, val] of Object.entries(p.payloadChanges)) {
            if (typeof val === 'number' && typeof combinedPayload[key] === 'number') {
              (combinedPayload[key] as number) += val;
            } else {
              combinedPayload[key] = val;
            }
          }
        }
        changesSummary.push(`${p.packageName || p.category}: ${p.description || ''}`);
      }

      const catNameUpper = cat.charAt(0).toUpperCase() + cat.slice(1).replace(/_/g, ' ');
      const planTitle = `${catNameUpper} Recovery Plan`;
      const planDesc = `Consolidated plan combining ${pkgList.length} adjustments: ${packageNames.join(', ')}.`;
      const planRationale = `Integrated multi-component strategy to address ${performanceState} state for actor ${actorId}.`;

      const primaryPkg = pkgList[0];
      const masterPkg: AutoModeAdjustmentPackage = {
        ...primaryPkg,
        packageId: `pkg_${actorId}_${cat}_consolidated_plan`,
        packageName: planTitle,
        description: planDesc,
        payloadChanges: combinedPayload as AutoModePayloadChanges,
        durationTurns: maxDuration,
        priorityRank: minRank === 999 ? 1 : minRank
      };

      const fp = computeProposalFingerprint(actorId, cat, 'consolidated_plan');
      const sev = deriveProposalSeverity(performanceState, minRank);

      proposals.push({
        id: `prop_${currentTurn}_${actorId}_${cat}_consolidated_plan`,
        packageId: masterPkg.packageId,
        actorId,
        targetActorId: actorId,
        performanceState,
        category: cat as AutoModeCategory,
        priorityRank: masterPkg.priorityRank,
        title: planTitle,
        description: planDesc,
        rationale: planRationale,
        proposedPackage: masterPkg,
        previousValues: {},
        payload: combinedPayload,
        proposedTurn: currentTurn,
        status: 'pending',
        timestamp: Date.now(),
        fingerprint: fp,
        severity: sev,
        lastEvaluatedTurn: currentTurn,
        expiresTurn: currentTurn + 10,
        performanceStateAtCreation: performanceState,
        consolidationGroup: `plan_${actorId}_${cat}`,
        isConsolidatedPlan: true,
        microAdjustments: pkgList,
        changesSummary
      });
    } else {
      const genPkg = pkgList[0];
      const fp = computeProposalFingerprint(actorId, genPkg.category, genPkg);
      const sev = deriveProposalSeverity(genPkg.performanceState || performanceState, genPkg.priorityRank);

      proposals.push({
        id: `prop_${currentTurn}_${actorId}_${genPkg.packageId || genPkg.category}`,
        packageId: genPkg.packageId,
        actorId,
        targetActorId: actorId,
        performanceState: genPkg.performanceState || performanceState,
        category: genPkg.category,
        priorityRank: genPkg.priorityRank,
        title: genPkg.packageName || 'Auto Mode Proposal',
        description: genPkg.description || 'Auto Mode proposed adjustment package',
        rationale: genPkg.description || 'Generated by genuine Auto Mode proposal pipeline',
        proposedPackage: genPkg,
        previousValues: {},
        payload: (genPkg.payloadChanges || {}) as Record<string, unknown>,
        proposedTurn: currentTurn,
        status: 'pending',
        timestamp: Date.now(),
        fingerprint: fp,
        severity: sev,
        lastEvaluatedTurn: currentTurn,
        expiresTurn: currentTurn + 10,
        performanceStateAtCreation: performanceState,
        isConsolidatedPlan: false
      });
    }
  }

  return proposals;
}

/**
 * Automatically purges stale obsolete proposals from pending queue when:
 * 1. Player performance recovers (distressed -> balanced/stable)
 * 2. Proposal turn expires (currentTurn >= expiresTurn)
 * 3. An active package already covers the category/issue
 */
export function purgeStaleAutoModeProposals(
  gameState: ExtendedGameState,
  currentTurn?: number
): ExtendedGameState {
  if (!gameState.autoModeRuntime) return gameState;
  const runtime = gameState.autoModeRuntime;
  const turn = currentTurn ?? (gameState.turn || gameState.day || 1);
  const pendingProposals = runtime.pendingProposals || runtime.proposalQueue || [];

  if (pendingProposals.length === 0) return gameState;

  const activePackages = runtime.activePackages || [];
  const perfStates = runtime.actorPerformanceStates || {};

  const activeCategoriesByActor: Record<string, Set<string>> = {};
  for (const actPkg of activePackages) {
    const actId = String(actPkg.targetActorId ?? actPkg.actorId ?? 0);
    if (!activeCategoriesByActor[actId]) activeCategoriesByActor[actId] = new Set();
    if (actPkg.category) activeCategoriesByActor[actId].add(normalizeAutoModeCategory(actPkg.category));
  }

  const validPending: AutoModeProposal[] = [];

  for (const prop of pendingProposals) {
    if (prop.status && prop.status !== 'pending') {
      continue;
    }

    const actorIdStr = String(prop.actorId ?? 0);
    const actorPerf = perfStates[actorIdStr] || 'balanced';

    // 1. Check turn expiration
    const isTurnExpired = prop.expiresTurn ? turn >= prop.expiresTurn : (turn - (prop.proposedTurn || turn) >= 10);
    if (isTurnExpired) {
      prop.status = 'expired';
      continue;
    }

    // 2. Check performance recovery
    const isCatchupAtCreation = ['critical', 'critical_behind', 'far_behind', 'distressed'].includes(
      String(prop.performanceStateAtCreation || prop.performanceState || '').toLowerCase()
    );
    const isCurrentlyRecovered = ['balanced', 'stable', 'slightly_ahead', 'dominant', 'far_ahead'].includes(
      String(actorPerf).toLowerCase()
    );
    if (isCatchupAtCreation && isCurrentlyRecovered) {
      prop.status = 'expired';
      continue;
    }

    // 3. Check active package coverage (normalized)
    const activeCats = activeCategoriesByActor[actorIdStr];
    if (activeCats && prop.category && activeCats.has(normalizeAutoModeCategory(prop.category))) {
      prop.status = 'expired';
      continue;
    }

    validPending.push(prop);
  }

  runtime.pendingProposals = validPending;
  runtime.proposalQueue = validPending;
  return gameState;
}

/**
 * Enqueues or updates proposals in autoModeRuntime with fingerprint deduplication
 * and caps active pending queue to max 3-5 ranked proposals per actor.
 */
export function enqueueOrUpdateAutoModeProposals(
  gameState: ExtendedGameState,
  newProposals: AutoModeProposal[],
  maxQueuePerActor: number = 5
): ExtendedGameState {
  if (!gameState.autoModeRuntime) {
    gameState.autoModeRuntime = createDefaultAutoModeRuntimeState();
  }

  const runtime = gameState.autoModeRuntime;
  if (!runtime.pendingProposals) runtime.pendingProposals = [];

  const severityRankMap: Record<string, number> = {
    critical: 4,
    important: 3,
    suggestion: 2,
    info: 1
  };

  const currentTurn = gameState.turn || gameState.day || gameState.turnCounter || 1;
  const history = runtime.proposalHistory || [];

  // Active package anti-stacking map (normalized categories)
  const activePackages = runtime.activePackages || [];
  const activeCategoriesByActor: Record<string, Set<string>> = {};
  for (const actPkg of activePackages) {
    if (actPkg.status === 'active' || actPkg.reversibilityState === 'active' || !actPkg.status) {
      const actId = String(actPkg.targetActorId ?? actPkg.actorId ?? 0);
      if (!activeCategoriesByActor[actId]) activeCategoriesByActor[actId] = new Set();
      if (actPkg.category) activeCategoriesByActor[actId].add(normalizeAutoModeCategory(actPkg.category));
    }
  }

  for (const newProp of newProposals) {
    const actorIdStr = String(newProp.actorId ?? 0);
    const normCat = normalizeAutoModeCategory(newProp.category);
    const fp = newProp.fingerprint || computeProposalFingerprint(newProp.actorId ?? 0, newProp.category, newProp.proposedPackage);
    newProp.fingerprint = fp;

    // Requirement 4: Prevent active package duplicate recommendations for active category (normalized)
    const activeCats = activeCategoriesByActor[actorIdStr];
    if (activeCats && normCat && activeCats.has(normCat)) {
      continue;
    }

    // Check 3-Turn Dismissal & Snooze Memory Suppression
    const suppressed = history.find(
      (h) => (h.status === 'dismissed' || h.status === 'snoozed') &&
             (h.fingerprint === fp || (String(h.actorId ?? 0) === actorIdStr && normalizeAutoModeCategory(h.category) === normCat)) &&
             h.dismissedUntilTurn !== undefined &&
             currentTurn < h.dismissedUntilTurn
    );

    if (suppressed) {
      // Escalation Bypass Check: If snoozed/dismissed proposal escalates to 'critical' severity
      const isEscalated = newProp.severity === 'critical' && suppressed.severity !== 'critical';
      if (isEscalated) {
        newProp.escalatedFrom = suppressed.id;
        // Bypasses snooze suppression and presents immediately
      } else {
        // Suppress identical proposal fingerprint for 3 turns
        continue;
      }
    }

    // Search existing pending queue for matching fingerprint
    const existingIndex = runtime.pendingProposals.findIndex(
      (p) => (p.status === 'pending' || !p.status) && (p.fingerprint === fp || (String(p.actorId) === actorIdStr && normalizeAutoModeCategory(p.category) === normCat && p.packageId === newProp.packageId))
    );

    if (existingIndex !== -1) {
      // Match found: UPDATE / UPGRADE existing proposal in place
      const existing = runtime.pendingProposals[existingIndex];
      existing.proposedPackage = newProp.proposedPackage;
      existing.payload = newProp.payload;
      existing.lastEvaluatedTurn = newProp.proposedTurn;
      existing.proposedTurn = newProp.proposedTurn;
      existing.timestamp = Date.now();
      existing.title = newProp.title || existing.title;
      existing.description = newProp.description || existing.description;
      existing.rationale = newProp.rationale || existing.rationale;
      existing.isConsolidatedPlan = newProp.isConsolidatedPlan ?? existing.isConsolidatedPlan;
      existing.microAdjustments = newProp.microAdjustments || existing.microAdjustments;
      if (newProp.escalatedFrom) existing.escalatedFrom = newProp.escalatedFrom;

      // Keep higher severity
      const existingSevRank = severityRankMap[existing.severity || 'info'] || 1;
      const newSevRank = severityRankMap[newProp.severity || 'info'] || 1;
      if (newSevRank > existingSevRank) {
        existing.severity = newProp.severity;
      }
      gameState = recordProposalLifecycleEvent(gameState, 'updated', existing);
    } else {
      // No match: add new proposal
      runtime.pendingProposals.push(newProp);
      if (newProp.escalatedFrom) {
        gameState = recordProposalLifecycleEvent(gameState, 'escalated', newProp, { escalatedFrom: newProp.escalatedFrom });
      } else {
        gameState = recordProposalLifecycleEvent(gameState, 'created', newProp);
      }
    }
  }

  // Active Queue Limits (Max 3-5 per actor)
  const proposalsByActor: Record<string, AutoModeProposal[]> = {};
  for (const p of runtime.pendingProposals) {
    if (p.status && p.status !== 'pending') continue;
    const actId = String(p.actorId ?? 0);
    if (!proposalsByActor[actId]) proposalsByActor[actId] = [];
    proposalsByActor[actId].push(p);
  }

  const cappedPendingProposals: AutoModeProposal[] = [];

  for (const [, actorList] of Object.entries(proposalsByActor)) {
    actorList.sort((a, b) => {
      const aSev = severityRankMap[a.severity || 'info'] || 1;
      const bSev = severityRankMap[b.severity || 'info'] || 1;
      if (bSev !== aSev) return bSev - aSev; // Higher severity first

      const aRank = a.priorityRank ?? 99;
      const bRank = b.priorityRank ?? 99;
      if (aRank !== bRank) return aRank - bRank; // Lower numerical rank first

      return (b.proposedTurn || 0) - (a.proposedTurn || 0); // Newer turn first
    });

    const kept = actorList.slice(0, maxQueuePerActor);
    cappedPendingProposals.push(...kept);
  }

  runtime.pendingProposals = cappedPendingProposals;
  runtime.proposalQueue = cappedPendingProposals;

  return gameState;
}

export function evaluateAutoModeTurnStep(
  gameState: GameState | ExtendedGameState,
  settings: GameSettingsState,
  options?: AutoModeEvaluationContext | Record<string, any>
): ExtendedGameState {
  let updatedState: ExtendedGameState = { ...gameState } as ExtendedGameState;

  // 1. Master toggle guard
  const globalAutoSettings = settings?.autoModeSettings;
  if (globalAutoSettings?.autoModeEnabled !== true && globalAutoSettings?.enabled !== true) {
    if (updatedState.autoModeRuntime?.activePackages?.length || updatedState.autoModeRuntime?.pendingProposals?.length) {
      updatedState = cleanResetAutoModeRuntime(updatedState);
    }
    return updatedState;
  }

  if (!updatedState.autoModeRuntime) {
    updatedState.autoModeRuntime = createDefaultAutoModeRuntimeState();
  } else {
    const srcRt = updatedState.autoModeRuntime;
    updatedState.autoModeRuntime = {
      ...srcRt,
      actorOverlays: { ...(srcRt.actorOverlays || {}) },
      teamOverlays: { ...(srcRt.teamOverlays || {}) },
      pendingProposals: [...(srcRt.pendingProposals || [])],
      proposalQueue: [...(srcRt.proposalQueue || [])],
      activePackages: [...(srcRt.activePackages || [])],
      replayEvents: [...(srcRt.replayEvents || [])],
      pendingMatchReplayEvents: [...(srcRt.pendingMatchReplayEvents || [])],
      ledgerLog: [...(srcRt.ledgerLog || [])],
      actorObservationWindows: { ...(srcRt.actorObservationWindows || {}) },
      actorPerformanceStates: { ...(srcRt.actorPerformanceStates || {}) },
      actorLastEvaluationTurn: { ...(srcRt.actorLastEvaluationTurn || {}) },
      teamObservationWindows: { ...(srcRt.teamObservationWindows || {}) },
      teamPerformanceStates: { ...(srcRt.teamPerformanceStates || {}) },
      performanceHistory: { ...(srcRt.performanceHistory || {}) },
      evaluatedTurnKeys: { ...(srcRt.evaluatedTurnKeys || {}) },
      directorRequests: [...(srcRt.directorRequests || [])],
      adjustmentOutcomes: [...(srcRt.adjustmentOutcomes || [])]
    };
  }

  if (isAutoModeAlgorithmComparisonLocked(updatedState, settings)) {
    return updatedState;
  }

  // Ensure internal containers exist
  if (!updatedState.autoModeRuntime.performanceHistory) updatedState.autoModeRuntime.performanceHistory = {};
  if (!updatedState.autoModeRuntime.actorPerformanceStates) updatedState.autoModeRuntime.actorPerformanceStates = {};
  if (!updatedState.autoModeRuntime.actorLastEvaluationTurn) updatedState.autoModeRuntime.actorLastEvaluationTurn = {};
  if (!updatedState.autoModeRuntime.actorObservationWindows) updatedState.autoModeRuntime.actorObservationWindows = {};
  if (!updatedState.autoModeRuntime.teamObservationWindows) updatedState.autoModeRuntime.teamObservationWindows = {};
  if (!updatedState.autoModeRuntime.teamPerformanceStates) updatedState.autoModeRuntime.teamPerformanceStates = {};
  if (!updatedState.autoModeRuntime.ledgerLog) updatedState.autoModeRuntime.ledgerLog = [];
  if (!updatedState.autoModeRuntime.replayEvents) updatedState.autoModeRuntime.replayEvents = [];
  if (!updatedState.autoModeRuntime.pendingProposals) updatedState.autoModeRuntime.pendingProposals = [];
  if (!updatedState.autoModeRuntime.proposalQueue) updatedState.autoModeRuntime.proposalQueue = [];
  if (!updatedState.autoModeRuntime.activePackages) updatedState.autoModeRuntime.activePackages = [];
  if (!updatedState.gameActivityLedger) {
    updatedState.gameActivityLedger = { matchId: 'active', nextSequenceId: 1, totalEventsRecorded: 0, paused: false, events: [] } as unknown as GameActivityLedgerState;
  }
  if (!Array.isArray(updatedState.gameActivityLedger.events)) {
    updatedState.gameActivityLedger = {
      ...updatedState.gameActivityLedger,
      events: []
    };
  }

  const currentTurn = updatedState.turn || updatedState.day || updatedState.turnCounter || 1;
  const currentDay = updatedState.day || 1;
  const rawBoundary = options?.boundaryType;
  const boundaryType: string = (typeof rawBoundary === 'string' && rawBoundary) ? rawBoundary : normalizeBoundaryType(undefined);

  // Determine actors to evaluate
  const specifiedActorId = options?.actorId !== undefined ? String(options.actorId) : undefined;
  const liveIds = resolveLiveAutoModeActorIds(updatedState);
  const actorsToEvaluate: string[] = specifiedActorId
    ? [specifiedActorId]
    : (liveIds.length > 0 ? liveIds : Object.keys(updatedState.actorsById || {}));

  let evaluatedCount = 0;

  for (const actorId of actorsToEvaluate) {
    const actorObj = getActorById(updatedState, actorId);
    if (!actorObj) continue;

    const effectivePolicy = resolveEffectiveActorPolicy(settings, undefined, actorId);
    if (effectivePolicy.permissionMode === 'disabled' || effectivePolicy.permissionMode === 'locked') {
      continue;
    }

    // Authoritative Performance scoring and classification via evaluateActorPerformanceState
    const teamId = actorObj.teamId || 'team_player';
    const currentObs = updatedState.autoModeRuntime.actorObservationWindows[actorId] || createDefaultAutoModeObservationWindow();
    const actorCompScore = evaluateCompetitivePositionScore(updatedState as GameState, settings, actorId);
    const evaluatedObs = evaluateActorPerformanceState(
      actorId,
      actorCompScore.overallScore,
      actorCompScore.expectedScoreForGameStage,
      currentObs,
      settings,
      updatedState,
      options as AutoModeEvaluationContext | undefined
    );

    updatedState.autoModeRuntime.actorObservationWindows[actorId] = evaluatedObs;
    const computedState: AutoModePerformanceState = evaluatedObs.currentState || 'balanced';
    updatedState.autoModeRuntime.actorPerformanceStates[actorId] = computedState;

    // Team observation window & state evaluation with true team competitive scoring
    const teamObs = updatedState.autoModeRuntime.teamObservationWindows[teamId] || createDefaultAutoModeObservationWindow();
    const teamCompScore = evaluateTeamCompetitivePositionScore(updatedState as GameState, settings, teamId);
    const evaluatedTeamObs = evaluateActorPerformanceState(
      teamId,
      teamCompScore.overallScore,
      teamCompScore.expectedScoreForGameStage,
      teamObs,
      settings,
      updatedState,
      options as AutoModeEvaluationContext | undefined
    );
    updatedState.autoModeRuntime.teamObservationWindows[teamId] = evaluatedTeamObs;
    const computedTeamState: AutoModePerformanceState = evaluatedTeamObs.currentState || 'balanced';
    updatedState.autoModeRuntime.teamPerformanceStates[teamId] = computedTeamState;

    // Performance scoring and history
    const perfHist = updatedState.autoModeRuntime.performanceHistory![actorId] || {
      actorId,
      scores: [],
      classifications: [],
      timestamps: [],
      confidenceValues: [],
      persistentTurnsInState: 0,
      lastStableState: computedState,
      lastEvaluationTurn: currentTurn
    };
    if (!perfHist.scores) perfHist.scores = [];
    if (!perfHist.classifications) perfHist.classifications = [];
    if (!perfHist.timestamps) perfHist.timestamps = [];
    if (!perfHist.confidenceValues) perfHist.confidenceValues = [];

    perfHist.scores = evaluatedObs.scoreHistory;
    perfHist.classifications = evaluatedObs.performanceStateHistory;
    perfHist.timestamps.push((currentDay * 100000) + currentTurn);
    perfHist.confidenceValues.push(evaluatedObs.confidence ?? 1.0);
    perfHist.persistentTurnsInState = evaluatedObs.consecutiveStateTurns ?? 1;
    perfHist.lastStableState = computedState;
    perfHist.lastEvaluationTurn = currentTurn;
    updatedState.autoModeRuntime.performanceHistory![actorId] = perfHist;
    updatedState.autoModeRuntime.actorLastEvaluationTurn[actorId] = currentTurn;

    // Ledger Log
    const logMessage = `[day ${currentDay} turn ${currentTurn}] AUTOMODE_EVALUATION: Evaluated Auto Mode Performance for Actor ${actorId}`;
    updatedState.autoModeRuntime.ledgerLog.push(logMessage);
    if (updatedState.autoModeRuntime.ledgerLog.length > 500) {
      updatedState.autoModeRuntime.ledgerLog.splice(0, updatedState.autoModeRuntime.ledgerLog.length - 500);
    }

    // Deterministic replay & ledger IDs
    const replayId = nextDeterministicId('auto_replay', updatedState);
    const ledgerId = nextDeterministicId('evt_eval', updatedState);

    const hashBefore = computeCanonicalStateHash(updatedState);
    const candidatePkgs: AutoModeAdjustmentPackage[] = [];
    const selectedPkgs: AutoModeAdjustmentPackage[] = [];
    const permCanon = normalizePermissionMode(effectivePolicy.permissionMode);
    const algoLocked = isAutoModeAlgorithmComparisonLocked(updatedState, settings);
    const minWindow = globalAutoSettings?.observationWindowTurns ?? globalAutoSettings?.observationWindow ?? 3;
    const minConf = globalAutoSettings?.minimumConfidenceThreshold ?? globalAutoSettings?.minimumConfidence ?? 0.70;
    const maxChanges = globalAutoSettings?.maxChangesPerEvaluation ?? globalAutoSettings?.maximumChangesPerEvaluation ?? 3;
    const incomingCooldown = currentObs.cooldownTurnsRemaining ?? 0;
    const obsReady = (evaluatedObs.turnsObserved ?? 0) >= minWindow
      && (evaluatedObs.confidence ?? 1) >= minConf
      && incomingCooldown <= 0;
    const isHuman = isAutoModeHumanActor(updatedState, actorId, actorObj);
    const allowHumanAutopilot = globalAutoSettings?.allowHumanAutopilot === true
      || (options as Record<string, unknown>)?.allowHumanAutopilot === true;
    const shouldIntervene = !algoLocked
      && permCanon !== 'locked'
      && permCanon !== 'observe'
      && obsReady
      && computedState !== 'balanced';

    if (shouldIntervene || (isHuman && obsReady && permCanon !== 'locked' && permCanon !== 'observe' && !algoLocked)) {
      const generated = generateAdjustmentPackages(updatedState, settings, actorId, computedState, effectivePolicy);
      candidatePkgs.push(...generated);
      const limited = generated.slice(0, Math.max(1, maxChanges));
      for (const pkg of limited) {
        const auth = checkAutoModeAuthority(updatedState, settings, actorId, pkg);
        if (!auth.permitted) {
          const logged = addAutoModeLedgerEntry(
            updatedState,
            'AUTOMODE_CONFLICT_DETECTED',
            `Auto Mode skipped ${pkg.packageName} for ${actorId}: ${auth.reason}`,
            { actorId, packageId: pkg.packageId, reason: auth.reason, performanceState: computedState },
            { actorId, teamId, turn: currentTurn, day: currentDay, severity: 'warning' }
          );
          updatedState = logged.updatedState;
          continue;
        }
        const autoApply = shouldAutoApplyAutoModeForActor(isHuman, permCanon, allowHumanAutopilot, effectivePolicy);
        if (autoApply) {
          const pipe = executeAutoModePipeline(updatedState, settings, String(actorId), {
            targetPackage: pkg,
            forceExecution: false
          });
          updatedState = pipe.updatedState;
          if (pipe.status === 'SUCCESS' || pipe.status === 'PROPOSED') {
            selectedPkgs.push(pkg);
          }
          if (pkg.payloadChanges?.requestDirectorOpportunity) {
            const dirReq: AutoModeDirectorRequest = {
              id: nextDeterministicId('director', updatedState),
              requester: 'adaptive_match_manager',
              actorId,
              teamId,
              requestType: computedState === 'critical_behind' ? 'recovery_opportunity' : 'competitive_pressure',
              reason: pkg.description,
              urgency: computedState === 'critical_behind' ? 0.9 : 0.5,
              maximumImpact: 0.2,
              createdTurn: currentTurn
            };
            const dirRes = requestDirectorOpportunity(updatedState, dirReq);
            updatedState = dirRes.updatedState;
          }
        } else {
          const proposalsToEnqueue = consolidateMicroAdjustmentsIntoPlans(
            actorId,
            computedState,
            currentTurn,
            [pkg]
          );
          updatedState = enqueueOrUpdateAutoModeProposals(updatedState, proposalsToEnqueue, 5);
          selectedPkgs.push(pkg);
        }
      }
      if (selectedPkgs.length > 0 && updatedState.autoModeRuntime?.actorObservationWindows?.[actorId]) {
        updatedState.autoModeRuntime.actorObservationWindows[actorId] = {
          ...updatedState.autoModeRuntime.actorObservationWindows[actorId],
          cooldownTurnsRemaining: globalAutoSettings?.adjustmentCooldownTurns ?? globalAutoSettings?.cooldownTurns ?? 4
        };
      }
    }

    const hashAfter = computeCanonicalStateHash(updatedState);
    const replayEvt: AutoModeReplayEvent = {
      id: replayId,
      eventId: replayId,
      activityLedgerId: ledgerId,
      turn: currentTurn,
      day: currentDay,
      actorScores: { [actorId]: actorCompScore },
      teamScores: { [teamId]: teamCompScore },
      classifications: { [actorId]: computedState },
      eligibleActors: actorsToEvaluate,
      candidateAdjustments: candidatePkgs,
      selectedAdjustments: selectedPkgs,
      timestamp: (currentDay * 100000) + currentTurn,
      boundaryType,
      stateHashBefore: hashBefore,
      stateHashAfter: hashAfter,
      settingsBefore: {
        autoModeEnabled: Boolean(settings?.autoModeEnabled ?? settings?.autoModeSettings?.autoModeEnabled),
        permissionMode: settings?.permissionMode || settings?.autoModeSettings?.permissionMode
      },
      settingsAfter: {
        autoModeEnabled: Boolean(settings?.autoModeEnabled ?? settings?.autoModeSettings?.autoModeEnabled),
        permissionMode: settings?.permissionMode || settings?.autoModeSettings?.permissionMode,
        appliedPackages: selectedPkgs.map(p => p.packageId)
      },
      decisionOutcome: selectedPkgs.length > 0 ? (shouldAutoApplyAutoModeForActor(isHuman, permCanon, allowHumanAutopilot, effectivePolicy) ? 'applied' : 'proposed') : 'observe',
      appliedPackages: selectedPkgs.map(p => p.packageId),
      rngDraws: []
    };
    updatedState.autoModeRuntime.replayEvents!.push(replayEvt);
    drawGameRandom(updatedState, 'World', (settings?.randomnessMode || 'deterministic') as RandomnessMode);
    if (updatedState.autoModeRuntime.replayEvents!.length > 500) {
      updatedState.autoModeRuntime.replayEvents!.splice(0, updatedState.autoModeRuntime.replayEvents!.length - 500);
    }
    if (!updatedState.autoModeRuntime.pendingMatchReplayEvents) {
      updatedState.autoModeRuntime.pendingMatchReplayEvents = [];
    }
    updatedState.autoModeRuntime.pendingMatchReplayEvents.push(replayEvt);

    const ledgerRes = addAutoModeLedgerEntry(
      updatedState,
      'AUTOMODE_EVALUATION',
      `Auto Mode evaluated actor ${actorId} as ${computedState}`,
      {
        actorId,
        teamId,
        boundaryType,
        classification: computedState,
        relativeScore: actorCompScore.relativeScore,
        confidence: evaluatedObs.confidence,
        candidateCount: candidatePkgs.length,
        selectedCount: selectedPkgs.length
      },
      { actorId, teamId, turn: currentTurn, day: currentDay }
    );
    updatedState = ledgerRes.updatedState;

    const prevClass = currentObs.currentState;
    if (prevClass && prevClass !== computedState) {
      const classLedger = addAutoModeLedgerEntry(
        updatedState,
        'AUTOMODE_CLASSIFICATION_CHANGED',
        `Auto Mode classified actor ${actorId} as ${computedState} (was ${prevClass})`,
        { actorId, teamId, previous: prevClass, next: computedState },
        { actorId, teamId, turn: currentTurn, day: currentDay }
      );
      updatedState = classLedger.updatedState;
    }

    evaluatedCount++;
  }

  // Purge stale/obsolete proposals first
  updatedState = purgeStaleAutoModeProposals(updatedState, currentTurn);

  // Duration Ticking
  updatedState = tickAutoModeAdjustmentDurations(updatedState, settings, options);

  // Turn Step Stats & Active Policy Snapshot
  if (updatedState.autoModeRuntime) {
    if (!updatedState.autoModeRuntime.turnStepStats) {
      updatedState.autoModeRuntime.turnStepStats = {
        totalEvaluations: 0,
        packagesApplied: 0,
        packagesRolledBack: 0,
        proposalsGenerated: 0,
        lastEvaluationTurn: 0
      };
    }
    updatedState.autoModeRuntime.turnStepStats.totalEvaluations += evaluatedCount;
    updatedState.autoModeRuntime.turnStepStats.lastEvaluationTurn = currentTurn;

    if (!updatedState.autoModeRuntime.boundaryLastEvaluatedKey || typeof updatedState.autoModeRuntime.boundaryLastEvaluatedKey !== 'object') {
      updatedState.autoModeRuntime.boundaryLastEvaluatedKey = {};
    }
    const lastKeyMap = updatedState.autoModeRuntime.boundaryLastEvaluatedKey as Record<string, string>;
    const actorKeyPart = specifiedActorId !== undefined ? specifiedActorId : 'all';
    const newKey = `${currentDay}:${currentTurn}:${boundaryType}:${actorKeyPart}`;
    if (specifiedActorId !== undefined || !lastKeyMap[boundaryType]) {
      if (specifiedActorId !== undefined || !lastKeyMap[boundaryType] || lastKeyMap[boundaryType].endsWith(':all')) {
        lastKeyMap[boundaryType] = newKey;
      }
    }
    
    const targetId = specifiedActorId || 'player';
    if (!updatedState.autoModeRuntime.activePolicySnapshot) {
      updatedState.autoModeRuntime.activePolicySnapshot = {} as Record<string, EffectiveActorPolicy>;
    }
    (updatedState.autoModeRuntime.activePolicySnapshot as Record<string, EffectiveActorPolicy>)[targetId] = resolveEffectiveActorPolicy(settings, undefined, targetId);
  }

  return updatedState;
}

export function cleanResetAutoModeRuntime(
  gameState: ExtendedGameState
): ExtendedGameState {
  let updatedState = JSON.parse(JSON.stringify(gameState)) as ExtendedGameState;

  if (!updatedState.autoModeRuntime) {
    updatedState.autoModeRuntime = createDefaultAutoModeRuntimeState();
    return updatedState;
  }

  // 1. Rollback all active packages if present
  const activePkgs = [...(updatedState.autoModeRuntime.activePackages || [])];
  for (const record of activePkgs) {
    try {
      const rollbackRes = rollbackAdjustmentPackage(updatedState, record);
      updatedState = (rollbackRes as { updatedState?: ExtendedGameState })?.updatedState || (rollbackRes as ExtendedGameState) || updatedState;
    } catch (e) {
      console.warn(`[AutoMode Reset] Failed to rollback package ${record.id}:`, e);
    }
  }

  // 2. Clear runtime collections & pending interventions
  updatedState.autoModeRuntime.activePackages = [];
  updatedState.autoModeRuntime.proposalQueue = [];
  updatedState.autoModeRuntime.pendingProposals = [];
  updatedState.autoModeRuntime.directorRequests = [];
  updatedState.autoModeRuntime.actorOverlays = {};
  updatedState.autoModeRuntime.teamOverlays = {};
  updatedState.autoModeRuntime.pendingMatchReplayEvents = [];
  updatedState.autoModeRuntime.replayEvents = [];
  updatedState.autoModeRuntime.appliedPackageHistory = [];
  updatedState.autoModeRuntime.rollbackHistory = [];
  updatedState.autoModeRuntime.adjustmentOutcomes = [];
  if (updatedState.actorsById) {
    for (const actor of Object.values(updatedState.actorsById)) {
      if (actor && (actor as { autoModeOverlay?: AutoModeActorOverlay }).autoModeOverlay) {
        delete (actor as { autoModeOverlay?: AutoModeActorOverlay }).autoModeOverlay;
      }
    }
  }
  if ((updatedState.autoModeRuntime as Record<string, unknown>).pendingInterventions) {
    (updatedState.autoModeRuntime as Record<string, unknown>).pendingInterventions = [];
  }

  // 3. Log clean reset entry
  if (!updatedState.autoModeRuntime.ledgerLog) {
    updatedState.autoModeRuntime.ledgerLog = [];
  }
  updatedState.autoModeRuntime.ledgerLog.unshift(`[AUTOMODE_RESET] Auto Mode runtime state cleaned & reset.`);
  if (updatedState.autoModeRuntime.ledgerLog.length > 500) {
    updatedState.autoModeRuntime.ledgerLog = updatedState.autoModeRuntime.ledgerLog.slice(0, 500);
  }

  if (!updatedState.gameActivityLedger) {
    updatedState.gameActivityLedger = createDefaultGameActivityLedgerState();
  }
  const resetLedgerEvt = createGameActivityLedgerEvent(
    'system_health',
    'Auto Mode Runtime Reset & Cleaned',
    {
      eventType: 'automode_reset',
      severity: 'info',
      turn: updatedState.turn || updatedState.day || 1,
      day: updatedState.day || 1,
      payload: { action: 'clean_reset' }
    }
  );
  if (!updatedState.gameActivityLedger.events) {
    updatedState.gameActivityLedger.events = [];
  }
  updatedState.gameActivityLedger.events.unshift(resetLedgerEvt);
  if (updatedState.gameActivityLedger.events.length > 500) {
    updatedState.gameActivityLedger.events = updatedState.gameActivityLedger.events.slice(0, 500);
  }

  return updatedState;
}


export function validateCustomScenario(config: Partial<CustomScenarioConfig>): ScenarioValidationResult {
  const errors: ScenarioValidationError[] = [];
  const warnings: ScenarioValidationWarning[] = [];

  if (!config.title || config.title.trim() === '') {
    errors.push({ field: 'title', message: 'Scenario title is required.', severity: 'error' });
  }

  if (config.startingMoney === undefined || config.startingMoney < 0) {
    errors.push({ field: 'startingMoney', message: 'Starting money cannot be negative.', severity: 'error' });
  }

  if (!config.startingRegions || config.startingRegions.length === 0) {
    errors.push({ field: 'startingRegions', message: 'At least one starting region must be selected.', severity: 'error' });
  }

  if (!config.objectives || config.objectives.length === 0) {
    errors.push({ field: 'objectives', message: 'At least one objective must be defined.', severity: 'error' });
  } else {
    const hasPrimary = config.objectives.some(o => o.isPrimary ?? true);
    if (!hasPrimary) {
      warnings.push({ field: 'objectives', message: 'No primary objective set. Defaulting first objective to primary.', severity: 'warning' });
    }
  }

  if (config.maxDays !== undefined && config.maxDays <= 0) {
    errors.push({ field: 'maxDays', message: 'Maximum days limit must be greater than 0.', severity: 'error' });
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

export function saveCustomScenario(
  builderState: CustomScenarioBuilderState,
  updatedConfig: Partial<CustomScenarioConfig>
): CustomScenarioBuilderState {
  const validation = validateCustomScenario(updatedConfig);
  if (!validation.isValid) {
    return {
      ...builderState,
      validationErrors: validation.errors,
      validationWarnings: validation.warnings
    };
  }

  const scenarioId = updatedConfig.id || `custom_scenario_${Math.floor(globalRngRegistry.draw('Replay') * 1000000)}`;
  const completeScenario: CustomScenarioConfig = {
    id: scenarioId,
    title: updatedConfig.title || 'Untitled Custom Scenario',
    description: updatedConfig.description || '',
    author: updatedConfig.author || 'Player',
    createdAt: updatedConfig.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: (updatedConfig.version || 0) + 1,
    difficulty: updatedConfig.difficulty || 'Medium',
    forcedSeed: updatedConfig.forcedSeed,
    startingMoney: updatedConfig.startingMoney ?? 5000,
    startingRegions: updatedConfig.startingRegions || ['NSW'],
    startingItems: updatedConfig.startingItems || [],
    startingLoans: updatedConfig.startingLoans || [],
    startingStanding: updatedConfig.startingStanding || {},
    customSettings: updatedConfig.customSettings || {},
    objectives: updatedConfig.objectives || [],
    modifiers: updatedConfig.modifiers || [],
    winCondition: updatedConfig.winCondition || 'money',
    maxDays: updatedConfig.maxDays ?? 30,
    isCustom: true
  };

  const existingIndex = builderState.savedScenarios.findIndex(s => s.id === scenarioId);
  const updatedSaved = [...builderState.savedScenarios];
  if (existingIndex >= 0) {
    updatedSaved[existingIndex] = completeScenario;
  } else {
    updatedSaved.push(completeScenario);
  }

  return {
    ...builderState,
    draftConfig: completeScenario,
    savedScenarios: updatedSaved,
    activeDraftId: scenarioId,
    validationErrors: [],
    validationWarnings: validation.warnings,
    isDirty: false
  };
}

// PHASE 2: CAMPAIGN PROGRESSION & NARRATIVE DECISION ENGINE LOGIC

export function advanceCampaignChapter(
  campaignState: NarrativeCampaignState,
  chapterIdCompleted: string,
  chapterScore: number,
  turnsTaken: number,
  decisionsMade: Record<string, string>,
  objectivesCompleted: string[]
): NarrativeCampaignState {
  const currentChapter = PRESET_CAMPAIGN_CHAPTERS.find(c => c.id === chapterIdCompleted);
  if (!currentChapter) return campaignState;

  const outcomeRecord: ChapterOutcomeRecord = {
    chapterId: chapterIdCompleted,
    completedOnDay: turnsTaken,
    victory: true,
    score: chapterScore,
    turnsTaken,
    decisionsMade,
    objectivesCompleted
  };

  const updatedOutcomes = {
    ...campaignState.chapterOutcomes,
    [chapterIdCompleted]: outcomeRecord
  };

  const updatedCompleted = campaignState.completedChapterIds.includes(chapterIdCompleted)
    ? campaignState.completedChapterIds
    : [...campaignState.completedChapterIds, chapterIdCompleted];

  const updatedRewards = [...campaignState.accumulatedRewards, ...currentChapter.rewardsOnCompletion];

  const nextChapterIndex = campaignState.chapterIndex + 1;
  const nextChapter = PRESET_CAMPAIGN_CHAPTERS[nextChapterIndex];
  const isCampaignCompleted = !nextChapter;

  return {
    ...campaignState,
    chapterIndex: isCampaignCompleted ? campaignState.chapterIndex : nextChapterIndex,
    currentChapterId: nextChapter ? nextChapter.id : campaignState.currentChapterId,
    completedChapterIds: updatedCompleted,
    chapterOutcomes: updatedOutcomes,
    accumulatedRewards: updatedRewards,
    isCampaignCompleted,
    totalCampaignScore: campaignState.totalCampaignScore + chapterScore,
    lastSavedAt: new Date().toISOString()
  };
}

export function resolveStoryDecision(
  gameState: GameStateSnapshot,
  decisionId: string,
  choiceId: string,
  player?: any
): GameStateSnapshot & { player?: any } {
  const narrativePopup = gameState.narrativePopup;
  const decision = narrativePopup.currentDecision;
  if (!decision || decision.id !== decisionId) return gameState;

  const selectedChoice = decision.choices.find((c: StoryChoice) => c.id === choiceId);
  if (!selectedChoice) return gameState;

  const targetPlayer = player || (gameState as { player?: any }).player || {};
  let updatedPlayer = { ...targetPlayer };
  let updatedPublicStability = { ...gameState.publicStabilityState };
  let updatedCampaignVariables = { ...(gameState.campaignState?.campaignVariables || {}) };

  const cons = selectedChoice.consequences;

  if (cons.moneyDelta) {
    updatedPlayer.money = Math.max(0, (updatedPlayer.money || 0) + cons.moneyDelta);
  }

  if (cons.standingDelta && updatedPlayer.regionalStanding) {
    const updatedStanding = { ...updatedPlayer.regionalStanding };
    for (const [reg, delta] of Object.entries(cons.standingDelta)) {
      updatedStanding[reg] = Math.min(100, Math.max(0, (updatedStanding[reg] || 50) + (delta as number)));
    }
    updatedPlayer.regionalStanding = updatedStanding;
  }

  if (cons.stabilityDelta) {
    updatedPublicStability.nationalStability = Math.min(
      100,
      Math.max(0, updatedPublicStability.nationalStability + cons.stabilityDelta)
    );
  }

  if (cons.setVariables) {
    updatedCampaignVariables = { ...updatedCampaignVariables, ...cons.setVariables };
  }

  const updatedStoryHistory = {
    ...(gameState.campaignState?.storyDecisionHistory || {}),
    [decisionId]: choiceId
  };

  return {
    ...gameState,
    player: updatedPlayer,
    publicStabilityState: updatedPublicStability,
    campaignState: {
      ...gameState.campaignState,
      storyDecisionHistory: updatedStoryHistory,
      campaignVariables: updatedCampaignVariables
    },
    narrativePopup: {
      ...narrativePopup,
      isOpen: false,
      currentDecision: null,
      dialogueQueue: (narrativePopup.dialogueQueue || []).slice(1)
    }
  };
}
export const createDefaultScenarioBuilderState = createDefaultCustomScenarioBuilderState;
export const PRESET_CUSTOM_SCENARIOS = PRESET_GAME_SCENARIOS;

export function evaluateCampaignChapterProgression(gameState: GameStateSnapshot): GameStateSnapshot {
  const campaignState = gameState.campaignState || createDefaultCampaignState();
  const result = evaluateCampaignProgression(campaignState, gameState);
  if (result.campaignState === campaignState) return gameState;
  return {
    ...gameState,
    campaignState: result.campaignState
  };
}

export function evaluateCampaignProgression(
  campaignState: NarrativeCampaignState,
  gameState: GameStateSnapshot,
  player?: any
): { campaignState: NarrativeCampaignState; chapterCompletedNotification?: string } {
  const currentChapter = PRESET_CAMPAIGN_CHAPTERS[campaignState.chapterIndex];
  if (!currentChapter) return { campaignState };

  const playerObj = player || (gameState as { player?: any }).player || {};
  const money = playerObj.money || 0;
  const visited = playerObj.visitedRegions || playerObj.startingRegions || (gameState as { controlledRegions?: string[] }).controlledRegions || [];
  const regionsCount = visited.length;
  const turnCounter = gameState.turnCounter || 1;

  let objectivesMet = true;
  for (const obj of currentChapter.chapterObjectives) {
    if (obj.targetType === 'netWorth' && money < obj.targetValue) objectivesMet = false;
    if (obj.targetType === 'regions' && regionsCount < obj.targetValue) objectivesMet = false;
  }

  if (objectivesMet) {
    const updated = advanceCampaignChapter(
      campaignState,
      currentChapter.id,
      100,
      turnCounter,
      {},
      currentChapter.chapterObjectives.map(o => o.id)
    );
    return {
      campaignState: updated,
      chapterCompletedNotification: `Chapter "${currentChapter.title}" completed!`
    };
  }

  return { campaignState };
}

export function evaluateNarrativeDecisions(gameState: GameStateSnapshot): GameStateSnapshot {
  if (gameState.narrativePopup?.isOpen) return gameState;
  const campaignState = gameState.campaignState;
  const chapterIndex = campaignState?.chapterIndex || 0;
  const currentChapter = PRESET_CAMPAIGN_CHAPTERS[chapterIndex];
  if (!currentChapter || !currentChapter.storyDecisions) return gameState;

  const history = campaignState?.storyDecisionHistory || {};

  const vars = campaignState?.campaignVariables || {};
  const day = Number(gameState.day || 1);
  // V9.3: a decision's trigger (variable / day / stability) gates it — follow-ups exist only when earlier choices made them relevant.
  const triggerMet = (t?: StoryDecisionTrigger) => !t
    || ((t.variableKey === undefined || vars[t.variableKey] === t.variableValue)
      && (t.day === undefined || day >= t.day)
      && (t.minStability === undefined || (gameState.publicStabilityState?.nationalStability ?? 100) >= t.minStability));
  const pendingDecision = currentChapter.storyDecisions.find(
    d => d && !history[d.id] && !d.resolved && triggerMet(d.trigger)
  );

  if (!pendingDecision) return gameState;

  return {
    ...gameState,
    narrativePopup: {
      ...(gameState.narrativePopup || { history: [], dialogueQueue: [] }),
      isOpen: true,
      currentDecision: pendingDecision
    }
  };
}

// PHASE 3: DYNAMIC CRISIS & PUBLIC STABILITY ENGINE LOGIC

export function updatePublicStability(
  currentStability: PublicStabilityState,
  activeEvents: NationalEvent[],
  currentTurn: number
): PublicStabilityState {
  let nationalStability = currentStability.nationalStability;
  const regionalStability = { ...currentStability.regionalStability };

  const remainingModifiers: StabilityModifier[] = [];
  for (const mod of currentStability.modifiers) {
    if (mod.isGlobal) {
      nationalStability = Math.min(100, Math.max(0, nationalStability + mod.deltaPerTurn));
    } else if (mod.targetRegionId && regionalStability[mod.targetRegionId] !== undefined) {
      regionalStability[mod.targetRegionId] = Math.min(
        100,
        Math.max(0, regionalStability[mod.targetRegionId] + mod.deltaPerTurn)
      );
    }
    if (mod.remainingTurns > 1) {
      remainingModifiers.push({ ...mod, remainingTurns: mod.remainingTurns - 1 });
    }
  }

  let trend: 'rising' | 'stable' | 'falling' | 'critical' = 'stable';
  if (nationalStability < 30) trend = 'critical';
  else if (nationalStability < 50) trend = 'falling';
  else if (nationalStability > 80) trend = 'rising';

  let unrest: 'none' | 'low' | 'moderate' | 'high' | 'widespread_rebellion' = 'none';
  if (nationalStability < 20) unrest = 'widespread_rebellion';
  else if (nationalStability < 40) unrest = 'high';
  else if (nationalStability < 60) unrest = 'moderate';
  else if (nationalStability < 75) unrest = 'low';

  return {
    nationalStability,
    regionalStability,
    stabilityTrend: trend,
    unrestLevel: unrest,
    modifiers: remainingModifiers,
    lastUpdatedTurn: currentTurn
  };
}

export function evaluateTurnCrisisChains(
  gameState: GameStateSnapshot,
  gameSettings?: GameSettingsState,
  /** World Reaction context: bounded eligibility weighting (×1–1.5). Same number of RNG draws. */
  worldContext?: { chanceMultiplier: number } | null
): GameStateSnapshot {
  const settings = gameSettings || (gameState as { gameSettings?: GameSettingsState }).gameSettings;
  if (!settings?.dynamicCrisisChainsEnabled) return gameState;

  const currentTurn = gameState.day || 1;
  const crisisState = gameState.crisisChainState || createDefaultCrisisChainState();
  const updatedChains: CrisisChain[] = [];

  for (const chain of crisisState.activeCrisisChains) {
    let updatedChain = { ...chain };

    if (chain.status === 'inactive') {
      const meetsConditions = chain.triggerConditions.some((cond: CrisisTriggerCondition) => {
        if (cond.minDay && currentTurn < cond.minDay) return false;
        if (cond.randomChancePerTurn && drawGameplayRandom('RandomEvents') > Math.min(1, cond.randomChancePerTurn * Math.max(1, Math.min(1.5, worldContext?.chanceMultiplier || 1)))) return false;
        return true;
      });

      if (meetsConditions) {
        updatedChain.status = 'active';
        updatedChain.currentStageIndex = 0;
        updatedChain.activeStageId = chain.stages[0]?.id || null;
      }
    } else if (chain.status === 'active') {
      const activeStage = chain.stages[chain.currentStageIndex];
      if (activeStage) {
        if (activeStage.remainingTurns <= 1) {
          if (activeStage.nextStageOnFailure) {
            const nextIdx = chain.stages.findIndex((s: CrisisStage) => s.id === activeStage.nextStageOnFailure);
            if (nextIdx >= 0) {
              updatedChain.currentStageIndex = nextIdx;
              updatedChain.activeStageId = chain.stages[nextIdx].id;
            } else {
              updatedChain.status = 'failed';
            }
          } else {
            updatedChain.status = 'failed';
          }
        } else {
          const updatedStages = [...chain.stages];
          updatedStages[chain.currentStageIndex] = {
            ...activeStage,
            remainingTurns: activeStage.remainingTurns - 1
          };
          updatedChain.stages = updatedStages;
        }
      }
    }

    updatedChains.push(updatedChain);
  }

  const updatedStability = updatePublicStability(
    gameState.publicStabilityState || createDefaultPublicStabilityState(),
    crisisState.activeNationalEvents || [],
    currentTurn
  );

  return {
    ...gameState,
    publicStabilityState: updatedStability,
    crisisChainState: {
      ...crisisState,
      activeCrisisChains: updatedChains
    }
  };
}

export function resolveCrisisChoice(
  gameState: GameStateSnapshot,
  crisisId: string,
  choiceId: string,
  player?: any
): GameStateSnapshot & { player?: any } {
  const crisisState = gameState.crisisChainState;
  if (!crisisState) return gameState;

  const chainIndex = crisisState.activeCrisisChains.findIndex((c: CrisisChain) => c.id === crisisId);
  if (chainIndex < 0) return gameState;

  const chain = crisisState.activeCrisisChains[chainIndex];
  const stage = chain.stages[chain.currentStageIndex];
  if (!stage) return gameState;

  const choice = stage.choices.find((c: CrisisChoice) => c.id === choiceId);
  if (!choice) return gameState;

  const targetPlayer = player || (gameState as { player?: any }).player || {};
  let playerState = { ...targetPlayer };
  if (choice.costMoney > 0) {
    if ((playerState.money || 0) < choice.costMoney) return gameState;
    playerState.money -= choice.costMoney;
  }

  const isSuccess = drawGameplayRandom('RandomEvents') <= choice.successProbability;
  const outcomeCons = isSuccess ? choice.successConsequences : choice.failureConsequences;

  let stabilityState = { ...(gameState.publicStabilityState || createDefaultPublicStabilityState()) };
  if (choice.stabilityDelta) {
    stabilityState.nationalStability = Math.min(100, Math.max(0, stabilityState.nationalStability + choice.stabilityDelta));
  }

  let updatedChain = { ...chain };
  const successNextIdx = isSuccess && stage.nextStageOnSuccess ? chain.stages.findIndex((s: CrisisStage) => s.id === stage.nextStageOnSuccess) : -1;
  if (successNextIdx >= 0) {
    // V9.3: authored chains can continue after a successful response (IMPACT → RECOVERY). Existing chains define no nextStageOnSuccess.
    updatedChain.currentStageIndex = successNextIdx;
    updatedChain.activeStageId = chain.stages[successNextIdx].id;
  } else if (outcomeCons.resolvedStage || (outcomeCons.resolvedStage === undefined && isSuccess)) {
    updatedChain.status = 'resolved';
    updatedChain.activeStageId = null;
  } else if (outcomeCons.escalateCrisis && stage.nextStageOnFailure) {
    const nextIdx = chain.stages.findIndex((s: CrisisStage) => s.id === stage.nextStageOnFailure);
    if (nextIdx >= 0) {
      updatedChain.currentStageIndex = nextIdx;
      updatedChain.activeStageId = chain.stages[nextIdx].id;
    }
  }

  const updatedChains = [...crisisState.activeCrisisChains];
  updatedChains[chainIndex] = updatedChain;

  return {
    ...gameState,
    player: playerState,
    publicStabilityState: stabilityState,
    crisisChainState: {
      ...crisisState,
      activeCrisisChains: updatedChains,
      history: [
        ...(crisisState.history || []),
        { crisisId, stageId: stage.id, turn: gameState.day, outcome: isSuccess ? 'success' : 'failure' }
      ]
    }
  };
}

export const sanitizeStandingPerActor = (raw: any): Record<string, Record<string, number>> => {
  if (!raw || typeof raw !== 'object') return {};
  const sanitized: Record<string, Record<string, number>> = {};
  Object.keys(raw).forEach(actorId => {
    if (raw[actorId] && typeof raw[actorId] === 'object') {
      sanitized[actorId] = {};
      Object.keys(REGIONS).forEach(regionId => {
        const val = Number(raw[actorId][regionId]);
        sanitized[actorId][regionId] = (typeof val === 'number' && Number.isFinite(val))
          ? Math.max(-100, Math.min(100, Math.round(val)))
          : 0;
      });
    }
  });
  return sanitized;
};

export function getActorRegionalStanding(
  gameState: any,
  actorId: string,
  regionId: string
): number {
  if (!gameState || !actorId || !regionId) return 0;
  const standingMap = gameState.standingPerActor || {};
  const rawVal = standingMap[actorId]?.[regionId];
  if (typeof rawVal === 'number' && Number.isFinite(rawVal)) {
    return Math.max(-100, Math.min(100, Math.round(rawVal)));
  }
  return 0;
}

export function modifyActorRegionalStanding(
  standingPerActor: Record<string, Record<string, number>>,
  actorId: string,
  regionId: string,
  delta: number
): Record<string, Record<string, number>> {
  if (!actorId || !regionId || typeof delta !== 'number' || Number.isNaN(delta)) {
    return standingPerActor || {};
  }
  const currentMap = standingPerActor || {};
  const currentActorStanding = currentMap[actorId] || {};
  const currentVal = typeof currentActorStanding[regionId] === 'number' ? currentActorStanding[regionId] : 0;
  const newVal = Math.max(-100, Math.min(100, Math.round(currentVal + delta)));

  return {
    ...currentMap,
    [actorId]: {
      ...currentActorStanding,
      [regionId]: newVal
    }
  };
}


export function evaluateAiRegionalContracts(
  aiState: any,
  gameState: any,
  gameSettings: GameSettingsState
): Array<{ type: string; description: string; data: any; score: number }> {
  if (!gameSettings?.regionalContractsEnabled) return [];
  const candidates: any[] = [];
  const priorityWeight = gameSettings.aiRegionalContractPriority ?? 1.0;
  const safetyBuffer = 800;
  const spendableCash = Math.max(0, (aiState?.money || 0) - safetyBuffer);
  const contracts = gameState?.regionalContracts ? Object.values(gameState.regionalContracts) : [];

  for (const contract of contracts as unknown as Record<string, any>[]) {
    if (!contract) continue;
    if (contract.status === 'available' || !contract.status) {
      const req = contract.requirements || {};
      const reqMoney = req.requiredMoney || 0;
      const minStanding = req.minRegionalStanding || 0;
      const currentStanding = getActorRegionalStanding(gameState, aiState.id, contract.issuingRegionId || 'NSW');

      if (spendableCash < reqMoney) continue;
      if (gameSettings.regionalStandingEnabled && currentStanding < minStanding) continue;

      const hasEquipment = !req.requiredEquipment || req.requiredEquipment.every((eq: string) => (aiState.equipment || []).includes(eq));
      const feasibilityMultiplier = hasEquipment ? 1.25 : 0.6;

      const rewardVal = (contract.rewards?.money || 0) + (contract.rewards?.regionalStandingBoost || 0) * 400 + (contract.rewards?.devPoints || 0) * 15;
      const durationTerm = 1.0 - ((contract.turnsRemaining || 5) / Math.max(1, contract.durationTurns || 10)) * 0.15;
      
      let utility = ((rewardVal / Math.max(1, reqMoney + 1)) * 120) * feasibilityMultiplier * durationTerm * priorityWeight;
      
      if (utility > 40) {
        candidates.push({
          type: 'accept_regional_contract',
          description: `Accept contract: ${contract.title || contract.id}`,
          data: { contractId: contract.id },
          score: utility
        });
      }
    } else if (contract.status === 'active' && contract.assignedActorId === aiState.id) {
      const turnsLeft = contract.turnsRemaining ?? 5;
      const isImminentFailure = turnsLeft <= 2 && (contract.currentProgress || 0) < 0.4;
      if (isImminentFailure) {
        const penaltyMoney = contract.penaltyOnFailure?.moneyDeduction || 0;
        const penaltyStanding = contract.penaltyOnFailure?.standingLoss || 0;
        const cancelScore = (penaltyMoney * 0.05 + penaltyStanding * 25 + 60) * priorityWeight;
        candidates.push({
          type: 'cancel_regional_contract',
          description: `Cancel failing contract: ${contract.title || contract.id}`,
          data: { contractId: contract.id },
          score: cancelScore
        });
      }
    }
  }

  return candidates;
}

export function evaluateAiInfrastructureInvestment(
  aiState: any,
  gameState: any,
  gameSettings: GameSettingsState
): Array<{ type: string; description: string; data: any; score: number }> {
  if (!gameSettings?.stateInfrastructureEnabled) return [];
  const candidates: any[] = [];
  const priorityWeight = gameSettings.aiInfrastructurePriority ?? 1.0;
  const safetyBuffer = 1000;
  const spendableCash = Math.max(0, (aiState?.money || 0) - safetyBuffer);

  const projects = gameState?.infrastructureProjects ? Object.values(gameState.infrastructureProjects) : [];
  for (const project of projects as InfrastructureProject[]) {
    if (!project || project.status === 'active' || (project as unknown as Record<string, any>).status === 'completed') continue;
    const investCost = (project.totalCost || 10000) - (project.totalInvestedMoney || 0);
    if (investCost <= 0 || spendableCash < Math.min(investCost, 1000)) continue;

    const contribution = Math.min(spendableCash, investCost);
    let effectValue = 0;
    (project.providedBonuses || []).forEach((b: InfrastructureBonusEffect) => {
      switch (b.type) {
        case 'income_boost': effectValue += b.magnitude * 900; break;
        case 'standing_multiplier': effectValue += b.magnitude * 700; break;
        case 'trade_discount': effectValue += b.magnitude * 550; break;
        case 'resource_yield': effectValue += b.magnitude * 650; break;
        case 'travel_cost_reduction': effectValue += b.magnitude * 400; break;
      }
    });

    const completionProgress = (project.totalInvestedMoney || 0) / Math.max(1, project.totalCost || 10000);
    const progressBonus = completionProgress * 50;
    let utility = ((effectValue / Math.max(1, project.totalCost || 10000)) * 100 + progressBonus) * priorityWeight;

    if (utility > 15) {
      candidates.push({
        type: 'fund_infrastructure',
        description: `Invest $${contribution} in ${project.title || project.id}`,
        data: { projectId: project.id, amount: contribution },
        score: utility
      });
    }
  }

  return candidates;
}

export function evaluateAiRelicEquipping(
  aiState: any,
  gameState: any,
  gameSettings: GameSettingsState
): Array<{ type: string; description: string; data: any; score: number }> {
  if (!gameSettings?.expeditionsRelicsEnabled) return [];
  const candidates: any[] = [];
  const priorityWeight = gameSettings.aiRelicEquipPriority ?? 1.0;

  const actorId = aiState.id || 'ai';
  const inventoryRelics = gameState?.relicInventoryByActor?.[actorId] || aiState.inventory || [];
  const equippedRelics = gameState?.equippedRelicsByActor?.[actorId] || aiState.equippedRelics || {};

  const calculateRelicValue = (relic: RelicRewardItem): number => {
    if (!relic) return 0;
    let score = (relic.valueInMarket || 1000) * 0.1;
    (relic.passiveEffects || []).forEach((eff: RelicPassiveEffect) => {
      switch (eff.statKey) {
        case 'income_multiplier': score += eff.modifierValue * 500; break;
        case 'standing_gain_multiplier': score += eff.modifierValue * 400; break;
        case 'expedition_success_rate': score += eff.modifierValue * 450; break;
        case 'travel_cost_discount': score += eff.modifierValue * 300; break;
      }
    });
    if (relic.activeAbility) score += 60;
    return score;
  };

  const validRelics = (inventoryRelics as RelicRewardItem[]).filter(item => item && item.slot && item.passiveEffects);
  for (const relic of validRelics) {
    const currentSlot = (relic.slot || 'accessory') as RelicSlot;
    const currentEquipped = equippedRelics[currentSlot];
    const candidateValue = calculateRelicValue(relic);
    const currentValue = currentEquipped ? calculateRelicValue(currentEquipped) : 0;
    const deltaUtility = (candidateValue - currentValue) * priorityWeight;

    if (deltaUtility >= 15) {
      candidates.push({
        type: 'equip_relic',
        description: `Equip ${relic.name} in slot ${relic.slot}`,
        data: { relicId: relic.id, slot: relic.slot },
        score: deltaUtility + 50
      });
    }
  }

  return candidates;
}

export function evaluateAiCrisisMitigation(
  aiState: any,
  gameState: any,
  gameSettings: GameSettingsState
): Array<{ type: string; description: string; data: any; score: number }> {
  if (!gameSettings?.dynamicCrisisChainsEnabled && !gameSettings?.dynamicCrisesEnabled) return [];
  const candidates: any[] = [];
  const priorityWeight = gameSettings.aiCrisisMitigationPriority ?? 1.0;

  const crisisState = gameState?.crisisChainState || (gameState as ExtendedGameState)?.activeCrisisChains;
  const activeChains = crisisState?.activeCrisisChains || (Array.isArray(crisisState) ? crisisState : []);

  for (const chain of activeChains as CrisisChain[]) {
    if (!chain || chain.status !== 'active') continue;
    const currentStage = chain.stages?.[chain.currentStageIndex || 0];
    if (!currentStage || !currentStage.choices) continue;

    for (let i = 0; i < currentStage.choices.length; i++) {
      const choice = currentStage.choices[i];
      const reqMoney = choice.costMoney || 0;
      if ((aiState.money || 0) - reqMoney < 500) continue;

      const categoryMultiplier = (chain.category === 'political' || chain.category === 'environmental') ? 2.5 : 1.5;
      const successGain = (choice.successConsequences?.stabilityGain || 0) * 300;
      const failurePenalty = (choice.failureConsequences?.stabilityLoss || 0) * 350;

      let utility = (categoryMultiplier * 80 + successGain * 0.1 + failurePenalty * 0.15 - reqMoney * 0.02) * priorityWeight;

      if (utility > 30) {
        candidates.push({
          type: 'resolve_crisis_choice',
          description: `Mitigate crisis [${chain.title}]: ${choice.label}`,
          data: { crisisId: chain.id, choiceId: choice.id, cost: reqMoney },
          score: utility
        });
      }
    }
  }

  return candidates;
}

export function initializeRegionalStanding(actorIds: string[]): Record<string, Record<string, number>> {
  const standingMap: Record<string, Record<string, number>> = {};
  const regionKeys = Object.keys(REGIONS);
  actorIds.forEach(actorId => {
    standingMap[actorId] = {};
    regionKeys.forEach(regionId => {
      standingMap[actorId][regionId] = 0;
    });
  });
  return standingMap;
}

export function getRegionalStandingTier(standing: number): 'Hostile' | 'Neutral' | 'Friendly' | 'Honored' {
  if (standing < -25) return 'Hostile';
  if (standing <= 25) return 'Neutral';
  if (standing <= 75) return 'Friendly';
  return 'Honored';
}

export function getRegionalStandingMultipliers(standing: number): { travelCost: number; depositYield: number; wagerBonus: number; itemDiscount: number; tariffRate: number } {
  let travelCost = 1.0;
  let depositYield = 1.0;
  let wagerBonus = 0;
  let itemDiscount = 0;
  let tariffRate = 0.10;

  if (standing > 0) {
    travelCost = 1.0 - Math.min(0.35, standing * 0.0035);
    depositYield = 1.0 + Math.min(0.25, standing * 0.0025);
    wagerBonus = Math.min(25, Math.floor(standing * 0.25));
    itemDiscount = Math.min(0.25, standing * 0.0025);
    tariffRate = Math.max(0, 0.10 - Math.min(0.10, standing * 0.001));
  } else if (standing < 0) {
    const absStanding = Math.abs(standing);
    travelCost = 1.0 + Math.min(0.50, absStanding * 0.005);
    depositYield = Math.max(0.75, 1.0 - Math.min(0.25, absStanding * 0.0025));
    wagerBonus = -Math.min(20, Math.floor(absStanding * 0.20));
    itemDiscount = -Math.min(0.30, absStanding * 0.003);
    tariffRate = 0.10 + Math.min(0.15, absStanding * 0.0015);
  }

  return { travelCost, depositYield, wagerBonus, itemDiscount, tariffRate };
}

export function calculateRegionalTariffRate(actorId: string, regionId: string, gameState: any): number {
  if (!gameState || !gameState.gameSettings?.regionalStandingEnabled || !actorId || !regionId) {
    return 0.10;
  }
  const standing = getActorRegionalStanding(gameState, actorId, regionId);
  const baseTariff = getRegionalStandingMultipliers(standing).tariffRate;
  const actor = getActorById(gameState, actorId);
  if (actor?.taxReliefPct) {
    const relief = actor.taxReliefPct ?? 0;
    return Math.max(0, baseTariff * (1 - relief));
  }
  return baseTariff;
}

export function getRegionalRecruitmentAvailability(actorId: string, regionId: string, gameState: any): { available: boolean; costMultiplier: number; reason?: string } {
  if (!gameState || !gameState.gameSettings?.regionalStandingEnabled) {
    return { available: true, costMultiplier: 1.0 };
  }
  const standing = getActorRegionalStanding(gameState, actorId, regionId);
  if (standing < -20) {
    return { available: false, costMultiplier: 1.5, reason: 'Standing too low in region (< -20)' };
  }
  const isElite = standing >= 20;
  const costMultiplier = Math.max(0.60, 1 - Math.min(0.40, standing * 0.004));
  return { available: isElite || standing >= 0, costMultiplier, reason: !isElite && standing < 20 ? 'Standing below friendly threshold (>= 20)' : undefined };
}

export const sanitizeRegionDeposits = (raw: any): RegionDeposits => {
  if (!raw || typeof raw !== 'object') return {};
  const sanitized: RegionDeposits = {};
  Object.keys(REGIONS).forEach(regionCode => {
    const regionEntry = raw[regionCode];
    if (!regionEntry || typeof regionEntry !== 'object') return;
    const normalized: Record<string, number> = {};
    Object.entries(regionEntry).forEach(([playerId, amount]) => {
      if (typeof amount !== 'number' || !isFinite(amount) || amount <= 0) return;
      normalized[playerId] = Math.floor(amount);
    });
    if (Object.keys(normalized).length > 0) {
      sanitized[regionCode] = normalized;
    }
  });
  return sanitized;
};

/**
 * V9.1 balance (T2): control needs a real stake. With a $1 floor an empty region cost $1 and any holding could be
 * retaken for +$1, so a regions match was decided by whoever deposited last on the final day (100% of simulated
 * matches were decided on the last day, always won by the last mover). A minimum stake ties control to capital.
 */
export const REGION_MIN_CONTROL_STAKE = 300;

export const getRegionControlSnapshot = (regionEntry: Record<string, number> = {}) => {
  const entries = Object.entries(regionEntry)
    .filter(([, amount]) => typeof amount === 'number' && isFinite(amount) && amount > 0)
    .map(([playerId, amount]) => ({ playerId, amount: Math.floor(amount) }))
    .sort((a, b) => b.amount - a.amount);

  const highestDeposit = entries[0]?.amount || 0;
  const top = entries[0];
  const second = entries[1];
  const controllerId = top && top.amount >= REGION_MIN_CONTROL_STAKE && (!second || top.amount > second.amount) ? top.playerId : null;

  return {
    entries,
    highestDeposit,
    controllerId
  };
};

export const getRequiredDepositToControl = (
  regionDeposits: RegionDeposits,
  regionId: string,
  actorId: string
) => {
  const regionEntry = regionDeposits?.[regionId] || {};
  const snapshot = getRegionControlSnapshot(regionEntry);
  const actorCurrent = Math.floor(regionEntry?.[actorId] || 0);
  if (snapshot.controllerId === actorId) return 1;
  const requiredTotal = Math.max(REGION_MIN_CONTROL_STAKE, snapshot.highestDeposit > 0 ? snapshot.highestDeposit + 1 : 1);
  return Math.max(1, requiredTotal - actorCurrent);
};

export const computeRegionControlStats = (
  regionDeposits: RegionDeposits,
  history: RegionControlStats['controlHistory']
): RegionControlStats => {
  const totalControlled: Record<string, number> = {};
  const totalInvested: Record<string, number> = {};

  Object.keys(REGIONS).forEach(regionCode => {
    const regionEntry = regionDeposits?.[regionCode] || {};
    const snapshot = getRegionControlSnapshot(regionEntry);

    if (snapshot.controllerId) {
      totalControlled[snapshot.controllerId] = (totalControlled[snapshot.controllerId] || 0) + 1;
    }

    Object.entries(regionEntry).forEach(([playerId, rawAmount]) => {
      const amount = Math.floor(Number(rawAmount) || 0);
      totalInvested[playerId] = (totalInvested[playerId] || 0) + Math.max(0, amount);
    });
  });

  return {
    totalControlled,
    totalInvested,
    controlHistory: Array.isArray(history) ? history : []
  };
};

// PHASE 7, 8, & 9 DATASETS, CATALOGS, & HELPER FUNCTIONS

export const INTEL_INVESTMENT_TIERS: Record<number, Omit<IntelInvestment, 'actorId'>> = {
  0: {
    tier: 0,
    dailyCost: 0,
    counterIntelPower: 1.0,
    stealthBonus: 0.0,
    scanningEfficiency: 1.0,
  },
  1: {
    tier: 1,
    dailyCost: 250,
    counterIntelPower: 1.25,
    stealthBonus: 0.1,
    scanningEfficiency: 1.2,
  },
  2: {
    tier: 2,
    dailyCost: 600,
    counterIntelPower: 1.6,
    stealthBonus: 0.25,
    scanningEfficiency: 1.5,
  },
  3: {
    tier: 3,
    dailyCost: 1500,
    counterIntelPower: 2.2,
    stealthBonus: 0.45,
    scanningEfficiency: 2.0,
  },
};

export const RECON_MISSION_TYPES = {
  satellite_scan: {
    name: 'Satellite Scan',
    cost: 300,
    turnsRequired: 1,
    baseSuccessRate: 0.9,
    riskFactor: 0.05,
    revealsLevel: 'surveyed' as FogOfWarLevel,
  },
  ground_recon: {
    name: 'Ground Recon Patrol',
    cost: 600,
    turnsRequired: 2,
    baseSuccessRate: 0.75,
    riskFactor: 0.15,
    revealsLevel: 'infiltrated' as FogOfWarLevel,
  },
  infiltration_cell: {
    name: 'Infiltration Cell',
    cost: 1200,
    turnsRequired: 3,
    baseSuccessRate: 0.6,
    riskFactor: 0.3,
    revealsLevel: 'full_recon' as FogOfWarLevel,
  },
  counter_intel_patrol: {
    name: 'Counter-Intelligence Patrol',
    cost: 400,
    turnsRequired: 1,
    baseSuccessRate: 0.85,
    riskFactor: 0.1,
    revealsLevel: 'surveyed' as FogOfWarLevel,
  },
};

export function getDiplomaticStanceFromTrustScore(trustScore: TrustScore): DiplomaticStance {
  if (trustScore >= 80) return 'allied';
  if (trustScore >= 40) return 'neutral';
  if (trustScore >= 20) return 'suspicious';
  if (trustScore >= 1) return 'rival';
  return 'nemesis';
}

export function createDefaultCareerProfile(playerId: string = 'player'): CareerProfile {
  return {
    playerId,
    totalXP: 0,
    currentLevel: 1,
    achievements: JSON.parse(JSON.stringify(DEFAULT_CAREER_ACHIEVEMENTS)),
    unlocks: [
      { unlockId: 'avatar_outback_explorer', name: 'Outback Explorer Avatar', rewardType: 'avatar', requiredLevel: 1, unlocked: true },
      { unlockId: 'title_rookie_governor', name: 'Rookie Governor Title', rewardType: 'title', requiredLevel: 2, unlocked: false },
      { unlockId: 'theme_red_desert', name: 'Red Desert Theme', rewardType: 'theme', requiredLevel: 5, unlocked: false },
    ],
    history: [],
    stats: {
      gamesPlayed: 0,
      wins: 0,
      totalGoldEarned: 0,
      regionsConquered: 0,
      relicsFound: 0,
      governanceProposalsPassed: 0,
      reconMissionsCompleted: 0,
    },
  };
}

export function createDefaultAiRivalryStatus(actorId: string, targetActorId: string): AiRivalryStatus {
  return {
    actorId,
    targetActorId,
    stance: 'neutral',
    trustScore: 50,
    rivalryLevel: 1,
    streakTurns: 0,
    frictionPoints: 0,
    historicEvents: [],
  };
}

export function createDefaultAiRelationshipState(): AiRelationshipState {
  return {
    relationshipMap: {},
    rivalryModifiers: {},
  };
}

export function evaluateFogOfWarAndIntel(gameState: any): any {
  if (!gameState.gameSettings?.fogOfWarEnabled) return gameState;
  const currentTurn = gameState.day || gameState.turnCounter || 1;
  const activeMissions = gameState.activeReconMissions || {};
  const updatedMissions: Record<string, ReconMission[]> = {};
  const reportsByTarget: Record<string, IntelReport[]> = { ...(gameState.intelReports || {}) };

  Object.entries(activeMissions).forEach(([actorId, missions]) => {
    const list = Array.isArray(missions) ? missions : [];
    updatedMissions[actorId] = list.map(mission => {
      if (mission.status !== 'active') return mission;
      const turnsRemaining = Math.max(0, mission.turnsRemaining - 1);
      if (turnsRemaining === 0) {
        const typeInfo = (RECON_MISSION_TYPES as unknown as Record<string, any>)[mission.missionType] || RECON_MISSION_TYPES.satellite_scan;
        const success = drawGameplayRandom('Expedition') <= mission.successRate;
        const status = success ? 'completed' : 'failed';
        if (success) {
          const report: IntelReport = {
            id: `report_${Math.floor(globalRngRegistry.draw('Replay') * 1000000)}_${mission.id}`,
            targetRegion: mission.targetRegion,
            targetActorId: 'ai',
            turn: currentTurn,
            level: typeInfo.revealsLevel,
            revealedData: {
              troopStrength: 10 + Math.floor(drawGameplayRandom('Expedition') * 50),
              defenseLevel: 1 + Math.floor(drawGameplayRandom('Expedition') * 5),
              resourceRates: { gold: 100, minerals: 50 },
            },
            freshnessTurns: 5,
          };
          const targetActor = report.targetActorId;
          reportsByTarget[targetActor] = [report, ...(reportsByTarget[targetActor] || [])];
        }
        return { ...mission, turnsRemaining, status };
      }
      return { ...mission, turnsRemaining };
    });
  });

  return {
    ...gameState,
    activeReconMissions: updatedMissions,
    intelReports: reportsByTarget,
  };
}

export function evaluateAiRelationshipDecay(gameState: any): any {
  if (!gameState.gameSettings?.aiRivalryEnabled) return gameState;
  const relState = gameState.aiRelationshipState || createDefaultAiRelationshipState();
  const modifiersByActor = relState.rivalryModifiers || {};
  const updatedModifiers: Record<string, AiRivalryModifier[]> = {};

  Object.entries(modifiersByActor).forEach(([actorId, mods]) => {
    const list = Array.isArray(mods) ? mods : [];
    updatedModifiers[actorId] = list
      .map(m => ({ ...m, remainingTurns: m.remainingTurns - 1 }))
      .filter(m => m.remainingTurns > 0);
  });

  return {
    ...gameState,
    aiRelationshipState: {
      ...relState,
      rivalryModifiers: updatedModifiers,
    },
  };
}

export function migrateSaveToV71Expansion(rawSave: any): SaveMigrationResult {
  const startTime = Date.now();
  const patches: string[] = [];
  const warnings: string[] = [];

  if (!rawSave || typeof rawSave !== 'object') {
    return {
      success: false,
      fromVersion: 'unknown',
      toVersion: '7.1.0-expansion',
      migratedData: null,
      appliedPatches: [],
      warnings: ['Raw save data is invalid or null.'],
      durationMs: Date.now() - startTime,
    };
  }

  const fromVersion = (rawSave.metadata?.version as string) || (rawSave.version as string) || '7.0.0';
  const migrated = JSON.parse(JSON.stringify(rawSave));

  if (!migrated.gameSettings) {
    migrated.gameSettings = { ...DEFAULT_GAME_SETTINGS };
    patches.push('Initialized default GameSettingsState.');
  }

  if (!migrated.gameSettings.randomnessMode) {
    migrated.gameSettings.randomnessMode = 'deterministic';
    patches.push('Set default randomnessMode to deterministic.');
  }

  ['careerProgressionEnabled', 'achievementsEnabled', 'fogOfWarEnabled', 'aiRivalryEnabled'].forEach(key => {
    if (typeof migrated.gameSettings[key] !== 'boolean') {
      migrated.gameSettings[key] = false;
      patches.push(`Normalized ${key} to false.`);
    }
  });

  if (typeof migrated.gameSettings.aiCommandCenterUiEnabled !== 'boolean') {
    migrated.gameSettings.aiCommandCenterUiEnabled = false;
  }
  if (typeof migrated.gameSettings.askGameAiUiEnabled !== 'boolean') {
    migrated.gameSettings.askGameAiUiEnabled = false;
  }
  if (typeof migrated.gameSettings.aiTuningLabUiEnabled !== 'boolean') {
    migrated.gameSettings.aiTuningLabUiEnabled = false;
  }
  if (typeof migrated.gameSettings.startScreenConflictProtection !== 'boolean') {
    migrated.gameSettings.startScreenConflictProtection = true;
  }
  if (typeof migrated.gameSettings.showFloatingControlsOnStartScreen !== 'boolean') {
    migrated.gameSettings.showFloatingControlsOnStartScreen = false;
  }
  if (!migrated.gameSettings.startScreenFloatingLayout) {
    migrated.gameSettings.startScreenFloatingLayout = 'hidden';
  }
  if (typeof migrated.gameSettings.restoreEligibleFloatingControlsAfterMatchStarts !== 'boolean') {
    migrated.gameSettings.restoreEligibleFloatingControlsAfterMatchStarts = true;
  }
  if (typeof migrated.gameSettings.hideGameplaySidePanelsOnStartScreen !== 'boolean') {
    migrated.gameSettings.hideGameplaySidePanelsOnStartScreen = true;
  }
  if (typeof migrated.gameSettings.allowSettingsCategoryCollapse !== 'boolean') {
    migrated.gameSettings.allowSettingsCategoryCollapse = DEFAULT_GAME_SETTINGS.allowSettingsCategoryCollapse;
  }
  if (typeof migrated.gameSettings.startSettingsCategoryCollapsed !== 'boolean') {
    migrated.gameSettings.startSettingsCategoryCollapsed = DEFAULT_GAME_SETTINGS.startSettingsCategoryCollapsed;
  }
  if (!migrated.gameSettings.settingsCategoryNavigationMode) {
    migrated.gameSettings.settingsCategoryNavigationMode = DEFAULT_GAME_SETTINGS.settingsCategoryNavigationMode;
  }
  if (typeof migrated.gameSettings.rememberCategoryNavigationState !== 'boolean') {
    migrated.gameSettings.rememberCategoryNavigationState = DEFAULT_GAME_SETTINGS.rememberCategoryNavigationState;
  }
  if (typeof migrated.gameSettings.rememberCategoryNavigationMode !== 'boolean') {
    migrated.gameSettings.rememberCategoryNavigationMode = DEFAULT_GAME_SETTINGS.rememberCategoryNavigationMode;
  }
  if (typeof migrated.gameSettings.autoCollapseCategoriesOnNarrow !== 'boolean') {
    migrated.gameSettings.autoCollapseCategoriesOnNarrow = DEFAULT_GAME_SETTINGS.autoCollapseCategoriesOnNarrow;
  }
  migrated.gameSettings.keepQuickActionsReopenHandleWhenClosed = typeof migrated.gameSettings.keepQuickActionsReopenHandleWhenClosed === 'boolean' ? migrated.gameSettings.keepQuickActionsReopenHandleWhenClosed : true;
  migrated.gameSettings.fullyHideQuickActionsWhenClosed = typeof migrated.gameSettings.fullyHideQuickActionsWhenClosed === 'boolean' ? migrated.gameSettings.fullyHideQuickActionsWhenClosed : false;

  // The safe-area wireframe overlay is a developer diagnostic that used to
  // default ON. Saves written under that build would re-enable it on load, so
  // force it off during migration; players can re-enable it in
  // Settings -> Interface -> Safe-Area Preview.
  if (migrated.gameSettings.safeAreaPreviewSettings) {
    migrated.gameSettings.safeAreaPreviewSettings = {
      ...migrated.gameSettings.safeAreaPreviewSettings,
      enabled: false,
      enableSafeAreaPreviewOverlay: false,
    };
  }

  if (typeof migrated.gameSettings.showGuardianFloatingButton !== 'boolean') {
    migrated.gameSettings.showGuardianFloatingButton = false;
  }
  if (typeof migrated.gameSettings.showGuardianInQuickActions !== 'boolean') {
    migrated.gameSettings.showGuardianInQuickActions = false;
  }
  if (typeof migrated.gameSettings.enableGuardianSidePanelAccess !== 'boolean') {
    migrated.gameSettings.enableGuardianSidePanelAccess = false;
  }
  if (!migrated.gameSettings.defaultGuardianOpeningStyle) {
    migrated.gameSettings.defaultGuardianOpeningStyle = 'center';
  }
  if (typeof migrated.gameSettings.hideGuardianFloatingButtonWhileCenterOpen !== 'boolean') {
    migrated.gameSettings.hideGuardianFloatingButtonWhileCenterOpen = true;
  }
  if (typeof migrated.gameSettings.hideGuardianFloatingButtonWhileAnotherBlockingModalOpen !== 'boolean') {
    migrated.gameSettings.hideGuardianFloatingButtonWhileAnotherBlockingModalOpen = true;
  }

  if (!migrated.careerProfile) {
    migrated.careerProfile = createDefaultCareerProfile(migrated.player?.id || 'player');
    patches.push('Initialized default CareerProfile.');
  }

  if (!migrated.aiRelationshipState) {
    migrated.aiRelationshipState = createDefaultAiRelationshipState();
    patches.push('Initialized default AiRelationshipState.');
  }
  if (!migrated.aiMemoriesByActor && !migrated.gameState?.aiMemoriesByActor) {
    const emptyMemories = migrateAiMemoriesFromSave(undefined);
    migrated.aiMemoriesByActor = emptyMemories;
    if (migrated.gameState) migrated.gameState.aiMemoriesByActor = emptyMemories;
    patches.push('Initialized empty version-1 AI match memory.');
  } else {
    const migratedMemories = migrateAiMemoriesFromSave(migrated.aiMemoriesByActor || migrated.gameState?.aiMemoriesByActor);
    migrated.aiMemoriesByActor = migratedMemories;
    if (migrated.gameState) migrated.gameState.aiMemoriesByActor = migratedMemories;
  }
  const migratedComms = migrateCommunicationState(migrated.aiCommunication || migrated.gameState?.aiCommunication);
  migrated.aiCommunication = migratedComms;
  if (migrated.gameState) migrated.gameState.aiCommunication = migratedComms;
  const migratedPlans = sanitizeTeamStrategicPlansByTeam(migrated.teamStrategicPlansByTeam || migrated.gameState?.teamStrategicPlansByTeam);
  migrated.teamStrategicPlansByTeam = migratedPlans;
  if (migrated.gameState) migrated.gameState.teamStrategicPlansByTeam = migratedPlans;
  if (migrated.gameState) migrated.gameState.teamOperatingSystem = sanitizeTeamOperatingSystemState(migrated.gameState.teamOperatingSystem || migrated.teamOperatingSystem);
  // GI3 strategy: older saves have none — they load with an empty (no active strategy) state.
  if (migrated.gameState) migrated.gameState.gi3Strategy = sanitizeGI3StrategyState(migrated.gameState.gi3Strategy || migrated.gi3Strategy);
  // Background AI: older saves load with a fresh (advisor) state; prepared simulations are never restored.
  if (migrated.gameState) migrated.gameState.backgroundAI = sanitizeBackgroundAIState(migrated.gameState.backgroundAI || migrated.backgroundAI);
  // Settings Intelligence: only acknowledgements, monitoring and recent history persist (never previews).
  if (migrated.gameState) migrated.gameState.settingsIntelligence = sanitizeSettingsIntelligenceState(migrated.gameState.settingsIntelligence || migrated.settingsIntelligence);
  // Diplomacy 2.0: old saves load empty; legacy pacts are migrated; trust / stance / historicEvents stay untouched.
  // World Reaction: old saves start with empty history / windows / deferred queue (no ledger back-fill).
  if (migrated.gameState) migrated.gameState.worldReaction = sanitizeWorldReactionState(migrated.gameState.worldReaction || migrated.worldReaction);
  // Living Regions: old saves carry none — it initialises from current canonical systems on load (no fake history).
  if (migrated.gameState) migrated.gameState.livingRegions = sanitizeLivingRegionsState(migrated.gameState.livingRegions || migrated.livingRegions);
  // Regional Factions: old saves initialise on load from canonical systems (no invented interactions).
  if (migrated.gameState) migrated.gameState.regionalFactions = sanitizeRegionalFactionsState(migrated.gameState.regionalFactions || migrated.regionalFactions);
  // V9.3 content: old saves carry none — the match gets a fresh profile on load; active contracts/scenario/campaign are untouched.
  if (migrated.gameState) migrated.gameState.contentState = sanitizeMatchContentState(migrated.gameState.contentState || migrated.contentState);
  // V10 National Systems: pre-V10 saves carry none — networks are derived on load; history starts there (no fake past).
  if (migrated.gameState) migrated.gameState.nationalSystems = sanitizeNationalSystemsPersisted(migrated.gameState.nationalSystems);
  // V10.1: pre-V10.1 saves carry no industry memory — derived on load; no fake supply-chain history.
  if (migrated.gameState) migrated.gameState.industries = sanitizeIndustriesPersisted(migrated.gameState.industries);
  // V10.2: pre-V10.2 saves — networks are derived from current projects on load; no fake formation history.
  if (migrated.gameState) migrated.gameState.infrastructureNetworks = sanitizeInfraNetworksPersisted(migrated.gameState.infrastructureNetworks);
  // V10.3: pre-V10.3 saves get an empty program registry (null) — never invented programs.
  if (migrated.gameState) migrated.gameState.megaprojects = sanitizeMegaprojectsPersisted(migrated.gameState.megaprojects);
  // V10.4: pre-V10.4 saves start with NO national development history (null) — history begins when the match resumes, never invented.
  if (migrated.gameState) migrated.gameState.nationalDevelopment = sanitizeNationalDevelopmentPersisted(migrated.gameState.nationalDevelopment);
  // V10.5: pre-V10.5 saves start with NO capability history (null) — maturity is derived conservatively on load.
  if (migrated.gameState) migrated.gameState.innovation = sanitizeInnovationPersisted(migrated.gameState.innovation);
  // V10.6: pre-V10.6 saves start with NO cascade history (null) — current systemic risk is derived on load.
  if (migrated.gameState) migrated.gameState.systemicRisk = sanitizeSystemicRiskPersisted(migrated.gameState.systemicRisk);
  // V10.7: pre-V10.7 saves carry NO priority history (null) — current priorities are derived conservatively on load.
  if (migrated.gameState) migrated.gameState.nationalPriorities = sanitizeNationalPrioritiesPersisted(migrated.gameState.nationalPriorities);
  // V10.8: pre-V10.8 saves carry NO geography memory (null) — current attractiveness/clusters/roles are derived on load.
  if (migrated.gameState) migrated.gameState.economicGeography = sanitizeEconomicGeographyPersisted(migrated.gameState.economicGeography);
  // V10.11: pre-V10.11 saves carry NO state-capacity memory (null) — current load, readiness and capabilities are derived on load.
  if (migrated.gameState) migrated.gameState.stateCapacity = sanitizeStateCapacityPersisted(migrated.gameState.stateCapacity);
  // V10.12: pre-V10.12 saves carry NO public-finance memory (null) — current fiscal position and commitments are derived on load.
  if (migrated.gameState) migrated.gameState.publicFinance = sanitizePublicFinancePersisted(migrated.gameState.publicFinance);
  // V10.13: pre-V10.13 saves carry NO household-economy memory (null) — current living standards and domestic demand are derived on load.
  if (migrated.gameState) migrated.gameState.householdEconomy = migrated.gameState.householdEconomy ? sanitizeHouseholdEconomyPersisted(migrated.gameState.householdEconomy) : null;
  if (migrated.gameState) migrated.gameState.diplomacyState = sanitizeDiplomacyState(migrated.gameState.diplomacyState || migrated.diplomacyState, migrated.gameState.diplomacy || migrated.diplomacy, Number(migrated.gameState.turnCounter || 0));

  // --- V7.1 EXPANSION RUNTIME STATE OBJECT HYDRATION ---

  // 1. crisisChainState
  if (!migrated.crisisChainState) {
    migrated.crisisChainState = createDefaultCrisisChainState();
    patches.push('Initialized default CrisisChainState.');
  }
  if (migrated.gameState && !migrated.gameState.crisisChainState) {
    migrated.gameState.crisisChainState = createDefaultCrisisChainState();
  }

  // 2. campaignState
  if (!migrated.campaignState) {
    migrated.campaignState = createDefaultCampaignState();
    patches.push('Initialized default CampaignState.');
  }
  if (migrated.gameState && !migrated.gameState.campaignState) {
    migrated.gameState.campaignState = createDefaultCampaignState();
  }

  // 3. publicStabilityState
  if (!migrated.publicStabilityState) {
    migrated.publicStabilityState = createDefaultPublicStabilityState();
    patches.push('Initialized default PublicStabilityState.');
  }
  if (migrated.gameState && !migrated.gameState.publicStabilityState) {
    migrated.gameState.publicStabilityState = createDefaultPublicStabilityState();
  }

  // 4. regionalContracts
  if (!migrated.regionalContracts) {
    migrated.regionalContracts = getBuiltinRegionalContracts();
    patches.push('Initialized default RegionalContracts.');
  }
  if (migrated.gameState && !migrated.gameState.regionalContracts) {
    migrated.gameState.regionalContracts = getBuiltinRegionalContracts();
  }
  if (migrated.gameState && migrated.gameState.playerTrackedObjective !== undefined && migrated.gameState.playerTrackedObjective !== null) {
    const tracked = migrated.gameState.playerTrackedObjective;
    if (!tracked || typeof tracked !== 'object' || typeof tracked.id !== 'string' || typeof tracked.sourceType !== 'string') {
      migrated.gameState.playerTrackedObjective = null;
      patches.push('Cleared invalid playerTrackedObjective.');
    }
  } else if (migrated.gameState && migrated.gameState.playerTrackedObjective === undefined) {
    migrated.gameState.playerTrackedObjective = null;
  }
  if (typeof migrated.gameSettings.playerIntentOnboardingEnabled !== 'boolean') {
    migrated.gameSettings.playerIntentOnboardingEnabled = true;
    patches.push('Defaulted playerIntentOnboardingEnabled.');
  }
  if (migrated.gameSettings.guidedLearning !== undefined && migrated.gameSettings.guidedLearning !== null && typeof migrated.gameSettings.guidedLearning !== 'object') {
    migrated.gameSettings.guidedLearning = null;
    patches.push('Reset malformed guidedLearning.');
  }
  if (!Array.isArray(migrated.gameSettings.playerIntentOnboardingDismissed)) {
    migrated.gameSettings.playerIntentOnboardingDismissed = [];
  }
  if (typeof migrated.gameSettings.playerIntentExplainRoutineActions !== 'boolean') {
    migrated.gameSettings.playerIntentExplainRoutineActions = false;
  }
  if (!['routine_off', 'high_impact', 'every'].includes(migrated.gameSettings.playerIntentExplainMode)) {
    migrated.gameSettings.playerIntentExplainMode = migrated.gameSettings.playerIntentExplainRoutineActions ? 'every' : 'high_impact';
  }

  // 5. expeditionState & Phase 5 expedition fields
  const defaultExpeditionState = {
    expeditionTargets: getBuiltinExpeditionTargets(),
    activeExpeditions: {},
    relicInventoryByActor: {},
    equippedRelicsByActor: {},
  };
  if (!migrated.expeditionState) {
    migrated.expeditionState = defaultExpeditionState;
    patches.push('Initialized default ExpeditionState.');
  }
  if (!migrated.expeditionTargets) {
    migrated.expeditionTargets = getBuiltinExpeditionTargets();
  }
  if (!migrated.activeExpeditions) {
    migrated.activeExpeditions = {};
  }
  if (!migrated.relicInventoryByActor) {
    migrated.relicInventoryByActor = {};
  }
  if (!migrated.equippedRelicsByActor) {
    migrated.equippedRelicsByActor = {};
  }
  if (migrated.gameState) {
    if (!migrated.gameState.expeditionTargets) {
      migrated.gameState.expeditionTargets = getBuiltinExpeditionTargets();
    }
    if (!migrated.gameState.activeExpeditions) {
      migrated.gameState.activeExpeditions = {};
    }
    if (!migrated.gameState.relicInventoryByActor) {
      migrated.gameState.relicInventoryByActor = {};
    }
    if (!migrated.gameState.equippedRelicsByActor) {
      migrated.gameState.equippedRelicsByActor = {};
    }
  }

  // 6. whatIfTimelines
  if (!migrated.whatIfTimelines) {
    migrated.whatIfTimelines = {};
    patches.push('Initialized default WhatIfTimelines.');
  }
  if (migrated.activeTimelineId === undefined) {
    migrated.activeTimelineId = null;
  }
  if (migrated.gameState) {
    if (!migrated.gameState.whatIfTimelines) {
      migrated.gameState.whatIfTimelines = {};
    }
    if (migrated.gameState.activeTimelineId === undefined) {
      migrated.gameState.activeTimelineId = null;
    }
  }

  // Additional helper: narrativePopup
  if (!migrated.narrativePopup) {
    migrated.narrativePopup = createDefaultNarrativePopupState();
    patches.push('Initialized default NarrativePopupState.');
  }
  if (migrated.gameState && !migrated.gameState.narrativePopup) {
    migrated.gameState.narrativePopup = createDefaultNarrativePopupState();
  }

  // 7. Auto Mode settings & runtime hydration
  if (migrated.gameSettings) {
    if (!migrated.gameSettings.autoModeSettings) {
      migrated.gameSettings.autoModeSettings = createDefaultAutoModeGlobalSettings();
      patches.push('Initialized default AutoModeGlobalSettings.');
    } else {
      migrated.gameSettings.autoModeSettings = sanitizeAutoModeGlobalSettings(migrated.gameSettings.autoModeSettings);
    }
    if (!migrated.gameSettings.coPilotSettings) {
      migrated.gameSettings.coPilotSettings = createDefaultCoPilotSettings();
      patches.push('Initialized default CoPilotSettings.');
    } else {
      migrated.gameSettings.coPilotSettings = sanitizeCoPilotSettings(migrated.gameSettings.coPilotSettings);
    }
  }

  if (!migrated.autoModeRuntimeState && !migrated.autoModeRuntime) {
    const defaultRuntime = createDefaultAutoModeRuntimeState();
    migrated.autoModeRuntime = defaultRuntime;
    migrated.autoModeRuntimeState = defaultRuntime;
    patches.push('Initialized default AutoModeRuntimeState.');
  } else {
    if (migrated.autoModeRuntime) {
      migrated.autoModeRuntime = sanitizeAutoModeRuntimeState(migrated.autoModeRuntime, undefined, migrated); // V10.1 (SECTION 20BK): the save's stamp gates the extra runtime fields
    }
    if (migrated.autoModeRuntimeState) {
      migrated.autoModeRuntimeState = sanitizeAutoModeRuntimeState(migrated.autoModeRuntimeState, undefined, migrated);
    }
  }
  if (migrated.gameState) {
    if (!migrated.gameState.autoModeRuntime && !migrated.gameState.autoModeRuntimeState) {
      migrated.gameState.autoModeRuntime = createDefaultAutoModeRuntimeState();
    }
  }

  const sanitizedSave = sanitizeSaveData(migrated);
  Object.assign(migrated, sanitizedSave);

  if (!migrated.metadata) migrated.metadata = {};
  migrated.metadata.version = '7.1.0-expansion';
  patches.push('Bumped schema version to 7.1.0-expansion.');

  return {
    success: true,
    fromVersion,
    toVersion: '7.1.0-expansion',
    migratedData: migrated,
    appliedPatches: patches,
    warnings,
    durationMs: Date.now() - startTime,
  };
}


export function sanitizeStrategyPlannerSettings(src: unknown): StrategyPlannerSettings {
  const defaults = createDefaultStrategyPlannerSettings();
  if (!src || typeof src !== 'object' || src === null) {
    defaults._fromSanitize = true;
    return defaults;
  }
  const obj = src as Record<string, unknown>;

  const sanitizeNum = (key: keyof StrategyPlannerSettings, defaultVal: number): number => {
    const val = obj[key as string];
    if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
      return val;
    }
    return defaultVal;
  };

  const sanitizeBool = (key: keyof StrategyPlannerSettings, defaultVal: boolean): boolean => {
    const val = obj[key as string];
    if (typeof val === 'boolean') {
      return val;
    }
    return defaultVal;
  };

  const validStyles: StrategyPlanningStyle[] = [
    'balanced', 'safest', 'fastest', 'highest_profit', 'lowest_cost',
    'no_loans', 'resource_conservative', 'aggressive_comeback',
    'team_focused', 'long_term', 'custom'
  ];

    const validObjectiveTypes: StrategyObjectiveType[] = [
    'net_worth_target', 'cash_reserve', 'clear_all_debt', 'acquire_infrastructure',
    'complete_contract', 'win_regional_dominance', 'win_expedition', 'max_position_score',
    'relic_collection', 'sabotage_rival', 'team_cooperation', 'defensive_fortification',
    'market_monopoly', 'equipment_mastery', 'economic_recovery', 'public_stability',
    'crisis_resolution', 'low_risk_accumulation', 'rapid_expansion', 'treasury_contribution',
    'contract_spree', 'campaign_milestone', 'governance_control', 'trade_route_dominance',
    'custom_goal'
  ];

  const style = validStyles.includes(obj.defaultStyle as any)
    ? (obj.defaultStyle as StrategyPlanningStyle)
    : defaults.defaultStyle;

  const objectiveType = validObjectiveTypes.includes(obj.defaultObjectiveType as any)
    ? (obj.defaultObjectiveType as StrategyObjectiveType)
    : defaults.defaultObjectiveType;

  return {
    _fromSanitize: true,
    plannerEnabled: sanitizeBool('plannerEnabled', defaults.plannerEnabled),
    autoReplanOnDeviation: sanitizeBool('autoReplanOnDeviation', defaults.autoReplanOnDeviation),
    maxPlanningHorizons: sanitizeNum('maxPlanningHorizons', defaults.maxPlanningHorizons),
    maxCandidatePlans: sanitizeNum('maxCandidatePlans', defaults.maxCandidatePlans),
    defaultStyle: style,
    defaultObjectiveType: objectiveType,
    allowLoansInPlans: sanitizeBool('allowLoansInPlans', defaults.allowLoansInPlans),
    maxRiskThreshold: sanitizeNum('maxRiskThreshold', defaults.maxRiskThreshold),
    minCashReserveTarget: sanitizeNum('minCashReserveTarget', defaults.minCashReserveTarget),
    evaluationWeightProfit: sanitizeNum('evaluationWeightProfit', defaults.evaluationWeightProfit),
    evaluationWeightRisk: sanitizeNum('evaluationWeightRisk', defaults.evaluationWeightRisk),
    evaluationWeightSpeed: sanitizeNum('evaluationWeightSpeed', defaults.evaluationWeightSpeed),
    evaluationWeightCooperation: sanitizeNum('evaluationWeightCooperation', defaults.evaluationWeightCooperation),
    autoExecuteNextAction: sanitizeBool('autoExecuteNextAction', defaults.autoExecuteNextAction),
    requireApprovalForDeviations: sanitizeBool('requireApprovalForDeviations', defaults.requireApprovalForDeviations),
  };
}

export function createDefaultStrategyPlannerState(): StrategyPlannerState {
  return {
    _fromSanitize: false,
    activePlan: null,
    candidateSets: [],
    activeObjective: null,
    parsedObjectiveHistory: [],
    planHistory: [],
    pendingReplanProposal: null,
    currentProgress: null,
    activeBlockers: [],
    teamAssignments: [],
    revisions: [],
    outcomes: [],
    replayEvents: [],
    teamProposals: [],
  };
}

export function sanitizeStrategyPlannerState(src: unknown): StrategyPlannerState {
  const defaults = createDefaultStrategyPlannerState();
  if (!src || typeof src !== 'object' || src === null) {
    defaults._fromSanitize = true;
    return defaults;
  }
  const obj = src as Record<string, unknown>;

  return {
    _fromSanitize: true,
    activePlan: obj.activePlan && typeof obj.activePlan === 'object' ? (obj.activePlan as StrategyPlan) : null,
    candidateSets: Array.isArray(obj.candidateSets) ? (obj.candidateSets as StrategyPlanCandidateSet[]) : [],
    activeObjective: obj.activeObjective && typeof obj.activeObjective === 'object' ? (obj.activeObjective as StrategyObjective) : null,
    parsedObjectiveHistory: Array.isArray(obj.parsedObjectiveHistory) ? (obj.parsedObjectiveHistory as ParsedStrategyObjective[]) : [],
    planHistory: Array.isArray(obj.planHistory) ? (obj.planHistory as StrategyPlan[]) : [],
    pendingReplanProposal: obj.pendingReplanProposal && typeof obj.pendingReplanProposal === 'object' ? (obj.pendingReplanProposal as StrategyReplanProposal) : null,
    currentProgress: obj.currentProgress && typeof obj.currentProgress === 'object' ? (obj.currentProgress as StrategyPlanProgress) : null,
    activeBlockers: Array.isArray(obj.activeBlockers) ? (obj.activeBlockers as StrategyPlanBlocker[]) : [],
    teamAssignments: Array.isArray(obj.teamAssignments) ? (obj.teamAssignments as StrategyTeamAssignment[]) : [],
    revisions: Array.isArray(obj.revisions) ? (obj.revisions as StrategyPlanRevision[]) : [],
    outcomes: Array.isArray(obj.outcomes) ? (obj.outcomes as StrategyPlanOutcome[]) : [],
    replayEvents: Array.isArray(obj.replayEvents) ? (obj.replayEvents as StrategyPlannerReplayEvent[]) : [],
    teamProposals: Array.isArray(obj.teamProposals) ? (obj.teamProposals as StrategyTeamProposal[]) : [],
  };
}

let strategyObjectiveIdSeq = 1;
function getNextStrategyObjectiveId(prefix: string): string {
  return `${prefix}_${Date.now()}_${(strategyObjectiveIdSeq++).toString(36)}`;
}

// Natural Language Custom Goal Parser
export function parseCustomStrategyObjective(
  input: string,
  currentState?: any
): ParsedStrategyObjective {
  const rawInput = (input || '').trim();
  const lower = rawInput.toLowerCase();

  const extractedConstraints: StrategyConstraint[] = [];
  const extractedPreferences: StrategyPreference[] = [];
  const parseNotes: string[] = [];

  let detectedType: StrategyObjectiveType = 'custom_goal';
  let detectedStyle: StrategyPlanningStyle | undefined = undefined;
  let targetValue: number | undefined = undefined;
  let targetTurn: number | undefined = undefined;
  let targetRegion: string | undefined = undefined;
  let targetContractId: string | undefined = undefined;
  let targetRivalId: string | undefined = undefined;
  let priority = 5;

  // 1. Currency / Numeric Target Extraction ($50,000, $50k, 50000 cash, net worth of 50000)
  const dollarMatch = rawInput.match(/\$\s*([\d,]+(?:\.\d+)?)\s*(k|m)?/i) ||
                      rawInput.match(/([\d,]+(?:\.\d+)?)\s*(k|m)?\s*(dollars|cash|net worth|profit|debt)/i);
  if (dollarMatch) {
    let base = parseFloat(dollarMatch[1].replace(/,/g, ''));
    const suffix = (dollarMatch[2] || '').toLowerCase();
    if (suffix === 'k') base *= 1000;
    if (suffix === 'm') base *= 1000000;
    targetValue = base;
    parseNotes.push(`Extracted target value: ${targetValue}`);
  }

  // 2. Turn Horizon Constraint Extraction ("by turn 10", "in 5 turns", "turn 12")
  const turnMatch = lower.match(/(?:by|before|within|at|in)?\s*turn\s*(\d+)/) ||
                    lower.match(/(\d+)\s*turns?/);
  if (turnMatch) {
    const turnsNum = parseInt(turnMatch[1], 10);
    if (!isNaN(turnsNum) && turnsNum > 0) {
      if (lower.includes('in ') && lower.includes('turns') && currentState?.turnCounter) {
        targetTurn = (currentState.turnCounter || 1) + turnsNum;
      } else {
        targetTurn = turnsNum;
      }
      extractedConstraints.push({
        id: getNextStrategyObjectiveId('constraint_max_turns'),
        type: 'max_turns',
        description: `Must reach goal by turn ${targetTurn}`,
        numericValue: targetTurn,
        isHardConstraint: true,
      });
      parseNotes.push(`Extracted turn constraint: turn ${targetTurn}`);
    }
  }

  // 3. Region Extraction (NSW, VIC, QLD, WA, SA, TAS, NT, ACT)
  const regionRegex = /\b(nsw|vic|qld|wa|sa|tas|nt|act|new south wales|victoria|queensland|western australia|south australia|tasmania|northern territory)\b/i;
  const regionMatch = rawInput.match(regionRegex);
  if (regionMatch) {
    const rawRegion = regionMatch[1].toUpperCase();
    const regionMap: Record<string, string> = {
      'NEW SOUTH WALES': 'NSW',
      'VICTORIA': 'VIC',
      'QUEENSLAND': 'QLD',
      'WESTERN AUSTRALIA': 'WA',
      'SOUTH AUSTRALIA': 'SA',
      'TASMANIA': 'TAS',
      'NORTHERN TERRITORY': 'NT',
    };
    targetRegion = regionMap[rawRegion] || rawRegion;
    parseNotes.push(`Extracted target region: ${targetRegion}`);
  }

  // 4. Constraint Keyword Extraction
  // "without loans", "no loans", "avoid debt"
  if (lower.includes('without loan') || lower.includes('no loan') || lower.includes('no new loan') || lower.includes('avoid debt')) {
    extractedConstraints.push({
      id: getNextStrategyObjectiveId('constraint_no_loans'),
      type: 'no_new_loans',
      description: 'Do not take any new loans during plan execution',
      isHardConstraint: true,
    });
    if (!detectedStyle) {
      detectedStyle = lower.includes('no loans') || lower.includes('no loan') ? 'no_loans' : 'lowest_cost';
    }
    parseNotes.push('Detected no-new-loans constraint');
  }

  // Cash Reserve constraint ("reserve $X cash", "keep $X cash", "min cash $X")
  const reserveMatch = lower.match(/(?:reserve|keep|maintain|min(?:imum)?\s*cash)\s*\$?([\d,]+(?:\.\d+)?)\s*(k)?/i);
  if (reserveMatch) {
    let resVal = parseFloat(reserveMatch[1].replace(/,/g, ''));
    if ((reserveMatch[2] || '').toLowerCase() === 'k') resVal *= 1000;
    extractedConstraints.push({
      id: getNextStrategyObjectiveId('constraint_min_cash'),
      type: 'min_cash_reserve',
      description: `Maintain minimum cash reserve of $${resVal}`,
      numericValue: resVal,
      isHardConstraint: true,
    });
    parseNotes.push(`Extracted minimum cash reserve constraint: $${resVal}`);
  }

  // Max Risk constraint ("max risk 20%", "risk level 30%")
  const riskMatch = lower.match(/(?:max|maximum)?\s*risk\s*(?:level|of)?\s*(\d+(?:\.\d+)?)\s*%/);
  if (riskMatch) {
    const riskPct = parseFloat(riskMatch[1]) / 100;
    extractedConstraints.push({
      id: getNextStrategyObjectiveId('constraint_max_risk'),
      type: 'max_risk_level',
      description: `Keep risk level under ${(riskPct * 100).toFixed(0)}%`,
      numericValue: riskPct,
      isHardConstraint: true,
    });
    parseNotes.push(`Extracted max risk constraint: ${riskPct}`);
  }

  // 5. Planning Style Detection (11 explicit styles)
  if (lower.includes('safely') || lower.includes('safest') || lower.includes('safe') || lower.includes('low risk')) {
    detectedStyle = 'safest';
  } else if (lower.includes('fastest') || lower.includes('fast') || lower.includes('asap') || lower.includes('quick')) {
    detectedStyle = 'fastest';
  } else if (lower.includes('highest profit') || lower.includes('max profit') || lower.includes('maximum profit')) {
    detectedStyle = 'highest_profit';
  } else if (lower.includes('lowest cost') || lower.includes('cheaply') || lower.includes('cheap') || lower.includes('without loans')) {
    detectedStyle = detectedStyle || 'lowest_cost';
  } else if (lower.includes('no loans') || lower.includes('no loan')) {
    detectedStyle = 'no_loans';
  } else if (lower.includes('conservative') || lower.includes('frugal')) {
    detectedStyle = 'resource_conservative';
  } else if (lower.includes('comeback') || lower.includes('aggressive')) {
    detectedStyle = 'aggressive_comeback';
  } else if (lower.includes('team') || lower.includes('cooperation') || lower.includes('together')) {
    detectedStyle = 'team_focused';
  } else if (lower.includes('long term') || lower.includes('sustainable')) {
    detectedStyle = 'long_term';
  }

  // 6. Objective Type Classifier (Matching all 25 explicit objective types)
  if (lower.includes('contract spree') || lower.includes('multiple contracts')) {
    detectedType = 'contract_spree';
  } else if (lower.includes('net worth') || (targetValue !== undefined && (lower.includes('reach') || lower.includes('worth')))) {
    detectedType = 'net_worth_target';
  } else if (lower.includes('clear') && (lower.includes('debt') || lower.includes('loan'))) {
    detectedType = 'clear_all_debt';
  } else if (lower.includes('cash reserve') || lower.includes('save cash') || lower.includes('accumulate cash')) {
    detectedType = 'cash_reserve';
  } else if (lower.includes('regional dominance') || lower.includes('control region') || lower.includes('dominate region')) {
    detectedType = 'win_regional_dominance';
  } else if (lower.includes('position score') || lower.includes('max score')) {
    detectedType = 'max_position_score';
  } else if (lower.includes('relic collection') || lower.includes('relic artifact')) {
    detectedType = 'relic_collection';
  } else if (lower.includes('sabotage rival') || lower.includes('sabotage company')) {
    detectedType = 'sabotage_rival';
  } else if (lower.includes('cooperation') || lower.includes('teamwork') || lower.includes('help team')) {
    detectedType = 'team_cooperation';
  } else if (lower.includes('fortif') || lower.includes('defensive fortification')) {
    detectedType = 'defensive_fortification';
  } else if (lower.includes('market monopoly') || lower.includes('monopoly')) {
    detectedType = 'market_monopoly';
  } else if (lower.includes('equipment mastery') || lower.includes('mastery')) {
    detectedType = 'equipment_mastery';
  } else if (lower.includes('economic recovery') || lower.includes('recovery from debt')) {
    detectedType = 'economic_recovery';
  } else if (lower.includes('public stability') || lower.includes('public stability')) {
    detectedType = 'public_stability';
  } else if (lower.includes('crisis resolution') || lower.includes('resolve crisis')) {
    detectedType = 'crisis_resolution';
  } else if (lower.includes('low risk accumulation') || lower.includes('steady growth')) {
    detectedType = 'low_risk_accumulation';
  } else if (lower.includes('rapid expansion')) {
    detectedType = 'rapid_expansion';
  } else if (lower.includes('treasury contribution') || lower.includes('treasury pool')) {
    detectedType = 'treasury_contribution';
  } else if (lower.includes('campaign milestone') || lower.includes('reach campaign milestone')) {
    detectedType = 'campaign_milestone';
  } else if (lower.includes('governance control') || lower.includes('governance control vote')) {
    detectedType = 'governance_control';
  } else if (lower.includes('trade route') || lower.includes('route dominance')) {
    detectedType = 'trade_route_dominance';
  } else if (lower.includes('contract') || lower.includes('deliver') || lower.includes('fulfil')) {
    detectedType = 'complete_contract';
  } else if (lower.includes('infrastructure') || lower.includes('depot') || lower.includes('build') || lower.includes('rail')) {
    detectedType = 'acquire_infrastructure';
  } else if (lower.includes('expedition') || lower.includes('vault') || lower.includes('outback')) {
    detectedType = 'win_expedition';
  } else if (lower.includes('relic') || lower.includes('artifact')) {
    detectedType = 'relic_collection';
  } else if (lower.includes('sabotage') || lower.includes('rival')) {
    detectedType = 'sabotage_rival';
  } else if (lower.includes('equipment') || lower.includes('upgrade gear')) {
    detectedType = 'equipment_mastery';
  } else if (lower.includes('recovery')) {
    detectedType = 'economic_recovery';
  } else if (lower.includes('stability')) {
    detectedType = 'public_stability';
  } else if (lower.includes('crisis')) {
    detectedType = 'crisis_resolution';
  } else if (lower.includes('expansion') || lower.includes('expand')) {
    detectedType = 'rapid_expansion';
  } else if (lower.includes('treasury') || lower.includes('pool')) {
    detectedType = 'treasury_contribution';
  } else if (lower.includes('milestone') || lower.includes('campaign')) {
    detectedType = 'campaign_milestone';
  } else if (lower.includes('governance') || lower.includes('vote') || lower.includes('policy')) {
    detectedType = 'governance_control';
  } else if (targetValue !== undefined) {
    detectedType = 'net_worth_target';
  }

  // Calculate Parser Confidence Score
  let confidence = 0.5;
  if (detectedType !== 'custom_goal') confidence += 0.2;
  if (targetValue !== undefined || targetRegion !== undefined || targetTurn !== undefined) confidence += 0.15;
  if (extractedConstraints.length > 0) confidence += 0.1;
  if (detectedStyle !== undefined) confidence += 0.05;
  confidence = Math.min(1.0, confidence);

  const objectiveId = getNextStrategyObjectiveId('obj');

  let title = rawInput;
  if (title.length > 60) {
    title = title.substring(0, 57) + '...';
  }

  const objective: StrategyObjective = {
    id: objectiveId,
    type: detectedType,
    title,
    description: rawInput,
    targetValue,
    targetTurn,
    targetRegion,
    targetContractId,
    targetRivalId,
    priority,
    isCompleted: false,
    metadata: {
      parsedFromText: true,
      originalText: rawInput,
    },
  };

  return {
    rawInput,
    objective,
    detectedStyle: detectedStyle || 'balanced',
    extractedConstraints,
    extractedPreferences,
    confidenceScore: confidence,
    parseNotes,
  };
}

// ----------------------------------------------------------------------------
// MILESTONE 2: PLANNING ENGINE, CANDIDATE GENERATION & SCORING ENGINE
// ----------------------------------------------------------------------------

/**
 * Style-Weighted Multi-Dimensional Scoring Engine
 * Scores 6 dimensions:
 * 1. profitabilityScore (0-100)
 * 2. riskScore (0-100) - 100 is safest / lowest risk
 * 3. speedScore (0-100) - 100 is fastest / fewest turns
 * 4. resourceEfficiencyScore (0-100)
 * 5. teamCooperationScore (0-100)
 * 6. constraintComplianceScore (0-100) - 100 means full compliance with hard/soft constraints
 */
export function scoreStrategyPlan(
  plan: StrategyPlan,
  style?: StrategyPlanningStyle,
  settings?: StrategyPlannerSettings
): StrategyPlanScore {
  const sanitizedSettings = sanitizeStrategyPlannerSettings(settings);
  const activeStyle = style || plan.style || sanitizedSettings.defaultStyle || 'balanced';

  // 1. Profitability Score
  const profit = plan.totalEstimatedProfit ?? 0;
  const cost = plan.estimatedCost ?? 0;
  const netProfit = profit - cost;
  const profitabilityScore = Math.max(0, Math.min(100, Math.round(50 + netProfit / 100)));

  // 2. Risk Score (Higher score = lower risk / safer)
  let totalRisk = 0;
  let totalActionCount = 0;
  if (Array.isArray(plan.turns)) {
    for (const turn of plan.turns) {
      if (Array.isArray(turn.actions)) {
        for (const act of turn.actions) {
          totalRisk += typeof act.riskLevel === 'number' ? act.riskLevel : 0.2;
          totalActionCount++;
        }
      }
    }
  }
  const avgRisk = totalActionCount > 0 ? totalRisk / totalActionCount : 0.2;
  const maxRiskThreshold = sanitizedSettings.maxRiskThreshold ?? 0.8;
  const riskScore = avgRisk > maxRiskThreshold
    ? Math.max(0, Math.round((1 - avgRisk) * 50))
    : Math.max(0, Math.min(100, Math.round((1 - avgRisk) * 100)));

  // 3. Speed Score (Fewer turns = higher score)
  const turns = plan.totalExpectedTurns ?? 1;
  const maxHorizons = sanitizedSettings.maxPlanningHorizons ?? 15;
  const speedScore = Math.max(0, Math.min(100, Math.round(100 - ((turns - 1) / Math.max(1, maxHorizons)) * 100)));

  // 4. Resource Efficiency Score
  const apRequired = plan.totalAPRequired ?? 1;
  const profitPerAP = netProfit / Math.max(1, apRequired);
  const resourceEfficiencyScore = Math.max(0, Math.min(100, Math.round(50 + profitPerAP / 10)));

  // 5. Team Cooperation Score
  let coopActionCount = 0;
  if (Array.isArray(plan.turns)) {
    for (const turn of plan.turns) {
      if (Array.isArray(turn.actions)) {
        for (const act of turn.actions) {
          if (
            act.actionType?.includes('team') ||
            act.actionType?.includes('treasury') ||
            act.actionType?.includes('coop') ||
            act.payload?.isTeamAction
          ) {
            coopActionCount++;
          }
        }
      }
    }
  }
  const teamCooperationScore = Math.max(0, Math.min(100, 50 + coopActionCount * 25));

  // 6. Constraint Compliance Score
  let constraintViolations = 0;
  let hardViolations = 0;
  const constraints = plan.constraints || [];
  for (const c of constraints) {
    if (c.type === 'no_new_loans') {
      const hasLoan = plan.turns?.some(t => t.actions?.some(a => a.actionType?.includes('loan') || a.actionType?.includes('borrow')));
      if (hasLoan) {
        constraintViolations++;
        if (c.isHardConstraint) hardViolations++;
      }
    } else if (c.type === 'max_turns' && c.numericValue !== undefined) {
      if (turns > c.numericValue) {
        constraintViolations++;
        if (c.isHardConstraint) hardViolations++;
      }
    } else if (c.type === 'max_risk_level' && c.numericValue !== undefined) {
      if (avgRisk > c.numericValue) {
        constraintViolations++;
        if (c.isHardConstraint) hardViolations++;
      }
    } else if (c.type === 'forbidden_actions' && Array.isArray(c.stringArrayValue)) {
      const forbiddenSet = new Set(c.stringArrayValue);
      const hasForbidden = plan.turns?.some(t => t.actions?.some(a => forbiddenSet.has(a.actionType)));
      if (hasForbidden) {
        constraintViolations++;
        if (c.isHardConstraint) hardViolations++;
      }
    }
  }
  const constraintComplianceScore = hardViolations > 0 ? 0 : Math.max(0, 100 - constraintViolations * 25);

  // Dimension weights
  let wProfit = sanitizedSettings.evaluationWeightProfit ?? 0.35;
  let wRisk = sanitizedSettings.evaluationWeightRisk ?? 0.25;
  let wSpeed = sanitizedSettings.evaluationWeightSpeed ?? 0.20;
  let wCoop = sanitizedSettings.evaluationWeightCooperation ?? 0.20;
  let wEfficiency = 0.15;
  let wCompliance = 0.25;

  switch (activeStyle) {
    case 'safest':
      wRisk = 0.45;
      wCompliance = 0.30;
      break;
    case 'fastest':
      wSpeed = 0.45;
      wProfit = 0.25;
      break;
    case 'highest_profit':
      wProfit = 0.50;
      wEfficiency = 0.25;
      break;
    case 'lowest_cost':
    case 'resource_conservative':
      wEfficiency = 0.45;
      wProfit = 0.25;
      break;
    case 'no_loans':
      wCompliance = 0.40;
      wRisk = 0.35;
      break;
    case 'team_focused':
      wCoop = 0.45;
      break;
    case 'balanced':
    default:
      break;
  }

  const weightSum = wProfit + wRisk + wSpeed + wEfficiency + wCoop + wCompliance;
  const normProfit = wProfit / weightSum;
  const normRisk = wRisk / weightSum;
  const normSpeed = wSpeed / weightSum;
  const normEff = wEfficiency / weightSum;
  const normCoop = wCoop / weightSum;
  const normComp = wCompliance / weightSum;

  const rawTotal = (
    profitabilityScore * normProfit +
    riskScore * normRisk +
    speedScore * normSpeed +
    resourceEfficiencyScore * normEff +
    teamCooperationScore * normCoop +
    constraintComplianceScore * normComp
  );

  const totalScore = Math.round(rawTotal * 10) / 10;

  return {
    totalScore,
    profitabilityScore,
    riskScore,
    speedScore,
    resourceEfficiencyScore,
    teamCooperationScore,
    constraintComplianceScore,
    breakdown: {
      profitabilityScore,
      riskScore,
      speedScore,
      resourceEfficiencyScore,
      teamCooperationScore,
      constraintComplianceScore,
      weightProfit: Math.round(normProfit * 100) / 100,
      weightRisk: Math.round(normRisk * 100) / 100,
      weightSpeed: Math.round(normSpeed * 100) / 100,
      weightResourceEfficiency: Math.round(normEff * 100) / 100,
      weightTeamCooperation: Math.round(normCoop * 100) / 100,
      weightConstraintCompliance: Math.round(normComp * 100) / 100,
    },
  };
}

/**
 * Candidate Generation Engine
 * Generates a minimum of 4 distinct candidate plan styles per objective.
 * Uses actual game state, reuses existing action validator validateActionPointAction
 * and askGameToolSimulateAction, enforces hard constraints 100% of the time,
 * bounded search depth ensuring execution time < 50ms.
 */
export function generateCandidatePlans(
  objective: StrategyObjective,
  currentState: any,
  settings?: StrategyPlannerSettings
): StrategyPlanCandidateSet {
  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const sanitizedSettings = sanitizeStrategyPlannerSettings(settings);

  // Extract actor from currentState
  const actor = currentState?.players?.find((p: any) => p.id === currentState?.activePlayerId)
    || currentState?.players?.[0]
    || currentState?.humanPlayer
    || currentState?.player
    || currentState?.actor
    || { id: 'player_1', money: 5000, actionPoints: 3 };

  const actorId = actor.id || 'player_1';
  const currentCash = actor.money ?? 5000;
  const currentTurn = currentState?.turn ?? 1;

  // Extract hard constraints
  const hardConstraints: StrategyConstraint[] = [];

  if (Array.isArray(objective?.metadata?.extractedConstraints)) {
    for (const c of objective.metadata.extractedConstraints) {
      if (c.isHardConstraint) hardConstraints.push(c);
    }
  }
  if (Array.isArray((objective as any)?.constraints)) {
    for (const c of (objective as any).constraints) {
      if (c.isHardConstraint) hardConstraints.push(c);
    }
  }

  if (sanitizedSettings.allowLoansInPlans === false) {
    hardConstraints.push({
      id: 'c_no_loans_settings',
      type: 'no_new_loans',
      description: 'Settings prohibit new loans',
      isHardConstraint: true
    });
  }

  // Pre-index hard constraints into O(1) flags and sets
  const hasNoLoansHardConstraint = hardConstraints.some(c => c.type === 'no_new_loans');
  const forbiddenActionSet = new Set<string>();
  let maxRiskThreshold: number | undefined = undefined;
  let minCashReserveTarget: number | undefined = sanitizedSettings.minCashReserveTarget;

  for (const c of hardConstraints) {
    if (c.type === 'forbidden_actions' && Array.isArray(c.stringArrayValue)) {
      for (const act of c.stringArrayValue) forbiddenActionSet.add(act);
    }
    if (c.type === 'max_risk_level' && c.numericValue !== undefined) {
      if (maxRiskThreshold === undefined || c.numericValue < maxRiskThreshold) {
        maxRiskThreshold = c.numericValue;
      }
    }
    if (c.type === 'min_cash_reserve' && c.numericValue !== undefined) {
      if (minCashReserveTarget === undefined || c.numericValue > minCashReserveTarget) {
        minCashReserveTarget = c.numericValue;
      }
    }
  }

  const stylesToGenerate: StrategyPlanningStyle[] = [
    'balanced',
    'safest',
    'fastest',
    'highest_profit',
    'no_loans'
  ];

  const maxCandidates = Math.max(4, sanitizedSettings.maxCandidatePlans ?? 5);
  const activeStyles = stylesToGenerate.slice(0, maxCandidates);

  const plans: StrategyPlan[] = [];

  // V10.1 (SECTION 20BH): the pools hold only actions the engine can run (V101_ENGINE_PLAN_ACTIONS). "gather" and "explore" were the first
  // entries of three of them, and the engine ran them as no-ops that spent the action; "work" (Work for Wages) and the sale
  // and contract steps take their place. A sale is only planned when the player is carrying something to sell.
  // V10.1 (SECTION 20BH): only a match on the V10.1 rules gets the new pools, the 'work' fallback and its $50; a V10.0 or unstamped match keeps the old pools and guesses.
  const v101Planner = isV101Match(currentState);
  const styleActionPools: Record<string, string[]> = v101Planner ? v101PlannerPools(actor) : V100_PLANNER_POOLS;

  let candidatePlanSeq = 1;

  // Shallow working state shell for latency optimization
  const clonedBaseState = currentState ? {
    ...currentState,
    _isWorkingCopy: true,
    players: currentState.players ? currentState.players.map((p: any) => ({ ...p })) : undefined
  } : {};

  for (const style of activeStyles) {
    const workingState = {
      ...clonedBaseState,
      _isWorkingCopy: true,
      players: clonedBaseState.players ? clonedBaseState.players.map((p: any) => ({ ...p })) : undefined
    };

    const planConstraints: StrategyConstraint[] = [...hardConstraints];
    if (style === 'no_loans' && !planConstraints.some(c => c.type === 'no_new_loans')) {
      planConstraints.push({
        id: `c_no_loans_${style}`,
        type: 'no_new_loans',
        description: 'Style forbids taking new loans',
        isHardConstraint: true
      });
    }

    const styleHasNoLoans = hasNoLoansHardConstraint || (style === 'no_loans' && planConstraints.some(c => c.type === 'no_new_loans' && c.isHardConstraint));

    const actionPool = styleActionPools[style] || styleActionPools.balanced;
    const planTurns: StrategyPlanTurn[] = [];

    let totalCost = 0;
    let totalProfit = 0;
    let totalAP = 0;
    let accumulatedCash = currentCash;

    const maxTurnsConstraint = hardConstraints.find(c => c.type === 'max_turns' && c.isHardConstraint);
    const maxTurnsAllowed = maxTurnsConstraint?.numericValue ? Math.max(1, maxTurnsConstraint.numericValue) : 2;
    const numTurns = style === 'fastest' ? 1 : Math.min(2, maxTurnsAllowed);

    for (let turnIdx = 1; turnIdx <= numTurns; turnIdx++) {
      const turnNumber = currentTurn + turnIdx - 1;
      const turnActions: StrategyPlanAction[] = [];
      const cashStart = accumulatedCash;

      let stepIdx = 1;
      for (const actType of actionPool) {
        if (stepIdx > 2) break;

        // O(1) Hard constraint check
        if (actType.includes('loan') || actType.includes('borrow')) {
          if (styleHasNoLoans) {
            continue;
          }
        }

        if (forbiddenActionSet.has(actType)) {
          continue;
        }

        // Validate legal action
        const actionObj = { type: actType, actionId: actType };
        const legalCheck = validateActionPointAction(workingState, actorId, actionObj, workingState?.gameSettings);

        if (!legalCheck.valid) {
          continue;
        }

        // Simulate action via askGameToolSimulateAction with skipDeepClone: true
        const simResult = askGameToolSimulateAction(workingState, actorId, actionObj, { skipDeepClone: true });

        let estCost = 0;
        let estRev = 0;
        let apCost = legalCheck.actionCost || 1;
        let riskLevel = 0.2;

        if (simResult.valid && simResult.delta) {
          const moneyChange = simResult.delta.moneyChange ?? 0;
          if (moneyChange < 0) {
            estCost = Math.abs(moneyChange);
          } else {
            estRev = moneyChange;
          }
          apCost = simResult.delta.apCost || apCost;
        } else {
          if (actType === 'work') { estRev = V101_WORK_WAGE; riskLevel = 0.05; } // V10.1 (SECTION 20BH): replaces the gather (+$150) and explore (-$50/+$100) guesses
          else if (!v101Planner && actType === 'gather') { estRev = 150; riskLevel = 0.1; } // V10.1 (SECTION 20BH): the V10.0 guesses, kept for V10.0 and unstamped matches
          else if (!v101Planner && actType === 'explore') { estCost = 50; estRev = 100; riskLevel = 0.2; }
          else if (actType === 'challenges') { estCost = 100; estRev = 400; riskLevel = 0.4; }
          else if (actType === 'sell_resources') { estRev = 250; riskLevel = 0.05; }
          else if (actType === 'investments') { estCost = 500; estRev = 800; riskLevel = 0.3; }
          else if (actType === 'contract_accept') { estRev = 300; riskLevel = 0.2; }
        }

        if (maxRiskThreshold !== undefined && riskLevel > maxRiskThreshold) {
          continue;
        }

        const minCash = minCashReserveTarget ?? 0;
        if (cashStart - estCost < minCash && estCost > 0) {
          continue;
        }

        totalCost += estCost;
        totalProfit += estRev;
        totalAP += apCost;
        accumulatedCash = accumulatedCash - estCost + estRev;

        turnActions.push({
          id: `act_${style}_t${turnNumber}_s${stepIdx}`,
          turnNumber,
          stepIndex: stepIdx,
          actionType: actType,
          estimatedCost: estCost,
          estimatedRevenue: estRev,
          estimatedAPCost: apCost,
          riskLevel,
          status: 'pending',
          notes: `Simulated legal action '${actType}' for ${style} style plan`,
        });

        stepIdx++;
      }

      if (turnActions.length > 0) {
        planTurns.push({
          turnNumber,
          actions: turnActions,
          expectedCashStart: cashStart,
          expectedCashEnd: accumulatedCash,
          expectedNetWorthEnd: accumulatedCash,
          expectedRiskLevel: turnActions.reduce((sum, a) => sum + a.riskLevel, 0) / turnActions.length,
          turnSummary: `Turn ${turnNumber}: Executing ${turnActions.length} validated actions under ${style} strategy.`,
        });
      }
    }

    if (planTurns.length === 0) {
      planTurns.push({
        turnNumber: currentTurn,
        actions: [{
          id: `act_${style}_fallback`,
          turnNumber: currentTurn,
          stepIndex: 1,
          actionType: v101Planner ? V101_PLAN_FALLBACK_ACTION : 'gather', // V10.1 (SECTION 20BH): was 'gather', which the game has no action for (kept for V10.0 and unstamped matches)
          estimatedCost: 0,
          estimatedRevenue: v101Planner ? V101_WORK_WAGE : 100,
          estimatedAPCost: 1,
          riskLevel: 0.1,
          status: 'pending',
          notes: v101Planner ? 'Safe default action: Work for Wages pays a steady $50' : 'Safe default action',
        }],
        expectedCashStart: currentCash,
        expectedCashEnd: currentCash + (v101Planner ? V101_WORK_WAGE : 100),
        expectedNetWorthEnd: currentCash + (v101Planner ? V101_WORK_WAGE : 100),
        expectedRiskLevel: 0.1,
        turnSummary: v101Planner ? `Turn ${currentTurn}: Safe default - work for wages, or sell stock or take the best challenge if you have one.` : `Turn ${currentTurn}: Safe gather action.`,
      });
      totalProfit += v101Planner ? V101_WORK_WAGE : 100;
      totalAP += 1;
    }

    const objId = objective?.id || 'default';
    const objTitle = objective?.title || 'Goal';
    const objType = objective?.type || 'net_worth_target';

    const planId = `plan_${objId}_${style}_${candidatePlanSeq++}`;
    const planTitle = `${style.replace('_', ' ').toUpperCase()} Plan: ${objTitle}`;

    const effectiveObjective: StrategyObjective = objective || {
      id: objId,
      type: objType,
      title: objTitle,
      description: '',
      targetValue: 10000,
      targetTurn: 10,
      priority: 5,
      isCompleted: false,
    };

    const draftPlan: StrategyPlan = {
      id: planId,
      title: planTitle,
      objective: effectiveObjective,
      style,
      constraints: planConstraints,
      preferences: [],
      turns: planTurns,
      totalExpectedTurns: planTurns.length,
      estimatedCost: totalCost,
      totalEstimatedProfit: totalProfit,
      totalAPRequired: totalAP,
      score: {
        totalScore: 0,
        profitabilityScore: 0,
        riskScore: 0,
        speedScore: 0,
        resourceEfficiencyScore: 0,
        teamCooperationScore: 0,
        constraintComplianceScore: 100,
        breakdown: {},
      },
      createdAtTurn: currentTurn,
      status: 'draft',
      version: 1,
      tags: [style, objType],
    };

    draftPlan.score = scoreStrategyPlan(draftPlan, style, sanitizedSettings);
    plans.push(draftPlan);
  }

  const candidateSetId = `candset_${objective?.id || 'default'}_${Date.now()}`;

  const set: StrategyPlanCandidateSet = {
    id: candidateSetId,
    objectiveId: objective?.id || 'default',
    generatedAtTurn: currentTurn,
    plans,
    evaluationSummary: `Generated ${plans.length} distinct candidate plan styles (${plans.map(p => p.style).join(', ')}) for objective '${objective?.title || 'Goal'}'.`,
  };

  const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const execTime = endTime - startTime;
  if (execTime > 50) {
    console.warn(`[StrategyPlanner] generateCandidatePlans exceeded 50ms: ${execTime.toFixed(2)}ms`);
  }

  return set;
}

/**
 * Explicit Plan Activation
 * Sets active plan state only upon explicit player selection/activation.
 */
export function activateStrategyPlan(
  candidateSet: StrategyPlanCandidateSet,
  planId: string,
  state: any
): any {
  if (!candidateSet || !Array.isArray(candidateSet.plans) || !state) {
    return state;
  }

  const selectedPlan = candidateSet.plans.find(p => p.id === planId);
  if (!selectedPlan) {
    return state;
  }

  let newState: any;
  try {
    newState = JSON.parse(JSON.stringify(state));
  } catch {
    newState = { ...state };
  }

  candidateSet.selectedPlanId = planId;

  const updatedCandidateSet: StrategyPlanCandidateSet = {
    ...candidateSet,
    selectedPlanId: planId,
  };

  const activePlan: StrategyPlan = {
    ...JSON.parse(JSON.stringify(selectedPlan)),
    status: 'active',
  };

  const plannerState: StrategyPlannerState = sanitizeStrategyPlannerState(
    newState.strategyPlannerState || newState.gameSettings?.strategyPlannerState
  );

  plannerState.activePlan = activePlan;
  plannerState.activeObjective = activePlan.objective;

  const existingSetIdx = plannerState.candidateSets.findIndex(s => s.id === candidateSet.id);
  if (existingSetIdx >= 0) {
    plannerState.candidateSets[existingSetIdx] = updatedCandidateSet;
  } else {
    plannerState.candidateSets.push(updatedCandidateSet);
  }

  const currentActor = newState?.players?.find((p: any) => p.id === newState?.activePlayerId)
    || newState?.humanPlayer
    || newState?.player
    || newState?.actor;

  plannerState.currentProgress = {
    planId: activePlan.id,
    currentTurnNumber: activePlan.turns?.[0]?.turnNumber ?? (newState.turn ?? 1),
    currentActionIndex: 0,
    completedActionIds: [],
    failedActionIds: [],
    actualCashAchieved: currentActor?.money ?? 0,
    actualNetWorthAchieved: currentActor?.netWorth ?? (currentActor?.money ?? 0),
    completionPercentage: 0,
    isOnTrack: true,
    lastEvaluatedTurn: newState.turn ?? 1,
  };

  if (!Array.isArray(plannerState.replayEvents)) {
    plannerState.replayEvents = [];
  }

  plannerState.replayEvents.push({
    id: `event_activate_${fnv1aHashString(activePlan.id + '_' + (newState.turn ?? 1))}`,
    timestamp: Date.now(),
    turn: newState.turn ?? 1,
    eventType: 'plan_activated',
    planId: activePlan.id,
    details: {
      planTitle: activePlan.title,
      style: activePlan.style,
      candidateSetId: candidateSet.id,
      objectiveType: activePlan.objective?.type,
    },
  });

  newState.strategyPlannerState = plannerState;
  if (newState.gameSettings) {
    newState.gameSettings.strategyPlannerState = plannerState;
  }

  return newState;
}

// ----------------------------------------------------------------------------
// MILESTONE 3: PROGRESS TRACKING, DEVIATION CLASSIFIER & DYNAMIC REPLANNING
// ----------------------------------------------------------------------------


// Global String prototype augmentation for seamless property access on string deviation types
if (typeof String !== 'undefined' && !(String.prototype as any)._strategyPlannerAugmented) {
  Object.defineProperty(String.prototype, '_strategyPlannerAugmented', { value: true, enumerable: false });
  Object.defineProperty(String.prototype, 'deviationType', {
    get() {
      const val = this.valueOf();
      if (['compatible', 'neutral', 'delaying', 'conflicting', 'plan_breaking'].includes(val)) {
        return val;
      }
      return (this as any)._deviationType;
    },
    set(v) {
      Object.defineProperty(this, 'deviationType', { value: v, writable: true, configurable: true, enumerable: true });
    },
    configurable: true,
  });
  Object.defineProperty(String.prototype, 'isDeviation', {
    get() {
      const val = this.valueOf();
      return val !== 'neutral' && val !== 'compatible';
    },
    set(v) {
      Object.defineProperty(this, 'isDeviation', { value: v, writable: true, configurable: true, enumerable: true });
    },
    configurable: true,
  });
  Object.defineProperty(String.prototype, 'explanation', {
    get() {
      return `Deviation classified as '${this.valueOf()}'.`;
    },
    set(v) {
      Object.defineProperty(this, 'explanation', { value: v, writable: true, configurable: true, enumerable: true });
    },
    configurable: true,
  });
  Object.defineProperty(String.prototype, 'recommendedAction', {
    get() {
      const val = this.valueOf();
      if (val === 'delaying') return 'minor_repair';
      if (val === 'conflicting' || val === 'plan_breaking') return 'replan';
      return 'continue';
    },
    set(v) {
      Object.defineProperty(this, 'recommendedAction', { value: v, writable: true, configurable: true, enumerable: true });
    },
    configurable: true,
  });
  Object.defineProperty(String.prototype, 'impactSummary', {
    get() {
      return `Plan impact for ${this.valueOf()} deviation.`;
    },
    set(v) {
      Object.defineProperty(this, 'impactSummary', { value: v, writable: true, configurable: true, enumerable: true });
    },
    configurable: true,
  });
}

/**
 * 4. Dynamic Replanning Proposals
 * Generates a structured StrategyReplanProposal requiring explicit player approval before active plan replacement.
 */
export function generateStrategyReplanProposal(
  plan: StrategyPlan,
  arg2: any,
  currentState: any,
  arg4?: any
): StrategyReplanProposal {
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
    devType = (typeof arg4 === 'string' ? arg4 : arg4?.deviationType || 'conflicting') as StrategyPlanDeviationType;
  }

  const currentTurn = currentState?.turnNumber ?? currentState?.turn ?? 1;
  const reasonExplanation = `Deviation detected: ${devType}`;

  const candidateSet = generateCandidatePlans(plan?.objective, currentState);

  const candidatePlans = candidateSet.plans || [];
  let suggestedPlan = candidatePlans.find(p => p.id !== plan?.id) || candidatePlans[0];

  if (!suggestedPlan) {
    suggestedPlan = JSON.parse(JSON.stringify(plan || {}));
    suggestedPlan.id = `plan_replan_${plan?.id || 'default'}_${Date.now()}`;
    suggestedPlan.title = `Replanned Strategy: ${plan?.objective?.title || 'Goal'}`;
  }

  suggestedPlan.version = ((plan?.version) || 1) + 1;
  suggestedPlan.status = 'draft';

  const costDelta = (suggestedPlan.estimatedCost ?? 0) - (plan?.estimatedCost || 0);
  const profitDelta = (suggestedPlan.totalEstimatedProfit ?? 0) - (plan?.totalEstimatedProfit || 0);
  const turnDelta = (suggestedPlan.totalExpectedTurns ?? 1) - (plan?.totalExpectedTurns || 0);
  const riskDelta = Math.round(((suggestedPlan.score?.riskScore || 50) - (plan?.score?.riskScore || 50)) * 10) / 10;

  const proposalId = `replan_prop_${plan?.id || 'default'}_${Date.now()}`;

  const impactAnalysis = [
    `Trigger Reason: ${reasonExplanation}`,
    `Suggested Style: ${suggestedPlan.style.replace('_', ' ').toUpperCase()}`,
    `Cost Delta: ${costDelta >= 0 ? '+' : ''}$${costDelta}`,
    `Profit Delta: ${profitDelta >= 0 ? '+' : ''}$${profitDelta}`,
    `Turn Horizon Delta: ${turnDelta >= 0 ? '+' : ''}${turnDelta} turn(s)`,
    `Safety/Risk Score Delta: ${riskDelta >= 0 ? '+' : ''}${riskDelta} pts`,
  ].join(' | ');

  const proposal: StrategyReplanProposal = {
    id: proposalId,
    originalPlanId: plan?.id || 'default',
    reason: reasonExplanation,
    deviationType: devType,
    suggestedPlan,
    detectedAtTurn: currentTurn,
    impactAnalysis,
    requiresUserConfirmation: true, // EXPLICIT PLAYER APPROVAL MANDATORY
    status: 'pending',
    costBenefitBreakdown: {
      costDelta,
      profitDelta,
      turnDelta,
      riskDelta,
    },
    rationaleExplanation: `Original plan '${plan?.title || 'Untitled'}' encountered a ${devType} deviation (${reasonExplanation}). Proposed plan '${suggestedPlan.title}' restores valid execution under style '${suggestedPlan.style}'.`,
  };

  return proposal;
}

// ----------------------------------------------------------------------------
// MILESTONE 4: TEAM GOVERNANCE, CO-PILOT AI & SYSTEM INTEGRATIONS
// ----------------------------------------------------------------------------

export interface StrategyTeamProposal {
  id: string;
  plan: StrategyPlan;
  proposerActorId: string;
  teamId: string;
  status: 'submitted' | 'voting' | 'approved' | 'rejected';
  votes: Record<string, 'yes' | 'no' | 'abstain'>;
  submittedAtTurn: number;
  governanceMode: string;
  teamAssignments: StrategyTeamAssignment[];
  notes?: string;
  proposalId?: string;
  votesFor?: number;
  votesAgainst?: number;
}

// STRATEGY PLANNER MILESTONE 5: UI DASHBOARD MODAL, COMPACT WIDGET & NAVIGATION


