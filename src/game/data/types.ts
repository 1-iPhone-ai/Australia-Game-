// <imports> written by `npm run imports`: do not edit this block
import {
  type AiCommunicationState, type AiMemoriesByActor, migrateAiMemoriesFromSave, migrateCommunicationState, sanitizeTeamStrategicPlansByTeam,
  type TeamStrategicPlan,
} from '../rival/memory';
import {
  ADAPTIVE_AI_THRESHOLDS, ADJACENT_REGIONS, AI_RNG_MODULUS, AI_SPECIAL_ABILITY_EFFECTS, BANKRUPTCY_STREAK_DAYS, BANKRUPTCY_THRESHOLD,
  BASE_MARKET_RESOURCES, CRAFTING_RECIPES, DEFAULT_ACTION_POINT_COSTS, ECONOMY_RESERVE_STRENGTH_MULTIPLIER, EXPEDITION_MODE_REGISTRY,
  EXPEDITION_RISK_PROFILES, EXTERNAL_TERRITORIES, EXTERNAL_TERRITORY_TIER_DEFS, getBuiltinExpeditionCampaigns, getBuiltinExpeditionTargets,
  getBuiltinInfrastructureProjects, getBuiltinRegionalContracts, LOAN_AMOUNT, LOAN_INTEREST_RATE, MAX_ACTIVE_LOANS, MAX_INVENTORY, PRESET_CRISIS_CHAINS,
  PRESET_GAME_SCENARIOS, PRESET_RELIC_ITEMS, PRIMARY_3LEG_EXPEDITION_CAMPAIGN, REGIONAL_INVESTMENTS, REGIONAL_RESOURCES, REGIONS, RELIC_RARITY_WEIGHTS,
  RESOURCE_CATEGORIES, RESOURCE_MARKET_PRICES_BY_CATEGORY, SABOTAGE_ACTIONS, SABOTAGE_CHALLENGE_PENALTY, SABOTAGE_MARKET_PANIC_MULTIPLIER,
  SABOTAGE_RUMORS_MULTIPLIER, SEASON_EFFECTS, SHOP_ITEMS, STREAK_BONUSES, WEATHER_EFFECTS, WIN_METRIC_PROFILES,
} from './regions-challenges-goods';
import { DEFAULT_GAME_SETTINGS } from './default-settings';
import {
  type AiGoalDomain, createInitialDeterministicCounters, type DeterministicCounters, drawGameplayRandom, drawGameplayRandomChoice,
  type GameplayExecutionContext, globalDeterministicCounters, globalRngRegistry, type GrandTourActorProgress, type GrandTourState, nextActionAttemptId,
  nextBranchId, nextCorrelationId, nextLedgerEventId, sanitizeGameSettings, setGlobalDeterministicCounters, type TeamReservation, type TeamState,
  withGameplayExecutionContext, withRngScope,
} from '../core/helpers';
import {
  type AiActorScorecard, type Debuff, type GameSettingsState, type LedgerBundleMetadata, type LedgerTabId, type ReplayCheckpoint, type ReplayEvent,
  type SaveGameData,
} from '../saves/save-load-replay';
import { type ActorState, createDefaultTeamSupportLedger, initialPlayerState } from '../rules/actions-and-reducer';
import { calculateNetWorth, selectTeamNetWorth } from '../rules/economy-and-teams';
import {
  type BeforeAfterDelta, type CommandCenterSettings, type CommandCenterState, computeCanonicalStateHash, createDefaultGameActivityLedgerState,
  createGameActivityLedgerEvent, type ExtendedActorState, type ExtendedGameState, type GameActivityLedgerEvent, type GameActivityLedgerState,
  type GameState, type GameStateSnapshot, type GuardianActiveSessionOverride, type GuardianFalsePositiveFeedback, type GuardianReplayEvent,
  type GuardianWarningDeduplicationRecord, initialGameState, sanitizeCommandCenterState, type StageHistoryRecord, type TeamGovernanceMode,
  type TeamGovernanceOverrideMode,
} from '../rival/decision-systems';
import { type ScoredTeamAiDecision } from '../advice/ask-the-game';
import { contractAcceptBlocker, contractObjectivesDone, type CoPilotTakeoverSession } from '../assistants/guardian';
import { type CoPilotRuntimeContext } from '../assistants/co-pilot';
import {
  computeRegionControlStats, createDefaultCareerProfile, getActorRegionalStanding, getRegionalStandingMultipliers, modifyActorRegionalStanding,
  sanitizeRegionDeposits,
} from '../assistants/command-center';
import { type EconomicPhase } from '../assistants/strategy-planner';
import { type AutoModeGlobalSettings, type AutoModeRuntimeState, type TeammateSequence } from '../assistants/team-oversight';
import { sanitizeTeamOperatingSystemState, type TeamOperatingSystemState } from '../advice/team-intelligence';
import { type GI3ActionAlignment, type GI3StrategyState, sanitizeGI3StrategyState } from '../advice/game-intelligence-3';
import { type BackgroundAIState, sanitizeBackgroundAIState } from '../advice/background-ai';
import { sanitizeSettingsIntelligenceState, type SettingsIntelligenceState } from '../advice/settings-intelligence';
import { type DiplomacyState, sanitizeDiplomacyState } from '../world/diplomacy';
import { sanitizeWorldReactionState, type WorldReactionState } from '../world/world-reactions';
import { type LivingRegionsState, sanitizeLivingRegionsState } from '../world/living-regions';
import { type RegionalFactionsState, sanitizeRegionalFactionsState } from '../world/factions';
import { type ContentComplexity, type MatchContentState, sanitizeMatchContentState } from '../rules/scenarios-and-dilemmas';
import { isHumanLockedOutForSoloRival, isSoloRivalModeSelection } from '../rival/turn-controller';
import { applyMegaprojectCommand, buildMegaprojectWorld, type MegaprojectCommand, type MegaprojectsPersisted, sanitizeMegaprojectsPersisted } from '../world/megaprojects';
import { type NationalDevelopmentPersisted, sanitizeNationalDevelopmentPersisted } from '../world/development-strategy';
import { type InnovationPersisted, sanitizeInnovationPersisted } from '../world/innovation';
import { sanitizeSystemicRiskPersisted, type SystemicRiskPersisted } from '../world/resilience';
import { type NationalPrioritiesPersisted, type NationalPriorityActionAlignment, sanitizeNationalPrioritiesPersisted } from '../world/national-priorities';
import { type economicGeographyActionAlignment, type EconomicGeographyPersisted, sanitizeEconomicGeographyPersisted } from '../world/economic-geography';
import { type WorkforcePersistedState } from '../world/workforce';
import { sanitizeWorkforcePersisted } from '../world/workforce-engine';
import { sanitizeStateCapacityPersisted, type stateCapacityActionAlignment, type StateCapacityPersisted } from '../world/state-capacity';
import { type publicFinanceActionAlignment, type PublicFinancePersisted, sanitizePublicFinancePersisted } from '../world/public-finance';
import { type householdActionAlignment, type HouseholdEconomyPersisted, sanitizeHouseholdEconomyPersisted } from '../world/households';
import { isSystemVisible } from '../advice/experience-modes';
import {
  applyApproachResolutionToActor, CHALLENGE_CHAIN_BY_ID, type ChallengeRegionCode, getChallengeDefinition, type RegionalReputationMap,
  resolveCanonicalChallengeApproach,
} from '../rules/challenge-decisions';
import { canonicalStateJson } from '../core/state-slices';
import { resolveV97ReducerCaseLabel, v97CarryCrisisSlices, v97DeterministicInfraProjectId } from '../core/type-hardening';
import { v99ApplyCanonicalChallenge, v99ExplicitMarketBuyApCost, v99IsShopEquipmentId, v99RecordCanonicalMarketSale, v99StampGrandTourWin } from '../advice/trustworthy-advice';
import { buildMatchDebriefReport, countScenarioProposalsPassed, type DebriefFacts, isScenarioRegionControlled, resolveScenarioStability, resolveScenarioStanding } from '../rival/match-flow';
import { v99ResourceBasePrice } from '../screens/play-screen-v99';
import { v101ExplicitPurchaseTotal, v101ExplicitSaleTotal, v101RecordCanonicalMarketPurchase } from '../rules/pay-and-challenge-balance';
import { v101DebtIsCleared } from '../rules/match-rules-and-endings';
import { v101WorldReducerBlock } from '../world/world-layer-honesty';
import { kernelReduce } from '../play/kernel-reduce';
// </imports>
// ============================================================================
// SECTION 3: CORE TYPES AND INTERFACES
// ============================================================================
export type SettingsExperienceLevel = 'simple' | 'guided' | 'advanced' | 'expert';
export type ExperienceStyle = 'relaxed' | 'balanced' | 'competitive' | 'strategic' | 'hardcore' | 'chaotic' | 'custom';
export type GamePacePreference = 'fast' | 'normal' | 'long_strategic';
export type AiIntelligencePreference = 'casual' | 'capable' | 'advanced' | 'expert' | 'maximum';
export type AiFairnessPreference = 'strictly_equal' | 'smarter_decisions_only' | 'limited_adaptation' | 'fully_adaptive';
export type GameComplexityPreference = 'simple' | 'guided' | 'detailed' | 'full_simulation';
export type AutomationPreference = 'manual' | 'recommendations' | 'assisted' | 'mostly_automatic';
export type RandomnessPreference = 'predictable' | 'balanced' | 'unpredictable' | 'chaotic';
export type TeamCoordinationPreference = 'independent' | 'cooperative' | 'highly_coordinated' | 'central_command' | 'synergistic' | 'competitive_allies' | 'shared_resources';
export type GuidancePreference = 'minimal' | 'important_only' | 'guided' | 'teaching';

export type ObjectiveSourceType =
  | 'scenario'
  | 'campaign'
  | 'contract'
  | 'expedition'
  | 'region_control'
  | 'win_condition'
  | 'infrastructure'
  | 'crafting'
  | 'travel'
  | 'economy'
  | 'manual'
  | 'ai_recommendation';

export type AssistanceLevel = 'off' | 'guide' | 'assist' | 'copilot' | 'autonomous';
export type AttentionState = 'good' | 'needs_attention' | 'critical';
export type CoPilotExplainMode = 'routine_off' | 'high_impact' | 'every';
export type NotificationPriority = 'critical' | 'important' | 'update' | 'activity';
export type OpponentChallengeOutcome = 'relaxed' | 'balanced' | 'aggressive' | 'ruthless';
export type ComebackAssistanceOutcome = 'off' | 'subtle' | 'moderate' | 'strong';
export type EconomySafetyOutcome = 'free' | 'balanced' | 'conservative';
export type ExplanationDetailOutcome = 'minimal' | 'normal' | 'detailed';
export type IntentNavTarget =
  | 'workshop'
  | 'market'
  | 'resource_market'
  | 'map'
  | 'travel'
  | 'contracts'
  | 'shop'
  | 'investments'
  | 'expeditions'
  | 'infrastructure'
  | 'settings'
  | 'ask_game'
  | 'ledger'
  | 'assistant_advanced'
  | 'replay'
  | 'diagnostics'
  | 'challenges'
  | 'progress'
  | 'loans'
  | 'governance'
  | 'sabotage'
  | 'help'
  | 'automation'
  | 'diplomacy';

export interface IntentNavAction {
  id: string;
  label: string;
  target: IntentNavTarget;
  section?: string;
  payload?: Record<string, any>;
}

export interface ObjectiveRequirement {
  id: string;
  label: string;
  satisfied: boolean;
  currentValue?: number | string;
  targetValue?: number | string;
  howToFix?: string;
  navigation?: IntentNavAction | null;
}

export interface GoalPathStep {
  id: string;
  label: string;
  detail?: string;
  completed: boolean;
  unknown?: boolean;
  navigation?: IntentNavAction | null;
  actionType?: string;
  parameters?: Record<string, any>;
}

export interface GoalPath {
  title: string;
  steps: GoalPathStep[];
  completedCount: number;
  totalCount: number;
  recommendedNext: GoalPathStep | null;
  unknownNotes: string[];
}

export interface PlayerTrackedObjective {
  id: string;
  sourceType: ObjectiveSourceType;
  sourceId: string;
  title?: string;
}

export interface CurrentObjective {
  id: string;
  sourceType: ObjectiveSourceType;
  sourceId: string;
  title: string;
  description: string;
  priority: number;
  progress: { completed: number; total: number };
  requirements: ObjectiveRequirement[];
  blockers: string[];
  recommendedNextStep: GoalPathStep | null;
  completionState: 'active' | 'completed' | 'blocked' | 'unknown';
}

export interface GameExplanation {
  whatHappened: string;
  why: string;
  whatChanged: string;
  next: string;
  navigation?: IntentNavAction[];
  sourceSystem?: string;
}

export interface ActionBlockerExplanation {
  title: string;
  whyUnavailable: string;
  satisfied: ObjectiveRequirement[];
  missing: ObjectiveRequirement[];
  howToFix: string;
  nextAction?: IntentNavAction | null;
}

export interface ContextualRecommendation {
  id: string;
  title: string;
  reason: string;
  costLabel: string;
  actionType: string;
  apCost: number;
  costEstimate: number;
  candidate: any;
  whyPoints: string[];
  /** V9: canonical ranking score (utility + objective alignment - risk) — exposed for explanations. */
  relevanceScore?: number;
  /** V9: objective-alignment component of relevanceScore. */
  objectiveAlignment?: number;
  /** GI3: how this (already legal) action fits the active strategy — a ranking signal only, never legality. */
  strategyAlignment?: GI3ActionAlignment | null;
  /** V10.7: relation to a live national priority — ranking metadata only (small weight, never legality). */
  nationalPriorityAlignment?: NationalPriorityActionAlignment | null;
  /** V10.8: location & cluster fit — ranking metadata only (small weight, never legality). */
  economicGeographyAlignment?: ReturnType<typeof economicGeographyActionAlignment> | null;
  /** V10.11: implementation readiness & coordination impact — ranking metadata only (small weight, never legality). */
  stateCapacityAlignment?: ReturnType<typeof stateCapacityActionAlignment> | null;
  /** V10.12: public finance & fiscal headroom fit — ranking metadata only (small weight, never legality). */
  publicFinanceAlignment?: ReturnType<typeof publicFinanceActionAlignment> | null;
  /** V10.13: household living standards, affordability & essential access fit — ranking metadata only (small weight, never legality). */
  householdAlignment?: ReturnType<typeof householdActionAlignment> | null;
}

export interface PlayerAttentionSnapshot {
  state: AttentionState;
  label: string;
  detail: string;
  navigation?: IntentNavAction | null;
}

export interface IntentGoalOption {
  id: string;
  sourceType: ObjectiveSourceType;
  sourceId: string;
  title: string;
  group: 'explore' | 'build' | 'compete' | 'adapt' | 'win';
}

export interface IntentDecisionCardModel {
  title: string;
  why: string;
  cost: string;
  expectedEffect: string;
  risks: string;
  assistantView: string;
  primaryLabel: string;
  explanation: GameExplanation;
  blocker?: ActionBlockerExplanation | null;
  secondaryActions: IntentNavAction[];
}

export const GAME_MENTAL_MODEL_GROUPS = {
  explore: ['Travel', 'Challenges', 'Resources', 'Expeditions'],
  build: ['Crafting', 'Equipment', 'Infrastructure', 'Investments', 'Contracts'],
  compete: ['Region control', 'Sabotage', 'Negotiations', 'Governance'],
  adapt: ['Markets', 'Weather', 'Events', 'Crises', 'Assistant', 'Game Experience Director'],
  win: ['Money', 'Net Worth', 'Regions', 'Challenges', 'Scenario objectives', 'Campaign objectives']
} as const;

// V9: one vocabulary for the Human + AI control model (Manual / Advisor / Assistant / Rescue /
// Autonomous). The underlying AssistanceLevel keys are unchanged so saves and presets still load.
export const ASSISTANCE_LEVEL_LABELS: Record<AssistanceLevel, string> = {
  off: 'Manual',
  guide: 'Advisor',
  assist: 'Assistant',
  copilot: 'Rescue',
  autonomous: 'Autonomous'
};

export const ASSISTANCE_LEVEL_BLURBS: Record<AssistanceLevel, string> = {
  off: 'You control everything.',
  guide: 'Recommendations and explanations only — the AI never acts for you.',
  assist: 'Recommendations and warnings; Co-Pilot asks before acting.',
  copilot: 'Co-Pilot takes over a turn when you ask or on a genuine emergency, then hands back control.',
  autonomous: 'After you press Start, Co-Pilot plays your turns within your permissions until you take control.'
};

export type SmartSettingsCategory =
  | 'ai'
  | 'fairness'
  | 'economy'
  | 'automation'
  | 'randomness'
  | 'teams'
  | 'governance'
  | 'turn_structure'
  | 'contracts'
  | 'infrastructure'
  | 'expeditions'
  | 'events'
  | 'difficulty'
  | 'human_controls'
  | 'replay'
  | 'interface'
  | 'copilot'
  | 'guardian'
  | 'rival_ai'
  | 'team_ai'
  | 'presets'
  | string;

export interface AiDecisionContext {
  actor: ActorState;
  mode: GameModeSelection | null;
  turnCounter: number;
  day: number;
  currentRegion: string;
  money: number;
  netWorth: number;
  winCondition: WinMetric;
  goalDomains: Partial<Record<AiGoalDomain, number>>;
  grandTourProgress?: GrandTourActorProgress;
  grandTourMissingRegions?: string[];
  actorId: string;
  teamId: string;
  gameState: GameStateSnapshot;
  gameSettings: GameSettingsState;
  aiRandom: () => number;
}

export interface LedgerBundlePayload {
  bundleId?: string;
  events?: GameActivityLedgerEvent[];
  ledgerEventStream?: GameActivityLedgerEvent[];
  metadata: LedgerBundleMetadata;
  snapshotState?: {
    day: number;
    turnCounter: number;
    playerTeam?: any;
    opponentTeam?: any;
    actors?: Record<string, any>;
    marketState?: any;
    regionsState?: any[];
  };
  auditorEventLog?: Record<string, any[]>;
  scorecards?: Record<string, AiActorScorecard>;
  replayBookmarks?: string[];
}

export type ActionPointCost = 0 | 1 | 2 | 3;

export type ActionPointActionId =
  | 'travel'
  | 'challenges'
  | 'gather'
  | 'explore'
  | 'support_ally'
  | 'end_turn'
  | 'sell_resources'
  | 'buy_resources'
  | 'resource_market'
  | 'investments'
  | 'emergency_loan'
  | 'regional_deposit'
  | 'equipment_purchase'
  | 'infrastructure_project'
  | 'contract_accept'
  | 'contract_objective'
  | 'attack'
  | 'sabotage'
  | 'regional_competition'
  | 'rival_interaction'
  | 'negotiation'
  | 'hostile_action'
  | 'support_teammate'
  | 'shared_treasury_request'
  | 'team_funding'
  | 'team_command'
  | 'governance_proposal'
  | 'governance_approval'
  | 'strategic_directive'
  | 'expedition_begin'
  | 'expedition_advance'
  | 'expedition_choice'
  | 'expedition_equipment'
  | 'expedition_retreat'
  | 'expedition_objective'
  | 'relic_ability'
  | 'automation_action'
  | 'copilot_action'
  | 'scenario_action'
  | 'career_action'
  | 'event_choice_action';

export type ActionPointCategory = 'core' | 'economy' | 'competitive' | 'team' | 'expedition' | 'special';

export interface ActionPointConsumptionSettings {
  costScope: 'shared' | 'separate';
  actionCosts: Record<ActionPointActionId, ActionPointCost>;
  aiActionCosts: Record<ActionPointActionId, ActionPointCost>;
  activePresetId?: 'default' | 'free_all' | 'standard_all' | 'core_only' | 'strategic_only' | 'custom';
}

export function normalizeActionPointId(actionId: string): ActionPointActionId | null {
  if (!actionId) return null;
  const key = actionId.toLowerCase().trim();
  // CPFIX1: Map candidate generator action types and canonical aliases to ActionPointActionId targets
  if (key === 'travel' || key === 'move' || key === 'movement') return 'travel';
  if (key === 'challenges' || key === 'challenge' || key === 'complete_challenge' || key === 'challenge_approach') return 'challenges';
  if (key === 'gather' || key === 'collect_resources' || key === 'work') return 'gather';
  if (key === 'explore' || key === 'discover') return 'explore';
  if (key === 'support_ally' || key === 'supportally') return 'support_ally';
  if (key === 'endturn' || key === 'end_turn' || key === 'endday' || key === 'end_turn_prep' || key === 'conserve_ap') return 'end_turn';
  if (key === 'sell_resources' || key === 'sellresource' || key === 'market' || key === 'sell' || key === 'sell_market') return 'sell_resources';
  if (key === 'buy_resources' || key === 'buyresource' || key === 'resourcemarket' || key === 'resource_market' || key === 'buy_market') return 'buy_resources';
  if (key === 'take_loan' || key === 'take_advanced_loan' || key === 'draw_credit_line' || key === 'investments' || key === 'investment' || key === 'invest' || key === 'repay_loan' || key === 'repay_advanced_loan' || key === 'repay_debt' || key === 'pay_debt' || key === 'refinance_loan' || key === 'refinance_advanced_loan' || key === 'emergency_restructure') return 'investments';
  if (key === 'emergency_loan' || key === 'loans' || key === 'loan' || key === 'repay_emergency_loan') return 'emergency_loan';
  if (key === 'regional_deposit' || key === 'regionalcontrol') return 'regional_deposit';
  if (key === 'equipment_purchase' || key === 'buy_equipment' || key === 'buy_equipment_for_actor' || key === 'shop' || key === 'equipment' || key === 'craft') return 'equipment_purchase';
  if (key === 'infrastructure_project' || key === 'infrastructure' || key === 'start_infrastructure_project' || key === 'build_infrastructure' || key === 'fund_infrastructure' || key === 'invest_infrastructure_project' || key === 'investinfrastructure') return 'infrastructure_project';
  if (key === 'contract_accept' || key === 'contracts' || key === 'accept_regional_contract') return 'contract_accept';
  if (key === 'contract_objective' || key === 'fulfill_regional_contract' || key === 'deliver_contract_objectives' || key === 'progress_contract_objective') return 'contract_objective';
  if (key === 'attack') return 'attack';
  if (key === 'sabotage') return 'sabotage';
  if (key === 'regional_competition') return 'regional_competition';
  if (key === 'rival_interaction' || key === 'rival') return 'rival_interaction';
  if (key === 'negotiation') return 'negotiation';
  if (key === 'hostile_action') return 'hostile_action';
  if (key === 'support_teammate' || key === 'give_cash') return 'support_teammate';
  if (key === 'shared_treasury_request') return 'shared_treasury_request';
  if (key === 'team_funding') return 'team_funding';
  if (key === 'team_command') return 'team_command';
  if (key === 'governance_proposal') return 'governance_proposal';
  if (key === 'governance_approval' || key === 'vote') return 'governance_approval';
  if (key === 'strategic_directive') return 'strategic_directive';
  if (key === 'expedition_begin' || key === 'expedition' || key === 'start_expedition' || key === 'launch_expedition' || key === 'start_narrative_story_leg' || key === 'startnarrativestoryleg') return 'expedition_begin';
  if (key === 'expedition_advance') return 'expedition_advance';
  if (key === 'expedition_choice') return 'expedition_choice';
  if (key === 'expedition_equipment') return 'expedition_equipment';
  if (key === 'expedition_retreat') return 'expedition_retreat';
  if (key === 'expedition_objective') return 'expedition_objective';
  if (key === 'relic_ability' || key === 'relic') return 'relic_ability';
  if (key === 'automation_action') return 'automation_action';
  if (key === 'copilot_action') return 'copilot_action';
  if (key === 'scenario_action') return 'scenario_action';
  if (key === 'career_action') return 'career_action';
  if (key === 'event_choice_action' || key === 'emergency_rescue') return 'event_choice_action';
  return null;
}

export function getActionPointCost(
  actionId: string | ActionPointActionId,
  arg2?: any,
  arg3?: any
): number {
  let settings: any = arg2;
  let isAi: boolean = Boolean(arg3);

  if (arg2 && typeof arg2 === 'object' && ('actionsUsedThisTurn' in arg2 || 'id' in arg2 || 'kind' in arg2 || 'money' in arg2) && !('actionPointConsumptionSettings' in arg2 || 'actionLimitsEnabled' in arg2)) {
    isAi = Boolean(arg2.isAi || arg2.kind === 'ai');
    settings = arg3;
  }

  if (!settings || settings.actionLimitsEnabled === false) return 0;
  const normId = normalizeActionPointId(actionId);
  if (!normId || normId === 'end_turn') return 0;

  const apSettings: ActionPointConsumptionSettings | undefined = settings.actionPointConsumptionSettings;
  if (!apSettings || !apSettings.actionCosts) {
    return DEFAULT_ACTION_POINT_COSTS[normId] ?? 1;
  }

  if (isAi && apSettings.costScope === 'separate' && apSettings.aiActionCosts) {
    return apSettings.aiActionCosts[normId] ?? DEFAULT_ACTION_POINT_COSTS[normId] ?? 1;
  }
  return apSettings.actionCosts[normId] ?? DEFAULT_ACTION_POINT_COSTS[normId] ?? 1;
}

export function getRemainingActionPoints(
  actor: any,
  settings: any
): number {
  // HUD source of truth is actionsUsedThisTurn / playerActionsPerDay (or AI equivalent).
  // Never cap that with a stale actor.actionPoints remaining pool — that caused live 2/3 stops
  // while the banner still showed an unused action.
  if (settings && settings.actionLimitsEnabled === false) {
    if (typeof actor?.actionPoints === 'number') return Math.max(0, actor.actionPoints);
    return Infinity;
  }
  const isAi = Boolean(actor?.isAi || actor?.kind === 'ai');
  const maxActions = isAi ? (settings?.aiActionsPerDay || 3) : (settings?.playerActionsPerDay || 3);
  const used = Number(actor?.actionsUsedThisTurn) || 0;
  const granted = Number(actor?.overrideActionsGranted) || 0;
  return Math.max(0, (maxActions + granted) - used);
}

const NON_GAMEPLAY_ACTION_POINT_TYPES = new Set([
  'copilot_telemetry_noop',
  'copilot_event',
  'copilot_recommendation_accepted',
  'copilot_takeover_started',
  'copilot_takeover_interrupted',
  'copilot_rescue_triggered',
  'end_turn'
]);

export function applyExecutedGameplayActionPointSpend(
  actor: any,
  actionType: string,
  settings: any,
  usedAtStart: number
): void {
  if (!actor) return;
  if (NON_GAMEPLAY_ACTION_POINT_TYPES.has(String(actionType || ''))) return;
  if (settings && settings.actionLimitsEnabled === false) return;
  const alreadySpent = (Number(actor.actionsUsedThisTurn) || 0) > (Number(usedAtStart) || 0);
  if (alreadySpent) return;
  let cost = typeof getActionPointCost === 'function' ? getActionPointCost(actionType, actor, settings) : 1;
  // V9.1 parity: an action the rules explicitly make free (sell/buy/loan/contract accept …) is free on every
  // path. The old floor charged Co-Pilot/AI 1 AP for what cost the human 0. Unmapped types still cost 1.
  if (Number.isFinite(cost) && cost <= 0 && normalizeActionPointId(actionType)) return;
  if (!Number.isFinite(cost) || cost <= 0) cost = 1;
  actor.actionsUsedThisTurn = (Number(usedAtStart) || 0) + cost;
  if (typeof actor.actionPoints === 'number') {
    actor.actionPoints = Math.max(0, actor.actionPoints - cost);
  }
}

export function canActorAffordActionPoints(
  actor: any,
  actionId: string | ActionPointActionId,
  settings: any
): { afford: boolean; cost: number; remaining: number } {
  if (!settings || settings.actionLimitsEnabled === false) return { afford: true, cost: 0, remaining: Infinity };
  const isAi = Boolean(actor?.isAi || actor?.kind === 'ai');
  const cost = getActionPointCost(actionId, settings, isAi);
  const remaining = getRemainingActionPoints(actor, settings);
  if (cost <= 0) return { afford: true, cost: 0, remaining };
  return {
    afford: remaining >= cost,
    cost,
    remaining
  };
}

/**
 * V9.1 fairness: hidden catch-up / anti-leader NUMERIC effects (underdog discounts, "investor interest" cash,
 * "market correction" on the leader, AI-only emergency stipend) apply only when the player opted into
 * adaptive handicaps. Under "Strictly Equal" and "Smarter Decisions Only" every side plays by identical numbers.
 */
export function allowsAdaptiveHandicap(settings: any): boolean {
  if (settings?.adaptiveAiRubberBanding === true) return true;
  const f = settings?.smartSettingsProfile?.aiFairness;
  return f === 'limited_adaptation' || f === 'fully_adaptive';
}

export function calculateActionPointOverrideCost(actor: any, settings: any, overridesUsedToday: number = 0): number {
  const baseCost = settings?.overrideCost ?? settings?.actionOverrideCost ?? 250;
  const count = overridesUsedToday || actor?.overridesUsedToday || 0;
  const netWorth = actor?.netWorth || actor?.money || 1000;
  const scaleFactor = Math.max(1, Math.floor(netWorth / 50000));
  return Math.round(baseCost * Math.pow(1.5, count) * scaleFactor);
}

export function validateActionPointRequest(
  actor: any,
  actionId: string | ActionPointActionId,
  settings: any
): {
  allowed: boolean;
  actionId: ActionPointActionId | null;
  cost: number;
  remaining: number;
  missing: number;
  canOverride: boolean;
  overrideCost: number;
  reason?: string;
} {
  if (!settings || settings.actionLimitsEnabled === false) {
    return { allowed: true, actionId: normalizeActionPointId(actionId), cost: 0, remaining: Infinity, missing: 0, canOverride: false, overrideCost: 0 };
  }
  const normId = normalizeActionPointId(actionId);
  if (!normId || normId === 'end_turn') {
    // CPFIX1: Make fail-open path observable if unmapped actionId passed
    if (!normId && actionId) {
      console.warn(`[validateActionPointRequest] Unmapped action identifier '${actionId}' passed; fail-open fallback returning cost 0.`);
    }
    return { allowed: true, actionId: normId, cost: 0, remaining: getRemainingActionPoints(actor, settings), missing: 0, canOverride: false, overrideCost: 0, reason: !normId ? `Unmapped action identifier '${actionId}'` : undefined };
  }
  const isAi = Boolean(actor?.isAi || actor?.kind === 'ai');
  const cost = getActionPointCost(normId, settings, isAi);
  const remaining = getRemainingActionPoints(actor, settings);

  if (cost <= 0) {
    return { allowed: true, actionId: normId, cost: 0, remaining, missing: 0, canOverride: false, overrideCost: 0 };
  }

  if (remaining >= cost) {
    return { allowed: true, actionId: normId, cost, remaining, missing: 0, canOverride: false, overrideCost: 0 };
  }

  const missing = cost - remaining;
  const allowOverrideSetting = settings?.allowActionOverride !== false;
  const overridesToday = actor?.overridesUsedToday || 0;
  const maxOverrides = settings?.maxDailyOverrides || 3;
  const canOverride = allowOverrideSetting && overridesToday < maxOverrides;
  const overrideCost = calculateActionPointOverrideCost(actor, settings, overridesToday);

  return {
    allowed: false,
    actionId: normId,
    cost,
    remaining,
    missing,
    canOverride,
    overrideCost,
    reason: canOverride ? 'Action point limit reached. Override available.' : 'Action point limit reached.'
  };
}

export function sanitizeActionPointConsumptionSettings(raw: unknown): ActionPointConsumptionSettings {
  const defaults: ActionPointConsumptionSettings = {
    costScope: 'shared',
    actionCosts: { ...DEFAULT_ACTION_POINT_COSTS },
    aiActionCosts: { ...DEFAULT_ACTION_POINT_COSTS },
    activePresetId: 'default'
  };
  if (!raw || typeof raw !== 'object') return defaults;
  const src = raw as Partial<ActionPointConsumptionSettings>;
  const costScope = src.costScope === 'separate' ? 'separate' : 'shared';
  const sanitizeCosts = (mapRaw: unknown): Record<ActionPointActionId, ActionPointCost> => {
    const result = { ...DEFAULT_ACTION_POINT_COSTS };
    if (mapRaw && typeof mapRaw === 'object') {
      for (const [key, val] of Object.entries(mapRaw as Record<string, unknown>)) {
        const normId = normalizeActionPointId(key);
        if (normId && typeof val === 'number' && [0, 1, 2, 3].includes(val)) {
          result[normId] = val as ActionPointCost;
        }
      }
    }
    return result;
  };
  const actionCosts = sanitizeCosts(src.actionCosts);
  const aiActionCosts = sanitizeCosts(src.aiActionCosts);
  const validPresets = ['default', 'free_all', 'standard_all', 'core_only', 'strategic_only', 'custom'];
  const activePresetId = typeof src.activePresetId === 'string' && validPresets.includes(src.activePresetId)
    ? src.activePresetId as ActionPointConsumptionSettings['activePresetId']
    : 'default';

  return {
    costScope,
    actionCosts,
    aiActionCosts,
    activePresetId
  };
}
export type FlexibleActorState = ExtendedActorState;
export type FlexibleTeamState = any;
export type FlexibleSaveData = any;
export type FlexibleAction = any;
export type FlexibleReplayFile = any;
export type FlexibleScenarioConfig = any;
export type FlexibleEvent = any;


export interface GovernanceWeightSettings {
  leaderWeight: number;
  consensusWeight: number;
  riskWeight: number;
  economicWeight: number;
  memberWeight: number;
}

export interface GovernanceProposalResolution {
  approved: boolean;
  status: 'approved' | 'rejected' | 'vetoed';
  mode: TeamGovernanceMode | TeamGovernanceOverrideMode;
  reason: string;
  voteBreakdown: Record<string, boolean>;
  voteWeights: Record<string, number>;
  forWeight: number;
  totalWeight: number;
  approvalRatio: number;
  vetoedBy?: string;
}

export interface GovernanceLogEntry {
  id?: string;
  day?: number;
  turn?: number;
  teamId?: string;
  proposerActorId?: string;
  proposerName?: string;
  proposalType?: string;
  proposalTitle?: string;
  governanceMode?: string;
  voteBreakdown?: Record<string, boolean>;
  voteWeights?: Record<string, number>;
  forWeight?: number;
  totalWeight?: number;
  vetoed?: boolean;
  vetoedBy?: string;
  finalResolution?: 'approved' | 'rejected' | 'vetoed';
  reason?: string;
  timestamp: string;
  proposalId?: string;
  proposingActorId?: string;
  status?: string;
  resolutionStatus?: string;
  actionType?: string;
  mode?: string;
  approvalRatio?: number;
  timestampTurn?: number;
}

// =========================================
// GAME DATA AND CONSTANTS
// =========================================

// Game regions with enhanced data
export type ExternalTerritoryTier = 1 | 2 | 3;

interface ExternalTerritoryUnlockConditions {
  minLevel: number;
  minCash: number;
  minStanding?: number;
  requiredEquipment?: string[];
}

export interface ExternalTerritoryData {
  id: string;
  code: string;
  name: string;
  tier: ExternalTerritoryTier;
  tierName: string;
  color: string;
  position: { x: number; y: number };
  travelCost: number;
  multiTurnDuration: number;
  costMultiplier: number;
  yieldMultiplier: number;
  requiredEquipmentType?: string;
  unlockConditions: ExternalTerritoryUnlockConditions;
  resources: string[];
  challenges: Array<{
    name: string;
    difficulty: number;
    reward: number;
    type: 'physical' | 'wildlife' | 'educational' | 'social' | 'expedition';
  }>;
  description: string;
  funFact: string;
  isExternalTerritory: true;
}

