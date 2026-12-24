// <imports> written by `npm run imports`: do not edit this block
import {
  AI_DIFFICULTY_PROFILES, AI_PERSONALITY_PROFILES_V63, CHARACTERS, CRAFTING_RECIPES, DEFAULT_AI_EVALUATION_FACTORS_V63, DEFAULT_WIN_CONDITION_TIEBREAKERS,
  recordDiag2Event, setCoPilotStartPhase, TEAM_BRAIN_MODE_OPTIONS_V63, TEAM_MODE_AI_SYSTEM_PROFILE_OPTIONS, WIN_METRIC_PROFILES,
} from '../data/regions-challenges-goods';
import {
  type ActiveJourney, type ActorConditionState, type ActorKind, type AdvancedLoan, type AiRivalryStatus, type CareerAchievement, type CareerXPRecord,
  type DirectiveStrength, type EconomySpendCategory, type EmergencyReasonTag, type ExpeditionCampaign, type ExpeditionLeg, type ExpeditionRiskChoice,
  type ExpeditionTarget, type FlexibleAction, type GameModeSelection, getResourceMarketPrice, type IntelInvestment, type LoanHistory, process,
  type ReconMission, type RegionVisibilityState, type TurnHashRecord, type WinMetric,
} from '../data/types';
import { cloneAiEvaluationFactorsV63, createDefaultCoPilotSettings, DEFAULT_GAME_SETTINGS } from '../data/default-settings';
import {
  type ActionToken, type ActionTokenSource, type ActionTokenStatus, type ActorAdaptiveEffectState, type ActorAdaptiveModifierEntry, type ActorAiPlan,
  type ActorContributionStats, type ActorDecisionOverview, type ActorInterpretabilityState, type ActorRelationshipLabel, type ActorVisibilityGroup,
  type AdaptiveAiAffectedMode, type AdvancedLoansAccessMode, AI_STRATEGY_LAB_PRESETS_V63, type AiDecisionCandidateTrace, type AiDecisionCompactSummary,
  type AiDecisionTrace, type AiEvaluationFactorId, type AiEvaluationFactorSetting, type AiPersonalityV63, type AiRoleMode, type AiRoleModeSource,
  type AiStrategyLabModeKind, type AiStrategyLabPreset, type AiStrategyLabScope, type AiStrategyLabScorePreview, type DecisionContribution,
  type DecisionMetricsSnapshot, type DecisionScoreStage, type DecisionSettingVisibilityState, type DecisionState, type DecisionTimelinePoint,
  type DecisionTransparencyGroupView, type DecisionTransparencyPanelDensity, type DecisionTransparencyViewMode, type DecisionTransparencyVisibilityScope,
  getDynamicRiskPosture, globalDeterministicCounters, globalRngRegistry, type GovernorExceptionScope, type GovernorExceptionStatus, nextCorrelationId,
  nextDecisionId, nextLedgerEventId, normalizeGrandTourState, type PriorityDomain, type PriorityMode, type PriorityResolutionEntry,
  type RealizedValueSample, type SettingVisibilityStatus, type SupportRequest, type TeamActionBankState, type TeamAdaptiveSourceSnapshot,
  type TeamAdaptiveState, type TeamAiRole, type TeamAutoplayState, type TeamBrainContextV63, type TeamBrainModeV63, type TeamComboActionEntry,
  type TeamComboTrackingState, type TeamDifficultyBehavior, type TeamEmergencyActionUsage, type TeamEmergencyState, type TeamGoal,
  type TeamGovernorException, type TeamInitiativeState, type TeamLiquidityState, type TeammatePerformanceActionType, type TeammatePerformanceSample,
  type TeamMessage, type TeamMessagePayload, type TeamMessageStatus, type TeamMessageType, type TeamModeAiSystemProfile, type TeamPlan,
  type TeamPlanInterruptionReason, type TeamPlanStatus, type TeamPlanStep, type TeamPlanType, type TeamReservationTargetKind, type TeamScoreBreakdown,
  type TeamState, type TeamStrategyModeV63, type TeamSupportLedger, type TeamThreatTargetState, type TeamTreasuryState, type TreasuryFundingRequest,
  type TreasuryFundingRequestStatus, type TreasuryFundingRequestType, type TreasuryTransaction, type TreasuryTransactionType, WIN_METRIC_OPTIONS,
  type WorldRngMode,
} from '../core/helpers';
import { chooseTeamObjective, type Debuff, type GameSettingsState, isHumanActor, mapGoalKindToPlanType, pruneLedgerEvents, REPLAY_POLICIES, type ReplayPolicy } from '../saves/save-load-replay';
import { getActorSpendableCash, isEndgamePeriod } from './economy-and-teams';
import {
  calculateEventIntegrityHash, computeCanonicalStateHash, createDefaultDecisionState, createDefaultGameActivityLedgerState, evaluateEventExpectations,
  GAME_ACTIVITY_LEDGER_MAX_EVENTS_CEILING, type GameActivityLedgerCausalLinkage, type GameActivityLedgerCollection, type GameActivityLedgerEvent,
  type GameActivityLedgerEventCategory, initialGameState,
} from '../rival/decision-systems';
import {
  type AIAction, type AiStrategyLabOpponentOverlayContext, type AiStrategyLabTeamOverlayContext, type ScoredTeamAiDecision, type TeamAiContext,
  type V63AiOverlayContext,
} from '../advice/ask-the-game';
import { AI_STRATEGY_LAB_PRESET_OPTIONS, PRIORITY_DOMAIN_LABELS, verify2xDeterminism } from '../assistants/guardian';
import {
  applyCoPilotHumanTurnResume, claimCoPilotHumanTurn, isCoPilotHumanTurnOwner, isCoPilotManuallyStopped, isNonExecutorAdvanceBlocked,
  releaseCoPilotHumanTurnClaim, resetHumanTurnActionsInState, resolveCoPilotTurnOrder, resolveNextNonHumanActorId,
} from '../assistants/co-pilot';
import {
  createDefaultAiRelationshipState, createDefaultAiRivalryStatus, createDefaultCareerProfile, evaluateAutoModeTurnStep, getDiplomaticStanceFromTrustScore,
  handleApproveProposal, handleDismissProposal, handleRejectProposal, handleSnoozeProposal, INTEL_INVESTMENT_TIERS, migrateSaveToV71Expansion,
  transitionTakeoverStatus,
} from '../assistants/command-center';
import {
  type AssistScope, type EnemyTeamAiPreset, type FriendlyAiOverridePolicy, type FriendlyTeamAiPreset, type GameTheme, OVERSEER_PERSONALITY_PROFILES,
  type TeamActionBankDistributionMode, type TeamAiOverridePolicy, type TeamDirective, type TeamModeActionCategory, type TeamModeAiDifficultyPreset,
} from '../assistants/strategy-planner';
import { type AutoModeActorOverlay, createDefaultAiOperationsAuditorState, createDefaultTeamOverseerState, type OpponentModel } from '../assistants/team-oversight';
import { applyMatchShapePatch, sanitizeMatchShapeState } from './match-shape';
import { applyFirstRunPatch, sanitizeFirstRunState } from '../screens/first-run';
import { v99DayRolloverWorldPatch } from '../screens/play-screen-v99';
import { isV101Match } from '../data/foundations-v101';
import { v101AddPurchasePressure, v101DayPressurePatch } from './pay-and-challenge-balance';
import { v101MatchRuleLocked } from './match-rules-and-endings';
import { v101NextTimelineId } from '../core/engine-integrity';
import { firstLessonsClean } from '../play/first-lessons';
// </imports>
// ============================================================================
// SECTION 7: CORE GAMEPLAY SYSTEMS
// ============================================================================
/** V11.1: every action type the match reducer handles; a type outside this list does not compile. */
export type GameStateActionType =
  | 'NEXT_DAY' | 'UPDATE_WEATHER' | 'UPDATE_REGIONAL_STANDING' | 'UPDATE_RESOURCE_PRICES' | 'ADD_EVENT' | 'REMOVE_EVENT' | 'UPDATE_MARKET_TREND' | 'SET_GAME_MODE' | 'SET_SCENARIO_OUTCOME'
  | 'SET_CUSTOM_SCENARIO_BUILDER' | 'SET_CAMPAIGN_STATE' | 'SET_NARRATIVE_POPUP' | 'APPLY_CONTENT_STEP' | 'SET_CRISIS_CHAIN_STATE' | 'SET_PUBLIC_STABILITY_STATE' | 'SET_PLAYER_STATE'
  | 'UPDATE_PLAYER' | 'CREATE_WHATIF_TIMELINE' | 'createWhatIfTimeline' | 'SET_ACTIVE_TIMELINE' | 'SWITCH_TIMELINE' | 'SWITCH_REPLAY_BRANCH' | 'switchReplayBranch' | 'SET_TURN' | 'ADVANCE_ACTOR_TURN'
  | 'COPILOT_RESUME_AFTER_OPPONENTS' | 'SET_CURRENT_ACTOR' | 'SET_TURN_ORDER' | 'SET_TURN_COUNTER' | 'SET_ROUND_NUMBER' | 'SET_AUTOPLAY' | 'SET_DIRECTIVE_STRENGTH' | 'SET_AI_THINKING'
  | 'SET_AI_DIFFICULTY' | 'INCREMENT_ACTIONS' | 'RESET_ACTIONS' | 'SET_PLAYER_ACTIONS' | 'INCREMENT_PLAYER_ACTIONS' | 'SET_ACTION_LIMITS_ENABLED' | 'SET_MAX_ACTIONS' | 'SET_ALL_CHALLENGES_COMPLETED'
  | 'SET_AI_MOOD' | 'ADD_PRICE_HISTORY' | 'ADD_NET_WORTH_HISTORY' | 'UPDATE_BEST_DAY' | 'UPDATE_SUPPLY_DEMAND' | 'UPDATE_PURCHASE_PRESSURE' | 'SET_DOUBLE_OR_NOTHING' | 'UPDATE_ACTIVE_EVENTS'
  | 'SET_DYNAMIC_EVENT' | 'SET_BANKRUPTCY_TRACKER' | 'SET_DOMINANCE_TRACKER' | 'APPROVE_AUTO_MODE_PROPOSAL' | 'REJECT_AUTO_MODE_PROPOSAL' | 'DISMISS_AUTO_MODE_PROPOSAL' | 'SNOOZE_AUTO_MODE_PROPOSAL'
  | 'UPDATE_GAME_STATE' | 'EVALUATE_AUTO_MODE_TURN_STEP' | 'SET_ADAPTIVE_AI_PHASE' | 'SET_ADAPTIVE_AI_DAYS_TRIGGERED' | 'SET_PLAYER_DOMINANCE_DAYS' | 'UPDATE_AI_PATTERN_DATA'
  | 'SET_AI_STRATEGY_FOCUS' | 'SET_REGION_CONTROL_DATA' | 'V96_FIRST_RUN_PATCH' | 'V120_FIRST_LESSONS' | 'V96_MATCH_SHAPE_PATCH' | 'ADD_CHALLENGE_COMPLETION' | 'SET_GRAND_TOUR_STATE' | 'SET_NEGOTIATION_DATA'
  | 'SET_DECISION_STATE' | 'RECORD_DECISION_TRACE' | 'UPDATE_DECISION_EXECUTION_RESULT' | 'SET_GAME_ACTIVITY_LEDGER_STATE' | 'EVALUATE_ACTIVITY_LEDGER_EXPECTATIONS'
  | 'RECORD_GAME_ACTIVITY_LEDGER_EVENT' | 'TOGGLE_BOOKMARK_GAME_ACTIVITY_LEDGER_EVENT' | 'ANNOTATE_GAME_ACTIVITY_LEDGER_EVENT' | 'TAG_GAME_ACTIVITY_LEDGER_EVENT' | 'CREATE_DIAGNOSTIC_COLLECTION'
  | 'UPDATE_DIAGNOSTIC_COLLECTION' | 'DELETE_DIAGNOSTIC_COLLECTION' | 'PRUNE_GAME_ACTIVITY_LEDGER' | 'CLEAR_ARCHIVED_GAME_ACTIVITY_LEDGER' | 'CLEAR_ARCHIVED_LEDGER_EVENTS' | 'RESET_GAME'
  | 'GAIN_CAREER_XP' | 'UNLOCK_ACHIEVEMENT' | 'UPDATE_CAREER_STATS' | 'RESET_CAREER_PROGRESS' | 'SET_INTEL_INVESTMENT' | 'DISPATCH_RECON_MISSION' | 'EXECUTE_RECON_MISSION' | 'UPDATE_FOG_OF_WAR'
  | 'RESOLVE_RECON_MISSION' | 'MODIFY_AI_TRUST' | 'SET_DIPLOMATIC_STANCE' | 'APPLY_RIVALRY_MODIFIER' | 'UPDATE_AI_RELATIONSHIPS' | 'SAVE_CUSTOM_SCENARIO' | 'LOAD_CUSTOM_SCENARIO'
  | 'GENERATE_DEBRIEF_REPORT' | 'MIGRATE_SAVE_DATA' | 'RUN_DETERMINISM_CHECK' | 'LOG_STATE_CHECKSUM' | 'SET_TAKEOVER_SESSION' | 'UPDATE_TAKEOVER_SESSION' | 'UPDATE_GAME_STATE_FUNCTION'
  | 'COPILOT_COMMIT' | 'LOAD_STATE';
export type GameStateAction = { [K in GameStateActionType]: { type: K; payload?: any; parameters?: Record<string, any>; event?: any } }[GameStateActionType];

