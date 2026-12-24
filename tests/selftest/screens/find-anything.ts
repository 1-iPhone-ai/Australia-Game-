// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { GAME_VERSION, VERSION_CONSTANTS } from '../../../src/game/data/regions-challenges-goods';
import { createDefaultGameSettings, DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { captureRngState, sanitizeGameSettings, SMART_CONTROLLABLE_SETTINGS_REGISTRY, UI_SURFACE_REGISTRY } from '../../../src/game/core/helpers';
import { type GameSettingsState, type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { SETTINGS_HUB_SECTION_INDEX } from '../../../src/game/assistants/guardian';
import { SETTINGS_HUB_TAB_ORDER } from '../../../src/game/assistants/strategy-planner';
import { GlobalUISurfaceManager } from '../../../src/game/screens/shared-parts';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import {
  createV95SaveFixture, prepareSaveLoadTransaction, V95_EXISTING_SUITES, V95_MATCH_SCOPED_SETTING_KEYS, V95_PROFILE_SCOPED_SETTING_KEYS,
  v95MigrateSaveForLoad, validateSaveDataCore,
} from '../../../src/game/saves/stability-and-release-checks';
import { runSaveMigrationLadder } from '../../../src/game/data/foundations-v99';
import { V99_MATCH_DIALOG_FLAGS, V99_PERSISTED_PROFILE_SETTING_KEYS } from '../../../src/game/saves/session-safety';
import { V99_INERT_SETTINGS } from '../../../src/game/screens/play-screen-v99';
import { readRulesVersion, V100_CHANGELOG } from '../../../src/game/data/foundations-v100';
import { isV101Match, V101_CHANGELOG, V101_RULES_VERSION, v101RulesVersionForNewMatch } from '../../../src/game/data/foundations-v101';
import { v101DialogTitleId, v101EscapeFlagPatch, type V101SurfaceFlagEntry, v101SurfaceFlagSink } from '../../../src/game/screens/play-screen-v101';
import { V101_INERT_SETTINGS } from '../../../src/game/screens/settings-truth';
import { runIsolatedSuite, v101SuiteRows } from '../../../src/game/core/engine-integrity';
import {
  migrateSaveTo1100, V110_ESCAPE_FLAGS, V110_FIND_LABEL, V110_FIND_SECTION_ID, V110_FIND_SECTION_TITLE, V110_SHARED_SURFACE_SPLITS,
  V110_TRACKED_WINDOW_ROWS, v110FindAnythingOn, v110SurfaceFlagTable, v110SurfaceRegistryAdditions, v110SyncState, v110WindowSurfaceId,
} from '../../../src/game/data/foundations-v110';
import {
  buildV110FindIndex, V110_BALANCE_LAB_SECTION, V110_FIND_REASONS, V110_FIND_SUGGESTED, V110_LAB_CARDS, V110_SETTING_PARENTS, V110_SETTING_VERDICTS,
  v110AskDrawerKeyActive, v110AskEntry, V110FindAnythingView, v110FindAvailability, type V110FindCall, type V110FindContext, type V110FindEntry,
  v110FindKeyStep, v110FindOptionId, v110FindResults, type V110FindRouter, v110FindSearch, v110FindStatus, v110IsFindKey, v110LabAsyncSkipRow,
  v110LabTotals, v110MarkSourceScanSkips, v110PrepareQuery, v110RowSkipped, v110RunRoute, v110ScorePrepared, v110SettingLabels, v110SettingNote,
  v110SettingRoute,
} from '../../../src/game/screens/find-anything';
import { v114SurfaceRegistryAdditions } from '../../../src/game/screens/whats-in-the-game';
import { v115SurfaceRegistryAdditions } from '../../../src/game/screens/docked-panel';
import { GAME_VERSION_LABEL } from '../data/regions-challenges-goods';
import { V101FX_OLD_SAVES, v101fxPlayDays } from '../data/foundations-v101';
import { runV101WorldSelfTests } from '../world/world-layer-honesty';
import { V101_SUITE_MANIFEST, v101CheckSuiteManifest } from '../core/engine-integrity';
import { isV110SettingKeyName, V110_CHANGELOG, V110_SUITE_IDS, V110_UNUSED_SURFACE_IDS, V110_UNUSED_SURFACE_NOTE } from '../data/foundations-v110';
import { V113_SETTING_KEYS } from './settings-layers';
import { V114_SETTING_KEYS } from './whats-in-the-game';
import { V115_SETTING_KEYS } from './docked-panel';
import { V116_SETTING_KEYS } from './switch-over';
import { PINNED_BUILD, PINNED_BUILD_LABEL } from '../data/foundations-v111';
// </imports>
export const V110_FIND_CALLS: readonly V110FindCall[] = ['endTurn', 'saveGame', 'clearNotifications', 'uiRescue', 'toggleMap', 'openNegotiations', 'openTuningLab',
  'openPipelineInspector', 'openReplayStudio', 'openLeaveMatch', 'openPresetManager', 'openImportExport', 'openAskDrawer', 'openDiagnosticsDrawer'];

/** The 61 registry surfaces the map lists (§4). */
export const V110_MAP_SURFACE_IDS: readonly string[] = ["base_game", "game_hud", "floating_widget_dock", "guardian_floating_button", "ai_command_center_widget", "quick_actions", "quick_actions_reopen_handle", "notification_toasts", "unified_interface_launcher", "guardian_status_panel", "guardian_side_panel", "notification_drawer", "developer_diagnostics_drawer", "settings_hub", "major_transition_confirmation_modal", "quick_actions_customizer", "guardian_ai_center", "ai_command_center_modal", "ask_game_ai", "strategy_planner", "negotiation_center", "save_load_modal", "replay_viewer", "activity_ledger", "developer_diagnostics", "overseer_dashboard", "auditor_dashboard", "human_automation_dashboard", "regional_contracts_modal", "infrastructure_projects_modal", "expeditions_relics_modal", "what_if_timelines_modal", "crisis_management_modal", "campaign_progression_modal", "fog_of_war_intel_modal", "scenario_builder_modal", "career_progression_modal", "ai_rivalry_modal", "travel_modal", "challenges_modal", "market_modal", "resource_market_modal", "shop_modal", "investments_modal", "sabotage_modal", "stats_modal", "workshop_modal", "campaign_select_modal", "end_game_modes", "ai_stats", "determinism_audit_modal", "narrative_decision_modal", "approval_dialog", "treasury_requests_dialog", "governor_exception_dialog", "guardian_warning_modal", "save_migration_modal", "dependency_auto_fix_modal", "day_transition_overlay", "double_or_nothing_modal", "rescue_emergency_overlay"];

/** The 28 windows the map found without an id (§5). 'ask_drawer' is the live window behind the shared id 'ask_game_ai' (Q4), so it keeps that id; the other 27 get their own. */
export const V110_MAP_WINDOW_IDS: readonly string[] = ["help_shortcuts_modal", "progress_dashboard", "live_control_center", "advanced_loans_modal", "ai_tuning_lab", "ai_pipeline_inspector", "copilot_console", "copilot_recommendations", "copilot_proposal", "diagnostics_drawer", "auto_mode_activity_panel", "leave_match_dialog", "confirmation_dialog", "load_preview_modal", "settings_simple_view", "settings_experience_view", "settings_preset_manager", "settings_import_export", "settings_view_filters", "main_menu", "game_over_screen", "ask_drawer", "diplomatic_breach_prompt", "safe_area_overlay", "diag2_overlay", "intent_panels", "intelligence_tabs", "lab_inspectors"];

export const V110_MAP_WINDOW_ID_ALIASES: Readonly<Record<string, string>> = { ask_drawer: 'ask_game_ai' };

/** The 87 settings sections the map lists (§6): the 86 indexed ones and the rendered-only Balance Lab. */
export const V110_MAP_SECTION_IDS: readonly string[] = ["interface.categoryNavigation", "home.dashboard", "interface.startScreen", "interface.floatingUi", "interface.aiAssistants", "interface.launcherDock", "interface.quickActionsVisibility", "interface.layoutPresets", "interface.modalSizes", "interface.uiRescue", "interface.safeAreaPreview", "interface.accessibility", "mechanicsDirectory.directory", "interface.appearance", "interface.firstRun", "interface.mapSound", "quickSetup.presets", "quickSetup.core", "interface.changelog", "interface.uxAssist", "gameplay.core", "economy.winCondition", "economy.matchShape", "gameplay.actionLimits", "gameplay.actionOverride", "gameplay.challengeRules", "gameplay.expansions", "ai.settings", "aiStrategyLab.main", "aiTeams.strategySliders", "teamModeAi.teamBrain", "teamModeAi.competitiveAi", "teamModeAi.actionOverrides", "teamModeAi.sharedActionBank", "teamModeAi.actionLending", "teamModeAi.teamPlans", "teamModeAi.reservations", "teamModeAi.threatTargeting", "teamModeAi.endgameAcceleration", "teamModeAi.emergencyActions", "teamModeAi.teamInitiative", "teamModeAi.comboBonuses", "teamModeAi.cashVault", "teamModeAi.economyGovernor", "teamModeAi.performanceSync2", "teamModeAi.parallelPlanning", "teamModeAi.actionSequences", "teamModeAi.actionApproval", "teamModeAi.actionRequirements", "teamModeAi.treasury", "teamModeAi.overseer", "teamModeAi.governanceControlSurface", "teamModeAi.auditor", "teamModeAi.aiThinkingAlgorithm", "teamModeAi.algorithmBuilder", "teamModeAi.overview", "competition.regionControl", "competition.regionalStanding", "competition.externalTerritories", "competition.negotiations", "competition.competitiveActions", "economy.loans", "ai.adaptive", "ai.memory", "ai.persistentMemory", "ai.opponentMind", "ai.communication", "advancedSystems.priority", "advancedSystems.decisionTransparency", "advancedSystems.gameActivityLedger", "advancedSystems.aiPipelineInspector", "advancedSystems.diag2Overlay", "advancedSystems.coPilotStartPhase", "advancedSystems.postMatchDebrief", "gameplay.matchVariety", "gameplay.scenarioMode", "gameplay.rivalryCampaign", "gameplay.v101", "gameplay.v100", "gameplay.v99", "advancedSystems.replaySafety", "advancedSystems.humanAutomation", "autoMode.main", "autoMode.advanced", "aiTeams.coPilot", "interface.notifications", "advancedSystems.balanceLab"];

/** The 599 settings the map lists (§7), in DEFAULT_GAME_SETTINGS order. */
export const V110_MAP_SETTING_KEYS: readonly string[] = [
  "allowSettingsCategoryCollapse", "startSettingsCategoryCollapsed", "settingsCategoryNavigationMode", "rememberCategoryNavigationState", "rememberCategoryNavigationMode", "autoCollapseCategoriesOnNarrow", "keepQuickActionsReopenHandleWhenClosed", "fullyHideQuickActionsWhenClosed",
  "uiRescueSettings", "rescueSettings", "safeAreaPreviewSettings", "accessibilitySettings", "diagnosticsSettings", "aiCommandCenterUiEnabled", "askGameAiUiEnabled", "aiTuningLabUiEnabled",
  "opponentGenomeId", "startScreenConflictProtection", "showFloatingControlsOnStartScreen", "startScreenFloatingLayout", "restoreEligibleFloatingControlsAfterMatchStarts", "hideGameplaySidePanelsOnStartScreen", "actionPointConsumptionSettings", "autoModeEnabled",
  "permissionMode", "allowStrategyChanges", "allowEconomyChanges", "allowActionManagementChanges", "allowNumericalModifiers", "preserveReplayDeterminism", "randomnessMode", "survivalMechanicsEnabled",
  "dailySupplyConsumptionRate", "forcedRetreatEnabled", "actionLimitsEnabled", "maxActionsPerTurn", "aiMaxActionsPerTurn", "allowActionOverride", "overrideCost", "totalDays",
  "playerActionsPerDay", "aiActionsPerDay", "showDayTransition", "dynamicWagerEnabled", "doubleOrNothingEnabled", "investmentsEnabled", "equipmentShopEnabled", "sabotageEnabled",
  "aiUsesMarketModifiers", "aiSpecialAbilitiesEnabled", "aiAffectsEconomy", "aiWinConditionSpendingEnabled", "aiWinConditionAdaptationV2Enabled", "aiRegionsMajorityRushEnabled", "teammatePerformanceSyncEnabled", "directiveStrength",
  "directiveBudgetEnabled", "directivesPerTurn", "directiveEscalationCost", "overseerAutoResolveThreshold", "deterministicRngActive", "teamAiTacticalLookaheadDepth", "teamAiCandidateEvaluationWidth", "aiDeterministic",
  "aiDeterministicSeed", "worldRngMode", "worldRngSeed", "aiReplayRecordingEnabled", "aiReplayMaxEvents", "aiReplayPolicy", "replaySmartCheckpointsEnabled", "replayTurningPointDetectionEnabled",
  "replayDeterministicValidationEnabled", "replayWhatIfBranchingEnabled", "replayDeveloperDiagnosticsEnabled", "replayAutoOpenAtMatchEnd", "replayDetailLevel", "aiEngineVersion", "aiFairnessLevel", "aiPersonalityVariance",
  "aiPlanningDepth", "aiGrandTourPriority", "aiMarketModifierAwareness", "aiSpecialAbilityPriority", "aiEconomyInteractionWeight", "aiWinConditionSpendingStrength", "aiRegionRushIntensity", "aiSabotagePriority",
  "aiInvestmentPriority", "aiEquipmentPurchasePriority", "aiRegionalContractPriority", "aiInfrastructurePriority", "aiRelicEquipPriority", "aiCrisisMitigationPriority", "aiNegotiationParticipationWeight", "aiNegotiationValuationWeight",
  "teammatePerformanceSyncStrength", "aiStrategyLabEnabled", "aiStrategyLabScope", "aiStrategyLabPreset", "aiStrategyLabSafeRangesEnabled", "aiStrategyLabExtremeModeEnabled", "aiStrategyLabSeparateProfilesEnabled", "aiStrategyLabScorePreviewEnabled",
  "aiStrategyLabWarningsEnabled", "aiStrategyLabDesignerNotesEnabled", "playerTeammateAiPreset", "opponentAiPreset", "aiEvaluationFactors", "adaptiveAiPatternMemoryStrength", "aiMemoryEnabled", "aiMemoryInfluenceStrength",
  "aiMemoryInspectionEnabled", "aiMemoryFullInspectionEnabled", "aiStrategicLearningEnabled", "aiStrategicLearningStrength", "aiPersistentMemoryEnabled", "aiPersistentLearningEnabled", "aiPersistentIdentityMode", "aiPersistentAskOnAbandon",
  "aiPersistentAivsAiEnabled", "aiCommunicationEnabled", "aiCommunicationProactiveEnabled", "aiCommunicationProactiveFrequency", "aiCommunicationAutonomyLevel", "adaptiveAiRubberBandingStrength", "advancedLoansEnabled", "advancedLoansAccessMode",
  "creditScoreEnabled", "loanEventsEnabled", "earlyRepaymentEnabled", "loanRefinancingEnabled", "defaultPenaltyMultiplier", "interestAccrualRate", "maxSimultaneousLoans", "loanTierUnlockSpeedMultiplier",
  "aiLoanRiskWeight", "aiLoanRepaymentPriority", "aiLoanRefinancingWeight", "aiLoanEmergencyOnly", "adaptiveAiEnabled", "adaptiveAiNetWorthThreshold", "adaptiveAiLevelDifference", "adaptiveAiChallengeDifference",
  "adaptiveAiConsecutiveDays", "adaptiveAiMaxDifficulty", "adaptiveAiAggressionMultiplier", "adaptiveAiPatternLearning", "adaptiveAiRubberBanding", "adaptiveAiTauntsEnabled", "adaptiveAiAffectedModes", "adaptiveAiTeamComebackStrength",
  "adaptiveAiTriggerSensitivity", "adaptiveAiSupportFocus", "adaptiveAiRiskBias", "adaptiveAiEconomyRecoveryBias", "adaptiveAiDisruptionBias", "adaptiveAiShowDecisionTransparency", "adaptiveAiShowActiveModifiers", "regionalStandingEnabled",
  "regionalStandingDecayRate", "aiStandingWeight", "aiStandingPriority", "externalTerritoriesEnabled", "territoryEquipmentGateEnabled", "territoryTravelMode", "multiTurnJourneyEnabled", "opponentModelDecayRate",
  "opponentModelWeight", "opponentThreatWeightsEnabled", "rivalDossierPanelEnabled", "settingPriorityMode", "maxConcurrentHighInfluenceSettings", "conflictResolutionStrength", "deprioritizeLowImpactSettings", "priorityTransparencyEnabled",
  "manualPriorityWeights", "decisionTransparencyEnabled", "decisionTransparencyVisibilityScope", "decisionTransparencyViewMode", "decisionTransparencyRealtimeBreakdown", "decisionTransparencyTimeline", "decisionTransparencySettingContributions", "decisionTransparencyReasonExplanations",
  "decisionTransparencyAlternativeActions", "decisionTransparencyPriorityFlow", "decisionTransparencyMaxHistoryRetained", "decisionTransparencyDetailLevel", "decisionTransparencyExplanationDepth", "decisionTransparencyTimelineLength", "decisionTransparencySamplingDensity", "decisionTransparencyPanelDensity",
  "decisionTransparencyMultiAiOverviewEnabled", "decisionTransparencyShowPerAiMiniCards", "decisionTransparencyShowAdaptiveActorBreakdown", "decisionTransparencyShowTeamAdaptiveSource", "decisionTransparencyShowActorAppliedEffects", "decisionTransparencyDefaultGroupView", "decisionTransparencyShowOnlyActiveAis", "decisionTransparencyShowUnaffectedAis",
  "decisionTransparencyMaxVisibleAiCards", "decisionTransparencyPerAiTimelineDensity", "decisionTransparencyPerAiTimelineLength", "gameActivityLedgerEnabled", "gameActivityLedgerDetailLevel", "gameActivityLedgerIncludeInSaveFile", "gameActivityLedgerMaxEvents", "gameActivityLedgerRetentionPolicy",
  "gameActivityLedgerRecordingPaused", "aiPipelineInspectorEnabled", "diag2OverlayEnabled", "coPilotStartPhaseOverlayEnabled", "postMatchDebriefEnabled", "scenarioModeEnabled", "selectedScenarioId", "scenarioEngineV73Enabled",
  "customScenarioBuilderEnabled", "regionalContractsEnabled", "stateInfrastructureEnabled", "expeditionsRelicsEnabled", "expeditionModeEnabled", "dynamicCrisesEnabled", "dynamicCrisisChainsEnabled", "campaignModeEnabled",
  "campaignEngineEnabled", "fogOfWarEnabled", "whatIfTimelinesEnabled", "narrativeEngineEnabled", "publicStabilityEnabled", "nationalEventsEnabled", "careerProgressionEnabled", "achievementsEnabled",
  "aiRivalryEnabled", "winCondition", "winConditionTieBreakers", "allowCashOut", "negotiationMode", "negotiationOptions", "uxAssistPackEnabled", "simplifiedActionBarEnabled",
  "disabledActionFeedbackEnabled", "interactiveMapEnabled", "winConditionCoachEnabled", "settingsPresetsEnabled", "groupedInventoryCardsEnabled", "playerIntentOnboardingEnabled", "playerIntentOnboardingDismissed", "guidedLearning",
  "v93ContentEnabled", "nationalSystemsEnabled", "industriesEnabled", "infraNetworksEnabled", "megaprojectsEnabled", "nationalDevelopmentEnabled", "innovationEnabled", "systemicRiskEnabled",
  "nationalPrioritiesEnabled", "economicGeographyEnabled", "workforceHumanCapitalEnabled", "stateCapacityEnabled", "publicFinanceEnabled", "householdsEnabled", "experienceMode", "challengeApproachesEnabled",
  "expandedChallengeContentEnabled", "proceduralChallengesEnabled", "visualMode", "soundEnabled", "soundVolume", "reducedMotion", "opponentPersonalityEnabled", "matchShapeEnabled",
  "matchObjectiveWeight", "comebackStrength", "comebackFullGap", "finalStretchPct", "guidedFirstRunEnabled", "canonicalActionRoutingV97", "autoModeDiagnosticsDrawerOpen", "infrastructureEnabled",
  "deferredTransactions", "aiDifficulty", "gameActivityLedgerPreserveBookmarks", "gameActivityLedgerPreserveRootCausal", "rivalryCampaignEnabled", "matchRecoveryEnabled", "matchJournalEnabled", "turnDigestEnabled",
  "rivalTurnPace", "classicStickyToasts", "classicPlayScreenLayout", "warnBeforeUnloadEnabled", "rivalRacesEnabled", "classicRivalV99", "rivalRecapEnabled", "dailyFixedRulesEnabled",
  "classicRulesV100", "v93StartingPackage", "v93RegionalOpening", "v93ContentThemes", "v93ContractAbundance", "v93CrisisIntensity", "v93RareEventFrequency", "v93RecentRare",
  "playerIntentExplainRoutineActions", "playerIntentExplainMode", "teamModeAiSystemsEnabled", "teamModeAiSystemProfile", "teamBrainV63Enabled", "teamBrainModeV63", "teamBrainStrategyModesEnabled", "teamBrainPersonalitiesEnabled",
  "teamBrainTeammateSupportEnabled", "teamBrainOpponentPressureEnabled", "teamBrainComebackLogicEnabled", "teamBrainRecoveryLogicEnabled", "teamBrainTravelDisciplineEnabled", "teamBrainResourceLogicEnabled", "teamBrainExplanationEnabled", "teamBrainTeammateSupportBias",
  "teamBrainOpponentPressureBias", "teamBrainTravelDiscipline", "teamBrainRiskScaling", "teamCompetitiveAiEnabled", "teamModeAiDifficultyPreset", "friendlyTeamAiPreset", "enemyTeamAiPreset", "teamAiActionOverridesEnabled",
  "teamAiOverridePolicy", "friendlyAiOverridePolicy", "teamAiOverrideMaxPerActorPerDay", "teamAiOverrideMaxPerTeamPerDay", "teamAiOverrideBaseCostMultiplier", "teamAiOverrideMinimumDecisionScore", "teamAiOverrideMinimumCashReserve", "teamAiOverrideEscalatingCostEnabled",
  "teamAiOverrideFatigueEnabled", "teamAiOverrideTransparencyEnabled", "teamActionBankEnabled", "teamActionBankBonusActionsPerDay", "teamActionBankDistributionMode", "teamActionBankReserveActions", "teamActionBankMaxDrawsPerActorPerDay", "teamActionBankTransparencyEnabled",
  "teamAiActionLendingEnabled", "teamAiMaxLentActionsPerActorPerDay", "teamAiMaxReceivedActionsPerActorPerDay", "teamAiActionLendingMinimumValueGain", "teamAiActionLendingRequiresCommittedPlan", "teamAiActionLendingTransparencyEnabled", "teamAiPlanCommitmentEnabled", "teamAiPlanCommitmentStrength",
  "teamAiPlanMaximumDurationDays", "teamAiPlanReevaluationFrequency", "teamAiPlanInterruptionSensitivity", "teamAiPlanTransparencyEnabled", "teamAiReservationStrictness", "friendlyAiRespectPlayerReservations", "friendlyAiMayRequestReservedResource", "teamAiThreatTargetingEnabled",
  "teamAiThreatTargetingStrength", "teamAiThreatReevaluationFrequency", "teamAiThreatFocusDuration", "teamAiMayTargetFriendlyAiTeammate", "teamAiEndgameAccelerationEnabled", "teamAiEndgameStartPercent", "teamAiEndgameAggressionMultiplier", "teamAiEndgameOverrideBias",
  "teamAiEndgameCashConversionStrength", "teamAiEmergencyActionsEnabled", "teamAiEmergencyActionCooldownDays", "teamAiEmergencyActionsPerGame", "teamAiEmergencyActionStrength", "teamAiEmergencyActionsForFriendlyTeam", "teamAiEmergencyActionsForEnemyTeam", "teamInitiativeEnabled",
  "teamInitiativeMaximum", "teamInitiativeGainMultiplier", "teamInitiativeDecayEnabled", "teamInitiativeVisibleToPlayer", "teamComboBonusesEnabled", "teamComboBonusStrength", "teamComboWindowActions", "teamAiReservationTransparencyEnabled",
  "teamAiThreatTargetingTransparencyEnabled", "teamAiEndgameAccelerationTransparencyEnabled", "teamAiEmergencyActionsTransparencyEnabled", "teamInitiativeTransparencyEnabled", "teamComboBonusesTransparencyEnabled", "teamCashVaultEnabled", "automaticCashLockingEnabled", "vaultProtectionMode",
  "vaultLockPercentage", "vaultMilestoneSizeMultiplier", "vaultMinimumWorkingCash", "vaultCountProtectedCashTowardVictory", "vaultTransparencyEnabled", "teamEconomyGovernorEnabled", "teamIntelligenceOsEnabled", "teamOsAuthorityLevel",
  "teamOsEnemyEnabled", "teamOsFullInspectionEnabled", "economyCashFloor", "economyRecoveryTarget", "economyMinimumChallengeProbability", "economyRecoverySpendingCap", "economyReserveStrength", "economyEndgameCashConversionEnabled",
  "economySpendingApprovalStrictness", "economyGovernorTransparencyEnabled", "teamAiGovernorRestrictionDetectionEnabled", "teamAiGovernorRestrictionTransparencyEnabled", "teamAiProductiveRecoveryLadderEnabled", "teamAiGovernorAutomaticExceptionsEnabled", "teamAiGovernorExceptionConsecutiveTurnsThreshold", "teamAiGovernorExceptionMaxReserveBreach",
  "teamAiGovernorExceptionMinProbability", "teamAiGovernorExceptionMinEvRatio", "teamAiGovernorExceptionMaxCost", "teammatePerformanceSync2Enabled", "teammatePerformanceSync2Strength", "teammatePerformanceSync2StrategyLearningEnabled", "teammatePerformanceSync2ChallengeExpertiseEnabled", "teammatePerformanceSync2ChallengeExpertiseMaxBonus",
  "guaranteedRecoveryProtocolEnabled", "guaranteedRecoveryMinimumChallengeProbability", "teammatePerformanceSync2TransparencyEnabled", "teammatePerformanceSyncAssistScope", "governorCategoryPolicy", "teamDifficultyOverrides", "teammatePerformanceSyncMomentumEnabled", "teammatePerformanceSyncExpertiseDecayEnabled",
  "teammatePerformanceSyncExpertiseDecayRate", "parallelAiPlanningEnabled", "parallelAiPlanningCoordinationStrictness", "parallelAiPlanningSabotageCoordinationEnabled", "parallelAiPlanningTransparencyEnabled", "teamAiActionSequencesEnabled", "aiActionApprovalEnabled", "actionRequirementsEnabled",
  "actionRequirementGroups", "actionRequirementsTransparencyEnabled", "aiActionApprovalMode", "aiActionApprovalSelectedTypes", "aiActionApprovalHighRiskThresholds", "aiActionApprovalTeammateOverrides", "aiActionApprovalRejectionOutcome", "aiActionApprovalTransparencyEnabled",
  "aiActionApprovalAutoRulesEnabled", "aiActionApprovalAutoRules", "teamAiActionSequencesTransparencyEnabled", "teamAiSequenceInterruptsEnabled", "teamAiPhaseSequenceSwitchingEnabled", "notificationSettings", "notificationClearShortcut", "teamTreasuryEnabled",
  "teamTreasuryEnabledForFriendlyTeam", "teamTreasuryEnabledForEnemyTeam", "teamTreasuryShowInUi", "teamTreasuryShowTransactions", "teamTreasuryAllowManualContributions", "teamTreasuryAllowProtectedCashContribution", "teamAiTreasuryContributionEnabled", "treasuryAutomaticContributionEnabled",
  "treasuryAutomaticContributionPolicy", "teamTreasuryMaxAutoContributionPerActorPerDay", "teamTreasuryMinPersonalCashRemaining", "teamTreasuryMinContributionAmount", "teamTreasuryContributionCooldownDays", "teamTreasuryDisableContributionDuringRecovery", "teamTreasuryReserve", "teamTreasuryDynamicReserveEnabled",
  "teamTreasuryAllowHumanFundingRequests", "teamTreasuryAllowAiFundingRequests", "teamTreasuryAllowRequestsAtZeroCash", "teamTreasuryEmergencyOperatingTarget", "teamTreasuryMaxWithdrawalPerRequest", "teamTreasuryMaxWithdrawalPerActorPerDay", "teamTreasuryRequireApprovalForFriendlyAiWithdrawals", "teamTreasuryAllowPartialApproval",
  "teamTreasuryRequireIntendedAction", "teamTreasuryReturnUnusedRestrictedFunds", "teamTreasuryRequestCooldownDays", "teamAiTreasuryRequestsEnabled", "countTeamTreasuryTowardVictory", "teamAiOverseerSystemEnabled", "teamAiStrategicCommandEnabled", "teamAiStrategicCommandAuthorityMode",
  "teamAiStrategicCommandDirectiveDurationDays", "teamAiStrategicCommandDirectiveScoreBias", "teamAiStrategicCommandMaxSpendingPercent", "teamAiStrategicCommandTreasuryAllocationCap", "teamAiStrategicCommandOverrideBias", "teamAiStrategicCommandEnabledForFriendlyTeam", "teamAiStrategicCommandEnabledForEnemyTeam", "teamAiStrategicCommandInterventionsEnabled",
  "teamAiAdaptiveOverseerEnabled", "teamAiAdaptiveOverseerAuthorityMode", "teamAiOverseerShowStatusCard", "teamAiOverseerTransparencyEnabled", "teamAiOverseerDashboardEnabled", "teamAiSafeModeEnabled", "teamAiSafeModeRestrictedActorThreshold", "teamAiStrategicCommandPersonality",
  "teamAiAdaptiveOverseerPersonality", "teamAiAdaptiveOverseerComebackEnterPercent", "teamAiAdaptiveOverseerComebackExitPercent", "teamAiAdaptiveOverseerProtectLeadEnterPercent", "teamAiAdaptiveOverseerProtectLeadExitPercent", "teamAiAdaptiveOverseerRecoveryRestrictedTurnsThreshold", "teamAiAdaptiveOverseerMinimumStrategyDurationDays", "overseerWinConditionCounterStrategyEnabled",
  "teamAiAuditorSystemEnabled", "teamAiAuditorModeForFriendlyTeam", "teamAiAuditorModeForEnemyTeam", "teamAiAuditorShowStatusCard", "teamAiAuditorDashboardEnabled", "teamAiAuditorAutomaticRecoveryMinConfidence", "teamAiAuditorAutomaticRecoveryMaxPerDay", "teamAiAuditorSafeModeEnabled",
  "teamAiAuditorSafeModeEscalatedIncidentThreshold", "aiAlgorithmForFriendlyTeam", "aiAlgorithmForEnemyTeam", "aiAlgorithmForOpponent", "aiThinkingDepth", "aiAlgorithmBuilderEnabled", "aiAlgorithmBuilderDefaultEditorMode", "humanAutomationEnabled",
  "humanAutomationTransparencyEnabled", "automationSequenceLaunchEnabled", "automationSlotProgressionEnabled", "automationRunHistoryEnabled", "automationExtendedTriggersEnabled", "automationExtendedActionsEnabled", "automationConflictWarningsEnabled", "automationDailyDigestEnabled",
  "automationImportExportEnabled", "replayComparisonEnabled", "replayComparisonToleranceThreshold", "replayComparisonIgnoreMinorTiming", "aiEffectivenessScorecardEnabled", "aiEffectivenessBlunderThresholdRoi", "aiEffectivenessTrackCompliance", "balanceLabEnabled",
  "balanceLabAutoStressTracking", "balanceLabSandboxMode", "ledgerDiagnosticsEnabled", "ledgerPruneRetentionLimit", "ledgerAutoPruneEnabled", "ledgerExportCompressionEnabled", "enableAiCalibrationLearning", "aiCalibrationLearningRate",
  "enableCounterfactualEvaluation", "enablePersistentOpponentModels", "planSwitchingCost", "teamGovernanceMode", "aiTacticalIntelligence", "aiEconomicCheats", "teamOverviewDensity", "projectedOutcomeEnabled",
  "projectedOutcomeHorizon", "projectedOutcomeMode", "deterministicMode", "governanceControlSurfaceEnabled", "humanGovernanceVetoEnabled", "teamGovernanceModeOverrides", "governanceLeaderVoteWeight", "governanceMemberVoteWeight",
  "governanceVoteThreshold", "governanceConsensusThreshold", "governanceVetoUsesPerMatch", "governanceWeightSettings", "defaultGuardianOpeningStyle", "showGuardianFloatingButton", "showGuardianInQuickActions", "enableGuardianSidePanelAccess",
  "hideGuardianFloatingButtonWhileCenterOpen", "hideGuardianFloatingButtonWhileAnotherBlockingModalOpen", "guardianFloatingPosition", "allowGuardianFloatingButtonDragging", "rememberGuardianFloatingPosition", "autoModeSettings", "coPilotSettings", "guardianAiSettings",
  "commandCenterSettings", "strategyPlannerSettings", "smartSettingsProfile", "conflictControlSettings", "conflictControlEnabled", "conflictAllowRelocation", "conflictReturnToPreferred", "conflictShowExplanations",
  "floatingUiPriorityMatrix", "launcherSettings", "dockSettings", "presetSettings", "autoHideSettings", "notificationLaneSettings", "modalSizeSettings"
];

/** The 17 shortcut groups the map lists (§10). */
export const V110_MAP_SHORTCUT_IDS: readonly string[] = ["space", "c-t-r-m-w", "g", "n-h-p", "question", "escape", "shift-escape", "ctrl-s", "ctrl-shift-c", "alt-c", "ctrl-k", "ctrl-alt-d", "slash-ctrl-f", "replay-keys", "layer-arrows", "tab-trap", "alt-s"];

/** The 48 LAB cards the map lists (§3), by the id buildV9LabEntries gives them. */
export const V110_MAP_LAB_CARD_IDS: readonly string[] = ["ai_difficulty", "ai_algorithms", "ai_builder", "ai_strategy_lab", "ai_adaptive", "team_brain", "team_strategic_command", "team_governor", "team_treasury", "team_governance", "team_auditor", "team_sequences", "team_plans", "copilot_advanced", "ai_assistant_surfaces", "ai_communication", "auto_mode", "auto_mode_advanced", "action_approval", "action_requirements", "rules_core", "rules_action_limits", "rules_priority", "memory_ai", "memory_persistent", "replay_settings", "ledger_settings", "decision_transparency", "diag2", "settings_home", "settings_quick", "settings_interface", "settings_mechanics", "ai_command_center", "team_overseer_dashboard", "team_auditor_dashboard", "guardian_center", "copilot_console", "human_automation", "live_control_center", "rules_determinism", "rules_whatif", "rules_balance", "ledger_dashboard", "auto_mode_diagnostics", "save_migration", "ai_tuning_lab", "ai_pipeline"];

/** The 29 settings the settings hub's own search cannot find (map §11.5): Find Anything finds each by key and by label. */
export const V110_SETTINGS_SEARCH_MISSES: readonly string[] = ["opponentGenomeId", "replaySmartCheckpointsEnabled", "replayTurningPointDetectionEnabled", "replayDeterministicValidationEnabled", "replayWhatIfBranchingEnabled", "replayDeveloperDiagnosticsEnabled", "replayAutoOpenAtMatchEnd", "replayDetailLevel", "playerIntentOnboardingEnabled", "playerIntentOnboardingDismissed", "guidedLearning", "industriesEnabled", "infraNetworksEnabled", "megaprojectsEnabled", "nationalDevelopmentEnabled", "innovationEnabled", "systemicRiskEnabled", "nationalPrioritiesEnabled", "economicGeographyEnabled", "workforceHumanCapitalEnabled", "stateCapacityEnabled", "publicFinanceEnabled", "householdsEnabled", "playerIntentExplainRoutineActions", "playerIntentExplainMode", "teamIntelligenceOsEnabled", "teamOsAuthorityLevel", "teamOsEnemyEnabled", "teamOsFullInspectionEnabled"];

/** One entry's score for a query (0 = no match: every word of the query must appear somewhere in the entry). */
export function v110ScoreEntry(entry: V110FindEntry, query: string): number {
  return v110ScorePrepared(entry, v110PrepareQuery(query));
}

/**
 * What a V10.1 rendered-markup check returns when the runner has no static renderer (the in-game LAB has none). Those checks
 * used to return true there, a silent pass; their suites now record the row with this note (raw passed: true, as before, so
 * the release check reads them as V10.1 did) and the LAB (v101SuiteRows) reports it as skipped. A function: hoisted.
 */
export function v110RenderSkipNote(): string { return 'SKIPPED: no static renderer in this runner, so the rendered markup was not checked (the plain checks before it ran).'; }

/** True for the note above (or any SKIPPED: note): such a row did not run its check. */
export function v110IsSkipNote(value: unknown): boolean { return typeof value === 'string' && /^SKIPPED:/.test(value); }

/** Walks a React element tree built from plain elements (no renderer needed) and calls `visit` on every element. */
export function v110WalkElements(node: React.ReactNode, visit: (type: string, props: Record<string, unknown>) => void): void {
  if (node === null || node === undefined || typeof node === 'boolean' || typeof node === 'string' || typeof node === 'number') return;
  if (Array.isArray(node)) { node.forEach(child => v110WalkElements(child as React.ReactNode, visit)); return; }
  if (!React.isValidElement(node)) return;
  const props = (node.props || {}) as Record<string, unknown>;
  visit(typeof node.type === 'string' ? node.type : 'component', props);
  v110WalkElements(props.children as React.ReactNode, visit);
}


export function runV110FindAnythingSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  // A check that could not run returns a text starting with SKIPPED: it is reported as skipped (passed: false, skipped: true), never as a pass.
  const check = (id: string, name: string, fn: () => true | string) => {
    try {
      const r = fn();
      if (r !== true && /^SKIPPED\b/.test(r)) results.push({ id, name, passed: false, skipped: true, detail: r });
      else results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) });
    } catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const json = (v: unknown) => JSON.stringify(v);
  const clone = (v: SaveGameData): SaveGameData => JSON.parse(JSON.stringify(v));
  const stamped = (gameVersion: string, extra: Record<string, unknown> = {}): SaveGameData => {
    const f = clone(createV95SaveFixture());
    f.metadata = { ...f.metadata, gameVersion };
    f.gameState = { ...(f.gameState as unknown as Record<string, unknown>), ...extra } as unknown as SaveGameData['gameState'];
    return f;
  };
  const gsOf = (d: SaveGameData): Record<string, unknown> => d.gameState as unknown as Record<string, unknown>;
  const index = buildV110FindIndex();
  const byId = new Map(index.map(entry => [entry.id, entry]));
  const settingEntry = (key: string) => byId.get(`setting:${key}`);
  const keys = Object.keys(DEFAULT_GAME_SETTINGS);
  const v101Rows: ReadonlyArray<V101SurfaceFlagEntry> = [
    { flags: ['showSettings'], surfaceId: 'settings_hub' },
    { flags: ['showHelp', 'showAskGameAi'], surfaceId: 'ask_game_ai' },
    { flags: ['showGameActivityLedgerDashboard', 'showActivityLedger', 'showAutoModeActivityPanel'], surfaceId: 'activity_ledger' },
    { flags: ['showHumanAutomationDashboard', 'showLiveControlCenter'], surfaceId: 'human_automation_dashboard' },
    { flags: ['showCampaignProgressionModal', 'showProgress'], surfaceId: 'campaign_progression_modal' },
    { flags: ['showApprovalDialog', 'showApprovalModal', 'showApprovalsDialog', 'showAutoModeProposalModal'], surfaceId: 'approval_dialog' },
  ];
  const matchCtx = (over: Partial<V110FindContext> = {}): V110FindContext => ({ gameMode: 'game', humanTurn: true, settings: createDefaultGameSettings() as unknown as Record<string, unknown>, facts: { shopRegion: true, competitiveMode: true, loansForPlayer: true }, ...over });

  // ---- 1. Foundations --------------------------------------------------------------------------------------------------------------
  check('v110fa_01_version', 'GAME_VERSION is the pinned build, the label follows it, a new save stamps it and the schemas stay 7.1', () => // V11.1: one pin for the whole file
    (GAME_VERSION === PINNED_BUILD && GAME_VERSION_LABEL === PINNED_BUILD_LABEL && createV95SaveFixture().metadata.gameVersion === PINNED_BUILD
      && VERSION_CONSTANTS.SAVE_SCHEMA_VERSION === '7.1' && VERSION_CONSTANTS.SETTINGS_SCHEMA_VERSION === '7.1') || `${GAME_VERSION} / ${GAME_VERSION_LABEL}`);
  check('v110fa_02_rules_stamp_unchanged', 'The rules stamp stays 1010: a new match is stamped as in V10.1 whether Find Anything is on or off', () => {
    const withFind: GameSettingsState = { ...createDefaultGameSettings(), findAnythingEnabled: true };
    const stamps = [v101RulesVersionForNewMatch({}), v101RulesVersionForNewMatch(withFind), v101RulesVersionForNewMatch({ classicRulesV100: true })];
    return (V101_RULES_VERSION === 1010 && json(stamps) === json([1010, 1010, 1000])) || json(stamps);
  });
  check('v110fa_03_whats_new', "What's New leads with V11.0 and keeps the V10.1 entry with its own label written out", () =>
    (V110_CHANGELOG[0].startsWith('V11.0 - ') && V101_CHANGELOG[0].startsWith('V10.1 - ') && V100_CHANGELOG[0].startsWith('V10.0 - ')
      && new Set(V110_CHANGELOG).size === V110_CHANGELOG.length && V110_CHANGELOG.length >= 4) || json([V110_CHANGELOG[0], V101_CHANGELOG[0]]));
  check('v110fa_04_rung_changes_nothing', 'The 11.0 rung returns the very same save (changed: false); the ladder runs it for a 10.1.0 save and changes nothing', () => {
    const v101 = stamped('10.1.0', { rulesVersion: 1010 });
    const step = migrateSaveTo1100(v101);
    const ladder = runSaveMigrationLadder(v101, '10.1.0');
    const current = runSaveMigrationLadder(v101, '11.0.0');
    return (step.data === v101 && !step.changed && ladder.data === v101 && !ladder.changed && current.data === v101 && gsOf(ladder.data).rulesVersion === 1010) || json({ step: step.changed, ladder: ladder.changed });
  });
  check('v110fa_05_v101_save_loads', 'A V10.1 save loads under V11.0 with its 1010 stamp (still a V10.1 match), upgraded, nothing fatal', () => {
    const tx = prepareSaveLoadTransaction(json(stamped('10.1.0', { rulesVersion: 1010 })));
    if (!tx.ok || !tx.data) return `not loadable: ${tx.report.fatalErrors.join(' | ')}`;
    const upgraded = v95MigrateSaveForLoad(tx.data);
    return (readRulesVersion(upgraded.data.gameState) === 1010 && isV101Match(upgraded.data.gameState) && upgraded.migrated && upgraded.data.metadata.gameVersion === PINNED_BUILD) || json({ stamp: readRulesVersion(upgraded.data.gameState), migrated: upgraded.migrated });
  });
  check('v110fa_06_old_saves_play_move_for_move', 'Real V9.7, V9.8 and V10.0 saves play the same days move for move with Find Anything on as with it off', () => {
    const wrong: string[] = [];
    Object.keys(V101FX_OLD_SAVES).forEach(name => {
      const off = JSON.parse(V101FX_OLD_SAVES[name]) as SaveGameData;
      const on = JSON.parse(V101FX_OLD_SAVES[name]) as SaveGameData;
      (on.gameSettings as unknown as Record<string, unknown>).findAnythingEnabled = true;
      const a = v101fxPlayDays(off, 2); const b = v101fxPlayDays(on, 2);
      if (a.error || b.error || json(a) !== json(b) || a.humanActions + a.rivalActions === 0) wrong.push(`${name}: ${json({ a, b })}`.slice(0, 300));
    });
    return wrong.length === 0 || wrong.join('; ');
  });
  check('v110fa_07_switch_defaults_off', 'Find Anything is on by default since UX-6 (it was off), only a real boolean changes it, and it is read with === true' /* V11.0 (SECTION 20BU): UX-6 */, () => {
    const d = createDefaultGameSettings();
    const junk = sanitizeGameSettings({ ...d, findAnythingEnabled: 'yes' } as unknown as Partial<GameSettingsState>);
    const one = sanitizeGameSettings({ ...d, findAnythingEnabled: 1 } as unknown as Partial<GameSettingsState>);
    const on = sanitizeGameSettings({ ...d, findAnythingEnabled: true });
    return (DEFAULT_GAME_SETTINGS.findAnythingEnabled === true /* V11.0 (SECTION 20BU): UX-6 */ && junk.findAnythingEnabled === true && one.findAnythingEnabled === true && on.findAnythingEnabled === true
      && v110FindAnythingOn(d) && !v110FindAnythingOn({ ...d, findAnythingEnabled: false }) && !v110FindAnythingOn({ findAnythingEnabled: 'true' }) && !v110FindAnythingOn(null) && v110FindAnythingOn({ findAnythingEnabled: true })) || json({ junk: junk.findAnythingEnabled, one: one.findAnythingEnabled });
  });
  check('v110fa_08_switch_is_a_profile_setting', 'Find Anything is a profile setting: remembered between visits, never written into or read back from a save', () => {
    const save: SaveGameData = JSON.parse(json(createV95SaveFixture()));
    (save.gameSettings as unknown as Record<string, unknown>).findAnythingEnabled = true;
    const restored = validateSaveDataCore(save).gameSettings as unknown as Record<string, unknown>;
    return (V95_PROFILE_SCOPED_SETTING_KEYS.includes('findAnythingEnabled') && !(V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes('findAnythingEnabled')
      && V99_PERSISTED_PROFILE_SETTING_KEYS.includes('findAnythingEnabled') && !('findAnythingEnabled' in restored)) || json({ restored: restored.findAnythingEnabled });
  });
  check('v110fa_09_switch_is_filed_under_its_goal', 'Q7: the switch has one hub section, under Interface & Accessibility, with no version in its title, and the catalog describes it', () => {
    const sections = SETTINGS_HUB_SECTION_INDEX.filter(s => (s.fieldKeys as readonly string[]).includes('findAnythingEnabled'));
    const catalog = SMART_CONTROLLABLE_SETTINGS_REGISTRY.find(row => row.key === 'findAnythingEnabled');
    return (sections.length === 1 && sections[0].id === V110_FIND_SECTION_ID && sections[0].tab === 'interfaceAcc' && sections[0].title === V110_FIND_SECTION_TITLE
      && !/v\d|new in/i.test(sections[0].title) && Boolean(catalog) && catalog!.label === V110_FIND_LABEL && catalog!.defaultValue === true /* V11.0 (SECTION 20BU): UX-6 */ && isV110SettingKeyName('findAnythingEnabled')) || json({ sections: sections.map(s => s.id), catalog: Boolean(catalog) });
  });
  check('v110fa_10_suite_registered', 'v110fa is registered once, quick tier, after the V10.1 suites, and the suite manifest is whole', () => {
    const ids = V95_EXISTING_SUITES.map(s => s.id);
    const spec = V95_EXISTING_SUITES.filter(s => s.id === 'v110fa');
    const problems = v101CheckSuiteManifest(V95_EXISTING_SUITES);
    return (spec.length === 1 && spec[0].tier === 'quick' && spec[0].label.startsWith('V11.0 ') && ids.indexOf('v110fa') > ids.indexOf('v101en') && json(V110_SUITE_IDS) === json(['v110fa'])
      && V101_SUITE_MANIFEST.some(([fn, where]) => fn === 'runV110FindAnythingSelfTests' && where === 'v110fa') && problems.length === 0) || json({ spec: spec.length, problems });
  });

  // ---- 2. Q4: an id for every window (the walk over the map's surface ids) -----------------------------------------------------
  check('v110fa_11_map_surfaces_kept', 'Walk: all 61 surfaces of the map are still in the registry, each with its id', () => {
    const missing = V110_MAP_SURFACE_IDS.filter(id => !UI_SURFACE_REGISTRY[id] || UI_SURFACE_REGISTRY[id].id !== id);
    return (V110_MAP_SURFACE_IDS.length === 61 && missing.length === 0) || `missing: ${missing.join(', ')}`;
  });
  check('v110fa_12_map_windows_have_ids', 'Walk: all 28 windows the map found without an id have one (27 new, and the Ask drawer keeps ask_game_ai); Find Anything has its own', () => {
    const resolved = V110_MAP_WINDOW_IDS.map(id => V110_MAP_WINDOW_ID_ALIASES[id] || id);
    const missing = resolved.filter(id => !UI_SURFACE_REGISTRY[id]);
    const added = Object.keys(v110SurfaceRegistryAdditions());
    const clash = added.filter(id => V110_MAP_SURFACE_IDS.includes(id));
    return (V110_MAP_WINDOW_IDS.length === 28 && missing.length === 0 && added.length === 28 && added.includes('find_anything') && clash.length === 0
      && Object.keys(UI_SURFACE_REGISTRY).length === 61 + 28 + Object.keys(v114SurfaceRegistryAdditions()).length /* V11.0 (SECTION 20BP): + What's in the game */ + Object.keys(v115SurfaceRegistryAdditions()).length /* V11.0 (SECTION 20BR): + the side panel */) || json({ missing, added: added.length, clash, total: Object.keys(UI_SURFACE_REGISTRY).length });
  });
  check('v110fa_13_unused_ids_marked', 'The 8 ids nothing in V10.1 opens are kept and marked "not used in V10.1"; Find Anything never offers them', () => {
    const unmarked = V110_UNUSED_SURFACE_IDS.filter(id => !UI_SURFACE_REGISTRY[id] || UI_SURFACE_REGISTRY[id].note !== V110_UNUSED_SURFACE_NOTE);
    const marked = Object.keys(UI_SURFACE_REGISTRY).filter(id => UI_SURFACE_REGISTRY[id].note === V110_UNUSED_SURFACE_NOTE);
    const offered = index.filter(entry => entry.surfaceId && V110_UNUSED_SURFACE_IDS.includes(entry.surfaceId)).map(entry => entry.id);
    return (V110_UNUSED_SURFACE_IDS.length === 8 && unmarked.length === 0 && marked.length === 8 && offered.length === 0) || json({ unmarked, marked: marked.length, offered });
  });
  check('v110fa_14_table_off_is_v101', 'With Find Anything off the surface manager gets V10.1\'s table (the very same array) and the very same interface state', () => {
    const ui = { showHelp: true };
    return (v110SurfaceFlagTable(v101Rows, false) === v101Rows && v110SyncState(ui, { findAnythingEnabled: false }) === ui && v110SyncState(ui, null) === ui
      && json(v110SyncState(ui, { findAnythingEnabled: true })) === json({ showHelp: true, v110SurfaceIds: true })) || 'off is not V10.1';
  });
  check('v110fa_15_table_on_splits_shared_ids', 'With it on, each of the 5 shared ids keeps one window: Help, Progress, Live Control Center and the Auto Mode panel get their own rows; the approval id keeps its one live window', () => {
    const on = v110SurfaceFlagTable(v101Rows, true);
    const rowOf = (flag: string) => on.filter(row => row.flags.includes(flag)).map(row => row.surfaceId);
    const want: Array<[string, string]> = [['showHelp', 'help_shortcuts_modal'], ['showAskGameAi', 'ask_game_ai'], ['showProgress', 'progress_dashboard'], ['showCampaignProgressionModal', 'campaign_progression_modal'],
      ['showLiveControlCenter', 'live_control_center'], ['showHumanAutomationDashboard', 'human_automation_dashboard'], ['showAutoModeActivityPanel', 'auto_mode_activity_panel'], ['showGameActivityLedgerDashboard', 'activity_ledger'],
      ['showAutoModeProposalModal', 'approval_dialog'], ['showAdvancedLoans', 'advanced_loans_modal'], ['showFindAnything', 'find_anything'], ['showSettings', 'settings_hub']];
    const wrong = want.filter(([flag, id]) => json(rowOf(flag)) !== json([id]));
    return (wrong.length === 0 && V110_SHARED_SURFACE_SPLITS.length === 5 && on.length === v101Rows.length + 4 + V110_TRACKED_WINDOW_ROWS.length) || json({ wrong, rows: on.length });
  });
  check('v110fa_16_manager_follows_the_split', 'A surface manager given the V11.0 table opens Help as help_shortcuts_modal (and as ask_game_ai without it), and Escape clears the right flag', () => {
    const sink = v101SurfaceFlagSink.current;
    try {
      const a = new GlobalUISurfaceManager();
      a.syncWithUIState({ showHelp: true, v110SurfaceIds: true });
      const withIds = a.getState().activeBlockingModal;
      const patch = v101EscapeFlagPatch('help_shortcuts_modal', V110_ESCAPE_FLAGS.help_shortcuts_modal, { showHelp: true });
      const b = new GlobalUISurfaceManager();
      b.syncWithUIState({ showHelp: true });
      const without = b.getState().activeBlockingModal;
      return (withIds === 'help_shortcuts_modal' && without === 'ask_game_ai' && json(patch) === json({ showHelp: false })) || json({ withIds, without, patch });
    } finally { v101SurfaceFlagSink.current = sink; }
  });
  check('v110fa_17_escape_and_stacking_ids', 'Every id Escape can close in the V11.0 table is a registry id, and a split window reads its stacking from its own id only while Find Anything is on', () => {
    const on = v110SurfaceFlagTable(v101Rows, true);
    const bad = Object.entries(V110_ESCAPE_FLAGS).filter(([id, flag]) => !UI_SURFACE_REGISTRY[id] || !on.some(row => row.surfaceId === id && row.flags.includes(flag)));
    const ids = [v110WindowSurfaceId('help_shortcuts_modal', null), v110WindowSurfaceId('help_shortcuts_modal', { findAnythingEnabled: true }), v110WindowSurfaceId('progress_dashboard', {}),
      v110WindowSurfaceId('live_control_center', { findAnythingEnabled: true }), v110WindowSurfaceId('auto_mode_activity_panel', {}), v110WindowSurfaceId('travel_modal', {})];
    return (bad.length === 0 && json(ids) === json(['ask_game_ai', 'help_shortcuts_modal', 'campaign_progression_modal', 'live_control_center', 'activity_ledger', 'travel_modal'])) || json({ bad, ids });
  });

  // ---- 3. The walk over every setting, section, shortcut and LAB card ------------------------------------------------------------
  check('v110fa_18_every_setting_indexed', 'Walk: each of the map\'s 599 settings and the new switch has exactly one entry, and every key of DEFAULT_GAME_SETTINGS is covered', () => {
    const settingIds = index.filter(entry => entry.kind === 'setting').map(entry => entry.settingKey || '');
    const missing = [...V110_MAP_SETTING_KEYS, 'findAnythingEnabled'].filter(key => settingIds.filter(id => id === key).length !== 1);
    const uncovered = keys.filter(key => !settingIds.includes(key));
    return (V110_MAP_SETTING_KEYS.length === 599 && keys.length === 600 + V113_SETTING_KEYS.length /* V11.0 (SECTION 20BN): + the Settings layers switch */ + V114_SETTING_KEYS.length /* V11.0 (SECTION 20BP): + What's in the game */ + V115_SETTING_KEYS.length /* V11.0 (SECTION 20BR): + the side panel */ + V116_SETTING_KEYS.length /* V11.0 (SECTION 20BU): + the classic switch */ + 1 /* V11.3: + the Atlas switch */ + 1 /* V11.5: + the contested rules */ + 1 /* V12.0: + the safety check */ && missing.length === 0 && uncovered.length === 0 && settingIds.length === keys.length) || json({ missing: missing.slice(0, 10), uncovered });
  });
  check('v110fa_19_every_setting_found_by_key', 'Every one of the 600 settings is the first result when you type its key', () => {
    const wrong = keys.filter(key => { const top = v110FindSearch(index, key, 5)[0]; return !top || top.entry.id !== `setting:${key}`; });
    return wrong.length === 0 || `${wrong.length} keys not first: ${wrong.slice(0, 12).join(', ')}`;
  });
  check('v110fa_20_every_setting_found_by_label', 'Every one of the 600 settings is in the results when you type its label (every label the game gives it)', () => {
    const wrong: string[] = [];
    keys.forEach(key => v110SettingLabels(key).forEach(label => { if (!v110FindSearch(index, label, 100000).some(hit => hit.entry.id === `setting:${key}`)) wrong.push(`${key} (${label})`); }));
    return wrong.length === 0 || `${wrong.length}: ${wrong.slice(0, 10).join(', ')}`;
  });
  check('v110fa_21_the_settings_search_misses_are_found', 'The 29 settings the settings hub\'s own search misses are each found by key (first) and by label (in the top 10)', () => {
    const wrong = V110_SETTINGS_SEARCH_MISSES.filter(key => {
      const byKey = v110FindSearch(index, key, 5)[0];
      const byLabel = v110FindSearch(index, v110SettingLabels(key)[0], 10).some(hit => hit.entry.id === `setting:${key}`);
      return !byKey || byKey.entry.id !== `setting:${key}` || !byLabel;
    });
    return (V110_SETTINGS_SEARCH_MISSES.length === 29 && wrong.length === 0) || `${V110_SETTINGS_SEARCH_MISSES.length} listed; wrong: ${wrong.join(', ')}`;
  });
  check('v110fa_22_no_control_says_so', 'A setting with no control of its own says so in its result, one behind another switch names that switch, and an inactive one says it has no effect', () => {
    const verdictKeys = Object.keys(V110_SETTING_VERDICTS);
    const silent = verdictKeys.filter(key => { const note = settingEntry(key)?.note || ''; return !/No control of its own|Kept by the game|Not a switch/.test(note); });
    const parents = Object.keys(V110_SETTING_PARENTS).filter(key => !/Shown when .+ (is|are) on\./.test(settingEntry(key)?.note || ''));
    const inert = [...V99_INERT_SETTINGS, ...V101_INERT_SETTINGS].filter(row => !/No effect in this version/.test(settingEntry(row.key)?.note || '')).map(row => row.key);
    const nowhere = index.filter(entry => entry.kind === 'setting' && entry.route.kind === 'none' && !entry.note).map(entry => entry.id);
    return (verdictKeys.length >= 50 && silent.length === 0 && parents.length === 0 && inert.length === 0 && nowhere.length === 0) || json({ silent, parents: parents.slice(0, 5), inert, nowhere });
  });
  check('v110fa_23_every_section_indexed', 'Walk: all 87 sections of the map and the new Find Anything section are results that open on their own tab', () => {
    const wanted = [...V110_MAP_SECTION_IDS, V110_FIND_SECTION_ID];
    const wrong = wanted.filter(id => { const e = byId.get(`section:${id}`); return !e || e.route.kind !== 'settings' || e.route.section !== id; });
    return (V110_MAP_SECTION_IDS.length === 87 && wrong.length === 0) || `wrong: ${wrong.join(', ')}`;
  });
  check('v110fa_24_every_surface_findable', 'Walk: every map surface (but the 8 unused) and every map window is the target of at least one result', () => {
    const targets = new Set(index.map(entry => entry.surfaceId).filter((id): id is string => Boolean(id)));
    const surfaces = V110_MAP_SURFACE_IDS.filter(id => !V110_UNUSED_SURFACE_IDS.includes(id) && !targets.has(id));
    const windows = V110_MAP_WINDOW_IDS.map(id => V110_MAP_WINDOW_ID_ALIASES[id] || id).filter(id => !targets.has(id));
    return (surfaces.length === 0 && windows.length === 0) || json({ surfaces, windows });
  });
  check('v110fa_25_every_shortcut_indexed', 'Walk: the 17 shortcut groups of the map are results', () => {
    const missing = V110_MAP_SHORTCUT_IDS.filter(id => !index.some(entry => entry.kind === 'shortcut' && entry.shortcutId === id));
    return (V110_MAP_SHORTCUT_IDS.length === 17 && missing.length === 0) || `missing: ${missing.join(', ')}`;
  });
  check('v110fa_26_every_lab_card_indexed', 'Walk: the 48 LAB cards of the map are results that open through the card itself, with the LAB\'s own titles', () => {
    const missing = V110_MAP_LAB_CARD_IDS.filter(id => { const e = byId.get(`lab:${id}`); return !e || e.route.kind !== 'lab' || e.route.cardId !== id; });
    const titles = V110_LAB_CARDS.filter(card => byId.get(`lab:${card.id}`)?.title !== card.title).map(card => card.id);
    return (V110_MAP_LAB_CARD_IDS.length === 48 && V110_LAB_CARDS.length === 48 && missing.length === 0 && titles.length === 0) || json({ missing, titles });
  });
  check('v110fa_27_routes_are_real', 'Every route names a real tab and section, a real handler, a real LAB card, and only flags the surface manager or the play screen already use', () => {
    const sectionIds = new Set([...SETTINGS_HUB_SECTION_INDEX.map(s => s.id), V110_BALANCE_LAB_SECTION.id]);
    const sink = v101SurfaceFlagSink.current;
    let table: ReadonlyArray<V101SurfaceFlagEntry> = [];
    try { new GlobalUISurfaceManager().syncWithUIState({ v110SurfaceIds: true }); table = v101SurfaceFlagSink.current || []; } finally { v101SurfaceFlagSink.current = sink; }
    if (table.length < 50) return `the V11.0 table has ${table.length} rows`;
    const knownFlags = new Set([...table.flatMap(row => row.flags), ...V99_MATCH_DIALOG_FLAGS,
      'experienceLayer', 'settingsActiveTab', 'showIntentAllActions', 'showIntentChangeGoal', 'showIntentGoalPlanner', 'showIntentPath', 'showIntentWhyThese', 'showSettingsViewFiltersPanel',
      'showQuickActionsCustomizer', 'showGuardianAiCenter', 'showAiCommandCenterModal', 'showSaveLoadModal', 'showGameActivityLedgerDashboard', 'showDeveloperDiagnostics', 'showOverseerDashboard',
      'showAuditorDashboard', 'showHumanAutomationDashboard', 'showCoPilotModal', 'showCoPilotRecommendationsModal', 'showAutoModeActivityPanel', 'showStrategyPlannerModal', 'showAutoModeDiagnosticsDrawer']);
    const bad: string[] = [];
    [...index, v110AskEntry('x')].forEach(entry => {
      const r = entry.route;
      if (r.kind === 'settings' && (!SETTINGS_HUB_TAB_ORDER.includes(r.tab) || (r.section && !sectionIds.has(r.section)))) bad.push(entry.id);
      if (r.kind === 'ui' && Object.keys(r.patch).some(flag => !knownFlags.has(flag))) bad.push(`${entry.id}:${Object.keys(r.patch).join('+')}`);
      if (r.kind === 'call' && !V110_FIND_CALLS.includes(r.call)) bad.push(entry.id);
      if (r.kind === 'lab' && !V110_LAB_CARDS.some(card => card.id === r.cardId)) bad.push(entry.id);
    });
    const ids = index.map(entry => entry.id);
    return (bad.length === 0 && new Set(ids).size === ids.length) || json({ bad: bad.slice(0, 10), duplicates: ids.length - new Set(ids).size });
  });

  // ---- 4. Ranking, Ask and availability ------------------------------------------------------------------------------------------------
  check('v110fa_28_ranking_is_deterministic', 'The same query gives the same list every time; the everyday words land on the window or action itself', () => {
    const top = (q: string) => (v110FindSearch(index, q)[0]?.entry.id || '');
    const twice = ['travel', 'loan', 'sound', 'ai', 'save'].every(q => json(v110FindSearch(index, q).map(h => h.entry.id)) === json(v110FindSearch(buildV110FindIndex(), q).map(h => h.entry.id)));
    const want: Array<[string, string]> = [['travel', 'screen:travel_modal'], ['end turn', 'action:end_turn'], ['challenges', 'screen:challenges_modal'], ['workshop', 'screen:workshop_modal'],
      ['settings', 'screen:settings_hub'], ['ctrl+s', 'shortcut:ctrl-s'], ['find anything', 'section:interface.findAnything'], ['findAnythingEnabled', 'setting:findAnythingEnabled'],
      ['loan', 'screen:advanced_loans_modal'], ['map', 'action:toggle_map'], ['rival', 'screen:intel_rivals'], ['text size', 'action:text_size'], ['co-pilot', 'screen:copilot_console']];
    const wrong = want.filter(([q, id]) => top(q) !== id).map(([q]) => `${q} -> ${top(q)}`);
    return (twice && wrong.length === 0) || json({ twice, wrong });
  });
  check('v110fa_29_ask_is_a_result', 'Ask is a result: a question comes first as "Ask the game", other text offers it last, an empty box shows the suggestions instead', () => {
    const question = v110FindSearch(index, 'How do I make money fast?');
    const plain = v110FindSearch(index, 'market');
    const empty = v110FindSearch(index, '');
    return (question[0].entry.kind === 'ask' && question[0].entry.route.kind === 'ask' && question[0].entry.route.query === 'How do I make money fast?'
      && plain[plain.length - 1].entry.kind === 'ask' && plain[0].entry.kind !== 'ask' && !empty.some(h => h.entry.kind === 'ask')
      && json(empty.map(h => h.entry.id)) === json(V110_FIND_SUGGESTED)) || json({ q: question[0].entry.id, last: plain[plain.length - 1].entry.id, empty: empty.length });
  });
  check('v110fa_30_availability_says_why', 'A result that cannot open now says why: no match yet, not your turn, a switch that is off (then it offers that switch), the guided first match', () => {
    const travel = byId.get('screen:travel_modal')!; const shop = byId.get('screen:shop_modal')!; const help = byId.get('screen:help_shortcuts_modal')!;
    const menu = v110FindAvailability(travel, matchCtx({ gameMode: 'menu' }));
    const rival = v110FindAvailability(travel, matchCtx({ humanTurn: false }));
    const off = v110FindAvailability(shop, matchCtx());
    const firstRun = v110FindAvailability(travel, matchCtx({ firstRunVisible: id => id !== 'travel' }));
    const ask = v110FindAvailability(v110AskEntry('why?'), matchCtx({ gameMode: 'menu' }));
    const end = v110FindAvailability(byId.get('screen:settings_hub')!, matchCtx({ gameMode: 'end' }));
    const okHelp = v110FindAvailability(help, matchCtx({ gameMode: 'menu' }));
    const shopRoute = off.fallback && off.fallback.kind === 'settings' ? off.fallback.field : '';
    return (!menu.available && menu.reason === V110_FIND_REASONS.match && !rival.available && rival.reason === V110_FIND_REASONS.humanTurn && !off.available && /Off: switch on/.test(off.reason)
      && shopRoute === 'equipmentShopEnabled' && !firstRun.available && firstRun.reason === V110_FIND_REASONS.firstRun && !ask.available && !end.available && okHelp.available
      && v110FindAvailability(travel, matchCtx()).available) || json({ menu, rival, off, firstRun, end: end.reason, help: okHelp.available });
  });
  check('v110fa_31_router_uses_the_buttons_calls', 'Opening a result goes through the game\'s own handlers: interface flags, navigateToSettings, the named call, the LAB card\'s onOpen, the Ask box', () => {
    const log: string[] = [];
    const calls = Object.fromEntries(V110_FIND_CALLS.map(c => [c, () => { log.push(`call:${c}`); }])) as unknown as Record<V110FindCall, () => void>;
    const router: V110FindRouter = {
      updateUiState: patch => log.push(`ui:${json(patch)}`),
      navigateToSettings: (tab, section, options) => log.push(`settings:${tab}:${section || ''}:${options?.fieldKey || ''}`),
      setExperienceLayer: layer => log.push(`layer:${layer}`),
      calls,
      labEntries: () => [{ id: 'a', group: 'ai_engine', title: 'A', description: '', onOpen: () => log.push('lab:a') }, { id: 'b', group: 'ai_engine', title: 'B', description: '', onOpen: () => log.push('lab:b'), available: false, unavailableReason: 'needs B' }],
      ask: q => log.push(`ask:${q}`),
      notify: m => log.push(`notify:${m}`),
      afterPaint: fn => fn(),
      scrollTo: sel => { log.push(`scroll:${sel}`); return sel === '#here'; },
      press: sel => { log.push(`press:${sel}`); return true; },
    };
    v110RunRoute({ kind: 'ui', patch: { showTravelModal: true } }, router);
    v110RunRoute(byId.get('setting:totalDays')!.route, router);
    v110RunRoute({ kind: 'call', call: 'endTurn' }, router);
    v110RunRoute({ kind: 'lab', cardId: 'a' }, router);
    v110RunRoute({ kind: 'lab', cardId: 'b' }, router);
    v110RunRoute({ kind: 'ask', query: 'why?' }, router);
    v110RunRoute({ kind: 'layer', layer: 'intelligence', anchor: '#gone', ask: 'fallback?' }, router);
    v110RunRoute({ kind: 'settings', tab: 'home', press: '[data-testid="x"]' }, router);
    const totalDays = byId.get('setting:totalDays')!.route;
    const want = [`ui:${json({ showTravelModal: true, showFindAnything: false })}`, `ui:${json({ showFindAnything: false })}`,
      `settings:${totalDays.kind === 'settings' ? `${totalDays.tab}:${totalDays.section}` : ''}:totalDays`, `ui:${json({ showFindAnything: false })}`, 'call:endTurn',
      `ui:${json({ showFindAnything: false })}`, 'lab:a', `ui:${json({ showFindAnything: false })}`, 'notify:needs B', `ui:${json({ showFindAnything: false })}`, 'ask:why?',
      `ui:${json({ showFindAnything: false })}`, 'layer:intelligence', 'scroll:#gone', 'ask:fallback?', `ui:${json({ showFindAnything: false })}`, 'settings:home::', 'press:[data-testid="x"]'];
    return json(log) === json(want) || json(log);
  });
  check('v110fa_32_dialog_is_a_combobox_in_a_dialog', 'The dialog is a labelled modal dialog; the box is a combobox that controls a listbox, points at the active option, and a live region reads the count', () => {
    const res = v110FindResults(index, 'market', matchCtx());
    const el = V110FindAnythingView({ query: 'market', results: res, activeIndex: 1, status: v110FindStatus(res, 'market'), theme: { card: '', border: '', input: '', buttonSecondary: '', shadow: '' }, zIndex: 605,
      dialogProps: { role: 'dialog', 'aria-modal': true, 'aria-labelledby': v101DialogTitleId('find_anything') }, onQuery: () => undefined, onKeyDown: () => undefined, onPick: () => undefined, onHover: () => undefined, onClose: () => undefined });
    const found: Array<{ type: string; props: Record<string, unknown> }> = [];
    v110WalkElements(el, (type, props) => found.push({ type, props }));
    const dialog = found.find(f => f.props.role === 'dialog');
    const heading = found.find(f => f.type === 'h2');
    const box = found.find(f => f.props.role === 'combobox');
    const list = found.find(f => f.props.role === 'listbox');
    const options = found.filter(f => f.props.role === 'option');
    const live = found.find(f => f.props.role === 'status');
    return (Boolean(dialog && heading && box && list && live) && dialog!.props['aria-modal'] === true && dialog!.props['aria-labelledby'] === heading!.props.id
      && box!.props['aria-controls'] === list!.props.id && box!.props['aria-activedescendant'] === v110FindOptionId(1) && box!.props['aria-expanded'] === true
      && options.length === res.length && options.filter(o => o.props['aria-selected'] === true).length === 1 && options[1].props.id === v110FindOptionId(1)
      && !found.some(f => f.type === 'component') && /result/.test(String(live!.props.children))) || json({ dialog: Boolean(dialog), options: options.length, live: live ? String(live.props.children) : null });
  });
  check('v110fa_33_keyboard_moves_through_the_list', 'Down and Up wrap round the list; Page Down and Page Up jump five and stop at the ends; an empty list stays at 0', () => {
    const steps = [v110FindKeyStep('ArrowDown', 0, 3), v110FindKeyStep('ArrowDown', 2, 3), v110FindKeyStep('ArrowUp', 0, 3), v110FindKeyStep('PageDown', 1, 4), v110FindKeyStep('PageUp', 2, 9),
      v110FindKeyStep('PageDown', 2, 40), v110FindKeyStep('ArrowDown', 0, 0), v110FindKeyStep('x', 7, 3)];
    return json(steps) === json([1, 0, 2, 3, 0, 7, 0, 2]) || json(steps);
  });
  check('v110fa_34_ctrl_k_follows_the_switch', 'Q5: Ctrl/⌘+K (not with Shift or Alt) is Find Anything\'s key; the Ask drawer keeps Ctrl/⌘+K only while Find Anything is off', () => {
    const keysOk = v110IsFindKey({ key: 'k', ctrlKey: true }) && v110IsFindKey({ key: 'K', metaKey: true }) && !v110IsFindKey({ key: 'k', ctrlKey: true, shiftKey: true })
      && !v110IsFindKey({ key: 'k', ctrlKey: true, altKey: true }) && !v110IsFindKey({ key: 'k' }) && !v110IsFindKey({ key: 's', ctrlKey: true });
    const ask = [v110AskDrawerKeyActive({ askGameAiUiEnabled: true }), v110AskDrawerKeyActive({ askGameAiUiEnabled: true, findAnythingEnabled: true }), v110AskDrawerKeyActive({}), v110AskDrawerKeyActive({ findAnythingEnabled: true })];
    return (keysOk && json(ask) === json([true, false, false, false])) || json({ keysOk, ask });
  });
  check('v110fa_35_no_clock_no_random', 'Find Anything reads no clock and draws no random number: its functions name none, and searching leaves every random stream where it was', () => {
    const fns: Array<(...args: never[]) => unknown> = [buildV110FindIndex, v110FindSearch, v110ScoreEntry, v110FindAvailability, v110RunRoute, v110SurfaceFlagTable, v110SettingRoute, v110SettingNote, migrateSaveTo1100];
    const text = fns.map(fn => String(fn)).join('\n');
    if (!/v110Normalize|v110FindSearch|kind/.test(text)) return 'SKIPPED: the function text is not readable in this build';
    const banned = ['Math.random', 'Date.now', 'performance.now', 'new Date(', 'drawGameplayRandom', 'createSeededRng'].filter(word => text.includes(word));
    const before = json(captureRngState());
    v110FindSearch(buildV110FindIndex(), 'travel'); v110FindResults(index, 'loans', matchCtx());
    return (banned.length === 0 && json(captureRngState()) === before) || json({ banned, rng: json(captureRngState()) === before });
  });
  check('v110fa_36_find_switch_is_findable_and_off', 'Find Anything itself is findable (by "find", "search", "ctrl k" and its key), and with it off the hook renders nothing and listens to no key (it is on by default since UX-6)' /* V11.0 (SECTION 20BU): UX-6 */, () => {
    const tops = ['find anything', 'ctrl k', 'findAnythingEnabled'].map(q => v110FindSearch(index, q, 3).map(h => h.entry.id));
    const ok = tops[0].includes('section:interface.findAnything') && tops[1].includes('shortcut:ctrl-k') && tops[2][0] === 'setting:findAnythingEnabled';
    return (ok && !v110FindAnythingOn({ ...createDefaultGameSettings(), findAnythingEnabled: false }) && v110FindAnythingOn(createDefaultGameSettings()) /* V11.0 (SECTION 20BU): UX-6 */) || json(tops);
  });
  check('v110fa_37_suggestions_and_status', 'The empty box shows the ten everyday results, the live region counts results, and "nothing matches" offers Ask', () => {
    const empty = v110FindResults(index, '', matchCtx());
    const none = v110FindResults(index, 'zzqqxx', matchCtx());
    return (empty.length === 10 && /10 suggestions/.test(v110FindStatus(empty, '')) && none.length === 1 && none[0].entry.kind === 'ask' && /Nothing matches/.test(v110FindStatus(none, 'zzqqxx'))) || json({ empty: empty.length, none: none.map(r => r.entry.id) });
  });

  // ---- 5. Q8: skipped is skipped -----------------------------------------------------------------------------------------------------------
  check('v110fa_38_lab_counts_skips_as_skipped', 'Q8: the LAB list marks a row that did not run as skipped (never a pass) and counts it apart from passes and failures', () => {
    const rows = v101SuiteRows([{ id: 'a', name: 'a', passed: true, detail: '' }, { id: 'b', name: 'b', passed: true, detail: 'SKIPPED: no renderer' }, { id: 'c', name: 'c', passed: false, detail: 'no' }, { id: 'd', name: 'd', status: 'skipped' }]);
    const totals = v110LabTotals(rows);
    return (rows[1].skipped === true && rows[1].passed === false && rows[3].skipped === true && rows[0].skipped !== true && json(totals) === json({ total: 4, passed: 1, skipped: 2, failed: 1 })
      && v110RowSkipped({ detail: ' SKIPPED: x' }) && !v110RowSkipped({ detail: 'skip vs error' })) || json({ rows, totals });
  });
  check('v110fa_39_async_skip_row_is_skipped', 'Q8: when a turn is running the LAB\'s async suites are not started, and their one row says skipped (not passed)', () => {
    const row = v110LabAsyncSkipRow();
    const lab = v110LabTotals([row]);
    return (row.skipped === true && row.passed === false && /^SKIPPED/.test(row.detail) && row.id === 'gi-async:skipped' && lab.skipped === 1 && lab.passed === 0 && lab.failed === 0) || json(row);
  });
  check('v110fa_40_render_skips_are_reported', 'Q8: without a static renderer the V10.1 rendered-markup checks say SKIPPED instead of passing silently, and the LAB counts them as skipped', () => {
    const g = globalThis as { __v101RenderStatic?: unknown };
    const saved = g.__v101RenderStatic;
    let rows: V9SelfTestResult[] = [];
    try { delete g.__v101RenderStatic; rows = v101SuiteRows(runIsolatedSuite(() => runV101WorldSelfTests())); }
    finally { if (saved !== undefined) g.__v101RenderStatic = saved; }
    const skipped = rows.filter(r => r.skipped === true);
    const failed = rows.filter(r => !r.passed && r.skipped !== true);
    const marked = v110MarkSourceScanSkips([{ id: 'v99ps_e51_x', name: 'scan', passed: true, detail: '' }, { id: 'v99ps_e510', name: 'other', passed: true, detail: '' }], ['v99ps_e51']);
    return (skipped.length >= 5 && failed.length === 0 && skipped.every(r => !r.passed && v110IsSkipNote(r.detail)) && marked[0].skipped === true && marked[1].skipped !== true && v110IsSkipNote(v110RenderSkipNote()))
      || json({ skipped: skipped.length, failed: failed.map(r => r.id), marked });
  });
  check('v110fa_41_map_walk_complete', 'The walk covers the whole map: 61 surfaces, 28 windows, 87 sections, 599 settings, 17 shortcuts and 48 LAB cards, each present in the game', () => {
    const counts = [V110_MAP_SURFACE_IDS.length, V110_MAP_WINDOW_IDS.length, V110_MAP_SECTION_IDS.length, V110_MAP_SETTING_KEYS.length, V110_MAP_SHORTCUT_IDS.length, V110_MAP_LAB_CARD_IDS.length];
    const sectionIds = new Set([...SETTINGS_HUB_SECTION_INDEX.map(s => s.id), V110_BALANCE_LAB_SECTION.id]);
    const gone = [...V110_MAP_SECTION_IDS.filter(id => !sectionIds.has(id)), ...V110_MAP_SETTING_KEYS.filter(key => !(key in DEFAULT_GAME_SETTINGS))];
    return (json(counts) === json([61, 28, 87, 599, 17, 48]) && gone.length === 0) || json({ counts, gone: gone.slice(0, 10) });
  });
  return results;
}