export interface ExternalTerritoryTierMeta {
  tier: ExternalTerritoryTier;
  name: string;
  description: string;
  baseCostMultiplier: number;
  baseYieldMultiplier: number;
  defaultMultiTurnTurns: number;
  requiredEquipmentType: string;
}

export interface ActiveJourney {
  destinationRegion: string;
  daysRemaining: number;
  originRegion: string;
  travelType: 'standard' | 'expedition';
  daysTotal?: number;
  startedDay?: number;
  expeditionSuppliesCost?: number;
  hazardRisk?: number;
  expeditionTier?: 1 | 2 | 3;
}

// PHASE 4: REGIONAL CONTRACTS & INFRASTRUCTURE TYPES & DATASETS

export type ContractType =
  | 'agricultural_logistics'
  | 'renewable_energy_grid'
  | 'mining_tech_initiative'
  | 'maritime_export_hub'
  | 'eco_tourism_network'
  | 'ai_research_center'
  | 'disaster_relief_supply'
  | 'defense_logistics_hub'
  // V9.3 content: new strategic contract families (mapped into Living Regions / Factions below)
  | 'freight_capacity'
  | 'water_security'
  | 'financial_services'
  | 'manufacturing_modernization'
  | 'crisis_recovery'
  | 'tourism_development';

export type ContractStatus = 'available' | 'active' | 'completed' | 'failed' | 'expired' | 'cancelled';

export interface ContractRequirement {
  requiredMoney?: number;
  requiredResources?: Record<string, number>;
  minRegionalStanding?: number;
  minRegionalDevLevel?: number;
  requiredEquipment?: string[];
  maxDurationTurns?: number;
}

export interface ContractReward {
  money?: number;
  regionalStandingBoost?: number;
  expPoints?: number;
  devPoints?: number;
  unlockedItemIds?: string[];
  victoryPoints?: number;
  regionalEconomicMultiplierBonus?: number;
}

export type MissionObjectiveType =
  | 'deliver_resource'
  | 'build_infrastructure'
  | 'achieve_standing'
  | 'explore_site'
  | 'maintain_presence'
  | 'invest_capital';

export interface MissionObjective {
  id: string;
  type: MissionObjectiveType;
  description: string;
  targetRegion: string;
  targetItem?: string;
  targetValue: number;
  currentProgress: number;
  completed: boolean;
  isMandatory: boolean;
}

export interface RegionalContract {
  id: string;
  title: string;
  description: string;
  contractType: ContractType;
  issuingRegionId: string;
  issuingFaction: string;
  /** Canonical Regional Factions id (the issuer is a persistent faction, not just a label). */
  issuingFactionId?: string;
  requirements: ContractRequirement;
  rewards: ContractReward;
  objectives: MissionObjective[];
  status: ContractStatus;
  durationTurns: number;
  turnsRemaining: number;
  assignedActorId?: string | null;
  assignedTeamId?: string | null;
  acceptedAtTurn?: number;
  completedAtTurn?: number;
  penaltyOnFailure?: {
    moneyDeduction?: number;
    standingLoss?: number;
  };
  autoRenew?: boolean;
  /** V9.3: provenance of a content-template offer (stable ids; the contract itself is fully canonical). */
  v93?: { templateId: string; offeredDay: number; commitment: number };
}

export type InfrastructureProjectType =
  | 'high_speed_rail'
  | 'inland_rail_hub'
  | 'desalination_plant'
  | 'green_hydrogen_terminal'
  | 'subsea_cable_hub'
  | 'offshore_wind_farm'
  | 'hydro_expansion'
  | 'tech_innovation_park'
  // V9.3 infrastructure paths (canonical bonuses only; profiles in LR_PROJECT_PROFILE)
  | 'advanced_manufacturing'
  | 'data_center'
  | 'automated_port'
  | 'port_expansion'
  | 'renewable_grid'
  | 'remote_logistics_base'
  | 'freight_rail_upgrade'
  | 'water_pipeline'
  | 'tourism_precinct'
  | 'research_campus';

export type InfrastructureStatus = 'locked' | 'unlocked' | 'under_construction' | 'active' | 'upgraded' | 'damaged';

export interface InfrastructureBonusEffect {
  type: 'standing_multiplier' | 'trade_discount' | 'resource_yield' | 'travel_cost_reduction' | 'income_boost';
  magnitude: number;
  targetScope: 'region' | 'state' | 'national' | 'actor';
}

export interface InfrastructureProject {
  id: string;
  projectType: InfrastructureProjectType;
  title: string;
  description: string;
  regionId: string;
  stateCode: 'NSW' | 'VIC' | 'QLD' | 'WA' | 'SA' | 'TAS' | 'NT' | 'ACT';
  requiredDevTier: number;
  totalCost: number;
  laborTurnsRequired: number;
  currentLaborTurnsCompleted: number;
  totalInvestedMoney: number;
  status: InfrastructureStatus;
  assignedWorkers: string[];
  providedBonuses: InfrastructureBonusEffect[];
  maintenanceCostPerTurn: number;
  completionTurn?: number;
  /** Provenance only: cumulative funding by actor (lets factions attribute support; mechanics unchanged). */
  contributions?: Record<string, number>;
  /** V9.3: why a competing project is closed (its site was committed to a rival project). */
  lockedReason?: string;
}

export interface RegionalBonus {
  id: string;
  bonusType: 'standing_multiplier' | 'trade_discount' | 'resource_yield' | 'travel_cost_reduction' | 'income_boost';
  targetRegion: string;
  magnitude: number;
  durationTurns: number;
  sourceType: 'infrastructure' | 'contract' | 'dev_level';
  sourceId: string;
}

export interface RegionalDevelopmentLevel {
  regionId: string;
  tier: number;
  tierName: string;
  currentExp: number;
  expToNextTier: number;
  totalInvestedCapital: number;
  localEconomicMultiplier: number;
  standingBonusModifier: number;
  travelCostReductionPercent: number;
  unlockedInfrastructureIds: string[];
  activeRegionalBonuses: RegionalBonus[];
}

export function createInitialRegionalDevLevels(): Record<string, RegionalDevelopmentLevel> {
  const regions = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'NT', 'ACT'];
  const devLevels: Record<string, RegionalDevelopmentLevel> = {};
  for (const r of regions) {
    devLevels[r] = {
      regionId: r,
      tier: 0,
      tierName: 'Untapped',
      currentExp: 0,
      expToNextTier: 500,
      totalInvestedCapital: 0,
      localEconomicMultiplier: 1.0,
      standingBonusModifier: 1.0,
      travelCostReductionPercent: 0,
      unlockedInfrastructureIds: [],
      activeRegionalBonuses: []
    };
  }
  return devLevels;
}

// PHASE 5: EXPEDITION EXPANSION & RELICS TYPES & DATASETS

export type ExpeditionType =
  | 'antarctic_ice_vault'
  | 'maritime_shipwreck'
  | 'deepsea_trench'
  | 'cave_exploration'
  | 'volcanic_ridge'
  | 'outer_atoll_survey'
  | 'outback_anomaly';

export type ExpeditionRiskChoice = 'cautious' | 'balanced' | 'aggressive' | 'extreme';

export type ActorConditionState = 'healthy' | 'strained' | 'critical';

export interface ExpeditionRiskProfile {
  choice: ExpeditionRiskChoice;
  label: string;
  dangerThresholdModifier: number; // Added to base danger threshold
  rewardMultiplier: number;        // Multiplier for money & standing yield
  supplyBurnMultiplier: number;    // Multiplier for per-node supply cost
  hazardSeverityMultiplier: number;// Multiplier for health/durability/supply loss on failure
}

export function calculateActorConditionState(
  currentSupplies: number,
  maxSupplies: number = 100,
  hasSevereDebuff: boolean = false
): ActorConditionState {
  if (currentSupplies <= 0 || hasSevereDebuff) return 'critical';
  const ratio = currentSupplies / maxSupplies;
  if (ratio <= 0.15) return 'critical';
  if (ratio <= 0.50) return 'strained';
  return 'healthy';
}


export type RelicRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
export type RelicSlot = 'accessory' | 'tool' | 'blueprint' | 'artifact';

export interface RelicPassiveEffect {
  statKey: 'income_multiplier' | 'standing_gain_multiplier' | 'expedition_success_rate' | 'travel_cost_discount';
  modifierValue: number;
}

export interface RelicActiveAbility {
  id: string;
  name: string;
  description: string;
  cooldownTurns: number;
  currentCooldown: number;
  effectPayload: {
    instantMoney?: number;
    standingBoost?: number;
    regionalDevPoints?: number;
  };
}

export interface RelicRewardItem {
  id: string;
  name: string;
  rarity?: RelicRarity;
  description: string;
  slot?: RelicSlot;
  passiveEffects?: RelicPassiveEffect[];
  activeAbility?: RelicActiveAbility | null;
  consumedOnUse?: boolean;
  valueInMarket?: number;
  tier?: string;
  type?: string;
  value?: number;
}

export interface ExpeditionTarget {
  id: string;
  name: string;
  externalTerritoryId: 'AAT' | 'NOR' | 'CCK' | 'CHR' | 'LHI' | 'CSI' | 'ACI' | 'HMI' | string;
  expeditionType: ExpeditionType;
  description: string;
  requiredEquipment: string[];
  minStanding: number;
  dangerRating: number;
  baseDurationTurns: number;
  potentialRelics: RelicRewardItem[];
  potentialResources: Record<string, number>;
  unlockedStatus: boolean;
}

export interface ExpeditionLogEntry {
  turn: number;
  type?: string;
  eventType?: 'departure' | 'hazard_encountered' | 'risk_decision' | 'relic_discovered' | 'completion' | 'failure' | 'transit' | 'discovery' | 'hazard';
  description: string;
  riskRoll?: number;
  outcomeDelta?: {
    healthOrDurabilityLoss?: number;
    moneyGained?: number;
    standingGained?: number;
    relicAcquired?: RelicRewardItem;
    suppliesDelta?: number;
    moneyDelta?: number;
  };
  details?: {
    healthOrDurabilityLoss?: number;
    moneyGained?: number;
    standingGained?: number;
    relicAcquired?: RelicRewardItem;
    suppliesDelta?: number;
    moneyDelta?: number;
  };
}

// PHASE 4 (MILESTONE 3): EXPEDITION STORY BEATS & CAMPAIGN DATA STRUCTURES

export type ExpeditionBeatTriggerType = 'depart' | 'day' | 'hazard' | 'arrive';

export type ExpeditionRequirementType =
  | 'min_cash'
  | 'min_supplies'
  | 'required_equipment'
  | 'required_relic'
  | 'min_standing'
  | 'actor_condition'
  | 'min_danger_rating'
  | 'has_flag'
  | 'min_level'
  | 'min_stat'
  | 'required_risk';

export interface ExpeditionRequirement {
  type: ExpeditionRequirementType;
  targetKey?: string; // Equipment name, relic ID, territory ID, flag name, condition state
  value: number | string;
  description: string;
}

export interface ExpeditionOutcomeDelta {
  moneyDelta?: number;
  suppliesDelta?: number;
  standingDelta?: number;
  hazardRiskDelta?: number; // Modifies hazard rating threshold
  moraleDelta?: number;
  acquiredRelicId?: string;
  relicRewardId?: string;
  relicRemovedId?: string;
  nextLegNumber?: number; // Advances campaign leg (e.g. 1 -> 2 -> 3)
  setFlag?: string;       // Sets campaign narrative flag
  clearFlag?: string;
  logMessage?: string;
  forceRetreat?: boolean;
  newRiskChoice?: ExpeditionRiskChoice;
  xpDelta?: number;
  statusOverride?: 'completed' | 'failed' | 'aborted';
}

export interface ExpeditionBeatChoice {
  id: string;
  title: string;
  text?: string;
  description: string;
  requirements: ExpeditionRequirement[];
  outcome: ExpeditionOutcomeDelta;
  riskChoiceOverride?: ExpeditionRiskChoice;
  isProbabilistic?: boolean;
  successProbability?: number; // 0.0 - 1.0
  successOutcome?: ExpeditionOutcomeDelta;
  failureOutcome?: ExpeditionOutcomeDelta;
  defaultOutcome?: ExpeditionOutcomeDelta;
  triggersFork?: boolean;
}

export interface ExpeditionBeatTriggerCondition {
  turnNumber?: number;        // Specific turn in leg (for 'day' trigger)
  hazardRatingMin?: number;   // Hazard threshold (for 'hazard' trigger)
  requiredFlag?: string;      // Flag prerequisite
  dayNumber?: number;
  expeditionType?: ExpeditionType;
  territoryCode?: string;
}

export interface ExpeditionBeat {
  id: string;
  campaignId?: string;
  legNumber?: 1 | 2 | 3;
  leg?: number;
  triggerType?: ExpeditionBeatTriggerType | string;
  triggerCondition?: ExpeditionBeatTriggerCondition;
  title: string;
  narrativeText?: string;
  choices: any[];
}

export interface ExpeditionLeg {
  legNumber: 1 | 2 | 3;
  title: string;
  description: string;
  destinationTerritoryId: string;
  baseDangerRating: number;
  distanceTurns: number;
  beats: ExpeditionBeat[];
}

export interface ExpeditionCampaign {
  id: string;
  title: string;
  description: string;
  requiredTier: 1 | 2 | 3;
  startingTerritoryId: string;
  legs: [ExpeditionLeg, ExpeditionLeg, ExpeditionLeg];
  completionReward: {
    bonusMoney: number;
    bonusStanding: number;
    rewardRelicId: string;
  };
}

export interface RequirementCheckResult {
  satisfied: boolean;
  unmetReasons: string[];
}

export interface ExpeditionLog {
  id: string;
  expeditionTargetId: string;
  actorId: string;
  teamId: string;
  startTurn: number;
  endTurn: number;
  currentTurn: number;
  status: 'preparing' | 'in_transit' | 'exploring' | 'returning' | 'completed' | 'failed' | 'aborted' | 'fork_pending';
  riskChoice: ExpeditionRiskChoice;
  logEntries: ExpeditionLogEntry[];
  collectedRelics: RelicRewardItem[];
  collectedMoney: number;
  standingDelta: number;
  campaignId?: string;
  currentLeg?: 1 | 2 | 3;
  pendingBeat?: ExpeditionBeat | null;
  completedBeatIds?: string[];
  narrativeFlags?: Record<string, boolean>;
  mode?: ExpeditionModeId;
  supplies?: number;
  hazardRisk?: number;
  condition?: 'healthy' | 'strained' | 'critical';
}

export type ExpeditionModeId = 'standalone_solo' | 'standalone_rival' | 'mid_match_solo' | 'mid_match_rival';

export interface ExpeditionModeDefinition {
  id: ExpeditionModeId;
  name: string;
  description: string;
  isStandalone: boolean;
  hasAiRival: boolean;
  consumesMatchDays: boolean;
  bypassMatchDayLimits: boolean;
}

export interface ExpeditionRunState {
  active: boolean;
  mode: ExpeditionModeId;
  activeRun: ExpeditionLog | null;
  history: ExpeditionLog[];
  currentLeg: 1 | 2 | 3;
  supplies: number;
  hazardRisk: number;
  condition: 'healthy' | 'strained' | 'critical';
  pendingBeat: ExpeditionBeat | null;
}

export function createDefaultExpeditionRunState(): ExpeditionRunState {
  return {
    active: false,
    mode: 'standalone_solo',
    activeRun: null,
    history: [],
    currentLeg: 1,
    supplies: 100,
    hazardRisk: 0,
    condition: 'healthy',
    pendingBeat: null,
  };
}

export function sanitizeExpeditionRunState(data: any): ExpeditionRunState {
  if (!data || typeof data !== 'object') {
    return createDefaultExpeditionRunState();
  }
  const mode: ExpeditionModeId = ['standalone_solo', 'standalone_rival', 'mid_match_solo', 'mid_match_rival'].includes(data.mode)
    ? data.mode
    : 'standalone_solo';
  const condition: 'healthy' | 'strained' | 'critical' = ['healthy', 'strained', 'critical'].includes(data.condition)
    ? data.condition
    : 'healthy';
  const currentLeg: 1 | 2 | 3 = (data.currentLeg === 1 || data.currentLeg === 2 || data.currentLeg === 3)
    ? data.currentLeg
    : 1;

  return {
    active: Boolean(data.active),
    mode,
    activeRun: (data.activeRun && typeof data.activeRun === 'object') ? data.activeRun : null,
    history: Array.isArray(data.history) ? data.history : [],
    currentLeg,
    supplies: typeof data.supplies === 'number' && !isNaN(data.supplies) ? data.supplies : 100,
    hazardRisk: typeof data.hazardRisk === 'number' && !isNaN(data.hazardRisk) ? data.hazardRisk : 0,
    condition,
    pendingBeat: (data.pendingBeat && typeof data.pendingBeat === 'object') ? data.pendingBeat : null,
  };
}

export function recordExpeditionForkBranch(
  state: CanonicalGameState,
  expeditionId: string,
  beatId: string,
  choiceId: string,
  label: string
): void {
  if (!state.replayBranchTree) {
    state.replayBranchTree = {
      treeId: 'tree_main',
      matchId: state.match?.matchId || 'match_main',
      rootNodeId: 'root',
      activeNodeId: 'root',
      nodesById: {
        root: {
          nodeId: 'root',
          parentNodeId: null,
          branchTurn: 1,
          branchDay: 1,
          branchSequence: 0,
          label: 'Main Timeline',
          triggerReason: 'expedition_fork',
          stateSnapshot: JSON.parse(JSON.stringify(state)),
          actionsTaken: [],
          childNodeIds: [],
          createdAtTimestamp: Date.now(),
          rngRegistryState: globalRngRegistry.exportStreamStates(),
          deterministicCounters: { ...globalDeterministicCounters }
        }
      },
      createdTimestamp: Date.now()
    };
  } else if (!state.replayBranchTree.nodesById['root']) {
    state.replayBranchTree.nodesById['root'] = {
      nodeId: 'root',
      parentNodeId: null,
      branchTurn: 1,
      branchDay: 1,
      branchSequence: 0,
      label: 'Main Timeline',
      triggerReason: 'expedition_fork',
      stateSnapshot: JSON.parse(JSON.stringify(state)),
      actionsTaken: [],
      childNodeIds: [],
      createdAtTimestamp: Date.now(),
      rngRegistryState: globalRngRegistry.exportStreamStates(),
      deterministicCounters: { ...globalDeterministicCounters }
    };
  }
  const parentId = state.replayBranchTree.activeNodeId || 'root';
  const newBranchId = `fork_${expeditionId}_${beatId}_${nextBranchId(globalDeterministicCounters, 'fork')}`;
  state.replayBranchTree.nodesById[newBranchId] = {
    nodeId: newBranchId,
    parentNodeId: parentId,
    branchTurn: state.turn || 1,
    branchDay: state.day || 1,
    branchSequence: state.replay?.actions?.length || 0,
    label: `Expedition Fork: ${label}`,
    triggerReason: 'expedition_fork',
    stateSnapshot: JSON.parse(JSON.stringify(state)),
    actionsTaken: [],
    childNodeIds: [],
    createdAtTimestamp: Date.now(),
    rngRegistryState: globalRngRegistry.exportStreamStates(),
    deterministicCounters: { ...globalDeterministicCounters }
  };
  if (state.replayBranchTree.nodesById[parentId]) {
    state.replayBranchTree.nodesById[parentId].childNodeIds.push(newBranchId);
  }
  state.replayBranchTree.activeNodeId = newBranchId;
}

export function checkExpeditionBeatChoiceRequirements(
  state: CanonicalGameState,
  actorId: string,
  expId: string,
  choice: ExpeditionBeatChoice
): RequirementCheckResult {
  const unmetReasons: string[] = [];
  const actor = state.actorsById?.[actorId] || (actorId === 'player' ? state.player : state.aiPlayer);
  const exp = state.activeExpeditions?.[expId];
  const target = exp ? state.expeditionTargets?.[exp.expeditionTargetId] : null;

  if (!actor) {
    return { satisfied: false, unmetReasons: ['Actor not found'] };
  }

  if (choice.requirements && Array.isArray(choice.requirements)) {
    for (const req of choice.requirements) {
      switch (req.type) {
        case 'min_cash':
          if ((actor.money ?? 0) < Number(req.value)) {
            unmetReasons.push(`Requires at least $${req.value} (current: $${actor.money ?? 0}).`);
          }
          break;
        case 'min_supplies':
          if ((actor.currentSupplies ?? 100) < Number(req.value)) {
            unmetReasons.push(`Requires at least ${req.value} supplies (current: ${actor.currentSupplies ?? 100}).`);
          }
          break;
        case 'required_equipment': {
          const reqEq = String(req.targetKey || req.value);
          const hasEquip = actor.equipment && actor.equipment.includes(reqEq);
          if (!hasEquip) {
            unmetReasons.push(`Missing required equipment: ${reqEq}.`);
          }
          break;
        }
        case 'required_relic': {
          const relicId = String(req.targetKey || req.value);
          const hasRelic = (exp?.collectedRelics || []).some(r => r.id === relicId) ||
            (state.relicInventoryByActor?.[actorId] || []).some(r => r.id === relicId);
          if (!hasRelic) {
            unmetReasons.push(`Missing required relic: ${relicId}.`);
          }
          break;
        }
        case 'min_standing': {
          const territoryId = req.targetKey || target?.externalTerritoryId || 'AAT';
          const standing = state.standingPerActor?.[actorId]?.[territoryId] ?? 0;
          if (standing < Number(req.value)) {
            unmetReasons.push(`Requires standing of ${req.value} in ${territoryId} (current: ${standing}).`);
          }
          break;
        }
        case 'has_flag': {
          const flagName = String(req.targetKey || req.value);
          const hasFlag = Boolean(exp?.narrativeFlags?.[flagName]);
          if (!hasFlag) {
            unmetReasons.push(`Prerequisite narrative flag missing: ${flagName}.`);
          }
          break;
        }
        case 'actor_condition': {
          const requiredCond = String(req.value);
          if ((actor.condition ?? 'healthy') !== requiredCond) {
            unmetReasons.push(`Condition '${actor.condition}' does not match required '${requiredCond}'.`);
          }
          break;
        }
        case 'required_risk': {
          const reqRisk = String(req.value) as ExpeditionRiskChoice;
          if (exp && exp.riskChoice !== reqRisk) {
            unmetReasons.push(`Requires risk profile ${reqRisk} (current: ${exp.riskChoice}).`);
          }
          break;
        }
      }
    }
  }

  return {
    satisfied: unmetReasons.length === 0,
    unmetReasons
  };
}

export function checkExpeditionBeatTrigger(
  exp: ExpeditionLog,
  campaign: ExpeditionCampaign | undefined,
  triggerType: ExpeditionBeatTriggerType,
  turnInLeg: number,
  hazardRating: number = 0
): ExpeditionBeat | null {
  if (!campaign || !campaign.legs) return null;
  const currentLegIndex = (exp.currentLeg || 1) - 1;
  const leg = campaign.legs[currentLegIndex];
  if (!leg || !leg.beats) return null;

  const completed = new Set(exp.completedBeatIds || []);

  for (const beat of leg.beats) {
    if (beat.triggerType !== triggerType) continue;
    if (completed.has(beat.id)) continue;

    const cond = beat.triggerCondition;
    if (cond) {
      if (cond.turnNumber !== undefined && turnInLeg !== cond.turnNumber) continue;
      if (cond.hazardRatingMin !== undefined && hazardRating < cond.hazardRatingMin) continue;
      if (cond.requiredFlag && (!exp.narrativeFlags || !exp.narrativeFlags[cond.requiredFlag])) continue;
    }

    return beat;
  }

  return null;
}

// PHASE 6: REPLAY BRANCHING & WHAT-IF TIMELINES TYPES

export type BranchTriggerReason =
  | 'pre_risky_action'
  | 'contract_deadline'
  | 'infrastructure_milestone'
  | 'expedition_fork'
  | 'ai_decision_fork'
  | 'lead_change'
  | 'user_manual';

export interface ReplayBranchNode {
  nodeId: string;
  parentNodeId: string | null;
  branchTurn: number;
  branchDay: number;
  branchSequence: number;
  label: string;
  triggerReason: BranchTriggerReason;
  stateSnapshot: CanonicalGameState;
  actionsTaken: GameAction[];
  childNodeIds: string[];
  createdAtTimestamp: number;
  rngRegistryState?: Record<string, RngStreamState>;
  aiRngState?: number;
  worldRngState?: number;
  deterministicCounters?: DeterministicCounters;
  autoModeGlobalSettings?: AutoModeGlobalSettings;
  autoModeRuntimeState?: AutoModeRuntimeState;
  commandCenterSettings?: CommandCenterSettings;
  commandCenterState?: CommandCenterState;
}

export interface ReplayBranchTree {
  treeId: string;
  matchId: string;
  rootNodeId: string;
  activeNodeId: string;
  nodesById: Record<string, ReplayBranchNode>;
  createdTimestamp: number;
}

export interface WhatIfTimeline {
  timelineId: string;
  title: string;
  parentTimelineId: string | null;
  branchedAtNodeId: string;
  status: 'active' | 'simulated' | 'archived';
  eventSequence: ReplayEvent[];
  stateCheckpoints: Record<number, ReplayCheckpoint>;
  timelineMetrics: {
    finalDay: number;
    finalTurn: number;
    netWorthByTeam: Record<string, number>;
    standingByRegion: Record<string, number>;
    contractsCompleted: number;
    infrastructureBuilt: number;
    winningTeamId: string | null;
  };
  rngRegistryState?: Record<string, RngStreamState>;
  aiRngState?: number;
  worldRngState?: number;
  deterministicCounters?: DeterministicCounters;
}

export interface BranchComparisonDelta {
  timelineAId: string;
  timelineBId: string;
  divergenceTurn: number;
  netWorthDelta: Record<string, number>;
  standingDelta: Record<string, number>;
  territoryControlDelta: Record<string, number>;
  contractCompletionRateDelta: Record<string, number>;
  winProbabilityDelta: Record<string, number>;
  summaryText: string;
}


// PHASE 7, 8, & 9 TYPES AND INTERFACES

// Phase 7: Career Progression & Achievements
export type AchievementCategory = 'Conquest' | 'Economy' | 'Governance' | 'Expeditions';

export interface CareerAchievement {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  xpReward: number;
  unlocked: boolean;
  unlockedAtTurn: number | null;
  unlockedAtTimestamp: string | null;
  icon: string;
  secret: boolean;
  progress: {
    current: number;
    target: number;
  };
}

export interface CareerRewardUnlock {
  unlockId: string;
  name: string;
  rewardType: 'avatar' | 'title' | 'theme' | 'perk_token';
  requiredLevel: number;
  unlocked: boolean;
  metadata?: Record<string, any>;
}

export interface CareerXPRecord {
  id: string;
  timestamp: string;
  turn: number;
  amount: number;
  source: string;
  description: string;
}

export interface CareerProfile {
  playerId: string;
  totalXP: number;
  currentLevel: number;
  achievements: Record<string, CareerAchievement>;
  unlocks: CareerRewardUnlock[];
  history: CareerXPRecord[];
  stats: {
    gamesPlayed: number;
    wins: number;
    totalGoldEarned: number;
    regionsConquered: number;
    relicsFound: number;
    governanceProposalsPassed: number;
    reconMissionsCompleted: number;
  };
}

// Phase 7: Fog of War & Intelligence
export type FogOfWarLevel = 'unexplored' | 'surveyed' | 'infiltrated' | 'full_recon';

export interface IntelInvestment {
  actorId?: string;
  tier: 0 | 1 | 2 | 3;
  dailyCost: number;
  counterIntelPower: number;
  stealthBonus: number;
  scanningEfficiency: number;
}

export interface ReconMission {
  id: string;
  targetRegion: string;
  actorId: string;
  missionType: 'satellite_scan' | 'ground_recon' | 'infiltration_cell' | 'counter_intel_patrol';
  cost: number;
  turnsRemaining: number;
  successRate: number;
  riskFactor: number;
  status: 'active' | 'completed' | 'failed' | 'intercepted';
}

export interface IntelReport {
  id: string;
  targetRegion: string;
  targetActorId: string;
  turn: number;
  level: FogOfWarLevel;
  revealedData: {
    resourceRates?: Record<string, number>;
    troopStrength?: number;
    activeContracts?: string[];
    decisionQueue?: string[];
    treasuryAllocation?: Record<string, number>;
    defenseLevel?: number;
  };
  freshnessTurns: number;
}

export interface RegionVisibilityState {
  regionCode: string;
  actorId: string;
  fogLevel: FogOfWarLevel;
  lastScoutedTurn: number;
  activeIntelReportId: string | null;
  intelInvestments: IntelInvestment | null;
}

// Phase 7: AI Relationship & Rivalry
export type TrustScore = number;
export type DiplomaticStance = 'allied' | 'neutral' | 'suspicious' | 'rival' | 'nemesis';

export interface AiRivalryModifier {
  id: string;
  type: 'trade_agreement' | 'sabotage_detected' | 'border_encroachment' | 'governance_veto' | 'joint_expedition';
  shiftValue: number;
  durationTurns: number;
  remainingTurns: number;
}

export interface AiRivalryStatus {
  actorId?: string;
  targetActorId: string;
  stance: DiplomaticStance;
  trustScore: TrustScore;
  rivalryLevel: number;
  streakTurns: number;
  frictionPoints: number;
  historicEvents: string[];
}

export interface AiRelationshipState {
  relationshipMap: Record<string, Record<string, AiRivalryStatus>>;
  rivalryModifiers: Record<string, AiRivalryModifier[]>;
}

// Phase 9: Save Migration & Determinism
export interface SaveMigrationResult {
  success: boolean;
  fromVersion: string;
  toVersion: string;
  migratedData: any;
  appliedPatches: string[];
  warnings: string[];
  durationMs: number;
}

export interface DeterminismVerificationReport {
  matchId: string;
  turnCount: number;
  totalRngCalls: number;
  checksum: string;
  stateDivergences: {
    turn: number;
    field: string;
    expected: any;
    actual: any;
  }[];
  isDeterministic: boolean;
  timestamp: string;
  summary?: string;
  totalTurnsVerified?: number;
  divergedTurn?: number | null;
  expectedHash?: string | null;
  actualHash?: string | null;
}

export interface TurnHashRecord {
  turn: number;
  actorId?: string;
  checksum?: string;
  hash?: string;
  timestamp?: string;
}

// Phase 11: Post-Match Debrief Analytics Data Structures (Phase 11.1)


export interface SwingPointAnalytics {
  turn: number;
  description: string;
  netWorthDelta: number;
  impact: 'high' | 'medium' | 'low' | 'critical';
  pivotalAction: string;
}

export interface BlunderAnalytics {
  totalBlunders: number;
  blunderEvents: Array<{
    turn: number;
    description: string;
    costEstimate: number;
    recommendation: string;
  }>;
  tacticalEfficiencyScore: number; // 0 - 100 percentage
  severityBreakdown: {
    minor: number;
    major: number;
    critical: number;
  };
}

export interface OpponentReadAnalytics {
  opponentName: string;
  predictedStrategy: string;
  readAccuracy: number; // 0 - 100 percentage
  perceivedThreatLevel: 'low' | 'moderate' | 'high' | 'extreme';
  keyAdaptations: string[];
}

export interface GovernanceComplianceAnalytics {
  governanceMode: string;
  complianceScore: number; // 0 - 100 percentage
  totalDirectivesIssued: number;
  vetoesOrOverrides: number;
  auditorIncidents: number;
  status: 'compliant' | 'warning' | 'breached' | 'exemplary';
}

export interface RegionalStandingAnalytics {
  averageStanding: number;
  topRegion: string;
  lowestRegion: string;
  tierDistribution: Record<string, number>;
  standingTrend: 'improving' | 'stable' | 'declining';
}

export interface DebriefAnalyticsReport {
  generatedAt: string;
  playerWon: boolean;
  totalTurns: number;
  overallGrade: 'S' | 'A' | 'B' | 'C' | 'D' | 'F';
  summary: string;
  swingPoints: SwingPointAnalytics[];
  blunders: BlunderAnalytics;
  opponentRead: OpponentReadAnalytics;
  governanceCompliance: GovernanceComplianceAnalytics;
  regionalStanding: RegionalStandingAnalytics;
  /** V9.9 (SECTION 20AS): which cards rest on recorded data, and the plain facts of the match. */
  facts?: DebriefFacts;
}

export interface DebriefAssemblyParams {
  gameState?: any;
  gameSettings?: GameSettingsState;
  player?: any;
  aiPlayer?: any;
  teamsById?: Record<string, any>;
  eventLogs?: any[];
  regionalStandingData?: Record<string, number>;
  /** V9.9 (SECTION 20AS): how the match ended (defaults to gameState.matchEnd) and the report's timestamp. */
  matchEnd?: unknown;
  generatedAt?: string;
  outcome?: {
    playerWon: boolean;
    playerValue: number;
    aiValue: number;
    decidingMetric: string;
    reason: string;
  };
}

export function generatePostMatchDebriefAnalytics(params: DebriefAssemblyParams): DebriefAnalyticsReport {
  // V9.9 (SECTION 20AS): the report is computed from what the match recorded (buildMatchDebriefReport). V9.8 filled it
  // with fixed numbers — the same "swing points", efficiency and read accuracy for a blowout win and for doing nothing.
  return buildMatchDebriefReport({ ...params, generatedAt: params.generatedAt ?? new Date().toISOString() });
}

export function getTerritoryTierValues(tierOrCode: ExternalTerritoryTier | string): {
  tier: ExternalTerritoryTier;
  tierName: string;
  multiTurnDuration: number;
  costMultiplier: number;
  yieldMultiplier: number;
  requiredEquipmentType: string;
} | undefined {
  let tier: ExternalTerritoryTier | undefined;
  if (typeof tierOrCode === 'number') {
    tier = tierOrCode as ExternalTerritoryTier;
  } else if (typeof tierOrCode === 'string') {
    if (tierOrCode === '1' || tierOrCode === '2' || tierOrCode === '3') {
      tier = Number(tierOrCode) as ExternalTerritoryTier;
    } else if (typeof EXTERNAL_TERRITORIES !== 'undefined' && EXTERNAL_TERRITORIES) {
      const terr = EXTERNAL_TERRITORIES[tierOrCode] || EXTERNAL_TERRITORIES[tierOrCode?.trim()?.toUpperCase()];
      if (terr) {
        tier = terr.tier;
      }
    }
  }
  if (!tier) return undefined;
  const meta = EXTERNAL_TERRITORY_TIER_DEFS[tier];
  if (!meta) return undefined;
  return {
    tier: meta.tier,
    tierName: meta.name,
    multiTurnDuration: meta.defaultMultiTurnTurns,
    costMultiplier: meta.baseCostMultiplier,
    yieldMultiplier: meta.baseYieldMultiplier,
    requiredEquipmentType: meta.requiredEquipmentType,
  };
}

export function isExternalTerritory(regionCode: string | undefined | null): boolean {
  if (!regionCode || typeof regionCode !== 'string') return false;
  return Object.prototype.hasOwnProperty.call(EXTERNAL_TERRITORIES, regionCode) || Object.prototype.hasOwnProperty.call(EXTERNAL_TERRITORIES, regionCode.trim().toUpperCase());
}