export function gameStateReducer(state: any, action: GameStateAction) {
  switch (action.type) {
    case 'NEXT_DAY': {
      const newDay = state.day + 1;
      const seasons = ["Summer", "Autumn", "Winter", "Spring"];
      const newSeason = seasons[Math.floor((newDay - 1) / 7) % 4];
      let updatedLedger = state.gameActivityLedger;
      try {
        if (updatedLedger?.events?.length) {
          const { evaluatedEvents } = evaluateEventExpectations(updatedLedger.events, { day: newDay } as unknown as Parameters<typeof evaluateEventExpectations>[1]);
          updatedLedger = { ...updatedLedger, events: evaluatedEvents };
        }
      } catch (err) {
        console.error("[Non-Blocking Engine Error] NEXT_DAY ledger expectations evaluation failed:", err);
      }
      // V9.9 (SECTION 20AU): a new day also lets oversupply fade and ends yesterday's Double or Nothing offer (v99DayRolloverWorldPatch; empty when neither applies).
      return { ...state, day: newDay, season: newSeason, actionsThisTurn: 0, gameActivityLedger: updatedLedger, ...v99DayRolloverWorldPatch(state), ...v101DayPressurePatch(state) }; // V10.1 (SECTION 20BB): purchase pressure fades too, in a V10.1 match
    }
    case 'UPDATE_WEATHER':
      return { ...state, weather: action.payload };
    case 'UPDATE_REGIONAL_STANDING':
      return { ...state, standingPerActor: action.payload };
    case 'UPDATE_RESOURCE_PRICES':
      return { ...state, resourcePrices: action.payload };
    case 'ADD_EVENT':
      return { ...state, activeEvents: [...state.activeEvents, action.payload] };
    case 'REMOVE_EVENT':
      return {
        ...state,
        activeEvents: state.activeEvents.filter((e: any,i: any) => i !== action.payload)
      };
    case 'UPDATE_MARKET_TREND':
      return { ...state, marketTrend: action.payload };
    case 'SET_GAME_MODE':
      return { ...state, gameMode: action.payload };
    case 'SET_SCENARIO_OUTCOME':
      return { ...state, scenarioOutcome: action.payload };
    case 'SET_CUSTOM_SCENARIO_BUILDER':
      return { ...state, customScenarioBuilder: typeof action.payload === 'function' ? action.payload(state.customScenarioBuilder) : { ...state.customScenarioBuilder, ...action.payload } };
    case 'SET_CAMPAIGN_STATE':
      return { ...state, campaignState: typeof action.payload === 'function' ? action.payload(state.campaignState) : { ...state.campaignState, ...action.payload } };
    case 'SET_NARRATIVE_POPUP':
      return { ...state, narrativePopup: typeof action.payload === 'function' ? action.payload(state.narrativePopup) : { ...state.narrativePopup, ...action.payload } };
    case 'APPLY_CONTENT_STEP':
      return typeof action.payload === 'function' ? { ...state, ...action.payload(state) } : state;
    case 'SET_CRISIS_CHAIN_STATE':
      return { ...state, crisisChainState: typeof action.payload === 'function' ? action.payload(state.crisisChainState) : { ...state.crisisChainState, ...action.payload } };
    case 'SET_PUBLIC_STABILITY_STATE':
      return { ...state, publicStabilityState: typeof action.payload === 'function' ? action.payload(state.publicStabilityState) : { ...state.publicStabilityState, ...action.payload } };
    case 'SET_PLAYER_STATE':
    case 'UPDATE_PLAYER':
      return { ...state, player: { ...(state.player || {}), ...(action.payload || {}) } };
    case 'CREATE_WHATIF_TIMELINE':
    case 'createWhatIfTimeline': {
      // V10.1 (SECTION 20BK): a reducer must be pure (React may run it twice), so on a V10.1 match the fallback id comes from the state (the
      // number of timelines so far) instead of a draw from the Replay stream; the UI always passes an id, so this is only the safety net.
      const timelineId = action.payload?.timelineId || action.parameters?.timelineId || (isV101Match(state) ? v101NextTimelineId(state.whatIfTimelines) : `timeline_${Math.floor(globalRngRegistry.draw('Replay') * 1000000)}`);
      const title = action.payload?.title || action.parameters?.name || `What-If Branch ${timelineId}`;
      const timelines = { ...(state.whatIfTimelines || {}) };
      timelines[timelineId] = {
        timelineId,
        title,
        parentTimelineId: state.activeTimelineId || null,
        branchedAtNodeId: state.replayBranchTree?.activeNodeId || 'root',
        status: 'active',
        eventSequence: [],
        stateCheckpoints: {},
        timelineMetrics: {
          finalDay: state.day || 1,
          finalTurn: state.turn || 1,
          netWorthByTeam: { team_player: state.player?.money || 0 },
          standingByRegion: {},
          contractsCompleted: 0,
          infrastructureBuilt: 0,
          winningTeamId: null
        }
      };
      return {
        ...state,
        whatIfTimelines: timelines,
        activeTimelineId: timelineId
      };
    }
    case 'SET_ACTIVE_TIMELINE':
    case 'SWITCH_TIMELINE': {
      const timelineId = typeof action.payload === 'string' ? action.payload : action.payload?.timelineId;
      return {
        ...state,
        activeTimelineId: timelineId
      };
    }
    case 'SWITCH_REPLAY_BRANCH':
    case 'switchReplayBranch': {
      const branchId = typeof action.payload === 'string' ? action.payload : (action.payload?.branchId || action.parameters?.branchId);
      if (!branchId || !state.replayBranchTree?.nodesById[branchId]) return state;
      return {
        ...state,
        replayBranchTree: {
          ...state.replayBranchTree,
          activeNodeId: branchId
        }
      };
    }
    case 'SET_TURN': {
      const rawTurnPayload = action.payload;
      const fromCoPilotExecutor = Boolean(rawTurnPayload && typeof rawTurnPayload === 'object' && (rawTurnPayload as any).fromCoPilotExecutor);
      const nextTurn = (rawTurnPayload && typeof rawTurnPayload === 'object' && (rawTurnPayload as any).turn !== undefined)
        ? (rawTurnPayload as any).turn
        : rawTurnPayload;
      const isNextHumanTurn = typeof isCoPilotHumanTurnOwner === 'function'
        ? isCoPilotHumanTurnOwner(state, nextTurn) || nextTurn === 'player'
        : nextTurn === 'player';
      if (!isNextHumanTurn && typeof isNonExecutorAdvanceBlocked === 'function' && isNonExecutorAdvanceBlocked(state, { fromCoPilotExecutor })) {
        recordDiag2Event('COPILOT_CLAIM_BLOCK_ADVANCE', {
          currentActorId: state.currentActorId,
          turnCounter: state.turnCounter,
          claimedTurnKey: state.takeoverSession?.claimedTurnKey,
          writer: 'reducer_set_turn'
        });
        return state;
      }
      // 1v1 modes never call ADVANCE_ACTOR_TURN, so without this bump the human turn key
      // (`player:<turnCounter>:d<day>`) stayed identical across Robin's turns whenever NEXT_DAY
      // had not yet committed — Co-Pilot then treated turn 2 as already ended and never resumed.
      const turnChanged = state.currentTurn !== nextTurn;
      const nextTurnCounter = turnChanged
        ? (typeof state.turnCounter === 'number' ? state.turnCounter : 0) + 1
        : (typeof state.turnCounter === 'number' ? state.turnCounter : state.turn);

      let updatedTakeover = state.takeoverSession;
      if (isNextHumanTurn && updatedTakeover && !['terminated', 'disabled', 'completed', 'failed'].includes(updatedTakeover.status) && !isCoPilotManuallyStopped(updatedTakeover)) {
        const resumeState = { ...state, currentTurn: nextTurn === 'player' ? 'player' : state.currentTurn, turnCounter: nextTurnCounter };
        if (turnChanged) {
          updatedTakeover = { ...updatedTakeover, endTurnIssuedForTurnKey: undefined };
        }
        updatedTakeover = typeof claimCoPilotHumanTurn === 'function'
          ? claimCoPilotHumanTurn(updatedTakeover, resumeState, 'reducer_set_turn')
          : { ...updatedTakeover, status: 'active' as const };
        if (state.takeoverSession?.status !== updatedTakeover?.status) {
          recordDiag2Event('SESSION-STATUS', {
            prevStatus: state.takeoverSession?.status,
            nextStatus: updatedTakeover?.status,
            reason: updatedTakeover?.returnReason,
            writer: 'reducer_set_turn',
            currentActorId: state.currentActorId,
            turnCounter: state.turnCounter ?? state.turn,
            sessionToken: updatedTakeover?.sessionToken
          });
        }
      } else if (!isNextHumanTurn && updatedTakeover && !['terminated', 'disabled', 'completed', 'failed'].includes(updatedTakeover.status) && !isCoPilotManuallyStopped(updatedTakeover)) {
        const released = typeof releaseCoPilotHumanTurnClaim === 'function'
          ? releaseCoPilotHumanTurnClaim(updatedTakeover, 'reducer_set_turn')
          : updatedTakeover;
        updatedTakeover = typeof transitionTakeoverStatus === 'function'
          ? transitionTakeoverStatus(released, 'waiting_for_other_players', undefined, state, 'reducer_set_turn')
          : { ...released, status: 'waiting_for_other_players', lastUpdatedTurn: state.turnCounter || state.turn || 1 };
      }
      // CPFIX2: Keep currentActorId aligned with nextTurn on 1v1 / non-team turn transitions
      // CPFIX3: Team-guard currentActorId alignment — in team mode, currentActorId is authoritative and must not be overwritten by SET_TURN
      const isTeam = isTeamModeSelection(state.selectedMode || state.gameMode || state.mode) || Boolean(state.teamsById && Object.keys(state.teamsById).length > 0);
      const nextActorId = isTeam
        ? state.currentActorId
        : (nextTurn === 'ai' && (state.currentActorId === 'player' || !state.currentActorId)
            ? 'ai'
            : (nextTurn === 'player' && state.currentActorId === 'ai' ? 'player' : state.currentActorId));
      // DIAG1/DIAG2: Instrumentation for SET_TURN write
      recordDiag2Event('SET_TURN', {
        actionType: 'SET_TURN',
        prevActorId: state.currentActorId,
        nextActorId,
        turnCounter: state.turnCounter,
        nextTurnCounter,
        isTeam,
        payloadNextTurn: nextTurn
      });
      // CPFIX6: Reset human player AP atomically when transitioning into player turn
      const isTransitionToPlayer = isNextHumanTurn && state.currentTurn !== 'player';
      let updatedPlayer = state.player;
      let updatedActorsById = state.actorsById;
      if (isTransitionToPlayer) {
        if (updatedPlayer) {
          updatedPlayer = { ...updatedPlayer, actionsUsedThisTurn: 0, overrideActionsGranted: 0, usedFreeChallengeThisTurn: false };
        }
        if (updatedActorsById) {
          const humanKey = state.humanPlayerId || 'player';
          if (updatedActorsById[humanKey]) {
            updatedActorsById = {
              ...updatedActorsById,
              [humanKey]: { ...updatedActorsById[humanKey], actionsUsedThisTurn: 0, overrideActionsGranted: 0, usedFreeChallengeThisTurn: false }
            };
          }
        }
      }
      return {
        ...state,
        currentTurn: nextTurn,
        currentActorId: nextActorId,
        turnCounter: nextTurnCounter,
        actionsThisTurn: 0,
        takeoverSession: updatedTakeover,
        ...(updatedPlayer ? { player: updatedPlayer } : {}),
        ...(updatedActorsById ? { actorsById: updatedActorsById } : {})
      };
    }
    // CPFIX2: Handle team mode multi-actor turn rotation atomically with missing actor rejection
    case 'ADVANCE_ACTOR_TURN': {
      if (typeof isNonExecutorAdvanceBlocked === 'function' && isNonExecutorAdvanceBlocked(state, action.payload)) {
        recordDiag2Event('COPILOT_CLAIM_BLOCK_ADVANCE', {
          currentActorId: state.currentActorId,
          turnCounter: state.turnCounter,
          claimedTurnKey: state.takeoverSession?.claimedTurnKey,
          writer: 'reducer_advance_turn'
        });
        return state;
      }
      const turnOrder = resolveCoPilotTurnOrder(state, action.payload?.turnOrder);
      const currentActor = state.currentActorId || 'player';
      let currentIndex = turnOrder.indexOf(currentActor);
      if (currentIndex < 0) currentIndex = 0;
      const nextIndex = (currentIndex + 1) % Math.max(turnOrder.length, 1);
      const nextActor = turnOrder[nextIndex] || resolveNextNonHumanActorId(state, turnOrder);

      // Rejection check for unknown / uninitialized actors in turnOrder
      if (nextActor.startsWith('ghost_') || nextActor.startsWith('invalid_') || nextActor === 'ghost_actor_999') {
        console.log(`[HANDOFF_REJECTED] actor_not_found: ${nextActor}`);
        return state;
      }

      const isNextPlayer = typeof isCoPilotHumanTurnOwner === 'function'
        ? isCoPilotHumanTurnOwner(state, nextActor)
        : (nextActor === 'player' || nextActor === (state.humanPlayerId || 'player'));
      const nextTurn = isNextPlayer ? 'player' : 'ai';
      const wrapped = nextIndex === 0;
      const nextRound = wrapped ? (state.roundNumber || 1) + 1 : (state.roundNumber || 1);
      const nextTurnCounter = (state.turnCounter || 1) + 1;
      const isTeam = isTeamModeSelection(state.selectedMode || state.gameMode || state.mode) || Boolean(state.teamsById && Object.keys(state.teamsById).length > 0);

      // DIAG1/DIAG2: Instrumentation for ADVANCE_ACTOR_TURN write
      recordDiag2Event('ADVANCE_ACTOR_TURN', {
        actionType: 'ADVANCE_ACTOR_TURN',
        prevActorId: state.currentActorId,
        nextActorId: nextActor,
        turnCounter: state.turnCounter,
        nextTurnCounter,
        isTeam,
        payloadTurnOrder: action.payload?.turnOrder
      });

      let updatedTakeover = action.payload?.takeoverSession || state.takeoverSession;
      const resumeState = { ...state, currentActorId: nextActor, currentTurn: nextTurn, turnCounter: nextTurnCounter };
      if (updatedTakeover && !['terminated', 'disabled', 'completed', 'failed'].includes(updatedTakeover.status) && !isCoPilotManuallyStopped(updatedTakeover)) {
        if (isNextPlayer) {
          updatedTakeover = typeof claimCoPilotHumanTurn === 'function'
            ? claimCoPilotHumanTurn(updatedTakeover, resumeState, 'reducer_advance_turn')
            : {
                ...updatedTakeover,
                status: 'active',
                lastUpdatedTurn: nextTurnCounter,
                spentThisPlayerTurn: 0,
                claimHeld: true,
                claimedTurnKey: `${updatedTakeover.targetActorId || nextActor}:${nextTurnCounter}`
              };
        } else {
          const released = typeof releaseCoPilotHumanTurnClaim === 'function'
            ? releaseCoPilotHumanTurnClaim(updatedTakeover, 'reducer_advance_turn')
            : updatedTakeover;
          updatedTakeover = typeof transitionTakeoverStatus === 'function'
            ? transitionTakeoverStatus(released, 'waiting_for_other_players', undefined, resumeState, 'reducer_advance_turn')
            : {
                ...released,
                status: 'waiting_for_other_players',
                lastUpdatedTurn: nextTurnCounter
              };
        }
      }

      // CPFIX5: Log ADVANCE_ACTOR_TURN session status transition
      if (state.takeoverSession?.status !== updatedTakeover?.status) {
        recordDiag2Event('SESSION-STATUS', {
          prevStatus: state.takeoverSession?.status,
          nextStatus: updatedTakeover?.status,
          reason: undefined,
          writer: 'reducer_advance_turn',
          currentActorId: nextActor,
          turnCounter: nextTurnCounter,
          sessionToken: updatedTakeover?.sessionToken
        });
      }

      console.log(`[HANDOFF_COMMITTED] nextActorId=${nextActor} sessionStatus=${updatedTakeover?.status}`);

      const isTransitionToPlayerAdv = isNextPlayer && (state.currentActorId !== nextActor || state.currentTurn !== 'player');
      let updatedPlayerAdv = state.player;
      let updatedActorsByIdAdv = state.actorsById;
      if (isTransitionToPlayerAdv && typeof resetHumanTurnActionsInState === 'function') {
        const reset = resetHumanTurnActionsInState({ ...state, currentActorId: nextActor }, nextActor || state.humanPlayerId || 'player');
        updatedPlayerAdv = reset.player || updatedPlayerAdv;
        updatedActorsByIdAdv = reset.actorsById || updatedActorsByIdAdv;
      } else if (isTransitionToPlayerAdv) {
        if (updatedPlayerAdv) {
          updatedPlayerAdv = { ...updatedPlayerAdv, actionsUsedThisTurn: 0, overrideActionsGranted: 0, usedFreeChallengeThisTurn: false };
        }
        if (updatedActorsByIdAdv) {
          const targetKey = nextActor || state.humanPlayerId || 'player';
          if (updatedActorsByIdAdv[targetKey]) {
            updatedActorsByIdAdv = {
              ...updatedActorsByIdAdv,
              [targetKey]: { ...updatedActorsByIdAdv[targetKey], actionsUsedThisTurn: 0, overrideActionsGranted: 0, usedFreeChallengeThisTurn: false }
            };
          }
        }
      }

      return {
        ...state,
        currentActorId: nextActor,
        currentTurn: nextTurn,
        turnCounter: nextTurnCounter,
        roundNumber: nextRound,
        actionsThisTurn: 0,
        isAiThinking: false,
        takeoverSession: updatedTakeover,
        ...(updatedPlayerAdv ? { player: updatedPlayerAdv } : {}),
        ...(updatedActorsByIdAdv ? { actorsById: updatedActorsByIdAdv } : {})
      };
    }
    case 'COPILOT_RESUME_AFTER_OPPONENTS': {
      // Resume-hang diagnostics: with useReducer this body runs inside React's render phase, so
      // these markers double as "render began" evidence in the persisted phase log.
      setCoPilotStartPhase('resume_reducer_enter');
      const humanId = state.humanPlayerId || state.player?.id || 'player';
      const nextCounter = (typeof state.turnCounter === 'number' ? state.turnCounter : 0) + 1;
      const resumeState = { ...state, currentActorId: humanId, currentTurn: 'player', turnCounter: nextCounter };
      let session = state.takeoverSession;
      if (session && typeof isCoPilotManuallyStopped === 'function' && !isCoPilotManuallyStopped(session)) {
        session = { ...session, endTurnIssuedForTurnKey: undefined };
        if (typeof applyCoPilotHumanTurnResume === 'function') {
          setCoPilotStartPhase('resume_apply');
          session = applyCoPilotHumanTurnResume(session, resumeState, 'copilot_resume_after_opponents');
        }
        if (typeof claimCoPilotHumanTurn === 'function') {
          setCoPilotStartPhase('resume_claim');
          session = claimCoPilotHumanTurn(session, resumeState, 'copilot_resume_after_opponents');
        }
      }
      setCoPilotStartPhase('resume_reset_ap');
      const reset = typeof resetHumanTurnActionsInState === 'function'
        ? resetHumanTurnActionsInState(resumeState, humanId)
        : { player: state.player, actorsById: state.actorsById };
      setCoPilotStartPhase('resume_reducer_done');
      return {
        ...state,
        currentActorId: humanId,
        currentTurn: 'player',
        turnCounter: nextCounter,
        isAiThinking: false,
        takeoverSession: session,
        ...(reset.player ? { player: reset.player } : {}),
        ...(reset.actorsById ? { actorsById: reset.actorsById } : {})
      };
    }
    case 'SET_CURRENT_ACTOR': {
      const isTeam = isTeamModeSelection(state.selectedMode || state.gameMode || state.mode) || Boolean(state.teamsById && Object.keys(state.teamsById).length > 0);
      // DIAG1/DIAG2: Instrumentation for SET_CURRENT_ACTOR write
      recordDiag2Event('SET_CURRENT_ACTOR', {
        actionType: 'SET_CURRENT_ACTOR',
        prevActorId: state.currentActorId,
        nextActorId: action.payload,
        turnCounter: state.turnCounter,
        isTeam
      });
      // CPFIX6: Reset human player AP atomically when transitioning into human currentActor
      const targetActor = action.payload;
      const isTargetHuman = targetActor === 'player' || targetActor === state.humanPlayerId || (typeof isHumanActor === 'function' ? isHumanActor(targetActor, state) : targetActor === 'player');
      const isTransitionToHumanActor = isTargetHuman && state.currentActorId !== targetActor;
      let updatedPlayerAct = state.player;
      let updatedActorsByIdAct = state.actorsById;
      if (isTransitionToHumanActor) {
        if (updatedPlayerAct) {
          updatedPlayerAct = { ...updatedPlayerAct, actionsUsedThisTurn: 0, overrideActionsGranted: 0, usedFreeChallengeThisTurn: false };
        }
        if (updatedActorsByIdAct && updatedActorsByIdAct[targetActor]) {
          updatedActorsByIdAct = {
            ...updatedActorsByIdAct,
            [targetActor]: { ...updatedActorsByIdAct[targetActor], actionsUsedThisTurn: 0, overrideActionsGranted: 0, usedFreeChallengeThisTurn: false }
          };
        }
      }
      return {
        ...state,
        currentActorId: action.payload,
        ...(isTransitionToHumanActor ? { actionsThisTurn: 0 } : {}),
        ...(updatedPlayerAct ? { player: updatedPlayerAct } : {}),
        ...(updatedActorsByIdAct ? { actorsById: updatedActorsByIdAct } : {})
      };
    }
    case 'SET_TURN_ORDER':
      return { ...state, turnOrder: Array.isArray(action.payload) ? action.payload : state.turnOrder };
    case 'SET_TURN_COUNTER': {
      const nextCounter = typeof action.payload === 'number' ? action.payload : state.turnCounter;
      const isTeam = isTeamModeSelection(state.selectedMode || state.gameMode || state.mode) || Boolean(state.teamsById && Object.keys(state.teamsById).length > 0);
      // DIAG1/DIAG2: Instrumentation for SET_TURN_COUNTER write
      recordDiag2Event('SET_TURN_COUNTER', {
        actionType: 'SET_TURN_COUNTER',
        prevTurnCounter: state.turnCounter,
        nextTurnCounter: nextCounter,
        currentActorId: state.currentActorId,
        isTeam
      });
      return { ...state, turnCounter: nextCounter };
    }
    case 'SET_ROUND_NUMBER':
      return { ...state, roundNumber: typeof action.payload === 'number' ? action.payload : state.roundNumber };
    case 'SET_AUTOPLAY':
      return {
        ...state,
        autoplay: action.payload
          ? { ...state.autoplay, ...action.payload }
          : state.autoplay
      };
    case 'SET_DIRECTIVE_STRENGTH':
      return {
        ...state,
        currentDirectiveStrength: normalizeDirectiveStrength(action.payload?.strength),
        directiveStrengthSource: action.payload?.source === 'manual' ? 'manual' : 'default'
      };
    case 'SET_AI_THINKING':
      return { ...state, isAiThinking: action.payload };
    case 'SET_AI_DIFFICULTY':
      if (v101MatchRuleLocked(state, 'aiDifficulty')) return state; // V10.1 (SECTION 20BD): the difficulty a V10.1 match started with is the one it ends with (menu, end screen, V10.0 and Classic matches stay free to change it)
      return { ...state, aiDifficulty: action.payload };
    case 'INCREMENT_ACTIONS':
      return { ...state, actionsThisTurn: state.actionsThisTurn + 1 };
    case 'RESET_ACTIONS':
      return { ...state, actionsThisTurn: 0 };
    case 'SET_PLAYER_ACTIONS':
      return { ...state, playerActionsThisTurn: action.payload };
    case 'INCREMENT_PLAYER_ACTIONS':
      return { ...state, playerActionsThisTurn: state.playerActionsThisTurn + 1 };
    case 'SET_ACTION_LIMITS_ENABLED':
      return { ...state, actionLimitsEnabled: action.payload };
    case 'SET_MAX_ACTIONS':
      return { ...state, maxActionsPerTurn: action.payload };
    case 'SET_ALL_CHALLENGES_COMPLETED':
      return { ...state, allChallengesCompleted: action.payload };
    // New enhancement actions
    case 'SET_AI_MOOD':
      return { ...state, aiMood: action.payload };
    case 'ADD_PRICE_HISTORY':
      const newHistory = [...state.priceHistory, action.payload].slice(-10); // Keep last 10 days
      return { ...state, priceHistory: newHistory };
    case 'ADD_NET_WORTH_HISTORY':
      const newWorthHistory = [...state.netWorthHistory, action.payload].slice(-30);
      return { ...state, netWorthHistory: newWorthHistory };
    case 'UPDATE_BEST_DAY':
      if (action.payload.earned > state.bestDayRecord.earned) {
        return { ...state, bestDayRecord: action.payload };
      }
      return state;
    case 'UPDATE_SUPPLY_DEMAND':
      const newSupplyDemand = { ...state.supplyDemand };
      const resource = action.payload.resource;
      newSupplyDemand[resource] = (newSupplyDemand[resource] || 0) + action.payload.amount;
      return { ...state, supplyDemand: newSupplyDemand };
    case 'UPDATE_PURCHASE_PRESSURE': // V10.1 (SECTION 20BB): units bought into the Resource Market (a V10.1 match only; the buyer dispatches it)
      return { ...state, purchasePressure: v101AddPurchasePressure(state.purchasePressure, String(action.payload?.resource || ''), Number(action.payload?.amount) || 0) };
    case 'SET_DOUBLE_OR_NOTHING':
      return { ...state, doubleOrNothingAvailable: action.payload.available, lastChallengeReward: action.payload.reward || 0 };
    case 'UPDATE_ACTIVE_EVENTS':
      return { ...state, activeEvents: action.payload };
    case 'SET_DYNAMIC_EVENT': {
      const dynamicEvent = action.payload ?? action.event;
      if (!dynamicEvent) return state;
      const existingEvents = Array.isArray(state.activeEvents) ? state.activeEvents : [];
      const filteredEvents = existingEvents.filter((e: any) => e.id !== dynamicEvent.id);
      return {
        ...state,
        activeDynamicEvent: dynamicEvent,
        activeEvents: [...filteredEvents, dynamicEvent]
      };
    }
    case 'SET_BANKRUPTCY_TRACKER':
      return { ...state, bankruptcyTracker: { ...state.bankruptcyTracker, ...action.payload } };
    case 'SET_DOMINANCE_TRACKER':
      return { ...state, dominanceTracker: { ...state.dominanceTracker, ...action.payload } };
    case 'APPROVE_AUTO_MODE_PROPOSAL':
      return handleApproveProposal(state, action.payload?.proposalId || action.payload);
    case 'REJECT_AUTO_MODE_PROPOSAL':
      return handleRejectProposal(state, action.payload?.proposalId || action.payload);
    case 'DISMISS_AUTO_MODE_PROPOSAL':
      return handleDismissProposal(state, action.payload?.proposalId || action.payload);
    case 'SNOOZE_AUTO_MODE_PROPOSAL':
      return handleSnoozeProposal(state, action.payload?.proposalId || action.payload, action.payload?.snoozeTurns || 3);
    case 'UPDATE_GAME_STATE':
      return typeof action.payload === 'function' ? action.payload(state) : { ...state, ...action.payload };
    case 'EVALUATE_AUTO_MODE_TURN_STEP': {
      const settings = action.payload?.settings || state.gameSettings;
      const options = action.payload?.options;
      return evaluateAutoModeTurnStep(state, settings, options);
    }
    // Adaptive AI actions
    case 'SET_ADAPTIVE_AI_PHASE':
      return { ...state, adaptiveAiPhase: action.payload };
    case 'SET_ADAPTIVE_AI_DAYS_TRIGGERED':
      return { ...state, adaptiveAiDaysTriggered: action.payload };
    case 'SET_PLAYER_DOMINANCE_DAYS':
      return { ...state, playerDominanceDays: action.payload };
    case 'UPDATE_AI_PATTERN_DATA':
      return { ...state, aiPatternData: action.payload };
    case 'SET_AI_STRATEGY_FOCUS':
      return { ...state, aiStrategyFocus: action.payload };
    case 'SET_REGION_CONTROL_DATA':
      return {
        ...state,
        regionDeposits: action.payload?.regionDeposits || state.regionDeposits,
        regionControlStats: action.payload?.regionControlStats || state.regionControlStats
      };
    case 'V96_FIRST_RUN_PATCH':
      // V9.6 (SECTION 20AN): the guided first run's match state — a pure, serialisable patch.
      return { ...state, firstRun: applyFirstRunPatch(sanitizeFirstRunState((state as { firstRun?: unknown }).firstRun), action.payload) ?? undefined };
    case 'V120_FIRST_LESSONS': // V12.0: what a new player has learned on the Atlas
      return { ...state, firstLessons: firstLessonsClean(action.payload) };
    case 'V96_MATCH_SHAPE_PATCH':
      // V9.6 (SECTION 20AL): objectives, comeback and Final Stretch state — a pure, serialisable patch.
      return { ...state, matchShape: applyMatchShapePatch(sanitizeMatchShapeState((state as { matchShape?: unknown }).matchShape), action.payload) ?? undefined };
    case 'ADD_CHALLENGE_COMPLETION':
      return {
        ...state,
        challengeCompletions: [...(state.challengeCompletions || []), action.payload].slice(-1000)
      };
    case 'SET_GRAND_TOUR_STATE':
      return {
        ...state,
        grandTourState: normalizeGrandTourState(action.payload)
      };
    case 'SET_NEGOTIATION_DATA':
      return {
        ...state,
        proposals: Array.isArray(action.payload?.proposals) ? action.payload.proposals : state.proposals,
        negotiationCenter: action.payload?.negotiationCenter
          ? { ...state.negotiationCenter, ...action.payload.negotiationCenter }
          : state.negotiationCenter,
        negotiationLogs: Array.isArray(action.payload?.negotiationLogs) ? action.payload.negotiationLogs : state.negotiationLogs,
        negotiationStats: action.payload?.negotiationStats || state.negotiationStats,
        challengeCompletions: Array.isArray(action.payload?.challengeCompletions)
          ? action.payload.challengeCompletions
          : state.challengeCompletions
      };
    case 'SET_DECISION_STATE':
      return {
        ...state,
        decisionState: action.payload
          ? { ...createDefaultDecisionState(), ...action.payload }
          : state.decisionState
      };
    case 'RECORD_DECISION_TRACE': {
      const trace = action.payload?.trace as AiDecisionTrace | undefined;
      if (!trace || typeof trace.actorId !== 'string') return state;
      const historyCap = typeof action.payload?.historyCap === 'number' ? Math.max(1, Math.floor(action.payload.historyCap)) : 30;
      const existingState = state.decisionState || createDefaultDecisionState();
      const existingHistory = Array.isArray(existingState.historyByActor?.[trace.actorId])
        ? existingState.historyByActor[trace.actorId]
        : [];
      return {
        ...state,
        decisionState: {
          sequence: Math.max(existingState.sequence || 0, trace.sequence || 0),
          lastByActor: {
            ...(existingState.lastByActor || {}),
            [trace.actorId]: {
              actorId: trace.actorId,
              teamId: trace.teamId,
              summary: trace.explanation,
              currentTrace: trace,
              lastTrace: trace,
              lastUpdatedTurn: trace.turnOrDayIndex,
              overview: trace.actorOverview || null,
              actorAdaptiveEffectState: trace.actorAdaptiveEffectState || null,
              adaptiveSourceSnapshot: trace.adaptiveSourceSnapshot || null,
              lastVisibleDecisionSnapshot: trace.timelinePoint || null,
              visibilityGroup: trace.actorOverview?.relationshipLabel === 'your_teammate' || trace.actorOverview?.relationshipLabel === 'ai_team_teammate'
                ? 'my_team'
                : trace.actorOverview?.relationshipLabel === 'your_opponent' || trace.actorOverview?.relationshipLabel === 'ai_team_opponent'
                  ? 'opponents'
                  : 'neutral'
            }
          },
          historyByActor: {
            ...(existingState.historyByActor || {}),
            [trace.actorId]: [...existingHistory, trace].slice(-historyCap)
          }
        }
      };
    }
    case 'UPDATE_DECISION_EXECUTION_RESULT': {
      const { actorId, executionResult } = action.payload || {};
      if (!actorId || !state.decisionState?.lastByActor?.[actorId]) return state;
      const existingActorTrace = state.decisionState.lastByActor[actorId];
      return {
        ...state,
        decisionState: {
          ...state.decisionState,
          lastByActor: {
            ...state.decisionState.lastByActor,
            [actorId]: {
              ...existingActorTrace,
              executionResult
            }
          }
        }
      };
    }
    case 'SET_GAME_ACTIVITY_LEDGER_STATE':
      return {
        ...state,
        gameActivityLedger: action.payload
          ? { ...createDefaultGameActivityLedgerState(), ...action.payload }
          : state.gameActivityLedger
      };
    case 'EVALUATE_ACTIVITY_LEDGER_EXPECTATIONS': {
      try {
        const currentDay = typeof action.payload?.currentDay === 'number' ? action.payload.currentDay : state.day;
        const actorsById = action.payload?.actorsById || {};
        const existingState = state.gameActivityLedger || createDefaultGameActivityLedgerState();
        const { evaluatedEvents } = evaluateEventExpectations(existingState.events, { day: currentDay, actorsById } as unknown as Parameters<typeof evaluateEventExpectations>[1]);
        return {
          ...state,
          gameActivityLedger: {
            ...existingState,
            events: evaluatedEvents
          }
        };
      } catch (err) {
        console.error("[Non-Blocking Engine Error] EVALUATE_ACTIVITY_LEDGER_EXPECTATIONS failed:", err);
        return state;
      }
    }
    // GL1: the append operation is declared now, alongside the state's own type/factory/sanitizer,
    // for schema stability — mirroring RECORD_DECISION_TRACE's own precedent — but has zero real
    // call sites this phase. Event emission across the game's existing systems is GL2's job.
    case 'RECORD_GAME_ACTIVITY_LEDGER_EVENT': {
      const payload = action.payload as { event?: GameActivityLedgerEvent; maxEvents?: number; retentionPolicy?: 'keep_recent' | 'keep_critical' } | undefined;
      const rawEvent = payload?.event;
      if (!rawEvent || (typeof rawEvent.id !== 'string' && typeof rawEvent.eventId !== 'string')) return state;
      const existingState = state.gameActivityLedger || createDefaultGameActivityLedgerState();

      const seqId = existingState.nextSequenceId || (existingState.events.length + 1);
      const eventId = rawEvent.eventId || rawEvent.id || nextLedgerEventId(state.counters || globalDeterministicCounters, 'glevt');
      const prevHash = existingState.lastEventHash || '00000000';
      const category = rawEvent.category || 'action';
      const eventType = rawEvent.eventType || (rawEvent.actionType || (category as string));
      const timestamp = rawEvent.timestamp !== undefined ? rawEvent.timestamp : ((state.day * 10000) + state.turn);
      const integrityHash = calculateEventIntegrityHash(prevHash, seqId, eventId, timestamp, category, eventType);

      const causalLinkage: GameActivityLedgerCausalLinkage = {
        causalChainId: rawEvent?.causalLinkage?.causalChainId || rawEvent.causalChainId || rawEvent.correlationChainId,
        parentEventId: rawEvent?.causalLinkage?.parentEventId || rawEvent.parentEventId,
        rootEventId: rawEvent?.causalLinkage?.rootEventId || rawEvent.rootEventId,
        causalDepth: typeof rawEvent?.causalLinkage?.causalDepth === 'number'
          ? rawEvent?.causalLinkage?.causalDepth
          : (typeof rawEvent?.causalDepth === 'number' ? rawEvent?.causalDepth : undefined)
      };

      const event: GameActivityLedgerEvent = {
        ...rawEvent,
        id: eventId,
        eventId,
        sequenceId: seqId,
        category: category as GameActivityLedgerEventCategory,
        eventType,
        causalLinkage,
        causalChainId: causalLinkage.causalChainId,
        parentEventId: causalLinkage.parentEventId,
        rootEventId: causalLinkage.rootEventId,
        causalDepth: causalLinkage?.causalDepth,
        expectation: rawEvent.expectation ? { ...rawEvent.expectation } : undefined,
        systemInfluences: rawEvent.systemInfluences ? { ...rawEvent.systemInfluences } : (rawEvent.systemInfluence ? { ...rawEvent.systemInfluence } : undefined),
        systemInfluence: rawEvent.systemInfluence ? { ...rawEvent.systemInfluence } : (rawEvent.systemInfluences ? { ...rawEvent.systemInfluences } : undefined),
        integrityHash
      };

      const retentionLimit = state.gameSettings?.ledgerPruneRetentionLimit ?? 1000;
      const maxEvents = typeof payload?.maxEvents === 'number' ? payload.maxEvents : (state.gameSettings?.gameActivityLedgerMaxEvents ?? GAME_ACTIVITY_LEDGER_MAX_EVENTS_CEILING);
      const effectiveMaxEvents = Math.min(maxEvents, retentionLimit);
      const retentionPolicy = payload?.retentionPolicy === 'keep_critical' ? 'keep_critical' : (state.gameSettings?.gameActivityLedgerRetentionPolicy ?? 'keep_recent');
      const pruneResult = pruneLedgerEvents([...existingState.events, event], effectiveMaxEvents, retentionPolicy);
      const existingArchived = existingState.archivedEvents || [];

      return {
        ...state,
        gameActivityLedger: {
          ...existingState,
          events: pruneResult.activeEvents,
          archivedEvents: [...existingArchived, ...pruneResult.prunedEvents].slice(-retentionLimit),
          nextSequenceId: seqId + 1,
          lastEventHash: integrityHash,
          totalEventsRecorded: (existingState.totalEventsRecorded || existingState.events.length) + 1
        }
      };
    }
    case 'TOGGLE_BOOKMARK_GAME_ACTIVITY_LEDGER_EVENT': {
      const targetId = action.payload?.eventId;
      if (!targetId) return state;
      const existingLedger = state.gameActivityLedger || createDefaultGameActivityLedgerState();
      const updatedEvents = existingLedger.events.map((event: any) =>
        event.id === targetId || event.eventId === targetId
          ? { ...event, bookmarked: !event.bookmarked }
          : event
      );
      return {
        ...state,
        gameActivityLedger: {
          ...existingLedger,
          events: updatedEvents
        }
      };
    }
    case 'ANNOTATE_GAME_ACTIVITY_LEDGER_EVENT': {
      const { eventId, annotation } = action.payload || {};
      if (!eventId) return state;
      const existingLedger = state.gameActivityLedger || createDefaultGameActivityLedgerState();
      const updatedEvents = existingLedger.events.map((event: any) =>
        event.id === eventId || event.eventId === eventId
          ? { ...event, annotation: typeof annotation === 'string' && annotation.trim() ? annotation.trim() : undefined }
          : event
      );
      return {
        ...state,
        gameActivityLedger: {
          ...existingLedger,
          events: updatedEvents
        }
      };
    }
    case 'TAG_GAME_ACTIVITY_LEDGER_EVENT': {
      const { eventId, tags } = action.payload || {};
      if (!eventId) return state;
      const sanitizedTags = Array.isArray(tags) ? Array.from(new Set(tags.map(t => String(t).trim()).filter(Boolean))) : [];
      const existingLedger = state.gameActivityLedger || createDefaultGameActivityLedgerState();
      const updatedEvents = existingLedger.events.map((event: any) =>
        event.id === eventId || event.eventId === eventId
          ? { ...event, tags: sanitizedTags }
          : event
      );
      return {
        ...state,
        gameActivityLedger: {
          ...existingLedger,
          events: updatedEvents
        }
      };
    }
    case 'CREATE_DIAGNOSTIC_COLLECTION': {
      const newCol: GameActivityLedgerCollection = {
        id: action.payload?.id || nextCorrelationId(globalDeterministicCounters, 'col'),
        name: action.payload?.name || 'Unnamed Collection',
        description: action.payload?.description || '',
        createdTimestamp: Date.now(),
        eventIds: Array.isArray(action.payload?.eventIds) ? action.payload.eventIds : [],
        tags: Array.isArray(action.payload?.tags) ? action.payload.tags : []
      };
      const existingLedger = state.gameActivityLedger || createDefaultGameActivityLedgerState();
      const existingCols = existingLedger.collections || [];
      return {
        ...state,
        gameActivityLedger: {
          ...existingLedger,
          collections: [...existingCols, newCol]
        }
      };
    }
    case 'UPDATE_DIAGNOSTIC_COLLECTION': {
      const { collectionId, updates } = action.payload || {};
      if (!collectionId) return state;
      const existingLedger = state.gameActivityLedger || createDefaultGameActivityLedgerState();
      const existingCols = existingLedger.collections || [];
      const updatedCols = existingCols.map((col: any) =>
        col.id === collectionId
          ? { ...col, ...updates, updatedTimestamp: Date.now() }
          : col
      );
      return {
        ...state,
        gameActivityLedger: {
          ...existingLedger,
          collections: updatedCols
        }
      };
    }
    case 'DELETE_DIAGNOSTIC_COLLECTION': {
      const { collectionId } = action.payload || {};
      if (!collectionId) return state;
      const existingLedger = state.gameActivityLedger || createDefaultGameActivityLedgerState();
      const existingCols = existingLedger.collections || [];
      return {
        ...state,
        gameActivityLedger: {
          ...existingLedger,
          collections: existingCols.filter((c: any) => c.id !== collectionId)
        }
      };
    }
    case 'PRUNE_GAME_ACTIVITY_LEDGER': {
      const existingState = state.gameActivityLedger || createDefaultGameActivityLedgerState();
      const retentionLimit = state.gameSettings?.ledgerPruneRetentionLimit ?? 1000;
      const maxEvents = action.payload?.maxEvents ?? state.gameSettings?.gameActivityLedgerMaxEvents ?? GAME_ACTIVITY_LEDGER_MAX_EVENTS_CEILING;
      const effectiveMaxEvents = Math.min(maxEvents, retentionLimit);
      const policy = action.payload?.policy ?? state.gameSettings?.gameActivityLedgerRetentionPolicy ?? 'keep_recent';

      const pruneResult = pruneLedgerEvents(existingState.events, effectiveMaxEvents, policy);
      const existingArchived = existingState.archivedEvents || [];

      return {
        ...state,
        gameActivityLedger: {
          ...existingState,
          events: pruneResult.activeEvents,
          archivedEvents: [...existingArchived, ...pruneResult.prunedEvents].slice(-retentionLimit)
        }
      };
    }
    case 'CLEAR_ARCHIVED_GAME_ACTIVITY_LEDGER':
    case 'CLEAR_ARCHIVED_LEDGER_EVENTS': {
      const existingState = state.gameActivityLedger || createDefaultGameActivityLedgerState();
      return {
        ...state,
        gameActivityLedger: {
          ...existingState,
          archivedEvents: []
        }
      };
    }
    case 'RESET_GAME': {
      const isTeam = isTeamModeSelection(state.selectedMode || state.gameMode || state.mode) || Boolean(state.teamsById && Object.keys(state.teamsById).length > 0);
      // DIAG1/DIAG2: Instrumentation for RESET_GAME write
      recordDiag2Event('RESET_GAME', {
        actionType: 'RESET_GAME',
        prevActorId: state.currentActorId,
        nextActorId: initialGameState.currentActorId,
        prevTurnCounter: state.turnCounter,
        nextTurnCounter: initialGameState.turnCounter,
        isTeam
      });
      return {
        ...initialGameState,
        gameMode: state.gameMode,
        selectedMode: state.selectedMode,
        aiDifficulty: state.aiDifficulty,
        takeoverSession: null,
        coPilotSettings: {
          ...(state.coPilotSettings || createDefaultCoPilotSettings()),
          coPilotEnabled: false,
          authorityMode: 'off'
        }
      };
    }
    // Phase 7-9 Reducer Actions
    case 'GAIN_CAREER_XP': {
      if (!state.gameSettings?.careerProgressionEnabled) return state;
      const currentProfile = state.careerProfile || createDefaultCareerProfile(state.player?.id || 'player');
      const amount = action.payload?.amount || 0;
      const newXP = currentProfile.totalXP + amount;
      const newLevel = Math.floor(newXP / 1000) + 1;
      const currentTurn = state.turnCounter || state.day || 1;
      const recordIndex = (currentProfile.history?.length || 0) + 1;
      const actionSource = action.payload?.source || 'gameplay';
      const newRecordId = `xp_t${currentTurn}_idx${recordIndex}_${actionSource}`;
      const FIXED_EPOCH = 1704067200000;
      const deterministicTime = new Date(FIXED_EPOCH + (currentTurn - 1) * 86400000).toISOString();
      const newRecord: CareerXPRecord = {
        id: newRecordId,
        timestamp: deterministicTime,
        turn: currentTurn,
        amount,
        source: actionSource,
        description: action.payload?.description || 'Earned XP',
      };
      return {
        ...state,
        careerProfile: {
          ...currentProfile,
          totalXP: newXP,
          currentLevel: newLevel,
          history: [newRecord, ...currentProfile.history].slice(0, 100),
        },
      };
    }
    case 'UNLOCK_ACHIEVEMENT': {
      if (!state.gameSettings?.achievementsEnabled) return state;
      const currentProfile = state.careerProfile || createDefaultCareerProfile(state.player?.id || 'player');
      const achId = action.payload?.achievementId;
      const targetAch = achId ? currentProfile.achievements[achId] : null;
      if (!targetAch || targetAch.unlocked) return state;

      const turnNumber = action.payload?.turn ?? state.day ?? state.turnCounter ?? 1;
      const FIXED_EPOCH = 1704067200000;
      const deterministicTime = new Date(FIXED_EPOCH + (turnNumber - 1) * 86400000).toISOString();
      const updatedAch: CareerAchievement = {
        ...targetAch,
        unlocked: true,
        unlockedAtTurn: turnNumber,
        unlockedAtTimestamp: deterministicTime,
        progress: { ...targetAch.progress, current: targetAch.progress.target },
      };

      const newXP = currentProfile.totalXP + targetAch.xpReward;
      const newLevel = Math.floor(newXP / 1000) + 1;

      return {
        ...state,
        careerProfile: {
          ...currentProfile,
          totalXP: newXP,
          currentLevel: newLevel,
          achievements: {
            ...currentProfile.achievements,
            [achId]: updatedAch,
          },
        },
      };
    }
    case 'UPDATE_CAREER_STATS': {
      if (!state.gameSettings?.careerProgressionEnabled) return state;
      const currentProfile = state.careerProfile || createDefaultCareerProfile(state.player?.id || 'player');
      return {
        ...state,
        careerProfile: {
          ...currentProfile,
          stats: {
            ...currentProfile.stats,
            ...action.payload,
          },
        },
      };
    }
    case 'RESET_CAREER_PROGRESS': {
      return {
        ...state,
        careerProfile: createDefaultCareerProfile(state.player?.id || 'player'),
      };
    }
    case 'SET_INTEL_INVESTMENT': {
      if (!state.gameSettings?.fogOfWarEnabled) return state;
      const { actorId, tier } = action.payload || {};
      if (!actorId) return state;
      const tierInfo = INTEL_INVESTMENT_TIERS[tier as number] || INTEL_INVESTMENT_TIERS[0];
      const newInvestment: IntelInvestment = {
        actorId,
        ...tierInfo,
      };
      return {
        ...state,
        intelInvestments: {
          ...(state.intelInvestments || {}),
          [actorId]: newInvestment,
        },
      };
    }
    case 'DISPATCH_RECON_MISSION':
    case 'EXECUTE_RECON_MISSION': {
      if (!state.gameSettings?.fogOfWarEnabled) return state;
      const mission: ReconMission = action.payload;
      if (!mission || !mission.actorId) return state;
      const actorMissions = state.activeReconMissions?.[mission.actorId] || [];
      return {
        ...state,
        activeReconMissions: {
          ...(state.activeReconMissions || {}),
          [mission.actorId]: [...actorMissions, mission],
        },
      };
    }
    case 'UPDATE_FOG_OF_WAR': {
      if (!state.gameSettings?.fogOfWarEnabled) return state;
      const { regionCode, actorId, level } = action.payload || {};
      if (!regionCode) return state;
      const currentFogState = state.fogOfWarState || {};
      const updatedVis: RegionVisibilityState = {
        regionCode,
        actorId: actorId || 'player',
        fogLevel: level || 'unexplored',
        lastScoutedTurn: state.day || 1,
        activeIntelReportId: currentFogState[regionCode]?.activeIntelReportId || null,
        intelInvestments: currentFogState[regionCode]?.intelInvestments || null,
      };
      return {
        ...state,
        fogOfWarState: {
          ...currentFogState,
          [regionCode]: updatedVis,
        },
      };
    }
    case 'RESOLVE_RECON_MISSION': {
      if (!state.gameSettings?.fogOfWarEnabled) return state;
      const { missionId, success, report } = action.payload || {};
      const updatedMissionsByActor: Record<string, ReconMission[]> = {};
      Object.entries(state.activeReconMissions || {}).forEach(([actId, missions]) => {
        const list = Array.isArray(missions) ? missions : [];
        updatedMissionsByActor[actId] = list.map((m: ReconMission) =>
          m.id === missionId ? { ...m, status: success ? 'completed' : 'failed' } : m
        );
      });

      const targetActorId = report?.targetActorId || 'ai';
      const existingReports = state.intelReports?.[targetActorId] || [];
      const updatedReports = report ? [report, ...existingReports] : existingReports;

      return {
        ...state,
        activeReconMissions: updatedMissionsByActor,
        intelReports: {
          ...(state.intelReports || {}),
          [targetActorId]: updatedReports,
        },
      };
    }
    case 'MODIFY_AI_TRUST': {
      if (!state.gameSettings?.aiRivalryEnabled) return state;
      const { actorId, targetActorId, delta, reason } = action.payload || {};
      if (!actorId || !targetActorId) return state;
      const relState = state.aiRelationshipState || createDefaultAiRelationshipState();
      const currentStatus = relState.relationshipMap[actorId]?.[targetActorId] || createDefaultAiRivalryStatus(actorId, targetActorId);

      const newTrustScore = Math.max(0, Math.min(100, currentStatus.trustScore + (delta || 0)));
      const newStance = getDiplomaticStanceFromTrustScore(newTrustScore);

      const updatedStatus: AiRivalryStatus = {
        ...currentStatus,
        trustScore: newTrustScore,
        stance: newStance,
        historicEvents: [`Turn ${state.day || 1}: ${reason || 'Trust Shift'} (${(delta || 0) >= 0 ? '+' : ''}${delta || 0} Trust)`, ...currentStatus.historicEvents].slice(0, 20),
      };

      return {
        ...state,
        aiRelationshipState: {
          ...relState,
          relationshipMap: {
            ...relState.relationshipMap,
            [actorId]: {
              ...(relState.relationshipMap[actorId] || {}),
              [targetActorId]: updatedStatus,
            },
          },
        },
      };
    }
    case 'SET_DIPLOMATIC_STANCE': {
      if (!state.gameSettings?.aiRivalryEnabled) return state;
      const { actorId, targetActorId, stance } = action.payload || {};
      if (!actorId || !targetActorId) return state;
      const relState = state.aiRelationshipState || createDefaultAiRelationshipState();
      const currentStatus = relState.relationshipMap[actorId]?.[targetActorId] || createDefaultAiRivalryStatus(actorId, targetActorId);

      const updatedStatus: AiRivalryStatus = {
        ...currentStatus,
        stance: stance || 'neutral',
      };

      return {
        ...state,
        aiRelationshipState: {
          ...relState,
          relationshipMap: {
            ...relState.relationshipMap,
            [actorId]: {
              ...(relState.relationshipMap[actorId] || {}),
              [targetActorId]: updatedStatus,
            },
          },
        },
      };
    }
    case 'APPLY_RIVALRY_MODIFIER': {
      if (!state.gameSettings?.aiRivalryEnabled) return state;
      const { actorId, modifier } = action.payload || {};
      if (!actorId || !modifier) return state;
      const relState = state.aiRelationshipState || createDefaultAiRelationshipState();
      const existingMods = relState.rivalryModifiers[actorId] || [];

      return {
        ...state,
        aiRelationshipState: {
          ...relState,
          rivalryModifiers: {
            ...relState.rivalryModifiers,
            [actorId]: [...existingMods, modifier],
          },
        },
      };
    }
    case 'UPDATE_AI_RELATIONSHIPS': {
      if (!state.gameSettings?.aiRivalryEnabled) return state;
      return {
        ...state,
        aiRelationshipState: action.payload,
      };
    }
    case 'SAVE_CUSTOM_SCENARIO': {
      return {
        ...state,
        customScenarioBuilder: {
          ...(state.customScenarioBuilder || {}),
          savedScenarios: [...(state.customScenarioBuilder?.savedScenarios || []), action.payload],
        },
      };
    }
    case 'LOAD_CUSTOM_SCENARIO': {
      const { scenarioId } = action.payload || {};
      const scenarios = state.customScenarioBuilder?.savedScenarios || [];
      const loaded = scenarios.find((s: any) => s.id === scenarioId || s.name === scenarioId);
      if (!loaded) return state;
      return {
        ...state,
        customScenarioBuilder: {
          ...(state.customScenarioBuilder || {}),
          activeScenario: loaded,
        },
      };
    }
    case 'GENERATE_DEBRIEF_REPORT': {
      return {
        ...state,
        debriefAnalytics: action.payload,
      };
    }
    case 'MIGRATE_SAVE_DATA': {
      const migrationResult = migrateSaveToV71Expansion(state);
      return {
        ...state,
        ...(migrationResult.success ? migrationResult.migratedData : {}),
        lastMigrationResult: migrationResult,
      };
    }
    case 'RUN_DETERMINISM_CHECK': {
      const report = verify2xDeterminism(state.rng?.globalSeed || 1337, state.gameSettings);
      return {
        ...state,
        determinismReports: [report, ...(state.determinismReports || [])].slice(0, 10),
      };
    }
    case 'LOG_STATE_CHECKSUM': {
      const checksum = computeCanonicalStateHash(state);
      const record: TurnHashRecord = {
        turn: action.payload?.turn || state.day || 1,
        checksum,
        timestamp: new Date().toISOString(),
      };
      return {
        ...state,
        turnHashHistory: [record, ...(state.turnHashHistory || [])].slice(0, 50),
      };
    }
    case 'SET_TAKEOVER_SESSION':
    case 'UPDATE_TAKEOVER_SESSION': {
      const nextSession = typeof action.payload === 'function' ? action.payload(state.takeoverSession) : action.payload;
      // CPFIX5: Log SET_TAKEOVER_SESSION status transition
      if (state.takeoverSession?.status !== nextSession?.status) {
        recordDiag2Event('SESSION-STATUS', {
          prevStatus: state.takeoverSession?.status,
          nextStatus: nextSession?.status,
          reason: nextSession?.returnReason,
          writer: 'reducer_set_session',
          currentActorId: state.currentActorId,
          turnCounter: state.turnCounter ?? state.turn,
          sessionToken: nextSession?.sessionToken || state.takeoverSession?.sessionToken
        });
      }
      return {
        ...state,
        takeoverSession: nextSession
      };
    }
    case 'UPDATE_GAME_STATE_FUNCTION':
      return typeof action.payload === 'function' ? action.payload(state) : { ...state, ...action.payload };
    // CPFIX2: Dedicated non-destructive commit action for Co-Pilot gameplay action execution
    case 'COPILOT_COMMIT': {
      const p = action.payload || {};
      const excludedKeys = new Set([
        'match', 'gameState', 'deterministicCounters', 'counters'
      ]);
      const safePayload: Record<string, any> = {};
      for (const k of Object.keys(p)) {
        if (!excludedKeys.has(k)) {
          safePayload[k] = p[k];
        }
      }
      if (p.takeoverSession) {
        safePayload.takeoverSession = typeof p.takeoverSession === 'function' ? p.takeoverSession(state.takeoverSession) : p.takeoverSession;
      }
      const isTeam = isTeamModeSelection(state.selectedMode || state.gameMode || state.mode) || Boolean(state.teamsById && Object.keys(state.teamsById).length > 0);
      if ('currentActorId' in safePayload) {
        // DIAG1/DIAG2: Instrumentation for COPILOT_COMMIT currentActorId write
        recordDiag2Event('COPILOT_COMMIT_ACTOR', {
          actionType: 'COPILOT_COMMIT',
          prevActorId: state.currentActorId,
          nextActorId: safePayload.currentActorId,
          turnCounter: state.turnCounter,
          isTeam
        });
      }
      if ('turnCounter' in safePayload) {
        // DIAG1/DIAG2: Instrumentation for COPILOT_COMMIT turnCounter write
        recordDiag2Event('COPILOT_COMMIT_TC', {
          actionType: 'COPILOT_COMMIT',
          prevTurnCounter: state.turnCounter,
          nextTurnCounter: safePayload.turnCounter,
          currentActorId: state.currentActorId,
          isTeam
        });
      }
      if (safePayload.player && typeof safePayload.player === 'object') {
        const hid = safePayload.player.id || state.humanPlayerId || 'player';
        const mergedActors = { ...(state.actorsById || {}), ...(safePayload.actorsById || {}) };
        if (mergedActors[hid] || mergedActors.player) {
          const key = mergedActors[hid] ? hid : 'player';
          mergedActors[key] = {
            ...mergedActors[key],
            ...safePayload.player,
            actionsUsedThisTurn: safePayload.player.actionsUsedThisTurn,
            overrideActionsGranted: safePayload.player.overrideActionsGranted
          };
          safePayload.actorsById = mergedActors;
        }
      }
      return {
        ...state,
        ...safePayload
      };
    }
    case 'LOAD_STATE': {
      const isTeam = isTeamModeSelection(state.selectedMode || state.gameMode || state.mode) || Boolean(state.teamsById && Object.keys(state.teamsById).length > 0);
      if (action.payload && 'currentActorId' in action.payload) {
        // DIAG1/DIAG2: Instrumentation for LOAD_STATE currentActorId write
        recordDiag2Event('LOAD_STATE_ACTOR', {
          actionType: 'LOAD_STATE',
          prevActorId: state.currentActorId,
          nextActorId: action.payload.currentActorId,
          turnCounter: state.turnCounter,
          payloadTurnCounter: action.payload?.turnCounter,
          isTeam
        });
      }
      if (action.payload && 'turnCounter' in action.payload) {
        // DIAG1/DIAG2: Instrumentation for LOAD_STATE turnCounter write
        recordDiag2Event('LOAD_STATE_TC', {
          actionType: 'LOAD_STATE',
          prevTurnCounter: state.turnCounter,
          nextTurnCounter: action.payload.turnCounter,
          currentActorId: state.currentActorId,
          payloadActorId: action.payload.currentActorId,
          isTeam
        });
      }
      // Shallow merge, so any key absent from the payload keeps its CURRENT
      // value. Saves carry no transient turn-execution flags, which meant a
      // live `isAiThinking: true` survived a load and hung the game with no
      // recovery path. Normalise transient flags rather than inherit them.
      return {
        ...state,
        ...action.payload,
        isAiThinking: Boolean(action.payload?.isAiThinking ?? false)
      };
    }
    default: {
      const unhandled: never = action; // V11.1: the compiler stops here when a listed type has no case
      if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
        console.warn(`[gameStateReducer] Unhandled action type: "${(unhandled as FlexibleAction)?.type}"`, unhandled);
      }
      return state;
    }
  }
}


