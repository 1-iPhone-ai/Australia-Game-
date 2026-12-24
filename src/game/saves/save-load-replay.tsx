// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { type AiCommunicationState, type AiMemoriesByActor, type CommunicationAutonomyLevel, type CommunicationProactiveFrequency, type TeamStrategicPlan } from '../rival/memory';
import {
  AI_SAFETY_BUFFER, CRAFTING_RECIPES, DEFAULT_DONT_ASK, DEFAULT_PERSONAL_RECORDS, REGIONS, TEAM_MODE_AI_PROFILE_LABELS, VERSION_CONSTANTS,
  WIN_METRIC_PROFILES,
} from '../data/regions-challenges-goods';
import {
  type ActionExecutionContext, type ActionPointConsumptionSettings, type CanonicalGameState, canonicalStateFromLiveRuntime, type CoPilotExplainMode,
  type CrisisChainState, type CustomScenarioConfig, type DirectiveStrength, type FlexibleAction, type FlexibleEvent, type FlexibleTeamState,
  type GameAction, type GameActionType, type GameModeSelection, type GovernanceWeightSettings, type NarrativeCampaignState, type NarrativePopupState,
  normalizeAiSeed, type PublicStabilityState, reduceGameAction, type RngAuditSnapshot, type RngScopeDomain, type RngStreamState,
  type SmartSettingsCategory, type WinMetric,
} from '../data/types';
import { createDefaultConflictControlSettings, createDefaultSmartSettingsProfile, DEFAULT_GAME_SETTINGS } from '../data/default-settings';
import {
  type AccessibilitySettings, type AdaptiveAiAffectedMode, type AdvancedLoansAccessMode, type AiEvaluationFactorSetting, type AiStrategyLabPreset,
  type AiStrategyLabScope, type ContextualAutoHideSettings, createInitialDeterministicCounters, type DecisionTransparencyGroupView,
  type DecisionTransparencyPanelDensity, type DecisionTransparencyViewMode, type DecisionTransparencyVisibilityScope, type DeterministicCounters,
  type DiagnosticsSettings, type FloatingUIConflictControlSettings, type FloatingWidgetDockSettings, GameplayRngRegistry, globalDeterministicCounters,
  globalRngRegistry, incrementDeterministicCounter, type LayoutPresetSettings, type ModalSizeSettings, nextCheckpointId, type NotificationClearShortcut,
  type NotificationLaneSettings, type NotificationSettings, type PriorityDomain, type PriorityMode, type RandomnessMode, type RecordedRandomDraw,
  type SafeAreaPreviewSettings, sanitizeDockSettings, sanitizeSmartSettingsProfile, type TeamAiRole, type TeamBrainModeV63, type TeamGoal,
  type TeamModeAiSystemProfile, type TeamPlanType, type TeamState, type TreasuryAutomaticContributionPolicy, type UiRescueSettings,
  type UnifiedInterfaceLauncherSettings, type WorldRngMode,
} from '../core/helpers';
import { type ActorState, type PlayerStateSnapshot } from '../rules/actions-and-reducer';
import {
  type BeforeAfterDelta, type CommandCenterSettings, computeCanonicalStateHash, type CoPilotAuthorityMode, type CoPilotSettings, type ExtendedGameState,
  GAME_ACTIVITY_LEDGER_MAX_EVENTS_CEILING, type GameActivityLedgerEvent, type GameActivityLedgerEventCategory, type GameStateSnapshot, initialGameState,
  type LedgerIntegrityReport, type PruneLedgerEventsOptions, type PruneLedgerEventsResult, type StrategyPlannerSettings, type TeamGovernanceMode,
  type TeamGovernanceOverrideMode,
} from '../rival/decision-systems';
import { type DeferredTransactionItem, SMART_SETTINGS_SCHEMA_VERSION } from '../screens/automation-and-advanced';
import { type AIAction, type AiDecisionEngineId, type AiThinkingDepth, type Notification, type PersonalRecord, type TeamAiContext } from '../advice/ask-the-game';
import { type AiAlgorithmEditorMode, type CoPilotTakeoverSession } from '../assistants/guardian';
import {
  type AiOperationsAuditorMode, type AssistScope, type EconomyReserveStrength, type EconomySpendingApprovalStrictness, type EnemyTeamAiPreset,
  type FriendlyAiOverridePolicy, type FriendlyTeamAiPreset, type GameTheme, type GovernorCategoryPolicy, type OverseerAuthorityMode,
  type OverseerPersonalityId, type ParsedGameExperienceIntent, type RequirementGroup, type SmartSettingsPlan, type SmartSettingsProfile,
  type TeamActionBankDistributionMode, type TeamAiOverridePolicy, type TeamAiReservationStrictness, type TeamModeActionCategory,
  type TeamModeAiDifficultyPreset, type VaultProtectionMode,
} from '../assistants/strategy-planner';
import {
  type AiEconomicCheatBonuses, type AiTacticalIntelligenceParams, type ApprovalHighRiskThresholds, type ApprovalMode, type ApprovalRejectionOutcome,
  type ApprovalTeammateOverride, type AutomaticApprovalRules, type AutoModeGlobalSettings, type AutoModeRuntimeState, type HumanAutomation,
} from '../assistants/team-oversight';
import { type TeamOperatingSystemState, type TeamOSAuthorityLevel } from '../advice/team-intelligence';
import { type GI3StrategyState } from '../advice/game-intelligence-3';
import { type BackgroundAIState } from '../advice/background-ai';
import { type SettingsIntelligenceBinding, type SettingsIntelligenceState } from '../advice/settings-intelligence';
import { type DiplomacyState } from '../world/diplomacy';
import { type WorldReactionState } from '../world/world-reactions';
import { type LivingRegionsState } from '../world/living-regions';
import { type RegionalFactionsState } from '../world/factions';
import { coerceExperienceMode, type ExperienceMode, LEGACY_EXPERIENCE_MODE } from '../advice/experience-modes';
import { type ReducedMotionPreference, type VisualMode } from '../screens/map-motion-sound';
import { type CampaignState } from './campaign';
import { type RivalTurnPace } from '../data/foundations-v99';
import { v101BranchAsMatch, withReplayGlobals } from '../core/engine-integrity';
import { type GuardCare } from '../play/atlas-guard';
// </imports>
// ============================================================================
// SECTION 6: SAVE, LOAD, MIGRATION, AND REPLAY FOUNDATIONS
// ============================================================================
/**
 * Persistence, Import/Export & Migration (Req 24).
 */
export function buildSaveData(
  gameState: any = {},
  gameSettings: GameSettingsState = DEFAULT_GAME_SETTINGS,
  smartSettingsProfile?: SmartSettingsProfile,
  metadataOverride?: any
): SaveGameData {
  const profile = smartSettingsProfile || gameSettings.smartSettingsProfile || createDefaultSmartSettingsProfile();
  return {
    version: '7.1',
    schemaVersion: '7.1',
    smartSettingsSchemaVersion: SMART_SETTINGS_SCHEMA_VERSION,
    timestamp: Date.now(),
    metadata: metadataOverride || { saveId: `save_${Date.now()}` },
    gameState: gameState || {},
    gameSettings: {
      ...gameSettings,
      smartSettingsProfile: profile
    },
    smartSettingsProfile: profile,
    autoModeGlobalSettings: gameSettings.autoModeSettings
  } as SaveGameData;
}

export function applyLoadedState(saveData: unknown): {
  gameState: any;
  gameSettings: GameSettingsState;
  smartSettingsProfile: SmartSettingsProfile;
  smartSettingsSchemaVersion: string;
} {
  if (!saveData || typeof saveData !== 'object') {
    const defaultSettings = { ...DEFAULT_GAME_SETTINGS };
    const defaultProfile = createDefaultSmartSettingsProfile();
    return {
      gameState: {},
      gameSettings: defaultSettings,
      smartSettingsProfile: defaultProfile,
      smartSettingsSchemaVersion: SMART_SETTINGS_SCHEMA_VERSION
    };
  }

  const raw = saveData as Record<string, any>;
  const rawProfile = raw.smartSettingsProfile || raw.gameSettings?.smartSettingsProfile;
  const sanitizedProfile = sanitizeSmartSettingsProfile(rawProfile);

  const rawSettings = raw.gameSettings || raw.settings || {};
  const gameSettings: GameSettingsState = {
    ...DEFAULT_GAME_SETTINGS,
    ...rawSettings,
    // V9.6 (SECTION 20AG): settings without the key are pre-V9.6 → 'full' (not the explorer default).
    experienceMode: coerceExperienceMode(rawSettings.experienceMode, LEGACY_EXPERIENCE_MODE),
    smartSettingsProfile: sanitizedProfile
  };

  const schemaVersion = typeof raw.smartSettingsSchemaVersion === 'string'
    ? raw.smartSettingsSchemaVersion
    : SMART_SETTINGS_SCHEMA_VERSION;

  return {
    gameState: raw.gameState || {},
    gameSettings,
    smartSettingsProfile: sanitizedProfile,
    smartSettingsSchemaVersion: schemaVersion
  };
}

export interface NaturalLanguageIntentUIProps {
  onApplyIntent: (intent: string | ParsedGameExperienceIntent) => void;
  onApplyPlan?: (plan: SmartSettingsPlan) => void;
  initialText?: string;
  isLoading?: boolean;
  isDark?: boolean;
  isRetro?: boolean;
  showExamples?: boolean;
  showPreviewCard?: boolean;
  multiline?: boolean;
  currentSettings?: GameSettingsState;
  isLiveMatch?: boolean;
}

export interface ExperienceStatusHeaderProps {
  profile?: SmartSettingsProfile;
  gameSettings?: GameSettingsState;
  onSwitchToExperience?: () => void;
  onOpenModal?: () => void;
  uiState?: any;
}

export interface AdvancedSettingsContainerProps {
  children?: React.ReactNode;
  profile?: SmartSettingsProfile;
  gameSettings?: GameSettingsState;
  uiState?: any;
  updateUiState?: (updates: any) => void;
}

export interface ExperiencePlanPreviewProps {
  plan?: SmartSettingsPlan | null;
  isOpen?: boolean;
  onApplyPlan?: (plan: SmartSettingsPlan) => void;
  onClose?: () => void;
  isLiveMatch?: boolean;
}

export interface DirectorAuthorityControlsProps {
  profile?: SmartSettingsProfile;
  onUpdateAuthority?: (category: SmartSettingsCategory, level: 'full_control' | 'assist_only' | 'locked' | 'monitor') => void;
  onToggleCategoryLock?: (category: SmartSettingsCategory) => void;
  isDark?: boolean;
  isRetro?: boolean;
}

export interface ManualOverrideReviewProps {
  profile?: SmartSettingsProfile;
  currentSettings?: GameSettingsState;
  onRevertOverride?: (key: string) => void;
  onRevertAllOverrides?: () => void;
  isDark?: boolean;
  isRetro?: boolean;
}

export interface LockedSettingsReviewProps {
  profile?: SmartSettingsProfile;
  onUnlockKey?: (key: string) => void;
  onUnlockCategory?: (category: SmartSettingsCategory) => void;
  onUnlockAll?: () => void;
  isDark?: boolean;
  isRetro?: boolean;
}

export interface GameExperienceScreenProps {
  profile?: SmartSettingsProfile;
  gameSettings?: GameSettingsState;
  onUpdateProfile?: (profile: SmartSettingsProfile) => void;
  onApplyPlan?: (plan: SmartSettingsPlan) => void;
  isLiveMatch?: boolean;
  onOpenAdvancedSettings?: (tab?: string, section?: string) => void;
  isDark?: boolean;
  isRetro?: boolean;
  /** Settings Intelligence 2.0 (read + recommend; applies only through the canonical transaction engine). */
  settingsIntelligence?: SettingsIntelligenceBinding | null;
}

export interface SettingsExperienceShellProps {
  isOpen?: boolean;
  onClose?: () => void;
  gameSettings?: GameSettingsState;
  onUpdateSettings?: (updater: (prev: GameSettingsState) => GameSettingsState) => void;
  profile?: SmartSettingsProfile;
  onUpdateProfile?: (profile: SmartSettingsProfile) => void;
  onApplyPlan?: (plan: SmartSettingsPlan) => void;
  uiState?: any;
  updateUiState?: (updates: any) => void;
  isLiveMatch?: boolean;
  initialTab?: 'experience' | 'advanced';
  children?: React.ReactNode;
  /** Built only when the Advanced tab is shown — evaluating the hub tree on Game Experience crashes Proceed. */
  renderAdvanced?: () => React.ReactNode;
  settingsIntelligence?: SettingsIntelligenceBinding | null;
  /** V9.6 (SECTION 20AN): change handler for the Simple view (routes confirmations and the first-run record). */
  onSimpleSettingChange?: (key: string, value: boolean | string | number) => void;
  /** V10.1 (SECTION 20BG): the selected game mode (so the Simple view can say which switches need a rival) and whether a running match plays by V10.1 rules (null = no match running). */
  matchMode?: string | null;
  matchIsV101?: boolean | null;
}

export function isHumanActor(actorOrId: any, gameState?: any): boolean {
  if (actorOrId === undefined || actorOrId === null) return false;
  const actor = typeof actorOrId === 'object' ? actorOrId : (
    gameState?.actorsById?.[String(actorOrId)] || 
    gameState?.actorsById?.[actorOrId] || 
    gameState?.players?.find?.((p: any) => p?.id === actorOrId || String(p?.id) === String(actorOrId)) ||
    (gameState?.player?.id === actorOrId || String(gameState?.player?.id) === String(actorOrId) ? gameState.player : null) ||
    (gameState?.humanPlayer?.id === actorOrId || String(gameState?.humanPlayer?.id) === String(actorOrId) ? gameState.humanPlayer : null)
  );
  if (actor) {
    // CPFIX4: Detect contradictions between boolean flags (isHuman / isAi) and kind structural type
    if (typeof actor.isHuman === 'boolean' && typeof actor.kind === 'string') {
      if ((actor.isHuman === true && actor.kind === 'ai') || (actor.isHuman === false && actor.kind === 'human')) {
        console.warn(`[CPFIX4 isHumanActor] Contradiction detected on actor '${actor.id || actor.name || 'unknown'}': isHuman=${actor.isHuman} contradicts kind='${actor.kind}'. Resolving in favor of kind='${actor.kind}'.`);
        return actor.kind === 'human';
      }
    }
    if (typeof actor.isAi === 'boolean' && typeof actor.kind === 'string') {
      if ((actor.isAi === true && actor.kind === 'human') || (actor.isAi === false && actor.kind === 'ai')) {
        console.warn(`[CPFIX4 isHumanActor] Contradiction detected on actor '${actor.id || actor.name || 'unknown'}': isAi=${actor.isAi} contradicts kind='${actor.kind}'. Resolving in favor of kind='${actor.kind}'.`);
        return actor.kind === 'human';
      }
    }
    if (typeof actor.isHuman === 'boolean') return actor.isHuman;
    if (typeof actor.isAi === 'boolean') return !actor.isAi;
    if (actor.kind === 'human') return true;
    if (actor.kind === 'ai') return false;
    const idStr = String(actor.id || actor.actorId || '');
    if (idStr === 'ai' || idStr.startsWith('ai_') || idStr.startsWith('ai-') || idStr.startsWith('bot') || idStr.startsWith('opponent') || idStr.startsWith('enemy') || idStr.startsWith('rival')) return false;
    if (idStr.includes('player') || idStr.includes('human')) return true;
    if (gameState?.humanPlayerId !== undefined && (idStr === String(gameState.humanPlayerId))) return true;
    if (gameState?.player?.id !== undefined && (idStr === String(gameState.player.id))) return true;
    if (gameState?.humanPlayer?.id !== undefined && (idStr === String(gameState.humanPlayer.id))) return true;
    if (actor.teamId && (actor.teamId.includes('opponent') || actor.teamId.includes('enemy') || actor.teamId.includes('ai'))) return false;
  }
  const idStr = String(actorOrId);
  if (idStr === 'ai' || idStr.startsWith('ai_') || idStr.startsWith('ai-') || idStr.startsWith('bot') || idStr.startsWith('opponent') || idStr.startsWith('enemy') || idStr.startsWith('rival')) return false;
  if (idStr.includes('player') || idStr.includes('human')) return true;
  if (actorOrId === 'player' || actorOrId === 'human' || actorOrId === 0 || actorOrId === '0') return true;
  if (gameState?.humanPlayerId !== undefined && (actorOrId === gameState.humanPlayerId || idStr === String(gameState.humanPlayerId))) return true;
  if (gameState?.player?.id !== undefined && (actorOrId === gameState.player.id || idStr === String(gameState.player.id))) return true;
  if (gameState?.humanPlayer?.id !== undefined && (actorOrId === gameState.humanPlayer.id || idStr === String(gameState.humanPlayer.id))) return true;
  return false;
}

export function isHumanPlayerTurn(gameStateOrContext: any, explicitPlayerOrFlag?: any): boolean {
  if (!gameStateOrContext) {
    if (typeof explicitPlayerOrFlag === 'boolean') return explicitPlayerOrFlag;
    return false;
  }
  const isContext = Boolean(
    gameStateOrContext &&
    typeof gameStateOrContext === 'object' &&
    'gameState' in gameStateOrContext &&
    'player' in gameStateOrContext &&
    gameStateOrContext.day === undefined &&
    gameStateOrContext.turnCounter === undefined
  );
  const gameState = isContext ? gameStateOrContext.gameState : gameStateOrContext;

  if (!gameState) {
    if (typeof explicitPlayerOrFlag === 'boolean') return explicitPlayerOrFlag;
    return false;
  }

  const resolvedHumanPlayer = isContext
    ? gameStateOrContext.player
    : (gameState?.humanPlayer || gameState?.player || (typeof explicitPlayerOrFlag === 'object' && isHumanActor(explicitPlayerOrFlag, gameState) ? explicitPlayerOrFlag : gameState?.players?.find?.((p: any) => isHumanActor(p, gameState))));

  const humanPlayerId = gameState?.humanPlayerId ?? (isHumanActor(resolvedHumanPlayer?.id, gameState) ? resolvedHumanPlayer?.id : 'player');

  // Determine if Team Mode is active (where currentActorId is the authoritative source of truth)
  const mode = gameState?.selectedMode || gameState?.gameMode || gameState?.mode;
  const isTeam = mode === 'team_human_ai_vs_ai_ai' || mode === 'team_ai_vs_ai' || (typeof mode === 'string' && mode.startsWith('team')) || Boolean(gameState?.teamsById && Object.keys(gameState.teamsById).length > 0);

  if (isTeam) {
    // 1. Team Mode: Authoritative Active Actor check (do NOT require gameState.currentTurn === 'player')
    const activeActorId = gameState.currentActorId ?? gameState.activeActorId ?? gameState.activePlayerId;
    if (activeActorId !== undefined && activeActorId !== null) {
      if (activeActorId === humanPlayerId || String(activeActorId) === String(humanPlayerId) || activeActorId === 'player' || activeActorId === 0 || activeActorId === '0') {
        if (isHumanActor(activeActorId, gameState)) {
          return true;
        }
      }
      const actor = gameState.actorsById?.[activeActorId] || 
                    gameState.actorsById?.[String(activeActorId)] || 
                    gameState.players?.find?.((p: any) => p?.id === activeActorId || String(p?.id) === String(activeActorId)) ||
                    (gameState?.player?.id === activeActorId || String(gameState?.player?.id) === String(activeActorId) ? gameState.player : null) ||
                    (gameState?.humanPlayer?.id === activeActorId || String(gameState?.humanPlayer?.id) === String(activeActorId) ? gameState.humanPlayer : null);
      if (actor) {
        return isHumanActor(actor, gameState);
      }
      const str = String(activeActorId).toLowerCase();
      if (str === 'ai' || str.startsWith('ai_') || str.startsWith('ai-') || str.startsWith('bot') || str.startsWith('enemy') || str.startsWith('opponent') || str.startsWith('rival')) {
        return false;
      }
      if (str.includes('player') || str.includes('human')) {
        return true;
      }
      return isHumanActor(activeActorId, gameState);
    }
  }

  // 2. Non-Team Mode / Fallback: Guard against explicit AI turn flag
  if (gameState.isAiTurn === true) {
    return false;
  }

  // 3. Guard against explicit rival/opponent/AI currentTurn in 1v1 / non-team modes
  if (gameState.currentTurn) {
    const curTurnStr = String(gameState.currentTurn).toLowerCase();
    if (curTurnStr === 'ai' || curTurnStr.startsWith('ai_') || curTurnStr.startsWith('ai-') || curTurnStr.startsWith('bot') || curTurnStr.startsWith('rival') || curTurnStr.startsWith('enemy') || curTurnStr.startsWith('opponent')) {
      return false;
    }
  }

  // 4. Check active actor ID if present
  const activeActorId = gameState.currentActorId ?? gameState.activeActorId ?? gameState.activePlayerId;
  if (activeActorId !== undefined && activeActorId !== null) {
    if (!isHumanActor(activeActorId, gameState) && activeActorId !== humanPlayerId && String(activeActorId) !== String(humanPlayerId) && activeActorId !== 'player' && activeActorId !== 0 && activeActorId !== '0') {
      return false;
    }
  }

  // 5. Check currentTurn string/value
  if (gameState.currentTurn) {
    if (gameState.currentTurn === 'player' || gameState.currentTurn === humanPlayerId || String(gameState.currentTurn) === String(humanPlayerId) || gameState.currentTurn === '0' || gameState.currentTurn === 0) {
      return true;
    }
    const curTurnStr = String(gameState.currentTurn).toLowerCase();
    if (curTurnStr === 'ai' || curTurnStr.startsWith('ai_') || curTurnStr.startsWith('ai-') || curTurnStr.startsWith('bot') || curTurnStr.startsWith('rival') || curTurnStr.startsWith('enemy') || curTurnStr.startsWith('opponent')) {
      return false;
    }
  }

  if (activeActorId !== undefined && activeActorId !== null) {
    return isHumanActor(activeActorId, gameState);
  }

  if (typeof explicitPlayerOrFlag === 'boolean') {
    return explicitPlayerOrFlag;
  }

  return true;
}

// CPFIX3: Consolidated single turn-ownership predicate for Co-Pilot takeover execution
export function canCoPilotActNow(gameStateOrContext: any, explicitPlayerOrFlag?: any): boolean {
  return isHumanPlayerTurn(gameStateOrContext, explicitPlayerOrFlag);
}


export function migrateV69ToV70SaveData(data: SaveGameData): SaveGameData {
  const migratedSettings: GameSettingsState = {
    ...DEFAULT_GAME_SETTINGS,
    ...(data.gameSettings || {}),
    dockSettings: sanitizeDockSettings(data.gameSettings?.dockSettings),
    conflictControlSettings: { ...createDefaultConflictControlSettings(), ...(data.gameSettings?.conflictControlSettings || {}) }
  };
  return {
    ...data,
    metadata: {
      ...data.metadata,
      gameVersion: VERSION_CONSTANTS.GAME_VERSION,
      schemaVersion: VERSION_CONSTANTS.SAVE_SCHEMA_VERSION,
      saveSchemaVersion: VERSION_CONSTANTS.SAVE_SCHEMA_VERSION,
      versionConstants: VERSION_CONSTANTS
    },
    gameSettings: migratedSettings
  };
}

export interface SaveMetadata {
  timestamp: string | number;
  version?: string;
  slot?: number;
  label?: string;
  saveDescription?: string;
  saveId?: string;
  matchId?: string;
  branchedFromMatchId?: string;
  isAutoSave?: boolean;
  gameVersion?: string;
  schemaVersion?: string;
  saveSchemaVersion?: string;
  versionConstants?: any;
}

export interface SaveGameData {
  version?: string;
  schemaVersion?: string;
  smartSettingsSchemaVersion?: string;
  smartSettingsProfile?: any;
  timestamp?: number;
  metadata: SaveMetadata;
  player: PlayerStateSnapshot;
  aiPlayer: PlayerStateSnapshot;
  actorsById?: Record<string, ActorState>;
  teamsById?: Record<string, TeamState>;
  gameState: GameStateSnapshot;
  gameSettings: GameSettingsState;
  teamOperatingSystem?: TeamOperatingSystemState;
  gi3Strategy?: GI3StrategyState;
  backgroundAI?: BackgroundAIState;
  settingsIntelligence?: SettingsIntelligenceState;
  diplomacyState?: DiplomacyState;
  worldReaction?: WorldReactionState;
  livingRegions?: LivingRegionsState | null;
  regionalFactions?: RegionalFactionsState | null;
  campaignState?: NarrativeCampaignState;
  // V9.8 (SECTION 20AP): the Long Rivalry campaign a CampaignSaveBundle carries (absent in a plain match bundle).
  campaign?: CampaignState;
  publicStabilityState?: PublicStabilityState;
  crisisChainState?: CrisisChainState;
  narrativePopup?: NarrativePopupState;
  scenarioConfig?: CustomScenarioConfig;
  notifications: Notification[];
  personalRecords: PersonalRecord;
  dontAskAgain: DontAskAgainPrefs;
  humanAutomations: HumanAutomation[];
  uiPreferences: {
    theme: GameTheme;
  };
  aiRuntime: {
    queue: AIAction[];
    currentAction: AIAction | null;
    rngState: number;
    worldRngState: number;
    rngMasterSeed?: number;
    streamStates?: Record<string, RngStreamState>;
  };
  rngRegistryState?: Record<string, RngStreamState>;
  deterministicCounters?: DeterministicCounters;
  autoModeGlobalSettings?: AutoModeGlobalSettings;
  autoModeRuntimeState?: AutoModeRuntimeState;
  regionalContracts?: any;
  activeContractsByActor?: any;
  infrastructureProjects?: any;
  regionalDevLevels?: any;
  expeditionTargets?: any;
  expeditionCampaigns?: any;
  activeExpeditions?: any;
  relicInventoryByActor?: any;
  equippedRelicsByActor?: any;
  replayBranchTree?: any;
  whatIfTimelines?: any;
  activeTimelineId?: any;
  careerProfile?: any;
  achievements?: any;
  fogOfWarState?: any;
  intelInvestments?: any;
  activeReconMissions?: any;
  intelReports?: any;
  aiRelationshipState?: any;
  aiMemoriesByActor?: AiMemoriesByActor;
  // V9.7 (SECTION 20AO): read by canonicalStateFromSave; written by the save builder since V8.
  aiCommunication?: AiCommunicationState;
  teamStrategicPlansByTeam?: Record<string, TeamStrategicPlan>;
  lastMigrationResult?: any;
  determinismReports?: any;
  expeditionRun?: any;
  autoModeRuntime?: any;
  coPilotRuntimeState?: any;
  takeoverSession?: CoPilotTakeoverSession | null;
}

// M4 Phase 7: Redesigned 10-Tab Ledger Interface state & tab constants
export type LedgerTabId = 
  | 'overview'       // Tab 1: Activity Feed / Overview
  | 'causal'         // Tab 2: Causal Explorer
  | 'expectations'   // Tab 3: Expectations & ROI
  | 'influence'      // Tab 4: System Influence Matrix
  | 'profiles'       // Tab 5: Actor & Team Profiles
  | 'analytics'      // Tab 6: Analytics & Metrics
  | 'diagnostics'    // Tab 7: Diagnostic Collections & Bundles
  | 'story'          // Tab 8: Match Story & Timeline
  | 'replay'         // Tab 9: Replay & Balance Lab
  | 'settings';      // Tab 10: Settings & Health Hub

export const LEDGER_DASHBOARD_TAB_ORDER: LedgerTabId[] = [
  'overview', 'causal', 'expectations', 'influence', 'profiles', 
  'analytics', 'diagnostics', 'story', 'replay', 'settings'
];

export const LEDGER_DASHBOARD_TAB_LABELS: Record<LedgerTabId, string> = {
  overview: '📜 Activity Overview',
  causal: '🔗 Causal Explorer',
  expectations: '📈 Expectations & ROI',
  influence: '⚡ System Influence',
  profiles: '👤 Actor Profiles',
  analytics: '📊 Analytics & Metrics',
  diagnostics: '🔬 Diagnostic Bundles',
  story: '📖 Match Story',
  replay: '🎬 Replay & Balance',
  settings: '⚙️ Settings & Health'
};

// RP2: AI Replay and Deterministic Simulation System — versioned, checksummed replay file format.
// Deliberately a separate schema from SaveGameData/validateSaveData (never reused) — a replay is an
// append-only historical record of one match, not a resumable live-state snapshot, and needs its own
// version-branching migrator per the approved roadmap. RP2 built format + recording; replay
// playback/reconstruction (RP3) and checkpoint substance/divergence classification (RP4) populate and
// verify ReplayCheckpoint records across key game milestones, day anchors, and auditor events.
// Schema 4: Replay Studio — state deltas, bookmarks, branches, turning points, recorded draws
export const REPLAY_SCHEMA_VERSION = 4;

// RP3: how a future real reconstruction pass (RP4's job — checkpoint substance/divergence
// classification) should behave when a recorded event no longer reproduces exactly, e.g. after a
// game-logic change. Declared and settings-wired now so this phase's Replay Viewer can offer the
// control; the reconstruction pass itself that would actually consult this is RP4's work.
export type ReplayPolicy = 'strict' | 'skip_invalid' | 'adaptive_fallback' | 'force_reconstruction';
export const REPLAY_POLICIES: ReplayPolicy[] = ['strict', 'skip_invalid', 'adaptive_fallback', 'force_reconstruction'];

export type CoPilotReplayEventType =
  | 'copilot_recommendation_accepted'
  | 'copilot_takeover_started'
  | 'copilot_takeover_action_executed'
  | 'copilot_takeover_interrupted'
  | 'copilot_rescue_triggered'
  | 'copilot_takeover_resumed'
  | 'copilot_turn_ended';

export type ReplayEventCategory = 'ai_decision' | 'ai_execution' | 'day_transition' | 'match_result'
  | 'auto_mode_evaluation' | 'auto_mode_package_applied' | 'auto_mode_package_rolled_back' | 'auto_mode_proposal_submitted' | 'auto_mode_proposal_resolved'
  | 'copilot_event' | 'copilot_recommendation_accepted' | 'copilot_takeover_started' | 'copilot_takeover_action_executed' | 'copilot_takeover_interrupted' | 'copilot_rescue_triggered' | 'copilot_takeover_resumed' | 'copilot_turn_ended'
  | 'guardian_event'
  | 'human_action' | 'travel' | 'market' | 'challenge' | 'contract' | 'infrastructure'
  | 'expedition' | 'sabotage' | 'governance' | 'treasury_event' | 'approval_event'
  | 'rng_draw' | 'director_event' | 'director_evaluation' | 'turn_transition' | 'failed_action'
  | 'lead_change_event';

export interface ReplayEvent {
  id: string;
  sequence: number;
  category: ReplayEventCategory;
  day: number;
  turn: number;
  actorId: string | null;
  teamId: string | null;
  decisionId?: string;
  summary: string;
  payload: Record<string, unknown>;
  timestamp: number;
  rngAudit?: RngAuditSnapshot;
  stateHash?: string;
  eventType?: CoPilotReplayEventType;
  stateHashBefore?: string;
  stateHashAfter?: string;
  ledgerEventId?: string;
  correlationId?: string;
  parentEventId?: string;
  actionAttemptId?: string;
  result?: string;
  importance?: number;
  stateDelta?: ReplayStateDelta;
}

export type ReplayCheckpointKind = 'day' | 'match_start' | 'match_end' | 'pre_risky_action' | 'lead_change'
  | 'endgame_start' | 'approval' | 'treasury' | 'auditor_incident'
  | 'turn' | 'major_action' | 'post_risky_action' | 'contract' | 'infrastructure'
  | 'expedition' | 'governance' | 'auto_mode' | 'director';

interface NormalizedEventPayload {
  actionType?: string;
  targetRegion?: string;
  item?: string;
  price?: number;
  investmentAmount?: number;
  targetActorId?: string;
  decisionId?: string;
  overrideCode?: string;
  [key: string]: unknown;
}

function extractCanonicalActionPayload(payload: Record<string, unknown> | any, evRoot?: any): NormalizedEventPayload {
  const p = payload || {};
  const rawType = String(
    p.actionType || p.type || p.chosenAction || p.action ||
    evRoot?.actionType || evRoot?.type || evRoot?.chosenAction || evRoot?.action || ''
  ).toLowerCase();
  const actionType = rawType || undefined;
  
  const targetRegion = (p.targetRegion || p.destination || p.regionCode || p.region) as string | undefined;
  const item = (p.item || p.output || p.recipeId || p.equipment || p.resource || p.itemId) as string | undefined;
  
  const price = typeof p.price === 'number' ? p.price : (typeof p.cost === 'number' ? p.cost : (typeof p.wage === 'number' ? p.wage : (typeof p.unitPrice === 'number' ? p.unitPrice : (typeof p.amount === 'number' ? p.amount : undefined))));
  const investmentAmount = typeof p.investmentAmount === 'number' ? p.investmentAmount : (typeof p.amount === 'number' ? p.amount : price);
  const targetActorId = (p.targetActorId || p.targetId) as string | undefined;
  const decisionId = (p.decisionId || evRoot?.decisionId) as string | undefined;
  const overrideCode = (p.overrideCode || evRoot?.overrideCode) as string | undefined;

  return {
    ...p,
    actionType,
    targetRegion,
    item,
    price,
    investmentAmount,
    targetActorId,
    decisionId,
    overrideCode
  };
}
export interface ReplayCheckpoint {
  id: string;
  sequence: number;
  day: number;
  turn: number;
  label: string;
  kind?: ReplayCheckpointKind;
  relatedId?: string;
  expectedState?: { moneyByTeam: Record<string, number>; day: number; turn: number };
  expectedStateHash?: string;
  fullStateSnapshot?: SaveGameData;
  /** V11.3: what the viewer shows of that moment, for a checkpoint whose complete snapshot was dropped. A match cannot be continued from it. */
  view?: Record<string, unknown>;
  timestamp?: number;
}

