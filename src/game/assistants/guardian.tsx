// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { gameSelfTests } from '../core/self-tests-door';
import {
  type AI_DIFFICULTY_PROFILES, BANKRUPTCY_THRESHOLD, CRAFTING_RECIPES, EXTERNAL_TERRITORIES, getBuiltinExpeditionTargets, MAX_INVENTORY, MINIMUM_WAGER,
  PRESET_CAMPAIGN_CHAPTERS, REGIONAL_INVESTMENTS, REGIONS, VERSION_CONSTANTS, WIN_METRIC_PROFILES,
} from '../data/regions-challenges-goods';
import {
  type ActionBlockerExplanation, type AssistanceLevel, type AutomationPreference, type CanonicalGameState, type ChapterObjective,
  checkExpeditionBeatChoiceRequirements, type ComebackAssistanceOutcome, type ContextualRecommendation, type CoPilotExplainMode, type CurrentObjective,
  type DeterminismVerificationReport, type EconomySafetyOutcome, evaluateScenarioObjective, type ExplanationDetailOutcome, findActiveScenario,
  type FlexibleReplayFile, type GameExplanation, getActionPointCost, getRemainingActionPoints, type GoalPath, type GoalPathStep,
  type IntentDecisionCardModel, type IntentGoalOption, type IntentNavAction, type IntentNavTarget, isTravelBlocked, type LedgerBundlePayload,
  type NotificationPriority, type ObjectiveRequirement, type ObjectiveSourceType, type OpponentChallengeOutcome, type PlayerAttentionSnapshot,
  type PlayerTrackedObjective, type RngStreamState, type ScenarioObjective, type SettingsExperienceLevel, validateActionPointRequest, type WinMetric,
} from '../data/types';
import {
  createDefaultAutoModeGlobalSettings, createDefaultCoPilotSettings, createDefaultGameSettings, createDefaultTeamAutoModePolicy, DEFAULT_GAME_SETTINGS,
  SETTINGS_HUB_FIELD_META,
} from '../data/default-settings';
import {
  type AdvancedLoansAccessMode, type AiStrategyLabPreset, type AiStrategyLabScope, captureRngState, computeTeamChallengeScore,
  createInitialDeterministicCounters, GameplayRngRegistry, globalDeterministicCounters, globalRngRegistry, type GlobalUISurfaceManagerState,
  nextActionAttemptId, nextCorrelationId, nextDecisionId, nextLedgerEventId, type NotificationType, pendingReplayDirectorEvents, PIPELINE_STAGE_ORDER,
  type PipelineStageId, type PipelineStageRecord, type PipelineStageStatus, type PipelineTraceRecord, type PostExecutionStateDelta, type PriorityDomain,
  type PriorityMode, restoreRngState, sanitizeAutoHideSettings, SMART_CONTROLLABLE_SETTINGS_REGISTRY, type StandardizedGamePhase, UI_SURFACE_REGISTRY,
  WIN_METRIC_LABELS,
} from '../core/helpers';
import {
  type BalanceSandboxConfig, type BalanceStressIndex, type GameSettingsState, mapDirectorRequestToReplay, type ReplayFile, type SaveGameData,
  simulateBalanceAdjustment, verifyReplayChecksum,
} from '../saves/save-load-replay';
import { type ActorState } from '../rules/actions-and-reducer';
import { calculateNetWorth, selectControlledRegions, selectTeamMoney, selectTeamNetWorth, selectTreasuryBalance } from '../rules/economy-and-teams';
import {
  type CommandCenterBlocker, type CommandCenterExplanation, type CommandCenterOpponentSummary, type CommandCenterOpportunity, type CommandCenterPriority,
  type CommandCenterRecommendation, type CommandCenterRisk, type CommandCenterSettings, type CommandCenterSnapshot, type CommandCenterState,
  type CommandCenterSystemActivity, type CommandCenterTab, type CommandCenterTeamMemberSummary, type CommandCenterTeamSummary,
  type CommandCenterTelemetry, type CommandCenterViewMode, computeCanonicalStateHash, COPILOT_ACTION_CATEGORIES, COPILOT_AUTHORITY_MODES,
  COPILOT_SEVERITIES, type CoPilotActionCategory, type CoPilotAuthorityMode, type CoPilotNotificationCategory, type CoPilotPermissionToggles,
  type CoPilotSettings, type CoPilotSeverity, type CoPilotSpendingCaps, createDefaultCommandCenterState, detectActiveAutoModePreset,
  evaluateCompetitivePositionScore, evaluateTeamCompetitivePositionScore, type ExtendedActorState, type ExtendedGameState, type GameState,
  type GuardianConfirmationToken, type GuardianEvaluationContext, type GuardianEvaluationResult, mapTechnicalSettingsToConceptualMode,
  sanitizeAutoModeGlobalSettings, type SettingsChangeSource,
} from '../rival/decision-systems';
import { consumeGuardianConfirmationToken, validateGuardianConfirmationToken } from '../rival/governance';
import { isSmartSettingsManagedKey } from '../screens/automation-and-advanced';
import {
  type ActionContext, AI_PLANNER_GOAL_KINDS, type AIAction, type AiPlannerGoalKind, type AiPlannerGoalSelection, type AiSituationSnapshot,
  type AiThinkingDepth, evaluateGuardianRiskPipeline, type GroupedInventoryItem, type ScoredTeamAiDecision, type WinConditionContext,
  type WinConditionSummary,
} from '../advice/ask-the-game';
import { COPILOT_EXECUTABLE_STATUSES, isCoPilotManuallyStopped } from './co-pilot';
import {
  addAutoModeLedgerEntry, computeRegionControlStats, evaluateAutoModeTurnStep, formatPayloadValue, getActorById, getActorList, getActorRegionalStanding,
  rollbackAdjustmentPackage, sanitizeRegionDeposits,
} from './command-center';
import {
  SETTINGS_HUB_TAB_LABELS, type SettingsHubChip, type SettingsHubTabId, type SettingsHubTag, type SmartSettingsProfile, TEAM_MODE_ACTION_CATEGORIES,
  type TeamModeActionCategory,
} from './strategy-planner';
import { globalUISurfaceManager, isCriticalNotification, useGlobalUISurfaceManager, WidgetConflictStatusOverlay } from '../screens/shared-parts';
import {
  type ActorAutoModePolicy, applyAutoModePresetConfiguration, AUTO_MODE_PRESETS, type AutoModeAdjustmentOutcome, type AutoModeAdjustmentRecord,
  type AutoModeCategory, type AutoModeDirectorRequest, type AutoModeEvaluationBoundary, type AutoModeEvaluationContext, type AutoModeGlobalSettings,
  type AutoModeIntensity, type AutoModeObservationWindow, type AutoModePerformanceState, type AutoModePermission, type AutoModePresetId,
  type AutoModeProposal, type AutoModeRecommendationNotificationLevel, type AutoModeRuntimeState, type CompetitivePositionComponents,
  computeCounterfactualEvaluations, createDefaultActorAutoModePolicy, createDefaultAutoModeCategoryToggles, createDefaultAutoModeNumericalLimits,
  createDefaultAutoModeRuntimeState, sanitizeActorAutoModePolicy, type TeamAutoModePolicy,
} from './team-oversight';
import { SettingsSlider } from '../screens/settings-hub';
import { type GI3RankingContext, scoreGI3ActionAlignment } from '../advice/game-intelligence-3';
import { nationalPriorityActionAlignment, type NationalPriorityRankingContext } from '../world/national-priorities';
import { economicGeographyActionAlignment, type EconomicGeographyState } from '../world/economic-geography';
import { type NationalStateCapacityState, stateCapacityActionAlignment } from '../world/state-capacity';
import { type NationalPublicFinanceState, publicFinanceActionAlignment } from '../world/public-finance';
import { householdActionAlignment, type NationalHouseholdEconomyState } from '../world/households';
import { fmtMoney, v99BrowserStorage } from '../data/foundations-v99';
import {
  v99DropIncomeWordingForDebt, v99GrandTourView, v99HasSellableGoods, v99IsRolledAction, v99LowLiquidityFloor, v99MatchGoalWithRegionNote,
  v99ObjectiveSystemOff, v99PointsGoalAlignment, v99RegionGoalAlignment, v99RegionOwnerKey, v99WinObjectiveNextStep,
} from '../advice/trustworthy-advice';
import { resolveEffectiveMatchSeed } from '../rival/match-flow';
import { v99RegistrySearchTab } from '../saves/session-safety';
import { v99InventoryCategory, v99ResourceBasePrice } from '../screens/play-screen-v99';
import { isV101Match } from '../data/foundations-v101';
import { V101_COPILOT_CAP_DEFAULT, type V101CoPilotCapInput, v101CoPilotCapMarkTouched, v101CoPilotCapNote, v101CoPilotCapTouched, v101CoPilotShownCap } from '../screens/settings-truth';
import { v101AskIntentLayerKind, v101ObjectiveTokenAlignment } from '../advice/advice-you-can-trust';
import { V101_DOWNLOAD_REVOKE_MS } from '../core/engine-integrity';
import { type V113Hub } from '../screens/settings-layers';
import { isV111Match, type V111AdviceMove, V111AdviceMoveRow, type V111ControlModeBefore, v111GuardianActions } from '../data/foundations-v111';
import { MatchAdviceCard, type MatchOutlook } from '../play/match-outlook';
// </imports>
// ============================================================================
// SECTION 13: GUARDIAN AI
// ============================================================================
export const selectAiPlannerGoals = (snapshot: AiSituationSnapshot): AiPlannerGoalSelection => {
  const secondary: AiPlannerGoalKind[] = [];
  let primary: AiPlannerGoalKind;

  if (snapshot.economicPhase === 'survival') {
    primary = 'survival';
    if (snapshot.missingResourcesForBestRecipe.length === 0 && snapshot.inventory.length > 0) secondary.push('resource_acquisition');
  } else if (snapshot.daysRemaining <= 3) {
    primary = 'winning';
    secondary.push('endgame_preparation');
  } else if (snapshot.opponentMetricValue > snapshot.ownMetricValue * 1.25) {
    primary = 'opponent_disruption';
    const winProfile = WIN_METRIC_PROFILES[snapshot.winCondition] || WIN_METRIC_PROFILES.money;
    secondary.push(winProfile.goalKind === 'regions' ? 'regional_control' : winProfile.goalKind === 'challenges' ? 'winning' : 'available_cash');
  } else if (WIN_METRIC_PROFILES[snapshot.winCondition]?.goalKind === 'regions' && snapshot.regionsControlled === 0) {
    primary = 'regional_control';
  } else if (WIN_METRIC_PROFILES[snapshot.winCondition]?.goalKind === 'challenges') {
    primary = 'winning';
    secondary.push('available_cash');
  } else if (snapshot.missingResourcesForBestRecipe.length > 0) {
    primary = 'resource_acquisition';
    secondary.push('crafting');
  } else if (snapshot.economicPhase === 'compounding') {
    primary = 'net_worth';
    secondary.push('crafting');
  } else {
    primary = 'available_cash';
  }

  // 'teammate_support' is only ever a secondary goal in this phase's rule set (never assigned to
  // primary above), so no primary-collision guard is needed here.
  if (snapshot.teammateIds.length > 0) secondary.push('teammate_support');
  if (!secondary.includes('winning') && primary !== 'winning') secondary.push('winning');

  return { primary, secondary };
};

// AE6: Outcome Prediction — a lightweight, per-candidate expected/worst-case estimate. Pure,
// operates only on the candidate's own already-computed fields (score/data), never re-derives the
// underlying probability/EV math that already lives in getRankedTeamAiDecisions/
// calculateActorChallengeSuccessChance.
interface AiCandidateOutcomePrediction {
  expectedOutcome: string;
  worstCaseOutcome: string;
}
export const predictAiCandidateOutcome = (candidate: ScoredTeamAiDecision): AiCandidateOutcomePrediction => {
  const wager = candidate.data?.wager;
  const successChance = candidate.data?.successChance;
  if (typeof wager === 'number' && typeof successChance === 'number') {
    return {
      expectedOutcome: `${candidate.type}: ${Math.round(successChance * 100)}% chance of succeeding, risking $${wager}.`,
      worstCaseOutcome: `${candidate.type}: fails, losing the $${wager} wagered.`
    };
  }
  const cost = candidate.data?.purchases?.[0]?.cost;
  if (typeof cost === 'number') {
    return {
      expectedOutcome: `${candidate.type}: spends $${cost}, expected to be net-positive over time.`,
      worstCaseOutcome: `${candidate.type}: spends $${cost} with no immediate measurable return.`
    };
  }
  return {
    expectedOutcome: `${candidate.type}: proceeds as intended.`,
    worstCaseOutcome: `${candidate.type}: produces no measurable benefit this turn.`
  };
};

// AE7: Plan Construction — Balanced evaluates up to 2-step plans, Deep up to 3-step (Fast stays
// single-step, matching "only the first step executes immediately" already being true for a
// 1-step plan). Pure: takes an already-ranked candidate list (from Candidate Generation, which
// itself reuses getRankedTeamAiDecisions directly) and picks a short, non-repeating sequence —
// never re-scores or re-ranks anything itself. Skips 'end_turn'/'think' (a plan step should be a
// genuine action) and never repeats the same (type, region/target) pair twice in one plan.
export const constructAiPlan = (candidates: ScoredTeamAiDecision[], depth: AiThinkingDepth): ScoredTeamAiDecision[] => {
  if (candidates.length === 0) return [];
  const maxSteps = depth === 'deep' ? 3 : depth === 'balanced' ? 2 : 1;
  const plan: ScoredTeamAiDecision[] = [];
  const seenSignatures = new Set<string>();
  for (const candidate of candidates) {
    if (plan.length >= maxSteps) break;
    if (candidate.type === 'end_turn' || candidate.type === 'think') continue;
    const signature = `${candidate.type}:${candidate.data?.region || candidate.data?.targetActorId || ''}`;
    if (seenSignatures.has(signature)) continue;
    seenSignatures.add(signature);
    plan.push(candidate);
  }
  if (plan.length === 0) plan.push(candidates[0]);
  return plan;
};

// AE7/AB3: the one shared goal -> relevant-action-category lookup, extracted (pure, behavior-
// preserving refactor) so both the built-in Planner's own fixed-bonus utility evaluator (below)
// and AB3's player-configurable-bonus evaluator read from the identical table — never two
// diverging copies of "which categories serve which goal."
const AI_PLANNER_GOAL_CATEGORY_MAP: Partial<Record<AiPlannerGoalKind, string[]>> = {
  crafting: ['craft'],
  resource_acquisition: ['craft', 'buy_market'],
  regional_control: ['region_deposit', 'travel'],
  teammate_support: ['give_cash', 'give_resource'],
  opponent_disruption: ['sabotage'],
  available_cash: ['sell', 'challenge'],
  net_worth: ['invest', 'buy_equipment'],
  survival: ['sell', 'challenge']
};

// AE7: ONE centralized Utility Evaluation function scoring a whole plan — explicitly NOT a second
// modifier chain layered on top of Classic's own scoring stack. Each step's existing `.score`
// (already the output of the one, unified Classic scoring chain every candidate carries) is summed
// as-is; the only addition here is one flat, bounded per-step bonus when a step's category
// plausibly serves the selected primary/secondary goals — never a per-system multiplier chain.
export const evaluateAiPlanUtility = (plan: ScoredTeamAiDecision[], goals: AiPlannerGoalSelection): number => {
  const relevantCategories = new Set<string>([
    ...(AI_PLANNER_GOAL_CATEGORY_MAP[goals.primary] || []),
    ...goals.secondary.flatMap(g => AI_PLANNER_GOAL_CATEGORY_MAP[g] || [])
  ]);
  return plan.reduce((total, step) => total + (step.score || 0) + (relevantCategories.has(step.type) ? 20 : 0), 0);
};

// AE8: Explanation output — a short, human-readable sentence naming the selected action and the
// goal it serves, plus a plan-length note when the step is part of a multi-step plan. Pure, no
// closures.
export const explainAiPlannerDecision = (selected: ScoredTeamAiDecision, plan: ScoredTeamAiDecision[], goals: AiPlannerGoalSelection): string => {
  const planNote = plan.length > 1 ? ` (step 1 of a ${plan.length}-step plan)` : '';
  return `Chose ${selected.type} to pursue ${goals.primary.replace(/_/g, ' ')}${planNote}.`;
};

// AE4 (Failure Protection): a generic operation-count ceiling any future planner/custom-algorithm
// engine (AE5+/AB+) should consult and enforce internally to bound its own candidate-generation/
// plan-evaluation work. Reserved now, unconsumed by Classic Layered AI (which has no operation-
// counting concept) or by anything else this phase — declared with its final intended meaning so
// later phases don't need a signature/contract change to start using it.
export const AI_DECISION_ENGINE_MAX_OPERATIONS = 500;

// AE4: the one, final, guaranteed-safe decision when every engine (including the mandatory Classic
// Layered AI fallback) has failed to produce anything usable — ends the turn rather than throwing,
// looping, or leaving anything unresolved. Mirrors the exact shape of every other "no legal move"
// decision already used throughout this file (e.g. makeAiDecision's own invalid-state handling).
export const AI_DECISION_ENGINE_SAFE_FALLBACK_DECISION: AIAction = {
  type: 'end_turn',
  description: 'AI decision engine failure — ending turn safely',
  data: null
};

// AE4: a minimal, cheap sanity check on whatever a decision engine returns — never a full
// re-validation of game legality (Action Requirements/Approval/Governor/Vault/Treasury/Sequences/
// cooldowns/game-over checks all still run, completely unchanged, on whatever decision comes out of
// this). This only catches the specific failure modes the roadmap calls out: no decision at all, a
// decision with no type, or an obviously corrupt numeric field (NaN/Infinity/negative) that no
// legitimate engine should ever produce.
export const validateAiEngineDecision = (decision: unknown): { valid: boolean; reason: string } => {
  if (!decision || typeof decision !== 'object') return { valid: false, reason: 'missing or malformed decision' };
  const d = decision as Partial<AIAction> & { data?: any };
  if (typeof d.type !== 'string') return { valid: false, reason: 'missing or malformed decision' };
  const wager = d.data?.wager;
  if (wager !== undefined && (typeof wager !== 'number' || !Number.isFinite(wager) || wager < 0)) {
    return { valid: false, reason: 'invalid wager value' };
  }
  const cost = d.data?.purchases?.[0]?.cost;
  if (cost !== undefined && (typeof cost !== 'number' || !Number.isFinite(cost) || cost < 0)) {
    return { valid: false, reason: 'invalid cost value' };
  }
  return { valid: true, reason: '' };
};

// AB1 (AI Thinking/Algorithm Builder, foundations phase): a closed, non-arbitrary-code schema for
// a player-authored custom decision algorithm. Declared now, uncalled by any real turn-execution
// code path this phase — no code anywhere constructs a real AiAlgorithmConfig yet (no CRUD exists
// until AB6, no stage editors exist until AB2-AB4). configId/revision are the two fields AE1's own
// comment already anticipated ("A custom Algorithm Builder config's own configId (Phase AB+) also
// satisfies this union structurally" / AiDecisionResult.configRevision); a config's own configId
// slots into the existing AiDecisionEngineId union with zero type changes needed there.
export const AI_ALGORITHM_EDITOR_MODES: ('basic' | 'advanced' | 'expert')[] = ['basic', 'advanced', 'expert'];
export type AiAlgorithmEditorMode = 'basic' | 'advanced' | 'expert';
const AI_ALGORITHM_VALIDATION_STATUSES: ('draft' | 'valid' | 'invalid')[] = ['draft', 'valid', 'invalid'];
type AiAlgorithmValidationStatus = 'draft' | 'valid' | 'invalid';
interface AiAlgorithmLastTestResult {
  ranAtDay: number;
  outcomeSummary: string;
  passed: boolean;
}
// AB2: closed, non-arbitrary-code stage schemas for Situation Analysis / Goal Selection /
// Candidate Generation. Each is an inclusion/priority/allow-list over already-existing, already-
// computed data (AiSituationSnapshot's own fields, AiPlannerGoalKind's fixed vocabulary,
// TeamModeActionCategory's fixed vocabulary) — never a place for arbitrary logic or code.
export const AI_ALGORITHM_SITUATION_INFO_SOURCES: AiAlgorithmSituationInfoSource[] = [
  'finances', 'inventory', 'resource_prices', 'weather_events', 'treasury', 'teammates',
  'opponents', 'regional_control', 'remaining_days', 'win_condition'
];
type AiAlgorithmSituationInfoSource = 'finances' | 'inventory' | 'resource_prices' | 'weather_events'
  | 'treasury' | 'teammates' | 'opponents' | 'regional_control' | 'remaining_days' | 'win_condition';
interface AiAlgorithmSituationAnalysisConfig {
  informationSources: AiAlgorithmSituationInfoSource[];
}
interface AiAlgorithmGoalSelectionConfig {
  // 0-100 weight per goal; only AiPlannerGoalKind's own fixed 10-value vocabulary is ever a valid
  // key — never a free-text goal.
  goalPriorities: Partial<Record<AiPlannerGoalKind, number>>;
}
interface AiAlgorithmCandidateGenerationConfig {
  // Empty/absent means "no restriction" (every category getRankedTeamAiDecisions already
  // produces stays eligible) — never an implicit deny-all.
  allowedActionCategories: TeamModeActionCategory[];
}

// AB3: closed, non-arbitrary-code stage schemas for Outcome Prediction / Plan Construction /
// Utility Evaluation. Each parameterizes an already-existing pure function (AE6's
// predictAiCandidateOutcome, AE7's constructAiPlan/evaluateAiPlanUtility) — never a place for
// arbitrary logic.
export const AI_ALGORITHM_RISK_BEHAVIORS: AiAlgorithmRiskBehavior[] = ['conservative', 'balanced', 'aggressive'];
type AiAlgorithmRiskBehavior = 'conservative' | 'balanced' | 'aggressive';
interface AiAlgorithmOutcomePredictionConfig {
  riskBehavior: AiAlgorithmRiskBehavior;
}
// AI_ALGORITHM_MAX_CANDIDATES_CONSIDERED bounds maxCandidatesConsidered so a config can never ask
// for unbounded work — the same "reserve a bounded ceiling now" spirit as AE4's
// AI_DECISION_ENGINE_MAX_OPERATIONS.
export const AI_ALGORITHM_MAX_CANDIDATES_CONSIDERED = 50;
interface AiAlgorithmPlanConstructionConfig {
  planningDepth: AiThinkingDepth;
  // 0/absent means "consider every candidate Candidate Generation produced" — clamped to
  // AI_ALGORITHM_MAX_CANDIDATES_CONSIDERED regardless of what's configured.
  maxCandidatesConsidered: number;
}
interface AiAlgorithmUtilityEvaluationConfig {
  // 0-100, replaces the built-in Planner's own fixed +20 per-step goal-served bonus (AE7) —
  // the built-in Planner itself is untouched and stays hardcoded at 20; this only lets a custom
  // config tune its OWN utility evaluation's bonus magnitude.
  goalServedBonus: number;
}

// AB4: closed, non-arbitrary-code stage schemas for Action Selection / Replanning / Fallback
// Behavior / Explanation Output — the final four stages, completing the 10-stage pipeline.
export const AI_ALGORITHM_ACTION_SELECTION_METHODS: AiAlgorithmActionSelectionMethod[] = ['highest_score', 'highest_utility'];
type AiAlgorithmActionSelectionMethod = 'highest_score' | 'highest_utility';
interface AiAlgorithmActionSelectionConfig {
  // 'highest_score' picks the plan's first step as-is (matches the built-in Planner's AE8
  // behavior); 'highest_utility' re-sorts the plan's own steps by their individual .score before
  // picking the first — never a second scoring pass, purely a selection-order choice over
  // already-computed scores.
  method: AiAlgorithmActionSelectionMethod;
}
interface AiAlgorithmReplanningConfig {
  // When true, the plan is rebuilt fresh every turn rather than continuing a stored multi-step
  // plan (mirrors AE9's own per-actor continuation ref, just toggling whether it's consulted).
  replanEveryTurn: boolean;
}
export const AI_ALGORITHM_FALLBACK_POLICIES: AiAlgorithmFallbackPolicy[] = ['try_next_candidate', 'abandon_immediately'];
type AiAlgorithmFallbackPolicy = 'try_next_candidate' | 'abandon_immediately';
interface AiAlgorithmFallbackBehaviorConfig {
  // What THIS config's own pipeline does when its selected candidate fails pre-execution
  // revalidation (the same check AE9 already performs) — 'try_next_candidate' walks the
  // already-generated candidate list for the next legal one; 'abandon_immediately' hands off to
  // the mandatory AE4 fallback chain (custom -> Planner -> Classic) right away. Neither ever
  // bypasses that mandatory chain — this only decides how much a config tries on its own first.
  onInvalidCandidate: AiAlgorithmFallbackPolicy;
}
export const AI_ALGORITHM_EXPLANATION_DETAIL_LEVELS: AiAlgorithmExplanationDetailLevel[] = ['brief', 'standard', 'verbose'];
type AiAlgorithmExplanationDetailLevel = 'brief' | 'standard' | 'verbose';
interface AiAlgorithmExplanationOutputConfig {
  detailLevel: AiAlgorithmExplanationDetailLevel;
}

export interface AiAlgorithmConfig {
  configId: string;
  revision: number;
  name: string;
  description: string;
  editorMode: AiAlgorithmEditorMode;
  validationStatus: AiAlgorithmValidationStatus;
  lastTestResult: AiAlgorithmLastTestResult | null;
  createdByPlayer: boolean;
  createdDay: number;
  active: boolean;
  // AB2: the first three of the pipeline's stage configs. null = not yet configured (falls back
  // to the built-in Planner's own AE5-AE6 defaults wherever these are consulted). AB3/AB4 add the
  // remaining stage configs as further optional fields — never a breaking change to this interface.
  situationAnalysisConfig: AiAlgorithmSituationAnalysisConfig | null;
  goalSelectionConfig: AiAlgorithmGoalSelectionConfig | null;
  candidateGenerationConfig: AiAlgorithmCandidateGenerationConfig | null;
  // AB3: the next three stage configs. Same null-means-not-yet-configured convention. AB4 adds
  // the final stage configs (Action Selection/Replanning/Fallback Behavior/Explanation Output).
  outcomePredictionConfig: AiAlgorithmOutcomePredictionConfig | null;
  planConstructionConfig: AiAlgorithmPlanConstructionConfig | null;
  utilityEvaluationConfig: AiAlgorithmUtilityEvaluationConfig | null;
  // AB4: the final four stage configs, completing all 10 pipeline stages. Same
  // null-means-not-yet-configured convention as every other stage config on this interface.
  actionSelectionConfig: AiAlgorithmActionSelectionConfig | null;
  replanningConfig: AiAlgorithmReplanningConfig | null;
  fallbackBehaviorConfig: AiAlgorithmFallbackBehaviorConfig | null;
  explanationOutputConfig: AiAlgorithmExplanationOutputConfig | null;
}

// AB1: mirrors sanitizeTeamPlan's exact convention — hard-fail (null) on a missing/wrong-typed
// required string id, every enum field validated against its own closed const array (defaulting
// rather than trusting an unvalidated value), numeric fields clamped, nested object either fully
// valid or dropped to null. Uncalled by any real code path until AB6 gives configs a real CRUD
// surface — this phase only needs the sanitizer to exist so TeamState.algorithmConfigs round-trips
// safely through save/load from day one, exactly like every other "types + sanitizer first" phase.
const sanitizeAiAlgorithmLastTestResult = (value: unknown): AiAlgorithmLastTestResult | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<AiAlgorithmLastTestResult>;
  if (typeof source.ranAtDay !== 'number' || !Number.isFinite(source.ranAtDay)) return null;
  if (typeof source.outcomeSummary !== 'string') return null;
  if (typeof source.passed !== 'boolean') return null;
  return { ranAtDay: Math.max(0, Math.floor(source.ranAtDay)), outcomeSummary: source.outcomeSummary, passed: source.passed };
};
// AB2: each stage config sanitizer follows the identical "hard-fail to null on the wrong shape,
// filter array entries against the closed vocabulary, clamp numbers" convention as every other
// sanitizer in this file — a malformed/legacy stage config becomes null (== "not yet configured",
// the safe default), never a corrupt or partially-trusted object.
const sanitizeAiAlgorithmSituationAnalysisConfig = (value: unknown): AiAlgorithmSituationAnalysisConfig | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<AiAlgorithmSituationAnalysisConfig>;
  if (!Array.isArray(source.informationSources)) return null;
  return { informationSources: source.informationSources.filter((s): s is AiAlgorithmSituationInfoSource => AI_ALGORITHM_SITUATION_INFO_SOURCES.includes(s as AiAlgorithmSituationInfoSource)) };
};
const sanitizeAiAlgorithmGoalSelectionConfig = (value: unknown): AiAlgorithmGoalSelectionConfig | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<AiAlgorithmGoalSelectionConfig>;
  if (!source.goalPriorities || typeof source.goalPriorities !== 'object') return null;
  const goalPriorities: Partial<Record<AiPlannerGoalKind, number>> = {};
  (Object.keys(source.goalPriorities) as AiPlannerGoalKind[]).forEach(key => {
    const rawValue = (source.goalPriorities as unknown as Record<string, number>)[key];
    if (AI_PLANNER_GOAL_KINDS.includes(key) && typeof rawValue === 'number' && Number.isFinite(rawValue)) {
      goalPriorities[key] = Math.max(0, Math.min(100, Math.round(rawValue)));
    }
  });
  return { goalPriorities };
};
const sanitizeAiAlgorithmCandidateGenerationConfig = (value: unknown): AiAlgorithmCandidateGenerationConfig | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<AiAlgorithmCandidateGenerationConfig>;
  if (!Array.isArray(source.allowedActionCategories)) return null;
  return { allowedActionCategories: source.allowedActionCategories.filter((c): c is TeamModeActionCategory => TEAM_MODE_ACTION_CATEGORIES.includes(c as TeamModeActionCategory)) };
};
// AB3: three more stage-config sanitizers, same "hard-fail to null, validate enums against a
// closed array, clamp numbers" convention.
const sanitizeAiAlgorithmOutcomePredictionConfig = (value: unknown): AiAlgorithmOutcomePredictionConfig | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<AiAlgorithmOutcomePredictionConfig>;
  if (!AI_ALGORITHM_RISK_BEHAVIORS.includes(source.riskBehavior as AiAlgorithmRiskBehavior)) return null;
  return { riskBehavior: source.riskBehavior as AiAlgorithmRiskBehavior };
};
const sanitizeAiAlgorithmPlanConstructionConfig = (value: unknown): AiAlgorithmPlanConstructionConfig | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<AiAlgorithmPlanConstructionConfig>;
  if (source.planningDepth !== 'fast' && source.planningDepth !== 'balanced' && source.planningDepth !== 'deep') return null;
  return {
    planningDepth: source.planningDepth,
    maxCandidatesConsidered: typeof source.maxCandidatesConsidered === 'number' && Number.isFinite(source.maxCandidatesConsidered)
      ? Math.max(0, Math.min(AI_ALGORITHM_MAX_CANDIDATES_CONSIDERED, Math.floor(source.maxCandidatesConsidered)))
      : 0
  };
};
const sanitizeAiAlgorithmUtilityEvaluationConfig = (value: unknown): AiAlgorithmUtilityEvaluationConfig | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<AiAlgorithmUtilityEvaluationConfig>;
  if (typeof source.goalServedBonus !== 'number' || !Number.isFinite(source.goalServedBonus)) return null;
  return { goalServedBonus: Math.max(0, Math.min(100, Math.round(source.goalServedBonus))) };
};
// AB4: the final four stage-config sanitizers, same convention.
const sanitizeAiAlgorithmActionSelectionConfig = (value: unknown): AiAlgorithmActionSelectionConfig | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<AiAlgorithmActionSelectionConfig>;
  if (!AI_ALGORITHM_ACTION_SELECTION_METHODS.includes(source.method as AiAlgorithmActionSelectionMethod)) return null;
  return { method: source.method as AiAlgorithmActionSelectionMethod };
};
const sanitizeAiAlgorithmReplanningConfig = (value: unknown): AiAlgorithmReplanningConfig | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<AiAlgorithmReplanningConfig>;
  if (typeof source.replanEveryTurn !== 'boolean') return null;
  return { replanEveryTurn: source.replanEveryTurn };
};
const sanitizeAiAlgorithmFallbackBehaviorConfig = (value: unknown): AiAlgorithmFallbackBehaviorConfig | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<AiAlgorithmFallbackBehaviorConfig>;
  if (!AI_ALGORITHM_FALLBACK_POLICIES.includes(source.onInvalidCandidate as AiAlgorithmFallbackPolicy)) return null;
  return { onInvalidCandidate: source.onInvalidCandidate as AiAlgorithmFallbackPolicy };
};
const sanitizeAiAlgorithmExplanationOutputConfig = (value: unknown): AiAlgorithmExplanationOutputConfig | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<AiAlgorithmExplanationOutputConfig>;
  if (!AI_ALGORITHM_EXPLANATION_DETAIL_LEVELS.includes(source.detailLevel as AiAlgorithmExplanationDetailLevel)) return null;
  return { detailLevel: source.detailLevel as AiAlgorithmExplanationDetailLevel };
};
export const sanitizeAiAlgorithmConfig = (value: unknown): AiAlgorithmConfig | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<AiAlgorithmConfig>;
  if (typeof source.configId !== 'string' || typeof source.name !== 'string') return null;
  return {
    configId: source.configId,
    revision: typeof source.revision === 'number' && Number.isFinite(source.revision) ? Math.max(0, Math.floor(source.revision)) : 0,
    name: source.name,
    description: typeof source.description === 'string' ? source.description : '',
    editorMode: AI_ALGORITHM_EDITOR_MODES.includes(source.editorMode as AiAlgorithmEditorMode) ? (source.editorMode as AiAlgorithmEditorMode) : 'basic',
    validationStatus: AI_ALGORITHM_VALIDATION_STATUSES.includes(source.validationStatus as AiAlgorithmValidationStatus) ? (source.validationStatus as AiAlgorithmValidationStatus) : 'draft',
    lastTestResult: sanitizeAiAlgorithmLastTestResult(source.lastTestResult),
    createdByPlayer: typeof source.createdByPlayer === 'boolean' ? source.createdByPlayer : true,
    createdDay: typeof source.createdDay === 'number' && Number.isFinite(source.createdDay) ? Math.max(0, Math.floor(source.createdDay)) : 0,
    active: typeof source.active === 'boolean' ? source.active : false,
    situationAnalysisConfig: sanitizeAiAlgorithmSituationAnalysisConfig(source.situationAnalysisConfig),
    goalSelectionConfig: sanitizeAiAlgorithmGoalSelectionConfig(source.goalSelectionConfig),
    candidateGenerationConfig: sanitizeAiAlgorithmCandidateGenerationConfig(source.candidateGenerationConfig),
    outcomePredictionConfig: sanitizeAiAlgorithmOutcomePredictionConfig(source.outcomePredictionConfig),
    planConstructionConfig: sanitizeAiAlgorithmPlanConstructionConfig(source.planConstructionConfig),
    utilityEvaluationConfig: sanitizeAiAlgorithmUtilityEvaluationConfig(source.utilityEvaluationConfig),
    actionSelectionConfig: sanitizeAiAlgorithmActionSelectionConfig(source.actionSelectionConfig),
    replanningConfig: sanitizeAiAlgorithmReplanningConfig(source.replanningConfig),
    fallbackBehaviorConfig: sanitizeAiAlgorithmFallbackBehaviorConfig(source.fallbackBehaviorConfig),
    explanationOutputConfig: sanitizeAiAlgorithmExplanationOutputConfig(source.explanationOutputConfig)
  };
};
export const sanitizeAiAlgorithmConfigs = (value: unknown): AiAlgorithmConfig[] => {
  if (!Array.isArray(value)) return [];
  return value.map(sanitizeAiAlgorithmConfig).filter((config): config is AiAlgorithmConfig => Boolean(config)).slice(-30);
};

// PI1: mirrors sanitizeAiAlgorithmConfig's defensive-normalize style — hard-fail (null) on a
// missing/wrong-typed required id, closed-union checks for stageId/status, numeric fields
// re-checked with typeof/isFinite, capped array lengths.
const PIPELINE_STAGE_STATUSES: PipelineStageStatus[] = ['passed', 'modified', 'blocked', 'skipped', 'inactive'];
const sanitizePipelineStageRecord = (value: unknown): PipelineStageRecord | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<PipelineStageRecord>;
  if (!PIPELINE_STAGE_ORDER.includes(source.stageId as PipelineStageId)) return null;
  if (!PIPELINE_STAGE_STATUSES.includes(source.status as PipelineStageStatus)) return null;
  return {
    stageId: source.stageId as PipelineStageId,
    status: source.status as PipelineStageStatus,
    summary: typeof source.summary === 'string' ? source.summary : '',
    relatedId: typeof source.relatedId === 'string' ? source.relatedId : undefined,
    timestamp: typeof source.timestamp === 'number' && Number.isFinite(source.timestamp) ? source.timestamp : Date.now()
  };
};
const sanitizePostExecutionStateDelta = (value: unknown): PostExecutionStateDelta | undefined => {
  if (!value || typeof value !== 'object') return undefined;
  const source = value as Partial<PostExecutionStateDelta>;
  const numOrZero = (n: unknown) => typeof n === 'number' && Number.isFinite(n) ? n : 0;
  return {
    moneyBefore: numOrZero(source.moneyBefore),
    moneyAfter: numOrZero(source.moneyAfter),
    inventoryCountBefore: numOrZero(source.inventoryCountBefore),
    inventoryCountAfter: numOrZero(source.inventoryCountAfter),
    regionBefore: typeof source.regionBefore === 'string' ? source.regionBefore : '',
    regionAfter: typeof source.regionAfter === 'string' ? source.regionAfter : '',
    winMetricBefore: numOrZero(source.winMetricBefore),
    winMetricAfter: numOrZero(source.winMetricAfter)
  };
};
const sanitizePipelineTraceRecord = (value: unknown): PipelineTraceRecord | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<PipelineTraceRecord>;
  if (typeof source.decisionId !== 'string' || typeof source.actorId !== 'string' || typeof source.teamId !== 'string') return null;
  return {
    decisionId: source.decisionId,
    actorId: source.actorId,
    teamId: source.teamId,
    day: typeof source.day === 'number' && Number.isFinite(source.day) ? Math.max(0, Math.floor(source.day)) : 0,
    turn: typeof source.turn === 'number' && Number.isFinite(source.turn) ? Math.max(0, Math.floor(source.turn)) : 0,
    correlationChainId: typeof source.correlationChainId === 'string' ? source.correlationChainId : undefined,
    stages: Array.isArray(source.stages)
      ? source.stages.map(sanitizePipelineStageRecord).filter((s): s is PipelineStageRecord => Boolean(s)).slice(0, PIPELINE_STAGE_ORDER.length)
      : [],
    stateDelta: sanitizePostExecutionStateDelta(source.stateDelta),
    timestamp: typeof source.timestamp === 'number' && Number.isFinite(source.timestamp) ? source.timestamp : Date.now()
  };
};
export const PIPELINE_TRACES_MAX = 200;
export const sanitizePipelineTraceRecords = (value: unknown): PipelineTraceRecord[] => {
  if (!Array.isArray(value)) return [];
  return value.map(sanitizePipelineTraceRecord).filter((r): r is PipelineTraceRecord => Boolean(r)).slice(-PIPELINE_TRACES_MAX);
};

// AB5: the 9 named starting presets, mirroring SEQUENCE_TEMPLATES/instantiateSequenceTemplate's
// exact precedent (Phase F5) — a flat, id-keyed Record of non-player-authored definitions, plus a
// pure instantiateX(id) that stamps out a fresh runtime object (new configId, createdByPlayer:
// false, active: false) and returns null for an unrecognized id. Uncalled by any real UI yet (no
// CRUD exists until AB6) — written now so the definitions themselves are reviewable.
interface AiAlgorithmTemplateDefinition {
  label: string;
  description: string;
  editorMode: AiAlgorithmEditorMode;
  situationAnalysisConfig: AiAlgorithmSituationAnalysisConfig | null;
  goalSelectionConfig: AiAlgorithmGoalSelectionConfig | null;
  candidateGenerationConfig: AiAlgorithmCandidateGenerationConfig | null;
  outcomePredictionConfig: AiAlgorithmOutcomePredictionConfig | null;
  planConstructionConfig: AiAlgorithmPlanConstructionConfig | null;
  utilityEvaluationConfig: AiAlgorithmUtilityEvaluationConfig | null;
  actionSelectionConfig: AiAlgorithmActionSelectionConfig | null;
  replanningConfig: AiAlgorithmReplanningConfig | null;
  fallbackBehaviorConfig: AiAlgorithmFallbackBehaviorConfig | null;
  explanationOutputConfig: AiAlgorithmExplanationOutputConfig | null;
}
export const AI_ALGORITHM_TEMPLATES: Record<string, AiAlgorithmTemplateDefinition> = {
  balanced_planner: {
    label: 'Balanced Planner',
    description: 'An even mix of survival, cash, and net worth goals with no single-category bias — a reasonable general-purpose starting point.',
    editorMode: 'basic',
    situationAnalysisConfig: null,
    goalSelectionConfig: { goalPriorities: { survival: 40, available_cash: 40, net_worth: 40 } },
    candidateGenerationConfig: null,
    outcomePredictionConfig: { riskBehavior: 'balanced' },
    planConstructionConfig: { planningDepth: 'balanced', maxCandidatesConsidered: 0 },
    utilityEvaluationConfig: { goalServedBonus: 20 },
    actionSelectionConfig: { method: 'highest_score' },
    replanningConfig: { replanEveryTurn: false },
    fallbackBehaviorConfig: { onInvalidCandidate: 'try_next_candidate' },
    explanationOutputConfig: { detailLevel: 'standard' }
  },
  aggressive_competitor: {
    label: 'Aggressive Competitor',
    description: 'Prioritizes winning and disrupting the opponent, tolerates higher risk, and plans multiple steps ahead.',
    editorMode: 'basic',
    situationAnalysisConfig: null,
    goalSelectionConfig: { goalPriorities: { winning: 80, opponent_disruption: 60 } },
    candidateGenerationConfig: { allowedActionCategories: ['sabotage', 'challenge', 'travel', 'region_deposit'] },
    outcomePredictionConfig: { riskBehavior: 'aggressive' },
    planConstructionConfig: { planningDepth: 'deep', maxCandidatesConsidered: 0 },
    utilityEvaluationConfig: { goalServedBonus: 30 },
    actionSelectionConfig: { method: 'highest_utility' },
    replanningConfig: { replanEveryTurn: false },
    fallbackBehaviorConfig: { onInvalidCandidate: 'try_next_candidate' },
    explanationOutputConfig: { detailLevel: 'verbose' }
  },
  financial_survivor: {
    label: 'Financial Survivor',
    description: 'Prioritizes staying solvent above all else — conservative risk, cash-generating actions only, short planning horizon.',
    editorMode: 'basic',
    situationAnalysisConfig: { informationSources: ['finances', 'treasury'] },
    goalSelectionConfig: { goalPriorities: { survival: 90, available_cash: 50 } },
    candidateGenerationConfig: { allowedActionCategories: ['sell', 'challenge', 'support', 'request_team_funds'] },
    outcomePredictionConfig: { riskBehavior: 'conservative' },
    planConstructionConfig: { planningDepth: 'fast', maxCandidatesConsidered: 0 },
    utilityEvaluationConfig: { goalServedBonus: 15 },
    actionSelectionConfig: { method: 'highest_score' },
    replanningConfig: { replanEveryTurn: true },
    fallbackBehaviorConfig: { onInvalidCandidate: 'try_next_candidate' },
    explanationOutputConfig: { detailLevel: 'standard' }
  },
  long_term_investor: {
    label: 'Long-Term Investor',
    description: 'Prioritizes growing net worth through investments and equipment, plans deep, and avoids reckless risk.',
    editorMode: 'basic',
    situationAnalysisConfig: null,
    goalSelectionConfig: { goalPriorities: { net_worth: 90, resource_acquisition: 30 } },
    candidateGenerationConfig: { allowedActionCategories: ['invest', 'buy_equipment', 'craft', 'buy_market'] },
    outcomePredictionConfig: { riskBehavior: 'conservative' },
    planConstructionConfig: { planningDepth: 'deep', maxCandidatesConsidered: 0 },
    utilityEvaluationConfig: { goalServedBonus: 25 },
    actionSelectionConfig: { method: 'highest_score' },
    replanningConfig: { replanEveryTurn: false },
    fallbackBehaviorConfig: { onInvalidCandidate: 'try_next_candidate' },
    explanationOutputConfig: { detailLevel: 'standard' }
  },
  challenge_specialist: {
    label: 'Challenge Specialist',
    description: 'Focuses almost entirely on taking challenges for cash, tolerating higher risk for a higher expected payoff.',
    editorMode: 'basic',
    situationAnalysisConfig: null,
    goalSelectionConfig: { goalPriorities: { available_cash: 80, survival: 30 } },
    candidateGenerationConfig: { allowedActionCategories: ['challenge'] },
    outcomePredictionConfig: { riskBehavior: 'aggressive' },
    planConstructionConfig: { planningDepth: 'balanced', maxCandidatesConsidered: 0 },
    utilityEvaluationConfig: { goalServedBonus: 20 },
    actionSelectionConfig: { method: 'highest_utility' },
    replanningConfig: { replanEveryTurn: true },
    fallbackBehaviorConfig: { onInvalidCandidate: 'try_next_candidate' },
    explanationOutputConfig: { detailLevel: 'standard' }
  },
  regional_controller: {
    label: 'Regional Controller',
    description: 'Prioritizes gaining and holding regional control, favoring deposits and travel toward contested regions.',
    editorMode: 'basic',
    situationAnalysisConfig: { informationSources: ['regional_control', 'opponents'] },
    goalSelectionConfig: { goalPriorities: { regional_control: 90 } },
    candidateGenerationConfig: { allowedActionCategories: ['region_deposit', 'travel', 'cashout_region'] },
    outcomePredictionConfig: { riskBehavior: 'balanced' },
    planConstructionConfig: { planningDepth: 'deep', maxCandidatesConsidered: 0 },
    utilityEvaluationConfig: { goalServedBonus: 25 },
    actionSelectionConfig: { method: 'highest_score' },
    replanningConfig: { replanEveryTurn: false },
    fallbackBehaviorConfig: { onInvalidCandidate: 'try_next_candidate' },
    explanationOutputConfig: { detailLevel: 'standard' }
  },
  team_support_planner: {
    label: 'Team Support Planner',
    description: 'Prioritizes helping teammates over its own individual gains — transfers, contributions, and coordination.',
    editorMode: 'basic',
    situationAnalysisConfig: { informationSources: ['teammates', 'treasury'] },
    goalSelectionConfig: { goalPriorities: { teammate_support: 90, survival: 20 } },
    candidateGenerationConfig: { allowedActionCategories: ['support', 'contribute_treasury'] },
    outcomePredictionConfig: { riskBehavior: 'conservative' },
    planConstructionConfig: { planningDepth: 'balanced', maxCandidatesConsidered: 0 },
    utilityEvaluationConfig: { goalServedBonus: 25 },
    actionSelectionConfig: { method: 'highest_score' },
    replanningConfig: { replanEveryTurn: false },
    fallbackBehaviorConfig: { onInvalidCandidate: 'try_next_candidate' },
    explanationOutputConfig: { detailLevel: 'standard' }
  },
  endgame_finisher: {
    label: 'Endgame Finisher',
    description: 'Prioritizes converting holdings into whatever the win condition needs as the game nears its end, with a deep, aggressive plan.',
    editorMode: 'basic',
    situationAnalysisConfig: { informationSources: ['remaining_days', 'win_condition'] },
    goalSelectionConfig: { goalPriorities: { winning: 90, endgame_preparation: 70 } },
    candidateGenerationConfig: { allowedActionCategories: ['sell', 'cashout_region', 'challenge'] },
    outcomePredictionConfig: { riskBehavior: 'aggressive' },
    planConstructionConfig: { planningDepth: 'deep', maxCandidatesConsidered: 0 },
    utilityEvaluationConfig: { goalServedBonus: 30 },
    actionSelectionConfig: { method: 'highest_utility' },
    replanningConfig: { replanEveryTurn: true },
    fallbackBehaviorConfig: { onInvalidCandidate: 'try_next_candidate' },
    explanationOutputConfig: { detailLevel: 'verbose' }
  },
  experimental_template: {
    label: 'Experimental Template',
    description: 'A blank starting point with every stage left unconfigured — falls back to the built-in Planner\'s own defaults everywhere until you customize it.',
    editorMode: 'expert',
    situationAnalysisConfig: null,
    goalSelectionConfig: null,
    candidateGenerationConfig: null,
    outcomePredictionConfig: null,
    planConstructionConfig: null,
    utilityEvaluationConfig: null,
    actionSelectionConfig: null,
    replanningConfig: null,
    fallbackBehaviorConfig: null,
    explanationOutputConfig: null
  }
};
export const instantiateAiAlgorithmTemplate = (templateId: string, day: number): AiAlgorithmConfig | null => {
  const template = AI_ALGORITHM_TEMPLATES[templateId];
  if (!template) return null;
  return {
    configId: nextDecisionId(globalDeterministicCounters, 'algo'),
    revision: 0,
    name: template.label,
    description: template.description,
    editorMode: template.editorMode,
    validationStatus: 'draft',
    lastTestResult: null,
    createdByPlayer: false,
    createdDay: Math.max(0, Math.floor(day)),
    active: false,
    situationAnalysisConfig: template.situationAnalysisConfig,
    goalSelectionConfig: template.goalSelectionConfig,
    candidateGenerationConfig: template.candidateGenerationConfig,
    outcomePredictionConfig: template.outcomePredictionConfig,
    planConstructionConfig: template.planConstructionConfig,
    utilityEvaluationConfig: template.utilityEvaluationConfig,
    actionSelectionConfig: template.actionSelectionConfig,
    replanningConfig: template.replanningConfig,
    fallbackBehaviorConfig: template.fallbackBehaviorConfig,
    explanationOutputConfig: template.explanationOutputConfig
  };
};

// AB7: safe-activation validation gate. Pure, reuses the exact same closed vocabularies the
// sanitizers already validate against (AI_ALGORITHM_MAX_CANDIDATES_CONSIDERED, AI_PLANNER_GOAL_KINDS,
// TEAM_MODE_ACTION_CATEGORIES, AI_ALGORITHM_SITUATION_INFO_SOURCES) rather than inventing a second
// set of bounds. Errors block activation; warnings are informational only. Since this schema has no
// stage-to-stage jump/reference pointers (unlike Sequences' fallbackJumpToStepId), there is nothing
// structurally capable of forming a cycle — "circular-stage detection" is a stated non-issue for this
// schema shape, not silently skipped.
interface AiAlgorithmValidationResult { errors: string[]; warnings: string[]; }
export const validateAiAlgorithmConfig = (config: AiAlgorithmConfig): AiAlgorithmValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!config.name || !config.name.trim()) errors.push('Config must have a name.');
  if (config.situationAnalysisConfig?.informationSources?.some(s => !AI_ALGORITHM_SITUATION_INFO_SOURCES.includes(s))) {
    errors.push('Situation Analysis references an unsupported information source.');
  }
  if (config.goalSelectionConfig?.goalPriorities) {
    const unknownGoals = Object.keys(config.goalSelectionConfig.goalPriorities).filter(k => !AI_PLANNER_GOAL_KINDS.includes(k as AiPlannerGoalKind));
    if (unknownGoals.length > 0) errors.push('Goal Selection references an unsupported goal kind.');
  }
  if (config.candidateGenerationConfig?.allowedActionCategories?.some(c => !TEAM_MODE_ACTION_CATEGORIES.includes(c))) {
    errors.push('Candidate Generation references an unsupported action category.');
  }
  if (config.planConstructionConfig) {
    const cap = config.planConstructionConfig.maxCandidatesConsidered;
    // 0 is the documented "consider every candidate" sentinel (see constructAiAlgorithmPlan),
    // so the valid range is {0} union [1, AI_ALGORITHM_MAX_CANDIDATES_CONSIDERED], not just [1, N].
    if (typeof cap !== 'number' || !Number.isFinite(cap) || cap < 0 || cap > AI_ALGORITHM_MAX_CANDIDATES_CONSIDERED) {
      errors.push(`Plan Construction's max candidates considered must be 0 (unlimited) or between 1 and ${AI_ALGORITHM_MAX_CANDIDATES_CONSIDERED}.`);
    }
  }
  if (config.utilityEvaluationConfig) {
    const bonus = config.utilityEvaluationConfig.goalServedBonus;
    if (typeof bonus !== 'number' || !Number.isFinite(bonus) || bonus < 0 || bonus > 100) {
      errors.push("Utility Evaluation's goal-served bonus must be between 0 and 100.");
    }
  }
  const allStagesNull = !config.situationAnalysisConfig && !config.goalSelectionConfig && !config.candidateGenerationConfig
    && !config.outcomePredictionConfig && !config.planConstructionConfig && !config.utilityEvaluationConfig
    && !config.actionSelectionConfig && !config.replanningConfig && !config.fallbackBehaviorConfig && !config.explanationOutputConfig;
  if (allStagesNull) {
    warnings.push('No stages are configured yet — this algorithm will fall back to the built-in Planner at every stage.');
  }
  return { errors, warnings };
};

// AB2: the three stage-evaluator functions, one per stage config. All three are pure, reuse
// existing computed data rather than re-deriving anything, and are uncalled by any real
// turn-execution path this phase — no custom-algorithm execution engine exists yet to invoke them
// (that wiring, once AB6's CRUD gives players a way to create/activate a config, is later-phase
// work, stated explicitly rather than silently assumed). Written now, reviewable now, exactly like
// every "engine adapter written but uncalled" precedent used earlier in the AE track.

// Situation Analysis stage: an inclusion-only summary over AiSituationSnapshot's own fields — never
// a second data-collection pass. `null`/empty config means "include everything," matching the
// built-in Planner's own AE5 default.
export const summarizeAiAlgorithmSituation = (config: AiAlgorithmSituationAnalysisConfig | null, snapshot: AiSituationSnapshot): string => {
  const sources = config?.informationSources?.length ? config.informationSources : AI_ALGORITHM_SITUATION_INFO_SOURCES;
  const parts: string[] = [`Day ${snapshot.day}, ${snapshot.daysRemaining} days remaining.`];
  if (sources.includes('finances')) parts.push(`$${Math.round(snapshot.spendableCash)} spendable, ${snapshot.economicPhase} phase.`);
  if (sources.includes('inventory')) parts.push(`Inventory: ${snapshot.inventory.length ? snapshot.inventory.join(', ') : 'empty'}.`);
  if (sources.includes('resource_prices')) parts.push(`Tracking ${Object.keys(snapshot.resourcePrices).length} resource prices.`);
  if (sources.includes('weather_events')) parts.push(`Weather: ${snapshot.weather}, ${snapshot.activeEventCount} active event(s).`);
  if (sources.includes('treasury') && snapshot.treasuryAvailable !== null) parts.push(`Treasury available: $${Math.round(snapshot.treasuryAvailable)}.`);
  if (sources.includes('teammates')) parts.push(`${snapshot.teammateIds.length} teammate(s).`);
  if (sources.includes('opponents')) parts.push(`${snapshot.opponentIds.length} opponent(s).`);
  if (sources.includes('regional_control')) parts.push(`Regions controlled: ${snapshot.regionsControlled}.`);
  if (sources.includes('win_condition')) parts.push(`${snapshot.winCondition}: ${Math.round(snapshot.ownMetricValue)} vs opponent ${Math.round(snapshot.opponentMetricValue)}.`);
  return parts.join(' ');
};

// Goal Selection stage: when the player has configured explicit weights, primary = the
// highest-weighted goal (ties broken by AI_PLANNER_GOAL_KINDS' own declared order), secondary =
// every other nonzero-weighted goal (highest first). Falls back to the built-in Planner's own
// selectAiPlannerGoals (AE5) — reused, never re-derived — whenever no weights are configured.
export const selectAiAlgorithmGoals = (config: AiAlgorithmGoalSelectionConfig | null, snapshot: AiSituationSnapshot): AiPlannerGoalSelection => {
  const weighted = AI_PLANNER_GOAL_KINDS
    .map(kind => ({ kind, weight: config?.goalPriorities?.[kind] || 0 }))
    .filter(entry => entry.weight > 0)
    .sort((a, b) => b.weight - a.weight);
  if (weighted.length === 0) return selectAiPlannerGoals(snapshot);
  return { primary: weighted[0].kind, secondary: weighted.slice(1).map(entry => entry.kind) };
};

// Candidate Generation stage: a thin allow-list filter over the SAME candidates
// generatePlannerCandidates (AE6) already produced via getRankedTeamAiDecisions — never a second
// candidate-generation pass. Empty/absent allowedActionCategories means "no restriction."
export const filterAiAlgorithmCandidates = (config: AiAlgorithmCandidateGenerationConfig | null, candidates: ScoredTeamAiDecision[]): ScoredTeamAiDecision[] => {
  if (!config?.allowedActionCategories?.length) return candidates;
  const allowed = new Set(config.allowedActionCategories);
  return candidates.filter(candidate => allowed.has(candidate.type as TeamModeActionCategory));
};

// AB3: three more pure stage-evaluator functions, same "uncalled by any real turn-execution path
// this phase" status as AB2's — each parameterizes an already-existing AE6/AE7 pure function
// rather than re-deriving its logic.

// Outcome Prediction stage: reuses predictAiCandidateOutcome (AE6) verbatim for the actual
// expected/worst-case text, adding only an interpretive risk note driven by the configured
// behavior — never a second probability/EV calculation.
export const predictAiAlgorithmCandidateOutcome = (config: AiAlgorithmOutcomePredictionConfig | null, candidate: ScoredTeamAiDecision): AiCandidateOutcomePrediction & { riskNote: string } => {
  const base = predictAiCandidateOutcome(candidate);
  const behavior = config?.riskBehavior || 'balanced';
  const riskNote = behavior === 'conservative'
    ? `Conservative: weighs the worst case (${base.worstCaseOutcome}) heavily before proceeding.`
    : behavior === 'aggressive'
    ? `Aggressive: favors the expected upside (${base.expectedOutcome}) even if the worst case is costly.`
    : `Balanced: weighs expected and worst-case outcomes evenly.`;
  return { ...base, riskNote };
};

// Plan Construction stage: reuses constructAiPlan (AE7) verbatim, only parameterizing its depth
// input and, per maxCandidatesConsidered, truncating the candidate list BEFORE handing it to
// constructAiPlan — never re-implementing plan-building logic.
export const constructAiAlgorithmPlan = (config: AiAlgorithmPlanConstructionConfig | null, candidates: ScoredTeamAiDecision[]): ScoredTeamAiDecision[] => {
  const depth = config?.planningDepth || 'balanced';
  const limit = config?.maxCandidatesConsidered && config.maxCandidatesConsidered > 0
    ? Math.min(config.maxCandidatesConsidered, AI_ALGORITHM_MAX_CANDIDATES_CONSIDERED)
    : candidates.length;
  return constructAiPlan(candidates.slice(0, limit), depth);
};

// Utility Evaluation stage: identical shape to evaluateAiPlanUtility (AE7), reading the SAME
// shared AI_PLANNER_GOAL_CATEGORY_MAP — the only difference is a player-configurable bonus
// magnitude in place of the built-in Planner's own fixed +20 (which stays untouched).
export const evaluateAiAlgorithmPlanUtility = (config: AiAlgorithmUtilityEvaluationConfig | null, plan: ScoredTeamAiDecision[], goals: AiPlannerGoalSelection): number => {
  const bonus = typeof config?.goalServedBonus === 'number' ? Math.max(0, Math.min(100, config.goalServedBonus)) : 20;
  const relevantCategories = new Set<string>([
    ...(AI_PLANNER_GOAL_CATEGORY_MAP[goals.primary] || []),
    ...goals.secondary.flatMap(g => AI_PLANNER_GOAL_CATEGORY_MAP[g] || [])
  ]);
  return plan.reduce((total, step) => total + (step.score || 0) + (relevantCategories.has(step.type) ? bonus : 0), 0);
};

// AB4: the final four pure stage-evaluator functions, completing the 10-stage pipeline. Same
// "uncalled by any real turn-execution path this phase" status as AB2/AB3's — no custom-algorithm
// execution engine exists yet to invoke any of these.

// Action Selection stage: 'highest_score' takes the plan's own first step as-is (the built-in
// Planner's own AE8 behavior); 'highest_utility' re-sorts the SAME plan's steps by their already-
// computed .score before picking the first — a selection-order choice over existing scores, never
// a second scoring pass.
export const selectAiAlgorithmAction = (config: AiAlgorithmActionSelectionConfig | null, plan: ScoredTeamAiDecision[]): ScoredTeamAiDecision | null => {
  if (plan.length === 0) return null;
  if (config?.method === 'highest_utility') {
    return [...plan].sort((a, b) => (b.score || 0) - (a.score || 0))[0];
  }
  return plan[0];
};

// Fallback Behavior stage: given the already-generated candidate list and the one that just
// failed pre-execution revalidation (the same check AE9 already performs), either walk the list
// for the next legal candidate or signal "abandon" so the caller hands off to the mandatory AE4
// fallback chain (custom -> Planner -> Classic) immediately. Never itself bypasses that chain.
export const resolveAiAlgorithmFallbackCandidate = (config: AiAlgorithmFallbackBehaviorConfig | null, candidates: ScoredTeamAiDecision[], invalidCandidate: ScoredTeamAiDecision): ScoredTeamAiDecision | null => {
  if ((config?.onInvalidCandidate || 'try_next_candidate') === 'abandon_immediately') return null;
  const nextIndex = candidates.indexOf(invalidCandidate) + 1;
  return candidates[nextIndex] || null;
};

// Explanation Output stage: reuses explainAiPlannerDecision (AE8) verbatim for the standard
// sentence, only varying how much is appended around it — never a second explanation generator.
export const explainAiAlgorithmDecision = (config: AiAlgorithmExplanationOutputConfig | null, selected: ScoredTeamAiDecision, plan: ScoredTeamAiDecision[], goals: AiPlannerGoalSelection): string => {
  const base = explainAiPlannerDecision(selected, plan, goals);
  const detailLevel = config?.detailLevel || 'standard';
  if (detailLevel === 'brief') return `Chose ${selected.type}.`;
  if (detailLevel === 'verbose') {
    return `${base} Secondary goals considered: ${goals.secondary.length ? goals.secondary.join(', ') : 'none'}. Score: ${Math.round(selected.score || 0)}.`;
  }
  return base;
};

export const NOTIFICATION_TYPES_ALL: NotificationType[] = [
  'ai_travel', 'ai_sabotage', 'ai_trade', 'ai_challenge',
  'resource_buy', 'resource_sell', 'crafting', 'market',
  'control_gain', 'control_lost', 'deposit', 'cashout',
  'proposal_received', 'proposal_accepted', 'proposal_declined',
  'proposal_completed', 'counter_proposal', 'task_completion',
  'challenge_result', 'level_up', 'system', 'copilot'
];

export const NOTIFICATION_GROUPS: Record<string, NotificationType[]> = {
  ai_actions: ['ai_travel', 'ai_sabotage', 'ai_trade', 'ai_challenge', 'copilot'],
  resource_updates: ['resource_buy', 'resource_sell', 'crafting', 'market'],
  region_control: ['control_gain', 'control_lost', 'deposit', 'cashout'],
  negotiation_events: ['proposal_received', 'proposal_accepted', 'proposal_declined', 'proposal_completed', 'counter_proposal', 'task_completion'],
  challenge_results: ['challenge_result'],
  level_ups: ['level_up'],
  system_messages: ['system']
};

export const PRIORITY_DOMAIN_LABELS: Record<PriorityDomain, string> = {
  adaptive_ai: 'Adaptive AI',
  directives: 'Directives',
  economy: 'Economy',
  support: 'Support',
  region_control: 'Region Control',
  sabotage: 'Sabotage',
  market_modifiers: 'Market Modifiers',
  equipment: 'Equipment',
  investments: 'Investments',
  negotiation: 'Negotiation',
  special_abilities: 'Special Abilities',
  survival: 'Survival',
  loans: 'Loans',
  tour: 'Grand Tour',
  finale: 'Finale',
  contracts: 'Contracts',
  crises: 'Crises',
  expeditions: 'Expeditions',
  infrastructure: 'Infrastructure',
  relics: 'Relics',
  memory: 'Memory'
};

export const NOTIFICATION_GROUP_DESCRIPTIONS: Record<string, string> = {
  ai_actions: 'AI-related turns, trades, sabotage, and travel.',
  resource_updates: 'Market buys, sells, crafting, and resource price updates.',
  region_control: 'Deposits, cash-out, control gains, and control losses.',
  negotiation_events: 'Proposals, counters, accept/decline, and task completion.',
  challenge_results: 'Challenge wins, failures, and challenge outcome notices.',
  level_ups: 'Level ups and milestone announcements.',
  system_messages: 'General rules, settings, and informational system notices.'
};

export const ADVANCED_LOAN_ACCESS_OPTIONS: Array<{ value: AdvancedLoansAccessMode; label: string; description: string }> = [
  { value: 'player_only', label: 'Player Only', description: 'Advanced Loans apply only to human-controlled actors.' },
  { value: 'ai_only', label: 'AI Only', description: 'Advanced Loans apply only to AI-controlled actors.' },
  { value: 'both', label: 'Both', description: 'Advanced Loans apply to both AI-controlled and human-controlled actors.' }
];

export const SETTING_PRIORITY_MODE_OPTIONS: Array<{ value: PriorityMode; label: string; description: string }> = [
  { value: 'balanced', label: 'Balanced', description: 'Keep major systems steady and avoid noisy stacking.' },
  { value: 'adaptive', label: 'Adaptive', description: 'Re-rank influences from live game pressure and comeback state.' },
  { value: 'manual', label: 'Manual', description: 'Use the priority weights you assign to the major AI systems.' }
];

export const AI_STRATEGY_LAB_SCOPE_OPTIONS: Array<{ value: AiStrategyLabScope; label: string }> = [
  { value: 'standard_only', label: 'Standard Human VS AI only' },
  { value: 'team_only', label: 'Team Mode only' },
  { value: 'standard_and_team', label: 'Standard + Team Mode' }
];

export const AI_STRATEGY_LAB_PRESET_OPTIONS: Array<{ value: AiStrategyLabPreset; label: string }> = [
  { value: 'classic', label: 'Classic' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'smarter_teammate', label: 'Smarter Teammate' },
  { value: 'aggressive_opponent', label: 'Aggressive Opponent' },
  { value: 'safe_saver', label: 'Safe Saver' },
  { value: 'resource_trader', label: 'Resource Trader' },
  { value: 'challenge_hunter', label: 'Challenge Hunter' },
  { value: 'chaos_mode', label: 'Chaos Mode' }
];


export interface AutoModeSimplePanelProps {
  gameSettings: GameSettingsState;
  trackedSetGameSettings: (source: SettingsChangeSource, section: string, updater: (prev: GameSettingsState) => GameSettingsState) => void;
  themeStyles: any;
}

export const AutoModeSimplePanelComponent: React.FC<AutoModeSimplePanelProps> = React.memo(({
  gameSettings,
  trackedSetGameSettings,
  themeStyles
}) => {
  const autoModeSettings = gameSettings?.autoModeSettings || createDefaultAutoModeGlobalSettings();
  const activePreset = detectActiveAutoModePreset(autoModeSettings);
  const [onboardingStep, setOnboardingStep] = React.useState<number>(autoModeSettings.autoModeOnboardingComplete ? -1 : 0);

  const updateAutoMode = (updater: (prev: AutoModeGlobalSettings) => AutoModeGlobalSettings) => {
    if (typeof trackedSetGameSettings === 'function') {
      trackedSetGameSettings("direct_player_change", "Auto Mode Settings", (prev) => {
        const currentAuto = prev?.autoModeSettings || createDefaultAutoModeGlobalSettings();
        const updatedAuto = updater({ ...currentAuto });
        return {
          ...(prev || {}),
          autoModeSettings: sanitizeAutoModeGlobalSettings(updatedAuto)
        };
      });
    }
  };

  const applyPreset = (presetId: AutoModePresetId) => {
    if (presetId === 'custom') return;
    updateAutoMode(prev => applyAutoModePresetConfiguration(prev, presetId));
  };

  const CATEGORY_DESCRIPTIONS: Partial<Record<AutoModeCategory, { label: string; icon: string; desc: string }>> = {
    economic: { label: 'Economic', icon: '💰', desc: 'Resource generation, cash yield multipliers, liquidity support' },
    progression: { label: 'Progression', icon: '📈', desc: 'Objective weights, catch-up milestones, level progression' },
    regional: { label: 'Regional', icon: '🗺️', desc: 'Regional standing adjustments, contract priority' },
    infrastructure: { label: 'Infrastructure', icon: '🏗️', desc: 'Action budget delta, infrastructure project discounts' },
    expedition: { label: 'Expedition', icon: '🧭', desc: 'Expedition risk mitigation, movement speed' },
    equipment: { label: 'Equipment', icon: '🛡️', desc: 'Gear durability protection, equipment cost reduction' },
    risk_management: { label: 'Risk Management', icon: '🎲', desc: 'RNG luck mitigation floor, disaster buffer' }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900/60 border border-slate-700/60 shadow-md">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xl">🤖</span>
            <h3 className="text-lg font-bold text-slate-100">Auto Mode Master Toggle</h3>
            <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${autoModeSettings.autoModeEnabled ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-slate-700 text-slate-400'}`}>
              {autoModeSettings.autoModeEnabled ? 'ACTIVE' : 'DISABLED'}
            </span>
          </div>
          <p className="text-xs text-slate-400 max-w-xl">
            Auto Mode monitors player and team performance, then recommends or applies approved strategy and assistance adjustments to keep the game understandable, competitive, and engaging.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={autoModeSettings.autoModeEnabled}
          aria-label="Auto Mode Master Switch"
          onClick={() => updateAutoMode(prev => {
            const turningOn = !prev.autoModeEnabled;
            return {
              ...prev,
              enabled: turningOn,
              autoModeEnabled: turningOn,
              autoModeOnboardingComplete: turningOn ? prev.autoModeOnboardingComplete : prev.autoModeOnboardingComplete
            };
          })}
          className={`px-5 py-2.5 rounded-lg font-bold transition-all text-sm flex items-center gap-2 ${
            autoModeSettings.autoModeEnabled
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/40'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600'
          }`}
        >
          {autoModeSettings.autoModeEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      {autoModeSettings.autoModeEnabled && !autoModeSettings.autoModeOnboardingComplete && (
        <div className="p-4 rounded-xl bg-indigo-950/50 border border-indigo-700/50 space-y-3">
          <h4 className="font-bold text-sm text-indigo-100">Auto Mode setup</h4>
          <p className="text-xs text-slate-300">
            Auto Mode can monitor players and AI actors, recommend strategic changes, or automatically adjust approved systems. You remain in control of which actors and categories it may manage. This is not human autopilot unless you enable that separately.
          </p>
          {onboardingStep <= 0 && <p className="text-xs text-slate-400">1. Who should Auto Mode manage? Use the actor toggles below.</p>}
          {onboardingStep === 1 && <p className="text-xs text-slate-400">2. Choose Recommend for approval prompts, or Full Adaptive to auto-apply for permitted AI.</p>}
          {onboardingStep === 2 && <p className="text-xs text-slate-400">3. Intensity controls how strongly and how often it intervenes.</p>}
          {onboardingStep === 3 && <p className="text-xs text-slate-400">4. Numerical assistance stays off unless you enable it. No free money by default.</p>}
          {onboardingStep >= 4 && <p className="text-xs text-slate-400">5. Detailed transparency is recommended so every change is explainable.</p>}
          <button
            type="button"
            className="px-3 py-1.5 text-xs rounded bg-indigo-600 text-white"
            onClick={() => {
              if (onboardingStep >= 4) {
                updateAutoMode(prev => ({ ...prev, autoModeOnboardingComplete: true }));
                setOnboardingStep(-1);
              } else {
                setOnboardingStep(onboardingStep + 1);
              }
            }}
          >
            {onboardingStep >= 4 ? 'Finish setup' : 'Next'}
          </button>
        </div>
      )}

      {autoModeSettings.autoModeEnabled && (
        <>
          <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-sm text-slate-200 flex items-center gap-1.5">
                <span>🎯 Intent-Based Presets</span>
              </label>
              <span className="text-xs px-2 py-0.5 rounded bg-indigo-900/50 text-indigo-300 border border-indigo-700/50">
                Active: {activePreset === 'custom' ? 'Custom Tuning' : AUTO_MODE_PRESETS[activePreset]?.name}
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              {(['off', 'recommendations_only', 'help_me_learn', 'balanced_match', 'competitive_ai', 'casual', 'director_experience', 'developer_audit'] as AutoModePresetId[]).map(presetId => {
                const isSelected = activePreset === presetId;
                const info = AUTO_MODE_PRESETS[presetId];
                if (!info) return null;
                return (
                  <button
                    key={presetId}
                    type="button"
                    role="button"
                    aria-pressed={isSelected}
                    aria-label={`Select intent preset: ${info.name}`}
                    onClick={() => applyPreset(presetId)}
                    className={`p-3 rounded-lg border text-left transition-all text-xs flex flex-col justify-between ${
                      isSelected
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-100 shadow-md'
                        : 'bg-slate-800/40 border-slate-700/60 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="font-bold mb-1 flex items-center justify-between">
                      <span>{info.name}</span>
                      {isSelected && <span className="text-indigo-400">✓</span>}
                    </div>
                    <p className="text-[11px] text-slate-400 leading-tight">{info.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-3">
            <label className="font-semibold text-sm text-slate-200">Who should Auto Mode manage?</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {[
                { id: 'human', label: 'Manage Human Player', ids: ['player', '0'] },
                { id: 'friendly', label: 'Manage Friendly AI', ids: ['ally_ai'] },
                { id: 'opponent', label: 'Manage Opponent AI', ids: ['ai', 'enemy_ai_2', '1'] }
              ].map(group => {
                const enabled = group.ids.some(id => autoModeSettings.actorPolicies?.[id]?.enabled !== false && autoModeSettings.actorPolicies?.[id]?.permissionMode !== 'locked');
                return (
                  <label key={group.id} className="flex items-center justify-between p-2.5 rounded bg-slate-800/40 border border-slate-700/50 text-xs text-slate-200">
                    <span>{group.label}</span>
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={e => updateAutoMode(prev => {
                        const nextPolicies = { ...(prev.actorPolicies || {}) };
                        const perm = e.target.checked ? (group.id === 'human' ? 'recommend' : 'full_adaptive') : 'locked';
                        group.ids.forEach(id => {
                          nextPolicies[id] = sanitizeActorAutoModePolicy({
                            ...(nextPolicies[id] || createDefaultActorAutoModePolicy(id)),
                            actorId: id,
                            enabled: e.target.checked,
                            permission: perm,
                            permissionMode: perm,
                            allowAutomaticActionExecution: false
                          });
                        });
                        return { ...prev, actorPolicies: nextPolicies };
                      })}
                      className="accent-sky-500 cursor-pointer"
                    />
                  </label>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-sm text-slate-200 flex items-center gap-1">
                  ⚡ Intensity Level
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'gentle', label: 'Gentle', desc: 'Infrequent, small adjustments after a lasting gap is confirmed.' },
                  { id: 'balanced', label: 'Balanced', desc: 'Monitors meaningful differences and makes moderate, infrequent adjustments.' },
                  { id: 'responsive', label: 'Responsive', desc: 'Faster reaction once a persistent gap is confirmed.' },
                  { id: 'director', label: 'Director', desc: 'Actively maintains pacing and competitiveness across the match.' }
                ].map(item => (
                  <button
                    key={item.id}
                    type="button"
                    role="button"
                    aria-pressed={(autoModeSettings.intensity === item.id || (autoModeSettings.intensity === 'subtle' && item.id === 'gentle') || (autoModeSettings.intensity === 'standard' && item.id === 'balanced') || (autoModeSettings.intensity === 'aggressive' && item.id === 'responsive') || (autoModeSettings.intensity === 'dynamic' && item.id === 'director'))}
                    aria-label={`Select intensity level: ${item.label}`}
                    onClick={() => updateAutoMode(prev => ({ ...prev, intensity: item.id as AutoModeIntensity }))}
                    className={`p-2.5 rounded-lg border text-left text-xs transition-all ${
                      (autoModeSettings.intensity === item.id || (autoModeSettings.intensity === 'subtle' && item.id === 'gentle') || (autoModeSettings.intensity === 'standard' && item.id === 'balanced') || (autoModeSettings.intensity === 'aggressive' && item.id === 'responsive') || (autoModeSettings.intensity === 'dynamic' && item.id === 'director'))
                        ? 'bg-amber-500/20 border-amber-500 text-amber-200 font-semibold'
                        : 'bg-slate-800/30 border-slate-700/50 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="font-semibold text-xs">{item.label}</div>
                    <div className="text-[10px] text-slate-400">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-sm text-slate-200 flex items-center gap-1">
                  🛡️ Global Permission Mode
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'locked', label: 'Locked', desc: 'Monitoring only; no changes' },
                  { id: 'observe', label: 'Observe', desc: 'Log observations silently' },
                  { id: 'recommend', label: 'Recommend', desc: 'Require human approval prompts' },
                  { id: 'full_adaptive', label: 'Full Adaptive', desc: 'Auto-apply authorized changes' }
                ].map(item => (
                  <button
                    key={item.id}
                    type="button"
                    role="button"
                    aria-pressed={(autoModeSettings.permission === item.id || autoModeSettings.permissionMode === item.id || (autoModeSettings.permissionMode === 'recommend_only' && item.id === 'recommend') || (autoModeSettings.permissionMode === 'full_auto' && item.id === 'full_adaptive'))}
                    aria-label={`Select global permission mode: ${item.label}`}
                    onClick={() => updateAutoMode(prev => ({ ...prev, permission: item.id as AutoModePermission, permissionMode: item.id as AutoModePermission }))}
                    className={`p-2.5 rounded-lg border text-left text-xs transition-all ${
                      (autoModeSettings.permission === item.id || autoModeSettings.permissionMode === item.id || (autoModeSettings.permissionMode === 'recommend_only' && item.id === 'recommend') || (autoModeSettings.permissionMode === 'full_auto' && item.id === 'full_adaptive'))
                        ? 'bg-sky-500/20 border-sky-500 text-sky-200 font-semibold'
                        : 'bg-slate-800/30 border-slate-700/50 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="font-semibold text-xs">{item.label}</div>
                    <div className="text-[10px] text-slate-400">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-900/40 border border-slate-800 text-xs text-slate-200">
              <span>Human changes require approval</span>
              <input
                type="checkbox"
                checked={autoModeSettings.requireApprovalForHumanChanges !== false}
                onChange={e => updateAutoMode(prev => ({ ...prev, requireApprovalForHumanChanges: e.target.checked }))}
                className="accent-sky-500 cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-900/40 border border-slate-800 text-xs text-slate-200">
              <span>Allow direct numerical assistance</span>
              <input
                type="checkbox"
                checked={autoModeSettings.allowNumericalModifiers === true}
                onChange={e => updateAutoMode(prev => ({ ...prev, allowNumericalModifiers: e.target.checked }))}
                className="accent-sky-500 cursor-pointer"
              />
            </label>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-sm text-slate-200 flex items-center gap-1">
                  🔔 Recommendation Notification Level
                </label>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {[
                  { id: 'critical_only', label: 'Critical Only', desc: 'Interrupt only on emergency/critical events (Default)' },
                  { id: 'important_and_critical', label: 'Important & Critical', desc: 'Interrupt on important and critical events' },
                  { id: 'all', label: 'All Proposals', desc: 'Interrupt on all proposals via modal popup' },
                  { id: 'off', label: 'Off (Inbox Only)', desc: 'Zero modal popups; sit non-intrusively in inbox' }
                ].map(item => (
                  <button
                    key={item.id}
                    type="button"
                    role="button"
                    aria-pressed={(autoModeSettings.recommendationNotificationLevel || 'critical_only') === item.id}
                    aria-label={`Select notification level: ${item.label}`}
                    onClick={() => updateAutoMode(prev => ({ ...prev, recommendationNotificationLevel: item.id as AutoModeRecommendationNotificationLevel }))}
                    className={`p-2.5 rounded-lg border text-left text-xs transition-all ${
                      (autoModeSettings.recommendationNotificationLevel || 'critical_only') === item.id
                        ? 'bg-purple-500/20 border-purple-500 text-purple-200 font-semibold'
                        : 'bg-slate-800/30 border-slate-700/50 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="font-semibold text-xs">{item.label}</div>
                    <div className="text-[10px] text-slate-400">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

          <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-sm text-slate-200">
                📂 Active Adjustment Categories
              </label>
              <button
                type="button"
                onClick={() => updateAutoMode(prev => ({ ...prev, categoryToggles: createDefaultAutoModeCategoryToggles() }))}
                className="text-xs text-sky-400 hover:underline"
              >
                Reset Default Categories
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {(Object.keys(CATEGORY_DESCRIPTIONS) as AutoModeCategory[]).map(catKey => {
                const info = CATEGORY_DESCRIPTIONS[catKey];
                if (!info) return null;
                const isEnabled = autoModeSettings.categoryToggles[catKey] ?? true;
                return (
                  <div
                    key={catKey}
                    role="checkbox"
                    tabIndex={0}
                    aria-checked={isEnabled}
                    aria-label={`Toggle ${info.label} adjustment category`}
                    onClick={() => updateAutoMode(prev => ({
                      ...prev,
                      categoryToggles: {
                        ...prev.categoryToggles,
                        [catKey]: !isEnabled
                      }
                    }))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault?.();
                        updateAutoMode(prev => ({
                          ...prev,
                          categoryToggles: {
                            ...prev.categoryToggles,
                            [catKey]: !isEnabled
                          }
                        }));
                      }
                    }}
                    className={`p-3 rounded-lg border cursor-pointer transition-all flex items-start gap-2.5 select-none focus:outline-none focus:ring-2 focus:ring-sky-400 ${
                      isEnabled
                        ? 'bg-slate-800/80 border-slate-600 text-slate-100'
                        : 'bg-slate-900/30 border-slate-800 text-slate-500 opacity-60'
                    }`}
                  >
                    <span className="text-lg">{info.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="font-semibold text-xs">{info.label}</span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${isEnabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-400'}`}>
                          {isEnabled ? 'ON' : 'OFF'}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-tight">{info.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
});

export interface AutoModeAdvancedPanelProps {
  gameSettings: GameSettingsState;
  trackedSetGameSettings: (source: SettingsChangeSource, section: string, updater: (prev: GameSettingsState) => GameSettingsState) => void;
  themeStyles: any;
  gameState?: ExtendedGameState;
}

export const AutoModeAdvancedPanelComponent: React.FC<AutoModeAdvancedPanelProps> = React.memo(({
  gameSettings,
  trackedSetGameSettings,
  themeStyles,
  gameState
}) => {
  const autoModeSettings = gameSettings.autoModeSettings || createDefaultAutoModeGlobalSettings();

  const updateAutoMode = (updater: (prev: AutoModeGlobalSettings) => AutoModeGlobalSettings) => {
    trackedSetGameSettings("direct_player_change", "Auto Mode Advanced Settings", (prev) => {
      const currentAuto = prev.autoModeSettings || createDefaultAutoModeGlobalSettings();
      const updatedAuto = updater({ ...currentAuto });
      return {
        ...prev,
        autoModeSettings: sanitizeAutoModeGlobalSettings(updatedAuto)
      };
    });
  };

  const GAME_ACTORS = getActorList(gameState);

  const derivedTeamsMap = new Map<string, string>();
  if (gameState?.teamsById && Object.keys(gameState.teamsById).length > 0) {
    Object.entries(gameState.teamsById).forEach(([tid, teamObj]: [string, any]) => {
      derivedTeamsMap.set(tid, teamObj?.name || teamObj?.title || `Team ${tid}`);
    });
  } else {
    GAME_ACTORS.forEach(actor => {
      if (actor.teamId && !derivedTeamsMap.has(actor.teamId)) {
        const teamName = actor.teamId === 'team_player' ? 'Player Team (Team Player)' : (actor.teamId === 'team_opponent' ? 'Opponent Team (Team AI)' : `Team ${actor.teamId}`);
        derivedTeamsMap.set(actor.teamId, teamName);
      }
    });
  }
  if (!derivedTeamsMap.has('team_player')) derivedTeamsMap.set('team_player', 'Player Team (Team Player)');
  if (!derivedTeamsMap.has('team_opponent')) derivedTeamsMap.set('team_opponent', 'Opponent Team (Team AI)');

  const GAME_TEAMS = Array.from(derivedTeamsMap.entries()).map(([id, name]) => ({ id, name }));

  const ALL_CATEGORIES: { key: AutoModeCategory; label: string }[] = [
    { key: 'cost_reduction', label: 'Cost Reduction' },
    { key: 'reward_boost', label: 'Reward Boost' },
    { key: 'dice_favorability', label: 'Dice Favorability' },
    { key: 'income_subsidy', label: 'Income Subsidy' },
    { key: 'tax_relief', label: 'Tax Relief' },
    { key: 'price_inflation', label: 'Price Inflation' },
    { key: 'handicap_penalty', label: 'Handicap Penalty' }
  ];

  const PERMISSION_OPTIONS: { value: AutoModePermission; label: string }[] = [
    { value: 'locked', label: 'Locked' },
    { value: 'observe', label: 'Observe' },
    { value: 'recommend', label: 'Recommend' },
    { value: 'assist_only', label: 'Assist Only' },
    { value: 'challenge_only', label: 'Challenge Only' },
    { value: 'full_adaptive', label: 'Full Adaptive' }
  ];

  return (
    <div className="space-y-6">
      {/* Safeguards & Safety Flags */}
      <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-4">
        <h4 className="font-bold text-sm text-slate-100 flex items-center gap-2">
          <span>⚙️</span> Safety Flags & Safeguards
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <label className="flex items-center justify-between p-2.5 rounded bg-slate-800/40 border border-slate-700/50">
            <span>Allow Numerical Modifiers</span>
            <input
              type="checkbox"
              checked={autoModeSettings.allowNumericalModifiers}
              onChange={e => updateAutoMode(prev => ({ ...prev, allowNumericalModifiers: e.target.checked }))}
              className="accent-sky-500 cursor-pointer"
            />
          </label>
          <label className="flex items-center justify-between p-2.5 rounded bg-slate-800/40 border border-slate-700/50">
            <span>Human Autopilot Allowed</span>
            <input
              type="checkbox"
              checked={autoModeSettings.allowHumanAutopilot}
              onChange={e => updateAutoMode(prev => ({ ...prev, allowHumanAutopilot: e.target.checked }))}
              className="accent-sky-500 cursor-pointer"
            />
          </label>
          <label className="flex items-center justify-between p-2.5 rounded bg-slate-800/40 border border-slate-700/50">
            <span>Require Approval for Human Changes</span>
            <input
              type="checkbox"
              checked={autoModeSettings.requireApprovalForHumanChanges}
              onChange={e => updateAutoMode(prev => ({ ...prev, requireApprovalForHumanChanges: e.target.checked }))}
              className="accent-sky-500 cursor-pointer"
            />
          </label>
          <label className="flex items-center justify-between p-2.5 rounded bg-slate-800/40 border border-slate-700/50">
            <span>Preserve Replay Determinism</span>
            <input
              type="checkbox"
              checked={autoModeSettings.preserveReplayDeterminism}
              onChange={e => updateAutoMode(prev => ({ ...prev, preserveReplayDeterminism: e.target.checked }))}
              className="accent-sky-500 cursor-pointer"
            />
          </label>
        </div>
      </div>

      {/* Per-Actor Auto Mode Policy Matrix */}
      <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-4">
        <h4 className="font-bold text-sm text-slate-100 flex items-center gap-2">
          <span>👤</span> Per-Actor Policy Matrix
        </h4>
        <div className="space-y-3">
          {GAME_ACTORS.map(actor => {
            const policy = autoModeSettings.actorPolicies?.[actor.id] || createDefaultActorAutoModePolicy(actor.id, actor.name);
            const disabledCats = new Set<AutoModeCategory>(policy.disabledCategories || []);

            const updateActorPolicy = (updater: (prevP: ActorAutoModePolicy) => ActorAutoModePolicy) => {
              const updatedP = updater(policy);
              updateAutoMode(prev => ({
                ...prev,
                actorPolicies: {
                  ...prev.actorPolicies,
                  [actor.id]: updatedP
                }
              }));
            };

            return (
              <div key={actor.id} className="p-4 rounded-lg bg-slate-800/40 border border-slate-700/60 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/40 pb-2">
                  <span className="font-bold text-slate-200 text-sm">{actor.name}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateActorPolicy(p => ({ ...p, overrideGlobalSettings: !p.overrideGlobalSettings }))}
                      className={`px-2.5 py-1 rounded font-semibold text-xs transition cursor-pointer ${
                        policy.overrideGlobalSettings ? 'bg-purple-600 text-white' : 'bg-slate-700 text-slate-400'
                      }`}
                    >
                      {policy.overrideGlobalSettings ? 'Override Active' : 'Inherit Global'}
                    </button>
                  </div>
                </div>

                {policy.overrideGlobalSettings && (
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-300">Actor Permission Mode:</span>
                      <select
                        value={policy.permissionMode || policy.permission || 'approval_required'}
                        onChange={e => {
                          const val = e.target.value as AutoModePermission;
                          updateActorPolicy(p => ({ ...p, permissionMode: val, permission: val }));
                        }}
                        className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-slate-200 text-xs focus:outline-none focus:border-sky-500"
                      >
                        {PERMISSION_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="font-medium text-slate-300 block mb-1.5">Category Allowed Status:</span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {ALL_CATEGORIES.map(cat => {
                          const isAllowed = !disabledCats.has(cat.key);
                          return (
                            <label
                              key={cat.key}
                              className={`flex items-center gap-2 p-2 rounded border cursor-pointer select-none transition ${
                                isAllowed
                                  ? 'bg-slate-800/80 border-slate-600 text-slate-200'
                                  : 'bg-slate-900/40 border-slate-800 text-slate-500 opacity-60'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isAllowed}
                                onChange={e => {
                                  const checked = e.target.checked;
                                  const nextDisabled = new Set(disabledCats);
                                  if (checked) {
                                    nextDisabled.delete(cat.key);
                                  } else {
                                    nextDisabled.add(cat.key);
                                  }
                                  updateActorPolicy(p => ({ ...p, disabledCategories: Array.from(nextDisabled) }));
                                }}
                                className="accent-sky-500 cursor-pointer"
                              />
                              <span className="text-[11px] font-medium">{cat.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Per-Team Auto Mode Policy Controls */}
      <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-4">
        <h4 className="font-bold text-sm text-slate-100 flex items-center gap-2">
          <span>👥</span> Per-Team Policy Controls & Numerical Limits
        </h4>
        <div className="space-y-4">
          {GAME_TEAMS.map(team => {
            const teamPolicy = autoModeSettings.teamPolicies?.[team.id] || createDefaultTeamAutoModePolicy(team.id, team.name);
            const teamLimits = teamPolicy.numericalLimits || createDefaultAutoModeNumericalLimits();

            const updateTeamPolicy = (updater: (prevTP: TeamAutoModePolicy) => TeamAutoModePolicy) => {
              const updatedTP = updater(teamPolicy);
              updateAutoMode(prev => ({
                ...prev,
                teamPolicies: {
                  ...prev.teamPolicies,
                  [team.id]: updatedTP
                }
              }));
            };

            return (
              <div key={team.id} className="p-4 rounded-lg bg-slate-800/40 border border-slate-700/60 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/40 pb-2">
                  <span className="font-bold text-slate-200 text-sm">{team.name}</span>
                  <button
                    type="button"
                    onClick={() => updateTeamPolicy(tp => ({ ...tp, overrideGlobalSettings: !tp.overrideGlobalSettings }))}
                    className={`px-2.5 py-1 rounded font-semibold text-xs transition cursor-pointer ${
                      teamPolicy.overrideGlobalSettings ? 'bg-purple-600 text-white' : 'bg-slate-700 text-slate-400'
                    }`}
                  >
                    {teamPolicy.overrideGlobalSettings ? 'Team Override Active' : 'Inherit Global'}
                  </button>
                </div>

                {teamPolicy.overrideGlobalSettings && (
                  <div className="space-y-4 pt-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-300">Team Permission Mode:</span>
                      <select
                        value={teamPolicy.permissionMode || teamPolicy.permission || 'approval_required'}
                        onChange={e => {
                          const val = e.target.value as AutoModePermission;
                          updateTeamPolicy(tp => ({ ...tp, permissionMode: val, permission: val }));
                        }}
                        className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-slate-200 text-xs focus:outline-none focus:border-sky-500"
                      >
                        {PERMISSION_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-3 pt-1 border-t border-slate-700/30">
                      <div className="font-semibold text-slate-300 text-xs">Team Numerical Adjustment Caps:</div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <label className="space-y-1 block bg-slate-900/40 p-2.5 rounded border border-slate-800">
                          <div className="flex justify-between text-[11px]">
                            <span>Max Cost Reduction Cap:</span>
                            <span aria-live="polite" className="font-mono text-emerald-400">-{Math.round(teamLimits.maxCostReductionPct * 100)}%</span>
                          </div>
                          <input
                            type="range"
                            min="0.05"
                            max="0.50"
                            step="0.05"
                            aria-label={`Max Cost Reduction Cap for ${team.name}`}
                            aria-valuenow={Math.round(teamLimits.maxCostReductionPct * 100)}
                            aria-valuemin={5}
                            aria-valuemax={50}
                            aria-valuetext={`-${Math.round(teamLimits.maxCostReductionPct * 100)}%`}
                            value={teamLimits.maxCostReductionPct}
                            onChange={e => {
                              const val = parseFloat(e.target.value);
                              updateTeamPolicy(tp => ({
                                ...tp,
                                numericalLimits: { ...(tp.numericalLimits || createDefaultAutoModeNumericalLimits()), maxCostReductionPct: val }
                              }));
                            }}
                            className="w-full accent-emerald-500 cursor-pointer"
                          />
                        </label>

                        <label className="space-y-1 block bg-slate-900/40 p-2.5 rounded border border-slate-800">
                          <div className="flex justify-between text-[11px]">
                            <span>Max Reward Boost Cap:</span>
                            <span aria-live="polite" className="font-mono text-sky-400">+{Math.round((teamLimits.maxRewardBoostPct ?? 0.20) * 100)}%</span>
                          </div>
                          <input
                            type="range"
                            min="0.05"
                            max="0.50"
                            step="0.05"
                            aria-label={`Max Reward Boost Cap for ${team.name}`}
                            aria-valuenow={Math.round((teamLimits.maxRewardBoostPct ?? 0.20) * 100)}
                            aria-valuemin={5}
                            aria-valuemax={50}
                            aria-valuetext={`+${Math.round((teamLimits.maxRewardBoostPct ?? 0.20) * 100)}%`}
                            value={teamLimits.maxRewardBoostPct ?? 0.20}
                            onChange={e => {
                              const val = parseFloat(e.target.value);
                              updateTeamPolicy(tp => ({
                                ...tp,
                                numericalLimits: { ...(tp.numericalLimits || createDefaultAutoModeNumericalLimits()), maxRewardBoostPct: val }
                              }));
                            }}
                            className="w-full accent-sky-500 cursor-pointer"
                          />
                        </label>

                        <label className="space-y-1 block bg-slate-900/40 p-2.5 rounded border border-slate-800">
                          <div className="flex justify-between text-[11px]">
                            <span>Max Income Subsidy Cap:</span>
                            <span aria-live="polite" className="font-mono text-amber-400">+{Math.round((teamLimits.maxIncomeSubsidyPct ?? 0.20) * 100)}%</span>
                          </div>
                          <input
                            type="range"
                            min="0.05"
                            max="0.50"
                            step="0.05"
                            aria-label={`Max Income Subsidy Cap for ${team.name}`}
                            aria-valuenow={Math.round((teamLimits.maxIncomeSubsidyPct ?? 0.20) * 100)}
                            aria-valuemin={5}
                            aria-valuemax={50}
                            aria-valuetext={`+${Math.round((teamLimits.maxIncomeSubsidyPct ?? 0.20) * 100)}%`}
                            value={teamLimits.maxIncomeSubsidyPct}
                            onChange={e => {
                              const val = parseFloat(e.target.value);
                              updateTeamPolicy(tp => ({
                                ...tp,
                                numericalLimits: { ...(tp.numericalLimits || createDefaultAutoModeNumericalLimits()), maxIncomeSubsidyPct: val }
                              }));
                            }}
                            className="w-full accent-amber-500 cursor-pointer"
                          />
                        </label>

                        <label className="space-y-1 block bg-slate-900/40 p-2.5 rounded border border-slate-800">
                          <div className="flex justify-between text-[11px]">
                            <span>Max Handicap Penalty Cap:</span>
                            <span aria-live="polite" className="font-mono text-rose-400">-{Math.round((teamLimits.maxHandicapPenaltyPct ?? 0.20) * 100)}%</span>
                          </div>
                          <input
                            type="range"
                            min="0.05"
                            max="0.50"
                            step="0.05"
                            aria-label={`Max Handicap Penalty Cap for ${team.name}`}
                            aria-valuenow={Math.round((teamLimits.maxHandicapPenaltyPct ?? 0.20) * 100)}
                            aria-valuemin={5}
                            aria-valuemax={50}
                            aria-valuetext={`-${Math.round((teamLimits.maxHandicapPenaltyPct ?? 0.20) * 100)}%`}
                            value={teamLimits.maxHandicapPenaltyPct}
                            onChange={e => {
                              const val = parseFloat(e.target.value);
                              updateTeamPolicy(tp => ({
                                ...tp,
                                numericalLimits: { ...(tp.numericalLimits || createDefaultAutoModeNumericalLimits()), maxHandicapPenaltyPct: val }
                              }));
                            }}
                            className="w-full accent-rose-500 cursor-pointer"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});

export interface AutoModeProposalModalProps {
  gameState?: ExtendedGameState | ExtendedGameState;
  proposal?: AutoModeProposal;
  pendingProposals?: AutoModeProposal[];
  onApprove: (proposalId: string) => void;
  onApplyTemp?: (proposalId: string, durationTurns?: number) => void;
  onReject: (proposalId: string) => void;
  onDismiss?: (proposalId: string) => void;
  onSnooze?: (proposalId: string, snoozeTurns?: number) => void;
  onReviewEdit?: (proposalId: string, edits?: Partial<AutoModeProposal>) => void;
  onDisableSimilar?: (proposalId: string, category: AutoModeCategory) => void;
  onApproveAll?: (proposalIds: string[]) => void;
  onRejectAll?: (proposalIds: string[]) => void;
  onClose: () => void;
}

export const AutoModeProposalModalComponent: React.FC<AutoModeProposalModalProps> = React.memo(({
  gameState,
  proposal: propProposal,
  pendingProposals: propsPendingProposals,
  onApprove,
  onApplyTemp,
  onReject,
  onDismiss,
  onSnooze,
  onReviewEdit,
  onDisableSimilar,
  onApproveAll,
  onRejectAll,
  onClose
}) => {
  const surfaceState = useGlobalUISurfaceManager();
  const pendingList = (propsPendingProposals || gameState?.autoModeRuntime?.pendingProposals || gameState?.autoModeRuntime?.proposalQueue || []).filter(
    (p: AutoModeProposal) => p.status === 'pending' || !p.status
  );
  const proposalsList = pendingList.length > 0 ? pendingList : (propProposal ? [propProposal] : []);

  const [currentIndex, setCurrentIndex] = React.useState(0);
  const safeIndex = Math.min(currentIndex, Math.max(0, proposalsList.length - 1));
  const proposal = proposalsList[safeIndex] || propProposal;

  const [showDetails, setShowDetails] = React.useState(false);
  const [isEditing, setIsEditing] = React.useState(false);
  const [editedTitle, setEditedTitle] = React.useState('');
  const [editedRationale, setEditedRationale] = React.useState('');
  const [editedCategory, setEditedCategory] = React.useState<AutoModeCategory>('cost_reduction');
  const [editedDuration, setEditedDuration] = React.useState<number>(5);

  React.useEffect(() => {
    if (proposal) {
      setEditedTitle(proposal.title || proposal.proposedPackage?.packageName || '');
      setEditedRationale(proposal.rationale || proposal.description || '');
      setEditedCategory(proposal.category || 'cost_reduction');
      setEditedDuration(proposal.proposedPackage?.durationTurns || 5);
    }
  }, [proposal?.id]);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!proposal) return null;

  const pkg = proposal.proposedPackage;

  const handleSaveAndApplyEdit = () => {
    if (onReviewEdit) {
      onReviewEdit(proposal.id, {
        title: editedTitle,
        rationale: editedRationale,
        category: editedCategory,
        proposedPackage: pkg ? { ...pkg, packageName: editedTitle, durationTurns: editedDuration, category: editedCategory } : undefined
      });
    }
    onApprove(proposal.id);
  };

  const handleDisableSimilarAction = () => {
    if (onDisableSimilar) {
      onDisableSimilar(proposal.id, proposal.category);
    } else {
      onReject(proposal.id);
    }
  };

  const handleDismissAction = () => {
    if (onDismiss) {
      onDismiss(proposal.id);
    } else {
      onReject(proposal.id);
    }
  };

  const handleSnoozeAction = (turns: number = 3) => {
    if (onSnooze) {
      onSnooze(proposal.id, turns);
    } else {
      onReject(proposal.id);
    }
  };

  const handleApproveAllAction = () => {
    const ids = proposalsList.map(p => p.id);
    if (onApproveAll) {
      onApproveAll(ids);
    } else {
      ids.forEach(id => onApprove(id));
    }
  };

  const handleRejectAllAction = () => {
    const ids = proposalsList.map(p => p.id);
    if (onRejectAll) {
      onRejectAll(ids);
    } else {
      ids.forEach(id => onReject(id));
    }
  };

  return (
    <div className={`fixed inset-0 ${(!surfaceState.backdropOwner || surfaceState.backdropOwner === "approval_dialog") ? "bg-black/80 backdrop-blur-sm" : "bg-transparent"} flex items-center justify-center p-4`} style={{ zIndex: globalUISurfaceManager.getZIndex("approval_dialog") }} role="dialog" aria-modal="true" aria-label="Auto Mode Proposal Recommendation Modal">
      <div className="bg-slate-900 border border-sky-500/50 rounded-2xl w-full max-w-xl p-6 space-y-4 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🤖</span>
            <div>
              <h3 className="font-bold text-lg text-white">Auto Mode Recommendation</h3>
              <p className="text-xs text-sky-400">
                Adaptive Match Manager Proposal {proposalsList.length > 1 ? `(${safeIndex + 1} of ${proposalsList.length} queued)` : ''}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {proposalsList.length > 1 && (
              <div className="flex items-center gap-1 bg-slate-800 rounded px-2 py-1 text-xs">
                <button
                  type="button"
                  disabled={safeIndex === 0}
                  onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                  className="text-slate-300 hover:text-white disabled:opacity-30 disabled:hover:text-slate-300 px-1 font-bold cursor-pointer"
                >
                  ◀ Prev
                </button>
                <span className="text-slate-400 text-[11px] font-mono">{safeIndex + 1}/{proposalsList.length}</span>
                <button
                  type="button"
                  disabled={safeIndex >= proposalsList.length - 1}
                  onClick={() => setCurrentIndex(prev => Math.min(proposalsList.length - 1, prev + 1))}
                  className="text-slate-300 hover:text-white disabled:opacity-30 disabled:hover:text-slate-300 px-1 font-bold cursor-pointer"
                >
                  Next ▶
                </button>
              </div>
            )}
            <button type="button" aria-label="Close recommendation modal" onClick={onClose} className="text-slate-400 hover:text-white font-bold text-sm hover:bg-slate-800 p-1.5 rounded cursor-pointer">✕</button>
          </div>
        </div>

        {!isEditing ? (
          <>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
              <div className="font-semibold text-slate-100 text-sm">{proposal.title || pkg?.packageName}</div>
              <p className="text-slate-300 leading-relaxed">{proposal.rationale || proposal.description || pkg?.description}</p>
              <div className="flex flex-wrap items-center gap-3 pt-2 text-[11px] text-slate-400 border-t border-slate-800/80">
                <span>Target Actor: <strong className="text-sky-300">{proposal.actorId}</strong></span>
                <span>•</span>
                <span>Category: <strong className="text-amber-300 uppercase">{proposal.category}</strong></span>
                <span>•</span>
                <span>Proposed Duration: <strong className="text-emerald-300">{pkg?.durationTurns || 3} turns</strong></span>
              </div>
            </div>

            {showDetails && pkg?.payloadChanges && (
              <div className="p-3 rounded-lg bg-slate-800/60 text-xs space-y-1 font-mono text-slate-300 border border-slate-700">
                <div className="font-bold text-sky-300 text-[11px] mb-1">PROPOSED PAYLOAD MODIFIERS:</div>
                {Object.entries(pkg.payloadChanges).map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span>{k}:</span>
                    <span className="text-amber-300">{formatPayloadValue(k, v)}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-800/40 text-[11px] text-emerald-300 flex items-center gap-2">
              <span>✓</span>
              <span>Safety Verified: Direct cash grants & uncalibrated modifiers are restricted by policy.</span>
            </div>
          </>
        ) : (
          <div className="p-4 rounded-xl bg-slate-950 border border-sky-500/30 space-y-3 text-xs">
            <div className="font-bold text-sky-300 text-xs uppercase tracking-wider">Review & Edit Proposal Parameters</div>
            
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-300 block">Proposal Title</label>
              <input
                type="text"
                value={editedTitle}
                onChange={e => setEditedTitle(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 text-xs focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-300 block">Rationale & Notes</label>
              <textarea
                value={editedRationale}
                onChange={e => setEditedRationale(e.target.value)}
                rows={2}
                className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 text-xs focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-300 block">Category</label>
                <select
                  value={editedCategory}
                  onChange={e => setEditedCategory(e.target.value as AutoModeCategory)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 text-xs focus:border-sky-500 focus:outline-none"
                >
                  <option value="cost_reduction">Cost Reduction</option>
                  <option value="reward_boost">Reward Boost</option>
                  <option value="dice_favorability">Dice Favorability</option>
                  <option value="income_subsidy">Income Subsidy</option>
                  <option value="tax_relief">Tax Relief</option>
                  <option value="price_inflation">Price Inflation</option>
                  <option value="handicap_penalty">Handicap Penalty</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-300 block">Duration (Turns)</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={editedDuration}
                  onChange={e => setEditedDuration(parseInt(e.target.value) || 5)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 text-xs focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Modal Approval Action Flow Buttons (R4) */}
        <div className="space-y-2 pt-2">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-bold">
            <button
              type="button"
              onClick={() => isEditing ? handleSaveAndApplyEdit() : onApprove(proposal.id)}
              className="px-3 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow transition cursor-pointer flex items-center justify-center gap-1"
              title="Execute single proposed action"
            >
              <span>⚡</span>
              <span>{isEditing ? 'Save & Apply' : 'Do It'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (onApplyTemp) {
                  onApplyTemp(proposal.id, 999);
                } else {
                  onApprove(proposal.id);
                }
              }}
              className="px-3 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white shadow transition text-[11px] cursor-pointer flex items-center justify-center gap-1"
              title="Execute action and continue Co-Pilot takeover mode"
            >
              <span>🔄</span>
              <span>Do It + Continue</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (onApplyTemp) {
                  onApplyTemp(proposal.id, 1);
                } else {
                  onApprove(proposal.id);
                }
              }}
              className="px-3 py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white shadow transition text-[11px] cursor-pointer flex items-center justify-center gap-1"
              title="Co-Pilot takes over for the remainder of this turn"
            >
              <span>🤖</span>
              <span>Take Over This Turn</span>
            </button>

            <button
              type="button"
              onClick={() => setIsEditing(!isEditing)}
              className={`px-3 py-2.5 rounded-lg border transition text-[11px] cursor-pointer flex items-center justify-center gap-1 ${
                isEditing ? 'bg-amber-600 text-white border-amber-500' : 'bg-indigo-700 hover:bg-indigo-600 text-white border-indigo-500'
              }`}
              title="Configure advanced takeover duration or review/edit"
            >
              <span>⚙️</span>
              <span>{isEditing ? 'Cancel Edit' : 'Take Over...'}</span>
            </button>
          </div>

          {proposalsList.length > 1 && (
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800 text-xs">
              <span className="text-slate-400 text-[11px]">Multi-Proposal Queue ({proposalsList.length} pending):</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleApproveAllAction}
                  className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-[11px] shadow transition cursor-pointer"
                >
                  ✓ Accept All ({proposalsList.length})
                </button>
                <button
                  type="button"
                  onClick={handleRejectAllAction}
                  className="px-3 py-1.5 rounded-lg bg-red-900 hover:bg-red-800 text-red-100 font-bold text-[11px] border border-red-700 shadow transition cursor-pointer"
                >
                  ✕ Reject All ({proposalsList.length})
                </button>
              </div>
            </div>
          )}

          <div className="flex justify-between items-center pt-2 border-t border-slate-800 text-xs gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDismissAction}
                className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 text-[11px] font-semibold transition cursor-pointer flex items-center gap-1"
                title="Dismiss recommendation for 3 turns"
              >
                <span>✕</span>
                <span>Dismiss</span>
              </button>

              <button
                type="button"
                onClick={() => handleSnoozeAction(3)}
                className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-800/60 text-[11px] font-semibold transition cursor-pointer flex items-center gap-1"
                title="Snooze recommendation for 3 turns"
              >
                <span>⏰</span>
                <span>Snooze 3 Turns</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowDetails(!showDetails)}
                className="text-slate-400 hover:text-slate-200 text-[11px] underline cursor-pointer"
              >
                {showDetails ? 'Hide Payload Details' : 'Show Payload Details'}
              </button>

              <button
                type="button"
                onClick={handleDisableSimilarAction}
                className="px-3 py-1.5 rounded bg-amber-950/60 hover:bg-amber-900/80 text-amber-300 border border-amber-800/60 text-[11px] font-semibold transition cursor-pointer"
              >
                🚫 Disable Similar ({proposal.category})
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export interface AutoModeActivityPanelProps {
  gameState?: ExtendedGameState | ExtendedGameState;
  gameSettings?: GameSettingsState;
  onClose?: () => void;
  onFilterCategory?: (category: string) => void;
}

export const formatTimestampFast = (ts: any): string => {
  if (!ts) return '';
  const d = new Date(ts);
  if (isNaN(d.getTime())) return String(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
};

export const AutoModeActivityPanelComponent: React.FC<AutoModeActivityPanelProps> = React.memo(({
  gameState,
  gameSettings,
  onClose,
  onFilterCategory
}) => {
  const gs = gameState as ExtendedGameState;
  const ledgerEvents = gs?.gameActivityLedger?.events || [];
  const autoRuntime = gs?.autoModeRuntime || createDefaultAutoModeRuntimeState();
  const proposalHistory = autoRuntime.proposalHistory || [];
  const activePackages = autoRuntime.activePackages || [];

  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = React.useState<string>('all');
  const [selectedActorFilter, setSelectedActorFilter] = React.useState<string>('all');

  const autoEvents = React.useMemo(() => {
    return ledgerEvents.filter((evt: any) => {
      return Boolean(
        evt.eventType ||
        evt.category ||
        evt.categoryPath ||
        evt.payload?.category ||
        evt.payload?.payload?.category
      );
    });
  }, [ledgerEvents]);

  const combinedItems = React.useMemo(() => {
    const list: Array<{
      id: string;
      timestampStr: string;
      turn: number;
      day: number;
      type: 'event' | 'proposal' | 'package' | 'log';
      eventType: string;
      title: string;
      description: string;
      targetActorId: string | number;
      category: string;
      status?: string;
      severity?: string;
    }> = [];

    autoEvents.forEach((evt: any) => {
      list.push({
        id: evt.id,
        timestampStr: evt.timestamp ? formatTimestampFast(evt.timestamp) : `Turn ${evt.turn}`,
        turn: evt.turn || 1,
        day: evt.day || 1,
        type: 'event',
        eventType: evt.eventType || evt.category || 'automode_event',
        title: evt.title || evt.description,
        description: evt.description || '',
        targetActorId: evt.actorId ?? evt.participants?.actorId ?? 0,
        category: (evt.payload?.category as string) || (evt.payload?.payload?.category as string) || evt.categoryPath || evt.category || evt.eventType || 'general',
        status: evt.payload?.status as string,
        severity: evt.severity
      });
    });

    proposalHistory.forEach((prop: any) => {
      list.push({
        id: `prop_${prop.id}`,
        timestampStr: `Turn ${prop.proposedTurn || 1}`,
        turn: prop.proposedTurn || 1,
        day: 1,
        type: 'proposal',
        eventType: `proposal_${prop.status}`,
        title: prop.title || prop.proposedPackage?.packageName || 'Auto Mode Proposal',
        description: prop.rationale || prop.description || '',
        targetActorId: prop.actorId ?? prop.targetActorId ?? 0,
        category: prop.category || 'economic',
        status: prop.status
      });
    });

    activePackages.forEach((pkg: any) => {
      list.push({
        id: `pkg_${pkg.id}`,
        timestampStr: `Turn ${pkg.appliedTurn}`,
        turn: pkg.appliedTurn,
        day: 1,
        type: 'package',
        eventType: 'package_active',
        title: pkg.packageName || pkg.description || `Package ${pkg.packageId}`,
        description: `${pkg.description} (${pkg.remainingDurationTurns} turns remaining)`,
        targetActorId: pkg.targetActorId,
        category: pkg.category || 'economic',
        status: pkg.status
      });
    });

    const unique = new Map();
    list.forEach(item => unique.set(item.id, item));
    return Array.from(unique.values()).sort((a, b) => b.turn - a.turn);
  }, [autoEvents, proposalHistory, activePackages]);

  const availableCategories = React.useMemo(() => {
    const defaultCats = [
      { key: 'all', label: 'All Categories' },
      { key: 'human', label: 'Human' },
      { key: 'friendly_ai', label: 'Friendly AI' },
      { key: 'opponent_ai', label: 'Opponent AI' },
      { key: 'friendly_team', label: 'Friendly Team' },
      { key: 'opponent_team', label: 'Opponent Team' },
      { key: 'recommendations', label: 'Recommendations' },
      { key: 'applied', label: 'Applied Changes' },
      { key: 'numerical', label: 'Numerical Assistance' },
      { key: 'reversals', label: 'Reversals' },
      { key: 'developer', label: 'Developer Details' },
      { key: 'settings_change', label: 'Settings Change' },
      { key: 'plan', label: 'Plan' },
      { key: 'action', label: 'Action' },
      { key: 'decision', label: 'Decision' },
      { key: 'economic', label: 'Economic' },
      { key: 'approval', label: 'Approval' },
      { key: 'intervention', label: 'Intervention' }
    ];

    const catSet = new Set(defaultCats.map(c => c.key));
    combinedItems.forEach(item => {
      if (item.category && !catSet.has(item.category.toLowerCase())) {
        catSet.add(item.category.toLowerCase());
        defaultCats.push({
          key: item.category.toLowerCase(),
          label: item.category.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())
        });
      }
    });
    return defaultCats;
  }, [combinedItems]);

  const actorOptions = React.useMemo(() => {
    return getActorList(gameState);
  }, [gameState]);

  const filteredItems = combinedItems.filter(item => {
    if (selectedCategoryFilter !== 'all') {
      const itemCat = (item.category || '').toLowerCase();
      const selCat = selectedCategoryFilter.toLowerCase();
      const actorId = String(item.targetActorId);
      const matchesCategory =
        itemCat === selCat ||
        itemCat.startsWith(selCat) ||
        itemCat.includes(selCat) ||
        (selCat === 'settings_change' && (itemCat.includes('setting') || item.eventType.includes('setting'))) ||
        (selCat === 'plan' && (itemCat.includes('plan') || item.eventType.includes('plan'))) ||
        (selCat === 'action' && (itemCat.includes('action') || item.eventType.includes('action'))) ||
        (selCat === 'decision' && (itemCat.includes('decision') || item.eventType.includes('decision'))) ||
        (selCat === 'human' && (actorId === 'player' || actorId === '0')) ||
        (selCat === 'friendly_ai' && actorId === 'ally_ai') ||
        (selCat === 'opponent_ai' && (actorId === 'ai' || actorId === 'enemy_ai_2' || actorId === '1')) ||
        (selCat === 'friendly_team' && (actorId === 'player' || actorId === 'ally_ai' || actorId === '0')) ||
        (selCat === 'opponent_team' && (actorId === 'ai' || actorId === 'enemy_ai_2' || actorId === '1')) ||
        (selCat === 'recommendations' && (item.type === 'proposal' || item.eventType.includes('proposal'))) ||
        (selCat === 'applied' && (item.type === 'package' || item.status === 'active' || item.eventType.includes('applied'))) ||
        (selCat === 'numerical' && (itemCat.includes('subsidy') || itemCat.includes('cash') || item.eventType.includes('numerical'))) ||
        (selCat === 'reversals' && (item.status === 'reversed' || item.eventType.includes('rollback') || item.eventType.includes('rolled'))) ||
        (selCat === 'developer' && (itemCat.includes('eval') || item.eventType.includes('AUTOMODE')));
      if (!matchesCategory) return false;
    }
    if (selectedActorFilter !== 'all' && String(item.targetActorId) !== selectedActorFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchDesc = item.description.toLowerCase().includes(q);
      const matchActor = String(item.targetActorId).includes(q);
      const matchCategory = item.category.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchActor && !matchCategory) return false;
    }
    return true;
  });

  const getStatusBadge = (status?: string, type?: string) => {
    switch (status || type) {
      case 'approved':
        return <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold uppercase">Approved</span>;
      case 'rejected':
        return <span className="px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/40 text-[10px] font-bold uppercase">Rejected</span>;
      case 'auto_applied':
        return <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40 text-[10px] font-bold uppercase">Auto-Applied</span>;
      case 'active':
        return <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[10px] font-bold uppercase">Active Package</span>;
      default:
        return <span className="px-2 py-0.5 rounded bg-slate-700 text-slate-300 text-[10px] font-bold uppercase">{status || type || 'Recorded'}</span>;
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 text-slate-100 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h3 className="font-bold text-base text-white flex items-center gap-2">
            <span>📜</span> Real-Time Auto Mode Activity Ledger
          </h3>
          <p className="text-xs text-slate-400">
            Real-time tracking of intervention events, timestamps, target actors, and proposal statuses.
          </p>
        </div>
        {onClose && (
          <button type="button" onClick={onClose} className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer">
            ✕ Close
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <div className="text-slate-400 text-[10px] uppercase font-semibold">Total Recorded Events</div>
          <div className="text-lg font-bold text-sky-400 mt-0.5">{combinedItems.length}</div>
        </div>
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <div className="text-slate-400 text-[10px] uppercase font-semibold">Approved Proposals</div>
          <div className="text-lg font-bold text-emerald-400 mt-0.5">
            {proposalHistory.filter((p: any) => p.status === 'approved' || p.status === 'auto_applied').length}
          </div>
        </div>
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <div className="text-slate-400 text-[10px] uppercase font-semibold">Rejected Proposals</div>
          <div className="text-lg font-bold text-rose-400 mt-0.5">
            {proposalHistory.filter((p: any) => p.status === 'rejected').length}
          </div>
        </div>
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
          <div className="text-slate-400 text-[10px] uppercase font-semibold">Active Packages</div>
          <div className="text-lg font-bold text-amber-400 mt-0.5">{activePackages.length}</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <input
            type="text"
            placeholder="Search events, proposals, or actor ID..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500 w-full sm:w-64"
          />

          <select
            value={selectedCategoryFilter}
            onChange={e => {
              setSelectedCategoryFilter(e.target.value);
              if (onFilterCategory) onFilterCategory(e.target.value);
            }}
            className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
          >
            {availableCategories.map(cat => (
              <option key={cat.key} value={cat.key}>{cat.label}</option>
            ))}
          </select>

          <select
            value={selectedActorFilter}
            onChange={e => setSelectedActorFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
          >
            <option value="all">All Actors</option>
            {actorOptions.map(actor => (
              <option key={actor.id} value={String(actor.id)}>{actor.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
        {filteredItems.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500 bg-slate-950/40 rounded-lg border border-slate-800 italic">
            No Auto Mode ledger events found matching current criteria.
          </div>
        ) : (
          filteredItems.slice(0, 100).map(item => (
            <div key={item.id} className="p-3 rounded-lg bg-slate-950/70 border border-slate-800/80 hover:border-slate-700 transition space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sky-400 text-[11px] font-bold">Turn {item.turn} / Day {item.day}</span>
                  <span className="text-slate-500">•</span>
                  <span className="font-semibold text-slate-200">{item.title}</span>
                </div>
                {getStatusBadge(item.status, item.type)}
              </div>

              {item.description && (
                <p className="text-slate-300 text-[11px] leading-relaxed pl-1">{item.description}</p>
              )}

              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-900">
                <div className="flex items-center gap-3">
                  <span>Target Actor ID: <strong className="text-slate-200">{item.targetActorId}</strong></span>
                  <span>Category: <strong className="text-slate-200 uppercase">{item.category}</strong></span>
                </div>
                <span className="font-mono text-slate-500">{item.timestampStr}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
});

export interface AutoModeDiagnosticsDrawerProps {
  gameState?: ExtendedGameState | ExtendedGameState;
  gameSettings?: GameSettingsState;
  isOpen?: boolean;
  onClose?: () => void;
  onUpdateGameState?: (updater: (prevState: ExtendedGameState | any) => any) => void;
  onEvaluateTurnStep?: (actorId?: string | number, boundaryType?: AutoModeEvaluationBoundary | 'turn_end') => void;
  runtimeState?: AutoModeRuntimeState;
  globalSettings?: AutoModeGlobalSettings;
}

export function isDiagnosticsHotkeyTriggered(e: KeyboardEvent, hotkeyCombo: string = 'ctrl+alt+d'): boolean {
  if (!e) return false;
  const combo = (hotkeyCombo || 'ctrl+alt+d').toLowerCase().trim();
  const parts = combo.split('+');
  const needsCtrl = parts.includes('ctrl') || parts.includes('control');
  const needsAlt = parts.includes('alt');
  const needsShift = parts.includes('shift');
  const needsMeta = parts.includes('meta') || parts.includes('cmd');

  const keyPart = parts.find(p => !['ctrl', 'control', 'alt', 'shift', 'meta', 'cmd'].includes(p)) || 'd';

  const hasCtrl = Boolean(e.ctrlKey || (needsCtrl && e.metaKey));
  const hasAlt = Boolean(e.altKey);
  const hasShift = Boolean(e.shiftKey);

  if (needsCtrl && !hasCtrl) return false;
  if (needsAlt && !hasAlt) return false;
  if (needsShift && !hasShift) return false;

  const k = keyPart.toLowerCase();
  const eventKey = (e.key || '').toLowerCase();
  const eventCode = (e.code || '').toLowerCase();

  return eventKey === k || eventCode === `key${k}` || (k === 'd' && (eventKey === 'd' || eventCode === 'keyd'));
}

export const AutoModeDiagnosticsDrawerComponent: React.FC<AutoModeDiagnosticsDrawerProps> = React.memo(({
  gameState,
  gameSettings,
  isOpen,
  onClose,
  onUpdateGameState,
  onEvaluateTurnStep,
  runtimeState,
  globalSettings
}) => {
  const surfaceState = useGlobalUISurfaceManager();
  const gs = gameState as ExtendedGameState;
  const autoModeRuntime = runtimeState || gs?.autoModeRuntime || createDefaultAutoModeRuntimeState();
  const autoSettings = globalSettings || gameSettings?.autoModeSettings || createDefaultAutoModeGlobalSettings();

  const [selectedActorId, setSelectedActorId] = React.useState<number | string>(0);
  type DiagnosticsTab = 'traces' | 'hysteresis' | 'plans' | 'guardian' | 'packages' | 'export';
  const [activeTab, setActiveTab] = React.useState<DiagnosticsTab>('traces');
  const [copyFeedback, setCopyFeedback] = React.useState<boolean>(false);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && onClose) {
        onClose();
      } else {
        const configuredHotkey = (gameSettings as any)?.diagnosticsSettings?.exportDiagnosticsHotkey || 'ctrl+alt+d';
        if (isDiagnosticsHotkeyTriggered(e, configuredHotkey)) {
          e.preventDefault();
          if (isOpen && onClose) {
            onClose();
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, gameSettings]);

  if (isOpen === false) return null;

  const actors = getActorList(gameState);

  const handleManualEvaluate = () => {
    if (onEvaluateTurnStep) {
      onEvaluateTurnStep(selectedActorId, 'turn_end');
    } else if (onUpdateGameState) {
      onUpdateGameState((prevState: ExtendedGameState) => {
        return evaluateAutoModeTurnStep(prevState, gameSettings || ({} as GameSettingsState), {
          actorId: String(selectedActorId),
          boundaryType: 'manual',
          forceEvaluation: true
        });
      });
    }
  };

  const positionScore = evaluateCompetitivePositionScore(gameState as GameState, gameSettings as GameSettingsState, String(selectedActorId));
  const obsWindow = autoModeRuntime.actorObservationWindows?.[selectedActorId];
  const currentState = autoModeRuntime.actorPerformanceStates?.[selectedActorId] || obsWindow?.currentState || 'balanced';
  const confidence = obsWindow?.confidence ?? 0.80;
  const consecutiveTurns = obsWindow?.consecutiveStateTurns ?? 1;
  const cooldownTurnsRemaining = obsWindow?.cooldownTurnsRemaining ?? 0;

  const activePackagesForActor = (autoModeRuntime.activePackages || []).filter(
    (pkg: AutoModeAdjustmentRecord) => String(pkg.targetActorId) === String(selectedActorId)
  );

  const handleRollback = (record: AutoModeAdjustmentRecord) => {
    if (!onUpdateGameState) return;
    onUpdateGameState((prevState: ExtendedGameState | any) => {
      const rolledBackState = rollbackAdjustmentPackage(prevState, record);
      const { updatedState } = addAutoModeLedgerEntry(
        rolledBackState,
        'AUTOMODE_PACKAGE_ROLLEDBACK',
        `Manual Package Rollback: ${record.description || record.packageId}`,
        {
          recordId: record.id,
          packageId: record.packageId,
          targetActorId: record.targetActorId,
          rollbackTurn: prevState.turn || 1,
          reason: 'manual_user_rollback',
          restoredValuesSnapshot: record.previousValueSnapshot
        },
        { actorId: record.targetActorId, turn: prevState.turn }
      );
      return updatedState;
    });
  };

  const STATE_BADGE_COLORS: Record<AutoModePerformanceState, string> = {
    struggling: 'bg-rose-600/30 text-rose-200 border-rose-500',
    critical_behind: 'bg-red-600/30 text-red-200 border-red-500',
    far_behind: 'bg-orange-600/30 text-orange-200 border-orange-500',
    slightly_behind: 'bg-amber-600/30 text-amber-200 border-amber-500',
    balanced: 'bg-sky-600/30 text-sky-200 border-sky-500',
    slightly_ahead: 'bg-teal-600/30 text-teal-200 border-teal-500',
    far_ahead: 'bg-emerald-600/30 text-emerald-200 border-emerald-500',
    dominant: 'bg-purple-600/30 text-purple-200 border-purple-500'
  };

  const rawStageHistory = (autoModeRuntime as any).lastEvaluationResult?.stageHistory ||
    (autoModeRuntime as any).stageHistory ||
    (gs as any)?.pipelineStageHistory ||
    [];

  const CANONICAL_STAGES = [
    'MUTATION_GUARDS_VERIFIED',
    'POSITION_SCORED',
    'HYSTERESIS_EVALUATED',
    'OBSERVATION_WINDOW_UPDATED',
    'POLICY_OVERRIDDEN',
    'ANTI_STACKING_CHECKED',
    'AUTOPILOT_GATED',
    'SPENDING_FLOOR_VERIFIED',
    'GUARDIAN_CHECKED',
    'PACKAGE_SELECTED',
    'STATE_MUTATED'
  ];

  const guardianLogs = (gs as any)?.guardianLog ||
    (gs as any)?.guardianState?.logs ||
    (autoModeRuntime as any)?.guardianLogs ||
    (autoModeRuntime?.ledgerLog || []).filter((l: any) => String(l.category).toUpperCase().includes('GUARDIAN') || String(l.type).toUpperCase().includes('GUARDIAN'));

  const activePlanTree = (gs as any)?.strategyPlannerState?.activePlan ||
    (gs as any)?.activeStrategyPlan ||
    (autoModeRuntime as any)?.activePlan ||
    null;

  const diagExportBundle = {
    exportTimestamp: new Date().toISOString(),
    gameTurn: gs?.turn ?? gs?.day ?? 1,
    selectedActorId: String(selectedActorId),
    masterStatus: autoSettings.autoModeEnabled ? 'ACTIVE' : 'DISABLED',
    intensityMode: autoSettings.intensity,
    permissionMode: autoSettings.permissionMode || autoSettings.permission,
    actorPerformanceState: currentState,
    actorObservationWindow: obsWindow,
    competitivePositionScore: positionScore,
    autoModeGlobalSettings: autoSettings,
    autoModeRuntimeState: autoModeRuntime,
    activePackages: activePackagesForActor,
    activePlanTree: activePlanTree,
    pipelineStageHistory: rawStageHistory,
    guardianLogs: guardianLogs,
    ledgerLogs: autoModeRuntime?.ledgerLog || []
  };

  const handleDownloadExportBundle = () => {
    if (typeof window === 'undefined') return;
    const jsonStr = JSON.stringify(diagExportBundle, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `automode_diagnostics_t${gs?.turn ?? gs?.day ?? 1}_actor${selectedActorId}_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), V101_DOWNLOAD_REVOKE_MS); // V10.1 (SECTION 20BK): revoked after a delay, not at once
  };

  const handleCopyExportJson = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(JSON.stringify(diagExportBundle, null, 2));
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    }
  };

  return (
    <div className={`fixed inset-0 ${(!surfaceState.backdropOwner || surfaceState.backdropOwner === "developer_diagnostics_drawer") ? "bg-black/80 backdrop-blur-md" : "bg-transparent"} flex justify-end`} style={{ zIndex: globalUISurfaceManager.getZIndex("developer_diagnostics_drawer") }} role="dialog" aria-modal="true" aria-label="Auto Mode Diagnostics and Ledger Drawer">
      <div className="w-full max-w-3xl bg-slate-950 border-l border-slate-800 text-slate-100 h-full flex flex-col shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <span>🩺</span> Auto Mode Diagnostics & Ledger
            </h2>
            <p className="text-xs text-slate-400">
              Real-time competitive position monitoring, 11-stage pipeline traces, guardian safety logs, active packages, and JSON export.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleManualEvaluate}
              className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow transition cursor-pointer flex items-center gap-1"
              title="Manually trigger turn step evaluation for selected actor"
            >
              ⚡ Evaluate Step ({selectedActorId})
            </button>
            <button
              type="button"
              aria-label="Close diagnostics drawer"
              onClick={onClose}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold transition text-sm cursor-pointer"
            >
              ✕ Close
            </button>
          </div>
        </div>

        <div className="px-5 py-2.5 bg-slate-900/30 border-b border-slate-800/60 flex items-center justify-between text-xs">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-300">Master Status:</span>
            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${autoSettings.autoModeEnabled ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-slate-700 text-slate-400'}`}>
              {autoSettings.autoModeEnabled ? 'ACTIVE' : 'DISABLED'}
            </span>
            <span className="text-slate-400">Actor:</span>
            <select
              value={selectedActorId}
              onChange={(e) => setSelectedActorId(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-slate-200 rounded px-2 py-0.5 text-xs font-semibold"
            >
              {actors.map(actor => (
                <option key={actor.id} value={actor.id}>{actor.name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-3 text-slate-400">
            <span>Intensity: <strong className="text-slate-200">{autoSettings.intensity}</strong></span>
            <span>Permission: <strong className="text-slate-200">{autoSettings.permissionMode || autoSettings.permission}</strong></span>
            <span className="text-[10px] text-slate-500">(Hotkey: Ctrl+Alt+D)</span>
          </div>
        </div>

        <div className="flex border-b border-slate-800 bg-slate-900/60 overflow-x-auto text-xs px-2 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('traces')}
            className={`px-3 py-2.5 font-semibold border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'traces' ? 'border-sky-500 text-sky-300 bg-slate-800/80' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            ⚡ 11-Stage Pipeline
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('hysteresis')}
            className={`px-3 py-2.5 font-semibold border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'hysteresis' ? 'border-sky-500 text-sky-300 bg-slate-800/80' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            📈 Hysteresis & State
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('plans')}
            className={`px-3 py-2.5 font-semibold border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'plans' ? 'border-sky-500 text-sky-300 bg-slate-800/80' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            🌳 Active Plan Trees
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('guardian')}
            className={`px-3 py-2.5 font-semibold border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'guardian' ? 'border-sky-500 text-sky-300 bg-slate-800/80' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            🛡️ Guardian Logs ({guardianLogs.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('packages')}
            className={`px-3 py-2.5 font-semibold border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'packages' ? 'border-sky-500 text-sky-300 bg-slate-800/80' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            📦 Active Packages ({activePackagesForActor.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('export')}
            className={`px-3 py-2.5 font-semibold border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'export' ? 'border-sky-500 text-sky-300 bg-slate-800/80' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            💾 JSON Export
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {activeTab === 'traces' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                    <span>⚡</span> 11-Stage Evaluation Pipeline Traces
                  </h3>
                  <p className="text-xs text-slate-400">
                    Execution step traces and status records across the complete Auto Mode evaluation lifecycle.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleManualEvaluate}
                  className="px-3 py-1 rounded bg-sky-600/80 hover:bg-sky-600 text-white font-bold text-xs cursor-pointer"
                >
                  Run Pipeline Step
                </button>
              </div>

              {rawStageHistory.length > 0 ? (
                <div className="space-y-2">
                  {rawStageHistory.map((rec: any, idx: number) => {
                    const statusColor = rec.status === 'completed' || rec.status === 'PROPOSED' || rec.status === 'STATE_MUTATED' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
                      rec.status === 'skipped' || rec.status === 'SKIPPED' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                      rec.status === 'failed' || rec.status === 'FAILED' ? 'bg-red-500/20 text-red-300 border-red-500/40' : 'bg-sky-500/20 text-sky-300 border-sky-500/40';

                    return (
                      <div key={idx} className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-[10px] text-slate-500">#{idx + 1}</span>
                          <div>
                            <span className="font-bold text-slate-200">{rec.stage || rec.name || `Stage ${idx + 1}`}</span>
                            {rec.details && <p className="text-[11px] text-slate-400">{typeof rec.details === 'string' ? rec.details : JSON.stringify(rec.details)}</p>}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {rec.executionTimeMs !== undefined && <span className="text-[10px] text-slate-500 font-mono">{rec.executionTimeMs}ms</span>}
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border uppercase ${statusColor}`}>
                            {rec.status || 'executed'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-slate-400 italic">No recent execution trace found. Displaying standard 11-stage pipeline specification:</p>
                  {CANONICAL_STAGES.map((stageName, idx) => (
                    <div key={stageName} className="p-3 rounded-lg bg-slate-900/40 border border-slate-800/80 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[10px] text-slate-500">Stage {idx + 1}</span>
                        <span className="font-semibold text-slate-300">{stageName}</span>
                      </div>
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                        READY
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'hysteresis' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Performance State</span>
                  <div className="pt-1">
                    <span className={`px-3 py-1 text-xs font-bold rounded-full border uppercase inline-block ${(STATE_BADGE_COLORS as Record<string, string>)[currentState] || STATE_BADGE_COLORS['balanced']}`}>
                      {(currentState as string).replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Confidence Rating</span>
                  <div className="flex items-center gap-2 pt-1">
                    <div className="flex-1 bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div className="bg-sky-500 h-full transition-all" style={{ width: `${Math.round(confidence * 100)}%` }} />
                    </div>
                    <span className="text-xs font-bold text-sky-300">{Math.round(confidence * 100)}%</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Hysteresis & Cooldown</span>
                  <div className="text-xs space-y-1 pt-1">
                    <div className="flex justify-between text-slate-300">
                      <span>Consecutive Turns:</span>
                      <span className="font-bold text-white">{consecutiveTurns} turns</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>Cooldown Remaining:</span>
                      <span className="font-bold text-amber-300">{cooldownTurnsRemaining} turns</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-xl bg-slate-900/50 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                      <span>📊</span> 14-Dimension Competitive Position Breakdown
                    </h3>
                    <p className="text-xs text-slate-400">
                      Overall Score: <strong className="text-emerald-400">{Math.round(positionScore.overallScore)} / 100</strong> (Benchmark: 50)
                    </p>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded bg-slate-800 text-slate-300 border border-slate-700">
                    Delta: {Math.round(positionScore.overallScore - 50)} pts
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  {(Object.keys(positionScore.components) as Array<keyof CompetitivePositionComponents>).map(dim => {
                    const val = positionScore.components[dim] ?? 0;
                    const weight = positionScore.activeWeights?.[dim] ?? 0;
                    const isExcluded = weight === 0;

                    return (
                      <div key={dim} className="space-y-1">
                        <div className="flex justify-between items-center text-slate-300 text-[11px]">
                          <span className={`font-medium capitalize ${isExcluded ? 'line-through text-slate-600' : ''}`}>
                            {dim.replace(/([A-Z])/g, ' $1')}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-slate-500">(weight: {Math.round(weight * 100)}%)</span>
                            <span className="font-bold text-slate-100">{isExcluded ? 'EXCLUDED' : `${Math.round(val)}/100`}</span>
                          </div>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-full transition-all ${isExcluded ? 'bg-slate-700' : val >= 70 ? 'bg-emerald-500' : val >= 40 ? 'bg-sky-500' : 'bg-amber-500'}`}
                            style={{ width: `${isExcluded ? 0 : Math.min(100, Math.max(0, val))}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'plans' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <span>🌳</span> Active Strategy & Multi-Turn Plan Trees
                </h3>
              </div>

              {activePlanTree ? (
                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-sky-300">{activePlanTree.title || activePlanTree.id || 'Active Multi-Turn Plan'}</span>
                    <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold uppercase text-[10px]">
                      {activePlanTree.status || 'active'}
                    </span>
                  </div>
                  {activePlanTree.description && <p className="text-slate-400 text-xs">{activePlanTree.description}</p>}
                  
                  {Array.isArray(activePlanTree.multiTurnPlanSequence || activePlanTree.steps || activePlanTree.turns) && (
                    <div className="space-y-2 pt-2 border-t border-slate-800">
                      <span className="font-semibold text-slate-300 text-[11px]">Plan Sequence Steps:</span>
                      {(activePlanTree.multiTurnPlanSequence || activePlanTree.steps || activePlanTree.turns).map((step: any, sIdx: number) => (
                        <div key={sIdx} className="p-2.5 rounded bg-slate-800/50 border border-slate-700 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-sky-600 text-white flex items-center justify-center font-bold text-[10px]">
                              {step.stepNumber || sIdx + 1}
                            </span>
                            <div>
                              <span className="font-bold text-slate-200">{step.actionType || step.title || 'Action Step'}</span>
                              {step.expectedOutcome && <p className="text-[10px] text-slate-400">{step.expectedOutcome}</p>}
                            </div>
                          </div>
                          {step.costEstimate !== undefined && (
                            <span className="text-[10px] font-semibold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                              Cost: ${step.costEstimate}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-6 rounded-xl bg-slate-900/40 border border-slate-800 text-center space-y-2">
                  <p className="text-xs text-slate-400 italic">No active plan tree currently running for actor {selectedActorId}.</p>
                  <p className="text-[11px] text-slate-500">Multi-turn plans will be rendered here when proposed by Co-Pilot or Strategy Planner.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'guardian' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <span>🛡️</span> Guardian Safety Logs & Risk Intercepts
                </h3>
              </div>

              {guardianLogs.length > 0 ? (
                <div className="space-y-3">
                  {guardianLogs.map((log: any, idx: number) => (
                    <div key={log.id || idx} className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-200">{log.title || log.evaluatorId || log.type || 'Guardian Risk Check'}</span>
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase ${
                          log.severity === 'critical' ? 'bg-red-500/20 text-red-300 border border-red-500/30' :
                          log.severity === 'caution' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                          'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                        }`}>
                          {log.severity || log.fallbackBehavior || 'safety_check'}
                        </span>
                      </div>
                      {log.description && <p className="text-slate-400 text-xs">{log.description}</p>}
                      {log.evaluatorId && (
                        <div className="text-[10px] text-slate-500 font-mono">
                          Evaluator ID: {log.evaluatorId}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 rounded-xl bg-slate-900/40 border border-slate-800 text-center space-y-2">
                  <p className="text-xs text-slate-400 italic">No Guardian risk intercepts or safety warnings recorded for current turn.</p>
                  <p className="text-[11px] text-slate-500">All 8 domain risk evaluators are actively operating in nominal mode.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'packages' && (
            <div className="p-5 rounded-xl bg-slate-900/50 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <span>📦</span> Active Adjustment Packages ({activePackagesForActor.length})
                </h3>
              </div>

              {activePackagesForActor.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No active adjustment packages applied to actor {selectedActorId}.</p>
              ) : (
                <div className="space-y-3">
                  {activePackagesForActor.map((rec: AutoModeAdjustmentRecord) => (
                    <div key={rec.id} className="p-3.5 rounded-lg bg-slate-800/60 border border-slate-700 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <div className="font-bold text-slate-100">{rec.description || `Package ${rec.packageId}`}</div>
                        <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-sky-500/20 text-sky-300 border border-sky-500/30 uppercase">
                          {rec.category}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400">
                        <div>Applied Turn: <strong className="text-slate-200">{rec.appliedTurn}</strong></div>
                        <div>Remaining Duration: <strong className="text-amber-300">{rec.remainingDurationTurns} turns</strong></div>
                      </div>

                      {rec.isReversible && rec.status === 'active' && (
                        <div className="flex justify-end pt-1">
                          <button
                            type="button"
                            onClick={() => handleRollback(rec)}
                            className="px-3 py-1 rounded bg-red-900/50 hover:bg-red-900/80 text-red-200 border border-red-700 font-semibold transition text-xs cursor-pointer"
                          >
                            🔄 Rollback Adjustment
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'export' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                    <span>💾</span> Diagnostic JSON Bundle Exporter
                  </h3>
                  <p className="text-xs text-slate-400">
                    Serialize complete state, performance state, competitive scores, stage history, and logs into standard JSON.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyExportJson}
                    className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition cursor-pointer"
                  >
                    {copyFeedback ? '✓ Copied!' : '📋 Copy JSON'}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadExportBundle}
                    className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition cursor-pointer"
                  >
                    📥 Download JSON
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 max-h-96 overflow-y-auto">
                <pre className="text-[10px] font-mono text-emerald-400/90 whitespace-pre-wrap break-all leading-tight">
                  {JSON.stringify(diagExportBundle, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export const AutoModeSimplePanel: React.FC<AutoModeSimplePanelProps> = (props: AutoModeSimplePanelProps) => {
  const Comp = ((AutoModeSimplePanelComponent as unknown as { type?: (p: AutoModeSimplePanelProps) => React.ReactElement }).type || AutoModeSimplePanelComponent) as (p: AutoModeSimplePanelProps) => React.ReactElement;
  return Comp(props);
};

export const AutoModeAdvancedPanel: React.FC<AutoModeAdvancedPanelProps> = (props: AutoModeAdvancedPanelProps) => {
  const Comp = ((AutoModeAdvancedPanelComponent as unknown as { type?: (p: AutoModeAdvancedPanelProps) => React.ReactElement }).type || AutoModeAdvancedPanelComponent) as (p: AutoModeAdvancedPanelProps) => React.ReactElement;
  return Comp(props);
};

export const AutoModeProposalModal: React.FC<AutoModeProposalModalProps> = (props: AutoModeProposalModalProps) => {
  const Comp = ((AutoModeProposalModalComponent as unknown as { type?: (p: AutoModeProposalModalProps) => React.ReactElement }).type || AutoModeProposalModalComponent) as (p: AutoModeProposalModalProps) => React.ReactElement;
  return Comp(props);
};

export const AutoModeActivityPanel: React.FC<AutoModeActivityPanelProps> = (props: AutoModeActivityPanelProps) => {
  const Comp = ((AutoModeActivityPanelComponent as unknown as { type?: (p: AutoModeActivityPanelProps) => React.ReactElement }).type || AutoModeActivityPanelComponent) as (p: AutoModeActivityPanelProps) => React.ReactElement;
  return Comp(props);
};

export const AutoModeDiagnosticsDrawer: React.FC<AutoModeDiagnosticsDrawerProps> = (props: AutoModeDiagnosticsDrawerProps) => {
  const Comp = ((AutoModeDiagnosticsDrawerComponent as unknown as { type?: (p: AutoModeDiagnosticsDrawerProps) => React.ReactElement }).type || AutoModeDiagnosticsDrawerComponent) as (p: AutoModeDiagnosticsDrawerProps) => React.ReactElement;
  return Comp(props);
};

export function BalanceLabPanel({
  gameSettings,
  trackedSetGameSettings,
  themeStyles
}: {
  gameSettings?: any;
  trackedSetGameSettings?: any;
  themeStyles?: any;
}) {
  const [resourceYields, setResourceYields] = useState<number>(1.0);
  const [eventRisk, setEventRisk] = useState<number>(1.0);
  const [aiDifficultyScaling, setAiDifficultyScaling] = useState<number>(1.0);
  const [shopPriceScaling, setShopPriceScaling] = useState<number>(1.0);
  const [investmentReturnYields, setInvestmentReturnYields] = useState<number>(1.0);

  const sandboxConfig: BalanceSandboxConfig = {
    baselineId: 'canonical_defaults',
    rewardMultiplier: resourceYields,
    penaltyMultiplier: eventRisk,
    catchupBonusMultiplier: aiDifficultyScaling,
    loanInterestMultiplier: investmentReturnYields
  };

  const initialStress: BalanceStressIndex = {
    overallStressIndex: 25,
    economicVolatiltyScore: 20,
    runawayLeaderRisk: 15,
    comebackFeasibilityScore: 75,
    stalemateProbability: 10
  };

  const simResult = simulateBalanceAdjustment(sandboxConfig, [], []);
  const projectedStressIndex = Math.max(0, Math.min(100, Math.round(initialStress.overallStressIndex + simResult.stressIndexDelta)));

  const economySwingVariance = parseFloat((Math.abs(resourceYields - 1.0) * 15 + Math.abs(shopPriceScaling - 1.0) * 10 + Math.abs(investmentReturnYields - 1.0) * 12).toFixed(2));
  const combatSwingVariance = parseFloat((Math.abs(eventRisk - 1.0) * 18 + Math.abs(aiDifficultyScaling - 1.0) * 14).toFixed(2));

  const handleReset = () => {
    setResourceYields(1.0);
    setEventRisk(1.0);
    setAiDifficultyScaling(1.0);
    setShopPriceScaling(1.0);
    setInvestmentReturnYields(1.0);
  };

  return (
    <div className="bg-slate-900 border border-purple-500/30 rounded-xl p-4 space-y-4 text-white">
      {gameSettings?.balanceLabSandboxMode && (
        <div className="p-3 bg-amber-500/20 border border-amber-500/50 text-amber-200 rounded-lg font-bold text-sm flex items-center gap-2">
          <span>⚠️ Balance Lab Sandbox Mode Active</span>
        </div>
      )}

      <div className="flex items-center justify-between border-b border-purple-500/20 pb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">🧪</span>
          <div>
            <h4 className="font-bold text-purple-300 text-base">Balance Lab & Simulation Sandbox</h4>
            <p className="text-xs opacity-75">
              Interactive developer parameter tuning & real-time simulation sandbox hooks.
            </p>
          </div>
        </div>
        <button
          onClick={handleReset}
          className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-purple-300 border border-purple-500/40 text-xs font-bold transition shadow cursor-pointer"
        >
          🔄 Reset to Canonical Defaults
        </button>
      </div>

      <div className="flex items-center justify-between p-3 bg-slate-800/60 border border-slate-700/60 rounded-lg">
        <div>
          <div className="font-semibold text-xs text-purple-200">Auto Stress Tracking</div>
          <div className="text-[10px] opacity-75">Automatically track balance stress metrics across simulation iterations.</div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (trackedSetGameSettings) {
              trackedSetGameSettings("direct_player_change", "Auto Stress Tracking", (prev: any) => ({
                ...prev,
                balanceLabAutoStressTracking: !prev.balanceLabAutoStressTracking
              }));
            }
          }}
          className={`px-3 py-1.5 rounded font-bold text-xs transition cursor-pointer ${
            gameSettings?.balanceLabAutoStressTracking
              ? 'bg-purple-600 hover:bg-purple-500 text-white'
              : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
          }`}
        >
          {gameSettings?.balanceLabAutoStressTracking ? 'ENABLED' : 'DISABLED'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <SettingsSlider id="quick-resource-yields"
          label={(v) => (
            <div className="flex justify-between font-semibold">
              <span>🌾 Resource Yields Multiplier</span>
              <span className="text-sky-300">{v.toFixed(2)}x</span>
            </div>
          )}
          labelClassName="block font-semibold mb-1 w-full"
          min="0.5"
          max="3.0"
          step="0.1"
          value={resourceYields}
          onChange={setResourceYields}
          className="w-full accent-sky-500 cursor-pointer"
          containerClassName="bg-slate-800/60 border border-slate-700/60 rounded-lg p-3 space-y-1.5"
        />

        <SettingsSlider id="quick-event-risk"
          label={(v) => (
            <div className="flex justify-between font-semibold">
              <span>⚡ Event Risk Multipliers</span>
              <span className="text-rose-300">{v.toFixed(2)}x</span>
            </div>
          )}
          labelClassName="block font-semibold mb-1 w-full"
          min="0.5"
          max="2.5"
          step="0.1"
          value={eventRisk}
          onChange={setEventRisk}
          className="w-full accent-rose-500 cursor-pointer"
          containerClassName="bg-slate-800/60 border border-slate-700/60 rounded-lg p-3 space-y-1.5"
        />

        <SettingsSlider id="quick-ai-difficulty-scaling"
          label={(v) => (
            <div className="flex justify-between font-semibold">
              <span>🤖 AI Difficulty Scaling Multiplier</span>
              <span className="text-purple-300">{v.toFixed(2)}x</span>
            </div>
          )}
          labelClassName="block font-semibold mb-1 w-full"
          min="0.5"
          max="2.0"
          step="0.1"
          value={aiDifficultyScaling}
          onChange={setAiDifficultyScaling}
          className="w-full accent-purple-500 cursor-pointer"
          containerClassName="bg-slate-800/60 border border-slate-700/60 rounded-lg p-3 space-y-1.5"
        />

        <SettingsSlider id="quick-shop-price-scaling"
          label={(v) => (
            <div className="flex justify-between font-semibold">
              <span>🏷️ Shop Item Price Scaling</span>
              <span className="text-amber-300">{v.toFixed(2)}x</span>
            </div>
          )}
          labelClassName="block font-semibold mb-1 w-full"
          min="0.5"
          max="3.0"
          step="0.1"
          value={shopPriceScaling}
          onChange={setShopPriceScaling}
          className="w-full accent-amber-500 cursor-pointer"
          containerClassName="bg-slate-800/60 border border-slate-700/60 rounded-lg p-3 space-y-1.5"
        />

        <SettingsSlider id="quick-investment-return-yields"
          label={(v) => (
            <div className="flex justify-between font-semibold">
              <span>📈 Investment Return Yields Multiplier</span>
              <span className="text-emerald-300">{v.toFixed(2)}x</span>
            </div>
          )}
          labelClassName="block font-semibold mb-1 w-full"
          min="0.5"
          max="3.0"
          step="0.1"
          value={investmentReturnYields}
          onChange={setInvestmentReturnYields}
          className="w-full accent-emerald-500 cursor-pointer"
          containerClassName="bg-slate-800/60 border border-slate-700/60 rounded-lg p-3 space-y-1.5 md:col-span-2"
        />
      </div>

      <div className="bg-slate-950 border border-purple-500/20 rounded-lg p-3 space-y-2">
        <div className="font-bold text-xs text-purple-300 uppercase tracking-wider">
          🔮 Real-Time Sandbox Simulation Projections
        </div>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2 text-xs text-center">
          <div className="p-2 bg-slate-900 rounded border border-slate-800">
            <div className="opacity-70 text-[10px]">Projected Win Turn Delta</div>
            <div className="text-base font-bold text-sky-400 mt-0.5">
              {simResult.projectedWinTurnDelta >= 0 ? `+${simResult.projectedWinTurnDelta}` : simResult.projectedWinTurnDelta} turns
            </div>
          </div>

          <div className="p-2 bg-slate-900 rounded border border-slate-800">
            <div className="opacity-70 text-[10px]">Runaway Risk Reduction</div>
            <div className="text-base font-bold text-emerald-400 mt-0.5">
              {simResult.predictedRunawayReduction}%
            </div>
          </div>

          <div className="p-2 bg-slate-900 rounded border border-slate-800">
            <div className="opacity-70 text-[10px]">Comeback Feasibility</div>
            <div className="text-base font-bold text-amber-400 mt-0.5">
              +{simResult.predictedComebackIncrease}%
            </div>
          </div>
          <div className="p-2 bg-slate-900 rounded border border-slate-800">
            <div className="opacity-70 text-[10px]">Projected Stress Index</div>
            <div className="text-base font-bold text-purple-400 mt-0.5">
              {projectedStressIndex} ({simResult.stressIndexDelta >= 0 ? `+${simResult.stressIndexDelta.toFixed(1)}` : simResult.stressIndexDelta.toFixed(1)})
            </div>
          </div>
          <div className="p-2 bg-slate-900 rounded border border-slate-800">
            <div className="opacity-70 text-[10px]">Economy Swing Variance</div>
            <div className="text-base font-bold text-emerald-400 mt-0.5">
              {economySwingVariance}%
            </div>
          </div>
          <div className="p-2 bg-slate-900 rounded border border-slate-800">
            <div className="opacity-70 text-[10px]">Combat Swing Variance</div>
            <div className="text-base font-bold text-rose-400 mt-0.5">
              {combatSwingVariance}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
// (LedgerBundleMetadata defined above)


export interface BundleValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  importedPayload: LedgerBundlePayload | null;
}

export function computeBundleChecksum(dataStr: string): string {
  let hash = 5381;
  for (let i = 0; i < dataStr.length; i++) {
    hash = ((hash << 5) + hash) + dataStr.charCodeAt(i);
    hash |= 0;
  }
  return `djb2_${Math.abs(hash).toString(16)}`;
}
function safeReplacer(key: string, value: any): any {
  if (typeof value === 'function') return undefined;
  if (value instanceof Set) return Array.from(value);
  if (value instanceof Map) return Object.fromEntries(value);
  return value;
}

export function exportGameLedgerBundle(
  gameState: any,
  gameSettings: GameSettingsState,
  auditorLogsByTeam: Record<string, any[]> = {},
  scorecardSummary: any = null,
  bookmarks: string[] = []
): string {
  const ledgerEvents = gameState?.gameActivityLedger?.events || [];
  
  const payload: LedgerBundlePayload = {
    metadata: {
      bundleVersion: '1.0.0',
      matchId: gameState?.gameActivityLedger?.matchId || nextCorrelationId(globalDeterministicCounters, 'match'),
      exportedAt: new Date().toISOString(),
      gameVersion: VERSION_CONSTANTS.GAME_VERSION, versionConstants: VERSION_CONSTANTS,
      checksum: '',
      totalDays: gameState?.day || 1,
      totalTurns: gameState?.turnCounter || 0,
      winnerTeamId: gameState?.winnerTeamId || null,
      eventCounts: {
        ledgerEvents: ledgerEvents.length,
        auditorEvents: Object.values(auditorLogsByTeam).reduce((sum, evs) => sum + (evs?.length || 0), 0),
        scorecardRecords: scorecardSummary?.scorecardsByActor ? Object.keys(scorecardSummary.scorecardsByActor).length : 0,
      }
    },
    snapshotState: {
      day: gameState?.day || 1,
      turnCounter: gameState?.turnCounter || 0,
      playerTeam: gameState?.teamsById?.team_player || null,
      opponentTeam: gameState?.teamsById?.team_opponent || null,
      actors: gameState?.actors || {},
      regionsState: gameState?.regions || []
    } ,
    events: ledgerEvents,
    auditorEventLog: auditorLogsByTeam,
    scorecards: scorecardSummary?.scorecardsByActor || {},
    replayBookmarks: bookmarks
  };

  const rawJsonWithoutChecksum = JSON.stringify(payload, safeReplacer);
  payload.metadata.checksum = computeBundleChecksum(rawJsonWithoutChecksum);

  return JSON.stringify(payload, null, 2);
}

export function validateAndImportLedgerBundle(jsonString: string): BundleValidationResult {
  const result: BundleValidationResult = {
    valid: false,
    errors: [],
    warnings: [],
    importedPayload: null
  };
  try {
    const rawObj = JSON.parse(jsonString);
    if (!rawObj || typeof rawObj !== 'object') {
      result.errors.push('Bundle payload is not a valid JSON object.');
      return result;
    }

    const { metadata, snapshotState, ledgerEventStream } = rawObj as LedgerBundlePayload;

    if (!metadata || metadata.bundleVersion !== '1.0.0') {
      result.errors.push('Unsupported or missing bundle schema version.');
    }

    if (!snapshotState || typeof snapshotState.day !== 'number') {
      result.errors.push('Invalid or corrupted snapshot state in bundle.');
    }

    if (!Array.isArray(ledgerEventStream)) {
      result.errors.push('Invalid or missing ledger event stream array.');
    }

    const expectedChecksum = metadata?.checksum;
    if (metadata) {
      const tempMetadata = { ...metadata, checksum: '' };
      const tempPayload = { ...rawObj, metadata: tempMetadata };
      const calculatedChecksum = computeBundleChecksum(JSON.stringify(tempPayload, safeReplacer));

      if (expectedChecksum && expectedChecksum !== calculatedChecksum) {
        result.warnings.push(`Checksum mismatch (Expected: ${expectedChecksum}, Calculated: ${calculatedChecksum}). Payload may have been modified.`);
      }
    }

    if (result.errors.length === 0) {
      result.valid = true;
      result.importedPayload = rawObj as LedgerBundlePayload;
    }
  } catch (err: any) {
    result.errors.push(`JSON parsing error: ${err.message}`);
  }

  return result;
}

// MILESTONE 6: BALANCE LAB, SETTINGS INSPECTOR, AI AUDITOR EXPANSION & TEST SUITE


export interface NeutralVictoryResult {
  winner: 'team_player' | 'team_opponent' | 'tie';
  winnerId: 'player' | 'ai' | null;
  winnerTeamId: 'team_player' | 'team_ai' | null;
  winMetricEvaluated: string;
  playerScore: number;
  aiScore: number;
  tieBreakerApplied?: string;
}

export function evaluateNeutralMatchVictory(
  finalState: ExtendedGameState | GameState | ExtendedGameState,
  settings: GameSettingsState
): NeutralVictoryResult {
  const activeWinCondition = settings?.winCondition || 'money';
  const playerTeamId = 'team_player';
  const aiTeamId = 'team_ai';

  let playerScore = 0;
  let aiScore = 0;

  switch (activeWinCondition as string) {
    case 'money':
      playerScore = selectTeamMoney(finalState as CanonicalGameState, playerTeamId);
      aiScore = selectTeamMoney(finalState as CanonicalGameState, aiTeamId);
      break;
    case 'netWorth':
    case 'net_worth':
      playerScore = selectTeamNetWorth(finalState as CanonicalGameState, playerTeamId);
      aiScore = selectTeamNetWorth(finalState as CanonicalGameState, aiTeamId);
      break;
    case 'regions':
    case 'territories':
      playerScore = selectControlledRegions(finalState as CanonicalGameState, playerTeamId).length;
      aiScore = selectControlledRegions(finalState as CanonicalGameState, aiTeamId).length;
      break;
    case 'challenges': {
      const gs = finalState as ExtendedGameState;
      const playerActors = gs.actorsById ? Object.values(gs.actorsById).filter((a: unknown) => (a as Record<string, unknown>)?.teamId === playerTeamId) : [];
      const aiActors = gs.actorsById ? Object.values(gs.actorsById).filter((a: unknown) => (a as Record<string, unknown>)?.teamId === aiTeamId) : [];
      playerScore = computeTeamChallengeScore(playerTeamId, playerActors as unknown as ActorState[], isV101Match(finalState)); // V10.1 (SECTION 20BJ): points by challengePointsFor in a V10.1 match
      aiScore = computeTeamChallengeScore(aiTeamId, aiActors as unknown as ActorState[], isV101Match(finalState));
      break;
    }
    default: {
      const pComp = evaluateTeamCompetitivePositionScore(finalState as GameState, settings, playerTeamId);
      const aComp = evaluateTeamCompetitivePositionScore(finalState as GameState, settings, aiTeamId);
      playerScore = pComp.overallScore;
      aiScore = aComp.overallScore;
      break;
    }
  }

  if (playerScore > aiScore) {
    return { winner: 'team_player', winnerId: 'player', winnerTeamId: playerTeamId, winMetricEvaluated: activeWinCondition, playerScore, aiScore };
  } else if (aiScore > playerScore) {
    return { winner: 'team_opponent', winnerId: 'ai', winnerTeamId: aiTeamId, winMetricEvaluated: activeWinCondition, playerScore, aiScore };
  }

  const playerComp = evaluateTeamCompetitivePositionScore(finalState as GameState, settings, playerTeamId).overallScore;
  const aiComp = evaluateTeamCompetitivePositionScore(finalState as GameState, settings, aiTeamId).overallScore;

  if (playerComp > aiComp) {
    return { winner: 'team_player', winnerId: 'player', winnerTeamId: playerTeamId, winMetricEvaluated: activeWinCondition, playerScore, aiScore, tieBreakerApplied: 'competitivePositionScore' };
  } else if (aiComp > playerComp) {
    return { winner: 'team_opponent', winnerId: 'ai', winnerTeamId: aiTeamId, winMetricEvaluated: activeWinCondition, playerScore, aiScore, tieBreakerApplied: 'competitivePositionScore' };
  }

  const playerTreasury = selectTreasuryBalance(finalState as CanonicalGameState, playerTeamId);
  const aiTreasury = selectTreasuryBalance(finalState as CanonicalGameState, aiTeamId);

  if (playerTreasury > aiTreasury) {
    return { winner: 'team_player', winnerId: 'player', winnerTeamId: playerTeamId, winMetricEvaluated: activeWinCondition, playerScore, aiScore, tieBreakerApplied: 'treasuryBalance' };
  } else if (aiTreasury > playerTreasury) {
    return { winner: 'team_opponent', winnerId: 'ai', winnerTeamId: aiTeamId, winMetricEvaluated: activeWinCondition, playerScore, aiScore, tieBreakerApplied: 'treasuryBalance' };
  }

  const playerRegionsCount = selectControlledRegions(finalState as CanonicalGameState, playerTeamId).length;
  const aiRegionsCount = selectControlledRegions(finalState as CanonicalGameState, aiTeamId).length;

  if (playerRegionsCount > aiRegionsCount) {
    return { winner: 'team_player', winnerId: 'player', winnerTeamId: playerTeamId, winMetricEvaluated: activeWinCondition, playerScore, aiScore, tieBreakerApplied: 'controlledRegions' };
  } else if (aiRegionsCount > playerRegionsCount) {
    return { winner: 'team_opponent', winnerId: 'ai', winnerTeamId: aiTeamId, winMetricEvaluated: activeWinCondition, playerScore, aiScore, tieBreakerApplied: 'controlledRegions' };
  }

  return { winner: 'tie', winnerId: null, winnerTeamId: null, winMetricEvaluated: activeWinCondition, playerScore, aiScore, tieBreakerApplied: 'true_tie' };
}
// --- Component 3: Automated 2x Determinism Verification Harness ---


// Phase 7 Task 7.1: Projected Outcome Certainty Types & Resolution Logic
export type ProjectedOutcomeCertainty = 'exact' | 'partial' | 'estimate';

export const CERTAINTY_LABELS: Record<ProjectedOutcomeCertainty, string> = {
  exact: 'Exact',
  partial: 'Partial',
  estimate: 'Estimate',
};

export const CERTAINTY_DESCRIPTIONS: Record<ProjectedOutcomeCertainty, string> = {
  exact: 'Deterministic mode active with full multi-turn simulation trajectory.',
  partial: 'Stochastic RNG or human player present; multi-turn simulation executed.',
  estimate: 'Extrapolation model applied due to cheap mode or horizon threshold.',
};

export interface CertaintyResolutionParams {
  worldRngMode: 'random' | 'deterministic';
  aiDeterministic: boolean;
  isExtrapolated: boolean;
  horizonTurns: number;
  maxExactHorizon?: number;
  hasFullAgentProfiles?: boolean;
  hasHumanActors?: boolean;
}

export function resolveProjectedOutcomeCertainty(params: CertaintyResolutionParams): {
  certainty: ProjectedOutcomeCertainty;
  reason: string;
} {
  const {
    worldRngMode,
    aiDeterministic,
    isExtrapolated,
    horizonTurns,
    maxExactHorizon = 15,
    hasFullAgentProfiles = true,
    hasHumanActors = false,
  } = params;

  if (isExtrapolated) {
    const certainty: ProjectedOutcomeCertainty = 'estimate';
    return {
      certainty,
      reason: `${CERTAINTY_DESCRIPTIONS[certainty]} Extrapolation mode applied (multi-turn simulation pass skipped or budget constrained).`
    };
  }

  if (horizonTurns > maxExactHorizon) {
    if (worldRngMode === 'deterministic' && aiDeterministic && !hasHumanActors) {
      const certainty: ProjectedOutcomeCertainty = 'partial';
      return {
        certainty,
        reason: `${CERTAINTY_DESCRIPTIONS[certainty]} Turn horizon (${horizonTurns}) exceeds max exact threshold (${maxExactHorizon}), introducing compounding variance.`
      };
    }
    const certainty: ProjectedOutcomeCertainty = 'estimate';
    return {
      certainty,
      reason: `${CERTAINTY_DESCRIPTIONS[certainty]} Turn horizon (${horizonTurns}) exceeds max exact threshold (${maxExactHorizon}).`
    };
  }

  const isDeterministic = worldRngMode === 'deterministic' && aiDeterministic && !hasHumanActors;

  if (isDeterministic && hasFullAgentProfiles) {
    const certainty: ProjectedOutcomeCertainty = 'exact';
    return {
      certainty,
      reason: `${CERTAINTY_DESCRIPTIONS[certainty]} Fully deterministic PRNG seed and complete AI strategy profiles.`
    };
  }

  if (hasFullAgentProfiles) {
    const certainty: ProjectedOutcomeCertainty = 'partial';
    return {
      certainty,
      reason: `${CERTAINTY_DESCRIPTIONS[certainty]} Full simulation executed, but stochastic PRNG draws or human decision variance exist.`
    };
  }

  const certainty: ProjectedOutcomeCertainty = 'estimate';
  return {
    certainty,
    reason: `${CERTAINTY_DESCRIPTIONS[certainty]} Incomplete agent profiles or approximate simulation parameters.`
  };
}

/**
 * Phase 7 Task 7.2: Safely deep-clones game state objects for projection simulation without mutating live state.
 */
export function safeDeepCloneState<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(obj);
    } catch {
      // Fallback for non-serializable property edge cases
    }
  }
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch {
    if (Array.isArray(obj)) {
      return obj.map(item => safeDeepCloneState(item)) as unknown as T;
    }
    const copy: any = {};
    for (const key of Object.keys(obj as Record<string, unknown>)) {
      copy[key] = safeDeepCloneState((obj as Record<string, unknown>)[key]);
    }
    return copy as T;
  }
}

/**
 * Phase 7 Task 7.2: Extended runSinglePassSimulation with full RNG state restoration (zero stream leakage).
 */
export function runSinglePassSimulation(
  seed: number,
  config?: Partial<GameSettingsState>,
  maxTurns: number = 10,
  startState?: any
): { turnHashes: string[]; finalState: any; totalRngCalls: number } {
  // Capture current live RNG state prior to projection execution to prevent stream contamination
  const savedRngSnapshot = captureRngState();

  try {
    const simRng = new GameplayRngRegistry(seed);
    simRng.initStreams(seed);
    const simCounters = createInitialDeterministicCounters();

    let simState: any;
    let baseTurn = 0;

    if (startState) {
      // Deep-clone starting state to isolate projection from live state references
      simState = safeDeepCloneState(startState);
      if (!simState.counters) {
        simState.counters = simCounters;
      }
      if (!simState.deterministicCounters) {
        simState.deterministicCounters = simState.counters;
      }
      baseTurn = simState.turnCounter ?? simState.currentTurn ?? 0;
    } else {
      const initialPlayerMoney = (config as Record<string, unknown>)?.initialPlayerMoney ?? 10000;
      const initialAiMoney = (config as Record<string, unknown>)?.initialAiMoney ?? 10000;

      const simTeams: Record<string, any> = {
        team_player: {
          id: 'team_player',
          name: 'Player Team',
          money: initialPlayerMoney,
          netWorth: initialPlayerMoney,
          treasuryBalance: 0,
          vaultProtectedCash: 0,
          controlledRegions: ['NSW'],
          auditor: { incidents: [] }
        },
        team_ai: {
          id: 'team_ai',
          name: 'AI Team',
          money: initialAiMoney,
          netWorth: initialAiMoney,
          treasuryBalance: 0,
          vaultProtectedCash: 0,
          controlledRegions: ['VIC'],
          auditor: { incidents: [] }
        }
      };

      const simActors: Record<string, any> = {
        player: {
          id: 'player',
          teamId: 'team_player',
          money: initialPlayerMoney,
          netWorth: initialPlayerMoney,
          region: 'NSW',
          actionsUsedThisTurn: 0,
          riskScore: 0,
          creditScore: 700,
          inventory: {}
        },
        ai: {
          id: 'ai',
          teamId: 'team_ai',
          money: initialAiMoney,
          netWorth: initialAiMoney,
          region: 'VIC',
          actionsUsedThisTurn: 0,
          riskScore: 0,
          creditScore: 700,
          inventory: {}
        }
      };

      const simTerritories: Record<string, any> = {};
      ['NSW', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'NT', 'ACT'].forEach(rId => {
        simTerritories[rId] = {
          ownerId: rId === 'NSW' ? 'team_player' : (rId === 'VIC' ? 'team_ai' : ''),
          developmentLevel: 1,
          buildingCount: 0
        };
      });

      simState = {
        day: 1,
        turnCounter: 1,
        currentTurn: 1,
        activePlayer: 'player',
        season: 'Summer',
        economicPhase: 'normal',
        teamStateMap: simTeams,
        teamsById: simTeams,
        actorsById: simActors,
        player: simActors['player'],
        territoryStateMap: simTerritories,
        regions: simTerritories,
        activeEvents: [],
        counters: simCounters,
        deterministicCounters: simCounters
      };
      baseTurn = 0;
    }

    const turnHashes: string[] = [];

    for (let turnIdx = 1; turnIdx <= maxTurns; turnIdx++) {
      const turn = baseTurn + turnIdx;
      simState.turnCounter = turn;
      simState.currentTurn = turn;
      simState.day = Math.floor((turn - 1) / 2) + 1;
      simState.activePlayer = turn % 2 === 1 ? 'player' : 'ai';

      const countersToUse = simState.counters || simCounters;
      nextActionAttemptId(countersToUse, `pass_${seed}`);
      nextLedgerEventId(countersToUse, `pass_${seed}`);

      const aiStream = (simRng.streams as Record<string, RngStreamState>).ai || simRng.streams.AIReasoning || simRng.streams.AICandidates;
      let nextRngState = (aiStream.currentState * 1103515245 + 12345) & 0x7fffffff;
      aiStream.currentState = nextRngState;
      aiStream.drawCount++;

      const rollDelta = (nextRngState % 100) + 10;
      const playerActor = simState.player || simState.actorsById?.player;
      const aiActor = simState.actorsById?.ai;
      const playerTeam = simState.teamStateMap?.team_player || simState.teamsById?.team_player;
      const aiTeam = simState.teamStateMap?.team_ai || simState.teamsById?.team_ai;

      if (turn % 2 === 1) {
        if (playerActor) playerActor.money = (playerActor.money || 0) + rollDelta;
        if (playerTeam) {
          playerTeam.money = (playerTeam.money || 0) + rollDelta;
          playerTeam.netWorth = (playerTeam.netWorth || 0) + rollDelta;
        }
      } else {
        if (aiActor) aiActor.money = (aiActor.money || 0) + rollDelta;
        if (aiTeam) {
          aiTeam.money = (aiTeam.money || 0) + rollDelta;
          aiTeam.netWorth = (aiTeam.netWorth || 0) + rollDelta;
        }
      }

      const stateHash = computeCanonicalStateHash(simState);
      turnHashes.push(stateHash);
    }

    return { turnHashes, finalState: simState, totalRngCalls: simState.rng?.callCount || 0 };
  } finally {
    // Strictly restore live gameplay RNG stream state to ensure zero contamination
    restoreRngState(savedRngSnapshot);
  }
}

// Phase 7 Task 7.3: Cheap Estimate Extrapolation Data Structures & Algorithm
export interface ProjectedTeamMetrics {
  teamId: string;
  teamName: string;
  projectedNetWorth: number;
  projectedMoney: number;
  projectedControlledRegionsCount: number;
  projectedControlledRegions: string[];
  projectedVictoryMetricValue: number;
  victoryMetricType: string;
  rank: number;
  winProbability: number;
}

export interface ProjectedOutcomeResult {
  targetTurn: number;
  horizonTurns: number;
  certainty: ProjectedOutcomeCertainty;
  certaintyReason: string;
  simulationMethod: 'full_pass' | 'extrapolation' | 'hybrid';
  teamProjections: Record<string, ProjectedTeamMetrics>;
  projectedWinnerTeamId: string | null;
  timestamp: number;
  confidence?: number;
  projectedHorizon?: number;
  errorNotice?: string;
}

export interface CheapExtrapolationInput {
  currentTurn: number;
  targetHorizon: number;
  teams: Array<{
    id: string;
    name: string;
    netWorth: number;
    money: number;
    controlledRegions: string[];
    challengePoints?: number;
  }>;
  allRegions?: string[];
  victoryGoal?: string;
  history?: Array<{
    turn: number;
    teamNetWorth: Record<string, number>;
    teamMoney: Record<string, number>;
    teamRegionCount: Record<string, number>;
    teamChallengePoints: Record<string, number>;
  }>;
}

export function extrapolateProjectedOutcome(input: CheapExtrapolationInput): ProjectedOutcomeResult {
  const {
    currentTurn,
    targetHorizon,
    teams,
    allRegions = ['NSW', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'NT', 'ACT'],
    victoryGoal = 'netWorth',
    history: inputHistory = []
  } = input;

  const history = Array.isArray(inputHistory) ? inputHistory : [];
  const targetTurn = currentTurn + targetHorizon;
  const dampeningFactor = 0.90;
  const totalMapRegions = allRegions.length || 8;

  const recentHistory = history.slice(-5);
  const hasHistory = recentHistory.length >= 2;

  const rates: Record<string, { netWorthRate: number; regionRate: number; challengeRate: number }> = {};

  teams.forEach(team => {
    let netWorthRate = (team.netWorth || 0) * 0.03;
    let regionRate = 0.05;
    let challengeRate = 0.2;

    if (hasHistory) {
      const first = recentHistory[0];
      const last = recentHistory[recentHistory.length - 1];
      const dt = Math.max(1, (last?.turn ?? 1) - (first?.turn ?? 1));

      const oldNw = first?.teamNetWorth?.[team.id] ?? team.netWorth;
      const newNw = last?.teamNetWorth?.[team.id] ?? team.netWorth;
      netWorthRate = (newNw - oldNw) / dt;

      const oldReg = first?.teamRegionCount?.[team.id] ?? team.controlledRegions.length;
      const newReg = last?.teamRegionCount?.[team.id] ?? team.controlledRegions.length;
      regionRate = (newReg - oldReg) / dt;

      const oldChal = first?.teamChallengePoints?.[team.id] ?? (team.challengePoints || 0);
      const newChal = last?.teamChallengePoints?.[team.id] ?? (team.challengePoints || 0);
      challengeRate = (newChal - oldChal) / dt;
    }

    rates[team.id] = { netWorthRate, regionRate, challengeRate };
  });

  const projectedNetWorths: Record<string, number> = {};
  const projectedMoneys: Record<string, number> = {};

  teams.forEach(team => {
    const rate = rates[team.id].netWorthRate;
    let accumulatedGrowth = 0;
    for (let k = 1; k <= targetHorizon; k++) {
      accumulatedGrowth += rate * Math.pow(dampeningFactor, k);
    }
    projectedNetWorths[team.id] = Math.max(0, Math.round((team.netWorth || 0) + accumulatedGrowth));
    projectedMoneys[team.id] = Math.max(0, Math.round((team.money || 0) + accumulatedGrowth * 0.7));
  });

  const totalProjNw = Object.values(projectedNetWorths).reduce((a, b) => a + b, 0) || 1;
  const rawRegionProjections: Record<string, number> = {};

  teams.forEach(team => {
    const currentCount = team.controlledRegions?.length || 0;
    const nwShare = projectedNetWorths[team.id] / totalProjNw;
    const regRate = rates[team.id].regionRate;
    const expectedGain = regRate * targetHorizon * 0.5 + nwShare * targetHorizon * 0.2;
    const rawProjectedRegions = currentCount + expectedGain;
    rawRegionProjections[team.id] = Math.max(0, Math.min(totalMapRegions, Math.round(rawProjectedRegions)));
  });

  const rawSum = Object.values(rawRegionProjections).reduce((a, b) => a + b, 0);
  const normalizedRegionCounts: Record<string, number> = {};

  if (rawSum > totalMapRegions) {
    teams.forEach(team => {
      normalizedRegionCounts[team.id] = Math.max(
        0,
        Math.min(
          totalMapRegions,
          Math.round((rawRegionProjections[team.id] / (rawSum || 1)) * totalMapRegions)
        )
      );
    });
  } else {
    teams.forEach(team => {
      normalizedRegionCounts[team.id] = Math.max(
        0,
        Math.min(totalMapRegions, Math.round(rawRegionProjections[team.id]))
      );
    });
  }

  const teamProjections: Record<string, ProjectedTeamMetrics> = {};
  let leadingTeamId: string | null = null;
  let highestMetricVal = -Infinity;

  teams.forEach(team => {
    let metricVal = 0;
    if (victoryGoal === 'money') {
      metricVal = projectedMoneys[team.id];
    } else if (victoryGoal === 'regions' || victoryGoal === 'territories') {
      metricVal = normalizedRegionCounts[team.id];
    } else if (victoryGoal === 'challenge_points' || victoryGoal === 'challenges') {
      const currentChal = team.challengePoints || 0;
      const rate = rates[team.id].challengeRate;
      metricVal = Math.round(currentChal + rate * targetHorizon);
    } else {
      metricVal = projectedNetWorths[team.id];
    }

    if (metricVal > highestMetricVal) {
      highestMetricVal = metricVal;
      leadingTeamId = team.id;
    }

    teamProjections[team.id] = {
      teamId: team.id,
      teamName: team.name,
      projectedNetWorth: projectedNetWorths[team.id],
      projectedMoney: projectedMoneys[team.id],
      projectedControlledRegionsCount: normalizedRegionCounts[team.id],
      projectedControlledRegions: team.controlledRegions || [],
      projectedVictoryMetricValue: metricVal,
      victoryMetricType: victoryGoal,
      rank: 1,
      winProbability: 0
    };
  });

  const allMetricVals = Object.values(teamProjections).map(p => p.projectedVictoryMetricValue);
  const maxVal = Math.max(...allMetricVals, 1);
  const expScores = Object.values(teamProjections).map(p => Math.exp((p.projectedVictoryMetricValue / maxVal) * 3));
  const totalExp = expScores.reduce((a, b) => a + b, 0) || 1;

  const sortedTeams = Object.values(teamProjections).sort((a, b) => b.projectedVictoryMetricValue - a.projectedVictoryMetricValue);
  sortedTeams.forEach((tp, idx) => {
    tp.rank = idx + 1;
    const expScore = Math.exp((tp.projectedVictoryMetricValue / maxVal) * 3);
    tp.winProbability = Number((expScore / totalExp).toFixed(2));
  });

  const certaintyInfo = resolveProjectedOutcomeCertainty({
    worldRngMode: 'random',
    aiDeterministic: false,
    isExtrapolated: true,
    horizonTurns: targetHorizon
  });

  return {
    targetTurn,
    horizonTurns: targetHorizon,
    certainty: certaintyInfo.certainty,
    certaintyReason: certaintyInfo.reason,
    simulationMethod: 'extrapolation',
    teamProjections,
    projectedWinnerTeamId: leadingTeamId,
    timestamp: Date.now()
  };
}

export function computeCheapProjectedOutcomeExtrapolation(
  startState: any,
  horizonTurns: number
): ProjectedOutcomeResult {
  const currentTurn = startState?.turnCounter ?? startState?.currentTurn ?? 1;
  const targetHorizon = Math.max(1, horizonTurns);

  const teamsMap = startState?.teamStateMap || startState?.teamsById || {};
  const rawTeamsList: any[] = typeof teamsMap === 'object' && teamsMap !== null ? Object.values(teamsMap) : [];
  const teamsList = rawTeamsList.filter((t: any) => Boolean(t && typeof t === 'object'));

  const parsedTeams = teamsList.length > 0 ? teamsList.map((t: any) => {
    const rawNw = Number(t.netWorth ?? t.money ?? 0);
    const rawMoney = Number(t.money ?? 0);
    const rawCp = Number(t.challengePoints ?? t.points ?? 0);
    return {
      id: t.id || t.teamId || 'team_unknown',
      name: t.name || t.teamName || t.id || 'Unknown Team',
      netWorth: Number.isNaN(rawNw) ? 0 : rawNw,
      money: Number.isNaN(rawMoney) ? 0 : rawMoney,
      controlledRegions: Array.isArray(t.controlledRegions) ? t.controlledRegions : [],
      challengePoints: Number.isNaN(rawCp) ? 0 : rawCp,
    };
  }) : [
    { id: 'team_player', name: 'Player Team', netWorth: 10000, money: 10000, controlledRegions: ['NSW'], challengePoints: 0 },
    { id: 'team_ai', name: 'AI Team', netWorth: 10000, money: 10000, controlledRegions: ['VIC'], challengePoints: 0 }
  ];

  const victoryGoal = startState?.winCondition || startState?.gameSettings?.winCondition || 'net_worth';
  const history = Array.isArray(startState?.history)
    ? startState.history
    : (Array.isArray(startState?.turnHistory)
      ? startState.turnHistory
      : (Array.isArray(startState?.recentPerformance) ? startState.recentPerformance : []));

  return extrapolateProjectedOutcome({
    currentTurn,
    targetHorizon,
    teams: parsedTeams,
    victoryGoal,
    history,
  });
}

export function computeProjectedOutcome(
  startState: any,
  gameSettings: GameSettingsState,
  horizonTurnsOverride?: number
): ProjectedOutcomeResult {
  const horizonTurns = horizonTurnsOverride ?? gameSettings?.projectedOutcomeHorizon ?? 5;
  const currentTurn = startState?.turnCounter ?? startState?.currentTurn ?? 1;
  const targetTurn = currentTurn + horizonTurns;

  const mode = gameSettings?.projectedOutcomeMode || 'auto';
  const worldRngMode = gameSettings?.worldRngMode || 'random';
  const aiDeterministic = Boolean(gameSettings?.aiDeterministic);
  const isDeterministicSetting = Boolean(
    (gameSettings as Record<string, unknown>)?.deterministicMode || (worldRngMode === 'deterministic' && aiDeterministic)
  );

  const useCheapExtrapolation = mode === 'extrapolation_only' || (!isDeterministicSetting && mode === 'auto' && horizonTurns > 15);

  if (useCheapExtrapolation) {
    const cheapResult = computeCheapProjectedOutcomeExtrapolation(startState, horizonTurns);
    const certaintyInfo = resolveProjectedOutcomeCertainty({
      worldRngMode,
      aiDeterministic,
      isExtrapolated: true,
      horizonTurns,
      hasHumanActors: !startState?.isFullAiMatch,
    });
    return {
      ...cheapResult,
      certainty: certaintyInfo.certainty,
      certaintyReason: certaintyInfo.reason,
    };
  }

  try {
    // V9.9 (SECTION 20AS): the projection runs on the match's own seed (a pre-V9.9 match keeps the configured one).
    const simSeed = resolveEffectiveMatchSeed(startState, gameSettings?.worldRngSeed || gameSettings?.aiDeterministicSeed || 1337);
    const { finalState } = runSinglePassSimulation(simSeed, gameSettings, horizonTurns, startState);

    const teamsMap = finalState?.teamsById || finalState?.teamStateMap || startState?.teamsById || startState?.teamStateMap || {};
    const rawTeamsList: any[] = typeof teamsMap === 'object' && teamsMap !== null ? Object.values(teamsMap) : [];
    const teamsList = rawTeamsList.filter((t: any) => Boolean(t && typeof t === 'object'));
    const victoryGoal = startState?.winCondition || gameSettings?.winCondition || 'net_worth';

    const teamProjections: Record<string, ProjectedTeamMetrics> = {};
    let leadingTeamId: string | null = null;
    let highestVal = -Infinity;

    teamsList.forEach((t: any) => {
      const teamId = t.id || t.teamId || 'team_unknown';
      const teamName = t.name || t.teamName || teamId;
      const rawNw = Number(t.netWorth ?? t.money ?? 0);
      const rawMoney = Number(t.money ?? 0);
      const netWorth = Math.round(Number.isNaN(rawNw) ? 0 : rawNw);
      const money = Math.round(Number.isNaN(rawMoney) ? 0 : rawMoney);
      const controlledRegions = Array.isArray(t.controlledRegions) ? t.controlledRegions : [];
      const controlledRegionsCount = controlledRegions.length;
      const rawCp = Number(t.challengePoints ?? 0);
      const challengePoints = Math.round(Number.isNaN(rawCp) ? 0 : rawCp);

      let victoryMetricVal = netWorth;
      if (victoryGoal === 'money') victoryMetricVal = money;
      else if (victoryGoal === 'regions' || victoryGoal === 'territories') victoryMetricVal = controlledRegionsCount;
      else if (victoryGoal === 'challenge_points' || victoryGoal === 'challenges') victoryMetricVal = challengePoints;

      if (victoryMetricVal > highestVal) {
        highestVal = victoryMetricVal;
        leadingTeamId = teamId;
      }

      teamProjections[teamId] = {
        teamId,
        teamName,
        projectedNetWorth: netWorth,
        projectedMoney: money,
        projectedControlledRegionsCount: controlledRegionsCount,
        projectedControlledRegions: controlledRegions,
        projectedVictoryMetricValue: victoryMetricVal,
        victoryMetricType: victoryGoal,
        rank: 1,
        winProbability: 0,
      };
    });

    const projectionsArr = Object.values(teamProjections);
    const maxVal = Math.max(...projectionsArr.map(p => p.projectedVictoryMetricValue), 1);
    const expScores = projectionsArr.map(p => Math.exp((p.projectedVictoryMetricValue / maxVal) * 3));
    const sumExp = expScores.reduce((a, b) => a + b, 0) || 1;

    projectionsArr.sort((a, b) => b.projectedVictoryMetricValue - a.projectedVictoryMetricValue);
    projectionsArr.forEach((tp, idx) => {
      tp.rank = idx + 1;
      const expScore = Math.exp((tp.projectedVictoryMetricValue / maxVal) * 3);
      tp.winProbability = Number((expScore / sumExp).toFixed(2));
    });

    const certaintyInfo = resolveProjectedOutcomeCertainty({
      worldRngMode,
      aiDeterministic,
      isExtrapolated: false,
      horizonTurns,
      hasHumanActors: !startState?.isFullAiMatch,
    });

    return {
      targetTurn,
      horizonTurns,
      certainty: certaintyInfo.certainty,
      certaintyReason: certaintyInfo.reason,
      simulationMethod: 'full_pass',
      teamProjections,
      projectedWinnerTeamId: leadingTeamId,
      timestamp: Date.now(),
    };
  } catch (err) {
    try {
      const cheapResult = computeCheapProjectedOutcomeExtrapolation(startState, horizonTurns);
      return {
        ...cheapResult,
        certainty: 'estimate',
        certaintyReason: `${CERTAINTY_DESCRIPTIONS.estimate} Simulation pass fallback: ${err instanceof Error ? err.message : 'Execution error'}`,
        confidence: 0,
        projectedHorizon: horizonTurns,
        errorNotice: 'Projection computation fallback active',
      };
    } catch (_fallbackErr) {
      return {
        targetTurn,
        horizonTurns,
        certainty: 'estimate',
        certaintyReason: `${CERTAINTY_DESCRIPTIONS.estimate} Projection computation fallback active`,
        simulationMethod: 'extrapolation',
        teamProjections: {},
        projectedWinnerTeamId: null,
        timestamp: Date.now(),
        confidence: 0,
        projectedHorizon: horizonTurns,
        errorNotice: 'Projection computation fallback active',
      };
    }
  }
}

// Phase 7 Task 7.4: Projected Outcome UI Presentation & Quick Action Component
export interface ProjectedOutcomePanelProps {
  gameState: any;
  gameSettings: GameSettingsState;
  onUpdateGameSettings?: (updater: (prev: GameSettingsState) => GameSettingsState) => void;
  className?: string;
}

export const ProjectedOutcomePanel: React.FC<ProjectedOutcomePanelProps> = ({
  gameState,
  gameSettings,
  onUpdateGameSettings,
  className = '',
}) => {
  const horizon = gameSettings?.projectedOutcomeHorizon ?? 5;

  const projectionResult = useMemo(() => {
    if (!gameState) return null;
    return computeProjectedOutcome(gameState, gameSettings, horizon);
  }, [gameState, gameSettings, horizon]);

  if (!projectionResult) return null;

  const { certainty, certaintyReason, teamProjections, projectedWinnerTeamId, horizonTurns, targetTurn } = projectionResult;

  const isDeterministic = Boolean(
    (gameSettings as Record<string, unknown>).deterministicMode ||
    (gameSettings.worldRngMode === 'deterministic' && gameSettings.aiDeterministic)
  );

  const handleMakeDeterministic = () => {
    if (onUpdateGameSettings) {
      onUpdateGameSettings(prev => ({
        ...prev,
        worldRngMode: 'deterministic',
        aiDeterministic: true,
        deterministicMode: true,
      }));
    }
  };

  const certaintyBadgeColors = {
    exact: 'bg-emerald-900/80 text-emerald-300 border-emerald-500/50',
    partial: 'bg-amber-900/80 text-amber-300 border-amber-500/50',
    estimate: 'bg-indigo-900/80 text-indigo-300 border-indigo-500/50',
  };

  const teamsArr = Object.values(teamProjections).sort((a, b) => a.rank - b.rank);

  return (
    <div className={`bg-slate-900/90 border border-slate-700/80 rounded-xl p-4 space-y-3 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">🔮</span>
          <div>
            <h3 className="font-bold text-sm text-slate-100">Projected Outcome Engine</h3>
            <p className="text-xs text-slate-400">
              Trajectory projection for Turn {targetTurn} (+{horizonTurns} turns)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${certaintyBadgeColors[certainty]}`}>
            Badge: {CERTAINTY_LABELS[certainty]}
          </span>
          {!isDeterministic && (
            <button
              onClick={handleMakeDeterministic}
              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded shadow transition cursor-pointer flex items-center gap-1"
              title="Switch to deterministic PRNG mode to upgrade certainty to Exact"
            >
              🎯 Make Deterministic
            </button>
          )}
        </div>
      </div>

      <div className="text-xs text-slate-300 bg-slate-950/60 p-2 rounded border border-slate-800/60">
        <span className="font-semibold text-slate-400">Certainty Factor: </span>
        {certaintyReason || CERTAINTY_DESCRIPTIONS[certainty]}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {teamsArr.map((tp) => {
          const isWinner = tp.teamId === projectedWinnerTeamId;
          return (
            <div
              key={tp.teamId}
              className={`p-3 rounded-lg border text-xs space-y-1.5 transition ${
                isWinner
                  ? 'bg-sky-950/40 border-sky-500/50 text-sky-100'
                  : 'bg-slate-800/50 border-slate-700/60 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between font-bold">
                <span className="flex items-center gap-1.5">
                  <span>#{tp.rank}</span>
                  <span className={isWinner ? 'text-sky-300' : ''}>{tp.teamName}</span>
                  {isWinner && <span className="text-amber-400">👑 Projecting Win</span>}
                </span>
                <span className="text-emerald-400 font-mono font-bold">
                  {(tp.winProbability * 100).toFixed(0)}% Win Prob
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1 pt-1 text-[11px] border-t border-slate-800">
                <div>
                  <span className="text-slate-400 block">Net Worth</span>
                  <span className="font-semibold text-slate-200">${tp.projectedNetWorth.toLocaleString('en-AU')}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Cash</span>
                  <span className="font-semibold text-slate-200">${tp.projectedMoney.toLocaleString('en-AU')}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Regions</span>
                  <span className="font-semibold text-slate-200">{tp.projectedControlledRegionsCount} / 8</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export function verify2xDeterminism(
  seed: number,
  config?: Partial<GameSettingsState>
): DeterminismVerificationReport {
  const matchId = `det_verify_${seed}`;
  const totalTurnsToVerify = 10;

  const pass1 = runSinglePassSimulation(seed, config, totalTurnsToVerify);
  const pass2 = runSinglePassSimulation(seed, config, totalTurnsToVerify);

  const stateDivergences: any[] = [];

  for (let turnIdx = 0; turnIdx < totalTurnsToVerify; turnIdx++) {
    const hash1 = pass1.turnHashes[turnIdx];
    const hash2 = pass2.turnHashes[turnIdx];

    if (hash1 !== hash2) {
      stateDivergences.push({
        turn: turnIdx + 1,
        field: 'checksum',
        expected: hash1,
        actual: hash2,
      });
      const finalHash = hash1 || '00000000';
      return {
        isDeterministic: false,
        matchId,
        turnCount: turnIdx,
        totalTurnsVerified: turnIdx,
        totalRngCalls: pass1.totalRngCalls || 0,
        checksum: finalHash,
        stateDivergences,
        timestamp: new Date().toISOString(),
        divergedTurn: turnIdx + 1,
        expectedHash: hash1,
        actualHash: hash2,
        summary: `Determinism verification FAILED at turn ${turnIdx + 1}. Pass 1 hash: ${hash1}, Pass 2 hash: ${hash2}.`
      };
    }
  }

  const finalHash = pass1.turnHashes[totalTurnsToVerify - 1] || '00000000';
  return {
    isDeterministic: true,
    matchId,
    turnCount: totalTurnsToVerify,
    totalTurnsVerified: totalTurnsToVerify,
    totalRngCalls: pass1.totalRngCalls || 0,
    checksum: finalHash,
    stateDivergences: [],
    timestamp: new Date().toISOString(),
    divergedTurn: null,
    expectedHash: finalHash,
    actualHash: finalHash,
    summary: `Determinism verification PASSED across ${totalTurnsToVerify} turns for seed ${seed}.`
  };
}
// --- Component 4: Settings Dependency Inspector & Replay Safety ---

export interface SettingDependencyViolation {
  settingKey: keyof GameSettingsState;
  currentValue: any;
  dependentMasterKey: keyof GameSettingsState;
  severity: 'error' | 'warning' | 'info';
  message: string;
  autoFixValue: any;
}

export interface SettingConflict {
  settingA: keyof GameSettingsState;
  settingB: keyof GameSettingsState;
  description: string;
  recommendedResolution: string;
  autoFixSettings: Partial<GameSettingsState>;
}

export interface ReplayInvalidationReport {
  preservesReplayCompatibility: boolean;
  invalidatingKeys: Array<{
    key: keyof GameSettingsState;
    reason: string;
  }>;
}

export interface LoadPreviewState {
  isOpen: boolean;
  data: SaveGameData | null;
  health?: any; // V9.5 SaveHealthReport for the previewed file
  slotName?: string;
  filename?: string;
}

export interface SettingsDependencyReport {
  isValid: boolean;
  violations: SettingDependencyViolation[];
  conflicts: SettingConflict[];
  invalidationReport: ReplayInvalidationReport;
  replayInvalidation: ReplayInvalidationReport;
  totalSettingsChecked: number;
  activeSettingsCount: number;
  inertSettingsCount: number;
  effectiveSettings: GameSettingsState;
  healthScore: number;
}

export const REPLAY_CRITICAL_SETTING_KEYS = new Set<keyof GameSettingsState>([
  'aiDeterministic',
  'worldRngMode',
  'winCondition',
  'totalDays',
  'actionLimitsEnabled',
  'maxActionsPerTurn'
]);

export const REPLAY_SAFE_DEFAULT_SETTINGS: Partial<GameSettingsState> = {
  worldRngMode: 'deterministic',
  aiDeterministic: true,
  aiDeterministicSeed: 10001,
  worldRngSeed: 20002,
  aiReplayRecordingEnabled: true,
  gameActivityLedgerEnabled: true,
  deterministicRngActive: true
};
export const inspectSettingsDependencies = (settings: GameSettingsState): SettingsDependencyReport => {
  const violations: SettingDependencyViolation[] = [];
  const conflicts: SettingConflict[] = [];
  const invalidatingKeys: Array<{ key: keyof GameSettingsState; reason: string }> = [];
  const effectiveSettings = { ...settings };

  // Master switch 1: teamCompetitiveAiEnabled governs teamTreasuryEnabled, teamCashVaultEnabled, teamTreasuryAllowHumanFundingRequests
  if (!settings.teamCompetitiveAiEnabled) {
    if (settings.teamTreasuryEnabled) {
      violations.push({
        settingKey: 'teamTreasuryEnabled',
        currentValue: settings.teamTreasuryEnabled,
        dependentMasterKey: 'teamCompetitiveAiEnabled',
        severity: 'warning',
        message: 'Team Treasury requires Competitive AI to be enabled.',
        autoFixValue: false
      });
    }
    effectiveSettings.teamTreasuryEnabled = false;

    if (settings.teamCashVaultEnabled) {
      violations.push({
        settingKey: 'teamCashVaultEnabled',
        currentValue: settings.teamCashVaultEnabled,
        dependentMasterKey: 'teamCompetitiveAiEnabled',
        severity: 'warning',
        message: 'Team Cash Vault requires Competitive AI to be enabled.',
        autoFixValue: false
      });
    }
    effectiveSettings.teamCashVaultEnabled = false;

    if (settings.teamTreasuryAllowHumanFundingRequests) {
      violations.push({
        settingKey: 'teamTreasuryAllowHumanFundingRequests',
        currentValue: settings.teamTreasuryAllowHumanFundingRequests,
        dependentMasterKey: 'teamCompetitiveAiEnabled',
        severity: 'warning',
        message: 'Human Funding Requests require Competitive AI to be enabled.',
        autoFixValue: false
      });
    }
    effectiveSettings.teamTreasuryAllowHumanFundingRequests = false;
  }

  // Master switch 2: aiStrategyLabEnabled governs aiStrategyLabSafeRangesEnabled
  if (!settings.aiStrategyLabEnabled) {
    if (settings.aiStrategyLabSafeRangesEnabled) {
      violations.push({
        settingKey: 'aiStrategyLabSafeRangesEnabled',
        currentValue: settings.aiStrategyLabSafeRangesEnabled,
        dependentMasterKey: 'aiStrategyLabEnabled',
        severity: 'warning',
        message: 'Strategy Lab Safe Ranges require AI Strategy Lab to be enabled.',
        autoFixValue: false
      });
    }
    effectiveSettings.aiStrategyLabSafeRangesEnabled = false;
  }

  // Master switch 3: advancedLoansEnabled governs creditScoreEnabled
  if (!settings.advancedLoansEnabled) {
    if (settings.creditScoreEnabled) {
      violations.push({
        settingKey: 'creditScoreEnabled',
        currentValue: settings.creditScoreEnabled,
        dependentMasterKey: 'advancedLoansEnabled',
        severity: 'warning',
        message: 'Credit Score System requires Advanced Loans to be enabled.',
        autoFixValue: false
      });
    }
    effectiveSettings.creditScoreEnabled = false;
  }

  if (settings.teamEconomyGovernorEnabled && !settings.gameActivityLedgerEnabled) {
    violations.push({
      settingKey: 'teamEconomyGovernorEnabled',
      currentValue: true,
      dependentMasterKey: 'gameActivityLedgerEnabled',
      severity: 'warning',
      message: 'Economy Governor requires Game Activity Ledger to be enabled.',
      autoFixValue: false
    });
    effectiveSettings.teamEconomyGovernorEnabled = false;
  }

  if (!settings.adaptiveAiEnabled && settings.adaptiveAiRubberBanding) {
    violations.push({
      settingKey: 'adaptiveAiRubberBanding',
      currentValue: true,
      dependentMasterKey: 'adaptiveAiEnabled',
      severity: 'warning',
      message: 'Adaptive AI Rubber Banding requires Adaptive AI to be enabled.',
      autoFixValue: false
    });
    effectiveSettings.adaptiveAiRubberBanding = false;
  }

  if (settings.teammatePerformanceSync2Enabled && settings.teammatePerformanceSyncEnabled) {
    conflicts.push({
      settingA: 'teammatePerformanceSync2Enabled',
      settingB: 'teammatePerformanceSyncEnabled',
      description: 'Teammate Performance Sync 2.0 supersedes Sync 1.0 when both are enabled.',
      recommendedResolution: 'Disable Sync 1.0 to prevent duplicate performance adjustments.',
      autoFixSettings: { teammatePerformanceSyncEnabled: false }
    });
    effectiveSettings.teammatePerformanceSyncEnabled = false;
  }

  if (settings.worldRngMode === 'random' && settings.aiReplayRecordingEnabled) {
    conflicts.push({
      settingA: 'worldRngMode',
      settingB: 'aiReplayRecordingEnabled',
      description: 'Replay recording while every match gets a new world seed: a recording only replays on the seed of the match it was made in.', // V9.9 (SECTION 20AU): wording — Random mode is seeded
      recommendedResolution: 'Switch worldRngMode to "deterministic" or disable replay recording.',
      autoFixSettings: { worldRngMode: 'deterministic' }
    });
    effectiveSettings.worldRngMode = 'deterministic';
  }

  for (const k of REPLAY_CRITICAL_SETTING_KEYS) {
    if (REPLAY_SAFE_DEFAULT_SETTINGS[k] !== undefined && settings[k] !== REPLAY_SAFE_DEFAULT_SETTINGS[k]) {
      invalidatingKeys.push({
        key: k,
        reason: `Setting ${String(k)} differs from replay-safe requirement.`
      });
    }
  }

  const invalidationReport = {
    preservesReplayCompatibility: invalidatingKeys.length === 0,
    invalidatingKeys
  };

  const isValid = violations.length === 0 && conflicts.length === 0;
  const totalSettingsChecked = Object.keys(settings || {}).length || 60;
  const inertSettingsCount = violations.length;
  const activeSettingsCount = totalSettingsChecked - inertSettingsCount;

  return {
    isValid,
    violations,
    conflicts,
    invalidationReport,
    replayInvalidation: invalidationReport,
    totalSettingsChecked,
    activeSettingsCount,
    inertSettingsCount,
    effectiveSettings,
    healthScore: isValid ? 100 : Math.max(0, 100 - violations.length * 10 - conflicts.length * 15)
  };
};
export function settingsValuesEqual(a: unknown, b: unknown, seen?: WeakSet<object>): boolean {
  if (a === b) return true;
  if (a == null || b == null) return a === b;
  if (typeof a !== 'object' || typeof b !== 'object') return false;

  const seenSet = seen || new WeakSet<object>();
  if (seenSet.has(a as object) || seenSet.has(b as object)) return true;
  seenSet.add(a as object);
  seenSet.add(b as object);

  const isArrayA = Array.isArray(a);
  const isArrayB = Array.isArray(b);
  if (isArrayA !== isArrayB) return false;

  if (isArrayA && isArrayB) {
    const arrA = a as unknown[];
    const arrB = b as unknown[];
    if (arrA.length !== arrB.length) return false;
    return arrA.every((val, i) => settingsValuesEqual(val, arrB[i], seenSet));
  }

  const objA = a as Record<string, unknown>;
  const objB = b as Record<string, unknown>;
  const keysA = Object.keys(objA);
  const keysB = Object.keys(objB);
  if (keysA.length !== keysB.length) return false;
  return keysA.every(key => Object.prototype.hasOwnProperty.call(objB, key) && settingsValuesEqual(objA[key], objB[key], seenSet));
}

// SH3: Reusable SettingsSlider component with local drag state debouncing and id/htmlFor label pairing
export interface SettingsSliderProps {
  id: string;
  label?: React.ReactNode | ((value: number) => React.ReactNode);
  labelClassName?: string;
  min: number | string;
  max: number | string;
  step?: number | string;
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  className?: string;
  containerClassName?: string;
  valueFormatter?: (val: number) => string | number;
}

interface ReplayCompatibilityCheck {
  id: string;
  label: string;
  name?: string;
  status: 'passed' | 'warning' | 'failed';
  details: string;
  message?: string;
}

interface SettingsReplayCompatibilityReport {
  isCompatible: boolean;
  compatibilityScore: number;
  status: 'fully_compatible' | 'partially_compatible' | 'incompatible';
  checks: ReplayCompatibilityCheck[];
}

export function inspectLoadedReplayCompatibility(
  replayFile: ReplayFile,
  currentSettings?: GameSettingsState
): SettingsReplayCompatibilityReport {
  const checks: ReplayCompatibilityCheck[] = [];

  const aiSeed = replayFile.initialConfig ? replayFile.initialConfig.aiSeed : (replayFile.header as Record<string, unknown>)?.aiDeterministicSeed;
  const isAiSeeded = typeof aiSeed === 'number' && aiSeed > 0;
  checks.push({
    id: 'ai_determinism',
    label: 'AI Deterministic PRNG Stream',
    status: isAiSeeded ? 'passed' : 'warning',
    details: isAiSeeded ? `Valid AI seed recorded (${aiSeed}).` : 'Unseeded AI decision stream detected.'
  });

  const worldSeed = replayFile.initialConfig ? replayFile.initialConfig.worldSeed : (replayFile.header as Record<string, unknown>)?.worldRngSeed;
  const isWorldSeeded = typeof worldSeed === 'number' && worldSeed > 0;
  checks.push({
    id: 'world_rng',
    label: 'World RNG Determinism',
    status: isWorldSeeded ? 'passed' : 'warning',
    details: isWorldSeeded ? `Seeded world RNG (${worldSeed}).` : 'Unseeded world RNG stream.'
  });

  const ver = replayFile.schemaVersion || replayFile.gameVersion;
  checks.push({
    id: 'schema_version',
    label: 'Replay Schema Version',
    status: ver ? 'passed' : 'warning',
    details: `Replay format v${ver || '1.0'}.`
  });

  const checksumCheck = verifyReplayChecksum(replayFile);
  const actualChecksum = replayFile.checksum || (replayFile as FlexibleReplayFile).integrity?.checksum;
  const isValidChecksum = !actualChecksum || checksumCheck.ok;
  checks.push({
    id: 'checksum_integrity',
    label: 'Checksum Integrity',
    status: isValidChecksum ? 'passed' : 'failed',
    details: isValidChecksum ? 'Replay checksum matches event payload hash.' : 'Checksum mismatch or tampered replay file.'
  });

  const isTruncated = replayFile.truncated === true;
  const firstSeq = replayFile.events?.[0]?.sequence;
  let completenessStatus: 'passed' | 'warning' | 'failed' = 'passed';
  let completenessMessage = 'Complete event stream recorded.';

  if (isTruncated) {
    completenessStatus = 'warning';
    completenessMessage = `Replay truncated at cap (sequence ${replayFile.truncatedAtSequence ?? 'unknown'}).`;
  } else if (firstSeq === 0 || firstSeq === undefined) {
    completenessStatus = 'passed';
    completenessMessage = 'Complete event stream recorded.';
  } else if (firstSeq > 0) {
    completenessStatus = 'failed';
    completenessMessage = `Replay event stream is missing initial events (starts at sequence ${firstSeq}).`;
  }

  checks.push({
    id: 'replay_completeness',
    label: 'Event Stream Integrity',
    name: 'Event Stream Integrity',
    status: completenessStatus,
    details: completenessMessage,
    message: completenessMessage
  });

  if (currentSettings) {
    const recordedSettings = replayFile.initialConfig?.gameSettings || replayFile.settingsSnapshot;
    const recordedWinCond = recordedSettings?.winCondition;
    const winCondMatches = !recordedWinCond || currentSettings.winCondition === recordedWinCond;

    const recordedDifficulty = (replayFile.initialConfig as unknown as Record<string, any>)?.aiDifficulty || recordedSettings?.teamModeAiDifficultyPreset;
    const difficultyMatches = !recordedDifficulty || currentSettings.teamModeAiDifficultyPreset === recordedDifficulty;

    const recordedActionLimits = recordedSettings?.actionLimitsEnabled;
    const actionLimitsMatches = recordedActionLimits === undefined || currentSettings.actionLimitsEnabled === recordedActionLimits;

    const recordedMaxActions = recordedSettings?.maxActionsPerTurn;
    const maxActionsMatches = recordedMaxActions === undefined || currentSettings.maxActionsPerTurn === recordedMaxActions;

    // V10.1 (SECTION 20BG): the real budget keys (the Simple view and Smart plans only ever wrote these); a recording without them (older replay) is not compared on them.
    const v101RecordedPlayerApd = (recordedSettings as Partial<GameSettingsState> | undefined)?.playerActionsPerDay;
    const v101RecordedAiApd = (recordedSettings as Partial<GameSettingsState> | undefined)?.aiActionsPerDay;
    const v101ActionsPerDayMatches = (typeof v101RecordedPlayerApd !== 'number' || currentSettings.playerActionsPerDay === v101RecordedPlayerApd) && (typeof v101RecordedAiApd !== 'number' || currentSettings.aiActionsPerDay === v101RecordedAiApd);
    const allParityPassed = winCondMatches && difficultyMatches && actionLimitsMatches && maxActionsMatches && v101ActionsPerDayMatches;
    checks.push({
      id: 'runtime_parity',
      label: 'Active Settings Alignment',
      status: allParityPassed ? 'passed' : 'warning',
      details: allParityPassed
        ? 'Match parameters (win condition, difficulty, action rules) match active settings.'
        : 'Active game settings differ from recorded replay parameters.'
    });
  }

  const passedCount = checks.filter(c => c.status === 'passed').length;
  const warningCount = checks.filter(c => c.status === 'warning').length;
  const failedCount = checks.filter(c => c.status === 'failed').length;

  const score = Math.max(0, Math.round((passedCount / checks.length) * 100 - failedCount * 25));
  const status = failedCount > 0 ? 'incompatible' : warningCount > 0 ? 'partially_compatible' : 'fully_compatible';

  return {
    isCompatible: failedCount === 0,
    compatibilityScore: score,
    status,
    checks
  };
}
// --- Component 5: AI Operations Auditor Expansion ---

export interface AiDecisionContextMetrics {
  totalDecisionsMade: number;
  avgDecisionTimeMs: number;
  actionCategoryBreakdown: Record<string, number>;
  proposalAcceptanceRate: number;
  fallbackDecisionRate: number;
  mistakeRollRate: number;
}

export interface CounterfactualUtilityMetrics {
  totalEvaluations: number;
  avgChosenScore: number;
  avgTopAlternativeScore: number;
  suboptimalChoiceRate: number;
  totalUtilityGap: number;
}

export interface GovernanceVotingStats {
  proposalsSubmitted: number;
  proposalsApproved: number;
  proposalsRejected: number;
  complianceRate: number;
}

interface AuditorDecisionEvaluationReport {
  timestamp: number;
  teamId: string;
  decisionMetrics: AiDecisionContextMetrics;
  counterfactualMetrics: CounterfactualUtilityMetrics;
  governanceStats: GovernanceVotingStats;
  incidentsFlaggedCount: number;
  auditPassed: boolean;
  summary: {
    totalDecisions: number;
    totalIncidents: number;
    activeIncidentsCount: number;
    safeModeTriggered: boolean;
  };
}

function evaluateDirectiveCompliance(directivesOrState: any): number {
  if (!directivesOrState) return 0;

  let directivesList: any[] = [];
  if (Array.isArray(directivesOrState)) {
    directivesList = directivesOrState;
  } else if (typeof directivesOrState === 'object') {
    if (Array.isArray(directivesOrState.directives)) {
      directivesList = directivesOrState.directives;
    } else if (Array.isArray(directivesOrState.overseer?.directives)) {
      directivesList = directivesOrState.overseer.directives;
    } else if (Array.isArray(directivesOrState.messageLog)) {
      directivesList = directivesOrState.messageLog;
    } else if (typeof directivesOrState.complianceRate === 'number') {
      return directivesOrState.complianceRate;
    }
  }

  if (directivesList.length === 0) {
    return 0;
  }

  let compliantCount = 0;
  let evaluatedCount = 0;

  for (const d of directivesList) {
    if (!d) continue;
    const st = String(d.status || d.state || '').toLowerCase();
    if (st === 'accepted' || st === 'completed' || st === 'approved' || st === 'acknowledged') {
      compliantCount++;
      evaluatedCount++;
    } else if (st === 'rejected' || st === 'expired' || st === 'revoked' || st === 'failed') {
      evaluatedCount++;
    } else if (st === 'active' || st === 'pending') {
      if (d.compliant !== undefined) {
        evaluatedCount++;
        if (d.compliant) compliantCount++;
      }
    }
  }

  return evaluatedCount > 0 ? Math.round((compliantCount / evaluatedCount) * 100) : 0;
}

export function getAiAuditorReport(
  gameState: any,
  teamIdOrTeams: any = 'team_ai'
): AuditorDecisionEvaluationReport {
  const prevPolicy = globalRngRegistry.auditPolicy || 'monitor';
  let teamId = 'team_ai';
  let teamsByIdObject: Record<string, any> | null = null;

  if (typeof teamIdOrTeams === 'string') {
    teamId = teamIdOrTeams;
  } else if (typeof teamIdOrTeams === 'object' && teamIdOrTeams !== null) {
    teamsByIdObject = teamIdOrTeams;
  }

  const team = (teamsByIdObject && teamsByIdObject[teamId])
    || gameState?.teamsById?.[teamId]
    || gameState?.teamStateMap?.[teamId]
    || (typeof gameState?.teamsById === 'object' ? Object.values(gameState.teamsById)[0] : null);

  const aiState = gameState?.aiState || team?.aiState || (gameState?.teamsById?.[teamId] && (gameState.teamsById[teamId].aiState || gameState.teamsById[teamId])) || team || {};

  const ledgerEvents: any[] = Array.isArray(gameState?.activityLedger?.events)
    ? gameState.activityLedger.events
    : Array.isArray(gameState?.gameActivityLedger?.events)
    ? gameState.gameActivityLedger.events
    : Array.isArray(gameState?.eventLogs)
    ? gameState.eventLogs
    : Array.isArray(gameState?.ledger?.events)
    ? gameState.ledger.events
    : [];

  const totalDecisions = ledgerEvents.length > 0
    ? ledgerEvents.filter((ev: any) => ev?.category?.includes('ai') || ev?.category?.includes('decision') || ev?.category?.includes('action') || ev?.type?.includes('decision')).length || ledgerEvents.length
    : (aiState.decisionsMade || aiState.totalDecisions || 0);

  const incidentsList: any[] = Array.isArray(team?.auditor?.incidents)
    ? team.auditor.incidents
    : Array.isArray(aiState.incidents)
    ? aiState.incidents
    : Array.isArray(gameState?.auditorIncidents)
    ? gameState.auditorIncidents
    : [];
  
  const totalIncidents = incidentsList.length > 0 ? incidentsList.length : (aiState.incidentsFlaggedCount || 0);
  const activeIncidentsCount = incidentsList.length > 0
    ? incidentsList.filter((inc: any) => inc && (inc.status === 'active' || inc.status === 'detected' || inc.status === 'investigating' || inc.active || (inc.resolved !== undefined && !inc.resolved))).length
    : (aiState.activeIncidentsCount || 0);
  const safeModeTriggered = Boolean(aiState.safeModeTriggered || aiState.safeMode || aiState.inSafeMode || team?.auditor?.inSafeMode || false);

  const categoryBreakdown: Record<string, number> = {};
  ledgerEvents.forEach((ev: any) => {
    if (!ev) return;
    const cat = ev.category || 'work';
    categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + 1;
  });

  const proposalsList: any[] = Array.isArray(aiState.proposals)
    ? aiState.proposals
    : Array.isArray(team?.proposals)
    ? team.proposals
    : Array.isArray(gameState?.proposals)
    ? gameState.proposals
    : [];

  const approvedProposalsList = proposalsList.filter((p: any) => p && (p.status === 'accepted' || p.status === 'approved' || p.approved || p.passed));

  const allTraces: any[] = [];
  const historyByActor = gameState?.decisionState?.historyByActor || aiState?.historyByActor || team?.historyByActor;
  if (historyByActor && typeof historyByActor === 'object') {
    Object.values(historyByActor).forEach((traces: any) => {
      if (Array.isArray(traces)) {
        allTraces.push(...traces);
      }
    });
  } else if (Array.isArray(aiState.decisionTraces)) {
    allTraces.push(...aiState.decisionTraces);
  }

  let totalDecisionTimeMs = 0;
  let fallbackCount = 0;
  let mistakeCount = 0;
  let totalChosenScore = 0;
  let totalTopAltScore = 0;
  let suboptimalCount = 0;
  let totalUtilityGap = 0;
  let validTraceCount = 0;

  allTraces.forEach(t => {
    if (!t) return;
    validTraceCount++;
    const duration = typeof t.durationMs === 'number' ? t.durationMs : (typeof t.decisionTimeMs === 'number' ? t.decisionTimeMs : 15);
    totalDecisionTimeMs += duration;

    const actionStr = String(t.chosenAction || '').toLowerCase();
    if (actionStr === 'wait' || actionStr === 'pass' || actionStr === 'idle' || actionStr === 'fallback' || t.isFallback) {
      fallbackCount++;
    }

    if (t.isMistakeRoll || t.mistakeRoll) {
      mistakeCount++;
    }

    const candidates: any[] = Array.isArray(t.candidates) ? t.candidates : [];
    if (candidates.length > 0) {
      const chosenCand = candidates.find((c: any) => c.type === t.chosenAction || c.action === t.chosenAction) || candidates[0];
      const chosenScore = chosenCand?.adjustedScore ?? chosenCand?.rawScore ?? 0;
      
      const sortedCandidates = [...candidates].sort((a: any, b: any) => ((b.adjustedScore ?? b.rawScore ?? 0) - (a.adjustedScore ?? a.rawScore ?? 0)));
      const topCand = sortedCandidates[0];
      const topScore = topCand?.adjustedScore ?? topCand?.rawScore ?? chosenScore;

      const altCand = sortedCandidates.find((c: any) => c !== chosenCand) || topCand;
      const topAltScore = altCand?.adjustedScore ?? altCand?.rawScore ?? 0;

      const gap = Math.max(0, topScore - chosenScore);

      totalChosenScore += chosenScore;
      totalTopAltScore += topAltScore;
      totalUtilityGap += gap;

      if (gap > 0.01) {
        suboptimalCount++;
      }
    }
  });

  const avgDecisionTimeMs = validTraceCount > 0
    ? Math.round(totalDecisionTimeMs / validTraceCount)
    : (aiState.avgDecisionTimeMs || 0);

  const fallbackDecisionRate = validTraceCount > 0
    ? Math.round((fallbackCount / validTraceCount) * 100)
    : (aiState.fallbackDecisionRate || 0);

  const mistakeRollRate = validTraceCount > 0
    ? Math.round((mistakeCount / validTraceCount) * 100)
    : (aiState.mistakeRollRate || 0);

  const avgChosenScore = validTraceCount > 0
    ? Math.round((totalChosenScore / validTraceCount) * 100) / 100
    : (aiState.avgChosenScore || 0);

  const avgTopAlternativeScore = validTraceCount > 0
    ? Math.round((totalTopAltScore / validTraceCount) * 100) / 100
    : (aiState.avgTopAlternativeScore || 0);

  const suboptimalChoiceRate = validTraceCount > 0
    ? Math.round((suboptimalCount / validTraceCount) * 100)
    : (aiState.suboptimalChoiceRate || 0);

  const complianceRate = evaluateDirectiveCompliance(team || aiState || gameState);

  const proposalsSubmitted = aiState.proposalsSubmitted ?? (proposalsList.length > 0 ? proposalsList.length : 0);
  const proposalsApproved = aiState.proposalsApproved ?? (proposalsList.length > 0 ? approvedProposalsList.length : 0);
  const proposalsRejected = aiState.proposalsRejected ?? (proposalsList.length > 0 ? (proposalsList.length - approvedProposalsList.length) : 0);
  const proposalAcceptanceRate = aiState.proposalAcceptanceRate ?? (proposalsList.length > 0 ? Math.round((approvedProposalsList.length / proposalsList.length) * 100) : 0);

  return {
    timestamp: Date.now(),
    teamId,
    decisionMetrics: {
      totalDecisionsMade: totalDecisions,
      avgDecisionTimeMs,
      actionCategoryBreakdown: Object.keys(categoryBreakdown).length > 0 ? categoryBreakdown : {},
      proposalAcceptanceRate,
      fallbackDecisionRate,
      mistakeRollRate
    },
    counterfactualMetrics: {
      totalEvaluations: totalDecisions,
      avgChosenScore,
      avgTopAlternativeScore,
      suboptimalChoiceRate,
      totalUtilityGap: Math.round(totalUtilityGap * 100) / 100
    },
    governanceStats: {
      proposalsSubmitted,
      proposalsApproved,
      proposalsRejected,
      complianceRate
    },
    incidentsFlaggedCount: totalIncidents,
    auditPassed: activeIncidentsCount === 0 && !safeModeTriggered,
    summary: {
      totalDecisions,
      totalIncidents,
      activeIncidentsCount,
      safeModeTriggered
    }
  };
}
// --- Component 6: Internal Developer Test Suite ---


// MILESTONE 7: HUMAN COPILOT AI DEV SELF-TESTS DIAGNOSTIC ENGINE

export interface CoPilotDevSelfTestCase {
  id: string;
  name: string;
  category: string;
  status: 'passed' | 'failed' | 'skipped';
  durationMs: number;
  errorMessage?: string;
  success?: boolean;
}

export interface CoPilotDevSelfTestCategoryResult {
  category: string;
  categoryId?: string;
  categoryName?: string;
  total: number;
  totalTests?: number;
  passed: number;
  passedCount?: number;
  failed: number;
  failedCount?: number;
  durationMs?: number;
  tests: CoPilotDevSelfTestCase[];
  overallStatus?: 'passed' | 'failed';
}

export interface CoPilotDevSelfTestReport {
  timestamp: number;
  totalCategories: number;
  passedCategories: number;
  failedCategories: number;
  totalTests: number;
  passedCount: number;
  failedCount: number;
  failedTests: number;
  passRate: number;
  executionTimeMs: number;
  categories: CoPilotDevSelfTestCategoryResult[];
  overallStatus: 'passed' | 'failed';
  success: boolean;
  summary: string;
}


export interface PendingSettingsNavigation {
  tab: SettingsHubTabId;
  sectionId?: string;
  fieldKey?: string;
  highlight?: boolean;
  expandIfCollapsed?: boolean;
  resultIndex?: number;
  timestamp: number;
}

export interface SettingsHubContextValue {
  searchMatchedIds: Set<string> | null;
  activeTab: SettingsHubTabId;
  changedOnly: boolean;
  changedFieldKeys: (keyof GameSettingsState)[];
  collapsedSections: Record<string, boolean>;
  onToggleCollapse: (id: string) => void;
  /** V10.1 (SECTION 20BG): false when "Allow Category Collapse" is off; sections then stay open and show no fold arrow. Absent = allowed. */
  allowCollapse?: boolean;
  border: string;
  buttonSecondary: string;
  settingsSearchViewMode?: 'results' | 'focused';
  focusedSearchResultIndex?: number;
  pendingSettingsNavigation?: PendingSettingsNavigation | null;
  /** V11.0 (SECTION 20BN): the layered Settings for this draw (absent or null: the classic hub, exactly as before). */
  v113?: V113Hub | null;
}
export interface SettingsGateNoticeProps {
  /** The trailing phrase, e.g. "the Economy Governor" or "Action Overrides". */
  systemPhrase: string;
  /** True when the current match is Team Mode; drives the secondary warning. */
  isTeamMode: boolean;
  onEnable: () => void;
  onNavigateToMaster: () => void;
  border: string;
  buttonSecondary: string;
}

export type SettingsSectionCtxValue = SettingsHubContextValue;


// AI COMMAND CENTER UI COMPONENTS (Milestone 4)

interface CommandCenterCompactWidgetProps {
  commandCenterState: CommandCenterState;
  onOpenDashboard: () => void;
  commandCenterSettings?: CommandCenterSettings;
  onUpdateSettings?: (newSettings: Partial<CommandCenterSettings>) => void;
  allowMinimization?: boolean;
}

// Safe React hook accessor for isolated test harnesses and headless execution
export const safeUseState = <T,>(initial: T | (() => T)): [T, (val: T | ((prev: T) => T)) => void] => {
  if (typeof React !== 'undefined' && typeof (React as any).useState === 'function') {
    try {
      return (React as any).useState(initial);
    } catch {
      // Dispatcher null in test harness
    }
  }
  if (typeof useState === 'function') {
    try {
      return useState(initial);
    } catch {
      // Dispatcher null in test harness
    }
  }
  const initVal = typeof initial === 'function' ? (initial as any)() : initial;
  return [initVal, () => {}];
};


export const safeUseEffect = (effect: React.EffectCallback, deps?: React.DependencyList): void => {
  if (typeof React !== 'undefined' && typeof (React as any).useEffect === 'function') {
    try {
      return (React as any).useEffect(effect, deps);
    } catch {
      // Dispatcher null in test harness
    }
  }
  if (typeof useEffect === 'function') {
    try {
      return useEffect(effect, deps);
    } catch {
      // Dispatcher null in test harness
    }
  }
};

const AI_COMMAND_CENTER_MINIMIZED_STORAGE_KEY = "ai_command_center_minimized_state";

export const CommandCenterCompactWidget: React.FC<
  CommandCenterCompactWidgetProps & { startMinimized?: boolean; onDismiss?: () => void }
> = ({
  commandCenterState,
  onOpenDashboard,
  commandCenterSettings,
  onUpdateSettings,
  allowMinimization: propAllowMinimization,
  startMinimized = false,
  onDismiss,
}) => {
  const allowMinimization = propAllowMinimization ?? commandCenterSettings?.allowMinimization ?? true;
  const allowDragging = commandCenterSettings?.allowDragging === true;

  const [isMinimized, setIsMinimized] = safeUseState<boolean>(() => {
    if (!allowMinimization) return false;
    if (commandCenterSettings?.rememberMinimizedState) {
      try {
        if (typeof window !== 'undefined') {
          const stored = sessionStorage.getItem(AI_COMMAND_CENTER_MINIMIZED_STORAGE_KEY) ?? localStorage.getItem(AI_COMMAND_CENTER_MINIMIZED_STORAGE_KEY);
          if (stored !== null) return stored === 'true';
        }
      } catch {}
    }
    return commandCenterSettings?.compactWidgetDefault ?? startMinimized;
  });

  const widgetId = "ai_command_center_widget";
  const managerState = useGlobalUISurfaceManager();
  const bounds = managerState.surfaceBounds[widgetId];
  const relocatedPos = bounds?.isRelocated ? bounds.relocatedPos : undefined;
  const shellRef = useRef<HTMLDivElement | null>(null);

  const [isDragging, setIsDragging] = safeUseState(false);
  const [hasDragged, setHasDragged] = safeUseState(false);
  const [widgetPos, setWidgetPos] = safeUseState<{ x: number; y: number } | null>(() => {
    if (commandCenterSettings?.rememberPosition && commandCenterSettings?.preferredPosition) {
      return commandCenterSettings.preferredPosition;
    }
    return null;
  });

  useEffect(() => {
    if (commandCenterSettings?.rememberPosition && commandCenterSettings?.preferredPosition) {
      setWidgetPos(commandCenterSettings.preferredPosition);
    } else if (!commandCenterSettings?.preferredPosition) {
      setWidgetPos(null);
    }
  }, [commandCenterSettings?.rememberPosition, commandCenterSettings?.preferredPosition]);

  const pointerStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    initWidgetX: number;
    initWidgetY: number;
    targetEl: HTMLElement;
  } | null>(null);

  const clampWidgetPos = (x: number, y: number) => {
    const w = shellRef.current?.offsetWidth || (isMinimized ? 120 : 340);
    const h = shellRef.current?.offsetHeight || (isMinimized ? 40 : 220);
    const winW = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const winH = typeof window !== 'undefined' ? window.innerHeight : 800;
    const maxX = Math.max(0, winW - w);
    const maxY = Math.max(0, winH - h);
    const clampedX = Math.max(0, Math.min(maxX, x));
    const clampedY = Math.max(0, Math.min(maxY, y));
    return { x: clampedX, y: clampedY };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!allowDragging) return;
    if (e.button !== 0) return;
    const handleEl = e.currentTarget;
    try {
      handleEl.setPointerCapture(e.pointerId);
    } catch {}

    const rect = shellRef.current?.getBoundingClientRect();
    const currentX = widgetPos?.x ?? rect?.left ?? 16;
    const currentY = widgetPos?.y ?? rect?.top ?? (typeof window !== 'undefined' ? window.innerHeight - 240 : 500);

    pointerStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      initWidgetX: currentX,
      initWidgetY: currentY,
      targetEl: handleEl,
    };
    setIsDragging(true);
    setHasDragged(false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!allowDragging) return;
    if (!pointerStateRef.current) return;
    const { startX, startY, initWidgetX, initWidgetY } = pointerStateRef.current;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (!hasDragged && Math.hypot(dx, dy) < 5) return;
    if (!hasDragged) setHasDragged(true);

    const clamped = clampWidgetPos(initWidgetX + dx, initWidgetY + dy);
    setWidgetPos(clamped);
    globalUISurfaceManager.updateWidgetPreferredPos(widgetId, clamped);
    if (commandCenterSettings?.rememberPosition) {
      onUpdateSettings?.({ preferredPosition: clamped });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStateRef.current) {
      try {
        pointerStateRef.current.targetEl.releasePointerCapture(e.pointerId);
      } catch {}
      pointerStateRef.current = null;
    }
    setIsDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!allowDragging) return;
    const step = e.shiftKey ? 50 : 15;
    const rect = shellRef.current?.getBoundingClientRect();
    const currentX = widgetPos?.x ?? rect?.left ?? 16;
    const currentY = widgetPos?.y ?? rect?.top ?? (typeof window !== 'undefined' ? window.innerHeight - 240 : 500);

    let dx = 0;
    let dy = 0;

    if (e.key === 'ArrowUp') dy = -step;
    else if (e.key === 'ArrowDown') dy = step;
    else if (e.key === 'ArrowLeft') dx = -step;
    else if (e.key === 'ArrowRight') dx = step;
    else return;

    e.preventDefault();
    const clamped = clampWidgetPos(currentX + dx, currentY + dy);
    setWidgetPos(clamped);
    globalUISurfaceManager.updateWidgetPreferredPos(widgetId, clamped);
    if (commandCenterSettings?.rememberPosition) {
      onUpdateSettings?.({ preferredPosition: clamped });
    }
  };

  useEffect(() => {
    if (isDragging && hasDragged) {
      document.body.style.userSelect = 'none';
    } else {
      document.body.style.userSelect = '';
    }
    return () => {
      document.body.style.userSelect = '';
    };
  }, [isDragging, hasDragged]);

  const toggleMinimized = (minimized: boolean) => {
    if (!allowMinimization && minimized) return;
    setIsMinimized(minimized);
    if (commandCenterSettings?.rememberMinimizedState) {
      try {
        if (typeof window !== 'undefined') {
          sessionStorage.setItem(AI_COMMAND_CENTER_MINIMIZED_STORAGE_KEY, String(minimized));
          localStorage.setItem(AI_COMMAND_CENTER_MINIMIZED_STORAGE_KEY, String(minimized));
        }
      } catch {}
      onUpdateSettings?.({ compactWidgetDefault: minimized });
    }
  };

  useEffect(() => {
    const el = shellRef.current;
    if (!el || typeof window === 'undefined') return;
    let frame = 0;
    const measure = () => {
      const el2 = shellRef.current;
      if (!el2) return;
      const r = el2.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      const existing = globalUISurfaceManager.getState().surfaceBounds[widgetId];
      if (existing?.isRelocated) return;
      if (
        existing &&
        Math.abs(existing.preferredPos.x - r.left) < 1 &&
        Math.abs(existing.preferredPos.y - r.top) < 1 &&
        Math.abs(existing.width - r.width) < 1 &&
        Math.abs(existing.height - r.height) < 1
      ) return;
      globalUISurfaceManager.registerSurfaceBounds({
        id: widgetId,
        tier: UI_SURFACE_REGISTRY[widgetId]?.tier ?? existing?.tier ?? 3,
        x: r.left,
        y: r.top,
        width: r.width,
        height: r.height,
        preferredPos: { x: r.left, y: r.top }
      });
    };
    frame = window.requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', measure);
    };
  }, [isMinimized]);

  const positionScore = commandCenterState.telemetry?.competitivePositionScore ?? 50;
  const topRec = commandCenterState.recommendations[0];
  const riskCount = commandCenterState.risks.length;
  const criticalRiskCount = commandCenterState.risks.filter(
    r => r.severity === 'high' || r.severity === 'critical'
  ).length;

  const activePos = widgetPos || (relocatedPos ? { x: relocatedPos.x, y: relocatedPos.y } : null);
  const positionStyle: React.CSSProperties = activePos
    ? {
        position: 'fixed',
        left: `${activePos.x}px`,
        top: `${activePos.y}px`,
        bottom: 'auto',
        right: 'auto',
        zIndex: globalUISurfaceManager.getZIndex(widgetId),
        userSelect: (isDragging && hasDragged) ? 'none' : 'auto',
      }
    : {
        position: 'fixed',
        zIndex: globalUISurfaceManager.getZIndex(widgetId),
        userSelect: (isDragging && hasDragged) ? 'none' : 'auto',
      };

  if (isMinimized) {
    return (
      <div
        ref={shellRef}
        aria-label={allowDragging ? "Drag handle" : undefined}
        tabIndex={allowDragging ? 0 : -1}
        role={allowDragging ? "button" : undefined}
        className={`fixed bottom-4 left-4 inline-flex items-center gap-2 ${allowDragging ? 'cursor-grab active:cursor-grabbing focus:outline-none focus:ring-1 focus:ring-cyan-400' : ''}`}
        style={positionStyle}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        <button
          onClick={(e) => {
            if (hasDragged) {
              e.preventDefault();
              e.stopPropagation();
              return;
            }
            toggleMinimized(false);
          }}
          className="flex items-center gap-2 px-3 py-2 bg-slate-900/90 hover:bg-slate-800 text-cyan-300 rounded-full border border-cyan-500/50 shadow-lg backdrop-blur text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-cyan-400 cursor-pointer"
          aria-label="Restore AI Command Center widget"
          title="Click to expand AI Command Center widget"
        >
          <span>🧠 AI Widget</span>
          {criticalRiskCount > 0 ? (
            <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold animate-pulse" title={`${criticalRiskCount} Critical Risk(s)`}>
              ⚠️ {criticalRiskCount}
            </span>
          ) : riskCount > 0 ? (
            <span className="px-1.5 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-bold" title={`${riskCount} Risk(s)`}>
              ⚡ {riskCount}
            </span>
          ) : (
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" title="All Systems Normal" />
          )}
        </button>
        <WidgetConflictStatusOverlay widgetId={widgetId} />
      </div>
    );
  }

  return (
    <div
      ref={shellRef}
      className="fixed bottom-4 left-4 bg-slate-900/95 text-white border border-cyan-500/40 rounded-xl p-3 shadow-2xl backdrop-blur w-[min(22rem,calc(100vw-2rem))] max-h-[calc(100vh-2rem)] overflow-y-auto flex flex-col gap-2 transition-all"
      style={positionStyle}
    >
      <div
        aria-label="Drag handle"
        tabIndex={allowDragging ? 0 : -1}
        role={allowDragging ? "button" : undefined}
        className={`flex items-center justify-between border-b border-slate-700/80 pb-2 ${allowDragging ? 'cursor-grab active:cursor-grabbing focus:outline-none focus:ring-1 focus:ring-cyan-400' : 'cursor-default'} rounded px-1`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-2">
          <span className="text-lg select-none">🧠</span>
          <div>
            <div className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
              <span>AI Command Center</span>
              <WidgetConflictStatusOverlay widgetId={widgetId} />
            </div>
            <div className="text-[10px] text-slate-400">Position Score: <span className="font-mono text-cyan-200 font-bold">{Math.round(positionScore)}/100</span></div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {allowMinimization && (
            <button
              onClick={(e) => {
                e?.stopPropagation?.();
                toggleMinimized(true);
              }}
              className="text-slate-400 hover:text-white px-1.5 py-0.5 text-xs rounded hover:bg-slate-800 cursor-pointer"
              title="Minimize widget"
              aria-label="Minimize AI Command Center widget"
            >
              _
            </button>
          )}
          {onDismiss && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDismiss();
              }}
              className="text-slate-400 hover:text-white px-1.5 py-0.5 text-xs rounded hover:bg-slate-800 cursor-pointer"
              title="Hide widget (re-enable in Settings → AI Command Center)"
              aria-label="Hide AI Command Center widget"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Score Gauge */}
      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700 select-none">
        <div
          className={`h-full transition-all duration-500 ${
            positionScore >= 70
              ? 'bg-gradient-to-r from-cyan-400 to-emerald-400'
              : positionScore >= 45
              ? 'bg-gradient-to-r from-amber-400 to-cyan-400'
              : 'bg-gradient-to-r from-rose-500 to-amber-400'
          }`}
          style={{ width: `${Math.min(100, Math.max(0, positionScore))}%` }}
        />
      </div>

      {/* Top recommendation and Risk Summary */}
      <div className="text-xs space-y-1">
        <div className="flex justify-between items-center text-[11px] text-slate-300">
          <span className="font-medium text-slate-400">Top Rec:</span>
          <span className="truncate max-w-[200px] font-semibold text-emerald-300">
            {topRec ? topRec.title : 'Maintain Momentum'}
          </span>
        </div>
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-400">Status & Risks:</span>
          <div className="flex items-center gap-1.5">
            {criticalRiskCount > 0 ? (
              <span className="px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800 text-[10px] font-bold">
                ⚠️ {criticalRiskCount} Critical Risk{criticalRiskCount > 1 ? 's' : ''}
              </span>
            ) : riskCount > 0 ? (
              <span className="px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800 text-[10px]">
                ⚡ {riskCount} Risk{riskCount > 1 ? 's' : ''}
              </span>
            ) : (
              <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px]">
                ✅ Clear
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 1-Click Open Button */}
      <button
        onClick={onOpenDashboard}
        className="mt-1 w-full py-1.5 px-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs rounded-lg shadow transition flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <span>Open Command Center</span>
        <span className="text-[10px] opacity-75 font-mono px-1 py-0.2 bg-black/30 rounded">(Alt+C)</span>
      </button>
    </div>
  );
};


interface CommandCenterDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  commandCenterState: CommandCenterState;
  commandCenterSettings: CommandCenterSettings;
  onUpdateSettings: (newSettings: Partial<CommandCenterSettings>) => void;
  onSelectTab: (tab: CommandCenterTab) => void;
  onSelectViewMode: (mode: CommandCenterViewMode) => void;
  activeTab?: CommandCenterTab;
  viewMode?: CommandCenterViewMode;
  gameState: any;
  player: any;
  aiPlayer: any;
  teamsById?: Record<string, any>;
  onExecuteRecommendation?: (rec: CommandCenterRecommendation) => void;
  onAskCoPilot?: (prompt: string) => void;
  /** V11.4: the one forecast of the match; without it nothing here says who will win. */
  outlook?: MatchOutlook | null;
}

export const CommandCenterDashboardModal: React.FC<CommandCenterDashboardModalProps> = ({
  isOpen,
  onClose,
  commandCenterState,
  commandCenterSettings,
  onUpdateSettings,
  onSelectTab,
  onSelectViewMode,
  activeTab,
  viewMode,
  gameState,
  player,
  aiPlayer,
  teamsById,
  onExecuteRecommendation,
  onAskCoPilot,
  outlook = null
}) => {
  const surfaceState = useGlobalUISurfaceManager();
  const [previewedRecId, setPreviewedRecId] = safeUseState<string | null>(null);
  const [showWhyRecId, setShowWhyRecId] = safeUseState<string | null>(null);
  const [jsonSearchFilter, setJsonSearchFilter] = safeUseState('');
  const [copiedJson, setCopiedJson] = safeUseState(false);

  if (!isOpen) return null;

  const currentTab: CommandCenterTab = activeTab || commandCenterState.activeTab || 'overview';
  const currentViewMode: CommandCenterViewMode = viewMode || commandCenterState.viewMode || 'simple';

  const telemetry = commandCenterState.telemetry;
  const positionScore = telemetry?.competitivePositionScore ?? 50;

  const tabs: { id: CommandCenterTab; label: string; icon: string; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'next_move', label: 'Next Move', icon: '⚡', badge: outlook ? outlook.moves.length : commandCenterState.recommendations.length },
    { id: 'priorities', label: 'Priorities', icon: '🎯', badge: commandCenterState.priorities.length },
    { id: 'risks', label: 'Risks', icon: '⚠️', badge: commandCenterState.risks.length },
    { id: 'opportunities', label: 'Opportunities', icon: '💡', badge: commandCenterState.opportunities.length },
    { id: 'team', label: 'Team', icon: '🤝' },
    { id: 'opponents', label: 'Opponents', icon: '⚔️', badge: commandCenterState.opponents.length },
    { id: 'ai_activity', label: 'AI Activity', icon: '🤖', badge: commandCenterState.activities.length },
    { id: 'explain', label: 'Explain', icon: '❓' },
    { id: 'history', label: 'History', icon: '📜' },
    { id: 'settings', label: 'Settings', icon: '⚙️' }
  ];

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(commandCenterState, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  // Alternative Moves for Tab 2 (Next Move)
  const topRec = commandCenterState.recommendations[0] || {
    id: 'rec_top_default',
    title: 'Consolidate Regional Infrastructure & Expand Capital',
    category: 'economy',
    description: 'Execute high-yield regional contracts and optimize investment returns to maximize net worth lead.',
    expectedImpact: 'Increases net worth trajectory by +15% and secures key region foothold.',
    confidence: 0.92,
    priority: 1,
    counterfactualDelta: 14.5
  };

  const alternativeMoveArchetypes: {
    id: string;
    title: string;
    archetype: string;
    icon: string;
    color: string;
    description: string;
    impact: string;
    counterfactualDelta: number;
    apCost: number;
  }[] = [
    {
      id: 'alt_safest',
      title: 'Emergency Liquidity Reserve & Debt Clearance',
      archetype: 'Safest Move',
      icon: '🛡️',
      color: 'border-blue-500/50 bg-blue-950/20 text-blue-300',
      description: 'Allocate capital towards debt repayment and secure liquidity floor to mitigate economic risk.',
      impact: 'Eliminates active debt interest and builds cash reserve (+0.8 stability).',
      counterfactualDelta: 5.2,
      apCost: 1
    },
    {
      id: 'alt_upside',
      title: 'Aggressive Market Arbitrage & Territory Hijack',
      archetype: 'Highest Upside',
      icon: '🚀',
      color: 'border-emerald-500/50 bg-emerald-950/20 text-emerald-300',
      description: 'Exploit price variances across regional commodity markets and invest in contested region.',
      impact: 'Yields immediate +$15,000 cash gain with high competitive upside.',
      counterfactualDelta: 18.4,
      apCost: 2
    },
    {
      id: 'alt_longterm',
      title: 'Relic Expedition & Infrastructure Upgrade',
      archetype: 'Best Long-Term',
      icon: '⏳',
      color: 'border-purple-500/50 bg-purple-950/20 text-purple-300',
      description: 'Launch deep regional expedition to unearth rare relics and unlock permanent passive multipliers.',
      impact: 'Unlocks +10% permanent income boost for remaining turns.',
      counterfactualDelta: 11.0,
      apCost: 2
    },
    {
      id: 'alt_recovery',
      title: 'Debuff Cleanse & Operational Refactoring',
      archetype: 'Best Recovery',
      icon: '🩹',
      color: 'border-amber-500/50 bg-amber-950/20 text-amber-300',
      description: 'Deploy counter-sabotage measures and clear active debuffs affecting action token generation.',
      impact: 'Restores 100% action capacity and clears negative status conditions.',
      counterfactualDelta: 7.8,
      apCost: 1
    },
    {
      id: 'alt_team',
      title: 'Co-Op Liquidity Injection & Directive Sync',
      archetype: 'Best Team Move',
      icon: '🤝',
      color: 'border-cyan-500/50 bg-cyan-950/20 text-cyan-300',
      description: 'Grant liquidity reserve to allied team member to enable joint regional takeover.',
      impact: 'Boosts Team Alignment score to 95% and secures shared territory.',
      counterfactualDelta: 12.3,
      apCost: 1
    },
    {
      id: 'alt_preservation',
      title: 'Resource Hoarding & AP Banking',
      archetype: 'Resource Preservation',
      icon: '💰',
      color: 'border-slate-500/50 bg-slate-950/20 text-slate-300',
      description: 'Conserve action tokens and cash reserves for high-value upcoming turn events.',
      impact: 'Preserves 3 AP and 100% liquidity for optimal next-turn execution.',
      counterfactualDelta: 3.1,
      apCost: 0
    }
  ];

  return (
    <div
      role="presentation"
      className={`fixed inset-0 ${(!surfaceState?.backdropOwner || surfaceState.backdropOwner === "ai_command_center_modal") ? "bg-black/85 backdrop-blur-md" : "bg-transparent"} flex items-center justify-center p-4 overflow-hidden`} style={{ zIndex: globalUISurfaceManager.getZIndex("ai_command_center_modal") }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        aria-label="AI Command Center"
        aria-labelledby="ai-command-center-modal-title"
        className="bg-slate-900 border border-cyan-500/50 rounded-2xl max-h-[calc(100dvh-2rem)] max-w-[95vw] w-full flex flex-col shadow-2xl text-white overflow-hidden focus:outline-none focus:ring-2 focus:ring-cyan-400"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-5 border-b border-slate-800 bg-slate-950/95 backdrop-blur-md gap-3 sticky top-0 z-10 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🧠</span>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="ai-command-center-modal-title" className="text-xl font-bold text-cyan-300">AI Command Center</h2>
                <span className="text-xs px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-mono">
                  Day {gameState?.day || 1} • Turn {gameState?.turnCounter || gameState?.day || 1}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Strategic Intelligence Engine, Telemetry Inspector & Decision Optimization Hub
              </p>
            </div>
          </div>

          

          <div className="flex items-center gap-3">
            {/* View Mode Switcher */}
            <div className="flex items-center bg-slate-800/80 p-1 rounded-xl border border-slate-700">
              <button
                onClick={() => onSelectViewMode('simple')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
                  currentViewMode === 'simple'
                    ? 'bg-cyan-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Simple
              </button>
              <button
                onClick={() => onSelectViewMode('detailed')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
                  currentViewMode === 'detailed'
                    ? 'bg-cyan-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Detailed
              </button>
              <button
                onClick={() => onSelectViewMode('developer')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
                  currentViewMode === 'developer'
                    ? 'bg-purple-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                🛠️ Developer
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-sm font-bold transition flex items-center justify-center shrink-0 cursor-pointer z-10 focus:ring-2 focus:ring-cyan-400"
              aria-label="Close AI Command Center Modal"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Developer Banner (Developer View Mode only) */}
        {currentViewMode === 'developer' && (
          <div className="bg-purple-950/60 border-b border-purple-800/50 p-3 text-xs flex flex-wrap justify-between items-center gap-3 text-purple-200 shrink-0">
            <div className="flex items-center gap-4">
              <span>⏱️ Duration: <strong className="font-mono text-purple-300">{telemetry?.evaluationDurationMs ?? 14} ms</strong></span>
              <span>💾 Cache State: <strong className="font-mono text-purple-300">{commandCenterEvaluationCache.size} entries</strong></span>
              <span>🎲 Seed: <strong className="font-mono text-purple-300">{gameState?.rngSeed || 'det_active'}</strong></span>
              <span>⚡ Alert Count: <strong className="font-mono text-purple-300">{telemetry?.activeAlertsCount ?? 0}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  commandCenterEvaluationCache.clear();
                  onUpdateSettings({});
                }}
                className="px-2.5 py-1 bg-purple-800 hover:bg-purple-700 text-white rounded text-[11px] font-semibold border border-purple-600"
              >
                Clear Cache
              </button>
              <button
                onClick={() => onUpdateSettings({})}
                className="px-2.5 py-1 bg-cyan-700 hover:bg-cyan-600 text-white rounded text-[11px] font-semibold border border-cyan-500"
              >
                Force Re-Evaluate
              </button>
            </div>
          </div>
        )}

        {/* Tab Bar (Detailed & Developer modes) */}
        {currentViewMode !== 'simple' && (
          <div className="flex overflow-x-auto border-b border-slate-800 bg-slate-950/40 p-2 gap-1 scrollbar-none shrink-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                className={`px-3 py-2 text-xs font-semibold rounded-lg whitespace-nowrap transition flex items-center gap-1.5 ${
                  currentTab === tab.id
                    ? 'bg-slate-800 text-cyan-300 border border-cyan-500/40 shadow'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="px-1.5 py-0.2 text-[10px] rounded-full bg-slate-700 text-slate-300 border border-slate-600">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Content Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-6">
          {/* SIMPLE VIEW MODE */}
          {currentViewMode === 'simple' && (
            <div className="space-y-6">
              {/* Position Gauge & Trajectory */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-800/80 border border-slate-700 rounded-xl space-y-2">
                  <div className="text-xs text-slate-400 font-medium">Competitive Position Score</div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-cyan-300 font-mono">{positionScore}</span>
                    <span className="text-sm text-slate-400">/ 100</span>
                    <span className="ml-auto px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 text-xs font-bold border border-emerald-800">
                      {positionScore >= 75 ? 'Grade A' : positionScore >= 55 ? 'Grade B' : 'Grade C'}
                    </span>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-700">
                    <div
                      className="bg-gradient-to-r from-cyan-400 to-emerald-400 h-full transition-all duration-500"
                      style={{ width: `${positionScore}%` }}
                    />
                  </div>
                </div>

                <div className="p-4 bg-slate-800/80 border border-slate-700 rounded-xl space-y-2">
                  <div className="text-xs text-slate-400 font-medium">Ahead / Behind Status</div>
                  <div className="text-lg font-bold text-emerald-300">
                    {outlook ? outlook.standing : positionScore >= 50 ? '📈 Leading position' : '📉 Trailing position'}
                  </div>
                  <p className="text-xs text-slate-400">
                    {outlook ? `${outlook.chance ? `Win chance: ${outlook.chance}. ` : ''}${outlook.finish}` : `Last day of the match: ${Math.max(1, (gameState?.totalDays || 30) - 1)}`}
                  </p>
                </div>

                <div className="p-4 bg-slate-800/80 border border-slate-700 rounded-xl space-y-2">
                  <div className="text-xs text-slate-400 font-medium">Active Threat & Risk Count</div>
                  <div className="text-lg font-bold text-amber-300 flex items-center gap-2">
                    <span>⚠️ {commandCenterState.risks.length} Detected Risks</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Opportunities: <strong className="text-emerald-300">{commandCenterState.opportunities.length} Open Opportunities</strong>
                  </p>
                </div>
              </div>

              {/* Single Top Recommendation Card. V11.4: in a match on the shared rulebook it is the adviser's move; the older texts were written in advance. */}
              {outlook ? <MatchAdviceCard outlook={outlook} /> : <div className="p-5 bg-gradient-to-r from-cyan-950/60 to-blue-950/60 border border-cyan-500/50 rounded-xl space-y-3 shadow-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs px-2.5 py-0.5 rounded bg-cyan-900 text-cyan-300 font-semibold border border-cyan-700">
                      ⭐ Top Recommended Action
                    </span>
                    <h3 className="text-lg font-bold text-white mt-1">{topRec.title}</h3>
                  </div>
                  <span className="text-xs font-mono px-2 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold">
                    +{topRec.counterfactualDelta} pts delta
                  </span>
                </div>
                <p className="text-xs text-slate-300">{topRec.description}</p>
                <div className="text-xs text-cyan-200 bg-cyan-950/40 p-2.5 rounded border border-cyan-800/40 italic">
                  💡 Expected Impact: {topRec.expectedImpact}
                </div>

                <div className="flex flex-wrap items-center justify-between pt-2 gap-3">
                  <div className="text-xs text-slate-400">
                    Confidence: <strong className="text-emerald-300">{Math.round((topRec.confidence || 0.9) * 100)}%</strong>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onSelectViewMode('detailed')}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg text-slate-200 border border-slate-600"
                    >
                      View Detailed Breakdown →
                    </button>
                    {onExecuteRecommendation && (
                      <button
                        onClick={() => onExecuteRecommendation(topRec)}
                        className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-xs font-bold rounded-lg text-white shadow transition"
                      >
                        Dispatch Action Now
                      </button>
                    )}
                  </div>
                </div>
              </div>}
            </div>
          )}

          {/* DETAILED / DEVELOPER VIEW MODE TABS */}
          {currentViewMode !== 'simple' && (
            <>
              {/* TAB 1: OVERVIEW */}
              {currentTab === 'overview' && (
                <div className="space-y-6">
                  {/* Position summary & Ahead/Behind gauge */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-slate-800/80 border border-slate-700 rounded-xl space-y-2">
                      <div className="text-xs text-slate-400 font-medium">Competitive Position Score</div>
                      <div className="text-3xl font-extrabold text-cyan-300 font-mono">{positionScore}/100</div>
                      <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-700">
                        <div className="bg-cyan-400 h-full" style={{ width: `${positionScore}%` }} />
                      </div>
                    </div>

                    <div className="p-4 bg-slate-800/80 border border-slate-700 rounded-xl space-y-2">
                      <div className="text-xs text-slate-400 font-medium">{outlook?.chance ? 'Win chance' : 'Last day of the match'}</div>
                      <div className="text-base font-bold text-emerald-300">{outlook?.chance || `Day ${Math.max(1, (gameState?.totalDays || 30) - 1)}`}</div>
                      {outlook && <p className="text-xs text-slate-400">{outlook.finish}</p>}
                    </div>

                    <div className="p-4 bg-slate-800/80 border border-slate-700 rounded-xl space-y-2">
                      <div className="text-xs text-slate-400 font-medium">Strategic Priorities Active</div>
                      <div className="text-base font-bold text-cyan-300">{commandCenterState.priorities.length} Active Directives</div>
                      <p className="text-xs text-slate-400">Team Alignment: <strong className="text-cyan-400">92%</strong></p>
                    </div>
                  </div>

                  {/* Priority & Risk Summaries */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-800/60 border border-slate-700 rounded-xl space-y-3">
                      <h4 className="text-sm font-bold text-cyan-300 flex items-center gap-1.5">
                        🎯 Top Priorities Overview
                      </h4>
                      {commandCenterState.priorities.slice(0, 3).map((p) => (
                        <div key={p.id} className="p-2.5 bg-slate-900/60 border border-slate-700 rounded-lg text-xs space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-slate-200">{p.title}</span>
                            <span className={`px-1.5 py-0.2 rounded text-[10px] uppercase font-bold ${
                              p.urgency === 'critical' ? 'bg-rose-950 text-rose-300 border border-rose-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
                            }`}>
                              {p.urgency}
                            </span>
                          </div>
                          <p className="text-slate-400">{p.description}</p>
                        </div>
                      ))}
                    </div>

                    <div className="p-4 bg-slate-800/60 border border-slate-700 rounded-xl space-y-3">
                      <h4 className="text-sm font-bold text-rose-300 flex items-center gap-1.5">
                        ⚠️ Active Risks Overview
                      </h4>
                      {commandCenterState.risks.slice(0, 3).map((r) => (
                        <div key={r.id} className="p-2.5 bg-slate-900/60 border border-slate-700 rounded-lg text-xs space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-slate-200">{r.title}</span>
                            <span className={`px-1.5 py-0.2 rounded text-[10px] uppercase font-bold ${
                              r.severity === 'critical' ? 'bg-rose-950 text-rose-300 border border-rose-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
                            }`}>
                              {r.severity}
                            </span>
                          </div>
                          <p className="text-slate-400">{r.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: NEXT MOVE */}
              {currentTab === 'next_move' && outlook && <MatchAdviceCard outlook={outlook} />}
              {currentTab === 'next_move' && !outlook && (
                <div className="space-y-6">
                  {/* Primary Best Next Move Card */}
                  <div className="p-5 bg-gradient-to-r from-amber-950/40 via-cyan-950/60 to-blue-950/40 border border-amber-500/50 rounded-xl space-y-3 shadow-xl">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-xs px-2.5 py-0.5 rounded bg-amber-900/80 text-amber-200 font-bold border border-amber-600">
                          👑 BEST RECOMMENDED NEXT MOVE
                        </span>
                        <h3 className="text-xl font-extrabold text-white mt-1.5">{topRec.title}</h3>
                      </div>
                      <span className="text-sm font-mono px-3 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-extrabold">
                        +{topRec.counterfactualDelta} score delta
                      </span>
                    </div>

                    <p className="text-xs text-slate-200">{topRec.description}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                      <div><span className="text-slate-400">Expected Impact:</span> <strong className="text-cyan-300">{topRec.expectedImpact}</strong></div>
                      <div><span className="text-slate-400">Confidence Score:</span> <strong className="text-emerald-300">{Math.round((topRec.confidence || 0.9) * 100)}%</strong></div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      <button
                        onClick={() => setPreviewedRecId(previewedRecId === topRec.id ? null : topRec.id)}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg text-slate-200 border border-slate-600"
                      >
                        🔍 Preview Action
                      </button>
                      <button
                        onClick={() => setShowWhyRecId(showWhyRecId === topRec.id ? null : topRec.id)}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg text-slate-200 border border-slate-600"
                      >
                        ❓ Show Why
                      </button>
                      {onAskCoPilot && (
                        <button
                          onClick={() => onAskCoPilot(`Explain why "${topRec.title}" is the optimal next move.`)}
                          className="px-3 py-1.5 bg-purple-900/80 hover:bg-purple-800 text-xs font-semibold rounded-lg text-purple-200 border border-purple-700"
                        >
                          💬 Ask Co-Pilot
                        </button>
                      )}
                      {onExecuteRecommendation && (
                        <button
                          onClick={() => onExecuteRecommendation(topRec)}
                          className="ml-auto px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-xs font-bold rounded-lg text-white shadow transition"
                        >
                          Dispatch Action
                        </button>
                      )}
                    </div>

                    {/* Preview / Show Why Dropdowns */}
                    {previewedRecId === topRec.id && (
                      <div className="p-3 bg-slate-900 rounded-lg border border-cyan-700/50 text-xs space-y-1 text-cyan-200">
                        <div className="font-bold">Preview Execution Plan:</div>
                        <div>Target Actor: <span className="text-white font-mono">{player?.name || 'Player'}</span></div>
                        <div>Estimated Turn Duration: <span className="text-white font-mono">1 AP</span></div>
                        <div>AP Cost: <span className="text-white font-mono">1 AP</span></div>
                      </div>
                    )}

                    {showWhyRecId === topRec.id && (
                      <div className="p-3 bg-slate-900 rounded-lg border border-purple-700/50 text-xs space-y-1 text-purple-200">
                        <div className="font-bold">Strategic Rationale &amp; Contributing Factors:</div>
                        <div>• Maximizes Net Worth Growth (+35% weight)</div>
                        <div>• Maintains Region Control Foothold (+25% weight)</div>
                        <div>• Counterfactual delta vs passing: +14.5 pts</div>
                      </div>
                    )}
                  </div>

                  {/* 6 Alternative Move Cards */}
                  <div>
                    <h4 className="text-sm font-bold text-slate-300 mb-3 flex items-center gap-2">
                      <span>🔀 6 Tactical Alternative Moves</span>
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {alternativeMoveArchetypes.map((alt) => (
                        <div
                          key={alt.id}
                          className={`p-4 rounded-xl border flex flex-col justify-between space-y-3 ${alt.color}`}
                        >
                          <div className="space-y-1">
                            <div className="flex justify-between items-start">
                              <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1">
                                <span>{alt.icon}</span> {alt.archetype}
                              </span>
                              <span className="text-xs font-mono font-bold">
                                +{alt.counterfactualDelta} pts
                              </span>
                            </div>
                            <h5 className="font-bold text-sm text-white">{alt.title}</h5>
                            <p className="text-xs text-slate-300">{alt.description}</p>
                          </div>

                          <div className="text-[11px] opacity-80 italic border-t border-slate-700/50 pt-2">
                            Impact: {alt.impact}
                          </div>

                          <div className="flex items-center gap-1.5 pt-1">
                            <button
                              onClick={() => setPreviewedRecId(previewedRecId === alt.id ? null : alt.id)}
                              className="px-2 py-1 bg-slate-800/80 hover:bg-slate-700 text-[10px] rounded text-slate-300"
                            >
                              Preview
                            </button>
                            <button
                              onClick={() => setShowWhyRecId(showWhyRecId === alt.id ? null : alt.id)}
                              className="px-2 py-1 bg-slate-800/80 hover:bg-slate-700 text-[10px] rounded text-slate-300"
                            >
                              Why
                            </button>
                            {onAskCoPilot && (
                              <button
                                onClick={() => onAskCoPilot(`Explain alternative move "${alt.title}"`)}
                                className="px-2 py-1 bg-purple-900/60 text-[10px] rounded text-purple-200"
                              >
                                Co-Pilot
                              </button>
                            )}
                          </div>

                          {previewedRecId === alt.id && (
                            <div className="p-2 bg-slate-900/90 rounded text-[10px] text-cyan-200">
                              Preview: AP Cost {alt.apCost} • Immediate execution.
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: PRIORITIES */}
              {currentTab === 'priorities' && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-cyan-300">🎯 Strategic Priorities Engine</h3>
                  <div className="space-y-3">
                    {commandCenterState.priorities.map((p, idx) => (
                      <div key={p.id} className="p-4 bg-slate-800/60 border border-slate-700 rounded-xl space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-slate-500 font-bold">#{idx + 1}</span>
                            <h4 className="font-bold text-sm text-slate-100">{p.title}</h4>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                            p.urgency === 'critical' ? 'bg-rose-950 text-rose-300 border border-rose-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
                          }`}>
                            {p.urgency}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300">{p.description}</p>
                        {p.suggestedAction && (
                          <div className="text-xs text-emerald-300 bg-emerald-950/30 p-2 rounded border border-emerald-800/40">
                            Recommended Action: {p.suggestedAction}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: RISKS */}
              {currentTab === 'risks' && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-rose-300">⚠️ Active Threat &amp; Risk Register</h3>
                  <div className="space-y-3">
                    {commandCenterState.risks.map((r) => (
                      <div key={r.id} className="p-4 bg-slate-800/60 border border-rose-900/40 rounded-xl space-y-2">
                        <div className="flex justify-between items-center">
                          <h4 className="font-bold text-sm text-rose-200">{r.title}</h4>
                          <span className="px-2 py-0.5 rounded bg-rose-950 text-rose-300 text-xs font-bold border border-rose-800 uppercase">
                            {r.severity} Severity
                          </span>
                        </div>
                        <p className="text-xs text-slate-300">{r.description}</p>
                        {r.mitigation && (
                          <div className="text-xs text-cyan-300 bg-cyan-950/30 p-2 rounded border border-cyan-800/40">
                            🛡️ Mitigation Advice: {r.mitigation}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: OPPORTUNITIES */}
              {currentTab === 'opportunities' && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-emerald-300">💡 Strategic Opportunities</h3>
                  <div className="space-y-3">
                    {commandCenterState.opportunities.map((o) => (
                      <div key={o.id} className="p-4 bg-slate-800/60 border border-emerald-900/40 rounded-xl space-y-2">
                        <div className="flex justify-between items-center">
                          <h4 className="font-bold text-sm text-emerald-200">{o.title}</h4>
                          <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 text-xs font-bold border border-emerald-800">
                            Value: {o.potentialValue}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300">{o.description}</p>
                        {o.suggestedAction && (
                          <div className="text-xs text-emerald-300 bg-emerald-950/30 p-2 rounded border border-emerald-800/40">
                            Action: {o.suggestedAction}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 6: TEAM */}
              {currentTab === 'team' && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-cyan-300">🤝 Team Summary &amp; Co-Op Alignment</h3>
                  {commandCenterState.teamSummary ? (
                    <div className="p-4 bg-slate-800/60 border border-slate-700 rounded-xl space-y-3">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                        <div>Team: <strong className="text-cyan-300">{commandCenterState.teamSummary.teamName || 'Player Team'}</strong></div>
                        <div>Members: <strong className="text-white">{commandCenterState.teamSummary.memberCount}</strong></div>
                        <div>Net Worth: <strong className="text-emerald-300">${commandCenterState.teamSummary.totalNetWorth.toLocaleString('en-AU')}</strong></div>
                        <div>Alignment: <strong className="text-cyan-300">{commandCenterState.teamSummary.teamAlignmentScore}%</strong></div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-slate-800/40 border border-slate-700 rounded-xl text-xs text-slate-400 italic">
                      Single-player mode active or team state pending evaluation.
                    </div>
                  )}
                </div>
              )}

              {/* TAB 7: OPPONENTS */}
              {currentTab === 'opponents' && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-rose-300">⚔️ Rival Opponents Analysis</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {commandCenterState.opponents.map((opp) => (
                      <div key={opp.actorId} className="p-4 bg-slate-800/60 border border-slate-700 rounded-xl space-y-2">
                        <div className="flex justify-between items-center">
                          <h4 className="font-bold text-sm text-slate-200">{opp.name}</h4>
                          <span className="px-2 py-0.5 rounded bg-rose-950 text-rose-300 text-xs font-bold border border-rose-800">
                            {opp.threatLevel} Threat
                          </span>
                        </div>
                        <div className="text-xs text-slate-400">
                          Strategy: <strong className="text-slate-200">{opp.currentStrategy}</strong>
                        </div>
                        {opp.counterStrategyAdvice && (
                          <div className="text-xs text-amber-300 bg-amber-950/30 p-2 rounded border border-amber-800/40">
                            💡 Counter: {opp.counterStrategyAdvice}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 8: AI ACTIVITY */}
              {currentTab === 'ai_activity' && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-cyan-300">🤖 System Activity &amp; Decision Feed</h3>
                  <div className="space-y-2">
                    {commandCenterState.activities.map((act) => (
                      <div key={act.id} className="p-3 bg-slate-800/50 border border-slate-700 rounded-lg text-xs space-y-1">
                        <div className="flex justify-between items-center text-slate-400">
                          <span>Actor: <strong className="text-cyan-300">{act.actorId}</strong></span>
                          <span>Day {act.day} • Turn {act.turn}</span>
                        </div>
                        <p className="text-slate-200">{act.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 9: EXPLAIN */}
              {currentTab === 'explain' && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-purple-300">❓ "Why?" Decision Explanation Breakdown</h3>
                  <div className="p-4 bg-slate-800/60 border border-slate-700 rounded-xl space-y-3 text-xs">
                    <h4 className="font-bold text-sm text-purple-200">Contributing Factor Weights</h4>
                    <div className="space-y-2">
                      <div>
                        <div className="flex justify-between mb-1">
                          <span>Net Worth Trajectory Lead</span>
                          <span className="font-mono text-purple-300 font-bold">35%</span>
                        </div>
                        <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden">
                          <div className="bg-purple-500 h-full" style={{ width: '35%' }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between mb-1">
                          <span>Regional Territory Consolidation</span>
                          <span className="font-mono text-cyan-300 font-bold">25%</span>
                        </div>
                        <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden">
                          <div className="bg-cyan-500 h-full" style={{ width: '25%' }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between mb-1">
                          <span>Emergency Debt &amp; Debuff Mitigation</span>
                          <span className="font-mono text-emerald-300 font-bold">20%</span>
                        </div>
                        <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden">
                          <div className="bg-emerald-500 h-full" style={{ width: '20%' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 10: HISTORY */}
              {currentTab === 'history' && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-300">📜 Historical Telemetry &amp; Replay Logs</h3>
                  <div className="p-4 bg-slate-800/60 border border-slate-700 rounded-xl text-xs space-y-2">
                    <div className="font-bold text-slate-200">Chronological Telemetry Snapshot</div>
                    <div className="text-slate-400">
                      Evaluated Turn: <span className="font-mono text-cyan-300">{commandCenterState.lastEvaluatedTurn}</span>
                    </div>
                    <div className="text-slate-400">
                      Active Alert Count: <span className="font-mono text-amber-300">{telemetry?.activeAlertsCount || 0}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 11: SETTINGS */}
              {currentTab === 'settings' && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-300">⚙️ AI Command Center Settings Hub</h3>
                  <div className="p-4 bg-slate-800/60 border border-slate-700 rounded-xl space-y-4 text-xs">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Enable Command Center</div>
                        <div className="text-slate-400">Off closes this window. Turn it on again in Settings › AI Assistant Surfaces</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={commandCenterSettings.enabled}
                        onChange={(e) => onUpdateSettings({ enabled: e.target.checked })}
                        className="w-4 h-4 text-cyan-600 rounded"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Default View Mode</div>
                        <div className="text-slate-400">Choose initial view mode on open</div>
                      </div>
                      <select
                        value={commandCenterSettings.defaultViewMode}
                        onChange={(e) => onUpdateSettings({ defaultViewMode: e.target.value as CommandCenterViewMode })}
                        className="bg-slate-900 border border-slate-700 text-white rounded px-2.5 py-1 text-xs"
                      >
                        <option value="simple">Simple</option>
                        <option value="detailed">Detailed</option>
                        <option value="developer">Developer</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* DEVELOPER VIEW MODE BOUNDED TABULAR METRICS & RAW JSON INSPECTOR */}
          {currentViewMode === 'developer' && (
            <div className="mt-6 pt-6 border-t border-purple-900/40 space-y-4">
              <h4 className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                <span>📊</span> Developer Telemetry &amp; System Metrics Table
              </h4>
              
              <div className="overflow-x-auto overflow-y-auto max-h-[280px] rounded-xl border border-purple-900/50 bg-slate-950/90 p-1">
                <table className="w-full text-left text-xs border-collapse font-mono">
                  <thead>
                    <tr className="bg-purple-950/90 border-b border-purple-800/60 text-purple-200 sticky top-0">
                      <th className="p-2">Metric Parameter</th>
                      <th className="p-2">Current Value</th>
                      <th className="p-2">Status / Threshold</th>
                      <th className="p-2">Category</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-900/30 text-slate-300">
                    <tr className="hover:bg-purple-950/40">
                      <td className="p-2 font-semibold text-purple-300">Position Score</td>
                      <td className="p-2 text-cyan-300 font-bold">{positionScore} / 100</td>
                      <td className="p-2">{positionScore >= 70 ? '🟢 Optimal' : positionScore >= 45 ? '🟡 Moderate' : '🔴 Critical'}</td>
                      <td className="p-2 text-slate-400">Strategic Position</td>
                    </tr>
                    <tr className="hover:bg-purple-950/40">
                      <td className="p-2 font-semibold text-purple-300">Evaluation Duration</td>
                      <td className="p-2 text-cyan-300 font-bold">{telemetry?.evaluationDurationMs ?? 14} ms</td>
                      <td className="p-2 text-emerald-400">&lt; 50ms Target</td>
                      <td className="p-2 text-slate-400">Performance</td>
                    </tr>
                    <tr className="hover:bg-purple-950/40">
                      <td className="p-2 font-semibold text-purple-300">Evaluation Cache Size</td>
                      <td className="p-2 text-cyan-300 font-bold">{commandCenterEvaluationCache.size} entries</td>
                      <td className="p-2 text-emerald-400">Active LRU</td>
                      <td className="p-2 text-slate-400">Memory Cache</td>
                    </tr>
                    <tr className="hover:bg-purple-950/40">
                      <td className="p-2 font-semibold text-purple-300">Critical Risks Count</td>
                      <td className="p-2 text-rose-300 font-bold">{commandCenterState.risks.filter(r => r.severity === 'high' || r.severity === 'critical').length}</td>
                      <td className="p-2">{commandCenterState.risks.some(r => r.severity === 'high' || r.severity === 'critical') ? '⚠️ Action Required' : '✅ Clear'}</td>
                      <td className="p-2 text-slate-400">Risk Assessment</td>
                    </tr>
                    <tr className="hover:bg-purple-950/40">
                      <td className="p-2 font-semibold text-purple-300">Total Risks Tracked</td>
                      <td className="p-2 text-amber-300 font-bold">{commandCenterState.risks.length}</td>
                      <td className="p-2">Register Active</td>
                      <td className="p-2 text-slate-400">Risk Assessment</td>
                    </tr>
                    <tr className="hover:bg-purple-950/40">
                      <td className="p-2 font-semibold text-purple-300">Total Opportunities</td>
                      <td className="p-2 text-emerald-300 font-bold">{commandCenterState.opportunities.length}</td>
                      <td className="p-2">Available</td>
                      <td className="p-2 text-slate-400">Strategic Upside</td>
                    </tr>
                    <tr className="hover:bg-purple-950/40">
                      <td className="p-2 font-semibold text-purple-300">Active Directives</td>
                      <td className="p-2 text-cyan-300 font-bold">{commandCenterState.priorities.length}</td>
                      <td className="p-2">In Progress</td>
                      <td className="p-2 text-slate-400">Directives</td>
                    </tr>
                    <tr className="hover:bg-purple-950/40">
                      <td className="p-2 font-semibold text-purple-300">Last Evaluated Turn</td>
                      <td className="p-2 text-cyan-300 font-bold">Turn {commandCenterState.lastEvaluatedTurn}</td>
                      <td className="p-2 text-slate-400">Synchronized</td>
                      <td className="p-2 text-slate-400">Engine State</td>
                    </tr>
                    <tr className="hover:bg-purple-950/40">
                      <td className="p-2 font-semibold text-purple-300">Deterministic Seed</td>
                      <td className="p-2 text-purple-300 font-bold">{gameState?.rngSeed || 'det_active'}</td>
                      <td className="p-2 text-emerald-400">RNG Active</td>
                      <td className="p-2 text-slate-400">Engine State</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Bounded Active Risks & Decision Recommendations Table */}
              <h4 className="text-xs font-bold text-purple-300 flex items-center gap-1.5 pt-2">
                <span>📋</span> Active Risk Register &amp; Decision Recommendations Table
              </h4>
              <div className="overflow-x-auto overflow-y-auto max-h-[250px] rounded-xl border border-purple-900/50 bg-slate-950/90 p-1">
                <table className="w-full text-left text-xs border-collapse font-mono">
                  <thead>
                    <tr className="bg-purple-950/90 border-b border-purple-800/60 text-purple-200 sticky top-0">
                      <th className="p-2">Type</th>
                      <th className="p-2">ID</th>
                      <th className="p-2">Title</th>
                      <th className="p-2">Severity / Delta</th>
                      <th className="p-2">Category</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-900/30 text-slate-300">
                    {(outlook ? [] : commandCenterState.recommendations).map((rec) => (
                      <tr key={rec.id} className="hover:bg-purple-950/40">
                        <td className="p-2 text-emerald-400 font-bold">REC</td>
                        <td className="p-2 text-slate-400">{rec.id}</td>
                        <td className="p-2 font-semibold text-white">{rec.title}</td>
                        <td className="p-2 text-emerald-300 font-bold">+{rec.counterfactualDelta || 0} pts</td>
                        <td className="p-2 text-slate-400">{rec.category}</td>
                      </tr>
                    ))}
                    {commandCenterState.risks.map((risk) => (
                      <tr key={risk.id} className="hover:bg-purple-950/40">
                        <td className="p-2 text-rose-400 font-bold">RISK</td>
                        <td className="p-2 text-slate-400">{risk.id}</td>
                        <td className="p-2 font-semibold text-white">{risk.title}</td>
                        <td className="p-2 font-bold text-rose-300 uppercase">{risk.severity}</td>
                        <td className="p-2 text-slate-400">Threat Register</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Bounded JSON Inspector */}
              <div className="pt-2 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                    <span>🛠️</span> Raw JSON Snapshot Inspector &amp; Override Controls
                  </h4>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Filter JSON keys..."
                      value={jsonSearchFilter}
                      onChange={(e) => setJsonSearchFilter(e.target.value)}
                      className="bg-slate-950 border border-purple-800 rounded px-2.5 py-1 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-purple-400"
                    />
                    <button
                      onClick={handleCopyJson}
                      className="px-3 py-1 bg-purple-900 hover:bg-purple-800 text-purple-200 text-xs font-semibold rounded border border-purple-700 cursor-pointer"
                    >
                      {copiedJson ? 'Copied!' : 'Copy JSON'}
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto break-words w-full rounded-xl border border-purple-900/50 bg-slate-950 p-4 max-h-[350px] overflow-y-auto">
                  <pre className="text-purple-300 font-mono text-xs whitespace-pre-wrap break-words">
                    {JSON.stringify(commandCenterState, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


export function sanitizeCoPilotSettings(input: unknown): CoPilotSettings {
  const defaults = createDefaultCoPilotSettings();
  if (!input || typeof input !== 'object') {
    defaults._fromSanitize = true;
    return defaults;
  }
  const src = input as Record<string, unknown>;

  const validAuthorityModes: CoPilotAuthorityMode[] = [...COPILOT_AUTHORITY_MODES];
  const validSeverities: CoPilotSeverity[] = [...COPILOT_SEVERITIES];

  const authorityMode = (typeof src['authorityMode'] === 'string' && validAuthorityModes.includes(src['authorityMode'] as CoPilotAuthorityMode))
    ? (src['authorityMode'] as CoPilotAuthorityMode)
    : defaults.authorityMode;

  const coPilotEnabled = typeof src['coPilotEnabled'] === 'boolean'
    ? src['coPilotEnabled']
    : defaults.coPilotEnabled;

  const automaticRescueEnabled = typeof src['automaticRescueEnabled'] === 'boolean'
    ? src['automaticRescueEnabled']
    : defaults.automaticRescueEnabled;

  // Sanitize Spending Caps
  const capsSrc = (src['spendingCaps'] && typeof src['spendingCaps'] === 'object')
    ? (src['spendingCaps'] as Record<string, unknown>)
    : ((src['spendingLimits'] && typeof src['spendingLimits'] === 'object')
      ? (src['spendingLimits'] as Record<string, unknown>)
      : {});
  const spendingCaps: CoPilotSpendingCaps = {
    maximumSpendPerAction: typeof capsSrc['maximumSpendPerAction'] === 'number' ? Math.max(0, capsSrc['maximumSpendPerAction']) : defaults.spendingCaps.maximumSpendPerAction,
    maximumSpendPerTurn: typeof capsSrc['maximumSpendPerTurn'] === 'number' ? Math.max(0, capsSrc['maximumSpendPerTurn']) : defaults.spendingCaps.maximumSpendPerTurn,
    maximumDebtIncrease: typeof capsSrc['maximumDebtIncrease'] === 'number' ? Math.max(0, capsSrc['maximumDebtIncrease']) : defaults.spendingCaps.maximumDebtIncrease,
    minimumCashReserve: typeof capsSrc['minimumCashReserve'] === 'number' ? Math.max(0, capsSrc['minimumCashReserve']) : defaults.spendingCaps.minimumCashReserve,
  };

  // Sanitize Permission Toggles
  const permSrc = (src['permissionToggles'] && typeof src['permissionToggles'] === 'object')
    ? (src['permissionToggles'] as Record<string, unknown>)
    : {};
  const permissionToggles: CoPilotPermissionToggles = {
    allowLoans: typeof permSrc['allowLoans'] === 'boolean' ? permSrc['allowLoans'] : defaults.permissionToggles.allowLoans,
    allowContractAcceptance: typeof permSrc['allowContractAcceptance'] === 'boolean' ? permSrc['allowContractAcceptance'] : defaults.permissionToggles.allowContractAcceptance,
    allowExpeditionStart: typeof permSrc['allowExpeditionStart'] === 'boolean' ? permSrc['allowExpeditionStart'] : defaults.permissionToggles.allowExpeditionStart,
    allowTravel: typeof permSrc['allowTravel'] === 'boolean' ? permSrc['allowTravel'] : defaults.permissionToggles.allowTravel,
    allowAssetPurchase: typeof permSrc['allowAssetPurchase'] === 'boolean' ? permSrc['allowAssetPurchase'] : defaults.permissionToggles.allowAssetPurchase,
    allowInfrastructureBuild: typeof permSrc['allowInfrastructureBuild'] === 'boolean' ? permSrc['allowInfrastructureBuild'] : defaults.permissionToggles.allowInfrastructureBuild,
    allowRivalActions: typeof permSrc['allowRivalActions'] === 'boolean' ? permSrc['allowRivalActions'] : defaults.permissionToggles.allowRivalActions,
    allowInvestmentTrading: typeof permSrc['allowInvestmentTrading'] === 'boolean' ? permSrc['allowInvestmentTrading'] : defaults.permissionToggles.allowInvestmentTrading,
    allowEmergencyBorrowing: typeof permSrc['allowEmergencyBorrowing'] === 'boolean' ? permSrc['allowEmergencyBorrowing'] : defaults.permissionToggles.allowEmergencyBorrowing,
    allowTeamFundTransfers: typeof permSrc['allowTeamFundTransfers'] === 'boolean' ? permSrc['allowTeamFundTransfers'] : defaults.permissionToggles.allowTeamFundTransfers,
    allowGovernanceVoting: typeof permSrc['allowGovernanceVoting'] === 'boolean' ? permSrc['allowGovernanceVoting'] : defaults.permissionToggles.allowGovernanceVoting,
    allowSpecialAbilities: typeof permSrc['allowSpecialAbilities'] === 'boolean' ? permSrc['allowSpecialAbilities'] : defaults.permissionToggles.allowSpecialAbilities,
    allowAutomatedRescue: typeof permSrc['allowAutomatedRescue'] === 'boolean' ? permSrc['allowAutomatedRescue'] : defaults.permissionToggles.allowAutomatedRescue,
  };

  // Sanitize Category Toggles
  const catSrc = (src['categoryToggles'] && typeof src['categoryToggles'] === 'object')
    ? (src['categoryToggles'] as Record<string, unknown>)
    : {};
  const categoryToggles: Record<CoPilotActionCategory, boolean> = { ...defaults.categoryToggles };
  for (const cat of COPILOT_ACTION_CATEGORIES) {
    if (typeof catSrc[cat] === 'boolean') {
      categoryToggles[cat] = catSrc[cat] as boolean;
    }
  }

  const notificationSeverityThreshold = (typeof src['notificationSeverityThreshold'] === 'string' && validSeverities.includes(src['notificationSeverityThreshold'] as CoPilotSeverity))
    ? (src['notificationSeverityThreshold'] as CoPilotSeverity)
    : defaults.notificationSeverityThreshold;

  const defaultTakeoverScope = (typeof src['defaultTakeoverScope'] === 'string' && COPILOT_TAKEOVER_SCOPES.includes(src['defaultTakeoverScope'] as CoPilotTakeoverScope))
    ? (src['defaultTakeoverScope'] as CoPilotTakeoverScope)
    : defaults.defaultTakeoverScope;

  return {
    _fromSanitize: true,
    coPilotEnabled,
    authorityMode,
    automaticRescueEnabled,
    defaultTakeoverScope,
    limitByActionsEnabled: typeof src['limitByActionsEnabled'] === 'boolean' ? src['limitByActionsEnabled'] : defaults.limitByActionsEnabled,
    actionLimitCount: typeof src['actionLimitCount'] === 'number' ? Math.max(1, src['actionLimitCount']) : defaults.actionLimitCount,
    limitByPlayerDaysEnabled: typeof src['limitByPlayerDaysEnabled'] === 'boolean' ? src['limitByPlayerDaysEnabled'] : defaults.limitByPlayerDaysEnabled,
    playerDayLimitCount: typeof src['playerDayLimitCount'] === 'number' ? Math.max(1, src['playerDayLimitCount']) : defaults.playerDayLimitCount,
    stopOnObjectiveCompleteEnabled: typeof src['stopOnObjectiveCompleteEnabled'] === 'boolean' ? src['stopOnObjectiveCompleteEnabled'] : defaults.stopOnObjectiveCompleteEnabled,
    countEndTurnTowardActionLimit: typeof src['countEndTurnTowardActionLimit'] === 'boolean' ? src['countEndTurnTowardActionLimit'] : defaults.countEndTurnTowardActionLimit,
    spendingCaps,
    permissionToggles,
    categoryToggles,
    maxActionsPerTurn: typeof src['maxActionsPerTurn'] === 'number' ? Math.max(1, src['maxActionsPerTurn']) : defaults.maxActionsPerTurn,
    minimumConfidenceThreshold: typeof src['minimumConfidenceThreshold'] === 'number' ? Math.min(1.0, Math.max(0.0, src['minimumConfidenceThreshold'])) : defaults.minimumConfidenceThreshold,
    requireConfirmationForHighSpend: typeof src['requireConfirmationForHighSpend'] === 'boolean' ? src['requireConfirmationForHighSpend'] : defaults.requireConfirmationForHighSpend,
    highSpendThreshold: typeof src['highSpendThreshold'] === 'number' ? Math.max(0, src['highSpendThreshold']) : defaults.highSpendThreshold,
    notificationSeverityThreshold,
    autoDismissNonCriticalNotifications: typeof src['autoDismissNonCriticalNotifications'] === 'boolean' ? src['autoDismissNonCriticalNotifications'] : defaults.autoDismissNonCriticalNotifications,
    autoDismissDelayMs: typeof src['autoDismissDelayMs'] === 'number' ? Math.max(1000, src['autoDismissDelayMs']) : defaults.autoDismissDelayMs,
    showWaitingForOtherPlayersShell: src['showWaitingForOtherPlayersShell'] === true,
  };
}

export type CoPilotValidationErrorCode =
  | 'COPILOT_DISABLED'
  | 'AUTHORITY_MODE_NON_EXECUTING'
  | 'AUTOMATIC_RESCUE_DISABLED'
  | 'AUTHORITY_MODE_RESCUE_ONLY'
  | 'CATEGORY_TOGGLE_DISABLED'
  | 'PERMISSION_TOGGLE_DISABLED'
  | 'INSUFFICIENT_ACTION_POINTS'
  | 'SPEND_CAP_EXCEEDED_ACTION'
  | 'SPEND_CAP_EXCEEDED_TURN'
  | 'DEBT_CAP_EXCEEDED'
  | 'HIGH_SPEND_CONFIRMATION_REQUIRED'
  | 'MINIMUM_CASH_RESERVE_VIOLATED'
  | 'PLAYER_INTERRUPTED'
  | 'GUARDIAN_CONFIRMATION_REQUIRED';

export interface CoPilotPermissionValidationResult {
  allowed: boolean;
  reason?: string;
  code?: CoPilotValidationErrorCode;
  details?: {
    actionType: string;
    category?: string;
    actorId?: string;
    apCost?: number;
    apRemaining?: number;
    highSpendThreshold?: number;
    actionCost?: number;
    currentTurnSpend?: number;
    maxSpendTurn?: number;
    maxSpendAction?: number;
    debtDelta?: number;
    maxDebtIncrease?: number;
    availableCash?: number;
    protectedCash?: number;
    projectedCash?: number;
    minimumReserve?: number;
    evaluationResult?: GuardianEvaluationResult;
    confirmationToken?: GuardianConfirmationToken;
    validationError?: string;
  };
}

export function mapActionToCoPilotCategory(action: { type?: string; actionId?: string } | any): {
  category: CoPilotActionCategory;
  categoryLabel: string;
  permissionToggleKey: keyof CoPilotPermissionToggles;
} {
  const rawType = (action?.type || action?.actionId || '').toString().toLowerCase().trim();

  if (['travel', 'move'].includes(rawType)) {
    return { category: 'travel', categoryLabel: 'Travel', permissionToggleKey: 'allowTravel' };
  }
  if (['challenge', 'challenges'].includes(rawType)) {
    return { category: 'rival_interactions', categoryLabel: 'Rival Interactions', permissionToggleKey: 'allowRivalActions' };
  }
  if (['gather', 'collect', 'work'].includes(rawType)) {
    return { category: 'economy', categoryLabel: 'Economy', permissionToggleKey: 'allowAssetPurchase' };
  }
  if (['sell', 'buy_market', 'sell_resources', 'buy_resources', 'resource_trading'].includes(rawType)) {
    return { category: 'resource_trading', categoryLabel: 'Resource Trading', permissionToggleKey: 'allowInvestmentTrading' };
  }
  if (['vault_deposit', 'vault_withdraw', 'vault_transfer', 'deposit_vault', 'withdraw_vault', 'cash_vault', 'vault_deposit_withdraw'].includes(rawType)) {
    return { category: 'investments', categoryLabel: 'Cash Vault', permissionToggleKey: 'allowInvestmentTrading' };
  }
  if (['invest', 'investments', 'region_deposit', 'regional_deposit'].includes(rawType)) {
    return { category: 'investments', categoryLabel: 'Investments', permissionToggleKey: 'allowInvestmentTrading' };
  }
  if (['emergency_loan', 'emergency_borrow', 'draw_credit_line'].includes(rawType)) {
    return { category: 'loans_and_credit', categoryLabel: 'Emergency Borrowing', permissionToggleKey: 'allowEmergencyBorrowing' };
  }
  if (['take_advanced_loan', 'repay_advanced_loan', 'refinance_advanced_loan', 'loan', 'loans_and_credit'].includes(rawType)) {
    return { category: 'loans_and_credit', categoryLabel: 'Loans & Credit', permissionToggleKey: 'allowLoans' };
  }
  if (['buy_equipment', 'equipment_purchase', 'buy_supplies', 'equipment_and_assets'].includes(rawType)) {
    return { category: 'equipment_and_assets', categoryLabel: 'Equipment & Assets', permissionToggleKey: 'allowAssetPurchase' };
  }
  if (['start_infrastructure_project', 'startinfrastructure', 'contribute_infrastructure_labor', 'infrastructure_project', 'infrastructure'].includes(rawType)) {
    return { category: 'infrastructure', categoryLabel: 'Infrastructure', permissionToggleKey: 'allowInfrastructureBuild' };
  }
  if (['accept_contract', 'accept_regional_contract', 'acceptcontract', 'contract_accept', 'contracts'].includes(rawType)) {
    return { category: 'contracts', categoryLabel: 'Contracts', permissionToggleKey: 'allowContractAcceptance' };
  }
  if (['launch_expedition', 'launchexpedition', 'start_narrative_story_leg', 'expedition_begin', 'expeditions'].includes(rawType)) {
    return { category: 'expeditions', categoryLabel: 'Expeditions', permissionToggleKey: 'allowExpeditionStart' };
  }
  if (['vote', 'cast_vote', 'governance_vote'].includes(rawType)) {
    return { category: 'team_governance', categoryLabel: 'Governance Voting', permissionToggleKey: 'allowGovernanceVoting' };
  }
  if (['give_cash', 'give_resource', 'contribute_treasury', 'request_team_funds', 'support', 'support_teammate', 'team_funding', 'team_governance'].includes(rawType)) {
    return { category: 'team_governance', categoryLabel: 'Team Governance', permissionToggleKey: 'allowTeamFundTransfers' };
  }
  if (['emergency_rescue', 'rescue'].includes(rawType)) {
    return { category: 'emergency_rescue', categoryLabel: 'Emergency Rescue', permissionToggleKey: 'allowAutomatedRescue' };
  }
  if (['end_turn', 'pass_turn'].includes(rawType)) {
    return { category: 'economy', categoryLabel: 'End Turn', permissionToggleKey: 'allowTravel' };
  }

  return { category: 'special_abilities', categoryLabel: 'Special Abilities', permissionToggleKey: 'allowSpecialAbilities' };
}

export function calculateCoPilotActionFinancialImpact(action: any, state: any): { actionCost: number; debtDelta: number } {
  const rawType = (action?.type || action?.actionId || '').toString().toLowerCase().trim();
  const data = action?.data || action?.parameters || {};

  // CPFIX7: Candidate costEstimate from generator takes precedence over hardcoded parameter fallback defaults
  const candidateCostEstimate = typeof action?.costEstimate === 'number' ? action.costEstimate : undefined;
  let actionCost: number | undefined = typeof action?.cost === 'number' ? action.cost : candidateCostEstimate;
  let debtDelta = 0;

  if (['travel', 'move', 'end_turn', 'pass_turn', 'wait'].includes(rawType)) {
    actionCost = actionCost ?? 0;
  } else

  if (rawType === 'buy_equipment') {
    actionCost = typeof data.cost === 'number' ? data.cost : (typeof data.price === 'number' ? data.price : (actionCost ?? 500));
  } else if (rawType === 'invest') {
    actionCost = typeof data.cost === 'number' ? data.cost : (actionCost ?? 2500);
  } else if (rawType === 'buy_market') {
    actionCost = typeof data.totalCost === 'number' ? data.totalCost : (data.purchases ? data.purchases.reduce((acc: number, p: any) => acc + (p.quantity * (p.price || 10)), 0) : (actionCost ?? 0));
  } else if (['vault_deposit', 'deposit_vault', 'vault_deposit_withdraw', 'cash_vault'].includes(rawType)) {
    const isDeposit = data.operation ? data.operation === 'deposit' : true;
    if (isDeposit) {
      actionCost = typeof data.amount === 'number' ? data.amount : (actionCost ?? 1000);
    }
  } else if (rawType === 'region_deposit') {
    actionCost = typeof data.amount === 'number' ? data.amount : (actionCost ?? 1000);
  } else if (rawType === 'contribute_treasury') {
    actionCost = typeof data.amount === 'number' ? data.amount : (actionCost ?? 500);
  } else if (rawType === 'start_infrastructure_project' || rawType === 'contribute_infrastructure_labor') {
    actionCost = typeof data.capitalAmount === 'number' ? data.capitalAmount : (typeof data.cost === 'number' ? data.cost : (actionCost ?? 1000));
  } else if (rawType === 'buy_supplies') {
    actionCost = (data.amount ?? 20) * (data.costPerUnit ?? 10);
  } else if (rawType === 'give_cash' || rawType === 'support') {
    actionCost = typeof data.amount === 'number' ? data.amount : (actionCost ?? 100);
  } else if (rawType === 'launch_expedition' || rawType === 'start_narrative_story_leg') {
    actionCost = typeof data.initialCost === 'number' ? data.initialCost : (actionCost ?? 1500);
  } else if (rawType === 'take_advanced_loan' || rawType === 'emergency_loan') {
    debtDelta = typeof data.principal === 'number' ? data.principal : (typeof data.amount === 'number' ? data.amount : 5000);
  } else if (rawType === 'refinance_advanced_loan') {
    debtDelta = Math.max(0, (data.newPrincipal ?? 5000) - (data.oldPrincipal ?? 0));
  }

  // CPFIX7: Unify generator costEstimate with validator impact; warn loudly on contradiction
  const finalCost = candidateCostEstimate !== undefined ? candidateCostEstimate : Math.max(0, actionCost ?? 0);
  if (candidateCostEstimate !== undefined && actionCost !== undefined && candidateCostEstimate !== actionCost && (actionCost > 0 || candidateCostEstimate > 0)) {
    console.warn(`[CPFIX7 Cost Contradiction] Action '${rawType}' candidate costEstimate (${candidateCostEstimate}) disagrees with parameter-derived cost (${actionCost}). Prioritizing candidate costEstimate.`);
  }

  return { actionCost: Math.max(0, finalCost), debtDelta: Math.max(0, debtDelta) };
}

/**
 * Pre-validates Co-Pilot action execution permissions against master toggles,
 * authority modes, granular category toggles, spending caps, and cash reserves.
 */
export function validateCoPilotActionPermissions(
  settings: CoPilotSettings,
  action: any,
  state: any,
  currentTurnSpend: number = 0
): CoPilotPermissionValidationResult {
  const safeSettings = sanitizeCoPilotSettings(settings);
  const actionTypeStr = (action?.type || action?.actionId || 'unknown').toString();
  const actorIdStr = (action?.actorId || action?.data?.actorId || state?.activeActorId || 'player').toString();

  // Tier 1: Master Switch & Authority Mode Check
  if (!safeSettings.coPilotEnabled) {
    return {
      allowed: false,
      code: 'COPILOT_DISABLED',
      reason: 'Co-Pilot master switch is disabled in game settings.'
    };
  }

  const nonExecutingModes: CoPilotAuthorityMode[] = ['off', 'monitor_only', 'warnings', 'recommendations'];
  if (nonExecutingModes.includes(safeSettings.authorityMode)) {
    return {
      allowed: false,
      code: 'AUTHORITY_MODE_NON_EXECUTING',
      reason: `Co-Pilot authority mode '${safeSettings.authorityMode}' is read-only / advisory and does not permit action execution.`
    };
  }

  if (safeSettings.authorityMode === 'automatic_rescue') {
    if (!safeSettings.automaticRescueEnabled) {
      return {
        allowed: false,
        code: 'AUTOMATIC_RESCUE_DISABLED',
        reason: 'Co-Pilot authority mode is automatic_rescue but automatic rescue toggle is disabled.'
      };
    }
    const { category } = mapActionToCoPilotCategory(action);
    if (category !== 'emergency_rescue') {
      return {
        allowed: false,
        code: 'AUTHORITY_MODE_RESCUE_ONLY',
        reason: `Authority mode 'automatic_rescue' only permits emergency rescue actions (attempted: '${actionTypeStr}').`
      };
    }
  }

  // Tier 2: Category Toggle & Permission Toggle Checks
  const { category, categoryLabel, permissionToggleKey } = mapActionToCoPilotCategory(action);

  if (safeSettings.categoryToggles && safeSettings.categoryToggles[category] === false) {
    return {
      allowed: false,
      code: 'CATEGORY_TOGGLE_DISABLED',
      reason: `Co-Pilot action category '${categoryLabel}' (${category}) is disabled in settings.`,
      details: { actionType: actionTypeStr, category }
    };
  }

  if (safeSettings.permissionToggles && safeSettings.permissionToggles[permissionToggleKey] === false) {
    return {
      allowed: false,
      code: 'PERMISSION_TOGGLE_DISABLED',
      reason: `Co-Pilot permission toggle '${permissionToggleKey}' is disabled in settings.`,
      details: { actionType: actionTypeStr, category }
    };
  }

  // Tier 2.5: Action Point (AP) Affordability Check
  const actorObj = state?.players?.find((p: any) => String(p.id) === actorIdStr) ||
                   state?.actorsById?.[actorIdStr] ||
                   (actorIdStr === 'player' ? (state?.player || state?.humanPlayer) : null);

  const gameSettingsForAp = state?.gameSettings || state?.settings;
  if (gameSettingsForAp && gameSettingsForAp.actionLimitsEnabled === true && actorObj && typeof validateActionPointRequest === 'function') {
    const apCheck = validateActionPointRequest(actorObj, actionTypeStr, state?.gameSettings);
    if (!apCheck.allowed) {
      return {
        allowed: false,
        code: 'INSUFFICIENT_ACTION_POINTS',
        reason: apCheck.reason || `Actor '${actorIdStr}' does not have sufficient Action Points for '${actionTypeStr}'.`,
        details: { actionType: actionTypeStr, actorId: actorIdStr, apCost: apCheck.cost, apRemaining: apCheck.remaining }
      };
    }
  }

  // Tier 3: Financial Spending Caps Check
  const { actionCost, debtDelta } = calculateCoPilotActionFinancialImpact(action, state);
  const caps = safeSettings.spendingCaps;

  if (debtDelta > 0 && caps.maximumDebtIncrease > 0 && debtDelta > caps.maximumDebtIncrease) {
    return {
      allowed: false,
      code: 'DEBT_CAP_EXCEEDED',
      reason: `Action debt increase ($${debtDelta}) exceeds maximum debt increase limit ($${caps.maximumDebtIncrease}).`,
      details: { actionType: actionTypeStr, debtDelta, maxDebtIncrease: caps.maximumDebtIncrease }
    };
  }

  if (actionCost > 0 && caps.maximumSpendPerAction > 0 && actionCost > caps.maximumSpendPerAction) {
    return {
      allowed: false,
      code: 'SPEND_CAP_EXCEEDED_ACTION',
      reason: `Action cash cost ($${actionCost}) exceeds maximum spend per action limit ($${caps.maximumSpendPerAction}).`,
      details: { actionType: actionTypeStr, actionCost, maxSpendAction: caps.maximumSpendPerAction }
    };
  }

  const projectedTurnSpend = currentTurnSpend + actionCost;
  if (actionCost > 0 && caps.maximumSpendPerTurn > 0 && projectedTurnSpend > caps.maximumSpendPerTurn) {
    return {
      allowed: false,
      code: 'SPEND_CAP_EXCEEDED_TURN',
      reason: `Cumulative turn spend ($${projectedTurnSpend}) would exceed maximum spend per turn limit ($${caps.maximumSpendPerTurn}).`,
      details: { actionType: actionTypeStr, actionCost, currentTurnSpend, maxSpendTurn: caps.maximumSpendPerTurn }
    };
  }

  // Tier 3.5: High-Spend Confirmation Requirement Check
  if (safeSettings.requireConfirmationForHighSpend && safeSettings.highSpendThreshold > 0 && actionCost >= safeSettings.highSpendThreshold) {
    const confirmationToken = action?.highSpendConfirmationToken || action?.guardianConfirmationToken;
    if (!confirmationToken) {
      return {
        allowed: false,
        code: 'HIGH_SPEND_CONFIRMATION_REQUIRED',
        reason: `Action cost ($${actionCost}) reaches or exceeds high-spend threshold ($${safeSettings.highSpendThreshold}); human player confirmation token required.`,
        details: { actionType: actionTypeStr, actionCost, highSpendThreshold: safeSettings.highSpendThreshold }
      };
    }
  }

  // Tier 4: Minimum Cash Reserve & Cash Vault Protection Check
  const actorCash = actorObj?.money ?? state?.player?.money ?? 0;
  const protectedCash = Math.max(0, actorObj?.protectedCash ?? state?.player?.protectedCash ?? 0);
  const projectedCash = actorCash - actionCost;
  const minReserve = caps.minimumCashReserve;
  const effectiveMinReserve = minReserve + protectedCash;

  if (actionCost > 0 && (projectedCash < minReserve || projectedCash < effectiveMinReserve)) {
    return {
      allowed: false,
      code: 'MINIMUM_CASH_RESERVE_VIOLATED',
      reason: `Action cost ($${actionCost}) reduces cash reserves to $${projectedCash}, violating minimum cash reserve requirement ($${minReserve}) or Cash Vault floor ($${protectedCash}).`,
      details: { actionType: actionTypeStr, actionCost, availableCash: actorCash, protectedCash, projectedCash, minimumReserve: minReserve }
    };
  }

  // Tier 5: Guardian AI Safety Interception (Req #32)
  const guardianSettings = state?.gameSettings?.guardianAiSettings || state?.settings?.guardianAiSettings;
  if (guardianSettings && guardianSettings.enabled && guardianSettings.protectionLevel !== 'off') {
    const requiringConfirmationModes: CoPilotAuthorityMode[] = ['ask_before_acting', 'automatic_rescue', 'full_co_pilot'];
    if (requiringConfirmationModes.includes(safeSettings.authorityMode)) {
      const evalCtx: GuardianEvaluationContext = {
        gameState: state || {},
        settings: guardianSettings,
        actorId: actorIdStr,
        actionType: actionTypeStr,
        actionPayload: action?.data || action?.payload || {},
        source: 'co_pilot',
        day: state?.day || 1,
        turn: state?.turn || 1,
        currentActionTokens: isV111Match(state) ? v111GuardianActions(actorObj, state?.gameSettings || state?.settings) : 3, // V11.1: the field it read does not exist, so it was always 3; Guardian can stop the Co-Pilot, so an older match keeps that
        currentCash: actorCash,
        activeContracts: [],
        activeExpeditions: [],
        activePlans: [],
        isReplay: false,
      };

      const evalResult = evaluateGuardianRiskPipeline(evalCtx);

      if (evalResult.confirmationRequired || evalResult.highestSeverity === 'critical' || evalResult.highestSeverity === 'serious') {
        const token = action?.guardianConfirmationToken;
        if (token) {
          const valRes = validateGuardianConfirmationToken({
            token,
            currentActorId: evalCtx.actorId,
            currentActionType: actionTypeStr,
            currentPayload: evalCtx.actionPayload,
            currentState: {
              day: evalCtx.day,
              turn: evalCtx.turn,
              actorId: evalCtx.actorId,
              currentCash: evalCtx.currentCash,
              currentActionTokens: evalCtx.currentActionTokens,
            },
            currentTurn: evalCtx.turn,
          });
          if (!valRes.valid) {
            return {
              allowed: false,
              code: 'GUARDIAN_CONFIRMATION_REQUIRED',
              reason: `Guardian AI flagged action as ${evalResult.highestSeverity} risk; confirmation token invalid (${valRes.reason}).`,
              details: { actionType: actionTypeStr, evaluationResult: evalResult, validationError: valRes.reason }
            };
          }
          consumeGuardianConfirmationToken(token);
        } else {
          return {
            allowed: false,
            code: 'GUARDIAN_CONFIRMATION_REQUIRED',
            reason: `Guardian AI flagged action as ${evalResult.highestSeverity} risk; human player confirmation token required.`,
            details: { actionType: actionTypeStr, evaluationResult: evalResult, confirmationToken: evalResult.confirmationToken }
          };
        }
      }
    }
  }

  return { allowed: true };
}

// CO-PILOT SYSTEM: MILESTONE 2 TYPE DEFINITIONS & INTERFACES

/**
 * Discrete overall status grades for a human actor's strategic condition.
 */
export type StrategicStatusGrade =
  | 'EXCELLENT'
  | 'GOOD'
  | 'STABLE'
  | 'WARNING'
  | 'CRITICAL'
  | 'BANKRUPT';

/**
 * Detailed financial score breakdown for a human actor.
 */
export interface HumanFinancialScoreBreakdown {
  cashScore: number;            // 0-100: Liquid money reserves score
  netWorthScore: number;        // 0-100: Total asset & net worth score
  dailyIncomeScore: number;     // 0-100: Recurring daily income score
  debtPressureScore: number;    // 0-100: Debt health score (100 = zero debt, 0 = severe debt burden)
  liquidityScore: number;       // 0-100: Available liquid cash vs short-term obligations
  overallFinancialScore: number;// 0-100: Weighted composite financial score
}

/**
 * Detailed risk index breakdown for a human actor.
 */
export interface HumanRiskIndexBreakdown {
  vulnerabilityScore: number;   // 0-100: Health condition, supply shortage & economic distress
  crisisThreatScore: number;    // 0-100: Active crisis chains & regional dynamic events
  debtRiskScore: number;        // 0-100: Insolvency risk & loan default exposure
  overallRiskIndex: number;     // 0-100: Weighted composite risk index (0 = safe, 100 = extreme hazard)
}

/**
 * Detailed contract security breakdown for a human actor.
 */
export interface HumanContractSecurityBreakdown {
  activeContractsCount: number;  // Count of currently active contracts
  completedContractsCount: number;// Count of successfully completed contracts
  failedContractsCount: number;   // Count of failed or cancelled contracts
  fulfillmentRate: number;       // 0-100: Completion percentage (completed / total accepted)
  penaltyRisk: number;           // 0-100: Penalty exposure score from failures/expirations
  contractSecurityScore: number; // 0-100: Composite contract security score
}

/**
 * Detailed expedition safety breakdown for a human actor.
 */
export interface HumanExpeditionSafetyBreakdown {
  hasActiveExpedition: boolean;  // Whether actor has an active expedition run
  expeditionLegProgress: number; // 0-100: Route leg progress
  suppliesRatio: number;         // 0-100: Current supplies / max supplies ratio
  healthConditionFactor: number; // 1.0 (healthy), 0.75 (strained), 0.40 (critical)
  expeditionSafetyScore: number; // 0-100: Composite expedition safety score
}

/**
 * Detailed team economy breakdown for a human actor.
 */
export interface HumanTeamEconomyBreakdown {
  isTeamMode: boolean;           // Whether the game is running in a team mode
  teamId?: string;               // Assigned team ID
  treasuryContributionShare: number; // 0-100: Actual contribution vs fair team share
  supportEfficiencyScore: number;    // 0-100: Transfers, support given, combo bonuses
  teamTreasuryBalance: number;       // Current total liquid team treasury
  teamEconomyScore: number;          // 0-100: Composite team economy score
}

/**
 * Comprehensive strategic condition snapshot for a human actor.
 */
export interface HumanStrategicCondition {
  actorId: string;
  overallStatusGrade: StrategicStatusGrade;
  financialScore: number;           // 0-100 composite financial score
  riskIndex: number;                // 0-100 composite risk index (higher = greater danger)
  contractSecurity: number;         // 0-100 composite contract security score
  expeditionSafety: number;         // 0-100 composite expedition safety score
  teamEconomyScore: number;         // 0-100 composite team economy score
  overallScore: number;             // 0-100 unified strategic condition index
  financialBreakdown: HumanFinancialScoreBreakdown;
  riskBreakdown: HumanRiskIndexBreakdown;
  contractBreakdown: HumanContractSecurityBreakdown;
  expeditionBreakdown: HumanExpeditionSafetyBreakdown;
  teamEconomyBreakdown: HumanTeamEconomyBreakdown;
  isBankruptcyThreatened?: boolean;
  isExpeditionEndangered?: boolean;
  hasFailingContracts?: boolean;
  timestamp: number;                // Turn-based timestamp (currentTurn * 86400000)
}

export type CoPilotProblemType =
  | 'bankruptcy_imminent'
  | 'negative_cashflow_crisis'
  | 'excessive_debt_burden'
  | 'contract_failure_imminent'
  | 'expedition_emergency'
  | 'team_economy_collapse'
  | 'dynamic_crisis_hazard'
  | 'regional_standing_loss'
  | 'bankruptcy_risk'
  | 'negative_cash_flow'
  | 'excessive_debt'
  | 'contract_failure';

export type CoPilotProblemSeverity = 'low' | 'medium' | 'high' | 'critical' | 'info' | 'warning' | 'emergency';

export type CoPilotImpactedCategory =
  | 'economy'
  | 'progression'
  | 'contracts'
  | 'expeditions'
  | 'team_economy'
  | 'crises'
  | 'territory';

/**
 * Structured problem detected by Co-Pilot AI detector.
 */
export interface CoPilotDetectedProblem {
  id: string;
  actorId: string;
  type: CoPilotProblemType;
  problemType?: CoPilotProblemType;
  severity: CoPilotProblemSeverity;
  description: string;
  impactedCategory: CoPilotImpactedCategory | string;
  metrics: {
    currentValue: number;
    thresholdValue?: number;
    projectedLoss?: number;
    turnsRemaining?: number;
    trend?: 'worsening' | 'stable' | 'improving';
    timeToCriticalTurns?: number;
    [key: string]: number | string | boolean | undefined;
  };
  suggestedActionCategory?: string;
  detectedTurn: number;
  detectedDay?: number;
  isIntentional?: boolean;
}

export type CoPilotStrategyGoal =
  | 'deliberate_debt_asset_expansion'
  | 'rapid_expedition_expansion'
  | 'aggressive_regional_cornering'
  | 'contract_scaling_blitz'
  | 'operational_normal';

export interface CoPilotIntentContext {
  isIntentionalHighRisk: boolean;
  primaryStrategyGoal: CoPilotStrategyGoal;
  suppressesIntervention: boolean;
  confidence: number;
  rationale: string;
  suppressedProblemTypes: CoPilotProblemType[];
  keyIndicators: string[];
  riskFactors: string[];
  evaluatedTurn: number;
  evaluatedDay: number;
  actorId: string;
}

// CO-PILOT SYSTEM: MILESTONE 3 TYPE DEFINITIONS & INTERFACES

export type CoPilotRescueTriggerType =
  | 'bankruptcy_imminent'
  | 'cash_depleted'
  | 'severe_negative_cashflow'
  | 'debt_cap_exceeded'
  | 'contract_failure_imminent'
  | 'contract_breach_active'
  | 'expedition_stranded'
  | 'expedition_supply_exhaustion'
  | 'team_economy_collapse'
  | 'cascading_crisis_active'
  | 'standing_loss_critical';

export type CoPilotRescueUrgency = 'low' | 'medium' | 'high' | 'critical' | 'emergency';

export type CoPilotRecommendedRescueCategory =
  | 'liquidity_bailout'
  | 'debt_restructure'
  | 'contract_extension'
  | 'expedition_airdrop'
  | 'team_subsidization'
  | 'crisis_mitigation'
  | 'diplomatic_amnesty';

export interface CoPilotRescueTriggerEvent {
  id: string;
  type?: string;
  triggerType: CoPilotRescueTriggerType;
  actorId: string;
  urgency: CoPilotRescueUrgency;
  title: string;
  description: string;
  sourceProblemId?: string;
  sourceCategory: string;
  metrics: {
    currentValue: number;
    thresholdValue?: number;
    turnsToFailure?: number;
    severityScore?: number;
    [key: string]: any;
  };
  triggeredTurn: number;
  triggeredDay: number;
  isSuppressed: boolean;
  suppressionReason?: string;
  strategyGoal?: CoPilotStrategyGoal;
  isTaggedFalsePositive?: boolean;
  recommendedRescueCategory?: CoPilotRecommendedRescueCategory;
  contextData?: Record<string, any>;
}

export type CoPilotRecoveryObjectiveType =
  | 'avoid_bankruptcy'
  | 'restore_cash_reserve'
  | 'stabilize_turn_cashflow'
  | 'restructure_debt'
  | 'save_contract'
  | 'fulfill_contract_milestone'
  | 'expedition_emergency_return'
  | 'resupply_expedition'
  | 'salvage_expedition'
  | 'rebuild_team_economy'
  | 'resolve_cascading_crisis'
  | 'restore_standing'
  | 'stabilize_regional_holdings';

export type CoPilotObjectiveStatus = 'pending' | 'in_progress' | 'completed' | 'failed' | 'cancelled' | 'active';
export type CoPilotObjectivePriority = 'low' | 'medium' | 'high' | 'critical';

export interface CoPilotObjectiveTargetMetrics {
  minimumCash?: number;
  minimumNetCashflow?: number;
  maxDebtRatio?: number;
  targetMaxDebt?: number;
  minimumCreditScore?: number;
  contractId?: string;
  targetCompletedMilestones?: number;
  expeditionStatus?: string;
  minimumCrewHealth?: number;
  targetSupplyLevel?: number;
  targetRelicsRecovered?: number;
  minimumTeamTreasury?: number;
  crisisEventId?: string;
  targetRegionId?: string;
  minimumStanding?: number;
  minimumInfluence?: number;
  infrastructureHealth?: number;
  [key: string]: number | string | boolean | undefined;
}

export interface CoPilotRecoveryObjective {
  id: string;
  actorId: string;
  type: CoPilotRecoveryObjectiveType;
  description: string;
  priority: CoPilotObjectivePriority;
  targetMetrics: CoPilotObjectiveTargetMetrics;
  maxTurns: number;
  maxSpendAllowed: number;
  allowedActionCategories: CoPilotActionCategory[];
  status: CoPilotObjectiveStatus;
  progressPercentage: number;
  targetTurn: number;
  createdTurn: number;
  createdDay?: number;
  triggerId?: string;
  triggerType?: string;
  initialMetrics?: Record<string, any>;
  spentSoFar?: number;
}

export type CoPilotRecommendationType =
  | 'urgent_rescue'
  | 'strategic_recovery'
  | 'tactical_optimization'
  | 'contract_preservation'
  | 'expedition_salvage'
  | 'financial_restructuring'
  | 'risk_mitigation'
  | 'opportunity_boost';

export interface CoPilotPlannedAction {
  stepNumber: number;
  actionType: string;
  targetId?: string;
  parameters?: Record<string, any>;
  costEstimate: number;
  expectedOutcome: string;
  riskFactor: number;
  apCost?: number;
  expectedCashDelta?: number;
}

export interface CoPilotAlternativeRecommendation {
  id: string;
  title: string;
  description: string;
  tradeoffSummary: string;
  expectedRewardScore: number;
  riskScore: number;
  planSequence: CoPilotPlannedAction[];
}

export interface CoPilotRecommendation {
  id: string;
  type: CoPilotRecommendationType;
  title: string;
  description: string;
  confidenceScore: number;
  reasoningSummary: string;
  multiTurnPlanSequence: CoPilotPlannedAction[];
  actions?: any[];
  summary?: string;
  expectedUtility?: number;
  requiresTakeover?: boolean;
  safestAlternative?: CoPilotAlternativeRecommendation;
  highestRewardAlternative?: CoPilotAlternativeRecommendation;
  teachingExplanation: string;
  targetActorId: string;
  generatedTurn: number;
  priorityWeight: number;
  category: CoPilotImpactedCategory | string;
  permissionCheck?: CoPilotPermissionValidationResult;
  apCost?: number;
  expectedCashDelta?: number;
}

// CO-PILOT SYSTEM: MILESTONE 4 TYPES & STATE STRUCTURES

/**
 * 5 Co-Pilot Takeover Scopes defining control duration boundaries.
 */
export type CoPilotTakeoverScope =
  | 'single_action'
  | 'current_turn'
  | 'until_objective_complete'
  | 'fixed_number_of_turns'
  | 'continuous';

export const COPILOT_TAKEOVER_SCOPES: readonly CoPilotTakeoverScope[] = [
  'single_action',
  'current_turn',
  'until_objective_complete',
  'fixed_number_of_turns',
  'continuous'
] as const;

/**
 * Co-Pilot Takeover Session Status lifecycle states.
 */
export type CoPilotTakeoverStatus =
  | 'active'
  | 'active_player_turn'
  | 'waiting_for_other_players'
  | 'paused'
  | 'completing'
  | 'interrupted'
  | 'terminated'
  | 'disabled'
  | 'planning'
  | 'ready'
  | 'executing'
  | 'verifying'
  | 'replanning'
  | 'ending_player_turn'
  | 'resuming'
  | 'awaiting_approval'
  | 'blocked'
  | 'completed'
  | 'failed';

/**
 * Evaluates whether an active takeover session should prompt the user for confirmation before performing manual gameplay intervention.
 */
export function shouldPromptCoPilotTakeoverIntervention(
  takeoverSession: CoPilotTakeoverSession | null | undefined
): boolean {
  if (!takeoverSession) return false;
  if (typeof isCoPilotManuallyStopped === 'function' && isCoPilotManuallyStopped(takeoverSession)) return false;
  const status = takeoverSession.status;
  // Waiting for other actors is not a manual-control prompt: Quick Actions on turn-return
  // must not be able to accidentally latch Stop / PAUSED.
  return status === 'active' || status === 'active_player_turn' || status === 'executing' || status === 'planning' || status === 'replanning';
}

/**
 * 9 Co-Pilot Control Return Reasons specifying why Co-Pilot takeover autonomy terminated.
 */
export type CoPilotControlReturnReason =
  | 'objective_completed'
  | 'objective_failed'
  | 'max_turns_reached'
  | 'max_spend_reached'
  | 'max_actions_reached'
  | 'invalid_action_rejected'
  | 'permission_denied'
  | 'manual_player_interrupt'
  | 'emergency_override';

export const COPILOT_CONTROL_RETURN_REASONS: readonly CoPilotControlReturnReason[] = [
  'objective_completed',
  'objective_failed',
  'max_turns_reached',
  'max_spend_reached',
  'max_actions_reached',
  'invalid_action_rejected',
  'permission_denied',
  'manual_player_interrupt',
  'emergency_override'
] as const;

/**
 * Comprehensive state structure tracking an active Co-Pilot Takeover session.
 */
export interface CoPilotTakeoverSession {
  /** Unique session identifier */
  id: string;

  /** Target actor ID being managed by Co-Pilot (e.g. 'player') */
  targetActorId: string;

  /** Takeover operational scope defining control duration */
  scope: CoPilotTakeoverScope;

  /** Active recovery objective associated with this takeover session */
  activeObjective: CoPilotRecoveryObjective;

  /** Active recommendation plan sequence being executed */
  activePlan: CoPilotRecommendation;

  /** Game turn index when takeover session was initiated */
  startTurn: number;

  /** Number of full game turns elapsed since takeover started */
  currentTurnCount: number;

  /** Maximum game turns Co-Pilot is authorized to execute before returning control */
  maxTurnsAllowed: number;

  /** Cumulative cash/resources spent by Co-Pilot during this session */
  totalSpent: number;

  /** Cumulative cash/resources spent by Co-Pilot in the current player turn */
  spentThisPlayerTurn?: number;

  /** Total cash/resources spent across entire takeover session */
  totalSpentThisTakeover?: number;

  /** Executed action tokens / IDs for replay prevention */
  executedActionTokens?: string[];

  /** V9.9 (SECTION 20AR, W4B): the free moves made after the last action of one human turn (v99FreeMoveAtTurnEnd) — never the same one twice. */
  v99FreeMovesAtTurnEnd?: { turnKey: string; signatures: string[] };

  /** Notified action tokens / IDs for toast anti-spam prevention */
  notifiedActionTokens?: string[];

  /** Maximum cumulative budget Co-Pilot is authorized to spend during session */
  maxSpendAllowed: number;

  /** Total number of actions executed during this takeover session */
  actionsExecutedCount: number;

  /** Maximum number of actions Co-Pilot is authorized to execute */
  maxActionsAllowed: number;

  /** Current state machine status of the takeover session */
  status: CoPilotTakeoverStatus;

  /** Reason why control was returned to human player (populated when status is non-active) */
  returnReason?: CoPilotControlReturnReason;

  /** Epoch timestamp when takeover commenced */
  startedTimestamp?: number;

  /** Turn index when session was last updated */
  lastUpdatedTurn?: number;

  /** Audit log of action types executed during this takeover session */
  executedActionTypes?: string[];

  /** Optional rejection summary if an action failed validation */
  lastActionError?: string;

  /** Flag indicating manual player interrupt */
  isInterruptedByPlayer?: boolean;

  /** Turn index when session ended */
  endedTurn?: number;

  /** Epoch timestamp when session ended */
  endedTimestamp?: number;

  /** Summary explanation of control return */
  returnSummary?: string;

  /** Validation result of the last executed action */
  lastActionValidationResult?: any;

  /** Number of verified successful actions executed */
  successfulActionsExecuted?: number;

  /** Completed human-player turns */
  playerTurnsCompleted?: number;

  /** Completed full human-player turn cycles (Player -> AI1.. -> Player) */
  playerDaysCompleted?: number;

  /** Elapsed game days */
  gameDaysElapsed?: number;

  /** Observed AI actor turns */
  otherActorTurnsObserved?: number;

  /** Unique execution token for stale async protection */
  sessionToken?: string;

  /** Monotonic execution generation; stale loops/microtasks must not commit */
  executionGeneration?: number;

  /** Actions executed during the current human player turn (reset on human-turn resume) */
  actionsThisHumanTurn?: number;
  /** V12.0: the actions its moves used on the shared rulebook, in this turn and since the hand-over (see coPilotActionsSpent). */
  actionsSpentThisTurn?: number;
  actionsSpentCount?: number;

  /** Idempotency key for counting a human player-day/turn exactly once */
  lastHumanTurnResumeKey?: string;

  /** Idempotency key so end-turn fires at most once per human turn */
  endTurnIssuedForTurnKey?: string;

  /** Latched when the human explicitly stopped Co-Pilot (distinct from waiting_for_other_players) */
  manualStopLatched?: boolean;

  /** V11.1: the control mode the player had before "Let Co-Pilot take this turn"; it comes back when the session ends. */
  v111ModeBefore?: V111ControlModeBefore;

  /** True while Co-Pilot owns the current human turn; non-executor ADVANCE/SET_TURN must not skip it */
  claimHeld?: boolean;

  /** Idempotency key for the currently claimed human turn */
  claimedTurnKey?: string;

  /** Bumped on claim/stop so stale executor steps cannot commit */
  humanTurnClaimEpoch?: number;

  /** Last execution result details */
  lastExecutionResult?: CoPilotActionExecutionResult | null;

  /** Canonical state hash snapshot captured before step execution */
  preExecutionStateHash?: string;

  /** Canonical state hash snapshot captured after step execution */
  postExecutionStateHash?: string;

  /** State hash captured when entering current lifecycle state */
  stateHashSnapshot?: string;
}

export interface CoPilotActionExecutionResult {
  actionId: string;
  actionType: string;
  target?: any;
  status: 'proposed' | 'validating' | 'approved' | 'executing' | 'verified' | 'partially_verified' | 'blocked' | 'failed' | 'superseded' | 'cancelled';
  validationResult?: { isValid: boolean; reason?: string; code?: string };
  guardianResult?: { allowed: boolean; decision?: string; riskLevel?: string; reason?: string };
  permissionResult?: { allowed: boolean; category?: string; reason?: string };
  beforeSnapshot?: any;
  expectedPostconditions?: any;
  afterSnapshot?: any;
  verifiedPostconditions?: boolean;
  actualCost?: number;
  APSpent?: number;
  failureReason?: string;
  blockedReason?: string;
  retryable?: boolean;
  fallbackAvailable?: boolean;
  planId?: string;
  recommendationId?: string;
  playerDay?: number;
  turn?: number;
  timestamp?: number;

  // Milestone 2 fields
  success?: boolean;
  stateHashBefore?: string;
  stateHashAfter?: string;
  verifiedDeltas?: Record<string, number | boolean | string | any>;
  error?: string;
  /** V11.3: the shared rulebook played this move on the play screen: everything is written, told and noted already. */
  byRulebook?: boolean;
}

export function validateCoPilotSessionToken(
  session: CoPilotTakeoverSession | null | undefined,
  callbackToken: string,
  actionToken?: string
): boolean {
  if (!session || session.status === 'interrupted' || session.status === 'terminated' || session.status === 'completed' || session.status === 'failed' || session.status === 'disabled') return false;
  if (!COPILOT_EXECUTABLE_STATUSES.includes(session.status) && session.status !== 'paused') return false;
  if (!callbackToken || session.sessionToken !== callbackToken) return false;
  if (actionToken && session.executedActionTokens && session.executedActionTokens.includes(actionToken)) {
    return false;
  }
  return true;
}


export interface ControlReturnEvaluationResult {
  shouldReturnControl: boolean;
  reason?: CoPilotControlReturnReason;
  returnSummary: string;
}

/**
 * Ask-Before-Acting proposal user approval choices.
 */
export type CoPilotUserApprovalChoice =
  | 'approve_full'
  | 'approve_single_turn'
  | 'approve_single_action'
  | 'reject_proposal'
  | 'edit_plan';

export interface CoPilotProposalApprovalOption {
  choice: CoPilotUserApprovalChoice;
  label: string;
  description: string;
  isPrimary?: boolean;
}

/**
 * Interactive Ask-Before-Acting proposal modal state.
 */
export interface CoPilotProposalModalState {
  isOpen: boolean;
  proposalId: string;
  detectedProblem: CoPilotDetectedProblem;
  targetObjective: CoPilotRecoveryObjective;
  recommendation: CoPilotRecommendation;
  plannedActions: CoPilotPlannedAction[];
  spendLimit: number;
  maxTurnsLimit: number;
  takeoverScope: string;
  approvalOptions: CoPilotProposalApprovalOption[];
  createdTimestamp: number;
}

/**
 * User response captured from proposal modal choice.
 */
/**
 * Evaluates whether the compact in-game Co-Pilot panel should be visible contextually.
 */
export function isCompactCoPilotPanelVisible(
  isPlayerTurn: boolean,
  coPilotEnabled: boolean,
  authorityMode: CoPilotAuthorityMode,
  dismissedTurn: number | null,
  currentTurn: number
): boolean {
  return isPlayerTurn && coPilotEnabled && authorityMode !== 'off' && dismissedTurn !== currentTurn;
}

export interface CoPilotProposalResponse {
  proposalId: string;
  userChoice: CoPilotUserApprovalChoice;
  editedPlanSequence?: CoPilotPlannedAction[];
  customSpendLimit?: number;
  customMaxTurns?: number;
  timestamp: number;
}

/**
 * Creates the standard 5 Ask-Before-Acting proposal user approval options.
 */
export function createStandardCoPilotProposalApprovalOptions(): CoPilotProposalApprovalOption[] {
  return [
    { choice: 'approve_full', label: 'Approve Full Takeover', description: 'Grant full takeover until objective complete', isPrimary: true },
    { choice: 'approve_single_turn', label: 'Approve Single Turn', description: 'Grant takeover for 1 turn only' },
    { choice: 'approve_single_action', label: 'Approve Single Action', description: 'Execute 1 action and return control' },
    { choice: 'reject_proposal', label: 'Reject Proposal', description: 'Decline takeover proposal' },
    { choice: 'edit_plan', label: 'Edit Plan', description: 'Modify takeover plan parameters' }
  ];
}

/**
 * Constructs a CoPilot proposal modal state instance with standard approval options.
 */
export function createCoPilotProposalModalState(
  proposalId: string,
  problem: CoPilotDetectedProblem,
  objective: CoPilotRecoveryObjective,
  recommendation: CoPilotRecommendation,
  plannedActions: CoPilotPlannedAction[] = [],
  spendLimit: number = 1000,
  maxTurnsLimit: number = 3,
  takeoverScope: string = 'until_objective_complete'
): CoPilotProposalModalState {
  return {
    isOpen: true,
    proposalId,
    detectedProblem: problem,
    targetObjective: objective,
    recommendation,
    plannedActions,
    spendLimit,
    maxTurnsLimit,
    takeoverScope,
    approvalOptions: createStandardCoPilotProposalApprovalOptions(),
    createdTimestamp: Date.now()
  };
}

/**
 * Processes user choice response from a proposal modal.
 */
export function processCoPilotProposalResponse(
  modalState: CoPilotProposalModalState,
  choice: CoPilotUserApprovalChoice,
  customSpendLimit?: number,
  customMaxTurns?: number
): CoPilotProposalResponse {
  return {
    proposalId: modalState.proposalId,
    userChoice: choice,
    customSpendLimit: customSpendLimit ?? modalState.spendLimit,
    customMaxTurns: customMaxTurns ?? modalState.maxTurnsLimit,
    timestamp: Date.now()
  };
}

export interface CoPilotRuntimeDisplayState {
  status: CoPilotTakeoverStatus | 'waiting_for_other_players' | 'paused' | 'idle' | 'manual';
  isAutonomousActive: boolean;
  isPlayerTurn: boolean;
  phaseLabel: string;
  phaseTitle: string;
  phaseDescription: string;
  detailText: string;
  badgeColor: string;
  statusBadge: string;
  statusBadgeColor: string;
  icon: string;
  canTakeControl: boolean;
  canResumeCoPilot: boolean;
  canResume: boolean;
  currentActionName?: string;
  currentActionLabel?: string;
  actionHistorySummary?: Array<{
    actionType: string;
    cashDelta: number;
    netWorthDelta: number;
    apDelta: number;
  }>;
}

export function getCoPilotRuntimeDisplayState(
  takeoverSession: CoPilotTakeoverSession | null | undefined,
  isPlayerTurn?: boolean,
  rivalActorName?: string,
  pendingApproval?: any
): CoPilotRuntimeDisplayState {
  const isTurn = Boolean(isPlayerTurn ?? true);
  const rival = rivalActorName || 'the rival';

  if (pendingApproval && (pendingApproval.status === 'pending' || pendingApproval.status === 'awaiting_approval')) {
    return {
      status: 'awaiting_approval',
      isAutonomousActive: true,
      isPlayerTurn: isTurn,
      phaseLabel: `Blocked on approval: ${pendingApproval.title || 'Strategic Directive'}`,
      phaseTitle: 'Blocked on approval',
      phaseDescription: `Waiting for review on: ${pendingApproval.title || 'Strategic Directive'}`,
      detailText: `Strategic decision requires player confirmation before execution.`,
      badgeColor: 'amber',
      statusBadge: 'APPROVAL REQUIRED',
      statusBadgeColor: 'bg-amber-600/30 text-amber-200 border-amber-500/40',
      icon: '⚠️',
      canTakeControl: true,
      canResumeCoPilot: false,
      canResume: false
    };
  }

  if (!takeoverSession || takeoverSession.status === 'disabled' || takeoverSession.status === 'terminated') {
    return {
      status: 'idle',
      isAutonomousActive: false,
      isPlayerTurn: isTurn,
      phaseLabel: 'Manual Control',
      phaseTitle: 'Manual Control',
      phaseDescription: 'You are playing manually.',
      detailText: 'You are playing manually.',
      badgeColor: 'slate',
      statusBadge: 'MANUAL',
      statusBadgeColor: 'bg-slate-700 text-slate-200',
      icon: '👤',
      canTakeControl: false,
      canResumeCoPilot: false,
      canResume: false
    };
  }

  if ((takeoverSession.status === 'paused' || takeoverSession.status === 'interrupted') && isCoPilotManuallyStopped(takeoverSession)) {
    return {
      status: 'paused',
      isAutonomousActive: false,
      isPlayerTurn: isTurn,
      phaseLabel: '👤 You are in control — Autonomous Co-Pilot is paused.',
      phaseTitle: '👤 You are in control',
      phaseDescription: 'Autonomous Co-Pilot is paused.',
      detailText: 'Manual player control active. Co-Pilot will not execute actions automatically.',
      badgeColor: 'slate',
      statusBadge: 'PAUSED',
      statusBadgeColor: 'bg-amber-600/30 text-amber-200 border-amber-500/40',
      icon: '👤',
        canTakeControl: false,
        canResumeCoPilot: isCoPilotManuallyStopped(takeoverSession),
        canResume: isCoPilotManuallyStopped(takeoverSession)
    };
  }

  if (!isTurn) {
    return {
      status: 'waiting_for_other_players',
      isAutonomousActive: true,
      isPlayerTurn: false,
      phaseLabel: `🤖 Co-Pilot paused — Waiting for ${rival} to finish… Co-Pilot will resume on your next turn.`,
      phaseTitle: '🤖 Co-Pilot paused',
      phaseDescription: `Waiting for ${rival} to finish… Co-Pilot will resume on your next turn.`,
      detailText: `Rival ${rival} is taking their turn.`,
      badgeColor: 'indigo',
      statusBadge: 'RIVAL TURN',
      statusBadgeColor: 'bg-indigo-600/30 text-indigo-200 border-indigo-500/40',
      icon: '⏳',
      canTakeControl: true,
      canResumeCoPilot: false,
      canResume: false
    };
  }

  // Non-manual paused (save/load or stale idle) and waiting: on the human turn this is ACTIVE, not Resume.
  if (takeoverSession.status === 'waiting_for_other_players' || takeoverSession.status === 'paused') {
    const idleReason = (takeoverSession as any)?.idleReason || (takeoverSession as any)?.lastInvalidationReason;
    return {
      status: 'active',
      isAutonomousActive: true,
      isPlayerTurn: true,
      phaseLabel: idleReason ? `🤖 Co-Pilot is playing your turn — ${idleReason}` : `🤖 Co-Pilot is playing your turn — Preparing action…`,
      phaseTitle: '🤖 Co-Pilot is playing your turn',
      phaseDescription: idleReason ? idleReason : `Preparing action…`,
      detailText: idleReason ? `Idleness reason: ${idleReason}` : `Evaluating board conditions and generating optimal candidate actions.`,
      badgeColor: 'sky',
      statusBadge: 'ACTIVE',
      statusBadgeColor: 'bg-sky-600/30 text-sky-200 border-sky-500/40',
      icon: '🤖',
      canTakeControl: true,
      canResumeCoPilot: false,
      canResume: false
    };
  }

  switch (takeoverSession.status) {
    case 'planning':
      return {
        status: 'planning',
        isAutonomousActive: true,
        isPlayerTurn: true,
        phaseLabel: '🤖 Co-Pilot is playing your turn — Planning your next move…',
        phaseTitle: '🤖 Co-Pilot is playing your turn',
        phaseDescription: 'Planning your next move…',
        detailText: 'Evaluating board conditions and generating optimal candidate actions.',
        badgeColor: 'amber',
        statusBadge: 'PLANNING',
        statusBadgeColor: 'bg-sky-600/30 text-sky-200 border-sky-500/40',
        icon: '🤖',
        canTakeControl: true,
        canResumeCoPilot: false,
        canResume: false
      };

    case 'executing':
    case 'active':
    case 'active_player_turn': {
      const actionName = takeoverSession.activePlan?.title || (takeoverSession.activePlan as any)?.actions?.[0]?.type || (takeoverSession.activePlan as any)?.multiTurnPlanSequence?.[0]?.actionType || 'Action';
      return {
        status: 'executing',
        isAutonomousActive: true,
        isPlayerTurn: true,
        phaseLabel: `🤖 Co-Pilot is playing your turn — Executing: ${actionName}`,
        phaseTitle: '🤖 Co-Pilot is playing your turn',
        phaseDescription: `Executing: ${actionName}`,
        detailText: 'Executing canonical action intent on player reducer.',
        badgeColor: 'sky',
        statusBadge: 'EXECUTING',
        statusBadgeColor: 'bg-amber-600/30 text-amber-200 border-amber-500/40',
        icon: '⚙️',
        currentActionName: actionName,
        currentActionLabel: actionName,
        canTakeControl: true,
        canResumeCoPilot: false,
        canResume: false
      };
    }

    case 'verifying':
      return {
        status: 'verifying',
        isAutonomousActive: true,
        isPlayerTurn: true,
        phaseLabel: '🤖 Co-Pilot is playing your turn — Verifying action result…',
        phaseTitle: '🤖 Co-Pilot is playing your turn',
        phaseDescription: 'Verifying action result…',
        detailText: 'Running postcondition verification on state hashes and balance deltas.',
        badgeColor: 'purple',
        statusBadge: 'VERIFYING',
        statusBadgeColor: 'bg-purple-600/30 text-purple-200 border-purple-500/40',
        icon: '🔍',
        canTakeControl: true,
        canResumeCoPilot: false,
        canResume: false
      };

    case 'replanning':
      return {
        status: 'replanning',
        isAutonomousActive: true,
        isPlayerTurn: true,
        phaseLabel: '🤖 Co-Pilot is playing your turn — Evaluating your next action…',
        phaseTitle: '🤖 Co-Pilot is playing your turn',
        phaseDescription: 'Evaluating your next action…',
        detailText: 'Re-reading live player state and checking remaining Action Points.',
        badgeColor: 'blue',
        statusBadge: 'REPLANNING',
        statusBadgeColor: 'bg-blue-600/30 text-blue-200 border-blue-500/40',
        icon: '🔄',
        canTakeControl: true,
        canResumeCoPilot: false,
        canResume: false
      };

    case 'ending_player_turn':
    case 'completing': {
      // CPFIX1: Surface top invalidation reason in banner status/detail fields to make idleness observable
      const idleReason = (takeoverSession as any)?.idleReason || (takeoverSession as any)?.lastInvalidationReason;
      const desc = idleReason ? `Co-Pilot idle: ${idleReason}` : 'Ending your turn…';
      const detail = idleReason ? `Co-Pilot idle: ${idleReason}` : 'All useful actions completed or AP exhausted. Handing off to rival AI.';
      return {
        status: 'ending_player_turn',
        isAutonomousActive: true,
        isPlayerTurn: true,
        phaseLabel: `🤖 Co-Pilot is playing your turn — ${desc}`,
        phaseTitle: '🤖 Co-Pilot is playing your turn',
        phaseDescription: desc,
        detailText: detail,
        badgeColor: 'rose',
        statusBadge: 'ENDING TURN',
        statusBadgeColor: 'bg-rose-600/30 text-rose-200 border-rose-500/40',
        icon: '🏁',
        canTakeControl: true,
        canResumeCoPilot: false,
        canResume: false
      };
    }

    case 'resuming':
      return {
        status: 'resuming',
        isAutonomousActive: true,
        isPlayerTurn: true,
        phaseLabel: '🤖 Co-Pilot is resuming your turn…',
        phaseTitle: '🤖 Co-Pilot is resuming your turn…',
        phaseDescription: 'Re-evaluating live state snapshot…',
        detailText: 'Re-evaluating live state snapshot…',
        badgeColor: 'teal',
        statusBadge: 'RESUMING',
        statusBadgeColor: 'bg-teal-600/30 text-teal-200 border-teal-500/40',
        icon: '⚡',
        canTakeControl: true,
        canResumeCoPilot: false,
        canResume: false
      };

    case 'awaiting_approval':
      return {
        status: 'awaiting_approval',
        isAutonomousActive: true,
        isPlayerTurn: true,
        phaseLabel: '🤖 Co-Pilot needs your approval — Review the proposed action.',
        phaseTitle: '🤖 Co-Pilot needs your approval',
        phaseDescription: 'Review the proposed action.',
        detailText: 'Proposed action exceeds authority threshold or requires explicit consent.',
        badgeColor: 'yellow',
        statusBadge: 'AWAITING APPROVAL',
        statusBadgeColor: 'bg-yellow-600/30 text-yellow-200 border-yellow-500/40',
        icon: '✋',
        canTakeControl: true,
        canResumeCoPilot: false,
        canResume: false
      };

    case 'completed':
      return {
        status: 'completed',
        isAutonomousActive: false,
        isPlayerTurn: isTurn,
        phaseLabel: '✅ Co-Pilot takeover completed.',
        phaseTitle: '✅ Co-Pilot takeover completed.',
        phaseDescription: 'Target objective or maximum turns reached successfully.',
        detailText: 'Target objective or maximum turns reached successfully.',
        badgeColor: 'emerald',
        statusBadge: 'COMPLETED',
        statusBadgeColor: 'bg-emerald-600/30 text-emerald-200 border-emerald-500/40',
        icon: '✅',
        canTakeControl: false,
        canResumeCoPilot: false,
        canResume: false
      };

    case 'failed':
      return {
        status: 'failed',
        isAutonomousActive: false,
        isPlayerTurn: isTurn,
        phaseLabel: `⚠️ Co-Pilot takeover stopped — ${takeoverSession.lastActionError || 'Action failed'}`,
        phaseTitle: '⚠️ Co-Pilot takeover stopped',
        phaseDescription: takeoverSession.lastActionError || 'Action failed',
        detailText: 'Session terminated safely to protect game invariants.',
        badgeColor: 'rose',
        statusBadge: 'FAILED',
        statusBadgeColor: 'bg-rose-600/30 text-rose-200 border-rose-500/40',
        icon: '⚠️',
        canTakeControl: false,
        canResumeCoPilot: isCoPilotManuallyStopped(takeoverSession),
        canResume: isCoPilotManuallyStopped(takeoverSession)
      };

    default:
      return {
        status: takeoverSession.status,
        isAutonomousActive: true,
        isPlayerTurn: isTurn,
        phaseLabel: `🤖 Co-Pilot Active — ${takeoverSession.status}`,
        phaseTitle: '🤖 Co-Pilot Active',
        phaseDescription: 'Operating autonomously.',
        detailText: 'Operating autonomously.',
        badgeColor: 'slate',
        statusBadge: String(takeoverSession.status).toUpperCase(),
        statusBadgeColor: 'bg-slate-600 text-white',
        icon: '🤖',
        canTakeControl: true,
        canResumeCoPilot: false,
        canResume: false
      };
  }
}

export function formatCoPilotActionNotification(
  actionType: string,
  parameters: any = {},
  verifiedDeltas?: any,
  actorBefore?: any,
  actorAfter?: any
): { message: string; type: 'success' | 'info' | 'warning' | 'error' } {
  // V11.1: every amount is the measured change in the player's cash; when it is not known the message gives no amount (it used to invent one).
  const change = typeof verifiedDeltas?.cashDelta === 'number' && Number.isFinite(verifiedDeltas.cashDelta) ? Math.round(verifiedDeltas.cashDelta) : null;
  const dollars = (n: number) => `$${Math.abs(n).toLocaleString('en-AU')}`;
  const paid = change !== null && change < 0 ? ` for ${dollars(change)}` : '';
  const got = change !== null && change > 0 ? ` for ${dollars(change)}` : '';
  switch (actionType) {
    case 'travel':
    case 'move':
    case 'movement': {
      const origin = parameters?.origin || parameters?.from || actorBefore?.currentRegion || actorBefore?.location;
      const dest = actorAfter?.currentRegion || parameters?.destinationRegion || parameters?.targetRegion || parameters?.region;
      return {
        message: `🤖 Co-Pilot: You travelled${origin ? ` from ${origin}` : ''}${dest ? ` to ${dest}` : ''}${paid}.`,
        type: 'success'
      };
    }
    case 'sell':
    case 'sellResource':
    case 'sell_market': {
      const resource = parameters?.resource || parameters?.item || 'goods';
      const count = (actor: any): number | null => Array.isArray(actor?.inventory) ? actor.inventory.filter((x: unknown) => x === resource).length : null;
      const before = count(actorBefore), after = count(actorAfter);
      const units = before !== null && after !== null && before > after ? `${before - after} ` : '';
      return {
        message: `🤖 Co-Pilot: You sold ${units}${resource}${got}.`,
        type: 'success'
      };
    }
    case 'buy_equipment':
    case 'equipment':
    case 'buy_equipment_for_actor': {
      const itemName = parameters?.itemName || parameters?.name || parameters?.itemId || parameters?.item || 'equipment';
      return {
        message: `🤖 Co-Pilot: You purchased ${itemName}${paid}.`,
        type: 'success'
      };
    }
    case 'challenge': {
      // V11.1: a lost challenge is reported as lost (every result used to read "succeeded and earned").
      const name = parameters?.challengeName || 'the challenge';
      if (change === null || change === 0) return { message: `🤖 Co-Pilot: You took ${name}.`, type: 'info' };
      return change > 0
        ? { message: `🤖 Co-Pilot: You won ${name}: +${dollars(change)}.`, type: 'success' }
        : { message: `🤖 Co-Pilot: You lost ${name}: -${dollars(change)}.`, type: 'warning' };
    }
    case 'take_loan':
    case 'take_advanced_loan':
    case 'emergency_loan':
    case 'draw_credit_line': {
      return {
        message: change !== null && change > 0 ? `🤖 Co-Pilot: You borrowed ${dollars(change)}.` : '🤖 Co-Pilot: You took a loan.',
        type: 'success'
      };
    }
    case 'repay_loan':
    case 'repay_emergency_loan':
    case 'repay_advanced_loan':
    case 'repay_debt': {
      return {
        message: change !== null && change < 0 ? `🤖 Co-Pilot: You repaid ${dollars(change)} of your loan.` : '🤖 Co-Pilot: You repaid a loan.',
        type: 'success'
      };
    }
    case 'work':
      return { message: `🤖 Co-Pilot: You worked for wages${change ? `: ${change > 0 ? '+' : '-'}${dollars(change)}` : ''}.`, type: 'success' };
    case 'end_turn':
      return {
        message: '🤖 Co-Pilot ended your turn.',
        type: 'info'
      };
    default: {
      const formattedName = actionType.replace(/_/g, ' ');
      return {
        message: `🤖 Co-Pilot: You did: ${formattedName}${change ? ` (${change > 0 ? '+' : '-'}${dollars(change)})` : ''}.`,
        type: 'info'
      };
    }
  }
}

/**
 * Props for the CoPilotModal component.
 */
export interface CoPilotModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameState: GameState;
  player?: any;
  coPilotSettings: CoPilotSettings;
  onUpdateSettings: (settings: Partial<CoPilotSettings>) => void;
  takeoverSession?: CoPilotTakeoverSession | null;
  onInterruptTakeover?: () => void;
  /** V11.1: the Play card's own moves, and its own way of doing one. */
  moves?: V111AdviceMove[];
  onDoMove?: (id: string) => void;
  isPlayerTurn?: boolean;
  /** V11.5: the button that starts it or lets it go on, while that is possible. */
  go?: React.ReactNode;
  /** V10.1 (SECTION 20BG): the match's actions per day, and whether the match plays by V10.1 rules, so the cap slider can say how the two numbers relate. */
  matchActionsPerDay?: number;
  matchIsV101?: boolean;
  /** V10.1 (SECTION 20BG): false when the match has no daily action limit (then the cap is the only limit). */
  matchActionLimitsEnabled?: boolean;
}

/**
 * CoPilotModal provides an interactive strategic advisory, diagnostic dashboard,
 * and governance controls for the player.
 */
export const CoPilotModal: React.FC<CoPilotModalProps> = ({
  isOpen,
  onClose,
  gameState,
  player,
  coPilotSettings,
  onUpdateSettings,
  takeoverSession,
  onInterruptTakeover,
  moves = [],
  onDoMove,
  isPlayerTurn = true,
  go = null,
  matchActionsPerDay,
  matchIsV101 = false,
  matchActionLimitsEnabled = true
}) => {
  const [activeTab, setActiveTab] = React.useState<'overview' | 'governance' | 'takeover'>('overview');
  const [customSpendLimit, setCustomSpendLimit] = React.useState<number>(coPilotSettings?.spendingCaps?.maximumSpendPerTurn || 1000);
  const [customMaxActions, setCustomMaxActions] = React.useState<number>(coPilotSettings?.maxActionsPerTurn || 3);
  // V10.1 (SECTION 20BG): how the cap and the match's actions per day fit together (read each render: the flag lives in this browser's storage, and a blocked store reads as "not moved").
  const v101CapInput: V101CoPilotCapInput = { copilotCap: customMaxActions, capTouched: v101CoPilotCapTouched(v99BrowserStorage()), actionsPerDay: matchActionsPerDay, overridesGranted: player?.overrideActionsGranted, actionLimitsEnabled: matchActionLimitsEnabled, v101: matchIsV101 };

  if (!isOpen) return null;

  const humanCondition = typeof evaluateHumanStrategicCondition === 'function'
    ? evaluateHumanStrategicCondition(gameState, 'player')
    : null;
  const problems = (typeof detectCoPilotProblems === 'function' && humanCondition)
    ? detectCoPilotProblems(gameState, humanCondition)
    : [];
  const primaryProblem = problems.length > 0 ? problems[0] : null;

  const authorityMode = coPilotSettings?.authorityMode || 'off';
  const isTakeoverActive = takeoverSession && takeoverSession.status === 'active';
  const overallGrade = humanCondition?.overallStatusGrade || 'STABLE';

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      style={{ zIndex: typeof globalUISurfaceManager !== 'undefined' ? globalUISurfaceManager.getZIndex("ai_command_center_modal") : 9999 }}
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-sky-500/50 rounded-2xl max-w-4xl w-full max-h-[calc(100dvh-2rem)] flex flex-col p-6 shadow-2xl text-gray-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center pb-4 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🤖</span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white">Co-Pilot</h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-500/20 text-sky-300 border border-sky-500/40 uppercase">
                  {authorityMode.replace(/_/g, ' ')}
                </span>
                <span className={`px-2 py-0.5 rounded text-xs font-extrabold border ${
                  overallGrade === 'EXCELLENT' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
                  overallGrade === 'GOOD' ? 'bg-blue-500/20 text-blue-300 border-blue-500/40' :
                  overallGrade === 'WARNING' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                  'bg-rose-500/20 text-rose-300 border-rose-500/40'
                }`}>
                  Condition: {overallGrade}
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">How you stand, the moves it recommends, and what it may do for you.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white text-sm font-bold transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 pt-3 pb-2 border-b border-gray-800 text-xs font-semibold">
          {[
            { id: 'overview', label: '📊 Overview & Condition' },
            { id: 'governance', label: '⚙️ Mode & Limits' },
            ...(isTakeoverActive ? [{ id: 'takeover', label: '⚡ Active Takeover' }] : [])
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === tab.id
                  ? 'bg-sky-600 text-white shadow'
                  : 'bg-gray-800/80 text-gray-400 hover:text-gray-200 hover:bg-gray-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 text-sm">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              {/* Situation Assessment */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3.5">
                  <div className="text-xs text-gray-400 uppercase font-semibold">Cash & Liquidity</div>
                  <div className="text-xl font-bold text-emerald-400 mt-1">${(player?.money ?? 0).toLocaleString('en-AU')}</div>
                  <div className="text-[11px] text-gray-400 mt-0.5">Turn: {gameState?.turnCounter || 1} | Day: {gameState?.day || 1}</div>
                </div>
                <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3.5">
                  <div className="text-xs text-gray-400 uppercase font-semibold">Primary Risk Factor</div>
                  <div className="text-sm font-semibold text-rose-300 mt-1 truncate">
                    {primaryProblem ? (primaryProblem.impactedCategory || primaryProblem.type).replace(/_/g, ' ') : 'None (Stable)'}
                  </div>
                  <div className="text-[11px] text-gray-400 mt-0.5">
                    {primaryProblem ? `Severity: ${primaryProblem.severity}` : 'No critical alerts'}
                  </div>
                </div>
                <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3.5">
                  <div className="text-xs text-gray-400 uppercase font-semibold">Co-Pilot Authority</div>
                  <div className="text-sm font-semibold text-sky-300 mt-1 capitalize">{authorityMode.replace(/_/g, ' ')}</div>
                  <div className="text-[11px] text-gray-400 mt-0.5">Spend Cap: ${coPilotSettings?.spendingCaps?.maximumSpendPerTurn || 1000}/turn</div>
                </div>
              </div>

              {/* Detected Problems */}
              <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4 space-y-2">
                <h3 className="font-bold text-sm text-gray-200 flex items-center gap-2">
                  <span>⚠️</span> Detected Strategic Hazards ({problems.length})
                </h3>
                {problems.length === 0 ? (
                  <p className="text-xs text-gray-400">All key metrics are nominal. No active operational hazards detected.</p>
                ) : (
                  <div className="space-y-2">
                    {problems.map((p: any, idx: number) => (
                      <div key={p.id || idx} className="p-2.5 bg-rose-950/30 border border-rose-900/50 rounded-lg flex items-center justify-between text-xs">
                        <div>
                          <span className="font-semibold text-rose-200 capitalize">{(p.impactedCategory || p.type).replace(/_/g, ' ')}</span>
                          <p className="text-gray-300 mt-0.5">{p.description}</p>
                        </div>
                        <span className="px-2 py-0.5 bg-rose-900 text-rose-200 font-bold rounded uppercase text-[10px]">
                          {p.severity}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Top Recommended Move */}
              {onDoMove && moves.slice(0, 1).map(m => <V111AdviceMoveRow key={m.id} move={m} lead canAct={isPlayerTurn} onDo={onDoMove} />)}
              {!moves.length && <p className="text-xs text-gray-400">There is no legal move to recommend right now.</p>}
            </div>
          )}

          {activeTab === 'governance' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-sm text-gray-200 mb-2">Authority Mode</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  {[
                    { mode: 'off', label: 'Off', desc: 'Co-Pilot is completely disabled' },
                    { mode: 'recommendations', label: 'Recommendations', desc: 'Provides advice only, never takes direct actions' },
                    { mode: 'ask_before_acting', label: 'Ask Before Acting', desc: 'Requests approval before executing multi-turn plans' },
                    { mode: 'automatic_rescue', label: 'Automatic Rescue', desc: 'Intervenes automatically only during critical emergencies' },
                    { mode: 'full_co_pilot', label: 'Full Co-Pilot', desc: 'Autonomous continuous co-pilot collaboration' }
                  ].map((item) => (
                    <button
                      key={item.mode}
                      type="button"
                      onClick={() => onUpdateSettings({ authorityMode: item.mode as CoPilotAuthorityMode, coPilotEnabled: item.mode !== 'off' })}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        authorityMode === item.mode
                          ? 'bg-sky-950/60 border-sky-500 text-white ring-1 ring-sky-500'
                          : 'bg-slate-800/60 border-slate-700 text-gray-300 hover:border-gray-500'
                      }`}
                    >
                      <div className="font-bold capitalize">{item.label}</div>
                      <div className="text-[11px] text-gray-400 mt-0.5">{item.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-gray-200">Waiting-for-other-players overlay</div>
                  <div className="text-[11px] text-gray-400 mt-0.5">Full-screen “Co-Pilot is waiting…” shell while rivals take their turn. Off by default — the HUD stays visible.</div>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ showWaitingForOtherPlayersShell: !coPilotSettings?.showWaitingForOtherPlayersShell })}
                  className={`px-3 py-1.5 rounded text-xs font-semibold ${coPilotSettings?.showWaitingForOtherPlayersShell ? 'bg-sky-600 text-white' : 'bg-slate-700 text-gray-300'}`}
                >
                  {coPilotSettings?.showWaitingForOtherPlayersShell ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 space-y-2">
                  <label className="text-xs font-bold text-gray-200 block">
                    Spend Limit Per Turn (${customSpendLimit.toLocaleString('en-AU')})
                  </label>
                  <input
                    type="range"
                    min="100"
                    max="10000"
                    step="100"
                    value={customSpendLimit}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setCustomSpendLimit(val);
                      onUpdateSettings({
                        spendingCaps: {
                          ...(coPilotSettings?.spendingCaps || {
                            maximumSpendPerAction: val,
                            maximumSpendPerTurn: val,
                            maximumDebtIncrease: 5000,
                            minimumCashReserve: 500
                          }),
                          maximumSpendPerTurn: val
                        }
                      });
                    }}
                    className="w-full"
                  />
                  <span className="text-[11px] text-gray-400">Maximum cash Co-Pilot can spend in a single turn</span>
                </div>

                <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 space-y-2">
                  <label className="text-xs font-bold text-gray-200 block">
                    Max Actions Per Turn ({v101CoPilotShownCap(v101CapInput)})
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="1"
                    value={v101CoPilotShownCap(v101CapInput)}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setCustomMaxActions(val);
                      v101CoPilotCapMarkTouched(v99BrowserStorage(), true); // V10.1 (SECTION 20BG): moving the slider is a deliberate choice, so the cap is honoured
                      onUpdateSettings({ maxActionsPerTurn: val });
                    }}
                    className="w-full"
                  />
                  <span className="text-[11px] text-gray-400">Max actions Co-Pilot can execute in a single turn</span>
                  <span className="text-[11px] text-sky-300 block" data-testid="v101-copilot-cap-note">{v101CoPilotCapNote(v101CapInput)}{/* V10.1 (SECTION 20BG): the cap and the match's actions per day, said in one line */}</span>
                  {matchIsV101 && v101CapInput.capTouched && (
                    <button type="button" className="text-[11px] underline text-sky-300" onClick={() => { v101CoPilotCapMarkTouched(v99BrowserStorage(), false); setCustomMaxActions(V101_COPILOT_CAP_DEFAULT); onUpdateSettings({ maxActionsPerTurn: V101_COPILOT_CAP_DEFAULT }); }}>Use all of my actions per day</button>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'takeover' && isTakeoverActive && (
            <div className="bg-slate-800/80 border border-sky-500/60 rounded-xl p-4 space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-gray-700">
                <h3 className="font-bold text-sm text-sky-300">Active Takeover Session</h3>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-xs">
                  {takeoverSession.id || (takeoverSession as any).sessionToken || 'active'}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                <div className="p-2 bg-slate-900/60 rounded-lg">
                  <span className="text-gray-400 block">Scope:</span>
                  <span className="font-bold text-white capitalize">{takeoverSession.scope.replace(/_/g, ' ')}</span>
                </div>
                <div className="p-2 bg-slate-900/60 rounded-lg">
                  <span className="text-gray-400 block">Turns Active:</span>
                  <span className="font-bold text-white">{takeoverSession.currentTurnCount || 0} / {takeoverSession.maxTurnsAllowed || 3}</span>
                </div>
                <div className="p-2 bg-slate-900/60 rounded-lg">
                  <span className="text-gray-400 block">Spent This Turn:</span>
                  <span className="font-bold text-emerald-400">${(takeoverSession.spentThisPlayerTurn || 0).toLocaleString('en-AU')}</span>
                </div>
                <div className="p-2 bg-slate-900/60 rounded-lg">
                  <span className="text-gray-400 block">Total Spent:</span>
                  <span className="font-bold text-amber-400">${(takeoverSession.totalSpent || 0).toLocaleString('en-AU')}</span>
                </div>
              </div>

              {takeoverSession.activeObjective && (
                <div className="p-2.5 bg-sky-950/40 border border-sky-800/50 rounded-lg text-xs">
                  <span className="font-bold text-sky-200">Target Objective: </span>
                  <span className="text-gray-300">{takeoverSession.activeObjective.description}</span>
                </div>
              )}

              {onInterruptTakeover && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      onInterruptTakeover();
                      onClose();
                    }}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold transition-colors shadow"
                  >
                    🛑 Take Back Manual Control
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-gray-700 flex items-center justify-end gap-2">
          {go}
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-xs font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Props for the CoPilotRecommendationsModal component.
 */
export interface CoPilotRecommendationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** V11.1: the Play card's own moves, and its own way of doing one. */
  moves: V111AdviceMove[];
  onDoMove: (id: string) => void;
  isPlayerTurn: boolean;
}

/**
 * CoPilotRecommendationsModal lists the moves the Play card ranks, each with the card's own button.
 */
export const CoPilotRecommendationsModal: React.FC<CoPilotRecommendationsModalProps> = ({
  isOpen,
  onClose,
  moves,
  onDoMove,
  isPlayerTurn
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      style={{ zIndex: typeof globalUISurfaceManager !== 'undefined' ? globalUISurfaceManager.getZIndex("ai_command_center_modal") : 9999 }}
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-indigo-500/50 rounded-2xl max-w-4xl w-full max-h-[calc(100dvh-2rem)] flex flex-col p-6 shadow-2xl text-gray-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center pb-4 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <span className="text-3xl">📋</span>
            <div>
              <h2 className="text-xl font-bold text-white">Co-Pilot recommendations</h2>
              <p className="text-xs text-gray-400 mt-0.5">The moves on your Play card, best first. Each button does exactly what its card says.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white text-sm font-bold transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Recommendations List */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {moves.length === 0
            ? <div className="p-8 text-center bg-slate-800/40 rounded-xl border border-slate-700 text-sm text-gray-300">There is no legal move to recommend right now.</div>
            : moves.map((m, i) => <V111AdviceMoveRow key={m.id} move={m} lead={i === 0} canAct={isPlayerTurn} onDo={onDoMove} />)}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-gray-700 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-xs font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Props for the CoPilotProposalModal component.
 */
export interface CoPilotProposalModalProps {
  isOpen: boolean;
  onClose: () => void;
  proposalState: CoPilotProposalModalState | null;
  onApprove: (choice: CoPilotUserApprovalChoice, customSpendLimit?: number, customMaxTurns?: number) => void;
}

/**
 * CoPilotProposalModal renders the interactive Ask-Before-Acting takeover approval dialog.
 */
export const CoPilotProposalModal: React.FC<CoPilotProposalModalProps> = ({
  isOpen,
  onClose,
  proposalState,
  onApprove
}) => {
  const [spendLimit, setSpendLimit] = React.useState<number>(proposalState?.spendLimit || 1000);
  const [maxTurns, setMaxTurns] = React.useState<number>(proposalState?.maxTurnsLimit || 3);

  if (!isOpen || !proposalState) return null;

  return (
    <div
      className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      style={{ zIndex: typeof globalUISurfaceManager !== 'undefined' ? globalUISurfaceManager.getZIndex("ai_command_center_modal") : 9999 }}
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border-2 border-amber-500/70 rounded-2xl max-w-2xl w-full p-6 shadow-2xl text-gray-100 overflow-hidden space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-start pb-3 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <span className="text-3xl">⚠️</span>
            <div>
              <h2 className="text-xl font-bold text-white">Co-Pilot Takeover Proposal</h2>
              <p className="text-xs text-amber-300 mt-0.5">Approval requested to execute multi-turn recovery plan.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white text-sm font-bold transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Problem Card */}
        <div className="p-3.5 bg-rose-950/40 border border-rose-800/60 rounded-xl space-y-1 text-xs">
          <div className="flex justify-between font-bold text-rose-300 uppercase">
            <span>🚨 Detected Hazard: {(proposalState.detectedProblem?.impactedCategory || proposalState.detectedProblem?.type || '').replace(/_/g, ' ')}</span>
            <span className="px-2 py-0.5 bg-rose-900 text-rose-200 rounded">{proposalState.detectedProblem?.severity}</span>
          </div>
          <p className="text-gray-200">{proposalState.detectedProblem?.description}</p>
        </div>

        {/* Target Objective */}
        <div className="p-3.5 bg-sky-950/40 border border-sky-800/60 rounded-xl space-y-1 text-xs">
          <div className="font-bold text-sky-300 uppercase">🎯 Target Objective</div>
          <p className="text-gray-200">{proposalState.targetObjective?.description}</p>
        </div>

        {/* Planned Action Sequence */}
        {proposalState.plannedActions && proposalState.plannedActions.length > 0 && (
          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700 text-xs space-y-2">
            <span className="font-bold text-gray-300 block">Proposed Action Sequence:</span>
            {proposalState.plannedActions.map((act, i) => (
              <div key={i} className="flex justify-between items-center py-1 border-b border-gray-700/50 last:border-0">
                <span className="text-gray-200">{i + 1}. {act.actionType}</span>
                {act.costEstimate ? <span className="text-amber-400 font-semibold">${act.costEstimate}</span> : null}
              </div>
            ))}
          </div>
        )}

        {/* Limit Customization */}
        <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
          <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700 space-y-1">
            <label className="font-semibold text-gray-300 block">Spend Limit ($)</label>
            <input
              type="number"
              min="100"
              max="20000"
              step="100"
              value={spendLimit}
              onChange={(e) => setSpendLimit(Number(e.target.value))}
              className="w-full px-2.5 py-1.5 bg-slate-900 border border-gray-700 rounded text-white font-mono text-xs"
            />
          </div>
          <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700 space-y-1">
            <label className="font-semibold text-gray-300 block">Max Turns Limit</label>
            <input
              type="number"
              min="1"
              max="10"
              value={maxTurns}
              onChange={(e) => setMaxTurns(Number(e.target.value))}
              className="w-full px-2.5 py-1.5 bg-slate-900 border border-gray-700 rounded text-white font-mono text-xs"
            />
          </div>
        </div>

        {/* Approval Options */}
        <div className="space-y-2 pt-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => onApprove('approve_full', spendLimit, maxTurns)}
              className="p-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow text-left transition-all"
            >
              <div>✅ Approve Full Takeover</div>
              <div className="text-[11px] font-normal opacity-90">Grant control until objective is complete</div>
            </button>

            <button
              type="button"
              onClick={() => onApprove('approve_single_turn', spendLimit, 1)}
              className="p-3 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl shadow text-left transition-all"
            >
              <div>⏱️ Approve Single Turn</div>
              <div className="text-[11px] font-normal opacity-90">Grant control for 1 turn only</div>
            </button>

            <button
              type="button"
              onClick={() => onApprove('approve_single_action', spendLimit, 1)}
              className="p-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow text-left transition-all"
            >
              <div>⚡ Approve Single Action</div>
              <div className="text-[11px] font-normal opacity-90">Execute 1 action and return control</div>
            </button>

            <button
              type="button"
              onClick={() => onApprove('reject_proposal')}
              className="p-3 bg-rose-700 hover:bg-rose-600 text-white font-bold rounded-xl shadow text-left transition-all"
            >
              <div>❌ Reject Proposal</div>
              <div className="text-[11px] font-normal opacity-90">Decline takeover and retain manual control</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


/**
 * Detailed result structure for 10-Point Action Validation Pass.
 */
export interface Takeover10PointValidationResult {
  isValid: boolean;
  valid?: boolean;
  reason?: string;
  validationResult: {
    passedChecksCount: number;
    totalChecksCount: number;
    failedCheckIndex?: number;
    failedCheckName?: string;
    details?: Record<string, any>;
  };
  rejectionReason?: string;
}

/**
 * Parameters for generating a deterministic Co-Pilot notification deduplication key.
 */
export interface CoPilotNotificationKeyParams {
  matchId: string;
  day: number;
  turn: number;
  actorId: string;
  category: CoPilotNotificationCategory;
  trigger: string;
}

/**
 * Generates a deterministic deduplication key formatted as match-day-turn-actor-category-trigger.
 */
export function generateCoPilotNotificationDeduplicationKey(params: CoPilotNotificationKeyParams): string {
  const match = (params.matchId || 'unknown_match').trim();
  const day = typeof params.day === 'number' ? params.day : 0;
  const turn = typeof params.turn === 'number' ? params.turn : 0;
  const actor = (params.actorId || 'player').trim();
  const cat = params.category;
  const trigger = (params.trigger || 'default_trigger').trim().toLowerCase().replace(/\s+/g, '_');
  return `${match}-day_${day}-turn_${turn}-actor_${actor}-${cat}-${trigger}`;
}

/**
 * 16-Category to 4-Severity mapping matrix for Co-Pilot notifications.
 */
export const COPILOT_NOTIFICATION_CATEGORY_SEVERITY_MAP: Record<CoPilotNotificationCategory, CoPilotSeverity> = {
  system_status: 'info',
  loan_opportunity: 'info',
  travel_recommendation: 'info',
  asset_opportunity: 'info',
  infrastructure_suggestion: 'info',
  team_proposal: 'info',
  performance_insight: 'info',
  strategy_recommendation: 'info',
  spending_cap_exceeded: 'warning',
  cash_reserve_warning: 'warning',
  debt_limit_warning: 'warning',
  contract_alert: 'warning',
  action_permission_denied: 'warning',
  expedition_risk: 'critical',
  rival_threat: 'critical',
  emergency_rescue_triggered: 'emergency',
};

export function getCoPilotSeverityForCategory(category: CoPilotNotificationCategory): CoPilotSeverity {
  return COPILOT_NOTIFICATION_CATEGORY_SEVERITY_MAP[category] || 'info';
}

export interface SettingsHubFieldMeta {
  key: string;
  tab: SettingsHubTabId;
  label: string;
  description: string;
  warning?: string;
  tags: SettingsHubTag[];
  advancedOnly?: boolean;
  chips?: SettingsHubChip[];
}

// Hand-authored metadata only for headline/required-copy fields (requirements 3 & 9).
// Everything else is covered by SETTINGS_HUB_SECTION_INDEX search coverage + auto chips.

export function getAutoChipsForField(key: string, meta?: SettingsHubFieldMeta): SettingsHubChip[] {
  const chips: SettingsHubChip[] = [...(meta?.chips || [])];
  const def = (DEFAULT_GAME_SETTINGS as Record<string, unknown>)[key];
  if (typeof def === 'boolean') {
    chips.push(def ? 'On by default' : 'Off by default');
  }
  if (meta?.advancedOnly) chips.push('Advanced');
  return Array.from(new Set(chips));
}

interface SettingsHubSectionMeta {
  id: string;
  tab: SettingsHubTabId;
  title: string;
  tags: SettingsHubTag[];
  fieldKeys: (keyof GameSettingsState)[];
  keywords?: string;
  chips?: string[];
}

// One entry per SettingsSection used below — gives every settings field search
// coverage via its section's title/tags without needing per-field metadata.

export function resolveSettingsAlias(sectionId: string): string {
  const aliasMap: Record<string, string> = {
    'autoMode': 'autoMode.main',
    'autoModeSettings': 'autoMode.main',
    'Auto Mode': 'autoMode.main',
    'competition.regionalRules': 'competition.regionControl',
    'ai.governanceLearning': 'ai.settings',
    'aiTeams.governance': 'ai.settings',
    'aiStrategyLab.sliders': 'aiTeams.strategySliders',
    'economy.negotiationOptions': 'competition.negotiations',
    'automation_global': 'aiTeams.coPilot',
    'copilot_global': 'aiTeams.coPilot',
    'guardian_global': 'aiTeams.coPilot',
    'ai_rival': 'aiTeams.difficulty',
    'team_ai': 'aiTeams.teamMode',
    'economy_main': 'gameplay.economy',
    'contracts_main': 'gameplay.turnStructure',
    'scenario_main': 'gameplay.experiencePresets',
    'aiTeams.difficulty': 'ai.settings',
    'aiTeams.teamMode': 'teamModeAi.teamBrain',
    'gameplay.economy': 'economy.winCondition',
    'gameplay.turnStructure': 'gameplay.actionLimits',
    'gameplay.experiencePresets': 'gameplay.scenarioMode',
  };
  return aliasMap[sectionId] || sectionId;
}

export const SETTINGS_HUB_SECTION_INDEX: SettingsHubSectionMeta[] = [
  { id: 'interface.categoryNavigation', tab: 'interfaceAcc', title: '📂 Category Navigation & Section Collapse', tags: ['UX', 'Interface'], fieldKeys: ['allowSettingsCategoryCollapse', 'startSettingsCategoryCollapsed', 'settingsCategoryNavigationMode', 'rememberCategoryNavigationState', 'rememberCategoryNavigationMode', 'autoCollapseCategoriesOnNarrow'], keywords: 'category navigation collapse expand dropdown compact full mode remember state narrow viewport' },
  { id: 'home.dashboard', tab: 'home', title: 'Settings Dashboard', tags: ['UX'], fieldKeys: [], keywords: 'home dashboard settings overview welcome quick setup' },
  { id: 'interface.startScreen', tab: 'interfaceAcc', title: '🛡️ Start-Screen Protection', tags: ['UX'], fieldKeys: ['startScreenConflictProtection', 'showFloatingControlsOnStartScreen', 'startScreenFloatingLayout', 'restoreEligibleFloatingControlsAfterMatchStarts', 'hideGameplaySidePanelsOnStartScreen'], keywords: 'start screen protection floating controls safe area layout conflict' },
  { id: 'interface.floatingUi', tab: 'interfaceAcc', title: '🎯 Floating UI Conflict Control & Priority Matrix', tags: ['UX', 'Floating UI'], fieldKeys: ['conflictControlSettings', 'conflictControlEnabled', 'conflictAllowRelocation', 'conflictReturnToPreferred', 'conflictShowExplanations', 'floatingUiPriorityMatrix'], keywords: 'floating ui conflict control priority matrix spatial collision relocation return to preferred' },
  { id: 'interface.findAnything', tab: 'interfaceAcc', title: '🔎 Find Anything', tags: ['UX'], chips: ['On by default'], fieldKeys: ['findAnythingEnabled'], keywords: 'find anything search everything command palette ctrl k cmd k go to open jump look up where is' }, // V11.0 (SECTION 20BL, Q7): filed under its goal, no version in the title // V11.0 (SECTION 20BU): on by default (UX-6)
  { id: 'interface.settingsLayers', tab: 'interfaceAcc', title: '🗂️ Settings Layout', tags: ['UX'], chips: ['On by default'], fieldKeys: ['settingsLayersEnabled'], keywords: 'settings layout essentials goal groups simple tabs classic layered organise organize declutter' }, // V11.0 (SECTION 20BN): filed under its goal, no version in the title // V11.0 (SECTION 20BU): on by default (UX-6)
  { id: 'interface.whatsInTheGame', tab: 'interfaceAcc', title: "🧩 What's in the game", tags: ['UX'], chips: ['On by default'], fieldKeys: ['whatsInTheGameEnabled'], keywords: 'what s in the game whats features feature list optional features every feature catalogue catalog overview cards switches discover' }, // V11.0 (SECTION 20BP): filed under its goal, no version in the title // V11.0 (SECTION 20BU): on by default (UX-6)
  { id: 'interface.dockedPanel', tab: 'interfaceAcc', title: '📑 Side panel', tags: ['UX'], chips: ['On by default'], fieldKeys: ['dockedPanelEnabled'], keywords: 'side panel docked panel dock sidebar tabs beside the map market sell buy challenges travel workshop investments windows' }, // V11.0 (SECTION 20BR): filed under its goal, no version in the title // V11.0 (SECTION 20BU): on by default (UX-6)
  { id: 'interface.classicLayout', tab: 'interfaceAcc', title: '🕰️ Classic layout', tags: ['UX'], chips: ['Off by default'], fieldKeys: ['classicLayoutV101'], keywords: 'classic layout old layout previous layout v10 1 look back to v10 1 simple view eleven tabs no side panel no find anything classic look' }, // V11.0 (SECTION 20BU): the classic switch, filed with the four V11.0 switches
  { id: 'interface.atlas', tab: 'interfaceAcc', title: '🗺️ Atlas play screen', tags: ['UX'], chips: ['On by default'], fieldKeys: ['atlasPlayScreen', 'moveCheck'], keywords: 'atlas play screen big map new layout one panel old play page switch questions before risky moves safety check warning' },
  { id: 'interface.aiAssistants', tab: 'interfaceAcc', title: '🧠 AI Assistant Surfaces', tags: ['UX', 'AI', 'Floating UI'], fieldKeys: ['aiCommandCenterUiEnabled', 'askGameAiUiEnabled', 'aiTuningLabUiEnabled'], keywords: 'ai command center ask game assistant tuning lab floating button hud widget hide show off by default alt+c ctrl+k' },
  { id: 'interface.launcherDock', tab: 'interfaceAcc', title: '🚀 Unified Launcher & Dock', tags: ['UX', 'Launcher', 'Dock'], fieldKeys: ['launcherSettings', 'dockSettings'], keywords: 'unified launcher floating widget dock positioning mode dragging collapse badge' },
  { id: 'interface.quickActionsVisibility', tab: 'interfaceAcc', title: '⚡ Quick Actions Visibility & Close Behavior', tags: ['UX', 'Quick Actions'], fieldKeys: ['keepQuickActionsReopenHandleWhenClosed', 'fullyHideQuickActionsWhenClosed'], keywords: 'quick actions visibility reopen handle button close behavior minimize hide' },
  { id: 'interface.layoutPresets', tab: 'interfaceAcc', title: '🎨 Interface Layout Presets', tags: ['UX', 'Presets'], fieldKeys: ['presetSettings'], keywords: 'interface layout presets clean assisted advanced developer custom layout profile' },
  { id: 'interface.modalSizes', tab: 'interfaceAcc', title: '📐 Modal Size Modes & Contextual Auto-Hide', tags: ['UX', 'Modals', 'Auto-Hide'], fieldKeys: ['modalSizeSettings', 'autoHideSettings', 'notificationLaneSettings'], keywords: 'modal size modes compact standard wide fullscreen contextual auto hide' },
  { id: 'interface.uiRescue', tab: 'interfaceAcc', title: '🆘 UI Rescue Mode & Emergency Controls', tags: ['UX', 'Rescue', 'Hotkeys'], fieldKeys: ['uiRescueSettings', 'rescueSettings'], keywords: 'ui rescue mode emergency clear escape shift escape hotkey reset layout offscreen widgets blocking approvals' },
  { id: 'interface.safeAreaPreview', tab: 'interfaceAcc', title: '🛡️ Safe-Area Preview & Widget Diagnostics', tags: ['UX', 'Safe Area', 'Diagnostics'], fieldKeys: ['safeAreaPreviewSettings'], keywords: 'safe area preview widget diagnostics reserved zones lanes collision overlay coordinates' },
  { id: 'interface.accessibility', tab: 'interfaceAcc', title: '♿ Accessibility, Focus Trapping & Motion', tags: ['UX', 'Accessibility'], fieldKeys: ['accessibilitySettings', 'diagnosticsSettings'], keywords: 'accessibility focus trap aria keyboard high contrast reduced motion focus rings text scale' },
  { id: 'mechanicsDirectory.directory', tab: 'mechanicsDir', title: 'Game Mechanics Directory & Glossary', tags: ['Mechanics'], fieldKeys: [], keywords: 'mechanics directory glossary rules victory majority refund deposits' },
  { id: 'interface.appearance', tab: 'interfaceAcc', title: 'Appearance', tags: ['UX'], fieldKeys: ['teamOverviewDensity'], keywords: 'theme dark mode light mode system theme appearance interface color display mode' },
  { id: 'interface.firstRun', tab: 'interfaceAcc', title: '🎓 Guided First Match', tags: ['UX'], chips: ['On for new players'], fieldKeys: ['guidedFirstRunEnabled'], keywords: 'tutorial guided first run onboarding new player skip tutorial first match learn basics' },
  { id: 'interface.mapSound', tab: 'interfaceAcc', title: '🗺️ Map, Motion & Sound', tags: ['UX'], fieldKeys: ['visualMode', 'soundEnabled', 'soundVolume', 'reducedMotion'], keywords: 'map svg classic look enhanced visuals animation motion reduced motion sound effects volume mute audio' },
  { id: 'quickSetup.presets', tab: 'quickSetup', title: 'Settings Presets', tags: ['UX'], fieldKeys: [] },
  { id: 'quickSetup.core', tab: 'quickSetup', title: 'Quick Setup', tags: ['UX'], fieldKeys: ['totalDays', 'winCondition', 'actionLimitsEnabled', 'uxAssistPackEnabled', 'teamModeAiSystemProfile', 'teamBrainModeV63'] },
  { id: 'interface.changelog', tab: 'interfaceAcc', title: "What's New", tags: ['UX'], fieldKeys: [] },
  { id: 'interface.uxAssist', tab: 'interfaceAcc', title: 'UX Assist Features', tags: ['UX'], fieldKeys: ['uxAssistPackEnabled', 'simplifiedActionBarEnabled', 'disabledActionFeedbackEnabled', 'interactiveMapEnabled', 'winConditionCoachEnabled', 'settingsPresetsEnabled', 'groupedInventoryCardsEnabled', 'teamModeAiSystemsEnabled', 'teamModeAiSystemProfile'] },
  { id: 'gameplay.core', tab: 'gameplay', title: 'Core Gameplay', tags: [], fieldKeys: ['totalDays', 'playerActionsPerDay', 'aiActionsPerDay', 'showDayTransition'] },
  { id: 'economy.winCondition', tab: 'economy', title: 'Win Condition & Cash-Out', tags: ['Economy'], fieldKeys: ['winCondition', 'winConditionTieBreakers', 'allowCashOut', 'negotiationMode'] },
  { id: 'economy.matchShape', tab: 'economy', title: '🎯 Match Shape', tags: ['Economy'], chips: ['Off by default'], fieldKeys: ['matchShapeEnabled', 'matchObjectiveWeight', 'comebackStrength', 'comebackFullGap', 'finalStretchPct'], keywords: 'match shape secret objectives hidden goals comeback underdog boost catch up rubber band final stretch finale national event scoring summary' },
  { id: 'gameplay.actionLimits', tab: 'gameplay', title: 'Action Limits', tags: [], fieldKeys: ['actionLimitsEnabled', 'maxActionsPerTurn', 'aiMaxActionsPerTurn', 'actionPointConsumptionSettings'] },
  { id: 'gameplay.actionOverride', tab: 'gameplay', title: 'Action Override', tags: [], fieldKeys: ['allowActionOverride', 'overrideCost'] },
  { id: 'gameplay.challengeRules', tab: 'gameplay', title: 'Challenge Rules', tags: [], fieldKeys: ['dynamicWagerEnabled', 'doubleOrNothingEnabled', 'challengeApproachesEnabled', 'expandedChallengeContentEnabled', 'proceduralChallengesEnabled'], keywords: 'challenge approaches reputation chains odds side effects expanded content board rotation scout procedural generator templates' },
  { id: 'gameplay.expansions', tab: 'gameplay', title: 'Gameplay Expansions', tags: ['Sabotage'], fieldKeys: ['investmentsEnabled', 'equipmentShopEnabled', 'sabotageEnabled', 'aiSabotagePriority', 'aiInvestmentPriority', 'aiEquipmentPurchasePriority', 'aiInfrastructurePriority', 'aiCrisisMitigationPriority'] },
  // SH2: Added 14 uncovered keys to ai.settings
  { id: 'ai.settings', tab: 'aiTeams', title: 'AI Difficulty', tags: ['AI'], fieldKeys: ['aiDifficulty', 'aiUsesMarketModifiers', 'aiSpecialAbilitiesEnabled', 'aiAffectsEconomy', 'aiWinConditionSpendingEnabled', 'aiWinConditionAdaptationV2Enabled', 'aiRegionsMajorityRushEnabled', 'teammatePerformanceSyncEnabled', 'directiveStrength', 'directiveBudgetEnabled', 'directivesPerTurn', 'directiveEscalationCost', 'aiDeterministic', 'aiFairnessLevel', 'aiPersonalityVariance', 'aiPlanningDepth', 'aiReplayRecordingEnabled', 'aiReplayMaxEvents', 'aiReplayPolicy', 'aiEngineVersion', 'aiGrandTourPriority', 'aiMarketModifierAwareness', 'aiSpecialAbilityPriority', 'aiEconomyInteractionWeight', 'aiWinConditionSpendingStrength', 'aiRegionRushIntensity', 'aiNegotiationParticipationWeight', 'aiNegotiationValuationWeight', 'teammatePerformanceSyncStrength', 'aiEffectivenessScorecardEnabled', 'aiEffectivenessBlunderThresholdRoi', 'aiEffectivenessTrackCompliance', 'aiEconomicCheats'] },
  // SH2: Added 8 uncovered keys to aiStrategyLab.main
  { id: 'aiStrategyLab.main', tab: 'aiTeams', title: 'Strategy Lab Presets', tags: ['AI', 'Advanced'], fieldKeys: ['aiStrategyLabEnabled', 'aiStrategyLabScope', 'aiStrategyLabPreset', 'aiStrategyLabScorePreviewEnabled', 'aiStrategyLabWarningsEnabled', 'aiStrategyLabDesignerNotesEnabled', 'playerTeammateAiPreset', 'opponentAiPreset', 'balanceLabEnabled', 'balanceLabAutoStressTracking', 'balanceLabSandboxMode'] },
  { id: 'aiTeams.strategySliders', tab: 'aiTeams', title: 'Strategy Lab Sliders', tags: ['AI', 'Advanced', 'Experimental'], fieldKeys: ['aiEvaluationFactors' as keyof GameSettingsState, 'aiStrategyLabSafeRangesEnabled', 'aiStrategyLabExtremeModeEnabled', 'aiStrategyLabSeparateProfilesEnabled'], keywords: 'aiTeams strategySliders aiStrategyLab sliders' },
  // SH2: Added 13 uncovered keys to teamModeAi.teamBrain
  { id: 'teamModeAi.teamBrain', tab: 'aiTeams', title: 'Team Brain', tags: ['Team Mode', 'AI'], fieldKeys: ['teamBrainV63Enabled', 'teamBrainModeV63', 'teamBrainStrategyModesEnabled', 'teamBrainPersonalitiesEnabled', 'teamBrainTeammateSupportEnabled', 'teamBrainOpponentPressureEnabled', 'teamBrainComebackLogicEnabled', 'teamBrainRecoveryLogicEnabled', 'teamBrainTravelDisciplineEnabled', 'teamBrainResourceLogicEnabled', 'teamBrainExplanationEnabled', 'teamBrainTeammateSupportBias', 'teamBrainOpponentPressureBias', 'teamBrainTravelDiscipline', 'teamBrainRiskScaling'] },
  { id: 'teamModeAi.competitiveAi', tab: 'aiTeams', title: 'Competitive AI', tags: ['Team Mode', 'AI'], fieldKeys: ['teamCompetitiveAiEnabled', 'teamModeAiDifficultyPreset', 'friendlyTeamAiPreset', 'enemyTeamAiPreset', 'teamDifficultyOverrides'] },
  { id: 'teamModeAi.actionOverrides', tab: 'aiTeams', title: 'AI Action Overrides', tags: ['Team Mode', 'AI'], fieldKeys: ['teamAiActionOverridesEnabled', 'teamAiOverridePolicy', 'friendlyAiOverridePolicy', 'teamAiOverrideMaxPerActorPerDay', 'teamAiOverrideMaxPerTeamPerDay', 'teamAiOverrideBaseCostMultiplier', 'teamAiOverrideMinimumDecisionScore', 'teamAiOverrideMinimumCashReserve', 'teamAiOverrideEscalatingCostEnabled', 'teamAiOverrideFatigueEnabled', 'teamAiOverrideTransparencyEnabled'] },
  { id: 'teamModeAi.sharedActionBank', tab: 'aiTeams', title: 'Shared Action Bank', tags: ['Team Mode', 'AI'], fieldKeys: ['teamActionBankEnabled', 'teamActionBankBonusActionsPerDay', 'teamActionBankDistributionMode', 'teamActionBankReserveActions', 'teamActionBankMaxDrawsPerActorPerDay', 'teamActionBankTransparencyEnabled'] },
  { id: 'teamModeAi.actionLending', tab: 'aiTeams', title: 'Action Lending', tags: ['Team Mode', 'AI'], fieldKeys: ['teamAiActionLendingEnabled', 'teamAiMaxLentActionsPerActorPerDay', 'teamAiMaxReceivedActionsPerActorPerDay', 'teamAiActionLendingMinimumValueGain', 'teamAiActionLendingRequiresCommittedPlan', 'teamAiActionLendingTransparencyEnabled'] },
  { id: 'teamModeAi.teamPlans', tab: 'aiTeams', title: 'Team Plans', tags: ['Team Mode', 'AI'], fieldKeys: ['teamAiPlanCommitmentEnabled', 'teamAiPlanCommitmentStrength', 'teamAiPlanMaximumDurationDays', 'teamAiPlanReevaluationFrequency', 'teamAiPlanInterruptionSensitivity', 'teamAiPlanTransparencyEnabled'] },
  { id: 'teamModeAi.reservations', tab: 'aiTeams', title: 'Reservations', tags: ['Team Mode', 'AI'], fieldKeys: ['teamAiReservationStrictness', 'friendlyAiRespectPlayerReservations', 'friendlyAiMayRequestReservedResource', 'teamAiReservationTransparencyEnabled'] },
  { id: 'teamModeAi.threatTargeting', tab: 'aiTeams', title: 'Threat Targeting', tags: ['Team Mode', 'AI'], fieldKeys: ['teamAiThreatTargetingEnabled', 'teamAiThreatTargetingStrength', 'teamAiThreatReevaluationFrequency', 'teamAiThreatFocusDuration', 'teamAiMayTargetFriendlyAiTeammate', 'teamAiThreatTargetingTransparencyEnabled'] },
  { id: 'teamModeAi.endgameAcceleration', tab: 'aiTeams', title: 'Endgame Acceleration', tags: ['Team Mode', 'AI'], fieldKeys: ['teamAiEndgameAccelerationEnabled', 'teamAiEndgameStartPercent', 'teamAiEndgameAggressionMultiplier', 'teamAiEndgameOverrideBias', 'teamAiEndgameCashConversionStrength', 'teamAiEndgameAccelerationTransparencyEnabled'] },
  { id: 'teamModeAi.emergencyActions', tab: 'aiTeams', title: 'Emergency Actions', tags: ['Team Mode', 'AI'], fieldKeys: ['teamAiEmergencyActionsEnabled', 'teamAiEmergencyActionCooldownDays', 'teamAiEmergencyActionsPerGame', 'teamAiEmergencyActionStrength', 'teamAiEmergencyActionsForFriendlyTeam', 'teamAiEmergencyActionsForEnemyTeam', 'teamAiEmergencyActionsTransparencyEnabled'] },
  { id: 'teamModeAi.teamInitiative', tab: 'aiTeams', title: 'Team Initiative', tags: ['Team Mode', 'AI'], fieldKeys: ['teamInitiativeEnabled', 'teamInitiativeMaximum', 'teamInitiativeGainMultiplier', 'teamInitiativeDecayEnabled', 'teamInitiativeVisibleToPlayer', 'teamInitiativeTransparencyEnabled'] },
  { id: 'teamModeAi.comboBonuses', tab: 'aiTeams', title: 'Combo Bonuses', tags: ['Team Mode', 'AI'], fieldKeys: ['teamComboBonusesEnabled', 'teamComboBonusStrength', 'teamComboWindowActions', 'teamComboBonusesTransparencyEnabled'] },
  { id: 'teamModeAi.cashVault', tab: 'aiTeams', title: 'Ratcheting Cash Vault', tags: ['Team Mode', 'AI'], fieldKeys: ['teamCashVaultEnabled', 'automaticCashLockingEnabled', 'vaultProtectionMode', 'vaultLockPercentage', 'vaultMilestoneSizeMultiplier', 'vaultMinimumWorkingCash', 'vaultCountProtectedCashTowardVictory', 'vaultTransparencyEnabled'] },
  { id: 'teamModeAi.economyGovernor', tab: 'oversight', title: 'Team Economy Governor', tags: ['Team Mode', 'AI'], fieldKeys: ['teamEconomyGovernorEnabled', 'economyCashFloor', 'economyRecoveryTarget', 'economyMinimumChallengeProbability', 'economyRecoverySpendingCap', 'economyReserveStrength', 'economyEndgameCashConversionEnabled', 'economySpendingApprovalStrictness', 'economyGovernorTransparencyEnabled', 'teamAiGovernorRestrictionDetectionEnabled', 'teamAiGovernorRestrictionTransparencyEnabled', 'teamAiProductiveRecoveryLadderEnabled', 'teamAiGovernorAutomaticExceptionsEnabled', 'teamAiGovernorExceptionConsecutiveTurnsThreshold', 'teamAiGovernorExceptionMaxReserveBreach', 'teamAiGovernorExceptionMinProbability', 'teamAiGovernorExceptionMinEvRatio', 'teamAiGovernorExceptionMaxCost', 'governorCategoryPolicy'] },
  { id: 'teamModeAi.performanceSync2', tab: 'aiTeams', title: 'Teammate Performance Sync 2.0', tags: ['Team Mode', 'AI'], fieldKeys: ['teammatePerformanceSync2Enabled', 'teammatePerformanceSync2Strength', 'teammatePerformanceSync2StrategyLearningEnabled', 'teammatePerformanceSync2ChallengeExpertiseEnabled', 'teammatePerformanceSync2ChallengeExpertiseMaxBonus', 'guaranteedRecoveryProtocolEnabled', 'guaranteedRecoveryMinimumChallengeProbability', 'teammatePerformanceSync2TransparencyEnabled', 'teammatePerformanceSyncAssistScope', 'teamDifficultyOverrides', 'teammatePerformanceSyncMomentumEnabled', 'teammatePerformanceSyncExpertiseDecayEnabled', 'teammatePerformanceSyncExpertiseDecayRate'] },
  { id: 'teamModeAi.parallelPlanning', tab: 'aiTeams', title: 'Parallel Planning', tags: ['Team Mode', 'AI'], fieldKeys: ['parallelAiPlanningEnabled', 'parallelAiPlanningCoordinationStrictness', 'parallelAiPlanningSabotageCoordinationEnabled', 'parallelAiPlanningTransparencyEnabled'] },
  { id: 'teamModeAi.actionSequences', tab: 'aiTeams', title: 'Teammate Action Sequences', tags: ['Team Mode', 'AI'], fieldKeys: ['teamAiActionSequencesEnabled', 'teamAiActionSequencesTransparencyEnabled', 'teamAiSequenceInterruptsEnabled', 'teamAiPhaseSequenceSwitchingEnabled'] },
  { id: 'teamModeAi.actionApproval', tab: 'automation', title: 'AI Action Approval', tags: ['Team Mode', 'AI'], fieldKeys: ['aiActionApprovalEnabled', 'aiActionApprovalMode', 'aiActionApprovalSelectedTypes', 'aiActionApprovalHighRiskThresholds', 'aiActionApprovalTeammateOverrides', 'aiActionApprovalRejectionOutcome', 'aiActionApprovalTransparencyEnabled', 'aiActionApprovalAutoRulesEnabled', 'aiActionApprovalAutoRules'] },
  { id: 'teamModeAi.actionRequirements', tab: 'automation', title: 'Action Requirements', tags: ['Team Mode', 'AI'], fieldKeys: ['actionRequirementsEnabled', 'actionRequirementGroups', 'actionRequirementsTransparencyEnabled'] },
  { id: 'teamModeAi.treasury', tab: 'oversight', title: 'Team Treasury', tags: ['Team Mode', 'AI'], fieldKeys: ['teamTreasuryEnabled', 'teamTreasuryEnabledForFriendlyTeam', 'teamTreasuryEnabledForEnemyTeam', 'teamTreasuryShowInUi', 'teamTreasuryShowTransactions', 'teamTreasuryAllowManualContributions', 'teamTreasuryAllowProtectedCashContribution', 'teamAiTreasuryContributionEnabled', 'treasuryAutomaticContributionEnabled', 'treasuryAutomaticContributionPolicy', 'teamTreasuryMaxAutoContributionPerActorPerDay', 'teamTreasuryMinPersonalCashRemaining', 'teamTreasuryMinContributionAmount', 'teamTreasuryContributionCooldownDays', 'teamTreasuryDisableContributionDuringRecovery', 'teamTreasuryReserve', 'teamTreasuryDynamicReserveEnabled', 'teamTreasuryAllowHumanFundingRequests', 'teamTreasuryAllowAiFundingRequests', 'teamTreasuryAllowRequestsAtZeroCash', 'teamTreasuryEmergencyOperatingTarget', 'teamTreasuryMaxWithdrawalPerRequest', 'teamTreasuryMaxWithdrawalPerActorPerDay', 'teamTreasuryRequireApprovalForFriendlyAiWithdrawals', 'teamTreasuryAllowPartialApproval', 'teamTreasuryRequireIntendedAction', 'teamTreasuryReturnUnusedRestrictedFunds', 'teamTreasuryRequestCooldownDays', 'teamAiTreasuryRequestsEnabled', 'countTeamTreasuryTowardVictory'] },
  // SH2: Added 1 uncovered key (teamGovernanceMode) to teamModeAi.overseer
  { id: 'teamModeAi.overseer', tab: 'oversight', title: 'Team AI Overseer System', tags: ['Team Mode', 'AI'], fieldKeys: ['teamAiOverseerSystemEnabled', 'teamAiStrategicCommandEnabled', 'teamAiStrategicCommandAuthorityMode', 'teamAiStrategicCommandDirectiveDurationDays', 'teamAiStrategicCommandDirectiveScoreBias', 'teamAiStrategicCommandMaxSpendingPercent', 'teamAiStrategicCommandTreasuryAllocationCap', 'teamAiStrategicCommandOverrideBias', 'teamAiStrategicCommandEnabledForFriendlyTeam', 'teamAiStrategicCommandEnabledForEnemyTeam', 'teamAiStrategicCommandInterventionsEnabled', 'teamAiAdaptiveOverseerEnabled', 'teamAiAdaptiveOverseerAuthorityMode', 'teamAiOverseerShowStatusCard', 'teamAiOverseerTransparencyEnabled', 'teamAiOverseerDashboardEnabled', 'teamAiSafeModeEnabled', 'teamAiSafeModeRestrictedActorThreshold', 'teamAiStrategicCommandPersonality', 'teamAiAdaptiveOverseerPersonality', 'teamAiAdaptiveOverseerComebackEnterPercent', 'teamAiAdaptiveOverseerComebackExitPercent', 'teamAiAdaptiveOverseerProtectLeadEnterPercent', 'teamAiAdaptiveOverseerProtectLeadExitPercent', 'teamAiAdaptiveOverseerRecoveryRestrictedTurnsThreshold', 'teamAiAdaptiveOverseerMinimumStrategyDurationDays', 'overseerWinConditionCounterStrategyEnabled', 'teamGovernanceMode', 'overseerAutoResolveThreshold'] },
  { id: 'teamModeAi.governanceControlSurface', tab: 'oversight', title: 'Team Governance Control Surface', tags: ['Team Mode', 'AI', 'Advanced'], fieldKeys: ['governanceControlSurfaceEnabled', 'humanGovernanceVetoEnabled', 'teamGovernanceModeOverrides', 'governanceWeightSettings', 'governanceLeaderVoteWeight', 'governanceMemberVoteWeight', 'governanceVoteThreshold', 'governanceConsensusThreshold', 'governanceVetoUsesPerMatch'] },
  { id: 'teamModeAi.auditor', tab: 'oversight', title: 'AI Operations Auditor', tags: ['Team Mode', 'AI'], fieldKeys: ['teamAiAuditorSystemEnabled', 'teamAiAuditorModeForFriendlyTeam', 'teamAiAuditorModeForEnemyTeam', 'teamAiAuditorShowStatusCard', 'teamAiAuditorDashboardEnabled', 'teamAiAuditorAutomaticRecoveryMinConfidence', 'teamAiAuditorAutomaticRecoveryMaxPerDay', 'teamAiAuditorSafeModeEnabled', 'teamAiAuditorSafeModeEscalatedIncidentThreshold'] },
  // SH2: Added 2 uncovered keys (planSwitchingCost, aiTacticalIntelligence) to teamModeAi.aiThinkingAlgorithm
  { id: 'teamModeAi.aiThinkingAlgorithm', tab: 'aiTeams', title: 'AI Thinking & Algorithm', tags: ['Team Mode', 'AI'], fieldKeys: ['aiAlgorithmForFriendlyTeam', 'aiAlgorithmForEnemyTeam', 'aiAlgorithmForOpponent', 'aiThinkingDepth', 'planSwitchingCost', 'aiTacticalIntelligence', 'teamAiTacticalLookaheadDepth', 'teamAiCandidateEvaluationWidth'] },
  { id: 'teamModeAi.algorithmBuilder', tab: 'aiTeams', title: 'AI Thinking/Algorithm Builder', tags: ['Team Mode', 'AI'], chips: ['Off by default'], fieldKeys: ['aiAlgorithmBuilderEnabled', 'aiAlgorithmBuilderDefaultEditorMode'] },
  { id: 'teamModeAi.overview', tab: 'mechanicsDir', title: 'AI Systems Overview', tags: ['AI'], fieldKeys: [] },
  { id: 'competition.regionControl', tab: 'competition', title: 'Region Control & Dominance', tags: ['Team Mode'], fieldKeys: ['winCondition', 'allowCashOut'] },
  { id: 'competition.regionalStanding', tab: 'competition', title: '🏛️ Regional Standing & Reputation', tags: ['Team Mode', 'Economy'], fieldKeys: ['regionalStandingEnabled', 'regionalContractsEnabled', 'stateInfrastructureEnabled', 'infrastructureEnabled', 'regionalStandingDecayRate', 'aiStandingWeight', 'aiStandingPriority', 'aiRegionalContractPriority'], keywords: 'regional standing reputation decay status tier friendly hostile hostile honored benefits penalties' },
  { id: 'competition.externalTerritories', tab: 'competition', title: '🏝️ External Territories & Expeditions', tags: ['Team Mode', 'Travel', 'Economy'], fieldKeys: ['externalTerritoriesEnabled', 'expeditionsRelicsEnabled', 'expeditionModeEnabled', 'territoryEquipmentGateEnabled', 'multiTurnJourneyEnabled', 'territoryTravelMode', 'survivalMechanicsEnabled', 'dailySupplyConsumptionRate', 'forcedRetreatEnabled', 'aiRelicEquipPriority'], keywords: 'external territories offshore expedition multi-turn antarctica norfolk island transit survival risk supplies retreat' },
  // SH2: Added 1 uncovered key (negotiationOptions) to competition.negotiations
  { id: 'competition.negotiations', tab: 'competition', title: 'Negotiations & Cash Transfers', tags: ['Economy', 'Team Mode'], fieldKeys: ['negotiationMode', 'negotiationOptions'] },
  { id: 'competition.competitiveActions', tab: 'competition', title: 'Competitive Actions & Wagers', tags: ['Team Mode', 'Sabotage'], fieldKeys: ['aiRegionsMajorityRushEnabled', 'sabotageEnabled'] },
  // SH2: Added 6 uncovered keys to economy.loans
  { id: 'economy.loans', tab: 'economy', title: 'Advanced Loans', tags: ['Economy', 'Loans'], fieldKeys: ['advancedLoansEnabled', 'creditScoreEnabled', 'loanEventsEnabled', 'earlyRepaymentEnabled', 'loanRefinancingEnabled', 'defaultPenaltyMultiplier', 'interestAccrualRate', 'maxSimultaneousLoans', 'advancedLoansAccessMode', 'loanTierUnlockSpeedMultiplier', 'aiLoanRiskWeight', 'aiLoanRepaymentPriority', 'aiLoanRefinancingWeight', 'aiLoanEmergencyOnly'] },
  // SH2: Added 18 uncovered keys to ai.adaptive
  { id: 'ai.adaptive', tab: 'aiTeams', title: 'Adaptive AI', tags: ['AI', 'Advanced'], fieldKeys: ['adaptiveAiEnabled', 'adaptiveAiPatternLearning', 'adaptiveAiRubberBanding', 'adaptiveAiTauntsEnabled', 'adaptiveAiAggressionMultiplier', 'enablePersistentOpponentModels', 'enableAiCalibrationLearning', 'opponentModelDecayRate', 'opponentModelWeight', 'opponentThreatWeightsEnabled', 'rivalDossierPanelEnabled', 'overseerWinConditionCounterStrategyEnabled', 'adaptiveAiPatternMemoryStrength', 'adaptiveAiRubberBandingStrength', 'adaptiveAiNetWorthThreshold', 'adaptiveAiLevelDifference', 'adaptiveAiChallengeDifference', 'adaptiveAiConsecutiveDays', 'adaptiveAiMaxDifficulty', 'adaptiveAiAffectedModes', 'adaptiveAiTeamComebackStrength', 'adaptiveAiTriggerSensitivity', 'adaptiveAiSupportFocus', 'adaptiveAiRiskBias', 'adaptiveAiEconomyRecoveryBias', 'adaptiveAiDisruptionBias', 'adaptiveAiShowDecisionTransparency', 'adaptiveAiShowActiveModifiers', 'aiCalibrationLearningRate', 'enableCounterfactualEvaluation', 'projectedOutcomeEnabled', 'projectedOutcomeHorizon', 'projectedOutcomeMode', 'deterministicMode'] },
  { id: 'ai.memory', tab: 'aiTeams', title: 'AI Memory', tags: ['AI', 'Advanced'], chips: ['On by default'], fieldKeys: ['aiMemoryEnabled', 'aiMemoryInfluenceStrength', 'aiMemoryInspectionEnabled', 'aiMemoryFullInspectionEnabled', 'aiStrategicLearningEnabled', 'aiStrategicLearningStrength'], keywords: 'ai memory relationship trust rivalry strategic profile remember events grievance gratitude learning prediction' },
  { id: 'ai.persistentMemory', tab: 'aiTeams', title: 'AI Memory & Persistence', tags: ['AI', 'Advanced'], chips: ['Off by default'], fieldKeys: ['aiPersistentMemoryEnabled', 'aiPersistentLearningEnabled', 'aiPersistentIdentityMode', 'aiPersistentAskOnAbandon', 'aiPersistentAivsAiEnabled'], keywords: 'persistent memory cross-match profile prior rival teammate localStorage export import backup consent' },
  { id: 'ai.opponentMind', tab: 'aiTeams', title: '🗣️ Opponent Personality', tags: ['AI'], chips: ['Off by default'], fieldKeys: ['opponentPersonalityEnabled'], keywords: 'opponent personality rival dialogue taunts grievance trust rivalry gratitude opponent panel mind bluff intention' },
  { id: 'ai.communication', tab: 'aiTeams', title: 'AI Communication', tags: ['AI', 'Advanced'], chips: ['On by default'], fieldKeys: ['aiCommunicationEnabled', 'aiCommunicationProactiveEnabled', 'aiCommunicationProactiveFrequency', 'aiCommunicationAutonomyLevel'], keywords: 'ai communication ask the game intelligence team plan proactive warning advisory assisted delegated' },
  { id: 'advancedSystems.priority', tab: 'oversight', title: 'Priority Resolution', tags: ['Advanced'], fieldKeys: ['settingPriorityMode', 'maxConcurrentHighInfluenceSettings', 'conflictResolutionStrength', 'deprioritizeLowImpactSettings', 'priorityTransparencyEnabled', 'manualPriorityWeights' as keyof GameSettingsState] },
  // SH2: Added 23 uncovered keys to advancedSystems.decisionTransparency
  { id: 'advancedSystems.decisionTransparency', tab: 'replayDiag', title: 'Decision Transparency', tags: ['Advanced', 'UX'], fieldKeys: ['decisionTransparencyEnabled', 'decisionTransparencyVisibilityScope', 'decisionTransparencyViewMode', 'decisionTransparencyRealtimeBreakdown', 'decisionTransparencyTimeline', 'decisionTransparencySettingContributions', 'decisionTransparencyReasonExplanations', 'decisionTransparencyAlternativeActions', 'decisionTransparencyPriorityFlow', 'decisionTransparencyMaxHistoryRetained', 'decisionTransparencyDetailLevel', 'decisionTransparencyExplanationDepth', 'decisionTransparencyTimelineLength', 'decisionTransparencySamplingDensity', 'decisionTransparencyPanelDensity', 'decisionTransparencyMultiAiOverviewEnabled', 'decisionTransparencyShowPerAiMiniCards', 'decisionTransparencyShowAdaptiveActorBreakdown', 'decisionTransparencyShowTeamAdaptiveSource', 'decisionTransparencyShowActorAppliedEffects', 'decisionTransparencyDefaultGroupView', 'decisionTransparencyShowOnlyActiveAis', 'decisionTransparencyShowUnaffectedAis', 'decisionTransparencyMaxVisibleAiCards', 'decisionTransparencyPerAiTimelineDensity', 'decisionTransparencyPerAiTimelineLength'] },
  // SH2: Added 4 uncovered keys to advancedSystems.gameActivityLedger
  { id: 'advancedSystems.gameActivityLedger', tab: 'replayDiag', title: 'Game Activity Ledger', tags: ['Advanced'], chips: ['Off by default'], fieldKeys: ['gameActivityLedgerEnabled', 'gameActivityLedgerPreserveBookmarks', 'gameActivityLedgerPreserveRootCausal', 'gameActivityLedgerDetailLevel', 'gameActivityLedgerIncludeInSaveFile', 'gameActivityLedgerMaxEvents', 'gameActivityLedgerRetentionPolicy', 'gameActivityLedgerRecordingPaused', 'ledgerDiagnosticsEnabled', 'ledgerPruneRetentionLimit', 'ledgerAutoPruneEnabled', 'ledgerExportCompressionEnabled'] },
  { id: 'advancedSystems.aiPipelineInspector', tab: 'replayDiag', title: 'AI Action Pipeline Inspector', tags: ['Advanced', 'AI'], chips: ['Off by default'], fieldKeys: ['aiPipelineInspectorEnabled'] },
  { id: 'advancedSystems.diag2Overlay', tab: 'replayDiag', title: 'DIAG-2 Overlay', tags: ['Advanced', 'UX'], chips: ['Off by default'], fieldKeys: ['diag2OverlayEnabled'], keywords: 'diag2 diagnostic overlay telemetry console debug' },
  { id: 'advancedSystems.coPilotStartPhase', tab: 'replayDiag', title: 'Co-Pilot Start Box', tags: ['Advanced', 'UX', 'Co-Pilot'], chips: ['Off by default'], fieldKeys: ['coPilotStartPhaseOverlayEnabled'], keywords: 'copilot start box phase overlay debug hang settings_close' },
  { id: 'advancedSystems.postMatchDebrief', tab: 'replayDiag', title: '📊 Post-Match Debrief Analytics', tags: ['Advanced', 'UX'], chips: ['On by default'], fieldKeys: ['postMatchDebriefEnabled'] },
  { id: 'gameplay.matchVariety', tab: 'gameplay', title: '🎲 Match Variety', tags: ['Scenario', 'Gameplay'], fieldKeys: ['experienceMode', 'v93ContentEnabled', 'v93StartingPackage', 'v93RegionalOpening', 'v93ContractAbundance', 'v93CrisisIntensity', 'v93RareEventFrequency', 'v93ContentThemes', 'v93RecentRare'], keywords: 'experience mode explorer nation full national systems match variety replayability content starting conditions package regional opening contracts abundance crisis intensity rare events dilemmas opportunities liquidity rich regional power resource heavy debt pressure development base' },
  { id: 'gameplay.scenarioMode', tab: 'gameplay', title: '📜 Scenario Mode & Presets', tags: ['Scenario', 'Gameplay'], fieldKeys: ['scenarioModeEnabled', 'selectedScenarioId', 'scenarioEngineV73Enabled', 'customScenarioBuilderEnabled', 'campaignEngineEnabled', 'campaignModeEnabled', 'narrativeEngineEnabled', 'dynamicCrisisChainsEnabled', 'dynamicCrisesEnabled', 'publicStabilityEnabled', 'nationalEventsEnabled', 'careerProgressionEnabled', 'achievementsEnabled', 'fogOfWarEnabled', 'aiRivalryEnabled'], keywords: 'scenario mode presets forced seed objectives outback siege mining tycoon diplomatic blitz hyper inflation coastal supremacy career progression achievements fog of war rivalry' },
  { id: 'gameplay.contested', tab: 'gameplay', title: '⚔️ Contested Australia (trial)', tags: ['Gameplay', 'AI'], chips: ['Off by default'], fieldKeys: ['contestedRules'], keywords: 'contested australia rules trial influence hold regions businesses star region shared sites one map backing classic rules next match' },
  { id: 'gameplay.rivalryCampaign', tab: 'gameplay', title: '🗺️ The Long Rivalry (Campaign)', tags: ['Gameplay', 'Scenario'], chips: ['Off by default'], fieldKeys: ['rivalryCampaignEnabled'], keywords: 'campaign mode long rivalry chapters rival story eight chapters continue new' },
  // V9.9 (SECTION 20AQ): the three new features, the rival turn pace and the two "classic" presentation switches.
  // V10.0 (SECTIONS 20AY/20AZ): the V10.0 switches — Rival Races (new, off by default) and the classic rival.
  // V10.1 (SECTION 20BA): the V10.1 switches — Rival Recap and the fixed-rules Daily (new, off by default) and the classic rules.
  { id: 'gameplay.v101', tab: 'gameplay', title: '✨ New in V10.1', tags: ['Gameplay', 'AI'], chips: ['Off by default'], fieldKeys: ['rivalRecapEnabled', 'dailyFixedRulesEnabled', 'classicRulesV100'], keywords: 'new in v10.1 v101 rival recap what did the rival do why turn summary daily challenge fixed rules daily seed best today compare classic rules v10.0 old rules resource market spread arbitrage challenge payout balance' },
  { id: 'gameplay.v100', tab: 'gameplay', title: '✨ New in V10.0', tags: ['Gameplay', 'AI'], chips: ['Off by default'], fieldKeys: ['rivalRacesEnabled', 'classicRivalV99'], keywords: 'new in v10 v10.0 rival races race head to head prize bounty first to win challenge region control stake new ground visit regions sprint cash earn classic rival old rival v9.9 difficulty easier opponent ai plays better best move mistakes streak bonus' },
  { id: 'gameplay.v99', tab: 'gameplay', title: '✨ New in V9.9', tags: ['Gameplay', 'UX'], chips: ['Autosave on, the rest off by default'], fieldKeys: ['matchRecoveryEnabled', 'matchJournalEnabled', 'turnDigestEnabled', 'warnBeforeUnloadEnabled', 'rivalTurnPace', 'classicStickyToasts', 'classicPlayScreenLayout'], keywords: 'new in v9.9 warn before closing tab reload leave site unsaved scenario ticks completed autosave auto save auto-save resume recovery recover crash continue match backup journal history records results personal bests rematch replay seed daily seed digest recap summary since your last turn what happened speed pace fast faster instant skip rival turn opponent animation wait toasts notifications sticky popups dismiss layout classic old way turn pill quick actions bar floating' },
  // SH2: Added 4 uncovered keys to advancedSystems.replaySafety
  { id: 'advancedSystems.replaySafety', tab: 'replayDiag', title: 'Replay Safety & Compatibility', tags: ['Replay', 'Advanced'], fieldKeys: ['randomnessMode', 'aiDeterministic', 'worldRngMode', 'aiReplayRecordingEnabled', 'aiReplayMaxEvents', 'aiDeterministicSeed', 'worldRngSeed', 'replayComparisonEnabled', 'replayComparisonToleranceThreshold', 'replayComparisonIgnoreMinorTiming', 'deterministicRngActive', 'whatIfTimelinesEnabled', 'canonicalActionRoutingV97'] },
  { id: 'advancedSystems.humanAutomation', tab: 'automation', title: 'Human Player Automation', tags: ['Advanced'], chips: ['Off by default'], fieldKeys: ['humanAutomationEnabled', 'humanAutomationTransparencyEnabled', 'automationSequenceLaunchEnabled', 'automationSlotProgressionEnabled', 'automationRunHistoryEnabled', 'automationExtendedTriggersEnabled', 'automationExtendedActionsEnabled', 'automationConflictWarningsEnabled', 'automationDailyDigestEnabled', 'automationImportExportEnabled'] },
  { id: 'autoMode.main', tab: 'automation', title: '🤖 Auto Mode Settings (Adaptive Match Manager)', tags: ['AI', 'Automation'], chips: ['Off by default'], fieldKeys: ['autoModeSettings', 'autoModeEnabled', 'permissionMode', 'allowStrategyChanges', 'allowEconomyChanges', 'allowActionManagementChanges', 'allowNumericalModifiers', 'preserveReplayDeterminism', 'smartSettingsProfile'], keywords: 'auto mode adaptive catch up manager presets intensity permission simple' },
  { id: 'autoMode.advanced', tab: 'automation', title: '⚙️ Auto Mode Advanced Policies & Limits', tags: ['Advanced', 'Automation'], chips: ['Advanced'], fieldKeys: ['autoModeDiagnosticsDrawerOpen', 'deferredTransactions'], keywords: 'auto mode advanced numerical limits sliders actor policy team policy locked keys matrix' },
  { id: 'aiTeams.coPilot', tab: 'aiTeams', title: 'Human Co-Pilot AI & Takeover Controls', tags: ['AI', 'Co-Pilot', 'Automation'], fieldKeys: ['coPilotSettings', 'guardianAiSettings', 'strategyPlannerSettings', 'commandCenterSettings', 'defaultGuardianOpeningStyle', 'showGuardianFloatingButton', 'showGuardianInQuickActions', 'enableGuardianSidePanelAccess', 'hideGuardianFloatingButtonWhileCenterOpen', 'hideGuardianFloatingButtonWhileAnotherBlockingModalOpen', 'guardianFloatingPosition', 'allowGuardianFloatingButtonDragging', 'rememberGuardianFloatingPosition'], keywords: 'co-pilot copilot takeover rescue authority mode spending caps autonomous assistant guardian ai risk protection waiting overlay other players shell' },
  { id: 'interface.notifications', tab: 'interfaceAcc', title: 'Notifications', tags: ['Notifications'], fieldKeys: ['notificationSettings' as keyof GameSettingsState, 'notificationClearShortcut'] }
];

export interface SettingsHubSearchEntry {
  id: string;
  tab: SettingsHubTabId;
  label: string;
  keywords: string;
  _searchText?: string;
  key?: string;
  category?: string;
  isSmartManaged?: boolean;
  isSection?: boolean;
  description?: string;
  tags?: SettingsHubTag[];
  chips?: SettingsHubChip[];
  advancedOnly?: boolean;
  sectionTitle?: string;
  title?: string;
  minLevel?: SettingsExperienceLevel;
  sectionId?: string;
}

// SH1: Convert camelCase setting key into space-delimited humanized terms for search indexing.
export const humanizeSettingKey = (key: string): string => key.replace(/(?<!^)(?=[A-Z])/g, ' ');

// SH1: Settings Hub Search Index with complete Haystack Folding across fields, sections, raw keys, and humanized terms.
export function buildSettingsHubSearchIndex(): SettingsHubSearchEntry[] {
  const entries: SettingsHubSearchEntry[] = [];
  
  // SH1: Fold raw keys, humanized keys, labels, descriptions, tags, and chips for field metadata entries.
  Object.values(SETTINGS_HUB_FIELD_META).forEach(meta => {
    const rawKey = meta.key;
    const humanizedKey = humanizeSettingKey(meta.key);
    const chipsStr = meta.chips ? meta.chips.join(' ') : '';
    const tagsStr = meta.tags ? meta.tags.join(' ') : '';
    const keywords = `${rawKey} ${humanizedKey} ${meta.label} ${meta.description} ${tagsStr} ${chipsStr}`.toLowerCase();
    const isSmartManaged = typeof isSmartSettingsManagedKey === 'function' ? isSmartSettingsManagedKey(meta.key) : false;
    const _searchText = `${rawKey} ${humanizedKey} ${meta.label} ${meta.description} ${tagsStr} ${chipsStr} ${meta.tab} ${keywords}`.toLowerCase();
    entries.push({
      id: meta.key,
      key: meta.key,
      tab: meta.tab,
      label: meta.label,
      description: meta.description,
      tags: meta.tags,
      chips: meta.chips,
      advancedOnly: meta.advancedOnly,
      category: meta.tags[0] || 'general',
      isSmartManaged,
      keywords,
      _searchText
    });
  });

  // Index all Smart Controllable Settings Registry entries
  if (typeof SMART_CONTROLLABLE_SETTINGS_REGISTRY !== 'undefined' && Array.isArray(SMART_CONTROLLABLE_SETTINGS_REGISTRY)) {
    SMART_CONTROLLABLE_SETTINGS_REGISTRY.forEach(def => {
      let existing = entries.find(e => e.key === def.key || e.id === def.key);
      if (existing) {
        existing.key = def.key;
        existing.category = def.category;
        existing.isSmartManaged = true;
        if (def.description) existing.description = def.description;
        existing._searchText = `${existing.id || ''} ${existing.key || ''} ${existing.label || ''} ${existing.description || ''} ${existing.category || ''} ${existing.tab || ''} ${(existing.tags || []).join(' ')} ${existing.keywords || ''}`.toLowerCase();
      } else {
        const rawKey = def.key;
        const humanizedKey = humanizeSettingKey(def.key);
        const keywords = `${rawKey} ${humanizedKey} ${def.label} ${def.description} ${def.category}`.toLowerCase();
        const _searchText = `${def.key} ${rawKey} ${humanizedKey} ${def.label} ${def.description} ${def.category} aiTeams ${keywords}`.toLowerCase();
        entries.push({
          id: def.key,
          key: def.key,
          tab: v99RegistrySearchTab(def.key), // V9.9 (SECTION 20AT, W4A — f1-03): the V9.9 keys open their own tab; every other key 'aiTeams' as before
          label: def.label,
          description: def.description,
          category: def.category,
          isSmartManaged: true,
          keywords,
          _searchText
        });
      }
    });
  }

  // SH1: Fold section titles, tags, explicit keywords, section chips, raw field keys, and humanized field key terms.
  SETTINGS_HUB_SECTION_INDEX.forEach(section => {
    const rawFieldKeys = section.fieldKeys.map(String).join(' ');
    const humanizedFieldKeys = section.fieldKeys.map(fk => humanizeSettingKey(String(fk))).join(' ');
    const chipsStr = section.chips ? section.chips.join(' ') : '';
    const tagsStr = section.tags ? section.tags.join(' ') : '';
    const keywords = `${section.title} ${tagsStr} ${section.keywords || ''} ${chipsStr} ${rawFieldKeys} ${humanizedFieldKeys}`.toLowerCase();
    const _searchText = `${section.id} ${section.title} ${section.keywords || ''} ${section.tab} ${tagsStr} ${chipsStr} ${rawFieldKeys} ${humanizedFieldKeys} ${keywords}`.toLowerCase();
    entries.push({
      id: section.id,
      tab: section.tab,
      title: section.title,
      sectionTitle: section.title,
      label: section.title,
      description: section.keywords || section.title,
      tags: section.tags,
      chips: section.chips,
      isSection: true,
      keywords,
      _searchText
    });
  });

  return entries;
}

const rawSearchIndexTarget: SettingsHubSearchEntry[] = [];
export const SETTINGS_HUB_SEARCH_INDEX: SettingsHubSearchEntry[] = new Proxy(rawSearchIndexTarget, {
  get(target, prop, receiver) {
    if (target.length === 0) {
      target.push(...buildSettingsHubSearchIndex());
    }
    return Reflect.get(target, prop, receiver);
  }
});

// ============================================================================
// TASK 13: ADVANCED SETTINGS SEARCH TYPES, PRESETS & EVALUATOR ENGINE
// ============================================================================

export type SettingsSearchScope = 'all' | 'current_category' | 'section_names' | 'individual_settings' | 'label' | 'description' | 'key' | 'category' | 'tags';

export type SettingsStateFilter =
  | 'modified'
  | 'default'
  | 'locked'
  | 'overridden'
  | 'system'
  | 'custom'
  | 'smart_managed'
  | 'inert'
  | 'active'
  | 'conflicted'
  | 'has_warning'
  | 'basic_only'
  | 'advanced_only'
  | 'experimental'
  | 'restart_required'
  | 'preset_controlled'
  | 'unsaved';

export type SettingsFeatureFilter =
  | 'ux_assist'
  | 'ai_behavior'
  | 'team_brain'
  | 'economy'
  | 'loans_credit'
  | 'sabotage'
  | 'investments'
  | 'regional_control'
  | 'negotiations'
  | 'automation'
  | 'governance'
  | 'replay_safety'
  | 'diagnostics'
  | 'accessibility'
  | 'appearance'
  | 'notifications'
  | 'win_conditions'
  | 'action_limits';

export type SettingsAvailabilityFilter =
  | 'all_modes'
  | 'live_match_only'
  | 'pre_match_only'
  | 'singleplayer'
  | 'multiplayer'
  | 'co_pilot_active'
  | 'overseer_active'
  | 'sandbox_only'
  | 'developer_only'
  | 'unlocked_by_career'
  | 'requires_ux_pack'
  | 'requires_team_mode';

export interface SettingsSearchFilterPreset {
  id: string;
  name: string;
  description: string;
  scope?: SettingsSearchScope;
  stateFilters?: SettingsStateFilter[];
  featureFilters?: SettingsFeatureFilter[];
  availabilityFilters?: SettingsAvailabilityFilter[];
  query?: string;
}

export const BUILT_IN_SETTINGS_SEARCH_PRESETS: SettingsSearchFilterPreset[] = [
  { id: 'modified_preset', name: 'Modified Settings', description: 'Settings changed from default values', stateFilters: ['modified'] },
  { id: 'ai_controls_preset', name: 'AI & Brain Controls', description: 'AI difficulty, personalities, and team brain', featureFilters: ['ai_behavior', 'team_brain'] },
  { id: 'economy_loans_preset', name: 'Economy & Loans', description: 'Cash, treasury, loans, and credit score', featureFilters: ['economy', 'loans_credit'] },
  { id: 'inert_warnings_preset', name: 'Inert / Sub-Setting Warnings', description: 'Sub-settings disabled by master switches', stateFilters: ['inert', 'has_warning'] },
  { id: 'smart_managed_preset', name: 'Smart Managed Settings', description: 'Settings controlled by Smart Settings profile', stateFilters: ['smart_managed'] },
  { id: 'conflicts_preset', name: 'Conflicts & Violations', description: 'Settings with active dependency or conflict rules', stateFilters: ['conflicted'] },
  { id: 'accessibility_visuals_preset', name: 'Accessibility & Visuals', description: 'Theme, density, focus trapping, and motion', featureFilters: ['accessibility', 'appearance'] },
  { id: 'replay_safety_preset', name: 'Replay & Safety', description: 'Determinism, activity ledger, and pipeline inspector', featureFilters: ['replay_safety', 'diagnostics'] },
  { id: 'automation_copilot_preset', name: 'Automation & Co-Pilot', description: 'Player automation and AI action approval', featureFilters: ['automation'], availabilityFilters: ['co_pilot_active'] },
  { id: 'governance_overseer_preset', name: 'Governance & Overseer', description: 'Economy governor, strategic command, and auditor', featureFilters: ['governance'], availabilityFilters: ['overseer_active'] },
  { id: 'quick_setup_defaults_preset', name: 'Quick Setup Defaults', description: 'Essential game parameters and win conditions', featureFilters: ['win_conditions', 'action_limits'] },
  { id: 'advanced_options_preset', name: 'Advanced Options Only', description: 'Advanced system switches and matrices', stateFilters: ['advanced_only'] },
  { id: 'unsaved_edits_preset', name: 'Unsaved Draft Edits', description: 'Draft settings pending apply', stateFilters: ['unsaved'] },
  { id: 'sabotage_competition_preset', name: 'Sabotage & Competition', description: 'Sabotage, wagers, and regional standing', featureFilters: ['sabotage', 'regional_control'] },
  { id: 'live_match_available_preset', name: 'Live Match Available', description: 'Settings editable during live match', availabilityFilters: ['live_match_only'] },
  { id: 'pre_match_setup_preset', name: 'Pre-Match Setup Only', description: 'Settings configurable before game start', availabilityFilters: ['pre_match_only'] },
  { id: 'experimental_preset', name: 'Experimental Features', description: 'Experimental or beta features', stateFilters: ['experimental'] }
];

export function evalSettingsSearchFilter(
  entry: SettingsHubSearchEntry,
  query: string,
  scope: SettingsSearchScope = 'all',
  stateFilters: SettingsStateFilter[] = [],
  featureFilters: SettingsFeatureFilter[] = [],
  availabilityFilters: SettingsAvailabilityFilter[] = [],
  gameSettings?: GameSettingsState,
  draftSettings?: Partial<GameSettingsState> | null,
  depReport?: any,
  isLiveMatch: boolean = false
): boolean {
  const q = (query || '').trim().toLowerCase();
  if (q.length > 0) {
    const tokens = q.split(/\s+/).filter(Boolean);
    let haystack = '';
    const rawKey = entry.key || entry.id;
    const humanizedKey = humanizeSettingKey(rawKey);

    switch (scope) {
      case 'label':
        haystack = (entry.label || '').toLowerCase();
        break;
      case 'description':
        haystack = (entry.description || '').toLowerCase();
        break;
      case 'key':
        haystack = `${rawKey} ${humanizedKey}`.toLowerCase();
        break;
      case 'category':
      case 'current_category':
        haystack = `${entry.category || ''} ${entry.tab || ''} ${SETTINGS_HUB_TAB_LABELS[entry.tab] || ''}`.toLowerCase();
        break;
      case 'section_names':
        haystack = `${entry.sectionTitle || ''} ${entry.sectionId || ''} ${entry.title || ''} ${entry.isSection ? entry.label || '' : ''}`.toLowerCase();
        break;
      case 'individual_settings':
        haystack = `${entry.label || ''} ${rawKey} ${humanizedKey} ${entry.description || ''}`.toLowerCase();
        break;
      case 'tags':
        haystack = (entry.tags || []).join(' ').toLowerCase();
        break;
      case 'all':
      default:
        haystack = `${entry.id} ${rawKey} ${humanizedKey} ${entry.label} ${entry.description || ''} ${entry.keywords || ''} ${entry.tags ? entry.tags.join(' ') : ''} ${SETTINGS_HUB_TAB_LABELS[entry.tab] || ''} ${entry.sectionTitle || ''} ${entry.sectionId || ''}`.toLowerCase();
        break;
    }

    const matchesAllTokens = tokens.every(token => haystack.includes(token));
    if (!matchesAllTokens) return false;
  }

  if (!q && stateFilters.length === 0 && featureFilters.length === 0 && availabilityFilters.length === 0) {
    return true;
  }

  const keyStr = entry.key || entry.id;
  const currentSettingsObj = (draftSettings && Object.keys(draftSettings).length > 0)
    ? { ...gameSettings, ...draftSettings }
    : gameSettings;

  const defaultVal = DEFAULT_GAME_SETTINGS[keyStr as keyof GameSettingsState];
  const curVal = currentSettingsObj ? (currentSettingsObj as any)[keyStr] : undefined;
  const isModified = defaultVal !== undefined && curVal !== undefined && (typeof settingsValuesEqual === 'function' ? !settingsValuesEqual(curVal, defaultVal) : curVal !== defaultVal);

  if (stateFilters.length > 0) {
    const matchesState = stateFilters.every(sf => {
      switch (sf) {
        case 'modified':
          return isModified;
        case 'default':
          return !isModified;
        case 'locked':
          return Boolean(entry.isSmartManaged || (gameSettings?.smartSettingsProfile?.lockedSettingKeys || []).includes(keyStr as keyof GameSettingsState));
        case 'overridden':
          return (gameSettings?.smartSettingsProfile?.manualOverrides || []).some(o => o.settingKey === keyStr);
        case 'system':
          return entry.tab === 'oversight' || entry.tab === 'replayDiag';
        case 'custom':
          return isModified;
        case 'smart_managed':
          return Boolean(entry.isSmartManaged || (typeof isSmartSettingsManagedKey === 'function' && isSmartSettingsManagedKey(keyStr)));
        case 'inert':
          return Boolean(depReport && depReport.violations && depReport.violations.some((v: any) => v.settingKey === keyStr));
        case 'active':
          return curVal === true || (typeof curVal === 'number' && curVal > 0) || (typeof curVal === 'string' && curVal !== 'classic' && curVal !== 'off');
        case 'conflicted':
          return Boolean(depReport && depReport.conflicts && depReport.conflicts.some((c: any) => c.settingA === keyStr || c.settingB === keyStr));
        case 'has_warning':
          return Boolean(depReport && ((depReport.violations && depReport.violations.some((v: any) => v.settingKey === keyStr)) || (depReport.conflicts && depReport.conflicts.some((c: any) => c.settingA === keyStr || c.settingB === keyStr))));
        case 'basic_only':
          return !entry.advancedOnly;
        case 'advanced_only':
          return Boolean(entry.advancedOnly);
        case 'experimental':
          return Boolean((entry.chips || []).includes('Experimental') || (entry.tags || []).includes('Experimental') || (entry.chips || []).includes('Extreme'));
        case 'restart_required':
          return Boolean(entry.tab === 'quickSetup' || keyStr === 'totalDays' || keyStr === 'winCondition');
        case 'preset_controlled':
          return Boolean(gameSettings?.settingsPresetsEnabled); // V10.1 (SECTION 20BG): presets show whenever "Settings Presets" is on
        case 'unsaved':
          if (!draftSettings) return false;
          const appliedVal = gameSettings ? (gameSettings as any)[keyStr] : undefined;
          const draftVal = (draftSettings as any)[keyStr];
          return draftVal !== undefined && (typeof settingsValuesEqual === 'function' ? !settingsValuesEqual(draftVal, appliedVal) : draftVal !== appliedVal);
        default:
          return true;
      }
    });
    if (!matchesState) return false;
  }

  if (featureFilters.length > 0) {
    const entryTags = entry.tags || [];
    const entryTab = entry.tab;
    const matchesFeature = featureFilters.some(ff => {
      switch (ff) {
        case 'ux_assist':
          return entryTab === 'interfaceAcc' || entryTags.includes('UX') || entryTags.includes('Presets');
        case 'ai_behavior':
          return entryTab === 'aiTeams' || entryTags.includes('AI');
        case 'team_brain':
          return entryTags.includes('Team Mode') || entry.keywords.includes('brain');
        case 'economy':
          return entryTab === 'economy' || entryTags.includes('Economy');
        case 'loans_credit':
          return entryTags.includes('Loans') || entry.keywords.includes('loan');
        case 'sabotage':
          return entryTags.includes('Sabotage') || entry.keywords.includes('sabotage');
        case 'investments':
          return entryTags.includes('Economy') || entry.keywords.includes('investment');
        case 'regional_control':
          return entryTab === 'competition' || entryTags.includes('Travel');
        case 'negotiations':
          return entry.keywords.includes('negotiation');
        case 'automation':
          return entryTab === 'automation' || entryTags.includes('Automation');
        case 'governance':
          return entryTab === 'oversight' || entryTags.includes('Core');
        case 'replay_safety':
          return entryTab === 'replayDiag' || entryTags.includes('Replay');
        case 'diagnostics':
          return entryTags.includes('Diagnostics');
        case 'accessibility':
          return entryTags.includes('Accessibility');
        case 'appearance':
          return keyStr === 'teamOverviewDensity' || entry.keywords.includes('theme') || entry.keywords.includes('appearance');
        case 'notifications':
          return entryTags.includes('Notifications') || entry.keywords.includes('notification');
        case 'win_conditions':
          return keyStr === 'winCondition' || entry.tab === 'quickSetup';
        case 'action_limits':
          return keyStr === 'actionLimitsEnabled' || entry.keywords.includes('action limit');
        default:
          return true;
      }
    });
    if (!matchesFeature) return false;
  }

  if (availabilityFilters.length > 0) {
    const matchesAvailability = availabilityFilters.some(af => {
      switch (af) {
        case 'all_modes':
          return true;
        case 'live_match_only':
          return isLiveMatch;
        case 'pre_match_only':
          return !isLiveMatch || keyStr === 'totalDays' || keyStr === 'winCondition';
        case 'singleplayer':
          return true;
        case 'multiplayer':
          return Boolean(gameSettings?.teamModeAiSystemsEnabled);
        case 'co_pilot_active':
          return Boolean(gameSettings?.coPilotSettings?.coPilotEnabled || gameSettings?.humanAutomationEnabled);
        case 'overseer_active':
          return Boolean(gameSettings?.teamAiOverseerSystemEnabled);
        case 'sandbox_only':
          return Boolean(gameSettings?.balanceLabSandboxMode);
        case 'developer_only':
          return Boolean(entry.advancedOnly || entry.tags?.includes('Diagnostics'));
        case 'unlocked_by_career':
          return true;
        case 'requires_ux_pack':
          return Boolean(gameSettings?.uxAssistPackEnabled);
        case 'requires_team_mode':
          return Boolean(gameSettings?.teamModeAiSystemsEnabled);
        default:
          return true;
      }
    });
    if (!matchesAvailability) return false;
  }

  return true;
}

export type SettingsPresetId =
  | 'classic'
  | 'beginnerFriendly'
  | 'strategic'
  | 'chaosMode'
  | 'aiSandbox'
  | 'hardcoreEconomy'
  | 'teamSimulation'
  | 'overseerFullAutonomy'
  | 'overseerShadowOnly'
  | 'overseerCautiousAdaptive'
  | 'overseerAggressiveCommand';

export interface SettingsPresetConfig {
  label: string;
  description: string;
  settings: Partial<GameSettingsState>;
  aiDifficulty?: keyof typeof AI_DIFFICULTY_PROFILES;
}

export const SETTINGS_PRESETS: Record<SettingsPresetId, SettingsPresetConfig> = {
  classic: {
    label: 'Classic',
    description: 'Current default experience with UX assist and advanced systems mostly off.',
    settings: {
      uxAssistPackEnabled: false,
      simplifiedActionBarEnabled: false,
      disabledActionFeedbackEnabled: false,
      interactiveMapEnabled: false,
      winConditionCoachEnabled: false,
      settingsPresetsEnabled: false,
      groupedInventoryCardsEnabled: false,
      teamModeAiSystemsEnabled: false,
      teamModeAiSystemProfile: 'classic',
      teamBrainV63Enabled: false,
      teamBrainModeV63: 'classic',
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
      teamBrainRiskScaling: 1.0,
      investmentsEnabled: false,
      equipmentShopEnabled: false,
      sabotageEnabled: false,
      advancedLoansEnabled: false,
      creditScoreEnabled: false,
      loanEventsEnabled: false,
      adaptiveAiEnabled: false,
      decisionTransparencyEnabled: false
    },
    aiDifficulty: 'medium'
  },
  beginnerFriendly: {
    label: 'Beginner Friendly',
    description: 'Enables guided UX, lower AI pressure, and clearer feedback.',
    settings: {
      uxAssistPackEnabled: true,
      simplifiedActionBarEnabled: true,
      disabledActionFeedbackEnabled: true,
      interactiveMapEnabled: true,
      winConditionCoachEnabled: true,
      groupedInventoryCardsEnabled: true,
      aiPlanningDepth: 1,
      aiFairnessLevel: 0.55,
      aiPersonalityVariance: 0.15,
      adaptiveAiEnabled: false
    },
    aiDifficulty: 'easy'
  },
  strategic: {
    label: 'Strategic',
    description: 'Adds planning help while keeping the economy readable.',
    settings: {
      uxAssistPackEnabled: true,
      winConditionCoachEnabled: true,
      groupedInventoryCardsEnabled: true,
      interactiveMapEnabled: true,
      aiUsesMarketModifiers: true,
      aiAffectsEconomy: true,
      aiEconomyInteractionWeight: 1.25,
      investmentsEnabled: true
    },
    aiDifficulty: 'hard'
  },
  chaosMode: {
    label: 'Chaos Mode',
    description: 'Volatile systems, sabotage, and comeback pressure.',
    settings: {
      sabotageEnabled: true,
      dynamicWagerEnabled: true,
      doubleOrNothingEnabled: true,
      aiUsesMarketModifiers: true,
      aiAffectsEconomy: true,
      aiSpecialAbilitiesEnabled: true,
      adaptiveAiEnabled: true,
      adaptiveAiRubberBanding: true,
      adaptiveAiRiskBias: 1.6,
      adaptiveAiDisruptionBias: 1.6,
      adaptiveAiAggressionMultiplier: 1.4
    },
    aiDifficulty: 'hard'
  },
  aiSandbox: {
    label: 'AI Sandbox',
    description: 'Turns on AI transparency, logs, deterministic analysis tools, and adaptive AI.',
    settings: {
      decisionTransparencyEnabled: true,
      decisionTransparencyMultiAiOverviewEnabled: true,
      decisionTransparencyShowPerAiMiniCards: true,
      adaptiveAiEnabled: true,
      adaptiveAiShowDecisionTransparency: true,
      priorityTransparencyEnabled: true,
      aiDeterministic: true,
      teamModeAiSystemsEnabled: true
    },
    aiDifficulty: 'medium'
  },
  hardcoreEconomy: {
    label: 'Hardcore Economy',
    description: 'Loans, credit pressure, tougher money decisions, and less comeback help.',
    settings: {
      advancedLoansEnabled: true,
      advancedLoansAccessMode: 'both',
      creditScoreEnabled: true,
      loanEventsEnabled: true,
      earlyRepaymentEnabled: true,
      loanRefinancingEnabled: true,
      defaultPenaltyMultiplier: 1.5,
      interestAccrualRate: 1.4,
      adaptiveAiEnabled: false,
      adaptiveAiRubberBanding: false,
      aiFairnessLevel: 0.9
    },
    aiDifficulty: 'hard'
  },
  teamSimulation: {
    label: 'Team Simulation',
    description: 'Coordinated Team Mode AI with objectives, support, directives, and transparency.',
    settings: {
      teamModeAiSystemsEnabled: true,
      teamModeAiSystemProfile: 'role_based',
      teammatePerformanceSyncEnabled: true,
      directiveStrength: 'high',
      aiWinConditionSpendingEnabled: true,
      aiWinConditionAdaptationV2Enabled: true,
      aiRegionsMajorityRushEnabled: true,
      negotiationMode: true,
      decisionTransparencyEnabled: true,
      decisionTransparencyVisibilityScope: 'all_modes',
      decisionTransparencyShowTeamAdaptiveSource: true,
      priorityTransparencyEnabled: true
    },
    aiDifficulty: 'hard'
  },
  // Team AI Overseer System Phase O10 (GD6): pure Partial<GameSettingsState> bags of Overseer-
  // prefixed keys only — zero changes needed to applySettingsPreset or the presets UI.
  overseerFullAutonomy: {
    label: 'Overseer: Full Autonomy',
    description: 'Both Strategic Command and Adaptive Overseer run autonomously, with an aggressive Strategic Command personality.',
    settings: {
      teamCompetitiveAiEnabled: true,
      teamAiOverseerSystemEnabled: true,
      teamAiStrategicCommandEnabled: true,
      teamAiStrategicCommandAuthorityMode: 'autonomous',
      teamAiStrategicCommandInterventionsEnabled: true,
      teamAiStrategicCommandPersonality: 'aggressive',
      teamAiAdaptiveOverseerEnabled: true,
      teamAiAdaptiveOverseerAuthorityMode: 'autonomous',
      teamAiAdaptiveOverseerPersonality: 'balanced'
    }
  },
  overseerShadowOnly: {
    label: 'Overseer: Shadow / Observe Only',
    description: 'Both modules compute and log their diagnoses daily, but never change any AI decision or setting.',
    settings: {
      teamCompetitiveAiEnabled: true,
      teamAiOverseerSystemEnabled: true,
      teamAiStrategicCommandEnabled: true,
      teamAiStrategicCommandAuthorityMode: 'shadow',
      teamAiStrategicCommandInterventionsEnabled: false,
      teamAiAdaptiveOverseerEnabled: true,
      teamAiAdaptiveOverseerAuthorityMode: 'shadow'
    }
  },
  overseerCautiousAdaptive: {
    label: 'Overseer: Cautious Adaptive Policy',
    description: 'Adaptive Overseer runs in Advisory mode with a cautious personality — proposes fewer, higher-bar overlay changes for manual review.',
    settings: {
      teamCompetitiveAiEnabled: true,
      teamAiOverseerSystemEnabled: true,
      teamAiAdaptiveOverseerEnabled: true,
      teamAiAdaptiveOverseerAuthorityMode: 'advisory',
      teamAiAdaptiveOverseerPersonality: 'cautious'
    }
  },
  overseerAggressiveCommand: {
    label: 'Overseer: Aggressive Strategic Command',
    description: 'Strategic Command runs in Approval mode with an aggressive personality — higher spending caps, shorter directive cycles, all routed through the approval queue.',
    settings: {
      teamCompetitiveAiEnabled: true,
      teamAiOverseerSystemEnabled: true,
      teamAiStrategicCommandEnabled: true,
      teamAiStrategicCommandAuthorityMode: 'approval',
      teamAiStrategicCommandInterventionsEnabled: true,
      teamAiStrategicCommandPersonality: 'aggressive'
    }
  }
};

export function getActionDisabledReason(actionId: string, context: ActionContext): string | null {
  const {
    isPlayerTurn,
    isCompetitiveMode,
    isTeamMode,
    isShopRegion,
    player,
    selectedMode,
    settings,
    day,
    totalDays,
    activeDebuffs,
    availableChallenges,
    inventoryCount
  } = context;

  if (!isPlayerTurn && actionId !== 'settings' && actionId !== 'help' && actionId !== 'history' && actionId !== 'progress') {
    return 'Only available on your turn';
  }

  const totalAvailableActions = (settings.playerActionsPerDay || 0) + (player?.overrideActionsGranted || 0);
  const apCost = getActionPointCost(actionId, settings, false);
  if (settings.actionLimitsEnabled && actionId !== 'endTurn') {
    if (apCost > 0 && player.actionsUsedThisTurn >= totalAvailableActions) {
      return settings.allowActionOverride ? 'Action limit reached' : 'Action limit reached';
    }
  }

  switch (actionId) {
    case 'travel':
      if (settings.sabotageEnabled && isTravelBlocked(activeDebuffs)) return 'Travel blocked by Customs Hold';
      return null;
    case 'challenges':
      if (!availableChallenges || availableChallenges.length === 0) return 'No challenges available here';
      if (player.money < MINIMUM_WAGER) return `Need $${MINIMUM_WAGER - player.money} more`;
      return null;
    case 'market':
      if (inventoryCount <= 0) return 'No resources to sell';
      return null;
    case 'resourceMarket':
      if (inventoryCount >= MAX_INVENTORY) return 'Inventory full';
      return null;
    case 'workshop': {
      const craftable = CRAFTING_RECIPES.some(recipe => actorCanCraftRecipe(player.inventory, recipe));
      if (!craftable) return 'No craftable recipes';
      if (inventoryCount >= MAX_INVENTORY) return 'Inventory full';
      return null;
    }
    case 'shop':
      if (!settings.equipmentShopEnabled) return 'Equipment shop disabled';
      if (!isShopRegion) return 'Only available in shop regions';
      return null;
    case 'loans':
      if (!settings.advancedLoansEnabled || settings.advancedLoansAccessMode === 'ai_only') return 'Loans disabled for player';
      return null;
    case 'sabotage':
      if (!settings.sabotageEnabled) return 'Sabotage disabled';
      if (!isCompetitiveMode) return 'Only available in AI modes';
      return null;
    case 'negotiations':
      if (!settings.negotiationMode) return 'Negotiation mode disabled';
      return null;
    case 'investments':
      if (!settings.investmentsEnabled) return 'Investments disabled';
      return null;
    case 'endTurn':
      if (day >= totalDays) return 'Game has ended';
      return null;
    case 'teamAiSystems':
      if (!isTeamMode) return 'Requires Team Mode';
      if (!settings.teamModeAiSystemsEnabled) return 'Team Mode AI systems disabled';
      return null;
    case 'aiOnly':
      if (selectedMode !== 'ai' && selectedMode !== 'grand_tour' && !isTeamMode) return 'Only available in AI modes';
      return null;
    default:
      return null;
  }
}

const formatCoachMetricValue = (metric: WinMetric, value: number) => {
  return WIN_METRIC_PROFILES[metric]?.formatCoachValue(value) ?? `$${Math.round(value).toLocaleString('en-AU')}`;
};

export function getWinConditionProgressSummary(context: WinConditionContext): WinConditionSummary {
  const daysRemaining = Math.max(0, context.totalDays - context.day);
  const delta = context.playerValue - context.opponentValue;
  const absGap = Math.abs(delta);
  const metricLabel = WIN_METRIC_LABELS[context.winCondition] || 'Score';
  const leaderLabel = delta === 0 ? 'Nobody' : delta > 0 ? context.playerLabel : context.opponentLabel;
  const urgency: WinConditionSummary['urgency'] = daysRemaining <= 5 || absGap > Math.max(800, context.opponentValue * 0.25)
    ? 'high'
    : daysRemaining <= 12 || absGap > Math.max(350, context.opponentValue * 0.1)
      ? 'medium'
      : 'low';
  const statusLine = delta === 0
    ? `${context.playerLabel} and ${context.opponentLabel} are tied on ${metricLabel}.`
    : `${leaderLabel} is leading on ${metricLabel}.`;
  const gapLine = delta === 0
    ? 'Score gap: tied.'
    : delta > 0
      ? `You are leading by ${formatCoachMetricValue(context.winCondition, absGap)}.`
      : `You are behind by ${formatCoachMetricValue(context.winCondition, absGap)}.`;
  const recommendation = WIN_METRIC_PROFILES[context.winCondition]?.getCoachRecommendation(delta, context)
    ?? 'Focus on increasing your primary win metric.';

  return {
    title: context.isTeamMode ? 'Team Win-Condition Coach' : 'Win-Condition Coach',
    statusLine,
    gapLine,
    // V9.9 (SECTION 20AS): "1 day remaining" is the last day played — say so.
    timeLine: daysRemaining === 1 ? 'Final day: the match ends when this day ends.' : `${daysRemaining} ${daysRemaining === 1 ? 'day' : 'days'} remaining.`,
    recommendation,
    urgency
  };
}

// ============================================================================
// PLAYER INTENT LAYER — orchestration above existing systems (no RNG, no new executor)
// ============================================================================

export function countActorInventoryItem(inventory: unknown, item: string): number {
  if (!Array.isArray(inventory) || !item) return 0;
  return inventory.filter((entry: any) => entry === item || entry?.name === item || entry?.id === item).length;
}

export function actorHasEquipment(actor: any, equipmentName: string): boolean {
  if (!actor || !equipmentName) return false;
  const eq = actor.equipment;
  if (Array.isArray(eq) && eq.some((e: any) => e === equipmentName || e?.name === equipmentName || e?.id === equipmentName)) return true;
  const items = actor.inventory;
  return countActorInventoryItem(items, equipmentName) > 0;
}

export function actorCanCraftRecipe(inventory: unknown, recipe: { inputs?: Record<string, number | undefined> } | null | undefined): boolean {
  if (!recipe?.inputs) return false;
  return Object.entries(recipe.inputs).every(([resource, count]) => countActorInventoryItem(inventory, resource) >= Number(count));
}

export function contractObjectivesDone(contract: any): boolean {
  const objs: any[] = Array.isArray(contract?.objectives) ? contract.objectives : [];
  const mandatory = objs.filter(o => o && o.isMandatory !== false);
  return mandatory.length === 0 || mandatory.every(o => o.completed === true || (typeof o.targetValue === 'number' && (o.currentProgress || 0) >= o.targetValue));
}

export function contractAcceptBlocker(contract: any, actor: any, gameState?: any, settingsIn?: any): string | null {
  if (!contract) return 'No contract selected';
  const req = contract.requirements || {};
  const cash = typeof actor?.money === 'number' ? actor.money : 0;
  // V9.1: a requirement tied to a system the match has switched OFF can never be met (no shop → no equipment,
  // no standing system → standing stays 0), which made those contracts dead content. Such requirements are
  // waived — only when the settings say the system is off (unknown settings keep the requirement).
  const settings = settingsIn || gameState?.gameSettings || null;
  const shopOff = settings ? settings.equipmentShopEnabled === false : false;
  const standingOff = settings ? settings.regionalStandingEnabled === false : false;
  if (typeof req.requiredMoney === 'number' && cash < req.requiredMoney) {
    return `Contract requires $${req.requiredMoney.toLocaleString('en-AU')} (have $${cash.toLocaleString('en-AU')})`;
  }
  const missingEq = !shopOff && Array.isArray(req.requiredEquipment) ? req.requiredEquipment.filter((e: string) => !actorHasEquipment(actor, e)) : [];
  if (missingEq.length) return `Contract requires equipment: ${missingEq.join(', ')}`;
  if (!standingOff && typeof req.minRegionalStanding === 'number' && req.minRegionalStanding > 0) {
    const regionId = contract.issuingRegionId || actor?.currentRegion;
    let standing = 0;
    if (typeof getActorRegionalStanding === 'function' && gameState && actor?.id) {
      standing = getActorRegionalStanding(gameState, String(actor.id), regionId);
    } else if (actor?.regionalStanding && regionId) {
      standing = Number(actor.regionalStanding[regionId] || 0);
    }
    if (standing < req.minRegionalStanding) {
      return `Contract requires ${req.minRegionalStanding} regional standing (have ${standing})`;
    }
  }
  if (req.requiredResources && typeof req.requiredResources === 'object') {
    const missingRes = Object.entries(req.requiredResources as Record<string, number>)
      .filter(([res, qty]) => countActorInventoryItem(actor?.inventory, res) < Number(qty))
      .map(([res, qty]) => `${qty} ${res}`);
    if (missingRes.length) return `Contract requires resources: ${missingRes.join(', ')}`;
  }
  return null;
}

export function getIntentPresentationLevel(settings?: any): SettingsExperienceLevel {
  const level = settings?.smartSettingsProfile?.interfaceLevel;
  if (level === 'simple' || level === 'guided' || level === 'advanced' || level === 'expert') return level;
  return 'guided';
}

export function usesGuidedIntentChrome(settings?: any): boolean {
  const level = getIntentPresentationLevel(settings);
  return level === 'simple' || level === 'guided';
}

export function resolveIntentActor(state: any, actorHint?: any): any {
  if (actorHint && typeof actorHint === 'object') return actorHint;
  const currentId = state?.currentActorId || state?.humanPlayerId || 'player';
  return state?.actorsById?.[currentId] || state?.player || actorHint || {};
}

export function listRegionalContracts(state: any): any[] {
  const raw = state?.regionalContracts || state?.gameState?.regionalContracts || {};
  return Object.values(raw || {}).filter(Boolean);
}

export function findActiveAssignedContract(state: any, actor: any): any | null {
  const actorId = actor?.id;
  return listRegionalContracts(state).find((c: any) => c.status === 'active' && (c.assignedActorId === actorId || !c.assignedActorId)) || null;
}

export function navAction(target: IntentNavTarget, label: string, extra?: Partial<IntentNavAction>): IntentNavAction {
  return { id: `nav_${target}`, label, target, ...extra };
}

export function makeRequirement(id: string, label: string, satisfied: boolean, extras?: Partial<ObjectiveRequirement>): ObjectiveRequirement {
  return { id, label, satisfied, ...extras };
}

export function createGameExplanation(input: {
  whatHappened: string;
  why?: string;
  whatChanged?: string;
  next?: string;
  navigation?: IntentNavAction[];
  sourceSystem?: string;
}): GameExplanation {
  return {
    whatHappened: input.whatHappened || 'Something happened.',
    why: input.why || 'The current game rules produced this outcome.',
    whatChanged: input.whatChanged || 'See the current status for details.',
    next: input.next || 'Review your current goal and recommended actions.',
    navigation: input.navigation,
    sourceSystem: input.sourceSystem
  };
}

export function mapAssistanceLevelToProfilePatch(level: AssistanceLevel): Partial<SmartSettingsProfile> {
  switch (level) {
    case 'off':
      return { assistanceLevel: 'off', coPilotMode: 'off', guardianLevel: 'off', automation: 'manual', guidance: 'minimal' };
    case 'guide':
      return { assistanceLevel: 'guide', coPilotMode: 'advisor', guardianLevel: 'critical_only', automation: 'recommendations', guidance: 'guided' };
    case 'assist':
      return { assistanceLevel: 'assist', coPilotMode: 'active_assistant', guardianLevel: 'major_mistakes', automation: 'assisted', guidance: 'guided' };
    case 'copilot':
      return { assistanceLevel: 'copilot', coPilotMode: 'takeover_requested', guardianLevel: 'major_mistakes', automation: 'assisted', guidance: 'important_only' };
    case 'autonomous':
      return { assistanceLevel: 'autonomous', coPilotMode: 'autonomous_takeover', guardianLevel: 'major_mistakes', automation: 'mostly_automatic', guidance: 'important_only' };
    default:
      return { assistanceLevel: 'off', coPilotMode: 'off', guardianLevel: 'off', automation: 'manual', guidance: 'minimal' };
  }
}

export function mapAssistanceLevelFromProfile(profile?: Partial<SmartSettingsProfile> | null, settings?: any): AssistanceLevel {
  if (profile?.assistanceLevel && ['off', 'guide', 'assist', 'copilot', 'autonomous'].includes(profile.assistanceLevel)) {
    return profile.assistanceLevel;
  }
  const runtimeEnabled = settings?.coPilotEnabled === true || settings?.coPilotSettings?.coPilotEnabled === true || settings?.coPilotSettings?.enabled === true;
  const conceptual = typeof mapTechnicalSettingsToConceptualMode === 'function'
    ? mapTechnicalSettingsToConceptualMode(runtimeEnabled, settings?.coPilotSettings?.authorityMode || settings?.coPilotAuthorityMode || profile?.coPilotMode)
    : (profile?.coPilotMode || 'off');
  if (!runtimeEnabled && (!profile?.enabled || conceptual === 'off' || !profile?.coPilotMode)) return 'off';
  switch (conceptual) {
    case 'advisor': return 'guide';
    case 'active_assistant': return 'assist';
    case 'takeover_requested': return 'copilot';
    case 'autonomous_takeover': return 'autonomous';
    default: return 'off';
  }
}

export function applyAssistanceLevelToProfile(profile: SmartSettingsProfile, level: AssistanceLevel): SmartSettingsProfile {
  return {
    ...profile,
    ...mapAssistanceLevelToProfilePatch(level),
    enabled: level !== 'off' ? true : profile.enabled,
    experienceStyle: 'custom',
    customOverridesDetected: true
  };
}

export function deriveRelevantNavigationTarget(need: string): IntentNavAction | null {
  const key = String(need || '').toLowerCase();
  if (!key) return null;
  if (key.includes('steel') || key.includes('craft') || key.includes('workshop') || key.includes('recipe') || key.includes('wool') || key.includes('coal') || key.includes('ingot')) {
    return navAction('workshop', 'Open Workshop');
  }
  if (key.includes('standing') || key.includes('challenge')) return navAction('challenges', 'Show region actions');
  if (key.includes('cash') || key.includes('money') || key.includes('sell') || key.includes('gold') || key.includes('liquidity') || key.includes('bankrupt')) return navAction('market', 'Show cash actions');
  if (key.includes('equipment') || key.includes('shop') || key.includes('pass') || key.includes('kit') || key.includes('gear')) return navAction('shop', 'Open Shop');
  if (key.includes('travel') || key.includes('region') || key.includes('map') || key.includes('antarctic') || key.includes('territory')) return navAction('map', 'Open Map');
  if (key.includes('contract')) return navAction('contracts', 'Open Contract');
  if (key.includes('expedition') || key.includes('relic') || key.includes('ice core')) return navAction('expeditions', 'Open Expeditions');
  if (key.includes('infrastructure') || key.includes('project') || key.includes('grid') || key.includes('park')) return navAction('infrastructure', 'Open Infrastructure');
  if (key.includes('invest')) return navAction('investments', 'Open Investments');
  if (key.includes('loan') || key.includes('credit') || key.includes('debt')) return navAction('loans', 'Open Loans');
  if (key.includes('sabotage')) return navAction('sabotage', 'Open Sabotage');
  if (key.includes('govern')) return navAction('governance', 'Open Governance');
  if (key.includes('help') || key.includes('how do i') || key.includes('ask')) return navAction('ask_game', 'Ask the Game');
  if (key.includes('assistant') || key.includes('co-pilot') || key.includes('copilot') || key.includes('guardian') || key.includes('auto mode') || key.includes('autom')) {
    return navAction('assistant_advanced', 'Open Relevant Assistant Setting', { section: 'aiTeams.coPilot' });
  }
  if (key.includes('replay') || key.includes('analytic')) return navAction('replay', 'Replay & Analytics');
  if (key.includes('diagnos')) return navAction('diagnostics', 'Open Diagnostics');
  if (key.includes('setting')) return navAction('settings', 'Open Settings');
  return null;
}

function findCraftRecipeByOutput(name: string): any | null {
  if (!name) return null;
  const lower = name.toLowerCase();
  return (CRAFTING_RECIPES as any[]).find(r => String(r.output || r.name || '').toLowerCase() === lower || String(r.id || '').toLowerCase() === lower) || null;
}

export function deriveCraftingGoalPath(targetName: string, inventory: unknown, depth = 0, seen: Set<string> = new Set()): GoalPathStep[] {
  if (!targetName || depth > 8 || seen.has(targetName)) {
    return targetName ? [{ id: `unknown_${targetName}`, label: `Unknown: how to acquire ${targetName}`, completed: false, unknown: true }] : [];
  }
  seen.add(targetName);
  if (countActorInventoryItem(inventory, targetName) > 0 || actorHasEquipment({ inventory, equipment: [] }, targetName)) {
    return [{ id: `have_${targetName}`, label: `Have ${targetName}`, completed: true, navigation: navAction('workshop', 'Open Workshop') }];
  }
  const recipe = findCraftRecipeByOutput(targetName);
  if (!recipe) {
    return [{
      id: `acquire_${targetName}`,
      label: `Acquire ${targetName}`,
      completed: false,
      navigation: deriveRelevantNavigationTarget(targetName),
      actionType: 'gather_or_buy',
      parameters: { item: targetName }
    }];
  }
  const inputSteps: GoalPathStep[] = [];
  for (const [resource, qty] of Object.entries(recipe.inputs || {})) {
    const have = countActorInventoryItem(inventory, resource);
    const need = Number(qty);
    if (have >= need) {
      inputSteps.push({ id: `res_${resource}`, label: `${need} ${resource}`, completed: true });
    } else {
      const nested = deriveCraftingGoalPath(resource, inventory, depth + 1, seen);
      const remaining = need - have;
      inputSteps.push({
        id: `res_${resource}`,
        label: `Acquire ${remaining} ${resource}`,
        detail: have > 0 ? `Have ${have} / ${need}` : undefined,
        completed: false,
        navigation: deriveRelevantNavigationTarget(resource)
      });
      for (const step of nested) {
        if (!step.completed && step.id !== `acquire_${resource}` && step.id !== `have_${resource}`) inputSteps.push(step);
      }
    }
  }
  inputSteps.push({
    id: `craft_${recipe.id}`,
    label: `Craft ${recipe.output || recipe.name}`,
    completed: actorCanCraftRecipe(inventory, recipe),
    navigation: navAction('workshop', 'Open Workshop'),
    actionType: 'craft',
    parameters: { recipeId: recipe.id }
  });
  return inputSteps;
}

export function deriveGoalPath(goal: {
  sourceType: ObjectiveSourceType;
  sourceId?: string;
  title?: string;
  targetName?: string;
  regionId?: string;
}, state: any, actor: any, settings?: any): GoalPath {
  const steps: GoalPathStep[] = [];
  const unknownNotes: string[] = [];
  const title = goal.title || 'Goal path';
  const inventory = actor?.inventory;
  const cash = actor?.money || 0;
  const currentRegion = actor?.currentRegion;

  if (goal.sourceType === 'crafting' || goal.targetName) {
    steps.push(...deriveCraftingGoalPath(goal.targetName || goal.sourceId || '', inventory));
  }

  if (goal.sourceType === 'contract' || goal.sourceId) {
    const contract = listRegionalContracts(state).find((c: any) => c.id === goal.sourceId);
    if (contract && (goal.sourceType === 'contract' || !steps.length)) {
      const req = contract.requirements || {};
      if (typeof req.requiredMoney === 'number') {
        steps.push({
          id: 'cash',
          label: `Have $${req.requiredMoney.toLocaleString('en-AU')}`,
          completed: cash >= req.requiredMoney,
          navigation: cash >= req.requiredMoney ? null : navAction('market', 'Show cash actions')
        });
      }
      if (typeof req.minRegionalStanding === 'number') {
        const standing = typeof getActorRegionalStanding === 'function'
          ? getActorRegionalStanding(state, actor?.id, contract.issuingRegionId)
          : 0;
        steps.push({
          id: 'standing',
          label: `${contract.issuingRegionId || 'Region'} standing ${standing} / ${req.minRegionalStanding}`,
          completed: standing >= req.minRegionalStanding,
          navigation: standing >= req.minRegionalStanding ? null : navAction('challenges', 'Show region actions')
        });
      }
      for (const eq of (req.requiredEquipment || [])) {
        const have = actorHasEquipment(actor, eq);
        steps.push({ id: `eq_${eq}`, label: `Acquire ${eq}`, completed: have, navigation: have ? null : navAction('shop', 'Open Shop') });
        if (!have) steps.push(...deriveCraftingGoalPath(eq, inventory));
      }
      if (currentRegion && contract.issuingRegionId && currentRegion !== contract.issuingRegionId) {
        steps.push({
          id: 'travel',
          label: `Travel to ${contract.issuingRegionId}`,
          completed: false,
          navigation: navAction('travel', 'Open Map'),
          actionType: 'travel',
          parameters: { region: contract.issuingRegionId }
        });
      } else if (contract.issuingRegionId) {
        steps.push({ id: 'at_region', label: `Reach ${contract.issuingRegionId}`, completed: currentRegion === contract.issuingRegionId, navigation: navAction('map', 'Open Map') });
      }
      for (const obj of (contract.objectives || [])) {
        const done = obj.completed === true || (typeof obj.targetValue === 'number' && (obj.currentProgress || 0) >= obj.targetValue);
        steps.push({ id: obj.id || obj.description, label: obj.description || obj.type, completed: done });
      }
    } else if (goal.sourceType === 'contract') {
      unknownNotes.push('Unknown: contract data is not available.');
    }
  }

  if (goal.sourceType === 'travel' || (goal.regionId && EXTERNAL_TERRITORIES[goal.regionId])) {
    const dest = goal.regionId || goal.sourceId || '';
    const territory = EXTERNAL_TERRITORIES[dest];
    const region = REGIONS[dest];
    const destName = territory?.name || region?.name || dest;
    if (territory) {
      const unlock = territory.unlockConditions || {};
      const level = actor?.level || actor?.careerLevel || 1;
      steps.push({ id: 'level', label: `Reach Level ${unlock.minLevel || 1}`, completed: level >= (unlock.minLevel || 1) });
      if (unlock.minStanding) {
        const standing = typeof getActorRegionalStanding === 'function' ? getActorRegionalStanding(state, actor?.id, dest) : 0;
        steps.push({ id: 't_standing', label: `Reach ${dest} Standing ${unlock.minStanding}`, completed: standing >= unlock.minStanding, navigation: navAction('challenges', 'Show region actions') });
      }
      for (const eq of (unlock.requiredEquipment || [])) {
        const have = actorHasEquipment(actor, eq);
        steps.push({ id: `t_eq_${eq}`, label: `Acquire ${eq}`, completed: have, navigation: have ? null : navAction('shop', 'Open Shop') });
        if (!have) steps.push(...deriveCraftingGoalPath(eq, inventory));
      }
      const travelCost = territory.travelCost || unlock.minCash || 0;
      steps.push({
        id: 't_cash',
        label: `Save $${travelCost.toLocaleString('en-AU')} travel cost`,
        completed: cash >= travelCost,
        navigation: cash >= travelCost ? null : navAction('market', 'Show cash actions')
      });
    } else if (!region) {
      unknownNotes.push(`Unknown: no travel data for ${dest}.`);
    }
    steps.push({
      id: 'travel_dest',
      label: `Travel to ${destName}`,
      completed: currentRegion === dest,
      navigation: navAction('travel', 'Open Map'),
      actionType: 'travel',
      parameters: { region: dest }
    });
  }

  if (goal.sourceType === 'expedition') {
    const targets = state?.expeditionTargets || (typeof getBuiltinExpeditionTargets === 'function' ? getBuiltinExpeditionTargets() : {});
    const target = targets?.[goal.sourceId || ''] || Object.values(targets || {})[0];
    if (target) {
      if (target.unlockLevel) steps.push({ id: 'ex_level', label: `Reach Level ${target.unlockLevel}`, completed: (actor?.level || 1) >= target.unlockLevel });
      if (target.minStanding) {
        const standing = typeof getActorRegionalStanding === 'function' ? getActorRegionalStanding(state, actor?.id, target.externalTerritoryId) : 0;
        steps.push({ id: 'ex_stand', label: `Standing ${standing} / ${target.minStanding}`, completed: standing >= target.minStanding });
      }
      for (const eq of (target.requiredEquipment || [])) {
        steps.push({ id: `ex_eq_${eq}`, label: `Acquire ${eq}`, completed: actorHasEquipment(actor, eq), navigation: navAction('shop', 'Open Shop') });
      }
      if (target.externalTerritoryId) {
        steps.push(...deriveGoalPath({ sourceType: 'travel', regionId: target.externalTerritoryId, title: target.name }, state, actor, settings).steps);
      }
      steps.push({ id: 'begin_ex', label: 'Begin Expedition', completed: false, navigation: navAction('expeditions', 'Open Expeditions') });
    } else {
      unknownNotes.push('Unknown: expedition target is not in current game data.');
    }
  }

  if (goal.sourceType === 'infrastructure') {
    const projects = state?.infrastructureProjects || {};
    const project = projects?.[goal.sourceId || ''] || Object.values(projects || {}).find((p: any) => p.id === goal.sourceId);
    if (project) {
      steps.push({
        id: 'infra_cash',
        label: `Have $${Number(project.totalCost || 0).toLocaleString('en-AU')}`,
        completed: cash >= (project.totalCost || 0),
        navigation: cash >= (project.totalCost || 0) ? null : navAction('market', 'Show cash actions')
      });
      steps.push({
        id: 'infra_region',
        label: `Reach ${project.regionId || project.stateCode}`,
        completed: currentRegion === project.regionId || currentRegion === project.stateCode,
        navigation: navAction('travel', 'Open Map')
      });
      steps.push({
        id: 'infra_labor',
        label: `Contribute ${project.laborTurnsRequired || 0} labor turns`,
        completed: (project.currentLaborTurnsCompleted || 0) >= (project.laborTurnsRequired || 0),
        navigation: navAction('infrastructure', 'Open Infrastructure')
      });
    } else {
      unknownNotes.push('Unknown: infrastructure project is not loaded.');
    }
  }

  if (goal.sourceType === 'win_condition' || goal.sourceType === 'scenario' || goal.sourceType === 'campaign' || goal.sourceType === 'economy' || goal.sourceType === 'region_control') {
    const live = resolveCurrentObjective(state, settings, actor, {
      id: goal.sourceId || goal.sourceType,
      sourceType: goal.sourceType,
      sourceId: goal.sourceId || goal.sourceType,
      title: goal.title
    });
    if (live && live.requirements.length) {
      for (const req of live.requirements) {
        steps.push({
          id: req.id,
          label: req.label,
          detail: req.howToFix,
          completed: req.satisfied,
          navigation: req.navigation || deriveRelevantNavigationTarget(req.label)
        });
      }
    } else if (!steps.length) {
      unknownNotes.push('Unknown: live objective requirements are not available for this goal.');
    }
  }

  const deduped: GoalPathStep[] = [];
  const seenIds = new Set<string>();
  for (const step of steps) {
    if (seenIds.has(step.id)) continue;
    seenIds.add(step.id);
    deduped.push(step);
  }
  const completedCount = deduped.filter(s => s.completed).length;
  const recommendedNext = deduped.find(s => !s.completed) || null;
  return {
    title,
    steps: deduped.slice(0, 12),
    completedCount,
    totalCount: Math.min(deduped.length, 12),
    recommendedNext,
    unknownNotes
  };
}

function buildWinConditionObjective(state: any, settings: any, actor: any): CurrentObjective | null {
  try {
    const metric = settings?.winCondition || 'money';
    const profile = WIN_METRIC_PROFILES[metric as WinMetric];
    const prices = state?.resourcePrices || state?.markets?.resourcePrices;
    const playerValue = metric === 'netWorth'
      ? calculateNetWorth(actor, prices)
      : metric === 'regions'
        ? (typeof selectControlledRegions === 'function'
          ? selectControlledRegions(state, actor?.teamId || 'player').length
          : Object.keys(state?.regionControlStats?.totalControlled || {}).length)
        : metric === 'challenges'
          ? (Array.isArray(actor?.challengesCompleted) ? actor.challengesCompleted.length : 0)
          : (actor?.money || 0);
    const v99Tour = v99GrandTourView(state, String(actor?.id || 'player')); // V9.9 (SECTION 20AR): Grand Tour is a race for stamps and the finale, and its goal now says so
    const title = v99Tour ? 'Goal: Collect every passport stamp, then win the finale' : (profile?.getGoalText?.(!!state?.selectedMode && String(state.selectedMode).includes('team')) || `Lead on ${metric}`);
    // V9.9 (SECTION 20AR): the match goal is relative (finish ahead), so it has no fixed target and is never "blocked".
    // It used to be measured against an invisible $50,000 ("Currently blocked — 0 / 1 requirements" all match long),
    // and its next step was the "you are ahead" coach line whatever the score ("Protect your cash lead … avoiding
    // risky wagers" while behind) — a sentence whose button opened an empty Sell Market. The next step is now a short
    // action that is true in any position; the score itself is shown by the play screen from the header's numbers.
    const v99Left = actor && settings && typeof settings === 'object' && settings.actionLimitsEnabled !== false && typeof actor.actionsUsedThisTurn === 'number' ? getRemainingActionPoints(actor, settings) : null;
    const v99Step = v99WinObjectiveNextStep(String(metric), actor, state, settings, v99Left);
    const v99Nav = v99Step.target ? navAction(v99Step.target, v99Step.navLabel) : null;
    const req = makeRequirement('win_metric', `${title} (you have ${metric === 'money' || metric === 'netWorth' ? `$${Math.round(playerValue).toLocaleString('en-AU')}` : Math.round(playerValue)})`, false, {
      currentValue: playerValue,
      howToFix: v99Step.detail,
      navigation: v99Nav
    });
    return {
      id: `win_${metric}`,
      sourceType: 'win_condition',
      sourceId: metric,
      title,
      description: v99Tour ? 'Win one challenge in every region for its stamp, then the finale. Stamps decide the race before money does.' : 'Improve your primary win metric before time runs out.',
      priority: 40,
      progress: v99Tour ? { completed: v99Tour.stamps.length + (v99Tour.finalCompleted ? 1 : 0), total: v99Tour.required.length + 1 } : { completed: 0, total: 1 },
      requirements: [req],
      blockers: [],
      recommendedNextStep: { id: 'win_next', label: v99Step.label, detail: v99Step.detail, completed: false, navigation: v99Nav, ...(v99Step.actionType ? { actionType: v99Step.actionType } : {}) },
      completionState: 'active'
    };
  } catch {
    return null;
  }
}

function buildScenarioObjective(state: any, settings: any, actor: any): CurrentObjective | null {
  const scenario = state?.activeScenarioConfig || (settings?.selectedScenarioId && typeof findActiveScenario === 'function'
    ? findActiveScenario(settings.selectedScenarioId, state?.customScenarioBuilder?.savedScenarios)
    : null);
  if (!scenario || !Array.isArray(scenario.objectives) || !scenario.objectives.length) return null;
  if (settings?.scenarioModeEnabled === false && !state?.activeScenarioConfig) return null;
  const context = {
    player: actor,
    aiPlayer: state?.aiPlayer,
    gameState: state,
    gameSettings: settings,
    teamsById: state?.teamsById
  };
  const primaries = scenario.objectives.filter((o: any) => o.isPrimary !== false);
  const list = primaries.length ? primaries : scenario.objectives;
  const progressRows = list.map((obj: ScenarioObjective) => {
    try {
      return evaluateScenarioObjective(obj, context);
    } catch {
      return { objectiveId: obj.id, currentValue: 0, targetValue: obj.targetValue, completed: false, label: obj.label, description: obj.description };
    }
  });
  const incomplete = progressRows.find((p: any) => !p.completed) || progressRows[0];
  if (!incomplete) return null;
  const requirements: ObjectiveRequirement[] = progressRows.map((p: any) => makeRequirement(
    p.objectiveId,
    `${p.label || p.objectiveId}: ${Math.round(p.currentValue)} / ${p.targetValue}`,
    !!p.completed,
    { currentValue: p.currentValue, targetValue: p.targetValue, howToFix: p.completed ? undefined : p.description }
  ));
  const completed = requirements.filter(r => r.satisfied).length;
  return {
    id: incomplete.objectiveId || scenario.id,
    sourceType: 'scenario',
    sourceId: incomplete.objectiveId || scenario.id,
    title: incomplete.label || scenario.title || 'Scenario objective',
    description: incomplete.description || scenario.description || '',
    priority: 90,
    progress: { completed, total: requirements.length },
    requirements,
    blockers: requirements.filter(r => !r.satisfied).map(r => r.label),
    recommendedNextStep: {
      id: 'scenario_next',
      label: incomplete.description || 'Advance the scenario objective',
      completed: !!incomplete.completed,
      navigation: deriveRelevantNavigationTarget(incomplete.description || incomplete.label || '')
    },
    completionState: incomplete.completed ? 'completed' : 'active'
  };
}

function buildCampaignObjective(state: any, settings: any, actor: any): CurrentObjective | null {
  if (!settings?.campaignModeEnabled && !settings?.campaignEngineEnabled) return null;
  const campaign = state?.campaignState;
  if (!campaign || campaign.isCampaignCompleted) return null;
  const chapters = typeof PRESET_CAMPAIGN_CHAPTERS !== 'undefined' ? PRESET_CAMPAIGN_CHAPTERS : [];
  const chapter = chapters.find((c: any) => c.id === campaign.currentChapterId) || chapters[campaign.chapterIndex || 0];
  if (!chapter) return null;
  const objs = chapter.chapterObjectives || chapter.objectives || [];
  if (!objs.length && chapter.scenarioConfig) return buildScenarioObjective({ ...state, activeScenarioConfig: chapter.scenarioConfig }, settings, actor);
  const requirements = objs.map((obj: ChapterObjective) => {
    let current = obj.progress || 0;
    try {
      const mapped: ScenarioObjective = {
        id: obj.id,
        label: obj.description,
        description: obj.description,
        targetType: obj.targetType,
        targetValue: obj.targetValue
      };
      const row = evaluateScenarioObjective(mapped, { player: actor, aiPlayer: state?.aiPlayer, gameState: state, gameSettings: settings });
      current = row.currentValue;
    } catch {
      // keep stored progress
    }
    const done = obj.completed || current >= obj.targetValue;
    return makeRequirement(obj.id, `${obj.description}: ${Math.round(current)} / ${obj.targetValue}`, done, { currentValue: current, targetValue: obj.targetValue });
  });
  const completed = requirements.filter(r => r.satisfied).length;
  const next = requirements.find(r => !r.satisfied);
  return {
    id: chapter.id,
    sourceType: 'campaign',
    sourceId: chapter.id,
    title: chapter.title,
    description: chapter.subtitle || chapter.description,
    priority: 85,
    progress: { completed, total: Math.max(1, requirements.length) },
    requirements,
    blockers: next ? [next.label] : [],
    recommendedNextStep: next ? { id: next.id, label: next.label, completed: false, navigation: deriveRelevantNavigationTarget(next.label) } : null,
    completionState: completed >= requirements.length && requirements.length > 0 ? 'completed' : 'active'
  };
}

function buildContractObjective(state: any, actor: any, contractId?: string): CurrentObjective | null {
  const contract = contractId
    ? listRegionalContracts(state).find((c: any) => c.id === contractId) || null
    : findActiveAssignedContract(state, actor);
  if (!contract) return null;
  const req = contract.requirements || {};
  const acceptMissing = contractAcceptBlocker(contract, actor, state);
  const requirements: ObjectiveRequirement[] = [];
  if (typeof req.requiredMoney === 'number') {
    requirements.push(makeRequirement('cash', `$${req.requiredMoney.toLocaleString('en-AU')} required cash`, (actor?.money || 0) >= req.requiredMoney, {
      navigation: (actor?.money || 0) >= req.requiredMoney ? null : navAction('market', 'Show cash actions')
    }));
  }
  if (typeof req.minRegionalStanding === 'number') {
    const standing = typeof getActorRegionalStanding === 'function' ? getActorRegionalStanding(state, actor?.id, contract.issuingRegionId) : 0;
    requirements.push(makeRequirement('standing', `${contract.issuingRegionId || 'Region'} Standing ${standing} / ${req.minRegionalStanding}`, standing >= req.minRegionalStanding, {
      navigation: standing >= req.minRegionalStanding ? null : navAction('challenges', 'Show region actions')
    }));
  }
  for (const eq of (req.requiredEquipment || [])) {
    const have = actorHasEquipment(actor, eq);
    requirements.push(makeRequirement(`eq_${eq}`, eq, have, { howToFix: have ? undefined : `Craft or buy ${eq}`, navigation: have ? null : navAction('workshop', 'Show Crafting Path') }));
  }
  for (const obj of (contract.objectives || [])) {
    const done = obj.completed === true || (typeof obj.targetValue === 'number' && (obj.currentProgress || 0) >= obj.targetValue);
    requirements.push(makeRequirement(obj.id || obj.description, obj.description || obj.type, done));
  }
  if (!requirements.length) {
    requirements.push(makeRequirement('active', 'Contract is active', true));
  }
  const completed = requirements.filter(r => r.satisfied).length;
  const next = requirements.find(r => !r.satisfied);
  return {
    id: contract.id,
    sourceType: 'contract',
    sourceId: contract.id,
    title: contract.title || 'Active contract',
    description: contract.description || 'Complete the assigned regional contract.',
    priority: 80,
    progress: { completed, total: Math.max(1, requirements.length) },
    requirements,
    blockers: acceptMissing && contract.status !== 'active' ? [acceptMissing] : (next ? [next.label] : []),
    recommendedNextStep: next
      ? { id: next.id, label: next.howToFix || next.label, completed: false, navigation: next.navigation || deriveRelevantNavigationTarget(next.label) }
      : { id: 'fulfill', label: 'Fulfill contract', completed: contractObjectivesDone(contract), navigation: navAction('contracts', 'Open Contract'), actionType: 'fulfill_regional_contract', parameters: { contractId: contract.id } },
    completionState: contractObjectivesDone(contract) ? 'completed' : (next ? 'blocked' : 'active')
  };
}

function buildExpeditionObjective(state: any, actor: any, expeditionId?: string): CurrentObjective | null {
  const pool = Object.values(state?.activeExpeditions || {});
  const active = expeditionId
    ? pool.find((e: any) => e && (e.id === expeditionId || e.expeditionTargetId === expeditionId))
      || (state?.expeditionTargets || getBuiltinExpeditionTargets?.())?.[expeditionId]
    : pool.find((e: any) => e && (e.assignedActorId === actor?.id || e.actorId === actor?.id || e.status === 'active'));
  if (!active && expeditionId) {
    const path = deriveGoalPath({ sourceType: 'expedition', sourceId: expeditionId, title: String(expeditionId) }, state, actor);
    return objectiveFromPath({ id: expeditionId, sourceType: 'expedition', sourceId: expeditionId, title: path.title }, path, 75);
  }
  if (!active) return null;
  const exp: any = active;
  const requirements = [
    makeRequirement('supplies', `Supplies ${exp.currentSupplies ?? actor?.currentSupplies ?? 0}`, (exp.currentSupplies ?? actor?.currentSupplies ?? 100) > 20),
    makeRequirement('condition', `Condition ${actor?.condition || 'healthy'}`, (actor?.condition || 'healthy') !== 'critical')
  ];
  return {
    id: exp.id || 'expedition',
    sourceType: 'expedition',
    sourceId: exp.id || exp.expeditionTargetId || 'expedition',
    title: exp.title || 'Active expedition',
    description: 'Keep supplies and condition healthy, then complete the current beat.',
    priority: 75,
    progress: { completed: requirements.filter(r => r.satisfied).length, total: requirements.length },
    requirements,
    blockers: requirements.filter(r => !r.satisfied).map(r => r.label),
    recommendedNextStep: { id: 'ex_next', label: 'Open expedition', completed: false, navigation: navAction('expeditions', 'Open Expeditions') },
    completionState: 'active'
  };
}

function objectiveFromPath(manual: PlayerTrackedObjective, path: GoalPath, priority = 100): CurrentObjective {
  const completed = path.completedCount;
  return {
    id: manual.id,
    sourceType: manual.sourceType,
    sourceId: manual.sourceId,
    title: manual.title || path.title,
    description: manual.sourceType === 'ai_recommendation' ? 'Assistant-tracked recommendation.' : 'Player-tracked goal.',
    priority,
    progress: { completed, total: Math.max(1, path.totalCount) },
    requirements: path.steps.map(s => makeRequirement(s.id, s.label, s.completed, { howToFix: s.detail, navigation: s.navigation })),
    blockers: path.unknownNotes,
    recommendedNextStep: path.recommendedNext,
    completionState: completed >= path.totalCount && path.totalCount > 0 ? 'completed' : 'active'
  };
}

function listInfrastructureProjects(state: any): any[] {
  const raw = state?.infrastructureProjects;
  if (Array.isArray(raw)) return raw.filter(Boolean);
  return Object.values(raw || {}).filter(Boolean);
}

function buildInfrastructureObjective(state: any, actor: any, projectId?: string): CurrentObjective | null {
  const projects = listInfrastructureProjects(state);
  const project = projectId
    ? projects.find((p: any) => p.id === projectId || p.sourceId === projectId)
    : projects.find((p: any) => p.status === 'under_construction' || p.status === 'in_progress' || (p.currentFunding || 0) > 0);
  if (!project) return null;
  const path = deriveGoalPath({ sourceType: 'infrastructure', sourceId: project.id, title: project.name || project.title }, state, actor);
  return objectiveFromPath({ id: project.id, sourceType: 'infrastructure', sourceId: project.id, title: project.name || project.title || 'Infrastructure project' }, path, 70);
}

export function buildRegionControlObjective(state: any, actor: any, regionId?: string): CurrentObjective | null {
  const dest = regionId || actor?.currentRegion;
  if (!dest) return null;
  const deposits = state?.regionDeposits?.[dest] || state?.regionControl?.[dest] || {};
  const actorId = actor?.id || 'player';
  const ownerKey = v99RegionOwnerKey(state, actor); // V9.9 (SECTION 20AR): in a team mode stakes are booked under the team, and the team's stake is yours
  const yours = Number(deposits[ownerKey] || deposits[actorId] || deposits.player || 0);
  const bestRival = Object.entries(deposits).reduce((max, [id, amt]) => {
    if (id === ownerKey || id === actorId || id === 'player') return max;
    return Math.max(max, Number(amt) || 0);
  }, 0);
  const lead = yours - bestRival;
  if (!regionId && yours <= 0 && bestRival <= 0) return null;
  const reqs = [
    makeRequirement('presence', `Be in ${dest}`, actor?.currentRegion === dest, { navigation: navAction('travel', 'Open Map') }),
    makeRequirement('lead', `Hold the highest deposit in ${dest} (you $${yours.toLocaleString('en-AU')} vs rival $${bestRival.toLocaleString('en-AU')})`, lead > 0, {
      howToFix: lead > 0 ? undefined : `Deposit $${Math.max(1, bestRival - yours + 1).toLocaleString('en-AU')} more`,
      navigation: navAction('map', 'Open Map')
    })
  ];
  const completed = reqs.filter(r => r.satisfied).length;
  return {
    id: `region_${dest}`,
    sourceType: 'region_control',
    sourceId: dest,
    title: `Control ${REGIONS[dest]?.name || dest}`,
    description: 'Hold the highest regional deposit to claim this territory.',
    priority: 65,
    progress: { completed, total: reqs.length },
    requirements: reqs,
    blockers: reqs.filter(r => !r.satisfied).map(r => r.label),
    recommendedNextStep: {
      id: 'deposit',
      label: lead > 0 ? 'Defend this region' : `Reinforce ${dest}`,
      completed: lead > 0,
      navigation: navAction('map', 'Open Map'),
      actionType: 'region_deposit',
      parameters: { region: dest }
    },
    completionState: lead > 0 ? 'active' : 'blocked'
  };
}

function buildEconomyObjective(state: any, actor: any): CurrentObjective | null {
  const cash = actor?.money || 0;
  const reserve = 5000;
  const reqs = [
    makeRequirement('reserve', `Hold a $${reserve.toLocaleString('en-AU')} cash reserve`, cash >= reserve, {
      currentValue: cash,
      targetValue: reserve,
      howToFix: cash >= reserve ? undefined : 'Sell high-demand resources or attempt a challenge',
      navigation: navAction('market', 'Show cash actions')
    }),
    makeRequirement('bankruptcy', 'Stay above bankruptcy threshold', cash > BANKRUPTCY_THRESHOLD, {
      navigation: navAction('market', 'Show cash actions')
    })
  ];
  const completed = reqs.filter(r => r.satisfied).length;
  return {
    id: 'economy_reserve',
    sourceType: 'economy',
    sourceId: 'reserve',
    title: 'Stabilize your economy',
    description: 'Keep enough liquid cash to fund travel, contracts, and upkeep.',
    priority: 55,
    progress: { completed, total: reqs.length },
    requirements: reqs,
    blockers: reqs.filter(r => !r.satisfied).map(r => r.label),
    recommendedNextStep: {
      id: 'raise_cash',
      label: cash >= reserve ? 'Maintain the reserve' : 'Raise cash',
      completed: cash >= reserve,
      navigation: navAction('market', 'Show cash actions')
    },
    completionState: cash <= BANKRUPTCY_THRESHOLD ? 'blocked' : (cash >= reserve ? 'completed' : 'active')
  };
}

function buildAiRecommendationObjective(tracked: PlayerTrackedObjective, state: any, actor: any, settings?: any): CurrentObjective {
  const path = deriveGoalPath({
    sourceType: 'manual',
    sourceId: tracked.sourceId,
    title: tracked.title || tracked.sourceId
  }, state, actor, settings);
  if (path.steps.length) return objectiveFromPath(tracked, path, 95);
  return {
    id: tracked.id,
    sourceType: 'ai_recommendation',
    sourceId: tracked.sourceId,
    title: tracked.title || 'Follow the Assistant recommendation',
    description: 'A Game Assistant recommendation you chose to track.',
    priority: 95,
    progress: { completed: 0, total: 1 },
    requirements: [makeRequirement('do_rec', tracked.title || 'Complete the recommended action', false, { navigation: deriveRelevantNavigationTarget(tracked.title || '') })],
    blockers: [],
    recommendedNextStep: { id: 'do_rec', label: tracked.title || 'Do recommended action', completed: false, navigation: deriveRelevantNavigationTarget(tracked.title || '') },
    completionState: 'active'
  };
}

export function listIntentGoalOptions(state: any, settings: any, actorHint?: any): IntentGoalOption[] {
  const actor = resolveIntentActor(state, actorHint);
  const options: IntentGoalOption[] = [];
  options.push({ id: 'win', sourceType: 'win_condition', sourceId: settings?.winCondition || 'money', title: 'Win condition', group: 'win' });
  options.push({ id: 'economy', sourceType: 'economy', sourceId: 'reserve', title: 'Stabilize cash reserve', group: 'win' });
  if (actor?.currentRegion) {
    options.push({ id: `ctrl_${actor.currentRegion}`, sourceType: 'region_control', sourceId: actor.currentRegion, title: `Control ${REGIONS[actor.currentRegion]?.name || actor.currentRegion}`, group: 'compete' });
  }
  for (const c of listRegionalContracts(state).filter((x: any) => x.status === 'active' || x.status === 'available')) {
    options.push({ id: c.id, sourceType: 'contract', sourceId: c.id, title: c.title || c.id, group: 'build' });
  }
  for (const p of listInfrastructureProjects(state).slice(0, 6)) {
    options.push({ id: p.id, sourceType: 'infrastructure', sourceId: p.id, title: p.name || p.title || p.id, group: 'build' });
  }
  const targets = state?.expeditionTargets || (typeof getBuiltinExpeditionTargets === 'function' ? getBuiltinExpeditionTargets() : {});
  for (const t of Object.values(targets || {}).slice(0, 4) as any[]) {
    options.push({ id: t.id, sourceType: 'expedition', sourceId: t.id, title: t.name || t.title || t.id, group: 'explore' });
  }
  for (const code of Object.keys(EXTERNAL_TERRITORIES || {}).slice(0, 4)) {
    options.push({ id: `travel_${code}`, sourceType: 'travel', sourceId: code, title: `Reach ${EXTERNAL_TERRITORIES[code]?.name || code}`, group: 'explore' });
  }
  for (const recipe of (CRAFTING_RECIPES as any[]).slice(0, 8)) {
    options.push({ id: `craft_${recipe.id}`, sourceType: 'crafting', sourceId: recipe.output || recipe.name, title: `Craft ${recipe.output || recipe.name}`, group: 'build' });
  }
  options.push({ id: 'markets', sourceType: 'economy', sourceId: 'markets', title: 'Read the markets', group: 'adapt' });
  options.push({ id: 'assistant', sourceType: 'ai_recommendation', sourceId: 'assistant', title: 'Follow Game Assistant', group: 'adapt' });
  return options;
}

export function resolveCurrentObjective(state: any, settings: any, actorHint?: any, tracked?: PlayerTrackedObjective | null): CurrentObjective {
  const actor = resolveIntentActor(state, actorHint);
  const manual = tracked || state?.playerTrackedObjective || null;

  const tryTracked = (): CurrentObjective | null => {
    if (!manual) return null;
    if (manual.sourceType === 'contract') return buildContractObjective(state, actor, manual.sourceId);
    if (manual.sourceType === 'scenario') return buildScenarioObjective(state, settings, actor);
    if (manual.sourceType === 'campaign') return buildCampaignObjective(state, settings, actor);
    if (manual.sourceType === 'expedition') return buildExpeditionObjective(state, actor, manual.sourceId);
    if (manual.sourceType === 'win_condition') return buildWinConditionObjective(state, settings, actor);
    if (manual.sourceType === 'infrastructure') return buildInfrastructureObjective(state, actor, manual.sourceId);
    if (manual.sourceType === 'region_control') return buildRegionControlObjective(state, actor, manual.sourceId);
    if (manual.sourceType === 'economy') return buildEconomyObjective(state, actor);
    if (manual.sourceType === 'ai_recommendation') return buildAiRecommendationObjective(manual, state, actor, settings);
    if (manual.sourceType === 'crafting' || manual.sourceType === 'travel' || manual.sourceType === 'manual') {
      const path = deriveGoalPath({
        sourceType: manual.sourceType,
        sourceId: manual.sourceId,
        title: manual.title,
        targetName: manual.sourceType === 'crafting' ? manual.sourceId : undefined,
        regionId: manual.sourceType === 'travel' ? manual.sourceId : undefined
      }, state, actor, settings);
      return objectiveFromPath(manual, path, 100);
    }
    return null;
  };

  const candidates = [
    tryTracked(),
    buildScenarioObjective(state, settings, actor),
    buildCampaignObjective(state, settings, actor),
    // V9.9 (SECTION 20AR): a system that is switched off never becomes the automatic goal. A leftover expedition or
    // trade depot (V9.8's advice bought them with the systems off) used to take over "Current focus" for the rest of
    // the match with steps no screen could carry out. A goal the player tracks by hand is resolved above as before.
    v99ObjectiveSystemOff('contract', settings) ? null : buildContractObjective(state, actor),
    v99ObjectiveSystemOff('expedition', settings) ? null : buildExpeditionObjective(state, actor),
    v99ObjectiveSystemOff('infrastructure', settings) ? null : buildInfrastructureObjective(state, actor),
    // V9.9 (SECTION 20AR, W4B): a stake where the player stands no longer replaces the match goal ("Control Queensland
    // 2 / 2 — Next: Defend this region" in a match decided on money); the match goal carries it as a side note. A region
    // the player tracks by hand is resolved above as before.
    v99MatchGoalWithRegionNote(buildWinConditionObjective(state, settings, actor), buildRegionControlObjective(state, actor))
  ].filter(Boolean) as CurrentObjective[];

  const active = candidates.find(c => c.completionState !== 'completed') || candidates[0];
  if (active) return active;
  return {
    id: 'explore',
    sourceType: 'manual',
    sourceId: 'explore',
    title: 'Explore and grow your position',
    description: 'Travel, attempt challenges, and gather resources to build toward a win.',
    priority: 10,
    progress: { completed: 0, total: 1 },
    requirements: [
      makeRequirement('ap', 'Spend your Action Points this turn', false, { navigation: navAction('challenges', 'Attempt a challenge') }),
      makeRequirement('map', 'Know where you are on the map', true, { navigation: navAction('map', 'Open Map') })
    ],
    blockers: [],
    recommendedNextStep: { id: 'explore_next', label: 'Travel or attempt a local challenge', completed: false, navigation: navAction('travel', 'Open Map') },
    completionState: 'active'
  };
}

export function explainUnavailableAction(kind: string, context: {
  actor?: any;
  state?: any;
  settings?: any;
  actionId?: string;
  actionContext?: ActionContext;
  contract?: any;
  recipe?: any;
  regionId?: string;
  choice?: any;
  expeditionId?: string;
}): ActionBlockerExplanation {
  const actor = context.actor || resolveIntentActor(context.state);
  const satisfied: ObjectiveRequirement[] = [];
  const missing: ObjectiveRequirement[] = [];
  let why = 'This action is currently unavailable.';
  let title = 'Action unavailable';
  let nextAction: IntentNavAction | null = null;

  if (context.actionId && context.actionContext && typeof getActionDisabledReason === 'function') {
    const barReason = getActionDisabledReason(context.actionId, context.actionContext);
    if (barReason) {
      why = barReason;
      title = `${context.actionId} unavailable`;
      nextAction = deriveRelevantNavigationTarget(barReason);
    }
  }

  if (kind === 'contract' && context.contract) {
    title = 'Contract unavailable';
    const req = context.contract.requirements || {};
    const cash = actor?.money || 0;
    if (typeof req.requiredMoney === 'number') {
      const ok = cash >= req.requiredMoney;
      (ok ? satisfied : missing).push(makeRequirement('cash', `$${req.requiredMoney.toLocaleString('en-AU')} required cash`, ok, {
        navigation: ok ? null : navAction('market', 'Show cash actions')
      }));
    }
    if (typeof req.minRegionalStanding === 'number') {
      const standing = typeof getActorRegionalStanding === 'function' ? getActorRegionalStanding(context.state, actor?.id, context.contract.issuingRegionId) : 0;
      const ok = standing >= req.minRegionalStanding;
      (ok ? satisfied : missing).push(makeRequirement('standing', `${context.contract.issuingRegionId} Standing ${standing} / ${req.minRegionalStanding}`, ok));
    }
    for (const eq of (req.requiredEquipment || [])) {
      const ok = actorHasEquipment(actor, eq);
      (ok ? satisfied : missing).push(makeRequirement(`eq_${eq}`, eq, ok, { howToFix: ok ? undefined : `${eq} requires a shop purchase or crafting path.`, navigation: navAction('workshop', 'Show Crafting Path') }));
    }
    const blocker = contractAcceptBlocker(context.contract, actor, context.state);
    why = blocker || 'Requirements not yet complete.';
    nextAction = missing[0]?.navigation || navAction('workshop', 'Show Crafting Path');
  }

  if (kind === 'craft' && context.recipe) {
    title = `${context.recipe.name || context.recipe.output || 'Recipe'} unavailable`;
    for (const [res, qty] of Object.entries(context.recipe.inputs || {})) {
      const have = countActorInventoryItem(actor?.inventory, res);
      const ok = have >= Number(qty);
      (ok ? satisfied : missing).push(makeRequirement(res, `${qty} ${res}`, ok, { currentValue: have, targetValue: Number(qty), navigation: ok ? null : navAction('resource_market', 'Open Market') }));
    }
    why = missing.length ? `Missing ${missing.map(m => m.label).join(', ')}` : why;
    nextAction = missing[0]?.navigation || navAction('workshop', 'Open Workshop');
  }

  if (kind === 'travel' && context.regionId) {
    title = 'Travel unavailable';
    const dest = context.regionId;
    const territory = EXTERNAL_TERRITORIES[dest];
    const cost = territory?.travelCost || 0;
    if (cost) {
      const ok = (actor?.money || 0) >= cost;
      (ok ? satisfied : missing).push(makeRequirement('cash', `$${cost.toLocaleString('en-AU')} travel cost`, ok, { navigation: ok ? null : navAction('market', 'Show cash actions') }));
    }
    if (context.settings?.sabotageEnabled && typeof isTravelBlocked === 'function' && isTravelBlocked(actor?.debuffs)) {
      missing.push(makeRequirement('debuff', 'Travel blocked by Customs Hold', false));
      why = 'Travel blocked by Customs Hold';
    } else if (missing.length) {
      why = missing[0].label;
    }
    nextAction = missing[0]?.navigation || navAction('map', 'Open Map');
  }

  if (kind === 'expedition') {
    title = 'Expedition unavailable';
    const cost = Number(context.choice?.cost || context.choice?.prepCost || 0);
    if (cost > 0) {
      const ok = (actor?.money || 0) >= cost;
      (ok ? satisfied : missing).push(makeRequirement('cash', `$${cost.toLocaleString('en-AU')} expedition prep`, ok, { navigation: ok ? null : navAction('market', 'Show cash actions') }));
    }
    if (context.choice && context.choice.id && typeof checkExpeditionBeatChoiceRequirements === 'function') {
      title = 'Expedition choice unavailable';
      try {
        const result = checkExpeditionBeatChoiceRequirements(context.state, actor?.id, context.expeditionId || '', context.choice);
        why = result.unmetReasons?.[0] || why;
        for (const reason of (result.unmetReasons || [])) {
          missing.push(makeRequirement(reason, reason, false, { navigation: deriveRelevantNavigationTarget(reason) }));
        }
      } catch {
        unknownSafePush(missing, 'Unknown: expedition requirements could not be evaluated.');
      }
    }
    if (missing.length) why = missing.map(m => m.label).join(', ');
    nextAction = missing[0]?.navigation || navAction('expeditions', 'Open Expeditions');
  }

  if (kind === 'equipment' || kind === 'shop') {
    title = 'Equipment unavailable';
    const item = context.choice || {};
    const cost = Number(item.cost || item.price || 0);
    const okCash = (actor?.money || 0) >= cost;
    (okCash ? satisfied : missing).push(makeRequirement('cash', `$${cost.toLocaleString('en-AU')} purchase price`, okCash, { navigation: okCash ? null : navAction('market', 'Show cash actions') }));
    if (context.regionId && actor?.currentRegion && actor.currentRegion !== context.regionId) {
      missing.push(makeRequirement('loc', `Travel to ${context.regionId}`, false, { navigation: navAction('travel', 'Open Map') }));
    }
    why = missing[0]?.label || why;
    nextAction = missing[0]?.navigation || navAction('shop', 'Open Shop');
  }

  if (kind === 'loan' || kind === 'investment' || kind === 'sabotage' || kind === 'infrastructure') {
    title = `${kind} unavailable`;
    if (context.choice?.reason || context.choice?.message) {
      const reason = String(context.choice.reason || context.choice.message);
      why = reason;
      missing.push(makeRequirement(kind, reason, false, { navigation: deriveRelevantNavigationTarget(reason) }));
    }
    if (context.actionId && context.actionContext && typeof getActionDisabledReason === 'function') {
      const reason = getActionDisabledReason(context.actionId, context.actionContext);
      if (reason) {
        why = reason;
        missing.push(makeRequirement(kind, reason, false, { navigation: deriveRelevantNavigationTarget(reason) }));
      }
    }
    const cost = Number(context.choice?.cost || context.choice?.amount || 0);
    if (cost > 0) {
      const ok = (actor?.money || 0) >= cost;
      (ok ? satisfied : missing).push(makeRequirement('cash', `$${cost.toLocaleString('en-AU')} required`, ok, { navigation: ok ? null : navAction('market', 'Show cash actions') }));
    }
    nextAction = missing[0]?.navigation || deriveRelevantNavigationTarget(kind);
  }

  if (kind === 'guardian' || kind === 'governor' || kind === 'team') {
    title = kind === 'guardian' ? 'Guardian blocked this action' : kind === 'governor' ? 'Economy Governor restricted this action' : 'Team permission required';
    const reason = context.choice?.reason || context.choice?.message || why;
    why = reason;
    missing.push(makeRequirement(kind, reason, false, { navigation: kind === 'team' ? navAction('settings', 'Open Settings') : navAction('assistant_advanced', 'Open Relevant Assistant Setting') }));
    nextAction = missing[0].navigation as IntentNavAction | null;
  }

  if (!missing.length && context.actionId && context.actionContext && typeof getActionDisabledReason === 'function') {
    const barReason = getActionDisabledReason(context.actionId, context.actionContext);
    if (barReason) {
      why = barReason;
      missing.push(makeRequirement('bar', barReason, false, { navigation: deriveRelevantNavigationTarget(barReason) }));
      nextAction = nextAction || (missing[0].navigation as IntentNavAction | null);
    }
  }

  const howToFix = missing[0]?.howToFix || missing[0]?.label || nextAction?.label || 'Complete the missing requirement, then try again.';
  return { title, whyUnavailable: why === 'Requirements not met.' ? (missing[0]?.label || 'A specific requirement is still missing.') : why, satisfied, missing, howToFix, nextAction };
}

function unknownSafePush(missing: ObjectiveRequirement[], label: string) {
  missing.push(makeRequirement('unknown', label, false));
}

export function summarizeActionImpact(candidate: any, guardianNote?: string): GameExplanation {
  const delta = candidate?.expectedStateDelta || {};
  const cash = typeof delta.cashDelta === 'number' ? delta.cashDelta : 0;
  // V9.9 (SECTION 20AR): a wager is described by its odds and stakes — its average is not "what changed".
  const changed = (v99IsRolledAction(candidate?.actionType, candidate?.parameters) ? candidate?.expectedOutcome : null) || [
    cash ? `Cash ${cash >= 0 ? '↑' : '↓'} $${Math.abs(cash).toLocaleString('en-AU')}` : null,
    delta.apDelta ? `AP ${delta.apDelta}` : null,
    delta.standingDelta ? `Standing ${delta.standingDelta > 0 ? '↑' : '↓'}` : null
  ].filter(Boolean).join(' • ') || candidate?.expectedOutcome || 'Impact depends on execution.';
  return createGameExplanation({
    whatHappened: candidate?.title || 'Proposed action',
    why: candidate?.description || candidate?.expectedOutcome || 'This move is currently legal.',
    whatChanged: changed,
    next: guardianNote || 'Confirm if this matches your current goal.',
    sourceSystem: 'Game Assistant'
  });
}

export function classifyPlayerAttentionState(state: any, settings: any, actorHint?: any, objective?: CurrentObjective | null): PlayerAttentionSnapshot {
  const actor = resolveIntentActor(state, actorHint);
  const cash = actor?.money || 0;
  if (cash <= BANKRUPTCY_THRESHOLD) {
    return { state: 'critical', label: 'Bankruptcy danger', detail: `Cash is ${fmtMoney(cash)}. Raise funds before the next upkeep.`, navigation: navAction('market', 'Show cash actions') };
  }
  const contract = findActiveAssignedContract(state, actor);
  if (contract && typeof contract.turnsRemaining === 'number' && contract.turnsRemaining <= 2) {
    return { state: 'critical', label: 'Contract deadline', detail: `${contract.title || 'Contract'} expires in ${contract.turnsRemaining} turn(s).`, navigation: navAction('contracts', 'Open Contract') };
  }
  const supplies = actor?.currentSupplies ?? 100;
  if (Object.keys(state?.activeExpeditions || {}).length > 0 && supplies < 25) {
    return { state: 'critical', label: 'Expedition supplies', detail: 'Supplies are critically low.', navigation: navAction('expeditions', 'Open Expeditions') };
  }
  const crises = state?.activeCrises || state?.crisisState?.activeCrises || [];
  if ((Array.isArray(crises) ? crises : Object.values(crises)).length > 0) {
    return { state: 'critical', label: 'Active crisis', detail: 'A crisis requires a decision this turn.', navigation: navAction('progress', 'Open Progress') };
  }
  const guardianHard = settings?.guardianAiSettings?.lastHardBlock || state?.guardianLastHardBlock;
  if (guardianHard) {
    return { state: 'needs_attention', label: 'Assistant status', detail: String(guardianHard.reason || 'Guardian blocked a risky action.'), navigation: navAction('assistant_advanced', 'Open Relevant Assistant Setting') };
  }
  // V9.9 (SECTION 20AR): the alarm is relative to what the character started with (it was a fixed $1,500, above every
  // starting cash, so it was up from the first second of every match), and its button is only there when the Sell
  // Market has something to show.
  if (cash < v99LowLiquidityFloor(actor)) {
    return { state: 'needs_attention', label: 'Low liquidity', detail: `Cash reserve is $${cash.toLocaleString('en-AU')}.`, navigation: v99HasSellableGoods(actor) ? navAction('market', 'Show cash actions') : null };
  }
  const teammates = Object.values(state?.actorsById || {}).filter((a: any) => a && a.teamId && a.teamId === actor?.teamId && a.id !== actor?.id);
  const hurt = teammates.find((a: any) => (a.money || 0) <= BANKRUPTCY_THRESHOLD || a.condition === 'critical') as { name?: string; id?: string } | undefined;
  if (hurt) {
    return { state: 'needs_attention', label: 'Teammate health', detail: `${hurt.name || hurt.id} needs support.`, navigation: navAction('settings', 'Open Settings') };
  }
  if (objective && objective.completionState === 'blocked') {
    return { state: 'needs_attention', label: 'Goal blocked', detail: objective.blockers[0] || 'A requirement is missing.', navigation: objective.recommendedNextStep?.navigation || null };
  }
  const dest = actor?.currentRegion;
  const deposits = dest ? (state?.regionDeposits?.[dest] || {}) : {};
  const yours = Number(deposits[actor?.id] || deposits.player || 0);
  const rival = dest ? Object.entries(deposits).reduce((max, [id, amt]) => (id === actor?.id || id === 'player') ? max : Math.max(max, Number(amt) || 0), 0) : 0;
  if (dest && yours > 0 && rival > yours) {
    return { state: 'needs_attention', label: 'Region defense', detail: `${REGIONS[dest]?.name || dest} is being contested.`, navigation: navAction('map', 'Open Map') };
  }
  return { state: 'good', label: 'Stable', detail: 'No immediate crisis. Follow your current goal.' };
}

export function isRoutineActivityNotification(n: any): boolean {
  if (!n || n.persistent) return false;
  if (typeof isCriticalNotification === 'function' && isCriticalNotification(n)) return false;
  const text = `${n.title || ''} ${n.message || ''} ${n.notificationType || ''}`.toLowerCase();
  return (
    text.includes('co-pilot recommended') ||
    text.includes('auto mode observed') ||
    text.includes('routine') ||
    text.includes('decision transparency') ||
    (n.type === 'ai' && !text.includes('rescue') && !text.includes('warning') && !text.includes('block'))
  );
}

export function rankContextualRecommendations(
  candidates: any[] | null | undefined,
  objective: CurrentObjective | null,
  options?: { apRemaining?: number; cash?: number; limit?: number; settings?: any; actor?: any; state?: any; strategy?: GI3RankingContext | null; nationalPriority?: NationalPriorityRankingContext | null; economicGeography?: EconomicGeographyState | null; stateCapacity?: NationalStateCapacityState | null; publicFinance?: NationalPublicFinanceState | null; households?: NationalHouseholdEconomyState | null }
): ContextualRecommendation[] {
  const apRemaining = options?.apRemaining;
  const limit = options?.limit ?? 3;
  const settings = options?.settings;
  const legal = (candidates || []).filter((c: any) => {
    if (!c || c.isValid === false) return false;
    if (c.completed === true || c.alreadyCompleted === true) return false;
    if (typeof apRemaining === 'number' && (c.apCost ?? 1) > apRemaining) return false;
    if (typeof options?.cash === 'number' && (c.costEstimate || 0) > options.cash && (c.costEstimate || 0) > 0 && (c.expectedStateDelta?.cashDelta || 0) < 0) return false;
    if (c.blockedByGuardian === true || c.guardianHardBlock === true) return false;
    if (c.authorityLocked === true || c.lockedBySetting === true) return false;
    if (c.requiredStanding && options?.actor && typeof getActorRegionalStanding === 'function') {
      const standing = getActorRegionalStanding(options.state, options.actor?.id, c.regionId || c.targetId);
      if (standing < c.requiredStanding) return false;
    }
    if (c.requiredLocation && options?.actor?.currentRegion && c.requiredLocation !== options.actor.currentRegion && c.actionType !== 'travel') return false;
    if (settings?.coPilotSettings?.authorityMode === 'off' && c.requiresCoPilotAuthority) return false;
    const objText = `${objective?.title || ''} ${objective?.recommendedNextStep?.label || ''}`.toLowerCase();
    const blob = `${c.title || ''} ${c.actionType || ''}`.toLowerCase();
    if (objective && objText && c.contradictsObjective === true) return false;
    if (objective && objective.completionState === 'blocked' && objText && blob && !objText.split(/[^a-z0-9]+/).some(t => t.length > 3 && blob.includes(t)) && (c.utilityScore || 0) < 90) {
      // keep only if it is a strong independent play; otherwise prefer objective-aligned moves
    }
    return true;
  });

  const objText = `${objective?.title || ''} ${objective?.description || ''} ${objective?.sourceId || ''} ${objective?.recommendedNextStep?.label || ''}`.toLowerCase();
  const viewerId = String(options?.actor?.id || 'player');
  const scored = legal.map((c: any) => {
    const blob = `${c.title || ''} ${c.description || ''} ${c.actionType || ''} ${c.targetId || ''}`.toLowerCase();
    let alignment = 0;
    if (objText && blob) {
      if (isV101Match(options?.state)) {
        // V10.1 (SECTION 20BH): whole words only, each counted once, filler words ignored, at most 16 points. Every token longer than 3
        // characters used to add 8 when it appeared anywhere in the card (inside another word too), so "travel" twice plus "local" reached 24
        // and the card said it "advances your current goal: Explore and grow your position".
        alignment += v101ObjectiveTokenAlignment(objText, blob);
      } else {
        for (const token of objText.split(/[^a-z0-9]+/).filter(t => t.length > 3)) {
          if (blob.includes(token)) alignment += 8;
        }
      }
    }
    if (objective?.sourceType === 'contract' && String(c.category || '').includes('contract')) alignment += 20;
    if (objective?.sourceType === 'expedition' && String(c.actionType || '').includes('expedition')) alignment += 20;
    if (objective?.recommendedNextStep?.actionType && c.actionType === objective.recommendedNextStep.actionType) alignment += 25;
    alignment = v99PointsGoalAlignment(objective, c, alignment, settings); // V9.9 (SECTION 20AR, W4A — f3-06): on a points goal a sale or a wage adds cash, it does not "advance" the goal
    alignment = v99RegionGoalAlignment(objective, c, alignment); // V9.9 (SECTION 20AR, W4B): only a stake there, or the journey there, advances "Control <region>" (a day of wages "advanced Control Queensland")
    // GI3: strategic alignment is scored only for candidates that already passed every legality filter above.
    const strategy = options?.strategy ? scoreGI3ActionAlignment(c, options.strategy) : null;
    // V10.7: national relevance is ONE small factor (≤ ±2.5) — Current Objective and GI3 stay far more important.
    const np = options?.nationalPriority ? nationalPriorityActionAlignment(options.nationalPriority, c) : null;
    // V10.8: location & cluster fit is a small bounded tie-breaker (never overrides legality or GI3/objective).
    const eg = options?.economicGeography ? economicGeographyActionAlignment(options.economicGeography, c, viewerId) : null;
    // V10.11: state capacity & execution readiness fit is a small bounded tie-breaker (≤ ±2.25).
    const sc = options?.stateCapacity ? stateCapacityActionAlignment(options.stateCapacity, c) : null;
    // V10.12: public finance & fiscal headroom fit is a small bounded tie-breaker (≤ ±2.0).
    const pf = options?.publicFinance ? publicFinanceActionAlignment(options.publicFinance, { kind: String(c.actionType || ''), category: c.category, programId: c.programId }) : null;
    // V10.13: household living standards, affordability & essential access fit is a small bounded tie-breaker (≤ ±2.0).
    const hh = options?.households ? householdActionAlignment(options.households, { id: c.id, title: c.title, category: c.category, regionId: c.regionId || c.targetRegion || c.targetId, description: c.description }) : null;
    const score = (c.utilityScore || 0) + alignment - (c.riskFactor || 0) * 0.15 + (strategy ? strategy.score * 0.6 : 0) + (np ? np.score * 0.25 : 0) + (eg ? eg.score * 0.25 : 0) + (sc ? sc.score * 0.25 : 0) + (pf ? pf.scoreDelta * 0.2 : 0) + (hh ? hh.relevanceDelta * 0.25 : 0);
    return { c, score, alignment, strategy, np, eg, sc, pf, hh };
  }).sort((a, b) => b.score - a.score);

  const picked: typeof scored = [];
  const seenTypes = new Set<string>();
  for (const row of scored) {
    const family = String(row.c.actionType || row.c.category || 'other');
    if (seenTypes.has(family) && picked.length < limit && scored.length > limit) continue;
    seenTypes.add(family);
    picked.push(row);
    if (picked.length >= limit) break;
  }
  if (picked.length < limit) {
    for (const row of scored) {
      if (picked.includes(row)) continue;
      picked.push(row);
      if (picked.length >= limit) break;
    }
  }

  return picked.map(({ c, alignment, score, strategy, np, eg, sc, pf, hh }) => {
    const whyPoints: string[] = [];
    if (typeof c.adviceReason === 'string' && c.adviceReason) whyPoints.push(c.adviceReason); // V9.9 (SECTION 20AR): the action's own reason (the odds, what is open where) before the generic ones
    if (strategy && (strategy.label === 'high' || strategy.label === 'medium')) whyPoints.push(`fits your strategy: ${strategy.reason}`);
    if (alignment >= 20 && objective) whyPoints.push(`advances your current goal: ${objective.title}`);
    if ((c.apCost ?? 1) === 0) { /* V9.9 (SECTION 20AR): a free action is not "only 1 AP"; its cost label already reads "free action" */ }
    else if ((c.apCost ?? 1) <= 1) whyPoints.push('costs only 1 AP');
    if ((c.costEstimate || 0) === 0) whyPoints.push('no extra cash required');
    if ((c.expectedStateDelta?.cashDelta || 0) > 0) whyPoints.push(`${v99IsRolledAction(c.actionType, c.parameters) ? 'on average' : 'expected'} +$${Math.round(c.expectedStateDelta.cashDelta).toLocaleString('en-AU')}`); // V9.9 (SECTION 20AR): a wager's figure is an average
    if ((c.rewardScore || 0) >= 70) whyPoints.push('strong expected return');
    if (np && (np.band === 'strong' || np.band === 'moderate')) whyPoints.push(`also ${np.reason.charAt(0).toLowerCase()}${np.reason.slice(1)}`);
    else if (np && np.band === 'conflict') whyPoints.push(`note: ${np.reason.charAt(0).toLowerCase()}${np.reason.slice(1)}`);
    if (eg && eg.score >= 3) whyPoints.push(`location fit: ${eg.reason}`);
    if (sc && sc.reason && sc.score > 0) whyPoints.push(`delivery fit: ${sc.reason}`);
    else if (sc && sc.reason && sc.score < 0) whyPoints.push(`execution risk: ${sc.reason}`);
    if (pf && pf.reason && pf.scoreDelta > 0) whyPoints.push(`fiscal fit: ${pf.reason}`);
    else if (pf && pf.reason && pf.scoreDelta < 0) whyPoints.push(`fiscal caution: ${pf.reason}`);
    if (hh && hh.reason && hh.relevanceDelta > 0) whyPoints.push(`household impact: ${hh.reason}`);
    else if (hh && hh.reason && hh.relevanceDelta < 0) whyPoints.push(`concentration strain: ${hh.reason}`);
    v99DropIncomeWordingForDebt(c.actionType, whyPoints); // V9.9 (SECTION 20AR, W3F1): borrowed or repaid money is neither "no cash required" nor "expected +$500"
    if (!whyPoints.length) whyPoints.push(c.expectedOutcome || c.description || 'legal this turn');
    const costBits = [
      (c.costEstimate || 0) > 0 ? `$${Number(c.costEstimate).toLocaleString('en-AU')}` : null,
      `${c.apCost ?? 1} AP`
    ].filter(Boolean);
    return {
      id: c.id,
      title: c.title,
      reason: whyPoints[0],
      costLabel: costBits.join(' • '),
      actionType: c.actionType,
      apCost: c.apCost ?? 1,
      costEstimate: c.costEstimate || 0,
      candidate: c,
      whyPoints,
      relevanceScore: score,
      objectiveAlignment: alignment,
      strategyAlignment: strategy,
      nationalPriorityAlignment: np,
      economicGeographyAlignment: eg,
      stateCapacityAlignment: sc,
      publicFinanceAlignment: pf,
      householdAlignment: hh
    };
  });
}

export function buildIntentFingerprint(state: any, actor: any, tracked?: PlayerTrackedObjective | null): string {
  const inv = Array.isArray(actor?.inventory) ? actor.inventory.slice(0, 12).join(',') : '';
  return [
    state?.turnCounter ?? state?.turn ?? 0,
    state?.day ?? 0,
    actor?.id || 'player',
    actor?.money ?? 0,
    actor?.actionsUsedThisTurn ?? 0,
    actor?.currentRegion || '',
    tracked?.id || state?.playerTrackedObjective?.id || '',
    inv
  ].join('|');
}

export function collectIntentOnboardingHints(state: any, settings: any, actor: any, objective?: CurrentObjective | null): Array<{ id: string; title: string; body: string; navigation?: IntentNavAction | null }> {
  if (settings?.playerIntentOnboardingEnabled === false) return [];
  if (!usesGuidedIntentChrome(settings) && getIntentPresentationLevel(settings) !== 'simple') return [];
  const dismissed: string[] = Array.isArray(settings?.playerIntentOnboardingDismissed) ? settings.playerIntentOnboardingDismissed : [];
  const hints: Array<{ id: string; title: string; body: string; navigation?: IntentNavAction | null }> = [];
  const day = state?.day || 1;
  if (day <= 2) {
    hints.push({ id: 'early_travel', title: 'Travel between regions', body: 'Your first minutes are about location: travel to a region, then attempt its challenges.', navigation: navAction('travel', 'Open Map') });
    hints.push({ id: 'early_challenges', title: 'Challenges earn cash and standing', body: 'Spend Action Points on local challenges to grow money and regional standing.', navigation: navAction('challenges', 'Show region actions') });
    hints.push({ id: 'early_resources', title: 'Resources fund everything else', body: 'Gather or buy materials, then sell when prices are high.', navigation: navAction('market', 'Show cash actions') });
    hints.push({ id: 'early_goal', title: 'Your current objective is always visible', body: 'The Current Goal card shows what you are working toward and the next step.', navigation: null });
  }
  if ((actor?.inventory || []).length >= 3) {
    hints.push({ id: 'markets_relevant', title: 'Markets are now relevant to your strategy', body: 'You have goods to sell. Check prices before dumping inventory.', navigation: navAction('resource_market', 'Open Market') });
  }
  const craftable = (CRAFTING_RECIPES as any[]).some(r => actorCanCraftRecipe(actor?.inventory, r));
  if (craftable) hints.push({ id: 'first_craft', title: 'You can craft your first item', body: 'The Workshop can turn spare materials into equipment or trade goods.', navigation: navAction('workshop', 'Open Workshop') });
  if ((actor?.money || 0) >= 8000 && settings?.investmentsEnabled) {
    hints.push({ id: 'investments', title: 'Investments are now relevant', body: 'Your cash reserve is large enough that regional investments can matter.', navigation: navAction('investments', 'Open Investments') });
  }
  const level = actor?.level || 1;
  if (level >= 3) hints.push({ id: 'external', title: 'External territories are available', body: 'Island and frontier destinations unlock with level, standing, and equipment.', navigation: navAction('map', 'Open Map') });
  if (objective?.sourceType === 'contract' || day >= 3) {
    hints.push({ id: 'assistant', title: 'Your current position may benefit from Game Assistant support', body: 'Guide mode explains your next steps without taking control.', navigation: navAction('assistant_advanced', 'Open Assistant') });
  }
  return hints.filter(h => !dismissed.includes(h.id)).slice(0, 1);
}

export function getScenarioLearnTags(scenario: { youWillLearn?: string[]; id?: string; title?: string; category?: string } | null | undefined): string[] {
  if (!scenario) return [];
  if (Array.isArray(scenario.youWillLearn) && scenario.youWillLearn.length) return scenario.youWillLearn;
  const blob = `${scenario.id || ''} ${scenario.title || ''} ${scenario.category || ''}`.toLowerCase();
  if (blob.includes('mining') || blob.includes('tycoon')) return ['Resources', 'Markets', 'Investments', 'Net Worth'];
  if (blob.includes('diplomat')) return ['Standing', 'Governance', 'Regional influence'];
  if (blob.includes('coastal')) return ['Travel', 'Regional control', 'Competitive strategy'];
  if (blob.includes('inflation') || blob.includes('hyper')) return ['Market volatility', 'Cash preservation', 'Adaptive strategy'];
  if (blob.includes('renewable') || blob.includes('energy')) return ['Investments', 'Governance', 'Infrastructure'];
  if (blob.includes('pacific') || blob.includes('siege')) return ['Regional control', 'Public stability', 'Crisis response'];
  return ['Travel', 'Challenges', 'Resources'];
}

export function resolveIntentNavToUiPatch(target: IntentNavTarget): Record<string, any> {
  switch (target) {
    case 'workshop': return { showWorkshop: true };
    case 'market': return { showMarket: true };
    case 'resource_market': return { showResourceMarket: true };
    case 'map': return { showMap: true };
    case 'travel': return { showTravelModal: true, showMap: true };
    case 'contracts': return { showRegionalContractsModal: true };
    case 'shop': return { showShop: true };
    case 'investments': return { showInvestments: true };
    case 'expeditions': return { showExpeditionsRelicsModal: true };
    case 'infrastructure': return { showInfrastructureProjectsModal: true };
    case 'settings':
    case 'assistant_advanced': return { showSettings: true, settingsActiveTab: 'aiTeams' };
    case 'ask_game': return { showAskGameAi: true };
    case 'ledger': return { showGameActivityLedgerDashboard: true };
    case 'replay': return { showReplayViewer: true, showSettings: true, settingsActiveTab: 'replayDiag' };
    case 'diagnostics': return { showSettings: true, settingsActiveTab: 'replayDiag', showAutoModeDiagnosticsDrawer: true };
    case 'challenges': return { showChallenges: true };
    case 'progress': return { showProgress: true };
    case 'loans': return { showAdvancedLoans: true };
    case 'governance': return { showSettings: true, settingsActiveTab: 'oversight' };
    case 'sabotage': return { showSabotage: true };
    case 'help': return { showHelp: true };
    case 'automation': return { showSettings: true, settingsActiveTab: 'automation' };
    case 'diplomacy': return { showAiRivalryModal: true };
    default: return {};
  }
}

export function classifyNotificationPriority(n: any): NotificationPriority {
  if (!n) return 'activity';
  if (typeof isCriticalNotification === 'function' && isCriticalNotification(n)) return 'critical';
  const text = `${n.title || ''} ${n.message || ''} ${n.notificationType || ''} ${n.type || ''}`.toLowerCase();
  if (text.includes('bankrupt') || text.includes('crisis') || text.includes('expedition emergency') || text.includes('contract fail') || text.includes('decision required')) return 'critical';
  if (text.includes('warning') || text.includes('captured') || text.includes('control shifted') || text.includes('deadline') || text.includes('turning point')) return 'important';
  if (isRoutineActivityNotification(n)) return 'activity';
  if (text.includes('recommended') || text.includes('price') || text.includes('completed')) return 'update';
  return 'update';
}

export function shouldExplainCoPilotAction(settings: any, candidate?: any): boolean {
  const mode: CoPilotExplainMode = settings?.playerIntentExplainMode
    || (settings?.playerIntentExplainRoutineActions ? 'every' : (settings?.smartSettingsProfile?.guidance === 'minimal' ? 'routine_off' : 'high_impact'));
  if (mode === 'every') return true;
  if (mode === 'routine_off') {
    const blob = `${candidate?.actionType || ''} ${candidate?.category || ''} ${candidate?.title || ''}`.toLowerCase();
    if (blob.includes('sell') || blob.includes('market') || blob.includes('resource')) return false;
    return true;
  }
  const highImpact = Math.abs(candidate?.expectedStateDelta?.cashDelta || 0) >= 500
    || (candidate?.costEstimate || 0) >= 500
    || ['contracts', 'loans_and_credit', 'investments', 'expedition', 'infrastructure', 'sabotage'].includes(String(candidate?.category || candidate?.actionType || ''));
  return highImpact || settings?.smartSettingsProfile?.guidance === 'teaching';
}

export function buildIntentDecisionCard(input: {
  title: string;
  candidate?: any;
  blocker?: ActionBlockerExplanation | null;
  guardianNote?: string;
  costOverride?: string;
}): IntentDecisionCardModel {
  const expl = summarizeActionImpact(input.candidate, input.guardianNote);
  const cost = input.costOverride
    || [input.candidate?.costEstimate ? `$${Number(input.candidate.costEstimate).toLocaleString('en-AU')}` : null, input.candidate?.apCost != null ? `${input.candidate.apCost} AP` : null].filter(Boolean).join(' • ')
    || 'See details';
  return {
    title: input.title,
    why: expl.why,
    cost,
    expectedEffect: expl.whatChanged,
    risks: input.blocker?.whyUnavailable || input.guardianNote || 'Review the Assistant note before confirming.',
    assistantView: input.guardianNote || expl.next,
    primaryLabel: input.title.split(' ')[0] || 'Confirm',
    explanation: expl,
    blocker: input.blocker || null,
    secondaryActions: [
      navAction('ask_game', 'Ask Why'),
      ...(input.blocker?.nextAction ? [input.blocker.nextAction] : [])
    ]
  };
}

export function mapGedOutcomePreferences(profile?: Partial<SmartSettingsProfile> | null, settings?: any): {
  opponentChallenge: OpponentChallengeOutcome;
  comebackAssistance: ComebackAssistanceOutcome;
  economySafety: EconomySafetyOutcome;
  automation: AutomationPreference;
  explanations: ExplanationDetailOutcome;
} {
  const style = profile?.experienceStyle || 'balanced';
  const opponentChallenge: OpponentChallengeOutcome =
    style === 'relaxed' ? 'relaxed' : style === 'hardcore' || style === 'chaotic' ? 'ruthless' : style === 'competitive' || style === 'strategic' ? 'aggressive' : 'balanced';
  const fairness = profile?.aiFairness;
  const comebackAssistance: ComebackAssistanceOutcome =
    fairness === 'strictly_equal' ? 'off' : fairness === 'smarter_decisions_only' ? 'subtle' : fairness === 'limited_adaptation' ? 'moderate' : 'strong';
  const reserve = settings?.economyReserveStrength;
  const economySafety: EconomySafetyOutcome = reserve === 'low' ? 'free' : reserve === 'high' ? 'conservative' : 'balanced';
  const guidance = profile?.guidance;
  const explanations: ExplanationDetailOutcome = guidance === 'minimal' ? 'minimal' : guidance === 'teaching' || guidance === 'guided' ? 'detailed' : 'normal';
  return {
    opponentChallenge,
    comebackAssistance,
    economySafety,
    automation: (profile?.automation as AutomationPreference) || 'recommendations',
    explanations
  };
}

export function mapGedOutcomesToProfilePatch(outcomes: {
  opponentChallenge?: OpponentChallengeOutcome;
  comebackAssistance?: ComebackAssistanceOutcome;
  economySafety?: EconomySafetyOutcome;
  automation?: AutomationPreference;
  explanations?: ExplanationDetailOutcome;
}): { profile: Partial<SmartSettingsProfile>; settings?: Partial<GameSettingsState> } {
  const profile: Partial<SmartSettingsProfile> = { experienceStyle: 'custom', customOverridesDetected: true };
  const settings: Partial<GameSettingsState> = {};
  if (outcomes.opponentChallenge === 'relaxed') profile.experienceStyle = 'relaxed';
  if (outcomes.opponentChallenge === 'balanced') profile.experienceStyle = 'balanced';
  if (outcomes.opponentChallenge === 'aggressive') profile.experienceStyle = 'competitive';
  if (outcomes.opponentChallenge === 'ruthless') profile.experienceStyle = 'hardcore';
  if (outcomes.comebackAssistance === 'off') profile.aiFairness = 'strictly_equal';
  if (outcomes.comebackAssistance === 'subtle') profile.aiFairness = 'smarter_decisions_only';
  if (outcomes.comebackAssistance === 'moderate') profile.aiFairness = 'limited_adaptation';
  if (outcomes.comebackAssistance === 'strong') profile.aiFairness = 'fully_adaptive';
  if (outcomes.economySafety === 'free') settings.economyReserveStrength = 'low';
  if (outcomes.economySafety === 'balanced') settings.economyReserveStrength = 'balanced';
  if (outcomes.economySafety === 'conservative') settings.economyReserveStrength = 'high';
  if (outcomes.automation) profile.automation = outcomes.automation;
  if (outcomes.explanations === 'minimal') profile.guidance = 'minimal';
  if (outcomes.explanations === 'normal') profile.guidance = 'important_only';
  if (outcomes.explanations === 'detailed') profile.guidance = 'guided';
  return { profile, settings };
}

export function answerIntentLayerQuestion(rawQuery: string, state: any, settings: any, actorHint?: any): GameExplanation | null {
  const q = String(rawQuery || '').toLowerCase();
  if (!q) return null;
  // V10.1 (SECTION 20BH): the phrases are anchored (the whole question has to be the goal question). They were plain substring
  // tests, so "how do i get a loan" and "am i losing money to loan interest" were answered with the tracked-goal text.
  const kind = v101AskIntentLayerKind(q);
  if (!kind) return null;
  const actor = resolveIntentActor(state, actorHint);
  const objective = resolveCurrentObjective(state, settings, actor, state?.playerTrackedObjective);
  if (kind === 'losing') {
    const events = (state?.gameActivityLedger?.events || state?.eventLogs || []).slice(0, 12);
    const recent = events.map((e: any) => e.summary || e.title || e.eventType).filter(Boolean).slice(0, 4).join(' ');
    const cash = actor?.money || 0;
    return createGameExplanation({
      whatHappened: 'You asked why the current position is slipping.',
      why: recent || `Your cash is $${cash.toLocaleString('en-AU')} and the tracked goal is ${objective.title}.`,
      whatChanged: objective.blockers[0] || `Goal progress ${objective.progress.completed}/${objective.progress.total}.`,
      next: objective.recommendedNextStep?.label || 'Raise cash or contest the nearest region.',
      navigation: [objective.recommendedNextStep?.navigation || navAction('progress', 'Open Progress'), navAction('ledger', 'Open Activity Ledger')].filter(Boolean) as IntentNavAction[],
      sourceSystem: 'Ask the Game'
    });
  }
  if (kind === 'goal') {
    return createGameExplanation({
      whatHappened: `Current goal: ${objective.title}`,
      why: objective.description,
      whatChanged: `${objective.progress.completed}/${objective.progress.total} requirements complete.`,
      next: objective.recommendedNextStep?.label || 'Follow Recommended Now.',
      navigation: [objective.recommendedNextStep?.navigation, navAction('ask_game', 'Ask Why')].filter(Boolean) as IntentNavAction[],
      sourceSystem: 'Ask the Game'
    });
  }
  if (kind === 'path') {
    const path = deriveGoalPath({
      sourceType: objective.sourceType,
      sourceId: objective.sourceId,
      title: objective.title,
      targetName: objective.sourceType === 'crafting' ? objective.sourceId : undefined,
      regionId: objective.sourceType === 'travel' || objective.sourceType === 'region_control' ? objective.sourceId : undefined
    }, state, actor, settings);
    return createGameExplanation({
      whatHappened: `Path to ${path.title}`,
      why: path.steps.filter(s => !s.completed).map(s => s.label).slice(0, 4).join('; ') || 'Most requirements are already complete.',
      whatChanged: `${path.completedCount}/${path.totalCount} path steps done.`,
      next: path.recommendedNext?.label || 'Do the next listed step.',
      navigation: [path.recommendedNext?.navigation || navAction('progress', 'Open Progress')].filter(Boolean) as IntentNavAction[],
      sourceSystem: 'Ask the Game'
    });
  }
  if (kind === 'tracked') {
    return createGameExplanation({
      whatHappened: `Your tracked goal requires ${objective.requirements.filter(r => !r.satisfied).map(r => r.label).join(', ') || 'no remaining items'}.`,
      why: objective.description,
      whatChanged: objective.blockers.join('; ') || 'No blockers.',
      next: objective.recommendedNextStep?.label || 'Continue the current plan.',
      navigation: [objective.recommendedNextStep?.navigation].filter(Boolean) as IntentNavAction[],
      sourceSystem: 'Ask the Game'
    });
  }
  return null;
}

export function objectiveMentionsItem(objective: CurrentObjective | null | undefined, item: string): boolean {
  if (!objective || !item) return false;
  const blob = `${objective.title} ${objective.description} ${objective.sourceId} ${objective.requirements.map(r => r.label).join(' ')}`.toLowerCase();
  return blob.includes(String(item).toLowerCase());
}

export function purchaseWouldBreakTrackedGoal(objective: CurrentObjective | null | undefined, actor: any, spend: number): boolean {
  if (!objective || !actor || !spend) return false;
  const cashReq = objective.requirements.find(r => /cash|\$|money|reserve/i.test(r.label));
  const target = Number(cashReq?.targetValue || 0);
  if (!target) return false;
  return (actor.money || 0) - spend < target && !cashReq?.satisfied;
}

if (typeof window !== 'undefined') {
  (window as any).runPlayerIntentLayerSelfTests = gameSelfTests.runPlayerIntentLayerSelfTests;
}

export function getGroupedInventory(inventory: string[], resourcePrices: Record<string, number>): GroupedInventoryItem[] {
  const counts = (inventory || []).reduce<Record<string, number>>((acc, resource) => {
    acc[resource] = (acc[resource] || 0) + 1;
    return acc;
  }, {});

  return Object.entries(counts).map(([resource, count]) => {
    // V9.9 (SECTION 20AU): crafted goods have a price (v99ResourceBasePrice) — every one of them was listed, and sold, at $120.
    const basePrice = v99ResourceBasePrice(resource);
    const currentPrice = resourcePrices[resource] || basePrice || 100;
    const usedInRecipes = CRAFTING_RECIPES
      .filter(recipe => Boolean((recipe.inputs as unknown as Record<string, number>)?.[resource]))
      .map(recipe => recipe.output);
    const craftReadyRecipes = CRAFTING_RECIPES.filter(recipe => Object.entries(recipe.inputs).every(([input, required]) => (
      (counts[input] || 0) >= Number(required)
    )));
    const isCraftReady = craftReadyRecipes.some(recipe => Boolean((recipe.inputs as unknown as Record<string, number>)?.[resource]));
    const neededForRecipes = CRAFTING_RECIPES
      .filter(recipe => Boolean((recipe.inputs as unknown as Record<string, number>)?.[resource]) && !Object.entries(recipe.inputs).every(([input, required]) => (
        (counts[input] || 0) >= Number(required)
      )))
      .map(recipe => recipe.output);
    const valueRatio = currentPrice / Math.max(1, basePrice);
    const trendLabel = valueRatio >= 1.25
      ? 'High demand'
      : valueRatio <= 0.85
        ? 'Below base'
        : 'Stable';

    return {
      resource,
      count,
      category: v99InventoryCategory(resource), // V9.9 (SECTION 20AU): a crafted good shows its recipe's category (was 'unknown')
      currentPrice,
      basePrice,
      trendLabel,
      isHighDemand: valueRatio >= 1.2,
      isCraftReady,
      usedInRecipes,
      neededForRecipes,
      valueRatio
    };
  });
}


export function evaluateAiCommandCenterGamePhaseVisibility(
  phase: StandardizedGamePhase | string,
  gameStateOrIsPaused?: any,
  gameSettingsOrActiveModal?: any,
  surfaceManagerState?: GlobalUISurfaceManagerState
): {
  shouldShow: boolean;
  autoMinimized: boolean;
  reason: string;
} {
  let gameState: any = undefined;
  let gameSettings: GameSettingsState | undefined = undefined;
  let surfaceState: GlobalUISurfaceManagerState | undefined = surfaceManagerState;

  if (typeof gameStateOrIsPaused === 'boolean') {
    gameState = { isPaused: gameStateOrIsPaused };
    if (typeof gameSettingsOrActiveModal === 'string') {
      surfaceState = { activeBlockingModal: gameSettingsOrActiveModal } as any;
    }
  } else {
    gameState = gameStateOrIsPaused;
    if (gameSettingsOrActiveModal && typeof gameSettingsOrActiveModal === 'object') {
      gameSettings = gameSettingsOrActiveModal;
    } else if (typeof gameSettingsOrActiveModal === 'string') {
      surfaceState = { activeBlockingModal: gameSettingsOrActiveModal } as any;
    }
  }

  const settings = gameSettings || (typeof createDefaultGameSettings === 'function' ? createDefaultGameSettings() : undefined);
  const autoHide = typeof sanitizeAutoHideSettings === 'function' && settings?.autoHideSettings ? sanitizeAutoHideSettings(settings.autoHideSettings) : { autoHideAiCommandNoContext: false };

  // 1. Main Menu / Setup / Start Screen
  if (phase === 'main_menu' || phase === 'setup') {
    const isStartScreenSettingActive = settings?.commandCenterSettings?.hideWidgetOnStartScreen ?? true;
    const allowStartScreenFloating = settings?.showFloatingControlsOnStartScreen ?? false;
    const hideGameplaySidePanels = settings?.hideGameplaySidePanelsOnStartScreen ?? true;

    if (isStartScreenSettingActive && !allowStartScreenFloating && hideGameplaySidePanels) {
      return {
        shouldShow: false,
        autoMinimized: false,
        reason: 'Hidden by default on Main Menu / Setup / Start Screen'
      };
    }
  }

  // 2. Blocking Approvals / Active Blocking Modals / Save-Load Overlay / Replay
  const activeModal = surfaceState?.activeBlockingModal;
  if (
    phase === 'approval_waiting' ||
    phase === 'save_load' ||
    phase === 'replay' ||
    (activeModal !== null && activeModal !== undefined && activeModal !== 'ai_command_center_modal')
  ) {
    return {
      shouldShow: false,
      autoMinimized: true,
      reason: `Auto-minimized/hidden automatically during ${phase} or active blocking modal ${activeModal}`
    };
  }

  // 3. Post-Match: Restored to preferred visibility
  if (phase === 'post_match') {
    return {
      shouldShow: true,
      autoMinimized: false,
      reason: 'Restored to preferred visibility post-match'
    };
  }

  // 4. Human Turn / AI Turn / Paused: Eligible for display according to user settings
  if (phase === 'human_turn' || phase === 'ai_turn' || phase === 'paused' || gameState?.isPaused) {
    const isEnabled = settings?.commandCenterSettings?.enabled ?? true;
    if (!isEnabled) {
      return {
        shouldShow: false,
        autoMinimized: false,
        reason: 'AI Command Center widget disabled in settings'
      };
    }

    if (autoHide.autoHideAiCommandNoContext) {
      const isAiTurnOrAuto = Boolean(settings?.autoModeEnabled || gameState?.isAiTurn || phase === 'ai_turn');
      if (!isAiTurnOrAuto) {
        return {
          shouldShow: false,
          autoMinimized: false,
          reason: 'Contextual visibility: hidden outside AI turn/mode'
        };
      }
    }

    return {
      shouldShow: true,
      autoMinimized: false,
      reason: 'Eligible for display during active gameplay/paused state'
    };
  }

  return {
    shouldShow: true,
    autoMinimized: false,
    reason: 'Eligible for display'
  };
}


export function evaluateCommandCenterSnapshot(
  state: GameState,
  actorId: string
): CommandCenterSnapshot {
  const settings = (state as any).gameSettings || (state as any).settings || DEFAULT_GAME_SETTINGS;
  const posScore = evaluateCompetitivePositionScore(state, settings, actorId);
  const share = posScore.components?.estimatedWinProbability ?? 0.5, winProb = Math.min(0.99, Math.max(0.01, share > 1 ? share / 100 : share)); // V11.4: it is a share already; it was divided by 100 once more and always came out as 1%

  let aheadBehindStatus: 'dominant' | 'ahead' | 'balanced' | 'behind' | 'critical' = 'balanced';
  if (posScore.overallScore >= 80) {
    aheadBehindStatus = 'dominant';
  } else if (posScore.overallScore >= 60) {
    aheadBehindStatus = 'ahead';
  } else if (posScore.overallScore >= 40) {
    aheadBehindStatus = 'balanced';
  } else if (posScore.overallScore >= 20) {
    aheadBehindStatus = 'behind';
  } else {
    aheadBehindStatus = 'critical';
  }

  const actor = (state as any).actorsById?.[actorId] ||
    (actorId === 'player' ? (state as any).player : (actorId === 'ai' ? (state as any).aiPlayer : null)) || null;

  const currentTurn = state.turnCounter || state.day || 1;
  const currentDay = state.day || 1;

  const metricSnapshots: Record<string, number> = {
    overallScore: posScore.overallScore,
    relativeScore: posScore.relativeScore,
    winProbability: winProb,
    economy: posScore.components?.economy ?? 50,
    regionalControl: posScore.components?.regionalControl ?? 50,
    infrastructure: posScore.components?.infrastructure ?? 50,
    actionEfficiency: posScore.components?.actionEfficiency ?? 50,
    momentum: posScore.components?.momentum ?? 50,
    riskExposure: posScore.components?.riskExposure ?? 50,
    debtPressure: posScore.components?.debtPressure ?? 50,
    cash: actor?.money ?? 0,
    actionsUsed: actor?.actionsUsedThisTurn ?? 0,
  };

  const telemetry: CommandCenterTelemetry = {
    lastEvaluatedTimestamp: Date.now(),
    evaluationDurationMs: 0,
    turnNumber: currentTurn,
    dayNumber: currentDay,
    actorId,
    competitivePositionScore: posScore.overallScore,
    winProbabilityEstimate: winProb,
    activeAlertsCount: 0,
    metricSnapshots,
  };

  const baseState = createDefaultCommandCenterState();
  return {
    ...baseState,
    telemetry,
    lastEvaluatedTurn: currentTurn,
  };
}

export function evaluateCommandCenterRecommendations(
  state: GameState,
  actorId: string
): CommandCenterRecommendation[] {
  const actor = (state as any).actorsById?.[actorId] ||
    (actorId === 'player' ? (state as any).player : (actorId === 'ai' ? (state as any).aiPlayer : null)) || null;

  if (!actor) return [];

  const money = actor.money || 0;
  const currentSupplies = typeof actor.currentSupplies === 'number' ? actor.currentSupplies : 100;
  const inventory = Array.isArray(actor.inventory) ? actor.inventory : [];

  const candidatePool: Array<{
    type: string;
    title: string;
    score: number;
    reasoning: string;
    payload?: Record<string, any>;
    category: string;
  }> = [];

  const targetRegion = actor.currentRegion === 'QLD' ? 'NSW' : 'QLD';
  candidatePool.push({
    type: 'travel',
    title: `Travel to ${targetRegion}`,
    score: 75,
    reasoning: `Relocate to ${targetRegion} to expand deposit coverage and secure regional bonuses.`,
    payload: { region: targetRegion },
    category: 'safest_move'
  });

  if (inventory.length > 0) {
    const itemToSell = inventory[0];
    candidatePool.push({
      type: 'sell_market',
      title: `Sell ${itemToSell} on Market`,
      score: 82,
      reasoning: `Liquidate ${itemToSell} into cash reserve to maintain high liquidity.`,
      payload: { item: itemToSell },
      category: 'resource_preservation'
    });
  } else {
    candidatePool.push({
      type: 'buy_market',
      title: 'Acquire Strategic Resources',
      score: 70,
      reasoning: 'Purchase key resources while market prices are stable.',
      payload: { resource: 'Iron Ore' },
      category: 'resource_preservation'
    });
  }

  candidatePool.push({
    type: 'craft',
    title: 'Craft Equipment Upgrade',
    score: 88,
    reasoning: 'Combine raw materials into high-tier equipment for permanent efficiency gains.',
    payload: { recipe: 'High-Lumen Torch' },
    category: 'highest_upside'
  });

  candidatePool.push({
    type: 'deposit',
    title: 'Make Regional Deposit in Current Zone',
    score: 92,
    reasoning: 'Invest capital in regional deposits to secure regional dominance and VP multiplier.',
    payload: { amount: Math.min(money, 500) },
    category: 'best_next_move'
  });

  candidatePool.push({
    type: 'restock_supplies',
    title: 'Restock Expedition Supplies',
    score: currentSupplies < 50 ? 95 : 60,
    reasoning: currentSupplies < 50
      ? 'Critical: Supplies depleted, restock immediately to avoid condition penalties.'
      : 'Maintain supply margin for upcoming long-distance journeys.',
    payload: { amount: 50 },
    category: 'best_recovery'
  });

  candidatePool.push({
    type: 'invest',
    title: 'Contribute to Team Treasury',
    score: 78,
    reasoning: 'Deposit funds into Team Treasury to fund shared infrastructure and team initiatives.',
    payload: { amount: 250 },
    category: 'best_team_move'
  });

  candidatePool.sort((a, b) => b.score - a.score);

  const topChoice = candidatePool[0];
  const counterfactuals = computeCounterfactualEvaluations(topChoice, candidatePool);

  const cfMap = new Map<string, number>();
  counterfactuals.forEach(cf => {
    cfMap.set(cf.candidateType, cf.counterfactualUtilityDelta);
  });

  const categories: Array<{ cat: string; titlePrefix: string }> = [
    { cat: 'best_next_move', titlePrefix: 'Primary Choice' },
    { cat: 'safest_move', titlePrefix: 'Low-Risk Option' },
    { cat: 'highest_upside', titlePrefix: 'High-Growth Option' },
    { cat: 'best_long_term', titlePrefix: 'Strategic Asset' },
    { cat: 'best_recovery', titlePrefix: 'Recovery Action' },
    { cat: 'best_team_move', titlePrefix: 'Synergy Move' },
    { cat: 'resource_preservation', titlePrefix: 'Capital Saver' },
  ];

  const recommendations: CommandCenterRecommendation[] = [];

  categories.forEach((catObj, index) => {
    const match = candidatePool.find(c => c.category === catObj.cat) || candidatePool[index % candidatePool.length];
    if (match) {
      const delta = match === topChoice ? 0 : (cfMap.get(match.type) ?? (match.score - topChoice.score));
      recommendations.push({
        id: `rec_${actorId}_${catObj.cat}`,
        title: `${catObj.titlePrefix}: ${match.title}`,
        category: catObj.cat,
        description: match.reasoning,
        expectedImpact: `Score Impact: +${match.score} pts (Delta: ${delta >= 0 ? '+' : ''}${delta})`,
        confidence: Math.round(Math.min(0.99, Math.max(0.60, match.score / 100)) * 100) / 100,
        priority: index + 1,
        actionType: match.type,
        actionPayload: match.payload,
        reasoning: match.reasoning,
        counterfactualDelta: delta,
      });
    }
  });

  return recommendations;
}

export function evaluateCommandCenterPriorities(
  state: GameState,
  actorId: string
): CommandCenterPriority[] {
  const actor = (state as any).actorsById?.[actorId] ||
    (actorId === 'player' ? (state as any).player : (actorId === 'ai' ? (state as any).aiPlayer : null)) || null;

  const money = actor?.money ?? 0;
  const currentSupplies = typeof actor?.currentSupplies === 'number' ? actor.currentSupplies : 100;
  const condition = actor?.condition || 'healthy';

  const potentialPriorities: Array<{
    id: string;
    title: string;
    category: string;
    urgency: 'low' | 'medium' | 'high' | 'critical';
    weight: number;
    description: string;
    suggestedAction?: string;
  }> = [];

  if (money < 500 || actor?.inEconomicRecovery) {
    const urgency = money < 200 ? 'critical' : 'high';
    potentialPriorities.push({
      id: `prio_${actorId}_liquidity`,
      title: 'Liquidity Reserve Protection',
      category: 'economy',
      urgency,
      weight: money < 200 ? 98 : 88,
      description: `Cash reserves stand at $${money}. Secure liquidity reserve to fund operations and manage debt.`,
      suggestedAction: 'Sell inventory items or request cash transfer from team treasury.'
    });
  }

  if (currentSupplies < 40 || condition !== 'healthy') {
    const urgency = currentSupplies < 20 || condition === 'critical' ? 'critical' : 'high';
    potentialPriorities.push({
      id: `prio_${actorId}_supplies`,
      title: 'Supply Margin Restock',
      category: 'survival',
      urgency,
      weight: currentSupplies < 20 ? 95 : 82,
      description: `Expedition supplies are at ${currentSupplies}%. Prevent travel cost penalties and condition degradation.`,
      suggestedAction: 'Visit nearest supply hub to restock to maximum capacity.'
    });
  }

  potentialPriorities.push({
    id: `prio_${actorId}_territory`,
    title: 'Regional Deposit Expansion',
    category: 'territory',
    urgency: 'high',
    weight: 75,
    description: 'Expand region deposits in contested zones to lock in regional dominance and VP bonuses.',
    suggestedAction: 'Travel to strategic regions and execute region deposit actions.'
  });

  potentialPriorities.push({
    id: `prio_${actorId}_crafting`,
    title: 'Equipment & Tech Progression',
    category: 'progression',
    urgency: 'medium',
    weight: 65,
    description: 'Craft high-tier equipment and unlock regional mastery perks to boost action efficiency.',
    suggestedAction: 'Acquire required recipe ingredients and perform crafting.'
  });

  potentialPriorities.push({
    id: `prio_${actorId}_contracts`,
    title: 'Regional Contract Fulfillment',
    category: 'infrastructure',
    urgency: 'medium',
    weight: 60,
    description: 'Fulfill open regional contracts to earn cash rewards, faction standing, and bonus VP.',
    suggestedAction: 'Review active contracts and submit required deliverables.'
  });

  potentialPriorities.sort((a, b) => b.weight - a.weight);
  return potentialPriorities.slice(0, 5);
}

export function evaluateCommandCenterRisks(
  state: GameState,
  actorId: string
): CommandCenterRisk[] {
  const actor = (state as any).actorsById?.[actorId] ||
    (actorId === 'player' ? (state as any).player : (actorId === 'ai' ? (state as any).aiPlayer : null)) || null;

  const currentTurn = state.turnCounter || state.day || 1;
  const money = actor?.money ?? 0;
  const currentSupplies = typeof actor?.currentSupplies === 'number' ? actor.currentSupplies : 100;
  const condition = actor?.condition || 'healthy';

  const detectedRisks: CommandCenterRisk[] = [];

  if (money < 500) {
    const severity = money < 200 ? 'critical' : 'high';
    detectedRisks.push({
      id: `risk_${actorId}_liquidity`,
      title: 'Critical Cash Liquidity Deficit',
      severity,
      category: 'liquidity',
      description: `Available cash ($${money}) is below safe operational threshold. Risk of default on interest payments.`,
      mitigation: 'Liquidate excess market resources or request emergency treasury assistance.',
      turnDetected: currentTurn
    });
  }

  if (currentSupplies < 35 || condition === 'strained' || condition === 'critical') {
    const severity = currentSupplies < 15 || condition === 'critical' ? 'critical' : 'high';
    detectedRisks.push({
      id: `risk_${actorId}_supply`,
      title: 'Supply Shortage & Condition Strain',
      severity,
      category: 'supply',
      description: `Supplies at ${currentSupplies}%, condition "${condition}". Movement costs and action efficiency compromised.`,
      mitigation: 'Execute restock supplies action immediately before taking non-essential journeys.',
      turnDetected: currentTurn
    });
  }

  const posScore = evaluateCompetitivePositionScore(state, (state as any).gameSettings || DEFAULT_GAME_SETTINGS, actorId);
  if (posScore.relativeScore < 0.85) {
    const severity = posScore.relativeScore < 0.65 ? 'critical' : 'high';
    detectedRisks.push({
      id: `risk_${actorId}_threat`,
      title: 'Rival Strategic Dominance Exposure',
      severity,
      category: 'rival_threat',
      description: `Relative competitive score stands at ${(posScore.relativeScore * 100).toFixed(0)}% of rival benchmark.`,
      mitigation: 'Coordinate team deposits in high-value regions and complete high-payout challenges.',
      turnDetected: currentTurn
    });
  }

  const apUsed = actor?.actionsUsedThisTurn || 0;
  const apBudget = actor?.maxActionsPerTurn || state.maxActionsPerTurn || 3;
  if (apUsed < apBudget) {
    detectedRisks.push({
      id: `risk_${actorId}_ap_unspent`,
      title: 'Unspent Action Budget at Turn End',
      severity: 'medium',
      category: 'turn_end',
      description: `${apBudget - apUsed} AP remaining unspent before turn completion.`,
      mitigation: 'Utilize remaining AP on low-risk restock, travel, or market actions before ending turn.',
      turnDetected: currentTurn
    });
  }

  return detectedRisks;
}

export function evaluateCommandCenterOpportunities(
  state: GameState,
  actorId: string
): CommandCenterOpportunity[] {
  const actor = (state as any).actorsById?.[actorId] ||
    (actorId === 'player' ? (state as any).player : (actorId === 'ai' ? (state as any).aiPlayer : null)) || null;

  const currentTurn = state.turnCounter || state.day || 1;
  const opportunities: CommandCenterOpportunity[] = [];

  const directorRequests = (state as any).autoModeRuntime?.directorRequests ||
    (state as any).autoModeRuntimeState?.directorRequests || [];
  if (Array.isArray(directorRequests) && directorRequests.length > 0) {
    directorRequests.forEach((req: any, index: number) => {
      opportunities.push({
        id: `opp_ged_${req.id || index}`,
        title: `GED Adaptive Opportunity: ${req.reason || 'Director Request'}`,
        category: 'ged_director',
        potentialValue: `+${req.maximumImpact || 1000} Impact Value`,
        description: req.reason || 'Game Experience Director pacing intervention available.',
        expirationTurn: currentTurn + 3,
        suggestedAction: 'Accept GED recommendation to receive adaptive pacing boost.'
      });
    });
  }

  const marketTrend = state.marketTrend || 'stable';
  if (marketTrend === 'rising' || marketTrend === 'volatile') {
    opportunities.push({
      id: `opp_${actorId}_market_surge`,
      title: `Market Trend Arbitrage: ${marketTrend.toUpperCase()}`,
      category: 'market',
      potentialValue: 'High Profit Margin (+25-50%)',
      description: `Resource market prices are currently ${marketTrend}. Selling stockpiled resources yields premium cash.`,
      expirationTurn: currentTurn + 2,
      suggestedAction: 'Liquidate high-tier inventory items into the surging market.'
    });
  } else {
    opportunities.push({
      id: `opp_${actorId}_market_buy`,
      title: 'Discounted Resource Acquisition',
      category: 'market',
      potentialValue: 'Cost Savings on Crafting Inputs',
      description: 'Market prices are stable. Ideal timing to purchase raw materials for upcoming craft recipes.',
      expirationTurn: currentTurn + 3,
      suggestedAction: 'Buy raw materials from market for crafting pipeline.'
    });
  }

  const inventory = Array.isArray(actor?.inventory) ? actor.inventory : [];
  if (typeof CRAFTING_RECIPES !== 'undefined' && Array.isArray(CRAFTING_RECIPES)) {
    const craftable = CRAFTING_RECIPES.find((recipe: any) =>
      recipe.inputs && Object.entries(recipe.inputs).every(([res, count]) =>
        inventory.filter((i: string) => i === res).length >= (count as number)
      )
    );
    if (craftable) {
      opportunities.push({
        id: `opp_${actorId}_craft_${craftable.id}`,
        title: `Immediate Craft Ready: ${craftable.name || craftable.id}`,
        category: 'crafting',
        potentialValue: '+$1,500 Net Worth & Gear Stats',
        description: `All required ingredients for ${craftable.name || craftable.id} are available in inventory.`,
        suggestedAction: `Execute craft action for ${craftable.name || craftable.id}.`
      });
    }
  }

  const expRun = (state as any).expeditionRun;
  if (expRun?.active || (state as any).activeExpeditions) {
    opportunities.push({
      id: `opp_${actorId}_expedition`,
      title: `Expedition Advancement (Leg ${expRun?.currentLeg || 1})`,
      category: 'expedition',
      potentialValue: 'Rare Relic & Core Rewards',
      description: 'Expedition leg is active and ready for advancement toward Heard Island mineral core rewards.',
      expirationTurn: currentTurn + 4,
      suggestedAction: 'Advance expedition leg to claim high-tier relic loot.'
    });
  }

  const regionalContracts = (state as any).regionalContracts || {};
  const activeContracts = Object.values(regionalContracts).filter((c: any) => c && c.status === 'open');
  if (activeContracts.length > 0) {
    const contract: any = activeContracts[0];
    opportunities.push({
      id: `opp_${actorId}_contract_${contract.id || 'open'}`,
      title: `Open Contract: ${contract.title || contract.id}`,
      category: 'contract',
      potentialValue: `+$${contract.rewardCash || 1200} Cash & VP`,
      description: `Regional contract available in ${contract.region || 'current zone'} with high payout.`,
      expirationTurn: currentTurn + 3,
      suggestedAction: 'Sign regional contract and submit deliverables.'
    });
  }

  return opportunities;
}

export function evaluateCommandCenterExplanations(
  state: GameState,
  actorId: string
): CommandCenterExplanation[] {
  const settings = (state as any).gameSettings || (state as any).settings || DEFAULT_GAME_SETTINGS;
  const posScore = evaluateCompetitivePositionScore(state, settings, actorId);
  const recommendations = evaluateCommandCenterRecommendations(state, actorId);
  const actor = (state as any).actorsById?.[actorId] ||
    (actorId === 'player' ? (state as any).player : (actorId === 'ai' ? (state as any).aiPlayer : null)) || null;

  const explanations: CommandCenterExplanation[] = [];

  let statusText = 'balanced match status';
  if (posScore.overallScore >= 80) statusText = 'dominant lead';
  else if (posScore.overallScore >= 60) statusText = 'favorable advantage';
  else if (posScore.overallScore >= 40) statusText = 'competitive balance';
  else if (posScore.overallScore >= 20) statusText = 'trailing position';
  else statusText = 'critical deficit';

  const econComp = posScore.components?.economy ?? 50;
  const regComp = posScore.components?.regionalControl ?? 50;
  const infraComp = posScore.components?.infrastructure ?? 50;
  const momComp = posScore.components?.momentum ?? 50;

  explanations.push({
    id: `exp_${actorId}_position`,
    title: `Match position: ${Math.round(posScore.overallScore)} of 100`,
    summary: `Current overall competitive score is ${posScore.overallScore}/100, reflecting a ${statusText} relative to game stage benchmark ${posScore.expectedScoreForGameStage}.`,
    detailedRationale: `Position score combines Economy (${econComp}), Regional Control (${regComp}), Infrastructure (${infraComp}), and Momentum (${momComp}). Under standard match rules, relative competitive score stands at ${(posScore.relativeScore * 100).toFixed(0)}% against rival average.`,
    contributingFactors: [
      { factor: 'Economy Score Component', weight: posScore.activeWeights?.economy ?? 0.35 },
      { factor: 'Regional Control Component', weight: posScore.activeWeights?.territoryControl ?? 0.25 },
      { factor: 'Infrastructure & Tech', weight: posScore.activeWeights?.infrastructure ?? 0.20 },
      { factor: 'Momentum & Action Efficiency', weight: posScore.activeWeights?.momentum ?? 0.20 },
    ],
    counterfactualAlternatives: [
      'Shift focus to regional deposit expansion to boost territory score component',
      'Liquidate stockpiled inventory into cash to reinforce economy score floor',
    ],
    gameRuleContext: 'Match scoring evaluates relative performance against turn-indexed benchmark curves across economy, territory, infrastructure, and risk exposure.'
  });

  if (recommendations.length > 0) {
    const topRec = recommendations[0];
    const altRecs = recommendations.slice(1, 4).map(r => r.title);
    explanations.push({
      id: `exp_${actorId}_recommendation`,
      title: `Top Recommendation Rationale: ${topRec.title}`,
      summary: topRec.description,
      detailedRationale: `Selected as the optimal move with highest confidence score (${(topRec.confidence * 100).toFixed(0)}%). The action aligns with active operational directives and produces a counterfactual utility delta of ${(topRec.counterfactualDelta ?? 0) >= 0 ? '+' : ''}${topRec.counterfactualDelta ?? 0} pts compared to alternative moves.`,
      contributingFactors: [
        { factor: 'Expected Utility Score Delta', weight: 0.45 },
        { factor: 'Operational Directive Alignment', weight: 0.30 },
        { factor: 'Safety Margin & Risk Avoidance', weight: 0.25 },
      ],
      counterfactualAlternatives: altRecs,
      gameRuleContext: 'Co-Pilot recommendations evaluate candidate moves using multi-objective scoring weighted by current liquidity reserves, AP budget, and regional control priorities.'
    });
  }

  const activeDirective = (actor as any)?.activeDirective || (actor as any)?.plan?.summary || 'Maintain Operational Growth';
  const role = (actor as any)?.teamAiRole || 'contributor';
  explanations.push({
    id: `exp_${actorId}_ai_planning`,
    title: `AI Planning & Tactical Directive Logic`,
    summary: `Active AI directive "${activeDirective}" under team role "${role}".`,
    detailedRationale: `The AI planning engine prioritizes actions that fulfill strategic directives while maintaining minimum liquidity thresholds ($1,000 cash reserve) and supply buffers (35%+). Strategic Command directives bias candidate move selection toward high-payout contracts and contested regional deposits.`,
    contributingFactors: [
      { factor: 'Strategic Directive Weight', weight: 0.40 },
      { factor: 'Team AI Role Priority', weight: 0.35 },
      { factor: 'Market & Resource Trends', weight: 0.25 },
    ],
    counterfactualAlternatives: [
      'Switch Strategic Command authority mode to autonomous for automated turn execution',
      'Issue emergency team directive to pool cash reserves in team treasury',
    ],
    gameRuleContext: 'Team AI logic adjusts candidate action rankings based on Strategic Command directive biases and Economy Governor recovery status.'
  });

  const money = actor?.money ?? 0;
  const supplies = typeof actor?.currentSupplies === 'number' ? actor.currentSupplies : 100;
  const apUsed = actor?.actionsUsedThisTurn ?? 0;
  const apMax = actor?.maxActionsPerTurn ?? state.maxActionsPerTurn ?? 3;
  explanations.push({
    id: `exp_${actorId}_rules`,
    title: `Game Rules & Operational Constraints Matrix`,
    summary: `Action Point budget: ${apMax - apUsed}/${apMax} AP available. Liquidity: $${money}. Expedition supplies: ${supplies}%.`,
    detailedRationale: `Current turn rules require maintaining non-zero supplies to prevent travel penalty costs, and maintaining cash reserves above interest payment thresholds. Unspent AP before turn end triggers efficiency warnings.`,
    contributingFactors: [
      { factor: 'AP Capacity Reserve', weight: 0.35 },
      { factor: 'Cash Reserve & Debt Floor', weight: 0.35 },
      { factor: 'Supply Margin Buffer', weight: 0.30 },
    ],
    counterfactualAlternatives: [
      'Execute low-AP restock before turn conclusion',
      'Take out emergency loan if cash reserves drop below debt floor',
    ],
    gameRuleContext: 'Turn mechanics enforce AP limits per day, supply degradation during long travel, and mandatory interest payments on active loans.'
  });

  return explanations;
}

export function evaluateCommandCenterBlockers(
  state: GameState,
  actorId: string
): CommandCenterBlocker[] {
  const actor = (state as any).actorsById?.[actorId] ||
    (actorId === 'player' ? (state as any).player : (actorId === 'ai' ? (state as any).aiPlayer : null)) || null;

  const blockers: CommandCenterBlocker[] = [];
  if (!actor) return blockers;

  const apUsed = actor.actionsUsedThisTurn ?? 0;
  const apMax = actor.maxActionsPerTurn ?? state.maxActionsPerTurn ?? 3;
  if (apUsed >= apMax) {
    blockers.push({
      id: `blk_${actorId}_ap`,
      title: 'Action Point Limit Reached (0 AP Remaining)',
      reason: `All ${apMax} Action Points for the current turn have been consumed.`,
      blockerType: 'ap',
      resolutionHint: 'End your current turn to reset your AP budget for the next day.',
      resolutionPath: 'End Turn -> Daily AP Refresh'
    });
  }

  const money = actor.money ?? 0;
  const inRecovery = actor.inEconomicRecovery || false;
  if (money < 100 || inRecovery) {
    blockers.push({
      id: `blk_${actorId}_cash`,
      title: 'Cash Shortage & Liquidity Lock',
      reason: `Available cash ($${money}) is insufficient for regional deposits or high-tier market actions.${inRecovery ? ' Actor is in Economic Recovery mode.' : ''}`,
      blockerType: 'resource',
      resolutionHint: 'Sell inventory resources on the market or request a cash transfer from the team treasury.',
      resolutionPath: 'Market -> Liquidate Inventory / Team Treasury -> Withdraw Funds'
    });
  }

  const supplies = typeof actor.currentSupplies === 'number' ? actor.currentSupplies : 100;
  const condition = actor.condition || 'healthy';
  if (supplies < 15 || condition === 'critical') {
    blockers.push({
      id: `blk_${actorId}_supplies`,
      title: 'Expedition Supply Exhaustion (Distance Limit)',
      reason: `Expedition supplies are critically depleted (${supplies}%). Long-distance travel is restricted to prevent condition breakdown.`,
      blockerType: 'cooldown',
      resolutionHint: 'Restock expedition supplies at the nearest supply hub or outpost.',
      resolutionPath: 'Supply Station -> Restock Supplies'
    });
  }

  const inventory = Array.isArray(actor.inventory) ? actor.inventory : [];
  if (inventory.length === 0) {
    blockers.push({
      id: `blk_${actorId}_equipment`,
      title: 'Missing Required Inventory & Gear Prerequisites',
      reason: 'No raw materials or equipment available in inventory for advanced crafting or regional contracts.',
      blockerType: 'dependency',
      resolutionHint: 'Purchase raw materials from the market or harvest regional resource nodes.',
      resolutionPath: 'Market -> Buy Raw Materials -> Workbench'
    });
  }

  const activeContracts = actor.activeContracts || [];
  const lockedContracts = Array.isArray(activeContracts) ? activeContracts.filter((c: any) => c.status === 'locked' || c.requirementsUnfulfilled) : [];
  if (lockedContracts.length > 0 || (state as any).contractLockActive) {
    blockers.push({
      id: `blk_${actorId}_contract`,
      title: 'Regional Contract & Governance Lock',
      reason: 'Target regional contracts require higher faction standing or unresolved prerequisite deliverables.',
      blockerType: 'governance',
      resolutionHint: 'Complete open prerequisite challenges to unlock higher-tier contracts.',
      resolutionPath: 'Faction Hub -> Fulfill Prerequisites -> Unlock Contract'
    });
  }

  const reservations = (state as any).teammateReservations || {};
  const isReserved = Object.keys(reservations).some(key => reservations[key]?.reservedBy !== actorId && reservations[key]?.reservedBy != null);
  const governorBlocked = (state as any).governorBlockTrace?.blocked || false;
  if (isReserved || governorBlocked) {
    blockers.push({
      id: `blk_${actorId}_reservation`,
      title: 'Teammate / Economy Governor Reservation Lock',
      reason: 'Strategic deposit zone or infrastructure slot is reserved by a teammate or restricted by Economy Governor shadow mode.',
      blockerType: 'permission',
      resolutionHint: 'Coordinate with your teammate to release target reservation or adjust Governor authority settings.',
      resolutionPath: 'Co-Pilot Settings -> Strategic Command Override / Team Chat -> Coordinate Target'
    });
  }

  return blockers;
}

export function evaluateCommandCenterTeamSummary(
  state: GameState,
  actorId: string
): CommandCenterTeamSummary | null {
  const currentActor = (state as any).actorsById?.[actorId] ||
    (actorId === 'player' ? (state as any).player : (actorId === 'ai' ? (state as any).aiPlayer : null));

  if (!currentActor) return null;

  const teamId = currentActor.teamId || 'team_1';
  const team = (state as any).teamsById?.[teamId] || (state as any).teamStateMap?.[teamId] || null;

  const actorsMap = (state as any).actorsById || {};
  let memberIds: string[] = team?.actorIds || [];
  if (memberIds.length === 0) {
    memberIds = Object.keys(actorsMap).filter(id => actorsMap[id]?.teamId === teamId);
  }
  if (memberIds.length === 0) {
    memberIds = [actorId];
  }

  const members: CommandCenterTeamMemberSummary[] = memberIds.map(mId => {
    const mActor = actorsMap[mId] || (mId === 'player' ? (state as any).player : null);
    const nw = mActor?.netWorth || mActor?.money || 0;
    const role = mActor?.teamAiRole || (mId === actorId ? 'lead' : 'contributor');
    const cond = mActor?.condition || 'healthy';
    const statusStr = mActor?.inEconomicRecovery ? 'recovering' : (cond === 'healthy' ? 'active' : cond);

    return {
      id: mId,
      name: mActor?.name || (mId === 'player' ? 'Human Player' : `AI Agent ${mId}`),
      netWorth: nw,
      role,
      state: statusStr,
      status: statusStr,
    };
  });

  const totalNetWorth = members.reduce((sum, m) => sum + m.netWorth, 0);
  const treasuryBalance = team?.treasury?.balance || 0;
  const memberCashSum = memberIds.reduce((sum, mId) => {
    const mActor = actorsMap[mId] || (mId === 'player' ? (state as any).player : null);
    return sum + (mActor?.money || 0);
  }, 0);
  const totalCash = memberCashSum + treasuryBalance;
  const totalLiquidityReserve = totalCash;

  const regionDepositsSanitized = sanitizeRegionDeposits(state?.regionDeposits || (state as any)?.regions || {});
  const regControlStats = computeRegionControlStats(regionDepositsSanitized, state?.regionControlStats?.controlHistory || []);
  let controlledRegionsCount = 0;
  memberIds.forEach(mId => {
    controlledRegionsCount += regControlStats?.totalControlled?.[mId] || 0;
  });
  if (controlledRegionsCount === 0 && team?.controlledRegionsCount) {
    controlledRegionsCount = team.controlledRegionsCount;
  }

  const activeCommitments: string[] = [];
  if (treasuryBalance > 0) activeCommitments.push(`Team Treasury Liquidity: $${treasuryBalance}`);
  if (Array.isArray((state as any).activeExpeditions) && (state as any).activeExpeditions.length > 0) {
    activeCommitments.push(`Active Team Expeditions: ${(state as any).activeExpeditions.length}`);
  }
  if (Array.isArray((state as any).teamInfrastructure) && (state as any).teamInfrastructure.length > 0) {
    activeCommitments.push(`Infrastructure Build Projects: ${(state as any).teamInfrastructure.length}`);
  }
  if (activeCommitments.length === 0) activeCommitments.push('Regional Deposit Dominance Protocol');

  const directiveStatus = (state as any).teamDirectiveStatus || (currentActor.inEconomicRecovery ? 'economic_recovery' : 'territory_expansion');
  const teamAlignmentScore = Math.min(100, Math.max(50, 70 + controlledRegionsCount * 5 + (treasuryBalance > 1000 ? 15 : 0)));

  return {
    teamId,
    teamName: team?.name || (teamId === 'team_1' ? 'Alpha Syndicate' : `Team ${teamId}`),
    memberCount: members.length,
    totalNetWorth,
    totalCash,
    totalLiquidityReserve,
    controlledRegionsCount,
    directiveStatus,
    teamAlignmentScore,
    members,
    activeCommitments,
  };
}

export function evaluateCommandCenterOpponents(
  state: GameState,
  actorId: string
): CommandCenterOpponentSummary[] {
  const targetActor = (state as any).actorsById?.[actorId] ||
    (actorId === 'player' ? (state as any).player : (actorId === 'ai' ? (state as any).aiPlayer : null));
  const targetTeamId = targetActor?.teamId;

  const actorsMap = (state as any).actorsById || {};
  const settings = (state as any).gameSettings || (state as any).settings || DEFAULT_GAME_SETTINGS;
  const currentTurn = state.turnCounter || state.day || 1;

  const opponentSummaries: CommandCenterOpponentSummary[] = [];

  const candidateOpponentIds = Object.keys(actorsMap).filter(id => {
    if (id === actorId) return false;
    if (targetTeamId && actorsMap[id]?.teamId === targetTeamId) return false;
    return true;
  });

  if (candidateOpponentIds.length === 0 && actorId === 'player' && (state as any).aiPlayer) {
    candidateOpponentIds.push('ai');
  }

  candidateOpponentIds.forEach(id => {
    const oppActor = actorsMap[id] || (id === 'ai' ? (state as any).aiPlayer : null);
    const oppPos = evaluateCompetitivePositionScore(state, settings, id);

    let threatLevel: 'low' | 'moderate' | 'high' | 'extreme' = 'moderate';
    if (oppPos.relativeScore >= 1.3) threatLevel = 'extreme';
    else if (oppPos.relativeScore >= 1.1) threatLevel = 'high';
    else if (oppPos.relativeScore >= 0.9) threatLevel = 'moderate';
    else threatLevel = 'low';

    const perceivedThreatLevel = (oppActor as any)?.perceivedThreatLevel || threatLevel;
    const netWorth = oppActor?.netWorth || oppActor?.money || 0;

    const regionDepositsSanitized = sanitizeRegionDeposits(state?.regionDeposits || (state as any)?.regions || {});
    const regControlStats = computeRegionControlStats(regionDepositsSanitized, state?.regionControlStats?.controlHistory || []);
    const controlledRegionsCount = regControlStats?.totalControlled?.[id] || (oppPos.components?.territoryControl ? Math.round((oppPos.components.territoryControl / 100) * 8) : 0);

    const predictedWinTurn = currentTurn + Math.max(3, Math.round((100 - Math.min(95, oppPos.overallScore)) / 3));

    const strategy = oppActor?.aiStrategyFocus || oppActor?.aiStrategyPreset || oppActor?.aiStrategy || 'balanced';

    let counterStrategyAdvice = 'Maintain balanced resource accumulation while monitoring rival regional deposits.';
    if (strategy === 'money-focused' || strategy === 'economy') {
      counterStrategyAdvice = 'Execute market undercutting or capture regional deposit multipliers before rival liquidates assets.';
    } else if (strategy === 'challenge-focused' || strategy === 'progression') {
      counterStrategyAdvice = 'Prioritize competing for open regional contracts and claim high-payout challenges first.';
    } else if (strategy === 'exploration-focused' || strategy === 'territory') {
      counterStrategyAdvice = 'Contest strategic regional deposits in QLD and NSW to disrupt rival territory dominance bonuses.';
    }

    opponentSummaries.push({
      actorId: id,
      name: oppActor?.name || (id === 'ai' ? 'Rival AI Syndicate' : `Opponent ${id}`),
      threatLevel,
      perceivedThreatLevel,
      netWorth,
      controlledRegionsCount,
      predictedWinTurn,
      currentStrategy: strategy,
      aiStrategy: strategy,
      counterStrategyAdvice,
    });
  });

  return opponentSummaries;
}

export function evaluateCommandCenterActivities(
  state: GameState,
  actorId: string
): CommandCenterSystemActivity[] {
  const activities: CommandCenterSystemActivity[] = [];
  const currentTurn = state.turnCounter || state.day || 1;
  const currentDay = state.day || 1;

  const ledgerLogs: string[] = (state as any).activityLedger ||
    (state as any).ledgerLog ||
    (state as any).autoModeRuntimeState?.ledgerLog || [];

  if (Array.isArray(ledgerLogs) && ledgerLogs.length > 0) {
    ledgerLogs.slice(-5).forEach((log, index) => {
      activities.push({
        id: `act_ledger_${Date.now()}_${index}`,
        timestamp: Date.now() - (index * 1000),
        turn: currentTurn,
        day: currentDay,
        actorId,
        activityType: 'activity_ledger',
        description: typeof log === 'string' ? log : JSON.stringify(log),
        metadata: { source: 'activity_ledger' }
      });
    });
  }

  const autoPackages = (state as any).autoModeRuntimeState?.activePackages ||
    (state as any).autoModeRuntimeState?.adjustmentOutcomes || [];

  if (Array.isArray(autoPackages) && autoPackages.length > 0) {
    autoPackages.slice(-3).forEach((pkg: any, index: number) => {
      activities.push({
        id: `act_automode_${Date.now()}_${index}`,
        timestamp: Date.now() - (index * 2000),
        turn: currentTurn,
        day: currentDay,
        actorId,
        activityType: 'auto_mode_adjustment',
        description: `Auto Mode Adjustment [${pkg.category || 'economy'}]: ${pkg.reason || pkg.description || 'Pacing parameter calibrated.'}`,
        metadata: { packageId: pkg.id, impact: pkg.impact }
      });
    });
  }

  const decisionTraces = (state as any).latestDecisionTraceByActor?.[actorId] ||
    (state as any).autoModeRuntimeState?.decisionTrail || [];

  if (Array.isArray(decisionTraces) && decisionTraces.length > 0) {
    decisionTraces.slice(-3).forEach((trace: any, index: number) => {
      activities.push({
        id: `act_copilot_${Date.now()}_${index}`,
        timestamp: Date.now() - (index * 1500),
        turn: currentTurn,
        day: currentDay,
        actorId,
        activityType: 'copilot_decision_trace',
        description: typeof trace === 'string' ? trace : `Co-Pilot Evaluated Action: ${trace.summary || trace.actionType || 'Move Ranked'}`,
        metadata: { confidence: trace.confidence }
      });
    });
  }

  const directorRequests = (state as any).autoModeRuntimeState?.directorRequests || [];
  if (Array.isArray(directorRequests) && directorRequests.length > 0) {
    directorRequests.slice(-2).forEach((req: any, index: number) => {
      activities.push({
        id: `act_ged_${Date.now()}_${index}`,
        timestamp: Date.now() - (index * 3000),
        turn: currentTurn,
        day: currentDay,
        actorId,
        activityType: 'ged_balance_tweak',
        description: `GED Director Request (${req.requestType || 'pacing'}): ${req.reason || 'Adaptive pacing adjustment.'}`,
        metadata: { urgency: req.urgency, maxImpact: req.maximumImpact }
      });
    });
  }

  if (activities.length === 0) {
    activities.push({
      id: `act_eval_${Date.now()}`,
      timestamp: Date.now(),
      turn: currentTurn,
      day: currentDay,
      actorId,
      activityType: 'command_center_eval',
      description: `AI Command Center evaluated intelligence snapshot for actor "${actorId}".`,
      metadata: { evaluatedTurn: currentTurn }
    });
  }

  activities.sort((a, b) => b.timestamp - a.timestamp);
  return activities.slice(0, 15);
}

export const commandCenterEvaluationCache = new Map<string, {
  key: string;
  result: CommandCenterState;
  timestamp: number;
}>();

export function evaluateCommandCenterDeduplicated(
  state: GameState,
  settings: CommandCenterSettings,
  actorId?: string,
  boundaryType?: string
): CommandCenterState {
  const s = state as any;
  const targetActorId = actorId || state?.currentActorId || 'player';
  const currentDay = state?.day || 1;
  const currentTurn = state?.turnCounter || 1;
  const matchId = s?.matchId || 'match';
  const boundary = boundaryType || 'boundary';

  if (
    s?._lastCCResult &&
    s._lastActorId === targetActorId &&
    s._lastDay === currentDay &&
    s._lastTurn === currentTurn &&
    s._lastMatchId === matchId &&
    s._lastBoundary === boundary
  ) {
    return s._lastCCResult;
  }

  const deduplicationKey = matchId + ':' + targetActorId + ':' + currentDay + ':' + currentTurn + ':' + boundary;

  // Fast-path cache lookup from Map
  const cached = commandCenterEvaluationCache.get(deduplicationKey);
  const now = Date.now();
  if (cached && (now - cached.timestamp) < 10000) {
    try {
      s._lastCCKey = cached.key;
      s._lastCCResult = cached.result;
      s._lastCCTime = cached.timestamp;
      s._lastActorId = targetActorId;
      s._lastDay = currentDay;
      s._lastTurn = currentTurn;
      s._lastMatchId = matchId;
      s._lastBoundary = boundary;
    } catch {
      // Safe fallback if state is frozen
    }
    return cached.result;
  }

  const result = evaluateCommandCenter(state, settings, targetActorId);
  commandCenterEvaluationCache.set(deduplicationKey, {
    key: deduplicationKey,
    result,
    timestamp: now
  });

  try {
    s._lastCCKey = deduplicationKey;
    s._lastCCResult = result;
    s._lastCCTime = now;
    s._lastActorId = targetActorId;
    s._lastDay = currentDay;
    s._lastTurn = currentTurn;
    s._lastMatchId = matchId;
    s._lastBoundary = boundary;
  } catch {
    // Safe fallback if state is frozen
  }

  if (commandCenterEvaluationCache.size > 100) {
    const oldestKey = commandCenterEvaluationCache.keys().next().value;
    if (oldestKey) commandCenterEvaluationCache.delete(oldestKey);
  }

  return result;
}

// Deterministic hash helper for replay event IDs (zero RNG side-effects)
export function fnv1aHashString(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

export function evaluateCommandCenter(
  state: GameState,
  settings: CommandCenterSettings,
  actorId?: string
): CommandCenterState {
  const targetActorId = actorId || state.currentActorId || 'player';
  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

  const snapshot = evaluateCommandCenterSnapshot(state, targetActorId);
  const recommendations = evaluateCommandCenterRecommendations(state, targetActorId);
  const priorities = evaluateCommandCenterPriorities(state, targetActorId);
  const risks = evaluateCommandCenterRisks(state, targetActorId);
  const opportunities = evaluateCommandCenterOpportunities(state, targetActorId);
  const explanations = evaluateCommandCenterExplanations(state, targetActorId);
  const blockers = evaluateCommandCenterBlockers(state, targetActorId);
  const teamSummary = evaluateCommandCenterTeamSummary(state, targetActorId) ?? undefined;
  const opponents = evaluateCommandCenterOpponents(state, targetActorId);
  const activities = evaluateCommandCenterActivities(state, targetActorId);

  const currentTurn = state.turnCounter || state.day || 1;
  const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const evaluationDurationMs = Math.round(endTime - startTime);

  const updatedTelemetry: CommandCenterTelemetry = {
    ...snapshot.telemetry!,
    evaluationDurationMs,
    activeAlertsCount: risks.filter(r => r.severity === 'high' || r.severity === 'critical').length,
  };

  return {
    activeTab: settings.defaultViewMode === 'detailed' ? 'overview' : 'overview',
    viewMode: settings.defaultViewMode || 'simple',
    recommendations,
    priorities,
    risks,
    opportunities,
    teamSummary,
    opponents,
    explanations,
    blockers,
    activities,
    telemetry: updatedTelemetry,
    lastEvaluatedTurn: currentTurn,
    isEvaluating: false,
  };
}


export function classifyPerformanceState(
  currentScore: number,
  benchmarkScore: number,
  options?: { absoluteCriticalThreshold?: number; winProbability?: number }
): AutoModePerformanceState {
  const criticalFloor = options?.absoluteCriticalThreshold ?? 20;

  // 1. Absolute floor check: score severely depleted
  if (currentScore < criticalFloor) {
    return 'critical_behind';
  }

  const winProb = options?.winProbability;
  const delta = currentScore - benchmarkScore;

  if (winProb !== undefined) {
    if (delta < -35 || winProb < 0.15) return 'critical_behind';
    if (delta < -20 || winProb < 0.30) return 'far_behind';
    if (delta < -7 || winProb < 0.43) return 'slightly_behind';
    if (delta <= 7 && winProb <= 0.57) return 'balanced';
    if (delta <= 20 || winProb <= 0.70) return 'slightly_ahead';
    if (delta <= 35 || winProb <= 0.85) return 'far_ahead';
    return 'dominant';
  }

  // 2. Pure score delta boundary checks
  if (delta < -35) {
    return 'critical_behind';
  } else if (delta < -20) {
    return 'far_behind';
  } else if (delta < -7) {
    return 'slightly_behind';
  } else if (delta <= 7) {
    return 'balanced';
  } else if (delta <= 20) {
    return 'slightly_ahead';
  } else if (delta <= 35) {
    return 'far_ahead';
  } else {
    return 'dominant';
  }
}

export function classifyPerformanceStateWithHysteresis(
  relativeScore: number,
  previousState: AutoModePerformanceState | undefined,
  intensity: AutoModeIntensity = 'balanced',
  currentScore?: number,
  benchmarkScore?: number,
  options?: { absoluteCriticalThreshold?: number }
): AutoModePerformanceState {
  let candidate: AutoModePerformanceState;
  const prevNormalized = previousState === 'struggling' ? 'critical_behind' : previousState;
  if (currentScore !== undefined && benchmarkScore !== undefined) {
    candidate = classifyPerformanceState(currentScore, benchmarkScore, options);
  } else {
    let behindMult = 1.0;
    let aheadMult = 1.0;
    if (intensity === 'gentle' || intensity === 'subtle') {
      behindMult = 0.95; aheadMult = 1.05;
    } else if (intensity === 'responsive' || intensity === 'aggressive') {
      behindMult = 1.05; aheadMult = 0.95;
    } else if (intensity === 'director' || intensity === 'dynamic') {
      behindMult = 1.10; aheadMult = 0.90;
    }

    const critBehindCut = 0.65 * behindMult;
    const farBehindCut = 0.80 * behindMult;
    const sligBehindCut = 0.93 * behindMult;
    const sligAheadCut = 1.07 * aheadMult;
    const farAheadCut = 1.20 * aheadMult;
    const domCut = 1.35 * aheadMult;

    if (relativeScore < critBehindCut) candidate = 'critical_behind';
    else if (relativeScore < farBehindCut) candidate = 'far_behind';
    else if (relativeScore < sligBehindCut) candidate = 'slightly_behind';
    else if (relativeScore <= sligAheadCut) candidate = 'balanced';
    else if (relativeScore <= farAheadCut) candidate = 'slightly_ahead';
    else if (relativeScore <= domCut) candidate = 'far_ahead';
    else candidate = 'dominant';
  }

  if (!prevNormalized) return candidate;

  if (currentScore !== undefined && benchmarkScore !== undefined) {
    const delta = currentScore - benchmarkScore;
    if (prevNormalized === 'critical_behind' && candidate !== 'critical_behind' && delta < -30) return 'critical_behind';
    if (prevNormalized === 'far_behind' && (candidate === 'slightly_behind' || candidate === 'balanced') && delta < -16) return 'far_behind';
    if (prevNormalized === 'slightly_behind' && candidate === 'balanced' && delta < -4) return 'slightly_behind';
    if (prevNormalized === 'balanced' && candidate === 'slightly_ahead' && delta < 10) return 'balanced';
    if (prevNormalized === 'slightly_ahead' && candidate === 'far_ahead' && delta < 24) return 'slightly_ahead';
    if (prevNormalized === 'far_ahead' && candidate === 'dominant' && delta < 39) return 'far_ahead';

    if (prevNormalized === 'dominant' && candidate === 'far_ahead' && delta > 31) return 'dominant';
    if (prevNormalized === 'far_ahead' && candidate === 'slightly_ahead' && delta > 16) return 'far_ahead';
    if (prevNormalized === 'slightly_ahead' && candidate === 'balanced' && delta > 4) return 'slightly_ahead';
    if (prevNormalized === 'balanced' && candidate === 'slightly_behind' && delta > -4) return 'balanced';
    if (prevNormalized === 'slightly_behind' && candidate === 'far_behind' && delta > -16) return 'slightly_behind';
    if (prevNormalized === 'far_behind' && candidate === 'critical_behind' && delta > -31) return 'far_behind';
  } else {
    if (prevNormalized === 'critical_behind' && candidate !== 'critical_behind' && relativeScore < 0.70) return 'critical_behind';
    if (prevNormalized === 'far_behind' && (candidate === 'slightly_behind' || candidate === 'balanced') && relativeScore < 0.84) return 'far_behind';
    if (prevNormalized === 'slightly_behind' && candidate === 'balanced' && relativeScore < 0.96) return 'slightly_behind';
    if (prevNormalized === 'balanced' && candidate === 'slightly_ahead' && relativeScore < 1.10) return 'balanced';
    if (prevNormalized === 'slightly_ahead' && candidate === 'far_ahead' && relativeScore < 1.24) return 'slightly_ahead';
    if (prevNormalized === 'far_ahead' && candidate === 'dominant' && relativeScore < 1.40) return 'far_ahead';

    if (prevNormalized === 'dominant' && candidate === 'far_ahead' && relativeScore > 1.30) return 'dominant';
    if (prevNormalized === 'far_ahead' && candidate === 'slightly_ahead' && relativeScore > 1.16) return 'far_ahead';
    if (prevNormalized === 'slightly_ahead' && candidate === 'balanced' && relativeScore > 1.04) return 'slightly_ahead';
    if (prevNormalized === 'balanced' && candidate === 'slightly_behind' && relativeScore > 0.90) return 'balanced';
    if (prevNormalized === 'slightly_behind' && candidate === 'far_behind' && relativeScore > 0.76) return 'slightly_behind';
    if (prevNormalized === 'far_behind' && candidate === 'critical_behind' && relativeScore > 0.60) return 'far_behind';
  }

  return candidate;
}

export function createDefaultAutoModeObservationWindow(): AutoModeObservationWindow {
  return {
    turnsObserved: 0,
    scoreHistory: [],
    performanceStateHistory: [],
    appliedPackagesHistory: [],
    currentState: 'balanced',
    consecutiveStateTurns: 0,
    cooldownTurnsRemaining: 0,
    confidence: 1.0,
    lastEvaluatedTurn: undefined
  };
}

export function evaluateActorPerformanceState(
  actorId: string,
  currentScore: number,
  benchmarkScore: number,
  window: AutoModeObservationWindow | undefined,
  settings: GameSettingsState,
  gameState: GameState | ExtendedGameState,
  context?: AutoModeEvaluationContext
): AutoModeObservationWindow {
  const autoSettings = settings?.autoModeSettings;
  const maxObsWindow = autoSettings?.observationWindow ?? autoSettings?.observationWindowTurns ?? 5;
  const defaultCooldown = autoSettings?.cooldownTurns ?? autoSettings?.adjustmentCooldownTurns ?? 4;
  const minConfidenceThreshold = autoSettings?.minConfidenceThreshold ?? autoSettings?.minimumConfidenceThreshold ?? autoSettings?.minimumConfidence ?? 0.70;

  const compScore = evaluateCompetitivePositionScore(gameState as GameState, settings, actorId);

  let candidateState: AutoModePerformanceState;
  if (compScore.confidence < minConfidenceThreshold) {
    candidateState = window?.currentState || 'balanced';
  } else {
    candidateState = classifyPerformanceStateWithHysteresis(
      compScore.relativeScore,
      window?.currentState,
      autoSettings?.intensity || 'balanced',
      currentScore,
      benchmarkScore,
      { absoluteCriticalThreshold: autoSettings?.absoluteCriticalThreshold ?? 20 }
    );
  }

  if (candidateState === 'struggling') {
    candidateState = 'critical_behind';
  }

  const currentTurn = (gameState as any)?.turnCounter ?? (gameState as any)?.turn ?? (gameState as any)?.day ?? 1;
  const isSameTurn = window?.lastEvaluatedTurn !== undefined && window.lastEvaluatedTurn === currentTurn;
  const hasExplicitTurnCounter = (gameState as any)?.turnCounter !== undefined;

  const prevTurnsObserved = window?.turnsObserved ?? 0;
  const prevScoreHistory = window?.scoreHistory ?? [];
  const prevStateHistory = window?.performanceStateHistory ?? [];
  const prevPackagesHistory = window?.appliedPackagesHistory ?? [];
  const prevCurrentState = window?.currentState === 'struggling' ? 'critical_behind' : window?.currentState;
  const prevConsecutiveTurns = window?.consecutiveStateTurns ?? 0;
  const prevCooldownRemaining = window?.cooldownTurnsRemaining ?? 0;

  const newTurnsObserved = isSameTurn ? (prevTurnsObserved || 1) : prevTurnsObserved + 1;

  const currentCooldown = (isSameTurn && hasExplicitTurnCounter) ? prevCooldownRemaining : Math.max(0, prevCooldownRemaining - 1);
  const recordedState = (currentCooldown > 0 && prevCurrentState) ? prevCurrentState : candidateState;

  let newScoreHistory: number[];
  let newPerformanceStateHistory: AutoModePerformanceState[];

  if (isSameTurn && prevScoreHistory.length > 0) {
    newScoreHistory = [...prevScoreHistory.slice(0, -1), compScore.overallScore];
    newPerformanceStateHistory = [...prevStateHistory.slice(0, -1), recordedState];
  } else {
    newScoreHistory = [...prevScoreHistory, compScore.overallScore].slice(-maxObsWindow);
    newPerformanceStateHistory = [...prevStateHistory, recordedState].slice(-maxObsWindow);
  }

  let consecutiveStateTurns: number;
  if (isSameTurn && hasExplicitTurnCounter) {
    consecutiveStateTurns = prevConsecutiveTurns || 1;
  } else {
    const lastRawState = prevStateHistory.length > 0 ? prevStateHistory[prevStateHistory.length - 1] : undefined;
    consecutiveStateTurns = lastRawState === candidateState ? prevConsecutiveTurns + 1 : 1;
  }

  const candidateOccurrences = newPerformanceStateHistory.filter(s => s === candidateState).length;
  const rawConfidence = candidateOccurrences / newPerformanceStateHistory.length;
  const confidence = Math.round(rawConfidence * 100) / 100;

  const PERFORMANCE_STATE_RANKS: Record<string, number> = {
    critical_behind: 0, struggling: 0,
    far_behind: 1,
    slightly_behind: 2,
    balanced: 3,
    slightly_ahead: 4,
    far_ahead: 5,
    dominant: 6
  };

  const persistenceThreshold = autoSettings?.persistenceThreshold ?? 2;
  const isPersistent = consecutiveStateTurns >= persistenceThreshold;
  const isConfidenceMet = confidence >= minConfidenceThreshold;
  const isSameState = candidateState === prevCurrentState;

  const candidateRank = PERFORMANCE_STATE_RANKS[candidateState] ?? 3;
  const prevRank = prevCurrentState ? (PERFORMANCE_STATE_RANKS[prevCurrentState] ?? 3) : candidateRank;
  const isAdjacent = Math.abs(candidateRank - prevRank) <= 1;

  let nextCurrentState: AutoModePerformanceState;
  let nextCooldownRemaining: number;

  if (prevTurnsObserved === 0 || !prevCurrentState) {
    nextCurrentState = candidateState;
    nextCooldownRemaining = defaultCooldown;
  } else if (candidateState === 'critical_behind') {
    nextCurrentState = 'critical_behind';
    nextCooldownRemaining = prevCurrentState !== 'critical_behind' ? defaultCooldown : currentCooldown;
  } else {
    // Non-adjacent transitions REQUIRE BOTH persistence AND confidence
    const canTransition = currentCooldown <= 0 && (
      isSameState ||
      (isAdjacent ? (isPersistent || isConfidenceMet) : (isPersistent && isConfidenceMet))
    );

    if (canTransition && candidateState !== prevCurrentState) {
      nextCurrentState = candidateState;
      nextCooldownRemaining = defaultCooldown;
    } else {
      nextCurrentState = prevCurrentState;
      nextCooldownRemaining = currentCooldown;
    }
  }

  const activePackagesForActor = (gameState as ExtendedGameState)?.autoModeRuntime?.activePackages
    ?.filter(p => String(p.targetActorId) === actorId)
    ?.map(p => p.packageId || p.id) ?? [];
  const updatedPackagesHistory = Array.from(new Set([...prevPackagesHistory, ...activePackagesForActor])).slice(-maxObsWindow);

  return {
    turnsObserved: newTurnsObserved,
    scoreHistory: newScoreHistory,
    performanceStateHistory: newPerformanceStateHistory,
    appliedPackagesHistory: updatedPackagesHistory,
    currentState: nextCurrentState,
    consecutiveStateTurns,
    cooldownTurnsRemaining: nextCooldownRemaining,
    confidence,
    lastEvaluatedTurn: currentTurn
  };
}

export function requestDirectorOpportunity(
  gameState: GameState | ExtendedGameState,
  request: AutoModeDirectorRequest
): { updatedState: ExtendedGameState; success: boolean } {
  const updatedState = JSON.parse(JSON.stringify(gameState)) as ExtendedGameState;
  if (!updatedState.autoModeRuntime) {
    updatedState.autoModeRuntime = createDefaultAutoModeRuntimeState();
  }
  if (!updatedState.autoModeRuntime.directorRequests) {
    updatedState.autoModeRuntime.directorRequests = [];
  }
  updatedState.autoModeRuntime.directorRequests.push(request);

  if (updatedState.dynamicGameDirectorActive && updatedState.directorEventQueue) {
    updatedState.directorEventQueue.push({
      id: request.id,
      type: request.requestType,
      targetActorId: request.actorId,
      urgency: request.urgency
    });
    pendingReplayDirectorEvents.push(mapDirectorRequestToReplay(request, true));
    return { updatedState, success: true };
  }

  pendingReplayDirectorEvents.push(mapDirectorRequestToReplay(request, false));
  return { updatedState, success: false };
}

export function evaluateAutoModeAdjustmentOutcomes(
  gameState: GameState | ExtendedGameState,
  settings: GameSettingsState
): ExtendedGameState {
  let updatedState = gameState as ExtendedGameState;
  const currentTurn = updatedState.turn || updatedState.day || 1;

  if (!updatedState.autoModeRuntime) {
    return updatedState;
  }

  const activePkgs = updatedState.autoModeRuntime.activePackages || [];
  const updatedActive: AutoModeAdjustmentRecord[] = [];

  for (const record of activePkgs) {
    const isExpired = (record.expiresTurn && currentTurn >= record.expiresTurn) ||
                      (record.remainingDurationTurns !== undefined && record.remainingDurationTurns <= 0) ||
                      record.status === 'expired';

    const targetActor = getActorById(updatedState, String(record.targetActorId));
    const scoreBefore = (record.previousValueSnapshot?.targetActorPosScore as number) ??
      (record.previousValueSnapshot?.targetActorScore as number) ??
      (record.previousValueSnapshot?.baselineCompetitiveScore as number) ??
      (record.previousValueSnapshot?.money as number) ?? (targetActor?.money ?? 50);

    const currentPosScore = evaluateCompetitivePositionScore(updatedState as GameState, settings, String(record.targetActorId));
    const scoreAfter = currentPosScore?.overallScore ?? (targetActor?.money ?? scoreBefore);

    const scoreDelta = scoreAfter - scoreBefore;
    const expectedImpactMet = record.category === 'handicap_penalty' || record.category === 'price_inflation'
      ? scoreDelta <= 5
      : scoreDelta >= 0;

    const winProbBefore = Math.min(0.95, Math.max(0.05, scoreBefore / (scoreBefore + 100)));
    const winProbAfter = Math.min(0.95, Math.max(0.05, scoreAfter / (scoreAfter + 100)));

    let recommendation: AutoModeAdjustmentOutcome['recommendation'] = isExpired ? 'expire' : 'keep';
    if (record.status === 'rolled_back' || record.reversibilityState === 'rolled_back') {
      recommendation = 'keep';
    } else if (record.previousValueSnapshot && Object.keys(record.previousValueSnapshot).length > 0) {
      if (scoreDelta > 15) {
        recommendation = 'keep';
      } else if (scoreDelta < -15) {
        recommendation = 'escalate';
        record.status = 'active';
        if (record.modifiers && typeof record.modifiers === 'object' && record.modifiers.directCashInjection) {
          record.modifiers.directCashInjection = Math.round((record.modifiers.directCashInjection as number) * 1.25);
        }
      } else if (scoreDelta < -5) {
        recommendation = 'reverse';
      }
    }

    if (recommendation === 'reverse' && record.isReversible && record.status !== 'rolled_back') {
      updatedState = rollbackAdjustmentPackage(updatedState, record);
      const recInActive = updatedState.autoModeRuntime?.activePackages?.find(r => r.id === record.id);
      if (recInActive) {
        recInActive.status = 'rolled_back';
        recInActive.reversibilityState = 'rolled_back';
      }
      record.status = 'rolled_back';
      record.reversibilityState = 'rolled_back';
      if (updatedState.autoModeRuntime) {
        if (!updatedState.autoModeRuntime.pendingMatchReplayEvents) updatedState.autoModeRuntime.pendingMatchReplayEvents = [];
        updatedState.autoModeRuntime.pendingMatchReplayEvents.push({
          eventId: `auto_rollback_${record.id}_${currentTurn}`,
          day: updatedState.day || 1,
          turn: currentTurn,
          decisionOutcome: 'rolled_back',
          appliedPackages: [record.id],
          settingsBefore: record.previousValueSnapshot || {},
          settingsAfter: { status: 'rolled_back' },
          stateHashBefore: computeCanonicalStateHash(gameState),
          stateHashAfter: computeCanonicalStateHash(updatedState)
        });
      }
    }

    const outcome: AutoModeAdjustmentOutcome = {
      adjustmentId: record.id,
      evaluationTurn: currentTurn,
      scoreBefore,
      scoreAfter,
      winProbabilityBefore: Math.round(winProbBefore * 100) / 100,
      winProbabilityAfter: Math.round(winProbAfter * 100) / 100,
      expectedImpactMet,
      sideEffects: scoreDelta < 0 ? ['Score decreased during intervention window'] : [],
      recommendation
    };

    if (!updatedState.autoModeRuntime.adjustmentOutcomes) {
      updatedState.autoModeRuntime.adjustmentOutcomes = [];
    }
    const exists = updatedState.autoModeRuntime.adjustmentOutcomes.some(
      o => o.adjustmentId === record.id && o.evaluationTurn === currentTurn
    );
    if (!exists) {
      updatedState.autoModeRuntime.adjustmentOutcomes.push(outcome);
    }

    if (isExpired) {
      if (record.isReversible) {
        if (record.status !== 'rolled_back') {
          updatedState = rollbackAdjustmentPackage(updatedState, record);
        }
        record.status = 'rolled_back';
        record.reversibilityState = 'expired';
      } else {
        record.status = 'expired';
        record.reversibilityState = 'expired';
      }
      if (!updatedState.autoModeRuntime.pendingMatchReplayEvents) updatedState.autoModeRuntime.pendingMatchReplayEvents = [];
      updatedState.autoModeRuntime.pendingMatchReplayEvents.push({
        eventId: `auto_expire_${record.id}_${currentTurn}`,
        day: updatedState.day || 1,
        turn: currentTurn,
        decisionOutcome: record.status === 'rolled_back' ? 'rolled_back' : 'expired',
        appliedPackages: [record.id],
        settingsBefore: record.previousValueSnapshot || {},
        settingsAfter: { status: record.status },
        stateHashBefore: computeCanonicalStateHash(gameState),
        stateHashAfter: computeCanonicalStateHash(updatedState)
      });
    }
    updatedActive.push(record);
  }

  if (updatedState.autoModeRuntime) {
    updatedState.autoModeRuntime.activePackages = updatedActive;
  }

  return updatedState;
}

// CO-PILOT SYSTEM: MILESTONE 2 EVALUATORS & DETECTORS

/**
 * Evaluates the complete strategic condition of a human actor within the given GameState.
 * Pure non-mutating evaluator with zero side-effects.
 *
 * @param state Current GameState or ExtendedGameState snapshot.
 * @param humanActorId Optional actor ID to evaluate. Defaults to active actor or 'player'.
 * @returns HumanStrategicCondition containing overall grade, sub-scores, and detailed breakdowns.
 */
export function evaluateHumanStrategicCondition(
  state: GameState | ExtendedGameState | any,
  humanActorId?: string
): HumanStrategicCondition {
  const gs = (state || {}) as ExtendedGameState;
  
  // 1. Resolve Target Actor ID & Actor State
  const targetId = humanActorId || gs?.currentActorId || gs?.activeActorId || 'player';
  const actorMap = gs?.actorsById || {};
  const actor: ExtendedActorState | null =
    actorMap[targetId] ||
    (targetId === 'player' ? gs?.player : targetId === 'ai' ? gs?.aiPlayer : null) ||
    gs?.player ||
    null;

  const currentTurn = gs?.turn || gs?.day || gs?.turnCounter || 1;

  // 2. FINANCIAL SCORE EVALUATION
  const cash = typeof actor?.money === 'number' ? Math.max(0, actor.money) : 0;
  const cashScore = Math.min(100, Math.max(0, (cash / 10000) * 100));

  const prices: Record<string, number> =
    gs?.resourcePrices ||
    gs?.markets?.resourcePrices ||
    {};
  const netWorth = typeof calculateNetWorth === 'function' ? calculateNetWorth(actor, prices) : (actor?.netWorth || cash);
  const netWorthScore = Math.min(100, Math.max(0, (netWorth / 25000) * 100));

  let dailyIncome = 0;
  if (Array.isArray(actor?.investments)) {
    actor.investments.forEach((invKey: string) => {
      const invData = (REGIONAL_INVESTMENTS as Record<string, any>)?.[invKey];
      if (invData?.dailyIncome) dailyIncome += invData.dailyIncome;
    });
  }
  const dailyIncomeScore = Math.min(100, Math.max(0, (dailyIncome / 1000) * 100));

  // Debt & Loans calculation
  const actorLoans = Array.isArray(actor?.loans) ? actor.loans.filter(Boolean) : [];
  const actorAdvLoans = Array.isArray(actor?.advancedLoans) ? actor.advancedLoans.filter(Boolean) : [];
  const simpleDebt = actorLoans.reduce((sum: number, l: any) => sum + (l.amount || 0) + (l.accrued || 0), 0);
  const advDebt = actorAdvLoans.reduce((sum: number, l: any) => sum + (l.amount || 0) + (l.accruedInterest || 0), 0);
  const totalDebt = Math.max(0, simpleDebt + advDebt);

  let invenValue = 0;
  if (Array.isArray(actor?.inventory)) {
    actor.inventory.forEach((itemKey: string) => {
      invenValue += prices[itemKey] || 150;
    });
  }

  const grossAssets = Math.max(1, cash + invenValue + ((actor?.investments?.length || 0) * 2000));
  const daRatio = totalDebt > 0 ? totalDebt / grossAssets : 0;
  const defaultsCount = actor?.loanHistory?.defaultCount || 0;
  const debtPressureScore = totalDebt === 0 ? 100 : Math.max(0, Math.min(100, 100 - daRatio * 70 - defaultsCount * 15));

  const liquidityRatio = cash / Math.max(100, totalDebt * 0.2 + 500);
  const liquidityScore = Math.min(100, Math.max(0, liquidityRatio * 50));

  const overallFinancialScore = Math.round(
    (0.25 * cashScore + 0.30 * netWorthScore + 0.20 * dailyIncomeScore + 0.15 * debtPressureScore + 0.10 * liquidityScore) * 100
  ) / 100;

  const financialBreakdown: HumanFinancialScoreBreakdown = {
    cashScore: Math.round(cashScore * 100) / 100,
    netWorthScore: Math.round(netWorthScore * 100) / 100,
    dailyIncomeScore: Math.round(dailyIncomeScore * 100) / 100,
    debtPressureScore: Math.round(debtPressureScore * 100) / 100,
    liquidityScore: Math.round(liquidityScore * 100) / 100,
    overallFinancialScore
  };

  // 3. RISK INDEX EVALUATION
  const vCondition = actor?.condition === 'critical' ? 1.0 : actor?.condition === 'strained' ? 0.4 : 0.0;
  const currentSupplies = typeof actor?.currentSupplies === 'number' ? actor.currentSupplies : 100;
  const maxSupplies = typeof actor?.maxSupplies === 'number' ? actor.maxSupplies : 100;
  const vSupply = Math.max(0, 1.0 - currentSupplies / (maxSupplies || 100));
  const vCash = actor?.inEconomicRecovery ? 0.8 : (cash < 500 ? 0.5 : 0.0);
  const vulnerabilityScore = Math.min(100, Math.max(0, (0.4 * vCondition + 0.3 * vSupply + 0.3 * vCash) * 100));

  const rawActiveCrises = gs?.crisisChainState?.activeCrisisChains || [];
  let activeCrisesCount = 0;
  if (Array.isArray(rawActiveCrises)) {
    activeCrisesCount = rawActiveCrises.filter(Boolean).filter((c: any) => c.status === 'active' || c.status === 'escalated' || c.active === true).length;
  }
  const hasDynamicEvent = Boolean(gs?.activeDynamicEvent);
  const crisisThreatScore = Math.min(100, activeCrisesCount * 35 + (hasDynamicEvent ? 25 : 0));

  const debtRiskScore = totalDebt > 0 ? Math.min(100, daRatio * 60 + defaultsCount * 20) : 0;

  const overallRiskIndex = Math.round(
    (0.40 * vulnerabilityScore + 0.35 * crisisThreatScore + 0.25 * debtRiskScore) * 100
  ) / 100;

  const riskBreakdown: HumanRiskIndexBreakdown = {
    vulnerabilityScore: Math.round(vulnerabilityScore * 100) / 100,
    crisisThreatScore: Math.round(crisisThreatScore * 100) / 100,
    debtRiskScore: Math.round(debtRiskScore * 100) / 100,
    overallRiskIndex
  };

  // 4. CONTRACT SECURITY EVALUATION
  const rawContracts: any[] = Object.values(gs?.regionalContracts || {});
  let nActive = 0, nComp = 0, nFailed = 0, nCancelled = 0;

  rawContracts.filter(Boolean).forEach((c: any) => {
    if (c.assignedActorId === targetId) {
      if (c.status === 'completed') nComp++;
      else if (c.status === 'active') nActive++;
      else if (c.status === 'failed') nFailed++;
      else if (c.status === 'cancelled') nCancelled++;
    }
  });

  const nAccepted = nComp + nActive + nFailed + nCancelled;
  const fulfillmentRate = nAccepted === 0 ? 100 : (nComp / nAccepted) * 100;
  const penaltyRisk = Math.min(100, (nFailed + nCancelled) * 25);
  const activeContractsScore = Math.min(100, nActive > 0 ? 70 + nComp * 10 : nComp * 20);

  const contractSecurityScore = nAccepted === 0
    ? 75 // Neutral default when no contracts signed
    : Math.min(100, Math.max(0, 0.40 * activeContractsScore + 0.40 * fulfillmentRate + 0.20 * (100 - penaltyRisk)));

  const contractBreakdown: HumanContractSecurityBreakdown = {
    activeContractsCount: nActive,
    completedContractsCount: nComp,
    failedContractsCount: nFailed + nCancelled,
    fulfillmentRate: Math.round(fulfillmentRate * 100) / 100,
    penaltyRisk: Math.round(penaltyRisk * 100) / 100,
    contractSecurityScore: Math.round(contractSecurityScore * 100) / 100
  };

  // 5. EXPEDITION SAFETY EVALUATION
  const expRun = gs?.expeditionRun || null;
  const hasActiveExpedition = Boolean(expRun?.active || (gs?.activeExpeditions && gs.activeExpeditions[targetId]));

  let expeditionLegProgress = 0;
  let suppliesRatio = 100;
  let healthConditionFactor = 1.0;
  let expeditionSafetyScore = 85; // Default standby safety score

  if (hasActiveExpedition && expRun) {
    expeditionLegProgress = expRun.currentLeg === 3 ? 100 : expRun.currentLeg === 2 ? 66.6 : 33.3;
    suppliesRatio = Math.min(100, Math.max(0, ((expRun.supplies ?? 100) / 100) * 100));
    healthConditionFactor = expRun.condition === 'healthy' ? 1.0 : expRun.condition === 'strained' ? 0.75 : 0.40;
    expeditionSafetyScore = Math.min(100, Math.max(0, 0.35 * expeditionLegProgress + 0.40 * suppliesRatio + 0.25 * (healthConditionFactor * 100)));
  } else {
    healthConditionFactor = actor?.condition === 'healthy' ? 1.0 : actor?.condition === 'strained' ? 0.75 : 0.40;
    suppliesRatio = (currentSupplies / (maxSupplies || 100)) * 100;
    expeditionSafetyScore = Math.min(100, Math.max(0, 85 * (suppliesRatio / 100) * healthConditionFactor));
  }

  const expeditionBreakdown: HumanExpeditionSafetyBreakdown = {
    hasActiveExpedition,
    expeditionLegProgress: Math.round(expeditionLegProgress * 100) / 100,
    suppliesRatio: Math.round(suppliesRatio * 100) / 100,
    healthConditionFactor,
    expeditionSafetyScore: Math.round(expeditionSafetyScore * 100) / 100
  };

  // 6. TEAM ECONOMY SCORE EVALUATION
  const teamId = actor?.teamId;
  const isTeamMode = Boolean(teamId || (gs?.mode && gs.mode.startsWith('team')));
  const team = teamId ? (gs?.teamsById?.[teamId] || gs?.teamStateMap?.[teamId] || null) : null;

  let treasuryContributionShare = 100;
  let supportEfficiencyScore = 50;
  let teamTreasuryBalance = 0;
  let teamEconomyScore = 75; // Default solo mode score

  if (isTeamMode && team) {
    const actorContrib = team.treasury?.contributionTotalsByActor?.[targetId] || 0;
    const teamTotalContrib = team.treasury?.totalContributed || 1;
    const memberCount = Math.max(1, team.actorIds?.length || 2);
    const expectedShare = teamTotalContrib / memberCount;
    treasuryContributionShare = Math.min(100, (actorContrib / Math.max(1, expectedShare)) * 100);

    const stats = actor?.contributionStats;
    const supportVal = (stats?.supportGiven || 0) * 150 + (stats?.cashTransferred || 0) * 0.5 + (stats?.resourcesTransferred || 0) * 100 + (stats?.actionsLent || 0) * 200;
    supportEfficiencyScore = Math.min(100, (supportVal / 2000) * 100);

    teamTreasuryBalance = team.treasury?.balance || 0;
    const treasuryBalanceScore = Math.min(100, (teamTreasuryBalance / 10000) * 100);

    teamEconomyScore = Math.min(100, Math.max(0, 0.40 * treasuryContributionShare + 0.40 * supportEfficiencyScore + 0.20 * treasuryBalanceScore));
  }

  const teamEconomyBreakdown: HumanTeamEconomyBreakdown = {
    isTeamMode,
    teamId,
    treasuryContributionShare: Math.round(treasuryContributionShare * 100) / 100,
    supportEfficiencyScore: Math.round(supportEfficiencyScore * 100) / 100,
    teamTreasuryBalance,
    teamEconomyScore: Math.round(teamEconomyScore * 100) / 100
  };

  // 7. OVERALL UNIFIED SCORE & STATUS GRADE
  const rawOverall =
    0.30 * overallFinancialScore +
    0.20 * (100 - overallRiskIndex) +
    0.20 * contractSecurityScore +
    0.15 * expeditionSafetyScore +
    0.15 * teamEconomyScore;

  const overallScore = Math.round(Math.min(100, Math.max(0, rawOverall)) * 100) / 100;

  // Grade Assignment
  let overallStatusGrade: StrategicStatusGrade = 'STABLE';

  const isBankruptTracked = Boolean(gs?.bankruptcyTracker?.player >= 3 || gs?.bankruptcyTracker?.[targetId] >= 3);
  const isBankruptCash = cash <= 0 && totalDebt > grossAssets && actor?.inEconomicRecovery === true;

  if (isBankruptTracked || isBankruptCash || overallFinancialScore < 10) {
    overallStatusGrade = 'BANKRUPT';
  } else if (overallScore < 30 || overallRiskIndex > 75 || overallFinancialScore < 25) {
    overallStatusGrade = 'CRITICAL';
  } else if (overallScore < 50 || overallRiskIndex > 50 || overallFinancialScore < 45) {
    overallStatusGrade = 'WARNING';
  } else if (overallScore < 70) {
    overallStatusGrade = 'STABLE';
  } else if (overallScore < 85) {
    overallStatusGrade = 'GOOD';
  } else {
    overallStatusGrade = 'EXCELLENT';
  }

  const isBankruptcyThreatened = overallStatusGrade === 'CRITICAL' || overallStatusGrade === 'BANKRUPT' || overallFinancialScore < 25;
  const isExpeditionEndangered = hasActiveExpedition && (expeditionBreakdown.suppliesRatio < 20 || expeditionBreakdown.healthConditionFactor < 0.75);
  const hasFailingContracts = contractBreakdown.penaltyRisk > 40;

  return {
    actorId: targetId,
    overallStatusGrade,
    financialScore: overallFinancialScore,
    riskIndex: overallRiskIndex,
    contractSecurity: Math.round(contractSecurityScore * 100) / 100,
    expeditionSafety: Math.round(expeditionSafetyScore * 100) / 100,
    teamEconomyScore: Math.round(teamEconomyScore * 100) / 100,
    overallScore,
    financialBreakdown,
    riskBreakdown,
    contractBreakdown,
    expeditionBreakdown,
    teamEconomyBreakdown,
    isBankruptcyThreatened,
    isExpeditionEndangered,
    hasFailingContracts,
    timestamp: currentTurn * 86400000
  };
}

// ----------------------------------------------------------------------------
// 3-SYSTEM SEPARATION GUARD & ERROR DEFINITION
// ----------------------------------------------------------------------------

export class CoPilotSystemSeparationViolationError extends Error {
  constructor(message: string) {
    super(`[3-System Separation Guard Violation] ${message}`);
    this.name = 'CoPilotSystemSeparationViolationError';
  }
}

export interface SystemStateChecksum {
  directorActive: boolean;
  directorQueueLength: number;
  directorRequestsLength: number;
  autoModePackagesCount: number;
  autoModeTurnsObserved: number;
}

export function computeSystemStateChecksum(state: GameState | ExtendedGameState | any): SystemStateChecksum {
  const gs = (state || {}) as ExtendedGameState;
  return {
    directorActive: Boolean(gs?.dynamicGameDirectorActive),
    directorQueueLength: gs?.directorEventQueue?.length || 0,
    directorRequestsLength: gs?.autoModeRuntime?.directorRequests?.length || 0,
    autoModePackagesCount: gs?.autoModeRuntime?.activePackages?.length || 0,
    autoModeTurnsObserved: gs?.autoModeRuntime?.observationWindow?.turnsObserved || 0
  };
}

export function assertCoPilotSystemSeparation(
  before: SystemStateChecksum,
  after: SystemStateChecksum
): void {
  if (before.directorActive !== after.directorActive) {
    throw new CoPilotSystemSeparationViolationError('Co-Pilot Problem Detector mutated dynamicGameDirectorActive state!');
  }
  if (before.directorQueueLength !== after.directorQueueLength) {
    throw new CoPilotSystemSeparationViolationError('Co-Pilot Problem Detector mutated directorEventQueue!');
  }
  if (before.directorRequestsLength !== after.directorRequestsLength) {
    throw new CoPilotSystemSeparationViolationError('Co-Pilot Problem Detector mutated autoModeRuntime.directorRequests!');
  }
  if (before.autoModePackagesCount !== after.autoModePackagesCount || before.autoModeTurnsObserved !== after.autoModeTurnsObserved) {
    throw new CoPilotSystemSeparationViolationError('Co-Pilot Problem Detector mutated autoModeRuntime AI state!');
  }
}

// ----------------------------------------------------------------------------
// PROBLEM DETECTOR
// ----------------------------------------------------------------------------

export function detectCoPilotProblems(
  state: GameState | ExtendedGameState | any,
  condition?: HumanStrategicCondition | null
): CoPilotDetectedProblem[] {
  // 1. Enforce 3-System Separation Snapshot
  const initialChecksum = computeSystemStateChecksum(state);

  const gs = (state || {}) as ExtendedGameState;
  const humanActorId = gs?.currentActorId || gs?.activeActorId || 'player';
  const actorMap = gs?.actorsById || {};
  const actorRaw = actorMap[humanActorId] || (humanActorId === 'player' ? gs?.player : (humanActorId === 'ai' ? gs?.aiPlayer : null)) || gs?.player;
  const actor = actorRaw as ExtendedActorState | null;

  if (!actor) {
    return [];
  }

  const currentTurn = gs?.turn || gs?.day || 1;
  const currentDay = gs?.day || gs?.turn || 1;
  const problems: CoPilotDetectedProblem[] = [];

  // Helper to generate deterministic problem IDs
  const makeId = (type: CoPilotProblemType) => `prob_${type}_${humanActorId}_t${currentTurn}`;

  // --------------------------------------------------------------------------
  // Rule 1: Bankruptcy Imminent
  // --------------------------------------------------------------------------
  const cash = actor.money ?? 0;
  const protectedCash = actor.protectedCash ?? 0;
  const totalLoans = (actor.loans || []).reduce((sum: number, l: any) => sum + (l.amount || 0) + (l.accrued || 0), 0);
  const totalAdvLoans = (actor.advancedLoans || []).reduce((sum: number, l: any) => sum + (l.amount || 0) + (l.accruedInterest || 0), 0);
  const dailyLoanInterest = totalLoans * 0.05 + totalAdvLoans * 0.08;
  
  if (cash < 100 || (condition && condition.isBankruptcyThreatened) || (cash - dailyLoanInterest < 0 && cash < protectedCash + 50)) {
    const pType: CoPilotProblemType = 'bankruptcy_imminent';
    problems.push({
      id: makeId(pType),
      actorId: humanActorId,
      type: pType,
      problemType: pType,
      severity: 'critical',
      description: `Imminent bankruptcy risk! Liquid treasury ($${cash}) is critically depleted with $${Math.round(dailyLoanInterest)} daily debt servicing due.`,
      impactedCategory: 'economy',
      metrics: {
        currentValue: cash,
        thresholdValue: 100,
        protectedCash,
        projectedLoss: dailyLoanInterest
      },
      suggestedActionCategory: 'loans_and_credit',
      detectedTurn: currentTurn,
      detectedDay: currentDay
    });
  }

  // --------------------------------------------------------------------------
  // Rule 2: Negative Cash Flow Crisis
  // --------------------------------------------------------------------------
  const investmentReturn = (actor.investments || []).length * 150;
  const netDailyCashflow = investmentReturn - dailyLoanInterest;

  if (cash < 500 && netDailyCashflow < -50 && actor.inEconomicRecovery) {
    const pType: CoPilotProblemType = 'negative_cashflow_crisis';
    problems.push({
      id: makeId(pType),
      actorId: humanActorId,
      type: pType,
      problemType: pType,
      severity: 'high',
      description: `Severe cash flow deficit! Daily expenses exceed passive returns by $${Math.round(Math.abs(netDailyCashflow))}/turn during economic recovery.`,
      impactedCategory: 'economy',
      metrics: {
        currentValue: cash,
        thresholdValue: 500,
        projectedLoss: Math.abs(netDailyCashflow),
        inEconomicRecovery: true
      },
      suggestedActionCategory: 'investments',
      detectedTurn: currentTurn,
      detectedDay: currentDay
    });
  }

  // --------------------------------------------------------------------------
  // Rule 3: Excessive Debt Burden
  // --------------------------------------------------------------------------
  const totalDebt = totalLoans + totalAdvLoans;
  const netWorth = actor.netWorth ?? (cash + 1000);
  const debtRatio = netWorth > 0 ? totalDebt / netWorth : 2.5;
  const creditScore = actor.creditScore ?? 50;

  if (totalDebt > 3000 && (debtRatio > 1.5 || creditScore < 30)) {
    const pType: CoPilotProblemType = 'excessive_debt_burden';
    problems.push({
      id: makeId(pType),
      actorId: humanActorId,
      type: pType,
      problemType: pType,
      severity: creditScore < 20 ? 'critical' : 'high',
      description: `Debt burden critical! Total debt ($${totalDebt}) exceeds safe asset thresholds (Credit Score: ${creditScore}).`,
      impactedCategory: 'economy',
      metrics: {
        currentValue: totalDebt,
        thresholdValue: 3000,
        netWorth,
        creditScore
      },
      suggestedActionCategory: 'loans_and_credit',
      detectedTurn: currentTurn,
      detectedDay: currentDay
    });
  }

  // --------------------------------------------------------------------------
  // Rule 4: Contract Failure Imminent
  // --------------------------------------------------------------------------
  const activeContractIds = gs?.activeContractsByActor?.[humanActorId] || [];
  const contractsList: any[] = Object.values(gs?.regionalContracts || {});
  const activeContracts = contractsList.filter((c: any) => activeContractIds.includes(c?.id) || (c?.assignedActorId === humanActorId && c?.status === 'active'));

  for (const contract of activeContracts) {
    const incompleteMandatory = (contract?.objectives || []).filter((o: any) => o?.isMandatory && !o?.completed);
    const turnsRemaining = contract?.turnsRemaining ?? 2;
    if (turnsRemaining <= 2 && incompleteMandatory.length > 0) {
      const pType: CoPilotProblemType = 'contract_failure_imminent';
      problems.push({
        id: `${makeId(pType)}_${contract.id}`,
        actorId: humanActorId,
        type: pType,
        problemType: pType,
        severity: turnsRemaining <= 1 ? 'critical' : 'high',
        description: `Contract '${contract.title || contract.name || 'Contract'}' failing in ${turnsRemaining} turn(s)! ${incompleteMandatory.length} mandatory objective(s) unfulfilled.`,
        impactedCategory: 'contracts',
        metrics: {
          currentValue: turnsRemaining,
          thresholdValue: 2,
          turnsRemaining,
          incompleteObjectivesCount: incompleteMandatory.length,
          penaltyMoney: contract.penaltyOnFailure?.moneyDeduction || 0
        },
        suggestedActionCategory: 'contracts',
        detectedTurn: currentTurn,
        detectedDay: currentDay
      });
    }
  }

  // --------------------------------------------------------------------------
  // Rule 5: Expedition Emergency
  // --------------------------------------------------------------------------
  const supplies = actor.currentSupplies ?? 100;
  const maxSupplies = actor.maxSupplies ?? 100;
  const suppliesPct = maxSupplies > 0 ? (supplies / maxSupplies) * 100 : 100;
  const conditionState = actor.condition ?? 'healthy';

  const isExpeditionActive = Boolean(gs?.expeditionRun?.active || (gs?.activeExpeditions && gs.activeExpeditions[humanActorId]));

  if (isExpeditionActive && (suppliesPct <= 20 || conditionState === 'critical' || conditionState === 'strained')) {
    const pType: CoPilotProblemType = 'expedition_emergency';
    problems.push({
      id: makeId(pType),
      actorId: humanActorId,
      type: pType,
      problemType: pType,
      severity: (conditionState === 'critical' || suppliesPct <= 10) ? 'critical' : 'high',
      description: `Expedition hazard emergency! Supplies at ${Math.round(suppliesPct)}% with physical condition '${conditionState}'.`,
      impactedCategory: 'expeditions',
      metrics: {
        currentValue: supplies,
        thresholdValue: 20,
        suppliesPct,
        conditionState
      },
      suggestedActionCategory: 'expeditions',
      detectedTurn: currentTurn,
      detectedDay: currentDay
    });
  }

  // --------------------------------------------------------------------------
  // Rule 6: Team Economy Collapse
  // --------------------------------------------------------------------------
  if (actor.teamId) {
    const teamMap = gs?.teamsById || gs?.teamStateMap || {};
    const team = teamMap[actor.teamId];
    const treasuryBalance = team?.treasury?.balance ?? 0;

    if (treasuryBalance < 500 && (actor.inEconomicRecovery || actor.activeTreasuryFundingRequestId)) {
      const pType: CoPilotProblemType = 'team_economy_collapse';
      problems.push({
        id: makeId(pType),
        actorId: humanActorId,
        type: pType,
        problemType: pType,
        severity: 'high',
        description: `Team treasury depletion! Shared treasury ($${treasuryBalance}) cannot support active liquidity requests.`,
        impactedCategory: 'team_economy',
        metrics: {
          currentValue: treasuryBalance,
          thresholdValue: 500,
          inEconomicRecovery: Boolean(actor.inEconomicRecovery)
        },
        suggestedActionCategory: 'team_governance',
        detectedTurn: currentTurn,
        detectedDay: currentDay
      });
    }
  }

  // --------------------------------------------------------------------------
  // Rule 7: Dynamic Crisis Hazard
  // --------------------------------------------------------------------------
  const activeEvents: any[] = gs?.activeEvents || (gs?.activeDynamicEvent ? [gs.activeDynamicEvent] : []);
  const highImpactEvent = activeEvents.find((e: any) => (e?.remainingDays !== undefined ? e.remainingDays <= 2 : true) && (e?.effect || e?.name));

  if (highImpactEvent) {
    const pType: CoPilotProblemType = 'dynamic_crisis_hazard';
    problems.push({
      id: `${makeId(pType)}_${highImpactEvent.id || 'event'}`,
      actorId: humanActorId,
      type: pType,
      problemType: pType,
      severity: 'medium',
      description: `Active regional crisis '${highImpactEvent.name || 'Regional Event'}' threatening asset returns in ${highImpactEvent.region || 'region'} (${highImpactEvent.remainingDays ?? 2} days remaining).`,
      impactedCategory: 'crises',
      metrics: {
        currentValue: highImpactEvent.remainingDays ?? 2,
        thresholdValue: 2,
        region: highImpactEvent.region
      },
      suggestedActionCategory: 'special_abilities',
      detectedTurn: currentTurn,
      detectedDay: currentDay
    });
  }

  // --------------------------------------------------------------------------
  // Rule 8: Regional Standing Loss
  // --------------------------------------------------------------------------
  const actorStandingMap: Record<string, number> = gs?.standingPerActor?.[humanActorId] || {};
  for (const [regionId, standingVal] of Object.entries(actorStandingMap)) {
    if (typeof standingVal === 'number' && standingVal < -40) {
      const pType: CoPilotProblemType = 'regional_standing_loss';
      problems.push({
        id: `${makeId(pType)}_${regionId}`,
        actorId: humanActorId,
        type: pType,
        problemType: pType,
        severity: standingVal < -70 ? 'high' : 'medium',
        description: `Severe standing loss in ${regionId} (Standing: ${standingVal}). Contract access and regional trade restricted.`,
        impactedCategory: 'territory',
        metrics: {
          currentValue: standingVal,
          thresholdValue: -40,
          regionId
        },
        suggestedActionCategory: 'contracts',
        detectedTurn: currentTurn,
        detectedDay: currentDay
      });
      break; // Cap to 1 standing warning per turn
    }
  }

  // 2. Enforce 3-System Separation Verification
  const finalChecksum = computeSystemStateChecksum(state);
  assertCoPilotSystemSeparation(initialChecksum, finalChecksum);

  return problems;
}

// ----------------------------------------------------------------------------
// INTENT CONTEXT EVALUATOR
// ----------------------------------------------------------------------------

/**
 * Evaluates game state metrics and activity ledger history to distinguish intentional high-risk
 * strategies (e.g. deliberate leverage for asset purchase, aggressive expedition rush) from
 * accidental operational failures, determining whether CoPilot interventions should be suppressed.
 * Pure non-mutating evaluator.
 */