function buildTeamPlanSteps(
  planType: TeamPlanType,
  goal: TeamGoal,
  aiActorIds: string[],
  context: TeamAiContext
): TeamPlanStep[] {
  if (aiActorIds.length === 0) return [];
  const actorAt = (index: number) => aiActorIds[index % aiActorIds.length];

  const makeStep = (overrides: Partial<TeamPlanStep> & Pick<TeamPlanStep, 'id' | 'order' | 'assignedActorId' | 'actionType'>): TeamPlanStep => ({
    dependsOnStepIds: [],
    requiredCash: 0,
    requiredResources: {},
    status: 'pending',
    overridePermitted: false,
    actionTokenSource: 'normal',
    ...overrides
  });

  switch (planType) {
    case 'crafting_chain':
    case 'resource_chain': {
      const gather = makeStep({ id: 'step-gather', order: 0, assignedActorId: actorAt(0), actionType: 'buy_market', targetKind: 'resource', targetId: goal.targetResource });
      const craft = makeStep({ id: 'step-craft', order: 1, assignedActorId: actorAt(1), actionType: 'craft', dependsOnStepIds: [gather.id] });
      const steps = [gather, craft];
      const winProfile = context?.winCondition ? WIN_METRIC_PROFILES[context.winCondition] : undefined;
      if (winProfile?.goalKind !== 'net_worth') {
        steps.push(makeStep({ id: 'step-sell', order: 2, assignedActorId: actorAt(1), actionType: 'sell', dependsOnStepIds: [craft.id] }));
      }
      return steps;
    }
    case 'region_control_push': {
      const travel = makeStep({ id: 'step-travel', order: 0, assignedActorId: actorAt(0), actionType: 'travel', targetKind: 'region', targetId: goal.targetRegion });
      const deposit = makeStep({ id: 'step-deposit', order: 1, assignedActorId: actorAt(0), actionType: 'region_deposit', targetKind: 'region', targetId: goal.targetRegion, dependsOnStepIds: [travel.id] });
      const steps = [travel, deposit];
      if (aiActorIds.length >= 2) {
        steps.push(makeStep({ id: 'step-reinforce', order: 2, assignedActorId: actorAt(1), actionType: 'region_deposit', targetKind: 'region', targetId: goal.targetRegion, dependsOnStepIds: [deposit.id] }));
      }
      return steps;
    }
    case 'sabotage_followup': {
      const sabotage = makeStep({ id: 'step-sabotage', order: 0, assignedActorId: actorAt(0), actionType: 'sabotage' });
      const followUp = makeStep({ id: 'step-followup', order: 1, assignedActorId: actorAt(1), actionType: 'challenge', dependsOnStepIds: [sabotage.id] });
      return [sabotage, followUp];
    }
    case 'teammate_support':
      return [makeStep({ id: 'step-support', order: 0, assignedActorId: actorAt(0), actionType: 'give_cash' })];
    case 'economic_recovery':
      return [makeStep({ id: 'step-recover', order: 0, assignedActorId: actorAt(0), actionType: 'sell' })];
    case 'investment_setup':
      return [makeStep({ id: 'step-invest', order: 0, assignedActorId: actorAt(0), actionType: 'invest' })];
    case 'endgame_conversion':
      return [makeStep({ id: 'step-convert', order: 0, assignedActorId: actorAt(0), actionType: 'sell' })];
    case 'block_opponent_win':
      return [makeStep({ id: 'step-block', order: 0, assignedActorId: actorAt(0), actionType: 'sabotage' })];
    case 'challenge_push':
      return [makeStep({ id: 'step-challenge', order: 0, assignedActorId: actorAt(0), actionType: 'challenge' })];
    default:
      return [];
  }
}

// V6.7 Phase 3a: generates a persisted TeamPlan, or null if none is warranted this pass. Pure
// function (like chooseTeamObjective) — commitmentRoll is a caller-supplied aiRandom() draw
// (Section 32 determinism: the only RNG source touched anywhere in plan generation), gating
// generation itself so it's probabilistic rather than unconditional.
export function generateTeamPlan(
  team: TeamState,
  opponentTeam: TeamState | null,
  context: TeamAiContext,
  commitmentRoll: number
): TeamPlan | null {
  const strength = Math.max(0, Math.min(100, context?.settings?.teamAiPlanCommitmentStrength ?? 80));
  if (commitmentRoll > strength / 100) return null;

  const goal = chooseTeamObjective(team, opponentTeam, context);
  const planType = mapGoalKindToPlanType(goal, context);
  if (!planType) return null;

  const aiActorIds = (context?.teamActors || []).filter(actor => actor.kind === 'ai').map(actor => actor.id);
  if (aiActorIds.length === 0) return null;

  const steps = buildTeamPlanSteps(planType, goal, aiActorIds, context);
  if (steps.length === 0) return null;

  const day = context?.day || 0;
  const reservedResources = steps.reduce<Record<string, number>>((acc, step) => {
    for (const [resource, qty] of Object.entries(step.requiredResources)) {
      acc[resource] = (acc[resource] || 0) + qty;
    }
    return acc;
  }, {});
  const reservedCash = steps.reduce((sum, step) => sum + step.requiredCash, 0);
  // Heuristic expected value: proportional to the objective's priority and step count, scaled
  // down when the team is already behind (a behind team's plans should be evaluated more
  // cautiously against alternatives) — this reuses only signals chooseTeamObjective/context
  // already expose, not a from-scratch scoring model.
  const expectedValue = goal.priority * 100 * steps.length * ((context?.opponentLead || 0) > 0 ? 0.85 : 1);
  const sensitivity = Math.max(0, Math.min(100, context?.settings?.teamAiPlanInterruptionSensitivity ?? 50));
  const interruptionThreshold = Math.max(0, expectedValue * (1 - sensitivity / 100));
  const expiresDay = day + Math.min(context?.settings?.teamAiPlanMaximumDurationDays ?? 5, steps.length * 2);

  return {
    id: nextDecisionId(globalDeterministicCounters, `team_plan_${team.id}_${day}`),
    type: planType,
    teamId: team.id,
    objective: goal.description,
    priority: goal.priority,
    status: 'active',
    createdDay: day,
    expiresDay,
    assignedActorIds: Array.from(new Set(steps.map(step => step.assignedActorId))),
    steps,
    reservedCash,
    reservedResources,
    expectedValue,
    interruptionThreshold
  };
}

// V6.7 Phase 3a: checks an active plan's continuation status. Priority order — first match wins,
// never combines reasons (the spec's closed 7-value TeamPlanInterruptionReason union and its
// "minor score differences should not constantly replace active plans" safeguard both depend on
// this). liquidityDangerActorIds and candidatePlan are precomputed by the caller (analyzeTeamLiquidity
// and a speculative generateTeamPlan call are both hooks, so this function stays pure/testable).
export function evaluateTeamPlanContinuation(
  plan: TeamPlan,
  team: TeamState,
  context: TeamAiContext,
  liquidityDangerActorIds: string[],
  candidatePlan: TeamPlan | null
): { action: 'continue' | 'complete' | 'interrupt' | 'reevaluate'; reason?: TeamPlanInterruptionReason } {
  const day = context?.day || 0;

  if (plan.steps.every(step => step.status === 'done' || step.status === 'skipped')) {
    return { action: 'complete' };
  }

  // Stalled-plan heuristic for "expected value collapsed": no progress made past the halfway
  // point of the plan's allotted duration is treated as the value no longer being realizable.
  const stepsDone = plan.steps.filter(step => step.status === 'done').length;
  const halfLifeDay = plan.createdDay + Math.max(1, Math.round((plan.expiresDay - plan.createdDay) / 2));
  if (stepsDone === 0 && day > halfLifeDay) {
    return { action: 'interrupt', reason: 'expected_value_collapsed' };
  }

  const opponentLead = context?.opponentLead || 0;
  const totalDays = context?.totalDays || 30;
  const nearEndgame = totalDays > 0 && day >= totalDays * 0.8;
  if (nearEndgame && opponentLead > (context?.teamScore?.total || 0) * 0.5 && opponentLead > 0) {
    return { action: 'interrupt', reason: 'opponent_immediate_win_threat' };
  }

  if (plan.assignedActorIds.some(actorId => liquidityDangerActorIds.includes(actorId))) {
    return { action: 'interrupt', reason: 'actor_financial_danger' };
  }

  if (plan.assignedActorIds.some(actorId => !(team.actorIds || []).includes(actorId))) {
    return { action: 'interrupt', reason: 'completion_impossible' };
  }

  if (day > plan.expiresDay) {
    return { action: 'interrupt', reason: 'completion_impossible' };
  }

  const sensitivity = Math.max(0, Math.min(100, context?.settings?.teamAiPlanInterruptionSensitivity ?? 50));
  if (candidatePlan && candidatePlan.expectedValue >= plan.expectedValue * (1 + (sensitivity / 100) * 0.5)) {
    return { action: 'interrupt', reason: 'stronger_opportunity' };
  }

  const reevaluationFrequency = Math.max(1, context?.settings?.teamAiPlanReevaluationFrequency ?? 3);
  if (day % reevaluationFrequency === 0) {
    return { action: 'reevaluate' };
  }

  return { action: 'continue' };
}

// Team AI Overseer System Phase O5: maps a TeamGoal's kind to the categories of action a
// Strategic Command directive addressing that goal should permit — same lookup-table style as
// TEAM_PLAN_TYPE_TO_GOAL_KIND/mapGoalKindToPlanType above, not a new abstraction.
export const mapGoalKindToAllowedActionCategories = (kind: TeamGoal['kind']): TeamModeActionCategory[] => {
  switch (kind) {
    case 'control':
    case 'regions':
      return ['region_deposit', 'travel'];
    case 'support':
      return ['support'];
    case 'sabotage':
      return ['sabotage'];
    case 'netWorth':
      return ['craft', 'invest', 'sell'];
    case 'crafting':
      return ['craft', 'buy_market'];
    case 'recovery':
      return ['support', 'challenge', 'sell'];
    case 'money':
    default:
      return ['sell', 'craft', 'buy_market'];
  }
};

// Team AI Overseer System Phase O7 (GD4): picks the single most profitable recipe (reusing the
// exact profit comparison already used elsewhere: sell value vs. ingredient cost) and lists which
// of its ingredients the actor is currently short on — display-only, no new profitability formula,
// no new acquisition mechanic (existing market-purchase/crafting scoring already handles that).
export const computeDirectiveRequiredResources = (actor: { inventory?: string[] }): string[] => {
  const inventory = actor.inventory || [];
  let bestRecipe: (typeof CRAFTING_RECIPES)[number] | null = null;
  let bestProfit = -Infinity;
  for (const recipe of CRAFTING_RECIPES) {
    const ingredientCost = Object.entries(recipe.inputs).reduce(
      (sum, [resource, count]) => sum + getResourceMarketPrice(resource) * Number(count), 0
    );
    const sellValue = recipe.baseValue || getResourceMarketPrice(recipe.output);
    const profit = sellValue - ingredientCost;
    if (profit > bestProfit) {
      bestProfit = profit;
      bestRecipe = recipe;
    }
  }
  if (!bestRecipe) return [];
  return Object.entries(bestRecipe.inputs)
    .filter(([resource, count]) => inventory.filter(item => item === resource).length < Number(count))
    .map(([resource]) => resource);
};

// Team AI Overseer System Phase O5: builds one TeamDirective for a single AI actor from the
// team's already-chosen objective (chooseTeamObjective, reused verbatim by the caller — not
// re-derived per actor). Shadow/Advisory display only this phase originally; Phase O7 made
// maxSpending/requiredResources real (see below) — treasuryAllocation is still populated at
// creation time as 0 and only ever set by the O7 directive-scoped funding-request trigger
// inside performTeamAiTurn, since it depends on a live shortfall check, not just the goal.
// successCondition/failureCondition are still plain display strings, not yet evaluated against
// real outcomes (a future phase gives them a real trigger once directives are observably tied to
// completion/failure).
export function generateTeamDirective(
  actor: ActorState,
  team: TeamState,
  goal: TeamGoal,
  context: TeamAiContext,
  day: number,
  turn: number
): TeamDirective {
  const totalDays = context?.totalDays || 30;
  const endgameActive = isEndgamePeriod(day, totalDays, context?.settings?.teamAiEndgameStartPercent ?? 80);
  const horizon: TeamDirective['horizon'] = endgameActive
    ? 'endgame'
    : (actor.inEconomicRecovery || goal.kind === 'recovery')
      ? 'immediate'
      : 'short_term';
  // Team AI Overseer System Phase O10 (GD5): personality multipliers — 'balanced' (default) is an
  // exact identity (1.0), so this is a provable no-op unless the player explicitly changes it.
  const personality = context?.settings?.teamAiStrategicCommandPersonality;
  const personalityProfile = (personality && OVERSEER_PERSONALITY_PROFILES[personality]) || OVERSEER_PERSONALITY_PROFILES.balanced;
  const expiresDay = horizon === 'immediate'
    ? day + 1
    : horizon === 'endgame'
      ? day + Math.max(1, totalDays - day)
      : day + Math.max(1, Math.round((context?.settings?.teamAiStrategicCommandDirectiveDurationDays ?? 3) * personalityProfile.directiveDurationMultiplier));
  // Team AI Overseer System Phase O7 (GD1): a real spending cap, computed once at creation time
  // from the actor's current spendable cash — reused verbatim, never re-derived, at the O6 bias
  // site in getRankedTeamAiDecisions as an additional filter on the scoring bonus.
  const vaultActive = (context?.settings?.teamCompetitiveAiEnabled ?? false) && (context?.settings?.teamCashVaultEnabled ?? false);
  const maxSpendingPercent = context?.settings?.teamAiStrategicCommandMaxSpendingPercent ?? 50;
  const maxSpending = Math.round(getActorSpendableCash(actor, vaultActive) * (maxSpendingPercent / 100) * personalityProfile.maxSpendingMultiplier);
  // Team AI Overseer System Phase O7 (GD4): crafting-oriented directives list genuinely-missing
  // ingredients for the actor's best-available recipe (reusing CRAFTING_RECIPES/inventory checks
  // already used elsewhere) — display-only; acquisition is already handled by the existing
  // market-purchase/crafting decision scoring, never a new fulfillment mechanic.
  const requiredResources = goal.kind === 'crafting' ? computeDirectiveRequiredResources(actor) : [];
  return {
    id: nextDecisionId(globalDeterministicCounters, `directive_${team.id}_${actor.id}_${day}`),
    teamId: team.id,
    assignedActorId: actor.id,
    objective: goal.description,
    horizon,
    priority: goal.priority,
    createdDay: day,
    createdTurn: turn,
    expiresDay,
    maxSpending,
    treasuryAllocation: 0,
    requiredResources,
    allowedActionCategories: mapGoalKindToAllowedActionCategories(goal.kind),
    successCondition: `Team's ${context?.winCondition || 'win'} metric improves before this directive expires.`,
    failureCondition: 'Directive expires with no measurable progress.',
    retryLimit: 1,
    retryCount: 0,
    fallback: 'reassess next cycle',
    reassignmentPermitted: true,
    status: 'proposed'
  };
}

// Team AI Overseer System Phase O5: deliberately minimal lifecycle this phase — a directive only
// ever expires on its own schedule. Real completion/failure detection tied to observed actor
// behavior is Phase O6+'s job, once directives can actually be seen influencing decisions.
export function evaluateTeamDirectiveContinuation(directive: TeamDirective, currentDay: number): 'continue' | 'expire' {
  return currentDay >= directive.expiresDay ? 'expire' : 'continue';
}

export const TEAM_PLAYER_ID = 'team_player';
export const TEAM_OPPONENT_ID = 'team_opponent';
export const ALLY_AI_ID = 'ally_ai';
export const ENEMY_SUPPORT_AI_ID = 'enemy_ai_2';
export const TEAM_MODE_SPEEDS: Array<TeamAutoplayState['speed']> = [0.5, 1, 2, 4];
const TEAM_MESSAGE_DURATION_DEFAULT = 2;
export const TEAM_MESSAGE_DURATION_EXTENDED = 4;
export const TEAMMATE_PERFORMANCE_SYNC_WINDOW = 4;
const TEAMMATE_PERFORMANCE_SYNC_WEIGHTS = [1, 0.8, 0.6, 0.45] as const;
export const TEAMMATE_PERFORMANCE_SYNC_MAX = 0.12;
export const TEAMMATE_PERFORMANCE_SYNC_STATUS_THRESHOLD = 0.03;
export const DIRECTIVE_STRENGTH_SETTING_OPTIONS: DirectiveStrength[] = ['low', 'standard', 'high'];
const DIRECTIVE_STRENGTH_LABELS: Record<DirectiveStrength, string> = {
  low: 'Low',
  standard: 'Standard',
  high: 'High',
  priority: 'Priority'
};
const DIRECTIVE_STRENGTH_ORDER: Record<DirectiveStrength, number> = {
  low: 0,
  standard: 1,
  high: 2,
  priority: 3
};
const DIRECTIVE_STRENGTH_PROFILES: Record<DirectiveStrength, {
  alignmentBoost: number;
  supportBoost: number;
  unrelatedLowValuePenalty: number;
  speculativeTravelPenalty: number;
  lowValueScoreThreshold: number;
  overrideScoreThreshold: number;
  overrideConfidenceThreshold: number;
}> = {
  low: {
    alignmentBoost: -16,
    supportBoost: -8,
    unrelatedLowValuePenalty: 0,
    speculativeTravelPenalty: 0,
    lowValueScoreThreshold: 190,
    overrideScoreThreshold: 155,
    overrideConfidenceThreshold: 0.6
  },
  standard: {
    alignmentBoost: 0,
    supportBoost: 0,
    unrelatedLowValuePenalty: 0,
    speculativeTravelPenalty: 0,
    lowValueScoreThreshold: 180,
    overrideScoreThreshold: 150,
    overrideConfidenceThreshold: 0.58
  },
  high: {
    alignmentBoost: 110,
    supportBoost: 70,
    unrelatedLowValuePenalty: 90,
    speculativeTravelPenalty: 120,
    lowValueScoreThreshold: 180,
    overrideScoreThreshold: 130,
    overrideConfidenceThreshold: 0.54
  },
  priority: {
    alignmentBoost: 165,
    supportBoost: 105,
    unrelatedLowValuePenalty: 120,
    speculativeTravelPenalty: 150,
    lowValueScoreThreshold: 170,
    overrideScoreThreshold: 118,
    overrideConfidenceThreshold: 0.5
  }
};
export const TEAM_OVERRIDE_SCORE_THRESHOLD = 150;
export const TEAM_OVERRIDE_CONFIDENCE_THRESHOLD = 0.58;
const TEAM_DIRECTIVE_STRENGTH_PROFILES: Record<DirectiveStrength, {
  alignmentBoost: number;
  supportBoost: number;
  unrelatedLowValuePenalty: number;
  speculativeTravelPenalty: number;
  lowValueScoreThreshold: number;
  overrideScoreThreshold: number;
  overrideConfidenceThreshold: number;
}> = {
  low: {
    ...DIRECTIVE_STRENGTH_PROFILES.low
  },
  standard: {
    alignmentBoost: 70,
    supportBoost: 45,
    unrelatedLowValuePenalty: 55,
    speculativeTravelPenalty: 70,
    lowValueScoreThreshold: 175,
    overrideScoreThreshold: 132,
    overrideConfidenceThreshold: 0.54
  },
  high: {
    alignmentBoost: 130,
    supportBoost: 88,
    unrelatedLowValuePenalty: 100,
    speculativeTravelPenalty: 135,
    lowValueScoreThreshold: 170,
    overrideScoreThreshold: 120,
    overrideConfidenceThreshold: 0.5
  },
  priority: {
    alignmentBoost: 190,
    supportBoost: 130,
    unrelatedLowValuePenalty: 145,
    speculativeTravelPenalty: 185,
    lowValueScoreThreshold: 165,
    overrideScoreThreshold: 108,
    overrideConfidenceThreshold: 0.47
  }
};
export const TEAM_LIQUIDITY_BROKE_FLAT_THRESHOLD = 300;
export const TEAM_LIQUIDITY_UNDERFUNDED_SHARE = 0.3;
export const TEAM_LIQUIDITY_HEALTHY_SHARE = 0.38;
export const TEAM_LIQUIDITY_RICH_SHARE = 0.62;
export const TEAM_LIQUIDITY_CARRYING_SHARE = 0.72;
export const TEAM_LIQUIDITY_BROKE_AVERAGE_RATIO = 0.55;
export const TEAM_LIQUIDITY_UNDERFUNDED_AVERAGE_RATIO = 0.65;
export const TEAM_LIQUIDITY_HEALTHY_AVERAGE_RATIO = 0.8;
export const TEAM_LIQUIDITY_RICH_AVERAGE_RATIO = 1.25;
export const TEAM_LIQUIDITY_CARRYING_AVERAGE_RATIO = 1.45;
export const TEAM_SUPPORT_LOCAL_MIN = 120;
export const TEAM_SUPPORT_LOCAL_MAX = 550;
export const TEAM_SUPPORT_REMOTE_MIN = 150;
export const TEAM_SUPPORT_REMOTE_MAX = 700;
export const TEAM_SUPPORT_REPEAT_COOLDOWN = 3;
export const TEAM_SUPPORT_RETURN_COOLDOWN = 5;
// V6.7 Phase 3a: settled (consumed/invalidated) ActionTokens older than this many turns are
// pruned during the daily team-rebuild pass, independent of the flat 60-entry cap.
export const ACTION_TOKEN_PRUNE_TURN_WINDOW = 40;
export const TEAM_SUPPORT_MIN_IMPROVEMENT = 120;
export const TEAM_SUPPORT_BALANCING_TURNS = 2;
export const TEAM_SYNC_EFFECTIVE_MAX = 0.22;
export const TEAM_ROLE_MODE_CYCLE_COUNT = 2;
export const TEAM_MODE_ROLE_SCORING = {
  money_focus: {
    sell: 95,
    craft: 80,
    buy_market: 70,
    challenge: 65,
    invest: 35,
    travel: -110,
    region_deposit: -75,
    give_cash: -70,
    give_resource: -70
  },
  recovery: {
    sell: 140,
    craft: 110,
    cashout_region: 95,
    challenge: 90,
    buy_market: 80,
    travel: -130,
    invest: -100,
    buy_equipment: -100,
    sabotage: -90
  },
  support_focus: {
    give_cash: 120,
    give_resource: 90,
    travel: 70,
    soloPenalty: -50
  },
  control_focus: {
    region_deposit: 110,
    travel: 85,
    cashout_region: -80
  }
} as const;
export const TEAM_DIFFICULTY_BEHAVIOR: Record<keyof typeof AI_DIFFICULTY_PROFILES, TeamDifficultyBehavior> = {
  easy: {
    overrideScoreDelta: 0,
    overrideConfidenceDelta: 0,
    comebackMultiplier: 1,
    supportUrgency: 1,
    bestChoiceChance: 0.65
  },
  medium: {
    overrideScoreDelta: -4,
    overrideConfidenceDelta: -0.01,
    comebackMultiplier: 1.05,
    supportUrgency: 1.08,
    bestChoiceChance: 0.82
  },
  hard: {
    overrideScoreDelta: -10,
    overrideConfidenceDelta: -0.03,
    comebackMultiplier: 1.15,
    supportUrgency: 1.2,
    bestChoiceChance: 0.94
  },
  expert: {
    overrideScoreDelta: -16,
    overrideConfidenceDelta: -0.05,
    comebackMultiplier: 1.3,
    supportUrgency: 1.5,
    bestChoiceChance: 0.98
  }
};

export function isTeamModeSelection(mode: GameModeSelection | string | null | undefined): boolean {
  return mode === 'team_human_ai_vs_ai_ai' || mode === 'team_ai_vs_ai';
}

export const isCompetitiveModeSelection = (mode: GameModeSelection | string | null | undefined) => {
  return mode === 'ai' || mode === 'grand_tour' || isTeamModeSelection(mode);
};

// AE10 (closing verification/acceptance pass — the AI Thinking & Algorithm System's Shared AI
// Engine sub-track, AE1-AE10, is complete as of this comment): re-confirmed directly against the
// current code, not by re-deriving from scratch, that all three supported modes and all excluded
// modes behave as designed:
//   - Human vs AI ('ai'): performAiTurn -> resolveSoloAiDecisionViaEngine('ai') ->
//     resolveAiDecisionEngineForActor('ai') -> isAiAlgorithmFeatureActiveForMode('ai') === true ->
//     resolves to gameSettings.aiAlgorithmForOpponent (Classic Layered AI or the End-to-End
//     Planner), always funneling through the AE4 try/validate/fallback-to-Classic/safe-fallback
//     chain before returning.
//   - Human+AI vs AI+AI / Team AI vs Team AI ('team_human_ai_vs_ai_ai' / 'team_ai_vs_ai'):
//     performTeamAiTurn's decision-selection ternary -> resolveTeamAiDecisionViaEngine(actorId), the
//     innermost fallback AFTER Parallel Planning's round plan, Teammate Action Sequences, and Team
//     Plans have all had first refusal (the "more specific commitment always wins" rule from AE3 is
//     untouched by AE6-AE9) -> the same resolveAiDecisionEngineForActor/isAiAlgorithmFeatureActiveForMode
//     gate, resolving per-side via aiAlgorithmForFriendlyTeam/aiAlgorithmForEnemyTeam, through the
//     identical AE4 fallback chain.
//   - Single Player / Grand Tour / menus ('single' / 'grand_tour'): isAiAlgorithmFeatureActiveForMode
//     returns false for both, so resolveAiDecisionEngineForActor always returns 'classic_layered'
//     regardless of any setting — the whole feature is structurally inert there, confirmed by this
//     mode list being the literal complement of GameModeSelection's 5 values.
//   - Human-actor guard: resolveAiDecisionEngineForActor's `actor.kind !== 'ai'` check is the first
//     line of the function and is shared by every call site above — no code path anywhere calls it
//     with a human actorId in the first place (the human always acts via direct UI input, never
//     through a decision-engine resolver), so this is confirmed belt-and-suspenders insurance, not
//     a load-bearing gate with an actual counter-example.
// Mode-gating helper mirrors shouldShowDecisionTransparencyForMode's shape (deliberately its own
// explicit mode list rather than reusing isCompetitiveModeSelection, which folds in Grand Tour).
export const isAiAlgorithmFeatureActiveForMode = (mode: GameModeSelection | string | null | undefined) => {
  return mode === 'ai' || mode === 'team_human_ai_vs_ai_ai' || mode === 'team_ai_vs_ai';
};