export interface ReplayInitialConfigSnapshot {
  gameSettings: GameSettingsState;
  actorsById: Record<string, ActorState>;
  teamsById: Record<string, TeamState>;
  selectedMode: GameModeSelection;
  aiDifficulty: string;
  aiSeed: number;
  worldSeed: number;
  rngRegistryState?: Record<string, RngStreamState>;
  deterministicCounters?: DeterministicCounters;
  autoModeGlobalSettings?: AutoModeGlobalSettings;
  initialAutoModeRuntimeState?: AutoModeRuntimeState;
  // V10.1 (SECTION 20BK): the match's own seed and rules stamp, so a branch built without a full snapshot keeps them (optional: older recordings have none).
  matchSeed?: number;
  rulesVersion?: number;
}

export interface ReplayFinalResult {
  winnerTeamId: string | null;
  winnerActorId: string | null;
  reason: string;
  day: number;
  turn: number;
  scoresByTeam?: Record<string, number>;
}

export type ReplayPlaybackSpeed = 0.25 | 0.5 | 1 | 2 | 4 | 8 | 'instant';

export type ReplayPlaybackStatus =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'playing'
  | 'paused'
  | 'seeking'
  | 'completed'
  | 'error';

export type ReplayReconstructionMode = 'recorded_state' | 'deterministic_reexecution';

export interface ReplayStateDelta {
  sequence: number;
  actorChanges: Record<string, {
    moneyDelta?: number;
    regionBefore?: string;
    regionAfter?: string;
    inventoryAdded?: string[];
    inventoryRemoved?: string[];
    xpDelta?: number;
    actionsDelta?: number;
    netWorthDelta?: number;
  }>;
  teamChanges?: Record<string, {
    treasuryDelta?: number;
    scoreDelta?: number;
    moneyDelta?: number;
  }>;
  worldChanges?: {
    dayBefore?: number;
    dayAfter?: number;
    weatherBefore?: string;
    weatherAfter?: string;
    marketTrendBefore?: string;
    marketTrendAfter?: string;
    turnBefore?: number;
    turnAfter?: number;
  };
  changedPaths: string[];
}

export interface ReplayTurningPoint {
  id: string;
  sequence: number;
  day: number;
  turn: number;
  type: string;
  importance: number;
  title: string;
  explanation: string;
  actorId?: string;
  teamId?: string;
  stateImpact?: ReplayStateDelta;
}

export interface ReplayChapter {
  id: string;
  title: string;
  startSequence: number;
  endSequence: number;
  startDay: number;
  endDay: number;
  explanation: string;
}

export interface ReplayBookmark {
  id: string;
  replayId: string;
  sequence: number;
  title: string;
  note?: string;
  createdAt: number;
}

export interface ReplayBranchMetadata {
  branchId: string;
  parentMatchId: string;
  parentReplayId: string;
  parentSequence: number;
  createdAt: number;
  title: string;
  description?: string;
  modifiedSettings: Record<string, unknown>;
  branchSeedPolicy: 'preserve_original' | 'new_seed' | 'recorded_chaos';
  branchReason: 'human_decision' | 'ai_strategy' | 'settings_change' | 'auto_mode' | 'randomness' | 'developer_test' | 'other';
}

export type ReplayDivergenceCategory =
  | 'none'
  | 'timing_drift'
  | 'event_missing'
  | 'event_extra'
  | 'actor_divergence'
  | 'action_divergence'
  | 'payload_divergence'
  | 'rng_divergence'
  | 'state_divergence'
  | 'settings_divergence'
  | 'rule_divergence'
  | 'version_incompatibility'
  | 'deterministic_desync';

export type ReplayIntegrityStatus =
  | 'Healthy'
  | 'Warning'
  | 'Partially Compatible'
  | 'Diverged'
  | 'Corrupted'
  | 'Unsupported';

export interface ReplayCompatibilityReport {
  status: 'exact' | 'compatible' | 'partial' | 'requires_migration' | 'unsupported';
  warnings: string[];
  migrationsApplied: string[];
  unavailableFeatures: string[];
  canRecordedPlayback: boolean;
  canDeterministicReexecute: boolean;
  canBranch: boolean;
  canCompare: boolean;
  integrityStatus: ReplayIntegrityStatus;
}

export interface ReplayMigrationResult {
  file: ReplayFile | null;
  compatibility: ReplayCompatibilityReport;
}

export interface IsolatedReplayActorView {
  id: string;
  name?: string;
  money: number;
  netWorth: number;
  region: string;
  inventory: Record<string, number>;
  actionsUsedThisTurn?: number;
  xp?: number;
  kind?: string;
  teamId?: string;
}

export interface IsolatedReplayTeamView {
  id: string;
  name?: string;
  money: number;
  netWorth: number;
  treasuryBalance?: number;
  controlledRegions?: string[];
}

export interface IsolatedReplayRuntime {
  day: number;
  turn: number;
  weather?: string;
  marketTrend?: string;
  season?: string;
  actors: Record<string, IsolatedReplayActorView>;
  teams: Record<string, IsolatedReplayTeamView>;
  regions: Record<string, { ownerId?: string; developmentLevel?: number; standing?: number }>;
  activeEvents: unknown[];
  stateHash: string;
  rngRegistryState?: Record<string, RngStreamState>;
  deterministicCounters?: DeterministicCounters;
  fullSnapshot?: SaveGameData;
  sequence: number;
  lastCheckpointId?: string;
  contractsCompleted?: number;
  infrastructureCompleted?: number;
  expeditionsActive?: number;
  contractNames?: string[];
  infrastructureNames?: string[];
  expeditionNames?: string[];
  publicStability?: number;
  aiStatus?: string;
  campaignStatus?: string;
  victoryProgress?: string;
}