export function getHazardRiskForTerritory(regionCode: string | undefined | null): number {
  if (!regionCode || typeof regionCode !== 'string') return 0.15;
  const key = regionCode.trim().toUpperCase();
  const terr = EXTERNAL_TERRITORIES[key] || EXTERNAL_TERRITORIES[regionCode];
  if (!terr) return 0.15;
  const tier = terr.tier || (terr.multiTurnDuration === 3 ? 3 : terr.multiTurnDuration === 2 ? 2 : 1);
  if (tier === 3) return 0.40;
  if (tier === 2) return 0.25;
  return 0.15;
}

export function calculateExpeditionPrepCost(
  target: ExpeditionTarget,
  territoryData?: ExternalTerritoryData | ExternalTerritoryTierMeta
): number {
  if (!target) return 5000;
  if (typeof (target as unknown as { prepCost?: number }).prepCost === 'number') return (target as unknown as { prepCost: number }).prepCost;
  const baseCost = 3000;

  let tierMultiplier = 1.0;
  if (target.externalTerritoryId && EXTERNAL_TERRITORIES?.[target.externalTerritoryId]) {
    const terr = EXTERNAL_TERRITORIES[target.externalTerritoryId];
    tierMultiplier = terr.costMultiplier ?? (terr as { baseCostMultiplier?: number }).baseCostMultiplier ?? 1.0;
  } else if (territoryData && 'costMultiplier' in territoryData && typeof (territoryData as { costMultiplier?: number }).costMultiplier === 'number') {
    tierMultiplier = (territoryData as { costMultiplier: number }).costMultiplier;
  } else if (territoryData && 'baseCostMultiplier' in territoryData && typeof (territoryData as { baseCostMultiplier?: number }).baseCostMultiplier === 'number') {
    tierMultiplier = (territoryData as { baseCostMultiplier: number }).baseCostMultiplier;
  }

  const durationFactor = 1.0 + Math.max(0, (target.baseDurationTurns || 1) - 1) * 0.30;
  const dangerFactor = 1.0 + Math.max(0, (target.dangerRating || 1) - 1) * 0.25;
  const equipSurcharge = (target.requiredEquipment?.length || 0) * 1000;

  const rawCost = (baseCost * tierMultiplier * durationFactor * dangerFactor) + equipSurcharge;
  return Math.round(rawCost / 100) * 100;
}

export function calculateRelicDropChance(dangerRating: number, rewardMultiplier: number): number {
  const baseChance = 0.20 + 0.05 * (dangerRating || 1);
  return Math.min(0.85, Math.max(0.10, baseChance * (rewardMultiplier || 1.0)));
}

export function rollRelicDiscovery(
  potentialRelics: RelicRewardItem[],
  dangerRating: number,
  rewardMultiplier: number,
  alreadyCollectedIds: Set<string> = new Set()
): { relic: RelicRewardItem | null; rollValue: number; weightPicked?: number } {
  if (!potentialRelics || potentialRelics.length === 0) {
    return { relic: null, rollValue: 0 };
  }

  let candidateRelics = potentialRelics.filter(r => !alreadyCollectedIds.has(r.id));
  if (candidateRelics.length === 0) {
    candidateRelics = potentialRelics;
  }

  const dropRoll = drawGameplayRandom('Expedition');
  const dropChance = calculateRelicDropChance(dangerRating, rewardMultiplier);

  if (dropRoll > dropChance) {
    return { relic: null, rollValue: dropRoll };
  }

  const totalWeight = candidateRelics.reduce((sum, item) => sum + (RELIC_RARITY_WEIGHTS[item.rarity || 'common'] || 10), 0);
  const selectionRoll = drawGameplayRandom('Expedition');
  const targetWeight = selectionRoll * totalWeight;

  let accumulated = 0;
  for (const item of candidateRelics) {
    const w = RELIC_RARITY_WEIGHTS[item.rarity || 'common'] || 10;
    accumulated += w;
    if (targetWeight <= accumulated) {
      return { relic: item, rollValue: dropRoll, weightPicked: w };
    }
  }

  return { relic: candidateRelics[candidateRelics.length - 1], rollValue: dropRoll };
}


const CITY_TO_REGION_MAP: Record<string, string> = {
  SYDNEY: 'NSW',
  MELBOURNE: 'VIC',
  BRISBANE: 'QLD',
  PERTH: 'WA',
  ADELAIDE: 'SA',
  HOBART: 'TAS',
  DARWIN: 'NT',
  CANBERRA: 'ACT'
};

export function getRegionData(regionKey: string | undefined | null, settings?: GameSettingsState): any {
  if (!regionKey || typeof regionKey !== 'string') return undefined;
  const activeMap = getActiveRegionsMap(settings);
  let baseData: any;
  const normalized = regionKey.trim().toUpperCase();
  const mappedKey = CITY_TO_REGION_MAP[normalized] || regionKey;
  if (Object.prototype.hasOwnProperty.call(activeMap, mappedKey)) {
    baseData = { ...activeMap[mappedKey], id: mappedKey };
  } else if (Object.prototype.hasOwnProperty.call(activeMap, regionKey)) {
    baseData = { ...activeMap[regionKey], id: regionKey };
  } else {
    const normalized = regionKey.trim().toUpperCase();
    const matchKey = Object.keys(activeMap).find(k => k.toUpperCase() === normalized || activeMap[k]?.name?.toUpperCase() === normalized);
    if (matchKey) {
      baseData = { ...activeMap[matchKey], id: matchKey };
    } else if (Object.prototype.hasOwnProperty.call(EXTERNAL_TERRITORIES, regionKey)) {
      baseData = { ...EXTERNAL_TERRITORIES[regionKey], id: regionKey, isExternalTerritory: true };
    } else {
      const extMatchKey = Object.keys(EXTERNAL_TERRITORIES).find(k => k.toUpperCase() === normalized || EXTERNAL_TERRITORIES[k]?.name?.toUpperCase() === normalized);
      if (extMatchKey) {
        baseData = { ...EXTERNAL_TERRITORIES[extMatchKey], id: extMatchKey, isExternalTerritory: true };
      }
    }
  }

  if (baseData) {
    const isExt = isExternalTerritory(baseData.id || regionKey);
    baseData.isExternalTerritory = isExt;
    if (isExt && baseData.tier) {
      const tierDefaults = getTerritoryTierValues(baseData.tier);
      if (tierDefaults) {
        return { ...tierDefaults, ...baseData };
      }
    }
    return baseData;
  }
  return undefined;
}

export function getActiveRegionsMap(settings?: GameSettingsState): Record<string, any> {
  if (settings?.externalTerritoriesEnabled) {
    return { ...REGIONS, ...EXTERNAL_TERRITORIES };
  }
  return REGIONS;
}

export function isExternalTerritoryUnlocked(regionCode: string, actor: any, settings?: GameSettingsState, standingVal: number = 0): boolean {
  if (!settings?.externalTerritoriesEnabled) return false;
  const territory = EXTERNAL_TERRITORIES[regionCode] || EXTERNAL_TERRITORIES[regionCode?.trim().toUpperCase()];
  if (!territory) return false;

  const { minLevel, minCash, minStanding, requiredEquipment } = territory.unlockConditions;
  if ((actor?.level || 1) < minLevel) return false;
  if ((actor?.money || 0) < minCash) return false;
  if (minStanding && settings.regionalStandingEnabled && standingVal < minStanding) return false;

  if (requiredEquipment && requiredEquipment.length > 0 && (settings?.territoryEquipmentGateEnabled || settings?.expeditionModeEnabled)) {
    const playerEquip = [...(actor?.equipment || []), ...(actor?.inventory || [])];
    const hasGear = requiredEquipment.some(item => 
      playerEquip.some((e: any) => typeof e === 'string' && e.toLowerCase().includes(item.toLowerCase()))
    );
    if (!hasGear) return false;
  }
  return true;
}

export function getExternalTerritoryLockStatus(code: string, actor: any, settings?: GameSettingsState, standingVal: number = 0) {
  const terr = EXTERNAL_TERRITORIES[code];
  if (!terr) return { isLocked: false, checks: [] };

  const checks = [
    {
      key: 'setting',
      label: 'External Territories Feature Enabled',
      passed: Boolean(settings?.externalTerritoriesEnabled)
    },
    {
      key: 'level',
      label: `Level ${terr.unlockConditions.minLevel} Required (Current: Lv ${actor?.level || 1})`,
      passed: (actor?.level || 1) >= terr.unlockConditions.minLevel
    },
    {
      key: 'cash',
      label: `Funds $${terr.unlockConditions.minCash.toLocaleString('en-AU')} Required (Current: $${(actor?.money || 0).toLocaleString('en-AU')})`,
      passed: (actor?.money || 0) >= terr.unlockConditions.minCash
    }
  ];

  if (terr.unlockConditions.minStanding && settings?.regionalStandingEnabled) {
    checks.push({
      key: 'standing',
      label: `Standing +${terr.unlockConditions.minStanding} Required (Current: ${standingVal > 0 ? `+${standingVal}` : standingVal})`,
      passed: standingVal >= terr.unlockConditions.minStanding
    });
  }

  if (terr.unlockConditions.requiredEquipment && terr.unlockConditions.requiredEquipment.length > 0 && (settings?.territoryEquipmentGateEnabled || settings?.expeditionModeEnabled)) {
    const playerEquip = [...(actor?.equipment || []), ...(actor?.inventory || [])];
    const hasGear = terr.unlockConditions.requiredEquipment.some(item => 
      playerEquip.some((e: any) => typeof e === 'string' && e.toLowerCase().includes(item.toLowerCase()))
    );
    checks.push({
      key: 'equipment',
      label: `Equipment Required: ${terr.unlockConditions.requiredEquipment.join(' / ')}`,
      passed: Boolean(hasGear)
    });
  }

  const isUnlockedByFn = isExternalTerritoryUnlocked(code, actor, settings, standingVal);
  const isLocked = checks.some(c => !c.passed) || !isUnlockedByFn;
  return { isLocked, checks };
}

export function isActorInTransit(actor: any): boolean {
  return Boolean(actor?.activeJourney && (actor.activeJourney.daysRemaining ?? 0) > 0);
}

export function applyTransitProgress(
  actor: any,
  addNotif?: (msg: string, type?: string, sys?: boolean) => void,
  settings?: GameSettingsState
): any {
  if (!actor?.activeJourney || (actor.activeJourney.daysRemaining ?? 0) <= 0) {
    return actor;
  }

  const currentJourney = actor.activeJourney;
  const newDaysRemaining = currentJourney.daysRemaining - 1;
  const expeditionRoll = drawGameplayRandom('Expedition');
  const hazardRisk = currentJourney.hazardRisk ?? getHazardRiskForTerritory(currentJourney.destinationRegion);

  // Daily supply burn during transit
  const baseDailyBurn = settings?.dailySupplyConsumptionRate ?? 10;
  let currentSupp = Math.max(0, (actor.currentSupplies ?? 100) - baseDailyBurn);
  let hazardTriggered = false;

  if (expeditionRoll < hazardRisk) {
    hazardTriggered = true;
    currentSupp = Math.max(0, currentSupp - 15);
  }

  const newCondition = calculateActorConditionState(currentSupp, actor.maxSupplies || 100);

  // Forced retreat check: trigger if supplies hit 0 or condition drops to critical
  if (currentSupp <= 0 || newCondition === 'critical') {
    const origin = currentJourney.originRegion || actor.committedOriginRegion || 'NSW';
    const destData = getRegionData(currentJourney.destinationRegion);
    const destName = destData?.name || currentJourney.destinationRegion;
    const originData = getRegionData(origin);
    const originName = originData?.name || origin;

    if (addNotif) {
      addNotif(`🚨 Forced retreat! ${actor.displayName || actor.name || 'Actor'} suffered critical hazard/supply exhaustion en route to ${destName} and retreated to ${originName}.`, actor.kind === 'human' ? 'travel' : 'ai', true);
    }

    return {
      ...actor,
      currentRegion: origin,
      activeJourney: null,
      committedStayTurnsLeft: 0,
      committedOriginRegion: null,
      currentSupplies: Math.max(currentSupp, 10),
      condition: 'strained' as ActorConditionState,
      lastRetreatReason: `Forced retreat: Supplies exhausted or critical hazard en route to ${destName}.`
    };
  }

  if (newDaysRemaining > 0) {
    const updatedDays = (hazardTriggered && expeditionRoll < hazardRisk * 0.5)
      ? newDaysRemaining + 1
      : newDaysRemaining;

    const updatedJourney = {
      ...currentJourney,
      daysRemaining: updatedDays,
      hazardRisk
    };

    if (addNotif) {
      const destData = getRegionData(currentJourney.destinationRegion);
      const destName = destData?.name || currentJourney.destinationRegion;
      if (hazardTriggered) {
        addNotif(`⚠️ ${actor.displayName || actor.name || 'Actor'} encountered rough conditions en route to ${destName} (${updatedDays} day(s) remaining). Supplies & condition impacted.`, actor.kind === 'human' ? 'travel' : 'ai', true);
      } else {
        addNotif(`${actor.displayName || actor.name || 'Actor'} is en route to ${destName} (${updatedDays} day(s) remaining).`, actor.kind === 'human' ? 'travel' : 'ai', true);
      }
    }
    return {
      ...actor,
      currentSupplies: currentSupp,
      condition: newCondition,
      activeJourney: updatedJourney
    };
  } else {
    const destRegion = currentJourney.destinationRegion;
    const destData = getRegionData(destRegion);
    const destName = destData?.name || destRegion;

    const visitedRegions = actor.visitedRegions || [];
    const newVisited = visitedRegions.includes(destRegion)
      ? visitedRegions
      : [...visitedRegions, destRegion];

    const regionResources = REGIONAL_RESOURCES[destRegion] || [];
    let updatedInventory = [...(actor.inventory || [])];
    let collectedMsg = '';
    if (regionResources.length > 0) {
      const collectedResource = drawGameplayRandomChoice('Mining', regionResources);
      const resourcesToCollect = [collectedResource];

      if (actor.character?.name === "Explorer" && drawGameplayRandom('Mining') < 0.50) {
        const bonusResource = drawGameplayRandomChoice('Mining', regionResources);
        resourcesToCollect.push(bonusResource);
      }

      if (actor.masteryUnlocks?.includes("Treasure Hunter") && drawGameplayRandom('Mining') < 0.25) {
        const rareRes = getRareResourceForRegion(destRegion) || drawGameplayRandomChoice('Mining', regionResources);
        if (rareRes) resourcesToCollect.push(rareRes);
      }

      const spaceLeft = MAX_INVENTORY - updatedInventory.length;
      if (spaceLeft > 0) {
        const actualCollected = resourcesToCollect.slice(0, spaceLeft);
        updatedInventory = [...updatedInventory, ...actualCollected];
        collectedMsg = ` and found ${actualCollected.join(', ')}`;
      }
    }

    let bonusMsg = '';
    let bonusMoney = 0;
    if (expeditionRoll > 0.70) {
      bonusMoney = 300;
      bonusMsg = ' (Expedition discovery bonus +$300!)';
    } else if (expeditionRoll < 0.15) {
      bonusMsg = ' (Weathered rough seas on the voyage.)';
    }

    const isCommittedMode = isExternalTerritory(destRegion) && settings?.territoryTravelMode === 'committed';
    const terrData = EXTERNAL_TERRITORIES[destRegion];
    const initialStayDuration = isCommittedMode ? (terrData?.multiTurnDuration || 1) : 0;

    if (addNotif) {
      if (isCommittedMode) {
        addNotif(`🛬 ${actor.displayName || actor.name || 'Actor'} arrived at ${destName}${collectedMsg}${bonusMsg}! Initiated committed stay of ${initialStayDuration} day(s).`, actor.kind === 'human' ? 'travel' : 'ai', true);
      } else {
        addNotif(`🛬 ${actor.displayName || actor.name || 'Actor'} arrived at ${destName}${collectedMsg}${bonusMsg}!`, actor.kind === 'human' ? 'travel' : 'ai', true);
      }
    }

    return {
      ...actor,
      currentSupplies: currentSupp,
      condition: newCondition,
      currentRegion: destRegion,
      visitedRegions: newVisited,
      inventory: updatedInventory,
      money: (actor.money || 0) + bonusMoney,
      activeJourney: null,
      ...(isCommittedMode ? { committedStayTurnsLeft: initialStayDuration } : {})
    };
  }
}

export function applyCommittedStayProgress(
  actor: any,
  settings?: GameSettingsState,
  addNotif?: (msg: string, type?: string, sys?: boolean) => void
): any {
  if (!actor || isActorInTransit(actor)) return actor;
  if (!isExternalTerritory(actor.currentRegion)) return actor;
  const turnsLeft = actor.committedStayTurnsLeft ?? 0;
  if (turnsLeft <= 0) return actor;

  const nextTurnsLeft = turnsLeft - 1;
  const currTerrData = getRegionData(actor.currentRegion);
  const currTerrName = currTerrData?.name || actor.currentRegion;

  if (nextTurnsLeft > 0) {
    if (addNotif) {
      addNotif(`${actor.displayName || actor.name || 'Actor'} committed stay in ${currTerrName}: ${nextTurnsLeft} day(s) remaining.`, actor.kind === 'human' ? 'travel' : 'ai', true);
    }
    return {
      ...actor,
      committedStayTurnsLeft: nextTurnsLeft
    };
  } else {
    const origin = actor.committedOriginRegion || 'NSW';
    const originData = getRegionData(origin);
    const originName = originData?.name || origin;

    if (settings?.multiTurnJourneyEnabled) {
      const returnDuration = EXTERNAL_TERRITORIES[actor.currentRegion]?.multiTurnDuration || 1;
      const hazardRisk = getHazardRiskForTerritory(actor.currentRegion);
      const terrData = EXTERNAL_TERRITORIES[actor.currentRegion];
      const returnTier = terrData?.tier || (returnDuration === 3 ? 3 : returnDuration === 2 ? 2 : 1);
      const returnJourney: ActiveJourney = {
        originRegion: actor.currentRegion,
        destinationRegion: origin,
        daysRemaining: returnDuration,
        travelType: 'expedition',
        hazardRisk,
        expeditionTier: returnTier as 1 | 2 | 3
      };
      if (addNotif) {
        addNotif(`Committed stay in ${currTerrName} completed! Starting return journey to ${originName} (${returnDuration} day(s)).`, actor.kind === 'human' ? 'travel' : 'ai', true);
      }
      return {
        ...actor,
        committedStayTurnsLeft: 0,
        committedOriginRegion: null,
        activeJourney: returnJourney
      };
    } else {
      if (addNotif) {
        addNotif(`Committed stay in ${currTerrName} completed! Returned to ${originName}.`, actor.kind === 'human' ? 'travel' : 'ai', true);
      }
      return {
        ...actor,
        currentRegion: origin,
        committedStayTurnsLeft: 0,
        committedOriginRegion: null
      };
    }
  }
}

// Regional resources with their types for AI decision making
export function getRareResourceForRegion(region: string): string | null {
  const resources = REGIONAL_RESOURCES[region] || [];
  if (resources.length === 0) return null;
  const rare = resources.find(r => RESOURCE_CATEGORIES[r] === 'luxury' || RESOURCE_CATEGORIES[r] === 'energy');
  return rare || resources[0];
}

// Resource Market pricing (V5.0)
export const getResourceMarketPrice = (resource: string) => {
  const category = RESOURCE_CATEGORIES[resource] || 'industrial';
  return RESOURCE_MARKET_PRICES_BY_CATEGORY[category] || 120;
};

export function computeDailyMarketUpdate(
  newDay: number,
  currentPrices: Record<string, number>,
  currentTrend: string,
  /** World Reaction: bounded demand/supply pressure (fraction of base price, ±6%). No extra RNG draws. */
  pressure?: Record<string, number> | null
): { nextTrend: string; nextPrices: Record<string, number> } {
  // 1. Market Trend Cycling: Re-roll every 3 days using seeded drawGameplayRandom('Markets')
  let nextTrend = currentTrend;
  if (!currentTrend || (newDay - 1) % 3 === 0) {
    const rand = drawGameplayRandom('Markets');
    if (rand < 0.40) {
      nextTrend = 'stable';
    } else if (rand < 0.65) {
      nextTrend = 'rising';
    } else if (rand < 0.90) {
      nextTrend = 'falling';
    } else {
      nextTrend = 'volatile';
    }
  }

  // 2. Daily Resource Market Price Updates
  const nextPrices: Record<string, number> = {};
  const resources = BASE_MARKET_RESOURCES;

  for (const resource of resources) {
    const basePrice = getResourceMarketPrice(resource);
    const currPrice = currentPrices[resource] ?? basePrice;

    // 12% pull per day toward base price
    const meanReversion = 0.12 * (basePrice - currPrice);

    // Single RNG draw per resource per day
    const rawRand = drawGameplayRandom('Markets');
    const centeredRand = rawRand * 2 - 1; // Range [-1, 1]
    const baseVariance = 0.15 * basePrice;

    let delta = 0;
    switch (nextTrend) {
      case 'rising':
        delta = (centeredRand + 0.5) * baseVariance;
        break;
      case 'falling':
        delta = (centeredRand - 0.5) * baseVariance;
        break;
      case 'volatile':
        delta = centeredRand * (baseVariance * 1.5);
        break;
      case 'stable':
      default:
        delta = centeredRand * (baseVariance * 0.5);
        break;
    }

    const worldPressure = Math.max(-0.06, Math.min(0.06, Number(pressure?.[resource]) || 0));
    const unclampedPrice = currPrice + meanReversion + delta + worldPressure * basePrice;
    const minPrice = Math.round(0.4 * basePrice);
    const maxPrice = Math.round(2.0 * basePrice);
    const finalPrice = Math.max(minPrice, Math.min(maxPrice, Math.round(unclampedPrice)));

    nextPrices[resource] = finalPrice;
  }

  return { nextTrend, nextPrices };
}

export type EmergencyReasonTag = 'financial_crisis' | 'region_control_loss' | 'endgame_threat';

export interface EmergencyActionDefinition {
  id: string;
  name: string;
  description: string;
  activationConditions: EmergencyReasonTag[];
  cost: number;
  cooldownMultiplier: number;
  minimumDecisionScore: number;
  explanation: string;
}

export const getDebuffDisplayName = (type: string) => {
  const action = SABOTAGE_ACTIONS.find(candidate => candidate.id === type);
  if (action) return action.name;
  return type.replace(/_/g, ' ');
};

export const getEquipmentEffects = (equipment: string[] = []) => {
  const effects = {
    travelDiscount: 0,
    xpBonus: 0,
    challengeBonus: {} as Record<string, number>
  };

  equipment.forEach(itemId => {
    const item = SHOP_ITEMS.find(candidate => candidate.id === itemId || candidate.name === itemId || candidate.id.toLowerCase() === itemId.toLowerCase());
    if (!item) return;
    if (item.effects?.travelDiscount) {
      effects.travelDiscount += item.effects.travelDiscount;
    }
    if (item.effects?.xpBonus) {
      effects.xpBonus += item.effects.xpBonus;
    }
    if (item.effects?.challengeBonus) {
      Object.entries(item.effects.challengeBonus).forEach(([type, bonus]) => {
        effects.challengeBonus[type] = (effects.challengeBonus[type] || 0) + bonus;
      });
    }
  });

  effects.travelDiscount = Math.min(0.5, effects.travelDiscount);
  effects.xpBonus = Math.min(0.5, effects.xpBonus);
  Object.keys(effects.challengeBonus).forEach(type => {
    effects.challengeBonus[type] = Math.min(0.5, effects.challengeBonus[type]);
  });
  return effects;
};

export const hasActiveDebuff = (debuffs: Array<{ type: string; remainingDays: number }> | undefined, type: string) => {
  if (!Array.isArray(debuffs)) return false;
  return debuffs.some(debuff => debuff.type === type && debuff.remainingDays > 0);
};

export const isTravelBlocked = (debuffs: Array<{ type: string; remainingDays: number }> | undefined) => {
  return hasActiveDebuff(debuffs, 'customs_hold') || hasActiveDebuff(debuffs, 'border_lockdown');
};

export const getSabotageSellMultiplier = (debuffs: Array<{ type: string; remainingDays: number }> | undefined) => {
  if (hasActiveDebuff(debuffs, 'market_panic')) return SABOTAGE_MARKET_PANIC_MULTIPLIER;
  if (hasActiveDebuff(debuffs, 'rumors')) return SABOTAGE_RUMORS_MULTIPLIER;
  return 1;
};

export const getSabotageChallengePenalty = (debuffs: Array<{ type: string; remainingDays: number }> | undefined) => {
  return hasActiveDebuff(debuffs, 'challenge_jitters') ? SABOTAGE_CHALLENGE_PENALTY : 0;
};

export const isEquipmentJammed = (debuffs: Array<{ type: string; remainingDays: number }> | undefined) => {
  return hasActiveDebuff(debuffs, 'gear_jam');
};

// V6.7 Phase 3c: all sabotage-applied debuff types, used by the Team Initiative "sabotage
// protection" spend effect to strip only sabotage-caused debuffs (never anything else).
export const tickDebuffs = (debuffs: Debuff[] = []) => {
  return debuffs
    .map(debuff => ({ ...debuff, remainingDays: debuff.remainingDays - 1 }))
    .filter(debuff => debuff.remainingDays > 0);
};

export const upsertDebuff = (debuffs: Debuff[] = [], type: string, duration: number) => {
  const normalized = debuffs.filter(debuff => debuff.remainingDays > 0);
  const existing = normalized.find(debuff => debuff.type === type);
  if (existing) {
    return normalized.map(debuff =>
      debuff.type === type ? { ...debuff, remainingDays: Math.max(debuff.remainingDays, duration) } : debuff
    );
  }
  return [...normalized, { type, remainingDays: duration }];
};

// =========================================
// ADVANCED LOAN SYSTEM HELPER FUNCTIONS
// =========================================

export const calculateInventoryMarketValue = (
  inventory: string[] | null | undefined,
  resourcePrices?: Record<string, number> | null
) => {
  return (inventory || []).reduce((total, resource) => {
    const livePrice = resourcePrices?.[resource];
    const marketPrice = typeof livePrice === 'number' && isFinite(livePrice)
      ? livePrice
      : v99ResourceBasePrice(resource); // V9.9 (SECTION 20AU): a crafted good counts at its own value, not as a $120 "unknown item"
    return total + marketPrice;
  }, 0);
};

export function generateDynamicEvent(gameState: any, turnCounter: number, activeRegions: string[], worldContext?: { instability: number; shortage: number } | null): any {
  const turn = typeof turnCounter === 'number' && Number.isFinite(turnCounter) ? Math.max(1, turnCounter) : 1;
  const regions = Array.isArray(activeRegions) && activeRegions.length > 0
    ? activeRegions
    : Object.keys(REGIONS || { QLD: 1, NSW: 1, VIC: 1, WA: 1, SA: 1, NT: 1, TAS: 1, ACT: 1 });
  
  const regionIndex = Math.abs(turn * 7 + (gameState?.day || turn)) % regions.length;
  const rawRegion = regions[regionIndex] || "QLD";
  const targetRegion = getRegionData(rawRegion)?.id || (typeof rawRegion === 'string' ? rawRegion.trim().toUpperCase() : "QLD");

  const eventTypes = [
    {
      name: "Regional Boom",
      description: `Economic growth in ${targetRegion} increases investment yields and activity.`,
      effect: { travelCost: 0.9, challengeBonus: { social: 0.1, educational: 0.1 }, resourcePriceMultiplier: 1.2, investmentYieldMultiplier: 1.25 }
    },
    {
      name: "Severe Weather Warning",
      description: `Adverse conditions in ${targetRegion} increase travel costs.`,
      effect: { travelCost: 1.25, challengeBonus: { physical: -0.1 }, resourcePriceMultiplier: 1.1, investmentYieldMultiplier: 0.85 }
    },
    {
      name: "Cultural Festival",
      description: `Cultural festival in ${targetRegion} attracts tourists and boosts social challenges.`,
      effect: { travelCost: 1.0, challengeBonus: { social: 0.15, educational: 0.1 }, resourcePriceMultiplier: 1.15, investmentYieldMultiplier: 1.1 }
    },
    {
      name: "Resource Shortage",
      description: `Resource supply constraints in ${targetRegion} drive up commodity prices.`,
      effect: { travelCost: 1.1, challengeBonus: { wildlife: 0.05 }, resourcePriceMultiplier: 1.3, investmentYieldMultiplier: 1.15 }
    }
  ];

  // World Reaction context: strong shortage / instability makes the matching (existing) event class more
  // appropriate. Still fully deterministic — no new randomness.
  const contextIndex = worldContext && worldContext.shortage >= 0.6 ? 3 : worldContext && worldContext.instability >= 0.6 ? 1 : null;
  const typeIndex = contextIndex !== null && turn % 2 === 0 ? contextIndex : Math.abs(turn * 13) % eventTypes.length;
  const chosenType = eventTypes[typeIndex];
  const duration = 2 + (turn % 3);

  return {
    id: `dyn_event_${turn}_${targetRegion}_${typeIndex}`,
    name: chosenType.name,
    region: targetRegion,
    duration,
    remainingDays: duration,
    effect: chosenType.effect,
    description: chosenType.description
  };
}

export const computeEconomicPhase = (
  actor: { inEconomicRecovery?: boolean },
  spendableCash: number,
  settings: GameSettingsState,
  endgameActive: boolean
): EconomicPhase => {
  if (actor.inEconomicRecovery) return 'survival';
  if (endgameActive) return 'endgame';
  if (spendableCash >= settings.economyRecoveryTarget) return 'compounding';
  return 'accumulation';
};

export const computeDynamicReserve = (
  phase: EconomicPhase,
  spendableCash: number,
  settings: GameSettingsState
): number => {
  const strengthMultiplier = ECONOMY_RESERVE_STRENGTH_MULTIPLIER[settings.economyReserveStrength] || 1.0;
  switch (phase) {
    case 'compounding':
      return Math.round(Math.max(settings.economyCashFloor * strengthMultiplier, spendableCash * 0.25 * strengthMultiplier));
    case 'endgame':
      return Math.round(settings.economyCashFloor * strengthMultiplier * 0.5);
    case 'survival':
    case 'accumulation':
    default:
      return Math.round(settings.economyCashFloor * strengthMultiplier);
  }
};

// Team Treasury Phase T1: recomputed once per day in advanceDay's existing per-team rebuild
// block, mirroring the Governor's/Vault's own daily-recompute precedent. Fixed by default
// (settings.teamTreasuryReserve verbatim); the optional dynamic mode scales that base by four
// separately-named, inspectable factors (never an opaque single formula) — teammate count, day
// progress, recovery-actor count, and endgame state.
export type EconomySpendCategory = 'equipment' | 'investment' | 'sabotage' | 'region_deposit' | 'travel' | 'override' | 'support';
// Team Treasury Phase T3: a pure detection/explanation classification of this turn's Governor
// activity — never a new spending mechanism, and never applied when zero Governor rejections
// occurred this turn (deliberate strategic waiting is always 'operational', regardless of what
// the AI chose to do).
export type GovernorRestrictionLevel = 'operational' | 'restricted_but_operational' | 'severely_restricted' | 'governor_deadlock';

// One shared spending-approval gate, consulted as an ADDITIONAL check alongside (never replacing)
// each category's existing affordability/ROI math. Returns approved:true (a no-op) whenever the
// Governor is off, so every call site is byte-identical to today when the toggle is off.
export const isRecoverySafeCandidate = (
  candidate: ScoredTeamAiDecision,
  actor: ActorState,
  settings: GameSettingsState
): boolean => {
  switch (candidate.type) {
    case 'sell':
      return true;
    case 'craft': {
      const recipe = CRAFTING_RECIPES.find(item => item.id === candidate.data?.recipeId);
      if (!recipe) return false;
      const ingredientCost = Object.entries(recipe.inputs).reduce(
        (sum, [resource, count]) => sum + getResourceMarketPrice(resource) * Number(count), 0
      );
      const sellValue = recipe.baseValue || getResourceMarketPrice(recipe.output);
      return sellValue > ingredientCost;
    }
    case 'challenge': {
      const chance = typeof candidate.data?.successChance === 'number' ? candidate.data.successChance : 0;
      return chance >= settings.guaranteedRecoveryMinimumChallengeProbability;
    }
    case 'travel':
      return Boolean(candidate.plan?.expectedValue && candidate.plan.expectedValue > 0);
    case 'buy_market':
      return Boolean(candidate.plan?.expectedValue && candidate.plan.expectedValue > 0);
    case 'region_deposit':
      return WIN_METRIC_PROFILES[settings.winCondition]?.goalKind === 'regions';
    default:
      return false;
  }
};

export const detectAdaptiveAiPhase = (
  playerNetWorth: number,
  aiNetWorth: number,
  playerLevel: number,
  aiLevel: number,
  playerChallenges: number,
  aiChallenges: number,
  settings: GameSettingsState
): 'normal' | 'phase1_aggressive' | 'phase2_desperate' | 'phase3_allIn' => {
  if (!settings.adaptiveAiEnabled) return 'normal';

  // Avoid division by zero
  if (playerNetWorth === 0) playerNetWorth = 1;

  const netWorthRatio = aiNetWorth / playerNetWorth;
  const levelDiff = playerLevel - aiLevel;
  const challengeDiff = playerChallenges - aiChallenges;

  // Check Phase 3 (All-In) - most desperate
  const phase3Thresholds = ADAPTIVE_AI_THRESHOLDS.phase3_allIn;
  if (
    netWorthRatio < phase3Thresholds.netWorthRatio ||
    levelDiff >= phase3Thresholds.levelDifference ||
    challengeDiff >= phase3Thresholds.challengeDifference
  ) {
    return 'phase3_allIn';
  }

  // Check Phase 2 (Desperate)
  const phase2Thresholds = ADAPTIVE_AI_THRESHOLDS.phase2_desperate;
  if (
    netWorthRatio < phase2Thresholds.netWorthRatio ||
    levelDiff >= phase2Thresholds.levelDifference ||
    challengeDiff >= phase2Thresholds.challengeDifference
  ) {
    return 'phase2_desperate';
  }

  // Check Phase 1 (Aggressive)
  const phase1Thresholds = ADAPTIVE_AI_THRESHOLDS.phase1_aggressive;
  if (
    netWorthRatio < phase1Thresholds.netWorthRatio ||
    levelDiff >= phase1Thresholds.levelDifference ||
    challengeDiff >= phase1Thresholds.challengeDifference
  ) {
    return 'phase1_aggressive';
  }

  return 'normal';
};

export const getAdaptiveAiPhaseEmoji = (phase: string): string => {
  switch (phase) {
    case 'phase1_aggressive': return '😤';
    case 'phase2_desperate': return '😰';
    case 'phase3_allIn': return '🔥';
    default: return '🤖';
  }
};

export const getAdaptiveAiPhaseName = (phase: string): string => {
  switch (phase) {
    case 'phase1_aggressive': return 'Aggressive';
    case 'phase2_desperate': return 'Desperate';
    case 'phase3_allIn': return 'All-In';
    default: return 'Normal';
  }
};