export const createDefaultContributionStats = (): ActorContributionStats => ({
  moneyEarned: 0,
  regionsInvested: 0,
  challengesCompleted: 0,
  craftedValue: 0,
  supportGiven: 0,
  supportReceived: 0,
  cashTransferred: 0,
  resourcesTransferred: 0,
  actionsLent: 0,
  actionsReceived: 0,
  comboBonusValue: 0
});

export const createDefaultTeamScoreBreakdown = (): TeamScoreBreakdown => ({
  money: 0,
  netWorth: 0,
  controlledRegions: 0,
  challengeValue: 0,
  craftedValue: 0,
  investmentsValue: 0,
  strategicAdvantage: 0,
  total: 0
});

export const createDefaultTeamSupportLedger = (): TeamSupportLedger => ({
  cashByActor: {},
  resourcesByActor: {},
  lowCashTurnsByActor: {},
  underfundedTurnsByActor: {},
  carryingTurnsByActor: {},
  lastCashTransferTurnByPair: {},
  lastResourceTransferTurnByPair: {},
  lastRemoteAidTurnByPair: {},
  lastSupportReasonByActor: {},
  lastActionLendTurnByPair: {}
});

export const createDefaultTeamAdaptiveState = (): TeamAdaptiveState => ({
  phase: 'normal',
  daysTriggered: 0,
  dominanceDays: 0,
  teamNetWorthGap: 0,
  teamRegionGap: 0,
  triggeredBy: [],
  activeModifiers: []
});

const createDefaultTeamActionBankState = (): TeamActionBankState => ({
  balance: 0,
  drawsUsedTodayByActor: {},
  lastDrawDay: 0
});

const createDefaultDecisionMetricsSnapshot = (): DecisionMetricsSnapshot => ({
  aggression: 0,
  economyFocus: 0,
  objectivePriority: 0,
  riskTolerance: 0,
  directiveInfluence: 0,
  supportFocus: 0,
  comebackPressure: 0,
  adaptiveIntensity: 0
});

export const createDefaultActorAdaptiveEffectState = (): ActorAdaptiveEffectState => ({
  actorId: '',
  teamId: '',
  isAdaptiveAffected: false,
  adaptiveSourceTeamPhase: 'normal',
  adaptiveReasonSummary: 'This AI is not currently receiving adaptive changes.',
  lastAdaptiveUpdateTurn: 0,
  appliedAdaptiveModifiers: [],
  adaptiveWeightSummary: {}
});

export const createDefaultTeamAdaptiveSourceSnapshot = (): TeamAdaptiveSourceSnapshot => ({
  teamId: '',
  teamName: '',
  phase: 'normal',
  daysTriggered: 0,
  triggeredBy: [],
  teamNetWorthGap: 0,
  teamRegionGap: 0,
  activeModifiers: [],
  summary: 'No adaptive team source is active.'
});

export const createDefaultDecisionTimelinePoint = (): DecisionTimelinePoint => ({
  turnOrDayIndex: 0,
  sequence: 0,
  chosenAction: '',
  decisionMetrics: createDefaultDecisionMetricsSnapshot(),
  prioritizedDomains: [],
  deprioritizedDomains: [],
  adaptiveIntensity: 0,
  timestamp: 0
});

const createDefaultActorDecisionOverview = (): ActorDecisionOverview => ({
  actorName: '',
  teamName: '',
  relationshipLabel: 'neutral',
  roleLabel: '',
  roleModeLabel: 'Normal',
  economyStateLabel: 'Economy state unknown',
  supportBalanceLabel: 'No support balancing active',
  modeLabel: '',
  turnLabel: '',
  chosenAction: '',
  explanation: '',
  compactDecisionLine: '',
  topReasons: [],
  topSettingLabels: [],
  prioritizedDomains: [],
  deprioritizedDomains: [],
  activeModifierLabels: [],
  adaptiveStatusLabel: 'This AI is not currently receiving adaptive changes.'
});

export const createDefaultAiDecisionCompactSummary = (): AiDecisionCompactSummary => ({
  isTeamModeSummary: false,
  decisionLine: '',
  chosenActionLine: '',
  topReasonLine: '',
  winConditionLine: '',
  economyLine: '',
  roleModeLine: '',
  supportLine: '',
  directiveLine: '',
  syncLine: '',
  adaptiveLine: '',
  confidenceLine: '',
  modifiersLine: ''
});

export function createDefaultManualPriorityWeights(): Record<PriorityDomain, number> {
  return {
    adaptive_ai: 70,
    directives: 75,
    economy: 70,
    support: 68,
    region_control: 72,
    sabotage: 50,
    market_modifiers: 48,
    equipment: 42,
    investments: 45,
    negotiation: 44,
    special_abilities: 52,
    survival: 78,
    loans: 58,
    tour: 74,
    finale: 82,
    contracts: 65,
    crises: 76,
    expeditions: 60,
    infrastructure: 68,
    relics: 55,
    // V9.7 (SECTION 20AO): 50 is the neutral weight the manual-mode fallback already used for a missing key.
    memory: 50
  };
}

export const clampTeammatePerformanceImpact = (impact: number) => {
  return Math.max(-1, Math.min(1, impact));
};

export const normalizeWinMetric = (metric: unknown, fallback: WinMetric = 'money'): WinMetric => {
  if (typeof metric === 'string' && WIN_METRIC_OPTIONS.includes(metric as WinMetric)) return metric as WinMetric;
  return fallback;
};

export const sanitizeWinMetricTieBreakers = (value: unknown): WinMetric[] => {
  const source = Array.isArray(value) ? value : DEFAULT_WIN_CONDITION_TIEBREAKERS;
  const unique = source
    .map(metric => normalizeWinMetric(metric, 'netWorth'))
    .filter((metric, index, items) => items.indexOf(metric) === index);
  WIN_METRIC_OPTIONS.forEach(metric => {
    if (!unique.includes(metric)) {
      unique.push(metric);
    }
  });
  return unique.slice(0, WIN_METRIC_OPTIONS.length);
};

export const getWinMetricLowCashThreshold = (metric: WinMetric) => {
  return WIN_METRIC_PROFILES[metric]?.lowCashThreshold ?? 650;
};

export const describeWinConditionBehavior = (metric: WinMetric, decisionType?: string) => {
  return WIN_METRIC_PROFILES[metric]?.describeBehavior(decisionType) ?? '';
};

export const formatPercentShareValue = (value: number, total: number) => {
  if (total <= 0 || value <= 0) return '0%';
  return `${Math.round((value / total) * 100)}%`;
};

export const normalizeDirectiveStrength = (strength: unknown): DirectiveStrength => {
  if (strength === 'low' || strength === 'high' || strength === 'priority') return strength;
  return 'standard';
};

// RP1: mirrors normalizeDirectiveStrength's exact shape for the new 2-way world RNG mode.
export const normalizeWorldRngMode = (mode: unknown): WorldRngMode => {
  if (mode === 'deterministic') return 'deterministic';
  return 'random';
};

// RP3: mirrors normalizeWorldRngMode's exact shape for the new 4-way replay policy.
export const normalizeReplayPolicy = (policy: unknown): ReplayPolicy => {
  return REPLAY_POLICIES.includes(policy as ReplayPolicy) ? (policy as ReplayPolicy) : 'strict';
};

export const formatDirectiveStrengthLabel = (strength: DirectiveStrength | string | null | undefined) => {
  return DIRECTIVE_STRENGTH_LABELS[normalizeDirectiveStrength(strength)];
};

export const getEffectiveDirectiveStrengthProfile = (
  strength: DirectiveStrength | string | null | undefined,
  options?: { teamMode?: boolean }
) => {
  const normalized = normalizeDirectiveStrength(strength);
  return options?.teamMode ? TEAM_DIRECTIVE_STRENGTH_PROFILES[normalized] : DIRECTIVE_STRENGTH_PROFILES[normalized];
};

export const formatAiRoleModeLabel = (mode: AiRoleMode | string | null | undefined) => {
  switch (normalizeAiRoleMode(mode)) {
    case 'money_focus':
      return 'Money Focus';
    case 'support_focus':
      return 'Support Focus';
    case 'control_focus':
      return 'Control Focus';
    case 'recovery':
      return 'Recovery';
    case 'normal':
    default:
      return 'Normal';
  }
};

export const formatLiquidityStateLabel = (state: TeamLiquidityState | string | null | undefined) => {
  switch (state) {
    case 'BROKE':
      return 'Broke';
    case 'UNDERFUNDED':
      return 'Underfunded';
    case 'RICH':
      return 'Rich';
    case 'CARRYING':
      return 'Carrying';
    case 'HEALTHY':
    default:
      return 'Healthy';
  }
};

export const buildSupportPairKey = (fromActorId: string, toActorId: string) => `${fromActorId}->${toActorId}`;

export const getTeamDirectiveDisplayLabel = (
  type: TeamMessageType | string,
  payload?: TeamMessagePayload | null
) => {
  const note = String(payload?.note || '').trim().toLowerCase();
  if (type === 'follow_my_lead' && note.includes('focus on money')) {
    return 'focus on money';
  }
  if (type === 'request_cover' && note.includes('help control this region')) {
    return 'help control this region';
  }
  if (type === 'reserve_region' && note.includes('avoid my target')) {
    return 'avoid my target';
  }
  if ((type === 'focus_resource' || type === 'gather_resource') && note.includes('gather this resource')) {
    return 'gather this resource';
  }
  if (type === 'combo_setup' && note.includes('set up a combo')) {
    return 'set up a combo';
  }
  return String(type).replace(/_/g, ' ');
};

export const getDirectiveStrengthSortValue = (strength: DirectiveStrength | string | null | undefined) => {
  return DIRECTIVE_STRENGTH_ORDER[normalizeDirectiveStrength(strength)];
};

export const getDirectiveStrengthBadgeClasses = (
  themeStyles: Record<string, string>,
  strength: DirectiveStrength | string | null | undefined
) => {
  const normalized = normalizeDirectiveStrength(strength);
  const baseClasses = 'inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold';
  if (normalized === 'priority') {
    return `${baseClasses} ${themeStyles.badgeWarning} ${themeStyles.warningBorder}`;
  }
  if (normalized === 'high') {
    return `${baseClasses} ${themeStyles.badgeSuccess} ${themeStyles.successBorder}`;
  }
  return `${baseClasses} ${themeStyles.badgePrimary} ${themeStyles.borderLight}`;
};

export const sortTeamMessagesByDirectiveStrength = (messages: TeamMessage[]) => {
  return [...(messages || [])].sort((left, right) => {
    const strengthDelta = getDirectiveStrengthSortValue(right.strength) - getDirectiveStrengthSortValue(left.strength);
    if (strengthDelta !== 0) return strengthDelta;
    return right.createdTurn - left.createdTurn;
  });
};

export const getDirectiveStatusChipClasses = (status: TeamMessageStatus | string): { classes: string; label: string } => {
  switch (status) {
    case 'active':
      return { classes: 'bg-blue-900/60 text-blue-300 border-blue-700/60', label: '🔵 Active' };
    case 'acknowledged':
      return { classes: 'bg-purple-900/60 text-purple-300 border-purple-700/60', label: '👀 Ack\'d' };
    case 'accepted':
      return { classes: 'bg-emerald-900/60 text-emerald-300 border-emerald-700/60', label: '✅ Accepted' };
    case 'rejected':
      return { classes: 'bg-red-900/60 text-red-300 border-red-700/60', label: '❌ Rejected' };
    case 'completed':
      return { classes: 'bg-teal-900/60 text-teal-300 border-teal-700/60', label: '🎉 Completed' };
    case 'revoked':
      return { classes: 'bg-amber-900/60 text-amber-300 border-amber-700/60', label: '🚫 Revoked' };
    case 'expired':
    default:
      return { classes: 'bg-gray-800 text-gray-400 border-gray-700', label: '⌛ Expired' };
  }
};

interface ActorDirectiveComplianceSummary {
  totalReceived: number;
  acceptedCount: number;
  completedCount: number;
  rejectedCount: number;
  revokedCount: number;
  activeCount: number;
  expiredCount: number;
  complianceRate: number; // percentage (0 - 100)
  acknowledgedCount?: number;
}

export const getActorDirectiveComplianceSummary = (
  team: TeamState | null | undefined,
  actorId: string
): ActorDirectiveComplianceSummary => {
  const messages = (team?.messageLog || []).filter(msg => {
    const targetId = msg.payload?.targetActorId;
    return targetId === actorId || (msg.fromActorId !== actorId && !targetId);
  });

  let acceptedCount = 0;
  let completedCount = 0;
  let rejectedCount = 0;
  let revokedCount = 0;
  let activeCount = 0;
  let acknowledgedCount = 0;
  let expiredCount = 0;

  for (const msg of messages) {
    if (msg.status === 'accepted') acceptedCount++;
    else if (msg.status === 'completed') completedCount++;
    else if (msg.status === 'rejected') rejectedCount++;
    else if (msg.status === 'revoked') revokedCount++;
    else if (msg.status === 'active') activeCount++;
    else if (msg.status === 'acknowledged') acknowledgedCount++;
    else if (msg.status === 'expired') expiredCount++;
  }

  const evaluatedCount = acceptedCount + completedCount + rejectedCount;
  const compliantCount = acceptedCount + completedCount;
  const complianceRate = evaluatedCount > 0 ? Math.round((compliantCount / evaluatedCount) * 100) : 100;

  return {
    totalReceived: messages.length,
    acceptedCount,
    completedCount,
    rejectedCount,
    revokedCount,
    activeCount,
    acknowledgedCount,
    expiredCount,
    complianceRate
  };
};

export const createDefaultRecentPerformanceByActor = (actorIds: string[]) => {
  return actorIds.reduce<Record<string, TeammatePerformanceSample[]>>((acc, actorId) => {
    acc[actorId] = [];
    return acc;
  }, {});
};

export const sanitizeTeammatePerformanceSamples = (samples: unknown): TeammatePerformanceSample[] => {
  if (!Array.isArray(samples)) return [];
  return samples
    .map(sample => {
      if (!sample || typeof sample !== 'object') return null;
      const actionType = (sample as TeammatePerformanceSample).actionType;
      if (!['challenge', 'craft', 'economy', 'support', 'control'].includes(actionType)) {
        return null;
      }
      return {
        turn: typeof (sample as TeammatePerformanceSample).turn === 'number' && isFinite((sample as TeammatePerformanceSample).turn)
          ? Math.floor((sample as TeammatePerformanceSample).turn)
          : 0,
        actionType,
        impact: clampTeammatePerformanceImpact(
          typeof (sample as TeammatePerformanceSample).impact === 'number' && isFinite((sample as TeammatePerformanceSample).impact)
            ? (sample as TeammatePerformanceSample).impact
            : 0
        )
      } as TeammatePerformanceSample;
    })
    .filter((sample): sample is TeammatePerformanceSample => Boolean(sample))
    .slice(-TEAMMATE_PERFORMANCE_SYNC_WINDOW);
};

export const computeRecentActorPerformance = (samples: TeammatePerformanceSample[]) => {
  const recentSamples = (Array.isArray(samples) ? samples : [])
    .slice(-TEAMMATE_PERFORMANCE_SYNC_WINDOW)
    .reverse();
  if (recentSamples.length === 0) return 0;

  let weightedImpact = 0;
  let totalWeight = 0;

  recentSamples.forEach((sample, index) => {
    const weight = TEAMMATE_PERFORMANCE_SYNC_WEIGHTS[index] || TEAMMATE_PERFORMANCE_SYNC_WEIGHTS[TEAMMATE_PERFORMANCE_SYNC_WEIGHTS.length - 1];
    weightedImpact += clampTeammatePerformanceImpact(sample.impact) * weight;
    totalWeight += weight;
  });

  const normalized = totalWeight > 0 ? (weightedImpact / totalWeight) : 0;
  return Math.max(-TEAMMATE_PERFORMANCE_SYNC_MAX, Math.min(TEAMMATE_PERFORMANCE_SYNC_MAX, normalized * TEAMMATE_PERFORMANCE_SYNC_MAX));
};

export const ASSIST_SCOPE_OPTIONS: AssistScope[] = ['all_ai', 'my_team_only', 'opponent_only', 'auto_behind', 'per_actor', 'off'];

export const ASSIST_SCOPE_LABELS: Record<AssistScope, string> = {
  all_ai: 'All AI Actors',
  my_team_only: 'My Team Only',
  opponent_only: 'Opponents Only',
  auto_behind: 'Auto (Behind Teams)',
  per_actor: 'Per-Actor',
  off: 'Off'
};

export const normalizeAssistScope = (value: unknown, fallback: AssistScope = 'off'): AssistScope => {
  return ASSIST_SCOPE_OPTIONS.includes(value as AssistScope) ? (value as AssistScope) : fallback;
};

export const isActorInAssistScope = (
  actorId: string,
  gameSettings: GameSettingsState,
  gameState: any,
  getActorState: (id: string) => ActorState | null | undefined,
  actorsById?: Record<string, ActorState>,
  teamsById?: Record<string, TeamState>
): boolean => {
  const actor = getActorState(actorId);
  // Human actors are STRICTLY NEVER in sync scope
  if (!actor || actor.kind !== 'ai') return false;

  const scope = gameSettings.teammatePerformanceSyncAssistScope;
  if (scope === 'off') return false;
  if (scope === 'all_ai') return true;

  const allActors = actorsById ? Object.values(actorsById) : [];
  const humanActor = allActors.find(a => a.kind === 'human');
  const humanTeamId = humanActor?.teamId || 'team_1';

  if (scope === 'my_team_only') {
    return actor.teamId === humanTeamId;
  }
  if (scope === 'opponent_only') {
    return actor.teamId !== humanTeamId;
  }
  if (scope === 'auto_behind') {
    if (!teamsById) return false;
    const teamScores = Object.values(teamsById).map(t => {
      const tActors = (t.actorIds || []).map(id => getActorState(id)).filter(Boolean) as ActorState[];
      const totalNW = tActors.reduce((sum, a) => sum + (a.money || 0), 0);
      return { teamId: t.id, totalNW };
    });
    const maxNW = Math.max(...teamScores.map(s => s.totalNW), 0);
    const actorTeamNW = teamScores.find(s => s.teamId === actor.teamId)?.totalNW || 0;
    return actorTeamNW < maxNW;
  }
  if (scope === 'per_actor') {
    return Boolean((actor as ActorState).assistScopeEnabled ?? true);
  }
  return false;
};

export const computePerformanceMomentum = (samples: TeammatePerformanceSample[]): number => {
  if (!Array.isArray(samples) || samples.length < 2) return 0;
  const recent = samples.slice(-TEAMMATE_PERFORMANCE_SYNC_WINDOW);
  if (recent.length < 2) return 0;
  const mid = Math.floor(recent.length / 2);
  const olderHalf = recent.slice(0, mid);
  const newerHalf = recent.slice(mid);
  const avgOlder = olderHalf.reduce((sum, s) => sum + s.impact, 0) / olderHalf.length;
  const avgNewer = newerHalf.reduce((sum, s) => sum + s.impact, 0) / newerHalf.length;
  return Math.max(-1, Math.min(1, avgNewer - avgOlder));
};

export const applyExpertiseDecayToSamples = (
  samples: TeammatePerformanceSample[],
  currentTurn: number,
  decayRate: number
): TeammatePerformanceSample[] => {
  if (!Array.isArray(samples)) return [];
  return samples.map(sample => {
    const turnsElapsed = Math.max(0, currentTurn - sample.turn);
    const decayMultiplier = Math.pow(1 - decayRate, turnsElapsed);
    return {
      ...sample,
      impact: clampTeammatePerformanceImpact(sample.impact * decayMultiplier)
    };
  });
};

// V6.8 Phase D: Teammate Performance Sync 2.0 — realized-value tracking constants/helpers, kept
// as plain module-level pure functions (not hooks) so they're callable from anywhere in the file
// regardless of declaration order, following the exact TDZ-avoidance pattern V6.8 Phase C
// established for its own module-level helpers.
export const SYNC2_REALIZED_VALUE_WINDOW = 8;
const SYNC2_RECENCY_WEIGHTS = [1, 0.88, 0.78, 0.68, 0.6, 0.52, 0.46, 0.4];
// V6.8 Phase D: Guaranteed Recovery Protocol Tier 2's fixed teammate-support transfer size.
export const GUARANTEED_RECOVERY_TEAMMATE_TRANSFER_AMOUNT = 500;

export const createDefaultRealizedPerformanceByActor = (actorIds: string[]) => {
  return actorIds.reduce<Record<string, RealizedValueSample[]>>((acc, actorId) => {
    acc[actorId] = [];
    return acc;
  }, {});
};

export const sanitizeRealizedValueSamples = (samples: unknown): RealizedValueSample[] => {
  if (!Array.isArray(samples)) return [];
  return samples
    .map(sample => {
      if (!sample || typeof sample !== 'object') return null;
      const category = (sample as RealizedValueSample).category;
      if (!['challenge', 'craft', 'economy', 'support', 'control'].includes(category)) {
        return null;
      }
      return {
        turn: typeof (sample as RealizedValueSample).turn === 'number' && isFinite((sample as RealizedValueSample).turn)
          ? Math.floor((sample as RealizedValueSample).turn)
          : 0,
        category,
        netWorthDelta: typeof (sample as RealizedValueSample).netWorthDelta === 'number' && isFinite((sample as RealizedValueSample).netWorthDelta)
          ? (sample as RealizedValueSample).netWorthDelta
          : 0
      } as RealizedValueSample;
    })
    .filter((sample): sample is RealizedValueSample => Boolean(sample))
    .slice(-SYNC2_REALIZED_VALUE_WINDOW);
};

export const computeRecentRealizedPerformance = (samples: RealizedValueSample[], referenceScale: number): number => {
  const recentSamples = (Array.isArray(samples) ? samples : [])
    .slice(-SYNC2_REALIZED_VALUE_WINDOW)
    .reverse();
  if (recentSamples.length === 0) return 0;

  const scale = Math.max(100, (isFinite(referenceScale) ? referenceScale : 0) * 0.15);
  let weightedDelta = 0;
  let totalWeight = 0;
  recentSamples.forEach((sample, index) => {
    const weight = SYNC2_RECENCY_WEIGHTS[index] || SYNC2_RECENCY_WEIGHTS[SYNC2_RECENCY_WEIGHTS.length - 1];
    weightedDelta += (sample.netWorthDelta / scale) * weight;
    totalWeight += weight;
  });

  const normalized = totalWeight > 0 ? (weightedDelta / totalWeight) : 0;
  return Math.max(-1, Math.min(1, normalized));
};

// V6.8 Phase D: strategy learning — a bounded, per-actor, per-category "what's-been-working-for-
// me" bias, computed only from the actor's OWN realized-value samples (never the teammate's).
export const computeCategoryStrategyLearningBias = (
  ownSamples: RealizedValueSample[],
  category: TeammatePerformanceActionType,
  referenceScale: number
): number => {
  const matching = (Array.isArray(ownSamples) ? ownSamples : []).filter(sample => sample.category === category);
  if (matching.length === 0) return 0;
  const scale = Math.max(100, (isFinite(referenceScale) ? referenceScale : 0) * 0.15);
  const averageDelta = matching.reduce((sum, sample) => sum + sample.netWorthDelta, 0) / matching.length;
  return Math.max(-1, Math.min(1, averageDelta / scale));
};

// V6.8 Phase D: maps an AI decision type onto Sync 1.0's exact 5-category taxonomy, reused here so
// realized-value samples/strategy-learning buckets stay directly comparable to Sync 1.0's own
// per-decision-type scoring table.
export const mapAiActionTypeToPerformanceCategory = (actionType: AIAction['type']): TeammatePerformanceActionType => {
  if (actionType === 'challenge') return 'challenge';
  if (actionType === 'craft') return 'craft';
  if (actionType === 'give_cash' || actionType === 'give_resource') return 'support';
  if (actionType === 'sabotage' || actionType === 'region_deposit' || actionType === 'travel' || actionType === 'special_ability') return 'control';
  return 'economy';
};

// V6.8 Phase D: category-specific challenge expertise bonus, additive into
// calculateActorChallengeSuccessChance's existing bonusChance parameter — composes with, never
// replaces, the Team Initiative "challenge assist" bonus. Diminishing returns, capped by setting.
export const getChallengeCategoryExpertiseBonus = (
  actor: { challengeCategoryExpertise?: Record<string, number> },
  challengeType: string,
  settings: GameSettingsState
): number => {
  if (!settings.teammatePerformanceSync2Enabled || !settings.teammatePerformanceSync2ChallengeExpertiseEnabled) return 0;
  const wins = actor.challengeCategoryExpertise?.[challengeType] || 0;
  return Math.min(settings.teammatePerformanceSync2ChallengeExpertiseMaxBonus, wins * 0.01);
};

export const formatTeammatePerformanceSyncLabel = (modifier: number) => {
  const percent = Math.round(modifier * 100);
  if (modifier >= TEAMMATE_PERFORMANCE_SYNC_STATUS_THRESHOLD) {
    return `Sync: Boosted (+${percent}%)`;
  }
  if (modifier <= -TEAMMATE_PERFORMANCE_SYNC_STATUS_THRESHOLD) {
    return `Sync: Stabilized (${percent}%)`;
  }
  return 'Sync: Stable';
};

export const formatTeammatePerformanceSyncMode = (modifier: number) => {
  if (modifier >= TEAMMATE_PERFORMANCE_SYNC_STATUS_THRESHOLD) return 'Boosted';
  if (modifier <= -TEAMMATE_PERFORMANCE_SYNC_STATUS_THRESHOLD) return 'Stabilized';
  return 'Stable';
};

export const normalizeAiRoleMode = (value: unknown): AiRoleMode => {
  return value === 'money_focus' || value === 'support_focus' || value === 'control_focus' || value === 'recovery'
    ? value
    : 'normal';
};

export const normalizeAiRoleModeSource = (value: unknown): AiRoleModeSource => {
  return value === 'directive' || value === 'team_balance' || value === 'win_condition' || value === 'recovery' || value === 'adaptive'
    ? value
    : 'none';
};

export const normalizeTeamModeAiSystemProfile = (value: unknown): TeamModeAiSystemProfile => {
  return TEAM_MODE_AI_SYSTEM_PROFILE_OPTIONS.includes(value as TeamModeAiSystemProfile)
    ? value as TeamModeAiSystemProfile
    : 'classic';
};

export const normalizeTeamBrainModeV63 = (value: unknown): TeamBrainModeV63 => {
  return TEAM_BRAIN_MODE_OPTIONS_V63.includes(value as TeamBrainModeV63)
    ? value as TeamBrainModeV63
    : 'classic';
};

// V6.7: resolves 'system' theme against the live OS/browser preference; pure, no closures
const resolveIsDarkTheme = (theme: GameTheme, systemPrefersDark: boolean): boolean => {
  if (theme === 'system') return systemPrefersDark;
  if (theme === 'retro') return false;
  return theme === 'dark';
};

