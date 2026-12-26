// <imports> written by `npm run imports`: do not edit this block
import React, { useState } from 'react';
import { useCallback } from '../core/use-callback';
import {
  type AiCommunicationResponse, type AiMemoriesByActor, answerMemoryAwareQuery, appendCommunicationMessage, buildAuthorizedSnapshotFromGame,
  classifyCommunicationIntent, communicationToAskGameAnswer, createEmptyCommunicationState, isMemoryAwareAskIntent, isPersistenceConsentActive,
  loadPersistencePolicy, migrateCommunicationState, parseTeamPlanInstruction, type PersistentMemorySnapshot, resolveAiMemoryActorId,
  sanitizeTeamStrategicPlansByTeam, shouldEmitLiveCommunication, type TeamStrategicPlan,
} from './memory';
import {
  type AI_MOOD_STATES, CHARACTERS, DEFAULT_ACTION_POINT_COSTS, DEFAULT_SAFE_PLACEHOLDER_RECOMMENDATION, getBuiltinInfrastructureProjects,
  getBuiltinRegionalContracts, MAX_INVENTORY, OVERRIDE_FATIGUE_DECAY, REGIONAL_INVESTMENTS,
} from '../data/regions-challenges-goods';
import {
  type ActionExecutionContext, type ActorConditionState, calculateActorConditionState, type CanonicalGameState, canonicalStateFromLiveRuntime,
  type ChallengeCompletionLogEntry, computeTravelCostCore, createDefaultCampaignState, createDefaultCrisisChainState,
  createDefaultCustomScenarioBuilderState, createDefaultExpeditionRunState, createDefaultNarrativePopupState, createDefaultPublicStabilityState,
  type DirectiveStrengthSource, type ExpeditionLog, type FlexibleAction, type FlexibleActorState, type GameAction, type GameActionType,
  type GameModeSelection, getActionPointCost, getEquipmentEffects, getRemainingActionPoints, type InfrastructureProject, type NegotiationLogEntry,
  type PlayerPattern, type PlayerTrackedObjective, process, type Proposal, reduceGameAction, type RegionalContract, type RegionalDevelopmentLevel,
  type RegionDeposits, type RelicRewardItem, type RelicSlot, type RngAuditSnapshot, type ScenarioObjective, type ScenarioOutcome,
} from '../data/types';
import {
  createDefaultAutoModeGlobalSettings, createDefaultCommandCenterSettings, createDefaultGrandTourState, createDefaultGuardianAiSettings,
  createDefaultNegotiationCenterState, createDefaultNegotiationStats, createDefaultRegionControlStats, DEFAULT_GAME_SETTINGS, sanitizeTeamAutoModePolicy,
} from '../data/default-settings';
import {
  computeActorChallengeScore, cosmeticRandom, type DecisionState, type DeterministicCounters, drawGameplayRandom, globalDeterministicCounters,
  globalRngRegistry, nextActionAttemptId, nextCorrelationId, nextLedgerEventId, sanitizeGameSettings, type TeamState, withGameplayExecutionContext,
} from '../core/helpers';
import {
  type GameSettingsState, GUARDIAN_RISK_CATEGORIES, type GuardianAiProtectionLevel, type GuardianAiResponseMode, type GuardianAiSettings,
  type GuardianDeduplicationSettings, type GuardianEvaluatorToggles, type GuardianRiskCategory, type GuardianRiskSeverity, type GuardianRiskThresholds,
  type GuardianSessionOverrideControls, type LedgerIntegrityViolation,
} from '../saves/save-load-replay';
import { type ActorState, type GameStateAction, initialPlayerState } from '../rules/actions-and-reducer';
import { calculateCreditScore, calculateNetWorth } from '../rules/economy-and-teams';
import { type AskGameAnswerCard, calculateEffectiveReserveFloor } from '../advice/ask-the-game';
import { answerIntentLayerQuestion, type CoPilotTakeoverScope, type CoPilotTakeoverSession } from '../assistants/guardian';
import {
  computeProposalFingerprint, computeRegionControlStats, deriveProposalSeverity, getActorById, getActorRegionalStanding, normalizeAutoModeCategory,
  normalizePermissionMode, sanitizeRegionDeposits, type StrategyTeamProposal, validateActionPointAction, validateTakeoverActionWith10PointPass,
} from '../assistants/command-center';
import { globalUISurfaceManager, useGlobalUISurfaceManager, WidgetConflictStatusOverlay } from '../screens/shared-parts';
import {
  type ActiveAiTurnSession, type ActorAutoModePolicy, AUTO_MODE_PRESETS, type AutoModeAdjustmentOutcome, type AutoModeAdjustmentPackage,
  type AutoModeAdjustmentRecord, type AutoModeCategoryToggles, type AutoModeDirectorRequest, type AutoModeGlobalSettings, type AutoModeIntensity,
  type AutoModeNumericalLimits, type AutoModeObservationWindow, type AutoModePayloadChanges, type AutoModePerformanceHistory,
  type AutoModePerformanceState, type AutoModePermission, type AutoModePresetId, type AutoModeProposal, type AutoModeRecommendationNotificationLevel,
  type AutoModeReplayEvent, type AutoModeRuntimeState, type AutoModeTransparency, type CompetitivePositionComponents, type CompetitivePositionScore,
  createDefaultAutoModeRuntimeState, sanitizeActorAutoModePolicy, type TeamAutoModePolicy, updateOpponentModel,
} from '../assistants/team-oversight';
import { type TeamOperatingSystemState } from '../advice/team-intelligence';
import { createEmptyGI3StrategyState } from '../advice/game-intelligence-3';
import { createEmptyBackgroundAIState } from '../advice/background-ai';
import { createEmptySettingsIntelligenceState } from '../advice/settings-intelligence';
import { createEmptyDiplomacyState } from '../world/diplomacy';
import { createEmptyWorldReactionState } from '../world/world-reactions';
import { type LivingRegionsState } from '../world/living-regions';
import { type RegionalFactionsState } from '../world/factions';
import { type MatchContentState } from '../rules/scenarios-and-dilemmas';
import { rivalMercyProgress } from './match-flow';
import { keepUnlistedEntries } from '../saves/session-safety';
import { isV101Match } from '../data/foundations-v101';
import { v101NormalizePlayerName } from '../saves/first-run-and-save-safety';
import {
  V101_ASK_INTELLIGENCE_POINTER, v101AskActionFromQuery, v101AskAffordabilityTarget, v101AskGenericAnswer, v101AskIntentLayerApplies, v101AskLiveFacts,
  v101AskLoanText, v101AskNoToolAnswer, v101AskPlayerStatusText, v101AskSettingCurrent, v101AskSettingDefault, v101AskSettingsAnswer,
  v101DrawerActionCandidates, v101DrawerActionLabel, v101IsEngineBackedActionType, v101IsGhostActionType, v101LiveRegionPicture,
} from '../advice/advice-you-can-trust';
import { v101AutoModeRuntimeExtras, v101RulesSourceIsV101Match } from '../core/engine-integrity';
import { kernelTalentsOf } from '../../kernel/state';
// </imports>
// ============================================================================
// SECTION 9: CORE AI SYSTEMS
// ============================================================================
export const createDefaultDecisionState = (): DecisionState => ({
  sequence: 0,
  lastByActor: {},
  historyByActor: {}
});

// GL1: Game Activity Ledger — Foundations. A genuinely separate, optional, disabled-by-default,
// append-only, ID-linked history of match activity, distinct from the AI Operations Auditor's own
// eventLog (which detects operational problems) and from Decision Transparency's own per-actor
// trace history above (which only ever keeps the LATEST/a capped recent history per actor, not a
// full cross-referenced timeline). Modeled after AiOperationsEvent's own discriminated-fields
// shape, but genuinely new structure: one flat event record carrying every ID a later phase might
// need to cross-reference (decision/action/plan/config/approval/treasury-request/setting-change/
// auditor-incident/parent-event/correlation-chain), rather than a closed per-type union — GL1's own
// scope is schema + bounded storage only, so no emission call sites exist yet (GL2's job).
type GameActivityLedgerCategory =
  | 'action'
  | 'decision'
  | 'approval'
  | 'treasury'
  | 'settings_change'
  | 'auditor_incident'
  | 'plan'
  | 'config'
  | 'match_lifecycle'
  | 'system_health'
  | 'anomaly'
  | 'copilot_action'
  | 'copilot_event'
  | 'guardian_event';

export type GameActivityLedgerEventCategory = GameActivityLedgerCategory;

export const GAME_ACTIVITY_LEDGER_EVENT_CATEGORIES: GameActivityLedgerEventCategory[] = [
  'action', 'decision', 'approval', 'treasury', 'settings_change', 'auditor_incident', 'plan', 'config', 'match_lifecycle', 'system_health', 'anomaly', 'copilot_action', 'copilot_event', 'guardian_event'
];

export type GameActivityLedgerSeverity = 'info' | 'warning' | 'critical' | 'diagnostic';

export interface GameActivityLedgerParticipants {
  actorId?: string;
  teamId?: string;
  targetActorId?: string;
  targetTeamId?: string;
  sourceSystemId?: string;
}
export interface GameActivityLedgerCausalLinkage {
  causalChainId?: string;
  parentEventId?: string;
  rootEventId?: string;
  causalDepth?: number;
}

export type ExpectationOutcomeCategory =
  | 'met_expectations'
  | 'underperformed'
  | 'catastrophic_failure';

export interface ExpectationAnalysis {
  expectedUtility: number;
  expectedRoi: number;
  expectedCashChange: number;
  evaluationTurnTarget: number;
  evaluated?: boolean;
  evaluationDay?: number;
  actualCashChange?: number;
  utilityDelta?: number;
  outcomeCategory?: ExpectationOutcomeCategory;
  notes?: string;
}

export interface SystemInfluenceBreakdown {
  economyGovernorWeight: number;
  overseerPriority: number;
  sequenceBias: number;
}

export function createGameActivityLedgerEvent(
  category: GameActivityLedgerEventCategory,
  summary: string,
  options?: Partial<GameActivityLedgerEvent> & { counters?: DeterministicCounters; turn?: number; day?: number }
): GameActivityLedgerEvent {
  const counters = options?.counters || globalDeterministicCounters;
  const eventId = options?.id || options?.eventId || nextLedgerEventId(counters, options?.matchId || 'match');
  const timestamp = options?.timestamp !== undefined
    ? options.timestamp
    : ((options?.day !== undefined && options?.turn !== undefined)
        ? options.day * 10000 + options.turn
        : 0);
  const causalChainId = options?.causalLinkage?.causalChainId || options?.causalChainId || options?.correlationChainId;
  const parentEventId = options?.causalLinkage?.parentEventId || options?.parentEventId;
  const rootEventId = options?.causalLinkage?.rootEventId || options?.rootEventId;
  const causalDepth = options?.causalLinkage?.causalDepth ?? options?.causalDepth;

  return {
    id: eventId,
    eventId,
    sequenceId: options?.sequenceId || 0,
    matchId: options?.matchId || 'unknown_match',
    category,
    eventType: options?.eventType || options?.actionType || category,
    severity: options?.severity || 'info',
    participants: options?.participants || {
      actorId: options?.actorId || undefined,
      teamId: options?.teamId || undefined,
    },
    causalLinkage: {
      causalChainId,
      parentEventId,
      rootEventId,
      causalDepth
    },
    causalChainId,
    parentEventId,
    rootEventId,
    causalDepth,
    expectation: options?.expectation ? { ...options.expectation } : undefined,
    systemInfluences: options?.systemInfluences ? { ...options.systemInfluences } : (options?.systemInfluence ? { ...options.systemInfluence } : undefined),
    systemInfluence: options?.systemInfluence ? { ...options.systemInfluence } : (options?.systemInfluences ? { ...options.systemInfluences } : undefined),
    payload: options?.payload || {},
    day: options?.day || 1,
    turn: options?.turn || 0,
    teamId: options?.teamId || null,
    actorId: options?.actorId || null,
    summary,
    bookmarked: typeof options?.bookmarked === 'boolean' ? options.bookmarked : undefined,
    annotation: typeof options?.annotation === 'string' ? options.annotation : undefined,
    tags: Array.isArray(options?.tags) ? options.tags.filter((t): t is string => typeof t === 'string' && t.trim() !== '') : undefined,
    decisionId: options?.decisionId,
    actionType: options?.actionType,
    planId: options?.planId,
    configId: options?.configId,
    configRevision: options?.configRevision,
    approvalRequestId: options?.approvalRequestId,
    treasuryRequestId: options?.treasuryRequestId,
    settingKey: options?.settingKey,
    source: options?.source,
    auditorIncidentId: options?.auditorIncidentId,
    diagnostics: options?.diagnostics,
    timestamp,
    integrityHash: '',
    rngAudit: options?.rngAudit || (typeof globalRngRegistry !== 'undefined' ? globalRngRegistry.getAuditSnapshot() : undefined)
  };
}

export function addActivityLedgerEntry(
  gameState: any,
  entry: Partial<GameActivityLedgerEvent> & { summary: string; category?: GameActivityLedgerEventCategory }
): any {
  if (!gameState || typeof gameState !== 'object') return gameState;
  const updatedState = gameState as ExtendedGameState;
  if (!updatedState.gameActivityLedger) {
    updatedState.gameActivityLedger = createDefaultGameActivityLedgerState();
  }
  if (!Array.isArray(updatedState.gameActivityLedger.events)) {
    updatedState.gameActivityLedger.events = [];
  }

  const turn = updatedState.turn || updatedState.day || updatedState.turnCounter || 1;
  const day = updatedState.day || 1;
  const category = entry.category || 'approval';
  const eventId = entry.id || entry.eventId || `evt_ledger_${Date.now()}_${cosmeticRandom().toString(36).substring(2, 7)}`;

  const ledgerEvent: GameActivityLedgerEvent = createGameActivityLedgerEvent(
    category,
    entry.summary,
    {
      ...entry,
      id: eventId,
      eventId,
      turn,
      day,
      timestamp: entry.timestamp || Date.now(),
      severity: entry.severity || 'info',
      eventType: entry.eventType || 'activity_ledger_entry',
      payload: entry.payload || {}
    }
  );

  updatedState.gameActivityLedger.events.unshift(ledgerEvent);
  if (updatedState.gameActivityLedger.events.length > 500) {
    updatedState.gameActivityLedger.events = updatedState.gameActivityLedger.events.slice(0, 500);
  }
  updatedState.eventLogs = updatedState.gameActivityLedger.events;
  return updatedState;
}

export type ProposalLifecycleStage =
  | 'created'
  | 'updated'
  | 'consolidated'
  | 'dismissed'
  | 'snoozed'
  | 'superseded'
  | 'expired'
  | 'escalated'
  | 'approved'
  | 'rejected';

export function recordProposalLifecycleEvent(
  gameState: ExtendedGameState,
  stage: ProposalLifecycleStage,
  proposal: AutoModeProposal,
  details?: Record<string, unknown>
): ExtendedGameState {
  const turn = gameState.turn || gameState.day || gameState.turnCounter || 1;
  const day = gameState.day || 1;
  const actorIdStr = String(proposal.actorId ?? proposal.targetActorId ?? 0);

  const stageTitles: Record<ProposalLifecycleStage, string> = {
    created: `Auto Mode Proposal Created: ${proposal.title || 'Proposal'}`,
    updated: `Auto Mode Proposal Updated: ${proposal.title || 'Proposal'}`,
    consolidated: `Auto Mode Proposals Consolidated: ${proposal.title || 'Plan'}`,
    dismissed: `Auto Mode Proposal Dismissed: ${proposal.title || 'Proposal'}`,
    snoozed: `Auto Mode Proposal Snoozed: ${proposal.title || 'Proposal'}`,
    superseded: `Auto Mode Proposal Superseded: ${proposal.title || 'Proposal'}`,
    expired: `Auto Mode Proposal Expired: ${proposal.title || 'Proposal'}`,
    escalated: `Auto Mode Proposal Escalated: ${proposal.title || 'Proposal'}`,
    approved: `Auto Mode Proposal Approved: ${proposal.title || 'Proposal'}`,
    rejected: `Auto Mode Proposal Rejected: ${proposal.title || 'Proposal'}`
  };

  const eventType = `automode_proposal_${stage}`;
  const summary = stageTitles[stage] || `Auto Mode Proposal ${stage}: ${proposal.title || proposal.id}`;

  let detailCtx = '';
  if (details) {
    if (details.snoozedTurns !== undefined && details.dismissedUntilTurn !== undefined) {
      detailCtx = ` (snoozed for ${details.snoozedTurns} turns until turn ${details.dismissedUntilTurn})`;
    } else if (details.dismissedUntilTurn !== undefined) {
      detailCtx = ` (dismissed until turn ${details.dismissedUntilTurn})`;
    } else if (details.reason) {
      detailCtx = ` (${details.reason})`;
    } else if (details.supersededBy) {
      detailCtx = ` (superseded by ${details.supersededBy})`;
    } else if (details.consolidatedCount) {
      detailCtx = ` (consolidated ${details.consolidatedCount} packages)`;
    }
  }

  if (gameState.autoModeRuntime) {
    if (!gameState.autoModeRuntime.ledgerLog) gameState.autoModeRuntime.ledgerLog = [];
    gameState.autoModeRuntime.ledgerLog.unshift(`[${eventType.toUpperCase()}] ${summary}${detailCtx} (Actor ${actorIdStr}, Turn ${turn})`);
    if (gameState.autoModeRuntime.ledgerLog.length > 500) {
      gameState.autoModeRuntime.ledgerLog = gameState.autoModeRuntime.ledgerLog.slice(0, 500);
    }
  }

  return addActivityLedgerEntry(gameState, {
    category: 'approval',
    eventType,
    severity: (proposal.severity === 'critical' ? 'critical' : proposal.severity === 'important' ? 'warning' : 'info') as GameActivityLedgerSeverity,
    summary,
    actorId: actorIdStr,
    teamId: proposal.targetTeam || proposal.targetTeamId,
    timestamp: Date.now(),
    payload: {
      proposalId: proposal.id,
      stage,
      actorId: actorIdStr,
      category: proposal.category,
      family: proposal.family || (typeof deriveProposalFamily === 'function' ? deriveProposalFamily(proposal) : proposal.category),
      fingerprint: proposal.fingerprint,
      severity: proposal.severity,
      packageId: proposal.packageId || proposal.proposedPackage?.packageId || proposal.actionPackage?.packageId,
      turn,
      day,
      ...(details || {})
    }
  });
}

export const globalGameActivityLedgerEvents: GameActivityLedgerEvent[] = [];

// GL9: the enumerated set of "why did this setting change" sources, exactly as specified — used
// by updateGameSetting (below) so every settings_change ledger event can distinguish a direct
// player edit from a preset/reset/import/migration/automation/replay/game-system/dependency/
// auditor/developer-driven change, without inventing a second, parallel classification scheme.
export type SettingsChangeSource =
  | 'direct_player_change' | 'preset' | 'section_reset' | 'full_reset'
  | 'imported_configuration' | 'save_file_migration' | 'automation' | 'replay'
  | 'automatic_game_system' | 'dependency_correction' | 'auditor_recovery' | 'developer_diagnostic'
  | 'dependency_autofix' | 'rescue_action';
const SETTINGS_CHANGE_SOURCES: SettingsChangeSource[] = [
  'direct_player_change', 'preset', 'section_reset', 'full_reset', 'imported_configuration',
  'save_file_migration', 'automation', 'replay', 'automatic_game_system', 'dependency_correction',
  'auditor_recovery', 'developer_diagnostic', 'dependency_autofix', 'rescue_action'
];

// GL9: the metadata bag passed to updateGameSetting for a single settings_change event.
export interface SettingChangeMetadata {
  settingLabel: string;
  section: string;
  source: SettingsChangeSource;
  relatedActorId?: string;
  relatedTeamId?: string;
  parentEventId?: string;
  correlationChainId?: string;
  effectiveImmediately?: boolean;
  inactiveDueToGate?: string;
  cascadedSettingKeys?: string[];
}

interface ActorEconomicSnapshot {
  timestamp: number;
  actorId: string;
  teamId?: string;
  money: number;
  netWorth: number;
  treasuryBalance: number;
  vaultProtectedCash: number;
  riskScore: number;
  creditScore: number;
  actionsUsedThisTurn: number;
  inventoryTotalCount: number;
  inventoryMap: Record<string, number>;
  regionsControlledCount: number;
  region: string;
  activeSequenceId: string | null;
  sequenceStepIndex: number | null;
  economicPhase: string;
  activeDebuffCount: number;
}

export interface BeforeAfterDelta {
  actorId: string;
  actionType: string;
  executionSuccess: boolean;
  numericDeltas: {
    moneyDelta: number;
    netWorthDelta: number;
    treasuryDelta: number;
    vaultProtectedCashDelta: number;
    riskScoreDelta: number;
    creditScoreDelta: number;
    actionsUsedDelta: number;
    inventoryTotalDelta: number;
    regionsControlledDelta: number;
    activeDebuffDelta: number;
  };
  structuralTransitions: {
    region: { before: string; after: string; changed: boolean };
    activeSequenceId: { before: string | null; after: string | null; changed: boolean };
    sequenceStepIndex: { before: number | null; after: number | null; changed: boolean };
    economicPhase: { before: string; after: string; changed: boolean };
  };
  inventoryItemDeltas: Record<string, number>;
}

interface ActionExecutedPayload {
  category: 'action';
  actionType: string;
  description?: string;
  cost?: number;
  wager?: number;
  region?: string;
  success?: boolean;
  stateDelta?: BeforeAfterDelta;
  details?: Record<string, unknown>;
}

interface DecisionProposedPayload {
  category: 'decision';
  engineId: string;
  decisionType: string;
  score: number;
  explanation?: string;
  candidatesCount?: number;
  details?: Record<string, unknown>;
}

interface ApprovalRequestedPayload {
  category: 'approval';
  requestId: string;
  mode: string;
  outcome: 'approved' | 'rejected' | 'auto_approved' | 'auto_rejected' | 'pending';
  reason?: string;
  details?: Record<string, unknown>;
}

interface TreasuryTransactionPayload {
  category: 'treasury';
  transactionType: 'deposit' | 'withdrawal_request' | 'withdrawal_approval' | 'refund' | 'auto_allocation';
  amount: number;
  balanceAfter: number;
  reason?: string;
  details?: Record<string, unknown>;
}

interface SettingsChangePayload {
  category: 'settings_change';
  settingKey: string;
  previousValue: unknown;
  newValue: unknown;
  details?: Record<string, unknown>;
}

interface AuditorIncidentPayload {
  category: 'auditor_incident';
  incidentId: string;
  ruleId: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  resolutionAction?: string;
  details?: Record<string, unknown>;
}

interface PlanProgressPayload {
  category: 'plan';
  planId: string;
  stepId?: string;
  stepIndex?: number;
  status: 'created' | 'step_completed' | 'interrupted' | 'completed' | 'abandoned';
  details?: Record<string, unknown>;
}

interface ConfigChangedPayload {
  category: 'config';
  configType: 'algorithm_builder' | 'human_automation' | 'overseer_personality' | 'auditor_policy';
  configId: string;
  action: 'created' | 'updated' | 'activated' | 'deactivated' | 'deleted';
  details?: Record<string, unknown>;
}

interface MatchLifecyclePayload {
  category: 'match_lifecycle';
  eventKind: 'match_start' | 'day_start' | 'day_end' | 'turn_start' | 'turn_end' | 'match_end';
  day: number;
  turn?: number;
  winnerTeamId?: string;
  details?: Record<string, unknown>;
}

interface SystemHealthPayload {
  category: 'system_health';
  component: string;
  status: 'healthy' | 'degraded' | 'error' | 'recovery';
  message: string;
  details?: Record<string, unknown>;
}

export type GameActivityLedgerPayload =
  | ActionExecutedPayload
  | DecisionProposedPayload
  | ApprovalRequestedPayload
  | TreasuryTransactionPayload
  | SettingsChangePayload
  | AuditorIncidentPayload
  | PlanProgressPayload
  | ConfigChangedPayload
  | MatchLifecyclePayload
  | SystemHealthPayload;

export interface GameActivityLedgerEvent {
  id: string;
  eventId: string;
  sequenceId: number;
  matchId: string;
  category: GameActivityLedgerEventCategory;
  eventType: string;
  severity: GameActivityLedgerSeverity;
  participants: GameActivityLedgerParticipants;
  causalLinkage: GameActivityLedgerCausalLinkage;
  causalChainId?: string;
  parentEventId?: string;
  rootEventId?: string;
  causalDepth?: number;
  expectation?: any;
  systemInfluences?: any;
  systemInfluence?: any;
  delta?: any;
  correlationChain?: string[];
  correlationChainId?: string;
  integrityHash?: string;
  payload: GameActivityLedgerPayload | Record<string, unknown>;
  timestamp: number;
  day: number;
  turn: number;
  teamId: string | null;
  actorId: string | null;
  summary: string;
  // Extended metadata & annotations (Phase 10)
  bookmarked?: boolean;
  annotation?: string;
  tags?: string[];
  decisionId?: string;
  actionType?: string;
  action?: string;
  isEscalated?: boolean;
  directiveStrength?: string;
  planId?: string;
  configId?: string;
  configRevision?: number;
  approvalRequestId?: string;
  treasuryRequestId?: string;
  settingKey?: string;
  source?: SettingsChangeSource;
  auditorIncidentId?: string;
  diagnostics?: Record<string, unknown>;
  stateHash?: string;
  /** Co-Pilot accepted-move events record the hash pair (V9.7: declared; already written since V8). */
  stateHashBefore?: string;
  stateHashAfter?: string;
  rngAudit?: RngAuditSnapshot;
}

export interface GameActivityLedgerCollection {
  id: string;
  name: string;
  description: string;
  createdTimestamp: number;
  updatedTimestamp?: number;
  eventIds: string[];
  tags: string[];
}
export interface GameActivityLedgerState {
  matchId: string;
  events: GameActivityLedgerEvent[];
  collections?: GameActivityLedgerCollection[];
  archivedEvents?: GameActivityLedgerEvent[];
  nextSequenceId: number;
  totalEventsRecorded: number;
  paused: boolean;
  lastEventHash?: string;
}

export interface DiagnosticBundleFilterOptions {
  categories?: GameActivityLedgerEventCategory[];
  severities?: GameActivityLedgerSeverity[];
  bookmarkedOnly?: boolean;
  rootCausalOnly?: boolean;
  minDay?: number;
  maxDay?: number;
}

export interface DiagnosticBundleMetadata {
  bundleId: string;
  bundleVersion: string;
  createdTimestamp: number;
  matchId: string;
  day: number;
  totalEventsIncluded: number;
  filterOptions?: DiagnosticBundleFilterOptions;
}

export interface DiagnosticBundle {
  metadata: DiagnosticBundleMetadata;
  events: GameActivityLedgerEvent[];
  auditorIncidents?: any[];
  replayEvents?: any[];
  integrityReport?: any;
}

export interface BundleImportValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  eventCount: number;
}

type LedgerRetentionPolicy = 'keep_recent' | 'keep_critical';

export interface PruneLedgerEventsOptions {
  maxEvents: number;
  policy: LedgerRetentionPolicy;
  preserveBookmarks?: boolean;
  preserveRootCausal?: boolean;
  criticalCategories?: GameActivityLedgerEventCategory[];
}

export interface PruneLedgerEventsResult {
  activeEvents: GameActivityLedgerEvent[];
  prunedEvents: GameActivityLedgerEvent[];
  totalBefore: number;
  totalAfterActive: number;
  totalPruned: number;
  protectedBookmarkCount: number;
  protectedRootCausalCount: number;
  protectedCriticalCount: number;
}

export const GAME_ACTIVITY_LEDGER_MAX_EVENTS_CEILING = 5000;

export const calculateEventIntegrityHash = (
  prevHash: string,
  sequenceId: number,
  eventId: string,
  timestamp: number,
  category: string,
  eventType: string
): string => {
  const clean = (val: any) => String(val ?? '').replace(/:/g, '\\:');
  const str = `${clean(prevHash || '00000000')}:${sequenceId}:${clean(eventId)}:${timestamp}:${clean(category)}:${clean(eventType)}`;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
};

export const createDefaultGameActivityLedgerState = (): GameActivityLedgerState => ({
  matchId: nextCorrelationId(globalDeterministicCounters, 'match'),
  events: [],
  collections: [],
  archivedEvents: [],
  nextSequenceId: 1,
  lastEventHash: '00000000',
  totalEventsRecorded: 0,
  paused: false
});

export const captureGameStateSnapshot = (
  actor: any,
  team?: any,
  riskScore: number = 0
): ActorEconomicSnapshot => {
  const prevPolicy = globalRngRegistry.auditPolicy || 'monitor';
  const inventoryMap: Record<string, number> = {};
  let inventoryTotalCount = 0;

  if (Array.isArray(actor?.inventory)) {
    for (const item of actor.inventory) {
      const name = typeof item === 'string' ? item : (item?.name || 'unknown');
      const qty = typeof item === 'object' && typeof item?.quantity === 'number' && Number.isFinite(item.quantity) ? item.quantity : 1;
      inventoryMap[name] = (inventoryMap[name] || 0) + qty;
      inventoryTotalCount += qty;
    }
  }

  return {
    timestamp: Date.now(),
    actorId: actor?.id || '',
    teamId: team?.id || actor?.teamId,
    money: typeof actor?.money === 'number' && Number.isFinite(actor.money) ? actor.money : 0,
    netWorth: typeof actor?.netWorth === 'number' && Number.isFinite((actor as Record<string, unknown>).netWorth as number) ? (actor as Record<string, unknown>).netWorth as number : 0,
    treasuryBalance: typeof team?.treasury?.balance === 'number' && Number.isFinite(team.treasury.balance) ? team.treasury.balance : (typeof team?.treasuryBalance === 'number' && Number.isFinite(team.treasuryBalance) ? team.treasuryBalance : 0),
    vaultProtectedCash: typeof team?.cashVault?.protectedCash === 'number' && Number.isFinite(team.cashVault.protectedCash) ? team.cashVault.protectedCash : 0,
    riskScore: typeof riskScore === 'number' && Number.isFinite(riskScore) ? riskScore : 0,
    creditScore: typeof actor?.creditScore === 'number' && Number.isFinite(actor.creditScore) ? actor.creditScore : 0,
    actionsUsedThisTurn: typeof actor?.actionsUsedThisTurn === 'number' && Number.isFinite(actor.actionsUsedThisTurn) ? actor.actionsUsedThisTurn : 0,
    inventoryTotalCount,
    inventoryMap,
    regionsControlledCount: Array.isArray(team?.regionsControlled) ? team.regionsControlled.length : (Array.isArray(actor?.visitedRegions) ? actor.visitedRegions.length : 0),
    region: typeof actor?.currentRegion === 'string' ? actor.currentRegion : (typeof actor?.region === 'string' ? actor.region : ''),
    activeSequenceId: team?.activeSequenceId || actor?.activeSequenceId || null,
    sequenceStepIndex: typeof actor?.sequenceStepIndex === 'number' && Number.isFinite(actor.sequenceStepIndex) ? actor.sequenceStepIndex : null,
    economicPhase: typeof actor?.economicPhase === 'string' ? actor.economicPhase : 'normal',
    activeDebuffCount: Array.isArray(actor?.activeDebuffs) ? actor.activeDebuffs.length : 0
  };
};

export const computeBeforeAfterDelta = (
  before: ActorEconomicSnapshot,
  after: ActorEconomicSnapshot,
  actionType: string,
  executionSuccess: boolean = true
): BeforeAfterDelta => {
  const inventoryItemDeltas: Record<string, number> = {};
  const allItems = new Set([...Object.keys(before.inventoryMap || {}), ...Object.keys(after.inventoryMap || {})]);

  for (const item of allItems) {
    const qtyBefore = before.inventoryMap?.[item] || 0;
    const qtyAfter = after.inventoryMap?.[item] || 0;
    const diff = qtyAfter - qtyBefore;
    if (diff !== 0) {
      inventoryItemDeltas[item] = diff;
    }
  }

  return {
    actorId: before.actorId,
    actionType,
    executionSuccess,
    numericDeltas: {
      moneyDelta: after.money - before.money,
      netWorthDelta: after.netWorth - before.netWorth,
      treasuryDelta: after.treasuryBalance - before.treasuryBalance,
      vaultProtectedCashDelta: after.vaultProtectedCash - before.vaultProtectedCash,
      riskScoreDelta: after.riskScore - before.riskScore,
      creditScoreDelta: after.creditScore - before.creditScore,
      actionsUsedDelta: after.actionsUsedThisTurn - before.actionsUsedThisTurn,
      inventoryTotalDelta: after.inventoryTotalCount - before.inventoryTotalCount,
      regionsControlledDelta: after.regionsControlledCount - before.regionsControlledCount,
      activeDebuffDelta: after.activeDebuffCount - before.activeDebuffCount
    },
    structuralTransitions: {
      region: {
        before: before.region,
        after: after.region,
        changed: before.region !== after.region
      },
      activeSequenceId: {
        before: before.activeSequenceId,
        after: after.activeSequenceId,
        changed: before.activeSequenceId !== after.activeSequenceId
      },
      sequenceStepIndex: {
        before: before.sequenceStepIndex,
        after: after.sequenceStepIndex,
        changed: before.sequenceStepIndex !== after.sequenceStepIndex
      },
      economicPhase: {
        before: before.economicPhase,
        after: after.economicPhase,
        changed: before.economicPhase !== after.economicPhase
      }
    },
    inventoryItemDeltas
  };
};

const sanitizeGameActivityLedgerEvent = (value: unknown): GameActivityLedgerEvent | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<GameActivityLedgerEvent>;
  const id = typeof source.eventId === 'string' ? source.eventId : (typeof source.id === 'string' ? source.id : null);
  if (!id || typeof source.matchId !== 'string' || typeof source.summary !== 'string') return null;
  if (!GAME_ACTIVITY_LEDGER_EVENT_CATEGORIES.includes(source.category as GameActivityLedgerEventCategory)) return null;

  const sequenceId = typeof source.sequenceId === 'number' && Number.isFinite(source.sequenceId) ? source.sequenceId : 1;
  const category = source.category as GameActivityLedgerEventCategory;
  const eventType = typeof source.eventType === 'string' ? source.eventType : (source.actionType || (category as string));
  const timestamp = typeof source.timestamp === 'number' && Number.isFinite(source.timestamp) ? source.timestamp : Date.now();
  const integrityHash = typeof source.integrityHash === 'string'
    ? source.integrityHash
    : calculateEventIntegrityHash('00000000', sequenceId, id, timestamp, category, eventType);

  const participants: GameActivityLedgerParticipants = {
    actorId: typeof source.actorId === 'string' ? source.actorId : (source.participants?.actorId),
    teamId: typeof source.teamId === 'string' ? source.teamId : (source.participants?.teamId),
    targetActorId: source.participants?.targetActorId,
    targetTeamId: source.participants?.targetTeamId,
    sourceSystemId: source.participants?.sourceSystemId
  };

  const causalLinkage: GameActivityLedgerCausalLinkage = {
    causalChainId: source?.causalLinkage?.causalChainId || source.causalChainId || source.correlationChainId,
    parentEventId: source?.causalLinkage?.parentEventId || source.parentEventId,
    rootEventId: source?.causalLinkage?.rootEventId || source.rootEventId,
    causalDepth: typeof source?.causalLinkage?.causalDepth === 'number'
      ? source?.causalLinkage?.causalDepth
      : (typeof source?.causalDepth === 'number' ? source?.causalDepth : undefined)
  };

  const severity: GameActivityLedgerSeverity =
    source.severity === 'warning' || source.severity === 'critical' || source.severity === 'diagnostic'
      ? source.severity
      : 'info';

  const bookmarked = typeof source.bookmarked === 'boolean' ? source.bookmarked : undefined;
  const annotation = typeof source.annotation === 'string' ? source.annotation : undefined;
  const tags = Array.isArray(source.tags) ? source.tags.filter((t): t is string => typeof t === 'string' && t.trim() !== '') : undefined;

  return {
    id,
    eventId: id,
    sequenceId,
    matchId: source.matchId,
    category,
    eventType,
    severity,
    participants,
    causalLinkage,
    payload: (source.payload && typeof source.payload === 'object') ? (source.payload as Record<string, unknown>) : {},
    day: typeof source.day === 'number' && Number.isFinite(source.day) ? Math.max(0, Math.floor(source.day)) : 0,
    turn: typeof source.turn === 'number' && Number.isFinite(source.turn) ? Math.max(0, Math.floor(source.turn)) : 0,
    teamId: typeof source.teamId === 'string' ? source.teamId : (participants.teamId || null),
    actorId: typeof source.actorId === 'string' ? source.actorId : (participants.actorId || null),
    bookmarked,
    annotation,
    tags,
    decisionId: typeof source.decisionId === 'string' ? source.decisionId : undefined,
    actionType: typeof source.actionType === 'string' ? source.actionType : undefined,
    planId: typeof source.planId === 'string' ? source.planId : undefined,
    configId: typeof source.configId === 'string' ? source.configId : undefined,
    configRevision: typeof source.configRevision === 'number' ? source.configRevision : undefined,
    approvalRequestId: typeof source.approvalRequestId === 'string' ? source.approvalRequestId : undefined,
    treasuryRequestId: typeof source.treasuryRequestId === 'string' ? source.treasuryRequestId : undefined,
    settingKey: typeof source.settingKey === 'string' ? source.settingKey : undefined,
    source: SETTINGS_CHANGE_SOURCES.includes(source.source as SettingsChangeSource) ? (source.source as SettingsChangeSource) : undefined,
    auditorIncidentId: typeof source.auditorIncidentId === 'string' ? source.auditorIncidentId : undefined,
    parentEventId: typeof source.parentEventId === 'string' ? source.parentEventId : undefined,
    correlationChainId: typeof source.correlationChainId === 'string' ? source.correlationChainId : undefined,
    correlationChain: Array.isArray(source.correlationChain) ? source.correlationChain.filter((t): t is string => typeof t === 'string' && t.trim() !== '') : (typeof source.correlationChainId === 'string' ? [source.correlationChainId] : undefined),
    causalChainId: causalLinkage.causalChainId,
    rootEventId: causalLinkage.rootEventId,
    causalDepth: causalLinkage?.causalDepth,
    expectation: source.expectation ? { ...source.expectation } : undefined,
    systemInfluences: source.systemInfluences ? { ...source.systemInfluences } : (source.systemInfluence ? { ...source.systemInfluence } : undefined),
    systemInfluence: source.systemInfluence ? { ...source.systemInfluence } : (source.systemInfluences ? { ...source.systemInfluences } : undefined),
    summary: source.summary,
    diagnostics: (source.diagnostics && typeof source.diagnostics === 'object') ? source.diagnostics : undefined,
    timestamp,
    integrityHash
  };
};
// MILESTONE 3: UNIVERSAL 12-STAGE ACTION LIFECYCLE ARCHITECTURE

export interface FeatureAuditTrackingRecord {
  featureId: string;
  featureName: string;
  stage: UniversalActionStage;
  timestamp: number;
  status: UniversalActionStatus;
  stateHashBefore?: string;
  stateHashAfter?: string;
  auditDetails?: Record<string, unknown>;
}

export interface FeatureAuditTrackingState {
  records: FeatureAuditTrackingRecord[];
  activeAudits: Record<string, UniversalActionStage>;
  totalAudited: number;
  lastAuditTimestamp?: number;
}

export function createDefaultFeatureAuditTrackingState(): FeatureAuditTrackingState {
  return {
    records: [],
    activeAudits: {},
    totalAudited: 0
  };
}

export function recordFeatureAuditState(
  currentState: FeatureAuditTrackingState,
  record: Omit<FeatureAuditTrackingRecord, 'timestamp'>
): FeatureAuditTrackingState {
  const timestamp = Date.now();
  const fullRecord: FeatureAuditTrackingRecord = { ...record, timestamp };
  const records = [...currentState.records, fullRecord].slice(-100);
  const activeAudits = { ...currentState.activeAudits };
  if (record.status === 'completed' || record.status === 'failed' || record.status === 'cancelled') {
    delete activeAudits[record.featureId];
  } else {
    activeAudits[record.featureId] = record.stage;
  }
  return {
    records,
    activeAudits,
    totalAudited: currentState.totalAudited + 1,
    lastAuditTimestamp: timestamp
  };
}

export function auditFeaturePipelineStage(
  featureId: string,
  featureName: string,
  stage: UniversalActionStage,
  status: UniversalActionStatus,
  details?: Record<string, unknown>
): FeatureAuditTrackingRecord {
  return {
    featureId,
    featureName,
    stage,
    timestamp: Date.now(),
    status,
    auditDetails: details
  };
}

export type UniversalActionStage =
  | 'INTENT_CREATED'
  | 'REQUIREMENTS_CHECKED'
  | 'RESOURCES_RESERVED'
  | 'APPROVAL_REQUESTED'
  | 'APPROVAL_RESOLVED'
  | 'EXECUTION_STARTED'
  | 'STATE_MUTATED'
  | 'DELTA_CALCULATED'
  | 'STATE_HASHED'
  | 'EXPECTATION_VERIFIED'
  | 'LEDGER_RECORDED'
  | 'FOLLOWUP_SCHEDULED';

export type UniversalActionStatus =
  | 'executing'
  | 'pending'
  | 'success'
  | 'failure'
  | 'failed'
  | 'cancelled'
  | 'intent_created'
  | 'requirements_failed'
  | 'requirements_checked'
  | 'resources_reserved'
  | 'approval_pending'
  | 'approval_rejected'
  | 'approval_resolved'
  | 'state_mutated'
  | 'delta_calculated'
  | 'state_hashed'
  | 'expectation_verified'
  | 'ledger_recorded'
  | 'completed';

export interface StageHistoryRecord {
  stage: UniversalActionStage;
  timestamp: number;
  status: UniversalActionStatus;
  details?: Record<string, unknown>;
}

export interface UniversalActionAttempt {
  id?: string;
  action?: GameAction;
  actorId: string;
  currentStage: UniversalActionStage;
  status: UniversalActionStatus;
  history?: StageHistoryRecord[];
  startTurn?: number;
  startDay?: number;
  endTurn?: number;
  endDay?: number;
  beforeSnapshot?: ActorEconomicSnapshot;
  afterSnapshot?: ActorEconomicSnapshot;
  delta?: BeforeAfterDelta;
  stateHash?: string;
  expectation?: ExpectationAnalysis;
  rootEventId?: string;
  parentEventId?: string;
  executionResult?: unknown;
  error?: string;
  timestamps: { created?: number; started?: number; updated?: number; completed?: number };
  stageHistory?: StageHistoryRecord[];
  actionAttemptId?: string;
  actionType?: string;
  teamId?: string;
  correlationChain?: string[];
  parameters?: Record<string, unknown>;
  featureAuditRecords?: FeatureAuditTrackingRecord[];
  featureAuditState?: FeatureAuditTrackingState;
}

export interface UniversalActionAttemptContext {
  actionAttemptId?: string;
  actorId: string;
  teamId?: string;
  actionType: string;
  parameters?: Record<string, unknown>;
  rootEventId?: string;
  parentEventId?: string;
  correlationChain?: string[];
  counters?: DeterministicCounters;
  action?: any;
  getActorState?: (actorId?: string) => any;
  getTeamState?: (teamId?: string) => any;
  checkRequirements?: () => boolean | { passed: boolean; reason?: string };
  reserveResources?: () => boolean | { success: boolean; reason?: string };
  checkApproval?: () => boolean | { approved?: boolean; autoApproved?: boolean; reason?: string };
  recordLedger?: (event: GameActivityLedgerEvent) => void;
  recordReplay?: (attempt: UniversalActionAttempt) => void;
  getCanonicalState?: () => any;
  verifyExpectation?: (result: any) => ExpectationAnalysis;
  scheduleFollowup?: (attempt: UniversalActionAttempt) => void;
  featureAuditState?: FeatureAuditTrackingState;
  onAuditRecord?: (record: FeatureAuditTrackingRecord, nextAuditState: FeatureAuditTrackingState) => void;
}

const CANONICALIZE_SKIP_KEYS = new Set([
  'gameState',
  'gameSettings',
  'settings',
  'takeoverSession',
  'eventLogs',
  'gameActivityLedger',
  'replay',
  'notifications',
  'uiState',
  'parent',
  'stateNode',
  '_owner',
  'window',
  'document'
]);

export function canonicalize(
  value: unknown,
  seen?: WeakSet<object>,
  depth: number = 0,
  budget?: { n: number }
): unknown {
  const MAX_DEPTH = 8;
  const MAX_NODES = 4000;
  const nodeBudget = budget || { n: 0 };
  if (value === null || value === undefined) return null;
  if (typeof value !== 'object') {
    if (typeof value === 'number') {
      if (!isFinite(value)) return "0.0000";
      return value.toFixed(4);
    }
    return value;
  }
  if (depth > MAX_DEPTH) return '[MaxDepth]';
  if (++nodeBudget.n > MAX_NODES) return '[Truncated]';
  const seenSet = seen || new WeakSet<object>();
  if (seenSet.has(value as object)) return '[Circular]';
  seenSet.add(value as object);
  if (typeof Element !== 'undefined' && value instanceof Element) return '[DOM]';
  if (value instanceof Map) {
    const mapObj: Record<string, unknown> = {};
    for (const [k, v] of value.entries()) {
      mapObj[String(k)] = v;
    }
    return canonicalize(mapObj, seenSet, depth + 1, nodeBudget);
  }
  if (value instanceof Set) {
    return canonicalize(Array.from(value), seenSet, depth + 1, nodeBudget);
  }
  if (Array.isArray(value)) {
    return value.map(item => canonicalize(item, seenSet, depth + 1, nodeBudget));
  }
  const obj = value as Record<string, unknown>;
  const sortedKeys = Object.keys(obj).sort();
  const result: Record<string, unknown> = {};
  for (const key of sortedKeys) {
    if (CANONICALIZE_SKIP_KEYS.has(key) || key.startsWith('__react')) continue;
    const val = obj[key];
    if (val !== undefined && typeof val !== 'function') {
      result[key] = canonicalize(val, seenSet, depth + 1, nodeBudget);
    }
  }
  return result;
}

export function computeTakeoverFingerprint(stateObj: any): string {
  try {
    const gs = stateObj && typeof stateObj === 'object' && stateObj.gameState && !('day' in stateObj) && !('turnCounter' in stateObj)
      ? stateObj.gameState
      : stateObj;
    const player = gs?.player || {};
    const raw = `${gs?.day ?? 0}|${gs?.turnCounter ?? gs?.turn ?? 0}|${gs?.currentActorId ?? ''}|${gs?.currentTurn ?? ''}|${player.money ?? 0}|${player.actionsUsedThisTurn ?? 0}|${player.currentRegion ?? player.region ?? ''}`;
    let hash = 0x811c9dc5;
    for (let i = 0; i < raw.length; i++) {
      hash ^= raw.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0).toString(16).padStart(8, '0');
  } catch {
    return '00000000';
  }
}

export function computeCanonicalStateHash(stateObj: any): string {
  try {
    let cleanState: Record<string, unknown> = {};
    const budget = { n: 0 };
    const seen = new WeakSet<object>();

    if (stateObj && typeof stateObj === 'object' && (stateObj.day !== undefined || stateObj.turnCounter !== undefined || stateObj.teamStateMap !== undefined || stateObj.teamsById !== undefined || stateObj.actorsById !== undefined || stateObj.player !== undefined)) {
      const teams: Record<string, unknown> = {};
      const teamMap = stateObj.teamStateMap || stateObj.teamsById || {};
      Object.keys(teamMap).sort().forEach(tId => {
        const t = teamMap[tId];
        if (t) {
          teams[tId] = canonicalize(t, seen, 0, budget);
        }
      });

      const actors: Record<string, unknown> = {};
      const actorMap = stateObj.actorsById || {};
      const actorKeys = Object.keys(actorMap).length > 0 ? Object.keys(actorMap).sort() : (stateObj.player ? ['player'] : []);

      actorKeys.forEach(aId => {
        const a = actorMap[aId] || (aId === 'player' ? stateObj.player : null);
        if (a) {
          actors[aId] = canonicalize(a, seen, 0, budget);
        }
      });

      const territoryMap = stateObj.regions || stateObj.territoryStateMap || stateObj.territories || {};
      const territories: Record<string, unknown> = {};
      Object.keys(territoryMap).sort().forEach(rId => {
        const r = territoryMap[rId];
        if (r) {
          territories[rId] = canonicalize(r, seen, 0, budget);
        }
      });

      cleanState = {
        day: typeof stateObj.day === 'number' ? stateObj.day : 1,
        turnCounter: typeof stateObj.turnCounter === 'number' ? stateObj.turnCounter : (typeof stateObj.currentTurn === 'number' ? stateObj.currentTurn : 1),
        activePlayer: String(stateObj.activePlayer || ''),
        season: String(stateObj.season || ''),
        economicPhase: String(stateObj.economicPhase || 'normal'),
        teams,
        actors,
        territories,
        activeEvents: Array.isArray(stateObj.activeEvents) ? [...stateObj.activeEvents].sort() : []
      };
    } else {
      cleanState = canonicalize(stateObj, seen, 0, budget) as unknown as GameState;
    }

    const jsonStr = JSON.stringify(cleanState);
    let hash = 0x811c9dc5;
    for (let i = 0; i < jsonStr.length; i++) {
      hash ^= jsonStr.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0).toString(16).padStart(8, '0');
  } catch (err) {
    console.error('[computeCanonicalStateHash] failed; using fingerprint fallback', err);
    return computeTakeoverFingerprint(stateObj);
  }
}

export function computeGameStateHash(stateObj: any): string {
  if (!stateObj || typeof stateObj !== 'object') {
    return computeCanonicalStateHash(stateObj);
  }
  const { autoModeRuntime, ...pureState } = stateObj;
  return computeCanonicalStateHash(pureState);
}

type ReplayGameplayAttemptRecorder = (attempt: UniversalActionAttempt) => void;
let replayGameplayAttemptRecorder: ReplayGameplayAttemptRecorder | null = null;

export function setReplayGameplayAttemptRecorder(fn: ReplayGameplayAttemptRecorder | null): void {
  replayGameplayAttemptRecorder = fn;
}

const emitReplayGameplayAttempt = (attempt: UniversalActionAttempt): void => {
  if (replayGameplayAttemptRecorder) replayGameplayAttemptRecorder(attempt);
};

export function executeUniversalActionPipeline<T = unknown>(
  attemptContext: UniversalActionAttemptContext,
  executeFn: (attempt: UniversalActionAttempt) => T
): UniversalActionAttempt | Promise<UniversalActionAttempt> {
  const actionAttemptId = nextActionAttemptId();
  const rootEventId = attemptContext.rootEventId || actionAttemptId;
  const parentEventId = attemptContext.parentEventId;
  const correlationChain = Array.from(new Set([
    ...(attemptContext.correlationChain || []),
    actionAttemptId
  ]));

  const stageHistory: StageHistoryRecord[] = [];
  const featureAuditRecords: FeatureAuditTrackingRecord[] = [];
  let currentAuditState: FeatureAuditTrackingState = attemptContext.featureAuditState || createDefaultFeatureAuditTrackingState();
  const featureId = attemptContext.actionAttemptId || actionAttemptId;
  const featureName = attemptContext.actionType || 'unknown_action';

  const recordStage = (stage: UniversalActionStage, status: UniversalActionStatus, details?: Record<string, unknown>) => {
    stageHistory.push({ stage, timestamp: Date.now(), status, details });
    const auditRecord = auditFeaturePipelineStage(featureId, featureName, stage, status, details);
    featureAuditRecords.push(auditRecord);
    currentAuditState = recordFeatureAuditState(currentAuditState, auditRecord);
    if (attempt) {
      attempt.featureAuditState = currentAuditState;
      attempt.featureAuditRecords = featureAuditRecords;
    }
    if (attemptContext.onAuditRecord) {
      attemptContext.onAuditRecord(auditRecord, currentAuditState);
    }
  };

  const beforeActorState = attemptContext.getActorState ? attemptContext.getActorState() : null;
  const beforeTeamState = attemptContext.getTeamState ? attemptContext.getTeamState() : null;
  const beforeSnapshot = captureGameStateSnapshot(beforeActorState, beforeTeamState);

  const now = Date.now();
  const attempt: UniversalActionAttempt = {
    actionAttemptId,
    actorId: attemptContext.actorId,
    teamId: attemptContext.teamId,
    actionType: attemptContext.actionType,
    parameters: attemptContext.parameters || {},
    status: 'intent_created',
    currentStage: 'INTENT_CREATED',
    timestamps: { created: now, updated: now },
    stageHistory,
    beforeSnapshot,
    rootEventId,
    parentEventId,
    correlationChain,
    featureAuditRecords,
    featureAuditState: currentAuditState
  };

  // Stage 1: INTENT_CREATED
  recordStage('INTENT_CREATED', 'intent_created', { actionType: attemptContext.actionType });

  try {
    // Stage 2: REQUIREMENTS_CHECKED
    attempt.currentStage = 'REQUIREMENTS_CHECKED';
    attempt.timestamps.updated = Date.now();
    let reqPassed = true;
    let reqReason: string | undefined;

    if (attemptContext.checkRequirements) {
      const res = attemptContext.checkRequirements();
      if (typeof res === 'boolean') {
        reqPassed = res;
      } else {
        reqPassed = res.passed;
        reqReason = res.reason;
      }
    }

    if (!reqPassed) {
      attempt.status = 'requirements_failed';
      attempt.error = reqReason || 'Action requirements check failed';
      recordStage('REQUIREMENTS_CHECKED', 'requirements_failed', { reason: attempt.error });
      attempt.timestamps.completed = Date.now();
      if (attemptContext.recordLedger) {
        attemptContext.recordLedger(createGameActivityLedgerEvent(
          'anomaly',
          `Pipeline anomaly: requirements failed for ${attempt.actionType}`,
          {
            actorId: attempt.actorId,
            teamId: attempt.teamId,
            rootEventId: attempt.rootEventId,
            parentEventId: attempt.parentEventId,
            correlationChain: attempt.correlationChain,
            correlationChainId: attempt.correlationChain?.join('/'),
            payload: { error: attempt.error, stage: 'REQUIREMENTS_CHECKED', attemptId: attempt.actionAttemptId }
          }
        ));
      }
      if (attemptContext.recordReplay) attemptContext.recordReplay(attempt);
      else emitReplayGameplayAttempt(attempt);
      return attempt;
    }
    attempt.status = 'requirements_checked';
    recordStage('REQUIREMENTS_CHECKED', 'requirements_checked');

    // Stage 3: RESOURCES_RESERVED
    attempt.currentStage = 'RESOURCES_RESERVED';
    attempt.timestamps.updated = Date.now();
    let resReserved = true;
    let resReason: string | undefined;

    if (attemptContext.reserveResources) {
      const res = attemptContext.reserveResources();
      if (typeof res === 'boolean') {
        resReserved = res;
      } else {
        resReserved = res.success;
        resReason = res.reason;
      }
    }

    if (!resReserved) {
      attempt.status = 'failed';
      attempt.error = resReason || 'Resource reservation failed';
      recordStage('RESOURCES_RESERVED', 'failed', { reason: attempt.error });
      attempt.timestamps.completed = Date.now();
      if (attemptContext.recordLedger) {
        attemptContext.recordLedger(createGameActivityLedgerEvent(
          'anomaly',
          `Pipeline anomaly: resource reservation failed for ${attempt.actionType}`,
          {
            actorId: attempt.actorId,
            teamId: attempt.teamId,
            rootEventId: attempt.rootEventId,
            parentEventId: attempt.parentEventId,
            correlationChain: attempt.correlationChain,
            correlationChainId: attempt.correlationChain?.join('/'),
            payload: { error: attempt.error, stage: 'RESOURCES_RESERVED', attemptId: attempt.actionAttemptId }
          }
        ));
      }
      if (attemptContext.recordReplay) attemptContext.recordReplay(attempt);
      else emitReplayGameplayAttempt(attempt);
      return attempt;
    }
    attempt.status = 'resources_reserved';
    recordStage('RESOURCES_RESERVED', 'resources_reserved');

    // Stage 4: APPROVAL_REQUESTED
    attempt.currentStage = 'APPROVAL_REQUESTED';
    attempt.timestamps.updated = Date.now();
    attempt.status = 'approval_pending';
    recordStage('APPROVAL_REQUESTED', 'approval_pending');

    // Stage 5: APPROVAL_RESOLVED
    attempt.currentStage = 'APPROVAL_RESOLVED';
    attempt.timestamps.updated = Date.now();
    let approved = true;
    let approvalReason: string | undefined;

    if (attemptContext.checkApproval) {
      const res = attemptContext.checkApproval();
      if (typeof res === 'boolean') {
        approved = res;
      } else {
        approved = res.approved || res.autoApproved || false;
        approvalReason = res.reason;
      }
    }

    if (!approved) {
      attempt.status = 'approval_rejected';
      attempt.error = approvalReason || 'Action approval rejected';
      recordStage('APPROVAL_RESOLVED', 'approval_rejected', { reason: attempt.error });
      attempt.timestamps.completed = Date.now();
      if (attemptContext.recordLedger) {
        attemptContext.recordLedger(createGameActivityLedgerEvent(
          'anomaly',
          `Pipeline anomaly: approval rejected for ${attempt.actionType}`,
          {
            actorId: attempt.actorId,
            teamId: attempt.teamId,
            rootEventId: attempt.rootEventId,
            parentEventId: attempt.parentEventId,
            correlationChain: attempt.correlationChain,
            correlationChainId: attempt.correlationChain?.join('/'),
            payload: { error: attempt.error, stage: 'APPROVAL_RESOLVED', attemptId: attempt.actionAttemptId }
          }
        ));
      }
      if (attemptContext.recordReplay) attemptContext.recordReplay(attempt);
      else emitReplayGameplayAttempt(attempt);
      return attempt;
    }
    attempt.status = 'approval_resolved';
    recordStage('APPROVAL_RESOLVED', 'approval_resolved');

    // Stage 6: EXECUTION_STARTED
    attempt.currentStage = 'EXECUTION_STARTED';
    attempt.timestamps.updated = Date.now();
    attempt.status = 'executing';
    recordStage('EXECUTION_STARTED', 'executing');

    // Stage 7: STATE_MUTATED
    const execCtx: ActionExecutionContext = {
      active: true,
      operation: attemptContext.actionType,
      actionAttemptId,
      actorId: attemptContext.actorId,
      teamId: attemptContext.teamId
    };

    const rawResult = withGameplayExecutionContext(execCtx, () => {
      const currentState = attemptContext.getCanonicalState
        ? attemptContext.getCanonicalState()
        : canonicalStateFromLiveRuntime({
            player: beforeActorState,
            teamsById: beforeTeamState ? { [beforeTeamState.id]: beforeTeamState } : {}
          });

      const currentDay = currentState?.day ?? 1;
      const currentTurn = currentState?.turn ?? 1;
      const deterministicTimestamp = currentDay * 10000 + currentTurn;

      const actionToExecute: GameAction = attemptContext.action || {
        type: attemptContext.actionType as GameActionType,
        actorId: attemptContext.actorId,
        teamId: attemptContext.teamId,
        parameters: attemptContext.parameters,
        payload: {
          ...(attemptContext.parameters || {}),
          timestamp: deterministicTimestamp
        },
        targetRegion: (attemptContext.parameters?.region || attemptContext.parameters?.targetRegion || attemptContext.parameters?.regionCode) as string | undefined,
        investmentAmount: (attemptContext.parameters?.investmentAmount || attemptContext.parameters?.cost || attemptContext.parameters?.amount) as number | undefined,
        item: (attemptContext.parameters?.item || attemptContext.parameters?.resource || attemptContext.parameters?.itemId || attemptContext.parameters?.recipeId) as string | undefined,
        price: (attemptContext.parameters?.price || attemptContext.parameters?.cost || attemptContext.parameters?.unitPrice || attemptContext.parameters?.wage) as number | undefined,
        targetActorId: (attemptContext.parameters?.targetActorId) as string | undefined,
      };

      const reducerResult = reduceGameAction(currentState, actionToExecute, execCtx);
      let fnResult: any = undefined;
      if (executeFn) {
        fnResult = executeFn(attempt);
      }
      return fnResult !== undefined ? fnResult : reducerResult;
    });

    const finishPipeline = (result: any) => {
      attempt.executionResult = result;
      attempt.currentStage = 'STATE_MUTATED';
      attempt.timestamps.updated = Date.now();
      attempt.status = 'state_mutated';
      recordStage('STATE_MUTATED', 'state_mutated');

      const afterActorState = attemptContext.getActorState ? attemptContext.getActorState() : null;
      const afterTeamState = attemptContext.getTeamState ? attemptContext.getTeamState() : null;
      attempt.afterSnapshot = captureGameStateSnapshot(afterActorState, afterTeamState);

      // Stage 8: DELTA_CALCULATED
      attempt.currentStage = 'DELTA_CALCULATED';
      attempt.timestamps.updated = Date.now();
      attempt.delta = computeBeforeAfterDelta(attempt.beforeSnapshot!, attempt.afterSnapshot, attempt.actionType || '', true);
      attempt.status = 'delta_calculated';
      recordStage('DELTA_CALCULATED', 'delta_calculated', { delta: attempt.delta });

      if (attemptContext.getActorState) {
        const actor = attemptContext.getActorState();
        if (actor && actor.opponentModels) {
          const settings = (attemptContext.parameters?.gameSettings as GameSettingsState) || { enablePersistentOpponentModels: true };
          if (settings.enablePersistentOpponentModels) {
            updateOpponentModel(actor, attempt.actorId || '', attempt.actionType || '', 1, settings);
          }
        }
      }

      // Stage 9: STATE_HASHED
      attempt.currentStage = 'STATE_HASHED';
      attempt.timestamps.updated = Date.now();
      attempt.stateHash = computeCanonicalStateHash(attempt.afterSnapshot);
      attempt.status = 'state_hashed';
      recordStage('STATE_HASHED', 'state_hashed', { stateHash: attempt.stateHash });

      // Stage 10: EXPECTATION_VERIFIED
      attempt.currentStage = 'EXPECTATION_VERIFIED';
      attempt.timestamps.updated = Date.now();
      if (attemptContext.verifyExpectation) {
        attempt.expectation = attemptContext.verifyExpectation(result);
      }
      attempt.status = 'expectation_verified';
      recordStage('EXPECTATION_VERIFIED', 'expectation_verified', { expectation: attempt.expectation });

      // Stage 11: LEDGER_RECORDED
      attempt.currentStage = 'LEDGER_RECORDED';
      attempt.timestamps.updated = Date.now();
      const ledgerEvent = createGameActivityLedgerEvent(
        'action',
        `Action ${attempt.actionType} executed by ${attempt.actorId} [attempt: ${attempt.actionAttemptId}]`,
        {
          actionType: attempt.actionType,
          actorId: attempt.actorId,
          teamId: attempt.teamId,
          rootEventId: attempt.rootEventId,
          parentEventId: attempt.parentEventId,
          correlationChain: attempt.correlationChain,
          correlationChainId: attempt.correlationChain?.join('/'),
          payload: {
            category: 'action',
            actionType: attempt.actionType,
            description: `Action attempt ${attempt.actionAttemptId}`,
            success: true,
            stateDelta: attempt.delta,
            stateHash: attempt.stateHash,
            actionAttemptId: attempt.actionAttemptId,
            parameters: attempt.parameters
          } as Record<string, unknown>,
          expectation: attempt.expectation
        }
      );
      if (attemptContext.recordLedger) {
        attemptContext.recordLedger(ledgerEvent);
      }
      if (attemptContext.recordReplay) attemptContext.recordReplay(attempt);
      else emitReplayGameplayAttempt(attempt);
      attempt.status = 'ledger_recorded';
      recordStage('LEDGER_RECORDED', 'ledger_recorded', { ledgerEventId: ledgerEvent.id });

      // Stage 12: FOLLOWUP_SCHEDULED
      attempt.currentStage = 'FOLLOWUP_SCHEDULED';
      attempt.timestamps.updated = Date.now();
      if (attemptContext.scheduleFollowup) {
        attemptContext.scheduleFollowup(attempt);
      }
      attempt.status = 'completed';
      attempt.timestamps.completed = Date.now();
      recordStage('FOLLOWUP_SCHEDULED', 'completed');

      return attempt;
    };

    if (rawResult && typeof (rawResult as Promise<unknown> & { then: Function }).then === 'function') {
      return (rawResult as Promise<unknown> & { then: Function; catch: Function }).then((res: any) => finishPipeline(res)).catch((err: any) => {
        attempt.status = 'failed';
        attempt.error = err?.message || String(err);
        attempt.timestamps.completed = Date.now();
        recordStage(attempt.currentStage, 'failed', { error: attempt.error });
        if (attemptContext.recordReplay) attemptContext.recordReplay(attempt);
        else emitReplayGameplayAttempt(attempt);
        return attempt;
      });
    }

    return finishPipeline(rawResult);
  } catch (err: any) {
    attempt.status = 'failed';
    attempt.error = err?.message || String(err);
    attempt.timestamps.completed = Date.now();
    recordStage(attempt.currentStage, 'failed', { error: attempt.error });
    if (attemptContext.recordReplay) attemptContext.recordReplay(attempt);
    else emitReplayGameplayAttempt(attempt);
    return attempt;
  }
}

export const sanitizeGameActivityLedgerState = (value: unknown): GameActivityLedgerState => {
  // V9.5: defaults (which mint a match id from the live counters) are only built when actually needed.
  if (!value || typeof value !== 'object') return createDefaultGameActivityLedgerState();
  const source = value as Partial<GameActivityLedgerState>;
  const events = Array.isArray(source.events)
    ? source.events.map(sanitizeGameActivityLedgerEvent).filter((e): e is GameActivityLedgerEvent => Boolean(e)).slice(-GAME_ACTIVITY_LEDGER_MAX_EVENTS_CEILING)
    : [];
  const collections = Array.isArray(source.collections)
    ? source.collections.filter(c => c && typeof c === 'object' && typeof c.id === 'string' && typeof c.name === 'string')
    : [];
  const archivedEvents = Array.isArray(source.archivedEvents)
    ? source.archivedEvents.map(sanitizeGameActivityLedgerEvent).filter((e): e is GameActivityLedgerEvent => Boolean(e)).slice(-GAME_ACTIVITY_LEDGER_MAX_EVENTS_CEILING)
    : [];
  const nextSeq = events.length > 0 ? Math.max(...events.map(e => e.sequenceId || 0)) + 1 : 1;
  const lastHash = events.length > 0 ? (events[events.length - 1].integrityHash || '00000000') : '00000000';

  return {
    matchId: typeof source.matchId === 'string' ? source.matchId : createDefaultGameActivityLedgerState().matchId,
    events,
    collections,
    archivedEvents,
    nextSequenceId: typeof source.nextSequenceId === 'number' && Number.isFinite(source.nextSequenceId) ? source.nextSequenceId : nextSeq,
    lastEventHash: typeof source.lastEventHash === 'string' ? source.lastEventHash : lastHash,
    totalEventsRecorded: typeof source.totalEventsRecorded === 'number' && Number.isFinite(source.totalEventsRecorded) ? source.totalEventsRecorded : events.length,
    paused: typeof source.paused === 'boolean' ? source.paused : false
  };
};
// PHASE 4: CAUSAL-CHAIN EXPLORER ENGINE TRAVERSAL HELPERS

const getEventDownstreamConsequences = (
  events: GameActivityLedgerEvent[],
  rootOrParentEventId: string
): GameActivityLedgerEvent[] => {
  try {
    if (!Array.isArray(events) || !rootOrParentEventId) return [];
    const queue = [rootOrParentEventId];
    const visited = new Set<string>();
    const results: GameActivityLedgerEvent[] = [];

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      if (visited.has(currentId)) continue;
      visited.add(currentId);

      for (const child of events) {
        const parentId = child.parentEventId || child.causalLinkage?.parentEventId;
        const rootId = child.rootEventId || child.causalLinkage?.rootEventId;
        if (parentId === currentId || (rootId === currentId && child.id !== currentId)) {
          const childId = child.id || child.eventId;
          if (childId && !visited.has(childId)) {
            results.push(child);
            queue.push(childId);
          }
        }
      }
    }

    return results;
  } catch (err) {
    console.error("[Causal Engine Error] getEventDownstreamConsequences failed:", err);
    return [];
  }
};

// PHASE 5: EXPECTED-VS-ACTUAL OUTCOME ANALYSIS ENGINE HELPERS


function evaluateEventExpectation(
  event: GameActivityLedgerEvent,
  currentGameState: CanonicalGameState
): ExpectationAnalysis | null {
  if (!event.expectation) return null;
  const exp = { ...event.expectation };
  const targetTurn = exp.evaluationTurnTarget;
  const currentTurn = currentGameState.turn || 1;

  if (currentTurn >= targetTurn && !exp.evaluated) {
    exp.evaluated = true;
    exp.evaluationDay = currentGameState.day || 1;

    const actorId = event.actorId;
    const actor = actorId ? currentGameState.actorsById?.[actorId] : null;
    const actualCashChange = actor ? actor.money - 1000 : 0;
    exp.actualCashChange = actualCashChange;

    const delta = actualCashChange - exp.expectedCashChange;
    exp.utilityDelta = delta;

    if (delta >= 0) {
      exp.outcomeCategory = 'met_expectations';
      exp.notes = `Achieved cash delta ${delta >= 0 ? '+' : ''}${delta} over expected.`;
    } else if (delta >= -200) {
      exp.outcomeCategory = 'underperformed';
      exp.notes = `Underperformed expected cash by ${Math.abs(delta)}.`;
    } else {
      exp.outcomeCategory = 'catastrophic_failure';
      exp.notes = `Severe shortfall: ${delta} below expectation.`;
    }
  }

  return exp;
}

export function evaluateEventExpectations(
  events: GameActivityLedgerEvent[],
  currentGameState: CanonicalGameState
): { evaluatedEvents: GameActivityLedgerEvent[]; updatedCount: number } {
  let updatedCount = 0;
  const evaluatedEvents = events.map(event => {
    if (event.expectation && !event.expectation.evaluated) {
      const evaluatedExp = evaluateEventExpectation(event, currentGameState);
      if (evaluatedExp && evaluatedExp.evaluated) {
        updatedCount++;
        return { ...event, expectation: evaluatedExp };
      }
    }
    return event;
  });
  return { evaluatedEvents, updatedCount };
}
// PHASE 6: SYSTEM INFLUENCE REPORT ENGINE SNAPSHOT HELPER

export function captureSystemInfluenceBreakdown(
  gameState: any,
  activeSettings?: Partial<GameSettingsState>
): SystemInfluenceBreakdown {
  const governorWeight = activeSettings?.aiAffectsEconomy ? 1.5 : 1.0;
  const priority = activeSettings?.overseerAutoResolveThreshold ?? 70;
  const bias = activeSettings?.actionLimitsEnabled ? 1.2 : 1.0;
  return {
    economyGovernorWeight: governorWeight,
    overseerPriority: priority,
    sequenceBias: bias
  };
}

// PHASE 11: DIAGNOSTIC BUNDLE & EXPORT ENGINE HELPERS

export function createDiagnosticBundle(
  gameState: any,
  filterOptions?: DiagnosticBundleFilterOptions
): DiagnosticBundle {
  const ledgerState: GameActivityLedgerState = gameState?.gameActivityLedger || createDefaultGameActivityLedgerState();
  let events = [...(ledgerState.events || [])];

  if (filterOptions) {
    if (filterOptions.categories && filterOptions.categories.length > 0) {
      events = events.filter(e => filterOptions.categories!.includes(e.category));
    }
    if (filterOptions.severities && filterOptions.severities.length > 0) {
      events = events.filter(e => filterOptions.severities!.includes(e.severity));
    }
    if (filterOptions.minDay !== undefined) {
      events = events.filter(e => e.timestamp >= (filterOptions.minDay! * 10000));
    }
    if (filterOptions.maxDay !== undefined) {
      events = events.filter(e => e.timestamp <= (filterOptions.maxDay! * 10000 + 9999));
    }
  }

  const metadata: DiagnosticBundleMetadata = {
    bundleId: `bundle_${Math.floor(globalRngRegistry.draw('Replay') * 1000000)}_${Math.floor(drawGameplayRandom('System') * 1000)}`,
    bundleVersion: '1.0',
    createdTimestamp: Date.now(),
    matchId: ledgerState.matchId || 'unknown_match',
    day: gameState?.day || 1,
    totalEventsIncluded: events.length,
    filterOptions
  };

  return {
    metadata,
    events,
    auditorIncidents: gameState?.auditorIncidents || [],
    replayEvents: gameState?.replayEvents || [],
    integrityReport: gameState?.integrityReport || null
  };
}

export function validateDiagnosticBundle(bundle: unknown): BundleImportValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!bundle || typeof bundle !== 'object') {
    return { valid: false, errors: ['Invalid bundle: must be a non-null object.'], warnings: [], eventCount: 0 };
  }

  const b = bundle as unknown as Record<string, any>;
  if (!b.metadata || typeof b.metadata !== 'object') {
    errors.push('Missing bundle metadata.');
  } else {
    if (!b.metadata.bundleId) warnings.push('Metadata missing bundleId.');
    if (!b.metadata.bundleVersion) warnings.push('Metadata missing bundleVersion.');
  }

  if (!Array.isArray(b.events)) {
    errors.push('Bundle events property must be an array.');
  }

  const eventCount = Array.isArray(b.events) ? b.events.length : 0;
  return {
    valid: errors.length === 0,
    errors,
    warnings,
    eventCount
  };
}

export function unpackDiagnosticBundle(
  bundleOrJson: string | DiagnosticBundle
): { metadata: DiagnosticBundleMetadata; events: GameActivityLedgerEvent[]; validation: BundleImportValidationResult } {
  let bundle: DiagnosticBundle;
  if (typeof bundleOrJson === 'string') {
    try {
      bundle = JSON.parse(bundleOrJson);
    } catch (err) {
      return {
        metadata: {} as DiagnosticBundleMetadata,
        events: [],
        validation: {
          valid: false,
          errors: [`Bundle is not valid JSON: ${err instanceof Error ? err.message : String(err)}`],
          warnings: [] as string[],
          eventCount: 0
        }
      };
    }
  } else {
    bundle = bundleOrJson;
  }
  const validation = validateDiagnosticBundle(bundle);
  return {
    metadata: (bundle && bundle.metadata) || ({} as DiagnosticBundleMetadata),
    events: (bundle && bundle.events) || [],
    validation
  };
}

export interface LedgerIntegrityReport {
  timestamp?: number;
  checkedAtTimestamp?: number;
  isValid: boolean;
  totalEvents?: number;
  totalEventsChecked: number;
  validEventCount: number;
  status?: 'passed' | 'warnings_found' | 'corrupted';
  sequenceGapCount?: number;
  timestampInversionCount?: number;
  missingActorIdCount?: number;
  missingParentLinkCount?: number;
  causalDepthInconsistencyCount?: number;
  payloadCorruptionCount?: number;
  hashMismatchCount?: number;
  totalViolations?: number;
  violations?: LedgerIntegrityViolation[];
  hashChainIntact?: boolean;
  sequenceMonotonic?: boolean;
  deltaConsistencyIntact?: boolean;
  corruptedEventIds?: string[];
  brokenSequenceIds?: number[];
  tamperedHashEventIds?: string[];
  summary?: string;
}
/**
 * Tamper-Evident Integrity Validator for Game Activity Ledger (Phase 13).
 * Verifies monotonic sequence IDs, FNV-1a hash chain linkage, and state delta consistency.
 */
function validateLedgerIntegrity(
  events: GameActivityLedgerEvent[],
  options?: {
    allowSequenceGaps?: boolean;
    expectedInitialHash?: string;
  }
): LedgerIntegrityReport {
  const timestampNow = Date.now();

  if (!Array.isArray(events) || events.length === 0) {
    return {
      isValid: true,
      totalEventsChecked: 0,
      validEventCount: 0,
      corruptedEventIds: [],
      brokenSequenceIds: [],
      violations: [],
      hashChainIntact: true,
      sequenceMonotonic: true,
      deltaConsistencyIntact: true,
      checkedAtTimestamp: timestampNow,
      summary: 'Ledger is empty; 0 events checked.'
    };
  }

  const allowSequenceGaps = options?.allowSequenceGaps ?? false;
  const corruptedEventIds: string[] = [];
  const brokenSequenceIds: number[] = [];
  const violations: LedgerIntegrityViolation[] = [];

  let hashChainIntact = true;
  let sequenceMonotonic = true;
  let deltaConsistencyIntact = true;
  let validCount = 0;

  let prevHash = options?.expectedInitialHash || (events[0].sequenceId === 1 ? '00000000' : '00000000');

  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    let eventHasViolation = false;

    // 1. Monotonic Sequence ID Check
    if (i > 0) {
      const prevSeq = events[i - 1].sequenceId;
      if (event.sequenceId <= prevSeq) {
        sequenceMonotonic = false;
        eventHasViolation = true;
        brokenSequenceIds.push(event.sequenceId);
        violations.push({
          eventId: event.id,
          sequenceId: event.sequenceId,
          type: 'non_monotonic_sequence',
          expected: `> ${prevSeq}`,
          actual: event.sequenceId,
          details: `Event sequence ID ${event.sequenceId} is not strictly greater than previous sequence ID ${prevSeq}.`,
          severity: 'critical'
        });
      } else if (!allowSequenceGaps && event.sequenceId !== prevSeq + 1) {
        brokenSequenceIds.push(event.sequenceId);
        violations.push({
          eventId: event.id,
          sequenceId: event.sequenceId,
          type: 'sequence_break',
          expected: prevSeq + 1,
          actual: event.sequenceId,
          details: `Sequence gap detected: expected sequence ${prevSeq + 1}, got ${event.sequenceId}.`,
          severity: 'medium'
        });
      }
    }

    // 2. FNV-1a Hash Linkage Check
    const effectivePrevHash = (i === 0 && event.sequenceId === 1) ? '00000000' : (i > 0 ? events[i - 1].integrityHash : prevHash);
    const expectedHash = calculateEventIntegrityHash(
      effectivePrevHash || '00000000',
      event.sequenceId,
      event.id || event.eventId,
      event.timestamp,
      event.category,
      event.eventType
    );

    if (event.integrityHash !== expectedHash) {
      hashChainIntact = false;
      eventHasViolation = true;
      corruptedEventIds.push(event.id);
      violations.push({
        eventId: event.id,
        sequenceId: event.sequenceId,
        type: 'hash_mismatch',
        expected: expectedHash,
        actual: event.integrityHash || 'missing',
        details: `Integrity hash mismatch on event ${event.id}. Expected ${expectedHash}, found ${event.integrityHash}. Potential tampering detected.`,
        severity: 'critical'
      });
    }

    // 3. State Delta & Payload Consistency Check
    const payload = event.payload as unknown as Record<string, any>;
    if (payload?.stateDelta) {
      const delta = payload.stateDelta;
      if (delta.numericDeltas) {
        const numDeltas = delta.numericDeltas;
        const hasInvalidNum = Object.values(numDeltas).some(v => typeof v === 'number' && (!Number.isFinite(v) || Number.isNaN(v)));
        if (hasInvalidNum) {
          deltaConsistencyIntact = false;
          eventHasViolation = true;
          if (!corruptedEventIds.includes(event.id)) corruptedEventIds.push(event.id);
          violations.push({
            eventId: event.id,
            sequenceId: event.sequenceId,
            type: 'delta_inconsistency',
            expected: 'Finite numbers for all numeric deltas',
            actual: 'NaN or Infinity detected in state delta',
            details: `Invalid non-finite numeric delta detected in event payload.`,
            severity: 'high'
          });
        }
      }
    }

    // 4. Timestamp Sanity Check
    if (typeof event.timestamp !== 'number' || event.timestamp <= 0 || !Number.isFinite(event.timestamp)) {
      eventHasViolation = true;
      violations.push({
        eventId: event.id,
        sequenceId: event.sequenceId,
        type: 'timestamp_anomaly',
        expected: '> 0',
        actual: String(event.timestamp),
        details: `Invalid timestamp recorded for event ${event.id}.`,
        severity: 'medium'
      });
    }

    if (!eventHasViolation) {
      validCount++;
    }
  }

  const isValid = hashChainIntact && sequenceMonotonic && deltaConsistencyIntact && violations.filter(v => v.severity === 'critical').length === 0;

  const summary = isValid
    ? `Ledger integrity verified successfully. ${validCount}/${events.length} events valid.`
    : `Ledger integrity failure: ${violations.length} violations found (${corruptedEventIds.length} corrupted hashes, ${brokenSequenceIds.length} sequence anomalies).`;

  return {
    isValid,
    totalEventsChecked: events.length,
    validEventCount: validCount,
    corruptedEventIds,
    brokenSequenceIds,
    violations,
    hashChainIntact,
    sequenceMonotonic,
    deltaConsistencyIntact,
    checkedAtTimestamp: timestampNow,
    summary
  } as LedgerIntegrityReport;
}
// PHASE 8: GAME ACTIVITY LEDGER ANALYTICS ENGINE TYPES & HELPERS

export interface GameActivityLedgerDailyThroughput {
  day: number;
  eventCount: number;
  auditorIncidentCount: number;
  totalCashDelta: number;
}

export interface AuditorIncidentDensityMetrics {
  totalIncidents: number;
  incidentsPerDay: number;
  incidentsPerTurn: number;
  severityWeightedScore: number;
  incidentsByDay: Record<number, number>;
  mostFrequentIncidentSignatures?: Array<{ signature: string; count: number }>;
}

/** What the activity ledger adds up to: counted from its events, nothing estimated. */
interface GameActivityLedgerAnalytics {
  totalEvents: number;
  uniqueDaysRecorded: number;
  throughputByDay: GameActivityLedgerDailyThroughput[];
  throughput: { avgEventsPerDay: number; peakDay: { day: number; count: number } | null; throughputVelocityTrend: 'accelerating' | 'decelerating' | 'stable' };
  incidentMetrics: AuditorIncidentDensityMetrics;
  categoryDistribution: Record<string, number>;
  categoryPercentages: Record<string, number>;
  severityDistribution: Record<string, number>;
  severityPercentages: Record<string, number>;
  /** Averages over the events that carry them; null without any. */
  systemInfluences: { avgEconomyGovernorWeight: number | null; avgOverseerPriority: number | null };
}

export function computeGameActivityLedgerAnalytics(
  events: GameActivityLedgerEvent[],
  currentDay: number = 1
): GameActivityLedgerAnalytics {
  const throughputMap: Record<number, GameActivityLedgerDailyThroughput> = {};
  const categoryDistribution: Record<string, number> = {};
  const severityDistribution: Record<string, number> = {};
  const incidentsByDay: Record<number, number> = {};
  const signatures: Record<string, number> = {};
  const weights: number[] = [], priorities: number[] = [];
  let totalIncidents = 0;

  (events || []).forEach(e => {
    const day = e.day || Math.floor(e.timestamp / 10000) || 1;
    const row = throughputMap[day] ??= { day, eventCount: 0, auditorIncidentCount: 0, totalCashDelta: 0 };
    row.eventCount++;
    row.totalCashDelta += Number(e.delta?.moneyDelta ?? (e.payload as { stateDelta?: { numericDeltas?: { moneyDelta?: unknown } } })?.stateDelta?.numericDeltas?.moneyDelta) || 0;
    categoryDistribution[e.category] = (categoryDistribution[e.category] || 0) + 1;
    if (e.severity) severityDistribution[e.severity] = (severityDistribution[e.severity] || 0) + 1;
    if ((e.category as string) === 'EXCEPTION_AUDIT' || (e.category as string) === 'SECURITY_AUDIT' || e.category === 'auditor_incident') {
      row.auditorIncidentCount++;
      incidentsByDay[day] = (incidentsByDay[day] || 0) + 1;
      signatures[e.summary] = (signatures[e.summary] || 0) + 1;
      totalIncidents++;
    }
    const influence = e.systemInfluences ?? e.systemInfluence;
    if (typeof influence?.economyGovernorWeight === 'number') weights.push(influence.economyGovernorWeight);
    if (typeof influence?.overseerPriority === 'number') priorities.push(influence.overseerPriority);
  });

  const total = (events || []).length, shares = (counts: Record<string, number>) => Object.fromEntries(Object.entries(counts).map(([key, n]) => [key, Math.round((n / total) * 1000) / 10]));
  const average = (list: number[]) => (list.length > 0 ? Math.round((list.reduce((sum, n) => sum + n, 0) / list.length) * 100) / 100 : null);
  const throughputByDay = Object.values(throughputMap).sort((a, b) => a.day - b.day), half = Math.floor(throughputByDay.length / 2);
  const early = average(throughputByDay.slice(0, half).map(d => d.eventCount)) ?? 0, late = average(throughputByDay.slice(throughputByDay.length - half).map(d => d.eventCount)) ?? 0;
  const peak = throughputByDay.reduce<GameActivityLedgerDailyThroughput | null>((best, d) => (best === null || d.eventCount > best.eventCount ? d : best), null);
  const daysCount = Math.max(1, currentDay, throughputByDay.length);
  return {
    totalEvents: total,
    uniqueDaysRecorded: throughputByDay.length,
    throughputByDay,
    throughput: {
      avgEventsPerDay: throughputByDay.length > 0 ? Math.round((total / throughputByDay.length) * 10) / 10 : 0,
      peakDay: peak ? { day: peak.day, count: peak.eventCount } : null,
      throughputVelocityTrend: half === 0 ? 'stable' : late > early * 1.2 ? 'accelerating' : late < early / 1.2 ? 'decelerating' : 'stable'
    },
    incidentMetrics: {
      totalIncidents,
      incidentsPerDay: Number((totalIncidents / daysCount).toFixed(2)),
      incidentsPerTurn: Number((totalIncidents / Math.max(1, daysCount * 3)).toFixed(2)),
      severityWeightedScore: totalIncidents * 10,
      incidentsByDay,
      mostFrequentIncidentSignatures: Object.entries(signatures).map(([signature, count]) => ({ signature, count })).sort((a, b) => b.count - a.count).slice(0, 5)
    },
    categoryDistribution,
    categoryPercentages: shares(categoryDistribution),
    severityDistribution,
    severityPercentages: shares(severityDistribution),
    systemInfluences: { avgEconomyGovernorWeight: average(weights), avgOverseerPriority: average(priorities) }
  };
}
export function generateLedgerAnalyticsReport(
  events: GameActivityLedgerEvent[],
  currentDay: number = 1
): GameActivityLedgerAnalytics {
  return computeGameActivityLedgerAnalytics(events, currentDay);
}

// PHASE 9: ACTOR & TEAM PROFILE INTELLIGENCE ENGINE TYPES & HELPERS


/** What one kind of move brought: how often, how often it worked, and the money it moved. */
export interface ActorActionPreference {
  actionType: string;
  count: number;
  percentage: number;
  successCount: number;
  failCount: number;
  netCashDelta: number;
}

/** What the activity ledger knows about one player: counted from its events, nothing estimated. */
export interface ActorLedgerProfile {
  actorId: string;
  decisionMetrics: {
    totalEvents: number;
    totalDecisions: number;
    successfulDecisions: number;
    failedDecisions: number;
    decisionSuccessRate: number;
  };
  /** Attempts at sites; the average of the chances they were shown at, in per cent. */
  sites: { tried: number; won: number; averageChance: number | null };
  /** Moves that brought or cost money, oldest first, and what they add up to. */
  money: { day: number; turn: number; summary: string; delta: number }[];
  moneyTotal: number;
  topActionTypes: ActorActionPreference[];
}

export function computeActorLedgerProfile(actorId: string, events: readonly GameActivityLedgerEvent[]): ActorLedgerProfile {
  const own = (events || []).filter(e => e.actorId === actorId || e.participants?.actorId === actorId), kinds = new Map<string, ActorActionPreference>(), money: ActorLedgerProfile['money'] = [];
  let worked = 0, moves = 0, won = 0, chances = 0, shown = 0, tried = 0;
  for (const event of own) {
    if (event.category !== 'action') continue;
    const said = event.payload as { success?: unknown; parameters?: { successChance?: unknown }; stateDelta?: { numericDeltas?: { moneyDelta?: unknown } } }, kind = event.actionType || event.eventType || 'other', ok = said?.success !== false, delta = Number(said?.stateDelta?.numericDeltas?.moneyDelta) || 0;
    const row = kinds.get(kind) ?? { actionType: kind, count: 0, percentage: 0, successCount: 0, failCount: 0, netCashDelta: 0 }; kinds.set(kind, row);
    moves++; row.count++; row.netCashDelta += delta; if (ok) { worked++; row.successCount++; } else row.failCount++;
    if (delta !== 0) money.push({ day: event.day, turn: event.turn, summary: event.summary, delta });
    if (kind === 'challenge') { tried++; if (ok) won++; const chance = said?.parameters?.successChance; if (typeof chance === 'number') { chances += chance; shown++; } }
  }
  const share = (n: number, of: number) => (of > 0 ? Math.round((n / of) * 100) : 0);
  return {
    actorId,
    decisionMetrics: { totalEvents: own.length, totalDecisions: moves, successfulDecisions: worked, failedDecisions: moves - worked, decisionSuccessRate: share(worked, moves) },
    sites: { tried, won, averageChance: shown > 0 ? share(chances, shown) : null },
    money, moneyTotal: money.reduce((sum, one) => sum + one.delta, 0),
    topActionTypes: [...kinds.values()].map(row => ({ ...row, percentage: share(row.count, moves) })).sort((a, b) => b.count - a.count)
  };
}

// PHASE 16: CRITICAL-EVENT TIMELINE & MATCH STORY GENERATOR TYPES & HELPERS

export type TurningPointType =
  | 'pivotal_governance'
  | 'territorial_shift'
  | 'economic_crisis_bailout'
  | 'auditor_intervention'
  | 'strategic_climax'
  | 'expectation_anomaly'
  | 'routine_milestone'
  | 'emergency_response';

export interface TurningPointScoreResult {
  score: number;
  turningPointType: TurningPointType;
  isTurningPoint: boolean;
  reasons: string[];
}

export interface MatchStoryMilestone {
  id: string;
  day: number;
  turn: number;
  timestamp: number;
  headline: string;
  narrative: string;
  turningPointType: TurningPointType;
  importanceScore: number;
  keyActorIds: string[];
  primaryEventId: string;
  teamId?: string | null;
  stateDeltaSummary?: string;
  impactDeltas?: {
    moneyDelta: number;
    netWorthDelta: number;
  };
  score?: number;
  narrativeText?: string;
  isTurningPoint?: boolean;
  causalLinkage?: string;
  actorDisplayName?: string;
}

interface MatchStoryNarrative {
  title: string;
  summary: string;
  milestones: MatchStoryMilestone[];
  turningPoints: MatchStoryMilestone[];
  winningTeamId?: string;
  matchDurationDays: number;
}

export interface MatchStoryTimelineResult {
  totalEventsProcessed: number;
  turningPointCount: number;
  milestones: MatchStoryMilestone[];
  milestonesByDay: Record<number, MatchStoryMilestone[]>;
  matchHighlights: MatchStoryMilestone[];
  dominantTurningPointType: TurningPointType;
}
function scoreLedgerEventTurningPoint(
  event: GameActivityLedgerEvent,
  allEvents?: GameActivityLedgerEvent[]
): TurningPointScoreResult {
  let score = 0;
  const reasons: string[] = [];
  let type: TurningPointType = 'routine_milestone';

  const category = event.category;
  const severity = event.severity || 'info';
  const actionType = (event.actionType || event.eventType || '').toLowerCase();
  const summary = (event.summary || '').toLowerCase();
  const deltas = (event.payload as unknown as Record<string, any>)?.stateDelta?.numericDeltas;

  if (severity === 'critical') {
    score += 40;
    reasons.push('Critical Severity Level');
  } else if (severity === 'warning') {
    score += 20;
    reasons.push('Warning Severity Level');
  }

  if (category === 'auditor_incident' || event.auditorIncidentId) {
    score += 35;
    type = 'auditor_intervention';
    reasons.push('Auditor Incident Enforcement');
  } else if (category === 'approval' || actionType.includes('proposal') || actionType.includes('governance')) {
    score += 30;
    type = 'pivotal_governance';
    reasons.push('Governance Proposal Decision');
  } else if (actionType.includes('region_capture') || actionType.includes('region_claim') || (deltas && typeof deltas.regionsControlledDelta === 'number' && deltas.regionsControlledDelta !== 0)) {
    score += 35;
    type = 'territorial_shift';
    reasons.push('Regional Control Transition');
  } else if (category === 'treasury' || actionType.includes('bailout') || actionType.includes('emergency_funding')) {
    score += 30;
    type = 'economic_crisis_bailout';
    reasons.push('Treasury Bailout / Financial Recovery');
  } else if (actionType.includes('emergency_') || summary.includes('emergency')) {
    score += 30;
    type = 'emergency_response';
    reasons.push('Emergency Action Triggered');
  } else if (category === 'match_lifecycle') {
    score += 25;
    type = 'strategic_climax';
    reasons.push('Match Lifecycle Event');
  }

  const moneyDelta = Math.abs(deltas?.moneyDelta || 0);
  const netWorthDelta = Math.abs(deltas?.netWorthDelta || 0);
  if (netWorthDelta >= 2000 || moneyDelta >= 1500) {
    score += 25;
    reasons.push(`High Net Worth / Cash Delta ($${netWorthDelta || moneyDelta})`);
  }

  if (event.expectation?.evaluated) {
    const outcome = event.expectation.outcomeCategory;
    if (outcome === 'catastrophic_failure') {
      score += 30;
      type = 'expectation_anomaly';
      reasons.push('Catastrophic Expectation Failure');
    } else if (outcome === 'exceeded_expectations') {
      score += 20;
      if (type === 'routine_milestone') type = 'expectation_anomaly';
      reasons.push('Exceeded Expectation Outcome');
    }
  }

  if (Array.isArray(allEvents) && event.id) {
    const downstream = getEventDownstreamConsequences(allEvents, event.id);
    if (downstream.length >= 2) {
      score += 20;
      reasons.push(`Causal Hub (${downstream.length} downstream consequences)`);
    }
  }

  if (event.bookmarked) {
    score += 15;
    reasons.push('User Bookmarked Event');
  }

  const isTurningPoint = score >= 35;
  return {
    score,
    turningPointType: type,
    isTurningPoint,
    reasons
  };
}

function generateMilestoneNarrative(
  event: GameActivityLedgerEvent,
  scoreResult: TurningPointScoreResult,
  getActorName: (id: string | null | undefined) => string
): { headline: string; narrativeText: string; stateDeltaSummary: string } {
  const day = event.day || 1;
  const actorName = getActorName(event.actorId || event.participants?.actorId);
  const teamId = event.teamId || event.participants?.teamId || '';
  const deltas = (event.payload as unknown as Record<string, any>)?.stateDelta?.numericDeltas;

  let deltaStr = '';
  if (deltas) {
    const parts: string[] = [];
    if (deltas.moneyDelta) parts.push(`Cash ${deltas.moneyDelta > 0 ? '+' : ''}${deltas.moneyDelta}`);
    if (deltas.netWorthDelta) parts.push(`NW ${deltas.netWorthDelta > 0 ? '+' : ''}${deltas.netWorthDelta}`);
    if (parts.length > 0) deltaStr = parts.join(', ');
  }

  const headline = `${actorName} — ${event.summary || event.eventType || 'Event'}`;
  const narrativeText = `On Day ${day}, ${actorName} triggered a key milestone (${event.category}) with importance score ${scoreResult.score}.`;

  return {
    headline,
    narrativeText,
    stateDeltaSummary: deltaStr || 'No net financial mutation recorded'
  };
}

export function generateMatchStoryNarrative(
  events: GameActivityLedgerEvent[],
  gameState?: any
): MatchStoryNarrative {
  const milestones: MatchStoryMilestone[] = (events || []).map(event => {
    const scoreResult = scoreLedgerEventTurningPoint(event, events);
    const narr = generateMilestoneNarrative(event, scoreResult, id => id || 'Unknown Actor');
    return {
      id: event.id || event.eventId,
      day: event.day || 1,
      turn: event.turn || 1,
      timestamp: event.timestamp || 0,
      headline: narr.headline,
      narrative: narr.narrativeText,
      turningPointType: scoreResult.turningPointType,
      importanceScore: scoreResult.score,
      keyActorIds: event.actorId ? [event.actorId] : [],
      primaryEventId: event.id || event.eventId,
      teamId: event.teamId,
      stateDeltaSummary: narr.stateDeltaSummary,
      originalEvent: event
    };
  });

  const turningPoints = milestones.filter(m => m.importanceScore >= 35);
  const winningTeamId = gameState?.winnerTeamId || undefined;
  const matchDurationDays = gameState?.day || 1;

  return {
    title: `Match Story: Day 1 to ${matchDurationDays}`,
    summary: `Recorded ${milestones.length} milestones and ${turningPoints.length} major turning points across ${matchDurationDays} days of competition.`,
    milestones,
    turningPoints,
    winningTeamId,
    matchDurationDays
  };
}

export function generateMatchStoryTimeline(
  events: GameActivityLedgerEvent[],
  gameState?: any,
  options?: {
    minImportanceScore?: number;
    minScoreThreshold?: number;
    maxMilestones?: number;
    turningPointsOnly?: boolean;
  }
): MatchStoryTimelineResult {
  const narrative = generateMatchStoryNarrative(events, gameState);
  const minScore = options?.minImportanceScore ?? 20;
  const maxCount = options?.maxMilestones ?? 50;

  const milestones = narrative.milestones
    .filter(m => m.importanceScore >= minScore)
    .slice(0, maxCount);

  const milestonesByDay: Record<number, MatchStoryMilestone[]> = {};
  milestones.forEach(m => {
    if (!milestonesByDay[m.day]) milestonesByDay[m.day] = [];
    milestonesByDay[m.day].push(m);
  });

  const matchHighlights = narrative.turningPoints.slice(0, 10);
  const typeCounts: Record<TurningPointType, number> = {} as Record<TurningPointType, number>;
  narrative.turningPoints.forEach(tp => {
    typeCounts[tp.turningPointType] = (typeCounts[tp.turningPointType] || 0) + 1;
  });

  let dominantTurningPointType: TurningPointType = 'routine_milestone';
  let maxTypeCount = 0;
  for (const [t, c] of Object.entries(typeCounts)) {
    if ((c as number) > maxTypeCount) {
      maxTypeCount = c as number;
      dominantTurningPointType = t as TurningPointType;
    }
  }

  return {
    totalEventsProcessed: events.length,
    turningPointCount: narrative.turningPoints.length,
    milestones,
    milestonesByDay,
    matchHighlights,
    dominantTurningPointType
  };
}

/** V11.1: every action type the player reducer handles; a type outside this list does not compile. */
export type PlayerActionType =
  | 'UPDATE_MONEY' | 'SET_ACTIVE_JOURNEY' | 'SET_REGION' | 'COMPLETE_CHALLENGE' | 'RESET_STREAK' | 'COLLECT_RESOURCES' | 'SELL_RESOURCE' | 'INCREMENT_ACTIONS' | 'RESET_ACTIONS'
  | 'CONSUME_ACTION_POINTS' | 'USE_ACTION_OVERRIDE' | 'GAIN_XP' | 'USE_SPECIAL_ABILITY' | 'RESET_SPECIAL_ABILITY' | 'UNLOCK_MASTERY' | 'MARK_FREE_CHALLENGE_USED' | 'RESET_DAILY_STATE'
  | 'RESET_SEASONAL_CHALLENGES' | 'SET_LOANS' | 'SET_INVENTORY' | 'MERGE_STATE' | 'RESET_PLAYER' | 'EVALUATE_ACTIVITY_LEDGER_EXPECTATIONS' | 'UPDATE_GAME_STATE_PARTIAL' | 'LOAD_STATE'
  | 'BUY_SUPPLIES' | 'buy_supplies' | 'buySupplies' | 'CONSUME_SUPPLIES' | 'consume_supplies' | 'consumeSupplies' | 'SET_CONDITION' | 'set_condition' | 'setCondition' | 'TRIGGER_FORCED_RETREAT'
  | 'trigger_forced_retreat' | 'triggerForcedRetreat' | 'RESTOCK_SUPPLIES' | 'restock_supplies' | 'restockSupplies'
  | 'KERNEL_PATCH';
export type PlayerAction = { [K in PlayerActionType]: { type: K; payload?: any } }[PlayerActionType];

export function playerReducer(state: any, action: PlayerAction) {
  switch (action.type) {
    case 'UPDATE_MONEY':
      return { ...state, money: Math.max(0, state.money + action.payload) };
    // V11.3: what the shared rulebook changed: the new values of its fields, and the cash as a difference.
    case 'KERNEL_PATCH':
      return { ...state, ...action.payload.fields, money: Math.max(0, state.money + action.payload.cash) };
    case 'SET_ACTIVE_JOURNEY':
      return { ...state, activeJourney: action.payload };
    case 'SET_REGION':
      const newVisited = state.visitedRegions.includes(action.payload)
        ? state.visitedRegions
        : [...state.visitedRegions, action.payload];
      return { ...state, currentRegion: action.payload, visitedRegions: newVisited };
    case 'COMPLETE_CHALLENGE': {
      const completedName = typeof action.payload === 'object' && action.payload !== null
        ? (action.payload.name || action.payload.challengeName || action.payload.id || 'Challenge')
        : action.payload;
      const apCost = typeof action.payload === 'object' && typeof action.payload?.apCost === 'number'
        ? action.payload.apCost
        : 1;
      const newMasteryCount = ((state.challengeMastery && state.challengeMastery[completedName]) || 0) + 1;
      const completedThisSeason = (state.completedThisSeason || []).includes(completedName)
        ? state.completedThisSeason
        : [...(state.completedThisSeason || []), completedName];
      return {
        ...state,
        challengesCompleted: [...(state.challengesCompleted || []), completedName],
        completedThisSeason,
        challengeMastery: { ...(state.challengeMastery || {}), [completedName]: newMasteryCount },
        consecutiveWins: (state.consecutiveWins || 0) + 1,
        actionsUsedThisTurn: (state.actionsUsedThisTurn || 0) + apCost
      };
    }
    case 'RESET_STREAK':
      return { ...state, consecutiveWins: 0 };
    case 'COLLECT_RESOURCES':
      // Enforce inventory capacity limit
      const newResources = action.payload.resources;
      const availableSpace = MAX_INVENTORY - state.inventory.length;
      const resourcesToAdd = availableSpace > 0 ? newResources.slice(0, availableSpace) : [];
      return { ...state, inventory: [...state.inventory, ...resourcesToAdd] };
    case 'SELL_RESOURCE': {
      const resourceName = typeof action.payload === 'object' && action.payload !== null ? action.payload.resource : action.payload;
      const price = typeof action.payload === 'object' && typeof action.payload?.price === 'number' ? action.payload.price : 0;
      const apCost = typeof action.payload === 'object' && typeof action.payload?.apCost === 'number' ? action.payload.apCost : 0;
      const updatedInventory = [...(state.inventory || [])];
      const index = updatedInventory.indexOf(resourceName);
      if (index > -1) updatedInventory.splice(index, 1);
      return {
        ...state,
        inventory: updatedInventory,
        money: state.money + price,
        actionsUsedThisTurn: (state.actionsUsedThisTurn || 0) + apCost
      };
    }
    case 'INCREMENT_ACTIONS':
      return { ...state, actionsUsedThisTurn: state.actionsUsedThisTurn + 1 };
    case 'RESET_ACTIONS':
      return { ...state, actionsUsedThisTurn: 0, overrideActionsGranted: 0, usedFreeChallengeThisTurn: false };
    case 'CONSUME_ACTION_POINTS': {
      const cost = typeof action.payload === 'number' ? action.payload : (action.payload?.cost ?? 1);
      return {
        ...state,
        actionsUsedThisTurn: (state.actionsUsedThisTurn || 0) + cost
      };
    }
    case 'USE_ACTION_OVERRIDE': {
      const payloadCost = typeof action.payload === 'number' ? action.payload : (action.payload?.cost ?? 0);
      const granted = typeof action.payload === 'object' && typeof action.payload?.grantedCapacity === 'number' ? action.payload.grantedCapacity : 1;
      return {
        ...state,
        money: Math.max(0, state.money - payloadCost),
        overrideActionsGranted: (state.overrideActionsGranted || 0) + granted,
        overridesUsedToday: (state.overridesUsedToday || 0) + 1,
        overrideFatigue: (state.overrideFatigue || 0) + (state.overridesUsedToday === 0 ? 0 : state.overridesUsedToday === 1 ? 0.03 : 0.05)
      };
    }
    case 'GAIN_XP':
      const rawGain = typeof action.payload === 'number'
        ? action.payload
        : typeof action.payload?.amount === 'number'
          ? action.payload.amount
          : 0;
      const applyEquipment = typeof action.payload === 'object'
        ? Boolean(action.payload.applyEquipment)
        : true;
      const equipmentEffects = applyEquipment ? getEquipmentEffects(state.equipment || []) : { xpBonus: 0 };
      const characterXpMult = state.character?.name === 'Scientist' ? 1.15 : 1.0;
      const quickStudyMult = state.masteryUnlocks?.includes("Quick Study") ? 1.5 : 1.0;
      const xpGain = Math.floor(rawGain * (1 + (equipmentEffects.xpBonus || 0)) * characterXpMult * quickStudyMult);
      // Bugfix (fast-skim pass): loop instead of a single if, so a large enough XP grant
      // correctly cascades through multiple level-ups in one dispatch instead of leaving the
      // player "overfull" (xp still exceeding the new, larger threshold) until the next gain.
      let remainingXp = state.xp + xpGain;
      let newLevel = state.level;
      let levelsGained = 0;
      while (remainingXp >= newLevel * 100) {
        remainingXp -= newLevel * 100;
        newLevel += 1;
        levelsGained += 1;
      }
      if (levelsGained === 0) {
        return { ...state, xp: remainingXp };
      }
      return {
        ...state,
        xp: remainingXp,
        level: newLevel,
        stats: {
          strength: state.stats.strength + levelsGained,
          charisma: state.stats.charisma + levelsGained,
          luck: state.stats.luck + levelsGained,
          intelligence: state.stats.intelligence + levelsGained
        }
      };
    case 'USE_SPECIAL_ABILITY':
      return { ...state, specialAbilityUses: state.specialAbilityUses - 1 };
    case 'RESET_SPECIAL_ABILITY':
      return { ...state, specialAbilityUses: state.character.specialAbility.usesLeft };
    case 'UNLOCK_MASTERY':
      return { ...state, masteryUnlocks: [...state.masteryUnlocks, action.payload] };
    case 'MARK_FREE_CHALLENGE_USED':
      return { ...state, usedFreeChallengeThisTurn: true };
    case 'RESET_DAILY_STATE':
      return {
        ...state,
        actionsUsedThisTurn: 0,
        usedFreeChallengeThisTurn: false,
        overridesUsedToday: 0,
        overrideFatigue: Math.max(0, (state.overrideFatigue || 0) * OVERRIDE_FATIGUE_DECAY)
      };
    case 'RESET_SEASONAL_CHALLENGES':
      return { ...state, completedThisSeason: [], challengesCompleted: [] };
    case 'SET_LOANS':
      return { ...state, loans: action.payload || [] };
    case 'SET_INVENTORY':
      return { ...state, inventory: action.payload || [] };
    case 'MERGE_STATE':
      return { ...state, ...(action.payload || {}) };
    case 'RESET_PLAYER':
      const char = CHARACTERS[action.payload.characterIndex || 0];
      return {
        ...initialPlayerState,
        money: char.startingMoney,
        character: char,
        stats: { ...char.startingStats },
        specialAbilityUses: char.specialAbility.usesLeft,
        name: v101NormalizePlayerName(action.payload.name) // V10.1 (SECTION 20BE): "   " or " Bob " became a blank / padded name in the HUD while the rest of the game said "Player"
      };
    case 'EVALUATE_ACTIVITY_LEDGER_EXPECTATIONS':
      return state;
    case 'UPDATE_GAME_STATE_PARTIAL':
    case 'LOAD_STATE':
      return { ...state, ...action.payload };
    case 'BUY_SUPPLIES':
    case 'buy_supplies':
    case 'buySupplies': {
      const amount = typeof action.payload === 'number' ? action.payload : (action.payload?.amount || 0);
      const costPerUnit = typeof action.payload === 'object' && typeof action.payload?.costPerUnit === 'number'
        ? action.payload.costPerUnit
        : 10;
      const totalCost = typeof action.payload === 'object' && typeof action.payload?.totalCost === 'number'
        ? action.payload.totalCost
        : amount * costPerUnit;

      if (state.money < totalCost) return state;
      const maxSupp = state.maxSupplies ?? 100;
      const newSupplies = Math.min(maxSupp, (state.currentSupplies ?? 100) + amount);
      const newCondition = calculateActorConditionState(newSupplies, maxSupp);
      return {
        ...state,
        money: state.money - totalCost,
        currentSupplies: newSupplies,
        condition: newCondition
      };
    }
    case 'CONSUME_SUPPLIES':
    case 'consume_supplies':
    case 'consumeSupplies': {
      const amount = typeof action.payload === 'number' ? action.payload : (action.payload?.amount || 0);
      const maxSupp = state.maxSupplies ?? 100;
      const newSupplies = Math.max(0, (state.currentSupplies ?? 100) - amount);
      const newCondition = calculateActorConditionState(newSupplies, maxSupp);
      return {
        ...state,
        currentSupplies: newSupplies,
        condition: newCondition
      };
    }
    case 'SET_CONDITION':
    case 'set_condition':
    case 'setCondition': {
      const newCondition = typeof action.payload === 'string'
        ? (action.payload as ActorConditionState)
        : (action.payload?.condition as ActorConditionState);
      return {
        ...state,
        condition: newCondition || state.condition || 'healthy'
      };
    }
    case 'TRIGGER_FORCED_RETREAT':
    case 'trigger_forced_retreat':
    case 'triggerForcedRetreat': {
      const origin = typeof action.payload === 'string'
        ? action.payload
        : (action.payload?.originRegion || state.committedOriginRegion || 'NSW');
      const reason = typeof action.payload === 'object' ? action.payload?.reason : 'Forced retreat triggered';
      return {
        ...state,
        currentRegion: origin || 'NSW',
        activeJourney: null,
        committedStayTurnsLeft: 0,
        committedOriginRegion: null,
        currentSupplies: Math.max(state.currentSupplies ?? 0, 10),
        condition: 'strained' as ActorConditionState,
        lastRetreatReason: reason || 'Forced retreat executed'
      };
    }
    case 'RESTOCK_SUPPLIES':
    case 'restock_supplies':
    case 'restockSupplies': {
      const maxSupp = state.maxSupplies ?? 100;
      const amount = typeof action.payload === 'number'
        ? action.payload
        : (action.payload?.amount ?? (maxSupp - (state.currentSupplies ?? 0)));
      const newSupplies = Math.min(maxSupp, (state.currentSupplies ?? 100) + amount);
      const newCondition = calculateActorConditionState(newSupplies, maxSupp);
      return {
        ...state,
        currentSupplies: newSupplies,
        condition: newCondition
      };
    }
    default: {
      const unhandled: never = action; // V11.1: the compiler stops here when a listed type has no case
      if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
        console.warn(`[playerReducer] Unhandled action type: "${(unhandled as FlexibleAction)?.type}"`, unhandled);
      }
      return state;
    }
  }
}

export const initialGameState = {
  day: 1,
  season: "Summer",
  weather: "Sunny",
  resourcePrices: {},
  priceHistory: [] as Array<{day: number, prices: Record<string, number>}>,
  activeEvents: [] as Array<{id: string, name: string, region: string, duration: number, remainingDays: number, effect: any, description: string}>,
  marketTrend: "stable",
  gameMode: "menu",
  selectedMode: null as GameModeSelection | null,
  currentTurn: "player", // "player" or "ai"
  currentActorId: "player" as string | null,
  turnOrder: ["player", "ai"] as string[],
  turnCounter: 0,
  roundNumber: 1,
  autoplay: { enabled: false, paused: false, speed: 1 as 0.5 | 1 | 2 | 4 },
  currentDirectiveStrength: (typeof DEFAULT_GAME_SETTINGS !== "undefined" ? (DEFAULT_GAME_SETTINGS as any)?.directiveStrength : 50) || 50,
  directiveStrengthSource: 'default' as DirectiveStrengthSource,
  isAiThinking: false,
  aiDifficulty: "medium",
  actionsThisTurn: 0,
  maxActionsPerTurn: 3,
  actionLimitsEnabled: true,
  playerActionsThisTurn: 0,
  allChallengesCompleted: false,
  // New enhancement fields
  aiMood: "neutral" as keyof typeof AI_MOOD_STATES,
  netWorthHistory: [] as Array<{day: number, playerWorth: number, aiWorth: number}>,
  bestDayRecord: { day: 0, earned: 0 },
  supplyDemand: {} as Record<string, number>, // Tracks how much of each resource has been sold
  doubleOrNothingAvailable: false,
  lastChallengeReward: 0,
  bankruptcyTracker: { player: 0, ai: 0 },
  dominanceTracker: { player: 0, ai: 0 },
  // Adaptive AI tracking
  adaptiveAiPhase: 'normal' as 'normal' | 'phase1_aggressive' | 'phase2_desperate' | 'phase3_allIn',
  adaptiveAiDaysTriggered: 0,
  playerDominanceDays: 0,
  aiPatternData: {
    favoriteResources: {},
    preferredChallengeTypes: {},
    recentTravel: [],
    craftingFrequency: 0,
    averageChallengeWager: 0,
    riskProfile: 'moderate'
  } as PlayerPattern,
  aiStrategyFocus: 'balanced' as 'challenges' | 'trading' | 'travel' | 'balanced',
  // V5.0 region control
  regionDeposits: {} as RegionDeposits,
  regionControlStats: createDefaultRegionControlStats(),
  proposals: [] as Proposal[],
  negotiationCenter: createDefaultNegotiationCenterState(),
  negotiationLogs: [] as NegotiationLogEntry[],
  negotiationStats: createDefaultNegotiationStats(),
  challengeCompletions: [] as ChallengeCompletionLogEntry[],
  grandTourState: createDefaultGrandTourState(),
  decisionState: createDefaultDecisionState(),
  gameActivityLedger: createDefaultGameActivityLedgerState(),
  standingPerActor: {} as Record<string, Record<string, number>>,
  scenarioOutcome: null as ScenarioOutcome | null,
  // Phase 1-3 Sub-States
  customScenarioBuilder: createDefaultCustomScenarioBuilderState(),
  campaignState: createDefaultCampaignState(),
  narrativePopup: createDefaultNarrativePopupState(),
  crisisChainState: createDefaultCrisisChainState(),
  publicStabilityState: createDefaultPublicStabilityState(),
  expeditionRun: createDefaultExpeditionRunState(),
  activeExpeditions: {} as Record<string, ExpeditionLog>,
  equippedRelicsByActor: {} as Record<string, Record<RelicSlot, RelicRewardItem | null>>,
  relicInventoryByActor: {} as Record<string, RelicRewardItem[]>,
  regionalContracts: getBuiltinRegionalContracts(),
  activeContractsByActor: {} as Record<string, string[]>,
  infrastructureProjects: getBuiltinInfrastructureProjects(),
  actorsById: {} as Record<string, ActorState>,
  autoModeRuntime: createDefaultAutoModeRuntimeState(),
  commandCenterState: createDefaultCommandCenterState(),
  takeoverSession: null as CoPilotTakeoverSession | null,
  playerTrackedObjective: null as PlayerTrackedObjective | null,
  aiMemoriesByActor: {} as AiMemoriesByActor,
  persistentMemorySnapshot: null as PersistentMemorySnapshot | null,
  aiCommunication: createEmptyCommunicationState(),
  teamStrategicPlansByTeam: {} as Record<string, TeamStrategicPlan>,
  teamOperatingSystem: { version: 1, byTeam: {} } as TeamOperatingSystemState,
  gi3Strategy: createEmptyGI3StrategyState(),
  backgroundAI: createEmptyBackgroundAIState(),
  settingsIntelligence: createEmptySettingsIntelligenceState(),
  diplomacyState: createEmptyDiplomacyState(),
  worldReaction: createEmptyWorldReactionState(),
  // Living Regions initialises from canonical state on the first live pass (history starts then).
  livingRegions: null as LivingRegionsState | null,
  /** V10: only non-derivable national memory (bands, history); the network snapshot is always recomputed. */
  nationalSystems: null as any,
  /** V10.1: only non-derivable industry memory (bands, bounded history); the supply-chain snapshot is recomputed. */
  industries: null as any,
  /** V10.2: only non-derivable network memory (bands, bounded history); networks are always re-derived. */
  infrastructureNetworks: null as any,
  /** V10.3: national program memory (non-derivable: proposals, contributions, choices, stage progress). */
  megaprojects: null as any,
  /** V10.4: national development HISTORY only (hysteresis memory, transitions, milestones) — the profile itself is derived. */
  nationalDevelopment: null as any,
  /** V10.5: capability maturity hysteresis, knowledge, adoption and bounded history (readiness itself is derived). */
  innovation: null as any,
  /** V10.6: systemic-risk HISTORY only (chain registry, recovery baselines, band hysteresis) — risk itself is derived. */
  systemicRisk: null as any,
  /** V10.7: national-priority lifecycle memory (activation, hysteresis, contribution milestones, history). Evidence is derived. */
  nationalPriorities: null as any,
  /** V10.8: economic-geography lifecycle memory (cluster/role hysteresis, competition leads, location history). Attractiveness is derived. */
  economicGeography: null as any,
  /** V10.10: workforce & human-capital lifecycle memory (structural depth hysteresis, transitions, history). Pressure and readiness are derived. */
  workforceHumanCapital: null as any,
  /** V10.11: state-capacity lifecycle memory (institutional learning, overload adaptation, domain hysteresis, history). Load and readiness are derived. */
  stateCapacity: null as any,
  /** V10.12: public-finance lifecycle memory (financing approaches, revenue/reserve policies, sovereign debt, history). Fiscal load is derived. */
  publicFinance: null as any,
  /** V10.13: household-economy lifecycle memory (band hysteresis, pinned concerns, transitions, history). Living standards and demand are derived. */
  householdEconomy: null as any,
  /** V9.3 per-match content state (profile, budgets, cooldowns, bounded history). Not AI memory. */
  contentState: null as MatchContentState | null,
  // Regional Factions initialise from Living Regions / contracts / standing on the first live pass.
  regionalFactions: null as RegionalFactionsState | null
};

export type GameStateSnapshot = typeof initialGameState;
export type GameState = GameStateSnapshot;

// MILESTONE 2: COMPETITIVE POSITION SCORING ENGINE

// (Duplicate CompetitivePositionComponents & CompetitivePositionScore unified in Auto Mode types)

type NetWorthHistoryEntry = number | { day?: number; playerWorth?: number; aiWorth?: number; worth?: number; [key: string]: unknown };

const getWorthFromHistory = (entry: unknown, id: string, fallbackWorth: number): number => {
  if (!entry) return fallbackWorth;
  if (typeof entry === 'number') return entry;
  if (typeof entry === 'object' && entry !== null) {
    const obj = entry as Record<string, unknown>;
    if (id === 'player' && typeof obj.playerWorth === 'number') return obj.playerWorth;
    if (id === 'ai' && typeof obj.aiWorth === 'number') return obj.aiWorth;
    const dynamicKey = id + 'Worth';
    if (typeof obj[dynamicKey] === 'number') return obj[dynamicKey] as number;
    if (typeof obj.worth === 'number') return obj.worth;
    if (typeof obj.playerWorth === 'number') return obj.playerWorth;
  }
  return fallbackWorth;
};

export type ExtendedActorState = ActorState & {
  [key: string]: any;
  autoModePolicy?: ActorAutoModePolicy;
  activeTreasuryFundingRequestId?: string | null;
  netWorth?: number;
  actionsLent?: number;
  actionsReceived?: number;
  overridesUsedToday?: number;
  actionsUsedThisTurn?: number;
  xp?: number;
  netWorthHistory?: NetWorthHistoryEntry[];
  loans?: Array<{ amount?: number; accrued?: number }>;
  advancedLoans?: Array<{ amount?: number; accruedInterest?: number; actualInterestRate?: number }>;
  loanHistory?: { defaultCount?: number };
  inEconomicRecovery?: boolean;
  contributionStats?: {
    craftedValue?: number;
    supportGiven?: number;
    cashTransferred?: number;
    resourcesTransferred?: number;
    actionsLent?: number;
    comboBonusValue?: number;
    resolvedSupportRequests?: number;
  };
  actionBudgetDelta?: number;
  maxActionsPerTurn?: number;
  costReductionPct?: number;
  incomeSubsidyPct?: number;
  taxReliefPct?: number;
  priceInflationPct?: number;
  handicapPenaltyPct?: number;
  rewardBoostPct?: number;
  diceFavorabilityBonus?: number;
  cooldownReductionTurns?: number;
  objectiveWeights?: Record<string, number>;
  aiStrategyPreset?: string;
  aiFactorWeights?: Record<string, number>;
  yieldMultipliers?: Record<string, number>;
  luckMitigationMinFloor?: number;
};

type ExtendedGameSettings = GameSettingsState & {
  advancedLoansEnabled?: boolean;
  loansEnabled?: boolean;
  equipmentShopEnabled?: boolean;
  equipmentEnabled?: boolean;
  regionalContractsEnabled?: boolean;
  contractsEnabled?: boolean;
  expeditionsRelicsEnabled?: boolean;
  expeditionsEnabled?: boolean;
  stateInfrastructureEnabled?: boolean;
  infrastructureEnabled?: boolean;
  objectivesEnabled?: boolean;
  investmentsEnabled?: boolean;
  actionLimitsEnabled?: boolean;
  playerActionsPerDay?: number;
  aiActionsPerDay?: number;
};

type ExtendedObjective = ScenarioObjective & {
  currentValue?: number;
};

export type ExtendedGameState = GameState & Partial<CanonicalGameState> & {
  [key: string]: any;
  lastComputedBranchDelta?: any;
  careerProfile?: any;
  gameState?: any;
  actorsById?: Record<string, FlexibleActorState>;
  player?: FlexibleActorState;
  aiPlayer?: FlexibleActorState;
  turn?: number;
  day?: number;
  yieldMultipliers?: Record<string, number>;
  luckMitigationMinFloor?: number;
  autoModeRuntime?: AutoModeRuntimeState;
  markets?: { resourcePrices?: Record<string, number> };
  bankruptcyTracker?: Record<string, number>;
  takeoverSession?: CoPilotTakeoverSession | null;
  activeScenarioConfig?: {
    forcedSettings?: Partial<ExtendedGameSettings>;
    customSettings?: Partial<ExtendedGameSettings>;
    objectives?: ExtendedObjective[];
  };
  scenarioObjectives?: ExtendedObjective[];
  regionalDevLevels?: Record<string, RegionalDevelopmentLevel>;
  activeDynamicEvent?: unknown;
};

export function evaluateCompetitivePositionScore(
  gameState: GameState,
  settings: GameSettingsState,
  actorId: string,
  _isBenchmarkCalc = false
): CompetitivePositionScore {
  const gs = gameState as ExtendedGameState;
  const actorMap = gs?.actorsById || {};
  const actorRaw = actorMap[actorId] || (actorId === 'player' ? gs?.player : (actorId === 'ai' ? gs?.aiPlayer : null)) || gs?.player || null;
  const actor = actorRaw as ActorState | null;

  const activeScenario = gs?.activeScenarioConfig || null;
  const forced = activeScenario?.forcedSettings || {};
  const custom = activeScenario?.customSettings || {};
  const s: ExtendedGameSettings = { ...settings, ...forced, ...custom };

  const isTeamMode = gs?.mode === 'team_human_ai_vs_ai_ai' || gs?.mode === 'team_ai_vs_ai' || actor?.teamId !== undefined;

  const isLoansExcluded = (s as Record<string, unknown>).loanSystemEnabled === false || (s as Record<string, unknown>).advancedLoansEnabled === false || s.loansEnabled === false;
  const isEquipmentExcluded = s.equipmentEnabled === false || s.equipmentShopEnabled === false;
  const isContractsExcluded = s.contractsEnabled === false || s.regionalContractsEnabled === false;
  const isExpeditionsExcluded = (s as Record<string, unknown>).expeditionSystemEnabled === false || (s as Record<string, unknown>).expeditionsRelicsEnabled === false || s.expeditionsEnabled === false || (s as Record<string, unknown>).expeditionModeEnabled === false;
  const isInfrastructureExcluded = s.infrastructureEnabled === false || s.stateInfrastructureEnabled === false || s.investmentsEnabled === false;
  const isObjectivesExcluded = s.objectivesEnabled === false;

  const excludedFeatures: string[] = [];
  if (isContractsExcluded) excludedFeatures.push('contracts');
  if (isExpeditionsExcluded) excludedFeatures.push('expeditionProgress');
  if (isInfrastructureExcluded) excludedFeatures.push('infrastructure');
  if (isLoansExcluded) excludedFeatures.push('debtPressure');
  if (isEquipmentExcluded) excludedFeatures.push('equipmentReadiness');
  if (!isTeamMode) excludedFeatures.push('teamContribution');
  if (isObjectivesExcluded) excludedFeatures.push('objectives');

  const baseWeights: Record<keyof CompetitivePositionComponents, number> = {
    economy: 0.10,
    progression: 0.10,
    objectives: 0.08,
    regionalControl: 0.10,
    infrastructure: 0.08,
    contracts: 0.08,
    expeditionProgress: 0.07,
    equipmentReadiness: 0.07,
    resourceReadiness: 0.05,
    actionEfficiency: 0.07,
    teamContribution: 0.08,
    momentum: 0.07,
    debtPressure: 0.05,
    riskExposure: 0.05,
    estimatedWinProbability: 0.05,
    recentMomentum: 0,
    expeditions: 0,
    equipment: 0,
    debt: 0,
    risk: 0,
    economicPower: 0,
    territoryControl: 0,
    militaryDominance: 0,
    techDevelopment: 0,
  };

  const isExcluded: Record<keyof CompetitivePositionComponents, boolean> = {
    economy: false,
    progression: false,
    objectives: isObjectivesExcluded,
    regionalControl: false,
    infrastructure: isInfrastructureExcluded,
    contracts: isContractsExcluded,
    expeditionProgress: isExpeditionsExcluded,
    equipmentReadiness: isEquipmentExcluded,
    resourceReadiness: false,
    actionEfficiency: false,
    teamContribution: !isTeamMode,
    momentum: false,
    debtPressure: isLoansExcluded,
    riskExposure: false,
    estimatedWinProbability: false,
    recentMomentum: false,
    expeditions: isExpeditionsExcluded,
    equipment: isEquipmentExcluded,
    debt: isLoansExcluded,
    risk: false,
    economicPower: true,
    territoryControl: true,
    militaryDominance: true,
    techDevelopment: true,
  };

  let activeWeightSum = 0;
  (Object.keys(baseWeights) as Array<keyof CompetitivePositionComponents>).forEach(key => {
    if (!isExcluded[key]) {
      activeWeightSum += baseWeights[key];
    }
  });

  const activeWeights = {} as Record<keyof CompetitivePositionComponents, number>;
  (Object.keys(baseWeights) as Array<keyof CompetitivePositionComponents>).forEach(key => {
    if (isExcluded[key]) {
      activeWeights[key] = 0;
    } else {
      activeWeights[key] = activeWeightSum > 0 ? baseWeights[key] / activeWeightSum : 1 / 15;
    }
  });

  // 1. Economy
  const sCash = Math.min(100, Math.max(0, ((actor?.money || 0) / 10000) * 100));
  const prices: Record<string, number> = gs?.resourcePrices || (gs as { markets?: { resourcePrices?: Record<string, number> } })?.markets?.resourcePrices || {};
  const netWorth = calculateNetWorth(actor, prices);
  const sAssets = Math.min(100, Math.max(0, (netWorth / 25000) * 100));
  let dailyIncome = 0;
  if (Array.isArray(actor?.investments)) {
    actor.investments.forEach((invKey: string) => {
      const invData = REGIONAL_INVESTMENTS[invKey];
      if (invData?.dailyIncome) dailyIncome += invData.dailyIncome;
    });
  }
  const sRev = Math.min(100, Math.max(0, (dailyIncome / 1000) * 100));
  const holdingsVal = ((actor?.investments?.length || 0) * 2000) + (actor?.contributionStats?.craftedValue || 0);
  const sHoldings = Math.min(100, Math.max(0, (holdingsVal / 10000) * 100));
  const economyScore = Math.min(100, Math.max(0, 0.30 * sCash + 0.35 * sAssets + 0.20 * sRev + 0.15 * sHoldings));

  // 2. Progression
  const actorLevel = actor?.level || 1;
  const sLevel = Math.min(100, Math.max(0, ((actorLevel - 1) / 6) * 100));
  const sVp = Math.min(100, Math.max(0, (netWorth / 50000) * 100));
  const masteryCount = Array.isArray(actor?.masteryUnlocks) ? actor.masteryUnlocks.length : 0;
  const sTech = Math.min(100, Math.max(0, (masteryCount / 3) * 100));
  const challengeScoreVal = typeof computeActorChallengeScore === 'function' ? computeActorChallengeScore(actor, isV101Match(gs)) : 0; // V10.1 (SECTION 20BJ): the same points the final score counts
  const sChallengeProg = Math.min(100, Math.max(0, (challengeScoreVal / 50) * 100));
  const progressionScore = Math.min(100, Math.max(0, 0.25 * sLevel + 0.35 * sVp + 0.25 * sTech + 0.15 * sChallengeProg));

  // 3. Objectives
  let primaryCount = 0;
  let primaryProgressSum = 0;
  let optionalCount = 0;
  let optionalProgressSum = 0;
  const objectivesList: ExtendedObjective[] = gs?.activeScenarioConfig?.objectives || gs?.scenarioObjectives || [];
  if (Array.isArray(objectivesList) && objectivesList.length > 0) {
    objectivesList.filter(Boolean).forEach((obj: ExtendedObjective) => {
      const target = obj.targetValue || 1;
      const current = obj.currentValue || 0;
      const ratio = Math.min(1, Math.max(0, current / target));
      if (obj.isPrimary !== false) {
        primaryCount++;
        primaryProgressSum += ratio;
      } else {
        optionalCount++;
        optionalProgressSum += ratio;
      }
    });
  }
  const sPrimary = primaryCount > 0 ? (primaryProgressSum / primaryCount) * 100 : 100;
  const sSecondary = optionalCount > 0 ? (optionalProgressSum / optionalCount) * 100 : 100;
  let completedContractsCount = 0;
  const rawContracts: RegionalContract[] = Object.values(gs?.regionalContracts || {});
  rawContracts.filter(Boolean).forEach((c: RegionalContract) => {
    if (c.assignedActorId === actorId && c.status === 'completed') completedContractsCount++;
  });
  const sContractsCount = Math.min(100, Math.max(0, (completedContractsCount / 5) * 100));
  const sMissionProg = Math.min(100, Math.max(0, sPrimary * 0.5 + sSecondary * 0.5));
  const objectivesScore = Math.min(100, Math.max(0, 0.45 * sPrimary + 0.25 * sSecondary + 0.15 * sContractsCount + 0.15 * sMissionProg));

  // 4. Regional Control
  const regionDepositsSanitized = sanitizeRegionDeposits(gs?.regionDeposits || (gs as { regions?: unknown })?.regions || {});
  const regControlStats = computeRegionControlStats(regionDepositsSanitized, gs?.regionControlStats?.controlHistory || []);
  const controlledRegionsCount = regControlStats?.totalControlled?.[actorId] || 0;
  const sTerritory = Math.min(100, Math.max(0, (controlledRegionsCount / 8) * 100));
  const totalDeposits = regControlStats?.totalInvested?.[actorId] || 0;
  const sDeposits = Math.min(100, Math.max(0, (totalDeposits / 15000) * 100));
  const coreRegions = ['QLD', 'NSW', 'VIC', 'TAS', 'SA', 'WA', 'NT', 'ACT'];
  let standingSum = 0;
  coreRegions.forEach(r => {
    standingSum += getActorRegionalStanding(gameState, actorId, r);
  });
  const avgStanding = standingSum / coreRegions.length;
  const sStanding = Math.max(0, Math.min(100, (avgStanding + 100) / 2));
  const supportGivenCount = actor?.contributionStats?.supportGiven || 0;
  const sStrategic = Math.min(100, Math.max(0, ((controlledRegionsCount * 400 + supportGivenCount * 75) / 3600) * 100));
  const regionalControlScore = Math.min(100, Math.max(0, 0.40 * sTerritory + 0.25 * sDeposits + 0.20 * sStanding + 0.15 * sStrategic));

  // 5. Infrastructure
  const infraProjects: InfrastructureProject[] = Object.values(gs?.infrastructureProjects || {});
  let activeProjectsCount = 0;
  let activeGridCount = 0;
  infraProjects.filter(Boolean).forEach((proj: InfrastructureProject) => {
    const isAssigned = Array.isArray(proj.assignedWorkers) && proj.assignedWorkers.includes(actorId);
    const isActive = proj.status === 'active' || proj.status === 'upgraded';
    if (isAssigned && isActive) {
      activeProjectsCount++;
      if (['offshore_wind_farm', 'green_hydrogen_terminal', 'hydro_expansion', 'subsea_cable_hub'].includes(proj.projectType)) {
        activeGridCount++;
      }
    }
  });
  const sProj = Math.min(100, Math.max(0, (activeProjectsCount / 8) * 100));
  const sGrid = Math.min(100, Math.max(0, (activeGridCount / 4) * 100));
  let devTierSum = 0;
  const regionalDevs: RegionalDevelopmentLevel[] = Object.values(gs?.regionalDevLevels || {});
  regionalDevs.filter(Boolean).forEach((dev: RegionalDevelopmentLevel) => {
    devTierSum += dev.tier || 0;
  });
  const sDev = Math.min(100, Math.max(0, (devTierSum / 40) * 100));
  const infrastructureScore = Math.min(100, Math.max(0, 0.45 * sProj + 0.30 * sGrid + 0.25 * sDev));

  // 6. Contracts
  let nComp = 0;
  let nActive = 0;
  let nFailed = 0;
  let nCancelled = 0;
  rawContracts.filter(Boolean).forEach((c: RegionalContract) => {
    if (c.assignedActorId === actorId) {
      if (c.status === 'completed') nComp++;
      else if (c.status === 'active') nActive++;
      else if (c.status === 'failed') nFailed++;
      else if (c.status === 'cancelled') nCancelled++;
    }
  });
  const sComp = Math.min(100, Math.max(0, (nComp / 5) * 100));
  const nAccepted = nComp + nActive + nFailed + nCancelled;
  const sFulfill = nAccepted === 0 ? 50 : (nComp / nAccepted) * 100;
  const sPen = Math.max(0, 100 - (nFailed + nCancelled) * 20);
  const contractsScore = Math.min(100, Math.max(0, 0.40 * sComp + 0.35 * sFulfill + 0.25 * sPen));

  // 7. Expeditions
  const expRun = gs?.expeditionRun || null;
  const completedExpRuns = Array.isArray(expRun?.history) ? expRun.history.length : 0;
  const sRuns = Math.min(100, Math.max(0, (completedExpRuns / 4) * 100));
  let sActiveRun = 40;
  if (expRun?.active) {
    const legVal = expRun.currentLeg === 3 ? 100 : expRun.currentLeg === 2 ? 66.6 : 33.3;
    const supplyRatio = (expRun.supplies || 100) / 100;
    const condMult = expRun.condition === 'healthy' ? 1.0 : expRun.condition === 'strained' ? 0.75 : 0.40;
    sActiveRun = legVal * supplyRatio * condMult;
  }
  const relicsInven: RelicRewardItem[] = gs?.relicInventoryByActor?.[actorId] || [];
  const relicsEquipMap = gs?.equippedRelicsByActor?.[actorId] || {};
  const equippedRelicIds = new Set(
    Object.values(relicsEquipMap)
      .filter((r): r is RelicRewardItem => Boolean(r))
      .map(r => r.id)
  );
  const rarityPointsMap: Record<string, number> = { common: 10, uncommon: 20, rare: 35, epic: 55, legendary: 80 };
  let totalRelicPts = 0;
  relicsInven.filter(Boolean).forEach((relic: RelicRewardItem) => {
    const pts = rarityPointsMap[relic.rarity || 'common'] || 10;
    const isEquipped = equippedRelicIds.has(relic.id);
    totalRelicPts += pts * (isEquipped ? 1.2 : 1.0);
  });
  const sRelics = Math.min(100, Math.max(0, (totalRelicPts / 200) * 100));
  const expeditionsScore = Math.min(100, Math.max(0, 0.35 * sRuns + 0.25 * sActiveRun + 0.40 * sRelics));

  // 8. Equipment / Resource Readiness
  let invenValue = 0;
  if (Array.isArray(actor?.inventory)) {
    actor.inventory.forEach((itemKey: string) => {
      invenValue += prices[itemKey] || 150;
    });
  }
  const sMat = Math.min(100, Math.max(0, (invenValue / 25000) * 100));
  let equipPts = 0;
  const equipTierMap: Record<string, number> = {
    'Hiking Boots': 10, 'Smart Watch': 10, 'Surfboard': 10, 'Outback Map': 10, 'Field Journal': 10, 'High-Lumen Torch': 10, 'Pioneer Compass': 10,
    'Diving Gear': 20, 'Spelunking Kit': 20, 'Geological Sampler': 20, 'Thermal Survival Gear': 20, 'Sonar Scanner': 20, 'Heat Shielding Suit': 20, 'Navigation Chart': 20,
    'Solar Array Kit': 35, 'Ice Core Drilling Rig': 35, 'Heavy Transport Rig': 35, 'Light Patrol Boat': 35, 'Pressure Hull Reinforcement': 35,
    'Cargo Vessel License': 55, 'Deepsea Submersible': 55
  };
  if (Array.isArray(actor?.equipment)) {
    actor.equipment.forEach((eq: string) => {
      equipPts += equipTierMap[eq] || 15;
    });
  }
  const sEquip = Math.min(100, Math.max(0, (equipPts / 120) * 100));
  const actorCondMult = actor?.condition === 'critical' ? 0.4 : actor?.condition === 'strained' ? 0.75 : 1.0;
  const currentSupplies = typeof actor?.currentSupplies === 'number' ? actor.currentSupplies : 100;
  const maxSupplies = typeof actor?.maxSupplies === 'number' ? actor.maxSupplies : 100;
  const sSupplies = Math.min(100, (currentSupplies / (maxSupplies || 100)) * 100 * actorCondMult);
  const equipmentScore = Math.min(100, Math.max(0, 0.35 * sMat + 0.40 * sEquip + 0.25 * sSupplies));

  // 9. Action Efficiency
  const isHuman = actor?.kind === 'human' || actorId === 'player';
  const baseApBudget = (s.actionLimitsEnabled !== false ? (isHuman ? (s.playerActionsPerDay || 3) : (s.aiActionsPerDay || 3)) : 3)
    + (actor?.actionsLent || 0) + (actor?.actionsReceived || 0) + (actor?.overridesUsedToday || 0);
  const apUsed = actor?.actionsUsedThisTurn || 0;
  const sUtil = Math.min(1.0, apUsed / Math.max(1, baseApBudget)) * 100;
  const unusedApRatio = Math.max(0, (baseApBudget - apUsed) / baseApBudget);
  const sWaste = Math.max(0, 100 - unusedApRatio * 70);
  const valPerAp = (netWorth + (actor?.xp || 0) * 10) / Math.max(1, apUsed || 1);
  const sVal = Math.min(100, Math.max(0, (valPerAp / 500) * 100));
  const actionEfficiencyScore = Math.min(100, Math.max(0, 0.40 * sUtil + 0.35 * sWaste + 0.25 * sVal));

  // 10. Team Contribution
  let sTreasury = 0;
  let sSupport = 0;
  let sSynergy = 0;
  const teamId = actor?.teamId;
  const team: TeamState | null = teamId ? (gs?.teamsById?.[teamId] || gs?.teamStateMap?.[teamId] || null) : null;
  if (team) {
    const actorContrib = team.treasury?.contributionTotalsByActor?.[actorId] || 0;
    const teamTotalContrib = team.treasury?.totalContributed || 1;
    const expectedShare = teamTotalContrib / Math.max(1, team.actorIds?.length || 2);
    sTreasury = Math.min(100, (actorContrib / Math.max(1, expectedShare)) * 50);

    const stats = actor?.contributionStats;
    const supportVal = (stats?.supportGiven || 0) * 150 + (stats?.cashTransferred || 0) * 0.5 + (stats?.resourcesTransferred || 0) * 100 + (stats?.actionsLent || 0) * 200;
    sSupport = Math.min(100, (supportVal / 2000) * 100);

    const synergyVal = (stats?.comboBonusValue || 0) + ((stats as unknown as Record<string, unknown>)?.resolvedSupportRequests as number || 0) * 75;
    sSynergy = Math.min(100, (synergyVal / 1000) * 100);
  }
  const teamContributionScore = Math.min(100, Math.max(0, 0.35 * sTreasury + 0.35 * sSupport + 0.30 * sSynergy));

  // 11. Momentum
  const rawNwHist = gs?.netWorthHistory || actor?.netWorthHistory || [];
  const nwHist = Array.isArray(rawNwHist) ? rawNwHist.filter(Boolean) : [];
  let sGrowth = 50;
  let sSlope = 50;
  let sAccel = 50;
  if (nwHist.length >= 2) {
    const latest = getWorthFromHistory(nwHist[nwHist.length - 1], actorId, netWorth);
    const prev = getWorthFromHistory(nwHist[nwHist.length - 2], actorId, netWorth);
    const g1 = (latest - prev) / Math.max(100, prev);
    sGrowth = Math.min(100, Math.max(0, 50 + g1 * 250));

    if (nwHist.length >= 4) {
      const y = nwHist.slice(-4).map((h: unknown) => getWorthFromHistory(h, actorId, netWorth));
      const sumX = 6;
      const sumY = y.reduce((a: number, b: number) => a + b, 0);
      const sumXY = y[0] * 0 + y[1] * 1 + y[2] * 2 + y[3] * 3;
      const slope = (4 * sumXY - sumX * sumY) / 20;
      sSlope = Math.min(100, Math.max(0, 50 + (slope / Math.max(50, latest * 0.05)) * 50));
    }

    if (nwHist.length >= 3) {
      const prevPrev = getWorthFromHistory(nwHist[nwHist.length - 3], actorId, netWorth);
      const gPrev = (prev - prevPrev) / Math.max(100, prevPrev);
      const deltaG = g1 - gPrev;
      sAccel = Math.min(100, Math.max(0, 50 + deltaG * 200));
    }
  }
  const momentumScore = Math.min(100, Math.max(0, 0.40 * sGrowth + 0.45 * sSlope + 0.15 * sAccel));

  // 12. Debt
  interface SimpleLoanLike { amount?: number; accrued?: number; }
  interface AdvLoanLike { amount?: number; accruedInterest?: number; actualInterestRate?: number; }
  const actorLoans = Array.isArray(actor?.loans) ? actor.loans.filter(Boolean) : [];
  const actorAdvLoans = Array.isArray(actor?.advancedLoans) ? actor.advancedLoans.filter(Boolean) : [];
  const simpleDebt = actorLoans.reduce((sum: number, l: SimpleLoanLike) => sum + (l.amount || 0) + (l.accrued || 0), 0);
  const advDebt = actorAdvLoans.reduce((sum: number, l: AdvLoanLike) => sum + (l.amount || 0) + (l.accruedInterest || 0), 0);
  const totalDebtRaw = simpleDebt + advDebt;
  const totalDebt = Number.isFinite(totalDebtRaw) ? Math.max(0, totalDebtRaw) : 0;
  const grossAssetsRaw = (actor?.money || 0) + invenValue + ((actor?.investments?.length || 0) * 2000) + equipPts * 100;
  const grossAssets = Number.isFinite(grossAssetsRaw) ? Math.max(0, grossAssetsRaw) : 0;
  const daRatioRaw = (totalDebt > 0 && grossAssets > 0) ? totalDebt / grossAssets : (totalDebt > 0 ? 1 : 0);
  const daRatio = Number.isFinite(daRatioRaw) ? daRatioRaw : 0;
  const iTurn = actorAdvLoans.reduce((sum: number, l: AdvLoanLike) => sum + (l.amount || 0) * (l.actualInterestRate || 0.05), 0);
  const iBurdenRaw = (iTurn > 0 && grossAssets > 0) ? iTurn / (grossAssets * 0.10) : 0;
  const iBurden = Number.isFinite(iBurdenRaw) ? iBurdenRaw : 0;
  const defaultsCount = actor?.loanHistory?.defaultCount || 0;
  const debtScoreRaw = totalDebt === 0 ? 100 : Math.max(0, Math.min(100, 100 - daRatio * 70 - iBurden * 20 - defaultsCount * 15));
  const debtScore = Number.isFinite(debtScoreRaw) ? debtScoreRaw : 100;

  // 13. Risk & Vulnerability
  interface CrisisChainLike { status?: string; active?: boolean; }
  const rawActiveCrises = gs?.crisisChainState?.activeCrisisChains || [];
  let activeCrisesCount = 0;
  if (Array.isArray(rawActiveCrises)) {
    activeCrisesCount = rawActiveCrises.filter(Boolean).filter((c: CrisisChainLike) => c.status === 'active' || c.status === 'escalated' || c.active === true).length;
  }
  const rCrisis = Math.min(1.0, activeCrisesCount * 0.4);
  const vCondition = actor?.condition === 'critical' ? 1.0 : actor?.condition === 'strained' ? 0.4 : 0.0;
  const vSupply = 1.0 - currentSupplies / (maxSupplies || 100);
  const vCash = actor?.inEconomicRecovery ? 0.8 : ((actor?.money || 0) < 500 ? 0.4 : 0.0);
  const rVuln = Math.min(1.0, 0.4 * vCondition + 0.3 * vSupply + 0.3 * vCash);
  let rThreat = 0.2;
  if (gs?.activeDynamicEvent || activeCrisesCount > 0) rThreat += 0.3;
  const totalRiskIdx = 0.35 * rCrisis + 0.40 * rVuln + 0.25 * rThreat;
  const riskScore = Math.max(0, Math.min(100, 100 - totalRiskIdx * 100));

  // Preliminary 14 component scores
  const prelimComponents: Record<keyof CompetitivePositionComponents, number> = {
    economy: Math.round(economyScore * 100) / 100,
    progression: Math.round(progressionScore * 100) / 100,
    objectives: Math.round(objectivesScore * 100) / 100,
    regionalControl: Math.round(regionalControlScore * 100) / 100,
    infrastructure: Math.round(infrastructureScore * 100) / 100,
    contracts: Math.round(contractsScore * 100) / 100,
    expeditionProgress: Math.round(expeditionsScore * 100) / 100,
    equipmentReadiness: Math.round(equipmentScore * 100) / 100,
    resourceReadiness: Math.round(equipmentScore * 100) / 100,
    actionEfficiency: Math.round(actionEfficiencyScore * 100) / 100,
    teamContribution: Math.round(teamContributionScore * 100) / 100,
    momentum: Math.round(momentumScore * 100) / 100,
    debtPressure: Math.round(debtScore * 100) / 100,
    riskExposure: Math.round(riskScore * 100) / 100,
    estimatedWinProbability: 50,
    recentMomentum: Math.round(momentumScore * 100) / 100,
    expeditions: Math.round(expeditionsScore * 100) / 100,
    equipment: Math.round(equipmentScore * 100) / 100,
    debt: Math.round(debtScore * 100) / 100,
    risk: Math.round(riskScore * 100) / 100,
    economicPower: Math.round(economyScore * 100) / 100,
    territoryControl: Math.round(regionalControlScore * 100) / 100,
    militaryDominance: Math.round(momentumScore * 100) / 100,
    techDevelopment: Math.round(progressionScore * 100) / 100,
  };

  let prelimSum = 0;
  let prelimWeightSum = 0;
  const canonical14Keys: Array<keyof CompetitivePositionComponents> = [
    'economy', 'progression', 'objectives', 'regionalControl', 'infrastructure',
    'contracts', 'expeditionProgress', 'equipmentReadiness', 'resourceReadiness',
    'actionEfficiency', 'teamContribution', 'momentum', 'debtPressure', 'riskExposure'
  ];

  canonical14Keys.forEach(key => {
    if (!isExcluded[key]) {
      prelimSum += activeWeights[key] * prelimComponents[key];
      prelimWeightSum += activeWeights[key];
    }
  });

  const currentTurn = gs?.turn || gs?.day || 1;
  const expectedScoreForGameStage = Math.min(100, Math.max(10, 30 + currentTurn * 2));
  const preliminaryActorScore = prelimWeightSum > 0 ? prelimSum / prelimWeightSum : 50;

  // 14. Real Win Probability Calculation (softmax across actors or logistic against benchmark)
  let realWinProb = 0.5;
  if (_isBenchmarkCalc) {
    const scoreDiff = preliminaryActorScore - expectedScoreForGameStage;
    realWinProb = 1 / (1 + Math.exp(-scoreDiff / 15));
  } else {
    const activeActorIds = Object.keys(actorMap).length > 0
      ? Object.keys(actorMap)
      : (gs?.player || gs?.aiPlayer ? [gs?.player ? 'player' : '', gs?.aiPlayer ? 'ai' : ''].filter(Boolean) : [actorId]);

    if (activeActorIds.length <= 1) {
      const scoreDiff = preliminaryActorScore - expectedScoreForGameStage;
      realWinProb = 1 / (1 + Math.exp(-scoreDiff / 15));
    } else {
      const allActorScores = activeActorIds.map(id => {
        if (id === actorId) return preliminaryActorScore;
        const otherRes = evaluateCompetitivePositionScore(gameState, settings, id, true);
        return otherRes.overallScore ?? 50;
      });

      const expScores = allActorScores.map(score => Math.exp(score / 15));
      const totalExp = expScores.reduce((a, b) => a + b, 0);
      realWinProb = Math.exp(preliminaryActorScore / 15) / (totalExp || 1);
    }
  }

  realWinProb = Math.min(0.99, Math.max(0.01, realWinProb));

  const components: CompetitivePositionComponents = {
    economy: Math.round(economyScore * 100) / 100,
    progression: Math.round(progressionScore * 100) / 100,
    objectives: Math.round(objectivesScore * 100) / 100,
    regionalControl: Math.round(regionalControlScore * 100) / 100,
    infrastructure: Math.round(infrastructureScore * 100) / 100,
    contracts: Math.round(contractsScore * 100) / 100,
    expeditionProgress: Math.round(expeditionsScore * 100) / 100,
    equipmentReadiness: Math.round(equipmentScore * 100) / 100,
    resourceReadiness: Math.round(equipmentScore * 100) / 100,
    actionEfficiency: Math.round(actionEfficiencyScore * 100) / 100,
    teamContribution: Math.round(teamContributionScore * 100) / 100,
    momentum: Math.round(momentumScore * 100) / 100,
    debtPressure: Math.round((100 - debtScore) * 100) / 100,
    riskExposure: Math.round((100 - riskScore) * 100) / 100,
    estimatedWinProbability: Math.round(realWinProb * 100) / 100,
    recentMomentum: Math.round(momentumScore * 100) / 100,
    expeditions: Math.round(expeditionsScore * 100) / 100,
    equipment: Math.round(equipmentScore * 100) / 100,
    debt: Math.round(debtScore * 100) / 100,
    risk: Math.round(riskScore * 100) / 100,
    economicPower: Math.round(economyScore * 100) / 100,
    territoryControl: Math.round(regionalControlScore * 100) / 100,
    militaryDominance: Math.round(momentumScore * 100) / 100,
    techDevelopment: Math.round(progressionScore * 100) / 100,
  };

  const rawOverall = prelimSum + activeWeights.estimatedWinProbability * (realWinProb * 100);
  const overallScore = Math.round(Math.min(100, Math.max(0, rawOverall)) * 100) / 100;

  let benchmark = expectedScoreForGameStage;
  if (!_isBenchmarkCalc) {
    const activeActorIds = Object.keys(actorMap).length > 0
      ? Object.keys(actorMap)
      : (gs?.player || gs?.aiPlayer ? [gs?.player ? 'player' : '', gs?.aiPlayer ? 'ai' : ''].filter(Boolean) : [actorId]);

    if (activeActorIds.length > 0) {
      const sumOfActorOverallScores = activeActorIds.reduce((sum, id) => {
        if (id === actorId) {
          return sum + overallScore;
        }
        const otherScore = evaluateCompetitivePositionScore(gameState, settings, id, true);
        return sum + (otherScore.overallScore ?? 0);
      }, 0);
      const avgOverallScore = sumOfActorOverallScores / activeActorIds.length;
      if (avgOverallScore > 0) {
        benchmark = avgOverallScore;
      }
    }
  }

  const relativeScore = benchmark > 0 ? Math.round((overallScore / benchmark) * 100) / 100 : 1.0;
  const confidence = Math.min(1.0, Math.max(0.75, Math.round((1.0 - (excludedFeatures.length * 0.02)) * 100) / 100));

  return {
    actorId,
    overallScore,
    rawScore: rawOverall,
    normalizedScore: overallScore,
    expectedScoreForGameStage,
    relativeScore,
    confidence,
    sampleTurns: currentTurn,
    components,
    activeWeights,
    excludedFeatures,
    timestamp: (currentTurn * 86400000),
  };
}

export function evaluateTeamCompetitivePositionScore(
  gameState: GameState,
  settings: GameSettingsState,
  teamId: string,
  _isBenchmarkCalc = false
): CompetitivePositionScore {
  const gs = gameState as ExtendedGameState;
  const team: TeamState | null = teamId ? (gs?.teamsById?.[teamId] || gs?.teamStateMap?.[teamId] || null) : null;
  const memberActorIds: string[] = team?.actorIds || (team as { members?: string[] } | null)?.members || [];

  if (!memberActorIds || memberActorIds.length === 0) {
    const dummyComponents: CompetitivePositionComponents = {
      economy: 0, progression: 0, objectives: 0, regionalControl: 0,
      infrastructure: 0, contracts: 0, expeditions: 0, equipment: 0,
      actionEfficiency: 0, teamContribution: 0, momentum: 0, debt: 0, risk: 0,
      debtPressure: 0, equipmentReadiness: 0, estimatedWinProbability: 0, expeditionProgress: 0,
      resourceReadiness: 0, recentMomentum: 0, riskExposure: 0
    };
    const defaultWeights: Record<keyof CompetitivePositionComponents, number> = {
      economy: 0.10, progression: 0.10, objectives: 0.08, regionalControl: 0.10,
      infrastructure: 0.08, contracts: 0.08, expeditions: 0.07, equipment: 0.07,
      actionEfficiency: 0.07, teamContribution: 0.08, momentum: 0.07, debt: 0.05, risk: 0.05,
      debtPressure: 0.05, equipmentReadiness: 0.07, estimatedWinProbability: 0.05, expeditionProgress: 0.07,
      resourceReadiness: 0.05, recentMomentum: 0.07, riskExposure: 0.05,
      economicPower: 0, territoryControl: 0, militaryDominance: 0, techDevelopment: 0
    };
    return {
      actorId: teamId,
      teamId,
      overallScore: 0,
      rawScore: 0,
      normalizedScore: 0,
      expectedScoreForGameStage: 50,
      relativeScore: 1.0,
      confidence: 0.0,
      sampleTurns: 0,
      components: dummyComponents,
      activeWeights: defaultWeights,
      excludedFeatures: [],
      timestamp: 1704067200000
    };
  }

  const memberScores = memberActorIds.map(mId => evaluateCompetitivePositionScore(gameState, settings, mId));

  const teamComponents: CompetitivePositionComponents = { ...memberScores[0].components };

  (Object.keys(teamComponents) as Array<keyof CompetitivePositionComponents>).forEach(key => {
    const avgScore = memberScores.reduce((sum, s) => sum + (s.components[key] ?? 0), 0) / memberScores.length;
    teamComponents[key] = Math.round(avgScore * 100) / 100;
  });

  const treasuryBalance = team?.treasury?.balance || 0;
  const treasuryBonus = Math.min(20, (treasuryBalance / 10000) * 20);
  teamComponents.economy = Math.min(100, Math.round((teamComponents.economy + treasuryBonus) * 100) / 100);

  const totalContributed = team?.treasury?.totalContributed || 0;
  const treasuryContribScore = Math.min(100, (totalContributed / 5000) * 100);
  teamComponents.teamContribution = Math.min(100, Math.max(teamComponents.teamContribution, Math.round((treasuryContribScore * 0.6 + (treasuryBalance / 2000) * 20) * 100) / 100));

  const regionDepositsSanitized = sanitizeRegionDeposits(gs?.regionDeposits || (gs as { regions?: unknown })?.regions || {});
  const regControlStats = computeRegionControlStats(regionDepositsSanitized, gs?.regionControlStats?.controlHistory || []);
  let teamControlledCount = 0;
  memberActorIds.forEach(mId => {
    teamControlledCount += regControlStats?.totalControlled?.[mId] || 0;
  });
  const teamTerritoryScore = Math.min(100, (teamControlledCount / 8) * 100);
  teamComponents.regionalControl = Math.min(100, Math.max(teamComponents.regionalControl, Math.round(teamTerritoryScore * 100) / 100));

  const activeWeights = memberScores[0].activeWeights;
  const excludedFeatures = memberScores[0].excludedFeatures;

  const rawOverall = (Object.keys(teamComponents) as Array<keyof CompetitivePositionComponents>).reduce((sum, key) => {
    return sum + (activeWeights[key] ?? 0) * (teamComponents[key] ?? 0);
  }, 0);

  const overallScore = Math.round(Math.min(100, Math.max(0, rawOverall)) * 100) / 100;

  const currentTurn = gs?.turn || gs?.day || 1;
  const expectedScoreForGameStage = Math.min(100, Math.max(10, 30 + currentTurn * 2));

  let benchmark = expectedScoreForGameStage;
  if (!_isBenchmarkCalc) {
    const teamMap = gs?.teamsById || gs?.teamStateMap || {};
    let activeTeamIds = Object.keys(teamMap);
    if (activeTeamIds.length === 0 && teamId) {
      activeTeamIds = [teamId];
    }

    if (activeTeamIds.length > 0) {
      const sumOfTeamOverallScores = activeTeamIds.reduce((sum, tid) => {
        if (tid === teamId) {
          return sum + overallScore;
        }
        const otherScore = evaluateTeamCompetitivePositionScore(gameState, settings, tid, true);
        return sum + (otherScore.overallScore ?? 0);
      }, 0);
      const avgTeamOverallScore = sumOfTeamOverallScores / activeTeamIds.length;
      if (avgTeamOverallScore > 0) {
        benchmark = avgTeamOverallScore;
      }
    }
  }

  const relativeScore = benchmark > 0 ? Math.round((overallScore / benchmark) * 100) / 100 : 1.0;
  const teamConfidence = memberScores.length > 0
    ? Math.round((memberScores.reduce((sum, s) => sum + s.confidence, 0) / memberScores.length) * 100) / 100
    : 0.9;

  return {
    actorId: teamId,
    teamId,
    overallScore,
    rawScore: rawOverall,
    normalizedScore: overallScore,
    expectedScoreForGameStage,
    relativeScore,
    confidence: teamConfidence,
    sampleTurns: currentTurn,
    components: teamComponents,
    activeWeights,
    excludedFeatures,
    timestamp: (currentTurn * 86400000)
  };
}

// AI COMMAND CENTER ANALYTICAL EVALUATION ENGINES (Milestone 2)


// R4 & M6: AI APPROVAL PROPOSE AGAIN DEADLOCK PREVENTION & SIGNATURE TRACKING & SESSION INVARIANTS
export const APPROVAL_MAX_REVISED_PROPOSALS = 3;

export const globalRejectedProposalSignatures: Record<string, Set<string>> = {};

export function getRejectedProposalSignatures(actorId: string, turnNumber?: number | string): Set<string> {
  const combined = new Set<string>();
  const actorSet = globalRejectedProposalSignatures[actorId];
  if (actorSet) {
    for (const sig of actorSet) combined.add(sig);
  }
  if (turnNumber !== undefined && turnNumber !== null) {
    const key = `${actorId}_${turnNumber}`;
    const turnSet = globalRejectedProposalSignatures[key];
    if (turnSet) {
      for (const sig of turnSet) combined.add(sig);
    }
  } else {
    const prefix = `${actorId}_`;
    for (const [k, v] of Object.entries(globalRejectedProposalSignatures)) {
      if (k.startsWith(prefix) && v) {
        for (const sig of v) combined.add(sig);
      }
    }
  }
  return combined;
}

export function recordRejectedProposalSignature(
  actorId: string,
  turnNumberOrSig: number | string | null,
  actionTypeOrSig?: string | null,
  signature?: string | null
): void {
  let turnNumber: number | string | null = null;
  let sig: string = '';

  if (signature !== undefined && signature !== null) {
    turnNumber = turnNumberOrSig;
    sig = String(signature);
  } else if (actionTypeOrSig !== undefined && actionTypeOrSig !== null && typeof turnNumberOrSig === 'number') {
    turnNumber = turnNumberOrSig;
    sig = String(actionTypeOrSig);
  } else {
    sig = String(turnNumberOrSig || '');
  }

  if (turnNumber !== null && turnNumber !== undefined) {
    const turnKey = `${actorId}_${turnNumber}`;
    if (!globalRejectedProposalSignatures[turnKey]) {
      globalRejectedProposalSignatures[turnKey] = new Set<string>();
    }
    globalRejectedProposalSignatures[turnKey].add(sig);
  } else {
    if (!globalRejectedProposalSignatures[actorId]) {
      globalRejectedProposalSignatures[actorId] = new Set<string>();
    }
    globalRejectedProposalSignatures[actorId].add(sig);
  }
}

/**
 * Task 21: Approval Session Invariant Enforcement
 * Asserts structural consistency for AI approval turn sessions before/after key state transitions.
 * Returns true if valid or successfully auto-healed.
 */
export function assertApprovalSessionInvariants(
  session?: ActiveAiTurnSession | null,
  context?: string
): boolean {
  if (!session) return true;

  // Invariant 1: If session is paused for approval, it MUST have a current proposal and request ID.
  if (session.isPausedForApproval) {
    if (!session.currentProposal || !session.currentApprovalRequestId) {
      session.isPausedForApproval = false;
      session.currentProposal = null;
      session.currentApprovalRequestId = undefined;
      return false;
    }
  }

  // Invariant 2: If session is NOT paused for approval, currentProposal and request ID must be clean.
  if (!session.isPausedForApproval) {
    if (session.currentProposal !== null || session.currentApprovalRequestId !== undefined) {
      session.currentProposal = null;
      session.currentApprovalRequestId = undefined;
    }
  }

  // Invariant 3: If session is finished, it MUST NOT be paused for approval.
  if (session.isFinished) {
    if (session.isPausedForApproval || session.currentProposal !== null || session.currentApprovalRequestId !== undefined) {
      session.isPausedForApproval = false;
      session.currentProposal = null;
      session.currentApprovalRequestId = undefined;
    }
  }

  return true;
}

// M4: AI COMMAND CENTER GAME-PHASE VISIBILITY EVALUATOR & DEV TESTS RUNNER

export function sanitizeGuardianAiSettings(src: unknown): GuardianAiSettings {
  const defaults = createDefaultGuardianAiSettings();
  if (!src || typeof src !== 'object' || src === null) return defaults;
  const obj = src as Record<string, unknown>;

  const protectionLevel = (
    typeof obj.protectionLevel === 'string' &&
    ['off', 'critical_only', 'major_mistakes', 'strategic_caution', 'maximum_protection'].includes(obj.protectionLevel)
  ) ? (obj.protectionLevel as GuardianAiProtectionLevel) : defaults.protectionLevel;

  const responseMode = (
    typeof obj.responseMode === 'string' &&
    ['notify_only', 'warn_before_action', 'require_confirmation', 'adaptive'].includes(obj.responseMode)
  ) ? (obj.responseMode as GuardianAiResponseMode) : defaults.responseMode;

  return {
    enabled: typeof obj.enabled === 'boolean' ? obj.enabled : false,
    protectionLevel,
    responseMode,
    evaluators: typeof obj.evaluators === 'object' && obj.evaluators !== null
      ? { ...defaults.evaluators, ...(obj.evaluators as Partial<GuardianEvaluatorToggles>) }
      : defaults.evaluators,
    thresholds: typeof obj.thresholds === 'object' && obj.thresholds !== null
      ? { ...defaults.thresholds, ...(obj.thresholds as Partial<GuardianRiskThresholds>) }
      : defaults.thresholds,
    ignoredCategories: Array.isArray(obj.ignoredCategories)
      ? obj.ignoredCategories.filter((cat): cat is GuardianRiskCategory => typeof cat === 'string' && GUARDIAN_RISK_CATEGORIES.includes(cat as GuardianRiskCategory))
      : defaults.ignoredCategories,
    sessionOverrides: typeof obj.sessionOverrides === 'object' && obj.sessionOverrides !== null
      ? { ...defaults.sessionOverrides, ...(obj.sessionOverrides as Partial<GuardianSessionOverrideControls>) }
      : defaults.sessionOverrides,
    deduplication: typeof obj.deduplication === 'object' && obj.deduplication !== null
      ? { ...defaults.deduplication, ...(obj.deduplication as Partial<GuardianDeduplicationSettings>) }
      : defaults.deduplication,
    recordReplayEvents: typeof obj.recordReplayEvents === 'boolean' ? obj.recordReplayEvents : defaults.recordReplayEvents,
    logToActivityLedger: typeof obj.logToActivityLedger === 'boolean' ? obj.logToActivityLedger : defaults.logToActivityLedger,
    strictDeterminism: typeof obj.strictDeterminism === 'boolean' ? obj.strictDeterminism : defaults.strictDeterminism,
  };
}

export interface GuardianConfirmationToken {
  readonly id: string;
  readonly evaluationId: string;
  readonly actorId: string;
  readonly actionType: string;
  readonly actionPayloadHash?: string;
  readonly createdTurn: number;
  readonly expiresTurn: number;
  readonly consumed: boolean;
  readonly normalizedPayloadHash?: string;
  readonly stateHash?: string;
}

export interface GuardianEvaluationContext {
  readonly gameState: any;
  readonly settings: GuardianAiSettings;
  readonly actorId: string;
  readonly actionType: string;
  readonly actionPayload: Record<string, unknown>;
  readonly source: 'human_direct' | 'co_pilot' | 'human_automation' | 'auto_mode' | 'replay';
  readonly day: number;
  readonly turn: number;
  readonly currentActionTokens: number;
  readonly currentCash: number;
  readonly activeContracts: readonly string[];
  readonly activeExpeditions: readonly string[];
  readonly activePlans: readonly string[];
  readonly isReplay: boolean;
}

export interface GuardianDetectedRisk {
  readonly id: string;
  readonly category: GuardianRiskCategory;
  readonly severity: GuardianRiskSeverity;
  readonly title: string;
  readonly description: string;
  readonly evidence: readonly string[];
  readonly assumptions: readonly string[];
  readonly probability: number;
  readonly estimatedImpact: number;
  readonly confidence: number;
  readonly reversible: boolean;
  readonly immediate: boolean;
  readonly triggeredSettingKeys: readonly string[];
  readonly systemIds: readonly string[];
}

export interface GuardianProjectedConsequence {
  readonly id: string;
  readonly timeframe: 'immediate' | 'next_turn' | 'medium_term' | 'end_game';
  readonly targetMetric: 'cash' | 'action_tokens' | 'reputation' | 'expedition_progress' | 'contract_fulfillment' | 'health' | 'treasury';
  readonly deltaAmount: number;
  readonly percentageChange: number;
  readonly description: string;
  readonly isNegative: boolean;
  readonly certainty: number;
}

export interface GuardianAlternativeAction {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly recommendedAction: {
    readonly type: string;
    readonly payload: Record<string, unknown>;
  };
  readonly riskReductionPercentage: number;
  readonly tradeoffs: readonly string[];
  readonly APDelta: number;
  readonly cashDelta: number;
  readonly requiresPlayerChoice: boolean;
}

export interface GuardianFailureMode {
  readonly failed: boolean;
  readonly errorName?: string;
  readonly errorMessage?: string;
  readonly fallbackBehavior: 'allow_with_warning' | 'allow_silent' | 'block_safety';
  readonly timestamp: number;
  readonly evaluatorId?: string;
  readonly evaluatorName?: string;
}

export interface GuardianEvaluationResult {
  readonly evaluationId: string;
  readonly actorId: string;
  readonly actionType: string;
  readonly allowedToProceed: boolean;
  readonly confirmationRequired: boolean;
  readonly highestSeverity: GuardianRiskSeverity | 'none';
  readonly risks: readonly GuardianDetectedRisk[];
  readonly projectedConsequences: readonly GuardianProjectedConsequence[];
  readonly saferAlternatives: readonly GuardianAlternativeAction[];
  readonly overallConfidence: number;
  readonly summary: string;
  readonly affectedSystems: readonly string[];
  readonly stateHashBefore: string;
  readonly confirmationToken?: GuardianConfirmationToken;
  readonly failureMode?: GuardianFailureMode;
}

export interface GuardianReplayEvent {
  readonly eventId: string;
  readonly timestamp: number;
  readonly day: number;
  readonly turn: number;
  readonly actorId: string;
  readonly actionType: string;
  readonly evaluationId: string;
  readonly detectedRiskCategories: readonly GuardianRiskCategory[];
  readonly highestSeverity: GuardianRiskSeverity | 'none';
  readonly decisionTaken: 'proceeded' | 'cancelled' | 'alternative_selected' | 'overridden';
  readonly confirmationTokenId?: string;
  readonly stateHashBefore: string;
  readonly stateHashAfter: string;
}

export interface GuardianActiveSessionOverride {
  readonly id: string;
  readonly riskCategory: GuardianRiskCategory | 'all';
  readonly actionType: string;
  readonly scope: 'once' | 'turn' | 'match';
  readonly createdTurn?: number;
  readonly expiresTurn?: number;
  readonly reason?: string;
  readonly timestamp?: number;
}

export interface GuardianWarningDeduplicationRecord {
  readonly riskKey: string;
  readonly turn: number;
  readonly timestamp: number;
}

export interface GuardianFalsePositiveFeedback {
  readonly feedbackId: string;
  readonly category: GuardianRiskCategory;
  readonly actionType: string;
  readonly count: number;
  readonly lastFeedbackTimestamp: number;
}

export function addGuardianSessionOverride(
  state: Record<string, unknown>,
  override: GuardianActiveSessionOverride
): Record<string, unknown> {
  const existing = Array.isArray(state.activeSessionOverrides)
    ? (state.activeSessionOverrides as readonly GuardianActiveSessionOverride[])
    : [];
  const currentTurn = typeof state.turn === 'number' ? state.turn : 1;
  const processedOverride: GuardianActiveSessionOverride = {
    ...override,
    expiresTurn: override.scope === 'turn' && override.expiresTurn === undefined
      ? currentTurn
      : override.expiresTurn,
  };
  return {
    ...state,
    activeSessionOverrides: [...existing, processedOverride],
  };
}

export function isGuardianRiskOverridden(
  category: GuardianRiskCategory,
  actionType: string,
  state: Record<string, unknown> | undefined | null,
  turn: number
): boolean {
  if (!state || !Array.isArray(state.activeSessionOverrides)) return false;
  const overrides = state.activeSessionOverrides as GuardianActiveSessionOverride[];
  const matchIdx = overrides.findIndex((ov) => {
    const catMatch = ov.riskCategory === category || (ov.riskCategory as string) === 'all';
    const actionMatch = ov.actionType === actionType || ov.actionType === '*';
    if (!catMatch || !actionMatch) return false;
    const expTurn = ov.expiresTurn ?? (typeof state.turn === 'number' ? (state.turn as number) : turn);
    if (ov.scope === 'turn' && turn > expTurn) return false;
    return true;
  });

  if (matchIdx < 0) return false;

  const matched = overrides[matchIdx];
  if (matched.scope === 'once') {
    overrides.splice(matchIdx, 1);
  }

  return true;
}

// AI COMMAND CENTER TYPES, INTERFACES, FACTORIES & SANITIZERS (Milestone 1)

export type CommandCenterTab = 
  | 'overview' 
  | 'next_move' 
  | 'priorities' 
  | 'risks' 
  | 'opportunities' 
  | 'team' 
  | 'opponents' 
  | 'ai_activity' 
  | 'explain' 
  | 'history' 
  | 'settings';

export type CommandCenterViewMode = 'simple' | 'detailed' | 'developer';

export interface CommandCenterSettings {
  enabled: boolean;
  hideWidgetOnStartScreen?: boolean;
  showInPlayerStatusHeader?: boolean;
  showCompactFloatingWidget?: boolean;
  allowDragging?: boolean;
  rememberPosition?: boolean;
  preferredPosition?: { x: number; y: number };
  allowMinimization?: boolean;
  rememberMinimizedState?: boolean;
  hideFloatingWidgetWhileModalIsOpen?: boolean;
  defaultTab?: string;
  defaultModalSize?: string;
  dockMode?: string;
  defaultViewMode: CommandCenterViewMode;
  autoRefreshIntervalMs: number;
  alertThresholds: Record<string, number>;
  showOnTurnStart: boolean;
  compactWidgetDefault: boolean;
}

export interface CommandCenterRecommendation {
  id: string;
  title: string;
  category: string;
  description: string;
  expectedImpact: string;
  confidence: number;
  priority: number;
  actionType?: string;
  actionPayload?: Record<string, any>;
  reasoning?: string;
  counterfactualDelta?: number;
}

export interface CommandCenterPriority {
  id: string;
  title: string;
  category?: string;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  weight?: number;
  description: string;
  suggestedAction?: string;
}

export interface CommandCenterRisk {
  id: string;
  title: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: string;
  description: string;
  mitigation?: string;
  turnDetected?: number;
}

export interface CommandCenterOpportunity {
  id: string;
  title: string;
  category: string;
  potentialValue: string;
  description: string;
  expirationTurn?: number;
  suggestedAction?: string;
}

export interface CommandCenterTeamMemberSummary {
  id: string;
  name: string;
  netWorth: number;
  role: string;
  state?: string;
  status?: string;
}

export interface CommandCenterTeamSummary {
  teamId: string;
  teamName?: string;
  memberCount: number;
  totalNetWorth: number;
  totalCash?: number;
  totalLiquidityReserve?: number;
  controlledRegionsCount?: number;
  directiveStatus?: string;
  teamAlignmentScore: number;
  members: CommandCenterTeamMemberSummary[];
  activeCommitments?: string[];
}

export interface CommandCenterOpponentSummary {
  actorId: string;
  name: string;
  threatLevel: 'low' | 'moderate' | 'high' | 'extreme';
  perceivedThreatLevel?: 'low' | 'moderate' | 'high' | 'extreme';
  netWorth?: number;
  controlledRegionsCount?: number;
  predictedWinTurn?: number;
  currentStrategy: string;
  aiStrategy?: string;
  counterStrategyAdvice?: string;
}

export interface CommandCenterExplanationFactor {
  factor: string;
  weight: number;
}

export interface CommandCenterExplanation {
  id: string;
  title: string;
  summary: string;
  detailedRationale: string;
  contributingFactors: CommandCenterExplanationFactor[];
  targetRecommendationId?: string;
  counterfactualAlternatives?: string[];
  gameRuleContext?: string;
}

export interface CommandCenterBlocker {
  id: string;
  title: string;
  reason: string;
  blockerType: 'resource' | 'ap' | 'permission' | 'cooldown' | 'governance' | 'dependency';
  resolutionHint?: string;
  resolutionPath?: string;
}

export interface CommandCenterSystemActivity {
  id: string;
  timestamp: number;
  turn: number;
  day: number;
  actorId: string;
  activityType: string;
  actionType?: string;
  description: string;
  metadata?: Record<string, any>;
}

export interface CommandCenterTelemetry {
  lastEvaluatedTimestamp: number;
  evaluationDurationMs: number;
  turnNumber: number;
  dayNumber: number;
  actorId: string;
  competitivePositionScore: number;
  winProbabilityEstimate: number;
  activeAlertsCount: number;
  metricSnapshots: Record<string, number>;
  cacheHitRate?: number;
}

export interface CommandCenterState {
  activeTab: CommandCenterTab;
  viewMode: CommandCenterViewMode;
  recommendations: CommandCenterRecommendation[];
  priorities: CommandCenterPriority[];
  risks: CommandCenterRisk[];
  opportunities: CommandCenterOpportunity[];
  teamSummary?: CommandCenterTeamSummary;
  opponents: CommandCenterOpponentSummary[];
  explanations: CommandCenterExplanation[];
  blockers: CommandCenterBlocker[];
  activities: CommandCenterSystemActivity[];
  telemetry?: CommandCenterTelemetry;
  lastEvaluatedTurn: number;
  isEvaluating: boolean;
}

export type CommandCenterSnapshot = CommandCenterState;


export function createDefaultCommandCenterState(): CommandCenterState { return ({
  activeTab: 'overview',
  viewMode: 'simple',
  recommendations: [],
  priorities: [],
  risks: [],
  opportunities: [],
  teamSummary: undefined,
  opponents: [],
  explanations: [],
  blockers: [],
  activities: [],
  telemetry: undefined,
  lastEvaluatedTurn: 0,
  isEvaluating: false,
}); }

export function sanitizeCommandCenterSettings(src: unknown): CommandCenterSettings {
  const defaults = createDefaultCommandCenterSettings();
  if (!src || typeof src !== 'object' || src === null) return defaults;
  const obj = src as Record<string, unknown>;

  const defaultViewMode = (
    typeof obj.defaultViewMode === 'string' &&
    ['simple', 'detailed', 'developer'].includes(obj.defaultViewMode)
  ) ? (obj.defaultViewMode as CommandCenterViewMode) : defaults.defaultViewMode;

  const rawThresholds = (typeof obj.alertThresholds === 'object' && obj.alertThresholds !== null)
    ? (obj.alertThresholds as Record<string, unknown>)
    : {};

  const sanitizeNonNegativeNumber = (val: unknown, fallback: number): number => {
    return (typeof val === 'number' && Number.isFinite(val) && val >= 0) ? val : fallback;
  };

  const alertThresholds: Record<string, number> = {
    ...defaults.alertThresholds,
    minLiquidityReserve: sanitizeNonNegativeNumber(rawThresholds.minLiquidityReserve, defaults.alertThresholds.minLiquidityReserve),
    maxDebtRatio: sanitizeNonNegativeNumber(rawThresholds.maxDebtRatio, defaults.alertThresholds.maxDebtRatio),
    highRiskThreshold: sanitizeNonNegativeNumber(rawThresholds.highRiskThreshold, defaults.alertThresholds.highRiskThreshold),
  };

  for (const [key, val] of Object.entries(rawThresholds)) {
    if (!(key in alertThresholds)) {
      if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
        alertThresholds[key] = val;
      }
    }
  }

  const autoRefreshIntervalMs = (typeof obj.autoRefreshIntervalMs === 'number' && Number.isFinite(obj.autoRefreshIntervalMs) && obj.autoRefreshIntervalMs > 0)
    ? obj.autoRefreshIntervalMs
    : defaults.autoRefreshIntervalMs;

  const maxTelemetryLogEntries = (typeof obj.maxTelemetryLogEntries === 'number' && Number.isFinite(obj.maxTelemetryLogEntries) && obj.maxTelemetryLogEntries >= 0)
    ? obj.maxTelemetryLogEntries
    : undefined;

  const preferredPosition = (
    typeof obj.preferredPosition === 'object' &&
    obj.preferredPosition !== null &&
    typeof (obj.preferredPosition as Record<string, unknown>).x === 'number' &&
    Number.isFinite((obj.preferredPosition as Record<string, unknown>).x) &&
    typeof (obj.preferredPosition as Record<string, unknown>).y === 'number' &&
    Number.isFinite((obj.preferredPosition as Record<string, unknown>).y)
  ) ? {
    x: (obj.preferredPosition as Record<string, unknown>).x as number,
    y: (obj.preferredPosition as Record<string, unknown>).y as number
  } : undefined;

  return {
    ...defaults,
    enabled: typeof obj.enabled === 'boolean' ? obj.enabled : defaults.enabled,
    hideWidgetOnStartScreen: typeof obj.hideWidgetOnStartScreen === 'boolean' ? obj.hideWidgetOnStartScreen : defaults.hideWidgetOnStartScreen,
    showInPlayerStatusHeader: typeof obj.showInPlayerStatusHeader === 'boolean' ? obj.showInPlayerStatusHeader : defaults.showInPlayerStatusHeader,
    showCompactFloatingWidget: typeof obj.showCompactFloatingWidget === 'boolean' ? obj.showCompactFloatingWidget : defaults.showCompactFloatingWidget,
    allowDragging: typeof obj.allowDragging === 'boolean' ? obj.allowDragging : defaults.allowDragging,
    rememberPosition: typeof obj.rememberPosition === 'boolean' ? obj.rememberPosition : defaults.rememberPosition,
    allowMinimization: typeof obj.allowMinimization === 'boolean' ? obj.allowMinimization : defaults.allowMinimization,
    rememberMinimizedState: typeof obj.rememberMinimizedState === 'boolean' ? obj.rememberMinimizedState : defaults.rememberMinimizedState,
    hideFloatingWidgetWhileModalIsOpen: typeof obj.hideFloatingWidgetWhileModalIsOpen === 'boolean' ? obj.hideFloatingWidgetWhileModalIsOpen : defaults.hideFloatingWidgetWhileModalIsOpen,
    defaultViewMode,
    autoRefreshIntervalMs,
    alertThresholds,
    showOnTurnStart: typeof obj.showOnTurnStart === 'boolean' ? obj.showOnTurnStart : defaults.showOnTurnStart,
    compactWidgetDefault: typeof obj.compactWidgetDefault === 'boolean' ? obj.compactWidgetDefault : defaults.compactWidgetDefault,
    ...(preferredPosition !== undefined ? { preferredPosition } : {}),
    ...(maxTelemetryLogEntries !== undefined ? { maxTelemetryLogEntries } : {}),
  } as CommandCenterSettings;
}

export function sanitizeAiCommandCenterTelemetry(input: unknown): CommandCenterTelemetry {
  const defaults: CommandCenterTelemetry = {
    lastEvaluatedTimestamp: 0,
    evaluationDurationMs: 0,
    turnNumber: 0,
    dayNumber: 0,
    actorId: 'player',
    competitivePositionScore: 0,
    winProbabilityEstimate: 0,
    activeAlertsCount: 0,
    metricSnapshots: {},
    cacheHitRate: 0,
  };

  if (!input || typeof input !== 'object' || input === null) {
    return defaults;
  }

  const obj = input as Record<string, unknown>;

  const sanitizeNumber = (val: unknown, fallback: number): number => {
    if (typeof val === 'number' && Number.isFinite(val) && !Number.isNaN(val)) {
      return val;
    }
    return fallback;
  };

  const sanitizeString = (val: unknown, fallback: string): string => {
    if (typeof val === 'string' && val.trim() !== '') {
      return val;
    }
    return fallback;
  };

  const sanitizeMetricSnapshots = (val: unknown): Record<string, number> => {
    if (!val || typeof val !== 'object' || val === null) return {};
    const res: Record<string, number> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (typeof v === 'number' && Number.isFinite(v) && !Number.isNaN(v)) {
        res[k] = v;
      } else {
        res[k] = 0;
      }
    }
    return res;
  };

  return {
    lastEvaluatedTimestamp: Math.max(0, sanitizeNumber(obj.lastEvaluatedTimestamp, 0)),
    evaluationDurationMs: Math.max(0, sanitizeNumber(obj.evaluationDurationMs, 0)),
    turnNumber: Math.max(0, sanitizeNumber(obj.turnNumber, 0)),
    dayNumber: Math.max(0, sanitizeNumber(obj.dayNumber, 0)),
    actorId: sanitizeString(obj.actorId, 'player'),
    competitivePositionScore: Math.max(0, Math.min(100, sanitizeNumber(obj.competitivePositionScore, 0))),
    winProbabilityEstimate: Math.max(0, Math.min(1, sanitizeNumber(obj.winProbabilityEstimate, 0))),
    activeAlertsCount: Math.max(0, sanitizeNumber(obj.activeAlertsCount, 0)),
    metricSnapshots: sanitizeMetricSnapshots(obj.metricSnapshots),
    cacheHitRate: Math.max(0, Math.min(1, sanitizeNumber(obj.cacheHitRate, 0))),
  };
}

export function sanitizeCommandCenterState(src: unknown): CommandCenterState {
  const defaults = createDefaultCommandCenterState();
  if (!src || typeof src !== 'object' || src === null) return defaults;
  const obj = src as Record<string, unknown>;

  const activeTab = (
    typeof obj.activeTab === 'string' &&
    ['overview', 'next_move', 'priorities', 'risks', 'opportunities', 'team', 'opponents', 'ai_activity', 'explain', 'history', 'settings'].includes(obj.activeTab)
  ) ? (obj.activeTab as CommandCenterTab) : defaults.activeTab;

  const viewMode = (
    typeof obj.viewMode === 'string' &&
    ['simple', 'detailed', 'developer'].includes(obj.viewMode)
  ) ? (obj.viewMode as CommandCenterViewMode) : defaults.viewMode;

  const rawRecs = Array.isArray(obj.recommendations) ? obj.recommendations : [];
  const sanitizedRecs: CommandCenterRecommendation[] = rawRecs.map((rec: any, idx: number) => {
    if (!rec || typeof rec !== 'object') return { ...DEFAULT_SAFE_PLACEHOLDER_RECOMMENDATION, id: `rec_fallback_${idx}` };
    const conf = typeof rec.confidence === 'number' && Number.isFinite(rec.confidence) && !Number.isNaN(rec.confidence)
      ? Math.max(0, Math.min(1, rec.confidence))
      : 0;
    const prio = typeof rec.priority === 'number' && Number.isFinite(rec.priority) && !Number.isNaN(rec.priority)
      ? rec.priority
      : 1;
    const delta = typeof rec.counterfactualDelta === 'number' && Number.isFinite(rec.counterfactualDelta) && !Number.isNaN(rec.counterfactualDelta)
      ? rec.counterfactualDelta
      : 0;

    return {
      id: typeof rec.id === 'string' && rec.id.trim() ? rec.id : `rec_sanitized_${idx}`,
      title: typeof rec.title === 'string' && rec.title.trim() ? rec.title : DEFAULT_SAFE_PLACEHOLDER_RECOMMENDATION.title,
      category: typeof rec.category === 'string' && rec.category.trim() ? rec.category : DEFAULT_SAFE_PLACEHOLDER_RECOMMENDATION.category,
      description: typeof rec.description === 'string' && rec.description.trim() ? rec.description : DEFAULT_SAFE_PLACEHOLDER_RECOMMENDATION.description,
      expectedImpact: typeof rec.expectedImpact === 'string' && rec.expectedImpact.trim() ? rec.expectedImpact : DEFAULT_SAFE_PLACEHOLDER_RECOMMENDATION.expectedImpact,
      confidence: conf,
      priority: prio,
      counterfactualDelta: delta,
      suggestedAction: rec.suggestedAction
    };
  });

  const finalRecommendations = sanitizedRecs.length > 0 ? sanitizedRecs : [DEFAULT_SAFE_PLACEHOLDER_RECOMMENDATION];

  const rawRisks = Array.isArray(obj.risks) ? obj.risks : [];
  const sanitizedRisks: CommandCenterRisk[] = rawRisks.map((risk: any, idx: number) => {
    if (!risk || typeof risk !== 'object') {
      return {
        id: `risk_fallback_${idx}`,
        title: 'Operational Caution',
        category: 'economy',
        severity: 'low',
        severityScore: 10,
        probability: 0.1,
        description: 'Standard operational risk monitoring active.',
        mitigationSuggestion: 'Maintain liquid capital reserve.'
      };
    }
    const sevScore = typeof risk.severityScore === 'number' && Number.isFinite(risk.severityScore) && !Number.isNaN(risk.severityScore)
      ? Math.max(0, Math.min(100, risk.severityScore))
      : 0;
    const prob = typeof risk.probability === 'number' && Number.isFinite(risk.probability) && !Number.isNaN(risk.probability)
      ? Math.max(0, Math.min(1, risk.probability))
      : 0;

    return {
      id: typeof risk.id === 'string' && risk.id.trim() ? risk.id : `risk_sanitized_${idx}`,
      title: typeof risk.title === 'string' && risk.title.trim() ? risk.title : 'Operational Caution',
      category: typeof risk.category === 'string' && risk.category.trim() ? risk.category : 'economy',
      severity: ['low', 'medium', 'high', 'critical'].includes(risk.severity) ? risk.severity : 'low',
      severityScore: sevScore,
      probability: prob,
      description: typeof risk.description === 'string' && risk.description.trim() ? risk.description : 'Standard operational risk monitoring active.',
      mitigationSuggestion: typeof risk.mitigationSuggestion === 'string' ? risk.mitigationSuggestion : 'Maintain liquid capital reserve.'
    };
  });

  const telemetry = obj.telemetry !== undefined ? sanitizeAiCommandCenterTelemetry(obj.telemetry) : undefined;

  return {
    activeTab,
    viewMode,
    recommendations: finalRecommendations,
    priorities: Array.isArray(obj.priorities) ? obj.priorities : defaults.priorities,
    risks: sanitizedRisks,
    opportunities: Array.isArray(obj.opportunities) ? obj.opportunities : defaults.opportunities,
    teamSummary: typeof obj.teamSummary === 'object' && obj.teamSummary !== null ? obj.teamSummary as CommandCenterTeamSummary : undefined,
    opponents: Array.isArray(obj.opponents) ? obj.opponents : defaults.opponents,
    explanations: Array.isArray(obj.explanations) ? obj.explanations : defaults.explanations,
    blockers: Array.isArray(obj.blockers) ? obj.blockers : defaults.blockers,
    activities: Array.isArray(obj.activities) ? obj.activities : defaults.activities,
    telemetry,
    lastEvaluatedTurn: (
    typeof obj.lastEvaluatedTurn === 'number' &&
    Number.isFinite(obj.lastEvaluatedTurn) &&
    obj.lastEvaluatedTurn >= 0
  ) ? obj.lastEvaluatedTurn : defaults.lastEvaluatedTurn,
    isEvaluating: typeof obj.isEvaluating === 'boolean' ? obj.isEvaluating : false,
  };
}

// =========================================
// STRATEGY PLANNER DATA STRUCTURES, GOAL PARSER & TYPE SYSTEM (MILESTONE 1)
// =========================================

export type StrategyPlanningStyle =
  | 'balanced'
  | 'safest'
  | 'fastest'
  | 'highest_profit'
  | 'lowest_cost'
  | 'no_loans'
  | 'resource_conservative'
  | 'aggressive_comeback'
  | 'team_focused'
  | 'long_term'
  | 'custom';

export type StrategyObjectiveType =
  | 'net_worth_target'
  | 'cash_reserve'
  | 'clear_all_debt'
  | 'acquire_infrastructure'
  | 'complete_contract'
  | 'win_regional_dominance'
  | 'win_expedition'
  | 'max_position_score'
  | 'relic_collection'
  | 'sabotage_rival'
  | 'team_cooperation'
  | 'defensive_fortification'
  | 'market_monopoly'
  | 'equipment_mastery'
  | 'economic_recovery'
  | 'public_stability'
  | 'crisis_resolution'
  | 'low_risk_accumulation'
  | 'rapid_expansion'
  | 'treasury_contribution'
  | 'contract_spree'
  | 'campaign_milestone'
  | 'governance_control'
  | 'trade_route_dominance'
  | 'custom_goal';

export interface StrategyObjective {
  id: string;
  type: StrategyObjectiveType;
  title: string;
  description?: string;
  targetValue?: number;
  currentValue?: number;
  targetTurn?: number;
  targetRegion?: string;
  targetContractId?: string;
  targetRivalId?: string;
  priority: number;
  isCompleted: boolean;
  metadata?: Record<string, any>;
}

export type StrategyConstraintType =
  | 'no_new_loans'
  | 'max_turns'
  | 'min_cash_reserve'
  | 'max_risk_level'
  | 'forbidden_actions'
  | 'required_locations'
  | 'budget_cap'
  | 'team_consensus_required'
  | 'preserve_equipment'
  | 'no_sabotage';

export interface StrategyConstraint {
  id: string;
  type: StrategyConstraintType;
  description: string;
  numericValue?: number;
  stringValue?: string;
  stringArrayValue?: string[];
  isHardConstraint: boolean;
}

export type StrategyPreferenceType =
  | 'prefer_local_deals'
  | 'prefer_high_yield_contracts'
  | 'avoid_debt'
  | 'minimize_travel'
  | 'prioritize_relics'
  | 'prefer_team_coop'
  | 'focus_single_region'
  | 'custom_preference';

export interface StrategyPreference {
  id: string;
  type: StrategyPreferenceType;
  description: string;
  weight: number;
}

export interface ParsedStrategyObjective {
  rawInput: string;
  objective: StrategyObjective;
  detectedStyle?: StrategyPlanningStyle;
  suggestedStyle?: StrategyPlanningStyle;
  extractedConstraints: StrategyConstraint[];
  extractedPreferences: StrategyPreference[];
  confidenceScore: number;
  parseNotes: string[];
}

export interface StrategyPlannerSettings {
  _fromSanitize?: boolean;
  plannerEnabled: boolean;
  autoReplanOnDeviation: boolean;
  maxPlanningHorizons: number;
  maxCandidatePlans: number;
  defaultStyle: StrategyPlanningStyle;
  defaultObjectiveType: StrategyObjectiveType;
  allowLoansInPlans: boolean;
  maxRiskThreshold: number;
  minCashReserveTarget: number;
  evaluationWeightProfit: number;
  evaluationWeightRisk: number;
  evaluationWeightSpeed: number;
  evaluationWeightCooperation: number;
  autoExecuteNextAction: boolean;
  requireApprovalForDeviations: boolean;
}

export interface StrategyPlanRequirements {
  minCashNeeded: number;
  requiredAssets?: string[];
  requiredLocations?: string[];
  requiredAP?: number;
  prerequisiteActionIds?: string[];
}

export interface StrategyPlanDependency {
  id: string;
  dependentActionId: string;
  dependsOnActionId: string;
  dependencyType: 'strict_sequence' | 'resource_available' | 'location_reached' | 'condition_met';
  isSatisfied: boolean;
}

export interface StrategyPlanBackup {
  id: string;
  triggerCondition: string;
  fallbackActionId?: string;
  fallbackPlanId?: string;
  description: string;
}

export interface StrategyPlanCondition {
  id: string;
  parameter: string;
  operator: 'equals' | 'greater_than' | 'less_than' | 'contains' | 'not_equals';
  targetValue: any;
  isMet: boolean;
}

export interface StrategyPlanBranch {
  id: string;
  branchName: string;
  condition: StrategyPlanCondition;
  actions: StrategyPlanAction[];
  isAlternative: boolean;
}

export interface StrategyPlanAction {
  id: string;
  turnNumber: number;
  stepIndex: number;
  actionType: string;
  targetLocation?: string;
  payload?: Record<string, any>;
  estimatedCost: number;
  estimatedRevenue: number;
  estimatedAPCost: number;
  riskLevel: number;
  status: 'pending' | 'in_progress' | 'completed' | 'skipped' | 'failed';
  requirements?: StrategyPlanRequirements;
  dependencies?: StrategyPlanDependency[];
  backupPlan?: StrategyPlanBackup;
  notes?: string;
}

export interface StrategyPlanTurn {
  turnNumber: number;
  actions: StrategyPlanAction[];
  expectedCashStart?: number;
  expectedCashEnd?: number;
  expectedNetWorthEnd?: number;
  expectedRiskLevel?: number;
  turnSummary?: string;
}

export interface StrategyPlanScore {
  totalScore: number;
  overallScore?: number;
  feasibilityScore?: number;
  profitabilityScore: number;
  riskScore: number;
  speedScore: number;
  resourceEfficiencyScore: number;
  teamCooperationScore: number;
  constraintComplianceScore: number;
  breakdown: Record<string, number>;
}

export interface StrategyPlan {
  id: string;
  objectiveId?: string;
  totalEstimatedCost?: number;
  totalEstimatedRevenue?: number;
  totalAPCost?: number;
  overallRiskScore?: number;
  title: string;
  objective: StrategyObjective;
  style: StrategyPlanningStyle;
  constraints: StrategyConstraint[];
  preferences?: StrategyPreference[];
  turns: StrategyPlanTurn[];
  totalExpectedTurns?: number;
  estimatedCost?: number;
  estimatedRevenue?: number;
  estimatedAPCost?: number;
  overallRisk?: number;
  totalEstimatedProfit?: number;
  totalAPRequired?: number;
  score: StrategyPlanScore;
  branches?: StrategyPlanBranch[];
  createdAtTurn: number;
  status: 'draft' | 'active' | 'completed' | 'abandoned' | 'failed' | 'replanning';
  version: number;
  tags?: string[];
  teamAssignments?: any[];
}

export interface StrategyPlanCandidateSet {
  id: string;
  objectiveId: string;
  generatedAtTurn: number;
  plans: StrategyPlan[];
  selectedPlanId?: string;
  evaluationSummary: string;
}

export interface StrategyPlanProgress {
  planId: string;
  currentTurnNumber: number;
  currentActionIndex: number;
  completedActionIds: string[];
  failedActionIds: string[];
  actualCashAchieved: number;
  actualNetWorthAchieved: number;
  completionPercentage: number;
  isOnTrack: boolean;
  lastEvaluatedTurn: number;
}

export type StrategyPlanDeviationType =
  | 'compatible'
  | 'neutral'
  | 'delaying'
  | 'conflicting'
  | 'plan_breaking';

export interface StrategyReplanProposal {
  id: string;
  originalPlanId: string;
  reason: string;
  deviationType: StrategyPlanDeviationType;
  suggestedPlan: StrategyPlan;
  detectedAtTurn: number;
  impactAnalysis: string;
  requiresUserConfirmation: boolean;
  status: 'pending' | 'accepted' | 'rejected' | 'auto_applied';
  costBenefitBreakdown?: {
    costDelta: number;
    profitDelta: number;
    turnDelta: number;
    riskDelta: number;
  };
  rationaleExplanation?: string;
}

export interface StrategyTeamAssignment {
  id: string;
  planId: string;
  teamId: string;
  actorId: string;
  assignedActionIds: string[];
  role: 'lead' | 'support' | 'defender' | 'trader';
  status: 'assigned' | 'in_progress' | 'completed' | 'failed';
}

export interface StrategyPlanRevision {
  id: string;
  planId: string;
  revisionNumber: number;
  timestamp: number;
  changedBy: string;
  changeSummary: string;
  previousPlanSnapshot: StrategyPlan;
}

export interface StrategyPlanBlocker {
  id: string;
  planId: string;
  actionId: string;
  reason: string;
  blockerType: 'insufficient_funds' | 'location_locked' | 'rival_intervention' | 'missing_prerequisite' | 'hazard_active' | 'other';
  severity: 'minor' | 'major' | 'critical';
  resolved: boolean;
}

export interface StrategyPlanOutcome {
  planId: string;
  objectiveId: string;
  finalStatus: 'completed' | 'abandoned' | 'failed';
  turnsTaken: number;
  expectedTurns: number;
  finalNetWorthDelta: number;
  finalCashDelta: number;
  accuracyScore: number;
  lessonsLearned: string[];
}

export interface StrategyPlannerReplayEvent {
  id: string;
  timestamp: number;
  matchId?: string;
  turn: number;
  eventType: 'plan_created' | 'plan_activated' | 'action_executed' | 'deviation_detected' | 'replan_proposed' | 'replan_accepted' | 'plan_completed' | 'plan_failed';
  planId?: string;
  details: Record<string, any>;
}

export interface StrategyPlannerState {
  _fromSanitize?: boolean;
  activePlan?: StrategyPlan | null;
  candidateSets: StrategyPlanCandidateSet[];
  activeObjective?: StrategyObjective | null;
  parsedObjectiveHistory: ParsedStrategyObjective[];
  planHistory: StrategyPlan[];
  pendingReplanProposal?: StrategyReplanProposal | null;
  currentProgress?: StrategyPlanProgress | null;
  activeBlockers: StrategyPlanBlocker[];
  teamAssignments: StrategyTeamAssignment[];
  revisions: StrategyPlanRevision[];
  outcomes: StrategyPlanOutcome[];
  replayEvents: StrategyPlannerReplayEvent[];
  teamProposals?: StrategyTeamProposal[];
}

// Default Factories


export function normalizeAutoModeIntensity(input: unknown): AutoModeIntensity {
  const str = String(input || '');
  if (str === 'subtle' || str === 'gentle') return 'gentle';
  if (str === 'standard' || str === 'balanced') return 'balanced';
  if (str === 'aggressive' || str === 'responsive') return 'responsive';
  if (str === 'dynamic' || str === 'director') return 'director';
  return 'balanced';
}

export function canonicalizeAutoBalanceState(state: AutoModePerformanceState | string | undefined): AutoModePerformanceState {
  if (state === 'struggling' || state === 'critical' || state === 'distressed') return 'critical_behind';
  if (state === 'vulnerable' || state === 'recovery') return 'far_behind';
  if (state === 'strong') return 'slightly_ahead';
  if (
    state === 'critical_behind' ||
    state === 'far_behind' ||
    state === 'slightly_behind' ||
    state === 'balanced' ||
    state === 'slightly_ahead' ||
    state === 'far_ahead' ||
    state === 'dominant'
  ) {
    return state;
  }
  return 'balanced';
}

export function detectActiveAutoModePreset(settings: AutoModeGlobalSettings): AutoModePresetId {
  if (!settings) return 'custom';

  const activePerm = (settings.permissionMode || settings.permission) as string;
  if (activePerm === 'locked' || activePerm === 'disabled') return 'off';

  for (const [presetId, preset] of Object.entries(AUTO_MODE_PRESETS)) {
    if (presetId === 'off' || presetId === 'custom') continue;
    const isIntensityMatch = settings.intensity === preset.intensity;
    const isPermMatch = !activePerm || activePerm === preset.permissionMode;

    let isLimitsMatch = true;
    if (settings.numericalLimits && preset.numericalLimits) {
      if (settings.numericalLimits.maxStatModifierPct !== undefined &&
          preset.numericalLimits.maxStatModifierPct !== undefined &&
          settings.numericalLimits.maxStatModifierPct !== preset.numericalLimits.maxStatModifierPct) {
        isLimitsMatch = false;
      }
      if (settings.numericalLimits.maxResourceMultiplier !== undefined &&
          preset.numericalLimits.maxResourceMultiplier !== undefined &&
          settings.numericalLimits.maxResourceMultiplier !== preset.numericalLimits.maxResourceMultiplier) {
        isLimitsMatch = false;
      }
    }

    if (isIntensityMatch && isPermMatch && isLimitsMatch) {
      return presetId as AutoModePresetId;
    }
  }

  if ((settings.enabled as boolean) === false && (settings.autoModeEnabled as boolean) === false && !settings._fromSanitize) {
    if ((settings.intensity === 'standard' || settings.intensity === 'balanced') && (activePerm === 'recommend_only' || activePerm === 'recommend' || !activePerm)) {
      return 'off';
    }
  }

  return 'custom';
}

export function sanitizeAutoModeGlobalSettings(input: unknown): AutoModeGlobalSettings {
  const defaults = createDefaultAutoModeGlobalSettings();
  if (!input || typeof input !== 'object') {
    defaults._fromSanitize = true;
    return defaults;
  }
  const src = input as Record<string, unknown>;

  const validIntensities: AutoModeIntensity[] = ['gentle', 'balanced', 'responsive', 'director', 'subtle', 'standard', 'aggressive', 'dynamic'];
  const validPermissions: AutoModePermission[] = ['locked', 'observe', 'recommend', 'assist_only', 'challenge_only', 'full_adaptive', 'disabled', 'recommend_only', 'auto_apply_non_intrusive', 'full_auto'];
  const validTransparencies: AutoModeTransparency[] = ['minimal', 'standard', 'detailed', 'developer', 'silent', 'ledger_only', 'toast_notifications', 'modal_approvals', 'full_diagnostics'];

  const categoryTogglesSrc = (src['categoryToggles'] && typeof src['categoryToggles'] === 'object')
    ? (src['categoryToggles'] as Record<string, unknown>)
    : {};
  const categoryToggles: AutoModeCategoryToggles = {
    economic: typeof categoryTogglesSrc['economic'] === 'boolean' ? (categoryTogglesSrc['economic'] as boolean) : true,
    progression: typeof categoryTogglesSrc['progression'] === 'boolean' ? (categoryTogglesSrc['progression'] as boolean) : true,
    regional: typeof categoryTogglesSrc['regional'] === 'boolean' ? (categoryTogglesSrc['regional'] as boolean) : true,
    infrastructure: typeof categoryTogglesSrc['infrastructure'] === 'boolean' ? (categoryTogglesSrc['infrastructure'] as boolean) : true,
    expedition: typeof categoryTogglesSrc['expedition'] === 'boolean' ? (categoryTogglesSrc['expedition'] as boolean) : true,
    equipment: typeof categoryTogglesSrc['equipment'] === 'boolean' ? (categoryTogglesSrc['equipment'] as boolean) : true,
    risk_management: typeof categoryTogglesSrc['risk_management'] === 'boolean' ? (categoryTogglesSrc['risk_management'] as boolean) : true
  };
  // V9.9 (SECTION 20AT): the list above knows 7 of the 15 category switches; the other 8 were dropped on every load, so a
  // category the player had switched off came back on. Switches the source carries beyond the list are kept.
  keepUnlistedEntries(categoryToggles, categoryTogglesSrc, 'boolean');

  const rawIntensity = typeof src['intensity'] === 'string' && (validIntensities as string[]).includes(src['intensity'] as string)
    ? (src['intensity'] as AutoModeIntensity)
    : defaults.intensity;
  const intensity = normalizeAutoModeIntensity(rawIntensity);
  const rawPermission = typeof src['permissionMode'] === 'string' && (validPermissions as string[]).includes(src['permissionMode'] as string)
    ? (src['permissionMode'] as AutoModePermission)
    : (typeof src['permission'] === 'string' && (validPermissions as string[]).includes(src['permission'] as string)
      ? (src['permission'] as AutoModePermission)
      : defaults.permissionMode);
  const permission = normalizePermissionMode(rawPermission);

  const enabled = typeof src['enabled'] === 'boolean' ? src['enabled'] : (typeof src['autoModeEnabled'] === 'boolean' ? src['autoModeEnabled'] : false);

  const numLimitsSrc = (src['numericalLimits'] && typeof src['numericalLimits'] === 'object')
    ? (src['numericalLimits'] as Record<string, unknown>)
    : {};

  const numericalLimits: AutoModeNumericalLimits = {
    maxChallengeSuccessBonus: typeof numLimitsSrc['maxChallengeSuccessBonus'] === 'number' ? (numLimitsSrc['maxChallengeSuccessBonus'] as number) : defaults.numericalLimits.maxChallengeSuccessBonus,
    maxTravelDiscount: typeof numLimitsSrc['maxTravelDiscount'] === 'number' ? (numLimitsSrc['maxTravelDiscount'] as number) : defaults.numericalLimits.maxTravelDiscount,
    maxResourceYieldBonus: typeof numLimitsSrc['maxResourceYieldBonus'] === 'number' ? (numLimitsSrc['maxResourceYieldBonus'] as number) : defaults.numericalLimits.maxResourceYieldBonus,
    maxContractRewardBonus: typeof numLimitsSrc['maxContractRewardBonus'] === 'number' ? (numLimitsSrc['maxContractRewardBonus'] as number) : defaults.numericalLimits.maxContractRewardBonus,
    maxTemporaryCashGrant: typeof numLimitsSrc['maxTemporaryCashGrant'] === 'number' ? (numLimitsSrc['maxTemporaryCashGrant'] as number) : defaults.numericalLimits.maxTemporaryCashGrant,
    maxActionPointGrant: typeof numLimitsSrc['maxActionPointGrant'] === 'number' ? (numLimitsSrc['maxActionPointGrant'] as number) : defaults.numericalLimits.maxActionPointGrant,
    maxDurationTurns: typeof numLimitsSrc['maxDurationTurns'] === 'number' ? (numLimitsSrc['maxDurationTurns'] as number) : defaults.numericalLimits.maxDurationTurns,

    maxStatModifierPct: typeof numLimitsSrc['maxStatModifierPct'] === 'number' ? (numLimitsSrc['maxStatModifierPct'] as number) : defaults.numericalLimits.maxStatModifierPct,
    maxResourceMultiplier: typeof numLimitsSrc['maxResourceMultiplier'] === 'number' ? (numLimitsSrc['maxResourceMultiplier'] as number) : defaults.numericalLimits.maxResourceMultiplier,
    maxCostReductionPct: typeof numLimitsSrc['maxCostReductionPct'] === 'number' ? (numLimitsSrc['maxCostReductionPct'] as number) : defaults.numericalLimits.maxCostReductionPct,
    maxCooldownReductionTurns: typeof numLimitsSrc['maxCooldownReductionTurns'] === 'number' ? (numLimitsSrc['maxCooldownReductionTurns'] as number) : defaults.numericalLimits.maxCooldownReductionTurns,
    maxAutoActionsPerTurn: typeof numLimitsSrc['maxAutoActionsPerTurn'] === 'number' ? (numLimitsSrc['maxAutoActionsPerTurn'] as number) : defaults.numericalLimits.maxAutoActionsPerTurn
  };
  keepUnlistedEntries(numericalLimits, numLimitsSrc, 'number'); // V9.9 (SECTION 20AT): likewise the four limits the list above does not name

  return {
    enabled,
    autoModeEnabled: enabled,
    // V9.5: primaryGoal was dropped here, so every save/load silently reset Auto Mode to the balanced goal.
    // Consumers already fall back to 'balanced_strategy' for an unknown id.
    primaryGoal: (typeof src['primaryGoal'] === 'string' && src['primaryGoal'] ? src['primaryGoal'] : defaults.primaryGoal) as AutoModeGlobalSettings['primaryGoal'],
    intensity,
    permission,
    permissionMode: permission,
    transparency: typeof src['transparency'] === 'string' && (validTransparencies as string[]).includes(src['transparency'] as string) ? (src['transparency'] as AutoModeTransparency) : defaults.transparency,
    transparencyMode: (typeof src['transparencyMode'] === 'string' && (validTransparencies as string[]).includes(src['transparencyMode'] as string) ? (src['transparencyMode'] as AutoModeTransparency) : (typeof src['transparency'] === 'string' && (validTransparencies as string[]).includes(src['transparency'] as string) ? (src['transparency'] as AutoModeTransparency) : (defaults.transparencyMode || defaults.transparency || 'detailed'))) as AutoModeTransparency,

    observationWindowTurns: typeof src['observationWindowTurns'] === 'number' ? src['observationWindowTurns'] : (typeof src['observationWindow'] === 'number' ? src['observationWindow'] : 3),
    observationWindow: typeof src['observationWindowTurns'] === 'number' ? src['observationWindowTurns'] : (typeof src['observationWindow'] === 'number' ? src['observationWindow'] : 3),
    adjustmentCooldownTurns: Math.max(0, typeof src['adjustmentCooldownTurns'] === 'number' ? src['adjustmentCooldownTurns'] : (typeof src['cooldownTurns'] === 'number' ? src['cooldownTurns'] : 4)),
    cooldownTurns: Math.max(0, typeof src['cooldownTurns'] === 'number' ? src['cooldownTurns'] : (typeof src['adjustmentCooldownTurns'] === 'number' ? src['adjustmentCooldownTurns'] : 4)),
    minimumConfidence: typeof src['minimumConfidence'] === 'number' ? src['minimumConfidence'] : (typeof src['minConfidenceThreshold'] === 'number' ? src['minConfidenceThreshold'] : 0.70),
    minimumConfidenceThreshold: typeof src['minimumConfidenceThreshold'] === 'number' ? src['minimumConfidenceThreshold'] : (typeof src['minimumConfidence'] === 'number' ? src['minimumConfidence'] : (typeof src['minConfidenceThreshold'] === 'number' ? src['minConfidenceThreshold'] : 0.70)),
    minConfidenceThreshold: typeof src['minimumConfidence'] === 'number' ? src['minimumConfidence'] : 0.70,
    maximumChangesPerEvaluation: typeof src['maximumChangesPerEvaluation'] === 'number' ? src['maximumChangesPerEvaluation'] : (typeof src['maxChangesPerEvaluation'] === 'number' ? src['maxChangesPerEvaluation'] : 3),
    maxChangesPerEvaluation: typeof src['maximumChangesPerEvaluation'] === 'number' ? src['maximumChangesPerEvaluation'] : 3,

    allowStrategyChanges: typeof src['allowStrategyChanges'] === 'boolean' ? src['allowStrategyChanges'] : true,
    allowEconomyChanges: typeof src['allowEconomyChanges'] === 'boolean' ? src['allowEconomyChanges'] : true,
    allowActionManagementChanges: typeof src['allowActionManagementChanges'] === 'boolean' ? src['allowActionManagementChanges'] : true,
    allowOpportunityGeneration: typeof src['allowOpportunityGeneration'] === 'boolean' ? src['allowOpportunityGeneration'] : true,
    allowNumericalModifiers: typeof src['allowNumericalModifiers'] === 'boolean' ? src['allowNumericalModifiers'] : false,
    allowDifficultyAdjustments: typeof src['allowDifficultyAdjustments'] === 'boolean' ? src['allowDifficultyAdjustments'] : true,
    allowHumanAutopilot: typeof src['allowHumanAutopilot'] === 'boolean' ? src['allowHumanAutopilot'] : false,

    requireApprovalForHumanChanges: typeof src['requireApprovalForHumanChanges'] === 'boolean' ? src['requireApprovalForHumanChanges'] : true,
    requireApprovalForNumericalModifiers: typeof src['requireApprovalForNumericalModifiers'] === 'boolean' ? src['requireApprovalForNumericalModifiers'] : true,
    preserveReplayDeterminism: typeof src['preserveReplayDeterminism'] === 'boolean' ? src['preserveReplayDeterminism'] : true,
    autoModeAllowedInAlgorithmComparison: typeof src['autoModeAllowedInAlgorithmComparison'] === 'boolean' ? src['autoModeAllowedInAlgorithmComparison'] : false,
    autoModeOnboardingComplete: typeof src['autoModeOnboardingComplete'] === 'boolean' ? src['autoModeOnboardingComplete'] : false,
    appliedPresetId: typeof src['appliedPresetId'] === 'string' ? (src['appliedPresetId'] as AutoModePresetId) : undefined,

    recommendationNotificationLevel: (['critical_only', 'important_and_critical', 'all', 'off'].includes(src['recommendationNotificationLevel'] as string)
      ? (src['recommendationNotificationLevel'] as AutoModeRecommendationNotificationLevel)
      : 'critical_only'),
    categoryToggles,
    numericalLimits,
    actorPolicies: (() => {
      const raw = (src['actorPolicies'] && typeof src['actorPolicies'] === 'object') ? (src['actorPolicies'] as Record<string | number, unknown>) : {};
      const res: Record<string | number, ActorAutoModePolicy> = {};
      for (const [k, v] of Object.entries(raw)) {
        if (v && typeof v === 'object') {
          res[k] = sanitizeActorAutoModePolicy(v);
        }
      }
      return res;
    })(),
    teamPolicies: (() => {
      const raw = (src['teamPolicies'] && typeof src['teamPolicies'] === 'object') ? (src['teamPolicies'] as Record<string, unknown>) : {};
      const res: Record<string, TeamAutoModePolicy> = {};
      for (const [k, v] of Object.entries(raw)) {
        if (v && typeof v === 'object') {
          res[k] = sanitizeTeamAutoModePolicy(v);
        }
      }
      return res;
    })()
  };
}

export function deriveProposalFamily(proposal: Partial<AutoModeProposal>): string {
  if (proposal.family && typeof proposal.family === 'string' && proposal.family.trim().length > 0) {
    return proposal.family.toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '');
  }
  const pkg = proposal.proposedPackage || proposal.actionPackage;
  let family = '';
  if (proposal.packageId) {
    family = proposal.packageId.replace(/^pkg-[^-]+-[^-]+-/, '').replace(/^pkg_/, '');
  } else if (pkg?.packageId) {
    family = pkg.packageId.replace(/^pkg-[^-]+-[^-]+-/, '').replace(/^pkg_/, '');
  } else if (pkg?.packageName) {
    family = pkg.packageName.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  } else if (proposal.title) {
    family = proposal.title.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  } else {
    family = proposal.category || 'default_family';
  }
  return family.toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '') || 'default_family';
}

export function sanitizeAutoModeRuntimeState(input: unknown, parentState?: any, rulesSource?: unknown): AutoModeRuntimeState { // V10.1 (SECTION 20BK): rulesSource = the match (or save) whose rules stamp gates the six extra runtime fields
  const defaults = createDefaultAutoModeRuntimeState();
  if (!input || typeof input !== 'object') {
    return defaults;
  }
  const src = input as Record<string, unknown>;

  const rawPerfHist = (src['performanceHistory'] && typeof src['performanceHistory'] === 'object') ? (src['performanceHistory'] as Record<string | number, AutoModePerformanceHistory>) : {};
  const sanitizedPerfHist: Record<string | number, AutoModePerformanceHistory> = {};
  for (const [k, v] of Object.entries(rawPerfHist)) {
    if (v && typeof v === 'object') {
      sanitizedPerfHist[k] = {
        ...v,
        classifications: Array.isArray(v.classifications) ? v.classifications.slice(-20) : [],
        scores: Array.isArray(v.scores) ? v.scores.slice(-20) : [],
        confidenceValues: Array.isArray(v.confidenceValues) ? v.confidenceValues.slice(-20) : []
      };
    }
  }

  const activePackages = Array.isArray(src['activePackages']) ? (src['activePackages'] as AutoModeAdjustmentRecord[]) : [];
  const activeCategoriesByActor: Record<string, Set<string>> = {};
  for (const actPkg of activePackages) {
    if (actPkg.status === 'active' || actPkg.reversibilityState === 'active' || !actPkg.status) {
      const actId = String(actPkg.targetActorId ?? actPkg.actorId ?? 0);
      if (!activeCategoriesByActor[actId]) activeCategoriesByActor[actId] = new Set();
      if (actPkg.category) activeCategoriesByActor[actId].add(normalizeAutoModeCategory(actPkg.category));
    }
  }

  const perfStates = (src['actorPerformanceStates'] && typeof src['actorPerformanceStates'] === 'object')
    ? (src['actorPerformanceStates'] as Record<string | number, AutoModePerformanceState>)
    : {};

  const existingHistory = Array.isArray(src['proposalHistory']) ? (src['proposalHistory'] as AutoModeProposal[]) : [];

  const rawPendingProposals = [
    ...(Array.isArray(src['pendingProposals']) ? (src['pendingProposals'] as AutoModeProposal[]) : []),
    ...(Array.isArray(src['proposalQueue']) ? (src['proposalQueue'] as AutoModeProposal[]) : [])
  ];

  const seenRawIds = new Set<string>();
  const uniqueRawProposals: AutoModeProposal[] = [];
  for (const p of rawPendingProposals) {
    if (!p || typeof p !== 'object') continue;
    const pId = p.id || `prop_sanitized_${cosmeticRandom().toString(36).substr(2, 5)}`;
    if (!seenRawIds.has(pId)) {
      seenRawIds.add(pId);
      uniqueRawProposals.push({ ...p, id: pId });
    }
  }

  const normalizedProposals: AutoModeProposal[] = uniqueRawProposals.map(p => {
    const actorId = p.actorId ?? p.targetActorId ?? 0;
    const targetActorId = p.targetActorId ?? actorId;
    const cat = p.category || 'economic';
    const pkg = p.proposedPackage || p.actionPackage || {
      packageId: p.packageId || `pkg_${p.id}`,
      targetActorId: actorId,
      category: cat,
      performanceState: p.performanceState || 'slightly_behind',
      priorityRank: p.priorityRank || 1,
      packageName: p.title || 'Auto Mode Proposal',
      description: p.description || '',
      payloadChanges: (p.payload as AutoModePayloadChanges) || {},
      durationTurns: 3,
      isReversible: true,
      reversibilityState: 'active'
    };
    const family = deriveProposalFamily(p);
    const fp = p.fingerprint || computeProposalFingerprint(actorId, cat, pkg);
    const sev = p.severity || deriveProposalSeverity(p.performanceState, p.priorityRank);
    const turnCreated = p.turnCreated ?? p.proposedTurn ?? 1;
    const proposedTurn = p.proposedTurn ?? turnCreated;
    const expiresTurn = p.expiresTurn ?? p.turnExpires ?? (proposedTurn + 10);
    const turnExpires = p.turnExpires ?? expiresTurn;
    const snoozeUntilTurn = p.snoozeUntilTurn ?? p.dismissedUntilTurn;
    const dismissedUntilTurn = p.dismissedUntilTurn ?? snoozeUntilTurn;

    return {
      ...p,
      actorId,
      targetActorId,
      category: cat,
      family,
      fingerprint: fp,
      severity: sev,
      packageId: p.packageId || pkg.packageId,
      proposedPackage: pkg,
      actionPackage: pkg,
      turnCreated,
      proposedTurn,
      expiresTurn,
      turnExpires,
      snoozeUntilTurn,
      dismissedUntilTurn,
      status: p.status || 'pending',
      isConsolidatedPlan: Boolean(p.isConsolidatedPlan),
      microAdjustments: Array.isArray(p.microAdjustments) ? p.microAdjustments : []
    };
  });

  const additionalHistory: AutoModeProposal[] = [];
  const validPendingMap: Record<string, AutoModeProposal[]> = {};

  for (const prop of normalizedProposals) {
    if (prop.status && prop.status !== 'pending') {
      additionalHistory.push(prop);
      continue;
    }

    const actorIdStr = String(prop.actorId ?? 0);
    const normCat = normalizeAutoModeCategory(prop.category);
    const actorPerf = perfStates[actorIdStr] || 'balanced';

    // Active package coverage purge
    const activeCats = activeCategoriesByActor[actorIdStr];
    if (activeCats && normCat && activeCats.has(normCat)) {
      prop.status = 'expired';
      additionalHistory.push(prop);
      if (parentState) {
        recordProposalLifecycleEvent(parentState, 'expired', prop, { reason: 'active_package_coverage' });
      }
      continue;
    }

    // Performance recovery purge
    const isCatchupAtCreation = ['critical', 'critical_behind', 'far_behind', 'distressed'].includes(
      String(prop.performanceStateAtCreation || prop.performanceState || '').toLowerCase()
    );
    const isCurrentlyRecovered = ['balanced', 'stable', 'slightly_ahead', 'dominant', 'far_ahead'].includes(
      String(actorPerf).toLowerCase()
    );
    if (isCatchupAtCreation && isCurrentlyRecovered) {
      prop.status = 'expired';
      additionalHistory.push(prop);
      if (parentState) {
        recordProposalLifecycleEvent(parentState, 'expired', prop, { reason: 'performance_recovered' });
      }
      continue;
    }

    const semKey = prop.fingerprint || `${actorIdStr}_${normCat}_${prop.family}`;
    if (!validPendingMap[semKey]) validPendingMap[semKey] = [];
    validPendingMap[semKey].push(prop);
  }

  const severityRankMap: Record<string, number> = { critical: 4, important: 3, suggestion: 2, info: 1 };
  const collapsedPending: AutoModeProposal[] = [];

  for (const [, group] of Object.entries(validPendingMap)) {
    if (group.length === 1) {
      collapsedPending.push(group[0]);
    } else {
      group.sort((a, b) => {
        const aSev = severityRankMap[a.severity || 'info'] || 1;
        const bSev = severityRankMap[b.severity || 'info'] || 1;
        if (bSev !== aSev) return bSev - aSev;

        const aRank = a.priorityRank ?? 99;
        const bRank = b.priorityRank ?? 99;
        if (aRank !== bRank) return aRank - bRank;

        return (b.proposedTurn || 0) - (a.proposedTurn || 0);
      });

      const winner = group[0];
      const mergedPkgs: AutoModeAdjustmentPackage[] = [
        ...(winner.microAdjustments || []),
        ...(winner.proposedPackage ? [winner.proposedPackage] : [])
      ];

      for (let i = 1; i < group.length; i++) {
        const loser = group[i];
        loser.status = 'superseded';
        loser.supersededBy = winner.id;
        additionalHistory.push(loser);
        if (parentState) {
          recordProposalLifecycleEvent(parentState, 'superseded', loser, { supersededBy: winner.id });
        }

        if (loser.proposedPackage) {
          mergedPkgs.push(loser.proposedPackage);
        }
        if (loser.microAdjustments) {
          mergedPkgs.push(...loser.microAdjustments);
        }
      }

      if (mergedPkgs.length > 1) {
        winner.isConsolidatedPlan = true;
        winner.microAdjustments = mergedPkgs;
        if (parentState) {
          recordProposalLifecycleEvent(parentState, 'consolidated', winner, { consolidatedCount: mergedPkgs.length });
        }
      }
      collapsedPending.push(winner);
    }
  }

  const proposalsByActor: Record<string, AutoModeProposal[]> = {};
  for (const p of collapsedPending) {
    const actId = String(p.actorId ?? 0);
    if (!proposalsByActor[actId]) proposalsByActor[actId] = [];
    proposalsByActor[actId].push(p);
  }

  const finalPendingList: AutoModeProposal[] = [];
  for (const [, actorList] of Object.entries(proposalsByActor)) {
    actorList.sort((a, b) => {
      const aSev = severityRankMap[a.severity || 'info'] || 1;
      const bSev = severityRankMap[b.severity || 'info'] || 1;
      if (bSev !== aSev) return bSev - aSev;

      const aRank = a.priorityRank ?? 99;
      const bRank = b.priorityRank ?? 99;
      if (aRank !== bRank) return aRank - bRank;

      return (b.proposedTurn || 0) - (a.proposedTurn || 0);
    });

    const kept = actorList.slice(0, 5); // Capped at max 5 per actor
    const overflow = actorList.slice(5);
    for (const ov of overflow) {
      ov.status = 'expired';
      additionalHistory.push(ov);
      if (parentState) {
        recordProposalLifecycleEvent(parentState, 'expired', ov, { reason: 'queue_overflow' });
      }
    }
    finalPendingList.push(...kept);
  }

  const combinedHistory = [...additionalHistory, ...existingHistory];
  const uniqueHistoryIds = new Set<string>();
  const sanitizedHistory: AutoModeProposal[] = [];
  for (const h of combinedHistory) {
    if (h && h.id && !uniqueHistoryIds.has(h.id)) {
      uniqueHistoryIds.add(h.id);
      sanitizedHistory.push(h);
    }
  }

  return {
    activePackages,
    proposalQueue: finalPendingList,
    pendingProposals: finalPendingList,
    proposalHistory: sanitizedHistory.slice(0, 500),
    actorObservationWindows: (src['actorObservationWindows'] && typeof src['actorObservationWindows'] === 'object') ? (src['actorObservationWindows'] as Record<string | number, AutoModeObservationWindow>) : {},
    teamObservationWindows: (src['teamObservationWindows'] && typeof src['teamObservationWindows'] === 'object') ? (src['teamObservationWindows'] as Record<string, AutoModeObservationWindow>) : {},
    actorPerformanceStates: perfStates,
    teamPerformanceStates: (src['teamPerformanceStates'] && typeof src['teamPerformanceStates'] === 'object') ? (src['teamPerformanceStates'] as Record<string, AutoModePerformanceState>) : {},
    actorLastEvaluationTurn: (src['actorLastEvaluationTurn'] && typeof src['actorLastEvaluationTurn'] === 'object') ? (src['actorLastEvaluationTurn'] as Record<string | number, number>) : {},
    teamLastEvaluationTurn: (src['teamLastEvaluationTurn'] && typeof src['teamLastEvaluationTurn'] === 'object') ? (src['teamLastEvaluationTurn'] as Record<string, number>) : {},
    actorLastEvaluationKey: (src['actorLastEvaluationKey'] && typeof src['actorLastEvaluationKey'] === 'object') ? (src['actorLastEvaluationKey'] as Record<string | number, string>) : {},
    evaluatedTurnKeys: (src['evaluatedTurnKeys'] && typeof src['evaluatedTurnKeys'] === 'object') ? (src['evaluatedTurnKeys'] as Record<string, boolean>) : {},
    boundaryLastEvaluatedKey: (src['boundaryLastEvaluatedKey'] && typeof src['boundaryLastEvaluatedKey'] === 'object') ? (src['boundaryLastEvaluatedKey'] as Record<string, string>) : {},
    ledgerLog: Array.isArray(src['ledgerLog']) ? (src['ledgerLog'] as string[]).slice(-500) : [],
    directorRequests: Array.isArray(src['directorRequests']) ? (src['directorRequests'] as AutoModeDirectorRequest[]) : [],
    adjustmentOutcomes: Array.isArray(src['adjustmentOutcomes']) ? (src['adjustmentOutcomes'] as AutoModeAdjustmentOutcome[]) : [],
    replayEvents: Array.isArray(src['replayEvents']) ? (src['replayEvents'] as AutoModeReplayEvent[]).slice(-500) : [],
    performanceHistory: sanitizedPerfHist,
    appliedPackageHistory: Array.isArray(src['appliedPackageHistory']) ? (src['appliedPackageHistory'] as AutoModeAdjustmentRecord[]).slice(-50) : [],
    rollbackHistory: Array.isArray(src['rollbackHistory']) ? (src['rollbackHistory'] as AutoModeAdjustmentRecord[]).slice(-50) : [],
    systemAuditTrail: Array.isArray(src['systemAuditTrail']) ? (src['systemAuditTrail'] as string[]).slice(-500) : [],
    decisionTrail: Array.isArray(src['decisionTrail']) ? (src['decisionTrail'] as string[]).slice(-500) : [],
    lastTickedTurnKey: (src['lastTickedTurnKey'] !== undefined) ? (src['lastTickedTurnKey'] as string | Record<string | number, string>) : defaults.lastTickedTurnKey,
    recordedChaosDivergence: typeof src['recordedChaosDivergence'] === 'boolean' ? src['recordedChaosDivergence'] : false,
    // V10.1 (SECTION 20BK): six live runtime fields the game writes and reads were dropped by every load (an active package lost its team
    // overlay while still listed, the audit counters restarted); a V10.1 match keeps them now, each only when it has the right shape. Teams and
    // the policy snapshot change how the rival plays, so a match stamped older than 1010 (or unstamped, or loaded with no stamp to read) keeps
    // dropping them exactly as V10.0 did.
    ...(v101RulesSourceIsV101Match(rulesSource ?? parentState) ? v101AutoModeRuntimeExtras(src) : {})
  };
}

export function sanitizeSaveData(rawData: unknown): any {
  if (!rawData || typeof rawData !== 'object' || rawData === null) {
    return rawData;
  }
  const saveObj = JSON.parse(JSON.stringify(rawData)) as Record<string, any>;

  if (saveObj.autoModeRuntime) {
    saveObj.autoModeRuntime = sanitizeAutoModeRuntimeState(saveObj.autoModeRuntime, saveObj);
  }
  if (saveObj.autoModeRuntimeState) {
    saveObj.autoModeRuntimeState = sanitizeAutoModeRuntimeState(saveObj.autoModeRuntimeState, saveObj);
  }
  if (saveObj.gameState) {
    if (saveObj.gameState.autoModeRuntime) {
      saveObj.gameState.autoModeRuntime = sanitizeAutoModeRuntimeState(saveObj.gameState.autoModeRuntime, saveObj.gameState);
    }
    if (saveObj.gameState.autoModeRuntimeState) {
      saveObj.gameState.autoModeRuntimeState = sanitizeAutoModeRuntimeState(saveObj.gameState.autoModeRuntimeState, saveObj.gameState);
    }
  }
  if (saveObj.gameSettings) {
    saveObj.gameSettings = sanitizeGameSettings(saveObj.gameSettings);
  }

  return saveObj;
}

// CO-PILOT SYSTEM: DATA STRUCTURES, AUTHORITY MODES, SETTINGS & VALIDATION (MILESTONE 1)

/**
 * 7 Co-Pilot Authority Modes defining operational autonomy and user override boundaries.
 */
export type CoPilotAuthorityMode =
  | 'off'
  | 'monitor_only'
  | 'warnings'
  | 'recommendations'
  | 'ask_before_acting'
  | 'automatic_rescue'
  | 'full_co_pilot';

export const COPILOT_AUTHORITY_MODES: readonly CoPilotAuthorityMode[] = [
  'off',
  'monitor_only',
  'warnings',
  'recommendations',
  'ask_before_acting',
  'automatic_rescue',
  'full_co_pilot'
] as const;

export type CoPilotUiConceptualMode = 'off' | 'advisor' | 'active_assistant' | 'takeover_requested' | 'autonomous_takeover';

/**
 * Central bidirectional mapping from UI conceptual mode to technical Co-Pilot settings (Requirement R1).
 */
export function mapConceptualModeToTechnicalSettings(conceptualMode: string): { coPilotEnabled: boolean; authorityMode: CoPilotAuthorityMode } {
  switch (conceptualMode) {
    case 'off':
      return { coPilotEnabled: false, authorityMode: 'off' };
    case 'advisor':
      return { coPilotEnabled: true, authorityMode: 'recommendations' };
    case 'active_assistant':
      return { coPilotEnabled: true, authorityMode: 'ask_before_acting' };
    case 'takeover_requested':
      return { coPilotEnabled: true, authorityMode: 'automatic_rescue' };
    case 'autonomous_takeover':
      return { coPilotEnabled: true, authorityMode: 'full_co_pilot' };
    default:
      return { coPilotEnabled: true, authorityMode: 'recommendations' };
  }
}

/**
 * Central bidirectional mapping from technical Co-Pilot settings to UI conceptual mode (Requirement R1).
 */
export function mapTechnicalSettingsToConceptualMode(coPilotEnabled?: boolean, authorityMode?: CoPilotAuthorityMode | string): CoPilotUiConceptualMode {
  if (!coPilotEnabled || authorityMode === 'off') {
    return 'off';
  }
  switch (authorityMode) {
    case 'monitor_only':
    case 'warnings':
    case 'recommendations':
      return 'advisor';
    case 'ask_before_acting':
      return 'active_assistant';
    case 'automatic_rescue':
      return 'takeover_requested';
    case 'full_co_pilot':
      return 'autonomous_takeover';
    default:
      return 'advisor';
  }
}


/**
 * 13 Co-Pilot Action Categories covering all core gameplay operations.
 */
export type CoPilotActionCategory =
  | 'travel'
  | 'economy'
  | 'resource_trading'
  | 'investments'
  | 'loans_and_credit'
  | 'contracts'
  | 'infrastructure'
  | 'equipment_and_assets'
  | 'expeditions'
  | 'rival_interactions'
  | 'team_governance'
  | 'emergency_rescue'
  | 'special_abilities';

export const COPILOT_ACTION_CATEGORIES: readonly CoPilotActionCategory[] = [
  'travel',
  'economy',
  'resource_trading',
  'investments',
  'loans_and_credit',
  'contracts',
  'infrastructure',
  'equipment_and_assets',
  'expeditions',
  'rival_interactions',
  'team_governance',
  'emergency_rescue',
  'special_abilities'
] as const;

/**
 * 16 Co-Pilot Notification Categories for targeted UI feedback and logs.
 */
export type CoPilotNotificationCategory =
  | 'system_status'
  | 'spending_cap_exceeded'
  | 'cash_reserve_warning'
  | 'debt_limit_warning'
  | 'loan_opportunity'
  | 'contract_alert'
  | 'expedition_risk'
  | 'travel_recommendation'
  | 'asset_opportunity'
  | 'infrastructure_suggestion'
  | 'rival_threat'
  | 'team_proposal'
  | 'emergency_rescue_triggered'
  | 'action_permission_denied'
  | 'performance_insight'
  | 'strategy_recommendation';

/**
 * 4 Severity Levels for Co-Pilot notifications and modal alerts.
 */
export type CoPilotSeverity = 'info' | 'warning' | 'critical' | 'emergency';

export const COPILOT_SEVERITIES: readonly CoPilotSeverity[] = [
  'info',
  'warning',
  'critical',
  'emergency'
] as const;

/**
 * Economic guardrails and spending caps enforced by Co-Pilot.
 */
export interface CoPilotSpendingCaps {
  maximumSpendPerAction: number;
  maximumSpendPerTurn: number;
  maximumDebtIncrease: number;
  minimumCashReserve: number;
}

/**
 * Granular action permission toggles for user customization.
 */
export interface CoPilotPermissionToggles {
  allowLoans: boolean;
  allowContractAcceptance: boolean;
  allowExpeditionStart: boolean;
  allowTravel: boolean;
  allowAssetPurchase: boolean;
  allowInfrastructureBuild: boolean;
  allowRivalActions: boolean;
  allowInvestmentTrading: boolean;
  allowEmergencyBorrowing: boolean;
  allowTeamFundTransfers: boolean;
  allowGovernanceVoting: boolean;
  allowSpecialAbilities: boolean;
  allowAutomatedRescue: boolean;
}

/**
 * Primary Co-Pilot Settings Schema integrated into GameSettingsState.
 */
export interface CoPilotSettings {
  _fromSanitize?: boolean;

  // Master switches & Authority mode
  coPilotEnabled: boolean;
  authorityMode: CoPilotAuthorityMode;
  automaticRescueEnabled: boolean;

  // Default takeover duration & optional limit toggles (OFF by default)
  defaultTakeoverScope?: CoPilotTakeoverScope;
  limitByActionsEnabled?: boolean;
  actionLimitCount?: number;
  limitByPlayerDaysEnabled?: boolean;
  playerDayLimitCount?: number;
  stopOnObjectiveCompleteEnabled?: boolean;
  countEndTurnTowardActionLimit?: boolean;

  // Economic Guardrails & Caps
  spendingCaps: CoPilotSpendingCaps;

  // Granular Permission Toggles
  permissionToggles: CoPilotPermissionToggles;

  // Action Category Toggles (13 categories)
  categoryToggles: Record<CoPilotActionCategory, boolean>;

  // Advanced Runtime Operational Parameters
  maxActionsPerTurn: number;
  minimumConfidenceThreshold: number;
  requireConfirmationForHighSpend: boolean;
  highSpendThreshold: number;
  notificationSeverityThreshold: CoPilotSeverity;
  autoDismissNonCriticalNotifications: boolean;
  autoDismissDelayMs: number;
  /** Full-screen overlay while rivals take their turn. Off by default — HUD stays visible. */
  showWaitingForOtherPlayersShell?: boolean;
}

/**
 * Generates default Co-Pilot settings with safe defaults (Enabled: false, Authority Mode: 'off').
 */


// === ASK THE GAME AI: TYPES & REGISTRIES ===

export type AskGameIntent =
  | 'GAME_RULES'
  | 'PLAYER_STATUS'
  | 'REGION_INFO'
  | 'MARKET_PRICES'
  | 'CONTRACT_INSPECT'
  | 'INFRASTRUCTURE_STATUS'
  | 'EXPEDITION_STATUS'
  | 'AI_BEHAVIOR_EXPLAIN'
  | 'ECONOMY_DIAGNOSE'
  | 'ACTION_VALIDATE'
  | 'ACTION_RECOMMEND'
  | 'SEQUENCE_RECOMMEND'
  | 'SIMULATION_DRY_RUN'
  | 'AFFORDABILITY_CHECK'
  | 'TEAMMATE_DIAGNOSE'
  | 'GOVERNANCE_INSPECT'
  | 'SETTINGS_INSPECT'
  | 'SETTINGS_SEARCH'
  | 'ACTIVITY_LEDGER'
  | 'REPLAY_BRANCH_QUERY'
  | 'CREDIT_LOAN_STATUS'
  | 'DOMINANCE_TRACKER'
  | 'CRISIS_STABILITY'
  | 'GENERAL_HELP'
  | 'AUTOMODE_INSPECT'
  | 'AUTOMODE_SIMULATE'
  | 'AUTOMODE_EXPLAIN'
  | 'AUTOMODE_GOAL_PROMPT'
  | 'MEMORY_RECALL'
  | 'RIVAL_RECENT'
  | 'RELATIONSHIP_EXPLAIN'
  | 'STRATEGIC_PATTERN'
  | 'RIVAL_PREDICT'
  | 'PLAN_STATUS'
  | 'PLAN_CHANGE'
  | 'DECISION_MEMORY'
  | 'PLAYSTYLE_LEARNED'
  | 'TEAM_PLAN_UPDATE'
  | 'NEXT_STEP'
  | 'WHY_REGION'
  | 'CURRENT_PLAN';

export type AskGameIntentCategory =
  | 'rules'
  | 'status'
  | 'region'
  | 'economy'
  | 'action'
  | 'governance'
  | 'settings'
  | 'history'
  | 'system';

export type AskGameEntityType =
  | 'region'
  | 'resource'
  | 'actor'
  | 'contract'
  | 'infrastructure'
  | 'relic'
  | 'setting';

export interface AskGameIntentMetadata {
  intent: AskGameIntent;
  category: AskGameIntentCategory;
  description: string;
  requiredEntityTypes: AskGameEntityType[];
  promptChips: string[];
  toolDependencies: string[];
  keywords: string[];
}

export const ASK_GAME_INTENT_REGISTRY: Record<AskGameIntent, AskGameIntentMetadata> = {
  GAME_RULES: {
    intent: 'GAME_RULES',
    category: 'rules',
    description: 'Queries regarding core game mechanics, win conditions, turn structure, or phase rules.',
    requiredEntityTypes: [],
    promptChips: ['How do AP points work?', 'What are the win conditions?', 'Explain turn phases'],
    toolDependencies: ['getGameRulesDoc'],
    keywords: ['rule', 'rules', 'win condition', 'how to play', 'turn limit', 'gameplay', 'mechanic', 'phase', 'objective', 'ap', 'ap points', 'action point', 'action points', 'why am i losing', 'what should i do', 'current goal', 'how do i get', 'how do i unlock']
  },
  PLAYER_STATUS: {
    intent: 'PLAYER_STATUS',
    category: 'status',
    description: 'Queries about player status, stats, inventory, action points, or current location.',
    requiredEntityTypes: ['actor'],
    promptChips: ['What is my current inventory?', 'Show my AP balance', 'Where am I located?'],
    toolDependencies: ['getPlayerStatus'],
    keywords: ['my status', 'inventory', 'my gold', 'my ap', 'my position', 'where am i', 'my stats', 'cash', 'money', 'balance']
  },
  REGION_INFO: {
    intent: 'REGION_INFO',
    category: 'region',
    description: 'Queries about specific region attributes, yield, hazards, or challenges.',
    requiredEntityTypes: ['region'],
    promptChips: ['Tell me about QLD', 'What resources are in WA?', 'Show VIC region stats'],
    toolDependencies: ['getRegionInfo'],
    keywords: ['region', 'qld', 'nsw', 'vic', 'sa', 'wa', 'nt', 'tas', 'queensland', 'victoria', 'yield', 'hazard', 'challenge', 'territory']
  },
  MARKET_PRICES: {
    intent: 'MARKET_PRICES',
    category: 'economy',
    description: 'Queries about resource market prices, supply, demand, and trading costs.',
    requiredEntityTypes: ['resource'],
    promptChips: ['What is the price of Gold?', 'Show market rates', 'Resource buying costs'],
    toolDependencies: ['getMarketPrices'],
    keywords: ['market', 'price', 'buy cost', 'sell cost', 'resource price', 'trading rate', 'commodity', 'supply', 'demand', 'cost of gold']
  },
  CONTRACT_INSPECT: {
    intent: 'CONTRACT_INSPECT',
    category: 'economy',
    description: 'Queries inspecting available, active, or completed economic contracts.',
    requiredEntityTypes: ['contract'],
    promptChips: ['List open contracts', 'Contract details', 'Show active bounties'],
    toolDependencies: ['getContractDetails'],
    keywords: ['contract', 'contracts', 'bounty', 'delivery contract', 'objective', 'contract status', 'contract reward', 'bounties']
  },
  INFRASTRUCTURE_STATUS: {
    intent: 'INFRASTRUCTURE_STATUS',
    category: 'economy',
    description: 'Queries regarding regional infrastructure projects, mines, ports, or rail networks.',
    requiredEntityTypes: ['infrastructure', 'region'],
    promptChips: ['What infrastructure is built in VIC?', 'Mine production status', 'Show rail network'],
    toolDependencies: ['getInfrastructureStatus'],
    keywords: ['infrastructure', 'mine', 'port', 'rail', 'power grid', 'facility', 'construction', 'upgrade level', 'buildings']
  },
  EXPEDITION_STATUS: {
    intent: 'EXPEDITION_STATUS',
    category: 'status',
    description: 'Queries inspecting expedition progress, hazard risks, equipment, and rewards.',
    requiredEntityTypes: ['relic'],
    promptChips: ['Expedition progress', 'Current expedition hazard risk', 'Trek status'],
    toolDependencies: ['getExpeditionStatus'],
    keywords: ['expedition', 'expedition status', 'hazard risk', 'outback tour', 'exploration progress', 'trek', 'expeditions']
  },
  AI_BEHAVIOR_EXPLAIN: {
    intent: 'AI_BEHAVIOR_EXPLAIN',
    category: 'system',
    description: 'Queries asking for explanation of AI opponent actions, decisions, or strategy.',
    requiredEntityTypes: ['actor'],
    promptChips: ['Why did AI move to NSW?', 'Explain AI strategy', 'Why did bot sell coal?'],
    toolDependencies: ['getAiBehaviorLog', 'getAiStrategyContext'],
    keywords: ['ai behavior', 'why did ai', 'ai decision', 'ai target', 'rival ai', 'bot strategy', 'explain ai', 'opponent move']
  },
  ECONOMY_DIAGNOSE: {
    intent: 'ECONOMY_DIAGNOSE',
    category: 'economy',
    description: 'High-level diagnostic analysis of economic health, inflation, trade flows, and bottlenecks.',
    requiredEntityTypes: ['resource'],
    promptChips: ['Diagnose my economy', 'Why is cash flow low?', 'Identify trade bottlenecks'],
    toolDependencies: ['getEconomyDiagnostics'],
    keywords: ['economy diagnose', 'economic health', 'inflation', 'cash flow', 'income statement', 'economic bottleneck', 'profit margin', 'diagnose economy']
  },
  ACTION_VALIDATE: {
    intent: 'ACTION_VALIDATE',
    category: 'action',
    description: 'Validating whether a specific action is legal and achievable given current state.',
    requiredEntityTypes: [],
    promptChips: ['Can I build a mine in QLD?', 'Is traveling to TAS valid?', 'Can I buy coal right now?'],
    toolDependencies: ['validateActionRules'],
    keywords: ['can i', 'is it valid to', 'am i allowed to', 'can i afford to travel', 'action valid', 'prerequisites', 'legal move']
  },
  ACTION_RECOMMEND: {
    intent: 'ACTION_RECOMMEND',
    category: 'action',
    description: 'Requesting AI recommendation for optimal single action this turn.',
    requiredEntityTypes: [],
    promptChips: ['What is the best move right now?', 'Recommend an action', 'Suggested turn move'],
    toolDependencies: ['getRecommendedAction'],
    keywords: ['best action', 'best actions', 'best moves', 'what should i do', 'recommend move', 'suggest action', 'optimal turn action', 'advice', 'recommended move'] // V10.1 (SECTION 20BH): the plural phrasing ("best actions") fell through to GENERAL_HELP
  },
  SEQUENCE_RECOMMEND: {
    intent: 'SEQUENCE_RECOMMEND',
    category: 'action',
    description: 'Requesting a multi-turn multi-step sequence recommendation to achieve a goal.',
    requiredEntityTypes: [],
    promptChips: ['Sequence to win QLD dominance', 'Multi-turn plan for Gold mine', '3-step expansion plan'],
    toolDependencies: ['getRecommendedSequence'],
    keywords: ['sequence', 'multi-turn plan', 'step by step strategy', 'action sequence', 'long term roadmap', 'pathway', 'multi step']
  },
  SIMULATION_DRY_RUN: {
    intent: 'SIMULATION_DRY_RUN',
    category: 'action',
    description: 'Simulating hypothetical turn action outcomes without applying changes to live game state.',
    requiredEntityTypes: [],
    promptChips: ['Simulate buying 10 Coal', 'Dry run building port in SA', 'What if I end turn now?'],
    toolDependencies: ['runDryRunSimulation'],
    keywords: ['dry run', 'simulate', 'what if i', 'simulation', 'predicted outcome', 'hypothetical', 'test action']
  },
  AFFORDABILITY_CHECK: {
    intent: 'AFFORDABILITY_CHECK',
    category: 'action',
    description: 'Checking budget, AP, and resource prerequisites for building or purchasing items.',
    requiredEntityTypes: ['resource'],
    promptChips: ['Can I afford a Rail upgrade?', 'Check Gold mine cost', 'Do I have enough AP?'],
    toolDependencies: ['checkAffordability'],
    keywords: ['can i afford', 'affordability', 'do i have enough', 'cost check', 'prerequisite check', 'budget check', 'ap cost check']
  },
  TEAMMATE_DIAGNOSE: {
    intent: 'TEAMMATE_DIAGNOSE',
    category: 'governance',
    description: 'Diagnostic assessment of teammate contributions, resources, and governance alignment.',
    requiredEntityTypes: ['actor'],
    promptChips: ['Teammate contribution summary', 'Diagnose teammate AI', 'Show partner stats'],
    toolDependencies: ['getTeammateDiagnostics'],
    keywords: ['teammate', 'team partner', 'co-op player', 'teammate status', 'teammate contribution', 'teammate budget', 'ally status']
  },
  GOVERNANCE_INSPECT: {
    intent: 'GOVERNANCE_INSPECT',
    category: 'governance',
    description: 'Inspecting governance mode, voting proposals, directives, and overseer rules.',
    requiredEntityTypes: ['actor'],
    promptChips: ['Check active governance mode', 'Show active proposals', 'Current voting rules'],
    toolDependencies: ['getGovernanceStatus'],
    keywords: ['governance', 'proposal', 'vote', 'leader decides', 'weighted vote', 'directive', 'overseer', 'governance mode']
  },
  SETTINGS_INSPECT: {
    intent: 'SETTINGS_INSPECT',
    category: 'settings',
    description: 'Inspecting game settings, difficulty presets, AP consumption policies, and AI parameters.',
    requiredEntityTypes: ['setting'],
    promptChips: ['What is current AP cost setting?', 'Show difficulty settings', 'List active game settings'],
    toolDependencies: ['getGameSettings'],
    keywords: ['settings', 'difficulty', 'ap cost preset', 'ai personality', 'game config', 'active settings', 'configuration']
  },
  SETTINGS_SEARCH: {
    intent: 'SETTINGS_SEARCH',
    category: 'settings',
    description: 'Searching settings registry for specific config keys or sliders.',
    requiredEntityTypes: ['setting'],
    promptChips: ['Search settings for AP', 'Find market pricing toggle', 'Search config for AI'],
    toolDependencies: ['searchSettingsRegistry'],
    keywords: ['search setting', 'find setting', 'lookup option', 'setting keyword', 'config search', 'settings filter']
  },
  ACTIVITY_LEDGER: {
    intent: 'ACTIVITY_LEDGER',
    category: 'history',
    description: 'Querying activity log, history, turn events, and past transaction records.',
    requiredEntityTypes: [],
    promptChips: ['Show turn 5 activity log', 'Recent events ledger', 'Transaction history'],
    toolDependencies: ['getActivityLedger'],
    keywords: ['activity log', 'ledger', 'event history', 'past turns', 'transaction log', 'audit trail', 'turn history']
  },
  REPLAY_BRANCH_QUERY: {
    intent: 'REPLAY_BRANCH_QUERY',
    category: 'history',
    description: 'Querying replay state, alternate branch history, or saved state checkpoints.',
    requiredEntityTypes: [],
    promptChips: ['Replay state at turn 3', 'Branch comparison', 'Show saved turn checkpoints'],
    toolDependencies: ['getReplayBranchData'],
    keywords: ['replay', 'history branch', 'turn snapshot', 'rewind state', 'saved state branch', 'checkpoint', 'replay branch']
  },
  CREDIT_LOAN_STATUS: {
    intent: 'CREDIT_LOAN_STATUS',
    category: 'economy',
    description: 'Querying emergency loan status, debt balance, interest rate, and credit score.',
    requiredEntityTypes: ['actor'],
    promptChips: ['Check loan balance', 'Current debt and interest', 'Emergency loan status'],
    toolDependencies: ['getCreditLoanStatus'],
    keywords: ['loan', 'credit', 'debt', 'interest rate', 'emergency loan', 'borrowed amount', 'repayment', 'credit score']
  },
  DOMINANCE_TRACKER: {
    intent: 'DOMINANCE_TRACKER',
    category: 'status',
    description: 'Tracking regional dominance scores, victory points, and territory control.',
    requiredEntityTypes: ['region'],
    promptChips: ['Who dominates QLD?', 'Show dominance score table', 'Regional control leaderboard'],
    toolDependencies: ['getDominanceTracker'],
    keywords: ['dominance', 'victory points', 'territory control', 'regional influence', 'leaderboard', 'score tracker', 'influence score']
  },
  CRISIS_STABILITY: {
    intent: 'CRISIS_STABILITY',
    category: 'status',
    description: 'Querying active regional crises, drought, economic panic, stability index, and disaster risk.',
    requiredEntityTypes: ['region'],
    promptChips: ['Active crisis alerts', 'Regional stability levels', 'Drought and catastrophe status'],
    toolDependencies: ['getCrisisStabilityStatus'],
    keywords: ['crisis', 'stability', 'disaster', 'drought', 'panic', 'unrest', 'hazard index', 'catastrophe', 'crisis status']
  },
  GENERAL_HELP: {
    intent: 'GENERAL_HELP',
    category: 'system',
    description: 'General help, guidance, or fallback query when no specific intent matches with high confidence.',
    requiredEntityTypes: [],
    promptChips: ['What can I ask you?', 'Help me get started', 'Show features list'],
    toolDependencies: ['getGeneralHelpContext'],
    keywords: ['help', 'info', 'guide', 'what can you do', 'commands', 'options', 'menu', 'features', 'assistance']
  },
  AUTOMODE_INSPECT: {
    intent: 'AUTOMODE_INSPECT',
    category: 'system',
    description: 'Inspect active Auto Mode plan, pending proposals, and team performance state.',
    requiredEntityTypes: [],
    promptChips: ['What is Auto Mode planning?', 'Show Auto Mode plan', 'Inspect Auto Mode proposals'],
    toolDependencies: ['askGameToolInspectAutoModePlan'],
    keywords: ['automode', 'auto mode', 'auto plan', 'active plan', 'automode inspect', 'auto mode proposal', 'what is auto mode doing']
  },
  AUTOMODE_SIMULATE: {
    intent: 'AUTOMODE_SIMULATE',
    category: 'action',
    description: 'Simulate dry-run execution of an Auto Mode proposal package.',
    requiredEntityTypes: [],
    promptChips: ['Simulate Auto Mode proposal', 'Dry-run proposal', 'Preview auto mode package'],
    toolDependencies: ['askGameToolSimulateAutoProposal'],
    keywords: ['simulate proposal', 'dry run proposal', 'preview proposal', 'test proposal', 'proposal simulation']
  },
  AUTOMODE_EXPLAIN: {
    intent: 'AUTOMODE_EXPLAIN',
    category: 'system',
    description: 'Explain the 11-stage decision reasoning behind an Auto Mode action.',
    requiredEntityTypes: [],
    promptChips: ['Why did Auto Mode do that?', 'Explain auto decision', 'Auto mode reasoning'],
    toolDependencies: ['askGameToolExplainAutoDecision'],
    keywords: ['why did auto mode', 'explain decision', 'auto decision reason', 'explain auto mode', 'auto mode rationale']
  },
  AUTOMODE_GOAL_PROMPT: {
    intent: 'AUTOMODE_GOAL_PROMPT',
    category: 'action',
    description: 'Set or update Auto Mode primary goal via natural language prompting.',
    requiredEntityTypes: [],
    promptChips: ['Set Auto Mode goal to wealth', 'Pivot to economic dominance', 'Change primary goal'],
    toolDependencies: ['askGameToolSetAutoModeGoal'],
    keywords: ['set goal', 'change goal', 'pivot goal', 'auto mode goal', 'set auto mode goal', 'focus wealth', 'focus control']
  },
  MEMORY_RECALL: {
    intent: 'MEMORY_RECALL',
    category: 'history',
    description: 'Ask a selected AI what it remembers about you from this match, using stored evidence only.',
    requiredEntityTypes: ['actor'],
    promptChips: ['What do you remember about me?'],
    toolDependencies: [],
    keywords: ['what do you remember', 'remember about me', 'remember about', 'your memory of me']
  },
  RIVAL_RECENT: {
    intent: 'RIVAL_RECENT',
    category: 'history',
    description: 'Ask what a rival has done recently using only public or observed memories.',
    requiredEntityTypes: ['actor'],
    promptChips: ['What has this rival done recently?'],
    toolDependencies: [],
    keywords: ['rival done recently', 'what has this rival', 'recent rival', 'rival recently']
  },
  RELATIONSHIP_EXPLAIN: {
    intent: 'RELATIONSHIP_EXPLAIN',
    category: 'history',
    description: 'Explain distrust or respect using relationship scores and supporting events.',
    requiredEntityTypes: ['actor'],
    promptChips: ['Why do you distrust me?', 'Why do you respect me?'],
    toolDependencies: [],
    keywords: ['why do you distrust', 'why do you respect', 'distrust', 'respect', 'relationship']
  },
  STRATEGIC_PATTERN: {
    intent: 'STRATEGIC_PATTERN',
    category: 'history',
    description: 'Summarize observed strategic patterns from the current match.',
    requiredEntityTypes: [],
    promptChips: ['What strategic patterns have you observed?'],
    toolDependencies: [],
    keywords: ['strategic pattern', 'patterns has the ai', 'observed pattern', 'tendencies']
  },
  RIVAL_PREDICT: {
    intent: 'RIVAL_PREDICT',
    category: 'history',
    description: 'Ask for a labeled prediction about a rival objective, never presented as fact.',
    requiredEntityTypes: ['actor'],
    promptChips: ['I predict the rival will contest Victoria next. Do you agree?'],
    toolDependencies: [],
    keywords: ['predict the rival', 'what will the rival', 'i predict', 'contest victoria']
  },
  PLAN_STATUS: {
    intent: 'PLAN_STATUS',
    category: 'action',
    description: 'Inspect the current player-authored team strategic plan.',
    requiredEntityTypes: [],
    promptChips: ['What is your current plan, and why?'],
    toolDependencies: [],
    keywords: ['what is your plan', 'plan status', 'current plan']
  },
  PLAN_CHANGE: {
    intent: 'PLAN_CHANGE',
    category: 'action',
    description: 'Explain why a plan or recommendation changed since a prior turn.',
    requiredEntityTypes: [],
    promptChips: ['What changed since yesterday?'],
    toolDependencies: [],
    keywords: ['what changed', 'changed since', 'why did you change', 'plan change']
  },
  DECISION_MEMORY: {
    intent: 'DECISION_MEMORY',
    category: 'history',
    description: 'Explain a recent decision using memories that actually influenced it.',
    requiredEntityTypes: [],
    promptChips: ['Why did you choose that action, and which memories influenced it?'],
    toolDependencies: [],
    keywords: ['why did you choose', 'memories influenced', 'latest decision', 'decision explanation']
  },
  PLAYSTYLE_LEARNED: {
    intent: 'PLAYSTYLE_LEARNED',
    category: 'history',
    description: 'Describe learned playstyle from current-match observations and labeled previous-match priors.',
    requiredEntityTypes: [],
    promptChips: ['What have you learned about my preferred playstyle?'],
    toolDependencies: [],
    keywords: ['preferred playstyle', 'learned about my', 'you prefer']
  },
  TEAM_PLAN_UPDATE: {
    intent: 'TEAM_PLAN_UPDATE',
    category: 'action',
    description: 'Parse a player instruction into a structured team strategic plan without executing it.',
    requiredEntityTypes: [],
    promptChips: ['Help me win. Focus on defending Victoria, but keep building the economy.'],
    toolDependencies: [],
    keywords: ['help me win', 'focus on defending', 'build the economy', 'keep enough money', 'team plan']
  },
  NEXT_STEP: {
    intent: 'NEXT_STEP',
    category: 'action',
    description: 'Recommend the next team step from authorized state and the active plan.',
    requiredEntityTypes: [],
    promptChips: ['What should we do next?'],
    toolDependencies: [],
    keywords: ['what should we do next', 'what should we do', 'do next']
  },
  WHY_REGION: {
    intent: 'WHY_REGION',
    category: 'region',
    description: 'Explain why a region matters using authorized state and visible memories.',
    requiredEntityTypes: ['region'],
    promptChips: ['Why is Victoria important right now?'],
    toolDependencies: [],
    keywords: ['why is', 'why do you think', 'important']
  },
  CURRENT_PLAN: {
    intent: 'CURRENT_PLAN',
    category: 'action',
    description: 'Summarize the active team strategic plan for the selected speaker.',
    requiredEntityTypes: [],
    promptChips: ['What is your current plan?'],
    toolDependencies: [],
    keywords: ['current plan', 'what is your current plan']
  }
};

export interface AskGameResolvedEntities {
  regions: string[];
  resources: string[];
  actors: string[];
  contractIds: string[];
  infrastructureTypes: string[];
  relicNames: string[];
  settingKeys: string[];
  rawMatches: Record<string, string[]>;
}

// AskGameEvidenceBundle is declared in Section 4 below

export interface AskGameMessage {
  id: string;
  sender: 'user' | 'system' | 'ai_assistant';
  timestamp: number;
  text: string;
  normalizedQuery?: string;
  classifiedIntent?: AskGameIntent;
  confidence?: number;
  resolvedEntities?: AskGameResolvedEntities;
  answerCard?: AskGameAnswerCard;
  response?: AskGameResponse;
  isError?: boolean;
}

export interface AskGameNormalizedQuery {
  originalQuery: string;
  normalizedQuery: string;
  tokens: string[];
  cleanedString: string;
}

export interface AskGameClassificationResult {
  intent: AskGameIntent;
  confidence: number;
  matchedKeywords: string[];
  secondaryIntents: Array<{ intent: AskGameIntent; confidence: number }>;
  fallback: boolean;
}

// === ASK THE GAME AI: INTENT CLASSIFIER & ENTITY RESOLVER ===

/**
 * QueryNormalizer: Standardizes punctuation, casing, whitespace, and game terms/aliases.
 */
export function normalizeAskGameQuery(rawQuery: string): string {
  const originalQuery = rawQuery || '';
  let cleaned = originalQuery.toLowerCase().trim();

  // Strip decorative punctuation preserving spaces and alphanumeric characters
  cleaned = cleaned.replace(/[^\w\s-]/g, ' ');
  cleaned = cleaned.replace(/\s+/g, ' ').trim();

  // Alias & Term Normalization
  const aliasMap: Record<string, string> = {
    'queensland': 'qld',
    'new south wales': 'nsw',
    'victoria': 'vic',
    'south australia': 'sa',
    'western australia': 'wa',
    'northern territory': 'nt',
    'tasmania': 'tas',
    'action points': 'ap',
    'action point': 'ap',
    'loans': 'credit',
    'debt': 'credit',
    'emergency loans': 'credit',
    'gold mine': 'gold',
    'coal mine': 'coal'
  };

  for (const [alias, replacement] of Object.entries(aliasMap)) {
    const escapedAlias = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedAlias}\\b`, 'gi');
    cleaned = cleaned.replace(regex, replacement);
  }

  return cleaned;
}

export function parseAskGameNormalizedQuery(rawQuery: string): AskGameNormalizedQuery {
  const cleaned = normalizeAskGameQuery(rawQuery);
  const tokens = cleaned.split(' ').filter(Boolean);
  return {
    originalQuery: rawQuery || '',
    normalizedQuery: cleaned,
    tokens,
    cleanedString: cleaned
  };
}

/**
 * EntityResolver: Parses named entities (regions, resources, actors, contracts, infrastructure, relics, settings).
 */
export function resolveAskGameEntities(
  rawQuery: string | AskGameNormalizedQuery,
  gameState?: any,
  playerState?: any
): AskGameResolvedEntities {
  const norm = typeof rawQuery === 'string' ? parseAskGameNormalizedQuery(rawQuery) : rawQuery;
  const cleaned = norm.cleanedString;

  const result: AskGameResolvedEntities = {
    regions: [],
    resources: [],
    actors: [],
    contractIds: [],
    infrastructureTypes: [],
    relicNames: [],
    settingKeys: [],
    rawMatches: {}
  };

  // Regions (QLD, NSW, VIC, SA, WA, NT, TAS)
  const regionMap: Record<string, string> = {
    'qld': 'QLD', 'queensland': 'QLD',
    'nsw': 'NSW', 'new south wales': 'NSW',
    'vic': 'VIC', 'victoria': 'VIC',
    'sa': 'SA', 'south australia': 'SA',
    'wa': 'WA', 'western australia': 'WA',
    'nt': 'NT', 'northern territory': 'NT',
    'tas': 'TAS', 'tasmania': 'TAS'
  };
  const matchedRegions = new Set<string>();
  for (const [key, code] of Object.entries(regionMap)) {
    if (new RegExp(`\\b${key}\\b`, 'i').test(cleaned)) {
      matchedRegions.add(code);
    }
  }
  result.regions = Array.from(matchedRegions);

  // Resources (Gold, Water, Coal, Wheat, Livestock, Iron, Opal, Timber)
  const resourceMap: Record<string, string> = {
    'gold': 'Gold', 'water': 'Water', 'coal': 'Coal',
    'wheat': 'Wheat', 'livestock': 'Livestock', 'cattle': 'Livestock',
    'iron': 'Iron', 'opal': 'Opal', 'timber': 'Timber', 'wood': 'Timber'
  };
  const matchedResources = new Set<string>();
  for (const [key, canon] of Object.entries(resourceMap)) {
    if (new RegExp(`\\b${key}\\b`, 'i').test(cleaned)) {
      matchedResources.add(canon);
    }
  }
  result.resources = Array.from(matchedResources);

  // Actors (player, ai, teammates)
  const matchedActors = new Set<string>();
  if (/\b(me|my|i|player|human)\b/i.test(cleaned)) matchedActors.add('player');
  if (/\b(ai|bot|rival|opponent|computer)\b/i.test(cleaned)) matchedActors.add('ai');
  if (/\b(teammate|partner|ally|team|coop)\b/i.test(cleaned)) matchedActors.add('teammates');
  result.actors = Array.from(matchedActors);

  // Contracts (IDs or keywords)
  const contractIdMatches = cleaned.match(/\b(contract[-\s]?\d+|bounty[-\s]?\d+)\b/gi);
  if (contractIdMatches) {
    result.contractIds = contractIdMatches.map(c => c.toUpperCase().replace(/\s+/g, '-'));
  }

  // Infrastructure Types
  const infraKeywords = ['mine', 'port', 'rail', 'solar', 'water treatment', 'power grid', 'factory', 'infrastructure'];
  const matchedInfra = new Set<string>();
  for (const infra of infraKeywords) {
    if (new RegExp(`\\b${infra}\\b`, 'i').test(cleaned)) {
      matchedInfra.add(infra);
    }
  }
  result.infrastructureTypes = Array.from(matchedInfra);

  // Relics
  const relicKeywords = ['artifact', 'opal compass', 'relic', 'ancient relic'];
  const matchedRelics = new Set<string>();
  for (const relic of relicKeywords) {
    if (new RegExp(`\\b${relic}\\b`, 'i').test(cleaned)) {
      matchedRelics.add(relic);
    }
  }
  result.relicNames = Array.from(matchedRelics);

  // Settings Keywords
  const settingKeywords = ['ap cost', 'difficulty', 'ai personality', 'auto end turn', 'randomness', 'setting', 'config'];
  const matchedSettings = new Set<string>();
  for (const setKey of settingKeywords) {
    if (new RegExp(`\\b${setKey}\\b`, 'i').test(cleaned)) {
      matchedSettings.add(setKey);
    }
  }
  result.settingKeys = Array.from(matchedSettings);

  if (gameState) {
    if (gameState.activeRegion && result.regions.length === 0) {
      result.regions.push(gameState.activeRegion);
    }
  }
  if (playerState) {
    if (playerState.currentLocation && result.regions.length === 0) {
      result.regions.push(playerState.currentLocation);
    }
  }

  result.rawMatches = {
    regions: result.regions,
    resources: result.resources,
    actors: result.actors,
    contractIds: result.contractIds,
    infrastructureTypes: result.infrastructureTypes,
    relicNames: result.relicNames,
    settingKeys: result.settingKeys
  };

  return result;
}

/**
 * IntentClassifier: Classifies a query to AskGameIntent with confidence score (0.0 - 1.0) and fallback.
 */
export function classifyAskGameIntent(rawQuery: string | AskGameNormalizedQuery): AskGameClassificationResult {
  const norm = typeof rawQuery === 'string' ? parseAskGameNormalizedQuery(rawQuery) : rawQuery;
  const cleaned = norm.cleanedString;
  const tokens = norm.tokens;

  const scores: Array<{ intent: AskGameIntent; score: number; matchedKeywords: string[] }> = [];

  for (const [intentKey, metadata] of Object.entries(ASK_GAME_INTENT_REGISTRY) as Array<[AskGameIntent, AskGameIntentMetadata]>) {
    let rawScore = 0;
    const matched: string[] = [];

    // Check exact keyword / multi-word phrase matches using regex word boundaries \b
    for (const kw of metadata.keywords) {
      const kwLower = kw.toLowerCase();
      const escapedKw = kwLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const kwRegex = new RegExp(`\\b${escapedKw}\\b`, 'i');

      if (kwRegex.test(cleaned)) {
        if (kwLower.includes(' ')) {
          rawScore += 0.60;
        } else {
          rawScore += 0.50;
        }
        matched.push(kw);
      }
    }

    // Intent specific regex boosters
    if (intentKey === 'AFFORDABILITY_CHECK' && /\b(can i afford|do i have enough|how much does)\b/i.test(cleaned)) {
      rawScore += 0.4;
    }
    if (intentKey === 'ACTION_RECOMMEND' && /\b(best move|what should i do|recommend|suggest)\b/i.test(cleaned)) {
      rawScore += 0.4;
    }
    if (intentKey === 'MARKET_PRICES' && /\b(price|cost of|buy rate|sell rate|market)\b/i.test(cleaned)) {
      rawScore += 0.3;
    }
    if (intentKey === 'CREDIT_LOAN_STATUS' && /\b(loan|credit|debt|interest)\b/i.test(cleaned)) {
      rawScore += 0.4;
    }
    if (intentKey === 'MEMORY_RECALL' && /\b(remember|memory of me|what do you remember)\b/i.test(cleaned)) {
      rawScore += 0.65;
    }
    if (intentKey === 'RIVAL_RECENT' && /\b(rival done recently|what has this rival|recent rival)\b/i.test(cleaned)) {
      rawScore += 0.6;
    }
    if (intentKey === 'RELATIONSHIP_EXPLAIN' && /\b(distrust|respect|relationship)\b/i.test(cleaned)) {
      rawScore += 0.55;
    }
    if (intentKey === 'STRATEGIC_PATTERN' && /\b(strategic pattern|observed pattern|tendencies)\b/i.test(cleaned)) {
      rawScore += 0.6;
    }
    if (intentKey === 'RIVAL_PREDICT' && /\b(predict|i predict|will the rival)\b/i.test(cleaned)) {
      rawScore += 0.6;
    }
    if (intentKey === 'PLAN_STATUS' && /\b(current plan|what is your plan|plan status)\b/i.test(cleaned)) {
      rawScore += 0.55;
    }
    if (intentKey === 'PLAN_CHANGE' && /\b(what changed|changed since|why did you change)\b/i.test(cleaned)) {
      rawScore += 0.55;
    }
    if (intentKey === 'DECISION_MEMORY' && /\b(why did you choose|memories influenced|latest decision)\b/i.test(cleaned)) {
      rawScore += 0.6;
    }
    if (intentKey === 'PLAYSTYLE_LEARNED' && /\b(playstyle|learned about my)\b/i.test(cleaned)) {
      rawScore += 0.6;
    }
    if (intentKey === 'TEAM_PLAN_UPDATE' && /\b(help me win|focus on defending|team plan|keep enough money)\b/i.test(cleaned)) {
      rawScore += 0.7;
    }
    if (intentKey === 'NEXT_STEP' && /\bwhat should we do\b/i.test(cleaned)) {
      rawScore += 0.7;
    }
    if (intentKey === 'WHY_REGION' && /\bwhy is\b/i.test(cleaned) && /\b(qld|nsw|vic|sa|wa|nt|tas|victoria|queensland)\b/i.test(cleaned)) {
      rawScore += 0.55;
    }
    if (intentKey === 'CURRENT_PLAN' && /\bwhat is your current plan\b/i.test(cleaned)) {
      rawScore += 0.65;
    }
    // V9 Game Intelligence phrasing boosters: common natural questions that previously fell through
    // to GENERAL_HELP. They only steer to an existing grounded intent and its existing tools.
    if (intentKey === 'ECONOMY_DIAGNOSE' && (/\b(hurting|wrong with|problem with|problems with|draining|diagnose)\b.*\b(economy|finances|money|cash|income)\b/i.test(cleaned) || /\b(economy|finances)\b.*\b(hurting|problem|wrong|struggling)\b/i.test(cleaned))) {
      rawScore += 0.6;
    }
    if (intentKey === 'AI_BEHAVIOR_EXPLAIN' && (/\bwhy did (the )?(ai|rival|opponent|bot)\b/i.test(cleaned) || /\b(opponent|rival)\b.*\b(threaten|threatening|threat|planning|up to)\b/i.test(cleaned))) {
      rawScore += 0.6;
    }
    if (intentKey === 'SETTINGS_INSPECT' && (/\b(which|what) setting\b/i.test(cleaned) || /\bsetting\b.*\b(blocking|controlling|controls|prevents|preventing)\b/i.test(cleaned) || /\bopen the setting\b/i.test(cleaned))) {
      rawScore += 0.6;
    }

    // Normalize confidence between 0.0 and 1.0
    const confidence = Math.min(1.0, Math.max(0.0, rawScore));

    scores.push({
      intent: intentKey,
      score: confidence,
      matchedKeywords: matched
    });
  }

  // Sort descending by score
  scores.sort((a, b) => b.score - a.score);

  const topMatch = scores[0];
  const FALLBACK_THRESHOLD = 0.25;

  if (!topMatch || topMatch.score < FALLBACK_THRESHOLD) {
    return {
      intent: 'GENERAL_HELP',
      confidence: topMatch ? Number(topMatch.score.toFixed(2)) : 0.0,
      matchedKeywords: topMatch ? topMatch.matchedKeywords : [],
      secondaryIntents: scores.slice(0, 3).map(s => ({ intent: s.intent, confidence: Number(s.score.toFixed(2)) })),
      fallback: true
    };
  }

  return {
    intent: topMatch.intent,
    confidence: Number(topMatch.score.toFixed(2)),
    matchedKeywords: topMatch.matchedKeywords,
    secondaryIntents: scores.slice(1, 4).map(s => ({ intent: s.intent, confidence: Number(s.score.toFixed(2)) })),
    fallback: false
  };
}

export const TEAM_GOVERNANCE_MODES = ['LEADER_DECIDES', 'WEIGHTED_VOTE', 'CONSENSUS_REQUIREMENT', 'OVERSEER_ARBITRATION'] as const;
export type TeamGovernanceMode = typeof TEAM_GOVERNANCE_MODES[number];
export const GOVERNANCE_OVERRIDE_MODES = ['full_control', 'directive_only', 'recommendation_only', 'monitor_only'] as const;
export type TeamGovernanceOverrideMode = typeof GOVERNANCE_OVERRIDE_MODES[number];


// === ASK THE GAME AI: GROUNDED TOOLS & SIMULATION ENGINE ===

// ----------------------------------------------------------------------------
// TOOL RESULT INTERFACES
// ----------------------------------------------------------------------------

export interface ValidateActionResult {
  valid: boolean;
  actionId: string;
  reason?: string;
  actionCost: number;
  apRemaining: number;
  actorId: string;
  tenPointPassDetails?: {
    passedChecksCount: number;
    totalChecksCount: number;
    failedCheckIndex?: number;
    failedCheckName?: string;
  };
}

export interface DiagnoseEconomyResult {
  actorId: string;
  financialScore: number; // 0-100 normalized rating
  cashReserve: number;
  monthlyNetIncome: number;
  loanInterestBurden: number;
  creditScore: number;
  supplyConsumption: number;
  insolvencyRiskLevel: 'low' | 'medium' | 'high' | 'critical';
  totalDebt: number;
  debtToAssetRatio: number;
  recommendations: string[];
}

export interface RankedActionItem {
  rank: number;
  actionId: string;
  /** V10.1 (SECTION 20BH): the words a player uses for the action ("Sell your stock"), so the answer never prints an engine id. */
  label?: string;
  utilityScore: number;
  apCost: number;
  rationale: string;
  params?: Record<string, any>;
}

export interface RankNextActionsResult {
  actorId: string;
  topN: number;
  rankedActions: RankedActionItem[];
}

export interface RankedSequenceItem {
  rank: number;
  sequence: string[];
  totalUtility: number;
  totalApCost: number;
  synergyBonus: number;
  rationale: string;
}

export interface RankTurnSequencesResult {
  actorId: string;
  sequenceLength: number;
  availableAp: number;
  rankedSequences: RankedSequenceItem[];
}

export interface ExplainAiDecisionResult {
  actorId: string;
  strategyFocus: 'challenges' | 'trading' | 'travel' | 'balanced';
  adaptivePhase: string;
  recentTravel: string[];
  /** V10.1 (SECTION 20BH): the match records no utility weights, so none are made up (was always 0.35/0.20/0.15/0.15/0.15). */
  utilityWeights?: {
    moneyWeight: number;
    riskWeight: number;
    expansionWeight: number;
    contractWeight: number;
    teamSupportWeight: number;
  };
  activeDirectives: string[];
  /** V10.1 (SECTION 20BH): false = the match has logged nothing about the rival's choices yet. */
  hasRecord?: boolean;
  decisionExplanation: string;
}

export interface StateSnapshot {
  actorId: string;
  money: number;
  supplies: number;
  region: string;
  actionPoints: number;
  creditScore: number;
  inventory: Record<string, number>;
}

export interface StateDeltaPreview {
  moneyChange: number;
  supplyChange: number;
  regionChange: { from: string; to: string };
  apCost: number;
  creditScoreChange: number;
  inventoryDeltas: Record<string, number>;
  /** V10.1 (SECTION 20BH): false = the preview cannot put a cash figure on this action, so none should be shown. */
  priced?: boolean;
  summary: string;
}

export interface SimulateActionResult {
  valid: boolean;
  actorId: string;
  action: any;
  preStateSnapshot: StateSnapshot;
  postStateSnapshot: StateSnapshot;
  delta: StateDeltaPreview;
  error?: string;
}

export interface CheckAffordabilityResult {
  actorId: string;
  target: string;
  isAffordable: boolean;
  costBreakdown: {
    moneyCost: number;
    resourceCosts: Record<string, number>;
    apCost: number;
  };
  currentAssets: {
    money: number;
    resources: Record<string, number>;
    ap: number;
  };
  deficit: {
    moneyDeficit: number;
    resourceDeficits: Record<string, number>;
    apDeficit: number;
  };
  recommendation?: string;
  /** V10.1 (SECTION 20BH): false = the game cannot price this target from here, so no cost is claimed. */
  costKnown?: boolean;
  note?: string;
}

export interface SupportRequestInfo {
  id: string;
  type: string;
  requestingActorId: string;
  amountOrResource: string | number;
  status: 'pending' | 'fulfilled' | 'rejected';
}

export interface GovernanceVoteInfo {
  proposalId: string;
  title: string;
  vote: 'YES' | 'NO' | 'ABSTAIN';
  voteWeight: number;
}

export interface DiagnoseTeammateResult {
  teammateId: string;
  name: string;
  isAi: boolean;
  role: string;
  location: string;
  statusSummary: {
    money: number;
    supplies: number;
    apRemaining: number;
    healthStatus: string;
  };
  activeSupportRequests: SupportRequestInfo[];
  treasuryContributions: number;
  recentGovernanceVotes: GovernanceVoteInfo[];
  recommendation: string;
}

export interface InspectSettingsResult {
  activeSettings: Record<string, any>;
  directiveStrength: string;
  coPilotMode: string;
  apCosts: Record<string, number>;
  settingsSummary: string;
}

export interface MatchedSettingItem {
  settingKey: string;
  title: string;
  currentValue: any;
  defaultValue: any;
  description: string;
  category: string;
  matchedTags: string[];
}

export interface SearchSettingsResult {
  query: string;
  totalMatches: number;
  matches: MatchedSettingItem[];
}

export interface AskGameToolExecutionResult {
  success: boolean;
  toolName: string;
  timestamp: number;
  result: any;
  error?: string;
  /** The dependency is declared but has no grounded implementation (reported, never silently dropped). */
  unavailable?: boolean;
}

/**
 * Canonical routing for intent tool dependencies. Registry dependency names map to the grounded
 * dispatcher where a faithful implementation exists; the rest are reported as explicitly
 * unavailable (Game Intelligence 2.0 answers those from live state instead of estimated numbers).
 */
export const ASK_GAME_TOOL_DEPENDENCY_ROUTES: Record<string, string | null> = {
  validateactionrules: 'validate_action',
  getgamesettings: 'inspect_settings',
  searchsettingsregistry: 'search_settings',
  getplayerstatus: null, // answered from the live state snapshot in the evidence bundle, not from a tool // V10.1 (SECTION 20BH)
  getregioninfo: null,
  getmarketprices: null,
  getcontractdetails: null,
  getinfrastructurestatus: null,
  getexpeditionstatus: null,
  getaibehaviorlog: 'explain_ai_decision', // V10.1 (SECTION 20BH): these seven reach the grounded tools that already existed (they were all null: the drawer printed filler)
  getaistrategycontext: null,
  geteconomydiagnostics: 'diagnose_economy',
  getrecommendedaction: 'rank_next_actions',
  getrecommendedsequence: 'rank_turn_sequences',
  rundryrunsimulation: 'simulate_action',
  checkaffordability: 'check_affordability',
  getteammatediagnostics: 'diagnose_teammate',
  getgovernancestatus: null,
  getactivityledger: null,
  getreplaybranchdata: null,
  getcreditloanstatus: 'diagnose_economy', // V10.1 (SECTION 20BH): cash, debt, interest and credit are what the economy tool already reports
  getdominancetracker: null,
  getcrisisstabilitystatus: null,
  getgeneralhelpcontext: null,
  getgamerulesdoc: null
};

// ----------------------------------------------------------------------------
// GROUNDED TOOL IMPLEMENTATIONS
// ----------------------------------------------------------------------------

/**
 * 1. validate_action / askGameToolValidateAction
 * Uses canonical validateActionPointAction (and 10-point pass) to return legal check result.
 */
export function askGameToolValidateAction(
  state: any,
  actorId: string,
  actionId: string,
  params: Record<string, any> = {}
): ValidateActionResult {
  if (!state) {
    return { valid: false, actionId, reason: 'GameState unavailable.', actionCost: 0, apRemaining: 0, actorId };
  }

  const action = { type: actionId, actionId, ...params };
  const canonicalCheck = validateActionPointAction(state, actorId, action, state?.gameSettings);

  let tenPointDetails: ValidateActionResult['tenPointPassDetails'] = undefined;
  if (state?.gameSettings?.coPilotSettings) {
    try {
      const passResult = validateTakeoverActionWith10PointPass(state, actorId, action, state?.gameSettings);
      if (passResult?.validationResult) {
        tenPointDetails = {
          passedChecksCount: passResult.validationResult.passedChecksCount,
          totalChecksCount: passResult.validationResult.totalChecksCount,
          failedCheckIndex: passResult.validationResult.failedCheckIndex,
          failedCheckName: passResult.validationResult.failedCheckName
        };
      }
    } catch {
      // Co-Pilot 10-point pass check fallback
    }
  }

  return {
    valid: canonicalCheck.valid,
    actionId,
    reason: canonicalCheck.reason,
    actionCost: canonicalCheck.actionCost ?? 0,
    apRemaining: canonicalCheck.apRemaining ?? 0,
    actorId,
    tenPointPassDetails: tenPointDetails
  };
}

/**
 * 2. diagnose_economy / askGameToolDiagnoseEconomy
 * Evaluates financial score, cash, net income, loan interest burden, credit score, supply consumption, insolvency risk.
 */
export function askGameToolDiagnoseEconomy(state: any, actorId: string): DiagnoseEconomyResult {
  const actor = state?.players?.find((p: any) => p.id === actorId) || state?.humanPlayer || state?.player || state?.actor;
  const cashReserve = actor?.money ?? 0;
  
  let creditScore = 700;
  if (typeof actor?.creditScore === 'number') {
    creditScore = actor.creditScore;
  } else if (actor && typeof calculateCreditScore === 'function') {
    try {
      creditScore = calculateCreditScore(actor, state);
    } catch {
      creditScore = 700;
    }
  }

  const activeLoans = actor?.activeLoans || actor?.loans || [];
  const totalDebt = activeLoans.reduce((sum: number, loan: any) => sum + (loan.principalRemaining || loan.amount || 0), 0);
  const loanInterestBurden = activeLoans.reduce((sum: number, loan: any) => sum + (loan.interestRate ? (loan.principalRemaining || loan.amount || 0) * loan.interestRate : 0), 0);

  const supplyConsumption = actor?.dailySupplyConsumption ?? (state?.gameSettings?.dailySupplyConsumptionRate || 5);
  const estimatedRevenue = (actor?.regionalYieldBonus || 100) + (actor?.activeContracts?.length || 0) * 50;
  const monthlyNetIncome = estimatedRevenue - loanInterestBurden - (supplyConsumption * 10);

  const totalAssets = cashReserve + (actor?.netWorth || cashReserve);
  const debtToAssetRatio = totalAssets > 0 ? Number((totalDebt / totalAssets).toFixed(2)) : 0;

  let insolvencyRiskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';
  if (cashReserve < 0 || (cashReserve + monthlyNetIncome * 2 < totalDebt && creditScore < 300)) {
    insolvencyRiskLevel = 'critical';
  } else if (monthlyNetIncome < 0 && cashReserve < totalDebt) {
    insolvencyRiskLevel = 'high';
  } else if (totalDebt > cashReserve) {
    insolvencyRiskLevel = 'medium';
  }

  // Calculate composite financial score (0-100)
  const liquidityScore = Math.min(40, Math.max(0, cashReserve / 250));
  const creditComponent = Math.min(30, (creditScore / 850) * 30);
  const incomeComponent = monthlyNetIncome > 0 ? 30 : Math.max(0, 30 + monthlyNetIncome / 50);
  const financialScore = Math.round(liquidityScore + creditComponent + incomeComponent);

  const recommendations: string[] = [];
  if (insolvencyRiskLevel === 'critical' || insolvencyRiskLevel === 'high') {
    recommendations.push('Reduce loan interest burden by early repayment or refinancing.');
    recommendations.push('Cut non-essential travel and focus on selling stock and the challenges you can win.'); // V10.1 (SECTION 20BH): there is no "gather" action in the game to focus on
  }
  if (supplyConsumption * 10 > cashReserve) {
    recommendations.push('Supply reserves low relative to consumption rate; secure regional supplies.');
  }
  if (recommendations.length === 0) {
    recommendations.push('Economy is healthy. Consider expansion or strategic infrastructure investments.');
  }

  return {
    actorId,
    financialScore,
    cashReserve,
    monthlyNetIncome,
    loanInterestBurden,
    creditScore,
    supplyConsumption,
    insolvencyRiskLevel,
    totalDebt,
    debtToAssetRatio,
    recommendations
  };
}

/**
 * 3. rank_next_actions / askGameToolRankNextActions
 * Scans candidate AP actions, calculates utility scores using multi-criteria weighting, ranks top N actions.
 */
export function askGameToolRankNextActions(state: any, actorId: string, topN: number = 3): RankNextActionsResult {
  const actor = state?.players?.find((p: any) => p.id === actorId) || state?.humanPlayer || state?.player || state?.actor;
  // V10.1 (SECTION 20BH): only actions the engine can really run (gather and explore are not in the game), and a sale
  // is only on the list when there is something in the bag to sell.
  const candidateActionIds = v101DrawerActionCandidates();
  const carrying = Array.isArray(actor?.inventory) ? actor.inventory.length : 0;

  const scored: RankedActionItem[] = [];

  for (const actionId of candidateActionIds) {
    const legalCheck = askGameToolValidateAction(state, actorId, actionId);
    if (!legalCheck.valid) continue;
    if (actionId === 'sell_resources' && carrying === 0) continue;

    let baseUtility = 50;
    let rationale = '';

    if (actionId === 'sell_resources') {
      baseUtility = 85;
      rationale = 'Turns what you are carrying into cash at the local Sell Market (selling costs no action).';
    } else if (actionId === 'challenges') {
      baseUtility = 80;
      rationale = 'High reward potential aligned with regional objectives.';
    } else if (actionId === 'travel') {
      baseUtility = 60; // V10.1 (SECTION 20BH): was 65 unless the player stood in QLD (read from a field the player does not have)
      rationale = 'Travelling collects a resource on arrival and repositions you.';
    } else if (actionId === 'contract_accept') {
      baseUtility = 70;
      rationale = 'Secures fixed payout upon milestone completion.';
    } else if (actionId === 'work') {
      baseUtility = 45;
      rationale = 'A safe $50 wage: dependable, but small next to a sale or a challenge.';
    } else {
      baseUtility = 55;
      rationale = 'Standard tactical action.';
    }

    const apCost = legalCheck.actionCost || 1;
    const finalUtilityScore = Math.round((baseUtility / apCost) * 10) / 10;

    scored.push({
      rank: 0,
      actionId,
      label: v101DrawerActionLabel(actionId),
      utilityScore: finalUtilityScore,
      apCost,
      rationale
    });
  }

  scored.sort((a, b) => b.utilityScore - a.utilityScore);
  const rankedActions = scored.slice(0, topN).map((item, index) => ({
    ...item,
    rank: index + 1
  }));
  // V10.1 (SECTION 20BH): when the play screen handed over its own Recommended action, that exact move leads the list, so
  // the drawer, the Co-Pilot panel and the Play card name the same move.
  const play = state?.v101PlayRecommendation;
  if (play && typeof play.title === 'string' && play.title) {
    const lead: RankedActionItem = { rank: 1, actionId: String(play.actionType || 'recommended'), label: play.title, utilityScore: Number(play.score) || 0, apCost: Number(play.apCost) || 0, rationale: String(play.reason || 'The Recommended action on the Play screen.') };
    return { actorId, topN, rankedActions: [lead, ...rankedActions.filter(r => r.label !== lead.label).slice(0, Math.max(0, topN - 1)).map((r, i) => ({ ...r, rank: i + 2 }))] };
  }

  return {
    actorId,
    topN,
    rankedActions
  };
}

/**
 * 4. rank_turn_sequences / askGameToolRankTurnSequences
 * Evaluates valid 2-3 step action sequences and ranks sequences by projected total net utility.
 */
export function askGameToolRankTurnSequences(state: any, actorId: string, sequenceLength: number = 2): RankTurnSequencesResult {
  const actor = state?.players?.find((p: any) => p.id === actorId) || state?.humanPlayer || state?.player || state?.actor;
  const availableAp = getRemainingActionPoints(actor, state?.gameSettings);

  // V10.1 (SECTION 20BH): every step is an action the engine can run (the old list leaned on gather and explore, which the game does not have).
  const candidateSequences = [
    { sequence: ['travel', 'sell_resources'], synergy: 25, rationale: 'Travel (arriving collects a resource), then sell what you carry.' },
    { sequence: ['sell_resources', 'challenges'], synergy: 20, rationale: 'Sell what you carry, then use the cash to take a challenge.' },
    { sequence: ['contract_accept', 'challenges'], synergy: 15, rationale: 'Lock in a contract, then take a challenge.' },
    { sequence: ['travel', 'sell_resources', 'challenges'], synergy: 35, rationale: 'Travel to collect a resource, sell it, then take a challenge.' }
  ].filter(s => s.sequence.every(v101IsEngineBackedActionType)).filter(s => s.sequence.length === Math.min(3, Math.max(2, sequenceLength)));

  const rankedSequences: RankedSequenceItem[] = candidateSequences.map((seqObj, idx) => {
    let totalAp = 0;
    let baseUtilityTotal = 0;

    for (const actId of seqObj.sequence) {
      const check = askGameToolValidateAction(state, actorId, actId);
      totalAp += check.actionCost || 1;
      baseUtilityTotal += check.valid ? 40 : 10;
    }

    const totalUtility = baseUtilityTotal + seqObj.synergy;

    return {
      rank: idx + 1,
      sequence: seqObj.sequence,
      totalUtility,
      totalApCost: totalAp,
      synergyBonus: seqObj.synergy,
      rationale: seqObj.rationale
    };
  });

  rankedSequences.sort((a, b) => b.totalUtility - a.totalUtility);
  rankedSequences.forEach((item, idx) => { item.rank = idx + 1; });

  return {
    actorId,
    sequenceLength,
    availableAp,
    rankedSequences
  };
}

/**
 * 5. explain_ai_decision / askGameToolExplainAiDecision
 * Explores AI pattern data, AI strategy focus, adaptive phase, recent travel, and utility weights.
 */
export function askGameToolExplainAiDecision(state: any, actorId: string): ExplainAiDecisionResult {
  // V10.1 (SECTION 20BH): read what the match really records (aiStrategyFocus, adaptiveAiPhase, aiPatternData.recentTravel) and
  // invent nothing: no made-up directives, travel history or weights. With no record yet it says so.
  const focusRaw = state?.aiStrategyFocus;
  const focusKnown = focusRaw === 'challenges' || focusRaw === 'trading' || focusRaw === 'travel' || focusRaw === 'balanced';
  const strategyFocus: ExplainAiDecisionResult['strategyFocus'] = focusKnown ? focusRaw : 'balanced';
  const adaptivePhase = typeof state?.adaptiveAiPhase === 'string' && state.adaptiveAiPhase ? state.adaptiveAiPhase : 'normal';
  const rawTravel = state?.aiPatternData?.recentTravel;
  const recentTravel: string[] = Array.isArray(rawTravel) ? rawTravel.filter((r: unknown): r is string => typeof r === 'string') : [];
  const rawDirectives = state?.gameSettings?.activeDirectives;
  const activeDirectives: string[] = Array.isArray(rawDirectives) ? rawDirectives.filter((d: unknown): d is string => typeof d === 'string') : [];
  const hasRecord = recentTravel.length > 0 || (focusKnown && focusRaw !== 'balanced') || adaptivePhase !== 'normal' || activeDirectives.length > 0;

  const decisionExplanation = hasRecord
    ? `The rival's strategy focus is '${strategyFocus}' and its adaptive phase is '${adaptivePhase}'.${recentTravel.length ? ` Regions it has recently travelled to: ${recentTravel.slice(-4).join(', ')}.` : ''}`
    : 'No decision record yet: the rival has not made a move this match that the game has logged, so there is nothing to explain.';

  return {
    actorId,
    strategyFocus,
    adaptivePhase,
    recentTravel,
    activeDirectives,
    hasRecord,
    decisionExplanation
  };
}

/**
 * 6. simulate_action / askGameToolSimulateAction
 * Performs rollback-safe simulation on cloned GameState, returning pre/post snapshots and state delta preview.
 */
export function askGameToolSimulateAction(state: any, actorId: string, action: any, options?: { skipDeepClone?: boolean }): SimulateActionResult {
  if (!state) {
    return {
      valid: false,
      actorId,
      action,
      preStateSnapshot: {} as StateSnapshot,
      postStateSnapshot: {} as StateSnapshot,
      delta: {} as StateDeltaPreview,
      error: 'GameState unavailable.'
    };
  }

  // Rollback safe cloning
  let clonedState: any;
  if (options?.skipDeepClone || state?._isWorkingCopy) {
    clonedState = state;
  } else {
    try {
      clonedState = JSON.parse(JSON.stringify(state));
    } catch (err) {
      clonedState = { ...state };
    }
  }

  const foundActor = clonedState.players?.find((p: { id?: string }) => p.id === actorId) || clonedState.humanPlayer || clonedState.player || clonedState.actor;

  if (!foundActor) {
    return {
      valid: false,
      actorId,
      action,
      preStateSnapshot: {} as StateSnapshot,
      postStateSnapshot: {} as StateSnapshot,
      delta: {} as StateDeltaPreview,
      error: `Actor '${actorId}' not found.`
    };
  }
  // V10.1 (SECTION 20BH): the planner passes its working state (skipDeepClone / _isWorkingCopy). For a match that is not on the V10.1 rules the
  // planner keeps the V10.0 preview (gather income, no ghost refusal, the live actor written to); the Ask drawer's preview is read-only and honest everywhere.
  const plannerClassic = (options?.skipDeepClone === true || state?._isWorkingCopy === true) && !isV101Match(clonedState);
  // V10.1 (SECTION 20BH): the preview changes a copy of the actor. With skipDeepClone the actor is the caller's live object
  // (the planner passes its working state), and the old code wrote the invented gather income into it.
  const actor = plannerClassic ? foundActor : { ...foundActor };
  // V10.1 (SECTION 20BH): the live fields (currentRegion, actions used today) instead of fields the player does not have, and
  // no made-up "NSW" / "3 AP" / "700 credit" when a value is missing.
  const simRegion = (): string => String(actor.currentRegion || actor.currentLocation || actor.region || '');
  const simActionsLeft = (): number => { const left = getRemainingActionPoints(actor, clonedState.gameSettings); return Number.isFinite(left) ? left : 0; };
  const preSnapshot: StateSnapshot = {
    actorId,
    money: actor.money ?? 0,
    supplies: actor.supplies ?? 0,
    region: simRegion(),
    actionPoints: simActionsLeft(),
    creditScore: actor.creditScore ?? 0,
    inventory: { ...(actor.inventory || {}) }
  };

  const actionObj = typeof action === 'string' ? { type: action, actionId: action } : (action || {});
  // V10.1 (SECTION 20BH): "gather" and "explore" are not actions this game has; saying a preview works would be a lie.
  if (!plannerClassic && v101IsGhostActionType(actionObj.type || actionObj.actionId)) {
    return {
      valid: false,
      actorId,
      action: actionObj,
      preStateSnapshot: preSnapshot,
      postStateSnapshot: preSnapshot,
      delta: { moneyChange: 0, supplyChange: 0, regionChange: { from: preSnapshot.region, to: preSnapshot.region }, apCost: 0, creditScoreChange: 0, inventoryDeltas: {}, summary: `'${String(actionObj.type || actionObj.actionId)}' is not an action this game has, so there is nothing to preview.` },
      error: `'${String(actionObj.type || actionObj.actionId)}' is not an action this game has.`
    };
  }
  const legalCheck = validateActionPointAction(clonedState, actorId, actionObj, clonedState.gameSettings);
  if (!legalCheck.valid) {
    return {
      valid: false,
      actorId,
      action: actionObj,
      preStateSnapshot: preSnapshot,
      postStateSnapshot: preSnapshot,
      delta: {
        moneyChange: 0,
        supplyChange: 0,
        regionChange: { from: preSnapshot.region, to: preSnapshot.region },
        apCost: 0,
        creditScoreChange: 0,
        inventoryDeltas: {},
        summary: `Simulation aborted: ${legalCheck.reason}`
      },
      error: legalCheck.reason
    };
  }

  // Apply simulated state mutations to the copy // V10.1 (SECTION 20BH): the copy (the V10.0 planner path writes the working state's actor, as before)
  const apCost = plannerClassic ? (legalCheck.actionCost || 1) : (typeof legalCheck.actionCost === 'number' ? legalCheck.actionCost : 1); // V10.1 (SECTION 20BH): a free action (a sale) previews as free, not as 1 action
  actor.actionPoints = plannerClassic ? Math.max(0, (actor.actionPoints ?? 3) - apCost) : Math.max(0, simActionsLeft() - apCost);

  const actionType = actionObj.type || actionObj.actionId || 'action';
  if (actionType === 'travel' && actionObj.destination) {
    actor.currentRegion = actionObj.destination;
    // V10.1 (SECTION 20BH): the real fare for this trip (was a flat invented $50)
    const fare = computeTravelCostCore({ from: preSnapshot.region, to: String(actionObj.destination), talents: kernelTalentsOf(actor.character), mastery: Array.isArray(actor.masteryUnlocks) ? actor.masteryUnlocks : [] });
    actor.money = Math.max(0, (actor.money ?? 0) - fare);
  } else if (plannerClassic && actionType === 'gather') {
    // V10.1 (SECTION 20BH): kept for the V10.0 and unstamped planner path only, where plans still carry the old gather step and its income estimate
    actor.money = (actor.money ?? 0) + 150;
    actor.supplies = (actor.supplies ?? 0) + 10;
  } else if (!plannerClassic && actionType === 'work') {
    actor.money = (actor.money ?? 0) + 50; // what the engine's "work" action pays (reduceGameAction: wage 50 unless one is given) // V10.1 (SECTION 20BH)
  }

  const postSnapshot: StateSnapshot = {
    actorId,
    money: actor.money ?? 0,
    supplies: actor.supplies ?? 0,
    region: simRegion(),
    actionPoints: actor.actionPoints ?? 0,
    creditScore: actor.creditScore ?? 0,
    inventory: { ...(actor.inventory || {}) }
  };

  const deltaPreview: StateDeltaPreview = {
    moneyChange: postSnapshot.money - preSnapshot.money,
    supplyChange: postSnapshot.supplies - preSnapshot.supplies,
    regionChange: { from: preSnapshot.region, to: postSnapshot.region },
    apCost,
    creditScoreChange: postSnapshot.creditScore - preSnapshot.creditScore,
    inventoryDeltas: {},
    priced: actionType === 'travel' || actionType === 'work',
    summary: (actionType === 'travel' || actionType === 'work')
      ? `Action '${actionType}' preview: Money change: $${postSnapshot.money - preSnapshot.money}, AP cost: ${apCost}.`
      : `Action '${actionType}' would cost ${apCost} action${apCost === 1 ? '' : 's'}. I can only price travel and work from here, so no cash change is shown.` // V10.1 (SECTION 20BH): a flat "$0" for a sale or a challenge was a made-up result
  };

  return {
    valid: true,
    actorId,
    action: actionObj,
    preStateSnapshot: preSnapshot,
    postStateSnapshot: postSnapshot,
    delta: deltaPreview
  };
}

/**
 * 7. check_affordability / askGameToolCheckAffordability
 * Checks cash/resource requirements for equipment, travel, contract, or project.
 */
export function askGameToolCheckAffordability(
  state: any,
  actorId: string,
  targetItemOrAction: string | Record<string, any>
): CheckAffordabilityResult {
  const actor = state?.players?.find((p: any) => p.id === actorId) || state?.humanPlayer || state?.player || state?.actor;
  const currentMoney = actor?.money ?? 0;
  const currentAp = getRemainingActionPoints(actor, state?.gameSettings);
  const currentResources = actor?.inventory || {};

  const targetName = typeof targetItemOrAction === 'string' ? targetItemOrAction : targetItemOrAction?.item || targetItemOrAction?.actionId || 'target';

  // V10.1 (SECTION 20BH): a price is only stated when the game can work it out. Travel uses the real fare table; the rest used
  // to be a flat invented $500 / $750 / $2,500 (plus 10 steel). Those targets now say "I can't price this from here".
  let moneyCost = 0;
  let apCost = 1;
  let costKnown = false;
  let note: string | undefined;
  const resourceCosts: Record<string, number> = {};
  const lowerTarget = String(targetName).toLowerCase();
  const fromRegion = String(actor?.currentRegion || actor?.currentLocation || '');
  const destination = typeof targetItemOrAction === 'object' && typeof targetItemOrAction?.region === 'string' ? String(targetItemOrAction.region).toUpperCase() : '';

  if (lowerTarget.includes('travel')) {
    costKnown = true;
    apCost = getActionPointCost('travel', actor, state?.gameSettings);
    if (destination && fromRegion) {
      moneyCost = computeTravelCostCore({ from: fromRegion, to: destination, talents: kernelTalentsOf(actor?.character), mastery: Array.isArray(actor?.masteryUnlocks) ? actor.masteryUnlocks : [] });
      note = `The base fare from ${fromRegion} to ${destination}; weather, season and standing can move it.`;
    } else {
      moneyCost = computeTravelCostCore({ from: '', to: '', talents: kernelTalentsOf(actor?.character), mastery: Array.isArray(actor?.masteryUnlocks) ? actor.masteryUnlocks : [] });
      note = 'The base fare to a region that is not next door; name the region for its exact fare.';
    }
  } else if (/\b(ap|actions?)\b/.test(lowerTarget)) {
    costKnown = true;
    apCost = 1;
    note = 'One action.';
  } else if (lowerTarget === 'target') {
    note = 'I cannot tell what you want to afford. Name it, for example "Can I afford to travel to VIC?".';
  } else {
    note = `I cannot price "${targetName}" from here. Its price is on its own screen (Shop, Infrastructure or Contracts).`;
  }

  const moneyDeficit = Math.max(0, moneyCost - currentMoney);
  const apDeficit = Math.max(0, apCost - currentAp);
  const resourceDeficits: Record<string, number> = {};

  for (const [resKey, reqQty] of Object.entries(resourceCosts)) {
    const owned = currentResources[resKey] || 0;
    if (owned < reqQty) {
      resourceDeficits[resKey] = reqQty - owned;
    }
  }

  const isAffordable = moneyDeficit === 0 && apDeficit === 0 && Object.keys(resourceDeficits).length === 0;

  let recommendation = undefined;
  if (!isAffordable) {
    if (moneyDeficit > 0) {
      recommendation = `Sell what you are carrying to cover the $${moneyDeficit} gap for ${targetName}.`;
    } else if (apDeficit > 0) {
      recommendation = `You are out of actions for today; end the turn and try again tomorrow.`;
    }
  }

  return {
    actorId,
    target: targetName,
    isAffordable,
    costBreakdown: { moneyCost, resourceCosts, apCost },
    currentAssets: { money: currentMoney, resources: currentResources, ap: currentAp },
    deficit: { moneyDeficit, resourceDeficits, apDeficit },
    recommendation,
    costKnown,
    note
  };
}

/**
 * 8. diagnose_teammate / askGameToolDiagnoseTeammate
 * Inspects teammate state, support requests, contributions, governance votes.
 */
export function askGameToolDiagnoseTeammate(state: any, teammateId: string): DiagnoseTeammateResult {
  const teammate = state?.players?.find((p: any) => p.id === teammateId) || {
    id: teammateId,
    name: `Teammate ${teammateId}`,
    isAi: true,
    role: 'Scout',
    currentLocation: 'NSW',
    money: 1200,
    supplies: 40,
    actionPoints: 2
  };

  const activeSupportRequests: SupportRequestInfo[] = (state?.supportRequests || [])
    .filter((req: any) => req.requestingActorId === teammateId)
    .map((req: any) => ({
      id: req.id,
      type: req.type,
      requestingActorId: teammateId,
      amountOrResource: req.amount || req.resource || 0,
      status: req.status || 'pending'
    }));

  const treasuryContributions = teammate.treasuryContributions ?? 500;
  const recentGovernanceVotes: GovernanceVoteInfo[] = [
    { proposalId: 'prop_01', title: 'Fund Shared Infrastructure in QLD', vote: 'YES', voteWeight: 1.0 }
  ];

  let recommendation = 'Teammate is performing well in target sector.';
  if ((teammate.money ?? 0) < 300) {
    recommendation = 'Teammate cash reserve critical; approve pending treasury transfer request.';
  }

  return {
    teammateId,
    name: teammate.name || `Teammate ${teammateId}`,
    isAi: teammate.isAi ?? true,
    role: teammate.role || 'Member',
    location: teammate.currentLocation || teammate.region || 'NSW',
    statusSummary: {
      money: teammate.money ?? 0,
      supplies: teammate.supplies ?? 0,
      apRemaining: teammate.actionPoints ?? 0,
      healthStatus: (teammate.supplies ?? 0) > 10 ? 'Optimal' : 'Low Supplies'
    },
    activeSupportRequests,
    treasuryContributions,
    recentGovernanceVotes,
    recommendation
  };
}

/**
 * 9. inspect_settings / askGameToolInspectSettings
 * Returns active game settings, directive strength, Co-Pilot mode, action point costs.
 */
export function askGameToolInspectSettings(state: any, gameSettings?: any): InspectSettingsResult {
  const effectiveSettings = { ...(state?.gameSettings || {}), ...(gameSettings || {}) };

  // V10.1 (SECTION 20BH): the registry's own defaults (the old text said 'flexible' / 'recommendations' / a canned AP table), and
  // Co-Pilot reads as 'off' while its master switch is off, whatever mode is stored beside it.
  const directiveStrength = effectiveSettings.directiveStrength || v101AskSettingDefault('directiveStrength');
  const coPilotMode = v101AskSettingCurrent(effectiveSettings, 'coPilotEnabled') === true
    ? String(effectiveSettings.coPilotSettings?.authorityMode || 'off')
    : 'off';
  const apCosts: Record<string, number> = { ...DEFAULT_ACTION_POINT_COSTS, ...(effectiveSettings.actionPointConsumptionSettings?.actionCosts || {}) };

  const settingsSummary = `Active Co-Pilot Mode: '${coPilotMode}'. AI Directive Strength: '${directiveStrength}'. AP limits enabled: ${effectiveSettings.actionLimitsEnabled ?? true}.`;

  return {
    activeSettings: effectiveSettings,
    directiveStrength,
    coPilotMode,
    apCosts,
    settingsSummary
  };
}

/**
 * 10. search_settings / askGameToolSearchSettings
 * Searches settings definitions by keyword, returning matching setting key, current value, default value, and description.
 */
export function askGameToolSearchSettings(gameSettings: any, query: string): SearchSettingsResult {
  const cleanedQuery = (query || '').toLowerCase().trim();
  const matches: MatchedSettingItem[] = [];

  // V10.1 (SECTION 20BH): the defaults and current values come from the game's own registry (v101AskSettingDefault / Current), not
  // typed in here (three of the four were wrong, and Co-Pilot's switch was read from a key it does not live under).
  const knownSettingsCatalog = [
    { key: 'directiveStrength', title: 'AI Directive Strength', category: 'AI', defaultVal: v101AskSettingDefault('directiveStrength'), desc: 'Enforcement strictness for strategic team directives.' },
    { key: 'coPilotEnabled', title: 'Co-Pilot Master Switch', category: 'Automation', defaultVal: v101AskSettingDefault('coPilotEnabled'), desc: 'Enables co-pilot AI decision suggestions and takeover mode.' },
    { key: 'creditScoreEnabled', title: 'Credit Score Engine', category: 'Economy', defaultVal: v101AskSettingDefault('creditScoreEnabled'), desc: 'Enables credit score rating affecting loan interest rates.' },
    { key: 'actionLimitsEnabled', title: 'Action Point Consumption Limits', category: 'Gameplay', defaultVal: v101AskSettingDefault('actionLimitsEnabled'), desc: 'Enforces Action Point budget caps per turn.' }
  ];

  for (const item of knownSettingsCatalog) {
    if (
      !cleanedQuery ||
      item.key.toLowerCase().includes(cleanedQuery) ||
      item.title.toLowerCase().includes(cleanedQuery) ||
      item.category.toLowerCase().includes(cleanedQuery) ||
      item.desc.toLowerCase().includes(cleanedQuery)
    ) {
      matches.push({
        settingKey: item.key,
        title: item.title,
        currentValue: v101AskSettingCurrent(gameSettings, item.key),
        defaultValue: item.defaultVal,
        description: item.desc,
        category: item.category,
        matchedTags: [item.category]
      });
    }
  }

  return {
    query: cleanedQuery,
    totalMatches: matches.length,
    matches
  };
}


/**
 * 11. inspect_automode_plan / askGameToolInspectAutoModePlan
 */
export function askGameToolInspectAutoModePlan(state: any, actorId: string): any {
  const runtime = state?.autoModeRuntime || {};
  const activePlan = runtime.activePlan || null;
  const proposalQueue = runtime.proposalQueue || [];
  const actorProposals = proposalQueue.filter((p: any) => String(p.actorId) === String(actorId));
  const activePackages = runtime.activePackages || [];
  return {
    actorId,
    activePlan,
    proposalCount: actorProposals.length,
    proposals: actorProposals,
    activePackageCount: activePackages.length,
    activePackages,
    autoModeEnabled: Boolean(state?.gameSettings?.autoModeSettings?.autoModeEnabled ?? state?.gameSettings?.autoModeSettings?.enabled ?? false)
  };
}

/**
 * 12. simulate_auto_proposal / askGameToolSimulateAutoProposal
 */
export function askGameToolSimulateAutoProposal(state: any, actorId: string, proposalId?: string): any {
  const runtime = state?.autoModeRuntime || {};
  const proposals = runtime.proposalQueue || [];
  const proposal = proposalId 
    ? proposals.find((p: any) => p.id === proposalId)
    : proposals.find((p: any) => String(p.actorId) === String(actorId)) || proposals[0];

  if (!proposal) {
    return {
      success: false,
      actorId,
      error: 'No proposal available for simulation.'
    };
  }

  const pkg = proposal.proposedPackage || {};
  const estimatedCost = pkg.estimatedCashCost || 0;
  const actor = getActorById(state, actorId) || {};
  const currentCash = (actor as any).money ?? 0;
  const minReserve = calculateEffectiveReserveFloor(actor, state?.gameSettings || {}, state);

  return {
    success: true,
    actorId,
    proposalId: proposal.id,
    packageId: pkg.packageId,
    category: pkg.category,
    estimatedCost,
    currentCash,
    postSimulationCash: currentCash - estimatedCost,
    reserveFloor: minReserve,
    passesReserveCheck: (currentCash - estimatedCost) >= minReserve,
    summary: `Simulated proposal ${proposal.id} for category ${pkg.category} costing $${estimatedCost}.`
  };
}

/**
 * 13. explain_auto_decision / askGameToolExplainAutoDecision
 */
export function askGameToolExplainAutoDecision(state: any, actorId: string, decisionId?: string): any {
  const runtime = state?.autoModeRuntime || {};
  const history = runtime.evaluationHistory || [];
  const entry = decisionId
    ? history.find((h: any) => h.id === decisionId)
    : history.filter((h: any) => String(h.actorId) === String(actorId)).pop() || history[history.length - 1];

  if (!entry) {
    return {
      actorId,
      explanation: 'No historical Auto Mode decision record found for this actor.'
    };
  }

  return {
    actorId,
    decisionId: entry.id,
    status: entry.status,
    performanceState: entry.computedState,
    stageHistory: entry.stageHistory || [],
    explanation: `Auto Mode evaluated actor ${actorId} in state '${entry.computedState}' with final status '${entry.status}'. Total pipeline stages traversed: ${(entry.stageHistory || []).length}.`
  };
}

/**
 * 14. set_automode_goal / askGameToolSetAutoModeGoal
 */
export function askGameToolSetAutoModeGoal(state: any, actorId: string, primaryGoal: string): any {
  const validGoals = ['balanced_strategy', 'wealth_accumulation', 'rapid_expansion', 'crisis_stabilization', 'aggressive_takeover'];
  const targetGoal = validGoals.includes(primaryGoal) ? primaryGoal : 'balanced_strategy';
  
  if (state?.gameSettings?.autoModeSettings) {
    state.gameSettings.autoModeSettings.primaryGoal = targetGoal as any;
  }
  
  return {
    success: true,
    actorId,
    newPrimaryGoal: targetGoal,
    message: `Auto Mode primary strategic goal updated to '${targetGoal}' for actor ${actorId}.`
  };
}

// ----------------------------------------------------------------------------
// UNIFIED TOOL REGISTRY INTERFACE
// ----------------------------------------------------------------------------

/**
 * Unified execution registry mapping tool names to grounded execution functions.
 */
export function executeAskGameTool(
  toolName: string,
  args: Record<string, any> = {},
  gameState: any,
  actorId: string
): AskGameToolExecutionResult {
  const timestamp = Date.now();

  try {
    let result: any = null;
    let normalizedToolName = (toolName || '').toLowerCase().trim();
    if (Object.prototype.hasOwnProperty.call(ASK_GAME_TOOL_DEPENDENCY_ROUTES, normalizedToolName)) {
      const routed = ASK_GAME_TOOL_DEPENDENCY_ROUTES[normalizedToolName];
      if (!routed) {
        return {
          success: false,
          unavailable: true,
          toolName,
          timestamp,
          result: null,
          error: `'${toolName}' has no grounded implementation; Game Intelligence answers this from live game state.`
        };
      }
      normalizedToolName = routed;
    }

    switch (normalizedToolName) {
      case 'validate_action':
      case 'askgametoolvalidateaction':
      case 'asktoolvalidateaction':
        // V10.1 (SECTION 20BH): with no action named there is nothing to check (it used to answer "Action 'undefined' is VALID")
        if (!args.actionId) return { success: false, unavailable: true, toolName, timestamp, result: null, error: 'No action was named, so there is nothing to check.' };
        result = askGameToolValidateAction(gameState, actorId, args.actionId, args.params);
        break;

      case 'diagnose_economy':
      case 'askgametooldiagnoseeconomy':
      case 'asktooldiagnoseeconomy':
        result = askGameToolDiagnoseEconomy(gameState, actorId);
        break;

      case 'rank_next_actions':
      case 'askgametoolranknextactions':
      case 'asktoolranknextactions':
        result = askGameToolRankNextActions(gameState, actorId, args.topN || 3);
        break;

      case 'rank_turn_sequences':
      case 'askgametoolrankturnsequences':
      case 'asktoolrankturnsequences':
        result = askGameToolRankTurnSequences(gameState, actorId, args.sequenceLength || 2);
        break;

      case 'explain_ai_decision':
      case 'askgametoolexplainaidecision':
      case 'asktoolexplainaidecision':
        result = askGameToolExplainAiDecision(gameState, actorId);
        break;

      case 'simulate_action':
      case 'askgametoolsimulateaction':
      case 'asktoolsimulateaction':
        if (!args.action) return { success: false, unavailable: true, toolName, timestamp, result: null, error: 'No action was named, so there is nothing to preview.' }; // V10.1 (SECTION 20BH)
        result = askGameToolSimulateAction(gameState, actorId, args.action);
        break;

      case 'check_affordability':
      case 'askgametoolcheckaffordability':
      case 'asktoolcheckaffordability':
        result = askGameToolCheckAffordability(gameState, actorId, args.targetItemOrAction || args.target);
        break;

      case 'diagnose_teammate':
      case 'askgametooldiagnoseteammate':
      case 'asktooldiagnoseteammate':
        result = askGameToolDiagnoseTeammate(gameState, args.teammateId || actorId);
        break;

      case 'inspect_settings':
      case 'askgametoolinspectsettings':
      case 'asktoolinspectsettings':
        result = askGameToolInspectSettings(gameState, args.gameSettings);
        break;

      case 'search_settings':
      case 'askgametoolsearchsettings':
      case 'asktoolsearchsettings':
        result = askGameToolSearchSettings(args.gameSettings || gameState?.gameSettings, args.query || '');
        break;
      case 'inspect_automode_plan':
      case 'askgametoolinspectautomodeplan':
      case 'asktoolinspectautomodeplan':
        result = askGameToolInspectAutoModePlan(gameState, actorId);
        break;

      case 'simulate_auto_proposal':
      case 'askgametoolsimulateautoproposal':
      case 'asktoolsimulateautoproposal':
        result = askGameToolSimulateAutoProposal(gameState, actorId, args.proposalId);
        break;

      case 'explain_auto_decision':
      case 'askgametoolexplainautodecision':
      case 'asktoolexplainautodecision':
        result = askGameToolExplainAutoDecision(gameState, actorId, args.decisionId);
        break;

      case 'set_automode_goal':
      case 'askgametoolsetautomodegoal':
      case 'asktoolsetautomodegoal':
        result = askGameToolSetAutoModeGoal(gameState, actorId, args.primaryGoal || args.goal || 'balanced_strategy');
        break;


      default:
        return {
          success: false,
          toolName,
          timestamp,
          result: null,
          error: `Unrecognized tool '${toolName}'. Supported tools: validate_action, diagnose_economy, rank_next_actions, rank_turn_sequences, explain_ai_decision, simulate_action, check_affordability, diagnose_teammate, inspect_settings, search_settings.`
        };
    }

    return {
      success: true,
      toolName,
      timestamp,
      result
    };
  } catch (err: any) {
    return {
      success: false,
      toolName,
      timestamp,
      result: null,
      error: `Execution error in tool '${toolName}': ${err?.message || String(err)}`
    };
  }
}

// === ASK THE GAME AI: EVIDENCE BUNDLE & RESPONSE COMPOSER ===

export interface AskGameEntityMatch {
  entityType: AskGameEntityType | string;
  rawText: string;
  matchedValue: string;
  confidence: number;
}

export type GroundedToolResult = AskGameToolExecutionResult;

export interface AskGameEvidenceItem {
  id: string;
  type: 'state_snapshot' | 'tool_output' | 'rule_reference' | 'entity_match' | 'calculation' | string;
  label: string;
  data: any;
  source: string;
  confidence: number;
}

export interface AskGameEvidenceBundle {
  queryId: string;
  timestamp: number;
  intent: AskGameIntent;
  normalizedQuery: string;
  resolvedEntities: AskGameEntityMatch[];
  toolResults: GroundedToolResult[];
  rawStateSnapshots: Record<string, any>;
  confidence: number;
  fallbackUsed: boolean;
  items: AskGameEvidenceItem[];
  // Compatibility fields with early Section 1 draft
  sourceTurn?: number;
  snapshotTimestamp?: number;
  dataPoints?: Array<{
    label: string;
    value: string | number | boolean;
    category?: string;
  }>;
  relevantEntities?: AskGameResolvedEntities;
}

export interface AskGameStatePreviewCard {
  title: string;
  type: 'simulation' | 'affordability' | 'economy' | 'explanation';
  beforeState: Record<string, any>;
  afterState: Record<string, any>;
  diffSummary: string[];
  impactRating: 'positive' | 'neutral' | 'negative' | 'mixed';
}

export interface AskGameResponse {
  responseId: string;
  queryId: string;
  intent: AskGameIntent;
  mainAnswer: string;
  confidence: number;
  evidenceBundle: AskGameEvidenceBundle;
  previewCards: AskGameStatePreviewCard[];
  permissionRequired?: string;
  suggestedFollowUps: string[];
  deepLink?: {
    type: string;
    targetId?: string;
    tab?: string;
  };
  communication?: AiCommunicationResponse;
  pendingTeamPlan?: TeamStrategicPlan;
}

/**
 * Builds a grounded evidence bundle capturing query context, resolved entities, tool execution outputs,
 * and state snapshots for transparent AI answer synthesis.
 */
export function buildAskGameEvidenceBundle(
  queryId: string,
  intent: AskGameIntent,
  normalizedQuery: string,
  resolvedEntities: AskGameEntityMatch[],
  toolResults: GroundedToolResult[],
  gameState: any
): AskGameEvidenceBundle {
  const timestamp = Date.now();
  const items: AskGameEvidenceItem[] = [];

  // Extract raw state snapshot summary
  // V10.1 (SECTION 20BH): the snapshot holds only what the live match really says. It used to fall back to Turn 1, NSW, 3 AP and
  // a 700 credit score whenever a field was missing (and read gameState.currentTurn, which is the string "player"), and the
  // answer printed them as fact. A value the match does not have is now left out, never defaulted.
  const rawStateSnapshots: Record<string, any> = {
    ...v101AskLiveFacts(gameState),
    gameSettings: gameState?.gameSettings || {}
  };

  // 1. Add state snapshot evidence item
  items.push({
    id: `ev_state_${timestamp}`,
    type: 'state_snapshot',
    label: rawStateSnapshots.day !== undefined ? `Live Game State (Day ${rawStateSnapshots.day})` : 'Live Game State',
    data: rawStateSnapshots,
    source: 'GameState',
    confidence: 1.0
  });

  // 2. Add resolved entities evidence items
  if (resolvedEntities && resolvedEntities.length > 0) {
    resolvedEntities.forEach((entity, idx) => {
      items.push({
        id: `ev_entity_${idx}_${timestamp}`,
        type: 'entity_match',
        label: `Entity Match: ${entity.rawText} -> ${entity.matchedValue} (${entity.entityType})`,
        data: entity,
        source: 'EntityResolver',
        confidence: entity.confidence
      });
    });
  }

  // 3. Add tool results evidence items
  let toolSuccessCount = 0;
  if (toolResults && toolResults.length > 0) {
    toolResults.forEach((tr, idx) => {
      if (tr.success) toolSuccessCount++;
      items.push({
        id: `ev_tool_${idx}_${timestamp}`,
        type: 'tool_output',
        label: `Grounded Tool: ${tr.toolName}`,
        data: tr.result ?? tr,
        source: tr.toolName,
        confidence: tr.success ? 1.0 : 0.0
      });
    });
  }

  // Calculate composite bundle confidence
  const intentMetadata = ASK_GAME_INTENT_REGISTRY[intent];
  const intentConfidence = intentMetadata ? 0.9 : 0.5;
  const toolConfidence = (toolResults && toolResults.length > 0) ? (toolSuccessCount / toolResults.length) : 0.85;
  const compositeConfidence = Number(((intentConfidence * 0.4) + (toolConfidence * 0.6)).toFixed(2));

  const fallbackUsed = intent === 'GENERAL_HELP' || (Boolean(toolResults && toolResults.length > 0) && toolSuccessCount === 0);

  return {
    queryId,
    timestamp,
    intent,
    normalizedQuery,
    resolvedEntities: resolvedEntities || [],
    toolResults: toolResults || [],
    rawStateSnapshots,
    confidence: compositeConfidence,
    fallbackUsed,
    items,
    sourceTurn: rawStateSnapshots.turn,
    snapshotTimestamp: timestamp
  };
}

/**
 * Composes a fully-grounded, structured AskGameResponse from an evidence bundle,
 * checking permissions and synthesizing main answer text, preview cards, follow-ups, and deep links.
 */
export function composeAskGameResponse(
  evidenceBundle: AskGameEvidenceBundle,
  gameState: any,
  userPermissions?: string[]
): AskGameResponse {
  const responseId = `resp_${evidenceBundle.queryId}_${Date.now()}`;
  const intent = evidenceBundle.intent;

  // 1. Permission Gate Check
  const requiredPermissionsMap: Partial<Record<AskGameIntent, string>> = {
    SIMULATION_DRY_RUN: 'SIMULATION_EXECUTE',
    SETTINGS_INSPECT: 'SETTINGS_READ',
    SETTINGS_SEARCH: 'SETTINGS_READ',
    GOVERNANCE_INSPECT: 'GOVERNANCE_READ'
  };

  const requiredPerm = requiredPermissionsMap[intent];
  if (requiredPerm && userPermissions && !userPermissions.includes(requiredPerm)) {
    return {
      responseId,
      queryId: evidenceBundle.queryId,
      intent,
      mainAnswer: `Permission Denied: Accessing '${intent}' features requires '${requiredPerm}' permission.`,
      confidence: 1.0,
      evidenceBundle,
      previewCards: [],
      permissionRequired: requiredPerm,
      suggestedFollowUps: ['How do I request permissions?', 'Show my current player status'],
      deepLink: { type: 'tab', tab: 'settings' }
    };
  }

  // V10.1 (SECTION 20BH): the goal explainer only answers goal questions that arrive as GAME_RULES / GENERAL_HELP / ACTION_RECOMMEND
  // and are about the goal itself (anchored phrases). "How do I get a loan?" and "Am I losing money to loan interest?" used to be
  // answered with the tracked-goal text because they contained "how do i get" / "losing".
  const intentLayerAnswer = v101AskIntentLayerApplies(intent, evidenceBundle.normalizedQuery, evidenceBundle.resolvedEntities)
    ? answerIntentLayerQuestion(
        evidenceBundle.normalizedQuery || evidenceBundle.queryId || '',
        gameState,
        gameState?.gameSettings,
        gameState?.player
      )
    : null;
  if (intentLayerAnswer) {
    return {
      responseId,
      queryId: evidenceBundle.queryId,
      intent,
      mainAnswer: `WHAT HAPPENED\n${intentLayerAnswer.whatHappened}\n\nWHY\n${intentLayerAnswer.why}\n\nWHAT CHANGED\n${intentLayerAnswer.whatChanged}\n\nNEXT\n${intentLayerAnswer.next}`,
      confidence: 0.92,
      evidenceBundle,
      previewCards: [],
      suggestedFollowUps: ['What is my current objective?', 'How do I get there?', 'Why am I losing?'],
      deepLink: intentLayerAnswer.navigation?.[0] ? { type: 'tab', tab: intentLayerAnswer.navigation[0].target } : { type: 'tab', tab: 'player' }
    };
  }

  // 2. Synthesize Main Answer Text based on intent and grounded tool outputs
  let mainAnswer = '';
  const previewCards: AskGameStatePreviewCard[] = [];

  const primaryToolResult = evidenceBundle.toolResults?.[0]?.result;

  switch (intent) {
    case 'GAME_RULES':
      mainAnswer = `**Game Rules Guide**: ${ASK_GAME_INTENT_REGISTRY.GAME_RULES.description}\n\nKey details: Turn phases progress sequentially with AP limits. Check settings for active house rules.`;
      break;

    case 'PLAYER_STATUS':
      mainAnswer = v101AskPlayerStatusText(evidenceBundle.rawStateSnapshots); // V10.1 (SECTION 20BH): only the lines the live match can fill in
      break;

    case 'ACTION_VALIDATE':
      if (primaryToolResult && typeof primaryToolResult.valid === 'boolean') {
        // V10.1 (SECTION 20BH): the action by its player-facing name, the cost and what is left in actions
        mainAnswer = primaryToolResult.valid
          ? `'${v101DrawerActionLabel(String(primaryToolResult.actionId))}' is **VALID** and legal to do (it costs ${primaryToolResult.actionCost} action${primaryToolResult.actionCost === 1 ? '' : 's'}; you have ${Number.isFinite(primaryToolResult.apRemaining) ? primaryToolResult.apRemaining : 'unlimited'} left today).`
          : `'${v101DrawerActionLabel(String(primaryToolResult.actionId))}' is **INVALID** right now: ${primaryToolResult.reason}`;
      } else {
        mainAnswer = v101AskNoToolAnswer(evidenceBundle, 'I could not check that action: say what you want to do (for example "Can I travel to VIC?").');
      }
      break;

    case 'ECONOMY_DIAGNOSE':
      if (primaryToolResult) {
        const cashReserve = primaryToolResult.cashReserve ?? 0;
        const insolvencyRiskLevel = primaryToolResult.insolvencyRiskLevel || 'stable';
        mainAnswer = `**Economy Health Diagnosis**:\n- **Financial Score**: ${primaryToolResult.financialScore ?? 0}/100\n- **Cash Reserve**: $${cashReserve.toLocaleString('en-AU')}\n- **Rough income estimate (a rule of thumb, not a forecast)**: $${(primaryToolResult.monthlyNetIncome ?? 0).toLocaleString('en-AU')}\n- **Insolvency Risk**: ${insolvencyRiskLevel.toUpperCase()}\n\n**Recommendations**:\n${(primaryToolResult.recommendations || []).map((r: string) => `- ${r}`).join('\n')}`;

        previewCards.push({
          title: 'Economic Diagnostics Summary',
          type: 'economy',
          beforeState: { cash: cashReserve, debt: primaryToolResult.totalDebt ?? 0 },
          afterState: { financialScore: primaryToolResult.financialScore ?? 0, insolvencyRisk: insolvencyRiskLevel },
          diffSummary: [
            `Financial Health Score: ${primaryToolResult.financialScore ?? 0}/100`,
            `Insolvency Risk: ${insolvencyRiskLevel}`
          ],
          impactRating: (primaryToolResult.financialScore ?? 0) >= 60 ? 'positive' : (primaryToolResult.financialScore ?? 0) >= 40 ? 'neutral' : 'negative'
        });
      } else {
        mainAnswer = v101AskNoToolAnswer(evidenceBundle, 'I could not run the economy check just now.'); // V10.1 (SECTION 20BH): never "scan complete" when nothing ran
      }
      break;

    case 'SIMULATION_DRY_RUN':
      if (primaryToolResult && primaryToolResult.delta) {
        mainAnswer = `**Simulation Preview**:\n${primaryToolResult.delta.summary}`;

        previewCards.push({
          title: `Dry Run: ${primaryToolResult.action?.type || primaryToolResult.action?.actionId || 'Action'}`,
          type: 'simulation',
          beforeState: primaryToolResult.preStateSnapshot || {},
          afterState: primaryToolResult.postStateSnapshot || {},
          diffSummary: primaryToolResult.delta.priced === false
            ? [`Actions: ${primaryToolResult.delta.apCost}`]
            : [
              `Money Delta: $${primaryToolResult.delta.moneyChange}`,
              `Actions: ${primaryToolResult.delta.apCost}`
            ],
          impactRating: primaryToolResult.delta.priced === false ? 'neutral' : primaryToolResult.delta.moneyChange >= 0 ? 'positive' : 'mixed'
        });
      } else {
        mainAnswer = v101AskNoToolAnswer(evidenceBundle, 'Tell me which action to test, for example "What if I travel to VIC?" or "What if I do some work?".'); // V10.1 (SECTION 20BH): was "Dry run completed" with nothing run
      }
      break;

    case 'AFFORDABILITY_CHECK':
      if (primaryToolResult) {
        const currentMoney = primaryToolResult.currentAssets?.money ?? 0;
        const currentAp = primaryToolResult.currentAssets?.ap ?? 0;
        const moneyDeficit = primaryToolResult.deficit?.moneyDeficit ?? 0;
        const apDeficit = primaryToolResult.deficit?.apDeficit ?? 0;
        const moneyCost = primaryToolResult.costBreakdown?.moneyCost ?? 0;
        const apCost = primaryToolResult.costBreakdown?.apCost ?? 0;

        const apWords = Number.isFinite(currentAp) ? `${currentAp} action${currentAp === 1 ? '' : 's'}` : 'unlimited actions';
        mainAnswer = primaryToolResult.costKnown === false
          ? `**I cannot price that from here.** ${primaryToolResult.note || ''}\n\nWhat I can see: you have $${Number(currentMoney).toLocaleString('en-AU')} and ${apWords} left today.` // V10.1 (SECTION 20BH): no invented price
          : primaryToolResult.isAffordable
            ? `**AFFORDABLE**: You have enough cash ($${currentMoney}) and ${apWords} to do '${primaryToolResult.target || 'that'}' (it costs $${moneyCost} and ${apCost} action${apCost === 1 ? '' : 's'}). ${primaryToolResult.note || ''}`.trim()
            : `**NOT AFFORDABLE**: '${primaryToolResult.target || 'that'}' costs $${moneyCost} and ${apCost} action${apCost === 1 ? '' : 's'}; you are short $${moneyDeficit} and ${apDeficit} action${apDeficit === 1 ? '' : 's'}.\n\n*Suggestion*: ${primaryToolResult.recommendation || 'Sell what you are carrying, then try again.'}`;

        previewCards.push({
          title: `Affordability: ${primaryToolResult.target || 'Action'}`,
          type: 'affordability',
          beforeState: primaryToolResult.currentAssets || {},
          afterState: primaryToolResult.costBreakdown || {},
          diffSummary: [
            `Target Cost: $${moneyCost}, ${apCost} AP`,
            `Affordability Status: ${primaryToolResult.isAffordable ? 'PASS' : 'FAIL'}`
          ],
          impactRating: primaryToolResult.isAffordable ? 'positive' : 'negative'
        });
      } else {
        mainAnswer = v101AskNoToolAnswer(evidenceBundle, 'I could not work out that cost just now.'); // V10.1 (SECTION 20BH)
      }
      break;

    case 'ACTION_RECOMMEND':
    case 'SEQUENCE_RECOMMEND':
      if (primaryToolResult?.rankedActions) {
        const topAction = primaryToolResult.rankedActions[0];
        // V10.1 (SECTION 20BH): the action by its player-facing name, and the cost in actions
        mainAnswer = `**Recommended Move**: ${topAction?.label || v101DrawerActionLabel(String(topAction?.actionId || ''))} (costs ${topAction?.apCost ?? 0} action${topAction?.apCost === 1 ? '' : 's'}).\n*Why*: ${topAction?.rationale}${(evidenceBundle.rawStateSnapshots as Record<string, unknown>)?.playRecommended ? '\n(This is the same move the Recommended card on the Play screen shows.)' : ''}`;
      } else if (primaryToolResult?.rankedSequences) {
        const topSeq = primaryToolResult.rankedSequences[0];
        mainAnswer = `**Recommended Sequence**: ${(topSeq?.sequence || []).map((a: string) => v101DrawerActionLabel(a)).join(' ➔ ')} (costs ${topSeq?.totalApCost} actions in all).\n*Why*: ${topSeq?.rationale}`; // V10.1 (SECTION 20BH): names, not engine ids
      } else {
        mainAnswer = v101AskNoToolAnswer(evidenceBundle, 'I have no move to suggest right now. The Recommended action on the Play screen is the best place to look.'); // V10.1 (SECTION 20BH)
      }
      break;

    // V10.1 (SECTION 20BH): intents whose grounded tool now reaches the composer.
    case 'SETTINGS_INSPECT':
    case 'SETTINGS_SEARCH':
      mainAnswer = v101AskSettingsAnswer(primaryToolResult) || v101AskNoToolAnswer(evidenceBundle, 'I could not read the settings just now.');
      break;

    case 'AI_BEHAVIOR_EXPLAIN':
      mainAnswer = primaryToolResult && typeof primaryToolResult.decisionExplanation === 'string'
        ? `**The rival**: ${primaryToolResult.decisionExplanation}`
        : v101AskNoToolAnswer(evidenceBundle, 'The game has not logged an AI decision I can explain yet.');
      break;

    case 'CREDIT_LOAN_STATUS':
      mainAnswer = primaryToolResult && typeof primaryToolResult.cashReserve === 'number'
        ? v101AskLoanText(primaryToolResult, (evidenceBundle.rawStateSnapshots as Record<string, unknown>)?.creditScore)
        : v101AskNoToolAnswer(evidenceBundle, 'I could not read your loans just now. Open Loans from the menu to see them.');
      break;

    default:
      // V10.1 (SECTION 20BH): "Answer synthesized for X using N evidence items" said nothing. If a tool answered, say what it
      // reported; otherwise say plainly that this drawer cannot answer and where the answer lives.
      mainAnswer = v101AskGenericAnswer(evidenceBundle, primaryToolResult);
      break;
  }

  // 3. Contextual Suggested Follow-ups
  const suggestedFollowUps: string[] = [
    `Simulate dry run for current turn`,
    `Diagnose overall economy`,
    `What are the best actions for this turn?`
  ];

  if (evidenceBundle.resolvedEntities?.some(e => e.entityType === 'region')) {
    const reg = evidenceBundle.resolvedEntities.find(e => e.entityType === 'region')?.matchedValue;
    suggestedFollowUps.unshift(`Check infrastructure status in ${reg}`);
  }

  // 4. Construct Deep Link
  const categoryDeepLinkMap: Record<string, { type: string; tab: string }> = {
    economy: { type: 'tab', tab: 'economy' },
    region: { type: 'tab', tab: 'map' },
    status: { type: 'tab', tab: 'player' },
    settings: { type: 'tab', tab: 'settings' },
    rules: { type: 'tab', tab: 'help' }
  };
  const category = ASK_GAME_INTENT_REGISTRY[intent]?.category || 'system';
  // V10.1 (SECTION 20BH): an answer that points at the Intelligence tab opens the drawer's own Intelligence view (the old default 'overview' went nowhere)
  const deepLink = mainAnswer.includes(V101_ASK_INTELLIGENCE_POINTER) ? { type: 'tab', tab: 'intelligence' } : (categoryDeepLinkMap[category] || { type: 'tab', tab: 'overview' });

  const response: AskGameResponse = {
    responseId,
    queryId: evidenceBundle.queryId,
    intent,
    mainAnswer,
    confidence: evidenceBundle.confidence,
    evidenceBundle,
    previewCards,
    suggestedFollowUps,
    deepLink
  };

  return response;
}

// === ASK THE GAME AI: CONVERSATION STATE & ORCHESTRATION ===
// Section 5 provides full query pipeline orchestration and state management
// for the Ask The Game AI system, integrating Sections 1-4 with React components.

// ----------------------------------------------------------------------------
// 1. QUERY PIPELINE ORCHESTRATOR
// ----------------------------------------------------------------------------

let queryIdCounter = 0;

/**
 * End-to-End Query Pipeline Orchestrator.
 * Accepts a raw user query string, executes full normalization, entity resolution,
 * intent classification, grounded tool invocation, evidence compilation, and answer synthesis.
 */
export async function processAskGameQuery(
  rawQuery: string,
  gameState: any,
  userPermissions: string[] = ['SIMULATION_EXECUTE', 'SETTINGS_READ', 'GOVERNANCE_READ']
): Promise<AskGameResponse> {
  return processAskGameQuerySync(rawQuery, gameState, userPermissions);
}

/**
 * V10.1 (SECTION 20BH): the pipeline has no awaits, so it runs as plain code here (processAskGameQuery is its async wrapper, unchanged for callers).
 * The self-tests call this one, which means they run the shipped pipeline itself rather than a copy of it.
 */
export function processAskGameQuerySync(
  rawQuery: string,
  gameState: any,
  userPermissions: string[] = ['SIMULATION_EXECUTE', 'SETTINGS_READ', 'GOVERNANCE_READ']
): AskGameResponse {
  const queryId = `q_${Date.now()}_${(queryIdCounter++).toString(36)}`;
  
  try {
    // 1. Normalize Query
    const normalized = parseAskGameNormalizedQuery(rawQuery);
    
    // 2. Resolve Entities
    const resolvedEntities = resolveAskGameEntities(normalized, gameState);
    
    // Convert resolved entities to array of matches for evidence bundle
    const entityMatches: AskGameEntityMatch[] = [];
    if (resolvedEntities.regions.length > 0) {
      resolvedEntities.regions.forEach(r => entityMatches.push({ entityType: 'region', rawText: r, matchedValue: r, confidence: 0.95 }));
    }
    if (resolvedEntities.resources.length > 0) {
      resolvedEntities.resources.forEach(r => entityMatches.push({ entityType: 'resource', rawText: r, matchedValue: r, confidence: 0.90 }));
    }
    if (resolvedEntities.actors.length > 0) {
      resolvedEntities.actors.forEach(a => entityMatches.push({ entityType: 'actor', rawText: a, matchedValue: a, confidence: 0.90 }));
    }
    if (resolvedEntities.contractIds.length > 0) {
      resolvedEntities.contractIds.forEach(c => entityMatches.push({ entityType: 'contract', rawText: c, matchedValue: c, confidence: 0.85 }));
    }
    if (resolvedEntities.infrastructureTypes.length > 0) {
      resolvedEntities.infrastructureTypes.forEach(i => entityMatches.push({ entityType: 'infrastructure', rawText: i, matchedValue: i, confidence: 0.85 }));
    }
    if (resolvedEntities.relicNames.length > 0) {
      resolvedEntities.relicNames.forEach(r => entityMatches.push({ entityType: 'relic', rawText: r, matchedValue: r, confidence: 0.85 }));
    }
    if (resolvedEntities.settingKeys.length > 0) {
      resolvedEntities.settingKeys.forEach(s => entityMatches.push({ entityType: 'setting', rawText: s, matchedValue: s, confidence: 0.85 }));
    }

    // 3. Classify Intent
    const classification: AskGameClassificationResult = classifyAskGameIntent(normalized);
    const intent = classification.intent;
    const intentMeta = ASK_GAME_INTENT_REGISTRY[intent];

    // 4. Execute Grounded Tool Dependencies
    const toolResults: GroundedToolResult[] = [];
    if (intentMeta && intentMeta.toolDependencies.length > 0) {
      for (const toolName of intentMeta.toolDependencies) {
        // V10.1 (SECTION 20BH): the dry-run, validate and affordability tools need to know WHICH action; it is read from the question
        // (a travel to a named region, a sale, some work ...). With none named they report that instead of guessing.
        const askedAction = v101AskActionFromQuery(normalized.normalizedQuery, resolvedEntities.regions);
        const params: Record<string, any> = {
          region: resolvedEntities.regions[0],
          resource: resolvedEntities.resources[0],
          actorId: resolvedEntities.actors[0],
          contractId: resolvedEntities.contractIds[0],
          infrastructureType: resolvedEntities.infrastructureTypes[0],
          settingKey: resolvedEntities.settingKeys[0],
          rawQuery: rawQuery,
          normalizedQuery: normalized.normalizedQuery,
          query: normalized.normalizedQuery,
          actionId: askedAction?.actionType,
          action: askedAction ? { type: askedAction.actionType, actionId: askedAction.actionType, ...(askedAction.region ? { destination: askedAction.region } : {}) } : undefined,
          target: v101AskAffordabilityTarget(normalized.normalizedQuery, askedAction)
        };
        const toolRes = executeAskGameTool(toolName, params, gameState, resolvedEntities.actors[0] || 'player');
        toolResults.push(toolRes);
      }
    }

    // 5. Build Evidence Bundle
    const evidenceBundle = buildAskGameEvidenceBundle(
      queryId,
      intent,
      normalized.normalizedQuery,
      entityMatches,
      toolResults,
      gameState
    );

    // Add classification item to evidence bundle items
    evidenceBundle.items.unshift({
      id: `ev_class_${Date.now()}`,
      type: 'intent_classification',
      label: `Intent Classified: ${intent} (${Math.round(classification.confidence * 100)}%)`,
      data: classification,
      source: 'IntentClassifier',
      confidence: classification.confidence
    });

    // 6. Compose Structured Response
    const commIntent = classifyCommunicationIntent(rawQuery);
    const memoryAware = isMemoryAwareAskIntent(intent)
      || ((intent === 'GENERAL_HELP' || intent === 'AI_BEHAVIOR_EXPLAIN' || intent === 'ACTION_RECOMMEND')
        && isMemoryAwareAskIntent(commIntent)
        && /\b(remember|rival|plan|predict|playstyle|distrust|respect|help me win|what should we do|current plan)\b/i.test(rawQuery));
    if (memoryAware && gameState?.gameSettings?.aiCommunicationEnabled !== false) {
      const speakerId = gameState?.aiCommunication?.selectedSpeakerId
        || (Array.isArray(gameState?.turnOrder) && gameState.turnOrder.includes('ally_ai') ? 'ally_ai' : 'ai');
      const memories = gameState?.aiMemoriesByActor || {};
      const plans = gameState?.teamStrategicPlansByTeam || {};
      const speakerTeamId = gameState?.actorsById?.[speakerId]?.teamId
        || (speakerId === 'ally_ai' ? 'team_player' : 'team_opponent');
      const viewerTeamId = gameState?.actorsById?.player?.teamId || gameState?.player?.teamId || 'team_player';
      const plan = plans[viewerTeamId] || plans.team_player || null;
      const persistSnap = gameState?.persistentMemorySnapshot;
      const resolvedSpeaker = resolveAiMemoryActorId(speakerId);
      const comm = answerMemoryAwareQuery({
        query: rawQuery,
        speakerActorId: speakerId,
        recipientActorId: 'player',
        turn: Number(gameState?.turnCounter || gameState?.day || 1) || 1,
        memory: memories[resolvedSpeaker],
        memoriesByActor: memories,
        snapshot: buildAuthorizedSnapshotFromGame(gameState, {
          playerCash: gameState?.player?.money,
          teammateCash: gameState?.actorsById?.ally_ai?.money,
          treasuryCash: gameState?.teamsById?.[viewerTeamId]?.treasuryCash ?? gameState?.teamsById?.[viewerTeamId]?.treasury,
          // V10.1 (SECTION 20BH): read from the live deposits and the five-day count; these used to be five fields nothing writes ("authorized*"), so every one was empty
          playerRegions: v101LiveRegionPicture(gameState).playerRegions,
          rivalRegions: v101LiveRegionPicture(gameState).rivalRegions,
          rivalVictoryProgress: rivalMercyProgress(gameState?.dominanceTracker || { player: 0, ai: 0 }, gameState?.selectedMode),
          threatenedRegions: v101LiveRegionPicture(gameState).threatenedRegions,
          lastDecision: gameState?.authorizedLastDecision,
          actors: [
            { id: 'player', teamId: viewerTeamId, kind: 'human', money: gameState?.player?.money },
            { id: speakerId, teamId: speakerTeamId, kind: 'ai', money: gameState?.actorsById?.[speakerId]?.money }
          ]
        }),
        plan,
        persistentPrior: persistSnap?.priorsByActor?.[resolvedSpeaker] || null,
        persistEnabled: isPersistenceConsentActive(loadPersistencePolicy()) && Boolean(gameState?.gameSettings?.aiPersistentMemoryEnabled),
        settings: gameState?.gameSettings,
        viewerTeamId,
        speakerTeamId,
        teammateIds: speakerTeamId === viewerTeamId ? ['player', speakerId] : [speakerId],
        fullInspection: gameState?.gameSettings?.aiMemoryFullInspectionEnabled === true,
        isLiveIntentMatch: gameState?.gameMode === 'game',
        isolatedReplayRuntime: Boolean(gameState?.isolatedReplayRuntime)
      });
      const mapped = communicationToAskGameAnswer(comm);
      evidenceBundle.items.push({
        id: `ev_comm_${Date.now()}`,
        type: 'intent_classification',
        label: `Grounded ${comm.stance} (${comm.kind})`,
        data: comm,
        source: 'AiCommunication',
        confidence: comm.confidence ?? 0.4
      });
      const composed = composeAskGameResponse(evidenceBundle, gameState, userPermissions);
      const pendingTeamPlan = (intent === 'TEAM_PLAN_UPDATE' || commIntent === 'TEAM_PLAN_UPDATE')
        ? parseTeamPlanInstruction(rawQuery, {
            teamId: viewerTeamId || 'team_player',
            createdByActorId: 'player',
            turn: Number(gameState?.turnCounter || 1) || 1,
            assigneeId: speakerTeamId === viewerTeamId ? speakerId : undefined
          })
        : undefined;
      return {
        ...composed,
        intent: isMemoryAwareAskIntent(intent) ? intent : (commIntent as AskGameIntent),
        mainAnswer: mapped.mainAnswer,
        confidence: mapped.confidence,
        suggestedFollowUps: mapped.suggestedFollowUps,
        communication: comm,
        pendingTeamPlan,
        deepLink: { type: 'tab', tab: 'intelligence' }
      };
    }
    const response = composeAskGameResponse(evidenceBundle, gameState, userPermissions);
    return response;

  } catch (err: any) {
    console.error('AskGame AI Orchestrator Error:', err);
    
    // Fallback Error Evidence Bundle
    const fallbackBundle: AskGameEvidenceBundle = {
      queryId,
      timestamp: Date.now(),
      intent: 'GENERAL_HELP',
      normalizedQuery: rawQuery,
      resolvedEntities: [],
      toolResults: [],
      rawStateSnapshots: { ...v101AskLiveFacts(gameState) }, // V10.1 (SECTION 20BH): was { turn: gameState.currentTurn ?? 1 }, which is the string "player" or an invented 1
      confidence: 0.3,
      fallbackUsed: true,
      items: [{
        id: `ev_err_${Date.now()}`,
        type: 'error',
        label: 'Pipeline Execution Exception',
        data: { message: err?.message || String(err) },
        source: 'Orchestrator',
        confidence: 0.0
      }]
    };

    return {
      responseId: `resp_err_${queryId}`,
      queryId,
      intent: 'GENERAL_HELP',
      mainAnswer: `An internal processing error occurred while parsing your request: "${err?.message || 'Unknown error'}". Please select a quick prompt chip or try rephrasing.`,
      confidence: 0.3,
      evidenceBundle: fallbackBundle,
      previewCards: [],
      suggestedFollowUps: ['How do AP points work?', 'Diagnose my economy', 'What are my best turn actions?'],
      deepLink: { type: 'tab', tab: 'help' }
    };
  }
}

// ----------------------------------------------------------------------------
// 2. CONVERSATION STATE HOOK
// ----------------------------------------------------------------------------

export interface UseAskGameAIStateOptions {
  gameState: any;
  setGameState?: (action: GameStateAction) => void;
  gameSettings?: any;
  player?: any;
  isolatedReplayRuntime?: boolean;
  onDeepLinkNavigate?: (deepLink: any) => void;
  /** V10.1 (SECTION 20BH): the play screen's own Recommended action (kept current by the screen), so "what should I do" names the same move the card shows. */
  playRecommendationRef?: { current: unknown };
}

export function useAskGameAIState({ gameState, setGameState, gameSettings, player, isolatedReplayRuntime, onDeepLinkNavigate, playRecommendationRef }: UseAskGameAIStateOptions) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [queryInput, setQueryInput] = useState<string>('');
  const [conversationHistory, setConversationHistory] = useState<AskGameMessage[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [activeResponse, setActiveResponse] = useState<AskGameResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'chat' | 'prompt_chips' | 'history' | 'settings' | 'intelligence'>('chat');
  const [hasUnread, setHasUnread] = useState<boolean>(false);
  const [isVoiceActive, setIsVoiceActive] = useState<boolean>(false);
  const [userPermissions] = useState<string[]>(['SIMULATION_EXECUTE', 'SETTINGS_READ', 'GOVERNANCE_READ']);
  const [drawerSettings, setDrawerSettings] = useState({
    autoScroll: true,
    groundingConfidenceThreshold: 0.7,
    enableVoiceSynthesis: false,
    showPreviewCards: true
  });

  // Toggle Drawer Open/Close
  const toggleDrawer = useCallback(() => {
    setIsOpen(prev => {
      const nextState = !prev;
      if (nextState) setHasUnread(false);
      return nextState;
    });
  }, []);

  // Clear Message History
  const clearHistory = useCallback(() => {
    setConversationHistory([]);
    setActiveResponse(null);
  }, []);

  // Deep Link Navigation Trigger
  const applyDeepLink = useCallback((deepLink: any) => {
    if (!deepLink) return;
    if (onDeepLinkNavigate) {
      onDeepLinkNavigate(deepLink);
    } else {
      console.log('AskGame AI Deep Link Triggered:', deepLink);
    }
  }, [onDeepLinkNavigate]);

  // Submit Query to Pipeline
  const submitQuery = useCallback(async (rawQuery: string): Promise<AskGameResponse> => {
    const trimmed = rawQuery.trim();
    if (!trimmed || isProcessing) {
      return Promise.reject(new Error('Empty query or system busy'));
    }

    const timestamp = Date.now();
    const userMsgId = `msg_user_${timestamp}`;
    
    // Add User Message to History
    const userMsg: AskGameMessage = {
      id: userMsgId,
      sender: 'user',
      timestamp,
      text: trimmed
    };

    setConversationHistory(prev => [...prev, userMsg]);
    setQueryInput('');
    setIsProcessing(true);

    try {
      const queryState = {
        ...gameState,
        gameSettings: gameSettings || gameState?.gameSettings,
        player: player || gameState?.player,
        isolatedReplayRuntime: Boolean(isolatedReplayRuntime),
        // V10.1 (SECTION 20BH): read-only, for this question only (not part of the match state)
        v101PlayRecommendation: playRecommendationRef?.current ?? undefined
      };
      const response = await processAskGameQuery(trimmed, queryState, userPermissions);
      if (shouldEmitLiveCommunication({
        isLiveIntentMatch: gameState?.gameMode === 'game',
        isolatedReplayRuntime: Boolean(isolatedReplayRuntime)
      }) && setGameState) {
        const currentComms = migrateCommunicationState(gameState?.aiCommunication);
        let nextComms = response.communication
          ? appendCommunicationMessage(currentComms, response.communication)
          : currentComms;
        const payload: Record<string, unknown> = {};
        if (response.communication) payload.aiCommunication = nextComms;
        if (response.pendingTeamPlan) {
          const existingPlans = sanitizeTeamStrategicPlansByTeam(gameState?.teamStrategicPlansByTeam);
          payload.teamStrategicPlansByTeam = {
            ...existingPlans,
            [response.pendingTeamPlan.teamId]: response.pendingTeamPlan
          };
        }
        if (Object.keys(payload).length) {
          setGameState({ type: 'LOAD_STATE', payload });
        }
      }
      if (response.deepLink?.tab === 'intelligence') {
        setActiveTab('intelligence');
      }
      
      const aiMsgId = `msg_ai_${Date.now()}`;
      
      // Convert Response to AnswerCard format if needed
      const answerCard: AskGameAnswerCard = {
        id: response.responseId,
        intent: response.intent,
        title: ASK_GAME_INTENT_REGISTRY[response.intent]?.description || response.intent,
        summary: response.mainAnswer.split('\n')[0] || response.mainAnswer,
        bullets: response.previewCards.flatMap(c => c.diffSummary),
        evidenceBundle: response.evidenceBundle,
        suggestedPromptChips: response.suggestedFollowUps
      };

      const aiMsg: AskGameMessage = {
        id: aiMsgId,
        sender: 'ai_assistant',
        timestamp: Date.now(),
        text: response.mainAnswer,
        normalizedQuery: response.evidenceBundle.normalizedQuery,
        classifiedIntent: response.intent,
        confidence: response.confidence,
        resolvedEntities: {
          regions: response.evidenceBundle.resolvedEntities.filter(e => e.entityType === 'region').map(e => e.matchedValue),
          resources: response.evidenceBundle.resolvedEntities.filter(e => e.entityType === 'resource').map(e => e.matchedValue),
          actors: response.evidenceBundle.resolvedEntities.filter(e => e.entityType === 'actor').map(e => e.matchedValue),
          contractIds: response.evidenceBundle.resolvedEntities.filter(e => e.entityType === 'contract').map(e => e.matchedValue),
          infrastructureTypes: response.evidenceBundle.resolvedEntities.filter(e => e.entityType === 'infrastructure').map(e => e.matchedValue),
          relicNames: response.evidenceBundle.resolvedEntities.filter(e => e.entityType === 'relic').map(e => e.matchedValue),
          settingKeys: response.evidenceBundle.resolvedEntities.filter(e => e.entityType === 'setting').map(e => e.matchedValue),
          rawMatches: {}
        },
        answerCard,
        response
      };

      setConversationHistory(prev => [...prev, aiMsg]);
      setActiveResponse(response);
      setIsProcessing(false);

      if (!isOpen) {
        setHasUnread(true);
      }

      return response;
    } catch (err: any) {
      setIsProcessing(false);
      const errorMsg: AskGameMessage = {
        id: `msg_err_${Date.now()}`,
        sender: 'system',
        timestamp: Date.now(),
        text: `Query Execution Error: ${err?.message || 'Failed to complete evaluation'}`,
        isError: true
      };
      setConversationHistory(prev => [...prev, errorMsg]);
      throw err;
    }
  }, [gameState, gameSettings, player, isolatedReplayRuntime, isProcessing, isOpen, userPermissions, setGameState]);

  return {
    isOpen,
    setIsOpen,
    queryInput,
    setQueryInput,
    conversationHistory,
    isProcessing,
    activeResponse,
    activeTab,
    setActiveTab,
    hasUnread,
    setHasUnread,
    isVoiceActive,
    setIsVoiceActive,
    userPermissions,
    drawerSettings,
    setDrawerSettings,
    submitQuery,
    clearHistory,
    toggleDrawer,
    applyDeepLink
  };
}

// === ASK THE GAME AI: UI COMPONENTS & DEEP LINKS ===

// ----------------------------------------------------------------------------
// 1. FLOATING BUTTON COMPONENT
// ----------------------------------------------------------------------------

export interface AskGameFloatingButtonProps {
  isOpen: boolean;
  toggleDrawer: () => void;
  isProcessing?: boolean;
  hasUnread?: boolean;
  unresolvedCount?: number;
}

export const AskGameFloatingButton: React.FC<AskGameFloatingButtonProps> = ({
  isOpen,
  toggleDrawer,
  isProcessing = false,
  hasUnread = false,
  unresolvedCount = 0
}) => {
  const widgetId = "ask_game_floating_button";
  const managerState = useGlobalUISurfaceManager();
  const bounds = managerState.surfaceBounds[widgetId];
  const relocatedPos = bounds?.isRelocated ? bounds.relocatedPos : undefined;

  return (
    <div
      style={{
        zIndex: globalUISurfaceManager.getZIndex(widgetId),
        ...(relocatedPos ? { position: 'fixed', left: `${relocatedPos.x}px`, top: `${relocatedPos.y}px`, bottom: 'auto', right: 'auto' } : {})
      }}
      className="fixed bottom-6 right-6 inline-flex items-center gap-2"
    >
      <button
        onClick={toggleDrawer}
        aria-label="Ask the Game AI Assistant"
        className={`flex items-center gap-2.5 px-4 py-3 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 border ${
          isOpen
            ? 'bg-indigo-700 hover:bg-indigo-600 text-white border-indigo-500 ring-2 ring-indigo-400/50'
            : 'bg-gradient-to-r from-gray-900 via-indigo-950 to-gray-900 hover:from-indigo-900 hover:to-purple-950 text-white border-indigo-500/40 hover:border-indigo-400'
        }`}
      >
        <div className="relative flex items-center justify-center">
          {isProcessing ? (
            <svg className="animate-spin h-5 w-5 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <span className="text-lg animate-pulse">✨</span>
          )}
          {hasUnread && !isOpen && (
            <span className="absolute -top-1.5 -right-1.5 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          )}
        </div>
        
        <span className="font-semibold text-sm tracking-wide bg-gradient-to-r from-indigo-200 via-white to-purple-200 bg-clip-text text-transparent">
          {isOpen ? 'Close AI' : 'Ask Game AI'}
        </span>

        <span className="bg-indigo-900/80 border border-indigo-500/30 text-indigo-200 text-[10px] px-1.5 py-0.5 rounded font-mono uppercase tracking-wider">
          AI
        </span>
      </button>
      <WidgetConflictStatusOverlay widgetId={widgetId} />
    </div>
  );
};

// ----------------------------------------------------------------------------
// 2. CONTEXTUAL PROMPT CHIPS COMPONENT
// ----------------------------------------------------------------------------

export interface AskGamePromptChipsProps {
  onSelectChip: (chipText: string) => void;
  currentRegion?: string;
  currentTurn?: number;
  cashBalance?: number;
}

// V10.1 (SECTION 20BH): no default region / turn. They used to default to "NSW" and "Turn 1", so a drawer opened without
// them (or in any other region) still told the player they were in NSW on turn 1. Unknown now simply shows nothing.
export const AskGamePromptChips: React.FC<AskGamePromptChipsProps> = ({
  onSelectChip,
  currentRegion,
  currentTurn,
  cashBalance
}) => {
  const categories = [
    {
      name: 'Tactical & Actions',
      icon: '⚡',
      chips: [
        'What is my best action right now?',
        'Sequence to win regional dominance',
        'Simulate ending turn now',
        'Can I afford High Speed Rail upgrade?'
      ]
    },
    {
      name: 'Intelligence & Memory',
      icon: '🧠',
      chips: [
        'What do you remember about me?',
        'What has this rival done recently?',
        'Why do you distrust me?',
        'What strategic patterns have you observed?',
        'I predict the rival will contest Victoria next. Do you agree?',
        'What is your current plan, and why?',
        'What changed since yesterday?',
        'Why did you choose that action, and which memories influenced it?',
        'What have you learned about my preferred playstyle?',
        'Help me win. Focus on defending Victoria, but keep building the economy.'
      ]
    },
    {
      name: 'Economy & Market',
      icon: '📈',
      chips: [
        'Diagnose my economy health',
        'What is the price of Gold?',
        'List open regional contracts',
        'Check emergency loan status'
      ]
    },
    {
      name: 'Region & Rules',
      icon: '🗺️',
      chips: [
        currentRegion ? `Tell me about ${currentRegion} region` : 'Tell me about my current region',
        'How do AP points work?',
        'Explain rival AI moves',
        'Check active disaster risk'
      ]
    }
  ];

  return (
    <div className="space-y-3.5 p-3.5 bg-gray-950/60 rounded-xl border border-gray-800/80">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
          <span>💡</span> Suggested Contextual Queries{currentTurn !== undefined ? ` (Day ${currentTurn})` : ''}
        </span>
        {currentRegion && <span className="text-[11px] text-indigo-400 font-mono">Location: {currentRegion}</span>}
      </div>

      {categories.map((cat, idx) => (
        <div key={idx} className="space-y-1.5">
          <div className="text-[11px] font-medium text-gray-500 flex items-center gap-1">
            <span>{cat.icon}</span> {cat.name}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {cat.chips.map((chip, cIdx) => (
              <button
                key={cIdx}
                onClick={() => onSelectChip(chip)}
                className="bg-gray-900/90 hover:bg-indigo-900/60 text-gray-300 hover:text-indigo-100 text-xs px-2.5 py-1.5 rounded-lg border border-gray-800 hover:border-indigo-500/50 transition-all text-left flex items-center gap-1.5 group"
              >
                <span className="text-indigo-400 opacity-60 group-hover:opacity-100">›</span>
                <span>{chip}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

// ----------------------------------------------------------------------------
// 3. DEEP LINK BUTTON COMPONENT
// ----------------------------------------------------------------------------

export interface AskGameDeepLinkButtonProps {
  deepLink?: {
    type: string;
    targetId?: string;
    tab?: string;
  };
  onApplyDeepLink?: (deepLink: any) => void;
  label?: string;
}

export const AskGameDeepLinkButton: React.FC<AskGameDeepLinkButtonProps> = ({
  deepLink,
  onApplyDeepLink,
  label
}) => {
  if (!deepLink) return null;

  const getTabLabel = (tab?: string) => {
    switch (tab) {
      case 'economy': return 'Open Economy & Market Hub';
      case 'map': return 'Open Regional Map';
      case 'player': return 'View Player Stats & Inventory';
      case 'settings': return 'Inspect Game Settings';
      case 'contracts': return 'View Regional Contracts';
      case 'infrastructure': return 'Open Infrastructure Panel';
      case 'expeditions': return 'Open Expeditions & Relics';
      case 'loans': return 'View Credit & Loan Status';
      default: return label || `Jump to ${tab || 'Section'}`;
    }
  };

  const buttonText = label || getTabLabel(deepLink.tab);

  return (
    <button
      onClick={() => onApplyDeepLink && onApplyDeepLink(deepLink)}
      className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-900/80 to-purple-900/80 hover:from-indigo-800 hover:to-purple-800 text-indigo-100 border border-indigo-500/40 hover:border-indigo-400 text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm transition-all"
    >
      <span>↗</span>
      <span>{buttonText}</span>
    </button>
  );
};

// ----------------------------------------------------------------------------
// 4. EVIDENCE ACCORDION TOGGLE COMPONENT
// ----------------------------------------------------------------------------

export interface AskGameEvidenceToggleProps {
  evidenceBundle: AskGameEvidenceBundle;
}

export const AskGameEvidenceToggle: React.FC<AskGameEvidenceToggleProps> = ({ evidenceBundle }) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [selectedItemIdx, setSelectedItemIdx] = useState<number | null>(null);

  const getConfidenceBadgeColor = (confidence: number) => {
    if (confidence >= 0.85) return 'bg-emerald-950 text-emerald-300 border-emerald-800';
    if (confidence >= 0.65) return 'bg-amber-950 text-amber-300 border-amber-800';
    return 'bg-rose-950 text-rose-300 border-rose-800';
  };

  const confidencePct = Math.round((evidenceBundle.confidence ?? 0.85) * 100);

  return (
    <div className="border border-gray-800/90 rounded-xl bg-gray-950/70 overflow-hidden text-xs">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-3 py-2.5 flex items-center justify-between bg-gray-900/80 hover:bg-gray-900 text-gray-300 transition"
      >
        <div className="flex items-center gap-2">
          <span className="text-indigo-400 font-bold">🔍 Grounded Evidence</span>
          <span className="text-gray-500 font-mono">({evidenceBundle.items?.length || 0} Sources)</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-16 bg-gray-800 h-1.5 rounded-full overflow-hidden">
              <div
                className={`h-full ${confidencePct >= 85 ? 'bg-emerald-500' : confidencePct >= 65 ? 'bg-amber-500' : 'bg-rose-500'}`}
                style={{ width: `${confidencePct}%` }}
              ></div>
            </div>
            <span className={`px-1.5 py-0.5 rounded font-mono border text-[10px] ${getConfidenceBadgeColor(evidenceBundle.confidence)}`}>
              {confidencePct}% Match
            </span>
          </div>
          <span className="text-gray-400">{isExpanded ? '▲' : '▼'}</span>
        </div>
      </button>

      {isExpanded && (
        <div className="p-3 space-y-2 border-t border-gray-800/80 divide-y divide-gray-800/50">
          <div className="text-[11px] text-gray-400 flex items-center justify-between pb-1.5">
            <span>Query ID: <code className="text-indigo-300">{evidenceBundle.queryId}</code></span>
            <span>Turn: {evidenceBundle.sourceTurn ?? 1}</span>
          </div>

          <div className="pt-2 space-y-1.5">
            {evidenceBundle.items?.map((item, idx) => (
              <div key={item.id || idx} className="rounded-lg border border-gray-800/80 bg-gray-900/60 p-2 space-y-1">
                <div
                  className="flex items-center justify-between cursor-pointer"
                  onClick={() => setSelectedItemIdx(selectedItemIdx === idx ? null : idx)}
                >
                  <div className="flex items-center gap-2">
                    <span className="bg-gray-800 text-gray-300 px-1.5 py-0.5 rounded text-[10px] font-mono uppercase">
                      {item.source}
                    </span>
                    <span className="font-medium text-gray-200">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500 font-mono text-[10px]">{Math.round(item.confidence * 100)}%</span>
                    <span className="text-gray-400 text-[10px]">{selectedItemIdx === idx ? 'Collapse' : 'Inspect'}</span>
                  </div>
                </div>

                {selectedItemIdx === idx && (
                  <div className="mt-2 p-2 bg-gray-950 rounded border border-gray-800 font-mono text-[11px] text-emerald-400 overflow-x-auto max-h-40">
                    <pre>{JSON.stringify(item.data, null, 2)}</pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ----------------------------------------------------------------------------
// 5. ANSWER CARD COMPONENT
// ----------------------------------------------------------------------------

export interface AskGameAnswerCardProps {
  response: AskGameResponse;
  onApplyDeepLink?: (deepLink: any) => void;
  onSelectChip?: (chipText: string) => void;
}