export function compareSemVer(v1: string | undefined | null, v2: string | undefined | null): number {
  const clean = (v: string | undefined | null) => (v || '0').replace(/^v/i, '').trim();
  const parts1 = clean(v1).split('.').map(n => parseInt(n, 10) || 0);
  const parts2 = clean(v2).split('.').map(n => parseInt(n, 10) || 0);
  const maxLen = Math.max(parts1.length, parts2.length, 3);
  for (let i = 0; i < maxLen; i++) {
    const num1 = parts1[i] || 0;
    const num2 = parts2[i] || 0;
    if (num1 < num2) return -1;
    if (num1 > num2) return 1;
  }
  return 0;
}
export const normalizeAiSeed = (seed: number) => {
  const numericSeed = Number.isFinite(seed) ? Math.floor(seed) : 1;
  const normalized = numericSeed % (AI_RNG_MODULUS - 1);
  return normalized > 0 ? normalized : 1;
};

// =========================================
// ADVANCED LOAN SYSTEM CONSTANTS
// =========================================

// Four-tiered loan structure
export interface AdvancedLoan {
  id: string;
  tierId: string;
  amount: number;
  baseInterestRate: number;
  actualInterestRate: number;
  accrued: number;
  term: number;
  daysRemaining: number;
  issuedDay: number;
  isEvent: boolean;
  eventId?: string;
}

// Loan history tracking
export interface LoanHistory {
  totalTaken: number;
  totalRepaid: number;
  defaultCount: number;
  earlyRepaymentCount: number;
}

// Player behavior pattern tracking
export interface PlayerPattern {
  favoriteResources: Record<string, number>; // resource -> sell count
  preferredChallengeTypes: Record<string, number>; // type -> completion count
  recentTravel: string[]; // last 10 regions visited
  craftingFrequency: number;
  averageChallengeWager: number;
  riskProfile: 'conservative' | 'moderate' | 'aggressive';
}

// Region control system (V5.0)
export interface RegionDeposits {
  [regionId: string]: {
    [playerId: string]: number;
  };
}

export interface RegionControlStats {
  totalControlled: Record<string, number>;
  totalInvested: Record<string, number>;
  controlHistory: Array<{
    turn: number;
    region: string;
    fromPlayer: string;
    toPlayer: string;
    method: 'deposit' | 'steal' | 'proposal';
  }>;
}

export type ProposalStatus = 'pending' | 'accepted' | 'declined' | 'completed' | 'cancelled';
export type ProposalTermType = 'cash' | 'resources' | 'quest' | 'hybrid' | 'custom';

export interface Proposal {
  id: string;
  from: string;
  to: string;
  fromActorId?: string;
  toActorId?: string;
  fromTeamId?: string;
  toTeamId?: string;
  region: string;
  status: ProposalStatus;
  termType: ProposalTermType;
  termDetails: {
    cashAmount?: number;
    resources?: Record<string, number>;
    challengeNames?: string[];
    customText?: string;
  };
  createdTurn: number;
  timestamp: number;
  acceptedAt?: number;
  completedAt?: number;
  cancelledAt?: number;
  aiReasoning?: string;
  counterProposalOf?: string;
}

export interface NegotiationCenterState {
  isOpen: boolean;
  activeTab: 'active' | 'pending' | 'create' | 'history' | 'settings' | 'logs';
  pendingProposalsCount: number;
  draftProposal?: Partial<Proposal>;
  filters: {
    historyPlayer?: string;
    historyRegion?: string;
    historyOutcome?: 'completed' | 'cancelled';
  };
  sortOptions: {
    activeSort: 'region' | 'player' | 'progress' | 'time';
    historySortBy: 'date' | 'duration' | 'region' | 'player';
    sortDirection: 'asc' | 'desc';
  };
}

export interface NegotiationLogEntry {
  id: string;
  turn: number;
  timestamp: number;
  eventType: 'proposal_sent' | 'proposal_received' | 'proposal_accepted' | 'proposal_declined' | 'proposal_completed' | 'proposal_cancelled' | 'counter_proposal' | 'task_attempt' | 'task_pending';
  proposalId: string;
  from: string;
  to: string;
  region: string;
  details: string;
  reasoning?: string;
}

export interface NegotiationStats {
  totalSent: number;
  totalReceived: number;
  accepted: number;
  declined: number;
  completed: number;
  cancelled: number;
  totalCashSpent: number;
  totalResourcesSpent: Record<string, number>;
  byOpponent: Record<string, {
    exchanged: number;
    accepted: number;
    completed: number;
    favouriteTermType: ProposalTermType | null;
  }>;
}

export interface ChallengeCompletionLogEntry {
  id: string;
  playerId: string;
  challengeName: string;
  region?: string;
  turn: number;
  timestamp: number;
}

export type GameModeSelection = 'single' | 'ai' | 'grand_tour' | 'team_human_ai_vs_ai_ai' | 'team_ai_vs_ai' | 'scenario';

// PHASE 1: SCENARIO ENGINE EXPANSION & CUSTOM BUILDER TYPE DEFINITIONS

export type ScenarioDifficulty = 'Easy' | 'Medium' | 'Hard' | 'Expert';

export type ScenarioObjectiveTargetType =
  | 'money'
  | 'regions'
  | 'netWorth'
  | 'challenges'
  | 'regionalStanding'
  | 'daysPassed'
  | 'money_accumulated'
  | 'regions_controlled'
  | 'turns_survived'
  | 'standing_reached'
  | 'ai_eliminated'
  | 'challenges_completed'
  // Phase 1 Extensions:
  | 'public_stability'
  | 'crisis_resolved'
  | 'territory_controlled'
  | 'debt_cleared'
  | 'investments_count'
  | 'standing_threshold'
  | 'specific_region_controlled'
  | 'zero_sabotage_taken'
  | 'governance_proposals_passed'
  | 'multi_actor_standing_avg';

export interface ScenarioReward {
  id: string;
  label: string;
  description: string;
  moneyBonus?: number;
  standingBonus?: Record<string, number>;
  itemBonus?: Array<{ itemId: string; quantity: number }>;
  unlockableBadgeId?: string;
}

export interface ScenarioObjective {
  id: string;
  label: string;
  description: string;
  targetType: ScenarioObjectiveTargetType;
  targetValue: number;
  isPrimary?: boolean;
  targetRegionId?: string;
  targetActorId?: string;
  timeLimitDays?: number;
  reward?: ScenarioReward;
}

export type ScenarioModifierDomain =
  | 'economic'
  | 'ai_behavior'
  | 'stability'
  | 'crisis'
  | 'regional_standing'
  | 'resource_prices'
  | 'turn_limits';

export interface ScenarioModifier {
  id: string;
  name: string;
  description: string;
  domain: ScenarioModifierDomain;
  targetKey: string;
  value: number | string | boolean;
  isGlobal: boolean;
  affectedActorIds?: string[];
}

export interface ScenarioDefinition {
  id: string;
  title: string;
  description: string;
  category: 'beginner' | 'challenge' | 'historical' | 'expert' | 'experimental' | 'custom';
  difficulty: ScenarioDifficulty;
  forcedSeed?: number;
  startingMoney: number;
  startingRegions: string[];
  startingItems?: Array<{ itemId: string; quantity: number }>;
  startingLoans?: Array<{ id: string; amount: number; interestRate: number; termDays: number }>;
  startingStanding?: Record<string, number>;
  forcedSettings: Partial<GameSettingsState> & Record<string, any>;
  objectives: ScenarioObjective[];
  modifiers: ScenarioModifier[];
  narrativeIntro?: string;
  narrativeOutro?: string;
  badgeId?: string;
  unlockedByDefault?: boolean;
  youWillLearn?: string[];
  /** V9.3: scenario complexity (not AI difficulty). */
  complexity?: ContentComplexity;
}

export interface PresetScenario extends ScenarioDefinition {
  badgeId: string;
  unlockedByDefault: boolean;
  author: 'System';
}

export interface CustomScenarioConfig {
  id: string;
  title: string;
  description: string;
  author: string;
  createdAt: string;
  updatedAt: string;
  version: number;
  difficulty: ScenarioDifficulty;
  forcedSeed?: number;
  startingMoney: number;
  startingRegions: string[];
  startingItems?: Array<{ itemId: string; quantity: number }>;
  startingLoans?: Array<{ id: string; amount: number; interestRate: number; termDays: number }>;
  startingStanding?: Record<string, number>;
  customSettings: Partial<GameSettingsState> & Record<string, any>;
  forcedSettings?: Partial<GameSettingsState> & Record<string, any>;
  objectives: ScenarioObjective[];
  modifiers: ScenarioModifier[];
  winCondition: WinMetric;
  maxDays: number;
  isCustom: true;
}

export interface ScenarioObjectiveProgress {
  objectiveId: string;
  label: string;
  description: string;
  targetType: ScenarioObjectiveTargetType;
  currentValue: number;
  targetValue: number;
  completed: boolean;
  isPrimary: boolean;
  timeRemainingDays?: number;
}

export interface ScenarioOutcome {
  isGameOver: boolean;
  isVictory: boolean;
  isDefeat: boolean;
  reason: string;
  objectivesProgress: Record<string, ScenarioObjectiveProgress>;
  allPrimaryCompleted: boolean;
  allOptionalCompleted: boolean;
  completedOnDay: number;
  rewardsEarned?: ScenarioReward[];
}

export interface ScenarioValidationError {
  field: string;
  message: string;
  severity: 'error';
}

export interface ScenarioValidationWarning {
  field: string;
  message: string;
  severity: 'warning';
}

export interface ScenarioValidationResult {
  isValid: boolean;
  errors: ScenarioValidationError[];
  warnings: ScenarioValidationWarning[];
}

export type BuilderStep =
  | 'basic_info'
  | 'starting_conditions'
  | 'settings_modifiers'
  | 'objectives'
  | 'validation';

export interface CustomScenarioBuilderState {
  draftConfig: Partial<CustomScenarioConfig>;
  currentStep: BuilderStep;
  validationErrors: ScenarioValidationError[];
  validationWarnings: ScenarioValidationWarning[];
  savedScenarios: CustomScenarioConfig[];
  activeDraftId: string | null;
  isDirty: boolean;
}

// Backward compatibility alias
export type GameScenario = ScenarioDefinition;

// PHASE 2: CAMPAIGN PROGRESSION & NARRATIVE ENGINE TYPE DEFINITIONS

export interface CampaignReward {
  id: string;
  type: 'money' | 'item' | 'standing' | 'variable' | 'unlock_chapter';
  label: string;
  description: string;
  value: number | string | Record<string, number>;
}

export interface ChapterObjective {
  id: string;
  description: string;
  targetType: ScenarioObjectiveTargetType;
  targetValue: number;
  isMandatory: boolean;
  progress: number;
  completed: boolean;
}

export interface StoryChoiceConsequences {
  moneyDelta?: number;
  standingDelta?: Record<string, number>;
  stabilityDelta?: number;
  setVariables?: Record<string, number | boolean | string>;
  unlocksNextChapterId?: string;
  triggerCrisisId?: string;
  narrativeFeedback?: string;
}

export interface StoryChoiceRequirement {
  minMoney?: number;
  minStanding?: Record<string, number>;
  minStability?: number;
  requiredVariable?: string;
  requiredVariableValue?: number | boolean | string;
}

export interface StoryChoice {
  id: string;
  label: string;
  description: string;
  consequences: StoryChoiceConsequences;
  requirement?: StoryChoiceRequirement;
}

export interface StoryDecisionTrigger {
  day?: number;
  turnNumber?: number;
  variableKey?: string;
  variableValue?: number | boolean | string;
  requiredRegion?: string;
  minStability?: number;
  onChapterStart?: boolean;
  onChapterEnd?: boolean;
}

export interface StoryDecision {
  id: string;
  chapterId: string;
  title: string;
  prompt: string;
  speaker?: string;
  speakerAvatar?: string;
  trigger?: StoryDecisionTrigger;
  choices: StoryChoice[];
  resolved: boolean;
  selectedChoiceId?: string;
  resolvedOnDay?: number;
}

export interface CampaignChapter {
  id: string;
  chapterNumber: number;
  title: string;
  subtitle: string;
  description: string;
  narrativeIntro: string;
  narrativeOutro: string;
  briefingText?: string;
  maxDays?: number;
  scenarioConfig: ScenarioDefinition;
  chapterObjectives: ChapterObjective[];
  objectives?: ChapterObjective[];
  storyDecisions: StoryDecision[];
  unlockRequirements: {
    previousChapterId?: string;
    minCampaignScore?: number;
    requiredVariables?: Record<string, number | boolean | string>;
  };
  rewardsOnCompletion: CampaignReward[];
}

export interface ChapterOutcomeRecord {
  chapterId: string;
  completedOnDay: number;
  victory: boolean;
  score: number;
  turnsTaken: number;
  decisionsMade: Record<string, string>;
  objectivesCompleted: string[];
}

/** The V7 "Federation in Crisis" narrative campaign (saved under `campaignState`). V9.8: renamed from CampaignState so
 *  the Long Rivalry campaign (SECTION 20AP, saved under `campaign`) can use that name — type-only. */
export interface NarrativeCampaignState {
  campaignId: string;
  currentChapterId: string;
  chapterIndex: number;
  completedChapterIds: string[];
  chapterOutcomes: Record<string, ChapterOutcomeRecord>;
  accumulatedRewards: CampaignReward[];
  storyDecisionHistory: Record<string, string>;
  campaignVariables: Record<string, number | boolean | string>;
  isCampaignCompleted: boolean;
  totalCampaignScore: number;
  startedAt: string;
  lastSavedAt: string;
}

export interface DialogueMessage {
  id: string;
  title: string;
  body: string;
  speaker?: string;
  speakerAvatar?: string;
  associatedDecisionId?: string;
  isBlocking?: boolean;
}

export interface NarrativePopupState {
  isOpen: boolean;
  currentDecision: StoryDecision | null;
  currentChapterIntro: CampaignChapter | null;
  currentChapterOutro: CampaignChapter | null;
  dialogueQueue: DialogueMessage[];
  isBlocking: boolean;
}

// PHASE 3: DYNAMIC NATIONAL EVENTS & CRISIS CHAINS TYPE DEFINITIONS

export type CrisisCategory =
  | 'environmental'
  | 'economic'
  | 'infrastructure'
  | 'political'
  | 'technological';

export type CrisisSeverity = 'minor' | 'moderate' | 'major' | 'catastrophic';

export type CrisisStatus = 'inactive' | 'triggered' | 'active' | 'resolved' | 'failed';

export interface NationalEventEffect {
  id: string;
  description: string;
  targetDomain: 'economy' | 'stability' | 'travel' | 'sabotage' | 'trade' | 'governance';
  modifierKey: string;
  value: number;
  affectedRegions?: string[];
  affectedActorIds?: string[];
}

export interface CrisisChoiceConsequences {
  stabilityGain?: number;
  stabilityLoss?: number;
  standingDelta?: Record<string, number>;
  resolvedStage?: boolean;
  escalateCrisis?: boolean;
  triggerEventId?: string;
}

export interface CrisisChoice {
  id: string;
  label: string;
  description: string;
  costMoney: number;
  costActions: number;
  stabilityDelta: number;
  standingDelta?: Record<string, number>;
  successProbability: number;
  successConsequences: CrisisChoiceConsequences;
  failureConsequences: CrisisChoiceConsequences;
}

export interface CrisisStageResolutionCriteria {
  minStability?: number;
  minCashSpent?: number;
  requiredActionType?: GameActionType;
  requiredVoteConsensus?: boolean;
}

export interface CrisisStage {
  id: string;
  stageNumber: number;
  title: string;
  description: string;
  stageEffects: NationalEventEffect[];
  durationTurns: number;
  remainingTurns: number;
  choices: CrisisChoice[];
  nextStageOnSuccess?: string;
  nextStageOnFailure?: string;
  resolutionCriteria?: CrisisStageResolutionCriteria;
}

export interface CrisisTriggerCondition {
  minDay?: number;
  maxStability?: number;
  minInflationRate?: number;
  requiredRegionOwner?: { regionId: string; ownerId: string };
  prerequisiteCrisisId?: string;
  randomChancePerTurn?: number;
}

export interface CrisisChain {
  id: string;
  title: string;
  description: string;
  category: CrisisCategory;
  stages: CrisisStage[];
  currentStageIndex: number;
  activeStageId: string | null;
  status: CrisisStatus;
  triggerConditions: CrisisTriggerCondition[];
  cooldownTurns: number;
  lastTriggeredTurn?: number;
  affectedRegions: string[];
}

export interface NationalEvent {
  id: string;
  title: string;
  description: string;
  severity: CrisisSeverity;
  affectedRegions: string[];
  durationTurns: number;
  remainingTurns: number;
  effects: NationalEventEffect[];
  isCrisisRelated: boolean;
  associatedCrisisId?: string;
}

export interface StabilityModifier {
  id: string;
  source: string;
  description: string;
  deltaPerTurn: number;
  remainingTurns: number;
  isGlobal: boolean;
  targetRegionId?: string;
}

export interface PublicStabilityState {
  nationalStability: number;
  regionalStability: Record<string, number>;
  stabilityTrend: 'rising' | 'stable' | 'falling' | 'critical';
  unrestLevel: 'none' | 'low' | 'moderate' | 'high' | 'widespread_rebellion';
  modifiers: StabilityModifier[];
  lastUpdatedTurn: number;
}

// DEFAULT STATE CREATORS FOR PHASES 1-3

export function createDefaultCustomScenarioBuilderState(): CustomScenarioBuilderState {
  return {
    draftConfig: {
      id: '',
      title: 'New Custom Scenario',
      description: '',
      author: 'Player',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1,
      difficulty: 'Medium',
      startingMoney: 5000,
      startingRegions: ['NSW'],
      startingItems: [],
      startingLoans: [],
      startingStanding: {},
      customSettings: {},
      objectives: [],
      modifiers: [],
      winCondition: 'money',
      maxDays: 30,
      isCustom: true
    },
    currentStep: 'basic_info',
    validationErrors: [],
    validationWarnings: [],
    savedScenarios: [],
    activeDraftId: null,
    isDirty: false
  };
}

export function createDefaultCampaignState(): NarrativeCampaignState {
  return {
    campaignId: 'federation_in_crisis',
    currentChapterId: 'ch_1_outback_awakening',
    chapterIndex: 0,
    completedChapterIds: [],
    chapterOutcomes: {},
    accumulatedRewards: [],
    storyDecisionHistory: {},
    campaignVariables: {},
    isCampaignCompleted: false,
    totalCampaignScore: 0,
    startedAt: new Date().toISOString(),
    lastSavedAt: new Date().toISOString()
  };
}

export function createDefaultNarrativePopupState(): NarrativePopupState {
  return {
    isOpen: false,
    currentDecision: null,
    currentChapterIntro: null,
    currentChapterOutro: null,
    dialogueQueue: [],
    isBlocking: false
  };
}

export function createDefaultPublicStabilityState(): PublicStabilityState {
  return {
    nationalStability: 80,
    regionalStability: {
      NSW: 80, QLD: 80, VIC: 80, SA: 80, WA: 80, TAS: 80, NT: 80, ACT: 80
    },
    stabilityTrend: 'stable',
    unrestLevel: 'none',
    modifiers: [],
    lastUpdatedTurn: 0
  };
}

// PRESETS CATALOG: 8 SCENARIO PRESETS, 5 CAMPAIGN CHAPTERS, 4 CRISIS CHAINS

export function convertCustomScenarioToGameScenario(custom: CustomScenarioConfig): ScenarioDefinition {
  const forcedSettings = {
    ...(custom.customSettings || {}),
    ...(custom.forcedSettings || {})
  };
  return {
    id: custom.id,
    title: custom.title || 'Custom Scenario',
    description: custom.description || 'User-created custom scenario.',
    category: 'custom',
    difficulty: custom.difficulty || 'Medium',
    forcedSeed: custom.forcedSeed,
    startingMoney: custom.startingMoney ?? 10000,
    startingRegions: custom.startingRegions || ['new_south_wales'],
    startingItems: custom.startingItems || [],
    startingLoans: custom.startingLoans || [],
    startingStanding: custom.startingStanding || {},
    forcedSettings: forcedSettings,
    objectives: custom.objectives || [],
    modifiers: custom.modifiers || [],
    narrativeIntro: (custom as FlexibleScenarioConfig).narrativeIntro || `Custom scenario: ${custom.title || 'Custom Scenario'}`,
    narrativeOutro: (custom as FlexibleScenarioConfig).narrativeOutro || 'Custom scenario completed.',
    badgeId: (custom as FlexibleScenarioConfig).badgeId || 'custom_badge',
    unlockedByDefault: true,
  };
}

export function getUnifiedPlayableScenarios(savedScenarios?: CustomScenarioConfig[]): ScenarioDefinition[] {
  const customConverted = (savedScenarios || []).map(convertCustomScenarioToGameScenario);
  return [...PRESET_GAME_SCENARIOS, ...customConverted];
}

export function findActiveScenario(selectedScenarioId?: string, savedScenarios?: CustomScenarioConfig[]): ScenarioDefinition {
  const unified = getUnifiedPlayableScenarios(savedScenarios);
  return unified.find(s => s.id === selectedScenarioId) || unified[0];
}

export function createDefaultCrisisChainState() {
  return {
    activeCrisisChains: PRESET_CRISIS_CHAINS.map(c => JSON.parse(JSON.stringify(c))),
    activeNationalEvents: [] as NationalEvent[],
    history: [] as Array<{ crisisId: string; stageId: string; turn: number; outcome: string }>
  };
}

export type CrisisChainSubState = ReturnType<typeof createDefaultCrisisChainState>;
export type CrisisChainState = CrisisChainSubState;


export function evaluateScenarioObjective(
  objective: ScenarioObjective,
  context: {
    player: any;
    aiPlayer: any;
    gameState: GameStateSnapshot;
    gameSettings: GameSettingsState;
    teamsById?: Record<string, any>;
  }
): ScenarioObjectiveProgress {
  let currentValue = 0;
  const isPrimary = objective.isPrimary ?? true;
  const { player, aiPlayer, gameState, gameSettings } = context;

  switch (objective.targetType) {
    case 'money':
    case 'money_accumulated':
      currentValue = player?.money || 0;
      break;

    case 'regions':
    case 'regions_controlled': {
      const soloStats = computeRegionControlStats(
        sanitizeRegionDeposits(gameState.regionDeposits),
        gameState.regionControlStats?.controlHistory || []
      );
      currentValue = soloStats.totalControlled?.[player?.id || 'player'] || 0;
      break;
    }

    case 'netWorth':
      currentValue = calculateNetWorth(player, gameState.resourcePrices);
      break;

    case 'daysPassed':
    case 'turns_survived':
      currentValue = gameState.day || 1;
      break;

    case 'standing_reached':
    case 'regionalStanding': {
      // V9.9 (SECTION 20AS): read the standing map play writes (player.regionalStanding is never created in a live match).
      currentValue = resolveScenarioStanding(gameState, player, 'max');
      break;
    }

    case 'ai_eliminated': {
      const aiMoney = aiPlayer?.money || 0;
      const aiBroke = aiMoney < BANKRUPTCY_THRESHOLD;
      const aiStreak = gameState.bankruptcyTracker?.ai || 0;
      const isEliminated = aiBroke && aiStreak >= BANKRUPTCY_STREAK_DAYS;
      currentValue = isEliminated ? 1 : 0;
      break;
    }

    case 'challenges':
    case 'challenges_completed': {
      const masteryCount = Object.keys(player?.challengeMastery || {}).length;
      const completedListCount = Array.isArray(player?.challengesCompleted) ? player.challengesCompleted.length : 0;
      currentValue = Math.max(masteryCount, completedListCount);
      break;
    }

    case 'public_stability':
      currentValue = resolveScenarioStability(gameState); // V9.9 (SECTION 20AS): a stability of 0 is 0, not 100
      break;

    case 'crisis_resolved':
      currentValue = (gameState.crisisChainState?.activeCrisisChains || []).filter(c => c.status === 'resolved').length;
      break;

    case 'territory_controlled':
      currentValue = (player?.visitedRegions || []).filter((r: string) => ['EXTERNAL_NORFOLK', 'EXTERNAL_CHRISTMAS', 'EXTERNAL_LORD_HOWE', 'EXTERNAL_MACQUARIE'].includes(r)).length;
      break;

    case 'debt_cleared':
      currentValue = v101DebtIsCleared(gameState, player) ? 1 : 0; // V10.1 (SECTION 20BD): a V10.1 match counts advanced loans as debt too (Red Dust's objective was met on day 1)
      break;

    case 'investments_count':
      currentValue = (player?.investments || []).length;
      break;

    case 'standing_threshold': {
      currentValue = resolveScenarioStanding(gameState, player, 'max'); // V9.9 (SECTION 20AS): the canonical standing map
      break;
    }

    case 'specific_region_controlled': {
      const targetReg = objective.targetRegionId || 'QLD';
      // V9.9 (SECTION 20AS): the player must control THAT region (it used to test "controls any region and stands there").
      currentValue = isScenarioRegionControlled(gameState, player, targetReg) ? 1 : 0;
      break;
    }

    case 'zero_sabotage_taken':
      currentValue = (player?.sabotageTargetedCount || 0) === 0 ? 1 : 0;
      break;

    case 'governance_proposals_passed':
      currentValue = countScenarioProposalsPassed(gameState.proposals); // V9.9 (SECTION 20AS): accepted or completed ('passed' is not a status)
      break;

    case 'multi_actor_standing_avg': {
      currentValue = resolveScenarioStanding(gameState, player, 'avg'); // V9.9 (SECTION 20AS): the canonical standing map
      break;
    }

    default:
      currentValue = 0;
      break;
  }

  const completed = currentValue >= objective.targetValue;
  return {
    objectiveId: objective.id,
    label: objective.label,
    description: objective.description,
    targetType: objective.targetType,
    currentValue,
    targetValue: objective.targetValue,
    completed,
    isPrimary
  };
}

export function evaluateScenarioOutcome(
  scenario: GameScenario,
  context: {
    player: any;
    aiPlayer: any;
    gameState: GameStateSnapshot;
    gameSettings: GameSettingsState;
    teamsById?: Record<string, any>;
  }
): ScenarioOutcome {
  const objectivesProgress: Record<string, ScenarioObjectiveProgress> = {};
  let primaryCount = 0;
  let primaryCompletedCount = 0;
  let totalCompletedCount = 0;

  for (const obj of scenario.objectives) {
    const prog = evaluateScenarioObjective(obj, context);
    objectivesProgress[obj.id] = prog;
    const isPrimary = obj.isPrimary ?? true;
    if (isPrimary) {
      primaryCount++;
      if (prog.completed) primaryCompletedCount++;
    }
    if (prog.completed) totalCompletedCount++;
  }

  const allPrimaryCompleted = primaryCount > 0 && primaryCompletedCount === primaryCount;
  const allOptionalCompleted = totalCompletedCount === scenario.objectives.length;

  const playerBroke = (context.player?.money ?? 0) < BANKRUPTCY_THRESHOLD;
  const playerBankrupt = playerBroke && (context.gameState.bankruptcyTracker?.player || 0) >= BANKRUPTCY_STREAK_DAYS;
  const maxDaysReached = context.gameState.day >= context.gameSettings.totalDays;

  let isGameOver = false;
  let isVictory = false;
  let isDefeat = false;
  let reason = '';

  if (allPrimaryCompleted) {
    isGameOver = true;
    isVictory = true;
    reason = `Scenario Victory! All primary objectives completed on Day ${context.gameState.day}.`;
  } else if (playerBankrupt) {
    isGameOver = true;
    isDefeat = true;
    reason = `Scenario Failed: Player went bankrupt on Day ${context.gameState.day}.`;
  } else if (maxDaysReached) {
    isGameOver = true;
    isDefeat = true;
    reason = `Scenario Failed: Reached day limit (${context.gameSettings.totalDays} days) before completing all primary objectives.`;
  }

  return {
    isGameOver,
    isVictory,
    isDefeat,
    reason,
    objectivesProgress,
    allPrimaryCompleted,
    allOptionalCompleted,
    completedOnDay: context.gameState.day
  };
}
export type ActorKind = 'human' | 'ai';
export type WinMetric = 'money' | 'netWorth' | 'regions' | 'challenges';
export type DirectiveStrength = 'low' | 'standard' | 'high' | 'priority';
export type DirectiveStrengthSource = 'default' | 'manual';

// =========================================
export declare const process: { env?: { NODE_ENV?: string } } | undefined;

export const RNG_STREAM_NAMES = [
  'World',
  'AIReasoning',
  'AICandidates',
  'AITieBreaking',
  'AIFallbacks',
  'Challenges',
  'Markets',
  'RandomEvents',
  'Weather',
  'Sabotage',
  'Opponent',
  'Team',
  'Emergency',
  'HumanAutomation',
  'BalanceLab',
  'TeamDraft',
  'Mastery',
  'Mining',
  'Combat',
  'Crafting',
  'RegionalStanding',
  'Expedition',
  'Replay',
  'System',
  'Guardian',
  // V9.8 (SECTION 20AP): every campaign-level draw. Appended, so no existing stream moves (seeds derive from names).
  'Campaign',
  // V11.3: what happens to the rival (its attempts, finds and crafts), apart from how it thinks.
  'RivalLuck'
] as const;

/** Streams that are written out only once they were used: a match that never rolls them saves exactly what it saved before they existed. */
export const RNG_STREAMS_WHEN_USED: readonly string[] = ['Campaign', 'RivalLuck'];

export type RngStreamName = typeof RNG_STREAM_NAMES[number];
export type RngScopeDomain = RngStreamName;

export interface RngStreamState {
  domain: RngScopeDomain;
  streamSeed: number;
  drawCount: number;
  rollingHash: number;
  currentState: number;
  state?: number;
  seed?: number | string;
  step?: number | string;
  xoshiroState?: [number, number, number, number];
}

interface RngAuditEntry {
  id?: string;
  streamName?: string;
  timestamp?: number;
  drawCount?: number;
  rollingHash?: number;
  value?: number;
}

export interface RngAuditSnapshot {
  streamAuditSnapshots?: Record<string, RngStreamState>;
  activeScope: RngScopeDomain | null;
  totalDrawCount: number;
  streams: Record<string, {
    streamSeed: number;
    drawCount: number;
    rollingHash: number;
    currentState: number;
  }>;
}

export interface UnscopedRngIncident {
  id: string;
  timestamp: number;
  requestedDomain?: RngScopeDomain;
  activeScope: RngScopeDomain | null;
  stack?: string;
}

// 1. Integer-based Mulberry32 PRNG step

// Phase B: Authoritative Canonical Game State Interfaces & Adapters
type GameMode = GameModeSelection | string;

interface CanonicalMatchState {
  matchId: string;
  seed: number;
  mode: GameMode;
  status: 'active' | 'completed' | 'paused';
  day: number;
  turn: number;
  turnCounter?: number;
  activeActorId: string;
}

interface CanonicalRngState {
  globalSeed: number;
  worldRngState: number;
  streams: Record<string, RngStreamState>;
  auditTrail: RngAuditEntry[];
  unscopedIncidents: UnscopedRngIncident[];
}

interface CanonicalTreasuryState {
  balances: Record<string, number>;
  reservations: Record<string, TeamReservation[]>;
  fundingRequests: Record<string, any[]>;
}

interface CanonicalApprovalState {
  pendingApprovals: Record<string, any[]>;
  approvalHistory: Record<string, any[]>;
}

interface CanonicalSequenceState {
  teamSequences: Record<string, TeammateSequence[]>;
  activeStepIndices: Record<string, number>;
}

interface CanonicalReplayState {
  matchId: string;
  initialSeed: number;
  actions: GameAction[];
  checkpoints: ReplayCheckpoint[];
}

interface CanonicalLedgerState {
  events: GameActivityLedgerEvent[];
  dashboardTab: LedgerTabId;
}

interface CanonicalWeatherState {
  currentRegionWeather: Record<string, string>;
  weatherForecast: Record<string, string[]>;
}

interface CanonicalMarketState {
  resourcePrices: Record<string, number>;
  priceTrends: Record<string, 'up' | 'down' | 'stable'>;
  demandMultipliers: Record<string, number>;
}

export interface CanonicalGameState {
  match: CanonicalMatchState;
  mode: GameMode;
  day: number;
  turn: number;
  turnCounter: number;
  player: ActorState;
  aiPlayer: ActorState;
  actorsById: Record<string, ActorState>;
  teamsById: Record<string, TeamState>;
  teamStateMap: Record<string, TeamState>;
  gameState: GameStateSnapshot;
  grandTourState: GrandTourState | null;
  approvals: CanonicalApprovalState;
  sequences: CanonicalSequenceState;
  treasury: CanonicalTreasuryState;
  replay: CanonicalReplayState;
  ledger: CanonicalLedgerState;
  gameActivityLedger: GameActivityLedgerState;
  activeDynamicEvent?: any;
  rng: CanonicalRngState;
  counters: DeterministicCounters;
  deterministicCounters?: DeterministicCounters;
  settings: GameSettingsState;
  gameSettings: GameSettingsState;
  standingPerActor?: Record<string, Record<string, number>>;
  regions: RegionDeposits;
  markets: CanonicalMarketState;
  weather: CanonicalWeatherState;
  eventLogs: GameActivityLedgerEvent[];
  activeActorId?: string;
  // Phase 4 State Fields
  regionalContracts?: Record<string, RegionalContract>;
  activeContractsByActor?: Record<string, string[]>;
  infrastructureProjects?: Record<string, InfrastructureProject>;
  regionalDevLevels?: Record<string, RegionalDevelopmentLevel>;
  crisisChainState?: CrisisChainState;
  publicStabilityState?: PublicStabilityState;
  // Phase 5 State Fields
  expeditionRun?: ExpeditionRunState;
  expeditionTargets?: Record<string, ExpeditionTarget>;
  expeditionCampaigns?: Record<string, ExpeditionCampaign>;
  activeExpeditions: Record<string, ExpeditionLog>;
  relicInventoryByActor: Record<string, RelicRewardItem[]>;
  equippedRelicsByActor: Record<string, Record<RelicSlot, any>>;
  // Phase 6 State Fields
  replayBranchTree?: ReplayBranchTree | null;
  whatIfTimelines?: Record<string, WhatIfTimeline>;
  activeTimelineId?: string | null;
  // Phase 7-9 State Fields
  careerProfile?: CareerProfile | null;
  achievements?: Record<string, CareerAchievement> | null;
  fogOfWarState?: Record<string, RegionVisibilityState> | null;
  intelInvestments?: Record<string, IntelInvestment> | null;
  activeReconMissions?: Record<string, ReconMission[]> | null;
  intelReports?: Record<string, IntelReport[]> | null;
  aiRelationshipState?: AiRelationshipState | null;
  aiMemoriesByActor?: AiMemoriesByActor;
  // V9.7 (SECTION 20AO): subsystem slices canonicalStateFromSave / canonicalStateFromLiveRuntime already carry,
  // typed from their sanitizers (type-only; the builders are unchanged).
  aiCommunication?: AiCommunicationState;
  teamStrategicPlansByTeam?: Record<string, TeamStrategicPlan>;
  teamOperatingSystem?: TeamOperatingSystemState;
  gi3Strategy?: GI3StrategyState;
  backgroundAI?: BackgroundAIState;
  settingsIntelligence?: SettingsIntelligenceState;
  diplomacyState?: DiplomacyState;
  worldReaction?: WorldReactionState;
  livingRegions?: LivingRegionsState | null;
  regionalFactions?: RegionalFactionsState | null;
  megaprojects?: MegaprojectsPersisted | null;
  nationalDevelopment?: NationalDevelopmentPersisted | null;
  innovation?: InnovationPersisted | null;
  systemicRisk?: SystemicRiskPersisted | null;
  nationalPriorities?: NationalPrioritiesPersisted | null;
  economicGeography?: EconomicGeographyPersisted | null;
  workforceHumanCapital?: WorkforcePersistedState | null;
  stateCapacity?: StateCapacityPersisted | null;
  publicFinance?: PublicFinancePersisted | null;
  householdEconomy?: HouseholdEconomyPersisted | null;
  contentState?: MatchContentState | null;
  lastMigrationResult?: SaveMigrationResult | null;
  determinismReports?: DeterminismVerificationReport[] | null;
  autoModeRuntime?: AutoModeRuntimeState;
  activeSessionOverrides?: readonly GuardianActiveSessionOverride[];
  guardianWarningHistory?: Record<string, GuardianWarningDeduplicationRecord>;
  guardianFalsePositiveFeedbackLogs?: readonly GuardianFalsePositiveFeedback[];
  guardianReplayEvents?: readonly GuardianReplayEvent[];
  takeoverSession?: CoPilotTakeoverSession | null;
}