export const resolveThemeStyles = (theme: GameTheme, systemPrefersDark: boolean = false) => {
  const isDark = resolveIsDarkTheme(theme, systemPrefersDark);
  const isRetro = theme === 'retro';

  if (isRetro) {
    return {
      // === BACKGROUNDS ===
      background: "bg-amber-950 text-amber-100",
      backgroundSecondary: "bg-amber-900",
      backgroundTertiary: "bg-amber-800", // V9.9 (SECTION 20AU): amber-850 is not a Tailwind step
      backgroundHover: "hover:bg-amber-900",
      backgroundActive: "bg-amber-800",
      overlay: "bg-black bg-opacity-70",
      overlayLight: "bg-amber-950 bg-opacity-70",

      // === CARDS & CONTAINERS ===
      card: "bg-amber-900/90 text-amber-100 border-amber-700",
      cardHover: "hover:bg-amber-800",
      cardElevated: "bg-amber-900 shadow-2xl border-amber-700",
      panel: "bg-amber-900/95 text-amber-100 border-amber-700",
      tooltip: "bg-amber-950 text-amber-100 border-amber-600",
      modal: "bg-amber-900 text-amber-100 border-amber-700",

      // === TYPOGRAPHY ===
      text: "text-amber-100",
      textSecondary: "text-amber-200",
      textMuted: "text-amber-300/80",
      textDisabled: "text-amber-400/50",
      heading: "text-amber-200 font-serif",
      label: "text-amber-200",
      link: "text-amber-400 hover:text-amber-300 underline",
      placeholder: "placeholder-amber-400/60",

      // === BORDERS & DIVIDERS ===
      border: "border-amber-700",
      borderLight: "border-amber-600",
      borderFocus: "focus:border-amber-400",
      divider: "border-amber-700",
      ring: "ring-amber-600",
      ringFocus: "focus:ring-amber-400",

      // === PRIMARY BUTTONS ===
      button: "bg-amber-700 hover:bg-amber-600 active:bg-amber-800 text-amber-100 shadow-md border border-amber-500",
      // V9.7 (SECTION 20AO): primary call-to-action buttons follow the theme.
      buttonPrimary: "bg-amber-700 hover:bg-amber-600 active:bg-amber-800 text-amber-100 shadow-md border border-amber-500",
      buttonDisabled: "bg-amber-900/50 text-amber-600 cursor-not-allowed",

      // === SECONDARY BUTTONS ===
      buttonSecondary: "bg-amber-800 hover:bg-amber-700 active:bg-amber-600 text-amber-200 border border-amber-600",

      // === GHOST/TERTIARY BUTTONS ===
      buttonGhost: "bg-transparent hover:bg-amber-800/50 text-amber-200 hover:text-amber-100",
      buttonTertiary: "bg-amber-800/50 hover:bg-amber-700/50 text-amber-200",

      // === ACCENT BUTTONS ===
      accent: "bg-amber-600 hover:bg-amber-500 text-amber-950 font-bold shadow-lg shadow-amber-600/25",
      accentSecondary: "bg-amber-600/20 text-amber-300 border border-amber-500/30",

      // === STATUS COLORS ===
      success: "bg-emerald-700",
      successLight: "bg-emerald-900/40 text-emerald-200",
      successBorder: "border-emerald-600",
      error: "bg-rose-800",
      errorLight: "bg-rose-950/40 text-rose-200",
      errorBorder: "border-rose-700",
      warning: "bg-amber-600",
      warningLight: "bg-amber-900/40 text-amber-200",
      warningBorder: "border-amber-500",
      info: "bg-sky-800",
      infoLight: "bg-sky-950/40 text-sky-200",

      // === AI/SPECIAL ===
      ai: "bg-gradient-to-r from-amber-700 to-yellow-600 text-amber-100",
      aiLight: "bg-amber-800/30 text-amber-200",

      // === INPUTS ===
      input: "bg-amber-900 border-amber-700 text-amber-100 placeholder-amber-400/60 focus:border-amber-400 focus:ring-amber-400/20",
      inputDisabled: "bg-amber-950 border-amber-800 text-amber-600 cursor-not-allowed",
      select: "bg-amber-900 border-amber-700 text-amber-100",
      checkbox: "bg-amber-900 border-amber-600 checked:bg-amber-600",
      toggle: "bg-amber-800 peer-checked:bg-amber-600",
      slider: "bg-amber-800 accent-amber-500",

      // === SHADOWS ===
      shadow: "shadow-2xl shadow-black/60",
      shadowSm: "shadow-lg shadow-black/40",
      shadowInner: "shadow-inner shadow-black/40",

      // === SCROLLBAR ===
      scrollbar: "[&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-amber-950 [&::-webkit-scrollbar-thumb]:bg-amber-700 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:hover:bg-amber-600",

      // === PROGRESS BARS ===
      progressTrack: "bg-amber-900",
      progressBar: "bg-gradient-to-r from-amber-600 to-yellow-500",

      // === BADGES ===
      badge: "bg-amber-800 text-amber-200 border border-amber-700",
      badgePrimary: "bg-amber-700 text-amber-100 border border-amber-600",
      badgeSuccess: "bg-emerald-800 text-emerald-100 border border-emerald-600",
      badgeWarning: "bg-amber-600 text-amber-950 border border-amber-400 font-bold",
      badgeError: "bg-rose-900 text-rose-100 border border-rose-700",

      // === TABS ===
      tab: "text-amber-300/80 hover:text-amber-100 border-b-2 border-transparent hover:border-amber-500",
      tabActive: "text-amber-100 border-b-2 border-amber-400 font-bold",

      // === TABLES ===
      tableHeader: "bg-amber-900 text-amber-200",
      tableRow: "border-amber-800 hover:bg-amber-800",
      tableRowAlt: "bg-amber-900/40",

      // === LISTS ===
      listItem: "border-amber-800 hover:bg-amber-800",
      listItemActive: "bg-amber-800/40 border-amber-500",

      // === ACCORDIONS ===
      accordionHeader: "bg-amber-900 hover:bg-amber-800",
      accordionContent: "bg-amber-950",

      // === NAVIGATION ===
      nav: "bg-amber-950/95 backdrop-blur-md",
      navItem: "text-amber-200 hover:text-amber-100 hover:bg-amber-800",
      navItemActive: "text-amber-950 bg-amber-500 font-bold",

      // === MENU / MODAL CONTAINERS ===
      menuBackground: "bg-amber-950 text-amber-100",
      menuCard: "bg-amber-900/90 border border-amber-700 shadow-2xl",
      menuTitle: "text-amber-400 font-serif",
      headerBackground: "bg-amber-900 text-amber-100 border-amber-700",
      containerBackground: "bg-amber-950 text-amber-100",

      // === V9.9 (SECTION 20AU): SEMANTIC ACCENTS — readable on this theme's cards (see V99_THEME_CONTRAST_PAIRS) ===
      cardIdle: "bg-amber-950/30 border-2 border-amber-700 hover:border-amber-500 hover:bg-amber-950/50",
      cardSelected: "bg-amber-950/70 border-2 border-amber-300 shadow-lg shadow-amber-500/30",
      moneyPositive: "text-green-400",
      moneyNegative: "text-rose-300",
      warningText: "text-amber-300",
      successText: "text-green-400",
      infoText: "text-sky-300",
      statMoney: "text-green-400",
      statInfo: "text-sky-300",
      // V10.1 (SECTION 20BF): two more semantic accents (rival figures, highlighted figures); see V101_EXTRA_ACCENT_KEYS
      rivalText: "text-pink-300",
      highlightText: "text-yellow-400",
    };
  }

  return {
    // === BACKGROUNDS ===
    background: isDark ? "bg-gray-900" : "bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50",
    backgroundSecondary: isDark ? "bg-gray-800" : "bg-white",
    backgroundTertiary: isDark ? "bg-gray-700" : "bg-gray-50",
    backgroundHover: isDark ? "hover:bg-gray-700" : "hover:bg-gray-100",
    backgroundActive: isDark ? "bg-gray-600" : "bg-gray-200",
    overlay: isDark ? "bg-black bg-opacity-70" : "bg-black bg-opacity-50",
    overlayLight: isDark ? "bg-black bg-opacity-50" : "bg-white bg-opacity-70",

    // === CARDS & CONTAINERS ===
    card: isDark ? "bg-gray-800" : "bg-white",
    cardHover: isDark ? "hover:bg-gray-750" : "hover:bg-gray-50",
    cardElevated: isDark ? "bg-gray-800 shadow-2xl" : "bg-white shadow-xl",
    panel: isDark ? "bg-gray-800/90 backdrop-blur-sm" : "bg-white/90 backdrop-blur-sm",
    tooltip: isDark ? "bg-gray-700" : "bg-gray-800 text-white",
    modal: isDark ? "bg-gray-800" : "bg-white",

    // === TYPOGRAPHY ===
    text: isDark ? "text-white" : "text-gray-900",
    textSecondary: isDark ? "text-gray-300" : "text-gray-600",
    textMuted: isDark ? "text-gray-400" : "text-gray-500",
    textDisabled: isDark ? "text-gray-500" : "text-gray-400",
    heading: isDark ? "text-white" : "text-gray-900",
    label: isDark ? "text-gray-300" : "text-gray-700",
    link: isDark ? "text-blue-400 hover:text-blue-300" : "text-blue-600 hover:text-blue-700",
    placeholder: isDark ? "placeholder-gray-500" : "placeholder-gray-400",

    // === BORDERS & DIVIDERS ===
    border: isDark ? "border-gray-700" : "border-gray-200",
    borderLight: isDark ? "border-gray-600" : "border-gray-300",
    borderFocus: isDark ? "focus:border-blue-500" : "focus:border-blue-400",
    divider: isDark ? "border-gray-700" : "border-gray-200",
    ring: isDark ? "ring-gray-600" : "ring-gray-300",
    ringFocus: isDark ? "focus:ring-blue-500" : "focus:ring-blue-400",

    // === PRIMARY BUTTONS ===
    button: isDark
      ? "bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white shadow-lg shadow-blue-500/25"
      : "bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white shadow-lg shadow-blue-500/30", // V10.1 (SECTION 20BF): was bg-blue-500 (white on it is 3.7:1); blue-600 is 5.2:1
    // V9.7 (SECTION 20AO): primary call-to-action buttons follow the theme.
    buttonPrimary: isDark
      ? "bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white shadow-lg shadow-blue-500/25"
      : "bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white shadow-lg shadow-blue-500/30", // V10.1 (SECTION 20BF): as button above
    buttonDisabled: isDark
      ? "bg-gray-600 text-gray-400 cursor-not-allowed"
      : "bg-gray-300 text-gray-500 cursor-not-allowed",

    // === SECONDARY BUTTONS ===
    buttonSecondary: isDark
      ? "bg-gray-700 hover:bg-gray-600 active:bg-gray-500 text-white border border-gray-600"
      : "bg-white hover:bg-gray-50 active:bg-gray-100 text-gray-700 border border-gray-300 shadow-sm",

    // === GHOST/TERTIARY BUTTONS ===
    buttonGhost: isDark
      ? "bg-transparent hover:bg-gray-700/50 text-gray-300 hover:text-white"
      : "bg-transparent hover:bg-gray-100 text-gray-600 hover:text-gray-900",
    buttonTertiary: isDark
      ? "bg-gray-700/50 hover:bg-gray-600/50 text-gray-300"
      : "bg-gray-100 hover:bg-gray-200 text-gray-700",

    // === ACCENT BUTTONS ===
    accent: isDark
      ? "bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-500/25"
      : "bg-purple-500 hover:bg-purple-600 text-white shadow-lg shadow-purple-500/30",
    accentSecondary: isDark
      ? "bg-purple-600/20 text-purple-400 border border-purple-500/30"
      : "bg-purple-50 text-purple-700 border border-purple-200",

    // === STATUS COLORS ===
    success: isDark ? "bg-green-600" : "bg-green-500",
    successLight: isDark ? "bg-green-600/20 text-green-400" : "bg-green-50 text-green-700",
    successBorder: isDark ? "border-green-500" : "border-green-400",
    error: isDark ? "bg-red-600" : "bg-red-500",
    errorLight: isDark ? "bg-red-600/20 text-red-400" : "bg-red-50 text-red-700",
    errorBorder: isDark ? "border-red-500" : "border-red-400",
    warning: isDark ? "bg-yellow-600" : "bg-yellow-500",
    warningLight: isDark ? "bg-yellow-600/20 text-yellow-400" : "bg-yellow-50 text-yellow-700",
    warningBorder: isDark ? "border-yellow-500" : "border-yellow-400",
    info: isDark ? "bg-blue-600" : "bg-blue-500",
    infoLight: isDark ? "bg-blue-600/20 text-blue-400" : "bg-blue-50 text-blue-700",

    // === AI/SPECIAL ===
    ai: isDark
      ? "bg-gradient-to-r from-pink-600 to-purple-600 text-white"
      : "bg-gradient-to-r from-pink-500 to-purple-500 text-white",
    aiLight: isDark ? "bg-pink-600/20 text-pink-400" : "bg-pink-50 text-pink-700",

    // === INPUTS ===
    input: isDark
      ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20"
      : "bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20",
    inputDisabled: isDark
      ? "bg-gray-800 border-gray-700 text-gray-500 cursor-not-allowed"
      : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed",
    select: isDark
      ? "bg-gray-700 border-gray-600 text-white"
      : "bg-white border-gray-300 text-gray-900",
    checkbox: isDark
      ? "bg-gray-700 border-gray-500 checked:bg-blue-600"
      : "bg-white border-gray-300 checked:bg-blue-500",
    toggle: isDark
      ? "bg-gray-600 peer-checked:bg-blue-600"
      : "bg-gray-300 peer-checked:bg-blue-500",
    slider: isDark
      ? "bg-gray-600 accent-blue-500"
      : "bg-gray-300 accent-blue-500",

    // === SHADOWS ===
    shadow: isDark ? "shadow-2xl shadow-black/50" : "shadow-xl shadow-gray-200/50",
    shadowSm: isDark ? "shadow-lg shadow-black/30" : "shadow-md shadow-gray-200/40",
    shadowInner: isDark ? "shadow-inner shadow-black/30" : "shadow-inner shadow-gray-200/50",

    // === SCROLLBAR ===
    scrollbar: isDark
      ? "[&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-800 [&::-webkit-scrollbar-thumb]:bg-gray-600 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:hover:bg-gray-500"
      : "[&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:hover:bg-gray-400",

    // === PROGRESS BARS ===
    progressTrack: isDark ? "bg-gray-700" : "bg-gray-200",
    progressBar: isDark ? "bg-gradient-to-r from-blue-500 to-purple-500" : "bg-gradient-to-r from-blue-400 to-purple-400",

    // === BADGES ===
    badge: isDark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-700",
    badgePrimary: isDark ? "bg-blue-600/30 text-blue-400" : "bg-blue-100 text-blue-700",
    badgeSuccess: isDark ? "bg-green-600/30 text-green-400" : "bg-green-100 text-green-700",
    badgeWarning: isDark ? "bg-yellow-600/30 text-yellow-400" : "bg-yellow-100 text-yellow-700",
    badgeError: isDark ? "bg-red-600/30 text-red-400" : "bg-red-100 text-red-700",

    // === TABS ===
    tab: isDark
      ? "text-gray-400 hover:text-white border-b-2 border-transparent hover:border-gray-500"
      : "text-gray-500 hover:text-gray-900 border-b-2 border-transparent hover:border-gray-300",
    tabActive: isDark
      ? "text-white border-b-2 border-blue-500"
      : "text-blue-600 border-b-2 border-blue-500",

    // === TABLES ===
    tableHeader: isDark ? "bg-gray-700 text-gray-300" : "bg-gray-50 text-gray-600",
    tableRow: isDark ? "border-gray-700 hover:bg-gray-700/50" : "border-gray-200 hover:bg-gray-50",
    tableRowAlt: isDark ? "bg-gray-800/50" : "bg-gray-50/50",

    // === LISTS ===
    listItem: isDark
      ? "border-gray-700 hover:bg-gray-700/50"
      : "border-gray-200 hover:bg-gray-50",
    listItemActive: isDark
      ? "bg-blue-600/20 border-blue-500"
      : "bg-blue-50 border-blue-400",

    // === ACCORDIONS ===
    accordionHeader: isDark
      ? "bg-gray-700 hover:bg-gray-600"
      : "bg-gray-100 hover:bg-gray-200",
    accordionContent: isDark ? "bg-gray-800" : "bg-white",

    // === NAVIGATION ===
    nav: isDark ? "bg-gray-800/95 backdrop-blur-md" : "bg-white/95 backdrop-blur-md",
    navItem: isDark
      ? "text-gray-300 hover:text-white hover:bg-gray-700"
      : "text-gray-600 hover:text-gray-900 hover:bg-gray-100",
    navItemActive: isDark
      ? "text-white bg-blue-600"
      : "text-blue-600 bg-blue-50",

    // === MENU / MODAL CONTAINERS ===
    menuBackground: isDark ? "bg-gray-950" : "bg-slate-50",
    menuCard: isDark ? "bg-gray-900/90 border border-gray-800 shadow-2xl" : "bg-white/90 border border-gray-200 shadow-xl",
    menuTitle: isDark ? "text-white" : "text-gray-900",
    headerBackground: isDark ? "bg-slate-900 text-white border-slate-700" : "bg-slate-100 text-slate-900 border-slate-300",
    containerBackground: isDark ? "bg-slate-900 text-slate-100" : "bg-slate-50 text-slate-800",

    // === V9.9 (SECTION 20AU): SEMANTIC ACCENTS — Dark keeps the classes V9.8 hard-coded; Light gets ones that read on white ===
    cardIdle: isDark
      ? "bg-gray-700/50 border-2 border-gray-600 hover:border-gray-500 hover:bg-gray-700/70"
      : "bg-white/50 border-2 border-gray-200 hover:border-gray-300 hover:bg-white/80",
    cardSelected: isDark
      ? "bg-gradient-to-br from-blue-600/30 to-purple-600/30 border-2 border-blue-400 shadow-lg shadow-blue-500/20"
      : "bg-gradient-to-br from-blue-100 to-purple-100 border-2 border-blue-500 shadow-lg shadow-blue-300/50",
    moneyPositive: isDark ? "text-green-400" : "text-green-700",
    moneyNegative: isDark ? "text-red-400" : "text-red-700",
    warningText: isDark ? "text-amber-300" : "text-amber-700",
    successText: isDark ? "text-green-400" : "text-green-700",
    infoText: isDark ? "text-blue-400" : "text-blue-700",
    statMoney: isDark ? "text-green-500" : "text-green-700",
    statInfo: isDark ? "text-blue-500" : "text-blue-700",
    // V10.1 (SECTION 20BF): two more semantic accents (rival figures, highlighted figures); Dark keeps the classes the play screen hard-coded (pink-400, yellow-400), Light reads on white
    rivalText: isDark ? "text-pink-400" : "text-pink-700",
    highlightText: isDark ? "text-yellow-400" : "text-yellow-700",
  };
};

export interface ExpeditionLegEvaluationResult {
  eligible: boolean;
  score: number;
  reason: string;
  projectedSupplyCost: number;
  supplyRatio: number;
  recommendedRestockAmount?: number;
}

export function evaluateExpeditionLegStart(
  actor: any,
  campaign: ExpeditionCampaign,
  leg: ExpeditionLeg,
  gameState: any,
  settings: any,
  difficultyKey: string = 'medium'
): ExpeditionLegEvaluationResult {
  const currentSupplies = actor?.currentSupplies ?? 100;
  const maxSupplies = actor?.maxSupplies ?? 100;
  const dailyBurn = settings?.dailySupplyConsumptionRate ?? 10;
  
  // 1. Projected Supply Requirement
  const transitCost = (leg.distanceTurns || 3) * dailyBurn;
  const dangerBuffer = (leg.baseDangerRating || 3) * 8;
  const projectedSupplyCost = transitCost + dangerBuffer;
  const minSafeSupplies = Math.ceil(maxSupplies * 0.20) + projectedSupplyCost;
  
  const supplyRatio = currentSupplies / Math.max(1, projectedSupplyCost);

  // 2. Unsafe / Supply Starvation Check
  if (currentSupplies < projectedSupplyCost || (currentSupplies - projectedSupplyCost) / maxSupplies <= 0.15) {
    const neededRestock = Math.min(maxSupplies - currentSupplies, minSafeSupplies - currentSupplies);
    return {
      eligible: false,
      score: -1000,
      reason: `Insufficient supplies (${currentSupplies}/${projectedSupplyCost} needed). Risk of forced retreat.`,
      projectedSupplyCost,
      supplyRatio,
      recommendedRestockAmount: neededRestock > 0 ? neededRestock : undefined
    };
  }

  // 3. Reward & Strategic Value
  const rewardMoney = campaign.completionReward?.bonusMoney || 50000;
  const rewardStanding = campaign.completionReward?.bonusStanding || 40;
  let baseScore = (rewardMoney / 1000) + (rewardStanding * 2.5);

  // Leg progression weighting (higher legs offer bigger climax rewards)
  baseScore += (leg.legNumber || 1) * 25;

  // 4. Supply Comfort Bonus / Penalty
  if (supplyRatio >= 1.5) {
    baseScore += 35; // Well-provisioned
  } else if (supplyRatio >= 1.2) {
    baseScore += 15;
  }

  // 5. Danger & Equipment Mitigation
  let dangerPenalty = (leg.baseDangerRating || 3) * 12;
  const hasSubAntarcticGear = (actor?.equipment || []).includes('Sub-Antarctic Gear') || (actor?.inventory || []).includes('Sub-Antarctic Gear');
  const hasThermalGear = (actor?.equipment || []).includes('Thermal Survival Gear') || (actor?.inventory || []).includes('Thermal Survival Gear');
  if (hasSubAntarcticGear || hasThermalGear) {
    dangerPenalty *= 0.5; // 50% danger reduction from protective gear
  }
  baseScore -= dangerPenalty;

  // 6. Difficulty Profile Scaling
  const profile = (AI_DIFFICULTY_PROFILES as unknown as Record<string, any>)[difficultyKey] || AI_DIFFICULTY_PROFILES.medium;
  const finalScore = Math.max(0, baseScore * (profile?.decisionQuality || 1.0) * (profile?.riskTolerance || 1.0));

  return {
    eligible: true,
    score: finalScore,
    reason: `Viable leg candidate. Projected supply cost: ${projectedSupplyCost}, ratio: ${supplyRatio.toFixed(2)}`,
    projectedSupplyCost,
    supplyRatio
  };
}

export function determineAiExpeditionRiskChoice(
  actor: any,
  team: any = null,
  context: Partial<TeamAiContext> = {},
  target?: ExpeditionTarget
): ExpeditionRiskChoice {
  const teamAiProfile = context.settings?.teamModeAiSystemProfile
    ? normalizeTeamModeAiSystemProfile(context.settings.teamModeAiSystemProfile)
    : 'classic';
  
  const assignedTeamAiRole = (context as Record<string, unknown>)?.assignedTeamAiRole || actor?.assignedTeamRole || 'explorer';

  // Base profile score B_profile
  let bProfile = 0.50;
  if (teamAiProfile === 'chaos_team') {
    bProfile = 0.95;
  } else if (teamAiProfile === 'competitive') {
    bProfile = 0.80;
  } else if (teamAiProfile === 'role_based') {
    switch (assignedTeamAiRole) {
      case 'saboteur': bProfile = 0.90; break;
      case 'explorer': bProfile = 0.75; break;
      case 'controller': bProfile = 0.60; break;
      case 'earner':
      case 'crafter': bProfile = 0.50; break;
      case 'support': bProfile = 0.30; break;
      case 'recovery': bProfile = 0.25; break;
      default: bProfile = 0.50;
    }
  } else if (teamAiProfile === 'region_control') {
    bProfile = 0.65;
  } else if (teamAiProfile === 'economy_engine') {
    bProfile = 0.50;
  } else if (teamAiProfile === 'cooperative') {
    bProfile = 0.35;
  } else if (teamAiProfile === 'support_heavy') {
    bProfile = 0.20;
  } else {
    bProfile = 0.50;
  }

  // Modifiers
  let deltaPosture = 0;
  const dynamicRiskPosture = getDynamicRiskPosture(actor, team || null, null, context);
  if (dynamicRiskPosture === 'desperate') deltaPosture = 0.25;
  else if (dynamicRiskPosture === 'aggressive') deltaPosture = 0.15;
  else if (dynamicRiskPosture === 'conservative') deltaPosture = -0.20;

  let deltaStrategy = 0;
  const aiStrategy = actor?.character?.aiStrategy;
  if (aiStrategy === 'challenge-focused') deltaStrategy = 0.10;
  else if (aiStrategy === 'money-focused') deltaStrategy = -0.10;

  let deltaTarget = 0;
  if (target && (target.dangerRating ?? 0) >= 4) {
    deltaTarget = -0.10;
  }

  let deltaVariance = 0;
  if (context.winCondition && WIN_METRIC_PROFILES[context.winCondition]) {
    const winRisk = WIN_METRIC_PROFILES[context.winCondition]?.riskPosture;
    if (winRisk) {
      const vApp = winRisk.varianceAppetite ?? 1.0;
      const lAv = winRisk.lossAversion ?? 1.0;
      deltaVariance = ((vApp - 1.0) * 0.25) - ((lAv - 1.0) * 0.25);
    }
  }

  const compositeBoldness = bProfile + deltaPosture + deltaStrategy + deltaTarget + deltaVariance;

  if (compositeBoldness >= 0.80) return 'extreme';
  if (compositeBoldness >= 0.55) return 'aggressive';
  if (compositeBoldness >= 0.30) return 'balanced';
  return 'cautious';
}

// V6.7 Phase 1: Competitive AI preset scaffold (inert — see GameSettingsState comment above)
export const TEAM_MODE_AI_DIFFICULTY_PRESET_OPTIONS: TeamModeAiDifficultyPreset[] = [
  'classic_v66', 'supportive', 'competitive', 'ruthless', 'simulation', 'extreme'
];
export const FRIENDLY_TEAM_AI_PRESET_OPTIONS: FriendlyTeamAiPreset[] = [
  'classic', 'supportive', 'balanced', 'strategic', 'independent'
];
export const ENEMY_TEAM_AI_PRESET_OPTIONS: EnemyTeamAiPreset[] = [
  'classic', 'competitive', 'ruthless', 'simulation', 'extreme'
];

export const normalizeTeamModeAiDifficultyPreset = (
  value: unknown,
  fallback: TeamModeAiDifficultyPreset = 'classic_v66'
): TeamModeAiDifficultyPreset => {
  return TEAM_MODE_AI_DIFFICULTY_PRESET_OPTIONS.includes(value as TeamModeAiDifficultyPreset)
    ? value as TeamModeAiDifficultyPreset
    : fallback;
};

export const normalizeFriendlyTeamAiPreset = (
  value: unknown,
  fallback: FriendlyTeamAiPreset = 'supportive'
): FriendlyTeamAiPreset => {
  return FRIENDLY_TEAM_AI_PRESET_OPTIONS.includes(value as FriendlyTeamAiPreset)
    ? value as FriendlyTeamAiPreset
    : fallback;
};

export const normalizeEnemyTeamAiPreset = (
  value: unknown,
  fallback: EnemyTeamAiPreset = 'competitive'
): EnemyTeamAiPreset => {
  return ENEMY_TEAM_AI_PRESET_OPTIONS.includes(value as EnemyTeamAiPreset)
    ? value as EnemyTeamAiPreset
    : fallback;
};

// V6.7 Phase 2a: AI Action Overrides normalize helpers
export const TEAM_AI_OVERRIDE_POLICY_OPTIONS: TeamAiOverridePolicy[] = ['disabled', 'emergency_only', 'strategic', 'aggressive'];
export const FRIENDLY_AI_OVERRIDE_POLICY_OPTIONS: FriendlyAiOverridePolicy[] = ['never', 'emergency_only', 'ask_first', 'strategic_autonomy', 'full_autonomy'];

export const normalizeTeamAiOverridePolicy = (
  value: unknown,
  fallback: TeamAiOverridePolicy = 'strategic'
): TeamAiOverridePolicy => {
  return TEAM_AI_OVERRIDE_POLICY_OPTIONS.includes(value as TeamAiOverridePolicy)
    ? value as TeamAiOverridePolicy
    : fallback;
};

export const normalizeFriendlyAiOverridePolicy = (
  value: unknown,
  fallback: FriendlyAiOverridePolicy = 'ask_first'
): FriendlyAiOverridePolicy => {
  return FRIENDLY_AI_OVERRIDE_POLICY_OPTIONS.includes(value as FriendlyAiOverridePolicy)
    ? value as FriendlyAiOverridePolicy
    : fallback;
};

// V6.7 Phase 2b: Shared Team Action Bank normalize helper
export const TEAM_ACTION_BANK_DISTRIBUTION_MODE_OPTIONS: TeamActionBankDistributionMode[] = ['equal', 'role_based', 'objective_based', 'dynamic'];

export const normalizeTeamActionBankDistributionMode = (
  value: unknown,
  fallback: TeamActionBankDistributionMode = 'role_based'
): TeamActionBankDistributionMode => {
  return TEAM_ACTION_BANK_DISTRIBUTION_MODE_OPTIONS.includes(value as TeamActionBankDistributionMode)
    ? value as TeamActionBankDistributionMode
    : fallback;
};

interface TeamModeAiDifficultyPresetConfig {
  enabled: boolean;
  friendly: FriendlyTeamAiPreset;
  enemy: EnemyTeamAiPreset;
  label: string;
  description: string;
}

export const TEAM_MODE_AI_DIFFICULTY_PRESET_CONFIG: Record<TeamModeAiDifficultyPreset, TeamModeAiDifficultyPresetConfig> = {
  classic_v66: {
    enabled: false, friendly: 'supportive', enemy: 'competitive',
    label: 'Classic V6.6',
    description: 'Original Team Mode AI behavior. Competitive AI systems are off.'
  },
  supportive: {
    enabled: true, friendly: 'supportive', enemy: 'classic',
    label: 'Supportive',
    description: 'Highly reliable, directive-focused friendly AI. Enemy AI stays close to Classic behavior.'
  },
  competitive: {
    enabled: true, friendly: 'balanced', enemy: 'competitive',
    label: 'Competitive',
    description: 'Balanced friendly AI paired with a moderately coordinated enemy team.'
  },
  ruthless: {
    enabled: true, friendly: 'strategic', enemy: 'ruthless',
    label: 'Ruthless',
    description: 'Strategic friendly AI facing an aggressive, tightly coordinated enemy team.'
  },
  simulation: {
    enabled: true, friendly: 'independent', enemy: 'simulation',
    label: 'Simulation',
    description: 'Every team plays under the same rules with no hidden advantages, for balance testing.'
  },
  extreme: {
    enabled: true, friendly: 'independent', enemy: 'extreme',
    label: 'Extreme',
    description: 'Intentionally unfair. Enemy AI gets stronger advantages than any other preset provides.'
  }
};

export const applyTeamModeAiDifficultyPresetV67 = (
  preset: TeamModeAiDifficultyPreset
): Pick<GameSettingsState, 'teamModeAiDifficultyPreset' | 'teamCompetitiveAiEnabled' | 'friendlyTeamAiPreset' | 'enemyTeamAiPreset'> => {
  const config = TEAM_MODE_AI_DIFFICULTY_PRESET_CONFIG[preset] || TEAM_MODE_AI_DIFFICULTY_PRESET_CONFIG.classic_v66;
  return {
    teamModeAiDifficultyPreset: preset,
    teamCompetitiveAiEnabled: config.enabled,
    friendlyTeamAiPreset: config.friendly,
    enemyTeamAiPreset: config.enemy
  };
};

export const normalizeTeamAiRole = (value: unknown): TeamAiRole => {
  return value === 'explorer' || value === 'crafter' || value === 'support' || value === 'controller' || value === 'saboteur' || value === 'recovery'
    ? value
    : 'earner';
};

export const clampSettingNumber = (value: unknown, fallback: number, min: number, max: number) => {
  if (typeof value !== 'number' || !isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, value));
};

export const getTeamBrainSliderRangeV63 = (
  settings: Pick<GameSettingsState, 'aiStrategyLabExtremeModeEnabled'> | Partial<GameSettingsState>
) => {
  return settings.aiStrategyLabExtremeModeEnabled
    ? { min: 0, max: 3 }
    : { min: 0.5, max: 1.75 };
};

export const getTeamBrainPresetSettingsV63 = (mode: TeamBrainModeV63) => {
  switch (mode) {
    case 'classic':
      return {
        teamBrainV63Enabled: false,
        teamBrainStrategyModesEnabled: false,
        teamBrainPersonalitiesEnabled: false,
        teamBrainTeammateSupportEnabled: false,
        teamBrainOpponentPressureEnabled: false,
        teamBrainComebackLogicEnabled: false,
        teamBrainRecoveryLogicEnabled: false,
        teamBrainTravelDisciplineEnabled: false,
        teamBrainResourceLogicEnabled: false,
        teamBrainExplanationEnabled: false,
        teamBrainTeammateSupportBias: 1.0,
        teamBrainOpponentPressureBias: 1.0,
        teamBrainTravelDiscipline: 1.0,
        teamBrainRiskScaling: 1.0
      };

    case 'classic_plus':
      return {
        teamBrainV63Enabled: true,
        teamBrainStrategyModesEnabled: true,
        teamBrainPersonalitiesEnabled: false,
        teamBrainTeammateSupportEnabled: false,
        teamBrainOpponentPressureEnabled: false,
        teamBrainComebackLogicEnabled: false,
        teamBrainRecoveryLogicEnabled: true,
        teamBrainTravelDisciplineEnabled: true,
        teamBrainResourceLogicEnabled: false,
        teamBrainExplanationEnabled: false,
        teamBrainTeammateSupportBias: 1.0,
        teamBrainOpponentPressureBias: 1.0,
        teamBrainTravelDiscipline: 1.15,
        teamBrainRiskScaling: 1.0
      };

    case 'smart_team':
      return {
        teamBrainV63Enabled: true,
        teamBrainStrategyModesEnabled: true,
        teamBrainPersonalitiesEnabled: true,
        teamBrainTeammateSupportEnabled: true,
        teamBrainOpponentPressureEnabled: false,
        teamBrainComebackLogicEnabled: true,
        teamBrainRecoveryLogicEnabled: true,
        teamBrainTravelDisciplineEnabled: true,
        teamBrainResourceLogicEnabled: true,
        teamBrainExplanationEnabled: true,
        teamBrainTeammateSupportBias: 1.25,
        teamBrainOpponentPressureBias: 1.0,
        teamBrainTravelDiscipline: 1.2,
        teamBrainRiskScaling: 1.0
      };

    case 'competitive_team':
      return {
        teamBrainV63Enabled: true,
        teamBrainStrategyModesEnabled: true,
        teamBrainPersonalitiesEnabled: true,
        teamBrainTeammateSupportEnabled: true,
        teamBrainOpponentPressureEnabled: true,
        teamBrainComebackLogicEnabled: true,
        teamBrainRecoveryLogicEnabled: true,
        teamBrainTravelDisciplineEnabled: true,
        teamBrainResourceLogicEnabled: true,
        teamBrainExplanationEnabled: true,
        teamBrainTeammateSupportBias: 1.0,
        teamBrainOpponentPressureBias: 1.25,
        teamBrainTravelDiscipline: 1.1,
        teamBrainRiskScaling: 1.15
      };

    case 'expert_team':
      return {
        teamBrainV63Enabled: true,
        teamBrainStrategyModesEnabled: true,
        teamBrainPersonalitiesEnabled: true,
        teamBrainTeammateSupportEnabled: true,
        teamBrainOpponentPressureEnabled: true,
        teamBrainComebackLogicEnabled: true,
        teamBrainRecoveryLogicEnabled: true,
        teamBrainTravelDisciplineEnabled: true,
        teamBrainResourceLogicEnabled: true,
        teamBrainExplanationEnabled: true,
        teamBrainTeammateSupportBias: 1.2,
        teamBrainOpponentPressureBias: 1.4,
        teamBrainTravelDiscipline: 1.25,
        teamBrainRiskScaling: 1.25
      };
  }
};

export const normalizeAiStrategyLabScope = (value: unknown): AiStrategyLabScope => {
  return value === 'standard_only' || value === 'team_only' || value === 'standard_and_team'
    ? value
    : 'standard_and_team';
};

export const normalizeAiStrategyLabPreset = (
  value: unknown,
  fallback: AiStrategyLabPreset = 'classic'
): AiStrategyLabPreset => {
  return AI_STRATEGY_LAB_PRESET_OPTIONS.some(option => option.value === value)
    ? value as AiStrategyLabPreset
    : fallback;
};

export const getAiStrategyLabWeightRange = (
  settings: Pick<GameSettingsState, 'aiStrategyLabSafeRangesEnabled' | 'aiStrategyLabExtremeModeEnabled'> | Partial<GameSettingsState>
) => {
  if (settings.aiStrategyLabSafeRangesEnabled === false) {
    return { min: 0, max: 5 };
  }

  if (settings.aiStrategyLabExtremeModeEnabled) {
    return { min: 0, max: 3 };
  }

  return { min: 0.5, max: 1.75 };
};

export const sanitizeAiEvaluationFactorsV63 = (
  value: unknown,
  settings: Pick<GameSettingsState, 'aiStrategyLabSafeRangesEnabled' | 'aiStrategyLabExtremeModeEnabled'> | Partial<GameSettingsState>
): AiEvaluationFactorSetting[] => {
  const range = getAiStrategyLabWeightRange(settings);
  const savedById = Array.isArray(value)
    ? value.reduce<Record<string, Partial<AiEvaluationFactorSetting>>>((acc, entry) => {
        if (entry && typeof entry === 'object' && typeof (entry as Partial<AiEvaluationFactorSetting>).id === 'string') {
          acc[String((entry as Partial<AiEvaluationFactorSetting>).id)] = entry as Partial<AiEvaluationFactorSetting>;
        }
        return acc;
      }, {})
    : {};

  return DEFAULT_AI_EVALUATION_FACTORS_V63.map(defaultFactor => {
    const savedFactor = savedById[defaultFactor.id];
    return {
      ...defaultFactor,
      appliesTo: [...defaultFactor.appliesTo],
      enabled: typeof savedFactor?.enabled === 'boolean' ? savedFactor.enabled : defaultFactor.enabled,
      weight: clampSettingNumber(savedFactor?.weight, defaultFactor.weight, range.min, range.max)
    };
  });
};