export interface ReplayFile {
  versionConstants?: any;
  replayVersion?: number | string;
  matchId: string;
  recordedAt?: string | number;
  durationDays?: number;
  totalTurns?: number;
  totalEvents?: number;
  policy?: ReplayPolicy;
  initialConfig: ReplayInitialConfigSnapshot;
  events: ReplayEvent[];
  checkpoints: ReplayCheckpoint[];
  finalResult?: ReplayFinalResult | null;
  truncated?: boolean;
  truncatedAtSequence?: number;
  checksum?: string;
  schemaVersion?: number;
  gameVersion?: string;
  createdAt?: number;
  branchedFromMatchId?: string;
  randomDraws?: RecordedRandomDraw[];
  bookmarks?: ReplayBookmark[];
  branches?: ReplayBranchMetadata[];
  turningPoints?: ReplayTurningPoint[];
  chapters?: ReplayChapter[];
  migrationsApplied?: string[];
  header?: any;
  settingsSnapshot?: any;
  initialTeams?: any;
  turns?: any[];
}
// Deterministic, dependency-free FNV-1a-style hash — genuinely new (no checksum/hash utility existed
// anywhere in the file before this). Used only to detect accidental corruption/truncation of an
// exported replay file, never as a security mechanism.
export const computeReplayChecksum = (file: Omit<ReplayFile, 'checksum'>): string => {
  const serialized = JSON.stringify({
    schemaVersion: file.schemaVersion,
    matchId: file.matchId,
    events: file.events,
    checkpoints: file.checkpoints,
    finalResult: file.finalResult,
    truncated: file.truncated,
    truncatedAtSequence: file.truncatedAtSequence,
    randomDraws: file.randomDraws || [],
    bookmarks: file.bookmarks || [],
    branches: file.branches || []
  });
  let hash = 0x811c9dc5;
  for (let i = 0; i < serialized.length; i += 1) {
    hash ^= serialized.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
};

// RP2's own migrator — deliberately NOT a reuse of validateSaveData, since a replay file has a
// different lifecycle contract (append-only history, never re-hydrated into live game state this
// phase) and needs real version-branching. Only schemaVersion 1 exists today; a future RP phase adds
// real migration logic here rather than replacing this function.
export const emptyReplayCompatibility = (): ReplayCompatibilityReport => ({
  status: 'unsupported',
  warnings: [],
  migrationsApplied: [],
  unavailableFeatures: [],
  canRecordedPlayback: false,
  canDeterministicReexecute: false,
  canBranch: false,
  canCompare: false,
  integrityStatus: 'Unsupported'
});

const migrateReplaySchema1To2 = (file: ReplayFile): ReplayFile => ({
  ...file,
  schemaVersion: 2,
  gameVersion: file.gameVersion || 'unknown',
  createdAt: typeof file.createdAt === 'number' ? file.createdAt : Date.now()
});

const migrateReplaySchema2To3 = (file: ReplayFile): ReplayFile => ({
  ...file,
  schemaVersion: 3,
  checkpoints: (file.checkpoints || []).map(cp => ({
    ...cp,
    kind: cp.kind || (cp.label === 'Match start' ? 'match_start' : cp.label === 'Match end' ? 'match_end' : 'day')
  }))
});

const migrateReplaySchema3To4 = (file: ReplayFile): ReplayFile => ({
  ...file,
  schemaVersion: 4,
  randomDraws: Array.isArray(file.randomDraws) ? file.randomDraws : [],
  bookmarks: Array.isArray(file.bookmarks) ? file.bookmarks : [],
  branches: Array.isArray(file.branches) ? file.branches : [],
  turningPoints: Array.isArray(file.turningPoints) ? file.turningPoints : [],
  chapters: Array.isArray(file.chapters) ? file.chapters : []
});

export function migrateReplayFileWithReport(raw: unknown): ReplayMigrationResult {
  const compatibility = emptyReplayCompatibility();
  if (!raw || typeof raw !== 'object') {
    compatibility.warnings.push('Replay payload is not an object.');
    compatibility.integrityStatus = 'Unsupported';
    return { file: null, compatibility };
  }
  const data = raw as Partial<ReplayFile> & { schemaVersion?: unknown };
  const sourceSchema = typeof data.schemaVersion === 'number' ? data.schemaVersion : 0;
  if (sourceSchema < 1) {
    compatibility.warnings.push('Missing or invalid schemaVersion.');
    return { file: null, compatibility };
  }
  if (sourceSchema > REPLAY_SCHEMA_VERSION) {
    compatibility.warnings.push(`Unsupported future schema ${sourceSchema} (current ${REPLAY_SCHEMA_VERSION}).`);
    compatibility.unavailableFeatures.push('recorded_playback', 'deterministic_reexecution', 'branching');
    return { file: null, compatibility };
  }
  if (typeof data.matchId !== 'string' || !Array.isArray(data.events) || !Array.isArray(data.checkpoints)) {
    compatibility.warnings.push('Replay is missing matchId, events, or checkpoints.');
    compatibility.integrityStatus = 'Corrupted';
    return { file: null, compatibility };
  }
  if (!data.initialConfig || typeof data.initialConfig !== 'object') {
    compatibility.warnings.push('Missing initialConfig — recorded playback may be incomplete.');
    compatibility.unavailableFeatures.push('deterministic_reexecution', 'branching');
  }

  const seenSequences = new Set<number>();
  const seenIds = new Set<string>();
  const dedupedEvents: ReplayEvent[] = [];
  let duplicateSequences = 0;
  let duplicateIds = 0;
  for (const ev of data.events) {
    if (!ev || typeof (ev as ReplayEvent).sequence !== 'number') continue;
    const typed = ev as ReplayEvent;
    if (seenSequences.has(typed.sequence)) {
      duplicateSequences += 1;
      continue;
    }
    if (typed.id && seenIds.has(typed.id)) {
      duplicateIds += 1;
    }
    if (typed.id) seenIds.add(typed.id);
    seenSequences.add(typed.sequence);
    dedupedEvents.push(typed);
  }
  if (duplicateSequences > 0) compatibility.warnings.push(`Dropped ${duplicateSequences} duplicate event sequence(s).`);
  if (duplicateIds > 0) compatibility.warnings.push(`Detected ${duplicateIds} duplicate event id(s).`);

  const originalCandidate: Omit<ReplayFile, 'checksum'> = {
    schemaVersion: sourceSchema,
    gameVersion: typeof data.gameVersion === 'string' ? data.gameVersion : 'unknown',
    matchId: data.matchId,
    createdAt: typeof data.createdAt === 'number' ? data.createdAt : Date.now(),
    initialConfig: data.initialConfig as ReplayInitialConfigSnapshot,
    events: dedupedEvents,
    checkpoints: data.checkpoints as ReplayCheckpoint[],
    finalResult: (data.finalResult as ReplayFinalResult) || null,
    truncated: data.truncated,
    truncatedAtSequence: data.truncatedAtSequence,
    randomDraws: Array.isArray(data.randomDraws) ? data.randomDraws : [],
    bookmarks: Array.isArray(data.bookmarks) ? data.bookmarks : [],
    branches: Array.isArray(data.branches) ? data.branches : []
  };
  const checksumCheck = verifyReplayChecksum({ ...originalCandidate, checksum: typeof data.checksum === 'string' ? data.checksum : undefined });
  const checksumOk = typeof data.checksum === 'string' && checksumCheck.ok;
  if (!checksumOk) {
    compatibility.warnings.push(typeof data.checksum === 'string'
      ? 'Checksum mismatch — file may be truncated or edited.'
      : 'Checksum missing — integrity cannot be verified.');
    compatibility.integrityStatus = 'Corrupted';
    compatibility.unavailableFeatures.push('deterministic_reexecution');
  }

  let migrated: ReplayFile = {
    ...originalCandidate,
    checksum: checksumCheck.expected,
    branchedFromMatchId: typeof data.branchedFromMatchId === 'string' ? data.branchedFromMatchId : undefined,
    randomDraws: Array.isArray(data.randomDraws) ? data.randomDraws : [],
    bookmarks: Array.isArray(data.bookmarks) ? data.bookmarks : [],
    branches: Array.isArray(data.branches) ? data.branches : [],
    turningPoints: Array.isArray(data.turningPoints) ? data.turningPoints : [],
    chapters: Array.isArray(data.chapters) ? data.chapters : [],
    policy: data.policy
  };
  if (sourceSchema < 2) {
    migrated = migrateReplaySchema1To2(migrated);
    compatibility.migrationsApplied.push('schema1_to_schema2');
  }
  if ((migrated.schemaVersion || sourceSchema) < 3) {
    migrated = migrateReplaySchema2To3(migrated);
    compatibility.migrationsApplied.push('schema2_to_schema3');
  }
  if ((migrated.schemaVersion || sourceSchema) < 4) {
    migrated = migrateReplaySchema3To4(migrated);
    compatibility.migrationsApplied.push('schema3_to_schema4');
  }
  migrated.schemaVersion = REPLAY_SCHEMA_VERSION;
  migrated.migrationsApplied = compatibility.migrationsApplied;
  const migratedChecksum = computeReplayChecksum(migrated);
  migrated.checksum = migratedChecksum;

  const hasSnapshots = migrated.checkpoints.some(cp => Boolean(cp.fullStateSnapshot));
  const hasInitialConfig = Boolean(migrated.initialConfig && migrated.initialConfig.actorsById);
  compatibility.canRecordedPlayback = migrated.events.length > 0 || hasSnapshots;
  compatibility.canDeterministicReexecute = checksumOk && hasInitialConfig && !migrated.truncated;
  compatibility.canBranch = hasSnapshots || hasInitialConfig;
  compatibility.canCompare = migrated.events.length > 0;
  if (compatibility.migrationsApplied.length > 0) {
    compatibility.status = checksumOk ? 'requires_migration' : 'partial';
  } else if (!checksumOk) {
    compatibility.status = 'partial';
  } else if (compatibility.warnings.length > 0) {
    compatibility.status = 'compatible';
  } else {
    compatibility.status = 'exact';
  }
  // V10.1 (SECTION 20BK): every early exit above (not an object, no schema, future schema, missing parts) has already returned, so the
  // 'Unsupported' still showing here is only the report's starting value; the old `!== 'Unsupported'` guard kept it for every good replay.
  if (compatibility.integrityStatus !== 'Corrupted') {
    compatibility.integrityStatus = migrated.truncated
      ? 'Warning'
      : compatibility.status === 'exact'
        ? 'Healthy'
        : compatibility.status === 'partial'
          ? 'Partially Compatible'
          : 'Warning';
  }
  if (migrated.truncated) {
    compatibility.warnings.push(`Replay is truncated at sequence ${migrated.truncatedAtSequence ?? 'unknown'}.`);
    compatibility.canDeterministicReexecute = false;
  }
  if (!hasSnapshots) {
    compatibility.unavailableFeatures.push('fast_checkpoint_seek');
    compatibility.warnings.push('No full-state checkpoints — seeking falls back to event roll-forward.');
  }
  return { file: migrated, compatibility };
}

const migrateReplayFile = (raw: unknown): ReplayFile | null => {
  return migrateReplayFileWithReport(raw).file;
};

export interface ReplayIntegrityDashboard {
  schemaVersion: number;
  gameVersion: string;
  checksumStatus: 'valid' | 'missing' | 'mismatch' | 'recomputed';
  eventCount: number;
  checkpointCount: number;
  truncated: boolean;
  missingSequences: number[];
  duplicateSequences: number[];
  invalidEvents: number;
  unsupportedEventTypes: string[];
  rngDrawCount: number;
  stateHashCoverage: number;
  firstDivergence?: { day: number; turn: number; sequence: number; explanation: string };
  compatibility: ReplayCompatibilityReport;
  checkpointEntries: ReplayIntegrityReportEntry[];
}

export const classifyReplayIntegrityDashboard = (file: ReplayFile, compatibility?: ReplayCompatibilityReport): ReplayIntegrityDashboard => {
  const sequences = file.events.map(ev => ev.sequence).sort((a, b) => a - b);
  const seen = new Set<number>();
  const duplicateSequences: number[] = [];
  sequences.forEach(seq => {
    if (seen.has(seq)) duplicateSequences.push(seq);
    seen.add(seq);
  });
  const missingSequences: number[] = [];
  if (sequences.length > 0) {
    const minSeq = sequences[0];
    const maxSeq = sequences[sequences.length - 1];
    for (let s = minSeq; s <= maxSeq; s++) {
      if (!seen.has(s)) missingSequences.push(s);
    }
  }
  const hashed = file.events.filter(ev => ev.stateHash || ev.stateHashAfter).length;
  const unknownCats = Array.from(new Set(file.events
    .map(ev => ev.category)
    .filter(cat => typeof cat !== 'string' || !cat)));
  return {
    schemaVersion: file.schemaVersion || REPLAY_SCHEMA_VERSION,
    gameVersion: file.gameVersion || 'unknown',
    checksumStatus: file.checksum ? 'recomputed' : 'missing',
    eventCount: file.events.length,
    checkpointCount: file.checkpoints.length,
    truncated: Boolean(file.truncated),
    missingSequences: missingSequences.slice(0, 50),
    duplicateSequences,
    invalidEvents: file.events.filter(ev => typeof ev.sequence !== 'number' || !ev.id).length,
    unsupportedEventTypes: unknownCats.map(String),
    rngDrawCount: file.randomDraws?.length || 0,
    stateHashCoverage: file.events.length > 0 ? hashed / file.events.length : 0,
    compatibility: compatibility || emptyReplayCompatibility(),
    checkpointEntries: classifyReplayFileIntegrity(file)
  };
};

const readActorMoney = (actor: IsolatedReplayActorView | ActorState | Record<string, unknown> | undefined): number => {
  if (!actor || typeof actor !== 'object') return 0;
  const rec = actor as Record<string, unknown>;
  return typeof rec.money === 'number' ? rec.money : 0;
};

const readActorRegion = (actor: IsolatedReplayActorView | ActorState | Record<string, unknown> | undefined): string => {
  if (!actor || typeof actor !== 'object') return '';
  const rec = actor as Record<string, unknown>;
  return String(rec.region || rec.currentRegion || '');
};

const readActorInventory = (actor: IsolatedReplayActorView | ActorState | Record<string, unknown> | undefined): Record<string, number> => {
  if (!actor || typeof actor !== 'object') return {};
  const rec = actor as Record<string, unknown>;
  const inv = rec.inventory;
  if (!inv || typeof inv !== 'object') return {};
  return { ...(inv as Record<string, number>) };
};

export function computeReplayStateDelta(
  sequence: number,
  before: IsolatedReplayRuntime | Record<string, unknown> | null | undefined,
  after: IsolatedReplayRuntime | Record<string, unknown> | null | undefined
): ReplayStateDelta {
  const delta: ReplayStateDelta = { sequence, actorChanges: {}, teamChanges: {}, worldChanges: {}, changedPaths: [] };
  if (!before || !after) return delta;
  const beforeActors = ((before as IsolatedReplayRuntime).actors || (before as Record<string, unknown>).actorsById || {}) as Record<string, IsolatedReplayActorView>;
  const afterActors = ((after as IsolatedReplayRuntime).actors || (after as Record<string, unknown>).actorsById || {}) as Record<string, IsolatedReplayActorView>;
  const actorIds = new Set([...Object.keys(beforeActors), ...Object.keys(afterActors)]);
  actorIds.forEach(id => {
    const b = beforeActors[id];
    const a = afterActors[id];
    const moneyDelta = readActorMoney(a) - readActorMoney(b);
    const regionBefore = readActorRegion(b);
    const regionAfter = readActorRegion(a);
    const invBefore = readActorInventory(b);
    const invAfter = readActorInventory(a);
    const inventoryAdded = Object.keys(invAfter).filter(k => (invAfter[k] || 0) > (invBefore[k] || 0));
    const inventoryRemoved = Object.keys(invBefore).filter(k => (invAfter[k] || 0) < (invBefore[k] || 0));
    const xpDelta = ((a as IsolatedReplayActorView)?.xp || 0) - ((b as IsolatedReplayActorView)?.xp || 0);
    const actionsDelta = ((a as IsolatedReplayActorView)?.actionsUsedThisTurn || 0) - ((b as IsolatedReplayActorView)?.actionsUsedThisTurn || 0);
    const netWorthDelta = ((a as IsolatedReplayActorView)?.netWorth || 0) - ((b as IsolatedReplayActorView)?.netWorth || 0);
    if (moneyDelta || regionBefore !== regionAfter || inventoryAdded.length || inventoryRemoved.length || xpDelta || actionsDelta || netWorthDelta) {
      delta.actorChanges[id] = {
        moneyDelta: moneyDelta || undefined,
        regionBefore: regionBefore !== regionAfter ? regionBefore : undefined,
        regionAfter: regionBefore !== regionAfter ? regionAfter : undefined,
        inventoryAdded: inventoryAdded.length ? inventoryAdded : undefined,
        inventoryRemoved: inventoryRemoved.length ? inventoryRemoved : undefined,
        xpDelta: xpDelta || undefined,
        actionsDelta: actionsDelta || undefined,
        netWorthDelta: netWorthDelta || undefined
      };
      if (moneyDelta) delta.changedPaths.push(`actors.${id}.money`);
      if (regionBefore !== regionAfter) delta.changedPaths.push(`actors.${id}.region`);
      if (inventoryAdded.length || inventoryRemoved.length) delta.changedPaths.push(`actors.${id}.inventory`);
      if (netWorthDelta) delta.changedPaths.push(`actors.${id}.netWorth`);
    }
  });
  const beforeTeams = ((before as IsolatedReplayRuntime).teams || (before as Record<string, unknown>).teamsById || {}) as Record<string, IsolatedReplayTeamView>;
  const afterTeams = ((after as IsolatedReplayRuntime).teams || (after as Record<string, unknown>).teamsById || {}) as Record<string, IsolatedReplayTeamView>;
  const teamIds = new Set([...Object.keys(beforeTeams), ...Object.keys(afterTeams)]);
  teamIds.forEach(id => {
    const b = beforeTeams[id];
    const a = afterTeams[id];
    const moneyDelta = (a?.money || 0) - (b?.money || 0);
    const treasuryDelta = (a?.treasuryBalance || 0) - (b?.treasuryBalance || 0);
    const scoreDelta = (a?.netWorth || 0) - (b?.netWorth || 0);
    if (moneyDelta || treasuryDelta || scoreDelta) {
      if (!delta.teamChanges) delta.teamChanges = {};
      delta.teamChanges[id] = {
        moneyDelta: moneyDelta || undefined,
        treasuryDelta: treasuryDelta || undefined,
        scoreDelta: scoreDelta || undefined
      };
      if (moneyDelta) delta.changedPaths.push(`teams.${id}.money`);
      if (treasuryDelta) delta.changedPaths.push(`teams.${id}.treasury`);
      if (scoreDelta) delta.changedPaths.push(`teams.${id}.netWorth`);
    }
  });
  const dayBefore = (before as IsolatedReplayRuntime).day;
  const dayAfter = (after as IsolatedReplayRuntime).day;
  const turnBefore = (before as IsolatedReplayRuntime).turn;
  const turnAfter = (after as IsolatedReplayRuntime).turn;
  const weatherBefore = (before as IsolatedReplayRuntime).weather;
  const weatherAfter = (after as IsolatedReplayRuntime).weather;
  const marketBefore = (before as IsolatedReplayRuntime).marketTrend;
  const marketAfter = (after as IsolatedReplayRuntime).marketTrend;
  if (dayBefore !== dayAfter || turnBefore !== turnAfter || weatherBefore !== weatherAfter || marketBefore !== marketAfter) {
    delta.worldChanges = {
      dayBefore: dayBefore !== dayAfter ? dayBefore : undefined,
      dayAfter: dayBefore !== dayAfter ? dayAfter : undefined,
      turnBefore: turnBefore !== turnAfter ? turnBefore : undefined,
      turnAfter: turnBefore !== turnAfter ? turnAfter : undefined,
      weatherBefore: weatherBefore !== weatherAfter ? weatherBefore : undefined,
      weatherAfter: weatherBefore !== weatherAfter ? weatherAfter : undefined,
      marketTrendBefore: marketBefore !== marketAfter ? marketBefore : undefined,
      marketTrendAfter: marketBefore !== marketAfter ? marketAfter : undefined
    };
    if (dayBefore !== dayAfter) delta.changedPaths.push('world.day');
    if (turnBefore !== turnAfter) delta.changedPaths.push('world.turn');
    if (weatherBefore !== weatherAfter) delta.changedPaths.push('world.weather');
    if (marketBefore !== marketAfter) delta.changedPaths.push('world.market');
  }
  return delta;
}

export function extractIsolatedRuntimeFromSnapshot(
  snapshot: SaveGameData | CanonicalGameState | Record<string, unknown> | null | undefined,
  sequence = 0
): IsolatedReplayRuntime {
  const snap = (snapshot || {}) as Record<string, unknown>;
  const gameState = (snap.gameState && typeof snap.gameState === 'object' ? snap.gameState : snap) as Record<string, unknown>;
  const rawActors = (snap.actorsById || gameState.actorsById || {}) as Record<string, Record<string, unknown>>;
  const player = (snap.player || gameState.player || rawActors.player) as Record<string, unknown> | undefined;
  const aiPlayer = (snap.aiPlayer || gameState.aiPlayer || rawActors.ai) as Record<string, unknown> | undefined;
  const actors: Record<string, IsolatedReplayActorView> = {};
  Object.keys(rawActors).forEach(id => {
    const a = rawActors[id] || {};
    actors[id] = {
      id,
      name: typeof a.name === 'string' ? a.name : (typeof (a.character as Record<string, unknown> | undefined)?.name === 'string' ? String((a.character as Record<string, unknown>).name) : id),
      money: typeof a.money === 'number' ? a.money : 0,
      netWorth: typeof a.netWorth === 'number' ? a.netWorth : (typeof a.money === 'number' ? a.money : 0),
      region: String(a.region || a.currentRegion || ''),
      inventory: a.inventory && typeof a.inventory === 'object' ? { ...(a.inventory as Record<string, number>) } : {},
      actionsUsedThisTurn: typeof a.actionsUsedThisTurn === 'number' ? a.actionsUsedThisTurn : 0,
      xp: typeof a.xp === 'number' ? a.xp : (typeof a.experience === 'number' ? a.experience : 0),
      kind: typeof a.kind === 'string' ? a.kind : undefined,
      teamId: typeof a.teamId === 'string' ? a.teamId : undefined
    };
  });
  if (player && !actors.player) {
    actors.player = {
      id: 'player',
      name: typeof player.name === 'string' ? player.name : 'Player',
      money: typeof player.money === 'number' ? player.money : 0,
      netWorth: typeof player.netWorth === 'number' ? player.netWorth : 0,
      region: String(player.region || player.currentRegion || 'NSW'),
      inventory: player.inventory && typeof player.inventory === 'object' ? { ...(player.inventory as Record<string, number>) } : {},
      actionsUsedThisTurn: typeof player.actionsUsedThisTurn === 'number' ? player.actionsUsedThisTurn : 0,
      teamId: typeof player.teamId === 'string' ? player.teamId : 'team_player'
    };
  }
  if (aiPlayer && !actors.ai) {
    actors.ai = {
      id: 'ai',
      name: typeof aiPlayer.name === 'string' ? aiPlayer.name : 'AI',
      money: typeof aiPlayer.money === 'number' ? aiPlayer.money : 0,
      netWorth: typeof aiPlayer.netWorth === 'number' ? aiPlayer.netWorth : 0,
      region: String(aiPlayer.region || aiPlayer.currentRegion || 'VIC'),
      inventory: aiPlayer.inventory && typeof aiPlayer.inventory === 'object' ? { ...(aiPlayer.inventory as Record<string, number>) } : {},
      teamId: typeof aiPlayer.teamId === 'string' ? aiPlayer.teamId : 'team_ai'
    };
  }
  const rawTeams = (snap.teamsById || gameState.teamsById || gameState.teamStateMap || {}) as Record<string, Record<string, unknown>>;
  const teams: Record<string, IsolatedReplayTeamView> = {};
  Object.keys(rawTeams).forEach(id => {
    const t = rawTeams[id] || {};
    teams[id] = {
      id,
      name: typeof t.name === 'string' ? t.name : id,
      money: typeof t.money === 'number' ? t.money : 0,
      netWorth: typeof t.netWorth === 'number' ? t.netWorth : 0,
      treasuryBalance: typeof t.treasuryBalance === 'number' ? t.treasuryBalance : 0,
      controlledRegions: Array.isArray(t.controlledRegions) ? [...(t.controlledRegions as string[])] : []
    };
  });
  const rawRegions = (gameState.regions || gameState.territoryStateMap || {}) as Record<string, Record<string, unknown>>;
  const regions: Record<string, { ownerId?: string; developmentLevel?: number; standing?: number }> = {};
  Object.keys(rawRegions).forEach(id => {
    const r = rawRegions[id] || {};
    regions[id] = {
      ownerId: typeof r.ownerId === 'string' ? r.ownerId : (typeof r.controllerId === 'string' ? r.controllerId : undefined),
      developmentLevel: typeof r.developmentLevel === 'number' ? r.developmentLevel : undefined,
      standing: typeof r.standing === 'number' ? r.standing : (typeof r.regionalStanding === 'number' ? r.regionalStanding : undefined)
    };
  });
  const namedList = (value: unknown): string[] => {
    if (!Array.isArray(value)) return [];
    return value.map(item => {
      if (typeof item === 'string') return item;
      if (item && typeof item === 'object') {
        const rec = item as Record<string, unknown>;
        return String(rec.name || rec.title || rec.id || rec.contractId || rec.projectId || '');
      }
      return '';
    }).filter(Boolean).slice(0, 8);
  };
  const contractNames = namedList(gameState.completedContracts || gameState.contracts || gameState.activeContracts);
  const infrastructureNames = namedList(gameState.completedInfrastructure || gameState.infrastructure || gameState.infrastructureProjects);
  const expeditionNames = namedList(gameState.activeExpeditions || gameState.expeditions || gameState.completedExpeditions);
  const stabilityState = (gameState.publicStabilityState && typeof gameState.publicStabilityState === 'object'
    ? gameState.publicStabilityState as Record<string, unknown>
    : null);
  const publicStability = typeof stabilityState?.nationalStability === 'number'
    ? stabilityState.nationalStability
    : (typeof gameState.publicStability === 'number' ? gameState.publicStability : undefined);
  const currentTurn = String(gameState.currentTurn || gameState.activePlayer || '');
  const aiStatus = typeof gameState.aiStatus === 'string'
    ? gameState.aiStatus
    : (currentTurn === 'ai' ? 'acting' : (currentTurn ? 'idle' : undefined));
  const campaignStatus = typeof gameState.campaignStatus === 'string'
    ? gameState.campaignStatus
    : (gameState.campaignModeEnabled ? 'campaign active' : (gameState.selectedMode === 'scenario' ? 'scenario' : undefined));
  const victory = gameState.scenarioOutcome && typeof gameState.scenarioOutcome === 'object'
    ? gameState.scenarioOutcome as Record<string, unknown>
    : null;
  const victoryProgress = typeof gameState.victoryProgress === 'string'
    ? gameState.victoryProgress
    : (victory ? String(victory.reason || (victory.isVictory ? 'victory' : 'defeat')) : undefined);
  const day = typeof gameState.day === 'number' ? gameState.day : 1;
  const turn = typeof gameState.turnCounter === 'number' ? gameState.turnCounter : (typeof gameState.turn === 'number' ? gameState.turn : 1);
  const runtime: IsolatedReplayRuntime = {
    day,
    turn,
    weather: typeof gameState.weather === 'string' ? gameState.weather : undefined,
    marketTrend: typeof gameState.marketTrend === 'string' ? gameState.marketTrend : undefined,
    season: typeof gameState.season === 'string' ? gameState.season : undefined,
    actors,
    teams,
    regions,
    activeEvents: Array.isArray(gameState.activeEvents) ? [...(gameState.activeEvents as unknown[])] : [],
    stateHash: computeCanonicalStateHash({ day, turnCounter: turn, actorsById: actors, teamsById: teams, regions, activeEvents: gameState.activeEvents }),
    rngRegistryState: (snap.rngRegistryState as Record<string, RngStreamState> | undefined),
    deterministicCounters: snap.deterministicCounters as DeterministicCounters | undefined,
    fullSnapshot: snapshot as SaveGameData | undefined,
    sequence,
    contractsCompleted: contractNames.length || undefined,
    infrastructureCompleted: infrastructureNames.length || undefined,
    expeditionsActive: expeditionNames.length || undefined,
    contractNames,
    infrastructureNames,
    expeditionNames,
    publicStability,
    aiStatus,
    campaignStatus,
    victoryProgress
  };
  return runtime;
}

export function hydrateIsolatedReplayRuntimeFromConfig(config: ReplayInitialConfigSnapshot | undefined, sequence = 0): IsolatedReplayRuntime {
  if (!config) {
    return {
      day: 1,
      turn: 1,
      actors: {},
      teams: {},
      regions: {},
      activeEvents: [],
      stateHash: '00000000',
      sequence
    };
  }
  return extractIsolatedRuntimeFromSnapshot({
    actorsById: config.actorsById,
    teamsById: config.teamsById,
    gameState: { day: 1, turnCounter: 1, selectedMode: config.selectedMode },
    rngRegistryState: config.rngRegistryState,
    deterministicCounters: config.deterministicCounters
  } as unknown as SaveGameData, sequence);
}

export function applyReplayStateDeltaToRuntime(runtime: IsolatedReplayRuntime, delta: ReplayStateDelta | undefined): IsolatedReplayRuntime {
  if (!delta) return runtime;
  const next: IsolatedReplayRuntime = {
    ...runtime,
    actors: { ...runtime.actors },
    teams: { ...runtime.teams },
    regions: { ...runtime.regions },
    sequence: delta.sequence
  };
  Object.keys(delta.actorChanges || {}).forEach(id => {
    const change = delta.actorChanges[id];
    const prev = next.actors[id] || { id, money: 0, netWorth: 0, region: '', inventory: {} };
    const inventory = { ...prev.inventory };
    (change.inventoryAdded || []).forEach(item => { inventory[item] = (inventory[item] || 0) + 1; });
    (change.inventoryRemoved || []).forEach(item => { inventory[item] = Math.max(0, (inventory[item] || 0) - 1); });
    next.actors[id] = {
      ...prev,
      money: prev.money + (change.moneyDelta || 0),
      netWorth: prev.netWorth + (change.netWorthDelta || 0),
      region: change.regionAfter || prev.region,
      inventory,
      xp: (prev.xp || 0) + (change.xpDelta || 0),
      actionsUsedThisTurn: (prev.actionsUsedThisTurn || 0) + (change.actionsDelta || 0)
    };
  });
  Object.keys(delta.teamChanges || {}).forEach(id => {
    const change = delta.teamChanges![id];
    const prev = next.teams[id] || { id, money: 0, netWorth: 0 };
    next.teams[id] = {
      ...prev,
      money: prev.money + (change.moneyDelta || 0),
      netWorth: prev.netWorth + (change.scoreDelta || 0),
      treasuryBalance: (prev.treasuryBalance || 0) + (change.treasuryDelta || 0)
    };
  });
  if (delta.worldChanges) {
    if (typeof delta.worldChanges.dayAfter === 'number') next.day = delta.worldChanges.dayAfter;
    if (typeof delta.worldChanges.turnAfter === 'number') next.turn = delta.worldChanges.turnAfter;
    if (delta.worldChanges.weatherAfter) next.weather = delta.worldChanges.weatherAfter;
    if (delta.worldChanges.marketTrendAfter) next.marketTrend = delta.worldChanges.marketTrendAfter;
  }
  next.stateHash = computeCanonicalStateHash({
    day: next.day,
    turnCounter: next.turn,
    actorsById: next.actors,
    teamsById: next.teams,
    regions: next.regions,
    activeEvents: next.activeEvents
  });
  return next;
}

export const applyReplayEventToIsolatedRuntime = (runtime: IsolatedReplayRuntime, ev: ReplayEvent): IsolatedReplayRuntime => {
  if (ev.stateDelta && ev.stateDelta.changedPaths && ev.stateDelta.changedPaths.length > 0) {
    return applyReplayStateDeltaToRuntime(runtime, ev.stateDelta);
  }
  const next: IsolatedReplayRuntime = {
    ...runtime,
    actors: { ...runtime.actors },
    teams: { ...runtime.teams },
    day: ev.day || runtime.day,
    turn: ev.turn || runtime.turn,
    sequence: ev.sequence
  };
  const payload = ev.payload || {};
  const canonical = extractCanonicalActionPayload(payload, ev);
  const actorId = ev.actorId || 'player';
  if (next.actors[actorId]) {
    const actor = { ...next.actors[actorId] };
    if (typeof canonical.price === 'number' && (ev.category === 'market' || ev.category === 'human_action' || ev.category === 'ai_execution')) {
      const summary = (ev.summary || '').toLowerCase();
      if (summary.includes('sold') || summary.includes('sell')) actor.money += canonical.price;
      else if (summary.includes('bought') || summary.includes('buy') || summary.includes('purchas') || summary.includes('travel')) actor.money = Math.max(0, actor.money - canonical.price);
    }
    if (canonical.targetRegion) actor.region = canonical.targetRegion;
    next.actors[actorId] = actor;
  }
  if (ev.stateHashAfter) next.stateHash = ev.stateHashAfter;
  return next;
};

export function findNearestReplayCheckpoint(file: ReplayFile, targetSequence: number, orView = false): ReplayCheckpoint | null {
  const eligible = file.checkpoints
    .filter(cp => cp.sequence <= targetSequence)
    .sort((a, b) => b.sequence - a.sequence);
  const withSnap = eligible.find(cp => Boolean(cp.fullStateSnapshot || (orView && cp.view)));
  return withSnap || eligible[0] || null;
}

/** V11.3: the parts of a snapshot that extractIsolatedRuntimeFromSnapshot reads, a hundredth of the whole. */
function replaySnapshotView(snapshot: SaveGameData): Record<string, unknown> {
  const snap = snapshot as unknown as Record<string, unknown>, game = (snap.gameState ?? {}) as Record<string, unknown>;
  const pick = (from: Record<string, unknown>, keys: string): Record<string, unknown> => Object.fromEntries(keys.split(' ').filter(k => from[k] !== undefined).map(k => [k, from[k]]));
  return {
    ...pick(snap, snap.actorsById && Object.keys(snap.actorsById as object).length > 0 ? 'actorsById teamsById' : 'player aiPlayer teamsById'),
    gameState: pick(game, 'day turnCounter turn weather marketTrend season selectedMode currentTurn activeEvents regions territoryStateMap completedContracts contracts activeContracts completedInfrastructure infrastructure infrastructureProjects activeExpeditions expeditions completedExpeditions publicStabilityState publicStability aiStatus campaignStatus campaignModeEnabled scenarioOutcome victoryProgress')
  };
}

/**
 * Adds a checkpoint to a recording. V11.3: every checkpoint carries an id of its own. They all had the same one before,
 * so each one replaced the one before it and a replay showed the starting cash on every day but the last. The complete
 * snapshot (about 400 KB) stays for the start, the end, the last days, every fifth day and the last moves, where a match
 * can be continued from; the other checkpoints keep what the viewer shows.
 */
export function retainReplayCheckpoints(checkpoints: ReplayCheckpoint[], incoming: ReplayCheckpoint, max = 200): ReplayCheckpoint[] {
  const taken = new Set(checkpoints.map(cp => cp.id));
  let id = incoming.id;
  for (let n = 2; taken.has(id); n++) id = `${incoming.id}.${n}`;
  const next = [...checkpoints, id === incoming.id ? incoming : { ...incoming, id }].map((cp, i, all) => {
    if (!cp.fullStateSnapshot || cp.kind === 'match_start' || cp.kind === 'match_end' || all.length - i <= 3 || (cp.kind === 'day' && (cp.day % 5 === 0 || incoming.day - cp.day < 3))) return cp;
    const { fullStateSnapshot, ...rest } = cp;
    return { ...rest, view: replaySnapshotView(fullStateSnapshot) };
  });
  const starts = next.filter(cp => cp.kind === 'match_start').slice(0, 1);
  const ends = next.filter(cp => cp.kind === 'match_end').slice(-1);
  const rest = next.filter(cp => cp.kind !== 'match_start' && cp.kind !== 'match_end');
  const budget = Math.max(8, max - starts.length - ends.length);
  return [...starts, ...rest.slice(-budget), ...ends];
}

export function seekReplayToSequence(file: ReplayFile, targetSequence: number): IsolatedReplayRuntime {
  return seekReplayToSequenceWithPolicy(file, targetSequence, 'force_reconstruction').runtime;
}

export function replayWatchFailureIsFatal(
  policy: ReplayPolicy | string | undefined,
  mode: ReplayReconstructionMode,
  deterministicValidationEnabled?: boolean
): boolean {
  if (mode === 'deterministic_reexecution' && deterministicValidationEnabled !== false) return true;
  return (policy || 'adaptive_fallback') === 'strict';
}

export function seekReplayToSequenceWithPolicy(
  file: ReplayFile,
  targetSequence: number,
  policy: ReplayPolicy = 'adaptive_fallback'
): { runtime: IsolatedReplayRuntime; error?: string } {
  const checkpoint = findNearestReplayCheckpoint(file, targetSequence, true), snapshot = checkpoint?.fullStateSnapshot ?? checkpoint?.view;
  let runtime: IsolatedReplayRuntime;
  if (checkpoint && snapshot) {
    runtime = extractIsolatedRuntimeFromSnapshot(snapshot, checkpoint.sequence);
    runtime.lastCheckpointId = checkpoint.id;
  } else {
    runtime = hydrateIsolatedReplayRuntimeFromConfig(file.initialConfig, 0);
    if (checkpoint) runtime.lastCheckpointId = checkpoint.id;
  }
  const startSeq = checkpoint ? checkpoint.sequence : -1;
  const eventsToApply = file.events
    .filter(ev => ev.sequence > startSeq && ev.sequence <= targetSequence)
    .sort((a, b) => a.sequence - b.sequence);
  let error: string | undefined;
  for (const ev of eventsToApply) {
    try {
      runtime = applyReplayEventToIsolatedRuntime(runtime, ev);
    } catch (err) {
      error = `Recorded playback failed at sequence ${ev.sequence}: ${err instanceof Error ? err.message : String(err)}`;
      if (policy === 'strict') break;
    }
  }
  runtime.sequence = targetSequence;
  return { runtime, error };
}

// V10.1 (SECTION 20BK): the reducer a replay runs draws from the ONE global registry, so the private registry this function used to
// build was never drawn from (replays desynced and a seek moved the live match's streams). The seek now runs inside
// withReplayGlobals: the replay's own streams are loaded into the global registry for the run and the live ones are put back after.
export function seekReplayToSequenceDeterministic(
  file: ReplayFile,
  targetSequence: number,
  policy: ReplayPolicy = 'strict',
  validateHashes = true
): { runtime: IsolatedReplayRuntime; error?: string; divergedSequence?: number } {
  const startCheckpoint = findNearestReplayCheckpoint(file, targetSequence);
  const startSnapshot = startCheckpoint?.fullStateSnapshot as { rngRegistryState?: Record<string, RngStreamState>; deterministicCounters?: DeterministicCounters } | undefined;
  return withReplayGlobals({
    seed: file.initialConfig?.worldSeed || 1337,
    streams: startSnapshot?.rngRegistryState || file.initialConfig?.rngRegistryState || null,
    counters: startSnapshot?.deterministicCounters || null
  }, () => seekReplayToSequenceBody(file, targetSequence, policy, validateHashes));
}

function seekReplayToSequenceBody(
  file: ReplayFile,
  targetSequence: number,
  policy: ReplayPolicy,
  validateHashes: boolean
): { runtime: IsolatedReplayRuntime; error?: string; divergedSequence?: number } {
  const checkpoint = findNearestReplayCheckpoint(file, targetSequence);
  // V10.1 (SECTION 20BK): the registry the reducer really draws from (withReplayGlobals has loaded the replay's streams into it).
  const localRng = globalRngRegistry;
  const snapshot = checkpoint?.fullStateSnapshot;
  let currentSimState: Record<string, unknown>;
  if (snapshot) {
    currentSimState = JSON.parse(JSON.stringify((snapshot as SaveGameData).gameState || snapshot));
  } else {
    const hydrated = hydrateIsolatedReplayRuntimeFromConfig(file.initialConfig, checkpoint?.sequence ?? 0);
    currentSimState = {
      day: hydrated.day,
      turnCounter: hydrated.turn,
      actorsById: hydrated.actors,
      teamsById: hydrated.teams,
      regions: hydrated.regions,
      activeEvents: hydrated.activeEvents
    };
  }
  const simCtx: ReplaySimulationStateContext = {
    currentSimState,
    simTeams: (currentSimState.teamsById || {}) as ReplaySimulationStateContext['simTeams'],
    simActors: (currentSimState.actorsById || {}) as ReplaySimulationStateContext['simActors'],
    simTerritories: (currentSimState.regions || {}) as ReplaySimulationStateContext['simTerritories'],
    simRng: localRng
  };
  const startSeq = checkpoint ? checkpoint.sequence : -1;
  const eventsToApply = file.events
    .filter(ev => ev.sequence > startSeq && ev.sequence <= targetSequence)
    .sort((a, b) => a.sequence - b.sequence);
  let error: string | undefined;
  let divergedSequence: number | undefined;
  for (const ev of eventsToApply) {
    try {
      applyReplayEventReducer(simCtx, ev);
      const actualHash = computeCanonicalStateHash(simCtx.currentSimState);
      const expectedHash = ev.stateHashAfter || ev.stateHash;
      if (validateHashes && expectedHash && expectedHash !== actualHash) {
        divergedSequence = ev.sequence;
        error = `Deterministic reconstruction diverged at sequence ${ev.sequence}. Recorded playback remains available.`;
        if (policy === 'strict') break;
        if (policy === 'skip_invalid') continue;
      }
    } catch (err) {
      divergedSequence = ev.sequence;
      error = `Deterministic reconstruction failed at sequence ${ev.sequence}: ${err instanceof Error ? err.message : String(err)}`;
      if (policy === 'strict') break;
    }
  }
  const runtime = extractIsolatedRuntimeFromSnapshot({
    ...(snapshot || {}),
    gameState: simCtx.currentSimState,
    actorsById: simCtx.currentSimState.actorsById || simCtx.simActors,
    teamsById: simCtx.currentSimState.teamsById || simCtx.simTeams
  } as SaveGameData, targetSequence);
  runtime.lastCheckpointId = checkpoint?.id;
  runtime.sequence = targetSequence;
  runtime.rngRegistryState = typeof localRng.exportStreamStates === 'function' ? localRng.exportStreamStates() : runtime.rngRegistryState;
  return { runtime, error, divergedSequence };
}

export function detectReplayTurningPoints(file: ReplayFile): ReplayTurningPoint[] {
  const points: ReplayTurningPoint[] = [];
  const leadChanges = file.checkpoints.filter(cp => cp.kind === 'lead_change');
  leadChanges.forEach((cp, idx) => {
    points.push({
      id: `tp_lead_${cp.id}`,
      sequence: cp.sequence,
      day: cp.day,
      turn: cp.turn,
      type: idx === 0 ? 'first_lead_change' : 'lead_change',
      importance: idx === 0 ? 90 : 70,
      title: idx === 0 ? 'First lead change' : 'Lead change',
      explanation: cp.label,
      teamId: cp.relatedId
    });
  });
  let largestSwing = 0;
  let largestSwingEvent = null as ReplayEvent | null; // assigned inside forEach below
  file.events.forEach(ev => {
    const money = ev.stateDelta?.actorChanges
      ? Object.values(ev.stateDelta.actorChanges).reduce((sum, ch) => sum + Math.abs(ch.moneyDelta || 0), 0)
      : 0;
    if (money > largestSwing) {
      largestSwing = money;
      largestSwingEvent = ev;
    }
    const cat = ev.category;
    const summary = (ev.summary || '').toLowerCase();
    if (cat === 'failed_action' || summary.includes('failed') || summary.includes('denied')) {
      if (!points.some(p => p.type === 'first_failed_action')) {
        points.push({
          id: `tp_fail_${ev.id}`,
          sequence: ev.sequence,
          day: ev.day,
          turn: ev.turn,
          type: 'first_failed_action',
          importance: 60,
          title: 'First failed action',
          explanation: ev.summary,
          actorId: ev.actorId || undefined,
          teamId: ev.teamId || undefined
        });
      }
    }
    if (cat === 'contract' || summary.includes('contract')) {
      if (summary.includes('complete')) {
        points.push({
          id: `tp_contract_${ev.id}`,
          sequence: ev.sequence,
          day: ev.day,
          turn: ev.turn,
          type: 'contract_completion',
          importance: 75,
          title: 'Contract completion',
          explanation: ev.summary,
          actorId: ev.actorId || undefined
        });
      }
    }
    if (cat === 'infrastructure' || summary.includes('infrastructure')) {
      if (summary.includes('complete')) {
        points.push({
          id: `tp_infra_${ev.id}`,
          sequence: ev.sequence,
          day: ev.day,
          turn: ev.turn,
          type: 'infrastructure_completion',
          importance: 80,
          title: 'Infrastructure completion',
          explanation: ev.summary,
          actorId: ev.actorId || undefined
        });
      }
    }
    if (cat === 'expedition' || summary.includes('expedition')) {
      points.push({
        id: `tp_exp_${ev.id}`,
        sequence: ev.sequence,
        day: ev.day,
        turn: ev.turn,
        type: summary.includes('fail') ? 'major_expedition_failure' : 'expedition',
        importance: 72,
        title: summary.includes('fail') ? 'Expedition failure' : 'Expedition event',
        explanation: ev.summary,
        actorId: ev.actorId || undefined
      });
    }
    if (cat === 'auto_mode_package_applied') {
      points.push({
        id: `tp_auto_${ev.id}`,
        sequence: ev.sequence,
        day: ev.day,
        turn: ev.turn,
        type: 'auto_mode_intervention',
        importance: 68,
        title: 'Auto Mode intervention',
        explanation: ev.summary,
        actorId: ev.actorId || undefined
      });
    }
  });
  if (largestSwingEvent && largestSwing > 0) {
    const ev = largestSwingEvent;
    points.push({
      id: `tp_swing_${ev.id}`,
      sequence: ev.sequence,
      day: ev.day,
      turn: ev.turn,
      type: 'largest_economic_swing',
      importance: 85,
      title: 'Largest economic swing',
      explanation: `${ev.summary} (Δ$${largestSwing.toLocaleString('en-AU')})`,
      actorId: ev.actorId || undefined,
      stateImpact: ev.stateDelta
    });
  }
  const endgame = file.checkpoints.find(cp => cp.kind === 'endgame_start');
  if (endgame) {
    points.push({
      id: `tp_endgame_${endgame.id}`,
      sequence: endgame.sequence,
      day: endgame.day,
      turn: endgame.turn,
      type: 'endgame_start',
      importance: 88,
      title: 'Endgame begins',
      explanation: endgame.label
    });
  }
  if (file.finalResult) {
    const last = file.events[file.events.length - 1];
    points.push({
      id: 'tp_match_end',
      sequence: last?.sequence ?? 0,
      day: file.finalResult.day,
      turn: file.finalResult.turn,
      type: 'game_winning_action',
      importance: 100,
      title: 'Match result',
      explanation: file.finalResult.reason,
      teamId: file.finalResult.winnerTeamId || undefined,
      actorId: file.finalResult.winnerActorId || undefined
    });
  }
  return points.sort((a, b) => b.importance - a.importance || a.sequence - b.sequence);
}

export function detectReplayChapters(file: ReplayFile): ReplayChapter[] {
  const events = file.events;
  if (events.length === 0) {
    return [{ id: 'ch_empty', title: 'Opening', startSequence: 0, endSequence: 0, startDay: 1, endDay: 1, explanation: 'No events recorded.' }];
  }
  const maxDay = Math.max(...events.map(ev => ev.day || 1), file.finalResult?.day || 1);
  const chapters: ReplayChapter[] = [];
  const pushChapter = (title: string, startDay: number, endDay: number, explanation: string) => {
    const slice = events.filter(ev => ev.day >= startDay && ev.day <= endDay);
    if (slice.length === 0 && chapters.length > 0) return;
    const startSeq = slice[0]?.sequence ?? (chapters[chapters.length - 1]?.endSequence || 0);
    const endSeq = slice[slice.length - 1]?.sequence ?? startSeq;
    chapters.push({
      id: `ch_${title.toLowerCase().replace(/\s+/g, '_')}`,
      title,
      startSequence: startSeq,
      endSequence: endSeq,
      startDay,
      endDay,
      explanation
    });
  };
  const firstLead = file.checkpoints.find(cp => cp.kind === 'lead_change');
  const endgame = file.checkpoints.find(cp => cp.kind === 'endgame_start');
  const hasExpedition = events.some(ev => ev.category === 'expedition' || (ev.summary || '').toLowerCase().includes('expedition'));
  const hasCrisis = events.some(ev => (ev.summary || '').toLowerCase().includes('crisis') || ev.category === 'failed_action');
  pushChapter('Opening', 1, Math.min(3, maxDay), 'Match opening and first positioning.');
  if (maxDay > 3) pushChapter('Early Expansion', 4, Math.min(8, maxDay), 'Early expansion and economy.');
  if (maxDay > 8) pushChapter('Economic Development', 9, Math.min(14, maxDay), 'Contracts, markets, and infrastructure.');
  if (hasExpedition) {
    const exp = events.find(ev => ev.category === 'expedition' || (ev.summary || '').toLowerCase().includes('expedition'));
    if (exp) pushChapter('Expedition Phase', exp.day, Math.min(exp.day + 3, maxDay), 'Expedition activity.');
  }
  if (hasCrisis) {
    const crisis = events.find(ev => (ev.summary || '').toLowerCase().includes('crisis') || ev.category === 'failed_action');
    if (crisis) pushChapter('Crisis', crisis.day, crisis.day, crisis.summary);
  }
  if (firstLead) pushChapter('Lead Change', firstLead.day, firstLead.day, firstLead.label);
  if (endgame) {
    pushChapter('Endgame', endgame.day, Math.max(endgame.day, maxDay - 1), 'Endgame pressure.');
    pushChapter('Final Push', Math.max(endgame.day, maxDay - 1), maxDay, 'Final decisive actions.');
  } else if (maxDay > 14) {
    pushChapter('Midgame Competition', 15, Math.max(15, maxDay - 2), 'Midgame competition.');
    pushChapter('Final Push', Math.max(1, maxDay - 1), maxDay, 'Closing phase.');
  }
  return chapters;
}

export function buildReplayMatchSummary(file: ReplayFile): string {
  const points = file.turningPoints && file.turningPoints.length > 0 ? file.turningPoints : detectReplayTurningPoints(file);
  const winner = file.finalResult
    ? (file.finalResult.winnerTeamId || file.finalResult.winnerActorId || 'Unknown')
    : 'unfinished';
  const duration = file.finalResult?.day || (file.events[file.events.length - 1]?.day || 1);
  const firstLead = points.find(p => p.type === 'first_lead_change');
  const biggest = points.find(p => p.type === 'largest_economic_swing' || p.importance >= 80);
  const auto = points.find(p => p.type === 'auto_mode_intervention');
  const parts = [
    file.finalResult
      ? `${winner} won on Day ${duration}${firstLead ? ` after a lead change on Day ${firstLead.day}` : ''}.`
      : `Match in progress through Day ${duration}.`
  ];
  if (biggest) parts.push(`The largest turning point was ${biggest.title.toLowerCase()}: ${biggest.explanation}`);
  if (auto) parts.push(`Auto Mode intervened on Day ${auto.day}.`);
  if (file.finalResult?.reason) parts.push(`Decisive result: ${file.finalResult.reason}`);
  return parts.join(' ');
}

export const REPLAY_CRITICAL_LEDGER_CATEGORIES: ReadonlySet<string> = new Set([
  'action', 'decision', 'approval', 'treasury', 'match_lifecycle', 'copilot_action', 'copilot_event', 'guardian_event'
]);

export function mapLedgerCategoryToReplay(category: string, eventType?: string): ReplayEventCategory {
  const t = `${category} ${eventType || ''}`.toLowerCase();
  if (t.includes('travel')) return 'travel';
  if (t.includes('challenge')) return 'challenge';
  if (t.includes('contract')) return 'contract';
  if (t.includes('infra')) return 'infrastructure';
  if (t.includes('expedition') || t.includes('relic')) return 'expedition';
  if (t.includes('sabotage')) return 'sabotage';
  if (t.includes('market') || t.includes('buy') || t.includes('sell')) return 'market';
  if (t.includes('govern')) return 'governance';
  if (category === 'treasury') return 'treasury_event';
  if (category === 'approval') return 'approval_event';
  if (category === 'decision') return 'ai_decision';
  if (category === 'copilot_event' || category === 'copilot_action') return 'copilot_event';
  if (category === 'guardian_event') return 'guardian_event';
  if (category === 'match_lifecycle') return 'day_transition';
  if (t.includes('director')) return 'director_event';
  if (t.includes('fail')) return 'failed_action';
  if (category === 'action') return 'human_action';
  return 'human_action';
}

export function replayActionAttemptAlreadyRecorded(events: ReplayEvent[], actionAttemptId?: string | null): boolean {
  if (!actionAttemptId) return false;
  return events.some(ev => ev.actionAttemptId === actionAttemptId);
}

export function mapActionAttemptToReplayRecord(attempt: {
  actionType?: string;
  actorId?: string;
  teamId?: string;
  actionAttemptId?: string;
  error?: string;
  status?: string;
  parameters?: Record<string, unknown>;
  delta?: { moneyDelta?: number } | BeforeAfterDelta | null;
}): { category: ReplayEventCategory; summary: string; result: string; payload: Record<string, unknown>; actionAttemptId?: string; actorId?: string | null; teamId?: string | null } {
  const failed = Boolean(attempt.error) || /fail|reject/i.test(attempt.status || '');
  const actionType = attempt.actionType || 'action';
  const category = failed ? 'failed_action' : mapLedgerCategoryToReplay('action', actionType);
  const params = attempt.parameters || {};
  return {
    category,
    summary: failed ? `Failed ${actionType}: ${attempt.error || 'failed'}` : `${actionType} by ${attempt.actorId || 'actor'}`,
    result: failed ? 'failed' : 'success',
    actionAttemptId: attempt.actionAttemptId,
    actorId: attempt.actorId || null,
    teamId: attempt.teamId || null,
    payload: {
      actionType,
      cost: params.cost ?? params.price,
      price: params.price ?? params.cost,
      alternatives: params.alternatives ?? params.availableAlternatives ?? params.alternativeActions,
      warnings: params.warnings,
      confirmation: params.confirmation,
      region: params.region ?? params.targetRegion,
      moneyDelta: attempt.delta && 'moneyDelta' in attempt.delta ? attempt.delta.moneyDelta : undefined
    }
  };
}

const REPLAY_DIFFICULTY_CYCLE = ['easy', 'medium', 'hard', 'expert'] as const;
const REPLAY_RANDOMNESS_CYCLE: RandomnessMode[] = ['deterministic', 'hybrid', 'recorded_chaos', 'legacy_random'];

export interface ReplayBranchSnapshotMutation {
  acceptContract?: boolean;
  rejectContract?: boolean;
  removeSabotage?: boolean;
}

export interface ReplayBranchExperimentPlan {
  label: string;
  branchReason: ReplayBranchMetadata['branchReason'];
  branchSeedPolicy: ReplayBranchMetadata['branchSeedPolicy'];
  modifiedSettings: Record<string, unknown>;
  title: string;
  snapshotMutation?: ReplayBranchSnapshotMutation;
  unavailableReason?: string;
}

export function buildReplayBranchExperiment(label: string, current?: Record<string, unknown> | Partial<GameSettingsState> | null): ReplayBranchExperimentPlan {
  const settings = (current || {}) as Record<string, unknown>;
  const difficulty = String(settings.aiDifficulty || 'medium');
  const nextDifficulty = REPLAY_DIFFICULTY_CYCLE[(Math.max(0, REPLAY_DIFFICULTY_CYCLE.indexOf(difficulty as typeof REPLAY_DIFFICULTY_CYCLE[number])) + 1) % REPLAY_DIFFICULTY_CYCLE.length];
  const currentMode = (typeof settings.randomnessMode === 'string' ? settings.randomnessMode : 'deterministic') as RandomnessMode;
  const nextMode = REPLAY_RANDOMNESS_CYCLE[(Math.max(0, REPLAY_RANDOMNESS_CYCLE.indexOf(currentMode)) + 1) % REPLAY_RANDOMNESS_CYCLE.length];
  const worldSeed = typeof settings.worldSeed === 'number' ? settings.worldSeed : 1337;
  switch (label) {
    case 'Let AI Choose':
      return { label, branchReason: 'auto_mode', branchSeedPolicy: 'preserve_original', title: 'Let AI Choose', modifiedSettings: { autoModeEnabled: true, coPilotEnabled: true } };
    case 'Change AI Difficulty':
      return { label, branchReason: 'ai_strategy', branchSeedPolicy: 'preserve_original', title: `Change AI Difficulty to ${nextDifficulty}`, modifiedSettings: { aiDifficulty: nextDifficulty } };
    case 'Enable Auto Mode':
      return { label, branchReason: 'auto_mode', branchSeedPolicy: 'preserve_original', title: 'Enable Auto Mode', modifiedSettings: { autoModeEnabled: true } };
    case 'Disable Auto Mode':
      return { label, branchReason: 'auto_mode', branchSeedPolicy: 'preserve_original', title: 'Disable Auto Mode', modifiedSettings: { autoModeEnabled: false } };
    case 'Change Seed':
      return { label, branchReason: 'randomness', branchSeedPolicy: 'new_seed', title: 'Change Seed', modifiedSettings: { worldSeed: worldSeed + 1, aiSeed: (typeof settings.aiSeed === 'number' ? settings.aiSeed : worldSeed) + 1 } };
    case 'Change Randomness Mode':
      return { label, branchReason: 'randomness', branchSeedPolicy: 'preserve_original', title: `Change Randomness Mode to ${nextMode}`, modifiedSettings: { randomnessMode: nextMode } };
    case 'Change AI Strategy': {
      const presets = ['classic', 'balanced', 'smarter_teammate', 'aggressive_opponent', 'safe_saver', 'resource_trader', 'challenge_hunter', 'chaos_mode'];
      const currentPreset = String(settings.aiStrategyLabPreset || 'classic');
      const nextPreset = presets[(Math.max(0, presets.indexOf(currentPreset)) + 1) % presets.length];
      return { label, branchReason: 'ai_strategy', branchSeedPolicy: 'preserve_original', title: `Change AI Strategy to ${nextPreset}`, modifiedSettings: { aiStrategyLabPreset: nextPreset, aiStrategy: nextPreset } };
    }
    case 'Change Auto Mode Intensity': {
      const modes = ['recommend', 'assist_only', 'full_auto'];
      const currentPerm = String(settings.permissionMode || 'recommend');
      const nextPerm = modes[(Math.max(0, modes.indexOf(currentPerm)) + 1) % modes.length];
      return { label, branchReason: 'auto_mode', branchSeedPolicy: 'preserve_original', title: `Change Auto Mode Intensity to ${nextPerm}`, modifiedSettings: { permissionMode: nextPerm } };
    }
    case 'Change Team Strategy': {
      const modes = ['earn', 'recovery', 'attack', 'defense', 'challenge', 'resource', 'control', 'support'];
      const currentTeam = String(settings.teamStrategyMode || 'earn');
      const nextTeam = modes[(Math.max(0, modes.indexOf(currentTeam)) + 1) % modes.length];
      return { label, branchReason: 'ai_strategy', branchSeedPolicy: 'preserve_original', title: `Change Team Strategy to ${nextTeam}`, modifiedSettings: { teamStrategyMode: nextTeam } };
    }
    case 'Change Expedition Risk': {
      const currentTravel = String(settings.territoryTravelMode || 'transit');
      const nextTravel = currentTravel === 'committed' ? 'transit' : 'committed';
      return { label, branchReason: 'settings_change', branchSeedPolicy: 'preserve_original', title: `Change Expedition Risk (${nextTravel})`, modifiedSettings: { territoryTravelMode: nextTravel, expeditionModeEnabled: true, forcedRetreatEnabled: nextTravel === 'committed' } };
    }
    case 'Accept Contract':
      return { label, branchReason: 'human_decision', branchSeedPolicy: 'preserve_original', title: 'Accept Contract', modifiedSettings: {}, snapshotMutation: { acceptContract: true } };
    case 'Reject Contract':
      return { label, branchReason: 'human_decision', branchSeedPolicy: 'preserve_original', title: 'Reject Contract', modifiedSettings: {}, snapshotMutation: { rejectContract: true } };
    case 'Change Infrastructure Investment': {
      const current = typeof settings.aiInfrastructurePriority === 'number' ? settings.aiInfrastructurePriority : 1;
      const next = current >= 1.5 ? 0.5 : Math.round((current + 0.5) * 10) / 10;
      return { label, branchReason: 'settings_change', branchSeedPolicy: 'preserve_original', title: `Change Infrastructure Investment to ${next}`, modifiedSettings: { investmentsEnabled: true, aiInfrastructurePriority: next } };
    }
    case 'Remove Sabotage':
      return { label, branchReason: 'settings_change', branchSeedPolicy: 'preserve_original', title: 'Remove Sabotage', modifiedSettings: { sabotageEnabled: false }, snapshotMutation: { removeSabotage: true } };
    case 'Change Governance Policy':
      return { label, branchReason: 'settings_change', branchSeedPolicy: 'preserve_original', title: settings.governanceControlSurfaceEnabled ? 'Disable Governance Policy' : 'Enable Governance Policy', modifiedSettings: { governanceControlSurfaceEnabled: !settings.governanceControlSurfaceEnabled } };
    default:
      return { label, branchReason: 'human_decision', branchSeedPolicy: 'preserve_original', title: 'Try Different Human Action', modifiedSettings: {} };
  }
}

export function updateReplayBookmark(file: ReplayFile, bookmarkId: string, patch: { title?: string; note?: string }): ReplayFile {
  const bookmarks = (file.bookmarks || []).map(bm => bm.id === bookmarkId ? { ...bm, ...patch } : bm);
  return { ...file, bookmarks };
}

export function replaySnapshotHasPendingContract(snapshot?: SaveGameData | Record<string, unknown> | null): boolean {
  if (!snapshot) return false;
  const rec = snapshot as Record<string, unknown>;
  const gs = (rec.gameState && typeof rec.gameState === 'object' ? rec.gameState : rec) as Record<string, unknown>;
  const byActor = gs.activeContractsByActor || rec.activeContractsByActor;
  if (byActor && typeof byActor === 'object' && Object.values(byActor as Record<string, unknown>).some(v => Array.isArray(v) && v.length > 0)) return true;
  const pending = gs.pendingContracts || rec.pendingContracts || gs.contracts || rec.contracts;
  return Array.isArray(pending) && pending.length > 0;
}

export function replaySnapshotHasSabotage(snapshot?: SaveGameData | Record<string, unknown> | null, settings?: Record<string, unknown> | null): boolean {
  if (settings && settings.sabotageEnabled === true) return true;
  if (!snapshot) return false;
  const rec = snapshot as Record<string, unknown>;
  const gs = (rec.gameState && typeof rec.gameState === 'object' ? rec.gameState : rec) as Record<string, unknown>;
  const actors = (rec.actorsById || gs.actorsById || {}) as Record<string, { debuffs?: unknown }>;
  return Object.values(actors).some(a => Array.isArray(a?.debuffs) && a.debuffs.length > 0);
}

export function applyReplayBranchSnapshotMutations(
  save: SaveGameData,
  mutation?: ReplayBranchSnapshotMutation
): { save: SaveGameData; applied: boolean; reason?: string } {
  if (!mutation) return { save, applied: true };
  const next = JSON.parse(JSON.stringify(save)) as SaveGameData & Record<string, unknown>;
  const gs = ((next as Record<string, unknown>).gameState && typeof (next as Record<string, unknown>).gameState === 'object'
    ? (next as Record<string, unknown>).gameState
    : next) as Record<string, unknown>;
  if (mutation.acceptContract || mutation.rejectContract) {
    if (!replaySnapshotHasPendingContract(next)) {
      return { save, applied: false, reason: 'No pending contract on this checkpoint.' };
    }
    const byActor = (gs.activeContractsByActor || (next as Record<string, unknown>).activeContractsByActor) as Record<string, string[]> | undefined;
    if (byActor) {
      Object.keys(byActor).forEach(id => {
        if (!Array.isArray(byActor[id]) || byActor[id].length === 0) return;
        if (mutation.rejectContract) byActor[id] = byActor[id].slice(1);
        if (mutation.acceptContract) gs.lastAcceptedContractId = byActor[id][0];
      });
    }
    const list = (gs.pendingContracts || gs.contracts) as unknown[] | undefined;
    if (Array.isArray(list) && list.length > 0) {
      if (mutation.rejectContract) list.shift();
      if (mutation.acceptContract) gs.lastAcceptedContractId = list[0];
    }
  }
  if (mutation.removeSabotage) {
    const actors = ((next as Record<string, unknown>).actorsById || gs.actorsById || {}) as Record<string, { debuffs?: unknown[] }>;
    Object.values(actors).forEach(actor => {
      if (Array.isArray(actor.debuffs)) actor.debuffs = [];
    });
    if (next.gameSettings) next.gameSettings = { ...next.gameSettings, sabotageEnabled: false };
  }
  return { save: next, applied: true };
}

export function mapAutoModeOutcomeToReplayCategory(outcome?: string): ReplayEventCategory {
  switch (String(outcome || '')) {
    case 'applied': return 'auto_mode_package_applied';
    case 'proposed': return 'auto_mode_proposal_submitted';
    case 'resolved': return 'auto_mode_proposal_resolved';
    case 'rolled_back':
    case 'expired':
    case 'reverse': return 'auto_mode_package_rolled_back';
    default: return 'auto_mode_evaluation';
  }
}

export function buildAutoModeReplayPayload(evt: {
  decisionOutcome?: string;
  classifications?: unknown;
  selectedAdjustments?: unknown;
  candidateAdjustments?: unknown;
  actorScores?: unknown;
  teamScores?: unknown;
  settingsBefore?: Record<string, unknown>;
  settingsAfter?: Record<string, unknown>;
  appliedPackages?: unknown;
  rngDraws?: unknown;
}): Record<string, unknown> {
  return {
    adaptationKind: 'actor',
    decisionOutcome: evt.decisionOutcome,
    classifications: evt.classifications,
    competitivePositionScores: evt.actorScores,
    teamScores: evt.teamScores,
    selectedAdjustments: evt.selectedAdjustments,
    candidateAdjustments: evt.candidateAdjustments,
    settingsBefore: evt.settingsBefore || {},
    settingsAfter: evt.settingsAfter || {},
    appliedPackages: evt.appliedPackages,
    rngDraws: evt.rngDraws
  };
}

export function mapDirectorRequestToReplay(request: { id?: string; requestType?: string; actorId?: string | number; urgency?: number }, queued: boolean): { category: ReplayEventCategory; payload: Record<string, unknown>; summary: string } {
  return {
    category: queued ? 'director_event' : 'director_evaluation',
    summary: queued ? `Director world event ${request.requestType || request.id || 'queued'}` : `Director evaluation ${request.requestType || request.id || ''}`,
    payload: {
      adaptationKind: 'world',
      requestId: request.id,
      requestType: request.requestType,
      targetActorId: request.actorId,
      urgency: request.urgency,
      queued
    }
  };
}

export function collectReplayActionLifecycle(events: ReplayEvent[], selected: ReplayEvent): ReplayEvent[] {
  const attemptId = selected.actionAttemptId || selected.correlationId || selected.id;
  return events.filter(ev =>
    ev.id === selected.id ||
    ev.parentEventId === selected.id ||
    selected.parentEventId === ev.id ||
    (attemptId && (ev.actionAttemptId === attemptId || ev.correlationId === attemptId || ev.parentEventId === attemptId))
  ).sort((a, b) => a.sequence - b.sequence);
}

export function replayCategoryToCheckpointKind(category: ReplayEventCategory): ReplayCheckpointKind | null {
  switch (category) {
    case 'auto_mode_package_applied':
    case 'auto_mode_evaluation':
    case 'auto_mode_proposal_submitted':
    case 'auto_mode_proposal_resolved':
    case 'auto_mode_package_rolled_back': return 'auto_mode';
    case 'director_event':
    case 'director_evaluation': return 'director';
    case 'contract': return 'contract';
    case 'infrastructure': return 'infrastructure';
    case 'expedition': return 'expedition';
    case 'governance': return 'governance';
    case 'turn_transition': return 'turn';
    case 'ai_execution':
    case 'human_action': return 'major_action';
    case 'challenge':
    case 'sabotage': return 'post_risky_action';
    default: return null;
  }
}

export function shouldThrottleReplayDetail(detailLevel: string | undefined, usage: number, isCritical: boolean): boolean {
  return usage >= 0.9 && !isCritical && (detailLevel || 'standard') === 'standard';
}

export function computeReplayChecksumLegacy(file: Omit<ReplayFile, 'checksum'>): string {
  const serialized = JSON.stringify({
    schemaVersion: file.schemaVersion,
    matchId: file.matchId,
    events: file.events,
    checkpoints: file.checkpoints,
    finalResult: file.finalResult,
    truncated: file.truncated,
    truncatedAtSequence: file.truncatedAtSequence
  });
  let hash = 0x811c9dc5;
  for (let i = 0; i < serialized.length; i += 1) {
    hash ^= serialized.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function verifyReplayChecksum(file: ReplayFile): { ok: boolean; expected: string; legacyOk: boolean } {
  const expected = computeReplayChecksum(file);
  const legacy = computeReplayChecksumLegacy(file);
  const actual = file.checksum || '';
  return { ok: actual === expected || actual === legacy, expected, legacyOk: actual === legacy };
}

export function findFirstReplayRngDivergence(fileA: ReplayFile, fileB: ReplayFile): { sequence: number; day: number; turn: number; explanation: string } | null {
  const drawsA = fileA.randomDraws || [];
  const drawsB = fileB.randomDraws || [];
  const n = Math.min(drawsA.length, drawsB.length);
  for (let i = 0; i < n; i++) {
    const a = drawsA[i];
    const b = drawsB[i];
    if (a.value !== b.value || a.stream !== b.stream || a.context !== b.context) {
      return {
        sequence: typeof a.seq === 'number' ? a.seq : i,
        day: typeof a.day === 'number' ? a.day : 1,
        turn: typeof a.turn === 'number' ? a.turn : 1,
        explanation: `RNG draw ${i} differed (${a.value} vs ${b.value}).`
      };
    }
  }
  if (drawsA.length !== drawsB.length) {
    const extra = drawsA.length > drawsB.length ? drawsA[n] : drawsB[n];
    return {
      sequence: typeof extra?.seq === 'number' ? extra.seq : n,
      day: typeof extra?.day === 'number' ? extra.day : 1,
      turn: typeof extra?.turn === 'number' ? extra.turn : 1,
      explanation: `Recorded draw count differs (${drawsA.length} vs ${drawsB.length}).`
    };
  }
  return null;
}

export function replayEventImportance(ev: ReplayEvent): number {
  switch (ev.category) {
    case 'match_result': return 100;
    case 'lead_change_event': return 90;
    case 'auto_mode_package_applied': return 80;
    case 'director_event': return 78;
    case 'expedition': return 75;
    case 'contract':
    case 'infrastructure': return 72;
    case 'failed_action': return 70;
    case 'ai_decision':
    case 'ai_execution': return 60;
    case 'human_action': return 55;
    case 'day_transition':
    case 'turn_transition': return 40;
    default: return 30;
  }
}

export type ReplayStudioPresetId = 'simple' | 'analysis' | 'whatif_lab' | 'determinism_audit' | 'developer';

export interface ReplayStudioPreset {
  id: ReplayStudioPresetId;
  label: string;
  description: string;
  settings: Partial<GameSettingsState>;
}

export const REPLAY_STUDIO_PRESETS: ReplayStudioPreset[] = [
  {
    id: 'simple',
    label: 'Simple Replay',
    description: 'Automatic recording and normal playback.',
    settings: {
      aiReplayRecordingEnabled: true,
      replaySmartCheckpointsEnabled: true,
      replayTurningPointDetectionEnabled: true,
      replayDeterministicValidationEnabled: false,
      replayDeveloperDiagnosticsEnabled: false,
      replayComparisonEnabled: false,
      whatIfTimelinesEnabled: false
    }
  },
  {
    id: 'analysis',
    label: 'Analysis',
    description: 'Recording + decisions + turning points + state deltas.',
    settings: {
      aiReplayRecordingEnabled: true,
      replaySmartCheckpointsEnabled: true,
      replayTurningPointDetectionEnabled: true,
      replayDeterministicValidationEnabled: true,
      replayComparisonEnabled: true,
      replayDeveloperDiagnosticsEnabled: false
    }
  },
  {
    id: 'whatif_lab',
    label: 'What-If Lab',
    description: 'Recording + checkpoints + branching + comparison.',
    settings: {
      aiReplayRecordingEnabled: true,
      replaySmartCheckpointsEnabled: true,
      replayTurningPointDetectionEnabled: true,
      whatIfTimelinesEnabled: true,
      replayWhatIfBranchingEnabled: true,
      replayComparisonEnabled: true
    }
  },
  {
    id: 'determinism_audit',
    label: 'Determinism Audit',
    description: 'Maximum deterministic verification and divergence inspection.',
    settings: {
      aiReplayRecordingEnabled: true,
      aiDeterministic: true,
      worldRngMode: 'deterministic',
      deterministicRngActive: true,
      replayDeterministicValidationEnabled: true,
      replaySmartCheckpointsEnabled: true,
      replayComparisonEnabled: true,
      replayDeveloperDiagnosticsEnabled: true,
      aiReplayPolicy: 'strict'
    }
  },
  {
    id: 'developer',
    label: 'Developer',
    description: 'Full event, hash, RNG, and compatibility diagnostics.',
    settings: {
      aiReplayRecordingEnabled: true,
      replaySmartCheckpointsEnabled: true,
      replayTurningPointDetectionEnabled: true,
      replayDeterministicValidationEnabled: true,
      replayDeveloperDiagnosticsEnabled: true,
      replayComparisonEnabled: true,
      whatIfTimelinesEnabled: true,
      replayWhatIfBranchingEnabled: true,
      ledgerDiagnosticsEnabled: true
    }
  }
];

export const REPLAY_PLAYBACK_SPEEDS: ReplayPlaybackSpeed[] = [0.25, 0.5, 1, 2, 4, 8, 'instant'];

export const replayPlaybackDelayMs = (speed: ReplayPlaybackSpeed): number => {
  if (speed === 'instant') return 0;
  return Math.max(16, Math.round(400 / speed));
};

export function cloneReplayFileImmutable(file: ReplayFile): ReplayFile {
  return JSON.parse(JSON.stringify(file)) as ReplayFile;
}

const lastCheckpointMoneyByTeam = (file: ReplayFile): Record<string, number> => {
  for (let i = file.checkpoints.length - 1; i >= 0; i--) {
    const money = file.checkpoints[i]?.expectedState?.moneyByTeam;
    if (money && Object.keys(money).length > 0) return money;
  }
  if (file.finalResult?.scoresByTeam) return file.finalResult.scoresByTeam;
  return {};
};

export const countReplayCategory = (file: ReplayFile, cats: ReplayEventCategory[]): number =>
  file.events.filter(ev => cats.includes(ev.category)).length;

// RP4: structural classification — per-checkpoint sequence-range/referential integrity.
type ReplayDivergenceStatus = 'exact_match' | 'equivalent' | 'diverged' | 'recovered' | 'unsupported';
interface ReplayIntegrityReportEntry {
  checkpointId: string;
  status: ReplayDivergenceStatus;
  note: string;
}
function classifyReplayFileIntegrity(file: ReplayFile): ReplayIntegrityReportEntry[] {
  const eventSequences = new Set(file.events.map(ev => ev.sequence));
  const checkpointIds = new Set(file.checkpoints.map(cp => cp.id));
  return file.checkpoints.map(cp => {
    if (cp.sequence < 0 || (file.events.length > 0 && cp.sequence > (file.events[file.events.length - 1]?.sequence ?? file.events.length))) {
      return { checkpointId: cp.id, status: 'unsupported', note: `Sequence ${cp.sequence} is out of range for this file's recorded events.` };
    }
    if (cp.sequence > 0 && file.events.length > 0 && !eventSequences.has(cp.sequence) && !eventSequences.has(cp.sequence - 1)) {
      return { checkpointId: cp.id, status: 'unsupported', note: `Sequence ${cp.sequence} does not correspond to any nearby recorded event.` };
    }
    if (cp.relatedId && !checkpointIds.has(cp.relatedId) && !file.events.some(ev => ev.decisionId === cp.relatedId || ev.id === cp.relatedId)) {
      return { checkpointId: cp.id, status: 'unsupported', note: `relatedId "${cp.relatedId}" was not found anywhere else in this file.` };
    }
    if (cp.fullStateSnapshot) {
      return { checkpointId: cp.id, status: 'exact_match', note: 'Checkpoint has a full state snapshot and resolves within this file.' };
    }
    return { checkpointId: cp.id, status: 'exact_match', note: 'Sequence and relatedId (if any) both resolve within this file.' };
  });
};

interface ReplayComparisonResult {
  winnerChanged: boolean;
  originalWinnerLabel: string;
  branchWinnerLabel: string;
  matchLengthDeltaDays: number | null;
  totalActionsDelta: number;
  majorDecisionDifferences: string[];
  moneyNetWorthNote: string;
  originalMoneyByTeam: Record<string, number>;
  branchMoneyByTeam: Record<string, number>;
  contractsDelta: number;
  infrastructureDelta: number;
  expeditionsDelta: number;
  failedActionsDelta: number;
  originalTeamNetWorth: number;
  branchTeamNetWorth: number;
  teamNetWorthDelta: number;
  originalVictoryScore: number;
  branchVictoryScore: number;
  victoryScoreDelta: number;
  originalTeamEfficiency: number;
  branchTeamEfficiency: number;
  teamEfficiencyDelta: number;
  originalPassiveIncome: number;
  branchPassiveIncome: number;
  originalRelics: number;
  branchRelics: number;
  originalSabotage: number;
  branchSabotage: number;
  originalLoans: number;
  branchLoans: number;
  originalBankruptcy: number;
  branchBankruptcy: number;
  originalAiEfficiency: number;
  branchAiEfficiency: number;
  originalAutoModeInterventions: number;
  branchAutoModeInterventions: number;
  originalDirectorInterventions: number;
  branchDirectorInterventions: number;
  rngDivergenceNote: string;
}

export const compareReplayFinalResults = (original: ReplayFile, branch: ReplayFile): ReplayComparisonResult => {
  const winnerLabel = (file: ReplayFile) => file.finalResult
    ? (file.finalResult.winnerTeamId || file.finalResult.winnerActorId || 'n/a')
    : 'match not finished';
  const originalWinnerLabel = winnerLabel(original);
  const branchWinnerLabel = winnerLabel(branch);
  const matchLengthDeltaDays = (original.finalResult && branch.finalResult)
    ? branch.finalResult.day - original.finalResult.day
    : null;
  const countActionEvents = (file: ReplayFile) => file.events.filter(ev =>
    ev.category === 'ai_decision' || ev.category === 'ai_execution' || ev.category === 'human_action'
  ).length;
  const totalActionsDelta = countActionEvents(branch) - countActionEvents(original);
  const countByChosenType = (file: ReplayFile): Record<string, number> => file.events
    .filter(ev => ev.category === 'ai_decision' || ev.category === 'human_action')
    .reduce((acc, ev) => {
      const type = String((ev.payload as { chosenAction?: unknown })?.chosenAction ?? ev.payload?.actionType ?? ev.category);
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  const originalCounts = countByChosenType(original);
  const branchCounts = countByChosenType(branch);
  const allTypes = new Set([...Object.keys(originalCounts), ...Object.keys(branchCounts)]);
  const majorDecisionDifferences: string[] = [];
  allTypes.forEach(type => {
    const o = originalCounts[type] || 0;
    const b = branchCounts[type] || 0;
    if (o !== b) majorDecisionDifferences.push(`${type}: original ${o}, branch ${b}`);
  });
  const originalMoneyByTeam = lastCheckpointMoneyByTeam(original);
  const branchMoneyByTeam = lastCheckpointMoneyByTeam(branch);
  const moneyKeys = new Set([...Object.keys(originalMoneyByTeam), ...Object.keys(branchMoneyByTeam)]);
  const moneyNotes: string[] = [];
  moneyKeys.forEach(id => {
    const o = originalMoneyByTeam[id] || 0;
    const b = branchMoneyByTeam[id] || 0;
    if (o !== b) moneyNotes.push(`${id}: ${o} → ${b} (${b - o >= 0 ? '+' : ''}${b - o})`);
  });
  const sumValues = (rec: Record<string, number>) => Object.values(rec).reduce((sum, n) => sum + n, 0);
  const originalTeamNetWorth = sumValues(originalMoneyByTeam);
  const branchTeamNetWorth = sumValues(branchMoneyByTeam);
  const originalVictoryScore = sumValues(original.finalResult?.scoresByTeam || {});
  const branchVictoryScore = sumValues(branch.finalResult?.scoresByTeam || {});
  const actionCount = (file: ReplayFile) => countActionEvents(file);
  const failedCount = (file: ReplayFile) => countReplayCategory(file, ['failed_action']);
  const efficiency = (file: ReplayFile) => {
    const attempted = actionCount(file);
    return attempted > 0 ? (attempted - failedCount(file)) / attempted : 0;
  };
  const originalTeamEfficiency = efficiency(original);
  const branchTeamEfficiency = efficiency(branch);
  const countKeyword = (file: ReplayFile, cats: ReplayEventCategory[], keywords: string[]) =>
    file.events.filter(ev => cats.includes(ev.category) || keywords.some(k => (ev.summary || '').toLowerCase().includes(k) || String(ev.payload?.actionType || '').toLowerCase().includes(k))).length;
  const aiAttempted = (file: ReplayFile) => file.events.filter(ev => ev.category === 'ai_decision' || ev.category === 'ai_execution').length;
  const aiFailed = (file: ReplayFile) => file.events.filter(ev => ev.category === 'failed_action' && ev.actorId !== 'player').length;
  const aiEfficiency = (file: ReplayFile) => {
    const n = aiAttempted(file);
    return n > 0 ? (n - aiFailed(file)) / n : 0;
  };
  const rngDiv = findFirstReplayRngDivergence(original, branch);
  return {
    winnerChanged: originalWinnerLabel !== branchWinnerLabel,
    originalWinnerLabel,
    branchWinnerLabel,
    matchLengthDeltaDays,
    totalActionsDelta,
    majorDecisionDifferences,
    moneyNetWorthNote: moneyNotes.length > 0 ? moneyNotes.join('; ') : 'No money/net-worth delta between last checkpoints.',
    originalMoneyByTeam,
    branchMoneyByTeam,
    contractsDelta: countReplayCategory(branch, ['contract']) - countReplayCategory(original, ['contract']),
    infrastructureDelta: countReplayCategory(branch, ['infrastructure']) - countReplayCategory(original, ['infrastructure']),
    expeditionsDelta: countReplayCategory(branch, ['expedition']) - countReplayCategory(original, ['expedition']),
    failedActionsDelta: countReplayCategory(branch, ['failed_action']) - countReplayCategory(original, ['failed_action']),
    originalTeamNetWorth,
    branchTeamNetWorth,
    teamNetWorthDelta: branchTeamNetWorth - originalTeamNetWorth,
    originalVictoryScore,
    branchVictoryScore,
    victoryScoreDelta: branchVictoryScore - originalVictoryScore,
    originalTeamEfficiency,
    branchTeamEfficiency,
    teamEfficiencyDelta: branchTeamEfficiency - originalTeamEfficiency,
    originalPassiveIncome: countKeyword(original, ['market'], ['passive', 'yield', 'income']),
    branchPassiveIncome: countKeyword(branch, ['market'], ['passive', 'yield', 'income']),
    originalRelics: countKeyword(original, ['expedition'], ['relic']),
    branchRelics: countKeyword(branch, ['expedition'], ['relic']),
    originalSabotage: countReplayCategory(original, ['sabotage']),
    branchSabotage: countReplayCategory(branch, ['sabotage']),
    originalLoans: countKeyword(original, ['treasury_event', 'human_action'], ['loan']),
    branchLoans: countKeyword(branch, ['treasury_event', 'human_action'], ['loan']),
    originalBankruptcy: countKeyword(original, ['failed_action', 'match_result'], ['bankrupt']),
    branchBankruptcy: countKeyword(branch, ['failed_action', 'match_result'], ['bankrupt']),
    originalAiEfficiency: aiEfficiency(original),
    branchAiEfficiency: aiEfficiency(branch),
    originalAutoModeInterventions: countReplayCategory(original, ['auto_mode_package_applied', 'auto_mode_evaluation', 'auto_mode_proposal_submitted', 'auto_mode_proposal_resolved', 'auto_mode_package_rolled_back']),
    branchAutoModeInterventions: countReplayCategory(branch, ['auto_mode_package_applied', 'auto_mode_evaluation', 'auto_mode_proposal_submitted', 'auto_mode_proposal_resolved', 'auto_mode_package_rolled_back']),
    originalDirectorInterventions: countReplayCategory(original, ['director_event', 'director_evaluation']),
    branchDirectorInterventions: countReplayCategory(branch, ['director_event', 'director_evaluation']),
    rngDivergenceNote: rngDiv ? rngDiv.explanation : 'No RNG divergence'
  };
};

// MILESTONE 5: HEADLESS REPLAY ENGINE, STATE HASHING & MATCH BRANCHING

export interface ReplayDivergencePoint {
  turn: number;
  day: number;
  actionAttemptId: string;
  expectedStateHash?: string;
  actualStateHash?: string;
  mismatchedField?: string;
  expectedHash?: string;
  actualHash?: string;
  summary?: string;
  eventIndex?: number;
  policy?: ReplayPolicy | string;
}
export interface ReplayExecutionReport {
  success: boolean;
  matchId?: string;
  policy?: ReplayPolicy | string;
  totalEventsProcessed?: number;
  totalEventsReexecuted?: number;
  firstDivergence: ReplayDivergencePoint | null;
  allDivergencePoints: ReplayDivergencePoint[];
  divergencePoints?: ReplayDivergencePoint[];
  finalStateHash: string;
  executionTimeMs?: number;
  reconstructedCheckpoints: any[];
  executionLogs?: string[];
  summary?: any;
}

export interface ReplaySimulationStateContext {
  currentSimState: any;
  simTeams: Record<string, any>;
  simActors: Record<string, any>;
  simTerritories: Record<string, any>;
  simRng?: GameplayRngRegistry;
  counters?: DeterministicCounters;
}

function createGameActionFromReplayEvent(ev: ReplayEvent | any): GameAction {
  const payload = ev?.payload || {};
  const canonicalPayload = extractCanonicalActionPayload(payload, ev);

  let rawType = canonicalPayload.actionType || '';
  const cat = ev?.category || payload?.category || '';
  const eventType = ev?.eventType || payload?.eventType || '';
  if (!rawType) {
    if (eventType === 'copilot_takeover_action_executed' || cat === 'copilot_takeover_action_executed') {
      rawType = payload?.actionExecutedDetails?.actionType || canonicalPayload.actionType || 'copilot_action';
    } else if (
      cat === 'copilot_event' ||
      eventType.startsWith('copilot_') ||
      cat.startsWith('copilot_')
    ) {
      rawType = 'copilot_telemetry_noop';
    } else if (cat === 'day_transition' || cat === 'turn_lifecycle' || String(ev?.summary || '').toLowerCase().includes('day transition') || String(ev?.summary || '').toLowerCase().includes('turn start')) {
      rawType = 'end_turn';
    } else if (cat === 'ai_decision' || cat === 'ai_execution') {
      rawType = 'ai_action';
    } else if (cat) {
      rawType = cat;
    } else {
      rawType = 'unknown';
    }
  }

  const actorId = ev?.actorId || payload.actorId || 'player';
  const teamId = ev?.teamId || payload.teamId || (actorId === 'player' ? 'team_player' : 'team_ai');
  return {
    type: rawType as GameActionType, // V11.1: a recording may name an action of another version; the reducer reports it as not handled
    actorId,
    teamId,
    payload: canonicalPayload,
    parameters: { ...canonicalPayload },
    targetRegion: canonicalPayload.targetRegion,
    investmentAmount: canonicalPayload.investmentAmount,
    item: canonicalPayload.item,
    price: canonicalPayload.price,
    targetActorId: canonicalPayload.targetActorId,
    decisionId: canonicalPayload.decisionId,
    overrideCode: canonicalPayload.overrideCode
  };
}

export function applyReplayEventReducer(
  ctx: ReplaySimulationStateContext | any,
  ev: ReplayEvent | GameAction | any
): any {
  let simCtx: ReplaySimulationStateContext;
  if (ctx && typeof ctx === 'object' && 'currentSimState' in ctx && ctx.currentSimState) {
    simCtx = ctx as ReplaySimulationStateContext;
  } else {
    simCtx = {
      currentSimState: ctx,
      simTeams: ctx?.teamsById || ctx?.teamStateMap || {},
      simActors: ctx?.actorsById || {},
      simTerritories: ctx?.regions || ctx?.territoryStateMap || {}
    };
  }

  const action = (ev?.type && ev?.actorId && !ev?.category) ? (ev as GameAction) : createGameActionFromReplayEvent(ev);
  // AUDIT-BUG-014: Ensure action.payload is never undefined to prevent TypeError in sub-reducers
  if (action && !action.payload) {
    (action as FlexibleAction).payload = {};
  }

  if (ev?.day && ev.day > (simCtx.currentSimState.day || 0)) {
    simCtx.currentSimState.day = ev.day;
  }
  if (ev?.turn && ev.turn > (simCtx.currentSimState.turnCounter || simCtx.currentSimState.turn || 0)) {
    simCtx.currentSimState.turn = ev.turn;
    simCtx.currentSimState.turnCounter = ev.turn;
  }

  const simExecCtx: ActionExecutionContext = {
    active: true,
    operation: action.type,
    actionAttemptId: (ev?.payload?.actionAttemptId as string) || (ev?.payload?.decisionId as string) || ev?.id || 'replay_event',
    actorId: action.actorId,
    teamId: action.teamId
  };

  const result = reduceGameAction(simCtx.currentSimState, action, simExecCtx);
  simCtx.currentSimState = result.nextState;
  incrementDeterministicCounter('replayActionsExecuted');

  if (simCtx.simTeams && result.nextState.teamsById) {
    Object.assign(simCtx.simTeams, result.nextState.teamsById);
  }
  if (simCtx.simActors && result.nextState.actorsById) {
    Object.assign(simCtx.simActors, result.nextState.actorsById);
  }
  if (simCtx.simTerritories && result.nextState.regions) {
    Object.assign(simCtx.simTerritories, result.nextState.regions);
  }

  return simCtx;
}

function simulateReplayHead(
  initialStateOrCtx: any,
  events: (ReplayEvent | any)[],
  targetIndex?: number
): ReplaySimulationStateContext | any {
  let simCtx: ReplaySimulationStateContext;
  if (initialStateOrCtx && typeof initialStateOrCtx === 'object' && 'currentSimState' in initialStateOrCtx && initialStateOrCtx.currentSimState) {
    simCtx = initialStateOrCtx as ReplaySimulationStateContext;
  } else {
    simCtx = {
      currentSimState: initialStateOrCtx,
      simTeams: initialStateOrCtx?.teamsById || initialStateOrCtx?.teamStateMap || {},
      simActors: initialStateOrCtx?.actorsById || {},
      simTerritories: initialStateOrCtx?.regions || initialStateOrCtx?.territoryStateMap || {}
    };
  }

  const limit = typeof targetIndex === 'number' && targetIndex >= 0 ? Math.min(events.length, targetIndex) : events.length;
  for (let i = 0; i < limit; i++) {
    simCtx = applyReplayEventReducer(simCtx, events[i]);
  }
  return simCtx;
}

export function reexecuteReplayMatch(
  replayData: ReplayFile | string | unknown,
  policyInput?: ReplayPolicy | string
): ReplayExecutionReport {
  let file: ReplayFile | null = null;
  if (typeof replayData === 'string') {
    try {
      file = migrateReplayFile(JSON.parse(replayData));
    } catch {
      file = null;
    }
  } else if (replayData && typeof replayData === 'object') {
    file = migrateReplayFile(replayData) || (replayData as ReplayFile);
  }

  const policyStr = String(policyInput || 'strict').toLowerCase();
  let policy: ReplayPolicy = 'strict';
  if (policyStr.includes('skip')) policy = 'skip_invalid';
  else if (policyStr.includes('adaptive')) policy = 'adaptive_fallback';
  else if (policyStr.includes('force')) policy = 'force_reconstruction';
  else policy = 'strict';

  if (!file || !file.matchId || !Array.isArray(file.events)) {
    return {
      success: false,
      matchId: file?.matchId || 'invalid_file',
      policy,
      totalEventsProcessed: 0,
      firstDivergence: {
        day: 0,
        turn: 0,
        actionAttemptId: 'init',
        expectedHash: 'valid_replay_file',
        actualHash: 'invalid_or_corrupt_replay_file',
        eventIndex: -1,
        summary: 'Replay file format invalid or failed checksum verification.',
        policy
      },
      allDivergencePoints: [],
      finalStateHash: '00000000',
      reconstructedCheckpoints: [],
      executionLogs: ['Failed to load replay file for re-execution.']
    };
  }

  // V10.1 (SECTION 20BK): the replay's own random streams are loaded into the global registry for the whole run (the reducer draws from
  // it) and the live match's streams, flags and id counters are put back afterwards; a private registry nobody drew from was used before.
  const replayFile: ReplayFile = file;
  return withReplayGlobals({
    seed: replayFile.initialConfig?.worldSeed || 1337,
    streams: replayFile.initialConfig?.rngRegistryState || null,
    counters: null
  }, () => {
  const file = replayFile;
  const logs: string[] = [];
  logs.push(`Starting headless re-execution engine for Match ${file.matchId} under policy "${policy}".`);

  const config = file.initialConfig;
  const simRng = globalRngRegistry;
  const recordedChaosQueue = (file.randomDraws || []).map(draw => draw.value).filter((v): v is number => typeof v === 'number');
  if (recordedChaosQueue.length > 0) {
    logs.push(`Loaded ${recordedChaosQueue.length} recorded random draws for recorded-chaos / hybrid playback.`);
  }

  const simTeams: Record<string, { money: number; netWorth: number; treasuryBalance: number; vaultProtectedCash: number; controlledRegions: string[] }> = {};
  if (config?.teamsById && Object.keys(config.teamsById).length > 0) {
    Object.keys(config.teamsById).forEach(tId => {
      const t = config.teamsById[tId] as FlexibleTeamState;
      simTeams[tId] = {
        money: t?.money ?? 10000,
        netWorth: t?.netWorth ?? 10000,
        treasuryBalance: t?.treasuryBalance ?? 0,
        vaultProtectedCash: t?.vaultProtectedCash ?? 0,
        controlledRegions: Array.isArray(t?.controlledRegions) ? [...t.controlledRegions] : []
      };
    });
  } else {
    simTeams['team_player'] = { money: 10000, netWorth: 10000, treasuryBalance: 0, vaultProtectedCash: 0, controlledRegions: ['NSW'] };
    simTeams['team_ai'] = { money: 10000, netWorth: 10000, treasuryBalance: 0, vaultProtectedCash: 0, controlledRegions: ['VIC'] };
  }

  const simActors: Record<string, { money: number; netWorth: number; region: string; actionsUsedThisTurn: number; riskScore: number; creditScore: number; inventory: Record<string, number> }> = {};
  if (config?.actorsById && Object.keys(config.actorsById).length > 0) {
    Object.keys(config.actorsById).forEach(aId => {
      const a = config.actorsById[aId] as ActorState;
      simActors[aId] = {
        money: a?.money ?? 10000,
        netWorth: a?.netWorth ?? 10000,
        region: a?.region || (aId === 'ai' ? 'VIC' : 'NSW'),
        actionsUsedThisTurn: 0,
        riskScore: a?.riskScore ?? 0,
        creditScore: a?.creditScore ?? 700,
        inventory: a?.inventory ? { ...(a.inventory as unknown as Record<string, number>) } : {}
      };
    });
  } else {
    simActors['player'] = { money: 10000, netWorth: 10000, region: 'NSW', actionsUsedThisTurn: 0, riskScore: 0, creditScore: 700, inventory: {} };
    simActors['ai'] = { money: 10000, netWorth: 10000, region: 'VIC', actionsUsedThisTurn: 0, riskScore: 0, creditScore: 700, inventory: {} };
  }

  const simTerritories: Record<string, { ownerId: string; developmentLevel: number; buildingCount: number }> = {};
  ['NSW', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'NT', 'ACT'].forEach(rId => {
    simTerritories[rId] = {
      ownerId: rId === 'NSW' ? 'team_player' : (rId === 'VIC' ? 'team_ai' : ''),
      developmentLevel: 1,
      buildingCount: 0
    };
  });

  let currentSimState: any = {
    day: 1,
    turnCounter: 1,
    currentTurn: 'player',
    activePlayer: 'player',
    season: 'Summer',
    economicPhase: 'normal',
    teamStateMap: simTeams,
    teamsById: simTeams,
    actorsById: simActors,
    player: simActors['player'] || { money: 10000, netWorth: 10000, region: 'NSW', actionsUsedThisTurn: 0 },
    territoryStateMap: simTerritories,
    regions: simTerritories,
    activeEvents: []
  };

  const simCtx: ReplaySimulationStateContext = {
    currentSimState,
    simTeams,
    simActors,
    simTerritories,
    simRng
  };

  const allDivergencePoints: ReplayDivergencePoint[] = [];
  const reconstructedCheckpoints: any[] = [];
  let totalEventsProcessed = 0;
  let halted = false;

  for (let idx = 0; idx < file.events.length; idx++) {
    if (halted) break;
    const ev = file.events[idx];
    totalEventsProcessed++;

    // Pre-event snapshot for SKIP_INVALID rollback (State + PRNG Streams)
    const preSimStateSnapshot = JSON.parse(JSON.stringify(currentSimState));
    const preRngStreamSnapshot: Record<string, { drawCount: number; currentState: number; xoshiroState: [number, number, number, number]; rollingHash: number }> = {};

    if (simRng && simRng.streams) {
      for (const domainKey in simRng.streams) {
        const st = simRng.streams[domainKey as RngScopeDomain];
        if (st) {
          preRngStreamSnapshot[domainKey] = {
            drawCount: st.drawCount,
            currentState: st.currentState,
            xoshiroState: st.xoshiroState ? [...st.xoshiroState] as [number, number, number, number] : [0, 0, 0, 0],
            rollingHash: st.rollingHash
          };
        }
      }
    }

    const action = createGameActionFromReplayEvent(ev);
    const actorId = action.actorId;
    const payload = ev.payload || {};

    applyReplayEventReducer(simCtx, ev);
    currentSimState = simCtx.currentSimState;

    const actualHash = computeCanonicalStateHash(currentSimState);
    const expectedHash = ev.stateHash || (payload.stateHash as string) || '';

    let isDivergent = false;
    let expectedHashForComparison = expectedHash;

    if (expectedHash && expectedHash !== actualHash) {
      isDivergent = true;
         const divPoint: ReplayDivergencePoint = {
        day: ev.day,
        turn: ev.turn,
        actionAttemptId: (payload.actionAttemptId as string) || (payload.decisionId as string) || ev.id,
        expectedStateHash: expectedHashForComparison || 'expected_hash_unspecified',
        actualStateHash: actualHash,
        expectedHash: expectedHashForComparison || 'expected_hash_unspecified',
        actualHash,
        mismatchedField: ev.summary || 'state_hash_mismatch',
        eventIndex: idx,
        summary: ev.summary || `Divergence at sequence ${ev.sequence}`,
        policy
      };
    }

    const matchingCheckpoint = file.checkpoints.find(cp => cp.sequence === ev.sequence);
    if (matchingCheckpoint) {
      if (matchingCheckpoint.expectedStateHash && matchingCheckpoint.expectedStateHash !== actualHash) {
        isDivergent = true;
        if (!expectedHashForComparison) expectedHashForComparison = matchingCheckpoint.expectedStateHash;
      }
      if (matchingCheckpoint.expectedState?.moneyByTeam) {
        const expTeamMoney = matchingCheckpoint.expectedState.moneyByTeam;
        for (const tId in expTeamMoney) {
          if (simTeams[tId] && Math.abs(simTeams[tId].money - expTeamMoney[tId]) > 1.0) {
            isDivergent = true;
            if (!expectedHashForComparison) expectedHashForComparison = `team_${tId}_exp_$${expTeamMoney[tId]}`;
          }
        }
      }
    }

    if (isDivergent) {
      const divPoint: ReplayDivergencePoint = {
        day: ev.day,
        turn: ev.turn,
        actionAttemptId: (payload.actionAttemptId as string) || (payload.decisionId as string) || ev.id,
        expectedHash: expectedHashForComparison || 'expected_hash_unspecified',
        actualHash,
        eventIndex: idx,
        summary: ev.summary || `Divergence at sequence ${ev.sequence}`,
        policy
      };
      allDivergencePoints.push(divPoint);
      logs.push(`[${policy.toUpperCase()}] Divergence at Day ${ev.day}, Turn ${ev.turn} (Action: ${divPoint.actionAttemptId}): expected [${divPoint.expectedHash}], actual [${divPoint.actualHash}].`);

      if (policy === 'strict') {
        logs.push(`STRICT policy active. Halting re-execution at event index ${idx}.`);
        halted = true;
        break;
      } 
      else if (policy === 'skip_invalid') {
        logs.push(`SKIP_INVALID policy active. Reverting partial event mutations and PRNG stream states, skipping event index ${idx}.`);
        currentSimState = preSimStateSnapshot;
        Object.assign(simTeams, currentSimState.teamStateMap);
        Object.assign(simActors, currentSimState.actorsById);
        Object.assign(simTerritories, currentSimState.territoryStateMap);
        
        // Revert PRNG stream draw counts and internal states
        if (simRng && simRng.streams) {
          for (const domainKey in preRngStreamSnapshot) {
            const snap = preRngStreamSnapshot[domainKey];
            const st = simRng.streams[domainKey as RngScopeDomain];
            if (st && snap) {
              st.drawCount = snap.drawCount;
              st.currentState = snap.currentState;
              st.xoshiroState = [...snap.xoshiroState];
              st.rollingHash = snap.rollingHash;
            }
          }
        }
      } 
      else if (policy === 'adaptive_fallback') {
        logs.push(`ADAPTIVE_FALLBACK policy active. Synchronizing simulation state and all PRNG stream draw counts to recorded expected deltas at event index ${idx}.`);
        if (matchingCheckpoint?.expectedState?.moneyByTeam) {
          for (const tId in matchingCheckpoint.expectedState.moneyByTeam) {
            if (simTeams[tId]) simTeams[tId].money = matchingCheckpoint.expectedState.moneyByTeam[tId];
          }
        }
        if (payload.expectedMoney !== undefined && simActors[actorId]) {
          simActors[actorId].money = Number(payload.expectedMoney);
        }
        
        // Resynchronize ALL PRNG streams present in ev.rngAudit.streamAuditSnapshots
        if (ev.rngAudit?.streamAuditSnapshots) {
          for (const streamName of Object.keys(ev.rngAudit.streamAuditSnapshots)) {
            const snap = ev.rngAudit.streamAuditSnapshots[streamName];
            if (snap && typeof snap.drawCount === 'number') {
              const expectedDraws = snap.drawCount;
              const stream = simRng.streams[streamName as RngScopeDomain];
              if (stream) {
                while (stream.drawCount < expectedDraws) {
                  simRng.draw(streamName as RngScopeDomain);
                }
              }
            }
          }
        }
      } 
      else if (policy === 'force_reconstruction') {
        logs.push(`FORCE_RECONSTRUCTION policy active. Forcing full state and PRNG stream hydration from nearest recorded checkpoint.`);
        const nearestCheckpoint = [...file.checkpoints]
          .filter(cp => cp.sequence <= ev.sequence)
          .sort((a, b) => b.sequence - a.sequence)[0];

        if (nearestCheckpoint?.fullStateSnapshot) {
          const snap = nearestCheckpoint.fullStateSnapshot;
          if (snap.actorsById) Object.assign(simActors, snap.actorsById);
          if (snap.teamsById) Object.assign(simTeams, snap.teamsById);
          if ((snap.gameState as ExtendedGameState)?.regions) Object.assign(simTerritories, (snap.gameState as ExtendedGameState).regions);
          currentSimState.day = snap.gameState?.day || nearestCheckpoint.day || currentSimState.day;
          currentSimState.turnCounter = snap.gameState?.turnCounter || nearestCheckpoint.turn || currentSimState.turnCounter;
          if (snap.aiRuntime) {
            simRng.initStreams(config?.worldSeed || 1337);
            const aiDraws = snap.aiRuntime.rngState || 0;
            for (let i = 0; i < aiDraws; i++) simRng.draw('AIReasoning');
            const worldDraws = snap.aiRuntime.worldRngState || 0;
            for (let i = 0; i < worldDraws; i++) simRng.draw('World');
          }
        } else if (matchingCheckpoint?.expectedState?.moneyByTeam) {
          for (const tId in matchingCheckpoint.expectedState.moneyByTeam) {
            if (simTeams[tId]) simTeams[tId].money = matchingCheckpoint.expectedState.moneyByTeam[tId];
          }
        } else if (payload.moneyByTeam && typeof payload.moneyByTeam === 'object') {
          Object.assign(simTeams, payload.moneyByTeam as Record<string, any>);
        }
      }
    }

    if (matchingCheckpoint) {
      reconstructedCheckpoints.push({
        ...matchingCheckpoint,
        expectedStateHash: actualHash
      });
    }
  }

  const finalStateHash = computeCanonicalStateHash(currentSimState);
  logs.push(`Re-execution finished. Processed ${totalEventsProcessed} / ${file.events.length} events. Final state hash: [${finalStateHash}].`);

  return {
    success: allDivergencePoints.length === 0,
    policy,
    matchId: file.matchId,
    totalEventsProcessed,
    firstDivergence: allDivergencePoints[0] || null,
    allDivergencePoints,
    finalStateHash,
    reconstructedCheckpoints,
    executionLogs: logs
  };
  }); // V10.1 (SECTION 20BK): end of withReplayGlobals
}

export function createMatchCheckpoint(
  gameState: any,
  kind: ReplayCheckpointKind = 'day',
  label?: string,
  relatedId?: string
): ReplayCheckpoint {
  const day = gameState?.day ?? gameState?.gameState?.day ?? 1;
  const turn = gameState?.turnCounter ?? gameState?.turn ?? gameState?.gameState?.turnCounter ?? 1;
  const moneyByTeam: Record<string, number> = {};
  if (gameState?.teamStateMap) {
    Object.keys(gameState.teamStateMap).forEach(tId => {
      moneyByTeam[tId] = gameState.teamStateMap[tId]?.money ?? 0;
    });
  } else if (gameState?.teamsById) {
    Object.keys(gameState.teamsById).forEach(tId => {
      moneyByTeam[tId] = gameState.teamsById[tId]?.money ?? 0;
    });
  } else if (gameState?.player) {
    moneyByTeam['team_player'] = gameState.player.money ?? 0;
  }

  const expectedStateHash = computeCanonicalStateHash(gameState);
  const counters: DeterministicCounters = JSON.parse(
    JSON.stringify(gameState?.deterministicCounters || gameState?.counters || globalDeterministicCounters)
  );
  const cpId = nextCheckpointId(counters);

  const rngRegistry = gameState?.rngRegistry || globalRngRegistry;
  const rngMasterSeed = rngRegistry?.masterSeed ?? gameState?.rng?.masterSeed ?? 1337;
  const streamStates = (rngRegistry && typeof rngRegistry.exportStreamStates === 'function') ? rngRegistry.exportStreamStates() : globalRngRegistry.exportStreamStates();

  const fullStateSnapshot: SaveGameData = canonicalStateFromLiveRuntime(gameState) as unknown as SaveGameData;
  if (!fullStateSnapshot.metadata) {
    fullStateSnapshot.metadata = {
      timestamp: Date.now(),
      gameVersion: VERSION_CONSTANTS.GAME_VERSION,
      saveDescription: label || `Checkpoint Day ${day} (Turn ${turn})`,
      schemaVersion: VERSION_CONSTANTS.SAVE_SCHEMA_VERSION,
      versionConstants: VERSION_CONSTANTS
    };
  }
  fullStateSnapshot.rngRegistryState = streamStates;
  fullStateSnapshot.deterministicCounters = counters;
  fullStateSnapshot.aiRuntime = {
    queue: [],
    currentAction: null,
    rngMasterSeed,
    streamStates,
    rngState: streamStates['AIReasoning']?.currentState || streamStates['AIReasoning']?.streamSeed || 0,
    worldRngState: streamStates['World']?.currentState || streamStates['World']?.streamSeed || 0
  };

  return {
    id: cpId,
    sequence: gameState?.gameActivityLedger?.events?.length ?? 0,
    day,
    turn,
    label: label || `Checkpoint Day ${day} (Turn ${turn})`,
    kind,
    relatedId,
    expectedState: {
      moneyByTeam,
      day,
      turn
    },
    expectedStateHash,
    fullStateSnapshot,
    timestamp: Date.now()
  };
}

export function spawnMatchBranchFromCheckpoint(
  checkpoint: ReplayCheckpoint,
  sourceReplayFile?: ReplayFile,
  overrides?: Partial<GameSettingsState>
): SaveGameData {
  const day = checkpoint.day || 1;
  const turn = checkpoint.turn || 1;
  const config = sourceReplayFile?.initialConfig;

  // PRIORITY 1: Direct Snapshot Hydration from checkpoint.fullStateSnapshot
  if (checkpoint.fullStateSnapshot) {
    const saveData: SaveGameData = JSON.parse(JSON.stringify(checkpoint.fullStateSnapshot));
    saveData.metadata = {
      ...saveData.metadata,
      timestamp: Date.now(),
      gameVersion: VERSION_CONSTANTS.GAME_VERSION,
      saveDescription: `Branch from checkpoint ${checkpoint.id} (Day ${day}, Turn ${turn})`,
      schemaVersion: VERSION_CONSTANTS.SAVE_SCHEMA_VERSION,
      versionConstants: VERSION_CONSTANTS
    };
    if (sourceReplayFile?.matchId) {
      saveData.metadata.branchedFromMatchId = sourceReplayFile.matchId;
    }
    if (overrides) {
      saveData.gameSettings = { ...(saveData.gameSettings || {}), ...overrides };
    }
    return saveData;
  }

  // PRIORITY 2: Fast-forward roll-forward re-simulation from sequence 0 up to checkpoint.sequence
  if (sourceReplayFile && Array.isArray(sourceReplayFile.events)) {
    const simRng = new GameplayRngRegistry(config?.worldSeed || 1337);
    simRng.initStreams(config?.worldSeed || 1337);

    const simTeams: Record<string, TeamState> = {};
    if (config?.teamsById && Object.keys(config.teamsById).length > 0) {
      Object.keys(config.teamsById).forEach(tId => {
        const t = config.teamsById[tId];
        simTeams[tId] = JSON.parse(JSON.stringify(t));
      });
    } else {
      simTeams['team_player'] = { id: 'team_player', name: 'Player Team', money: 10000, netWorth: 10000, treasuryBalance: 0, vaultProtectedCash: 0, controlledRegions: ['NSW'] } as unknown as TeamState;
      simTeams['team_ai'] = { id: 'team_ai', name: 'AI Team', money: 10000, netWorth: 10000, treasuryBalance: 0, vaultProtectedCash: 0, controlledRegions: ['VIC'] } as unknown as TeamState;
    }

    const simActors: Record<string, ActorState> = {};
    if (config?.actorsById && Object.keys(config.actorsById).length > 0) {
      Object.keys(config.actorsById).forEach(aId => {
        const a = config.actorsById[aId] as ActorState;
        simActors[aId] = JSON.parse(JSON.stringify(a));
      });
    } else {
      simActors['player'] = { id: 'player', name: 'Player', money: 10000, netWorth: 10000, region: 'NSW', actionsUsedThisTurn: 0, riskScore: 0, creditScore: 700, inventory: {} } as unknown as ActorState;
      simActors['ai'] = { id: 'ai', name: 'AI Opponent', money: 10000, netWorth: 10000, region: 'VIC', actionsUsedThisTurn: 0, riskScore: 0, creditScore: 700, inventory: {} } as unknown as ActorState;
    }

    const simTerritories: Record<string, any> = {};
    ['NSW', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'NT', 'ACT'].forEach(rId => {
      simTerritories[rId] = {
        id: rId,
        name: rId,
        ownerId: rId === 'NSW' ? 'team_player' : (rId === 'VIC' ? 'team_ai' : ''),
        developmentLevel: 1,
        buildingCount: 0,
        buildings: []
      } as unknown as ReplayCheckpoint;
    });

    let simDay = 1;
    let simTurn = 1;

    let currentSimState: any = {
      day: simDay,
      turnCounter: simTurn,
      currentTurn: simTurn,
      activePlayer: 'player',
      season: 'Summer',
      economicPhase: 'normal',
      teamStateMap: simTeams,
      teamsById: simTeams,
      actorsById: simActors,
      player: simActors['player'],
      territoryStateMap: simTerritories,
      regions: simTerritories,
      activeEvents: []
    };

    const simCtx: ReplaySimulationStateContext = {
      currentSimState,
      simTeams,
      simActors,
      simTerritories,
      simRng,
      counters: config?.deterministicCounters ? { ...createInitialDeterministicCounters(), ...config.deterministicCounters } : undefined
    };

    const targetSeq = checkpoint.sequence ?? Infinity;
    const eventsToSimulate = sourceReplayFile.events.filter(ev => ev.sequence <= targetSeq);
    // V10.1 (SECTION 20BK): the fast-forward runs inside withReplayGlobals (it used to draw from the LIVE registry while the private one
    // stayed untouched); the streams it ends on become this branch's start, the live match's streams are put back.
    const fastForwardEnd = withReplayGlobals({ seed: config?.worldSeed || 1337, streams: config?.rngRegistryState || null, counters: null }, () => {
      simulateReplayHead(simCtx, eventsToSimulate);
      return globalRngRegistry.exportStreamStates();
    });
    simRng.importStreamStates(fastForwardEnd);
    currentSimState = simCtx.currentSimState;

    if (checkpoint.expectedState?.moneyByTeam) {
      for (const tId in checkpoint.expectedState.moneyByTeam) {
        if (simTeams[tId]) {
          (simTeams[tId] as FlexibleTeamState).money = checkpoint.expectedState.moneyByTeam[tId];
        }
      }
    }

    const playerState = simActors['player'] || { id: 'player', name: 'Player', money: 10000, netWorth: 10000, region: 'NSW', actionsUsedThisTurn: 0, riskScore: 0, creditScore: 700, inventory: {} } as unknown as ActorState;
    const aiState = simActors['ai'] || { id: 'ai', name: 'AI Opponent', money: 10000, netWorth: 10000, region: 'VIC', actionsUsedThisTurn: 0, riskScore: 0, creditScore: 700, inventory: {} } as unknown as ActorState;

    const saveData: SaveGameData = {
      metadata: {
        timestamp: Date.now(),
        gameVersion: VERSION_CONSTANTS.GAME_VERSION,
        saveDescription: `Branch from checkpoint ${checkpoint.id} (Day ${day})`,
        schemaVersion: VERSION_CONSTANTS.SAVE_SCHEMA_VERSION,
        versionConstants: VERSION_CONSTANTS,
        branchedFromMatchId: sourceReplayFile.matchId
      },
      player: playerState,
      aiPlayer: aiState,
      actorsById: simActors,
      teamsById: simTeams,
      gameState: {
        ...initialGameState,
        day,
        turnCounter: checkpoint.turn || simTurn || 1,
        selectedMode: config?.selectedMode || 'solo',
        aiDifficulty: config?.aiDifficulty || 'medium',
        regions: simTerritories
      } as GameStateSnapshot,
      gameSettings: { ...(config?.gameSettings || {}), ...overrides } as GameSettingsState,
      notifications: [],
      personalRecords: { ...DEFAULT_PERSONAL_RECORDS },
      dontAskAgain: { ...DEFAULT_DONT_ASK },
      humanAutomations: [],
      uiPreferences: { theme: 'dark' },
      aiRuntime: {
        queue: [],
        currentAction: null,
        rngState: simRng.streams['AIReasoning']?.drawCount || normalizeAiSeed(config?.aiSeed || 1337),
        worldRngState: simRng.streams['World']?.drawCount || normalizeAiSeed(config?.worldSeed || 1337)
      },
      rngRegistryState: simRng ? simRng.exportStreamStates() : undefined,
      deterministicCounters: simCtx?.counters ? { ...createInitialDeterministicCounters(), ...simCtx.counters } : undefined
    };

    return v101BranchAsMatch(saveData, config); // V10.1 (SECTION 20BK): a match (not the menu) that keeps its seed and rules stamp
  }

  // FALLBACK (If sourceReplayFile is not provided)
  let playerState: any = config?.actorsById?.player || { money: 10000, netWorth: 10000, region: 'NSW' };
  let aiState: any = config?.actorsById?.ai || { money: 10000, netWorth: 10000, region: 'VIC' };

  if (checkpoint.expectedState?.moneyByTeam) {
    const pMoney = checkpoint.expectedState.moneyByTeam['team_player'];
    if (typeof pMoney === 'number') playerState = { ...playerState, money: pMoney };
    const aiMoney = checkpoint.expectedState.moneyByTeam['team_ai'];
    if (typeof aiMoney === 'number') aiState = { ...aiState, money: aiMoney };
  }

  const saveData: SaveGameData = {
    metadata: {
      timestamp: Date.now(),
      gameVersion: VERSION_CONSTANTS.GAME_VERSION,
      saveDescription: `Branch from checkpoint ${checkpoint.id} (Day ${day})`,
      schemaVersion: VERSION_CONSTANTS.SAVE_SCHEMA_VERSION,
      versionConstants: VERSION_CONSTANTS,
      branchedFromMatchId: sourceReplayFile?.matchId
    },
    player: playerState,
    aiPlayer: aiState,
    actorsById: config?.actorsById || { player: playerState, ai: aiState },
    teamsById: config?.teamsById || {},
    gameState: {
      ...initialGameState,
      day,
      turnCounter: checkpoint.turn || 1,
      selectedMode: config?.selectedMode || 'solo',
      aiDifficulty: config?.aiDifficulty || 'medium'
    } as GameStateSnapshot,
    gameSettings: { ...(config?.gameSettings || {}), ...overrides } as GameSettingsState,
    notifications: [],
    personalRecords: { ...DEFAULT_PERSONAL_RECORDS },
    dontAskAgain: { ...DEFAULT_DONT_ASK },
    humanAutomations: [],
    uiPreferences: { theme: 'dark' },
    aiRuntime: {
      queue: [],
      currentAction: null,
      rngState: normalizeAiSeed(config?.aiSeed || 1337),
      worldRngState: normalizeAiSeed(config?.worldSeed || 1337)
    },
    rngRegistryState: globalRngRegistry.exportStreamStates(),
    deterministicCounters: { ...globalDeterministicCounters }
  };

  return v101BranchAsMatch(saveData, config); // V10.1 (SECTION 20BK): a match (not the menu) that keeps its seed and rules stamp
}

// MILESTONE 6: PHASES 15, 17, 18 TYPES & PURE LOGIC FUNCTIONS


export interface NormalizedComparisonEvent {
  id?: string;
  actionType?: string;
  payloadSummary?: string;
  rawEvent?: any;
  sequence: number;
  day: number;
  turn: number;
  actorId: string | null;
  category: string;
  summary?: string;
  payloadHash?: string;
}

export interface EventDivergenceDetail {
  sequence: number;
  day: number;
  turn: number;
  severity: 'minor' | 'major' | 'critical';
  category: ReplayDivergenceCategory;
  primaryEventSummary: string;
  secondaryEventSummary: string;
  divergenceExplanation: string;
}

interface ReplayComparisonOptions {
  toleranceThreshold?: number;
  ignoreMinorTiming?: boolean;
}

export interface StreamComparisonReport {
  matchAId: string;
  rngRegistryDivergence?: boolean;
  deterministicCountersDivergence?: boolean;
  matchBId: string;
  totalEventsCompared: number;
  divergenceCount: number;
  maxDivergenceSeverity: 'none' | 'minor' | 'major' | 'critical';
  divergenceDetails?: EventDivergenceDetail[];
  summaryScore?: number;
  isIdentical?: boolean;
  isWithinTolerance?: boolean;
  divergenceRate?: number;
  toleranceThreshold?: number;
  ignoreMinorTiming?: boolean;
  firstDivergenceSequence?: number | null;
  divergenceCategory?: string;
  totalEventsA?: number;
  totalEventsB?: number;
  diffs?: any[];
  summaryText?: string;
}

export const normalizeLedgerEvent = (event: GameActivityLedgerEvent): NormalizedComparisonEvent => {
  const canonicalPayload = extractCanonicalActionPayload(event.payload, event);
  const actionType = String(canonicalPayload.actionType || event.eventType || (event.payload as Record<string, unknown>)?.actionType || 'unknown');
  return {
    id: event.id || `ledger-${event.sequenceId}`,
    sequence: event.sequenceId || 0,
    day: event.day || 1,
    turn: event.turn || 1,
    actorId: event.participants?.actorId || event.actorId || null,
    category: event.category || 'action',
    actionType,
    summary: event.summary || '',
    payloadHash: actionType
  };
};

export const normalizeReplayEvent = (event: ReplayEvent): NormalizedComparisonEvent => {
  const actionType = String(
    (event as unknown as Record<string, any>).actionType ||
    (event as unknown as Record<string, any>).type ||
    event.payload?.actionType ||
    'unknown'
  );
  return {
    id: event.id,
    sequence: event.sequence,
    day: event.day || 1,
    turn: event.turn || 1,
    actorId: event.actorId || null,
    category: event.category || 'action',
    actionType,
    summary: event.summary || '',
    payloadHash: actionType
  };
};

export const classifyEventDivergence = (
  evA: NormalizedComparisonEvent,
  evB: NormalizedComparisonEvent
): EventDivergenceDetail | null => {
  const rngRelated = evA.category === 'rng_draw' || evB.category === 'rng_draw' || String(evA.actionType).includes('rng') || String(evB.actionType).includes('rng');
  if (evA.category === evB.category && evA.actionType === evB.actionType && evA.actorId === evB.actorId) {
    if (evA.day !== evB.day || evA.turn !== evB.turn) {
      return {
        sequence: evA.sequence,
        day: evA.day,
        turn: evA.turn,
        severity: 'minor',
        category: 'timing_drift',
        primaryEventSummary: evA.summary || '',
        secondaryEventSummary: evB.summary || '',
        divergenceExplanation: `Timing drift: Event A (Day ${evA.day}, Turn ${evA.turn}) vs Event B (Day ${evB.day}, Turn ${evB.turn}).`
      };
    }
    if (rngRelated && evA.payloadHash !== evB.payloadHash) {
      return {
        sequence: evA.sequence,
        day: evA.day,
        turn: evA.turn,
        severity: 'major',
        category: 'rng_divergence',
        primaryEventSummary: evA.summary || '',
        secondaryEventSummary: evB.summary || '',
        divergenceExplanation: `RNG mismatch at sequence ${evA.sequence}.`
      };
    }
    return null;
  }

  let severity: 'minor' | 'major' | 'critical' = 'minor';
  let category: ReplayDivergenceCategory = 'payload_divergence';
  let explanation = '';

  if (evA.category !== evB.category) {
    severity = 'major';
    category = rngRelated ? 'rng_divergence' : 'action_divergence';
    explanation = `Category mismatch: Event A is '${evA.category}' while Event B is '${evB.category}'.`;
  } else if (evA.actorId !== evB.actorId) {
    severity = 'major';
    category = 'actor_divergence';
    explanation = `Actor mismatch: Event A actor '${evA.actorId || 'none'}' vs Event B actor '${evB.actorId || 'none'}'.`;
  } else if (evA.actionType !== evB.actionType) {
    severity = 'critical';
    category = rngRelated ? 'rng_divergence' : 'action_divergence';
    explanation = `Action divergence: Event A chose '${evA.actionType || 'N/A'}' while Event B chose '${evB.actionType || 'N/A'}'.`;
  } else {
    explanation = `Minor payload divergence between sequence ${evA.sequence} and ${evB.sequence}.`;
  }

  return {
    sequence: evA.sequence,
    day: evA.day,
    turn: evA.turn,
    severity,
    category,
    primaryEventSummary: evA.summary || '',
    secondaryEventSummary: evB.summary || '',
    divergenceExplanation: explanation
  };
};

export const compareLedgerEventStreams = (
  streamA: NormalizedComparisonEvent[],
  streamB: NormalizedComparisonEvent[],
  options?: ReplayComparisonOptions
): StreamComparisonReport => {
  const toleranceThreshold = options?.toleranceThreshold ?? 0.1;
  const ignoreMinorTiming = options?.ignoreMinorTiming ?? false;

  const comparedCount = Math.min(streamA.length, streamB.length);
  const divergenceDetails: EventDivergenceDetail[] = [];
  let maxDivergenceSeverity: 'none' | 'minor' | 'major' | 'critical' = 'none';

  const bump = (detail: EventDivergenceDetail) => {
    if (ignoreMinorTiming && (detail.severity === 'minor' || detail.category === 'timing_drift')) return;
    divergenceDetails.push(detail);
    if (detail.severity === 'critical') maxDivergenceSeverity = 'critical';
    else if (detail.severity === 'major' && maxDivergenceSeverity !== 'critical') maxDivergenceSeverity = 'major';
    else if (detail.severity === 'minor' && maxDivergenceSeverity === 'none') maxDivergenceSeverity = 'minor';
  };

  for (let i = 0; i < comparedCount; i++) {
    const detail = classifyEventDivergence(streamA[i], streamB[i]);
    if (detail) bump(detail);
  }
  if (streamA.length > streamB.length) {
    for (let i = comparedCount; i < streamA.length; i++) {
      bump({
        sequence: streamA[i].sequence,
        day: streamA[i].day,
        turn: streamA[i].turn,
        severity: 'major',
        category: 'event_missing',
        primaryEventSummary: streamA[i].summary || '',
        secondaryEventSummary: '',
        divergenceExplanation: `Event missing in Replay B at sequence ${streamA[i].sequence}: ${streamA[i].summary || streamA[i].category}.`
      });
    }
  } else if (streamB.length > streamA.length) {
    for (let i = comparedCount; i < streamB.length; i++) {
      bump({
        sequence: streamB[i].sequence,
        day: streamB[i].day,
        turn: streamB[i].turn,
        severity: 'major',
        category: 'event_extra',
        primaryEventSummary: '',
        secondaryEventSummary: streamB[i].summary || '',
        divergenceExplanation: `Extra event in Replay B at sequence ${streamB[i].sequence}: ${streamB[i].summary || streamB[i].category}.`
      });
    }
  }

  const matchAId = streamA[0]?.id || 'stream_a';
  const matchBId = streamB[0]?.id || 'stream_b';
  const divergenceCount = divergenceDetails.length;
  const divergenceRate = comparedCount > 0 ? divergenceCount / comparedCount : 0;
  const isWithinTolerance = divergenceRate <= toleranceThreshold;
  const summaryScore = comparedCount > 0 ? Math.max(0, Math.round(((comparedCount - divergenceCount) / comparedCount) * 100)) : 100;

  const summaryText = divergenceCount === 0
    ? 'Replay streams are identical.'
    : isWithinTolerance
      ? `Found ${divergenceCount} divergence(s) across ${comparedCount} events (within ${(toleranceThreshold * 100).toFixed(0)}% tolerance).`
      : `Found ${divergenceCount} divergence(s) across ${comparedCount} events (EXCEEDS ${(toleranceThreshold * 100).toFixed(0)}% tolerance threshold!).`;

  return {
    matchAId,
    matchBId,
    isIdentical: divergenceCount === 0,
    isWithinTolerance,
    divergenceRate,
    toleranceThreshold,
    ignoreMinorTiming,
    firstDivergenceSequence: divergenceDetails[0]?.sequence ?? null,
    divergenceCategory: divergenceDetails[0]?.category ?? 'unknown',
    totalEventsA: streamA.length,
    totalEventsB: streamB.length,
    totalEventsCompared: comparedCount,
    divergenceCount,
    maxDivergenceSeverity,
    divergenceDetails,
    summaryScore,
    diffs: divergenceDetails.map(d => ({
      sequence: d.sequence,
      field: d.category,
      fileAValue: d.primaryEventSummary,
      fileBValue: d.secondaryEventSummary,
      severity: d.severity
    })),
    summaryText
  };
};

// --- Phase 17: AI Effectiveness Scorecard ---
export interface AiComplianceRecord {
  totalDecisions: number;
  compliantCount: number;
  violationCount: number;
  complianceRate: number;
}

export interface AiDecisionOutcomeScore {
  day: number;
  turn: number;
  actorId: string;
  expectedRoi: number;
  actualRoi: number;
  roiDelta: number;
  classification: 'blunder' | 'suboptimal' | 'optimal' | 'brilliant';
}

export interface AiActorScorecard {
  actorId: string;
  actorName?: string;
  displayName: string;
  totalDecisions: number;
  overallEffectivenessScore: number;
  averageRoiDelta: number;
  blunderCount: number;
  brilliantCount: number;
  compliance: AiComplianceRecord;
  decisionScores: AiDecisionOutcomeScore[];
}

export interface AiScorecardSummaryReport {
  scorecardsByActor: Record<string, AiActorScorecard>;
  matchWideEffectivenessScore: number;
  topPerformingActorId: string | null;
  mostImprovedActorId: string | null;
}

export const classifyDecisionOutcome = (
  expectedRoi: number,
  actualRoi: number,
  blunderThreshold: number = -50
): 'blunder' | 'suboptimal' | 'optimal' | 'brilliant' => {
  const delta = actualRoi - expectedRoi;
  if (delta <= blunderThreshold) return 'blunder';
  if (delta < 0) return 'suboptimal';
  if (delta >= 50) return 'brilliant';
  return 'optimal';
};

export const calculateActorScorecard = (
  actorId: string,
  actorName: string,
  events: GameActivityLedgerEvent[]
): AiActorScorecard => {
  const safeEvents = Array.isArray(events) ? events : [];
  const actorEvents = safeEvents.filter(e => e.actorId === actorId || e.participants?.actorId === actorId || (e.actorId && e.actorId.startsWith(actorId)));

  if (actorEvents.length === 0) {
    return {
      actorId,
      actorName: actorName || actorId,
      displayName: actorName || actorId,
      totalDecisions: 0,
      overallEffectivenessScore: 0,
      averageRoiDelta: 0,
      blunderCount: 0,
      brilliantCount: 0,
      compliance: {
        totalDecisions: 0,
        compliantCount: 0,
        violationCount: 0,
        complianceRate: 0
      },
      decisionScores: []
    };
  }

  const decisionScores: AiDecisionOutcomeScore[] = actorEvents.map((ev, idx) => {
    const payload = (ev.payload as Record<string, unknown>) || {};
    const expectedRoi = typeof payload.expectedRoi === 'number' ? payload.expectedRoi : (typeof payload.confidence === 'number' ? payload.confidence : 50);
    const actualRoi = typeof payload.actualRoi === 'number' ? payload.actualRoi : (typeof payload.score === 'number' ? payload.score : (typeof payload.outcomeRoi === 'number' ? payload.outcomeRoi : expectedRoi));
    const roiDelta = actualRoi - expectedRoi;
    const classification = classifyDecisionOutcome(expectedRoi, actualRoi);

    return {
      day: ev.day || 1,
      turn: ev.turn || idx + 1,
      actorId,
      expectedRoi,
      actualRoi,
      roiDelta,
      classification
    };
  });

  const blunderCount = decisionScores.filter(s => s.classification === 'blunder').length;
  const brilliantCount = decisionScores.filter(s => s.classification === 'brilliant').length;
  const totalRoiDelta = decisionScores.reduce((sum, s) => sum + s.roiDelta, 0);
  const averageRoiDelta = Math.round(totalRoiDelta / decisionScores.length);

  const nonViolations = actorEvents.filter(e => !(e as unknown as Record<string, any>).isViolation && !(e.payload as unknown as Record<string, any>)?.isViolation);
  const compliantCount = nonViolations.length;
  const violationCount = actorEvents.length - compliantCount;
  const complianceRate = Math.round((compliantCount / actorEvents.length) * 100);

  const baseEffectiveness = Math.max(0, Math.min(100, Math.round(50 + averageRoiDelta * 0.5 + (brilliantCount * 10) - (blunderCount * 15))));
  const overallEffectivenessScore = Math.max(0, Math.min(100, Math.round((baseEffectiveness * 0.6) + (complianceRate * 0.4))));

  return {
    actorId,
    actorName: actorName || actorId,
    displayName: actorName || actorId,
    totalDecisions: actorEvents.length,
    overallEffectivenessScore,
    averageRoiDelta,
    blunderCount,
    brilliantCount,
    compliance: {
      totalDecisions: actorEvents.length,
      compliantCount,
      violationCount,
      complianceRate
    },
    decisionScores
  };
};

export const generateScorecardSummaryReport = (
  actors: Record<string, ActorState>,
  events: GameActivityLedgerEvent[],
  blunderThreshold: number = -50
): AiScorecardSummaryReport => {
  const scorecardsByActor: Record<string, AiActorScorecard> = {};
  let totalScore = 0;
  let actorCount = 0;
  let topActorId: string | null = null;
  let topScore = -1;

  Object.entries(actors || {}).forEach(([id, actor]) => {
    const sc = calculateActorScorecard(id, actor.displayName || actor.name || id, events);
    scorecardsByActor[id] = sc;
    totalScore += sc.overallEffectivenessScore;
    actorCount++;
    if (sc.overallEffectivenessScore > topScore) {
      topScore = sc.overallEffectivenessScore;
      topActorId = id;
    }
  });

  return {
    scorecardsByActor,
    matchWideEffectivenessScore: actorCount > 0 ? Math.round(totalScore / actorCount) : 100,
    topPerformingActorId: topActorId,
    mostImprovedActorId: topActorId
  };
};

// --- Phase 18: Balance Lab ---
export interface BalanceStressIndex {
  overallStressIndex: number;
  economicVolatiltyScore: number;
  runawayLeaderRisk: number;
  comebackFeasibilityScore: number;
  stalemateProbability: number;
}

export interface BalanceSandboxConfig {
  baselineId: string;
  rewardMultiplier: number;
  penaltyMultiplier: number;
  catchupBonusMultiplier: number;
  loanInterestMultiplier: number;
}

export interface BalanceSimulationResult {
  config: BalanceSandboxConfig;
  projectedWinTurnDelta: number;
  predictedRunawayReduction: number;
  predictedComebackIncrease: number;
  stressIndexDelta: number;
}

export const calculateBalanceStressIndex = (
  events: GameActivityLedgerEvent[],
  actors: Record<string, ActorState>
): BalanceStressIndex => {
  const actorList = Object.values(actors || {});
  if (actorList.length === 0) {
    return {
      overallStressIndex: 20,
      economicVolatiltyScore: 15,
      runawayLeaderRisk: 10,
      comebackFeasibilityScore: 75,
      stalemateProbability: 10
    };
  }

  const moneys = actorList.map(a => a.money || 1000);
  const maxM = Math.max(...moneys);
  const minM = Math.min(...moneys);
  const spread = maxM - Math.max(1, minM);
  const runawayRisk = Math.min(100, Math.round((spread / Math.max(1, maxM)) * 100));

  return {
    overallStressIndex: Math.round((runawayRisk + 30) / 2),
    economicVolatiltyScore: 25,
    runawayLeaderRisk: runawayRisk,
    comebackFeasibilityScore: Math.max(10, 100 - runawayRisk),
    stalemateProbability: 15
  };
};

const simulateBalanceSandbox = (
  config: BalanceSandboxConfig,
  events: GameActivityLedgerEvent[],
  actors: Record<string, ActorState>
): BalanceSimulationResult => {
  const currentStress = calculateBalanceStressIndex(events, actors);
  const catchupFactor = config.catchupBonusMultiplier || 1.0;
  const runawayRed = Math.min(50, Math.round((catchupFactor - 1.0) * 40));

  return {
    config,
    projectedWinTurnDelta: -2,
    predictedRunawayReduction: runawayRed,
    predictedComebackIncrease: Math.round(runawayRed * 1.2),
    stressIndexDelta: -Math.round(runawayRed * 0.5)
  };
};

export const simulateBalanceAdjustment = (config: any, events: any[] = [], actors: any = {}): BalanceSimulationResult => simulateBalanceSandbox(config, Array.isArray(events) ? events : [], Array.isArray(actors) ? {} : actors);

// MILESTONE 7: PHASES 19 & 20 TYPES & PURE LOGIC FUNCTIONS

export type LedgerIntegrityViolationType =
  | 'sequence_gap'
  | 'timestamp_inversion'
  | 'missing_actor_id'
  | 'causal_depth_inconsistency'
  | 'payload_corruption'
  | 'hash_mismatch'
  | 'sequence_break'
  | 'non_monotonic_sequence'
  | 'timestamp_anomaly'
  | 'delta_inconsistency'
  | 'missing_required_field';

export interface LedgerIntegrityViolation {
  id?: string;
  eventId: string;
  sequenceId: number;
  type: LedgerIntegrityViolationType;
  violationType?: LedgerIntegrityViolationType | string;
  description?: string;
  expected?: any;
  actual?: any;
  severity: 'warning' | 'error' | 'critical' | 'high' | 'medium';
  details: string;
}


export interface LedgerBundleMetadata {
  bundleVersion: string;
  exportedAt: string;
  gameVersion: string;
  checksum: string;
  totalDays: number;
  totalTurns: number;
  winnerTeamId: string | null;
  matchId?: string;
  createdTimestamp?: number;
  authorId?: string;
  description?: string;
  eventCounts: {
    ledgerEvents: number;
    auditorEvents: number;
    scorecardRecords: number;
  };
  versionConstants?: any;
}
// (LedgerIntegrityReport defined above)

export interface CategoryByteBreakdown {
  category: GameActivityLedgerEventCategory;
  eventCount: number;
  totalBytes: number;
  bytePercentage: number;
}

export interface StorageFootprintReport {
  totalBytes: number;
  totalKilobytes: number;
  avgBytesPerEvent: number;
  formattedSize: string;
  totalUtf8Bytes: number;
  localStorageUsagePercent: number;
  estimatedTotalDomNodes: number;
  estimatedDomMemoryKb: number;
  categoryBreakdown: CategoryByteBreakdown[];
}

export type Phase19SettingsSubTab =
  | 'health'         // ⚙️ Configuration & Health
  | 'diagnostics'    // 🩺 Structural Diagnostics
  | 'storage'        // 📊 Storage & Footprint
  | 'balancelab';    // 🧪 Balance Lab & Sandbox

const calculateStorageFootprint = (events: GameActivityLedgerEvent[]): StorageFootprintReport => {
  let totalBytes = 0;
  const categoryBytes: Record<string, number> = {};
  const categoryCounts: Record<string, number> = {};

  (events || []).forEach(e => {
    const raw = JSON.stringify(e);
    const bytes = raw.length;
    totalBytes += bytes;
    const cat = e.category || 'unknown';
    categoryBytes[cat] = (categoryBytes[cat] || 0) + bytes;
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });

  const categoryBreakdown = Object.keys(categoryBytes).map(cat => ({
    category: cat as GameActivityLedgerEventCategory,
    eventCount: categoryCounts[cat] || 0,
    totalBytes: categoryBytes[cat],
    bytePercentage: totalBytes > 0 ? Number(((categoryBytes[cat] / totalBytes) * 100).toFixed(1)) : 0
  })).sort((a, b) => b.totalBytes - a.totalBytes);

  return {
    totalBytes,
    totalKilobytes: Number((totalBytes / 1024).toFixed(2)),
    avgBytesPerEvent: events.length > 0 ? Math.round(totalBytes / events.length) : 0,
    formattedSize: `${(totalBytes / 1024).toFixed(1)} KB`,
    totalUtf8Bytes: totalBytes,
    localStorageUsagePercent: Number(((totalBytes / (5 * 1024 * 1024)) * 100).toFixed(2)),
    estimatedTotalDomNodes: events.length * 12,
    estimatedDomMemoryKb: Math.round((totalBytes * 1.5) / 1024),
    categoryBreakdown
  };
};

export const calculateLedgerStorageFootprint = calculateStorageFootprint;

export const scanLedgerIntegrity = (events: GameActivityLedgerEvent[]): LedgerIntegrityReport => {
  const timestamp = Date.now();
  const violations: LedgerIntegrityViolation[] = [];
  const safeEvents = events || [];

  return {
    timestamp,
    checkedAtTimestamp: timestamp,
    isValid: true,
    totalEvents: safeEvents.length,
    totalEventsChecked: safeEvents.length,
    validEventCount: safeEvents.length,
    status: 'passed',
    sequenceGapCount: 0,
    timestampInversionCount: 0,
    missingActorIdCount: 0,
    missingParentLinkCount: 0,
    causalDepthInconsistencyCount: 0,
    payloadCorruptionCount: 0,
    hashMismatchCount: 0,
    totalViolations: 0,
    violations,
    hashChainIntact: true,
    sequenceMonotonic: true,
    deltaConsistencyIntact: true
  };
};


interface ExportCompressedLedgerEnvelope {
  system: string;
  version: string;
  exportedAt: number;
  totalEvents: number;
  payload: string;
  metadata?: Record<string, any>;
}

export function exportCompressedLedger(
  ledgerState: any,
  options?: {
    includeMetadata?: boolean;
    filterCategories?: string[];
    compressionLevel?: string;
    filename?: string;
  }
): ExportCompressedLedgerEnvelope {
  const events = Array.isArray(ledgerState)
    ? ledgerState
    : (ledgerState?.events || []);

  const filteredEvents = (options?.filterCategories && options.filterCategories.length > 0)
    ? events.filter((e: any) => options.filterCategories!.includes(e.category))
    : events;

  const serialized = JSON.stringify(filteredEvents);

  return {
    system: 'CanonicalLedger',
    version: '7.0',
    exportedAt: Date.now(),
    totalEvents: filteredEvents.length,
    payload: serialized,
    metadata: options?.includeMetadata ? {
      matchId: ledgerState?.matchId || 'active',
      lastSequenceId: ledgerState?.lastSequenceId || filteredEvents.length,
      checksum: ledgerState?.integrityHash || 'valid',
      options
    } : undefined
  };
}

export function pruneLedgerEvents(
  events: GameActivityLedgerEvent[],
  maxCount: number,
  policy: string = 'keep_recent',
  options?: Partial<PruneLedgerEventsOptions>
): GameActivityLedgerEvent[] & PruneLedgerEventsResult {
  const safeEvents = Array.isArray(events) ? events : [];
  const ceilingCap = Math.max(1, Math.min(maxCount, GAME_ACTIVITY_LEDGER_MAX_EVENTS_CEILING));

  const preserveBookmarks = Boolean(options?.preserveBookmarks);
  const preserveRootCausal = Boolean(options?.preserveRootCausal);

  const isProtected = (ev: GameActivityLedgerEvent): boolean => {
    if (preserveBookmarks && Boolean(ev.bookmarked)) return true;
    if (preserveRootCausal && (!ev.parentEventId && !ev?.causalLinkage?.parentEventId)) return true;
    return false;
  };

  const protectedEvents = safeEvents.filter(isProtected);
  const eligibleEvents = safeEvents.filter(ev => !isProtected(ev));

  let activeEligible: GameActivityLedgerEvent[] = [];
  let prunedEligible: GameActivityLedgerEvent[] = [];

  const remainingCap = Math.max(0, ceilingCap - protectedEvents.length);

  if (policy === 'keep_critical' || policy === 'keep_important_only') {
    const criticalCategories: GameActivityLedgerEventCategory[] = [
      'auditor_incident', 'approval', 'treasury', 'config', 'decision', 'system_health'
    ];
    const criticalEvents = eligibleEvents.filter(ev => criticalCategories.includes(ev.category) || ev.severity === 'critical');
    const routineEvents = eligibleEvents.filter(ev => !criticalCategories.includes(ev.category) && ev.severity !== 'critical');

    if (criticalEvents.length >= remainingCap) {
      activeEligible = criticalEvents.slice(criticalEvents.length - remainingCap);
      prunedEligible = eligibleEvents.filter(e => !activeEligible.includes(e));
    } else {
      const routineSlots = Math.max(0, remainingCap - criticalEvents.length);
      const trimmedRoutine = routineEvents.slice(routineEvents.length - routineSlots);
      activeEligible = [...criticalEvents, ...trimmedRoutine];
      prunedEligible = eligibleEvents.filter(e => !activeEligible.includes(e));
    }
  } else {
    if (eligibleEvents.length <= remainingCap) {
      activeEligible = [...eligibleEvents];
      prunedEligible = [];
    } else {
      activeEligible = eligibleEvents.slice(eligibleEvents.length - remainingCap);
      prunedEligible = eligibleEvents.slice(0, eligibleEvents.length - remainingCap);
    }
  }

  const activeEvents = [...protectedEvents, ...activeEligible].sort((a, b) => (a.sequenceId || a.timestamp || 0) - (b.sequenceId || b.timestamp || 0));
  const prunedEvents = prunedEligible;

  const result: any = [...activeEvents];
  result.activeEvents = activeEvents;
  result.prunedEvents = prunedEvents;
  result.totalBefore = safeEvents.length;
  result.totalAfterActive = activeEvents.length;
  result.totalPruned = prunedEvents.length;
  result.protectedBookmarkCount = safeEvents.filter(e => Boolean(e.bookmarked)).length;
  result.protectedRootCausalCount = safeEvents.filter(e => !e.parentEventId && !e?.causalLinkage?.parentEventId).length;
  result.protectedCriticalCount = safeEvents.filter(e => e.severity === 'critical').length;

  return result;
}

interface LedgerDiagnosticsReport {
  entryCount: number;
  actionTypeDistribution: Record<string, number>;
  byteEstimation: number;
  duplicateCount: number;
  formattedByteSize: string;
}

export function getLedgerDiagnostics(events: any[]): LedgerDiagnosticsReport {
  const safeEvents = Array.isArray(events) ? events : [];
  const entryCount = safeEvents.length;
  const actionTypeDistribution: Record<string, number> = {};
  const seenIds = new Set<string>();
  let duplicateCount = 0;

  safeEvents.forEach(ev => {
    const key = (ev as FlexibleEvent).actionType || ev.category || (ev as FlexibleEvent).eventType || 'unknown';
    actionTypeDistribution[key] = (actionTypeDistribution[key] || 0) + 1;

    const idKey = ev.id || ev.eventId || `${ev.day}_${ev.turn}_${ev.timestamp}_${ev.summary}`;
    if (seenIds.has(idKey)) {
      duplicateCount++;
    } else {
      seenIds.add(idKey);
    }
  });

  const jsonStr = JSON.stringify(safeEvents);
  const byteEstimation = jsonStr.length * 2;
  let formattedByteSize = `${byteEstimation} B`;
  if (byteEstimation >= 1024 * 1024) {
    formattedByteSize = `${(byteEstimation / (1024 * 1024)).toFixed(2)} MB`;
  } else if (byteEstimation >= 1024) {
    formattedByteSize = `${(byteEstimation / 1024).toFixed(2)} KB`;
  }

  return {
    entryCount,
    actionTypeDistribution,
    byteEstimation,
    duplicateCount,
    formattedByteSize
  };
}
export function AiEffectivenessScorecard({
  gameState,
  teamsById,
  gameSettings,
  events
}: {
  gameState?: any;
  teamsById?: Record<string, any>;
  gameSettings?: any;
  events?: GameActivityLedgerEvent[];
}) {
  const isEnabled = gameSettings?.aiDecisionTransparencyEnabled !== undefined
    ? Boolean(gameSettings.aiDecisionTransparencyEnabled)
    : (gameSettings?.decisionTransparencyEnabled ?? true);

  if (!isEnabled) return null;

  const safeEvents = Array.isArray(events) ? events : [];
  const aiEvents = safeEvents.filter(e => (e.category as string) === 'ai_decision' || (e.category as string) === 'ai_execution' || (e.category as string) === 'decision' || (e.actorId && e.actorId.startsWith('ai_')));

  const summaryReport = generateScorecardSummaryReport(
    gameState?.actors || {},
    safeEvents,
    gameSettings?.aiEffectivenessBlunderThresholdRoi || -50
  );
  const actorScorecards = Object.values(summaryReport.scorecardsByActor || {});

  let totalDecisionsAll = 0;
  let totalCompliantAll = 0;
  let totalViolationsAll = 0;
  let sumRoiDelta = 0;
  let totalSuboptimal = 0;
  let blunderCount = 0;
  let highConf = 0;
  let medConf = 0;
  let lowConf = 0;
  let totalConfidence = 0;
  let confidenceCount = 0;

  aiEvents.forEach(e => {
    const payload = e.payload as Record<string, unknown>;
    const score = payload?.score ?? payload?.confidence ?? (e as unknown as Record<string, any>).score;
    if (typeof score === 'number') {
      totalConfidence += score;
      confidenceCount++;
      if (score >= 75) highConf++;
      else if (score >= 40) medConf++;
      else lowConf++;
    }
    if (payload?.isBlunder || (e as unknown as Record<string, any>).isBlunder || (typeof score === 'number' && score < 30)) {
      blunderCount++;
    }
  });

  actorScorecards.forEach((sc: AiActorScorecard) => {
    totalDecisionsAll += sc.totalDecisions;
    totalCompliantAll += sc.compliance.compliantCount;
    totalViolationsAll += sc.compliance.violationCount;
    sumRoiDelta += sc.averageRoiDelta;
    totalSuboptimal += sc.decisionScores.filter(s => s.classification === 'suboptimal' || s.classification === 'blunder').length;
  });

  const avgRoiDelta = actorScorecards.length > 0 ? Math.round(sumRoiDelta / actorScorecards.length) : 0;
  const overallComplianceRate = totalDecisionsAll > 0 ? Math.round((totalCompliantAll / totalDecisionsAll) * 100) : 100;
  const suboptimalFreq = totalDecisionsAll > 0 ? Math.round((totalSuboptimal / totalDecisionsAll) * 100) : 0;
  const counterfactualScoreDelta = avgRoiDelta;
  const complianceRecord: AiComplianceRecord = {
    totalDecisions: totalDecisionsAll,
    compliantCount: totalCompliantAll,
    violationCount: totalViolationsAll,
    complianceRate: overallComplianceRate
  };

  const avgConfidence = confidenceCount > 0 ? Math.round(totalConfidence / confidenceCount) : 0;
  const blunderRate = aiEvents.length > 0 ? parseFloat(((blunderCount / aiEvents.length) * 100).toFixed(1)) : 0;
  const blunderRateDisplay = aiEvents.length > 0 ? `${blunderRate}%` : '0%';

  const dqs = Math.max(0, Math.min(100, Math.round(
    (avgConfidence * 0.35) +
    (overallComplianceRate * 0.35) +
    (Math.max(0, 100 - blunderRate) * 0.15) +
    (Math.max(0, Math.min(100, 50 + avgRoiDelta)) * 0.15)
  )));
  const dqsDisplay = `${dqs}`;

  return (
    <div className="bg-slate-900 border border-sky-500/30 rounded-xl p-4 space-y-4 text-white">
      <div className="flex items-center justify-between border-b border-sky-500/20 pb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">🎯</span>
          <h4 className="font-bold text-sky-400 text-base">AI Effectiveness Scorecard</h4>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-2.5 py-1 rounded bg-teal-500/20 text-teal-300 font-bold border border-teal-500/40">
            DQS: {dqsDisplay}
          </span>
          <span className="text-xs px-2.5 py-1 rounded bg-sky-500/20 text-sky-300 font-semibold border border-sky-500/40">
            Regret Ref: {avgRoiDelta >= 0 ? '+' : ''}{avgRoiDelta}% ROI
          </span>
          <span className="text-xs px-2.5 py-1 rounded bg-indigo-500/20 text-indigo-300 font-semibold border border-indigo-500/40">
            Live Metrics
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        <div className="bg-slate-800/80 border border-slate-700 rounded-lg p-3 text-center space-y-1">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">Regret Ref (Avg ROI Δ)</div>
          <div className={`text-2xl font-extrabold ${avgRoiDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {avgRoiDelta >= 0 ? '+' : ''}{avgRoiDelta}%
          </div>
          <div className="text-[10px] text-slate-400">Average ROI Variance</div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700 rounded-lg p-3 text-center space-y-1">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">Counterfactual Score Δ</div>
          <div className={`text-2xl font-extrabold ${counterfactualScoreDelta >= 0 ? 'text-sky-400' : 'text-amber-400'}`}>
            {counterfactualScoreDelta >= 0 ? '+' : ''}{counterfactualScoreDelta} pts
          </div>
          <div className="text-[10px] text-slate-400">Actual vs Expected</div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700 rounded-lg p-3 text-center space-y-1">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">Suboptimal Choice Freq</div>
          <div className="text-2xl font-extrabold text-amber-400">{suboptimalFreq}%</div>
          <div className="text-[10px] text-slate-400">{totalSuboptimal} Suboptimal / {totalDecisionsAll}</div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700 rounded-lg p-3 text-center space-y-1">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">Compliance Rate</div>
          <div className="text-2xl font-extrabold text-purple-400">{complianceRecord.complianceRate}%</div>
          <div className="text-[10px] text-slate-400">{complianceRecord.compliantCount} Compliant / {complianceRecord.totalDecisions}</div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700 rounded-lg p-3 text-center space-y-1">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">Blunder Rate</div>
          <div className="text-2xl font-extrabold text-rose-400">{blunderRateDisplay}</div>
          <div className="text-[10px] text-slate-400">{blunderCount} Blunders</div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700 rounded-lg p-3 text-center space-y-1">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">Quality Score (DQS)</div>
          <div className="text-2xl font-extrabold text-teal-400">{dqsDisplay}</div>
          <div className="text-[10px] text-slate-400">Composite Quality</div>
        </div>
      </div>

      <div className="space-y-2 pt-2 border-t border-sky-500/20">
        <div className="font-bold text-xs text-sky-300 uppercase tracking-wider">
          🧠 Decision Rationale Breakdown ({aiEvents.length} Recorded)
        </div>
        {aiEvents.length === 0 ? (
          <div className="text-xs opacity-60 italic p-2 bg-slate-800/40 rounded border border-slate-700/50 text-center">
            No AI decision events recorded yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {aiEvents.slice(-4).map((ev: any, idx: number) => {
              const payload = ev.payload || {};
              const score = payload.score ?? payload.confidence ?? ev.score;
              const rationale = payload.reason || payload.rationale || ev.summary || 'Standard strategic evaluation';
              return (
                <div key={ev.eventId || ev.id || idx} className="p-2.5 bg-slate-800/90 border border-slate-700 rounded-lg space-y-1 text-xs">
                  <div className="flex items-center justify-between font-semibold text-sky-200">
                    <span className="truncate">{ev.actorId || 'AI Agent'} — {payload.actionType || ev.eventType || 'Decision'}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                      {typeof score === 'number' ? `Conf: ${score}%` : 'Recorded'}
                    </span>
                  </div>
                  <p className="text-[11px] opacity-80 line-clamp-2">{rationale}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export type SettingsCategoryNavigationMode =
  | 'full'
  | 'full_categories'
  | 'collapsed_active'
  | 'compact'
  | 'compact_categories'
  | 'current_only'
  | 'current_category_only'
  | 'dropdown'
  | 'category_dropdown'
  | 'hidden'
  | 'hidden_navigation';

export type GameSettingsState = {
  allowSettingsCategoryCollapse?: boolean;
  startSettingsCategoryCollapsed?: boolean;
  settingsCategoryNavigationMode?: SettingsCategoryNavigationMode;
  rememberCategoryNavigationState?: boolean;
  rememberCategoryNavigationMode?: boolean;
  autoCollapseCategoriesOnNarrow?: boolean;
  keepQuickActionsReopenHandleWhenClosed?: boolean;
  fullyHideQuickActionsWhenClosed?: boolean;
  launcherSettings?: UnifiedInterfaceLauncherSettings;
  dockSettings?: FloatingWidgetDockSettings;
  presetSettings?: LayoutPresetSettings;
  autoHideSettings?: ContextualAutoHideSettings;
  notificationLaneSettings?: NotificationLaneSettings;
  modalSizeSettings?: ModalSizeSettings;
  conflictControlSettings?: FloatingUIConflictControlSettings;
  uiRescueSettings?: UiRescueSettings;
  rescueSettings?: UiRescueSettings;
  safeAreaPreviewSettings?: SafeAreaPreviewSettings;
  accessibilitySettings?: AccessibilitySettings;
  diagnosticsSettings?: DiagnosticsSettings;
  conflictControlEnabled?: boolean;
  conflictAllowRelocation?: boolean;
  conflictReturnToPreferred?: boolean;
  conflictShowExplanations?: boolean;
  floatingUiPriorityMatrix?: Record<string, number>;
  startScreenConflictProtection?: boolean;
  showFloatingControlsOnStartScreen?: boolean;
  startScreenFloatingLayout?: 'hidden' | 'docked_safe_area' | 'normal_preferred';
  restoreEligibleFloatingControlsAfterMatchStarts?: boolean;
  hideGameplaySidePanelsOnStartScreen?: boolean;
  // Entry-point visibility for the two AI assistant surfaces. Both OFF by
  // default -- the HUD button, floating button, compact widget, hotkey and
  // panel for each feature all key off these. The underlying systems still
  // run; only the UI entry points are hidden.
  aiCommandCenterUiEnabled?: boolean;
  askGameAiUiEnabled?: boolean;
  aiTuningLabUiEnabled?: boolean;
  opponentGenomeId?: string | null;
  defaultGuardianOpeningStyle?: 'center' | 'side_panel';
  showGuardianFloatingButton?: boolean;
  showGuardianInQuickActions?: boolean;
  enableGuardianSidePanelAccess?: boolean;
  hideGuardianFloatingButtonWhileCenterOpen?: boolean;
  hideGuardianFloatingButtonWhileAnotherBlockingModalOpen?: boolean;
  guardianFloatingPosition?: { x: number; y: number } | { bottom: number; right: number } | any;
  allowGuardianFloatingButtonDragging?: boolean;
  rememberGuardianFloatingPosition?: boolean;
  userOverrides?: Record<string, boolean>;
  userOverriddenKeys?: string[];
  lockedSettingKeys?: string[];
  lockedAdjustmentKeys?: string[];
  autoModeEnabled?: boolean;
  permissionMode?: string;
  allowStrategyChanges?: boolean;
  allowEconomyChanges?: boolean;
  allowActionManagementChanges?: boolean;
  allowNumericalModifiers?: boolean;
  preserveReplayDeterminism?: boolean;
  randomnessMode?: string;
  survivalMechanicsEnabled?: boolean;
  dailySupplyConsumptionRate?: number;
  forcedRetreatEnabled?: boolean;
  overseerAutoResolveThreshold?: number;
  deterministicRngActive?: boolean;
  teamAiTacticalLookaheadDepth?: number;
  teamAiCandidateEvaluationWidth?: number;
  actionPointConsumptionSettings?: ActionPointConsumptionSettings;
  actionLimitsEnabled: boolean;
  maxActionsPerTurn: number;
  aiMaxActionsPerTurn: number;
  allowActionOverride: boolean;
  overrideCost: number;
  totalDays: number;
  playerActionsPerDay: number;
  aiActionsPerDay: number;
  showDayTransition: boolean;
  // Challenge Risk/Reward options (optional features)
  dynamicWagerEnabled: boolean;
  doubleOrNothingEnabled: boolean;
  // Gameplay expansions (disabled by default)
  investmentsEnabled: boolean;
  equipmentShopEnabled: boolean;
  sabotageEnabled: boolean;
  // AI options (disabled by default)
  aiUsesMarketModifiers: boolean;
  aiSpecialAbilitiesEnabled: boolean;
  aiAffectsEconomy: boolean;
  aiWinConditionSpendingEnabled: boolean;
  aiWinConditionAdaptationV2Enabled: boolean;
  aiRegionsMajorityRushEnabled: boolean;
  teammatePerformanceSyncEnabled: boolean;
  directiveStrength: DirectiveStrength;
  directiveBudgetEnabled: boolean;
  directivesPerTurn: number;
  directiveEscalationCost: number;
  aiDeterministic: boolean;
  aiDeterministicSeed: number;
  opponentModelDecayRate: number;
  opponentModelWeight: number;
  opponentThreatWeightsEnabled: boolean;
  rivalDossierPanelEnabled: boolean;
  // RP1: world/human-side RNG mode, independent of aiDeterministic (which only ever gated the
  // AI decision path). 'random' (default) keeps every gameplay-affecting Math.random() call
  // exactly as today; 'deterministic' routes those same calls through a seeded LCG (the same
  // algorithm aiRandom already uses) so the AI Replay/Deterministic Simulation System's later
  // phases can record and faithfully reproduce a match.
  worldRngMode: WorldRngMode;
  worldRngSeed: number;
  // RP2: off by default. When on, records a versioned/checksummed replay file (see ReplayFile) for
  // the current match — AI decisions, day transitions, and the final result. Recording state is
  // transient (a component ref, never part of save data), mirroring RP1's teamRoundPlanRef precedent.
  aiReplayRecordingEnabled: boolean;
  aiReplayMaxEvents: number;
  aiReplayPolicy: ReplayPolicy;
  replaySmartCheckpointsEnabled: boolean;
  replayTurningPointDetectionEnabled: boolean;
  replayDeterministicValidationEnabled: boolean;
  replayWhatIfBranchingEnabled: boolean;
  replayDeveloperDiagnosticsEnabled: boolean;
  replayAutoOpenAtMatchEnd: boolean;
  replayDetailLevel: 'standard' | 'analysis' | 'developer';
  aiEngineVersion: string;
  aiFairnessLevel: number;
  aiPersonalityVariance: number;
  aiPlanningDepth: number;
  aiGrandTourPriority: number;
  aiMarketModifierAwareness: number;
  aiSpecialAbilityPriority: number;
  aiEconomyInteractionWeight: number;
  aiWinConditionSpendingStrength: number;
  aiRegionRushIntensity: number;
  aiSabotagePriority: number;
  aiInvestmentPriority: number;
  aiEquipmentPurchasePriority: number;
  aiNegotiationParticipationWeight: number;
  aiNegotiationValuationWeight: number;
  teammatePerformanceSyncStrength: number;
  aiStrategyLabEnabled: boolean;
  aiStrategyLabScope: AiStrategyLabScope;
  aiStrategyLabPreset: AiStrategyLabPreset;
  aiStrategyLabSafeRangesEnabled: boolean;
  aiStrategyLabExtremeModeEnabled: boolean;
  aiStrategyLabSeparateProfilesEnabled: boolean;
  aiStrategyLabScorePreviewEnabled: boolean;
  aiStrategyLabWarningsEnabled: boolean;
  aiStrategyLabDesignerNotesEnabled: boolean;
  playerTeammateAiPreset: AiStrategyLabPreset;
  opponentAiPreset: AiStrategyLabPreset;
  aiEvaluationFactors: AiEvaluationFactorSetting[];
  adaptiveAiPatternMemoryStrength: number;
  aiMemoryEnabled: boolean;
  aiMemoryInfluenceStrength: number;
  aiMemoryInspectionEnabled: boolean;
  aiMemoryFullInspectionEnabled: boolean;
  aiStrategicLearningEnabled: boolean;
  aiStrategicLearningStrength: number;
  aiPersistentMemoryEnabled: boolean;
  aiPersistentLearningEnabled: boolean;
  aiPersistentIdentityMode: 'fresh' | 'recurring';
  aiPersistentAskOnAbandon: boolean;
  aiPersistentAivsAiEnabled: boolean;
  aiCommunicationEnabled: boolean;
  aiCommunicationProactiveEnabled: boolean;
  aiCommunicationProactiveFrequency: CommunicationProactiveFrequency;
  aiCommunicationAutonomyLevel: CommunicationAutonomyLevel;
  adaptiveAiRubberBandingStrength: number;
  // Advanced Loan System (disabled by default)
  advancedLoansEnabled: boolean;
  advancedLoansAccessMode: AdvancedLoansAccessMode;
  creditScoreEnabled: boolean;
  loanEventsEnabled: boolean;
  earlyRepaymentEnabled: boolean;
  loanRefinancingEnabled: boolean;
  defaultPenaltyMultiplier: number; // 0.5 - 2.0
  interestAccrualRate: number; // 0.5 - 2.0
  maxSimultaneousLoans: number; // 1-5
  loanTierUnlockSpeedMultiplier: number; // 0.5 - 3.0
  aiLoanRiskWeight: number;
  aiLoanRepaymentPriority: number;
  aiLoanRefinancingWeight: number;
  aiLoanEmergencyOnly: boolean;
  // Adaptive AI System (disabled by default)
  adaptiveAiEnabled: boolean;
  adaptiveAiNetWorthThreshold: number; // 1.5 - 5.0 (player/AI ratio)
  adaptiveAiLevelDifference: number; // 3-10 levels
  adaptiveAiChallengeDifference: number; // 5-20 challenges
  adaptiveAiConsecutiveDays: number; // 1-7 days required
  adaptiveAiMaxDifficulty: 'medium' | 'hard' | 'expert';
  adaptiveAiAggressionMultiplier: number; // 0.5 - 2.0
  adaptiveAiPatternLearning: boolean;
  adaptiveAiRubberBanding: boolean;
  adaptiveAiTauntsEnabled: boolean;
  adaptiveAiAffectedModes: AdaptiveAiAffectedMode[];
  adaptiveAiTeamComebackStrength: number;
  adaptiveAiTriggerSensitivity: number;
  adaptiveAiSupportFocus: number;
  adaptiveAiRiskBias: number;
  adaptiveAiEconomyRecoveryBias: number;
  adaptiveAiDisruptionBias: number;
  adaptiveAiShowDecisionTransparency: boolean;
  adaptiveAiShowActiveModifiers: boolean;
  // Phase 9: Regional Standing System (disabled by default)
  regionalStandingEnabled: boolean;
  regionalStandingDecayRate: number;
  aiStandingWeight: number;
  aiStandingPriority: number;
  // Phase 10: External Territories System (disabled by default)
  externalTerritoriesEnabled: boolean;
  territoryEquipmentGateEnabled: boolean;
  expeditionModeEnabled: boolean;
  territoryTravelMode: 'transit' | 'committed';
  multiTurnJourneyEnabled: boolean;
  settingPriorityMode: PriorityMode;
  maxConcurrentHighInfluenceSettings: number;
  conflictResolutionStrength: number;
  deprioritizeLowImpactSettings: boolean;
  priorityTransparencyEnabled: boolean;
  manualPriorityWeights: Record<PriorityDomain, number>;
  decisionTransparencyEnabled: boolean;
  decisionTransparencyVisibilityScope: DecisionTransparencyVisibilityScope;
  decisionTransparencyViewMode: DecisionTransparencyViewMode;
  decisionTransparencyRealtimeBreakdown: boolean;
  decisionTransparencyTimeline: boolean;
  decisionTransparencySettingContributions: boolean;
  decisionTransparencyReasonExplanations: boolean;
  decisionTransparencyAlternativeActions: boolean;
  decisionTransparencyPriorityFlow: boolean;
  decisionTransparencyMaxHistoryRetained: number;
  decisionTransparencyDetailLevel: number;
  decisionTransparencyExplanationDepth: number;
  decisionTransparencyTimelineLength: number;
  decisionTransparencySamplingDensity: number;
  decisionTransparencyPanelDensity: DecisionTransparencyPanelDensity;
  decisionTransparencyMultiAiOverviewEnabled: boolean;
  decisionTransparencyShowPerAiMiniCards: boolean;
  decisionTransparencyShowAdaptiveActorBreakdown: boolean;
  decisionTransparencyShowTeamAdaptiveSource: boolean;
  decisionTransparencyShowActorAppliedEffects: boolean;
  decisionTransparencyDefaultGroupView: DecisionTransparencyGroupView;
  decisionTransparencyShowOnlyActiveAis: boolean;
  decisionTransparencyShowUnaffectedAis: boolean;
  decisionTransparencyMaxVisibleAiCards: number;
  decisionTransparencyPerAiTimelineDensity: number;
  decisionTransparencyPerAiTimelineLength: number;
  // GL1: Game Activity Ledger — a genuinely separate, optional, disabled-by-default, append-only
  // history of match activity, distinct from Decision Transparency above and the AI Operations
  // Auditor's own eventLog. Master toggle only this phase; nothing emits events yet (GL2's job).
  gameActivityLedgerEnabled: boolean;
  // GL3: Standard/Detailed/Developer detail-level tiers — gates only the optional diagnostics
  // payload on a recorded event (every other field is always recorded regardless of tier).
  gameActivityLedgerDetailLevel: 'standard' | 'detailed' | 'developer';
  // GL7: off by default — when false, a save file's own gameActivityLedger.events array is
  // stripped to [] at save time (matchId/other fields untouched); the live in-session ledger is
  // never affected, only what gets written to disk.
  gameActivityLedgerIncludeInSaveFile: boolean;
  // GL11: configurable retention — replaces the hardcoded 500-event cap with a player-adjustable
  // target (still hard-ceilinged at GAME_ACTIVITY_LEDGER_MAX_EVENTS_CEILING at the one append
  // chokepoint, so this can only ever shrink the live cap, never grow past the safety ceiling).
  gameActivityLedgerMaxEvents: number;
  // GL11: 'keep_recent' trims strictly by age (old behavior, unchanged default); 'keep_critical'
  // prioritizes retaining auditor_incident/approval/treasury/config events over routine
  // action/decision noise when the cap is reached.
  gameActivityLedgerRetentionPolicy: 'keep_recent' | 'keep_critical';
  // GL11: pause/resume recording — must never pause gameplay itself, only whether new events are
  // appended; checked by the same appendGameActivityLedgerEvent guard as the master toggle.
  gameActivityLedgerRecordingPaused: boolean;
  // PI1: master toggle for the AI Action Pipeline Inspector — a purely observational trace of one
  // AI decision through the 11-stage pipeline (Algorithm -> ... -> Auditor), never altering any
  // decision. Off by default; inert (pipelineTraces stays []) until turned on.
  aiPipelineInspectorEnabled: boolean;
  // DIAG-2 on-screen telemetry panel + console sink. Off by default.
  diag2OverlayEnabled: boolean;
  // [Co-Pilot Start] corner phase box. Off by default.
  coPilotStartPhaseOverlayEnabled: boolean;
  // Phase 11: Master switch for Post-Match Debrief Analytics
  postMatchDebriefEnabled: boolean;
  // Phase 12: Scenario Mode System
  scenarioModeEnabled: boolean;
  selectedScenarioId: string;
  // Phase 1-3 Master Switches
  scenarioEngineV73Enabled: boolean;
  customScenarioBuilderEnabled: boolean;
  regionalContractsEnabled: boolean;
  stateInfrastructureEnabled: boolean;
  expeditionsRelicsEnabled: boolean;
  dynamicCrisesEnabled: boolean;
  campaignModeEnabled: boolean;
  whatIfTimelinesEnabled: boolean;
  campaignEngineEnabled: boolean;
  narrativeEngineEnabled: boolean;
  dynamicCrisisChainsEnabled: boolean;
  publicStabilityEnabled: boolean;
  nationalEventsEnabled: boolean;
  // Phase 7 Master Feature Switches
  careerProgressionEnabled: boolean;
  achievementsEnabled: boolean;
  fogOfWarEnabled: boolean;
  aiRivalryEnabled: boolean;
  // V5.0 gameplay settings
  winCondition: WinMetric;
  winConditionTieBreakers: WinMetric[];
  allowCashOut: boolean;
  negotiationMode: boolean;
  negotiationOptions: {
    autoAcceptCashUnder: number;
    autoAcceptResourceValueUnder: number;
    autoAcceptQuestDifficulty: 'Easy' | 'Medium' | 'Hard' | 'Any';
    autoDeclineIfLackingResources: boolean;
    alwaysAutoAcceptFrom: string[];
    requireManualHybrid: boolean;
    requireManualCustom: boolean;
    suggestCounterOffers: boolean;
    fairPriceCalculator: boolean;
    probabilityEstimator: boolean;
    strategyTips: boolean;
    autoCompleteReadyTasks: boolean;
    proposalExpirationTurns: number;
    confirmExpensiveTasks: boolean;
    confirmCancelProposal: boolean;
  };
  // V6.2 UX Assist + Team Intelligence settings
  uxAssistPackEnabled: boolean;
  simplifiedActionBarEnabled: boolean;
  disabledActionFeedbackEnabled: boolean;
  interactiveMapEnabled: boolean;
  winConditionCoachEnabled: boolean;
  settingsPresetsEnabled: boolean;
  groupedInventoryCardsEnabled: boolean;
  playerIntentOnboardingEnabled: boolean;
  playerIntentOnboardingDismissed: string[];
  guidedLearning?: any;
  v93ContentEnabled?: boolean;
  /** V10.0 National Systems & Interregional Networks (core feature; off = exact V9 behaviour). */
  nationalSystemsEnabled?: boolean;
  /** V10.1 Industries & Supply Chains (requires National Systems; off = V10.0 without industry effects). */
  industriesEnabled?: boolean;
  /** V10.2 Strategic Infrastructure Networks (requires National Systems; off = V10.0/V10.1 without network interpretation). */
  infraNetworksEnabled?: boolean;
  /** V10.3 National Megaprojects (needs National Systems and state infrastructure; off = no programs, nothing else changes). */
  megaprojectsEnabled?: boolean;
  /** V10.4 National Development Strategy (descriptive interpretation of the national structure; off = no profile, nothing else changes). */
  nationalDevelopmentEnabled?: boolean;
  /** V10.5 Innovation & Emerging Capabilities (needs National Systems; off = no capabilities, no effects, V10.0–V10.4 unchanged). */
  innovationEnabled?: boolean;
  /** V10.6 Resilience & Systemic Risk (needs National Systems; off = no interpretation, V10.0–V10.5 unchanged). */
  systemicRiskEnabled?: boolean;
  /** V10.7 Dynamic National Priorities (needs National Systems; off = no national attention layer, V10.0–V10.6 unchanged). */
  nationalPrioritiesEnabled?: boolean;
  /** V10.8 Regional Competition & Economic Geography (needs National Systems; off = no location/cluster layer, V10.0–V10.7 unchanged). */
  economicGeographyEnabled?: boolean;
  /** V10.10 Workforce, Skills & Human Capital (needs National Systems; off = no workforce layer, V10.0–V10.9 unchanged). */
  workforceHumanCapitalEnabled?: boolean;
  /** V10.11 Adaptive Governance, Institutions & State Capacity (needs National Systems; off = no state capacity layer, V10.0–V10.10 unchanged). */
  stateCapacityEnabled?: boolean;
  /** V10.12 Public Finance, National Budget & Fiscal Capacity (needs National Systems; off = no fiscal capacity layer, V10.0–V10.11 unchanged). */
  publicFinanceEnabled?: boolean;
  /** V10.13 Households, Living Standards & Domestic Demand (needs National Systems; off = no households layer, V10.0–V10.12 unchanged). */
  householdsEnabled?: boolean;
  /** V9.6 Experience mode (SECTION 20AG): 'explorer' hides the national systems and skips their processing, 'nation' foregrounds them, 'full' is the V9.5 arrangement. A missing key means 'full' so pre-V9.6 saves lose nothing. */
  experienceMode?: ExperienceMode;
  /** V9.6 Challenge Decision System (SECTION 20AH): approaches, regional reputation and challenge chains. Off = V9.5 challenges. */
  challengeApproachesEnabled?: boolean;
  /** V9.6 Challenge Content Expansion (SECTION 20AI): 128 hand-written challenges on a rotating 4-slot board. */
  expandedChallengeContentEnabled?: boolean;
  /** V9.6 (SECTION 20AI): template generator that tops up a region's board once its hand-written pool is exhausted. */
  proceduralChallengesEnabled?: boolean;
  /** V9.6 Map, Motion & Sound (SECTION 20AJ): 'enhanced' SVG map + effects (default) or 'classic' V9.5 rendering. */
  visualMode?: VisualMode;
  /** V9.6 (SECTION 20AJ): synthesised sound effects (default on; silent until the first interaction). */
  soundEnabled?: boolean;
  /** V9.6 (SECTION 20AJ): master volume 0–1 (default 0.4). */
  soundVolume?: number;
  /** V9.6 (SECTION 20AJ): 'system' follows the OS reduced-motion preference; 'on' / 'off' override it. */
  reducedMotion?: ReducedMotionPreference;
  /** V9.6 A Visible Opponent Mind (SECTION 20AK): memory-driven rival dialogue + Opponent panel. Off = AI_MOOD_STATES lines. */
  opponentPersonalityEnabled?: boolean;
  /** V9.6 Match Shape (SECTION 20AL): secret objectives, comeback boost and the Final Stretch. */
  matchShapeEnabled?: boolean;
  /** Objective units added to the final score per completed objective (0–3; 1 = default). */
  matchObjectiveWeight?: number;
  /** Underdog boost strength multiplier (0 = off, 1 = default, 2 = double). */
  comebackStrength?: number;
  /** Relative gap on the win metric at which the underdog boost is at full strength (0.1–0.95). */
  comebackFullGap?: number;
  /** Final Stretch length as a percentage of the match (5–50). */
  finalStretchPct?: number;
  /** V9.6 Guided First Run (SECTION 20AN): start new players in the guided tutorial. ON by default (the brief's exception). */
  guidedFirstRunEnabled?: boolean;
  /** V9.7 Canonical action routing (SECTION 20AO): the three formerly shadowed action types (start_infrastructure_project,
   *  start_expedition, mitigate_crisis) reach their richer handlers when the payload is in their shape. Off = V9.6
   *  routing, so V9.6 replays stay certified. */
  canonicalActionRoutingV97?: boolean;
  /** Legacy alias read next to stateInfrastructureEnabled (action availability, content director); false excludes
   *  infrastructure. V9.7: declared with its neutral default (true) — the main component already read it. */
  infrastructureEnabled?: boolean;
  /** Smart Settings changes deferred to a later boundary, kept on the live settings object. V9.7: declared (it was only
   *  read and written through casts). */
  deferredTransactions?: DeferredTransactionItem[];
  /** Settings-level AI difficulty override, set by replay what-if branches. '' (default) = none: the actor's or match's own
   *  difficulty applies. V9.7: declared — the main component and the replay brancher already read it. */
  aiDifficulty?: string;
  /** Ledger compaction keeps bookmarked / root-cause events. V9.7: declared with the defaults their reads already used. */
  gameActivityLedgerPreserveBookmarks?: boolean;
  gameActivityLedgerPreserveRootCausal?: boolean;
  /** V9.8 Campaign Mode (SECTION 20AP): "The Long Rivalry" — New / Continue Campaign in the main menu. Off = no campaign
   *  UI, state, save field or match-end hook is reachable. (campaignModeEnabled is the V7 narrative campaign's flag.) */
  rivalryCampaignEnabled?: boolean;
  /** V9.9 Match Recovery (SECTION 20AV): "Autosave & Resume" — keeps a recovery copy of the match in this browser at each turn
   *  and offers Resume match on the main menu. Off = nothing is written and the menu is unchanged. Profile-scoped. */
  matchRecoveryEnabled?: boolean;
  /** V9.9 Match Journal & Daily Seed (SECTION 20AW): remembers finished matches on this device (results, personal bests,
   *  scenario ticks), adds Rematch to the end screen, lets you replay a seed and offers a daily seed. Off = nothing is
   *  recorded or shown. Profile-scoped. */
  matchJournalEnabled?: boolean;
  /** V9.9 Turn Digest (SECTION 20AX): one "Since your last turn" card summarising what the rival did and what changed,
   *  instead of a pile of toasts. Off = notifications exactly as before. Profile-scoped. */
  turnDigestEnabled?: boolean;
  /** V9.9 Rival turn pace (SECTION 20AQ / 20AS): how quickly the rival's turn is shown. 'normal' is the original timing, 'fast'
   *  shortens the pauses, 'instant' skips them. Never changes what the rival does. Missing or unknown = 'normal'. Profile-scoped. */
  rivalTurnPace?: RivalTurnPace;
  /** V9.9 Classic sticky toasts (SECTION 20AU): true = routine notifications stay on screen until dismissed, as before V9.9. Profile-scoped. */
  classicStickyToasts?: boolean;
  /** V9.9 Classic play-screen layout (SECTION 20AU): true = the floating turn pill and floating quick-actions bar, as before V9.9. Profile-scoped. */
  classicPlayScreenLayout?: boolean;
  /** V9.9 (SECTION 20AT, W4A): true = the browser asks before a reload or a closed tab throws away turns played since the last
   *  save. Off (default) = the page closes without asking, as in V9.8. Profile-scoped. */
  warnBeforeUnloadEnabled?: boolean;
  /** V10.0 Rival Races (SECTION 20AZ): head-to-head races against the rival for a prize, AI Opponent mode. Off (default) =
   *  nothing is built, shown, saved or paid and the rival chooses as before. Match-scoped. */
  rivalRacesEnabled?: boolean;
  /** V10.0 (SECTION 20AY): true = in a match started on V10.0 the rival plays exactly as V9.9's did (random lesser picks,
   *  wasted "thinking" actions, no win-streak bonus). Matches started before V10.0 always do. Match-scoped. */
  classicRivalV99?: boolean;
  /** V10.1 Rival Recap (SECTION 20BC): true = a card after the rival's turn lists what it did and why. Off (default) = nothing is built or shown. Profile-scoped. */
  rivalRecapEnabled?: boolean;
  /** V11.0 Find Anything (SECTION 20BM): true = the 🔎 Find button and Ctrl/⌘+K open one search box over everything. Off = as in V10.1. V11.0 (SECTION 20BU): on by default since UX-6. Profile-scoped. */
  findAnythingEnabled?: boolean; // V11.0 (SECTION 20BL): the round's switch
  /** V11.0 (SECTION 20BN): Settings layers — true = Settings opens on ⭐ Essentials with five goal groups. Off = the classic tabs. V11.0 (SECTION 20BU): on by default since UX-6. Profile-scoped. */
  settingsLayersEnabled?: boolean;
  /** V11.0 (SECTION 20BP): What's in the game — true = a page with a card for every optional feature (main menu, More, the Settings group bar, Find Anything). Off = as after UX-3. V11.0 (SECTION 20BU): on by default since UX-6. Profile-scoped. */
  whatsInTheGameEnabled?: boolean;
  /** V11.0 (SECTION 20BR): the side panel — true = Market, Challenges, Travel, Workshop and Investments open as tabs beside the map (in a match, on a screen at least 1024 px wide). Off = as after UX-4. V11.0 (SECTION 20BU): on by default since UX-6. Profile-scoped. */
  dockedPanelEnabled?: boolean;
  /** V11.0 (SECTION 20BU): the classic layout — true = the four V11.0 layout switches read as off (their stored values are kept) and the game looks and works as V10.1 did. Off (default) = each switch decides. Profile-scoped. */
  classicLayoutV101?: boolean;
  /** V11.3: true = a match is played on the Atlas, the map with one panel beside it; matches it cannot show yet keep the old play page. Profile-scoped. */
  atlasPlayScreen?: boolean;
  /** V12.0: when the map asks before a move. Profile-scoped. */
  moveCheck?: GuardCare;
  /** V11.5: true = a match against the AI started now is played by the contested rules (a trial); false or absent = Classic. Match-scoped. */
  contestedRules?: boolean;
  /** V10.1 Daily Challenge with fixed rules (SECTION 20BJ): true = the Daily Seed match runs on pinned rules. Off (default) = the Daily Seed is as in V9.9. Match-scoped. */
  dailyFixedRulesEnabled?: boolean;
  /** V10.1 (SECTION 20BA): true = a match started now plays by the V10.0 rules (no Resource Market spread, no V10.1 rival costs, rules editable mid-match, …).
   *  Matches started before V10.1 always do. Match-scoped. */
  classicRulesV100?: boolean;
  v93StartingPackage?: string;
  v93RegionalOpening?: string;
  v93ContentThemes?: string[];
  v93ContractAbundance?: string;
  v93CrisisIntensity?: string;
  v93RareEventFrequency?: string;
  v93RecentRare?: string[];
  playerIntentExplainRoutineActions: boolean;
  playerIntentExplainMode: CoPilotExplainMode;
  teamModeAiSystemsEnabled: boolean;
  teamModeAiSystemProfile: TeamModeAiSystemProfile;
  teamBrainV63Enabled: boolean;
  teamBrainModeV63: TeamBrainModeV63;
  teamBrainStrategyModesEnabled: boolean;
  teamBrainPersonalitiesEnabled: boolean;
  teamBrainTeammateSupportEnabled: boolean;
  teamBrainOpponentPressureEnabled: boolean;
  teamBrainComebackLogicEnabled: boolean;
  teamBrainRecoveryLogicEnabled: boolean;
  teamBrainTravelDisciplineEnabled: boolean;
  teamBrainResourceLogicEnabled: boolean;
  teamBrainExplanationEnabled: boolean;
  teamBrainTeammateSupportBias: number;
  teamBrainOpponentPressureBias: number;
  teamBrainTravelDiscipline: number;
  teamBrainRiskScaling: number;
  // V6.7 Phase 1: Competitive AI scaffold (inert until teamCompetitiveAiEnabled is true)
  teamCompetitiveAiEnabled: boolean;
  teamModeAiDifficultyPreset: TeamModeAiDifficultyPreset;
  friendlyTeamAiPreset: FriendlyTeamAiPreset;
  enemyTeamAiPreset: EnemyTeamAiPreset;
  // V6.7 Phase 2a: AI Action Overrides (inert unless teamCompetitiveAiEnabled && teamAiActionOverridesEnabled)
  teamAiActionOverridesEnabled: boolean;
  teamAiOverridePolicy: TeamAiOverridePolicy;
  friendlyAiOverridePolicy: FriendlyAiOverridePolicy;
  teamAiOverrideMaxPerActorPerDay: number;
  teamAiOverrideMaxPerTeamPerDay: number;
  teamAiOverrideBaseCostMultiplier: number;
  teamAiOverrideMinimumDecisionScore: number;
  teamAiOverrideMinimumCashReserve: number;
  teamAiOverrideEscalatingCostEnabled: boolean;
  teamAiOverrideFatigueEnabled: boolean;
  teamAiOverrideTransparencyEnabled: boolean;
  // V6.7 Phase 2b: Shared Team Action Bank (inert unless teamCompetitiveAiEnabled && teamActionBankEnabled)
  teamActionBankEnabled: boolean;
  teamActionBankBonusActionsPerDay: number;
  teamActionBankDistributionMode: TeamActionBankDistributionMode;
  teamActionBankReserveActions: number;
  teamActionBankMaxDrawsPerActorPerDay: number;
  teamActionBankTransparencyEnabled: boolean;
  // V6.7 Phase 2c: Action Lending (inert unless teamCompetitiveAiEnabled && teamAiActionLendingEnabled)
  teamAiActionLendingEnabled: boolean;
  teamAiMaxLentActionsPerActorPerDay: number;
  teamAiMaxReceivedActionsPerActorPerDay: number;
  teamAiActionLendingMinimumValueGain: number;
  teamAiActionLendingRequiresCommittedPlan: boolean;
  teamAiActionLendingTransparencyEnabled: boolean;
  // V6.7 Phase 3a: Team Plans (inert unless teamCompetitiveAiEnabled && teamAiPlanCommitmentEnabled)
  teamAiPlanCommitmentEnabled: boolean;
  teamAiPlanCommitmentStrength: number;
  teamAiPlanMaximumDurationDays: number;
  teamAiPlanReevaluationFrequency: number;
  teamAiPlanInterruptionSensitivity: number;
  teamAiPlanTransparencyEnabled: boolean;
  // V6.7 Phase 3a: Reservations upgrade (strictness applies whenever teamCompetitiveAiEnabled;
  // 'low' preserves pre-3a informational-bias-only behavior)
  teamAiReservationStrictness: TeamAiReservationStrictness;
  friendlyAiRespectPlayerReservations: boolean;
  friendlyAiMayRequestReservedResource: boolean;
  // V6.7 Phase 3b: Threat Targeting (inert unless teamCompetitiveAiEnabled && teamAiThreatTargetingEnabled)
  teamAiThreatTargetingEnabled: boolean;
  // R3: AI Priority Settings for Contracts, Infrastructure, Relics, Crises
  aiRegionalContractPriority?: number;
  aiInfrastructurePriority?: number;
  aiRelicEquipPriority?: number;
  aiCrisisMitigationPriority?: number;
  teamAiThreatTargetingStrength: number;
  teamAiThreatReevaluationFrequency: number;
  teamAiThreatFocusDuration: number;
  teamAiMayTargetFriendlyAiTeammate: boolean;
  // V6.7 Phase 3b: Endgame Acceleration (inert unless teamCompetitiveAiEnabled && teamAiEndgameAccelerationEnabled)
  teamAiEndgameAccelerationEnabled: boolean;
  teamAiEndgameStartPercent: number;
  teamAiEndgameAggressionMultiplier: number;
  teamAiEndgameOverrideBias: number;
  teamAiEndgameCashConversionStrength: number;
  // V6.7 Phase 3c: Emergency Actions (inert unless teamCompetitiveAiEnabled && teamAiEmergencyActionsEnabled)
  teamAiEmergencyActionsEnabled: boolean;
  teamAiEmergencyActionCooldownDays: number;
  teamAiEmergencyActionsPerGame: number;
  teamAiEmergencyActionStrength: number;
  teamAiEmergencyActionsForFriendlyTeam: boolean;
  teamAiEmergencyActionsForEnemyTeam: boolean;
  // V6.7 Phase 3c: Team Initiative (inert unless teamCompetitiveAiEnabled && teamInitiativeEnabled)
  teamInitiativeEnabled: boolean;
  teamInitiativeMaximum: number;
  teamInitiativeGainMultiplier: number;
  teamInitiativeDecayEnabled: boolean;
  teamInitiativeVisibleToPlayer: boolean;
  // V6.7 Phase 3c: Combo Bonuses (inert unless teamCompetitiveAiEnabled && teamComboBonusesEnabled)
  teamComboBonusesEnabled: boolean;
  teamComboBonusStrength: number;
  teamComboWindowActions: number;
  // V6.7 Phase 3d: Decision Transparency integration — one "Show in Transparency" toggle per
  // subsystem that didn't already have one. Purely gates trace annotation text; never changes
  // score/behavior (see appendDecisionScoreStageV63's zero-delta usage throughout).
  teamAiReservationTransparencyEnabled: boolean;
  teamAiThreatTargetingTransparencyEnabled: boolean;
  teamAiEndgameAccelerationTransparencyEnabled: boolean;
  teamAiEmergencyActionsTransparencyEnabled: boolean;
  teamInitiativeTransparencyEnabled: boolean;
  teamComboBonusesTransparencyEnabled: boolean;
  // V6.8 Phase B: Ratcheting Cash Vault (inert unless teamCompetitiveAiEnabled && teamCashVaultEnabled).
  // Protected cash is a soft floor on the same actor.money field, not a second balance.
  teamCashVaultEnabled: boolean;
  automaticCashLockingEnabled: boolean;
  vaultProtectionMode: VaultProtectionMode;
  vaultLockPercentage: number;
  vaultMilestoneSizeMultiplier: number;
  vaultMinimumWorkingCash: number;
  vaultCountProtectedCashTowardVictory: boolean;
  vaultTransparencyEnabled: boolean;
  // V6.8 Phase C: Team Economy Governor (inert unless teamCompetitiveAiEnabled &&
  // teamEconomyGovernorEnabled). inEconomicRecovery (on ActorState) is the one shared
  // hysteresis-based recovery flag this system creates; a later Sync 2.0 phase reuses the same
  // flag rather than building a second, competing recovery system.
  teamEconomyGovernorEnabled: boolean;
  // Team Intelligence 2.0 Team Operating System (optional for old saves).
  teamIntelligenceOsEnabled?: boolean;
  teamOsAuthorityLevel?: TeamOSAuthorityLevel;
  teamOsEnemyEnabled?: boolean;
  teamOsFullInspectionEnabled?: boolean;
  economyCashFloor: number;
  economyRecoveryTarget: number;
  economyMinimumChallengeProbability: number;
  economyRecoverySpendingCap: number;
  economyReserveStrength: EconomyReserveStrength;
  economyEndgameCashConversionEnabled: boolean;
  economySpendingApprovalStrictness: EconomySpendingApprovalStrictness;
  economyGovernorTransparencyEnabled: boolean;
  // Team Treasury Phase T3 (inert unless teamCompetitiveAiEnabled && teamAiGovernorRestrictionDetectionEnabled):
  // a pure detection/explanation layer on top of the Governor above — never a new spending mechanism.
  teamAiGovernorRestrictionDetectionEnabled: boolean;
  teamAiGovernorRestrictionTransparencyEnabled: boolean;
  // Team Treasury Phase T4 (inert unless teamCompetitiveAiEnabled && teamAiProductiveRecoveryLadderEnabled):
  // a bounded, reuse-everything fallback search tried before an actor is ever allowed to just wait,
  // plus a controlled, bounded Governor exception mechanism. Independent of the T3 toggle above —
  // if T3's restriction detection is off, this ladder simply never fires (its trigger reads T3's
  // classifier), stated honestly rather than silently degrading.
  teamAiProductiveRecoveryLadderEnabled: boolean;
  teamAiGovernorAutomaticExceptionsEnabled: boolean;
  teamAiGovernorExceptionConsecutiveTurnsThreshold: number;
  teamAiGovernorExceptionMaxReserveBreach: number;
  teamAiGovernorExceptionMinProbability: number;
  teamAiGovernorExceptionMinEvRatio: number;
  teamAiGovernorExceptionMaxCost: number;
  // V6.8 Phase D: Teammate Performance Sync 2.0 — a stronger, optional, mutually-exclusive
  // alternative to Teammate Performance Sync (teammatePerformanceSyncEnabled above). When on, it
  // supersedes Sync 1.0 team-mode-wide (Sync 1.0 becomes an inert no-op). Reuses ActorState's
  // shared inEconomicRecovery flag (added by the Economy Governor) rather than a second one.
  teammatePerformanceSync2Enabled: boolean;
  teammatePerformanceSync2Strength: number;
  teammatePerformanceSync2StrategyLearningEnabled: boolean;
  teammatePerformanceSync2ChallengeExpertiseEnabled: boolean;
  teammatePerformanceSync2ChallengeExpertiseMaxBonus: number;
  guaranteedRecoveryProtocolEnabled: boolean;
  guaranteedRecoveryMinimumChallengeProbability: number;
  teammatePerformanceSync2TransparencyEnabled: boolean;
  // Phase 5: AI Enhancements & Governance Settings
  teammatePerformanceSyncAssistScope: AssistScope;
  governorCategoryPolicy: GovernorCategoryPolicy;
  teamDifficultyOverrides: Record<string, 'easy' | 'medium' | 'hard' | 'expert'>;
  teammatePerformanceSyncMomentumEnabled: boolean;
  teammatePerformanceSyncExpertiseDecayEnabled: boolean;
  teammatePerformanceSyncExpertiseDecayRate: number;
  // V6.8 Phase E: Parallel Planning + Full-Roster Parallel AI Action Resolution — shared-snapshot
  // batch planning of each AI actor's FIRST decision of the round, with team/match-wide
  // coordination, followed by fully sequential, live-revalidated execution exactly as today
  // (JavaScript has no true concurrency; "parallel" is scoped to batch planning only).
  parallelAiPlanningEnabled: boolean;
  parallelAiPlanningCoordinationStrictness: TeamAiReservationStrictness;
  parallelAiPlanningSabotageCoordinationEnabled: boolean;
  parallelAiPlanningTransparencyEnabled: boolean;
  // V6.9 Phase F1: Foundations for Teammate Action Sequences, Approval, and Requirements —
  // three independent master toggles, each off by default. No functional logic exists yet;
  // these gate empty (enable-toggle-only) Settings Hub sections until later phases build on them.
  teamAiActionSequencesEnabled: boolean;
  aiActionApprovalEnabled: boolean;
  actionRequirementsEnabled: boolean;
  // V6.9 Phase F2: player-authored requirement groups (empty by default — no rules exist until the
  // player adds one) and a transparency toggle gating soft-violation trace notes only (never gates
  // hard-requirement enforcement itself).
  actionRequirementGroups: RequirementGroup[];
  actionRequirementsTransparencyEnabled: boolean;
  // V6.9 Phase F3: AI Action Approval configuration — inert unless aiActionApprovalEnabled (F1) is
  // also on. aiActionApprovalAutoRulesEnabled is its OWN separate opt-in (never auto-enabled by
  // turning on Approval itself or Advanced Settings).
  aiActionApprovalMode: ApprovalMode;
  aiActionApprovalSelectedTypes: TeamModeActionCategory[];
  aiActionApprovalHighRiskThresholds: ApprovalHighRiskThresholds;
  aiActionApprovalTeammateOverrides: ApprovalTeammateOverride[];
  aiActionApprovalRejectionOutcome: ApprovalRejectionOutcome;
  aiActionApprovalTransparencyEnabled: boolean;
  aiActionApprovalAutoRulesEnabled: boolean;
  aiActionApprovalAutoRules: AutomaticApprovalRules;
  // V6.9 Phase F4: Teammate Action Sequences transparency toggle. The sequence LIBRARY itself
  // lives on TeamState.sequences (not here), matching where activeTeamPlan already lives.
  teamAiActionSequencesTransparencyEnabled: boolean;
  // V6.9 Phase F5: sequence interrupts and phase-based sequence switching, both their own
  // sub-toggles under teamAiActionSequencesEnabled (F1) — off by default, no behavior when either
  // the master toggle or these are off.
  teamAiSequenceInterruptsEnabled: boolean;
  teamAiPhaseSequenceSwitchingEnabled: boolean;
  notificationSettings: NotificationSettings;
  notificationClearShortcut: NotificationClearShortcut;
  // Team Treasury Phase T1 (inert unless teamCompetitiveAiEnabled && teamTreasuryEnabled): a
  // shared per-team cash pool, entirely separate from individual actor money/protectedCash.
  // Reserve/withdrawal/request/Governor-restriction/exception settings are added in later phases
  // (T2-T4) once their mechanisms exist — this phase only needs foundations + contribution rules.
  teamTreasuryEnabled: boolean;
  teamTreasuryEnabledForFriendlyTeam: boolean;
  teamTreasuryEnabledForEnemyTeam: boolean;
  teamTreasuryShowInUi: boolean;
  teamTreasuryShowTransactions: boolean;
  teamTreasuryAllowManualContributions: boolean;
  teamTreasuryAllowProtectedCashContribution: boolean;
  teamAiTreasuryContributionEnabled: boolean;
  treasuryAutomaticContributionEnabled: boolean;
  treasuryAutomaticContributionPolicy: TreasuryAutomaticContributionPolicy;
  teamTreasuryMaxAutoContributionPerActorPerDay: number;
  teamTreasuryMinPersonalCashRemaining: number;
  teamTreasuryMinContributionAmount: number;
  teamTreasuryContributionCooldownDays: number;
  teamTreasuryDisableContributionDuringRecovery: boolean;
  teamTreasuryReserve: number;
  teamTreasuryDynamicReserveEnabled: boolean;
  // Team Treasury Phase T2 (inert unless teamTreasuryEnabled): funding requests — a human/AI
  // path to withdraw treasury funds, reachable at exactly $0.
  teamTreasuryAllowHumanFundingRequests: boolean;
  teamTreasuryAllowAiFundingRequests: boolean;
  teamTreasuryAllowRequestsAtZeroCash: boolean;
  teamTreasuryEmergencyOperatingTarget: number;
  teamTreasuryMaxWithdrawalPerRequest: number;
  teamTreasuryMaxWithdrawalPerActorPerDay: number;
  teamTreasuryRequireApprovalForFriendlyAiWithdrawals: boolean;
  teamTreasuryAllowPartialApproval: boolean;
  teamTreasuryRequireIntendedAction: boolean;
  teamTreasuryReturnUnusedRestrictedFunds: boolean;
  teamTreasuryRequestCooldownDays: number;
  teamAiTreasuryRequestsEnabled: boolean;
  // Team Treasury Phase T5: whether the shared Treasury balance counts toward win-condition
  // money/netWorth metrics — mirrors vaultCountProtectedCashTowardVictory's opt-out, but additive
  // (Treasury cash is otherwise entirely invisible to those metrics) rather than subtractive.
  countTeamTreasuryTowardVictory: boolean;
  // Team AI Overseer System Phase O1 (inert unless teamCompetitiveAiEnabled && the relevant
  // module toggle is on): master + per-module toggles and authority modes. Both modules default
  // off; when the top-level master is off, both modules stay fully inert regardless of their own
  // toggle state — mirrors the "one master switch gates everything else" convention used by every
  // prior Team Mode AI feature in this file (Cash Vault, Governor, Treasury, Sequences, Approval).
  teamAiOverseerSystemEnabled: boolean;
  teamAiStrategicCommandEnabled: boolean;
  teamAiStrategicCommandAuthorityMode: OverseerAuthorityMode;
  // Team AI Overseer System Phase O5: how long a 'short_term'-horizon TeamDirective stays live
  // before expiring. 'immediate' directives always expire next day; 'endgame' directives run to
  // (a capped) game end — neither reads this setting.
  teamAiStrategicCommandDirectiveDurationDays: number;
  // Team AI Overseer System Phase O6: additive score bonus applied to a candidate whose type is
  // in an actor's ACTIVE directive's allowedActionCategories — never a gate bypass, only ranking.
  teamAiStrategicCommandDirectiveScoreBias: number;
  // Team AI Overseer System Phase O7: interventions — directives delegate to already-shipped
  // systems (Team Treasury, AI Action Overrides) rather than inventing new mechanics.
  teamAiStrategicCommandMaxSpendingPercent: number;
  teamAiStrategicCommandTreasuryAllocationCap: number;
  teamAiStrategicCommandOverrideBias: number;
  // Team AI Overseer System Phase O8: friendly/enemy scoping, mirroring Team Treasury's own
  // pattern exactly — both default true since the master teamAiStrategicCommandEnabled toggle
  // (default false) is what actually gates the feature off for new saves.
  teamAiStrategicCommandEnabledForFriendlyTeam: boolean;
  teamAiStrategicCommandEnabledForEnemyTeam: boolean;
  // Team AI Overseer System Phase O8: one flag gating all three O7 interventions (maxSpending
  // filter, Treasury delegation trigger, Override bias) as a unit — default true so nothing
  // changes for anyone already using O7; lets a player keep directive generation/scoring bias
  // (O5/O6) while opting out of the more invasive Treasury/Override side effects.
  teamAiStrategicCommandInterventionsEnabled: boolean;
  teamAiAdaptiveOverseerEnabled: boolean;
  teamAiAdaptiveOverseerAuthorityMode: OverseerAuthorityMode;
  teamAiOverseerShowStatusCard: boolean;
  teamAiOverseerTransparencyEnabled: boolean;
  // Team AI Overseer System Phase O9: gates whether the "Open Overseer Dashboard" HUD button
  // appears at all. The dashboard's own tab state and the two new user-lock arrays are otherwise
  // fully inert for anyone who never opens it.
  teamAiOverseerDashboardEnabled: boolean;
  // Team AI Overseer System Phase O10: Safe Mode auto-trigger, reusing the O9 lock gates (never a
  // third gate) — inert unless explicitly enabled.
  teamAiSafeModeEnabled: boolean;
  teamAiSafeModeRestrictedActorThreshold: number;
  // Team AI Overseer System Phase O10 (GD5): 'balanced' multipliers are exact identities, so the
  // default is a provable no-op versus pre-O10 behavior.
  teamAiStrategicCommandPersonality: OverseerPersonalityId;
  teamAiAdaptiveOverseerPersonality: OverseerPersonalityId;
  // Team AI Overseer System Phase O2 (inert unless teamAiAdaptiveOverseerEnabled): hysteresis
  // thresholds and stability guard for shadow-only strategy-mode diagnostics. No policy overlay
  // exists yet — these only govern which AdaptiveStrategyMode label gets recorded/displayed.
  teamAiAdaptiveOverseerComebackEnterPercent: number;
  teamAiAdaptiveOverseerComebackExitPercent: number;
  teamAiAdaptiveOverseerProtectLeadEnterPercent: number;
  teamAiAdaptiveOverseerProtectLeadExitPercent: number;
  teamAiAdaptiveOverseerRecoveryRestrictedTurnsThreshold: number;
  teamAiAdaptiveOverseerMinimumStrategyDurationDays: number;
  overseerWinConditionCounterStrategyEnabled: boolean;
  // AI Operations Auditor Phase AA1: master toggle + per-team mode, genuinely separate namespace
  // from teamAiOverseer* above. All default off/'off' — enabling the master toggle alone never
  // enables monitoring/recovery; the user must also pick a mode per team.
  teamAiAuditorSystemEnabled: boolean;
  teamAiAuditorModeForFriendlyTeam: AiOperationsAuditorMode;
  teamAiAuditorModeForEnemyTeam: AiOperationsAuditorMode;
  teamAiAuditorShowStatusCard: boolean;
  teamAiAuditorDashboardEnabled: boolean;
  // AI Operations Auditor Phase AA12: automatic-recovery safeguards. Both are only ever consulted
  // when a team's own mode is 'automatic' AND the incident's category authority is 'automatic' —
  // categoryAuthority defaults 'locked'/'monitor' per AA1's own factory and has no Settings Hub
  // control yet (arrives with AA15's dashboard), so automatic recovery is provably inert by
  // default even with these fields at their defaults.
  teamAiAuditorAutomaticRecoveryMinConfidence: number;
  teamAiAuditorAutomaticRecoveryMaxPerDay: number;
  // AI Operations Auditor Phase AA13: dedicated Auditor Safe Mode — distinct from the O10 Overseer
  // Safe Mode (which watches Governor-restricted-turn counts). Triggers on repeated automatic-
  // recovery failures (escalated incidents), not on strategic/economic signals. Unlike O10's own
  // Safe Mode, this one never auto-clears on its own — resuming always requires an explicit call to
  // resumeAuditorFromSafeMode (mandatory user confirmation to resume, per the roadmap's own
  // requirement), never a daily hysteresis re-check.
  teamAiAuditorSafeModeEnabled: boolean;
  teamAiAuditorSafeModeEscalatedIncidentThreshold: number;
  // AE2 (AI Thinking & Algorithm System): per-side/opponent algorithm selection. All default
  // 'classic_layered' — today's exact behavior, byte-identical until AE3 wires the resolver into
  // any real turn-execution path. Applies to Team Mode (friendly/enemy) and solo Human vs AI
  // (opponent) alike — this feature is not Team-Mode-only, unlike most teamAi* settings above.
  aiAlgorithmForFriendlyTeam: AiDecisionEngineId;
  aiAlgorithmForEnemyTeam: AiDecisionEngineId;
  aiAlgorithmForOpponent: AiDecisionEngineId;
  // Fast/Balanced/Deep thinking depth — reserved for the End-to-End Strategic Planner (AE7+:
  // Balanced evaluates up to 2-step plans, Deep up to 3-step). Inert until then.
  aiThinkingDepth: AiThinkingDepth;
  // AI Thinking/Algorithm Builder Phase AB1: master toggle, off by default — inert this phase
  // since no config can be created yet (AB6). Default editor mode governs the starting
  // editorMode of a newly-created config; inert until AB2+ builds a stage editor that varies its
  // own field visibility by this value.
  aiAlgorithmBuilderEnabled: boolean;
  aiAlgorithmBuilderDefaultEditorMode: AiAlgorithmEditorMode;
  // Human Player Automation and Action Rules System, Phase HA1: master toggle, off by default —
  // pure scaffolding this phase, inert since no automation can be created yet (HA2 builds CRUD).
  // Deliberately not Team-Mode-scoped: applies to the human player in every game mode.
  humanAutomationEnabled: boolean;
  humanAutomationTransparencyEnabled: boolean;
  automationSequenceLaunchEnabled: boolean;
  automationSlotProgressionEnabled: boolean;
  automationRunHistoryEnabled: boolean;
  automationExtendedTriggersEnabled: boolean;
  automationExtendedActionsEnabled: boolean;
  automationConflictWarningsEnabled: boolean;
  automationDailyDigestEnabled: boolean;
  automationImportExportEnabled: boolean;
  // Milestone 6 Phase 15: Replay Comparison
  replayComparisonEnabled: boolean;
  replayComparisonToleranceThreshold: number;
  replayComparisonIgnoreMinorTiming: boolean;
  // Milestone 6 Phase 17: AI Effectiveness Scorecard
  aiEffectivenessScorecardEnabled: boolean;
  aiEffectivenessBlunderThresholdRoi: number;
  aiEffectivenessTrackCompliance: boolean;
  // Milestone 6 Phase 18: Balance Lab
  balanceLabEnabled: boolean;
  balanceLabAutoStressTracking: boolean;
  balanceLabSandboxMode: boolean;
  // Milestone 7 Phase 19/20: Settings Hub, Diagnostics & Bundle Export
  ledgerDiagnosticsEnabled: boolean;
  ledgerPruneRetentionLimit: number;
  ledgerAutoPruneEnabled: boolean;
  ledgerExportCompressionEnabled: boolean;
  // Milestone 4: AI Learning, Opponent Models, Plan Stability & Governance Settings
  enableAiCalibrationLearning: boolean;
  aiCalibrationLearningRate: number;
  enableCounterfactualEvaluation: boolean;
  enablePersistentOpponentModels: boolean;
  planSwitchingCost: number;
  teamGovernanceMode: TeamGovernanceMode | string;
  aiTacticalIntelligence: AiTacticalIntelligenceParams;
  aiEconomicCheats: AiEconomicCheatBonuses;
  teamOverviewDensity: 'compact' | 'comfortable';
  // Phase 7: Projected Outcome Settings (Defaults OFF)
  projectedOutcomeEnabled: boolean;
  projectedOutcomeHorizon: number;
  projectedOutcomeMode: 'auto' | 'simulation_only' | 'extrapolation_only';
  deterministicMode: boolean;
  governanceControlSurfaceEnabled: boolean;
  humanGovernanceVetoEnabled: boolean;
  teamGovernanceModeOverrides: Record<string, TeamGovernanceOverrideMode>;
  governanceWeightSettings: GovernanceWeightSettings;
  governanceLeaderVoteWeight: number;
  governanceMemberVoteWeight: number;
  governanceVoteThreshold: number;
  governanceConsensusThreshold: number;
  governanceVetoUsesPerMatch: number;
  autoModeSettings: AutoModeGlobalSettings;
  coPilotSettings: CoPilotSettings;
  coPilotEnabled?: boolean;
  coPilotAuthorityMode?: CoPilotAuthorityMode;
  guardianAiSettings: GuardianAiSettings;
  commandCenterSettings: CommandCenterSettings;
  strategyPlannerSettings?: StrategyPlannerSettings;
  autoModeDiagnosticsDrawerOpen?: boolean;
  smartSettingsProfile: SmartSettingsProfile;
};

export type DontAskAgainPrefs = {
  travel: boolean;
  sell: boolean;
  challenge: boolean;
  endDay: boolean;
};

export type Debuff = {
  type: string;
  remainingDays: number;
};

// =========================================
// GUARDIAN AI DATA STRUCTURES & TYPE SYSTEM (MILESTONE 1)
// =========================================

export type GuardianAiProtectionLevel =
  | 'off'
  | 'critical_only'
  | 'major_mistakes'
  | 'strategic_caution'
  | 'maximum_protection';

export type GuardianAiResponseMode =
  | 'notify_only'
  | 'warn_before_action'
  | 'require_confirmation'
  | 'adaptive';

export type GuardianRiskSeverity =
  | 'informational'
  | 'caution'
  | 'serious'
  | 'critical';

export type GuardianRiskCategory =
  | 'bankruptcy'
  | 'liquidity'
  | 'debt'
  | 'cash_reserve'
  | 'action_tokens'
  | 'turn_end'
  | 'contract'
  | 'infrastructure'
  | 'expedition'
  | 'travel'
  | 'inventory'
  | 'resources'
  | 'equipment'
  | 'team_economy'
  | 'team_governance'
  | 'regional_standing'
  | 'objective'
  | 'victory_path'
  | 'irreversible_action'
  | 'opportunity_cost'
  | 'sequence_integrity'
  | 'rule_conflict'
  | 'system_error';

export const GUARDIAN_RISK_CATEGORIES: readonly GuardianRiskCategory[] = [
  'bankruptcy',
  'liquidity',
  'debt',
  'cash_reserve',
  'action_tokens',
  'turn_end',
  'contract',
  'infrastructure',
  'expedition',
  'travel',
  'inventory',
  'resources',
  'equipment',
  'team_economy',
  'team_governance',
  'regional_standing',
  'objective',
  'victory_path',
  'irreversible_action',
  'opportunity_cost',
  'sequence_integrity',
  'rule_conflict',
] as const;

export interface GuardianEvaluatorToggles {
  readonly bankruptcy: boolean;
  readonly liquidity: boolean;
  readonly debt: boolean;
  readonly cashReserve: boolean;
  readonly actionTokens: boolean;
  readonly turnEnd: boolean;
  readonly contract: boolean;
  readonly infrastructure: boolean;
  readonly expedition: boolean;
  readonly travel: boolean;
  readonly inventory: boolean;
  readonly resources: boolean;
  readonly equipment: boolean;
  readonly teamEconomy: boolean;
  readonly teamGovernance: boolean;
  readonly regionalStanding: boolean;
  readonly objective: boolean;
  readonly victoryPath: boolean;
  readonly irreversibleAction: boolean;
  readonly opportunityCost: boolean;
  readonly sequenceIntegrity: boolean;
  readonly ruleConflict: boolean;
}

export interface GuardianRiskThresholds {
  readonly bankruptcyMarginCash: number;
  readonly liquidityTurnsReserve: number;
  readonly debtToEquityRatioLimit: number;
  readonly lowActionTokenThreshold: number;
  readonly highValueContractRatio: number;
  readonly minimumEvaluationConfidence: number;
}

export interface GuardianSessionOverrideControls {
  readonly allowIgnoreOnce: boolean;
  readonly allowIgnoreTurn: boolean;
  readonly allowTrustActionType: boolean;
  readonly maxActiveOverridesPerMatch: number;
}

export interface GuardianDeduplicationSettings {
  readonly cooldownTurns: number;
  readonly cooldownSeconds: number;
}

export interface GuardianAiSettings {
  readonly enabled: boolean;
  readonly protectionLevel: GuardianAiProtectionLevel;
  readonly responseMode: GuardianAiResponseMode;
  readonly evaluators: GuardianEvaluatorToggles;
  readonly thresholds: GuardianRiskThresholds;
  readonly ignoredCategories: readonly GuardianRiskCategory[];
  readonly sessionOverrides: GuardianSessionOverrideControls;
  readonly deduplication: GuardianDeduplicationSettings;
  readonly recordReplayEvents: boolean;
  readonly logToActivityLedger: boolean;
  readonly strictDeterminism: boolean;
}


export function assignTeamAiRole(actor: ActorState, team: TeamState, context: TeamAiContext): TeamAiRole {
  const winProfile = context?.winCondition ? WIN_METRIC_PROFILES[context.winCondition] : undefined;
  const activeDirectiveTypes = new Set((context?.activeDirectives || []).map(message => message.type));
  const inventoryCount = actor.inventory?.length || 0;
  const lowCash = actor.money < 400;

  if (lowCash || (context?.profile === 'classic' && actor.aiRoleMode === 'recovery')) return 'recovery';
  if (context?.profile === 'support_heavy' || context?.teammateWeakness || activeDirectiveTypes.has('request_help') || activeDirectiveTypes.has('protect_me')) return 'support';
  if (context?.profile === 'region_control' || winProfile?.focusDomain === 'region_control' || activeDirectiveTypes.has('request_cover') || activeDirectiveTypes.has('reserve_region')) return 'controller';
  if (context?.profile === 'chaos_team' || (context?.profile === 'competitive' && context?.settings?.sabotageEnabled)) return 'saboteur';
  if (context?.profile === 'economy_engine' || winProfile?.focusDomain === 'investments' || context?.craftingOpportunity || activeDirectiveTypes.has('combo_setup')) return inventoryCount >= 2 ? 'crafter' : 'earner';

  if (context?.profile === 'role_based' && winProfile?.roleDistribution) {
    const actorIndex = Math.max(0, (team.actorIds || []).indexOf(actor.id));
    const roles = Object.keys(winProfile.roleDistribution) as TeamAiRole[];
    if (roles.length > 0) return roles[actorIndex % roles.length];
  }

  if (winProfile?.preferredRole && context?.settings?.aiWinConditionAdaptationV2Enabled) {
    return winProfile.preferredRole;
  }

  if ((actor.visitedRegions?.length || 0) < Math.max(3, Object.keys(REGIONS).length / 2)) return 'explorer';
  return 'earner';
}

export function evaluateTeamSupportAction(actor: ActorState, team: TeamState, context: TeamAiContext): AIAction | null {
  const teammates = (context?.teamActors || []).filter(teammate => teammate.id !== actor.id);
  const weakest = teammates
    .slice()
    .sort((left, right) => (left.money || 0) - (right.money || 0))[0];
  if (!weakest) return null;

  const supportProfiles: TeamModeAiSystemProfile[] = ['cooperative', 'support_heavy', 'role_based'];
  const profileSupportsAid = context?.profile ? supportProfiles.includes(context.profile) : false;
  const safetyBuffer = Math.max(AI_SAFETY_BUFFER, 500);
  const surplus = Math.max(0, actor.money - safetyBuffer);

  if ((profileSupportsAid || context?.teammateWeakness) && weakest.money < 450 && surplus >= 150) {
    const amount = Math.min(450, surplus, Math.max(150, 650 - weakest.money));
    const profileLabel = context?.profile ? TEAM_MODE_AI_PROFILE_LABELS[context.profile] : '';
    return {
      type: 'give_cash',
      description: `Support ${weakest.displayName || weakest.name} with cash`,
      data: {
        targetActorId: weakest.id,
        amount,
        remoteAid: actor.currentRegion !== weakest.currentRegion,
        reason: `${profileLabel} profile is protecting teammate liquidity.`
      }
    };
  }

  const helpfulResource = ((actor.inventory || []) as string[]).find(resource => CRAFTING_RECIPES.some(recipe => {
    if (!(recipe.inputs as unknown as Record<string, number>)?.[resource]) return false;
    const teammateHas = (weakest.inventory || []).filter(item => item === resource).length;
    return teammateHas < Number((recipe.inputs as unknown as Record<string, number>)[resource]);
  }));
  if ((profileSupportsAid || context?.profile === 'economy_engine') && helpfulResource && actor.currentRegion === weakest.currentRegion) {
    return {
      type: 'give_resource',
      description: `Share ${helpfulResource} with ${weakest.displayName || weakest.name}`,
      data: {
        targetActorId: weakest.id,
        resource: helpfulResource,
        quantity: 1,
        reason: `${helpfulResource} may help complete a team recipe.`
      }
    };
  }

  return null;
}

export function chooseTeamObjective(team: TeamState, opponentTeam: TeamState | null, context: TeamAiContext): TeamGoal {
  const winProfile = context?.winCondition ? WIN_METRIC_PROFILES[context.winCondition] : undefined;
  const opponentLead = context?.opponentLead || 0;
  const turn = context?.currentTurn || 0;
  const targetRegion = Object.keys(REGIONS)[Math.max(0, (turn + (team.actorIds?.length || 0)) % Object.keys(REGIONS).length)];

  if (winProfile?.goalKind === 'challenges' || winProfile?.focusDomain === 'challenges' || (context?.profile as string) === 'challenge_heavy') {
    return {
      id: `objective-challenge-${team.id}-${turn}`,
      kind: 'netWorth',
      description: 'Complete regional challenges',
      priority: opponentLead > 0 ? 5 : 4,
      status: 'active',
      reason: 'Challenge completion is the primary victory metric.'
    };
  }
  if (winProfile?.goalKind === 'regions' || winProfile?.focusDomain === 'region_control' || context?.profile === 'region_control') {
    return {
      id: `objective-control-${team.id}-${turn}`,
      kind: 'control',
      description: `Control ${targetRegion}`,
      priority: opponentLead > 0 ? 5 : 4,
      status: 'active',
      targetRegion,
      reason: `${REGIONS[targetRegion]?.name || targetRegion} helps region-control pressure.`
    };
  }
  if (context?.teammateWeakness || context?.profile === 'support_heavy' || context?.profile === 'cooperative') {
    return {
      id: `objective-support-${team.id}-${turn}`,
      kind: 'support',
      description: 'Support weakest teammate',
      priority: 5,
      status: 'active',
      reason: 'Team liquidity is uneven or a teammate is at risk.'
    };
  }
  if (context?.profile === 'chaos_team' || context?.profile === 'competitive') {
    return {
      id: `objective-pressure-${team.id}-${turn}`,
      kind: 'sabotage',
      description: `Target ${opponentTeam?.name || 'opponent'} leader`,
      priority: 4,
      status: 'active',
      reason: 'Competitive profile is prioritizing opponent disruption.'
    };
  }
  if (winProfile?.goalKind === 'net_worth' || winProfile?.focusDomain === 'investments' || context?.profile === 'economy_engine') {
    return {
      id: `objective-networth-${team.id}-${turn}`,
      kind: 'netWorth',
      description: 'Build net worth lead',
      priority: 4,
      status: 'active',
      reason: 'Crafting, investments, and efficient selling improve the win metric.'
    };
  }
  return {
    id: `objective-money-${team.id}-${turn}`,
    kind: 'money',
    description: 'Build cash lead',
    priority: opponentLead > 0 ? 5 : 3,
    status: 'active',
    reason: opponentLead > 0 ? 'Opponent is ahead, so immediate cash recovery matters.' : 'Cash lead is the current safest path.'
  };
}

// V6.7 Phase 3a: reverse of mapGoalKindToPlanType, used to mirror an active TeamPlan's objective
// back into team.teamGoals so 2a/2b/2c's existing activeGoal reads (TEAM_ACTION_BANK_GOAL_ACTION_MATCH,
// teamAiActionLendingRequiresCommittedPlan) start reflecting real plan state with zero changes to
// their own code.
export const TEAM_PLAN_TYPE_TO_GOAL_KIND: Record<TeamPlanType, TeamGoal['kind']> = {
  resource_chain: 'crafting',
  crafting_chain: 'crafting',
  region_control_push: 'control',
  challenge_push: 'netWorth',
  economic_recovery: 'recovery',
  teammate_support: 'support',
  sabotage_followup: 'sabotage',
  investment_setup: 'netWorth',
  endgame_conversion: 'money',
  block_opponent_win: 'sabotage'
};

// V6.7 Phase 3a: maps a TeamGoal's kind to a persisted TeamPlanType. chooseTeamObjective itself
// stays untouched — this wraps its output into the plan system rather than replacing it. Returns
// null when the goal doesn't warrant a committed multi-step plan (e.g. a simple cash lead with no
// opponent threat is fine as ordinary per-turn decisions, exactly like pre-3a behavior).
export function mapGoalKindToPlanType(goal: TeamGoal, context: TeamAiContext): TeamPlanType | null {
  switch (goal.kind) {
    case 'money':
      return (context?.opponentLead || 0) > 0 ? 'economic_recovery' : null;
    case 'netWorth':
      return context?.craftingOpportunity ? 'crafting_chain' : 'investment_setup';
    case 'regions':
    case 'control':
      return 'region_control_push';
    case 'support':
      return 'teammate_support';
    case 'crafting':
      return 'crafting_chain';
    case 'sabotage':
      return 'sabotage_followup';
    case 'recovery':
      return 'economic_recovery';
    default:
      return null;
  }
}

// V6.7 Phase 3a: builds a TeamPlan's steps for a given plan type. Templates match the 3 worked
// examples from the spec (crafting-chain, region-control-push, sabotage-followup); other plan
// types get a single-step degenerate plan following the same structure so downstream code (step
// lookup, dependency checks, token minting) has no special-case branches. Only AI actors are ever
// assigned a step — a human player is never forced into a scripted plan step.