// Canonical State Adapters
export function canonicalStateFromSave(saveData: any): CanonicalGameState {
  const save = saveData as SaveGameData;
  const player = save?.player || initialPlayerState;
  const aiPlayer = save?.aiPlayer || initialPlayerState;
  const actorsById = save?.actorsById || { player, ai: aiPlayer };
  const teamsById = save?.teamsById || {};
  const rawGameState = save?.gameState || initialGameState;
  const gameState = {
    ...rawGameState,
    commandCenterState: sanitizeCommandCenterState(rawGameState.commandCenterState)
  };
  const rawGameSettings = save?.gameSettings || DEFAULT_GAME_SETTINGS || {};
  const gameSettings = sanitizeGameSettings(rawGameSettings);

  return {
    match: {
      matchId: (save?.metadata as FlexibleSaveData)?.saveId || 'save_match',
      seed: save?.aiRuntime?.rngState || 1337,
      mode: (gameState?.selectedMode as GameMode) || 'team_ai_vs_ai',
      status: 'active',
      day: gameState?.day || 1,
      turn: gameState?.turnCounter || 1,
      activeActorId: gameState?.currentActorId || 'player'
    },
    mode: (gameState?.selectedMode as GameMode) || 'team_ai_vs_ai',
    day: gameState?.day || 1,
    turn: gameState?.turnCounter || 1,
    turnCounter: gameState?.turnCounter || 1,
    player,
    aiPlayer,
    actorsById,
    teamsById,
    teamStateMap: teamsById,
    gameState,
    grandTourState: gameState?.grandTourState || null,
    approvals: {
      pendingApprovals: {},
      approvalHistory: {}
    },
    sequences: {
      teamSequences: {},
      activeStepIndices: {}
    },
    treasury: {
      balances: Object.entries(teamsById).reduce((acc, [id, t]) => {
        acc[id] = t?.treasury?.balance || 0;
        return acc;
      }, {} as Record<string, number>),
      reservations: {},
      fundingRequests: {}
    },
    replay: {
      matchId: (save?.metadata as FlexibleSaveData)?.saveId || 'save_match',
      initialSeed: save?.aiRuntime?.rngState || 1337,
      actions: [],
      checkpoints: []
    },
    ledger: {
      events: gameState?.gameActivityLedger?.events || [],
      dashboardTab: 'overview'
    },
    gameActivityLedger: gameState?.gameActivityLedger || createDefaultGameActivityLedgerState(),
    rng: {
      globalSeed: save?.aiRuntime?.rngState || 1337,
      worldRngState: save?.aiRuntime?.worldRngState || 1337,
      streams: save?.rngRegistryState || {},
      auditTrail: [],
      unscopedIncidents: []
    },
    counters: save?.deterministicCounters || createInitialDeterministicCounters(),
    settings: gameSettings,
    gameSettings: gameSettings,
    regions: gameState?.regionDeposits || {},
    markets: {
      resourcePrices: gameState?.resourcePrices || {},
      priceTrends: {},
      demandMultipliers: {}
    },
    weather: {
      currentRegionWeather: {},
      weatherForecast: {}
    },
    eventLogs: gameState?.gameActivityLedger?.events || [],
    regionalContracts: save?.regionalContracts || getBuiltinRegionalContracts(),
    activeContractsByActor: save?.activeContractsByActor || {},
    infrastructureProjects: save?.infrastructureProjects || getBuiltinInfrastructureProjects(),
    regionalDevLevels: save?.regionalDevLevels || createInitialRegionalDevLevels(),
    expeditionTargets: save?.expeditionTargets || getBuiltinExpeditionTargets(),
    expeditionCampaigns: save?.expeditionCampaigns || getBuiltinExpeditionCampaigns(),
    activeExpeditions: save?.activeExpeditions || {},
    relicInventoryByActor: save?.relicInventoryByActor || {},
    equippedRelicsByActor: save?.equippedRelicsByActor || {},
    replayBranchTree: save?.replayBranchTree || null,
    whatIfTimelines: save?.whatIfTimelines || {},
    activeTimelineId: save?.activeTimelineId || null,
    careerProfile: save?.careerProfile || null,
    achievements: save?.achievements || null,
    fogOfWarState: save?.fogOfWarState || null,
    intelInvestments: save?.intelInvestments || null,
    activeReconMissions: save?.activeReconMissions || null,
    intelReports: save?.intelReports || null,
    aiRelationshipState: save?.aiRelationshipState || null,
    aiMemoriesByActor: migrateAiMemoriesFromSave(save?.aiMemoriesByActor || gameState?.aiMemoriesByActor),
    aiCommunication: migrateCommunicationState(save?.aiCommunication || gameState?.aiCommunication),
    teamStrategicPlansByTeam: sanitizeTeamStrategicPlansByTeam(save?.teamStrategicPlansByTeam || gameState?.teamStrategicPlansByTeam),
    teamOperatingSystem: sanitizeTeamOperatingSystemState(save?.teamOperatingSystem || gameState?.teamOperatingSystem),
    gi3Strategy: sanitizeGI3StrategyState(save?.gi3Strategy || gameState?.gi3Strategy),
    backgroundAI: sanitizeBackgroundAIState(save?.backgroundAI || gameState?.backgroundAI),
    settingsIntelligence: sanitizeSettingsIntelligenceState(save?.settingsIntelligence || gameState?.settingsIntelligence),
    diplomacyState: sanitizeDiplomacyState(save?.diplomacyState || gameState?.diplomacyState, (gameState as any)?.diplomacy || (save as any)?.diplomacy, Number(gameState?.turnCounter || 0)),
    worldReaction: sanitizeWorldReactionState((save as any)?.worldReaction || (gameState as any)?.worldReaction),
    livingRegions: sanitizeLivingRegionsState((save as any)?.livingRegions || (gameState as any)?.livingRegions),
    regionalFactions: sanitizeRegionalFactionsState((save as any)?.regionalFactions || (gameState as any)?.regionalFactions),
    contentState: sanitizeMatchContentState((save as any)?.contentState || (gameState as any)?.contentState),
    lastMigrationResult: save?.lastMigrationResult || null,
    determinismReports: save?.determinismReports || null,
    expeditionRun: save?.expeditionRun || gameState?.expeditionRun || createDefaultExpeditionRunState()
  };
}

export interface CanonicalRuntimeInput {
  gameState?: any;
  player?: any;
  aiPlayer?: any;
  gameSettings?: any;
  settings?: any;
  actorsById?: Record<string, any>;
  teamsById?: Record<string, any>;
  teamStateMap?: Record<string, any>;
  [key: string]: any;
}

export function canonicalStateFromLiveRuntime(
  liveStateOrContext: CanonicalRuntimeInput | CoPilotRuntimeContext | GameState | CanonicalGameState | any
): CanonicalGameState {
  if (!liveStateOrContext) {
    return canonicalStateFromSave(null);
  }

  const isBundle = typeof liveStateOrContext === 'object' &&
    liveStateOrContext !== null &&
    ('gameState' in liveStateOrContext || 'player' in liveStateOrContext) &&
    !('day' in liveStateOrContext) &&
    !('turnCounter' in liveStateOrContext) &&
    !('matchId' in liveStateOrContext);
  const rootState = isBundle && liveStateOrContext.gameState ? liveStateOrContext.gameState : liveStateOrContext;
  const liveState = rootState || {};

  // CPFIX2: Prefer populated actorsById from bundle/rootState with emptiness check; never fabricate initialPlayerState for aiPlayer
  const rawActorsById = (isBundle && liveStateOrContext.actorsById && Object.keys(liveStateOrContext.actorsById).length > 0)
    ? liveStateOrContext.actorsById
    : (rootState.actorsById && Object.keys(rootState.actorsById).length > 0)
      ? rootState.actorsById
      : {};

  const player = (isBundle && liveStateOrContext.player) || rootState.player || rootState.actor || (rawActorsById && rawActorsById.player) || initialPlayerState;
  const aiPlayer = (isBundle && liveStateOrContext.aiPlayer) || rootState.aiPlayer || (rawActorsById && rawActorsById.ai) || null;

  // CPFIX2: Kill collision — never write aiPlayer when aiPlayer.id === player.id or aiPlayer is null
  const actorsById: Record<string, any> = {
    ...rawActorsById
  };
  const resolvedPlayerId = player?.id || 'player';
  if (!actorsById[resolvedPlayerId]) {
    actorsById[resolvedPlayerId] = player;
  }
  if (aiPlayer && aiPlayer.id && aiPlayer.id !== resolvedPlayerId) {
    if (!actorsById[aiPlayer.id]) {
      actorsById[aiPlayer.id] = aiPlayer;
    }
  }
  if (player && !actorsById['player']) {
    actorsById['player'] = player;
  }
  if (aiPlayer && aiPlayer.id && aiPlayer.id !== resolvedPlayerId && !actorsById['ai']) {
    actorsById['ai'] = aiPlayer;
  }

  const teamsById = (isBundle && liveStateOrContext.teamsById) || rootState.teamsById || rootState.teamStateMap || (isBundle && liveStateOrContext.teamStateMap) || {};
  // V9.5: an input that is ALREADY canonical (has a match header and its own gameState) must keep that
  // gameState. Previously the canonical root became its own gameState, so every reduceGameAction call nested
  // the whole state one level deeper (state.gameState.gameState…): quadratic memory growth in repeated
  // simulations and gameState writes landing on the wrong level.
  const isAlreadyCanonical = !isBundle && typeof rootState?.match === 'object' && rootState.match !== null
    && rootState.gameState && typeof rootState.gameState === 'object' && rootState.gameState !== rootState;
  const gameState = isAlreadyCanonical ? rootState.gameState : (rootState || initialGameState);
  const gameSettings = (isBundle && liveStateOrContext.gameSettings) || rootState.gameSettings || (isBundle && liveStateOrContext.settings) || rootState.settings || DEFAULT_GAME_SETTINGS || {};

  if (isBundle && liveStateOrContext.takeoverSession) {
    liveState.takeoverSession = liveStateOrContext.takeoverSession;
  }

  return {
    match: {
      matchId: liveState.match?.matchId || liveState.matchId || 'live_match',
      seed: liveState.rng?.globalSeed || 1337,
      mode: (liveState.selectedMode as GameMode) || (liveState.mode as GameMode) || (gameState?.selectedMode as GameMode) || 'team_ai_vs_ai',
      status: 'active',
      day: liveState.day || gameState?.day || 1,
      turn: liveState.turnCounter || liveState.turn || gameState?.turnCounter || gameState?.turn || 1,
      activeActorId: liveState.currentActorId || liveState.activeActorId || gameState?.currentActorId || (player?.id || 'player')
    },
    mode: (liveState.selectedMode as GameMode) || (liveState.mode as GameMode) || (gameState?.selectedMode as GameMode) || 'team_ai_vs_ai',
    day: liveState.day || gameState?.day || 1,
    turn: liveState.turnCounter || liveState.turn || gameState?.turnCounter || gameState?.turn || 1,
    turnCounter: liveState.turnCounter || liveState.turn || gameState?.turnCounter || gameState?.turn || 1,
    player,
    aiPlayer,
    actorsById,
    teamsById,
    teamStateMap: teamsById,
    gameState,
    activeActorId: gameState?.currentActorId || liveState.activeActorId || (player?.id || 'player'),
    grandTourState: gameState?.grandTourState || liveState.grandTourState || null,
    takeoverSession: liveState.takeoverSession ?? null,
    approvals: liveState.approvals || {
      pendingApprovals: {},
      approvalHistory: {}
    },
    sequences: liveState.sequences || {
      teamSequences: {},
      activeStepIndices: {}
    },
    treasury: liveState.treasury || {
      balances: Object.entries(teamsById).reduce((acc, [id, t]: [string, any]) => {
        acc[id] = t?.treasury?.balance || 0;
        return acc;
      }, {} as Record<string, number>),
      reservations: {},
      fundingRequests: {}
    },
    replay: liveState.replay || {
      matchId: 'live_match',
      initialSeed: 1337,
      actions: [],
      checkpoints: []
    },
    ledger: liveState.ledger || {
      events: gameState?.gameActivityLedger?.events || [],
      dashboardTab: 'overview'
    },
    gameActivityLedger: liveState.gameActivityLedger || gameState?.gameActivityLedger || createDefaultGameActivityLedgerState(),
    rng: liveState.rng || {
      globalSeed: 1337,
      worldRngState: 1337,
      streams: {},
      auditTrail: [],
      unscopedIncidents: []
    },
    counters: liveState.counters || liveState.deterministicCounters || createInitialDeterministicCounters(),
    deterministicCounters: liveState.counters || liveState.deterministicCounters || createInitialDeterministicCounters(),
    settings: gameSettings,
    gameSettings: gameSettings,
    regions: liveState.regions || gameState?.regionDeposits || {},
    markets: liveState.markets || {
      resourcePrices: gameState?.resourcePrices || {},
      priceTrends: {},
      demandMultipliers: {}
    },
    weather: liveState.weather || {
      currentRegionWeather: {},
      weatherForecast: {}
    },
    eventLogs: liveState.eventLogs || gameState?.gameActivityLedger?.events || [],
    regionalContracts: liveState.regionalContracts || getBuiltinRegionalContracts(),
    activeContractsByActor: liveState.activeContractsByActor || {},
    infrastructureProjects: liveState.infrastructureProjects || getBuiltinInfrastructureProjects(),
    regionalDevLevels: liveState.regionalDevLevels || createInitialRegionalDevLevels(),
    expeditionTargets: liveState.expeditionTargets || getBuiltinExpeditionTargets(),
    expeditionCampaigns: liveState.expeditionCampaigns || getBuiltinExpeditionCampaigns(),
    activeExpeditions: liveState.activeExpeditions || gameState?.activeExpeditions || {},
    relicInventoryByActor: liveState.relicInventoryByActor || {},
    equippedRelicsByActor: liveState.equippedRelicsByActor || {},
    replayBranchTree: liveState.replayBranchTree || null,
    whatIfTimelines: liveState.whatIfTimelines || {},
    activeTimelineId: liveState.activeTimelineId || null,
    careerProfile: liveState.careerProfile || null,
    achievements: liveState.achievements || null,
    fogOfWarState: liveState.fogOfWarState || null,
    intelInvestments: liveState.intelInvestments || null,
    activeReconMissions: liveState.activeReconMissions || null,
    intelReports: liveState.intelReports || null,
    aiRelationshipState: liveState.aiRelationshipState || null,
    aiMemoriesByActor: migrateAiMemoriesFromSave(liveState.aiMemoriesByActor || gameState?.aiMemoriesByActor),
    aiCommunication: migrateCommunicationState(liveState.aiCommunication || gameState?.aiCommunication),
    teamStrategicPlansByTeam: sanitizeTeamStrategicPlansByTeam(liveState.teamStrategicPlansByTeam || gameState?.teamStrategicPlansByTeam),
    teamOperatingSystem: sanitizeTeamOperatingSystemState(liveState.teamOperatingSystem || gameState?.teamOperatingSystem),
    gi3Strategy: sanitizeGI3StrategyState(liveState.gi3Strategy || gameState?.gi3Strategy),
    backgroundAI: sanitizeBackgroundAIState(liveState.backgroundAI || gameState?.backgroundAI),
    settingsIntelligence: sanitizeSettingsIntelligenceState(liveState.settingsIntelligence || gameState?.settingsIntelligence),
    diplomacyState: sanitizeDiplomacyState(liveState.diplomacyState || gameState?.diplomacyState, (gameState as any)?.diplomacy, Number(gameState?.turnCounter || 0)),
    worldReaction: sanitizeWorldReactionState((liveState as any).worldReaction || (gameState as any)?.worldReaction),
    livingRegions: sanitizeLivingRegionsState((liveState as any).livingRegions || (gameState as any)?.livingRegions),
    regionalFactions: sanitizeRegionalFactionsState((liveState as any).regionalFactions || (gameState as any)?.regionalFactions),
    megaprojects: sanitizeMegaprojectsPersisted((liveState as any).megaprojects || (gameState as any)?.megaprojects),
    nationalDevelopment: sanitizeNationalDevelopmentPersisted((liveState as any).nationalDevelopment || (gameState as any)?.nationalDevelopment),
    innovation: sanitizeInnovationPersisted((liveState as any).innovation || (gameState as any)?.innovation),
    systemicRisk: sanitizeSystemicRiskPersisted((liveState as any).systemicRisk || (gameState as any)?.systemicRisk),
    nationalPriorities: sanitizeNationalPrioritiesPersisted((liveState as any).nationalPriorities || (gameState as any)?.nationalPriorities),
    economicGeography: sanitizeEconomicGeographyPersisted((liveState as any).economicGeography || (gameState as any)?.economicGeography),
    workforceHumanCapital: ((liveState as any).workforceHumanCapital || (gameState as any)?.workforceHumanCapital) ? sanitizeWorkforcePersisted((liveState as any).workforceHumanCapital || (gameState as any)?.workforceHumanCapital) : null,
    stateCapacity: sanitizeStateCapacityPersisted((liveState as any).stateCapacity || (gameState as any)?.stateCapacity),
    publicFinance: sanitizePublicFinancePersisted((liveState as any).publicFinance || (gameState as any)?.publicFinance),
    householdEconomy: ((liveState as any).householdEconomy || (gameState as any)?.householdEconomy) ? sanitizeHouseholdEconomyPersisted((liveState as any).householdEconomy || (gameState as any)?.householdEconomy) : null,
    contentState: sanitizeMatchContentState((liveState as any).contentState || (gameState as any)?.contentState),
    lastMigrationResult: liveState.lastMigrationResult || null,
    determinismReports: liveState.determinismReports || null,
    expeditionRun: liveState.expeditionRun || gameState?.expeditionRun || createDefaultExpeditionRunState()
  };
}

/**
 * Computes exact travel cost between two regions based on base distances,
 * weather/season modifiers, active events, character traits (Explorer),
 * mastery perks (Pathfinder, Fast Travel, Negotiator, Globe Trotter),
 * regional standing, and equipment discounts.
 */
export function getActorTravelCost(
  gameState: any,
  actorState: any,
  fromRegion: string,
  toRegion: string,
  gameSettings?: any
): number {
  const fromData = typeof getRegionData === 'function' ? getRegionData(fromRegion) : null;
  const toData = typeof getRegionData === 'function' ? getRegionData(toRegion) : null;
  const fromKey = fromData?.id || (typeof fromRegion === 'string' ? fromRegion.trim().toUpperCase() : '');
  const toKey = toData?.id || (typeof toRegion === 'string' ? toRegion.trim().toUpperCase() : '');

  if (fromKey === toKey || fromRegion === toRegion) return 0;

  const gs = gameState || {};
  const settings = gameSettings || gs.gameSettings || DEFAULT_GAME_SETTINGS || {};

  let weatherModifier = (typeof WEATHER_EFFECTS === 'object' && gs.weather && WEATHER_EFFECTS[gs.weather]?.travelCostModifier) || 1.0;
  let seasonModifier = (typeof SEASON_EFFECTS === 'object' && gs.season && SEASON_EFFECTS[gs.season]?.travelCostModifier) || 1.0;
  let eventModifier = 1.0;
  if (Array.isArray(gs.activeEvents)) {
    gs.activeEvents.forEach((event: any) => {
      const eventRegionNorm = event?.region ? ((typeof getRegionData === 'function' ? getRegionData(event.region)?.id : null) || String(event.region).trim().toUpperCase()) : '';
      if ((eventRegionNorm === toKey || event?.region === toKey || event?.region === toRegion) && event?.effect?.travelCost) {
        eventModifier *= event.effect.travelCost;
      }
    });
  }

  const equipmentEffects = settings.equipmentShopEnabled &&
    !(settings.sabotageEnabled && typeof isEquipmentJammed === 'function' && isEquipmentJammed(actorState?.debuffs))
    ? (typeof getEquipmentEffects === 'function' ? getEquipmentEffects(actorState?.equipment) : null)
    : null;
  const equipmentDiscount = equipmentEffects?.travelDiscount || 0;

  const isAdjacent = Boolean(
    typeof ADJACENT_REGIONS === 'object' && (
      (ADJACENT_REGIONS as Record<string, string[]>)[fromKey]?.includes(toKey) ||
      (ADJACENT_REGIONS as Record<string, string[]>)[fromRegion]?.includes(toRegion) ||
      (ADJACENT_REGIONS as Record<string, string[]>)[fromKey]?.includes(toRegion) ||
      (ADJACENT_REGIONS as Record<string, string[]>)[fromRegion]?.includes(toKey)
    )
  );

  let baseCost = isAdjacent ? 200 : (toKey === "TAS" || toRegion === "TAS" ? 800 : 500);
  if (actorState?.character?.name === "Explorer") {
    baseCost *= 0.75;
  }
  if (actorState?.masteryUnlocks?.includes("Pathfinder") && isAdjacent) {
    return 0;
  }
  if (actorState?.masteryUnlocks?.includes("Fast Travel") && !isAdjacent) {
    baseCost = 300;
  }
  if (actorState?.masteryUnlocks?.includes("Negotiator")) {
    baseCost *= 0.80;
  }
  if (actorState?.masteryUnlocks?.includes("Globe Trotter")) {
    baseCost *= 0.85;
  }
  if (actorState?.activeSpecialAbility === 'Scout Ahead' && typeof AI_SPECIAL_ABILITY_EFFECTS === 'object') {
    baseCost *= AI_SPECIAL_ABILITY_EFFECTS.scoutAheadTravelMultiplier;
  }
  baseCost = baseCost * weatherModifier * seasonModifier * eventModifier;
  if (settings.regionalStandingEnabled && actorState?.id && typeof getActorRegionalStanding === 'function' && typeof getRegionalStandingMultipliers === 'function') {
    const standing = getActorRegionalStanding(gs, actorState.id, toKey);
    const standingMult = getRegionalStandingMultipliers(standing).travelCost;
    baseCost *= standingMult;
  }
  if (equipmentDiscount > 0) {
    baseCost *= (1 - equipmentDiscount);
  }
  return Math.max(0, Math.floor(baseCost));
}

export const calculateActorTravelCost = getActorTravelCost;

// Phase C: Authoritative Pure Selectors
export type ActionExecutionContext = GameplayExecutionContext;

/** V11.1: every action type reduceGameAction handles; a type outside this list does not compile. */
export type GameActionType =
  | 'copilot_telemetry_noop' | 'copilot_event' | 'copilot_recommendation_accepted' | 'copilot_takeover_started' | 'copilot_takeover_interrupted' | 'copilot_rescue_triggered' | 'move' | 'movement'
  | 'travel' | 'emergency_loan' | 'take_advanced_loan' | 'take_loan' | 'draw_credit_line' | 'repay_emergency_loan' | 'repay_advanced_loan' | 'repay_loan' | 'refinance_advanced_loan'
  | 'start_infrastructure_project' | 'build_infrastructure' | 'start_expedition' | 'launch_expedition' | 'emergency_rescue' | 'mitigate_crisis' | 'work' | 'craft' | 'challenge_approach' | 'challenge'
  | 'double_or_nothing' | 'region_deposit' | 'give_cash' | 'transfer_cash' | 'transfer_resource' | 'invest' | 'investment' | 'buy_investment' | 'invest_for_actor' | 'buy_equipment' | 'equipment'
  | 'buy_equipment_for_actor' | 'market_trade' | 'trade' | 'buy_market' | 'buyResource' | 'sell' | 'sellResource' | 'sabotage' | 'support' | 'ai_action' | 'governance_decision' | 'governance'
  | 'emergency_override' | 'emergency' | 'end_turn' | 'turn_end' | 'accept_regional_contract' | 'acceptContract' | 'cancel_regional_contract' | 'cancelContract' | 'fulfill_regional_contract'
  | 'fulfillContract' | 'invest_infrastructure_project' | 'investInfrastructure' | 'megaproject_command' | 'progress_contract_objective' | 'progressContractObjective' | 'deliver_contract_objectives'
  | 'expire_regional_contracts' | 'expireRegionalContracts' | 'startInfrastructureProject' | 'contribute_infrastructure_labor' | 'contributeInfrastructureLabor' | 'complete_infrastructure_project'
  | 'completeInfrastructureProject' | 'upgrade_regional_dev_level' | 'upgradeRegionalDevLevel' | 'apply_regional_bonus' | 'applyRegionalBonus' | 'startExpedition' | 'start_narrative_story_leg'
  | 'START_NARRATIVE_STORY_LEG' | 'startNarrativeStoryLeg' | 'set_expedition_risk' | 'setExpeditionRisk' | 'resolve_expedition_beat_choice' | 'RESOLVE_EXPEDITION_BEAT_CHOICE'
  | 'resolveExpeditionBeatChoice' | 'resolve_expedition_beat' | 'RESOLVE_EXPEDITION_BEAT' | 'advance_story_choice' | 'ADVANCE_STORY_CHOICE' | 'resolve_story_outcome' | 'RESOLVE_STORY_OUTCOME'
  | 'advance_expedition_day' | 'ADVANCE_EXPEDITION_DAY' | 'advanceExpeditionDay' | 'resolve_expedition_node' | 'resolveExpeditionNode' | 'BUY_SUPPLIES' | 'buy_supplies' | 'buySupplies'
  | 'CONSUME_SUPPLIES' | 'consume_supplies' | 'consumeSupplies' | 'SET_CONDITION' | 'set_condition' | 'setCondition' | 'TRIGGER_FORCED_RETREAT' | 'trigger_forced_retreat' | 'triggerForcedRetreat'
  | 'RESTOCK_SUPPLIES' | 'restock_supplies' | 'restockSupplies' | 'equip_relic' | 'equipRelic' | 'unequip_relic' | 'unequipRelic' | 'resolve_crisis_choice' | 'resolveCrisisChoice' | 'mitigateCrisis'
  | 'GAIN_CAREER_XP' | 'UNLOCK_ACHIEVEMENT' | 'use_relic_ability' | 'useRelicAbility' | 'abort_expedition' | 'abortExpedition' | 'create_replay_branch' | 'createReplayBranch' | 'switch_replay_branch'
  | 'switchReplayBranch' | 'create_whatif_timeline' | 'createWhatIfTimeline' | 'switch_active_timeline' | 'switchActiveTimeline' | 'simulate_alternative_action' | 'simulateAlternativeAction'
  | 'compute_branch_delta' | 'computeBranchDelta' | 'prune_replay_branch' | 'pruneReplayBranch' | 'merge_timeline_outcomes' | 'mergeTimelineOutcomes';

export interface GameAction {
  type: GameActionType;
  apCost?: number;
  actorId: string;
  teamId?: string;
  payload?: any;
  parameters?: Record<string, any>;
  targetRegion?: string;
  investmentAmount?: number;
  item?: string;
  price?: number;
  targetActorId?: string;
  decisionId?: string;
  overrideCode?: string;
}

export interface ActionTransitionResult {
  success: boolean;
  nextState: CanonicalGameState;
  actionAttemptId?: string;
  error?: string;
  stageHistory?: StageHistoryRecord[];
  delta?: BeforeAfterDelta;
  stateHash?: string;
  ledgerEvent?: GameActivityLedgerEvent;
}

// ---- V9.1 correctness: contract objectives progress only through real deliverables ------------------
// Before V9.1 the canonical accept/fulfil paths only checked status (a contract paid its full reward with
// 0 objectives done) and the AI path advanced objectives by an arbitrary caller-supplied delta. Objectives
// now progress from canonical state: resources handed over in the target region, capital paid in, the
// region's infrastructure, and turns of presence. Same rule for every actor (human, Co-Pilot, AI).

/** Resources a delivery objective without a named item accepts (any traded commodity). */
const CONTRACT_DELIVERABLE_RESOURCES = new Set<string>(BASE_MARKET_RESOURCES);

function contractStandingSource(state: any): any {
  return state?.standingPerActor ? state : (state?.gameState?.standingPerActor ? state.gameState : state);
}

/** Apply every deliverable the actor can hand over right now. Mutates the (already cloned) contract/actor. */
export function deliverContractObjectives(contract: any, actor: any, state: any): { changed: boolean; notes: string[] } {
  const notes: string[] = [];
  let changed = false;
  if (!contract || !actor || contract.status !== 'active') return { changed, notes };
  (contract.objectives || []).forEach((obj: any) => {
    if (!obj || obj.completed) return;
    const remaining = Math.max(0, Number(obj.targetValue || 0) - Number(obj.currentProgress || 0));
    if (remaining <= 0) { obj.completed = true; changed = true; return; }
    const here = !obj.targetRegion || actor.currentRegion === obj.targetRegion;
    if (obj.type === 'deliver_resource') {
      if (!here) { notes.push(`Travel to ${obj.targetRegion} to deliver`); return; }
      const inv: string[] = Array.isArray(actor.inventory) ? [...actor.inventory] : [];
      let moved = 0;
      for (let i = inv.length - 1; i >= 0 && moved < remaining; i--) {
        const item = inv[i];
        if (obj.targetItem ? item === obj.targetItem : CONTRACT_DELIVERABLE_RESOURCES.has(item)) { inv.splice(i, 1); moved += 1; }
      }
      if (moved > 0) { actor.inventory = inv; obj.currentProgress = Number(obj.currentProgress || 0) + moved; changed = true; notes.push(`Delivered ${moved} ${obj.targetItem || 'units'}`); }
      else notes.push(`No ${obj.targetItem || 'deliverable resources'} in inventory`);
    } else if (obj.type === 'invest_capital') {
      if (!here) { notes.push(`Travel to ${obj.targetRegion} to invest`); return; }
      const pay = Math.max(0, Math.min(Math.floor(Number(actor.money || 0)), remaining));
      if (pay > 0) { actor.money -= pay; obj.currentProgress = Number(obj.currentProgress || 0) + pay; changed = true; notes.push(`Invested $${pay.toLocaleString('en-AU')}`); }
      else notes.push('No capital available');
    } else if (obj.type === 'build_infrastructure') {
      const projects = Object.values((state?.infrastructureProjects || state?.gameState?.infrastructureProjects || {}) as Record<string, any>);
      const built = projects.filter(p => p && (p.regionId === obj.targetRegion || p.stateCode === obj.targetRegion) && ['active', 'completed', 'operational'].includes(String(p.status))).length;
      if (built > Number(obj.currentProgress || 0)) { obj.currentProgress = built; changed = true; notes.push(`${built} project(s) operating in ${obj.targetRegion}`); }
      else notes.push(`Needs an operating infrastructure project in ${obj.targetRegion}`);
    }
    // maintain_presence advances at end of turn (see end_turn) — it cannot be delivered on demand.
    if (Number(obj.currentProgress || 0) >= Number(obj.targetValue || 0)) obj.completed = true;
  });
  return { changed, notes };
}

/**
 * Live day advance for ACCEPTED contracts: presence objectives tick for actors standing in the target region,
 * and the accepted contract's own deadline counts down (expiring at 0). Available contracts are untouched —
 * the deadline is a commitment you take on when you accept, not a timer on the offer.
 */
export function advanceActiveRegionalContractsDay(contracts: Record<string, any> | null | undefined, positions: Record<string, string | null | undefined>): Record<string, any> | null {
  if (!contracts) return null;
  let changed = false;
  const next: Record<string, any> = {};
  Object.entries(contracts).forEach(([id, c0]) => {
    if (!c0 || c0.status !== 'active') { next[id] = c0; return; }
    const c = { ...c0, objectives: (c0.objectives || []).map((o: any) => ({ ...o })) };
    const here = c.assignedActorId ? positions[c.assignedActorId] : null;
    c.objectives.forEach((o: any) => {
      if (!o.completed && o.type === 'maintain_presence' && here && here === o.targetRegion) {
        o.currentProgress = Number(o.currentProgress || 0) + 1;
        if (o.currentProgress >= o.targetValue) o.completed = true;
      }
    });
    if (typeof c.turnsRemaining === 'number' && !contractObjectivesDone(c)) {
      c.turnsRemaining -= 1;
      if (c.turnsRemaining <= 0) c.status = 'expired';
    }
    changed = true;
    next[id] = c;
  });
  return changed ? next : contracts;
}

/** The single contract payout rule (reward, XP, regional development). Caller guarantees objectives are done. */
export function completeRegionalContractPayout(nextState: any, contract: any, actor: any): void {
  const baseRewardMoney = contract.rewards?.money || 0;
  const rewardBoost = actor?.rewardBoostPct ?? 0;
  actor.money += Math.round(baseRewardMoney * (1 + rewardBoost));
  actor.xp = (actor.xp || 0) + 50;
  contract.status = 'completed';
  contract.completedAtTurn = nextState.turn;
  const reg = contract.issuingRegionId;
  // V9.3 audit: the advertised standing reward is now paid through the canonical standing map.
  const standingBoost = Number(contract.rewards?.regionalStandingBoost || 0);
  if (reg && standingBoost > 0 && actor?.id !== undefined && nextState.standingPerActor && typeof nextState.standingPerActor === 'object') {
    nextState.standingPerActor = modifyActorRegionalStanding(nextState.standingPerActor, String(actor.id), reg, standingBoost);
  }
  if (reg) {
    if (!nextState.regionalDevLevels) nextState.regionalDevLevels = {};
    const currentDev = nextState.regionalDevLevels[reg] || { regionId: reg, tier: 0, tierName: 'Untapped', currentExp: 0, expToNextTier: 500, totalInvestedCapital: 0, localEconomicMultiplier: 1.0, standingBonusModifier: 1.0, travelCostReductionPercent: 0, unlockedInfrastructureIds: [], activeRegionalBonuses: [] };
    currentDev.currentExp += contract.rewards?.devPoints || 100;
    if (currentDev.currentExp >= currentDev.expToNextTier) {
      currentDev.tier = Math.min(5, currentDev.tier + 1);
      currentDev.currentExp = 0;
      currentDev.expToNextTier = Math.round(currentDev.expToNextTier * 1.5);
    }
    nextState.regionalDevLevels[reg] = currentDev;
  }
}


// ---- V9.1: canonical outcome formulas (single source of truth for live play AND balance simulation) -------