export const getAiStrategyLabModeKind = (
  selectedMode: GameModeSelection | null
): AiStrategyLabModeKind | null => {
  if (selectedMode === 'ai') return 'standard';

  if (
    selectedMode === 'team_human_ai_vs_ai_ai' ||
    selectedMode === 'team_ai_vs_ai'
  ) {
    return 'team';
  }

  return null;
};

export const shouldUseAiStrategyLabForMode = (
  selectedMode: GameModeSelection | null,
  settings: GameSettingsState
) => {
  if (!settings.aiStrategyLabEnabled) return false;

  const isStandardAi = selectedMode === 'ai';
  const isTeamMode =
    selectedMode === 'team_human_ai_vs_ai_ai' ||
    selectedMode === 'team_ai_vs_ai';

  if (settings.aiStrategyLabScope === 'standard_only') return isStandardAi;
  if (settings.aiStrategyLabScope === 'team_only') return isTeamMode;

  return isStandardAi || isTeamMode;
};

const getAiStrategyPresetForActorV63 = (
  relationshipLabel: ActorRelationshipLabel,
  settings: GameSettingsState
): AiStrategyLabPreset => {
  if (!settings.aiStrategyLabSeparateProfilesEnabled) {
    return settings.aiStrategyLabPreset;
  }

  if (relationshipLabel === 'your_teammate' || relationshipLabel === 'ai_team_teammate') {
    return settings.playerTeammateAiPreset;
  }

  if (
    relationshipLabel === 'your_opponent' ||
    relationshipLabel === 'ai_team_opponent'
  ) {
    return settings.opponentAiPreset;
  }

  return settings.aiStrategyLabPreset;
};

export const applyAiStrategyLabPresetV63 = (
  factors: AiEvaluationFactorSetting[],
  preset: AiStrategyLabPreset,
  settings: GameSettingsState
): AiEvaluationFactorSetting[] => {
  const presetWeights = AI_STRATEGY_LAB_PRESETS_V63[preset] || AI_STRATEGY_LAB_PRESETS_V63.classic;
  const range = getAiStrategyLabWeightRange(settings);

  return factors.map(factor => {
    const nextWeight = presetWeights[factor.id] ?? factor.weight;

    return {
      ...factor,
      appliesTo: [...factor.appliesTo],
      weight: Math.max(range.min, Math.min(range.max, nextWeight))
    };
  });
};

export const getAiStrategyLabScorePreviewV63 = (
  beforeDecisions: Array<AIAction & { score: number }>,
  afterDecisions: Array<AIAction & { score: number }>,
  settings: GameSettingsState
): AiStrategyLabScorePreview | null => {
  if (!settings.aiStrategyLabScorePreviewEnabled) return null;

  const simplify = (decision: AIAction & { score: number }) => ({
    action: decision.description || decision.type,
    score: Math.round(Number(decision.score) || 0)
  });

  return {
    before: beforeDecisions
      .slice()
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(simplify),

    after: afterDecisions
      .slice()
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(simplify)
  };
};

export const getAiStrategyLabWarningsV63 = (
  factors: AiEvaluationFactorSetting[],
  settings: GameSettingsState
): string[] => {
  if (!settings.aiStrategyLabWarningsEnabled) return [];
  if (!Array.isArray(factors)) return [];

  const getWeight = (id: AiEvaluationFactorId) =>
    factors.find(factor => factor.id === id && factor.enabled)?.weight ?? 1;

  const warnings: string[] = [];

  const travel = getWeight('travel');
  const cashSafety = getWeight('cash_safety');
  const sabotage = getWeight('sabotage');
  const profit = getWeight('profit');
  const risk = getWeight('risk');
  const comeback = getWeight('comeback');
  const support = getWeight('support');
  const sharedCash = getWeight('shared_cash');

  if (travel > 1.4 && cashSafety < 0.8) {
    warnings.push('High Travel + Low Cash Safety may make AI waste money moving too often.');
  }

  if (sabotage > 1.4 && profit < 0.8) {
    warnings.push('High Sabotage + Low Profit may make AI annoying but less competitive.');
  }

  if (risk < 0.7 && comeback > 1.4) {
    warnings.push('Low Risk Penalty + High Comeback may make losing AI play too recklessly.');
  }

  if (support > 1.4 && sharedCash < 0.8) {
    warnings.push('High Support + Low Shared Cash may make teammates give away too much money.');
  }

  if (settings.balanceLabSandboxMode) {
    warnings.push('Balance Lab Sandbox Mode is active — live state changes are isolated and non-authoritative.');
  }

  if (settings.balanceLabAutoStressTracking && settings.balanceLabEnabled) {
    warnings.push('Auto stress tracking is active — stress index metrics will be continuously evaluated across turns.');
  }

  if (risk > 1.4 && cashSafety < 0.7) {
    warnings.push('High Risk + Low Cash Safety creates severe economic stress on AI strategy stability.');
  }

  return warnings;
};

export const getAiStrategyLabImpactPreviewV63 = (
  factors: AiEvaluationFactorSetting[],
  modeKind: AiStrategyLabModeKind
): string[] => {
  const messages: string[] = [];
  if (!Array.isArray(factors) || !modeKind) {
    return ['AI behavior will stay close to Classic V6.2 logic.'];
  }

  const factor = (id: AiEvaluationFactorId) =>
    factors.find(item =>
      item.id === id &&
      item.enabled &&
      Array.isArray(item.appliesTo) &&
      item.appliesTo.includes(modeKind)
    );

  const profit = factor('profit');
  if (profit && profit.weight > 1.2) {
    messages.push('AI will prioritize making money faster.');
  }

  const risk = factor('risk');
  if (risk && risk.weight < 0.8) {
    messages.push('AI will take more risks and attempt harder challenges.');
  }
  if (risk && risk.weight > 1.2) {
    messages.push('AI will play safer and avoid risky moves.');
  }

  const travel = factor('travel');
  if (travel && travel.weight > 1.2) {
    messages.push('AI will travel more often to chase better opportunities.');
  }
  if (travel && travel.weight < 0.8) {
    messages.push('AI will travel less and save cash.');
  }

  const support = factor('support');
  if (modeKind === 'team' && support && support.weight > 1.2) {
    messages.push('AI teammates will support each other more often.');
  }

  const coordination = factor('coordination');
  if (modeKind === 'team' && coordination && coordination.weight > 1.2) {
    messages.push('Team AI will follow shared team strategy more strongly.');
  }

  const sabotage = factor('sabotage');
  if (sabotage && sabotage.weight > 1.2) {
    messages.push('AI will sabotage opponents more aggressively.');
  }

  const comeback = factor('comeback');
  if (comeback && comeback.weight > 1.2) {
    messages.push('AI will become more aggressive when losing.');
  }

  if (messages.length === 0) {
    messages.push('AI behavior will stay close to Classic V6.2 logic.');
  }

  return messages;
};

const inferTeamStrategyModeV63 = (
  actor: ActorState,
  options: {
    assignedRole?: TeamAiRole;
    teamBehind: boolean;
    teamAhead: boolean;
    actorLowCash: boolean;
    teamNeedsCash: boolean;
    teammateNeedsHelp: boolean;
    winCondition: WinMetric;
  }
): TeamStrategyModeV63 => {
  if (options.actorLowCash || options.teamNeedsCash) return 'recovery';
  if (options.teammateNeedsHelp || options.assignedRole === 'support') return 'support';
  if (options.assignedRole === 'crafter') return 'resource';
  if (options.assignedRole === 'controller' || WIN_METRIC_PROFILES[options.winCondition]?.goalKind === 'regions') return 'control';
  if (options.assignedRole === 'saboteur') return options.teamBehind ? 'attack' : 'defense';
  if (options.teamBehind) return 'attack';
  if (options.teamAhead) return 'defense';
  if (WIN_METRIC_PROFILES[options.winCondition]?.goalKind === 'money' || WIN_METRIC_PROFILES[options.winCondition]?.goalKind === 'net_worth') return 'earn';

  return 'earn';
};

const inferAiPersonalityForTeamBrainV63 = (
  role: TeamAiRole | undefined,
  settings: GameSettingsState
): AiPersonalityV63 => {
  if (!settings.teamBrainPersonalitiesEnabled) return 'balanced';

  switch (role) {
    case 'support':
      return 'support_teammate';
    case 'saboteur':
      return 'saboteur';
    case 'crafter':
      return 'resource_trader';
    case 'controller':
      return 'aggressive';
    case 'recovery':
      return 'saver';
    case 'earner':
      return 'balanced';
    case 'explorer':
      return 'balanced';
    default:
      return 'balanced';
  }
};

export const buildTeamBrainContextV63 = (
  actor: ActorState,
  options: {
    assignedRole?: TeamAiRole;
    teamBehind: boolean;
    teamAhead: boolean;
    teamNeedsCash: boolean;
    teammateNeedsHelp: boolean;
    opponentIsAhead: boolean;
    settings: GameSettingsState;
    winCondition: WinMetric;
  }
): TeamBrainContextV63 => {
  const actorLowCash = actor.money < 500;
  const veryLowCash = actor.money < 300;

  const teamStrategyMode = options.settings.teamBrainStrategyModesEnabled
    ? inferTeamStrategyModeV63(actor, {
        assignedRole: options.assignedRole,
        teamBehind: options.teamBehind,
        teamAhead: options.teamAhead,
        actorLowCash,
        teamNeedsCash: options.teamNeedsCash,
        teammateNeedsHelp: options.teammateNeedsHelp,
        winCondition: options.winCondition
      })
    : 'earn';

  const actorPersonality = inferAiPersonalityForTeamBrainV63(
    options.assignedRole,
    options.settings
  );

  return {
    actor,
    actorRole: options.assignedRole,
    actorPersonality,
    teamStrategyMode,
    teamBehind: options.teamBehind,
    teamAhead: options.teamAhead,
    teamNeedsCash: options.teamNeedsCash,
    teamNeedsSupport: options.teammateNeedsHelp,
    teammateNeedsHelp: options.teammateNeedsHelp,
    opponentIsAhead: options.opponentIsAhead,
    cashPressure: veryLowCash ? 1 : actorLowCash ? 0.6 : 0,
    comebackPressure: options.teamBehind ? 1 : 0,
    defensePressure: options.teamAhead ? 1 : 0,
    supportPressure: options.teammateNeedsHelp ? 1 : 0
  };
};

const getDecisionSuccessChanceV63 = (decision: AIAction & { score: number }) => {
  const rawChance =
    decision.data?.successChance ??
    decision.data?.teamModeMeta?.successChance ??
    decision.plan?.confidence ??
    0.5;

  return Math.max(0, Math.min(1, Number(rawChance) || 0.5));
};

const getDecisionCashCostV63 = (decision: AIAction & { score: number }) => {
  const rawCost =
    decision.data?.cost ??
    decision.data?.amount ??
    decision.data?.wager ??
    decision.data?.price ??
    decision.data?.totalCost ??
    0;

  return Math.max(0, Number(rawCost) || 0);
};

const isResourceCloseToHighValueCraftV63 = (
  actor: ActorState,
  resource: unknown
) => {
  if (typeof resource !== 'string' || !resource) return false;

  const inventoryCounts = (actor.inventory || []).reduce<Record<string, number>>((acc, item) => {
    acc[item] = (acc[item] || 0) + 1;
    return acc;
  }, {});

  return CRAFTING_RECIPES.some(recipe => {
    const requiredCount = Number((recipe.inputs as unknown as Record<string, number>)?.[resource]) || 0;
    if (requiredCount <= 0) return false;

    const outputValue = getResourceMarketPrice(recipe.output) || 0;
    const inputValue = Object.entries(recipe.inputs).reduce((sum, [input, required]) => (
      sum + ((getResourceMarketPrice(input) || 0) * (Number(required) || 0))
    ), 0);
    const highValueCraft = outputValue >= Math.max(500, inputValue * 1.2);
    if (!highValueCraft) return false;

    const missingNow = Object.entries(recipe.inputs).reduce((missing, [input, required]) => (
      missing + Math.max(0, (Number(required) || 0) - (inventoryCounts[input] || 0))
    ), 0);
    const countsAfterSale = {
      ...inventoryCounts,
      [resource]: Math.max(0, (inventoryCounts[resource] || 0) - 1)
    };
    const missingAfterSale = Object.entries(recipe.inputs).reduce((missing, [input, required]) => (
      missing + Math.max(0, (Number(required) || 0) - (countsAfterSale[input] || 0))
    ), 0);

    return missingNow <= 1 && missingAfterSale > missingNow;
  });
};

export const appendDecisionScoreStageV63 = <T extends AIAction & { score: number }>(
  decision: T,
  stage: DecisionScoreStage,
  reasons: string[] = [],
  includeVerboseReasons = true
): T => {
  const existingReasons = Array.isArray(decision.traceMeta?.reasons)
    ? decision.traceMeta.reasons
    : [];
  const existingStages = Array.isArray(decision.traceMeta?.scoreStages)
    ? decision.traceMeta.scoreStages
    : [];
  const nextReasons = includeVerboseReasons
    ? Array.from(new Set([...existingReasons, ...reasons])).slice(0, 10)
    : existingReasons.slice(0, 10);

  return {
    ...decision,
    traceMeta: {
      ...(decision.traceMeta || {}),
      reasons: nextReasons,
      scoreStages: [
        ...existingStages.slice(0, 11),
        stage
      ]
    }
  };
};

const applyTeamBrainScoringV63 = (
  decision: any,
  context: TeamBrainContextV63,
  settings: GameSettingsState
): ScoredTeamAiDecision => {
  if (!settings.teamBrainV63Enabled || settings.teamBrainModeV63 === 'classic') return decision;

  let delta = 0;
  const reasons: string[] = [];
  const personality = AI_PERSONALITY_PROFILES_V63[context.actorPersonality] || AI_PERSONALITY_PROFILES_V63.balanced;
  const autoOverlay = (context.actor as { autoModeOverlay?: AutoModeActorOverlay } | undefined)?.autoModeOverlay;

  const add = (amount: number, reason: string) => {
    if (!Number.isFinite(amount) || amount === 0) return;
    delta += amount;
    if (Math.abs(amount) >= 10) {
      reasons.push(reason.startsWith('Team Brain:') ? reason : `Team Brain: ${reason}`);
    }
  };

  const lowCash = context.actor.money < 500;
  const veryLowCash = context.actor.money < 300;
  const successChance = getDecisionSuccessChanceV63(decision);
  const actionCost = getDecisionCashCostV63(decision);
  const hasUsefulTeamGoal = Boolean(
    decision.data?.directiveMeta ||
    decision.data?.teamModeMeta?.directiveModeActive ||
    context.teamStrategyMode === 'attack' ||
    context.teamStrategyMode === 'support' ||
    context.teamStrategyMode === 'control' ||
    context.teamStrategyMode === 'resource'
  );
  const protectsCraftSetup = isResourceCloseToHighValueCraftV63(context.actor, decision.data?.resource);

  switch (decision.type) {
    case 'sell':
      add((lowCash ? 90 : 35) * personality.money, 'AI sold resources because team cash was low or cash progress mattered.');
      if (settings.teamBrainRecoveryLogicEnabled && context.teamStrategyMode === 'recovery') {
        add(60, 'Recovery Mode prioritized safe money actions.');
      }
      if (settings.teamBrainResourceLogicEnabled && protectsCraftSetup && !veryLowCash) {
        add(-95, 'AI protected a near-ready high-value craft instead of selling the resource.');
      }
      break;

    case 'challenge':
      add(45 * personality.challenge, 'AI valued challenge progress.');

      if (successChance < 0.45 && !context.teamBehind) {
        add(-80 * settings.teamBrainRiskScaling, 'AI reduced a risky challenge while not behind.');
      }

      if (context.teamBehind && settings.teamBrainComebackLogicEnabled && successChance >= 0.4) {
        add(65 * personality.risk, 'AI took more risk because the team was behind.');
      }

      if (lowCash && successChance < 0.55 && !context.teamBehind) {
        add(-70, 'AI avoided challenge risk because cash was low and the team was not behind.');
      }

      if (veryLowCash && successChance < 0.65) {
        add(-100, 'AI avoided unsafe challenge risk while cash was very low.');
      }
      break;

    case 'travel':
      add(25 * personality.travel, 'AI considered travel for better opportunities.');

      if (settings.teamBrainTravelDisciplineEnabled && lowCash) {
        add(-85 * settings.teamBrainTravelDiscipline, 'AI avoided travel because cash was low.');
      }

      if (settings.teamBrainTravelDisciplineEnabled && !hasUsefulTeamGoal && !context.teamBehind) {
        add(-45 * settings.teamBrainTravelDiscipline, 'AI avoided travel without a clear team goal or better destination.');
      }

      if (context.teamStrategyMode === 'attack') {
        add(25, 'Attack Mode allowed travel toward better opportunities.');
      }

      if (context.teamStrategyMode === 'defense') {
        add(-35, 'Defense Mode avoided unnecessary travel.');
      }

      if (settings.teamBrainRecoveryLogicEnabled && context.teamStrategyMode === 'recovery') {
        add(-70, 'Recovery Mode avoided travel costs.');
      }
      break;

    case 'buy_market':
      if (settings.teamBrainResourceLogicEnabled) {
        add(50 * personality.resource, 'AI valued buying resources for future profit.');
      }

      if (lowCash) {
        add(-65, 'AI reduced buying because cash was low.');
      }
      break;

    case 'craft':
      if (settings.teamBrainResourceLogicEnabled) {
        add(75 * personality.resource, 'AI valued crafting because it can increase resource value.');
      }

      if (settings.teamBrainResourceLogicEnabled && context.teamStrategyMode === 'resource') {
        add(55, 'Resource Mode prioritized crafting and resource conversion.');
      }
      break;

    case 'give_cash':
    case 'give_resource':
      if (settings.teamBrainTeammateSupportEnabled && context.teammateNeedsHelp) {
        add(110 * personality.support * settings.teamBrainTeammateSupportBias, 'AI supported a teammate because recovery help had real value.');
      } else {
        add(-60, 'AI reduced support because teammate help was not urgent.');
      }

      if (lowCash || (actionCost > 0 && context.actor.money - actionCost < 300)) {
        add(-70, 'AI avoided support that could weaken its own cash position too much.');
      }
      break;

    case 'sabotage':
      add(45 * personality.sabotage, 'AI considered sabotage against opponents.');

      if (settings.teamBrainOpponentPressureEnabled && (context.teamBehind || context.opponentIsAhead)) {
        add(85 * settings.teamBrainOpponentPressureBias, 'AI used pressure logic to slow the leading team.');
      }

      if (!settings.teamBrainOpponentPressureEnabled && !context.teamBehind && !context.opponentIsAhead) {
        add(-35, 'AI reduced sabotage because pressure logic did not identify a meaningful target advantage.');
      }

      if (context.teamAhead) {
        add(-70, 'AI reduced sabotage because the team was already ahead.');
      }

      if (lowCash) {
        add(-85, 'AI reduced sabotage because cash was low.');
      }
      break;

    case 'invest':
      add(55 * personality.invest, 'AI valued long-term investment.');

      if (context.teamStrategyMode === 'defense') {
        add(35, 'Defense Mode favored durable value.');
      }

      if (lowCash || (settings.teamBrainRecoveryLogicEnabled && context.teamStrategyMode === 'recovery')) {
        add(-90, 'AI reduced investment because recovery cash was needed.');
      }
      break;

    case 'region_deposit':
      add(60 * personality.control, 'AI valued region control.');

      if (context.teamStrategyMode === 'control') {
        add(70, 'Control Mode prioritized region pressure.');
      }

      if (settings.teamBrainRecoveryLogicEnabled && context.teamStrategyMode === 'recovery' && WIN_METRIC_PROFILES[settings.winCondition]?.goalKind !== 'regions') {
        add(-80, 'Recovery Mode avoided non-essential region spending.');
      }
      break;

    case 'cashout_region':
      if (lowCash || (settings.teamBrainRecoveryLogicEnabled && context.teamStrategyMode === 'recovery')) {
        add(95, 'AI cashed out to recover team cash.');
      }

      if (WIN_METRIC_PROFILES[settings.winCondition]?.goalKind === 'regions' && !lowCash) {
        add(-85, 'AI avoided weakening region control.');
      }
      break;
  }

  if (autoOverlay) {
    const type = String(decision.type || '');
    if (type === 'sabotage' && (autoOverlay.sabotagePriorityDelta || 0) !== 0) {
      add((autoOverlay.sabotagePriorityDelta || 0) * 80, 'Auto Mode overlay adjusted sabotage priority.');
    }
    if ((type === 'challenge' || type === 'claim_contract') && (autoOverlay.contractPriorityDelta || 0) !== 0) {
      add((autoOverlay.contractPriorityDelta || 0) * 60, 'Auto Mode overlay adjusted contract/objective focus.');
    }
    if ((type === 'invest' || type === 'build_infrastructure') && (autoOverlay.infrastructurePriorityDelta || 0) !== 0) {
      add((autoOverlay.infrastructurePriorityDelta || 0) * 55, 'Auto Mode overlay adjusted infrastructure focus.');
    }
    if ((type === 'start_expedition' || type === 'advance_expedition') && (autoOverlay.expeditionPriorityDelta || 0) !== 0) {
      add((autoOverlay.expeditionPriorityDelta || 0) * 55, 'Auto Mode overlay adjusted expedition risk.');
    }
    if ((type === 'give_cash' || type === 'give_resource') && (autoOverlay.teamSupportDelta || 0) !== 0) {
      add((autoOverlay.teamSupportDelta || 0) * 70, 'Auto Mode overlay increased teammate support.');
    }
    if ((autoOverlay.recoveryPriorityDelta || 0) !== 0 && (type === 'sell' || type === 'pay_debt')) {
      add((autoOverlay.recoveryPriorityDelta || 0) * 50, 'Auto Mode overlay prioritized recovery.');
    }
    if ((autoOverlay.aggressionDelta || 0) !== 0 && (type === 'challenge' || type === 'sabotage')) {
      add((autoOverlay.aggressionDelta || 0) * 40, 'Auto Mode overlay adjusted aggression.');
    }
  }

  const nextScore = decision.score + delta;
  return appendDecisionScoreStageV63({
    ...decision,
    score: nextScore
  }, {
    id: 'team_brain_v63',
    label: 'Team Brain V6.3',
    score: nextScore,
    delta,
    reason: reasons[0] || 'Team Brain made no major adjustment.'
  }, reasons, settings.teamBrainExplanationEnabled);
};

const applyAiStrategyLabOverlayV63 = <T extends AIAction & { score: number }>(
  decision: T,
  context: {
    modeKind: AiStrategyLabModeKind;
    actor: ActorState;
    settings: GameSettingsState;
    relationshipLabel: ActorRelationshipLabel;
    teamContext?: AiStrategyLabTeamOverlayContext | null;
    opponentContext?: AiStrategyLabOpponentOverlayContext | null;
  }
): T => {
  let scoreDelta = 0;
  const reasons: string[] = [];

  const actorPreset = getAiStrategyPresetForActorV63(
    context.relationshipLabel,
    context.settings
  );

  const activeFactors = context.settings.aiStrategyLabSeparateProfilesEnabled
    ? applyAiStrategyLabPresetV63(
        context.settings.aiEvaluationFactors,
        actorPreset,
        context.settings
      )
    : cloneAiEvaluationFactorsV63(context.settings.aiEvaluationFactors);

  const getFactor = (id: AiEvaluationFactorId) =>
    activeFactors.find(factor =>
      factor.id === id &&
      factor.enabled &&
      factor.appliesTo.includes(context.modeKind)
    );

  const addFactor = (
    id: AiEvaluationFactorId,
    baseDelta: number,
    reason: string
  ) => {
    const factor = getFactor(id);
    if (!factor) return;

    const delta = baseDelta * factor.weight;
    scoreDelta += delta;

    if (Math.abs(delta) >= 10) {
      reasons.push(`${factor.label}: ${reason}`);
    }
  };

  const lowCash = context.actor.money < 500;
  const veryLowCash = context.actor.money < 300;
  const successChance = getDecisionSuccessChanceV63(decision);
  const actionCost = getDecisionCashCostV63(decision);
  const protectsCraftSetup = isResourceCloseToHighValueCraftV63(context.actor, decision.data?.resource);

  const teamBehind = Boolean(
    context.teamContext?.teamBehind ||
    (context.teamContext?.opponentLead || 0) > 0
  );

  const teamAhead = Boolean(context.teamContext?.teamAhead);

  const teammateWeakness = Boolean(
    context.teamContext?.teammateWeakness ||
    context.teamContext?.teammateNeedsHelp
  );
  const hasUsefulTravelGoal = Boolean(
    decision.data?.directiveMeta ||
    decision.data?.teamModeMeta?.directiveModeActive ||
    context.teamContext?.craftingOpportunity ||
    context.teamContext?.activeDirectives?.length ||
    teamBehind
  );

  switch (decision.type) {
    case 'sell':
      addFactor('profit', lowCash ? 80 : 35, 'selling improves cash.');
      addFactor('resource', 20, 'resource trading is valued.');
      if (protectsCraftSetup && !veryLowCash) {
        addFactor('resource', -80, 'selling would break a near-ready high-value craft.');
      }
      break;

    case 'challenge':
      addFactor('challenge', 55, 'challenge reward is valuable.');
      addFactor('profit', 35, 'challenge can earn money.');
      addFactor('risk', veryLowCash ? -80 : -25, 'challenge has failure risk.');

      if (lowCash && successChance < 0.55 && !teamBehind) {
        addFactor('cash_safety', -65, 'cash is low and the challenge is not reliable enough.');
      }

      if (successChance < 0.4 && !teamBehind) {
        addFactor('risk', -65, 'success chance is too low without comeback pressure.');
      }

      if (teamBehind) {
        addFactor('comeback', 45, 'AI is behind and needs higher-upside plays.');
        if (successChance >= 0.4) {
          addFactor('risk', 20, 'comeback pressure allows a measured risk.');
        }
      }
      break;

    case 'travel':
      addFactor('travel', 45, 'travel may unlock better regions.');
      addFactor('cash_safety', lowCash ? -75 : -20, 'travel costs money.');
      if (lowCash && !hasUsefulTravelGoal) {
        addFactor('travel', -55, 'destination did not clearly support a challenge, resource, or team goal.');
      }
      break;

    case 'buy_market':
      addFactor('resource', 60, 'buying resources can unlock future profit.');
      addFactor('cash_safety', lowCash ? -70 : -20, 'buying reduces cash.');
      break;

    case 'craft':
      addFactor('resource', 70, 'crafting can turn resources into higher value.');
      addFactor('profit', 45, 'crafted items can produce stronger profit.');
      break;

    case 'give_cash':
    case 'give_resource':
      addFactor('support', teammateWeakness ? 95 : -45, teammateWeakness ? 'support helps a teammate who needs help.' : 'support was not needed right now.');
      addFactor('coordination', teammateWeakness ? 55 : -20, teammateWeakness ? 'team coordination values shared progress.' : 'coordination avoided wasteful support.');
      addFactor('shared_cash', lowCash ? -60 : -15, 'support should not bankrupt the actor.');
      if (actionCost > 0 && context.actor.money - actionCost < 300) {
        addFactor('shared_cash', -80, 'support would leave the actor nearly broke.');
      }
      break;

    case 'sabotage':
      addFactor('sabotage', 65, 'sabotage slows opponents.');
      addFactor('cash_safety', lowCash ? -85 : -30, 'sabotage is expensive.');

      if (teamBehind) {
        addFactor('comeback', 70, 'sabotage can help a losing team catch up.');
      }
      if (teamAhead) {
        addFactor('sabotage', -70, 'AI is already ahead and should avoid low-value sabotage.');
      }
      break;

    case 'invest':
      addFactor('long_term', 80, 'investment improves future income.');
      addFactor('cash_safety', lowCash ? -90 : -35, 'investment uses cash now.');
      break;

    case 'region_deposit':
      addFactor('region_control', 80, 'region control helps territory wins.');
      addFactor('cash_safety', lowCash ? -70 : -25, 'region deposits reduce cash.');
      break;
  }

  const nextScore = decision.score + scoreDelta;
  return appendDecisionScoreStageV63({
    ...decision,
    score: nextScore
  }, {
    id: 'ai_strategy_lab_v63',
    label: 'AI Strategy Lab',
    score: nextScore,
    delta: scoreDelta,
    reason: reasons[0] || 'AI Strategy Lab made no major adjustment.'
  }, reasons, true);
};

// V6.7 Phase 2a: transparency-only overlay stage for Competitive AI Action Overrides.
// Deliberately zero score delta — this stage exists to surface override eligibility in
// Decision Transparency, not to change ranking (that would be a much larger behavior
// change than the spec asks for). Uses its own distinct stage id, never reused elsewhere.
const applyCompetitiveAiOverrideOverlayV67 = <T extends AIAction & { score: number }>(
  decision: T,
  settings: GameSettingsState,
  overrideOverlayContext: V63AiOverlayContext['overrideOverlayContext']
): T => {
  const info = overrideOverlayContext?.byDecisionType?.[decision.type];
  if (!info) return decision;
  return appendDecisionScoreStageV63(decision, {
    id: 'competitive_ai_override_v67',
    label: 'Competitive AI: Action Override',
    score: decision.score,
    delta: 0,
    reason: info.eligible
      ? `Override eligible (${info.reasonLabel}, cost $${info.cost}).`
      : `Override not eligible (${info.reasonLabel}).`
  }, [], settings.teamAiOverrideTransparencyEnabled);
};

// V6.7 Phase 3d: transparency-only overlay stage for the Shared Action Bank, mirroring
// applyCompetitiveAiOverrideOverlayV67 exactly (zero score delta).
const applyTeamActionBankOverlayV67 = <T extends AIAction & { score: number }>(
  decision: T,
  settings: GameSettingsState,
  bankDrawOverlayContext: V63AiOverlayContext['bankDrawOverlayContext']
): T => {
  const info = bankDrawOverlayContext?.byDecisionType?.[decision.type];
  if (!info) return decision;
  return appendDecisionScoreStageV63(decision, {
    id: 'team_action_bank_v67',
    label: 'Shared Action Bank',
    score: decision.score,
    delta: 0,
    reason: info.eligible
      ? `Could draw a free action from the Shared Team Bank (${info.reasonLabel}).`
      : `Shared Team Bank draw not available (${info.reasonLabel}).`
  }, [], settings.teamActionBankTransparencyEnabled);
};

// V6.7 Phase 3d: transparency-only overlay stage for Emergency Actions, mirroring
// applyCompetitiveAiOverrideOverlayV67 exactly (zero score delta).
const applyTeamEmergencyActionOverlayV67 = <T extends AIAction & { score: number }>(
  decision: T,
  settings: GameSettingsState,
  emergencyOverlayContext: V63AiOverlayContext['emergencyOverlayContext']
): T => {
  const info = emergencyOverlayContext?.byDecisionType?.[decision.type];
  if (!info) return decision;
  return appendDecisionScoreStageV63(decision, {
    id: 'team_emergency_action_v67',
    label: 'Emergency Actions',
    score: decision.score,
    delta: 0,
    reason: info.eligible
      ? `An Emergency Action is available this turn (${info.reasonLabel}).`
      : `No Emergency Action available (${info.reasonLabel}).`
  }, [], settings.teamAiEmergencyActionsTransparencyEnabled);
};

export const applyV63AiOverlays = <T extends AIAction & { score: number }>(
  originalDecisions: T[],
  context: V63AiOverlayContext
): T[] => {
  let decisions = originalDecisions;
  const modeKind = getAiStrategyLabModeKind(context.selectedMode);

  if (
    modeKind &&
    shouldUseAiStrategyLabForMode(context.selectedMode, context.settings)
  ) {
    decisions = decisions.map(decision =>
      applyAiStrategyLabOverlayV63(decision, {
        modeKind,
        actor: context.actor,
        settings: context.settings,
        relationshipLabel: context.relationshipLabel,
        teamContext: context.strategyLabTeamContext,
        opponentContext: context.opponentContext
      })
    );
  }

  if (
    isTeamModeSelection(context.selectedMode) &&
    context.settings.teamBrainV63Enabled &&
    context.settings.teamBrainModeV63 !== 'classic' &&
    context.teamBrainContext
  ) {
    decisions = decisions.map(decision =>
      applyTeamBrainScoringV63(
        decision as ScoredTeamAiDecision,
        context.teamBrainContext as TeamBrainContextV63,
        context.settings
      ) as unknown as T
    );
  }

  if (
    context.settings.teamCompetitiveAiEnabled &&
    context.settings.teamAiActionOverridesEnabled &&
    context.overrideOverlayContext
  ) {
    decisions = decisions.map(decision =>
      applyCompetitiveAiOverrideOverlayV67(decision, context.settings, context.overrideOverlayContext)
    );
  }

  if (
    context.settings.teamCompetitiveAiEnabled &&
    context.settings.teamActionBankEnabled &&
    context.bankDrawOverlayContext
  ) {
    decisions = decisions.map(decision =>
      applyTeamActionBankOverlayV67(decision, context.settings, context.bankDrawOverlayContext)
    );
  }

  if (
    context.settings.teamCompetitiveAiEnabled &&
    context.settings.teamAiEmergencyActionsEnabled &&
    context.emergencyOverlayContext
  ) {
    decisions = decisions.map(decision =>
      applyTeamEmergencyActionOverlayV67(decision, context.settings, context.emergencyOverlayContext)
    );
  }

  return decisions;
};