/** Challenge success probability. Live play passes its weather/season/event/equipment/sabotage modifiers. */
export function computeChallengeSuccessChanceCore(i: {
  difficulty: number; type: string; stats: { strength: number; charisma: number; luck: number; intelligence: number };
  characterName?: string | null; level?: number; weatherEffect?: number; seasonEffect?: number; eventBonus?: number;
  equipmentBonus?: number; underdogBonus?: number; leaderPenalty?: number; fatiguePenalty?: number; sabotagePenalty?: number;
  /** V10.1 (SECTION 20BB): the highest chance this match allows (a V10.1 match passes 0.85); absent = the V10.0 ceiling of 0.95. */
  oddsCeiling?: number;
}): number {
  const st = i.stats;
  const statValue = i.type === 'finale'
    ? ((st.strength || 3) + (st.charisma || 3) + (st.luck || 3) + (st.intelligence || 3)) / 4
    : ((i.type === 'physical' ? st.strength : i.type === 'social' ? st.charisma : i.type === 'wildlife' ? st.luck : st.intelligence) || 3);
  const raw = 0.5 + statValue * 0.05 - i.difficulty * 0.1 + (i.characterName === 'Tourist' ? 0.1 : 0) + (i.level || 0) * 0.02
    + (i.weatherEffect || 0) + (i.seasonEffect || 0) + (i.eventBonus || 0) + (i.underdogBonus || 0) - (i.leaderPenalty || 0)
    - (i.fatiguePenalty || 0) - (i.sabotagePenalty || 0) + (i.equipmentBonus || 0);
  // V10.1 (SECTION 20BB): a V10.1 match caps the odds at 85% (oddsCeiling); every other caller keeps 95%.
  const ceiling = typeof i.oddsCeiling === 'number' && Number.isFinite(i.oddsCeiling) ? Math.max(0.1, Math.min(0.95, i.oddsCeiling)) : 0.95;
  return Math.min(ceiling, Math.max(0.1, raw));
}

/** Challenge payout on a win (the wager is kept; a loss costs the wager). */
export function computeChallengeRewardCore(i: {
  wager: number; rewardMultiplier: number; characterName?: string | null; leaderPenalty?: boolean;
  luckyStreak?: boolean; consecutiveWins?: number; masteryCount?: number;
  /** V10.1 (SECTION 20BB): the share of the multiplier a win pays at these odds (a V10.1 match passes v101ChallengePayoutFactor(chance)); absent = 1, the V10.0 payout. */
  payoutFactor?: number;
}): { reward: number; luckyStreakBonus: number; streakBonus: number; masteryBonus: number; masteryLabel: string } {
  let reward = typeof i.payoutFactor === 'number' && Number.isFinite(i.payoutFactor) && i.payoutFactor !== 1 && i.payoutFactor > 0 ? Math.floor(i.wager * i.rewardMultiplier * i.payoutFactor) : Math.floor(i.wager * i.rewardMultiplier); // V10.1 (SECTION 20BB): the pay curve
  if (i.characterName === 'Tourist') reward = Math.floor(reward * 1.2);
  if (i.characterName === 'Businessman') reward = Math.floor(reward * 1.1);
  if (i.leaderPenalty) reward = Math.floor(reward * 0.9);
  let luckyStreakBonus = 0;
  if (i.luckyStreak && (i.consecutiveWins || 0) > 0) { luckyStreakBonus = Math.min(0.5, (i.consecutiveWins || 0) * 0.1); reward = Math.floor(reward * (1 + luckyStreakBonus)); }
  const newStreak = (i.consecutiveWins || 0) + 1;
  let streakBonus = 0;
  const tiers = Object.keys(STREAK_BONUSES).map(Number).sort((a, b) => b - a);
  for (const t of tiers) { if (newStreak >= t) { streakBonus = (STREAK_BONUSES as Record<number, any>)[t].rewardBonus; break; } }
  if (streakBonus && !i.luckyStreak) reward = Math.floor(reward * (1 + streakBonus));
  const m = Math.min(i.masteryCount || 1, 4);
  const masteryBonus = m === 2 ? 0.25 : m === 3 ? 0.5 : m === 4 ? 1.0 : 0;
  const masteryLabel = m === 2 ? 'Mastered' : m === 3 ? 'Expert' : m === 4 ? 'Legendary' : '';
  if (masteryBonus > 0) reward = Math.floor(reward * (1 + masteryBonus));
  return { reward, luckyStreakBonus, streakBonus: i.luckyStreak ? 0 : streakBonus, masteryBonus, masteryLabel };
}

/** Travel cost between two regions (adjacent $200 / external territory / long-haul $500, TAS $800). */
export function computeTravelCostCore(i: {
  from: string; to: string; characterName?: string | null; mastery?: string[]; weatherMod?: number; seasonMod?: number; eventMod?: number;
  standingMult?: number | null; equipmentDiscount?: number; underdog?: boolean; leaderTax?: boolean;
}): number {
  const mastery = i.mastery || [];
  const person = (c: number) => { let x = c; if (i.characterName === 'Explorer') x *= 0.75; if (mastery.includes('Globe Trotter')) x *= 0.85; if (mastery.includes('Negotiator')) x *= 0.8; return x; };
  const env = (i.weatherMod ?? 1) * (i.seasonMod ?? 1) * (i.eventMod ?? 1);
  const disc = (c: number) => (i.equipmentDiscount && i.equipmentDiscount > 0 ? c * (1 - i.equipmentDiscount) : c);
  if ((ADJACENT_REGIONS as Record<string, string[]>)[i.from]?.includes(i.to)) {
    if (mastery.includes('Pathfinder')) return 0;
    let c = person(200) * env;
    if (typeof i.standingMult === 'number') c *= i.standingMult;
    return Math.floor(disc(c));
  }
  if (isExternalTerritory(i.to) && EXTERNAL_TERRITORIES[i.to]) {
    let c = person(EXTERNAL_TERRITORIES[i.to].travelCost || 1200) * env;
    if (typeof i.standingMult === 'number') c *= i.standingMult;
    return Math.floor(disc(c));
  }
  let c = person(i.to === 'TAS' ? 800 : 500);
  if (mastery.includes('Fast Travel')) return 300;
  c = disc(c * env);
  if (i.underdog) c *= 0.75;
  if (i.leaderTax) c *= 1.05;
  return Math.floor(c);
}

/**
 * What repaying a simple loan costs. V9.1 balance (T3): a loan repaid before its first daily tick still pays one
 * day's interest — otherwise a 0-AP loan taken and repaid the same day was free intraday leverage
 * (borrow → wager → repay beat the baseline 63% vs 50% across 8 seeds).
 */
export function simpleLoanRepaymentAmount(loan: any): number {
  const amount = Math.ceil(Number(loan?.amount || 0));
  const principal = typeof loan?.principal === 'number' && loan.principal > 0 ? loan.principal : Math.min(amount, LOAN_AMOUNT);
  return Number(loan?.accrued || 0) > 0 ? amount : amount + Math.floor(principal * LOAN_INTEREST_RATE);
}

/** Simple (emergency) loan daily tick: 25% of the outstanding amount is charged; unpaid interest capitalises. */
export function applySimpleLoanTick(state: { money: number; loans?: any[] }, rateMultiplier?: number): { money: number; loans: any[] } {
  if (!state.loans || state.loans.length === 0) return { money: state.money, loans: [] };
  let money = state.money;
  const loans = state.loans.map((loan: any) => {
    // V9.1 balance (T1): interest is charged on the PRINCIPAL. Unpaid interest still becomes debt, but it no
    // longer compounds — one unpayable $500 loan used to exceed $4,600 within 10 days (1.25^n death spiral).
    const principal = typeof loan.principal === 'number' && loan.principal > 0 ? loan.principal : Math.min(loan.amount, LOAN_AMOUNT);
    // V9.6 (SECTION 20AL): the underdog boost lightens interest (rateMultiplier < 1); anything else is exactly V9.5.
    const interest = Math.floor(principal * (typeof rateMultiplier === 'number' && rateMultiplier >= 0 && rateMultiplier < 1 ? LOAN_INTEREST_RATE * rateMultiplier : LOAN_INTEREST_RATE));
    const payment = Math.min(interest, money);
    money -= payment;
    return { ...loan, principal, amount: loan.amount + interest - payment, accrued: (loan.accrued || 0) + interest };
  }).filter((loan: any) => loan.amount > 0.5);
  return { money, loans };
}

export function reduceGameAction(
  state: CanonicalGameState,
  action: GameAction,
  context?: ActionExecutionContext
): ActionTransitionResult {

  // CPFIX1: Removed stray console.log debug statements from reduceGameAction
  // V9.6 (SECTION 20AM): inside a Background-AI simulation batch one serialisation of the same live state is shared
  // (identical JSON); every call still parses its own fresh clone.
  const nextState: CanonicalGameState = JSON.parse(canonicalStateJson(state));
  // V10.1 (SECTION 20BI): the off-switch check below trusts the settings only when the caller handed some in (a live state with no settings of its own is canonicalised with the DEFAULT ones, which would read as "everything off").
  const v101SettingsKnown = Boolean(state && typeof state === 'object' && (state as { gameSettings?: unknown }).gameSettings && (state as { gameSettings?: unknown }).gameSettings !== DEFAULT_GAME_SETTINGS);
  // V9.7 (SECTION 20AO): with canonicalActionRoutingV97 on, the working copy keeps the crisis-chain and public-stability
  // slices, which canonicalStateFromLiveRuntime never copied (so crisis handlers started from defaults). Off: V9.6.
  v97CarryCrisisSlices(state, nextState);
  if (!nextState.counters) {
    nextState.counters = createInitialDeterministicCounters();
  }
  nextState.deterministicCounters = nextState.counters;

  return withGameplayExecutionContext(context, () => {
    return withRngScope('World', () => {
      const actorId = action.actorId || context?.actorId || 'player';
      const actor = nextState.actorsById[actorId] || (actorId === 'player' ? nextState.player : (actorId === 'ai' ? nextState.aiPlayer : null));
      const teamId = action.teamId || actor?.teamId || context?.teamId || 'team_player';
      const team = nextState.teamsById[teamId];
      const gameSettings = nextState.gameSettings || DEFAULT_GAME_SETTINGS;
      const usedAtStart = Number(actor?.actionsUsedThisTurn) || 0;

      let actionExecuted = false;

      // V11.3: in a match on the shared rulebook the core moves are the rulebook's (kernel-reduce.ts); null = not one of them.
      const byRulebook = kernelReduce(nextState, state, action, actor, actorId, gameSettings);
      if (byRulebook !== null) actionExecuted = byRulebook;
      // V9.7 (SECTION 20AO): with canonicalActionRoutingV97 off this is action.type itself (V9.6 routing). With it
      // on, the three formerly shadowed types reach their richer handlers when the payload is in their shape.
      else switch (resolveV97ReducerCaseLabel(nextState, action, gameSettings)) {
        case 'copilot_telemetry_noop':
        case 'copilot_event':
        case 'copilot_recommendation_accepted':
        case 'copilot_takeover_started':
        case 'copilot_takeover_interrupted':
        case 'copilot_rescue_triggered': {
          actionExecuted = true;
          break;
        }
        case 'move':
        case 'movement':
        case 'travel': {
          const targetRegion = action.targetRegion || action.parameters?.region || action.parameters?.destinationRegion || action.parameters?.targetRegion || action.parameters?.destination;
          const cost = action.price || action.parameters?.cost || 0;
          if (actor && targetRegion) {
            actor.currentRegion = targetRegion;
            if (!actor.visitedRegions?.includes(targetRegion)) {
              actor.visitedRegions = [...(actor.visitedRegions || []), targetRegion];
            }
            if (cost > 0 && actor.money >= cost) {
              actor.money -= cost;
            }
            actor.actionsUsedThisTurn = (actor.actionsUsedThisTurn || 0) + getActionPointCost(action.type, actor, gameSettings);
            const apCost = typeof action.apCost === 'number' ? action.apCost : (typeof action.parameters?.apCost === 'number' ? action.parameters.apCost : 1);
            if (typeof actor.actionPoints === 'number') {
              actor.actionPoints = Math.max(0, actor.actionPoints - apCost);
            }
            actionExecuted = true;
          }
          break;
        }

        case 'emergency_loan': {
          // V9.1: the same emergency loan the human takes from Quick Actions ($500, 25%/day, max 3, tracked
          // in `loans` so interest, net worth and repayment all see it). Previously this path granted $1,000
          // of untracked, interest-free `debt`.
          const loans = Array.isArray(actor?.loans) ? actor.loans : [];
          if (actor && loans.length < MAX_ACTIVE_LOANS) {
            actor.money += LOAN_AMOUNT;
            actor.loans = [...loans, { id: nextCorrelationId(nextState.counters, 'loan'), amount: LOAN_AMOUNT, accrued: 0 }];
            actionExecuted = true;
          }
          break;
        }

        case 'take_advanced_loan':
        case 'take_loan':
        case 'draw_credit_line': {
          const principal = action.investmentAmount || action.price || action.parameters?.principal || action.parameters?.amount || 1000;
          if (actor) {
            actor.money += principal;
            actor.debt = (actor.debt || 0) + principal;
            actor.actionsUsedThisTurn = (actor.actionsUsedThisTurn || 0) + getActionPointCost(action.type, actor, gameSettings);
            const apCost = typeof action.apCost === 'number' ? action.apCost : (typeof action.parameters?.apCost === 'number' ? action.parameters.apCost : (action.type === 'emergency_loan' ? 0 : 1));
            if (typeof actor.actionPoints === 'number') {
              actor.actionPoints = Math.max(0, actor.actionPoints - apCost);
            }
            actionExecuted = true;
          }
          break;
        }

        case 'repay_emergency_loan':
        case 'repay_advanced_loan':
        case 'repay_loan': {
          // V9.1: simple emergency loans (the `loans` list) are repaid by principal, smallest first. Like taking
          // one, repaying via 'repay_emergency_loan' costs no action (same as the human Quick Action).
          const simpleLoans = Array.isArray(actor?.loans) ? actor.loans.filter((l: any) => l && Number(l.amount) > 0) : [];
          if ((action.type === 'repay_loan' || (action.type as string) === 'repay_emergency_loan') && actor && simpleLoans.length && !(actor.debt > 0)) {
            const target = [...simpleLoans].sort((a: any, b: any) => Number(a.amount) - Number(b.amount))[0];
            const owed = simpleLoanRepaymentAmount(target);
            if (actor.money >= owed) {
              actor.money -= owed;
              actor.loans = actor.loans.filter((l: any) => l !== target);
              actionExecuted = true;
            }
            break;
          }
          const amount = action.investmentAmount || action.price || action.parameters?.repaymentAmount || action.parameters?.amount || 500;
          const currentDebt = actor?.debt || actor?.loans || 0;
          if (actor && actor.money >= amount && currentDebt > 0) {
            const actualRepay = Math.min(amount, currentDebt);
            actor.money -= actualRepay;
            actor.debt = Math.max(0, currentDebt - actualRepay);
            actor.actionsUsedThisTurn = (actor.actionsUsedThisTurn || 0) + getActionPointCost(action.type, actor, gameSettings);
            const apCost = typeof action.apCost === 'number' ? action.apCost : (typeof action.parameters?.apCost === 'number' ? action.parameters.apCost : 1);
            if (typeof actor.actionPoints === 'number') {
              actor.actionPoints = Math.max(0, actor.actionPoints - apCost);
            }
            actionExecuted = true;
          }
          break;
        }

        case 'refinance_advanced_loan': {
          const newPrincipal = action.parameters?.newPrincipal ?? 5000;
          const oldPrincipal = actor?.debt || actor?.loans || 0;
          const debtDelta = newPrincipal - oldPrincipal;
          if (actor) {
            if (debtDelta > 0) {
              actor.money += debtDelta;
              actor.debt = newPrincipal;
              actionExecuted = true;
            } else if (debtDelta <= 0 && actor.money >= Math.abs(debtDelta)) {
              actor.money += debtDelta;
              actor.debt = newPrincipal;
              actionExecuted = true;
            }
          }
          break;
        }

        case 'start_infrastructure_project':
        case 'build_infrastructure': {
          // V10.1 (SECTION 20BI): a V10.1 match that switched infrastructure off refuses the human's build too (the rival already obeyed the switch); older matches replay exactly as before.
          if (v101WorldReducerBlock(nextState, v101SettingsKnown ? gameSettings : null, action.type)) break;
          const reg = action.targetRegion || action.parameters?.region || actor?.currentRegion || 'NSW';
          const type = (action.parameters?.infrastructureType || 'trade_depot') as InfrastructureProjectType;
          const cost = action.investmentAmount || action.price || action.parameters?.capitalAmount || action.parameters?.cost || 350;
          if (actor && actor.money >= cost) {
            actor.money -= cost;
            if (!nextState.infrastructureProjects) nextState.infrastructureProjects = {};
            // V9.7 (SECTION 20AO): flag off keeps V9.6's clock-based id; flag on names the project deterministically.
            const projectId = action.parameters?.projectId || (gameSettings.canonicalActionRoutingV97 === true ? v97DeterministicInfraProjectId(nextState, String(reg)) : `infra_${reg}_${Date.now()}`);
            const proj: InfrastructureProject = {
              id: projectId,
              title: `${type.replace('_', ' ').toUpperCase()} in ${reg}`,
              description: `Infrastructure project in ${reg}`,
              regionId: reg,
              stateCode: (reg as any) || 'NSW',
              requiredDevTier: 1,
              totalCost: cost,
              laborTurnsRequired: 3,
              currentLaborTurnsCompleted: 0,
              totalInvestedMoney: cost,
              status: 'under_construction',
              projectType: type,
              assignedWorkers: [],
              providedBonuses: [],
              maintenanceCostPerTurn: 10,
              completionTurn: nextState.turn + 3
            };
            nextState.infrastructureProjects[projectId] = proj;
            actionExecuted = true;
          }
          break;
        }

        case 'start_expedition':
        case 'launch_expedition': {
          const siteId = action.targetRegion || action.parameters?.siteId || action.parameters?.targetId || action.item || 'site_1';
          const cost = action.investmentAmount || action.price || action.parameters?.initialCost || action.parameters?.cost || 250;
          if (actor && actor.money >= cost) {
            actor.money -= cost;
            if (!nextState.activeExpeditions) nextState.activeExpeditions = {};
            const expLog: ExpeditionLog = {
              id: siteId,
              expeditionTargetId: siteId,
              status: 'in_transit',
              actorId,
              teamId,
              startTurn: nextState.turn,
              currentTurn: nextState.turn,
              endTurn: nextState.turn + 2,
              riskChoice: 'balanced',
              logEntries: [],
              collectedRelics: [],
              collectedMoney: 0,
              standingDelta: 0
            };
            nextState.activeExpeditions[siteId] = expLog;
            actionExecuted = true;
          }
          break;
        }

        case 'emergency_rescue':
        case 'mitigate_crisis': {
          const cost = action.investmentAmount || action.price || action.parameters?.cost || 200;
          if (actor && actor.money >= cost) {
            actor.money -= cost;
            if (nextState.activeDynamicEvent) {
              nextState.activeDynamicEvent.severity = Math.max(0, (nextState.activeDynamicEvent.severity || 1) - 1);
            }
            actionExecuted = true;
          }
          break;
        }

        case 'work': {
          const wage = action.price || action.parameters?.wage || action.parameters?.amount || 50;
          if (actor) {
            actor.money += wage;
            actor.actionsUsedThisTurn = (actor.actionsUsedThisTurn || 0) + getActionPointCost(action.type, actor, gameSettings);
            actionExecuted = true;
          }
          break;
        }

        case 'craft': {
          const item = action.item || action.parameters?.output || action.parameters?.recipeId;
          const inputs: Record<string, number> = action.parameters?.inputs || {};
          const craftTime = action.parameters?.craftTime || 1;
          if (actor) {
            if (actor.inventory) {
              for (const [res, count] of Object.entries(inputs)) {
                for (let i = 0; i < (count as number); i++) {
                  const idx = actor.inventory.indexOf(res);
                  if (idx !== -1) actor.inventory.splice(idx, 1);
                }
              }
            }
            if (item) {
              actor.inventory = [...(actor.inventory || []), item];
            }
            actor.actionsUsedThisTurn = (actor.actionsUsedThisTurn || 0) + getActionPointCost(action.type, actor, gameSettings);
            actionExecuted = true;
          }
          break;
        }

        case 'challenge_approach': {
          // V9.6 (SECTION 20AH): resolve an approach challenge canonically (Co-Pilot / automation). Off → not executed.
          if (actor && gameSettings.challengeApproachesEnabled === true) {
            const wp2World = nextState as unknown as { weather?: string; season?: string; activeEvents?: unknown; gameState?: { weather?: string; season?: string; activeEvents?: unknown } };
            const res = resolveCanonicalChallengeApproach(actor, action.parameters || null, () => drawGameplayRandom('Challenges'), { weather: wp2World.weather || wp2World.gameState?.weather, season: wp2World.season || wp2World.gameState?.season, activeEvents: wp2World.activeEvents || wp2World.gameState?.activeEvents });
            if (res.ok && res.plan && res.resolution) {
              const def = getChallengeDefinition(res.plan.challengeId);
              const chainRep: RegionalReputationMap = {};
              const chainItems: string[] = [];
              res.chainsCompleted.forEach(id => { const c = CHALLENGE_CHAIN_BY_ID[id]; (Object.keys(c.completionReward.reputation) as ChallengeRegionCode[]).forEach(r => { chainRep[r] = (chainRep[r] || 0) + (c.completionReward.reputation[r] || 0); }); if (c.completionReward.item) chainItems.push(c.completionReward.item); });
              const patch = applyApproachResolutionToActor(actor, res.resolution, chainRep, chainItems);
              const name = def ? def.name : res.plan.challengeName;
              const completed: string[] = Array.isArray(actor.challengesCompleted) ? actor.challengesCompleted : [];
              const season: string[] = Array.isArray(actor.completedThisSeason) ? actor.completedThisSeason : [];
              const mastery: Record<string, number> = actor.challengeMastery && typeof actor.challengeMastery === 'object' ? actor.challengeMastery : {};
              const update: Record<string, unknown> = {
                money: Math.max(0, (Number(actor.money) || 0) + res.moneyDelta), xp: (Number(actor.xp) || 0) + res.xpGain,
                consecutiveWins: res.success ? (Number(actor.consecutiveWins) || 0) + 1 : 0,
                ...(res.success ? { challengesCompleted: [...completed, name], completedThisSeason: season.includes(name) ? season : [...season, name], challengeMastery: { ...mastery, [name]: (mastery[name] || 0) + 1 } } : {}),
                regionalReputation: patch.regionalReputation, unlockedChallengeIds: patch.unlockedChallengeIds, debuffs: patch.debuffs, inventory: patch.inventory
              };
              const copies: unknown[] = [actor, nextState.player, nextState.aiPlayer, ...Object.values(nextState.actorsById || {})];
              copies.forEach(target => { if (target && typeof target === 'object' && (target === actor || (target as { id?: unknown }).id === actor.id)) Object.assign(target as Record<string, unknown>, update); });
              if (res.success) v99StampGrandTourWin(nextState, state, actor, name); // V9.9 (SECTION 20AR): Grand Tour — an engine win earns the region's stamp, as the player's own does
              actionExecuted = true;
            }
          }
          break;
        }

        case 'challenge': {
          // V9.9 (SECTION 20AR): a recommended regional challenge (parameters.resolveRoll) is rolled here with the real
          // odds and payout — the Co-Pilot's path to the action the player takes in the Challenges dialog. The legacy
          // form below (an outcome decided by the caller) is unchanged.
          if (action.parameters?.resolveRoll === true) {
            actionExecuted = v99ApplyCanonicalChallenge(actor, action.parameters, nextState, state, gameSettings, () => drawGameplayRandom('Combat'));
            break;
          }
          const wager = action.parameters?.wager || action.price || 0;
          const isWin = action.parameters?.isWin !== false;
          const reward = action.parameters?.reward || wager * 2;
          const xpGain = action.parameters?.xpGain || 20;
          if (actor) {
            if (isWin) {
              actor.money += reward;
              actor.consecutiveWins = (actor.consecutiveWins || 0) + 1;
              actor.xp = (actor.xp || 0) + xpGain;
            } else {
              actor.money = Math.max(0, actor.money - wager);
              actor.consecutiveWins = 0;
            }
            actor.actionsUsedThisTurn = (actor.actionsUsedThisTurn || 0) + getActionPointCost(action.type, actor, gameSettings);
            actionExecuted = true;
          }
          break;
        }

        case 'double_or_nothing': {
          const reward = action.parameters?.reward || 0;
          const isWin = action.parameters?.isWin !== false;
          if (actor) {
            if (isWin) {
              actor.money += reward;
            } else {
              actor.money = Math.max(0, actor.money - reward);
            }
            actionExecuted = true;
          }
          break;
        }

        case 'region_deposit': {
          const region = action.targetRegion || action.parameters?.regionCode || action.parameters?.region;
          const amount = action.investmentAmount || action.price || action.parameters?.amount || 0;
          const ownerKey = actorId;
          if (actor && region && Number.isFinite(amount) && amount > 0 && actor.money >= amount) {
            actor.money -= amount;
            if (!nextState.regions) nextState.regions = {};
            if (!nextState.regions[region]) nextState.regions[region] = {};
            nextState.regions[region][ownerKey] = (nextState.regions[region][ownerKey] || 0) + amount;
            if (!nextState.gameState.regionDeposits) nextState.gameState.regionDeposits = {};
            if (!nextState.gameState.regionDeposits[region]) nextState.gameState.regionDeposits[region] = {};
            nextState.gameState.regionDeposits[region][ownerKey] = (nextState.gameState.regionDeposits[region][ownerKey] || 0) + amount;
            actionExecuted = true;
          }
          break;
        }

        case 'give_cash':
        case 'transfer_cash': {
          const targetId = action.targetActorId || action.parameters?.targetActorId;
          const amount = action.price || action.parameters?.amount || 50;
          const recipient = targetId ? nextState.actorsById[targetId] : null;
          // V9.5: a negative / non-finite amount used to reverse the transfer (taking the recipient's cash).
          if (actor && Number.isFinite(amount) && amount > 0 && actor.money >= amount) {
            actor.money -= amount;
            if (recipient) recipient.money += amount;
            if (team) {
              team.supportLedger = team.supportLedger || createDefaultTeamSupportLedger();
              const ledgerAny = team.supportLedger as unknown as Record<string, any>;
              ledgerAny.transactions = ledgerAny.transactions || [];
              ledgerAny.transactions.push({
                id: nextCorrelationId(nextState.counters, 'supp'),
                donorActorId: actorId,
                recipientActorId: targetId || 'teammate',
                resourceType: 'money',
                amount,
                day: nextState.day,
                turn: nextState.turn
              });
            }
            actionExecuted = true;
          }
          break;
        }

        // V11.1: diplomacy builds this action for goods promised in a deal, and no case handled it.
        case 'transfer_resource': {
          const resource = String(action.parameters?.resource || action.item || '');
          const quantity = Math.floor(Number(action.parameters?.quantity) || 0);
          const receiver = nextState.actorsById[String(action.targetActorId || action.parameters?.targetActorId || '')];
          const held = (actor?.inventory || []).filter(item => item === resource).length;
          if (actor && receiver && receiver !== actor && quantity > 0 && held >= quantity) {
            let left = quantity;
            actor.inventory = (actor.inventory || []).filter(item => item !== resource || left-- <= 0);
            receiver.inventory = [...(receiver.inventory || []), ...Array(quantity).fill(resource)];
            actionExecuted = true;
          }
          break;
        }

        case 'invest':
        case 'investment':
        case 'buy_investment':
        case 'invest_for_actor': {
          // V9.1: same rules as the human investment — the canonical price, one investment per region, and no
          // side effect on region control (this path used to also write the amount as a region deposit, giving
          // Co-Pilot/AI investments free control that the human's identical purchase never got).
          const region = action.targetRegion || action.parameters?.regionCode || actor?.currentRegion || 'QLD';
          const canonicalCost = REGIONAL_INVESTMENTS[region]?.cost;
          const amount = canonicalCost ?? (action.investmentAmount || action.price || action.parameters?.cost || action.parameters?.amount || 100);
          const alreadyOwned = canonicalCost !== undefined && (actor?.investments || []).includes(region);
          if (actor && actor.money >= amount && !alreadyOwned) {
            actor.money -= amount;
            actor.investments = [...(actor.investments || []), region];
            const apCost = typeof action.apCost === 'number' ? action.apCost : (typeof action.parameters?.apCost === 'number' ? action.parameters.apCost : 1);
            if (typeof actor.actionPoints === 'number') {
              actor.actionPoints = Math.max(0, actor.actionPoints - apCost);
            }
            actionExecuted = true;
          }
          break;
        }

        case 'buy_equipment':
        case 'equipment':
        case 'buy_equipment_for_actor': {
          const item = action.item || action.parameters?.itemId || action.parameters?.item;
          const price = action.price || action.parameters?.cost || action.parameters?.price || 50;
          if (actor && item && actor.money >= price) {
            actor.money -= price;
            actor.equipment = [...(actor.equipment || []), item];
            // V9.9 (SECTION 20AR): a real shop item is equipment only, as in the shop itself (it used to land in the
            // sellable inventory as well). Ids no shop sells keep the old behaviour.
            if (!v99IsShopEquipmentId(item)) actor.inventory = [...(actor.inventory || []), item];
            actor.actionsUsedThisTurn = (actor.actionsUsedThisTurn || 0) + getActionPointCost(action.type, actor, gameSettings);
            const apCost = typeof action.apCost === 'number' ? action.apCost : (typeof action.parameters?.apCost === 'number' ? action.parameters.apCost : 1);
            if (typeof actor.actionPoints === 'number') {
              actor.actionPoints = Math.max(0, actor.actionPoints - apCost);
            }
            actionExecuted = true;
          }
          break;
        }

        case 'market_trade':
        case 'trade':
        case 'buy_market':
        case 'buyResource':
        case 'sell':
        case 'sellResource': {
          const item = action.item || action.parameters?.resource || action.parameters?.item;
          const quantity = action.parameters?.quantity || 1;
          const isBuy = action.type === 'buy_market' || action.type === 'buyResource' || (action.parameters?.isBuy !== false && action.type !== 'sell' && action.type !== 'sellResource');
          const unitPrice = action.price || action.parameters?.unitPrice || action.parameters?.price || nextState.markets?.resourcePrices?.[item] || 100;
          // V10.1 (SECTION 20BB): a V10.1 recommendation carries the total of its unit-by-unit quote (units get dearer as bought, cheaper as sold); without it, unit price x quantity as before.
          const v101Explicit = isBuy ? v101ExplicitPurchaseTotal(action.parameters) : v101ExplicitSaleTotal(action.parameters);
          const totalPrice = v101Explicit !== null ? v101Explicit : unitPrice * quantity;
          if (actor && item) {
            if (isBuy && actor.money >= totalPrice) {
              actor.money -= totalPrice;
              const itemsToAdd = Array.from({ length: quantity }, () => item);
              actor.inventory = [...(actor.inventory || []), ...itemsToAdd];
              v101RecordCanonicalMarketPurchase(state, nextState, item, quantity, action.parameters); // V10.1 (SECTION 20BB): the purchase adds to the market's purchase pressure, as buying by hand does
              // V9.9 (SECTION 20AR): the recommended purchase costs what the Resource Market costs the player by hand
              // (one action) and says so in parameters.apCost; a purchase without it follows the configured rule as before.
              const v99BuyAp = v99ExplicitMarketBuyApCost(action.parameters);
              if (v99BuyAp > 0 && gameSettings.actionLimitsEnabled !== false) {
                actor.actionsUsedThisTurn = (actor.actionsUsedThisTurn || 0) + v99BuyAp;
                if (typeof actor.actionPoints === 'number') actor.actionPoints = Math.max(0, actor.actionPoints - v99BuyAp);
              }
              actionExecuted = true;
            } else if (!isBuy && actor.inventory) {
              let removed = 0;
              for (let i = 0; i < quantity; i++) {
                const idx = actor.inventory.indexOf(item);
                if (idx !== -1) {
                  actor.inventory.splice(idx, 1);
                  removed++;
                }
              }
              if (removed > 0) {
                actor.money += v101Explicit !== null && removed === quantity ? v101Explicit : unitPrice * removed; // V10.1 (SECTION 20BB): the stack's own unit-by-unit quote when the card carries one
                v99RecordCanonicalMarketSale(state, nextState, item, removed, action.parameters); // V9.9 (SECTION 20AR): a recommended sale counts towards oversupply, like a Sell Market sale
                actionExecuted = true;
              }
            }
          } else if (actor && typeof action.parameters?.moneyDelta === 'number') {
            actor.money += action.parameters.moneyDelta;
            actionExecuted = true;
          }
          break;
        }

        case 'sabotage': {
          const targetId = action.targetActorId || action.parameters?.targetActorId;
          const cost = action.price || action.parameters?.cost || 0;
          const targetActor = targetId ? nextState.actorsById[targetId] : null;
          if (actor && actor.money >= cost) {
            actor.money -= cost;
            if (targetActor) {
              targetActor.debuffs = [...(targetActor.debuffs || []), {
                type: (action.parameters?.sabotageId as string) || 'sabotage_delay',
                remainingDays: action.parameters?.duration ? Number(action.parameters.duration) : 1
              }];
            }
            actionExecuted = true;
          }
          break;
        }

        case 'support': {
          if (team) {
            team.supportLedger = team.supportLedger || createDefaultTeamSupportLedger();
            const ledgerAny = team.supportLedger as unknown as Record<string, any>;
            ledgerAny.transactions = ledgerAny.transactions || [];
            ledgerAny.transactions.push({
              id: nextCorrelationId(nextState.counters, 'supp'),
              donorActorId: actorId,
              recipientActorId: action.targetActorId || 'teammate',
              resourceType: 'money',
              amount: action.parameters?.amount || 50,
              day: nextState.day,
              turn: nextState.turn
            });
            actionExecuted = true;
          }
          break;
        }

        case 'ai_action': {
          if (action.parameters?.payload) {
            const p = action.parameters.payload;
            if (p.moneyDelta && actor) actor.money += p.moneyDelta;
            if (p.region && actor) actor.currentRegion = p.region;
            actionExecuted = true;
          } else {
            actionExecuted = true;
          }
          break;
        }

        case 'governance_decision':
        case 'governance': {
          if (team) {
            team.governorExceptions = team.governorExceptions || [];
            team.governorExceptions.push({
              id: nextCorrelationId(nextState.counters, 'gov_exc'),
              actorId,
              teamId: team.id,
              scope: 'single_action',
              allowedCategories: [],
              maxReserveBreach: 0,
              status: 'approved',
              reason: (action.parameters?.reason as string) || 'Governance override',
              createdDay: nextState.day
            });
            actionExecuted = true;
          }
          break;
        }

        case 'emergency_override':
        case 'emergency': {
          if (team) {
            team.activeEmergency = null;
            actionExecuted = true;
          }
          break;
        }

        case 'end_turn':
        case 'turn_end': {
          // V9.1: "maintain presence" contract objectives advance for each turn ended in the target region.
          {
            const regContracts = nextState.regionalContracts || (nextState as ExtendedGameState).gameState?.regionalContracts;
            if (actor && regContracts) (Object.values(regContracts) as any[]).forEach(c => {
              if (!c || c.status !== 'active' || c.assignedActorId !== actorId) return;
              (c.objectives || []).forEach((o: any) => {
                if (o && !o.completed && o.type === 'maintain_presence' && actor.currentRegion === o.targetRegion) {
                  o.currentProgress = Number(o.currentProgress || 0) + 1;
                  if (o.currentProgress >= o.targetValue) o.completed = true;
                }
              });
            });
          }
          nextState.turn += 1;
          nextState.turnCounter += 1;
          if (actor) {
            actor.actionsUsedThisTurn = 0;
            actor.overrideActionsGranted = 0;
          }
          if ((nextState as any).takeoverSession && (nextState as any).takeoverSession.status === 'active') {
            (nextState as any).takeoverSession = {
              ...(nextState as any).takeoverSession,
              status: 'waiting_for_other_players',
              lastUpdatedTurn: nextState.turnCounter
            };
          }
          const activeRegs = nextState.regions ? Object.keys(nextState.regions) : Object.keys(REGIONS || {});
          const dynamicEvt = generateDynamicEvent(nextState, nextState.turnCounter || nextState.turn || 1, activeRegs);
          if (dynamicEvt) {
            nextState.activeDynamicEvent = dynamicEvt;
          }
          if (nextState.activeExpeditions) {
            for (const exp of Object.values(nextState.activeExpeditions)) {
              if (exp.status === 'preparing' || exp.status === 'in_transit') {
                if (exp.currentTurn < exp.endTurn) {
                  exp.currentTurn += 1;
                }
              }
            }
          }
          actionExecuted = true;
          break;
        }

        // Phase 4: Regional Economic Development & Infrastructure
        case 'accept_regional_contract':
        case 'acceptContract': {
          // V10.1 (SECTION 20BI): a V10.1 match that switched contracts off refuses accepting one (fulfilling one already accepted is never refused).
          if (v101WorldReducerBlock(nextState, v101SettingsKnown ? gameSettings : null, action.type)) break;
          const contractId = action.parameters?.contractId || action.item;
          const regContracts = nextState.regionalContracts || (nextState as ExtendedGameState).gameState?.regionalContracts;
          if (contractId && regContracts?.[contractId]) {
            const contract = regContracts[contractId];
            if (contract.status === 'available' && actor && !contractAcceptBlocker(contract, actor, contractStandingSource(nextState), (nextState as any).gameSettings)) {
              contract.status = 'active';
              contract.assignedActorId = actorId;
              contract.acceptedAtTurn = nextState.turn;
              if (!nextState.activeContractsByActor) nextState.activeContractsByActor = {};
              if (!nextState.activeContractsByActor[actorId]) nextState.activeContractsByActor[actorId] = [];
              nextState.activeContractsByActor[actorId].push(contractId);
              actionExecuted = true;
            }
          }
          break;
        }

        case 'cancel_regional_contract':
        case 'cancelContract': {
          const contractId = action.parameters?.contractId || action.item;
          const regContracts = nextState.regionalContracts || (nextState as ExtendedGameState).gameState?.regionalContracts;
          if (contractId && regContracts?.[contractId]) {
            const contract = regContracts[contractId];
            if (contract.status === 'active' && contract.assignedActorId === actorId) {
              contract.status = 'cancelled';
              contract.assignedActorId = undefined;
              const activeMap = nextState.activeContractsByActor || (nextState as ExtendedGameState).gameState?.activeContractsByActor;
              if (activeMap?.[actorId]) {
                activeMap[actorId] = activeMap[actorId].filter((id: string) => id !== contractId);
              }
              actionExecuted = true;
            }
          }
          break;
        }

        case 'fulfill_regional_contract':
        case 'fulfillContract': {
          const contractId = action.parameters?.contractId || action.item;
          const regContracts = nextState.regionalContracts || (nextState as ExtendedGameState).gameState?.regionalContracts;
          if (contractId && regContracts?.[contractId]) {
            const contract = regContracts[contractId];
            if (contract.status === 'active' && contract.assignedActorId === actorId && actor && contractObjectivesDone(contract)) {
              completeRegionalContractPayout(nextState, contract, actor);
              actionExecuted = true;
            }
          }
          break;
        }

        case 'invest_infrastructure_project':
        case 'investInfrastructure': {
          // V10.1 (SECTION 20BI): a V10.1 match that switched infrastructure off refuses investing (nothing is spent; the canonical failure path reports it).
          if (v101WorldReducerBlock(nextState, v101SettingsKnown ? gameSettings : null, action.type)) break;
          const projectId = action.parameters?.projectId;
          const investment = action.investmentAmount || action.price || action.parameters?.amount || 1000;
          if (projectId && nextState.infrastructureProjects?.[projectId] && actor && actor.money >= investment) {
            const project = nextState.infrastructureProjects[projectId];
            // V9.3: a locked project (site committed to a competing project, or not yet opened) cannot be funded.
            if (project.status === 'locked') break; // actionExecuted stays false → the canonical failure path reports it
            if (project.status !== 'active') {
              actor.money -= investment;
              project.totalInvestedMoney += investment;
              project.contributions = { ...(project.contributions || {}), [actorId]: ((project.contributions || {})[actorId] || 0) + investment };
              project.status = 'under_construction';
              if (project.totalInvestedMoney >= project.totalCost) {
                project.status = 'active';
                project.completionTurn = nextState.turn;
                const reg = project.regionId;
                if (reg) {
                  if (!nextState.regionalDevLevels) nextState.regionalDevLevels = {};
                  const currentDev = nextState.regionalDevLevels[reg] || {
                    regionId: reg,
                    tier: 0,
                    tierName: 'Untapped',
                    currentExp: 0,
                    expToNextTier: 500,
                    totalInvestedCapital: 0,
                    localEconomicMultiplier: 1.0,
                    standingBonusModifier: 1.0,
                    travelCostReductionPercent: 0,
                    unlockedInfrastructureIds: [],
                    activeRegionalBonuses: []
                  };
                  currentDev.tier = Math.min(5, currentDev.tier + 1);
                  if (!currentDev.unlockedInfrastructureIds.includes(project.id)) {
                    currentDev.unlockedInfrastructureIds.push(project.id);
                  }
                  nextState.regionalDevLevels[reg] = currentDev;
                }
              }
              actionExecuted = true;
            }
          }
          break;
        }

        case 'megaproject_command': {
          // V10.3: thin canonical program action (propose / commit / contribute / choose / suspend / resume). applyMegaprojectCommand
          // validates turn ownership, authority, AP, cash, program + stage state, the stage-remainder cap and prerequisites; real cash
          // moves HERE exactly once and AP is spent once by the shared post-switch rule. A rejected command executes nothing.
          if (!actor) break;
          const gsLive: any = (nextState as any).gameState || {};
          const isAiActor = actorId === 'ai' || actor.kind === 'ai' || Boolean(actor.isAi);
          const soloAiTurn = gsLive.gameMode === 'game' && isSoloRivalModeSelection(gsLive.selectedMode) && Boolean(gsLive.currentTurn);
          const turnOwner = isAiActor ? !(soloAiTurn && gsLive.currentTurn !== 'ai') : !isHumanLockedOutForSoloRival(gsLive, 'human');
          const limitsOn = gameSettings.actionLimitsEnabled !== false;
          const apRemaining = limitsOn ? getRemainingActionPoints(actor, gameSettings) : Number.POSITIVE_INFINITY;
          const apCost = limitsOn ? Math.max(1, getActionPointCost('megaproject_command', actor, gameSettings)) : 0;
          // Derived (read-only) system snapshots are pure functions of canonical state; the caller passes the ones it already computed.
          const derived: any = action.parameters?.derived || {};
          const mpWorld = buildMegaprojectWorld({ turn: Number(nextState.turn) || 1, totalDays: (gameSettings as any).totalDays, enabled: isSystemVisible('megaprojects', gameSettings),
            infrastructureEnabled: Boolean((gameSettings as any).stateInfrastructureEnabled), gameOver: Boolean(gsLive.isGameOver) || (typeof gsLive.gameMode === 'string' && gsLive.gameMode !== 'game'), projects: nextState.infrastructureProjects, regionalDevLevels: nextState.regionalDevLevels,
            national: derived.national || null, industries: derived.industries || null, networks: derived.networks || null, factions: (nextState as any).regionalFactions || null, flags: (nextState as any).contentState?.flags || gsLive.contentState?.flags || {} });
          const mpRes = applyMegaprojectCommand((nextState as any).megaprojects || null, (action.parameters?.command || {}) as MegaprojectCommand,
            { id: actorId, kind: isAiActor ? 'ai' : 'human', teamId: actor.teamId || null, money: Number(actor.money) || 0, currentRegion: actor.currentRegion || null, apRemaining, apCost, turnOwner }, mpWorld);
          if (mpRes.ok) {
            actor.money -= mpRes.moneySpent;
            (nextState as any).megaprojects = mpRes.persisted;
            actionExecuted = true;
          }
          break;
        }

        case 'progress_contract_objective':
        case 'progressContractObjective':
        case 'deliver_contract_objectives': {
          // V9.1: progress comes from real deliverables only (any caller-supplied progressDelta is ignored).
          const contractId = action.parameters?.contractId || action.item;
          const regContracts = nextState.regionalContracts || (nextState as ExtendedGameState).gameState?.regionalContracts;
          const contract = contractId ? regContracts?.[contractId] : null;
          if (contract && actor && contract.status === 'active' && contract.assignedActorId === actorId) {
            const res = deliverContractObjectives(contract, actor, nextState);
            if (contractObjectivesDone(contract)) {
              completeRegionalContractPayout(nextState, contract, actor);
              actionExecuted = true;
            } else if (res.changed) {
              actionExecuted = true;
            }
          }
          break;
        }

        case 'expire_regional_contracts':
        case 'expireRegionalContracts': {
          const regContracts = nextState.regionalContracts || (nextState as ExtendedGameState).gameState?.regionalContracts;
          if (regContracts) {
            for (const contract of Object.values(regContracts) as RegionalContract[]) {
              if (contract.status === 'available' || contract.status === 'active') {
                if (contract.turnsRemaining !== undefined) {
                  contract.turnsRemaining -= 1;
                  if (contract.turnsRemaining <= 0) {
                    contract.status = 'expired';
                    if (contract.assignedActorId) {
                      const activeMap = nextState.activeContractsByActor || (nextState as ExtendedGameState).gameState?.activeContractsByActor;
                      if (activeMap?.[contract.assignedActorId]) {
                        activeMap[contract.assignedActorId] = activeMap[contract.assignedActorId].filter((id: string) => id !== contract.id);
                      }
                      if (contract.penaltyOnFailure?.moneyDeduction) {
                        const assignedActor = nextState.actorsById?.[contract.assignedActorId];
                        if (assignedActor) {
                          assignedActor.money = Math.max(0, assignedActor.money - contract.penaltyOnFailure.moneyDeduction);
                        }
                      }
                    }
                  }
                }
              }
            }
            actionExecuted = true;
          }
          break;
        }

        // V9.7 (SECTION 20AO): a second 'start_infrastructure_project' label sat here and could never match (the
        // earlier case wins). With canonicalActionRoutingV97 on, payloads that name a project are routed here.
        case 'startInfrastructureProject': {
          const projectId = action.parameters?.projectId || action.item;
          const regionId = action.parameters?.regionId || action.targetRegion || actor?.currentRegion || 'NSW';
          if (projectId) {
            if (!nextState.infrastructureProjects) nextState.infrastructureProjects = {};
            let project = nextState.infrastructureProjects[projectId];
            if (!project) {
              project = {
                id: projectId,
                projectType: (action.parameters?.projectType as InfrastructureProjectType) || 'tech_innovation_park',
                title: (action.parameters?.title as string) || `Infrastructure ${projectId}`,
                description: (action.parameters?.description as string) || 'Regional Infrastructure Project',
                regionId,
                stateCode: (regionId as 'NSW' | 'VIC' | 'QLD' | 'WA' | 'SA' | 'TAS' | 'NT' | 'ACT') || 'NSW',
                requiredDevTier: 1,
                totalCost: action.price || action.parameters?.cost || 5000,
                laborTurnsRequired: action.parameters?.laborTurnsRequired || 5,
                currentLaborTurnsCompleted: 0,
                totalInvestedMoney: 0,
                status: 'under_construction',
                assignedWorkers: [actorId],
                providedBonuses: [],
                maintenanceCostPerTurn: 50
              };
              nextState.infrastructureProjects[projectId] = project;
            } else if (project.status === 'locked' || project.status === 'unlocked') {
              project.status = 'under_construction';
              if (!project.assignedWorkers.includes(actorId)) project.assignedWorkers.push(actorId);
            }
            actionExecuted = true;
          }
          break;
        }

        case 'contribute_infrastructure_labor':
        case 'contributeInfrastructureLabor': {
          const projectId = action.parameters?.projectId || action.item;
          const capitalAmount = action.investmentAmount || action.price || action.parameters?.capitalAmount || 0;
          const laborTurns = action.parameters?.laborTurns || 1;
          if (projectId && nextState.infrastructureProjects?.[projectId]) {
            const project = nextState.infrastructureProjects[projectId];
            if (project.status === 'under_construction' || project.status === 'unlocked') {
              if (capitalAmount > 0 && actor && actor.money >= capitalAmount) {
                actor.money -= capitalAmount;
                project.totalInvestedMoney = (project.totalInvestedMoney || 0) + capitalAmount;
              }
              project.currentLaborTurnsCompleted = (project.currentLaborTurnsCompleted || 0) + laborTurns;
              if (project.currentLaborTurnsCompleted >= project.laborTurnsRequired && project.totalInvestedMoney >= project.totalCost) {
                project.status = 'active';
                project.completionTurn = nextState.turn;
                const reg = project.regionId;
                if (reg) {
                  if (!nextState.regionalDevLevels) nextState.regionalDevLevels = {};
                  const currentDev = nextState.regionalDevLevels[reg] || {
                    regionId: reg,
                    tier: 0,
                    tierName: 'Untapped',
                    currentExp: 0,
                    expToNextTier: 500,
                    totalInvestedCapital: 0,
                    localEconomicMultiplier: 1.0,
                    standingBonusModifier: 1.0,
                    travelCostReductionPercent: 0,
                    unlockedInfrastructureIds: [],
                    activeRegionalBonuses: []
                  };
                  if (!currentDev.unlockedInfrastructureIds.includes(project.id)) {
                    currentDev.unlockedInfrastructureIds.push(project.id);
                  }
                  nextState.regionalDevLevels[reg] = currentDev;
                }
              }
              actionExecuted = true;
            }
          }
          break;
        }

        case 'complete_infrastructure_project':
        case 'completeInfrastructureProject': {
          const projectId = action.parameters?.projectId || action.item;
          if (projectId && nextState.infrastructureProjects?.[projectId]) {
            const project = nextState.infrastructureProjects[projectId];
            project.status = 'active';
            project.completionTurn = nextState.turn;
            const reg = project.regionId;
            if (reg) {
              if (!nextState.regionalDevLevels) nextState.regionalDevLevels = {};
              const currentDev = nextState.regionalDevLevels[reg] || {
                regionId: reg,
                tier: 0,
                tierName: 'Untapped',
                currentExp: 0,
                expToNextTier: 500,
                totalInvestedCapital: 0,
                localEconomicMultiplier: 1.0,
                standingBonusModifier: 1.0,
                travelCostReductionPercent: 0,
                unlockedInfrastructureIds: [],
                activeRegionalBonuses: []
              };
              if (!currentDev.unlockedInfrastructureIds.includes(project.id)) {
                currentDev.unlockedInfrastructureIds.push(project.id);
              }
              nextState.regionalDevLevels[reg] = currentDev;
            }
            actionExecuted = true;
          }
          break;
        }

        case 'upgrade_regional_dev_level':
        case 'upgradeRegionalDevLevel': {
          const reg = action.targetRegion || action.parameters?.regionId || action.parameters?.region || actor?.currentRegion || 'NSW';
          if (!nextState.regionalDevLevels) nextState.regionalDevLevels = {};
          const currentDev = nextState.regionalDevLevels[reg] || {
            regionId: reg,
            tier: 0,
            tierName: 'Untapped',
            currentExp: 0,
            expToNextTier: 500,
            totalInvestedCapital: 0,
            localEconomicMultiplier: 1.0,
            standingBonusModifier: 1.0,
            travelCostReductionPercent: 0,
            unlockedInfrastructureIds: [],
            activeRegionalBonuses: []
          };
          currentDev.tier = Math.min(5, currentDev.tier + 1);
          currentDev.tierName = currentDev.tier === 1 ? 'Developing' : currentDev.tier === 2 ? 'Established' : currentDev.tier === 3 ? 'Advanced' : currentDev.tier === 4 ? 'Metropolitan' : 'Apex Hub';
          currentDev.localEconomicMultiplier = Number((1.0 + 0.1 * currentDev.tier).toFixed(2));
          currentDev.standingBonusModifier = Number((1.0 + 0.05 * currentDev.tier).toFixed(2));
          currentDev.expToNextTier = Math.round(currentDev.expToNextTier * 1.5);
          nextState.regionalDevLevels[reg] = currentDev;
          actionExecuted = true;
          break;
        }

        case 'apply_regional_bonus':
        case 'applyRegionalBonus': {
          const reg = action.targetRegion || action.parameters?.targetRegion || action.parameters?.regionId || actor?.currentRegion || 'NSW';
          const bonus: RegionalBonus = {
            id: action.parameters?.bonusId || `bonus_${nextState.turn}_${Math.floor(globalRngRegistry.draw('World') * 1000)}`,
            bonusType: action.parameters?.bonusType || 'income_boost',
            targetRegion: reg,
            magnitude: action.parameters?.magnitude ?? 0.15,
            durationTurns: action.parameters?.durationTurns ?? 5,
            sourceType: action.parameters?.sourceType || 'dev_level',
            sourceId: action.parameters?.sourceId || actorId
          };
          if (!nextState.regionalDevLevels) nextState.regionalDevLevels = {};
          const currentDev = nextState.regionalDevLevels[reg] || {
            regionId: reg,
            tier: 0,
            tierName: 'Untapped',
            currentExp: 0,
            expToNextTier: 500,
            totalInvestedCapital: 0,
            localEconomicMultiplier: 1.0,
            standingBonusModifier: 1.0,
            travelCostReductionPercent: 0,
            unlockedInfrastructureIds: [],
            activeRegionalBonuses: []
          };
          if (!currentDev.activeRegionalBonuses) currentDev.activeRegionalBonuses = [];
          currentDev.activeRegionalBonuses.push(bonus);
          nextState.regionalDevLevels[reg] = currentDev;
          actionExecuted = true;
          break;
        }

        // Phase 5: Expeditions & Artifact Relics
        // V9.7 (SECTION 20AO): a second 'start_expedition' label sat here and could never match. With
        // canonicalActionRoutingV97 on, payloads naming an expeditionTargets entry are routed here.
        case 'startExpedition': {
          const targetId = action.parameters?.targetId;
          if (targetId && nextState.expeditionTargets?.[targetId] && actor) {
            const target = nextState.expeditionTargets[targetId];
            if (target.externalTerritoryId && actor.currentRegion !== target.externalTerritoryId && (actor.currentRegion === 'SYD' || (EXTERNAL_TERRITORIES && EXTERNAL_TERRITORIES[actor.currentRegion] && actor.currentRegion !== target.externalTerritoryId))) {
              break;
            }
            // Phase 0: External territory expedition launch validation
            const prepCost = calculateExpeditionPrepCost(target);
            if (actor.money >= prepCost) {
              actor.money -= prepCost;
              const expId = `exp_${targetId}_${nextState.day}_${actorId}`;
              if (!nextState.activeExpeditions) nextState.activeExpeditions = {};
              const currentTurnNum = typeof nextState.turn === 'number' ? nextState.turn : (typeof nextState.turnCounter === 'number' ? nextState.turnCounter : (nextState.day || 1));
              nextState.activeExpeditions[expId] = {
                id: expId,
                expeditionTargetId: targetId,
                actorId,
                teamId,
                startTurn: currentTurnNum,
                endTurn: currentTurnNum + target.baseDurationTurns,
                currentTurn: currentTurnNum,
                status: 'preparing',
                riskChoice: (action.parameters?.riskChoice as ExpeditionRiskChoice) || 'balanced',
                logEntries: [{
                  turn: currentTurnNum,
                  eventType: 'departure',
                  description: `Expedition departed for ${target.name}`,
                  riskRoll: 0,
                  outcomeDelta: {}
                }],
                collectedRelics: [],
                collectedMoney: 0,
                standingDelta: 0
              };
              actor.actionsUsedThisTurn = (actor.actionsUsedThisTurn || 0) + getActionPointCost(action.type, actor, gameSettings);
              actionExecuted = true;
            }
          }
          break;
        }

        case 'start_narrative_story_leg':
        case 'START_NARRATIVE_STORY_LEG':
        case 'startNarrativeStoryLeg': {
          const campaignId = action.parameters?.campaignId || PRIMARY_3LEG_EXPEDITION_CAMPAIGN.id;
          const campaigns = nextState.expeditionCampaigns || getBuiltinExpeditionCampaigns();
          const campaign = campaigns[campaignId] || PRIMARY_3LEG_EXPEDITION_CAMPAIGN;
          const targetId = action.parameters?.targetId || 'site_antarctic_vault';
          
          if (actor) {
            const expId = `exp_story_${campaignId}_${nextState.day}_${actorId}`;
            if (!nextState.activeExpeditions) nextState.activeExpeditions = {};
            const currentTurnNum = typeof nextState.turn === 'number' ? nextState.turn : (typeof nextState.turnCounter === 'number' ? nextState.turnCounter : (nextState.day || 1));
            
            const exp: ExpeditionLog = {
              id: expId,
              expeditionTargetId: targetId,
              actorId,
              teamId,
              startTurn: currentTurnNum,
              endTurn: currentTurnNum + (campaign.legs[0]?.distanceTurns || 3),
              currentTurn: currentTurnNum,
              status: 'exploring',
              riskChoice: (action.parameters?.riskChoice as ExpeditionRiskChoice) || 'balanced',
              logEntries: [{
                turn: currentTurnNum,
                eventType: 'departure',
                description: `Started Narrative Story Campaign Leg 1: ${campaign.legs[0]?.title || campaign.title}`,
                riskRoll: 0,
                outcomeDelta: {}
              }],
              collectedRelics: [],
              collectedMoney: 0,
              standingDelta: 0,
              campaignId,
              currentLeg: 1,
              pendingBeat: null,
              completedBeatIds: [],
              narrativeFlags: {}
            };

            // Evaluate depart beat
            const departBeat = checkExpeditionBeatTrigger(exp, campaign, 'depart', 1, 0);
            if (departBeat) {
              exp.status = 'fork_pending';
              exp.pendingBeat = departBeat;
              recordExpeditionForkBranch(nextState, expId, departBeat.id, 'depart', departBeat.title);
            }

            nextState.activeExpeditions[expId] = exp;
            actor.actionsUsedThisTurn = (actor.actionsUsedThisTurn || 0) + getActionPointCost(action.type, actor, gameSettings);
            actionExecuted = true;
          }
          break;
        }

        case 'set_expedition_risk':
        case 'setExpeditionRisk': {
          const expId = action.parameters?.expeditionId || action.parameters?.expeditionLogId || action.payload?.expeditionId || (action as FlexibleAction).data?.expeditionId || (Object.keys(nextState.activeExpeditions || {}).length === 1 ? Object.keys(nextState.activeExpeditions || {})[0] : undefined);
          const newRiskChoice = action.parameters?.newRiskChoice as ExpeditionRiskChoice;
          if (expId && newRiskChoice && nextState.activeExpeditions?.[expId]) {
            nextState.activeExpeditions[expId].riskChoice = newRiskChoice;
            actionExecuted = true;
          }
          break;
        }

        case 'resolve_expedition_beat_choice':
        case 'RESOLVE_EXPEDITION_BEAT_CHOICE':
        case 'resolveExpeditionBeatChoice':
        case 'resolve_expedition_beat':
        case 'RESOLVE_EXPEDITION_BEAT':
        case 'advance_story_choice':
        case 'ADVANCE_STORY_CHOICE':
        case 'resolve_story_outcome':
        case 'RESOLVE_STORY_OUTCOME': {
          const actAny = action as FlexibleAction;
          const expId = (action.parameters?.expeditionId as string) || (action.parameters?.expeditionLogId as string) || (actAny.payload?.expeditionId as string) || (actAny.data?.expeditionId as string) || (Object.keys(nextState.activeExpeditions || {}).length === 1 ? Object.keys(nextState.activeExpeditions || {})[0] : undefined);
          const choiceId = (action.parameters?.choiceId as string) || (actAny.payload?.choiceId as string);
          const directChoice = action.parameters?.choice as ExpeditionBeatChoice | undefined;
          const actorObj = nextState.actorsById?.[String(actorId)] || (actorId === 'player' ? nextState.player : nextState.aiPlayer);

          if (expId && nextState.activeExpeditions?.[expId]) {
            const exp = nextState.activeExpeditions[expId];
            const beat = exp.pendingBeat;
            let choice = directChoice;

            if (!choice && beat && beat.choices.length > 0) {
              choice = beat.choices.find(c => c.id === choiceId) || beat.choices[0];
            }

            if (choice) {
              // 1. Requirements Check
              const reqCheck = checkExpeditionBeatChoiceRequirements(nextState, actorId, expId, choice);
              if (!reqCheck.satisfied) {
                break;
              }

              // 2. Deterministic Outcome Selection (drawGameplayRandom('Expedition'))
              let chosenOutcome: ExpeditionOutcomeDelta = choice.outcome || {};
              let roll = 0;
              if (choice.isProbabilistic) {
                roll = drawGameplayRandom('Expedition');
                const prob = choice.successProbability ?? 0.5;
                if (roll <= prob) {
                  chosenOutcome = choice.successOutcome || choice.outcome || {};
                } else {
                  chosenOutcome = choice.failureOutcome || choice.outcome || {};
                }
              }

              let supplyLoss = 0;
              let moneyGained = 0;
              let standingGained = 0;

              if (actorObj) {
                // Supply Delta & Actor Condition recalculation
                if (chosenOutcome.suppliesDelta !== undefined) {
                  if (chosenOutcome.suppliesDelta < 0) supplyLoss = Math.abs(chosenOutcome.suppliesDelta);
                  const maxSupp = actorObj.maxSupplies ?? 100;
                  actorObj.currentSupplies = Math.max(0, Math.min(maxSupp, (actorObj.currentSupplies ?? 100) + chosenOutcome.suppliesDelta));
                  actorObj.condition = calculateActorConditionState(actorObj.currentSupplies, maxSupp);
                }
                if (chosenOutcome.moneyDelta !== undefined) {
                  if (chosenOutcome.moneyDelta > 0) {
                    moneyGained = chosenOutcome.moneyDelta;
                    exp.collectedMoney = (exp.collectedMoney || 0) + moneyGained;
                  }
                  actorObj.money = Math.max(0, (actorObj.money ?? 0) + chosenOutcome.moneyDelta);
                }
                if (chosenOutcome.standingDelta !== undefined) {
                  if (chosenOutcome.standingDelta > 0) {
                    standingGained = chosenOutcome.standingDelta;
                    exp.standingDelta = (exp.standingDelta || 0) + standingGained;
                  }
                  if (exp.expeditionTargetId) {
                    const target = nextState.expeditionTargets?.[exp.expeditionTargetId];
                    if (target?.externalTerritoryId) {
                      nextState.standingPerActor = modifyActorRegionalStanding(
                        nextState.standingPerActor || {},
                        actorId,
                        target.externalTerritoryId,
                        chosenOutcome.standingDelta
                      );
                    }
                  }
                }
                if (chosenOutcome.acquiredRelicId || chosenOutcome.relicRewardId) {
                  const relicId = chosenOutcome.acquiredRelicId || chosenOutcome.relicRewardId;
                  const relic = PRESET_RELIC_ITEMS.find(r => r.id === relicId);
                  if (relic) {
                    if (!exp.collectedRelics) exp.collectedRelics = [];
                    exp.collectedRelics.push(relic);
                    if (!nextState.relicInventoryByActor) nextState.relicInventoryByActor = {};
                    if (!nextState.relicInventoryByActor[exp.actorId]) nextState.relicInventoryByActor[exp.actorId] = [];
                    nextState.relicInventoryByActor[exp.actorId].push(relic);
                  }
                }

                // Flags
                if (!exp.narrativeFlags) exp.narrativeFlags = {};
                if (chosenOutcome.setFlag) exp.narrativeFlags[chosenOutcome.setFlag] = true;
                if (chosenOutcome.clearFlag) exp.narrativeFlags[chosenOutcome.clearFlag] = false;

                // Campaign Leg Advancement
                if (chosenOutcome.nextLegNumber && chosenOutcome.nextLegNumber > (exp.currentLeg || 1)) {
                  exp.currentLeg = chosenOutcome.nextLegNumber as 1 | 2 | 3;
                  exp.currentTurn = 1;
                }

                // Risk Profile Change
                const newRisk = choice.riskChoiceOverride || chosenOutcome.newRiskChoice;
                if (newRisk) {
                  exp.riskChoice = newRisk;
                }

                // Status Override
                if (chosenOutcome.statusOverride) {
                  exp.status = chosenOutcome.statusOverride;
                }

                // Forced Retreat Check
                if (actorObj.currentSupplies <= 0 || actorObj.condition === 'critical' || chosenOutcome.forceRetreat) {
                  exp.status = 'aborted';
                  actorObj.currentRegion = actorObj.committedOriginRegion || 'NSW';
                  actorObj.activeJourney = null;
                  actorObj.committedStayTurnsLeft = 0;
                  actorObj.committedOriginRegion = null;
                  actorObj.currentSupplies = Math.max(actorObj.currentSupplies || 0, 10);
                  actorObj.condition = 'strained';
                  actorObj.lastRetreatReason = `Forced retreat: Supplies exhausted or critical hazard in story choice.`;
                } else {
                  exp.status = 'exploring';
                }
                if (exp.status !== 'aborted') {
                  exp.status = 'exploring';
                }
              }

              // Replay Branch Recording
              if (beat) {
                recordExpeditionForkBranch(nextState, expId, beat.id, choice.id, choice.title || choice.id);
                if (!exp.completedBeatIds) exp.completedBeatIds = [];
                exp.completedBeatIds.push(beat.id);
              }

              // Log Entry
              exp.logEntries.push({
                turn: nextState.turn || nextState.day || 1,
                eventType: 'risk_decision',
                description: chosenOutcome.logMessage || `${choice.title}: Applied outcome deltas.`,
                riskRoll: roll,
                outcomeDelta: {
                  healthOrDurabilityLoss: supplyLoss,
                  moneyGained,
                  standingGained
                }
              });

              exp.pendingBeat = null;
              actionExecuted = true;
            }
          }
          break;
        }

        case 'advance_expedition_day':
        case 'ADVANCE_EXPEDITION_DAY':
        case 'advanceExpeditionDay': {
          const expId = action.parameters?.expeditionId || action.parameters?.expeditionLogId;
          const exp = expId ? nextState.activeExpeditions?.[expId] : (nextState.expeditionRun?.activeRun || Object.values(nextState.activeExpeditions || {})[0]);
          if (exp) {
            // Gate mid-match expedition advancement if status is fork_pending
            if (exp.status === 'fork_pending') {
              break;
            }
            exp.currentTurn = (exp.currentTurn || 1) + 1;
            if (nextState.expeditionRun) {
              nextState.expeditionRun.currentLeg = exp.currentLeg || 1;
              nextState.expeditionRun.pendingBeat = exp.pendingBeat || null;
            }
            const mode = nextState.expeditionRun?.mode || 'standalone_solo';
            const modeDef = EXPEDITION_MODE_REGISTRY[mode];
            if (modeDef?.consumesMatchDays) {
              nextState.day = (nextState.day || 1) + 1;
              if (nextState.gameState) {
                nextState.gameState.day = nextState.day;
              }
            }
            actionExecuted = true;
          }
          break;
        }

        case 'resolve_expedition_node':
        case 'resolveExpeditionNode': {
          const expId = action.parameters?.expeditionId;
          if (expId && nextState.activeExpeditions?.[expId]) {
            const exp = nextState.activeExpeditions[expId];
            if (exp.status === 'fork_pending') {
              break;
            }
            const target = nextState.expeditionTargets?.[exp.expeditionTargetId];
            
            // Phase 4 Check: Check if campaign narrative beat is triggered
            const campaign = exp.campaignId ? (nextState.expeditionCampaigns?.[exp.campaignId] || PRIMARY_3LEG_EXPEDITION_CAMPAIGN) : undefined;
            if (campaign) {
              const dayBeat = checkExpeditionBeatTrigger(exp, campaign, 'day', exp.currentTurn, target?.dangerRating || 0);
              if (dayBeat) {
                exp.status = 'fork_pending';
                exp.pendingBeat = dayBeat;
                if (nextState.expeditionRun) {
                  nextState.expeditionRun.pendingBeat = dayBeat;
                }
                recordExpeditionForkBranch(nextState, expId, dayBeat.id, 'trigger_day', dayBeat.title);
                actionExecuted = true;
                break;
              }
            }

            if (exp.status === 'preparing' || exp.status === 'in_transit' || exp.status === 'exploring') {
              const riskChoice = exp.riskChoice || 'balanced';
              const profile = EXPEDITION_RISK_PROFILES[riskChoice] || EXPEDITION_RISK_PROFILES['balanced'];
              
              const roll = drawGameplayRandom('Expedition');
              const baseDanger = target ? target.dangerRating / 10 : 0.3;
              const dangerThreshold = Math.max(0.05, Math.min(0.95, baseDanger + profile.dangerThresholdModifier));
              const success = roll >= dangerThreshold;
              exp.currentTurn += 1;

              const currentMode = nextState.expeditionRun?.mode || 'standalone_solo';
              const modeDef = EXPEDITION_MODE_REGISTRY[currentMode];
              if (modeDef?.consumesMatchDays) {
                nextState.day = (nextState.day || 1) + 1;
                if (nextState.gameState) {
                  nextState.gameState.day = nextState.day;
                }
              }

              if (nextState.expeditionRun) {
                nextState.expeditionRun.active = true;
                nextState.expeditionRun.activeRun = exp;
                nextState.expeditionRun.currentLeg = exp.currentLeg || 1;
                nextState.expeditionRun.supplies = actor ? (actor.currentSupplies ?? 100) : nextState.expeditionRun.supplies;
                nextState.expeditionRun.condition = actor ? (actor.condition as unknown as "critical" | "healthy" | "strained") : nextState.expeditionRun.condition;
              }

              // Deduct node supply burn
              const baseNodeSupply = 10 * (target ? target.dangerRating : 1);
              const nodeSupplyBurn = Math.round(baseNodeSupply * profile.supplyBurnMultiplier);
              if (actor) {
                actor.currentSupplies = Math.max(0, (actor.currentSupplies ?? 100) - nodeSupplyBurn);
                actor.condition = calculateActorConditionState(actor.currentSupplies, actor.maxSupplies || 100);
              }

              let moneyGained = 0;
              let standingGained = 0;
              let healthOrDurabilityLoss = 0;

              if (success) {
                exp.status = exp.currentTurn >= exp.endTurn ? 'completed' : 'exploring';

                let yieldMultiplier = 1.0;
                if (target && target.externalTerritoryId && EXTERNAL_TERRITORIES?.[target.externalTerritoryId]) {
                  yieldMultiplier = EXTERNAL_TERRITORIES[target.externalTerritoryId].yieldMultiplier ?? 1.0;
                }

                const dangerRating = target ? target.dangerRating : 1;
                moneyGained = Math.round(5000 * (1.0 + 0.40 * (dangerRating - 1)) * yieldMultiplier * profile.rewardMultiplier);
                standingGained = Math.round(5 * (1.0 + 0.30 * (dangerRating - 1)) * yieldMultiplier * profile.rewardMultiplier);

                exp.collectedMoney += moneyGained;
                exp.standingDelta += standingGained;

                if (target && target.potentialRelics && target.potentialRelics.length > 0 && exp.collectedRelics.length === 0) {
                  const alreadyCollected = new Set(exp.collectedRelics.map(r => r.id));
                  const discoveryResult = rollRelicDiscovery(
                    target.potentialRelics,
                    dangerRating,
                    profile.rewardMultiplier,
                    alreadyCollected
                  );

                  if (discoveryResult.relic) {
                    const relic = discoveryResult.relic;
                    exp.collectedRelics.push(relic);
                    if (!nextState.relicInventoryByActor) nextState.relicInventoryByActor = {};
                    if (!nextState.relicInventoryByActor[exp.actorId]) nextState.relicInventoryByActor[exp.actorId] = [];
                    nextState.relicInventoryByActor[exp.actorId].push(relic);
                  }
                }

                // Check Arrival Narrative Beat Hook
                if (campaign && exp.status === 'completed') {
                  const arriveBeat = checkExpeditionBeatTrigger(exp, campaign, 'arrive', exp.currentTurn, target?.dangerRating || 0);
                  if (arriveBeat) {
                    exp.status = 'fork_pending';
                    exp.pendingBeat = arriveBeat;
                    recordExpeditionForkBranch(nextState, expId, arriveBeat.id, 'trigger_arrive', arriveBeat.title);
                  }
                }

                if (exp.status === 'completed') {
                  const durationTurns = target ? target.baseDurationTurns : 1;
                  const completionBonus = Math.round(moneyGained * durationTurns * 0.50);
                  exp.collectedMoney += completionBonus;

                  if (actor) {
                    actor.money += exp.collectedMoney;
                  }

                  if (target && target.externalTerritoryId && exp.standingDelta) {
                    nextState.standingPerActor = modifyActorRegionalStanding(
                      nextState.standingPerActor || {},
                      exp.actorId,
                      target.externalTerritoryId,
                      exp.standingDelta
                    );
                  }
                }
              } else {
                exp.status = 'failed';
                const baseLoss = 15 * (target ? target.dangerRating : 1);
                healthOrDurabilityLoss = Math.round(baseLoss * profile.hazardSeverityMultiplier);
                if (actor) {
                  actor.currentSupplies = Math.max(0, (actor.currentSupplies ?? 100) - healthOrDurabilityLoss);
                  actor.condition = calculateActorConditionState(actor.currentSupplies, actor.maxSupplies || 100);
                }

                // Check Hazard Narrative Beat Hook
                if (campaign) {
                  const hazardBeat = checkExpeditionBeatTrigger(exp, campaign, 'hazard', exp.currentTurn, target?.dangerRating || 0);
                  if (hazardBeat) {
                    exp.status = 'fork_pending';
                    exp.pendingBeat = hazardBeat;
                    recordExpeditionForkBranch(nextState, expId, hazardBeat.id, 'trigger_hazard', hazardBeat.title);
                  }
                }
              }

              // Forced retreat check
              if (actor && (actor.currentSupplies <= 0 || actor.condition === 'critical')) {
                exp.status = 'aborted';
                actor.currentRegion = actor.committedOriginRegion || 'NSW';
                actor.activeJourney = null;
                actor.committedStayTurnsLeft = 0;
                actor.committedOriginRegion = null;
                actor.currentSupplies = Math.max(actor.currentSupplies || 0, 10);
                actor.condition = 'strained';
                actor.lastRetreatReason = `Forced retreat: Supplies exhausted or critical hazard in ${target?.name || 'expedition'}.`;
              }

              exp.logEntries.push({
                turn: nextState.turn,
                eventType: success ? 'relic_discovered' : 'failure',
                description: success ? `Advanced expedition step (${riskChoice} risk).` : `Encountered hazard on expedition (${riskChoice} risk).`,
                riskRoll: roll,
                outcomeDelta: {
                  moneyGained,
                  standingGained,
                  healthOrDurabilityLoss
                }
              });
              actionExecuted = true;
            }
          }
          break;
        }

        case 'BUY_SUPPLIES':
        case 'buy_supplies':
        case 'buySupplies': {
          if (actor) {
            const actAny = action as FlexibleAction;
            const amount = action.parameters?.amount || actAny.amount || (typeof actAny.payload === 'number' ? actAny.payload : actAny.payload?.amount || 0);
            const costPerUnit = action.parameters?.costPerUnit ?? actAny.payload?.costPerUnit ?? 10;
            const totalCost = action.parameters?.totalCost ?? actAny.payload?.totalCost ?? (amount * costPerUnit);
            if (actor.money >= totalCost) {
              actor.money -= totalCost;
              const maxSupp = actor.maxSupplies ?? 100;
              actor.currentSupplies = Math.min(maxSupp, (actor.currentSupplies ?? 100) + amount);
              actor.condition = calculateActorConditionState(actor.currentSupplies, maxSupp);
              if (nextState.player && (actorId === 'player' || actorId === nextState.player.id)) {
                nextState.player = actor;
              }
              actionExecuted = true;
            }
          }
          break;
        }

        case 'CONSUME_SUPPLIES':
        case 'consume_supplies':
        case 'consumeSupplies': {
          if (actor) {
            const actAny = action as FlexibleAction;
            const amount = action.parameters?.amount || actAny.amount || (typeof actAny.payload === 'number' ? actAny.payload : actAny.payload?.amount || 0);
            const maxSupp = actor.maxSupplies ?? 100;
            actor.currentSupplies = Math.max(0, (actor.currentSupplies ?? 100) - amount);
            actor.condition = calculateActorConditionState(actor.currentSupplies, maxSupp);
            if (nextState.player && (actorId === 'player' || actorId === nextState.player.id)) {
              nextState.player = actor;
            }
            actionExecuted = true;
          }
          break;
        }

        case 'SET_CONDITION':
        case 'set_condition':
        case 'setCondition': {
          if (actor) {
            const actAny = action as FlexibleAction;
            const cond = action.parameters?.condition || actAny.condition || (typeof actAny.payload === 'string' ? actAny.payload : actAny.payload?.condition);
            if (cond) {
              actor.condition = cond as ActorConditionState;
              if (nextState.player && (actorId === 'player' || actorId === nextState.player.id)) {
                nextState.player = actor;
              }
              actionExecuted = true;
            }
          }
          break;
        }

        case 'TRIGGER_FORCED_RETREAT':
        case 'trigger_forced_retreat':
        case 'triggerForcedRetreat': {
          if (actor) {
            const actAny = action as FlexibleAction;
            const origin = action.parameters?.originRegion || actAny.originRegion || (typeof actAny.payload === 'string' ? actAny.payload : actAny.payload?.originRegion) || actor.committedOriginRegion || 'NSW';
            const reason = action.parameters?.reason || actAny.reason || actAny.payload?.reason || 'Forced retreat triggered';
            actor.currentRegion = origin;
            actor.activeJourney = null;
            actor.committedStayTurnsLeft = 0;
            actor.committedOriginRegion = null;
            actor.currentSupplies = Math.max(actor.currentSupplies ?? 0, 10);
            actor.condition = 'strained';
            actor.lastRetreatReason = reason;
            if (nextState.player && (actorId === 'player' || actorId === nextState.player.id)) {
              nextState.player = actor;
            }
            actionExecuted = true;
          }
          break;
        }

        case 'RESTOCK_SUPPLIES':
        case 'restock_supplies':
        case 'restockSupplies': {
          if (actor) {
            const actAny = action as FlexibleAction;
            const maxSupp = actor.maxSupplies ?? 100;
            const amount = action.parameters?.amount || actAny.amount || (typeof actAny.payload === 'number' ? actAny.payload : actAny.payload?.amount ?? (maxSupp - (actor.currentSupplies ?? 0)));
            actor.currentSupplies = Math.min(maxSupp, (actor.currentSupplies ?? 100) + amount);
            actor.condition = calculateActorConditionState(actor.currentSupplies, maxSupp);
            if (nextState.player && (actorId === 'player' || actorId === nextState.player.id)) {
              nextState.player = actor;
            }
            actionExecuted = true;
          }
          break;
        }

        case 'equip_relic':
        case 'equipRelic': {
          const relicId = action.parameters?.relicId;
          const slot = (action.parameters?.slot as RelicSlot) || 'accessory';
          if (relicId && actor) {
            const inventory = nextState.relicInventoryByActor?.[actorId] || [];
            const relic = inventory.find(r => r.id === relicId);
            if (relic) {
              if (!nextState.equippedRelicsByActor) nextState.equippedRelicsByActor = {};
              if (!nextState.equippedRelicsByActor[actorId]) {
                nextState.equippedRelicsByActor[actorId] = { accessory: null, tool: null, blueprint: null, artifact: null };
              }
              nextState.equippedRelicsByActor[actorId][slot] = relic;
              actionExecuted = true;
            }
          }
          break;
        }

        case 'unequip_relic':
        case 'unequipRelic': {
          const slot = (action.parameters?.slot as RelicSlot) || action.parameters?.relicSlot;
          const relicId = action.parameters?.relicId;
          const validSlots = ['accessory', 'tool', 'blueprint', 'artifact'];
          if (actor) {
            if (!nextState.equippedRelicsByActor) nextState.equippedRelicsByActor = {};
            const currentEquipped = nextState.equippedRelicsByActor[actorId] || { accessory: null, tool: null, blueprint: null, artifact: null };
            if (slot && validSlots.includes(slot) && currentEquipped[slot]) {
              currentEquipped[slot] = null;
              nextState.equippedRelicsByActor[actorId] = currentEquipped;
              actionExecuted = true;
            } else if (relicId) {
              for (const s of validSlots as RelicSlot[]) {
                if (currentEquipped[s]?.id === relicId) {
                  currentEquipped[s] = null;
                  actionExecuted = true;
                }
              }
              nextState.equippedRelicsByActor[actorId] = currentEquipped;
            }
          }
          break;
        }

        case 'resolve_crisis_choice':
        case 'resolveCrisisChoice': {
          const crisisId = action.parameters?.crisisId || action.parameters?.crisisChainId;
          const choiceId = action.parameters?.choiceId;
          if (crisisId && choiceId) {
            const crisisState = nextState.crisisChainState || (nextState as ExtendedGameState).gameState?.crisisChainState;
            if (crisisState && crisisState.activeCrisisChains) {
              const chainIndex = crisisState.activeCrisisChains.findIndex((c: CrisisChain) => c.id === crisisId);
              if (chainIndex >= 0) {
                const chain = crisisState.activeCrisisChains[chainIndex];
                const stage = chain.stages[chain.currentStageIndex];
                if (stage) {
                  const choice = stage.choices.find((c: CrisisChoice) => c.id === choiceId);
                  if (choice && actor) {
                    if (choice.costMoney > 0 && actor.money >= choice.costMoney) {
                      actor.money -= choice.costMoney;
                    }
                    const isSuccess = drawGameplayRandom('RandomEvents') <= choice.successProbability;
                    const outcomeCons = (isSuccess ? choice?.successConsequences : choice?.failureConsequences) || {};
                    
                    if (choice.stabilityDelta) {
                      if (!nextState.publicStabilityState) nextState.publicStabilityState = createDefaultPublicStabilityState();
                      nextState.publicStabilityState.nationalStability = Math.min(100, Math.max(0, nextState.publicStabilityState.nationalStability + choice.stabilityDelta));
                    }
                    
                    if (outcomeCons.resolvedStage || (outcomeCons.resolvedStage === undefined && isSuccess)) {
                      chain.status = 'resolved';
                      chain.activeStageId = null;
                    } else if (outcomeCons.escalateCrisis && stage.nextStageOnFailure) {
                      const nextIdx = chain.stages.findIndex((s: CrisisStage) => s.id === stage.nextStageOnFailure);
                      if (nextIdx >= 0) {
                        chain.currentStageIndex = nextIdx;
                        chain.activeStageId = chain.stages[nextIdx].id;
                      }
                    }
                    if (!crisisState.history) crisisState.history = [];
                    crisisState.history.push({
                      crisisId,
                      stageId: stage.id,
                      turn: nextState.day || nextState.turnCounter || 1,
                      outcome: isSuccess ? 'success' : 'failure'
                    });
                    actionExecuted = true;
                  }
                }
              }
            }
          }
          break;
        }

        // V9.7 (SECTION 20AO): a second 'mitigate_crisis' label sat here and could never match. With
        // canonicalActionRoutingV97 on, payloads naming a crisis are routed here.
        case 'mitigateCrisis': {
          const crisisId = action.parameters?.crisisId || action.parameters?.crisisChainId;
          const cost = Math.max(0, action.price ?? action.parameters?.cost ?? 5000);
          const stabilityBoost = action.parameters?.stabilityBoost || 10;
          if (actor && actor.money >= cost) {
            actor.money -= cost;
            if (!nextState.publicStabilityState) {
              nextState.publicStabilityState = createDefaultPublicStabilityState();
            }
            nextState.publicStabilityState.nationalStability = Math.min(
              100,
              nextState.publicStabilityState.nationalStability + stabilityBoost
            );
            if (crisisId && nextState.crisisChainState?.activeCrisisChains) {
              const chain = nextState.crisisChainState.activeCrisisChains.find((c: CrisisChain) => c.id === crisisId);
              if (chain) {
                const stage = chain.stages[chain.currentStageIndex];
                if (stage && stage.remainingTurns !== undefined) {
                  stage.remainingTurns += 2;
                }
              }
            }
            actionExecuted = true;
          }
          break;
        }

        case 'GAIN_CAREER_XP': {
          const currentProfile = nextState.careerProfile || (nextState as ExtendedGameState).gameState?.careerProfile || createDefaultCareerProfile(actorId);
          const amount = action.payload?.amount || action.parameters?.amount || 0;
          const newXP = currentProfile.totalXP + amount;
          const newLevel = Math.floor(newXP / 1000) + 1;
          const currentTurn = nextState.turnCounter || nextState.day || 1;
          const recordIndex = (currentProfile.history?.length || 0) + 1;
          const actionSource = action.payload?.source || action.parameters?.source || 'gameplay';
          const newRecordId = `xp_t${currentTurn}_idx${recordIndex}_${actionSource}`;
          const FIXED_EPOCH = 1704067200000;
          const deterministicTime = new Date(FIXED_EPOCH + (currentTurn - 1) * 86400000).toISOString();
          const newRecord: CareerXPRecord = {
            id: newRecordId,
            timestamp: deterministicTime,
            turn: currentTurn,
            amount,
            source: actionSource,
            description: action.payload?.description || action.parameters?.description || 'Earned XP',
          };
          currentProfile.totalXP = newXP;
          currentProfile.level = newLevel;
          if (!currentProfile.history) currentProfile.history = [];
          currentProfile.history.push(newRecord);
          nextState.careerProfile = currentProfile;
          if ((nextState as unknown as Record<string, unknown>).gameState) ((nextState as unknown as Record<string, Record<string, unknown>>).gameState as Record<string, unknown>).careerProfile = currentProfile;
          actionExecuted = true;
          break;
        }

        case 'UNLOCK_ACHIEVEMENT': {
          const currentProfile = nextState.careerProfile || (nextState as ExtendedGameState).gameState?.careerProfile || createDefaultCareerProfile(actorId);
          const achievementId = action.payload?.achievementId || action.parameters?.achievementId;
          const turnNumber = action.payload?.turn ?? action.parameters?.turn ?? nextState.day ?? nextState.turnCounter ?? 1;
          if (achievementId && currentProfile.achievements) {
            const achList = Array.isArray(currentProfile.achievements) ? currentProfile.achievements : Object.values(currentProfile.achievements);
            const targetAch = achList.find((a: any) => a && (a.id === achievementId || a === achievementId));
            if (targetAch) {
              const FIXED_EPOCH = 1704067200000;
              const deterministicTime = new Date(FIXED_EPOCH + (turnNumber - 1) * 86400000).toISOString();
              targetAch.unlocked = true;
              targetAch.unlockedAtTurn = turnNumber;
              targetAch.unlockedAtTimestamp = deterministicTime;
              if (targetAch.progress) targetAch.progress.current = targetAch.progress.target;
              nextState.careerProfile = currentProfile;
              if ((nextState as ExtendedGameState).gameState) (nextState as ExtendedGameState).gameState.careerProfile = currentProfile;
              actionExecuted = true;
            }
          }
          break;
        }

        case 'use_relic_ability':
        case 'useRelicAbility': {
          const relicId = action.parameters?.relicId;
          if (relicId && actor) {
            const equippedMap = nextState.equippedRelicsByActor?.[actorId];
            const relic = equippedMap ? (Object.values(equippedMap).find((r: any) => r?.id === relicId) as RelicRewardItem | null) : null;
            if (relic && relic.activeAbility && relic.activeAbility.currentCooldown === 0) {
              if (relic.activeAbility.effectPayload.instantMoney) {
                actor.money += relic.activeAbility.effectPayload.instantMoney;
              }
              if (relic.activeAbility.effectPayload.standingBoost && actor.currentRegion) {
                if (!nextState.standingPerActor) nextState.standingPerActor = {};
                if (!nextState.standingPerActor[actorId]) nextState.standingPerActor[actorId] = {};
                const curStanding = nextState.standingPerActor[actorId][actor.currentRegion] || 0;
                nextState.standingPerActor[actorId][actor.currentRegion] = curStanding + relic.activeAbility.effectPayload.standingBoost;
              }
              relic.activeAbility.currentCooldown = relic.activeAbility.cooldownTurns;
              actionExecuted = true;
            }
          }
          break;
        }

        case 'abort_expedition':
        case 'abortExpedition': {
          const expId = action.parameters?.expeditionId;
          if (expId && nextState.activeExpeditions?.[expId]) {
            nextState.activeExpeditions[expId].status = 'aborted';
            nextState.activeExpeditions[expId].logEntries.push({
              turn: nextState.turn,
              eventType: 'failure',
              description: 'Expedition aborted by actor.',
              riskRoll: 0,
              outcomeDelta: {}
            });
            actionExecuted = true;
          }
          break;
        }

        // Phase 6: Time-Travel & Replay Branching
        case 'create_replay_branch':
        case 'createReplayBranch': {
          const parentId = action.parameters?.parentBranchId || 'root';
          const fromEventIdx = action.parameters?.fromEventIndex || 0;
          const newBranchId = (action.parameters?.newBranchId as string) || nextBranchId(globalDeterministicCounters, 'branch');
          const branchName = (action.parameters?.branchName as string) || `Branch at Event #${fromEventIdx}`;

          if (!nextState.replayBranchTree) {
            nextState.replayBranchTree = {
              treeId: 'tree_main',
              matchId: nextState.match?.matchId || 'match_main',
              rootNodeId: 'root',
              activeNodeId: 'root',
              nodesById: {
                root: {
                  nodeId: 'root',
                  parentNodeId: null,
                  branchTurn: 1,
                  branchDay: 1,
                  branchSequence: 0,
                  label: 'Main Timeline',
                  triggerReason: 'user_manual',
                  stateSnapshot: canonicalStateFromSave(null),
                  actionsTaken: [],
                  childNodeIds: [],
                  createdAtTimestamp: Date.now(),
                  rngRegistryState: globalRngRegistry.exportStreamStates(),
                  deterministicCounters: { ...globalDeterministicCounters }
                }
              },
              createdTimestamp: Date.now()
            };
          }

          const currentActiveId = nextState.replayBranchTree.activeNodeId;
          if (currentActiveId && nextState.replayBranchTree.nodesById[currentActiveId]) {
            nextState.replayBranchTree.nodesById[currentActiveId].rngRegistryState = globalRngRegistry.exportStreamStates();
            nextState.replayBranchTree.nodesById[currentActiveId].deterministicCounters = { ...globalDeterministicCounters };
          }

          nextState.replayBranchTree.nodesById[newBranchId] = {
            nodeId: newBranchId,
            parentNodeId: parentId,
            branchTurn: nextState.turn,
            branchDay: nextState.day,
            branchSequence: fromEventIdx,
            label: branchName,
            triggerReason: 'user_manual',
            stateSnapshot: JSON.parse(JSON.stringify(nextState)),
            actionsTaken: [],
            childNodeIds: [],
            createdAtTimestamp: Date.now(),
            rngRegistryState: globalRngRegistry.exportStreamStates(),
            aiRngState: action.payload?.aiRngState || action.parameters?.aiRngState || (nextState as ExtendedGameState).aiRuntime?.rngState,
            worldRngState: action.payload?.worldRngState || action.parameters?.worldRngState || (nextState as ExtendedGameState).aiRuntime?.worldRngState,
            deterministicCounters: { ...globalDeterministicCounters }
          };
          const prevActiveId = nextState.replayBranchTree.activeNodeId || parentId;
          if (prevActiveId && nextState.replayBranchTree.nodesById[prevActiveId]) {
            nextState.replayBranchTree.nodesById[prevActiveId].rngRegistryState = globalRngRegistry.exportStreamStates();
            nextState.replayBranchTree.nodesById[prevActiveId].deterministicCounters = { ...globalDeterministicCounters };
          }
          if (nextState.replayBranchTree.nodesById[parentId]) {
            nextState.replayBranchTree.nodesById[parentId].childNodeIds.push(newBranchId);
          }
          nextState.replayBranchTree.activeNodeId = newBranchId;
          actionExecuted = true;
          break;
        }

        case 'switch_replay_branch':
        case 'switchReplayBranch': {
          const branchId = action.parameters?.branchId as string;
          if (branchId && nextState.replayBranchTree?.nodesById[branchId]) {
            const currentActiveId = nextState.replayBranchTree.activeNodeId;
            if (currentActiveId && nextState.replayBranchTree.nodesById[currentActiveId]) {
              nextState.replayBranchTree.nodesById[currentActiveId].rngRegistryState = globalRngRegistry.exportStreamStates();
              nextState.replayBranchTree.nodesById[currentActiveId].deterministicCounters = { ...globalDeterministicCounters };
            }
            nextState.replayBranchTree.activeNodeId = branchId;
            const targetNode = nextState.replayBranchTree.nodesById[branchId];
            if (targetNode.rngRegistryState) {
              globalRngRegistry.importStreamStates(targetNode.rngRegistryState);
            }
            if (targetNode.deterministicCounters) {
              setGlobalDeterministicCounters(targetNode.deterministicCounters);
            }
            actionExecuted = true;
          }
          break;
        }

        case 'create_whatif_timeline':
        case 'createWhatIfTimeline': {
          const timelineId = (action.parameters?.timelineId as string) || `timeline_${Math.floor(globalRngRegistry.draw('Replay') * 1000000)}`;
          const title = (action.parameters?.name as string) || `What-If Timeline ${timelineId}`;

          if (!nextState.whatIfTimelines) nextState.whatIfTimelines = {};
          nextState.whatIfTimelines[timelineId] = {
            timelineId,
            title,
            parentTimelineId: null,
            branchedAtNodeId: nextState.replayBranchTree?.activeNodeId || 'root',
            status: 'active',
            eventSequence: [],
            stateCheckpoints: {},
            timelineMetrics: {
              finalDay: nextState.day,
              finalTurn: nextState.turn,
              netWorthByTeam: { team_player: selectTeamNetWorth(nextState, 'team_player') },
              standingByRegion: {},
              contractsCompleted: 0,
              infrastructureBuilt: 0,
              winningTeamId: null
            },
            rngRegistryState: globalRngRegistry.exportStreamStates(),
            aiRngState: action.payload?.aiRngState || action.parameters?.aiRngState || (nextState as ExtendedGameState).aiRuntime?.rngState,
            worldRngState: action.payload?.worldRngState || action.parameters?.worldRngState || (nextState as ExtendedGameState).aiRuntime?.worldRngState,
            deterministicCounters: { ...globalDeterministicCounters }
          };
          nextState.activeTimelineId = timelineId;
          actionExecuted = true;
          break;
        }

        case 'switch_active_timeline':
        case 'switchActiveTimeline': {
          const timelineId = (action.parameters?.timelineId as string) || (action.payload?.timelineId as string);
          const targetNodeId = (action.parameters?.targetNodeId as string) || (action.payload?.targetNodeId as string);
          if (timelineId && nextState.whatIfTimelines?.[timelineId]) {
            nextState.activeTimelineId = timelineId;
            actionExecuted = true;
          }
          if (targetNodeId && nextState.replayBranchTree?.nodesById[targetNodeId]) {
            const currentActiveId = nextState.replayBranchTree.activeNodeId;
            if (currentActiveId && nextState.replayBranchTree.nodesById[currentActiveId]) {
              nextState.replayBranchTree.nodesById[currentActiveId].rngRegistryState = globalRngRegistry.exportStreamStates();
              nextState.replayBranchTree.nodesById[currentActiveId].deterministicCounters = { ...globalDeterministicCounters };
            }
            nextState.replayBranchTree.activeNodeId = targetNodeId;
            const targetNode = nextState.replayBranchTree.nodesById[targetNodeId];
            if (targetNode.rngRegistryState) {
              globalRngRegistry.importStreamStates(targetNode.rngRegistryState);
            }
            if (targetNode.deterministicCounters) {
              setGlobalDeterministicCounters(targetNode.deterministicCounters);
            }
            actionExecuted = true;
          }
          break;
        }

        case 'simulate_alternative_action':
        case 'simulateAlternativeAction': {
          const nodeId = (action.parameters?.nodeId as string) || nextState.replayBranchTree?.activeNodeId || 'root';
          const altAction = action.parameters?.alternativeAction as GameAction;
          if (nodeId && nextState.replayBranchTree?.nodesById[nodeId] && altAction) {
            const node = nextState.replayBranchTree.nodesById[nodeId];
            const simSnapshot = JSON.parse(JSON.stringify(node.stateSnapshot || nextState));
            const simResult = reduceGameAction(simSnapshot, altAction, context);
            if (!node.actionsTaken) node.actionsTaken = [];
            node.actionsTaken.push(altAction);
            actionExecuted = simResult.success;
          }
          break;
        }

        case 'compute_branch_delta':
        case 'computeBranchDelta': {
          const timelineAId = action.parameters?.timelineAId as string;
          const timelineBId = action.parameters?.timelineBId as string;
          if (timelineAId && timelineBId) {
            const tA = nextState.whatIfTimelines?.[timelineAId];
            const tB = nextState.whatIfTimelines?.[timelineBId];
            const netWorthA = tA?.timelineMetrics.netWorthByTeam?.['team_player'] || selectTeamNetWorth(nextState, 'team_player');
            const netWorthB = tB?.timelineMetrics.netWorthByTeam?.['team_player'] || selectTeamNetWorth(nextState, 'team_player');
            const delta: BranchComparisonDelta = {
              timelineAId,
              timelineBId,
              divergenceTurn: Math.min(tA?.timelineMetrics.finalTurn || nextState.turn, tB?.timelineMetrics.finalTurn || nextState.turn),
              netWorthDelta: { team_player: netWorthA - netWorthB },
              standingDelta: {},
              territoryControlDelta: {},
              contractCompletionRateDelta: { team_player: (tA?.timelineMetrics.contractsCompleted || 0) - (tB?.timelineMetrics.contractsCompleted || 0) },
              winProbabilityDelta: { team_player: 0.1 },
              summaryText: `Branch delta computed between ${timelineAId} and ${timelineBId}: Net worth diff = ${netWorthA - netWorthB}.`
            };
            (nextState as ExtendedGameState).lastComputedBranchDelta = delta;
            actionExecuted = true;
          }
          break;
        }

        case 'prune_replay_branch':
        case 'pruneReplayBranch': {
          const branchId = (action.parameters?.branchId || action.parameters?.nodeId) as string;
          if (branchId && branchId !== 'root' && nextState.replayBranchTree?.nodesById[branchId]) {
            const parentId = nextState.replayBranchTree.nodesById[branchId].parentNodeId;
            if (parentId && nextState.replayBranchTree.nodesById[parentId]) {
              nextState.replayBranchTree.nodesById[parentId].childNodeIds = nextState.replayBranchTree.nodesById[parentId].childNodeIds.filter(id => id !== branchId);
            }
            delete nextState.replayBranchTree.nodesById[branchId];
            if (nextState.replayBranchTree.activeNodeId === branchId) {
              nextState.replayBranchTree.activeNodeId = parentId || 'root';
            }
            actionExecuted = true;
          }
          break;
        }

        case 'merge_timeline_outcomes':
        case 'mergeTimelineOutcomes': {
          const sourceTimelineId = (action.parameters?.sourceTimelineId || action.parameters?.sourceBranchId) as string;
          const targetTimelineId = (action.parameters?.targetTimelineId || action.parameters?.targetBranchId) as string;
          if (sourceTimelineId && nextState.whatIfTimelines?.[sourceTimelineId]) {
            const src = nextState.whatIfTimelines[sourceTimelineId];
            if (targetTimelineId && nextState.whatIfTimelines?.[targetTimelineId]) {
              const tgt = nextState.whatIfTimelines[targetTimelineId];
              tgt.timelineMetrics.contractsCompleted += src.timelineMetrics.contractsCompleted;
              tgt.timelineMetrics.infrastructureBuilt += src.timelineMetrics.infrastructureBuilt;
            } else {
              if (src.timelineMetrics.netWorthByTeam?.['team_player'] && actor) {
                actor.money += Math.round(src.timelineMetrics.netWorthByTeam['team_player'] * 0.1);
              }
            }
            actionExecuted = true;
          }
          break;
        }

        default: {
          if (actor && action.parameters?.moneyDelta) {
            actor.money += action.parameters.moneyDelta;
          }
          actionExecuted = true;
          break;
        }
      }

      if (actionExecuted && byRulebook === null && typeof applyExecutedGameplayActionPointSpend === 'function') {
        applyExecutedGameplayActionPointSpend(actor, action.type as string, gameSettings, usedAtStart);
      }

      if (actor) {
        if ((actor as Record<string, unknown>).netWorth === undefined || isNaN((actor as Record<string, unknown>).netWorth as number)) (actor as Record<string, unknown>).netWorth = actor.money;
        const syncActorObj = (targetObj: any) => {
          if (!targetObj || targetObj === actor) return;
          targetObj.money = actor.money;
          if (typeof actor.actionPoints === 'number') targetObj.actionPoints = actor.actionPoints;
          if (actor.inventory) targetObj.inventory = actor.inventory;
          if (actor.currentRegion !== undefined) targetObj.currentRegion = actor.currentRegion;
          if (actor.visitedRegions !== undefined) targetObj.visitedRegions = actor.visitedRegions;
          if (actor.actionsUsedThisTurn !== undefined) targetObj.actionsUsedThisTurn = actor.actionsUsedThisTurn;
          if (actor.overrideActionsGranted !== undefined) targetObj.overrideActionsGranted = actor.overrideActionsGranted;
          if (actor.loans !== undefined) targetObj.loans = actor.loans;
          if (actor.debt !== undefined) targetObj.debt = actor.debt;
          if (actor.equipment !== undefined) targetObj.equipment = actor.equipment;
          if (actor.investments !== undefined) targetObj.investments = actor.investments;
          if (actor.standing !== undefined) targetObj.standing = actor.standing;
          if (actor.contracts !== undefined) targetObj.contracts = actor.contracts;
          if (actor.xp !== undefined) targetObj.xp = actor.xp;
          if (actor.level !== undefined) targetObj.level = actor.level;
          if (actor.controlledRegions !== undefined) targetObj.controlledRegions = actor.controlledRegions;
          if (actor.supplies !== undefined) targetObj.supplies = actor.supplies;
          if (actor.condition !== undefined) targetObj.condition = actor.condition;
          if ((actor as any).advancedLoans !== undefined) (targetObj as any).advancedLoans = (actor as any).advancedLoans;
          if ((actor as any).relics !== undefined) (targetObj as any).relics = (actor as any).relics;
          if ((actor as any).stats !== undefined) (targetObj as any).stats = (actor as any).stats;
          if ((actor as any).netWorth !== undefined) (targetObj as any).netWorth = (actor as any).netWorth;
        };
        if (actorId === 'player' || actorId === '0' || (nextState.player && nextState.player.id === actorId)) {
          syncActorObj(nextState.player);
        }
        if (actorId === 'ai' || actorId === '1' || (nextState.aiPlayer && nextState.aiPlayer.id === actorId)) {
          syncActorObj(nextState.aiPlayer);
        }
        if (nextState.actorsById) {
          for (const k of Object.keys(nextState.actorsById)) {
            const a = nextState.actorsById[k];
            if (k === actorId || a?.id === actorId || (actorId === 'player' && (k === '0' || a?.id === '0'))) {
              syncActorObj(a);
            }
          }
        }
      }
      if (team && actor) {
        (team as FlexibleTeamState).money = actor.money;
        (team as FlexibleTeamState).netWorth = actor.money;
        if (nextState.teamsById && nextState.teamsById[teamId]) (nextState.teamsById[teamId] as FlexibleTeamState).money = actor.money;
        if (nextState.teamStateMap && nextState.teamStateMap[teamId]) (nextState.teamStateMap[teamId] as FlexibleTeamState).money = actor.money;
      }

      const stateHash = computeCanonicalStateHash(nextState);
      const actionAttemptId = context?.actionAttemptId || nextActionAttemptId(nextState.counters);

      const ledgerEvent = createGameActivityLedgerEvent(
        'action',
        `Action ${action.type} processed for ${actorId} [attempt: ${actionAttemptId}]`,
        {
          id: nextLedgerEventId(nextState.counters, 'match'),
          timestamp: (nextState.day * 10000) + nextState.turn,
          actionType: action.type,
          actorId,
          teamId,
          counters: nextState.counters,
          payload: {
            actionType: action.type,
            actorId,
            teamId,
            payload: action.payload || action.parameters,
            success: actionExecuted,
            stateHash
          }
        }
      );

      if (!nextState.gameActivityLedger) {
        nextState.gameActivityLedger = createDefaultGameActivityLedgerState();
      }
      nextState.gameActivityLedger.events.unshift(ledgerEvent);
      if (nextState.gameActivityLedger.events.length > 500) {
        nextState.gameActivityLedger.events.pop();
      }
      nextState.eventLogs = nextState.gameActivityLedger.events;

      return {
        success: actionExecuted,
        nextState,
        actionAttemptId,
        stateHash,
        ledgerEvent
      };
    });
  });
}