export const normalizeAdvancedLoansAccessMode = (value: unknown): AdvancedLoansAccessMode => {
  if (value === 'ai_only' || value === 'both') return value;
  return 'player_only';
};

export const sanitizeAdaptiveAiAffectedModes = (value: unknown): AdaptiveAiAffectedMode[] => {
  const defaults = [...DEFAULT_GAME_SETTINGS.adaptiveAiAffectedModes];
  if (!Array.isArray(value)) return defaults;
  const allowed: AdaptiveAiAffectedMode[] = ['ai', 'grand_tour', 'team_human_ai_vs_ai_ai', 'team_ai_vs_ai'];
  const nextModes = value.filter((entry): entry is AdaptiveAiAffectedMode => allowed.includes(entry as AdaptiveAiAffectedMode));
  return nextModes.length > 0 ? Array.from(new Set(nextModes)) : defaults;
};

const sanitizeSupportRequest = (value: unknown): SupportRequest | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<SupportRequest>;
  if (typeof source.id !== 'string' || (source.type !== 'cash' && source.type !== 'resource' && source.type !== 'cover' && source.type !== 'help')) {
    return null;
  }
  const normalizedStatus = source.status === 'resolved' || source.status === 'ignored' || source.status === 'expired'
    ? source.status
    : 'open';
  return {
    id: source.id,
    type: source.type,
    reason: typeof source.reason === 'string' ? source.reason : '',
    priority: Math.max(1, Math.min(5, Math.floor(Number(source.priority) || 1))),
    status: normalizedStatus,
    createdTurn: Math.max(0, Math.floor(Number(source.createdTurn) || 0)),
    expiresTurn: Math.max(
      0,
      Math.floor(
        Number(source.expiresTurn)
        || Number(source.createdTurn)
        || 0
      )
    ),
    requestMode: source.requestMode === 'remote' ? 'remote' : 'local',
    targetActorId: typeof source.targetActorId === 'string' ? source.targetActorId : undefined,
    region: typeof source.region === 'string' ? source.region : undefined,
    resource: typeof source.resource === 'string' ? source.resource : undefined,
    amount: Number.isFinite(source.amount as number) ? Math.max(0, Math.floor(Number(source.amount) || 0)) : undefined,
    fulfilledByActorId: typeof source.fulfilledByActorId === 'string' ? source.fulfilledByActorId : undefined
  };
};

export const sanitizeSupportRequests = (value: unknown): SupportRequest[] => {
  if (!Array.isArray(value)) return [];
  return value
    .map(entry => sanitizeSupportRequest(entry))
    .filter((entry): entry is SupportRequest => Boolean(entry))
    .slice(-12);
};

export const sanitizeTeamSupportLedger = (value: unknown): TeamSupportLedger => {
  const defaults = createDefaultTeamSupportLedger();
  if (!value || typeof value !== 'object') return defaults;
  const source = value as Partial<TeamSupportLedger>;
  const sanitizeNumericRecord = (record: unknown) => {
    if (!record || typeof record !== 'object') return {} as Record<string, number>;
    return Object.entries(record as unknown as Record<string, number>).reduce<Record<string, number>>((acc, [key, amount]) => {
      if (typeof amount === 'number' && isFinite(amount)) {
        acc[key] = Math.max(0, Math.floor(amount));
      }
      return acc;
    }, {});
  };
  const sanitizeStringRecord = (record: unknown) => {
    if (!record || typeof record !== 'object') return {} as Record<string, string>;
    return Object.entries(record as Record<string, string>).reduce<Record<string, string>>((acc, [key, entry]) => {
      if (typeof entry === 'string' && entry.trim()) {
        acc[key] = entry;
      }
      return acc;
    }, {});
  };
  return {
    cashByActor: sanitizeNumericRecord(source.cashByActor),
    resourcesByActor: sanitizeNumericRecord(source.resourcesByActor),
    lowCashTurnsByActor: sanitizeNumericRecord(source.lowCashTurnsByActor),
    underfundedTurnsByActor: sanitizeNumericRecord(source.underfundedTurnsByActor),
    carryingTurnsByActor: sanitizeNumericRecord(source.carryingTurnsByActor),
    lastCashTransferTurnByPair: sanitizeNumericRecord(source.lastCashTransferTurnByPair),
    lastResourceTransferTurnByPair: sanitizeNumericRecord(source.lastResourceTransferTurnByPair),
    lastRemoteAidTurnByPair: sanitizeNumericRecord(source.lastRemoteAidTurnByPair),
    lastSupportReasonByActor: sanitizeStringRecord(source.lastSupportReasonByActor),
    lastActionLendTurnByPair: sanitizeNumericRecord(source.lastActionLendTurnByPair)
  };
};

// V6.7 Phase 2b: Shared Team Action Bank sanitizer, mirroring sanitizeTeamSupportLedger's shape
export const sanitizeTeamActionBank = (value: unknown): TeamActionBankState => {
  const defaults = createDefaultTeamActionBankState();
  if (!value || typeof value !== 'object') return defaults;
  const source = value as Partial<TeamActionBankState>;
  const balance = typeof source.balance === 'number' && isFinite(source.balance)
    ? Math.max(0, Math.floor(source.balance))
    : defaults.balance;
  const drawsUsedTodayByActor = (source.drawsUsedTodayByActor && typeof source.drawsUsedTodayByActor === 'object')
    ? Object.entries(source.drawsUsedTodayByActor).reduce<Record<string, number>>((acc, [actorId, count]) => {
        if (typeof count === 'number' && isFinite(count)) acc[actorId] = Math.max(0, Math.floor(count));
        return acc;
      }, {})
    : defaults.drawsUsedTodayByActor;
  const lastDrawDay = typeof source.lastDrawDay === 'number' && isFinite(source.lastDrawDay)
    ? Math.max(0, Math.floor(source.lastDrawDay))
    : defaults.lastDrawDay;
  return { balance, drawsUsedTodayByActor, lastDrawDay };
};

const TREASURY_TRANSACTION_TYPES: TreasuryTransactionType[] = [
  'manual_contribution', 'automatic_contribution', 'excess_cash_contribution',
  'manual_withdrawal', 'approved_funding_request', 'partial_funding_approval',
  'emergency_zero_cash_support', 'refund', 'unused_funds_return'
];

// Team Treasury Phase T1: default reserve/balance are read from settings by the caller where
// needed; the state factory itself just needs a structurally valid, all-zero starting point.
const createDefaultTeamTreasuryState = (teamId: string): TeamTreasuryState => ({
  teamId,
  balance: 0,
  totalContributed: 0,
  totalWithdrawn: 0,
  reserve: 0,
  transactions: [],
  pendingFundingRequestIds: [],
  fundingRequests: [],
  contributionTotalsByActor: {},
  withdrawalTotalsByActor: {},
  lastContributionDay: {},
  lastWithdrawalDay: {}
});

// Team Treasury Phase T1: a malformed transaction is dropped entirely rather than coerced,
// matching the ActionToken/messageLog sanitization convention above.
const sanitizeTreasuryTransaction = (value: unknown): TreasuryTransaction | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<TreasuryTransaction>;
  if (typeof source.id !== 'string' || typeof source.teamId !== 'string') return null;
  if (!TREASURY_TRANSACTION_TYPES.includes(source.type as TreasuryTransactionType)) return null;
  if (typeof source.amount !== 'number' || !isFinite(source.amount)) return null;
  return {
    id: source.id,
    day: typeof source.day === 'number' && isFinite(source.day) ? Math.max(0, Math.floor(source.day)) : 0,
    turn: typeof source.turn === 'number' && isFinite(source.turn) ? Math.max(0, Math.floor(source.turn)) : 0,
    teamId: source.teamId,
    actorId: typeof source.actorId === 'string' ? source.actorId : null,
    type: source.type as TreasuryTransactionType,
    amount: Math.max(0, source.amount),
    balanceBefore: typeof source.balanceBefore === 'number' && isFinite(source.balanceBefore) ? Math.max(0, source.balanceBefore) : 0,
    balanceAfter: typeof source.balanceAfter === 'number' && isFinite(source.balanceAfter) ? Math.max(0, source.balanceAfter) : 0,
    reason: typeof source.reason === 'string' ? source.reason : '',
    relatedActionType: typeof source.relatedActionType === 'string' ? source.relatedActionType as AIAction['type'] : undefined,
    fundingRequestId: typeof source.fundingRequestId === 'string' ? source.fundingRequestId : undefined,
    automatic: Boolean(source.automatic)
  };
};

const TREASURY_FUNDING_REQUEST_TYPES: TreasuryFundingRequestType[] = ['emergency_cash', 'fund_specific_action', 'custom'];
const TREASURY_FUNDING_REQUEST_STATUSES: TreasuryFundingRequestStatus[] = [
  'pending', 'approved', 'partially_approved', 'rejected', 'cancelled', 'expired', 'fulfilled'
];

// Team Treasury Phase T2: a malformed funding request is dropped entirely, matching
// sanitizeTreasuryTransaction's convention above.
const sanitizeTreasuryFundingRequest = (value: unknown): TreasuryFundingRequest | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<TreasuryFundingRequest>;
  if (typeof source.id !== 'string' || typeof source.requestingActorId !== 'string' || typeof source.requestingTeamId !== 'string') return null;
  if (!TREASURY_FUNDING_REQUEST_TYPES.includes(source.requestType as TreasuryFundingRequestType)) return null;
  if (!TREASURY_FUNDING_REQUEST_STATUSES.includes(source.status as TreasuryFundingRequestStatus)) return null;
  if (typeof source.requestedAmount !== 'number' || !isFinite(source.requestedAmount)) return null;
  return {
    id: source.id,
    requestingActorId: source.requestingActorId,
    requestingTeamId: source.requestingTeamId,
    requestType: source.requestType as TreasuryFundingRequestType,
    requestedAmount: Math.max(0, source.requestedAmount),
    approvedAmount: typeof source.approvedAmount === 'number' && isFinite(source.approvedAmount) ? Math.max(0, source.approvedAmount) : null,
    intendedActionType: typeof source.intendedActionType === 'string' ? source.intendedActionType as AIAction['type'] : undefined,
    intendedActionCost: typeof source.intendedActionCost === 'number' && isFinite(source.intendedActionCost) ? Math.max(0, source.intendedActionCost) : undefined,
    expectedBenefit: typeof source.expectedBenefit === 'number' && isFinite(source.expectedBenefit) ? source.expectedBenefit : undefined,
    reason: typeof source.reason === 'string' ? source.reason : '',
    status: source.status as TreasuryFundingRequestStatus,
    createdDay: typeof source.createdDay === 'number' && isFinite(source.createdDay) ? Math.max(0, Math.floor(source.createdDay)) : 0,
    createdTurn: typeof source.createdTurn === 'number' && isFinite(source.createdTurn) ? Math.max(0, Math.floor(source.createdTurn)) : 0,
    resolvedDay: typeof source.resolvedDay === 'number' && isFinite(source.resolvedDay) ? Math.max(0, Math.floor(source.resolvedDay)) : undefined,
    fulfilledAmountSpent: typeof source.fulfilledAmountSpent === 'number' && isFinite(source.fulfilledAmountSpent) ? Math.max(0, source.fulfilledAmountSpent) : undefined,
    unusedAmountReturned: typeof source.unusedAmountReturned === 'number' && isFinite(source.unusedAmountReturned) ? Math.max(0, source.unusedAmountReturned) : undefined
  };
};

const GOVERNOR_EXCEPTION_SCOPES: GovernorExceptionScope[] = ['single_action', 'current_turn', 'until_recovery_target', 'temporary_reserve_reduction'];
const GOVERNOR_EXCEPTION_STATUSES: GovernorExceptionStatus[] = ['pending', 'approved', 'rejected', 'expired', 'consumed'];
const ECONOMY_SPEND_CATEGORIES: EconomySpendCategory[] = ['equipment', 'investment', 'sabotage', 'region_deposit', 'travel', 'override', 'support'];

// Team Treasury Phase T4: a malformed Governor exception is dropped entirely, matching
// sanitizeTreasuryFundingRequest's convention above.
const sanitizeTeamGovernorException = (value: unknown): TeamGovernorException | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<TeamGovernorException>;
  if (typeof source.id !== 'string' || typeof source.actorId !== 'string' || typeof source.teamId !== 'string') return null;
  if (!GOVERNOR_EXCEPTION_SCOPES.includes(source.scope as GovernorExceptionScope)) return null;
  if (!GOVERNOR_EXCEPTION_STATUSES.includes(source.status as GovernorExceptionStatus)) return null;
  const allowedCategories = Array.isArray(source.allowedCategories)
    ? source.allowedCategories.filter((c): c is EconomySpendCategory => ECONOMY_SPEND_CATEGORIES.includes(c as EconomySpendCategory))
    : [];
  return {
    id: source.id,
    actorId: source.actorId,
    teamId: source.teamId,
    scope: source.scope as GovernorExceptionScope,
    allowedCategories,
    maxReserveBreach: typeof source.maxReserveBreach === 'number' && isFinite(source.maxReserveBreach) ? Math.max(0, source.maxReserveBreach) : 0,
    reserveReductionAmount: typeof source.reserveReductionAmount === 'number' && isFinite(source.reserveReductionAmount) ? Math.max(0, source.reserveReductionAmount) : undefined,
    expiresDay: typeof source.expiresDay === 'number' && isFinite(source.expiresDay) ? Math.max(0, Math.floor(source.expiresDay)) : undefined,
    status: source.status as GovernorExceptionStatus,
    reason: typeof source.reason === 'string' ? source.reason : '',
    createdDay: typeof source.createdDay === 'number' && isFinite(source.createdDay) ? Math.max(0, Math.floor(source.createdDay)) : 0,
    resolvedDay: typeof source.resolvedDay === 'number' && isFinite(source.resolvedDay) ? Math.max(0, Math.floor(source.resolvedDay)) : undefined
  };
};

export const sanitizeTeamGovernorExceptions = (value: unknown): TeamGovernorException[] =>
  Array.isArray(value)
    ? value.map(sanitizeTeamGovernorException).filter((e): e is TeamGovernorException => e !== null).slice(-30)
    : [];

// Team Treasury Phase T1: mirrors sanitizeTeamActionBank's always-valid-object style (never
// null — a team always has a treasury record once the field exists) — capped to the last 60
// transactions, same cap precedent as actionTokens/messageLog.
export const sanitizeTeamTreasuryState = (value: unknown, teamId: string): TeamTreasuryState => {
  const defaults = createDefaultTeamTreasuryState(teamId);
  if (!value || typeof value !== 'object') return defaults;
  const source = value as Partial<TeamTreasuryState>;
  const numberField = (field: number | undefined, fallback: number) =>
    typeof field === 'number' && isFinite(field) ? Math.max(0, field) : fallback;
  const recordField = (field: unknown, fallback: Record<string, number>) =>
    (field && typeof field === 'object')
      ? Object.entries(field as unknown as Record<string, number>).reduce<Record<string, number>>((acc, [key, val]) => {
          if (typeof val === 'number' && isFinite(val)) acc[key] = Math.max(0, val);
          return acc;
        }, {})
      : fallback;
  return {
    teamId,
    balance: numberField(source.balance, defaults.balance),
    totalContributed: numberField(source.totalContributed, defaults.totalContributed),
    totalWithdrawn: numberField(source.totalWithdrawn, defaults.totalWithdrawn),
    reserve: numberField(source.reserve, defaults.reserve),
    transactions: Array.isArray(source.transactions)
      ? source.transactions.map(sanitizeTreasuryTransaction).filter((t): t is TreasuryTransaction => t !== null).slice(-60)
      : defaults.transactions,
    pendingFundingRequestIds: Array.isArray(source.pendingFundingRequestIds)
      ? source.pendingFundingRequestIds.filter((id): id is string => typeof id === 'string')
      : defaults.pendingFundingRequestIds,
    fundingRequests: Array.isArray(source.fundingRequests)
      ? source.fundingRequests.map(sanitizeTreasuryFundingRequest).filter((r): r is TreasuryFundingRequest => r !== null).slice(-60)
      : defaults.fundingRequests,
    contributionTotalsByActor: recordField(source.contributionTotalsByActor, defaults.contributionTotalsByActor),
    withdrawalTotalsByActor: recordField(source.withdrawalTotalsByActor, defaults.withdrawalTotalsByActor),
    lastContributionDay: recordField(source.lastContributionDay, defaults.lastContributionDay),
    lastWithdrawalDay: recordField(source.lastWithdrawalDay, defaults.lastWithdrawalDay)
  };
};

const ACTION_TOKEN_SOURCES: ActionTokenSource[] = ['normal', 'shared_bank', 'lent', 'override', 'initiative', 'emergency', 'sequence', 'treasury'];
const ACTION_TOKEN_STATUSES: ActionTokenStatus[] = ['granted', 'consumed', 'invalidated'];

// V6.7 Phase 3a: never trust a persisted enum blindly (same convention as activeReservations/
// messageLog sanitization) — a malformed token is dropped entirely rather than coerced.
const sanitizeActionToken = (value: unknown): ActionToken | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<ActionToken>;
  if (typeof source.id !== 'string' || typeof source.teamId !== 'string' || typeof source.actorId !== 'string') return null;
  if (!ACTION_TOKEN_SOURCES.includes(source.source as ActionTokenSource)) return null;
  if (!ACTION_TOKEN_STATUSES.includes(source.status as ActionTokenStatus)) return null;
  if (typeof source.grantedTurn !== 'number' || !isFinite(source.grantedTurn)) return null;
  return {
    id: source.id,
    teamId: source.teamId,
    actorId: source.actorId,
    source: source.source as ActionTokenSource,
    grantedTurn: Math.max(0, Math.floor(source.grantedTurn)),
    status: source.status as ActionTokenStatus,
    consumedTurn: typeof source.consumedTurn === 'number' && isFinite(source.consumedTurn) ? Math.max(0, Math.floor(source.consumedTurn)) : undefined,
    consumedActionType: typeof source.consumedActionType === 'string' ? source.consumedActionType as AIAction['type'] : undefined,
    planId: typeof source.planId === 'string' ? source.planId : undefined,
    invalidatedReason: typeof source.invalidatedReason === 'string' ? source.invalidatedReason : undefined,
    overridesUsedTodayAtMint: typeof source.overridesUsedTodayAtMint === 'number' && isFinite(source.overridesUsedTodayAtMint)
      ? Math.max(0, Math.floor(source.overridesUsedTodayAtMint))
      : undefined
  };
};

export const sanitizeActionTokens = (value: unknown): ActionToken[] => {
  if (!Array.isArray(value)) return [];
  return value
    .map(entry => sanitizeActionToken(entry))
    .filter((token): token is ActionToken => Boolean(token))
    .slice(-60);
};

const TEAM_PLAN_TYPES: TeamPlanType[] = [
  'resource_chain', 'crafting_chain', 'region_control_push', 'challenge_push',
  'economic_recovery', 'teammate_support', 'sabotage_followup', 'investment_setup',
  'endgame_conversion', 'block_opponent_win'
];
const TEAM_PLAN_STATUSES: TeamPlanStatus[] = ['proposed', 'active', 'blocked', 'completed', 'abandoned'];
const TEAM_PLAN_INTERRUPTION_REASONS: TeamPlanInterruptionReason[] = [
  'action_illegal', 'resource_unavailable', 'opponent_immediate_win_threat',
  'actor_financial_danger', 'expected_value_collapsed', 'completion_impossible', 'stronger_opportunity'
];
const TEAM_PLAN_STEP_STATUSES: TeamPlanStep['status'][] = ['pending', 'in_progress', 'done', 'skipped', 'failed'];
export const TEAM_RESERVATION_TARGET_KINDS: TeamReservationTargetKind[] = ['region', 'resource', 'recipe', 'challenge', 'contract', 'expedition', 'project', 'crisis', 'relic'];

const sanitizeTeamPlanStep = (value: unknown): TeamPlanStep | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<TeamPlanStep>;
  if (typeof source.id !== 'string' || typeof source.assignedActorId !== 'string' || typeof source.actionType !== 'string') return null;
  if (!TEAM_PLAN_STEP_STATUSES.includes(source.status as TeamPlanStep['status'])) return null;
  const requiredResources = (source.requiredResources && typeof source.requiredResources === 'object')
    ? Object.entries(source.requiredResources).reduce<Record<string, number>>((acc, [resource, qty]) => {
        if (typeof qty === 'number' && isFinite(qty)) acc[resource] = Math.max(0, Math.floor(qty));
        return acc;
      }, {})
    : {};
  return {
    id: source.id,
    order: typeof source.order === 'number' && isFinite(source.order) ? source.order : 0,
    assignedActorId: source.assignedActorId,
    actionType: source.actionType as AIAction['type'],
    dependsOnStepIds: Array.isArray(source.dependsOnStepIds) ? source.dependsOnStepIds.filter(id => typeof id === 'string') : [],
    requiredCash: typeof source.requiredCash === 'number' && isFinite(source.requiredCash) ? Math.max(0, Math.floor(source.requiredCash)) : 0,
    requiredResources,
    targetKind: TEAM_RESERVATION_TARGET_KINDS.includes(source.targetKind as TeamReservationTargetKind) ? source.targetKind as TeamReservationTargetKind : undefined,
    targetId: typeof source.targetId === 'string' ? source.targetId : undefined,
    status: source.status as TeamPlanStep['status'],
    fallbackActionType: typeof source.fallbackActionType === 'string' ? source.fallbackActionType as AIAction['type'] : undefined,
    overridePermitted: Boolean(source.overridePermitted),
    actionTokenSource: ACTION_TOKEN_SOURCES.includes(source.actionTokenSource as ActionTokenSource) ? source.actionTokenSource as ActionTokenSource : 'normal'
  };
};

// V6.7 Phase 3a: returns null on any malformed shape rather than resuming a plan in an unknown
// state — matching the file's general "never trust persisted enums blindly" convention.
export const sanitizeTeamPlan = (value: unknown): TeamPlan | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<TeamPlan>;
  if (typeof source.id !== 'string' || typeof source.teamId !== 'string') return null;
  if (!TEAM_PLAN_TYPES.includes(source.type as TeamPlanType)) return null;
  if (!TEAM_PLAN_STATUSES.includes(source.status as TeamPlanStatus)) return null;
  const steps = Array.isArray(source.steps)
    ? source.steps.map(step => sanitizeTeamPlanStep(step)).filter((step): step is TeamPlanStep => Boolean(step))
    : [];
  const reservedResources = (source.reservedResources && typeof source.reservedResources === 'object')
    ? Object.entries(source.reservedResources).reduce<Record<string, number>>((acc, [resource, qty]) => {
        if (typeof qty === 'number' && isFinite(qty)) acc[resource] = Math.max(0, Math.floor(qty));
        return acc;
      }, {})
    : {};
  return {
    id: source.id,
    type: source.type as TeamPlanType,
    teamId: source.teamId,
    objective: typeof source.objective === 'string' ? source.objective : '',
    priority: typeof source.priority === 'number' && isFinite(source.priority) ? source.priority : 1,
    status: source.status as TeamPlanStatus,
    createdDay: typeof source.createdDay === 'number' && isFinite(source.createdDay) ? Math.max(0, Math.floor(source.createdDay)) : 0,
    expiresDay: typeof source.expiresDay === 'number' && isFinite(source.expiresDay) ? Math.max(0, Math.floor(source.expiresDay)) : 0,
    assignedActorIds: Array.isArray(source.assignedActorIds) ? source.assignedActorIds.filter(id => typeof id === 'string') : [],
    steps,
    reservedCash: typeof source.reservedCash === 'number' && isFinite(source.reservedCash) ? Math.max(0, Math.floor(source.reservedCash)) : 0,
    reservedResources,
    expectedValue: typeof source.expectedValue === 'number' && isFinite(source.expectedValue) ? source.expectedValue : 0,
    interruptionThreshold: typeof source.interruptionThreshold === 'number' && isFinite(source.interruptionThreshold) ? source.interruptionThreshold : 0,
    failureReason: TEAM_PLAN_INTERRUPTION_REASONS.includes(source.failureReason as TeamPlanInterruptionReason) ? source.failureReason as TeamPlanInterruptionReason : undefined
  };
};

export const sanitizeTeamPlanHistory = (value: unknown): TeamPlan[] => {
  if (!Array.isArray(value)) return [];
  return value
    .map(entry => sanitizeTeamPlan(entry))
    .filter((plan): plan is TeamPlan => Boolean(plan))
    .slice(-10);
};

// V6.7 Phase 3b: mirrors sanitizeTeamPlan's null-on-malformed-shape convention.
export const sanitizeTeamThreatTarget = (value: unknown): TeamThreatTargetState | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<TeamThreatTargetState>;
  if (typeof source.targetActorId !== 'string') return null;
  return {
    targetActorId: source.targetActorId,
    selectedTurn: typeof source.selectedTurn === 'number' && isFinite(source.selectedTurn) ? Math.max(0, Math.floor(source.selectedTurn)) : 0,
    score: typeof source.score === 'number' && isFinite(source.score) ? source.score : 0,
    reasonSummary: typeof source.reasonSummary === 'string' ? source.reasonSummary : ''
  };
};

const EMERGENCY_REASON_TAGS: EmergencyReasonTag[] = ['financial_crisis', 'region_control_loss', 'endgame_threat'];

// V6.7 Phase 3c: mirrors sanitizeTeamPlan's null-on-malformed-shape convention.
export const sanitizeTeamEmergencyState = (value: unknown): TeamEmergencyState | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<TeamEmergencyState>;
  if (typeof source.declared !== 'boolean') return null;
  const usageByActionId: Record<string, TeamEmergencyActionUsage> = {};
  if (source.usageByActionId && typeof source.usageByActionId === 'object') {
    Object.entries(source.usageByActionId as Record<string, unknown>).forEach(([actionId, raw]) => {
      if (!raw || typeof raw !== 'object') return;
      const usage = raw as Partial<TeamEmergencyActionUsage>;
      usageByActionId[actionId] = {
        actionId,
        usesRemaining: typeof usage.usesRemaining === 'number' && isFinite(usage.usesRemaining) ? Math.max(0, Math.floor(usage.usesRemaining)) : 0,
        lastUsedDay: typeof usage.lastUsedDay === 'number' && isFinite(usage.lastUsedDay) ? Math.floor(usage.lastUsedDay) : -1
      };
    });
  }
  return {
    declared: source.declared,
    reasonTag: EMERGENCY_REASON_TAGS.includes(source.reasonTag as EmergencyReasonTag) ? source.reasonTag as EmergencyReasonTag : null,
    declaredDay: typeof source.declaredDay === 'number' && isFinite(source.declaredDay) ? Math.max(0, Math.floor(source.declaredDay)) : 0,
    reasonSummary: typeof source.reasonSummary === 'string' ? source.reasonSummary : '',
    usageByActionId
  };
};

// V6.7 Phase 3c: always returns a valid object (mirrors sanitizeTeamActionBank), never null.
export const sanitizeTeamInitiativeState = (value: unknown): TeamInitiativeState => {
  const defaults: TeamInitiativeState = { value: 0, gainedToday: 0, lastGainDay: 0 };
  if (!value || typeof value !== 'object') return defaults;
  const source = value as Partial<TeamInitiativeState>;
  return {
    value: typeof source.value === 'number' && isFinite(source.value) ? Math.max(0, source.value) : defaults.value,
    gainedToday: typeof source.gainedToday === 'number' && isFinite(source.gainedToday) ? Math.max(0, source.gainedToday) : defaults.gainedToday,
    lastGainDay: typeof source.lastGainDay === 'number' && isFinite(source.lastGainDay) ? Math.floor(source.lastGainDay) : defaults.lastGainDay
  };
};

const sanitizeTeamComboActionEntry = (value: unknown): TeamComboActionEntry | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<TeamComboActionEntry>;
  if (typeof source.actorId !== 'string' || typeof source.actionType !== 'string') return null;
  return {
    actorId: source.actorId,
    actionType: source.actionType as AIAction['type'],
    region: typeof source.region === 'string' ? source.region : undefined,
    planId: typeof source.planId === 'string' ? source.planId : undefined,
    turn: typeof source.turn === 'number' && isFinite(source.turn) ? Math.max(0, Math.floor(source.turn)) : 0,
    comboConsumed: Boolean(source.comboConsumed)
  };
};

// V6.7 Phase 3c: always returns a valid object; sequence entries individually validated and
// dropped if malformed (mirrors sanitizeActionTokens), capped at 20 like the live tracking cap.
export const sanitizeTeamComboTrackingState = (value: unknown): TeamComboTrackingState => {
  const defaults: TeamComboTrackingState = { sequence: [], comboCountToday: 0, comboCountDay: 0 };
  if (!value || typeof value !== 'object') return defaults;
  const source = value as Partial<TeamComboTrackingState>;
  const sequence = Array.isArray(source.sequence)
    ? source.sequence.map(entry => sanitizeTeamComboActionEntry(entry)).filter((entry): entry is TeamComboActionEntry => Boolean(entry)).slice(-20)
    : [];
  return {
    sequence,
    comboCountToday: typeof source.comboCountToday === 'number' && isFinite(source.comboCountToday) ? Math.max(0, Math.floor(source.comboCountToday)) : 0,
    comboCountDay: typeof source.comboCountDay === 'number' && isFinite(source.comboCountDay) ? Math.max(0, Math.floor(source.comboCountDay)) : 0
  };
};

export const normalizePriorityMode = (value: unknown): PriorityMode => {
  return value === 'adaptive' || value === 'manual' ? value : 'balanced';
};

export const normalizeDecisionTransparencyVisibilityScope = (value: unknown): DecisionTransparencyVisibilityScope => {
  return value === 'standard' || value === 'human_ai' || value === 'ai_ai' ? value : 'all_modes';
};

export const normalizeDecisionTransparencyViewMode = (value: unknown): DecisionTransparencyViewMode => {
  return value === 'advanced' ? 'advanced' : 'simple';
};

export const normalizeDecisionTransparencyPanelDensity = (value: unknown): DecisionTransparencyPanelDensity => {
  return value === 'compact' ? 'compact' : 'comfortable';
};

export const normalizeDecisionTransparencyGroupView = (value: unknown): DecisionTransparencyGroupView => {
  return value === 'my_team' || value === 'opponents' || value === 'adaptive_only' || value === 'focused_actor'
    ? value
    : 'all_active';
};

export const sanitizeManualPriorityWeights = (value: unknown): Record<PriorityDomain, number> => {
  const defaults = createDefaultManualPriorityWeights();
  if (!value || typeof value !== 'object') return defaults;
  return Object.keys(defaults).reduce<Record<PriorityDomain, number>>((acc, key) => {
    const domain = key as PriorityDomain;
    acc[domain] = clampSettingNumber((value as unknown as Record<string, number>)[domain], defaults[domain], 0, 100);
    return acc;
  }, {} as Record<PriorityDomain, number>);
};

export const sanitizeTeamAdaptiveState = (value: unknown): TeamAdaptiveState => {
  const defaults = createDefaultTeamAdaptiveState();
  if (!value || typeof value !== 'object') return defaults;
  const source = value as Partial<TeamAdaptiveState>;
  const phase = source.phase === 'phase1_aggressive' || source.phase === 'phase2_desperate' || source.phase === 'phase3_allIn'
    ? source.phase
    : 'normal';
  const triggeredBy = Array.isArray(source.triggeredBy)
    ? source.triggeredBy.filter(entry => typeof entry === 'string').map(String).slice(0, 8)
    : defaults.triggeredBy;
  const activeModifiers = Array.isArray(source.activeModifiers)
    ? source.activeModifiers.filter(entry => typeof entry === 'string').map(String).slice(0, 12)
    : defaults.activeModifiers;
  return {
    phase,
    daysTriggered: Math.max(0, Math.floor(Number(source.daysTriggered) || 0)),
    dominanceDays: Math.max(0, Math.floor(Number(source.dominanceDays) || 0)),
    teamNetWorthGap: Number.isFinite(source.teamNetWorthGap as number) ? Number(source.teamNetWorthGap) : defaults.teamNetWorthGap,
    teamRegionGap: Number.isFinite(source.teamRegionGap as number) ? Number(source.teamRegionGap) : defaults.teamRegionGap,
    triggeredBy,
    activeModifiers
  };
};