// 1. Integer-based Mulberry32 PRNG step (0 gameplay RNG consumption when hashing/checkpointing)
export function mulberry32Next(state: number): { nextState: number; value: number } {
  let a = (state + 0x6D2B79F5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return { nextState: a, value: ((t ^ (t >>> 14)) >>> 0) / 4294967296 };
}

// 2. Integer-based Xoshiro256** PRNG step
export function xoshiro256starstarNext(s: [number, number, number, number]): { nextState: [number, number, number, number]; value: number } {
  const s0 = s[0] >>> 0;
  const s1 = s[1] >>> 0;
  let s2 = s[2] >>> 0;
  let s3 = s[3] >>> 0;

  const res = Math.imul((((Math.imul(s1, 5) << 7) | (Math.imul(s1, 5) >>> 25)) >>> 0), 9) >>> 0;
  const value = res / 4294967296;

  const t = (s1 << 17) >>> 0;
  s2 = (s2 ^ s0) >>> 0;
  s3 = (s3 ^ s1) >>> 0;
  const nextS1 = (s1 ^ s2) >>> 0;
  const nextS0 = (s0 ^ s3) >>> 0;
  const nextS2 = (s2 ^ t) >>> 0;
  const nextS3 = (((s3 << 45) | (s3 >>> 19)) >>> 0);

  return { nextState: [nextS0, nextS1, nextS2, nextS3], value };
}

// Derive domain seed from master seed
export function deriveDomainSeed(masterSeed: number, domain: RngScopeDomain): number {
  let hash = (masterSeed >>> 0) || 1337;
  for (let i = 0; i < domain.length; i++) {
    hash = (Math.imul(hash, 31) + domain.charCodeAt(i)) >>> 0;
  }
  return hash || 1;
}

export type RngAuditPolicy = 'off' | 'monitor' | 'strict';