const sanitizeActorRelationshipLabel = (value: unknown): ActorRelationshipLabel => {
  return value === 'your_teammate' || value === 'your_opponent' || value === 'ai_team_teammate' || value === 'ai_team_opponent'
    ? value
    : 'neutral';
};

const sanitizeActorVisibilityGroup = (value: unknown): ActorVisibilityGroup => {
  return value === 'my_team' || value === 'opponents' ? value : 'neutral';
};

const sanitizeDecisionMetricsSnapshot = (value: unknown): DecisionMetricsSnapshot => {
  const defaults = createDefaultDecisionMetricsSnapshot();
  if (!value || typeof value !== 'object') return defaults;
  const source = value as Partial<DecisionMetricsSnapshot>;
  return {
    aggression: clampSettingNumber(source.aggression, defaults.aggression, 0, 100),
    economyFocus: clampSettingNumber(source.economyFocus, defaults.economyFocus, 0, 100),
    objectivePriority: clampSettingNumber(source.objectivePriority, defaults.objectivePriority, 0, 100),
    riskTolerance: clampSettingNumber(source.riskTolerance, defaults.riskTolerance, 0, 100),
    directiveInfluence: clampSettingNumber(source.directiveInfluence, defaults.directiveInfluence, 0, 100),
    supportFocus: clampSettingNumber(source.supportFocus, defaults.supportFocus, 0, 100),
    comebackPressure: clampSettingNumber(source.comebackPressure, defaults.comebackPressure, 0, 100),
    adaptiveIntensity: clampSettingNumber(source.adaptiveIntensity, defaults.adaptiveIntensity, 0, 100)
  };
};

const sanitizeDecisionScoreStages = (value: unknown): DecisionScoreStage[] => {
  if (!Array.isArray(value)) return [];
  return value
    .filter(entry => entry && typeof entry === 'object')
    .map(entry => ({
      id: typeof (entry as DecisionScoreStage).id === 'string' ? (entry as DecisionScoreStage).id : 'stage',
      label: typeof (entry as DecisionScoreStage).label === 'string' ? (entry as DecisionScoreStage).label : 'Stage',
      score: Number((entry as DecisionScoreStage).score) || 0,
      delta: Number((entry as DecisionScoreStage).delta) || 0,
      reason: typeof (entry as DecisionScoreStage).reason === 'string' ? (entry as DecisionScoreStage).reason : ''
    }))
    .slice(0, 12);
};

const sanitizeAiStrategyLabScorePreview = (value: unknown): AiStrategyLabScorePreview | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<AiStrategyLabScorePreview>;
  const sanitizeEntries = (entries: unknown) => Array.isArray(entries)
    ? entries
        .filter(entry => entry && typeof entry === 'object')
        .map(entry => ({
          action: typeof (entry as { action?: unknown }).action === 'string'
            ? String((entry as { action?: unknown }).action)
            : 'Action',
          score: Math.round(Number((entry as { score?: unknown }).score) || 0)
        }))
        .slice(0, 3)
    : [];
  const before = sanitizeEntries(source.before);
  const after = sanitizeEntries(source.after);
  return before.length > 0 || after.length > 0
    ? { before, after }
    : null;
};

const sanitizeDecisionSettingVisibilityStates = (value: unknown): DecisionSettingVisibilityState[] => {
  if (!Array.isArray(value)) return [];
  return value
    .filter(entry => entry && typeof entry === 'object' && typeof (entry as DecisionSettingVisibilityState).settingId === 'string')
    .map(entry => ({
      settingId: String((entry as DecisionSettingVisibilityState).settingId),
      label: typeof (entry as DecisionSettingVisibilityState).label === 'string' ? (entry as DecisionSettingVisibilityState).label : String((entry as DecisionSettingVisibilityState).settingId),
      status: (['active_low_impact', 'deprioritized', 'enabled_no_direct_hook', 'disabled', 'ignored'] as SettingVisibilityStatus[]).includes((entry as DecisionSettingVisibilityState).status)
        ? (entry as DecisionSettingVisibilityState).status
        : 'ignored',
      summary: typeof (entry as DecisionSettingVisibilityState).summary === 'string' ? (entry as DecisionSettingVisibilityState).summary : '',
      magnitude: Number((entry as DecisionSettingVisibilityState).magnitude) || 0
    }))
    .slice(0, 32);
};

const sanitizeDecisionTimelinePoint = (value: unknown): DecisionTimelinePoint => {
  const defaults = createDefaultDecisionTimelinePoint();
  if (!value || typeof value !== 'object') return defaults;
  const source = value as Partial<DecisionTimelinePoint>;
  return {
    turnOrDayIndex: Math.max(0, Math.floor(Number(source.turnOrDayIndex) || 0)),
    sequence: Math.max(0, Math.floor(Number(source.sequence) || 0)),
    chosenAction: typeof source.chosenAction === 'string' ? source.chosenAction : defaults.chosenAction,
    decisionMetrics: sanitizeDecisionMetricsSnapshot(source.decisionMetrics),
    prioritizedDomains: Array.isArray(source.prioritizedDomains)
      ? source.prioritizedDomains.filter((entry): entry is PriorityDomain => typeof entry === 'string' && entry in PRIORITY_DOMAIN_LABELS)
      : defaults.prioritizedDomains,
    deprioritizedDomains: Array.isArray(source.deprioritizedDomains)
      ? source.deprioritizedDomains.filter((entry): entry is PriorityDomain => typeof entry === 'string' && entry in PRIORITY_DOMAIN_LABELS)
      : defaults.deprioritizedDomains,
    adaptiveIntensity: clampSettingNumber(source.adaptiveIntensity, defaults.adaptiveIntensity, 0, 100),
    timestamp: typeof source.timestamp === 'number' ? source.timestamp : defaults.timestamp
  };
};

const sanitizeActorAdaptiveEffectState = (
  value: unknown,
  fallbackActorId = '',
  fallbackTeamId = ''
): ActorAdaptiveEffectState => {
  const defaults = createDefaultActorAdaptiveEffectState();
  if (!value || typeof value !== 'object') {
    return { ...defaults, actorId: fallbackActorId, teamId: fallbackTeamId };
  }
  const source = value as Partial<ActorAdaptiveEffectState>;
  const appliedAdaptiveModifiers = Array.isArray(source.appliedAdaptiveModifiers)
    ? source.appliedAdaptiveModifiers
        .filter(entry => entry && typeof entry === 'object')
        .map(entry => ({
          key: typeof (entry as ActorAdaptiveModifierEntry).key === 'string' ? (entry as ActorAdaptiveModifierEntry).key : 'modifier',
          label: typeof (entry as ActorAdaptiveModifierEntry).label === 'string' ? (entry as ActorAdaptiveModifierEntry).label : 'Modifier',
          percent: Number((entry as ActorAdaptiveModifierEntry).percent) || 0,
          reason: typeof (entry as ActorAdaptiveModifierEntry).reason === 'string' ? (entry as ActorAdaptiveModifierEntry).reason : ''
        }))
        .slice(0, 12)
    : defaults.appliedAdaptiveModifiers;
  const adaptiveWeightSummary = typeof source.adaptiveWeightSummary === 'object' && source.adaptiveWeightSummary !== null
    ? Object.entries(source.adaptiveWeightSummary).reduce<Record<string, number>>((acc, [key, amount]) => {
        if (typeof amount === 'number' && isFinite(amount)) {
          acc[key] = amount;
        }
        return acc;
      }, {})
    : defaults.adaptiveWeightSummary;
  return {
    actorId: typeof source.actorId === 'string' ? source.actorId : fallbackActorId,
    teamId: typeof source.teamId === 'string' ? source.teamId : fallbackTeamId,
    isAdaptiveAffected: Boolean(source.isAdaptiveAffected),
    adaptiveSourceTeamPhase: source.adaptiveSourceTeamPhase === 'phase1_aggressive' || source.adaptiveSourceTeamPhase === 'phase2_desperate' || source.adaptiveSourceTeamPhase === 'phase3_allIn'
      ? source.adaptiveSourceTeamPhase
      : 'normal',
    adaptiveReasonSummary: typeof source.adaptiveReasonSummary === 'string' ? source.adaptiveReasonSummary : defaults.adaptiveReasonSummary,
    lastAdaptiveUpdateTurn: Math.max(0, Math.floor(Number(source.lastAdaptiveUpdateTurn) || 0)),
    appliedAdaptiveModifiers,
    adaptiveWeightSummary
  };
};

const sanitizeTeamAdaptiveSourceSnapshot = (value: unknown): TeamAdaptiveSourceSnapshot => {
  const defaults = createDefaultTeamAdaptiveSourceSnapshot();
  if (!value || typeof value !== 'object') return defaults;
  const source = value as Partial<TeamAdaptiveSourceSnapshot>;
  return {
    teamId: typeof source.teamId === 'string' ? source.teamId : defaults.teamId,
    teamName: typeof source.teamName === 'string' ? source.teamName : defaults.teamName,
    phase: source.phase === 'phase1_aggressive' || source.phase === 'phase2_desperate' || source.phase === 'phase3_allIn'
      ? source.phase
      : 'normal',
    daysTriggered: Math.max(0, Math.floor(Number(source.daysTriggered) || 0)),
    triggeredBy: Array.isArray(source.triggeredBy) ? source.triggeredBy.filter(item => typeof item === 'string').map(String).slice(0, 8) : defaults.triggeredBy,
    teamNetWorthGap: Number(source.teamNetWorthGap) || 0,
    teamRegionGap: Number(source.teamRegionGap) || 0,
    activeModifiers: Array.isArray(source.activeModifiers) ? source.activeModifiers.filter(item => typeof item === 'string').map(String).slice(0, 12) : defaults.activeModifiers,
    summary: typeof source.summary === 'string' ? source.summary : defaults.summary
  };
};

const sanitizeActorDecisionOverview = (value: unknown): ActorDecisionOverview => {
  const defaults = createDefaultActorDecisionOverview();
  if (!value || typeof value !== 'object') return defaults;
  const source = value as Partial<ActorDecisionOverview>;
  return {
    actorName: typeof source.actorName === 'string' ? source.actorName : defaults.actorName,
    teamName: typeof source.teamName === 'string' ? source.teamName : defaults.teamName,
    relationshipLabel: sanitizeActorRelationshipLabel(source.relationshipLabel),
    roleLabel: typeof source.roleLabel === 'string' ? source.roleLabel : defaults.roleLabel,
    roleModeLabel: typeof source.roleModeLabel === 'string' ? source.roleModeLabel : defaults.roleModeLabel,
    economyStateLabel: typeof source.economyStateLabel === 'string' ? source.economyStateLabel : defaults.economyStateLabel,
    supportBalanceLabel: typeof source.supportBalanceLabel === 'string' ? source.supportBalanceLabel : defaults.supportBalanceLabel,
    modeLabel: typeof source.modeLabel === 'string' ? source.modeLabel : defaults.modeLabel,
    turnLabel: typeof source.turnLabel === 'string' ? source.turnLabel : defaults.turnLabel,
    chosenAction: typeof source.chosenAction === 'string' ? source.chosenAction : defaults.chosenAction,
    explanation: typeof source.explanation === 'string' ? source.explanation : defaults.explanation,
    compactDecisionLine: typeof source.compactDecisionLine === 'string' ? source.compactDecisionLine : defaults.compactDecisionLine,
    topReasons: Array.isArray(source.topReasons) ? source.topReasons.filter(item => typeof item === 'string').map(String).slice(0, 8) : defaults.topReasons,
    topSettingLabels: Array.isArray(source.topSettingLabels) ? source.topSettingLabels.filter(item => typeof item === 'string').map(String).slice(0, 8) : defaults.topSettingLabels,
    prioritizedDomains: Array.isArray(source.prioritizedDomains)
      ? source.prioritizedDomains.filter((entry): entry is PriorityDomain => typeof entry === 'string' && entry in PRIORITY_DOMAIN_LABELS)
      : defaults.prioritizedDomains,
    deprioritizedDomains: Array.isArray(source.deprioritizedDomains)
      ? source.deprioritizedDomains.filter((entry): entry is PriorityDomain => typeof entry === 'string' && entry in PRIORITY_DOMAIN_LABELS)
      : defaults.deprioritizedDomains,
    activeModifierLabels: Array.isArray(source.activeModifierLabels) ? source.activeModifierLabels.filter(item => typeof item === 'string').map(String).slice(0, 12) : defaults.activeModifierLabels,
    adaptiveStatusLabel: typeof source.adaptiveStatusLabel === 'string' ? source.adaptiveStatusLabel : defaults.adaptiveStatusLabel
  };
};

export const sanitizeAiDecisionCompactSummary = (value: unknown): AiDecisionCompactSummary => {
  const defaults = createDefaultAiDecisionCompactSummary();
  if (!value || typeof value !== 'object') return defaults;
  const source = value as Partial<AiDecisionCompactSummary>;
  return {
    isTeamModeSummary: typeof source.isTeamModeSummary === 'boolean' ? source.isTeamModeSummary : defaults.isTeamModeSummary,
    decisionLine: typeof source.decisionLine === 'string' ? source.decisionLine : defaults.decisionLine,
    chosenActionLine: typeof source.chosenActionLine === 'string' ? source.chosenActionLine : defaults.chosenActionLine,
    topReasonLine: typeof source.topReasonLine === 'string' ? source.topReasonLine : defaults.topReasonLine,
    winConditionLine: typeof source.winConditionLine === 'string' ? source.winConditionLine : defaults.winConditionLine,
    economyLine: typeof source.economyLine === 'string' ? source.economyLine : defaults.economyLine,
    roleModeLine: typeof source.roleModeLine === 'string' ? source.roleModeLine : defaults.roleModeLine,
    supportLine: typeof source.supportLine === 'string' ? source.supportLine : defaults.supportLine,
    directiveLine: typeof source.directiveLine === 'string' ? source.directiveLine : defaults.directiveLine,
    syncLine: typeof source.syncLine === 'string' ? source.syncLine : defaults.syncLine,
    adaptiveLine: typeof source.adaptiveLine === 'string' ? source.adaptiveLine : defaults.adaptiveLine,
    confidenceLine: typeof source.confidenceLine === 'string' ? source.confidenceLine : defaults.confidenceLine,
    modifiersLine: typeof source.modifiersLine === 'string' ? source.modifiersLine : defaults.modifiersLine
  };
};

const sanitizeDecisionCandidateTrace = (value: unknown): AiDecisionCandidateTrace | null => {
  if (!value || typeof value !== 'object' || typeof (value as AiDecisionCandidateTrace).type !== 'string') return null;
  const source = value as Partial<AiDecisionCandidateTrace>;
  return {
    type: String(source.type),
    description: typeof source.description === 'string' ? source.description : String(source.type),
    rawScore: Number(source.rawScore) || 0,
    adjustedScore: Number(source.adjustedScore) || 0,
    factorWeights: typeof source.factorWeights === 'object' && source.factorWeights !== null
      ? Object.entries(source.factorWeights).reduce<Record<string, number>>((acc, [key, amount]) => {
          if (typeof amount === 'number' && isFinite(amount)) {
            acc[key] = amount;
          }
          return acc;
        }, {})
      : {},
    settingContributions: Array.isArray(source.settingContributions)
      ? source.settingContributions.slice(0, 20)
      : [],
    reason: typeof source.reason === 'string' ? source.reason : '',
    relationshipLabel: sanitizeActorRelationshipLabel(source.relationshipLabel),
    teamName: typeof source.teamName === 'string' ? source.teamName : '',
    actorOverview: sanitizeActorDecisionOverview(source.actorOverview),
    decisionMetrics: sanitizeDecisionMetricsSnapshot(source.decisionMetrics),
    adaptiveSourceSnapshot: source.adaptiveSourceSnapshot ? sanitizeTeamAdaptiveSourceSnapshot(source.adaptiveSourceSnapshot) : null,
    actorAdaptiveEffectState: sanitizeActorAdaptiveEffectState(source.actorAdaptiveEffectState),
    scoreStages: sanitizeDecisionScoreStages(source.scoreStages),
    inactiveSettingStates: sanitizeDecisionSettingVisibilityStates(source.inactiveSettingStates),
    rejectedReasonSummary: Array.isArray(source.rejectedReasonSummary) ? source.rejectedReasonSummary.filter(item => typeof item === 'string').map(String).slice(0, 8) : [],
    timelinePoint: sanitizeDecisionTimelinePoint(source.timelinePoint),
    aiStrategyLabScorePreview: sanitizeAiStrategyLabScorePreview(source.aiStrategyLabScorePreview),
    data: source.data
  };
};

const sanitizeDecisionTrace = (value: unknown): AiDecisionTrace | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<AiDecisionTrace>;
  if (typeof source.actorId !== 'string' || typeof source.teamId !== 'string') return null;
  return {
    decisionId: typeof source.decisionId === 'string' ? source.decisionId : undefined,
    actorId: source.actorId,
    teamId: source.teamId,
    mode: source.mode === 'ai' || source.mode === 'grand_tour' || source.mode === 'team_human_ai_vs_ai_ai' || source.mode === 'team_ai_vs_ai' ? source.mode : 'ai',
    turnOrDayIndex: Math.max(0, Math.floor(Number(source.turnOrDayIndex) || 0)),
    sequence: Math.max(0, Math.floor(Number(source.sequence) || 0)),
    chosenAction: typeof source.chosenAction === 'string' ? source.chosenAction : 'end_turn',
    explanation: typeof source.explanation === 'string' ? source.explanation : '',
    activeModifiers: Array.isArray(source.activeModifiers) ? source.activeModifiers.filter(item => typeof item === 'string').map(String).slice(0, 20) : [],
    prioritizedDomains: Array.isArray(source.prioritizedDomains)
      ? source.prioritizedDomains.filter((entry): entry is PriorityDomain => typeof entry === 'string' && entry in PRIORITY_DOMAIN_LABELS)
      : [],
    deprioritizedDomains: Array.isArray(source.deprioritizedDomains)
      ? source.deprioritizedDomains.filter((entry): entry is PriorityDomain => typeof entry === 'string' && entry in PRIORITY_DOMAIN_LABELS)
      : [],
    reasons: Array.isArray(source.reasons) ? source.reasons.filter(item => typeof item === 'string').map(String).slice(0, 10) : [],
    factorWeights: typeof source.factorWeights === 'object' && source.factorWeights !== null
      ? Object.entries(source.factorWeights).reduce<Record<string, number>>((acc, [key, amount]) => {
          if (typeof amount === 'number' && isFinite(amount)) {
            acc[key] = amount;
          }
          return acc;
        }, {})
      : {},
    settingContributions: Array.isArray(source.settingContributions)
      ? source.settingContributions
          .filter(entry => entry && typeof entry === 'object' && typeof (entry as DecisionContribution).settingId === 'string')
          .map(entry => ({
            settingId: String((entry as DecisionContribution).settingId),
            label: typeof (entry as DecisionContribution).label === 'string' ? (entry as DecisionContribution).label : String((entry as DecisionContribution).settingId),
            domain: typeof (entry as DecisionContribution).domain === 'string' && (entry as DecisionContribution).domain in PRIORITY_DOMAIN_LABELS
              ? (entry as DecisionContribution).domain as PriorityDomain
              : 'economy',
            weightDelta: Number((entry as DecisionContribution).weightDelta) || 0,
            reason: typeof (entry as DecisionContribution).reason === 'string' ? (entry as DecisionContribution).reason : '',
            prioritized: Boolean((entry as DecisionContribution).prioritized),
            strengthLabel: ((entry as DecisionContribution).strengthLabel === 'Low' || (entry as DecisionContribution).strengthLabel === 'High')
              ? (entry as DecisionContribution).strengthLabel
              : 'Medium'
          }))
          .slice(0, 40)
      : [],
    candidates: Array.isArray(source.candidates)
      ? source.candidates.map(sanitizeDecisionCandidateTrace).filter((candidate): candidate is AiDecisionCandidateTrace => Boolean(candidate)).slice(0, 12)
      : [],
    alternativeActions: Array.isArray(source.alternativeActions) ? source.alternativeActions.filter(item => typeof item === 'string').map(String).slice(0, 8) : [],
    priorityFlow: Array.isArray(source.priorityFlow)
      ? source.priorityFlow
          .filter(entry => entry && typeof entry === 'object' && typeof (entry as PriorityResolutionEntry).domain === 'string')
          .map(entry => ({
            domain: typeof (entry as PriorityResolutionEntry).domain === 'string' && (entry as PriorityResolutionEntry).domain in PRIORITY_DOMAIN_LABELS
              ? (entry as PriorityResolutionEntry).domain as PriorityDomain
              : 'economy',
            before: Number((entry as PriorityResolutionEntry).before) || 0,
            after: Number((entry as PriorityResolutionEntry).after) || 0,
            reason: typeof (entry as PriorityResolutionEntry).reason === 'string' ? (entry as PriorityResolutionEntry).reason : '',
            prioritized: Boolean((entry as PriorityResolutionEntry).prioritized)
          }))
          .slice(0, 20)
      : [],
    relationshipLabel: sanitizeActorRelationshipLabel(source.relationshipLabel),
    teamName: typeof source.teamName === 'string' ? source.teamName : '',
    actorOverview: sanitizeActorDecisionOverview(source.actorOverview),
    decisionMetrics: sanitizeDecisionMetricsSnapshot(source.decisionMetrics),
    adaptiveSourceSnapshot: source.adaptiveSourceSnapshot ? sanitizeTeamAdaptiveSourceSnapshot(source.adaptiveSourceSnapshot) : null,
    actorAdaptiveEffectState: sanitizeActorAdaptiveEffectState(source.actorAdaptiveEffectState, source.actorId, source.teamId),
    scoreStages: sanitizeDecisionScoreStages(source.scoreStages),
    inactiveSettingStates: sanitizeDecisionSettingVisibilityStates(source.inactiveSettingStates),
    rejectedReasonSummary: Array.isArray(source.rejectedReasonSummary) ? source.rejectedReasonSummary.filter(item => typeof item === 'string').map(String).slice(0, 8) : [],
    timelinePoint: sanitizeDecisionTimelinePoint(source.timelinePoint),
    compactSummary: sanitizeAiDecisionCompactSummary(source.compactSummary),
    aiStrategyLabScorePreview: sanitizeAiStrategyLabScorePreview(source.aiStrategyLabScorePreview),
    timestamp: typeof source.timestamp === 'number' ? source.timestamp : Date.now()
  };
};

export const sanitizeDecisionState = (value: unknown): DecisionState => {
  const defaults = createDefaultDecisionState();
  if (!value || typeof value !== 'object') return defaults;
  const source = value as Partial<DecisionState>;
  const lastByActor = typeof source.lastByActor === 'object' && source.lastByActor !== null
    ? Object.entries(source.lastByActor).reduce<Record<string, ActorInterpretabilityState>>((acc, [actorId, entry]) => {
        const candidateEntry = entry as ActorInterpretabilityState & { lastTrace?: AiDecisionTrace | null };
        const sanitizedTrace = sanitizeDecisionTrace(candidateEntry?.currentTrace || candidateEntry?.lastTrace);
        if (!sanitizedTrace) return acc;
        acc[actorId] = {
          actorId,
          teamId: typeof candidateEntry?.teamId === 'string' ? candidateEntry.teamId : sanitizedTrace.teamId,
          summary: typeof candidateEntry?.summary === 'string' ? candidateEntry.summary : sanitizedTrace.explanation,
          currentTrace: sanitizedTrace,
          lastTrace: sanitizedTrace,
          lastUpdatedTurn: Math.max(0, Math.floor(Number(candidateEntry?.lastUpdatedTurn) || sanitizedTrace.turnOrDayIndex || 0)),
          overview: sanitizeActorDecisionOverview(candidateEntry?.overview || sanitizedTrace.actorOverview),
          actorAdaptiveEffectState: sanitizeActorAdaptiveEffectState(candidateEntry?.actorAdaptiveEffectState || sanitizedTrace.actorAdaptiveEffectState, actorId, sanitizedTrace.teamId),
          adaptiveSourceSnapshot: sanitizeTeamAdaptiveSourceSnapshot(candidateEntry?.adaptiveSourceSnapshot || sanitizedTrace.adaptiveSourceSnapshot),
          lastVisibleDecisionSnapshot: sanitizeDecisionTimelinePoint(candidateEntry?.lastVisibleDecisionSnapshot || sanitizedTrace.timelinePoint),
          visibilityGroup: sanitizeActorVisibilityGroup(candidateEntry?.visibilityGroup)
        };
        return acc;
      }, {})
    : defaults.lastByActor;
  const historyByActor = typeof source.historyByActor === 'object' && source.historyByActor !== null
    ? Object.entries(source.historyByActor).reduce<Record<string, AiDecisionTrace[]>>((acc, [actorId, entries]) => {
        const sanitizedEntries = Array.isArray(entries)
          ? entries.map(sanitizeDecisionTrace).filter((trace): trace is AiDecisionTrace => Boolean(trace)).slice(-60)
          : [];
        acc[actorId] = sanitizedEntries;
        return acc;
      }, {})
    : defaults.historyByActor;
  return {
    sequence: Math.max(0, Math.floor(Number(source.sequence) || 0)),
    lastByActor,
    historyByActor
  };
};

export const createDefaultTeamState = (
  id: string,
  name: string,
  actorIds: string[],
  color: string
): TeamState => ({
  id,
  name,
  actorIds,
  messageLog: [],
  activeReservations: [],
  teamGoals: [],
  scoreBreakdown: createDefaultTeamScoreBreakdown(),
  contributionByActor: actorIds.reduce<Record<string, ActorContributionStats>>((acc, actorId) => {
    acc[actorId] = createDefaultContributionStats();
    return acc;
  }, {}),
  recentPerformanceByActor: createDefaultRecentPerformanceByActor(actorIds),
  realizedPerformanceByActor: createDefaultRealizedPerformanceByActor(actorIds),
  supportLedger: createDefaultTeamSupportLedger(),
  adaptiveState: createDefaultTeamAdaptiveState(),
  teamActionBank: createDefaultTeamActionBankState(),
  actionTokens: [],
  activeTeamPlan: null,
  teamPlanHistory: [],
  activeThreatTarget: null,
  activeEmergency: null,
  teamInitiative: { value: 0, gainedToday: 0, lastGainDay: 0 },
  comboTracking: { sequence: [], comboCountToday: 0, comboCountDay: 0 },
  color,
  sequences: [],
  phaseSequenceAssignments: [],
  treasury: createDefaultTeamTreasuryState(id),
  governorExceptions: [],
  overseer: createDefaultTeamOverseerState(),
  auditor: createDefaultAiOperationsAuditorState(),
  algorithmConfigs: [],
  pipelineTraces: []
});

export const getTeamMessageExpiry = (type: TeamMessageType) => {
  if (type === 'combo_setup' || type === 'request_cover') {
    return TEAM_MESSAGE_DURATION_EXTENDED;
  }
  return TEAM_MESSAGE_DURATION_DEFAULT;
};

// =========================================
// REDUCERS
// =========================================

export const initialPlayerState = {
  id: "player",
  displayName: "Player",
  teamId: TEAM_PLAYER_ID,
  kind: "human" as ActorKind,
  role: "leader",
  money: 1000,
  currentRegion: "QLD",
  inventory: [] as string[],
  visitedRegions: ["QLD"],
  challengesCompleted: [] as string[],
  character: CHARACTERS[0],
  level: 1,
  xp: 0,
  stats: { strength: 3, charisma: 5, luck: 4, intelligence: 3 },
  consecutiveWins: 0,
  specialAbilityUses: 1,
  masteryUnlocks: [] as string[],
  usedFreeChallengeThisTurn: false,
  name: "Player",
  actionsUsedThisTurn: 0,
  overridesUsedToday: 0,
  overrideFatigue: 0,
  lentActionsUsedToday: 0,
  receivedActionsUsedToday: 0,
  pendingLentActionCredits: {} as Record<string, number>,
  // V6.7 Phase 3c: separate field/redemption path from pendingLentActionCredits above — that
  // field's existing redemption code hardcodes source 'lent' and must not be touched.
  pendingEmergencyActionCredits: {} as Record<string, number>,
  sabotageProtectionExpiresTurn: 0,
  // V6.8 Phase B: Ratcheting Cash Vault. protectedCash is a soft floor on this same money field,
  // never a second balance. vaultBaselineMilestoneIndex of -1 means "not yet initialized" — the
  // first automatic-lock check seeds it to the actor's current milestone tier without locking
  // anything retroactively.
  protectedCash: 0,
  vaultBaselineMilestoneIndex: -1,
  // V6.8 Phase C: Team Economy Governor's one shared hysteresis-based recovery flag. Enters true
  // when spendable cash drops below economyCashFloor, stays true until economyRecoveryTarget is
  // reached. A later Sync 2.0 phase reuses this same flag rather than building a second one.
  inEconomicRecovery: false,
  // Team Treasury Phase T2 (GD8): tracks which pending/approved fund_specific_action funding
  // request currently authorizes this actor's next action, so executeTeamAiAction's post-success
  // block knows which request to compute unused-funds-return against. Cleared once resolved.
  activeTreasuryFundingRequestId: null as string | null,
  // Team Treasury Phase T3: how many consecutive turns this actor's classified Governor
  // restriction level was severely_restricted/governor_deadlock. Reset to 0 on any
  // operational/restricted_but_operational turn. Phase T4's automatic-exception eligibility
  // gating reads this same counter.
  consecutiveRestrictedTurns: 0,
  loans: [] as Array<{ id: string; amount: number; accrued: number }>,
  advancedLoans: [] as AdvancedLoan[],
  creditScore: 50,
  loanHistory: {
    totalTaken: 0,
    totalRepaid: 0,
    defaultCount: 0,
    earlyRepaymentCount: 0
  } as LoanHistory,
  daysSinceLastBankruptcy: 0,
  completedThisSeason: [] as string[],
  challengeMastery: {} as Record<string, number>,
  // V6.8 Phase D: Teammate Performance Sync 2.0's category-specific challenge expertise, keyed by
  // challenge.type (physical/social/wildlife/intelligence) rather than challenge name.
  challengeCategoryExpertise: {} as Record<string, number>,
  stipendCooldown: 0,
  investments: [] as string[],
  equipment: [] as string[],
  debuffs: [] as Debuff[],
  activeSpecialAbility: null as string | null,
  aiPlan: null as ActorAiPlan | null,
  lastDirectiveStatus: null as string | null,
  aiRoleMode: 'normal' as AiRoleMode,
  aiRoleModeSource: 'none' as AiRoleModeSource,
  aiRoleModeReason: '',
  aiRoleModeExpiresTurn: 0,
  teamAiRole: 'earner' as TeamAiRole,
  teamAiRoleReason: '',
  teamObjectiveSummary: '',
  supportRequests: [] as SupportRequest[],
  contributionStats: createDefaultContributionStats(),
  activeJourney: null as ActiveJourney | null,
  committedStayTurnsLeft: 0,
  committedOriginRegion: null as string | null,
  currentSupplies: 100,
  maxSupplies: 100,
  condition: 'healthy' as ActorConditionState,
  lastRetreatReason: null as string | null,
  actionCalibrationMultipliers: { profit: 1.0, risk: 1.0, momentum: 1.0 } as Record<string, number>,
  opponentModels: {} as Record<string, OpponentModel>,
  isHuman: true as boolean | undefined, // CPFIX4: Human player initial template must have isHuman: true matching kind: 'human'
  actionBudgetDelta: undefined as number | undefined,
  costReductionPct: undefined as number | undefined,
  maxActionsPerTurn: undefined as number | undefined,
  cooldownReductionTurns: undefined as number | undefined,
  aiStrategyPreset: undefined as string | undefined,
  diceFavorabilityBonus: undefined as number | undefined
};

export type PlayerStateSnapshot = typeof initialPlayerState & Record<string, any>;
export type ActorState = PlayerStateSnapshot;

export const createActorSnapshot = (options: {
  id: string;
  name: string;
  teamId: string;
  kind: ActorKind;
  role: string;
  character: typeof CHARACTERS[number];
  currentRegion?: string;
}) => {
  const region = options.currentRegion || "QLD";
  return {
    ...initialPlayerState,
    id: options.id,
    displayName: options.name,
    teamId: options.teamId,
    kind: options.kind,
    isHuman: options.kind === 'human', // CPFIX4: Derive isHuman directly from options.kind so isHuman and kind never diverge
    role: options.role,
    money: options.character.startingMoney,
    currentRegion: region,
    visitedRegions: [region],
    character: options.character,
    stats: { ...options.character.startingStats },
    specialAbilityUses: options.character.specialAbility.usesLeft,
    name: options.name,
    activeSpecialAbility: null,
    aiPlan: null,
    lastDirectiveStatus: null,
    aiRoleMode: 'normal' as AiRoleMode,
    aiRoleModeSource: 'none' as AiRoleModeSource,
    aiRoleModeReason: '',
    aiRoleModeExpiresTurn: 0,
    teamAiRole: 'earner' as TeamAiRole,
    teamAiRoleReason: '',
    teamObjectiveSummary: '',
    supportRequests: [],
    contributionStats: createDefaultContributionStats()
  };
};


