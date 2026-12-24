// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { AI_DIFFICULTY_PROFILES } from '../data/regions-challenges-goods';
import { type CoPilotExplainMode } from '../data/types';
import { DEFAULT_GAME_SETTINGS } from '../data/default-settings';
import { WIN_METRIC_LABELS, WIN_METRIC_OPTIONS } from '../core/helpers';
import { type GameSettingsState } from '../saves/save-load-replay';
import { SETTINGS_HUB_SECTION_INDEX } from '../assistants/guardian';
import { type GameTheme, type SettingsHubTabId } from '../assistants/strategy-planner';
import { TEAM_OS_AUTHORITY_META, type TeamOSAuthorityLevel } from '../advice/team-intelligence';
import { applyLearningEvent, LEARNING_MODE_OPTIONS, type LearningMode, sanitizeLearningState } from './guided-learning';
import { isReducedMotionPreference, resolveVisualMode, sanitizeSoundVolume } from './map-motion-sound';
import { SIMPLE_SETTINGS, type SimpleSettingDescriptor } from './first-run';
import { RIVAL_TURN_PACE_OPTIONS, V99_CLASSIC_TOGGLE_ROWS, V99_FEATURE_TOGGLE_ROWS, V99_SETTINGS_HUB_SECTION_TITLE } from '../data/foundations-v99';
import { V99AskAgainRow, v99InertSettingReason, V99NoEffectChip } from './play-screen-v99';
import { V100_CLASSIC_TOGGLE_ROWS, V100_FEATURE_TOGGLE_ROWS, V100_SETTINGS_HUB_SECTION_TITLE } from '../data/foundations-v100';
import { V101_CLASSIC_TOGGLE_ROWS, V101_FEATURE_TOGGLE_ROWS, V101_SETTINGS_HUB_SECTION_TITLE } from '../data/foundations-v101';
import { V101_RULE_LOCK_REASON, v101GameLengthLabel, V101RuleLockNote } from '../rules/match-rules-and-endings';
import { V101TextScaleControl } from './play-screen-v101';
import { V110_BALANCE_LAB_SECTION, V110_SETTING_VERDICTS } from './find-anything';
import { V113_GROUP_TAB, v113SettingLabel } from './find-anything-words';
import { V116_UI, v116OnClass } from './one-look';
import { v116EssentialsClassicRow } from './switch-over';
// </imports>
// ============================================================================
// SECTION 20BN: V11.0 SETTINGS LAYERS — ESSENTIALS, FIVE GOAL GROUPS, ONE HOME PER SETTING (UX-3)
// ============================================================================
// Package UX-3. Off by default: one profile setting, settingsLayersEnabled, read with === true. Off = Settings exactly as V11.0
// delivered it after UX-2 (plus this switch's own row). On:
//   ⭐ Essentials   Settings opens on the 12 choices most players want (V113EssentialsPage); the Simple view's place.
//   five groups    🎮 Match & rules · 🤖 Your rival · 👥 Teams & automation · 🧭 Help, screen & sound · 🔬 Records & tools
//                  replace the 11 tabs. Every existing section is drawn as it is; only WHICH sections show follows the group
//                  (V113_SECTION_GROUP, map §6). The settings search still searches everything and shows each hit in its home.
//   one home       every setting has exactly one home (V113_HOME_KEYS, map §7): a control homed elsewhere is not drawn at its
//                  old place (V113Hub.keep), a block of controls homed elsewhere is drawn in its home (V113Hub.place), and a
//                  setting whose control lived outside Settings (a window, the LAB, the Intelligence tab) gets a row in its home
//                  that writes through the same call that control makes (V113_ROWS).
//   gates          Teams & automation shows its master switch and the three solo automation sections (Auto Mode, Human Player
//                  Automation, Priority Resolution) until a Team Mode match runs or teamCompetitiveAiEnabled is on.
//   inactive       the 20 settings with no effect in this version, and deterministicRngActive (nothing reads it), show only with
//                  "Show inactive" on.
//   presets only   the settings with no control of their own are listed read-only, with their current value ("Set by presets").
// Keys, defaults, scopes and saved values never change; how a match plays never changes (rules stamp 1010). Nothing here
// reads the clock or draws a random number. Suite v113sl (runV113SettingsLayersSelfTests).
// ============================================================================

export type V113GroupId = 'essentials' | 'match' | 'rival' | 'teams' | 'help' | 'tools';
export interface V113Group { id: V113GroupId; icon: string; label: string; goal: string }
export const V113_GROUPS: readonly V113Group[] = [
  { id: 'essentials', icon: '⭐', label: 'Essentials', goal: 'The 12 choices most players want. Everything else is one click away.' },
  { id: 'match', icon: '🎮', label: 'Match & rules', goal: 'How a match plays: length, goal, actions, challenges, money, regions and content.' },
  { id: 'rival', icon: '🤖', label: 'Your rival', goal: 'How strong your rival is, how it thinks and what it remembers.' },
  { id: 'teams', icon: '👥', label: 'Teams & automation', goal: 'Team Mode, AI teammates, automation and oversight.' },
  { id: 'help', icon: '🧭', label: 'Help, screen & sound', goal: 'Guidance, assistants, look, sound, accessibility and layout.' },
  { id: 'tools', icon: '🔬', label: 'Records & tools', goal: 'Replays, records, diagnostics, balance tools and the reference library.' },
];
export const V113_GROUP_IDS: readonly V113GroupId[] = ['essentials', 'match', 'rival', 'teams', 'help', 'tools'];
export function v113GroupMeta(id: V113GroupId): V113Group { return V113_GROUPS.find(g => g.id === id) || V113_GROUPS[0]; }
export function isV113GroupId(value: unknown): value is V113GroupId { return typeof value === 'string' && (V113_GROUP_IDS as readonly string[]).includes(value); }

// ---- The switch -----------------------------------------------------------------------------------------------------------------
export const V113_SECTION_ID = 'interface.settingsLayers';
export const V113_SECTION_TITLE = '🗂️ Settings Layout';
export const V113_LABEL = 'Essentials and goal groups';
export const V113_DESCRIPTION = 'Settings opens on ⭐ Essentials, the 12 choices most players want, and everything else is filed under five goals (Match & rules, Your rival, Teams & automation, Help, screen & sound, Records & tools) instead of 11 tabs. Every setting keeps its key, default and value, and the settings search still finds all of them. Turn it off any time for the classic tabs.';
/** True only when the layered Settings is switched on (a real true; anything else is off). */
export function v113LayersOn(settings: { readonly settingsLayersEnabled?: unknown; readonly classicLayoutV101?: unknown } | null | undefined): boolean {
  return settings?.settingsLayersEnabled === true && settings?.classicLayoutV101 !== true; // V11.0 (SECTION 20BU): the classic layout holds it off (its stored value is kept)
}

// ---- The layered view's own blocks (homes that are not a hub section) ------------------------------------------------------------
export type V113PseudoId = 'v113.essentials' | 'v113.rivalExtras' | 'v113.classicRival' | 'v113.dailyJournal' | 'v113.classicRules' | 'v113.askAgain'
  | 'v113.turnSummaries' | 'v113.classicLook' | 'v113.teamOs' | 'v113.teamsGate' | 'v113.presetsOnly' | 'v113.internal';
export const V113_PSEUDO: Readonly<Record<V113PseudoId, { group: V113GroupId | null; title: string; place: 'head' | 'tail' | 'none' }>> = {
  'v113.essentials': { group: 'essentials', title: '⭐ Essentials', place: 'head' },
  'v113.dailyJournal': { group: 'match', title: '📅 Daily Challenge & Match Journal', place: 'head' },
  'v113.classicRules': { group: 'match', title: '🏛️ Classic rules', place: 'tail' },
  'v113.askAgain': { group: 'match', title: '✋ Confirmation questions', place: 'tail' },
  'v113.rivalExtras': { group: 'rival', title: '🏁 Rival extras', place: 'head' },
  'v113.classicRival': { group: 'rival', title: '🤖 Classic rival', place: 'tail' },
  'v113.teamsGate': { group: 'teams', title: '👥 Team Mode AI', place: 'head' },
  'v113.teamOs': { group: 'teams', title: '🧠 Team Intelligence OS', place: 'tail' },
  'v113.turnSummaries': { group: 'help', title: '🧾 Turn summaries', place: 'head' },
  'v113.classicLook': { group: 'help', title: '🎨 Classic look & feel', place: 'tail' },
  'v113.presetsOnly': { group: null, title: '🔒 Set by presets', place: 'tail' },
  'v113.internal': { group: null, title: 'Kept by the game', place: 'none' },
};
export function isV113PseudoId(id: unknown): id is V113PseudoId { return typeof id === 'string' && Object.prototype.hasOwnProperty.call(V113_PSEUDO, id); }

/** Sections every key of which now lives elsewhere: the layered view does not draw them (the classic view still does). */
export const V113_DISSOLVED_SECTIONS: readonly string[] = ['quickSetup.core', 'interface.firstRun', 'interface.mapSound', 'competition.competitiveActions', 'gameplay.v99', 'gameplay.v100', 'gameplay.v101', 'interface.classicLayout' /* V11.0 (SECTION 20BU): its one switch lives in ⭐ Essentials */];


// ---- The map, as data: which group each section belongs to (§6) and the one home of every setting (§7) ------------------------------
/** Each settings section's goal group (map §6). The Essentials group holds the Settings dashboard and the presets. */
export const V113_SECTION_GROUP: Readonly<Record<string, V113GroupId>> = {
  "home.dashboard": 'essentials',
  "quickSetup.presets": 'essentials',
  "quickSetup.core": 'match',
  "mechanicsDirectory.directory": 'tools',
  "teamModeAi.overview": 'tools',
  "gameplay.core": 'match',
  "gameplay.actionLimits": 'match',
  "gameplay.actionOverride": 'match',
  "gameplay.challengeRules": 'match',
  "gameplay.expansions": 'match',
  "gameplay.matchVariety": 'match',
  "gameplay.scenarioMode": 'match',
  "gameplay.contested": 'match',
  "gameplay.rivalryCampaign": 'match',
  "gameplay.v101": 'match',
  "gameplay.v100": 'match',
  "gameplay.v99": 'match',
  "economy.winCondition": 'match',
  "economy.matchShape": 'match',
  "economy.loans": 'match',
  "competition.regionControl": 'match',
  "competition.regionalStanding": 'match',
  "competition.externalTerritories": 'match',
  "competition.negotiations": 'match',
  "competition.competitiveActions": 'match',
  "ai.settings": 'rival',
  "aiStrategyLab.main": 'rival',
  "aiTeams.strategySliders": 'rival',
  "teamModeAi.aiThinkingAlgorithm": 'rival',
  "teamModeAi.algorithmBuilder": 'rival',
  "ai.adaptive": 'rival',
  "ai.memory": 'rival',
  "ai.persistentMemory": 'rival',
  "ai.opponentMind": 'rival',
  "ai.communication": 'rival',
  "teamModeAi.teamBrain": 'teams',
  "teamModeAi.competitiveAi": 'teams',
  "teamModeAi.actionOverrides": 'teams',
  "teamModeAi.sharedActionBank": 'teams',
  "teamModeAi.actionLending": 'teams',
  "teamModeAi.teamPlans": 'teams',
  "teamModeAi.reservations": 'teams',
  "teamModeAi.threatTargeting": 'teams',
  "teamModeAi.endgameAcceleration": 'teams',
  "teamModeAi.emergencyActions": 'teams',
  "teamModeAi.teamInitiative": 'teams',
  "teamModeAi.comboBonuses": 'teams',
  "teamModeAi.cashVault": 'teams',
  "teamModeAi.performanceSync2": 'teams',
  "teamModeAi.parallelPlanning": 'teams',
  "teamModeAi.actionSequences": 'teams',
  "aiTeams.coPilot": 'help',
  "teamModeAi.actionApproval": 'teams',
  "teamModeAi.actionRequirements": 'teams',
  "advancedSystems.humanAutomation": 'teams',
  "autoMode.main": 'teams',
  "autoMode.advanced": 'teams',
  "teamModeAi.economyGovernor": 'teams',
  "teamModeAi.treasury": 'teams',
  "teamModeAi.overseer": 'teams',
  "teamModeAi.governanceControlSurface": 'teams',
  "teamModeAi.auditor": 'teams',
  "advancedSystems.priority": 'teams',
  "advancedSystems.decisionTransparency": 'tools',
  "advancedSystems.gameActivityLedger": 'tools',
  "advancedSystems.aiPipelineInspector": 'tools',
  "advancedSystems.diag2Overlay": 'tools',
  "advancedSystems.coPilotStartPhase": 'tools',
  "advancedSystems.postMatchDebrief": 'tools',
  "advancedSystems.replaySafety": 'tools',
  "advancedSystems.balanceLab": 'tools',
  "interface.categoryNavigation": 'help',
  "interface.startScreen": 'help',
  "interface.floatingUi": 'help',
  "interface.aiAssistants": 'help',
  "interface.launcherDock": 'help',
  "interface.quickActionsVisibility": 'help',
  "interface.layoutPresets": 'help',
  "interface.modalSizes": 'help',
  "interface.uiRescue": 'help',
  "interface.safeAreaPreview": 'help',
  "interface.accessibility": 'help',
  "interface.appearance": 'help',
  "interface.firstRun": 'help',
  "interface.mapSound": 'help',
  "interface.changelog": 'help',
  "interface.uxAssist": 'help',
  "interface.notifications": 'help',
  "interface.findAnything": 'help',
  "interface.settingsLayers": 'help',
  "interface.whatsInTheGame": 'help', // V11.0 (SECTION 20BP): What's in the game's switch, beside Settings Layout
  "interface.dockedPanel": 'help', // V11.0 (SECTION 20BR): the side panel's switch, beside What's in the game
  "interface.atlas": 'help',
  "interface.classicLayout": 'help' // V11.0 (SECTION 20BU): the classic switch's section (dissolved in the layered view: the switch is in ⭐ Essentials)
};
/** The single home of every setting (map §7, "V11.0 home"): a section id, or one of the layered view's own blocks (v113.*). */
export const V113_HOME_KEYS: Readonly<Record<string, readonly string[]>> = {
  "advancedSystems.aiPipelineInspector": ['aiPipelineInspectorEnabled'],
  "advancedSystems.balanceLab": ['balanceLabEnabled', 'balanceLabAutoStressTracking', 'balanceLabSandboxMode'], // V11.0 (SECTION 20BQ): their home (was Strategy Lab Presets, which has no control for them)
  "advancedSystems.coPilotStartPhase": ['coPilotStartPhaseOverlayEnabled'],
  "advancedSystems.decisionTransparency": ['decisionTransparencyEnabled', 'decisionTransparencyVisibilityScope', 'decisionTransparencyViewMode', 'decisionTransparencyRealtimeBreakdown', 'decisionTransparencyTimeline', 'decisionTransparencySettingContributions', 'decisionTransparencyReasonExplanations', 'decisionTransparencyAlternativeActions', 'decisionTransparencyPriorityFlow', 'decisionTransparencyMaxHistoryRetained', 'decisionTransparencyDetailLevel', 'decisionTransparencyExplanationDepth', 'decisionTransparencyTimelineLength', 'decisionTransparencySamplingDensity', 'decisionTransparencyPanelDensity', 'decisionTransparencyMultiAiOverviewEnabled', 'decisionTransparencyShowPerAiMiniCards', 'decisionTransparencyShowAdaptiveActorBreakdown', 'decisionTransparencyShowTeamAdaptiveSource', 'decisionTransparencyShowActorAppliedEffects', 'decisionTransparencyDefaultGroupView', 'decisionTransparencyShowOnlyActiveAis', 'decisionTransparencyShowUnaffectedAis', 'decisionTransparencyMaxVisibleAiCards', 'decisionTransparencyPerAiTimelineDensity', 'decisionTransparencyPerAiTimelineLength'],
  "advancedSystems.diag2Overlay": ['diag2OverlayEnabled'],
  "advancedSystems.gameActivityLedger": ['gameActivityLedgerEnabled', 'gameActivityLedgerPreserveBookmarks', 'gameActivityLedgerPreserveRootCausal', 'gameActivityLedgerDetailLevel', 'gameActivityLedgerIncludeInSaveFile', 'gameActivityLedgerMaxEvents', 'gameActivityLedgerRetentionPolicy', 'gameActivityLedgerRecordingPaused', 'ledgerDiagnosticsEnabled', 'ledgerPruneRetentionLimit', 'ledgerAutoPruneEnabled', 'ledgerExportCompressionEnabled'],
  "advancedSystems.humanAutomation": ['humanAutomationEnabled', 'humanAutomationTransparencyEnabled', 'automationSequenceLaunchEnabled', 'automationSlotProgressionEnabled', 'automationRunHistoryEnabled', 'automationExtendedTriggersEnabled', 'automationExtendedActionsEnabled', 'automationConflictWarningsEnabled', 'automationDailyDigestEnabled', 'automationImportExportEnabled'],
  "advancedSystems.postMatchDebrief": ['postMatchDebriefEnabled'],
  "advancedSystems.priority": ['settingPriorityMode', 'maxConcurrentHighInfluenceSettings', 'conflictResolutionStrength', 'deprioritizeLowImpactSettings', 'priorityTransparencyEnabled', 'manualPriorityWeights'],
  "advancedSystems.replaySafety": ['aiDeterministic', 'aiReplayRecordingEnabled', 'aiReplayMaxEvents', 'randomnessMode', 'worldRngMode', 'aiDeterministicSeed', 'worldRngSeed', 'replayComparisonEnabled', 'replayComparisonToleranceThreshold', 'replayComparisonIgnoreMinorTiming', 'deterministicRngActive', 'whatIfTimelinesEnabled', 'canonicalActionRoutingV97', 'replaySmartCheckpointsEnabled', 'replayTurningPointDetectionEnabled', 'replayDeterministicValidationEnabled', 'replayWhatIfBranchingEnabled', 'replayDeveloperDiagnosticsEnabled', 'replayAutoOpenAtMatchEnd', 'replayDetailLevel'],
  "ai.adaptive": ['adaptiveAiEnabled', 'adaptiveAiPatternLearning', 'adaptiveAiRubberBanding', 'adaptiveAiTauntsEnabled', 'adaptiveAiAggressionMultiplier', 'enablePersistentOpponentModels', 'enableAiCalibrationLearning', 'opponentModelDecayRate', 'opponentModelWeight', 'opponentThreatWeightsEnabled', 'rivalDossierPanelEnabled', 'adaptiveAiPatternMemoryStrength', 'adaptiveAiRubberBandingStrength', 'adaptiveAiNetWorthThreshold', 'adaptiveAiLevelDifference', 'adaptiveAiChallengeDifference', 'adaptiveAiConsecutiveDays', 'adaptiveAiMaxDifficulty', 'adaptiveAiAffectedModes', 'adaptiveAiTeamComebackStrength', 'adaptiveAiTriggerSensitivity', 'adaptiveAiSupportFocus', 'adaptiveAiRiskBias', 'adaptiveAiEconomyRecoveryBias', 'adaptiveAiDisruptionBias', 'adaptiveAiShowDecisionTransparency', 'adaptiveAiShowActiveModifiers', 'aiCalibrationLearningRate', 'enableCounterfactualEvaluation', 'projectedOutcomeEnabled', 'projectedOutcomeHorizon', 'projectedOutcomeMode', 'deterministicMode'],
  "ai.communication": ['aiCommunicationEnabled', 'aiCommunicationProactiveEnabled', 'aiCommunicationProactiveFrequency', 'aiCommunicationAutonomyLevel'],
  "ai.memory": ['aiMemoryEnabled', 'aiMemoryInfluenceStrength', 'aiMemoryInspectionEnabled', 'aiMemoryFullInspectionEnabled', 'aiStrategicLearningEnabled', 'aiStrategicLearningStrength'],
  "ai.opponentMind": ['opponentPersonalityEnabled'],
  "ai.persistentMemory": ['aiPersistentMemoryEnabled', 'aiPersistentLearningEnabled', 'aiPersistentIdentityMode', 'aiPersistentAskOnAbandon', 'aiPersistentAivsAiEnabled'],
  "ai.settings": ['aiRegionsMajorityRushEnabled', 'aiUsesMarketModifiers', 'aiSpecialAbilitiesEnabled', 'aiAffectsEconomy', 'aiWinConditionSpendingEnabled', 'aiWinConditionAdaptationV2Enabled', 'teammatePerformanceSyncEnabled', 'directiveStrength', 'aiFairnessLevel', 'aiPersonalityVariance', 'aiPlanningDepth', 'aiReplayPolicy', 'aiEngineVersion', 'aiGrandTourPriority', 'aiMarketModifierAwareness', 'aiSpecialAbilityPriority', 'aiEconomyInteractionWeight', 'aiWinConditionSpendingStrength', 'aiRegionRushIntensity', 'aiNegotiationParticipationWeight', 'aiNegotiationValuationWeight', 'teammatePerformanceSyncStrength', 'aiEffectivenessScorecardEnabled', 'aiEffectivenessBlunderThresholdRoi', 'aiEffectivenessTrackCompliance', 'aiEconomicCheats'],
  "aiStrategyLab.main": ['aiStrategyLabEnabled', 'aiStrategyLabScope', 'aiStrategyLabPreset', 'aiStrategyLabScorePreviewEnabled', 'aiStrategyLabWarningsEnabled', 'aiStrategyLabDesignerNotesEnabled', 'playerTeammateAiPreset', 'opponentAiPreset'], // V11.0 (SECTION 20BQ): the Balance Lab's three settings moved to their own section (none had a control here)
  "aiTeams.coPilot": ['coPilotSettings', 'guardianAiSettings', 'strategyPlannerSettings', 'commandCenterSettings', 'defaultGuardianOpeningStyle', 'showGuardianFloatingButton', 'showGuardianInQuickActions', 'enableGuardianSidePanelAccess', 'hideGuardianFloatingButtonWhileCenterOpen', 'hideGuardianFloatingButtonWhileAnotherBlockingModalOpen', 'guardianFloatingPosition', 'allowGuardianFloatingButtonDragging', 'rememberGuardianFloatingPosition', 'playerIntentExplainRoutineActions', 'playerIntentExplainMode'],
  "aiTeams.strategySliders": ['aiEvaluationFactors', 'aiStrategyLabSafeRangesEnabled', 'aiStrategyLabExtremeModeEnabled', 'aiStrategyLabSeparateProfilesEnabled'],
  "autoMode.advanced": ['preserveReplayDeterminism'],
  "autoMode.main": ['autoModeSettings', 'autoModeEnabled', 'permissionMode', 'allowStrategyChanges', 'allowEconomyChanges', 'allowActionManagementChanges', 'allowNumericalModifiers'],
  "competition.externalTerritories": ['externalTerritoriesEnabled', 'expeditionsRelicsEnabled', 'expeditionModeEnabled', 'territoryEquipmentGateEnabled', 'multiTurnJourneyEnabled', 'territoryTravelMode', 'survivalMechanicsEnabled', 'dailySupplyConsumptionRate', 'forcedRetreatEnabled', 'aiRelicEquipPriority'],
  "competition.negotiations": ['negotiationMode', 'negotiationOptions'],
  "competition.regionalStanding": ['regionalStandingEnabled', 'regionalContractsEnabled', 'stateInfrastructureEnabled', 'infrastructureEnabled', 'regionalStandingDecayRate', 'aiStandingWeight', 'aiStandingPriority', 'aiRegionalContractPriority'],
  "economy.loans": ['advancedLoansEnabled', 'creditScoreEnabled', 'loanEventsEnabled', 'earlyRepaymentEnabled', 'loanRefinancingEnabled', 'defaultPenaltyMultiplier', 'interestAccrualRate', 'maxSimultaneousLoans', 'advancedLoansAccessMode', 'loanTierUnlockSpeedMultiplier', 'aiLoanRiskWeight', 'aiLoanRepaymentPriority', 'aiLoanRefinancingWeight', 'aiLoanEmergencyOnly'],
  "economy.matchShape": ['matchShapeEnabled', 'matchObjectiveWeight', 'comebackStrength', 'comebackFullGap', 'finalStretchPct'],
  "economy.winCondition": ['winConditionTieBreakers', 'allowCashOut'],
  "gameplay.actionLimits": ['maxActionsPerTurn', 'aiMaxActionsPerTurn', 'actionPointConsumptionSettings'],
  "gameplay.actionOverride": ['allowActionOverride', 'overrideCost'],
  "gameplay.challengeRules": ['dynamicWagerEnabled', 'doubleOrNothingEnabled', 'challengeApproachesEnabled', 'expandedChallengeContentEnabled', 'proceduralChallengesEnabled'],
  "gameplay.core": ['aiActionsPerDay', 'showDayTransition'],
  "gameplay.expansions": ['investmentsEnabled', 'equipmentShopEnabled', 'sabotageEnabled', 'aiSabotagePriority', 'aiInvestmentPriority', 'aiEquipmentPurchasePriority', 'aiInfrastructurePriority', 'aiCrisisMitigationPriority'],
  "gameplay.matchVariety": ['v93ContentEnabled', 'v93StartingPackage', 'v93RegionalOpening', 'v93ContractAbundance', 'v93CrisisIntensity', 'v93RareEventFrequency', 'v93ContentThemes', 'nationalSystemsEnabled', 'industriesEnabled', 'infraNetworksEnabled', 'megaprojectsEnabled', 'nationalDevelopmentEnabled', 'innovationEnabled', 'systemicRiskEnabled', 'nationalPrioritiesEnabled', 'economicGeographyEnabled', 'workforceHumanCapitalEnabled', 'stateCapacityEnabled', 'publicFinanceEnabled', 'householdsEnabled'],
  "gameplay.rivalryCampaign": ['rivalryCampaignEnabled'],
  "gameplay.scenarioMode": ['scenarioModeEnabled', 'selectedScenarioId', 'scenarioEngineV73Enabled', 'customScenarioBuilderEnabled', 'campaignEngineEnabled', 'campaignModeEnabled', 'narrativeEngineEnabled', 'dynamicCrisisChainsEnabled', 'dynamicCrisesEnabled', 'publicStabilityEnabled', 'nationalEventsEnabled', 'careerProgressionEnabled', 'achievementsEnabled', 'fogOfWarEnabled', 'aiRivalryEnabled'],
  "interface.accessibility": ['accessibilitySettings', 'diagnosticsSettings'],
  "interface.aiAssistants": ['aiCommandCenterUiEnabled', 'askGameAiUiEnabled', 'aiTuningLabUiEnabled'],
  "interface.appearance": ['teamOverviewDensity'],
  "interface.categoryNavigation": ['allowSettingsCategoryCollapse', 'startSettingsCategoryCollapsed', 'settingsCategoryNavigationMode', 'rememberCategoryNavigationState', 'rememberCategoryNavigationMode', 'autoCollapseCategoriesOnNarrow'],
  "interface.findAnything": ['findAnythingEnabled'],
  "interface.floatingUi": ['conflictControlSettings', 'conflictControlEnabled', 'conflictAllowRelocation', 'conflictReturnToPreferred', 'conflictShowExplanations', 'floatingUiPriorityMatrix'],
  "interface.launcherDock": ['launcherSettings', 'dockSettings'],
  "interface.layoutPresets": ['presetSettings'],
  "interface.modalSizes": ['modalSizeSettings', 'autoHideSettings', 'notificationLaneSettings'],
  "interface.notifications": ['notificationSettings', 'notificationClearShortcut'],
  "interface.quickActionsVisibility": ['keepQuickActionsReopenHandleWhenClosed', 'fullyHideQuickActionsWhenClosed'],
  "interface.safeAreaPreview": ['safeAreaPreviewSettings'],
  "interface.settingsLayers": ['settingsLayersEnabled'],
  "interface.whatsInTheGame": ['whatsInTheGameEnabled'], // V11.0 (SECTION 20BP)
  "interface.dockedPanel": ['dockedPanelEnabled'], // V11.0 (SECTION 20BR)
  "interface.atlas": ['atlasPlayScreen', 'moveCheck'],
  "gameplay.contested": ['contestedRules'],
  "interface.startScreen": ['startScreenConflictProtection', 'showFloatingControlsOnStartScreen', 'startScreenFloatingLayout', 'restoreEligibleFloatingControlsAfterMatchStarts', 'hideGameplaySidePanelsOnStartScreen'],
  "interface.uiRescue": ['uiRescueSettings', 'rescueSettings'],
  "interface.uxAssist": ['uxAssistPackEnabled', 'simplifiedActionBarEnabled', 'disabledActionFeedbackEnabled', 'interactiveMapEnabled', 'winConditionCoachEnabled', 'settingsPresetsEnabled', 'groupedInventoryCardsEnabled'],
  "teamModeAi.actionApproval": ['aiActionApprovalEnabled', 'aiActionApprovalMode', 'aiActionApprovalSelectedTypes', 'aiActionApprovalHighRiskThresholds', 'aiActionApprovalTeammateOverrides', 'aiActionApprovalRejectionOutcome', 'aiActionApprovalTransparencyEnabled', 'aiActionApprovalAutoRulesEnabled', 'aiActionApprovalAutoRules'],
  "teamModeAi.actionLending": ['teamAiActionLendingEnabled', 'teamAiMaxLentActionsPerActorPerDay', 'teamAiMaxReceivedActionsPerActorPerDay', 'teamAiActionLendingMinimumValueGain', 'teamAiActionLendingRequiresCommittedPlan', 'teamAiActionLendingTransparencyEnabled'],
  "teamModeAi.actionOverrides": ['teamAiActionOverridesEnabled', 'teamAiOverridePolicy', 'friendlyAiOverridePolicy', 'teamAiOverrideMaxPerActorPerDay', 'teamAiOverrideMaxPerTeamPerDay', 'teamAiOverrideBaseCostMultiplier', 'teamAiOverrideMinimumDecisionScore', 'teamAiOverrideMinimumCashReserve', 'teamAiOverrideEscalatingCostEnabled', 'teamAiOverrideFatigueEnabled', 'teamAiOverrideTransparencyEnabled'],
  "teamModeAi.actionRequirements": ['actionRequirementsEnabled', 'actionRequirementGroups', 'actionRequirementsTransparencyEnabled'],
  "teamModeAi.actionSequences": ['teamAiActionSequencesEnabled', 'teamAiActionSequencesTransparencyEnabled', 'teamAiSequenceInterruptsEnabled', 'teamAiPhaseSequenceSwitchingEnabled'],
  "teamModeAi.aiThinkingAlgorithm": ['aiAlgorithmForFriendlyTeam', 'aiAlgorithmForEnemyTeam', 'aiAlgorithmForOpponent', 'aiThinkingDepth', 'planSwitchingCost', 'aiTacticalIntelligence', 'teamAiTacticalLookaheadDepth', 'teamAiCandidateEvaluationWidth', 'opponentGenomeId'],
  "teamModeAi.algorithmBuilder": ['aiAlgorithmBuilderEnabled', 'aiAlgorithmBuilderDefaultEditorMode'],
  "teamModeAi.auditor": ['teamAiAuditorSystemEnabled', 'teamAiAuditorModeForFriendlyTeam', 'teamAiAuditorModeForEnemyTeam', 'teamAiAuditorShowStatusCard', 'teamAiAuditorDashboardEnabled', 'teamAiAuditorAutomaticRecoveryMinConfidence', 'teamAiAuditorAutomaticRecoveryMaxPerDay', 'teamAiAuditorSafeModeEnabled', 'teamAiAuditorSafeModeEscalatedIncidentThreshold'],
  "teamModeAi.cashVault": ['teamCashVaultEnabled', 'automaticCashLockingEnabled', 'vaultProtectionMode', 'vaultLockPercentage', 'vaultMilestoneSizeMultiplier', 'vaultMinimumWorkingCash', 'vaultCountProtectedCashTowardVictory', 'vaultTransparencyEnabled'],
  "teamModeAi.comboBonuses": ['teamComboBonusesEnabled', 'teamComboBonusStrength', 'teamComboWindowActions', 'teamComboBonusesTransparencyEnabled'],
  "teamModeAi.competitiveAi": ['teamModeAiSystemProfile', 'teamCompetitiveAiEnabled', 'teamModeAiDifficultyPreset', 'friendlyTeamAiPreset', 'enemyTeamAiPreset', 'teamDifficultyOverrides', 'teamModeAiSystemsEnabled'],
  "teamModeAi.economyGovernor": ['teamEconomyGovernorEnabled', 'economyCashFloor', 'economyRecoveryTarget', 'economyMinimumChallengeProbability', 'economyRecoverySpendingCap', 'economyReserveStrength', 'economyEndgameCashConversionEnabled', 'economySpendingApprovalStrictness', 'economyGovernorTransparencyEnabled', 'teamAiGovernorRestrictionDetectionEnabled', 'teamAiGovernorRestrictionTransparencyEnabled', 'teamAiProductiveRecoveryLadderEnabled', 'teamAiGovernorAutomaticExceptionsEnabled', 'teamAiGovernorExceptionConsecutiveTurnsThreshold', 'teamAiGovernorExceptionMaxReserveBreach', 'teamAiGovernorExceptionMinProbability', 'teamAiGovernorExceptionMinEvRatio', 'teamAiGovernorExceptionMaxCost', 'governorCategoryPolicy'],
  "teamModeAi.emergencyActions": ['teamAiEmergencyActionsEnabled', 'teamAiEmergencyActionCooldownDays', 'teamAiEmergencyActionsPerGame', 'teamAiEmergencyActionStrength', 'teamAiEmergencyActionsForFriendlyTeam', 'teamAiEmergencyActionsForEnemyTeam', 'teamAiEmergencyActionsTransparencyEnabled'],
  "teamModeAi.endgameAcceleration": ['teamAiEndgameAccelerationEnabled', 'teamAiEndgameStartPercent', 'teamAiEndgameAggressionMultiplier', 'teamAiEndgameOverrideBias', 'teamAiEndgameCashConversionStrength', 'teamAiEndgameAccelerationTransparencyEnabled'],
  "teamModeAi.governanceControlSurface": ['governanceControlSurfaceEnabled', 'humanGovernanceVetoEnabled', 'teamGovernanceModeOverrides', 'governanceWeightSettings', 'governanceLeaderVoteWeight', 'governanceMemberVoteWeight', 'governanceVoteThreshold', 'governanceConsensusThreshold', 'governanceVetoUsesPerMatch'],
  "teamModeAi.overseer": ['directiveBudgetEnabled', 'directivesPerTurn', 'directiveEscalationCost', 'overseerWinConditionCounterStrategyEnabled', 'teamAiOverseerSystemEnabled', 'teamAiStrategicCommandEnabled', 'teamAiStrategicCommandAuthorityMode', 'teamAiStrategicCommandDirectiveDurationDays', 'teamAiStrategicCommandDirectiveScoreBias', 'teamAiStrategicCommandMaxSpendingPercent', 'teamAiStrategicCommandTreasuryAllocationCap', 'teamAiStrategicCommandOverrideBias', 'teamAiStrategicCommandEnabledForFriendlyTeam', 'teamAiStrategicCommandEnabledForEnemyTeam', 'teamAiStrategicCommandInterventionsEnabled', 'teamAiAdaptiveOverseerEnabled', 'teamAiAdaptiveOverseerAuthorityMode', 'teamAiOverseerShowStatusCard', 'teamAiOverseerTransparencyEnabled', 'teamAiOverseerDashboardEnabled', 'teamAiSafeModeEnabled', 'teamAiSafeModeRestrictedActorThreshold', 'teamAiStrategicCommandPersonality', 'teamAiAdaptiveOverseerPersonality', 'teamAiAdaptiveOverseerComebackEnterPercent', 'teamAiAdaptiveOverseerComebackExitPercent', 'teamAiAdaptiveOverseerProtectLeadEnterPercent', 'teamAiAdaptiveOverseerProtectLeadExitPercent', 'teamAiAdaptiveOverseerRecoveryRestrictedTurnsThreshold', 'teamAiAdaptiveOverseerMinimumStrategyDurationDays', 'teamGovernanceMode', 'overseerAutoResolveThreshold'],
  "teamModeAi.parallelPlanning": ['parallelAiPlanningEnabled', 'parallelAiPlanningCoordinationStrictness', 'parallelAiPlanningSabotageCoordinationEnabled', 'parallelAiPlanningTransparencyEnabled'],
  "teamModeAi.performanceSync2": ['teammatePerformanceSync2Enabled', 'teammatePerformanceSync2Strength', 'teammatePerformanceSync2StrategyLearningEnabled', 'teammatePerformanceSync2ChallengeExpertiseEnabled', 'teammatePerformanceSync2ChallengeExpertiseMaxBonus', 'guaranteedRecoveryProtocolEnabled', 'guaranteedRecoveryMinimumChallengeProbability', 'teammatePerformanceSync2TransparencyEnabled', 'teammatePerformanceSyncAssistScope', 'teammatePerformanceSyncMomentumEnabled', 'teammatePerformanceSyncExpertiseDecayEnabled', 'teammatePerformanceSyncExpertiseDecayRate'],
  "teamModeAi.reservations": ['teamAiReservationStrictness', 'friendlyAiRespectPlayerReservations', 'friendlyAiMayRequestReservedResource', 'teamAiReservationTransparencyEnabled'],
  "teamModeAi.sharedActionBank": ['teamActionBankEnabled', 'teamActionBankBonusActionsPerDay', 'teamActionBankDistributionMode', 'teamActionBankReserveActions', 'teamActionBankMaxDrawsPerActorPerDay', 'teamActionBankTransparencyEnabled'],
  "teamModeAi.teamBrain": ['teamBrainModeV63', 'teamBrainV63Enabled', 'teamBrainStrategyModesEnabled', 'teamBrainPersonalitiesEnabled', 'teamBrainTeammateSupportEnabled', 'teamBrainOpponentPressureEnabled', 'teamBrainComebackLogicEnabled', 'teamBrainRecoveryLogicEnabled', 'teamBrainTravelDisciplineEnabled', 'teamBrainResourceLogicEnabled', 'teamBrainExplanationEnabled', 'teamBrainTeammateSupportBias', 'teamBrainOpponentPressureBias', 'teamBrainTravelDiscipline', 'teamBrainRiskScaling'],
  "teamModeAi.teamInitiative": ['teamInitiativeEnabled', 'teamInitiativeMaximum', 'teamInitiativeGainMultiplier', 'teamInitiativeDecayEnabled', 'teamInitiativeVisibleToPlayer', 'teamInitiativeTransparencyEnabled'],
  "teamModeAi.teamPlans": ['teamAiPlanCommitmentEnabled', 'teamAiPlanCommitmentStrength', 'teamAiPlanMaximumDurationDays', 'teamAiPlanReevaluationFrequency', 'teamAiPlanInterruptionSensitivity', 'teamAiPlanTransparencyEnabled'],
  "teamModeAi.threatTargeting": ['teamAiThreatTargetingEnabled', 'teamAiThreatTargetingStrength', 'teamAiThreatReevaluationFrequency', 'teamAiThreatFocusDuration', 'teamAiMayTargetFriendlyAiTeammate', 'teamAiThreatTargetingTransparencyEnabled'],
  "teamModeAi.treasury": ['teamTreasuryEnabled', 'teamTreasuryEnabledForFriendlyTeam', 'teamTreasuryEnabledForEnemyTeam', 'teamTreasuryShowInUi', 'teamTreasuryShowTransactions', 'teamTreasuryAllowManualContributions', 'teamTreasuryAllowProtectedCashContribution', 'teamAiTreasuryContributionEnabled', 'treasuryAutomaticContributionEnabled', 'treasuryAutomaticContributionPolicy', 'teamTreasuryMaxAutoContributionPerActorPerDay', 'teamTreasuryMinPersonalCashRemaining', 'teamTreasuryMinContributionAmount', 'teamTreasuryContributionCooldownDays', 'teamTreasuryDisableContributionDuringRecovery', 'teamTreasuryReserve', 'teamTreasuryDynamicReserveEnabled', 'teamTreasuryAllowHumanFundingRequests', 'teamTreasuryAllowAiFundingRequests', 'teamTreasuryAllowRequestsAtZeroCash', 'teamTreasuryEmergencyOperatingTarget', 'teamTreasuryMaxWithdrawalPerRequest', 'teamTreasuryMaxWithdrawalPerActorPerDay', 'teamTreasuryRequireApprovalForFriendlyAiWithdrawals', 'teamTreasuryAllowPartialApproval', 'teamTreasuryRequireIntendedAction', 'teamTreasuryReturnUnusedRestrictedFunds', 'teamTreasuryRequestCooldownDays', 'teamAiTreasuryRequestsEnabled', 'countTeamTreasuryTowardVictory'],
  "v113.classicLook": ['classicStickyToasts', 'classicPlayScreenLayout'],
  "v113.classicRival": ['classicRivalV99'],
  "v113.classicRules": ['classicRulesV100'],
  "v113.dailyJournal": ['dailyFixedRulesEnabled', 'matchJournalEnabled'],
  "v113.essentials": ['totalDays', 'winCondition', 'actionLimitsEnabled', 'playerActionsPerDay', 'experienceMode', 'matchRecoveryEnabled', 'warnBeforeUnloadEnabled', 'rivalTurnPace', 'guidedFirstRunEnabled', 'visualMode', 'soundEnabled', 'soundVolume', 'reducedMotion', 'playerIntentOnboardingEnabled', 'guidedLearning', 'classicLayoutV101' /* V11.0 (SECTION 20BU): the classic switch's home */],
  "v113.internal": ['v93RecentRare', 'aiDifficulty', 'smartSettingsProfile', 'autoModeDiagnosticsDrawerOpen', 'deferredTransactions', 'playerIntentOnboardingDismissed'],
  "v113.rivalExtras": ['rivalRecapEnabled', 'rivalRacesEnabled'],
  "v113.teamOs": ['teamIntelligenceOsEnabled', 'teamOsAuthorityLevel', 'teamOsEnemyEnabled', 'teamOsFullInspectionEnabled'],
  "v113.turnSummaries": ['turnDigestEnabled']
};


// ---- Homes and groups ----------------------------------------------------------------------------------------------------------------
let v113HomeIndex: Map<string, string> | null = null;
/** The one home of a setting (a section id or a v113.* block), or null for a key the map does not know. */
export function v113HomeOf(key: string): string | null {
  if (!v113HomeIndex) {
    v113HomeIndex = new Map();
    Object.entries(V113_HOME_KEYS).forEach(([home, keys]) => keys.forEach(k => v113HomeIndex!.set(k, home)));
  }
  return v113HomeIndex.get(key) || null;
}
/** The group a home belongs to (null for internal state and the presets-only list, which every group shows its share of). */
export function v113GroupOfHome(home: string | null | undefined): V113GroupId | null {
  if (!home) return null;
  if (isV113PseudoId(home)) return V113_PSEUDO[home].group;
  return V113_SECTION_GROUP[home] || null;
}
export function v113GroupOfKey(key: string): V113GroupId | null { return v113GroupOfHome(v113HomeOf(key)); }
/** The title of a home, as the layered view shows it. */
export function v113HomeTitle(home: string): string {
  if (isV113PseudoId(home)) return V113_PSEUDO[home].title;
  if (home === V110_BALANCE_LAB_SECTION.id) return V110_BALANCE_LAB_SECTION.title;
  return SETTINGS_HUB_SECTION_INDEX.find(s => s.id === home)?.title || home;
}
/** The group chip a section shows on a search hit in the layered view (a section the map does not know is filed under Records & tools). */
export function v113SectionGroupLabel(id: string): string {
  const g: V113GroupId = V113_SECTION_GROUP[id] || 'tools';
  return `${v113GroupMeta(g).icon} ${v113GroupMeta(g).label}`;
}
/** Which group a tab lands on when something opens Settings on a tab and names no section or setting. */
export const V113_TAB_GROUP: Readonly<Record<SettingsHubTabId, V113GroupId>> = {
  home: 'essentials', quickSetup: 'essentials', mechanicsDir: 'tools', gameplay: 'match', economy: 'match', competition: 'match',
  aiTeams: 'rival', automation: 'teams', oversight: 'teams', replayDiag: 'tools', interfaceAcc: 'help',
};
/** Where a request to open Settings lands in the layered view: the home of the named setting, else the named section's group, else the tab's. */
export function v113GroupForNav(sectionId: string | null | undefined, fieldKey: string | null | undefined, tab: string | null | undefined): V113GroupId {
  const byKey = fieldKey ? v113GroupOfKey(fieldKey) : null;
  if (byKey) return byKey;
  if (sectionId) {
    if (sectionId === 'quickSetup.core' || sectionId === 'interface.firstRun' || sectionId === 'interface.mapSound' || sectionId === 'interface.classicLayout') return 'essentials'; // V11.1: the classic switch lives in Essentials
    if (sectionId === 'competition.competitiveActions' || sectionId === 'gameplay.v99' || sectionId === 'gameplay.v101') return 'match';
    if (sectionId === 'gameplay.v100') return 'rival'; // V11.1: both of its settings are about the rival and live there
    const g = v113GroupOfHome(sectionId);
    if (g) return g;
  }
  return tab && Object.prototype.hasOwnProperty.call(V113_TAB_GROUP, tab) ? V113_TAB_GROUP[tab as SettingsHubTabId] : 'essentials';
}
/** The group the layered view shows: the one last chosen (or navigated to) while the hub stayed on the same tab, else the tab's own group. */
export function v113ActiveGroup(ui: { readonly v113Group?: unknown; readonly v113GroupTab?: unknown; readonly settingsActiveTab?: unknown } | null | undefined): V113GroupId {
  const tab = typeof ui?.settingsActiveTab === 'string' ? ui.settingsActiveTab : 'home';
  if (isV113GroupId(ui?.v113Group) && ui?.v113GroupTab === tab) return ui.v113Group;
  return Object.prototype.hasOwnProperty.call(V113_TAB_GROUP, tab) ? V113_TAB_GROUP[tab as SettingsHubTabId] : 'essentials';
}
/** How many settings live in each group (the nav shows it). Essentials counts its 15 keys; internal state counts nowhere. */
export function v113GroupKeyCounts(): Record<V113GroupId, number> {
  const out: Record<V113GroupId, number> = { essentials: 0, match: 0, rival: 0, teams: 0, help: 0, tools: 0 };
  Object.entries(V113_HOME_KEYS).forEach(([home, keys]) => { const g = v113GroupOfHome(home); if (g) out[g] += keys.length; });
  return out;
}

// ---- Gates ---------------------------------------------------------------------------------------------------------------------------------
/** Teams & automation: the sections a solo player sees before Team Mode or the master switch is on (they work in any match). */
export const V113_TEAMS_SOLO_SECTIONS: readonly string[] = ['autoMode.main', 'autoMode.advanced', 'advancedSystems.humanAutomation', 'advancedSystems.priority'];
export const V113_TEAMS_MASTER_KEY = 'teamCompetitiveAiEnabled';
/** The team settings show once a Team Mode match is running or the Team Mode AI master switch is on. */
export function v113TeamsOpen(settings: { readonly teamCompetitiveAiEnabled?: unknown } | null | undefined, teamMode: boolean): boolean {
  return teamMode === true || settings?.teamCompetitiveAiEnabled === true;
}
/** Settings the layered view keeps behind "Show inactive": the 20 with no effect in this version, and deterministicRngActive (nothing reads it). */
export const V113_INACTIVE_EXTRA: readonly string[] = ['deterministicRngActive'];
export function v113Inactive(key: string): boolean {
  return v99InertSettingReason(key) !== null || V113_INACTIVE_EXTRA.includes(key);
}
export function v113InactiveKeys(): string[] { return Object.keys(DEFAULT_GAME_SETTINGS).filter(v113Inactive); }
/** Settings with no effect that have no control in Settings either (two Adaptive AI values nothing draws, three replay switches only
 *  Replay Studio's presets set): listed read-only like the rest, behind Show inactive, so every one of the 22 can be seen. */
export const V113_READONLY_INACTIVE: readonly string[] = ['adaptiveAiMaxDifficulty', 'aiCalibrationLearningRate', 'replayTurningPointDetectionEnabled', 'replayWhatIfBranchingEnabled', 'replayDeveloperDiagnosticsEnabled'];
/** Settings with no control of their own: shown read-only with their value ("Set by presets"): no control anywhere, a reset only, or presets only. */
export function v113PresetOnlyKeys(): string[] {
  return Object.keys(DEFAULT_GAME_SETTINGS).filter(key => {
    const verdict = V110_SETTING_VERDICTS[key];
    return verdict === 'no-control' || verdict === 'reset-only' || key === 'deterministicRngActive' || V113_READONLY_INACTIVE.includes(key);
  });
}

// ---- The layered view ----------------------------------------------------------------------------------------------------------------------
export interface V113ViewInput {
  group: V113GroupId;
  showInactive: boolean;
  teamsOpen: boolean;
  /** The hub's own search hits (section ids), or null when nothing is typed. */
  searchMatchedIds: ReadonlySet<string> | null;
  /** The sections of the hub index, with their keys (the default is the live index; tests pass their own). */
  sections?: ReadonlyArray<{ id: string; fieldKeys: readonly string[] }>;
}
export interface V113View {
  group: V113GroupId;
  searching: boolean;
  showInactive: boolean;
  teamsOpen: boolean;
  /** Draw this hub section now? */
  sectionVisible: (id: string) => boolean;
  /** Draw this layered block now? */
  pseudoVisible: (id: V113PseudoId) => boolean;
  /** Draw the control for `key` at the place `at` (a section id or a v113.* block)? */
  keyVisible: (key: string, at: string) => boolean;
}
/** Where a search hit shows in the layered view: the hit section (unless it was dissolved) and the home of every setting it holds. */
export function v113SearchHomes(matched: ReadonlySet<string>, sections: ReadonlyArray<{ id: string; fieldKeys: readonly string[] }>): Set<string> {
  const homes = new Set<string>();
  matched.forEach(id => {
    const ownHome = v113HomeOf(id); // the hub's search also returns the keys it matched: each shows in its home
    if (ownHome && ownHome !== 'v113.internal') homes.add(ownHome);
    if (!V113_DISSOLVED_SECTIONS.includes(id)) homes.add(id);
    const sec = sections.find(s => s.id === id);
    (sec ? sec.fieldKeys : []).forEach(key => { const home = v113HomeOf(key); if (home && home !== 'v113.internal') homes.add(home); });
  });
  return homes;
}
export function v113BuildView(input: V113ViewInput): V113View {
  const sections = input.sections || SETTINGS_HUB_SECTION_INDEX.map(s => ({ id: s.id, fieldKeys: s.fieldKeys as readonly string[] }));
  const searching = input.searchMatchedIds !== null;
  const homes = searching ? v113SearchHomes(input.searchMatchedIds as ReadonlySet<string>, sections) : new Set<string>();
  const sectionVisible = (id: string): boolean => {
    if (V113_DISSOLVED_SECTIONS.includes(id)) return false;
    if (searching) return homes.has(id);
    const g = V113_SECTION_GROUP[id] || 'tools'; // a section the map does not know is never lost: it shows under Records & tools
    if (g !== input.group) return false;
    if (g === 'teams' && !input.teamsOpen) return V113_TEAMS_SOLO_SECTIONS.includes(id);
    return true;
  };
  const pseudoVisible = (id: V113PseudoId): boolean => {
    if (id === 'v113.internal') return false;
    if (id === 'v113.presetsOnly') return !searching;
    if (searching) return homes.has(id) || (id === 'v113.essentials' && homes.has('v113.essentials'));
    const meta = V113_PSEUDO[id];
    if (meta.group !== input.group) return false;
    if (id === 'v113.teamOs') return input.teamsOpen;
    if (id === 'v113.teamsGate') return !input.teamsOpen;
    return true;
  };
  const keyVisible = (key: string, at: string): boolean => {
    if (v113Inactive(key) && !input.showInactive) return false;
    const home = v113HomeOf(key);
    return !home || home === at;
  };
  return { group: input.group, searching, showInactive: input.showInactive, teamsOpen: input.teamsOpen, sectionVisible, pseudoVisible, keyVisible };
}

// ---- Blocks of controls drawn in their home -----------------------------------------------------------------------------------------------------
/** Blocks of an existing section whose settings all live in another section. The block's JSX is not copied: the section registers its
 *  render function (V113Hub.place) and the home draws it (V113Hub.extras). Off, the block draws where it always did. */
export const V113_MOVED_BLOCKS: Readonly<Record<string, { home: string; from: string; title: string; keys: readonly string[] }>> = {
  'ai.settings:determinism': { home: 'advancedSystems.replaySafety', from: 'AI Difficulty', title: 'Deterministic AI, world randomness and replay recording', keys: ['aiDeterministic', 'aiDeterministicSeed', 'worldRngMode', 'worldRngSeed', 'aiReplayRecordingEnabled', 'aiReplayMaxEvents'] },
  'ai.settings:replayStudio': { home: 'advancedSystems.replaySafety', from: 'AI Difficulty', title: 'Replay Studio and replay options', keys: ['replayAutoOpenAtMatchEnd', 'replaySmartCheckpointsEnabled', 'replayDetailLevel', 'replayDeterministicValidationEnabled'] },
  'ai.adaptive:overseerCounter': { home: 'teamModeAi.overseer', from: 'Adaptive AI', title: 'Win-condition counter-strategies', keys: ['overseerWinConditionCounterStrategyEnabled'] },
  'interface.uxAssist:teamProfile': { home: 'teamModeAi.competitiveAi', from: 'UX Assist Features', title: 'Team Mode AI profile', keys: ['teamModeAiSystemProfile'] },
  'economy.winCondition:negotiationOptions': { home: 'competition.negotiations', from: 'Win Condition & Cash-Out', title: 'More negotiation options', keys: ['negotiationOptions'] },
};

/** One render of the hub in the layered view: what to draw, where. Built fresh each time the hub draws (it holds that draw's blocks). */
export interface V113Hub {
  view: V113View;
  /** False when the control for `key` drawn at `at` belongs somewhere else in the layered view (or is inactive and hidden). */
  keep: (key: string, at: string) => boolean;
  /** Draws a block in place, or (layered) remembers it for its home and draws nothing here. */
  place: (blockId: string, render: () => React.ReactNode) => React.ReactNode;
  /** What a section draws after its own controls in the layered view: blocks moved into it and the rows homed in it. */
  extras: (sectionId: string) => React.ReactNode;
}
export function v113CreateHub(view: V113View, rowsFor: (home: string) => React.ReactNode, movedHeading: (blockId: string) => React.ReactNode): V113Hub {
  const parked = new Map<string, () => React.ReactNode>();
  return {
    view,
    keep: (key, at) => view.keyVisible(key, at),
    place: (blockId, render) => {
      if (!Object.prototype.hasOwnProperty.call(V113_MOVED_BLOCKS, blockId)) return render();
      parked.set(blockId, render);
      return null;
    },
    extras: (sectionId) => {
      const blocks = Object.entries(V113_MOVED_BLOCKS).filter(([id, meta]) => meta.home === sectionId && parked.has(id));
      const rows = rowsFor(sectionId);
      if (blocks.length === 0 && !rows) return null;
      return (
        <div className="space-y-4 mt-4 pt-3 border-t border-current border-opacity-10" data-testid={`v113-extras-${sectionId}`}>
          {rows}
          {blocks.map(([id]) => <div key={id} data-testid={`v113-moved-${id}`} className="space-y-4">{movedHeading(id)}{parked.get(id)!()}</div>)}
        </div>
      );
    },
  };
}


// ---- Rows for settings whose control lived outside their home ---------------------------------------------------------------------------------
/** How a moved row writes: the very call the setting's own control makes. */
export type V113WritePath =
  | { via: 'tracked'; title: string }        // trackedSetGameSettings('direct_player_change', title, …) — the hub's sections and the LAB inspector
  | { via: 'set'; section: string; label?: string } // updateGameSetting(key, value, { settingLabel: label, section }) — the Activity Ledger window and the UX Assist list
  | { via: 'raw' };                          // setGameSettings(prev => …) — the Guardian AI Center window
export type V113RowControl =
  | { kind: 'toggle'; on?: 'true' | 'notFalse' }
  | { kind: 'select'; options: ReadonlyArray<{ value: string; label: string }> }
  | { kind: 'number'; min: number; max: number; step: number; fallback: number }
  | { kind: 'explain' }                      // the Co-Pilot explanation choice: writes playerIntentExplainMode and playerIntentExplainRoutineActions together
  | { kind: 'open'; button: string; patch: Readonly<Record<string, boolean>>; needs?: string };
export interface V113RowSpec { key: string; home: string; label?: string; description: string; control: V113RowControl; write: V113WritePath }
export const V113_EXPLAIN_OPTIONS: ReadonlyArray<{ value: CoPilotExplainMode; label: string }> = [
  { value: 'routine_off', label: 'Skip routine sales' }, { value: 'high_impact', label: 'High-impact only' }, { value: 'every', label: 'Explain every action' },
];
const V113_GUARDIAN: V113WritePath = { via: 'raw' };
const v113Ledger = (label: string): V113WritePath => ({ via: 'set', section: 'Activity Ledger', label });
export const V113_ROWS: readonly V113RowSpec[] = [
  // 🧭 Help, screen & sound › Human Co-Pilot AI & Takeover Controls: the Guardian window's presentation switches, the AI Command Center, the Co-Pilot strip's explanations
  { key: 'defaultGuardianOpeningStyle', home: 'aiTeams.coPilot', description: 'How the Guardian opens: the centred AI Center or the classic side panel.', control: { kind: 'select', options: [{ value: 'center', label: 'Centered window (default)' }, { value: 'side_panel', label: 'Side panel drawer (classic)' }] }, write: V113_GUARDIAN },
  { key: 'showGuardianFloatingButton', home: 'aiTeams.coPilot', description: 'A floating 🛡️ button that opens the Guardian.', control: { kind: 'toggle' }, write: V113_GUARDIAN },
  { key: 'enableGuardianSidePanelAccess', home: 'aiTeams.coPilot', description: 'Lets the Guardian open as a side panel.', control: { kind: 'toggle' }, write: V113_GUARDIAN },
  { key: 'hideGuardianFloatingButtonWhileCenterOpen', home: 'aiTeams.coPilot', description: 'The floating button hides while the Guardian AI Center is open.', control: { kind: 'toggle' }, write: V113_GUARDIAN },
  { key: 'hideGuardianFloatingButtonWhileAnotherBlockingModalOpen', home: 'aiTeams.coPilot', description: 'The floating button hides while another window covers the screen.', control: { kind: 'toggle' }, write: V113_GUARDIAN },
  { key: 'allowGuardianFloatingButtonDragging', home: 'aiTeams.coPilot', description: 'You can drag the floating button to another place.', control: { kind: 'toggle' }, write: V113_GUARDIAN },
  { key: 'rememberGuardianFloatingPosition', home: 'aiTeams.coPilot', description: 'The floating button stays where you dragged it.', control: { kind: 'toggle' }, write: V113_GUARDIAN },
  { key: 'commandCenterSettings', home: 'aiTeams.coPilot', description: 'The AI Command Center keeps its own settings (widget, layout, alerts); they are set inside the AI Command Center.', control: { kind: 'open', button: 'Open the AI Command Center', patch: { showAiCommandCenterModal: true }, needs: 'aiCommandCenterUiEnabled' }, write: { via: 'set', section: 'AI Command Center' } },
  { key: 'playerIntentExplainMode', home: 'aiTeams.coPilot', description: 'Which Co-Pilot moves come with a short explanation (the same choice as on the INTELLIGENCE tab).', control: { kind: 'explain' }, write: { via: 'tracked', title: 'Co-Pilot teaching' } },
  // 🤖 Your rival › AI Difficulty: the Activity Ledger window's effectiveness scorecard
  { key: 'aiEffectivenessScorecardEnabled', home: 'ai.settings', label: 'AI effectiveness scorecard', description: 'Scores how well each AI decision worked out (shown in the Activity Ledger).', control: { kind: 'toggle' }, write: { via: 'set', section: 'AI Scorecard', label: 'AI Effectiveness Scorecard Enabled' } },
  { key: 'aiEffectivenessTrackCompliance', home: 'ai.settings', label: 'AI effectiveness: track compliance', description: 'The scorecard also checks whether the AI followed its directives.', control: { kind: 'toggle' }, write: { via: 'set', section: 'AI Scorecard', label: 'AI Effectiveness Track Compliance' } },
  // 🔬 Records & tools › Game Activity Ledger: the window's housekeeping switches
  { key: 'ledgerDiagnosticsEnabled', home: 'advancedSystems.gameActivityLedger', label: 'Ledger diagnostics', description: 'Adds integrity checks and diagnostics to the Activity Ledger.', control: { kind: 'toggle' }, write: v113Ledger('Ledger Diagnostics') },
  { key: 'ledgerAutoPruneEnabled', home: 'advancedSystems.gameActivityLedger', label: 'Auto-prune the ledger', description: 'Old entries are removed automatically once the ledger is full.', control: { kind: 'toggle' }, write: v113Ledger('Auto-Prune Ledger') },
  { key: 'ledgerPruneRetentionLimit', home: 'advancedSystems.gameActivityLedger', label: 'Ledger entries kept when pruning', description: 'How many entries survive an automatic prune (100 to 10,000).', control: { kind: 'number', min: 100, max: 10000, step: 1, fallback: 1000 }, write: v113Ledger('Prune Retention Limit') },
  { key: 'ledgerExportCompressionEnabled', home: 'advancedSystems.gameActivityLedger', label: 'Compress ledger exports', description: 'Exported ledger files are compressed.', control: { kind: 'toggle' }, write: v113Ledger('Export Compression') },
  // 👥 Teams & automation › Competitive AI: the Team Mode AI systems switch (it sat in UX Assist Features)
  { key: 'teamModeAiSystemsEnabled', home: 'teamModeAi.competitiveAi', label: 'Team Mode AI systems', description: 'Enables the Team Mode-only system profiles.', control: { kind: 'toggle' }, write: { via: 'set', section: 'Interface → UX Assist Features', label: 'Team Mode AI Systems' } },
  // 👥 Teams & automation › Team Intelligence OS (it lived only in the LAB inspector)
  { key: 'teamIntelligenceOsEnabled', home: 'v113.teamOs', label: 'Team Intelligence OS', description: 'The team operating system that plans missions, roles and tasks for an AI team.', control: { kind: 'toggle', on: 'notFalse' }, write: { via: 'tracked', title: 'Team Intelligence 2.0' } },
  { key: 'teamOsAuthorityLevel', home: 'v113.teamOs', label: 'Team OS authority', description: 'How much the Team OS may change on its own.', control: { kind: 'select', options: (Object.keys(TEAM_OS_AUTHORITY_META) as TeamOSAuthorityLevel[]).map(level => ({ value: level, label: TEAM_OS_AUTHORITY_META[level].label })) }, write: { via: 'tracked', title: 'Team Intelligence 2.0' } },
  { key: 'teamOsEnemyEnabled', home: 'v113.teamOs', label: 'Team OS for the enemy team', description: 'The enemy AI team uses the Team OS too.', control: { kind: 'toggle', on: 'notFalse' }, write: { via: 'tracked', title: 'Team Intelligence 2.0' } },
  { key: 'teamOsFullInspectionEnabled', home: 'v113.teamOs', label: 'Team OS full inspection (debug)', description: 'Shows every Team OS record in the LAB inspector.', control: { kind: 'toggle' }, write: { via: 'tracked', title: 'Team Intelligence 2.0' } },
  // 🔬 Records & tools › ⚖️ Balance Lab: the Activity Ledger window's Balance Lab switches (V11.0 (SECTION 20BQ): their home moved here; Auto-Stress Tracking keeps the Balance Lab panel's own switch)
  { key: 'balanceLabEnabled', home: 'advancedSystems.balanceLab', description: 'Turns on the Balance Lab, which tracks game balance and runs test simulations (its tools are on the Balance Lab tab of the Activity Ledger window).', control: { kind: 'toggle' }, write: { via: 'set', section: 'Balance Lab', label: 'Balance Lab Enabled' } },
  { key: 'balanceLabSandboxMode', home: 'advancedSystems.balanceLab', description: "Keeps the Balance Lab's live changes apart from the real match.", control: { kind: 'toggle' }, write: { via: 'set', section: 'Balance Lab', label: 'Balance Lab Sandbox Mode' } },
  // The "New in V9.9 / V10.0 / V10.1" switches, each filed by its goal (Q7); they write exactly as their old sections did
  ...[...V101_FEATURE_TOGGLE_ROWS, ...V101_CLASSIC_TOGGLE_ROWS].map(row => ({ key: String(row.key), home: row.key === 'rivalRecapEnabled' ? 'v113.rivalExtras' : row.key === 'dailyFixedRulesEnabled' ? 'v113.dailyJournal' : 'v113.classicRules', label: row.label, description: row.description, control: { kind: 'toggle' } as V113RowControl, write: { via: 'tracked', title: V101_SETTINGS_HUB_SECTION_TITLE } as V113WritePath })),
  ...[...V100_FEATURE_TOGGLE_ROWS, ...V100_CLASSIC_TOGGLE_ROWS].map(row => ({ key: String(row.key), home: row.key === 'rivalRacesEnabled' ? 'v113.rivalExtras' : 'v113.classicRival', label: row.label, description: row.description, control: { kind: 'toggle' } as V113RowControl, write: { via: 'tracked', title: V100_SETTINGS_HUB_SECTION_TITLE } as V113WritePath })),
  ...[...V99_FEATURE_TOGGLE_ROWS, ...V99_CLASSIC_TOGGLE_ROWS].filter(row => row.key !== 'matchRecoveryEnabled' && row.key !== 'warnBeforeUnloadEnabled').map(row => ({ key: String(row.key), home: row.key === 'matchJournalEnabled' ? 'v113.dailyJournal' : row.key === 'turnDigestEnabled' ? 'v113.turnSummaries' : 'v113.classicLook', label: row.label, description: row.description, control: { kind: 'toggle' } as V113RowControl, write: { via: 'tracked', title: V99_SETTINGS_HUB_SECTION_TITLE } as V113WritePath })),
];
export function v113RowsFor(home: string): V113RowSpec[] { return V113_ROWS.filter(row => row.home === home); }

/** What the layered rows and the Essentials page write through: the game's own setters, handed in by the main component. */
export interface V113Writers {
  tracked: (title: string, patch: (prev: GameSettingsState) => GameSettingsState) => void;
  set: (key: string, value: unknown, label: string, section: string) => void;
  raw: (patch: (prev: GameSettingsState) => GameSettingsState) => void;
  simple: (key: string, value: boolean | string | number) => void;
  difficulty: (value: string) => void;
  learningMode: (mode: LearningMode) => void;
  theme: (theme: GameTheme) => void;
  textScale: (value: number) => void;
  open: (patch: Record<string, unknown>) => void;
  resetAskAgain: () => void;
}
export interface V113Classes { card: string; border: string; select: string; buttonSecondary: string; success: string; button: string; textMuted?: string }

/** The value a moved row writes for a toggle, and whether it reads as on (the LAB's Team OS switches count "anything but false" as on). */
export function v113ToggleState(settings: Readonly<Record<string, unknown>>, key: string, mode: 'true' | 'notFalse' = 'true'): boolean {
  return mode === 'notFalse' ? settings[key] !== false : settings[key] === true;
}
/** Flips a moved toggle through the path its original control used (a tracked flip reads the previous value, as the old sections and the LAB did). */
export function v113FlipRow(spec: V113RowSpec, on: boolean, w: V113Writers): void {
  const mode = spec.control.kind === 'toggle' ? (spec.control.on || 'true') : 'true';
  if (spec.write.via === 'tracked') {
    const k = spec.key;
    w.tracked(spec.write.title, prev => {
      const before = (prev as unknown as Record<string, unknown>)[k];
      const next = mode === 'notFalse' ? before === false : before !== true;
      return { ...prev, ...({ [k]: next } as unknown as Partial<GameSettingsState>) };
    });
    return;
  }
  v113WriteRow(spec, !on, w);
}
/** Writes a moved row's new value through the path its original control used. */
export function v113WriteRow(spec: V113RowSpec, value: unknown, w: V113Writers): void {
  const label = spec.label || v113SettingLabel(spec.key);
  if (spec.control.kind === 'explain') {
    const mode = value as CoPilotExplainMode;
    w.tracked(spec.write.via === 'tracked' ? spec.write.title : 'Co-Pilot teaching', prev => ({ ...prev, playerIntentExplainMode: mode, playerIntentExplainRoutineActions: mode === 'every' }));
    return;
  }
  if (spec.write.via === 'tracked') { const k = spec.key; w.tracked(spec.write.title, prev => ({ ...prev, ...({ [k]: value } as unknown as Partial<GameSettingsState>) })); return; }
  if (spec.write.via === 'set') { w.set(spec.key, value, spec.write.label || label, spec.write.section); return; }
  const k = spec.key;
  w.raw(prev => ({ ...prev, ...({ [k]: value } as unknown as Partial<GameSettingsState>) }));
}

export function V113Row({ spec, settings, w, cls }: { spec: V113RowSpec; settings: GameSettingsState; w: V113Writers; cls: V113Classes }): React.ReactElement {
  const rec = settings as unknown as Record<string, unknown>;
  const label = spec.label || v113SettingLabel(spec.key);
  const c = spec.control;
  const inert = v99InertSettingReason(spec.key);
  let control: React.ReactNode = null;
  if (c.kind === 'toggle') {
    const on = v113ToggleState(rec, spec.key, c.on || 'true');
    control = (
      <button type="button" aria-pressed={on} aria-label={`${label}: ${on ? 'on' : 'off'}`} data-testid={`v113-row-${spec.key}`}
        onClick={() => v113FlipRow(spec, on, w)} className={`${V116_UI.toggle} ${V116_UI.focus} ${on ? v116OnClass(cls.success) : cls.buttonSecondary}` /* V11.0 (SECTION 20BT): the ON state reads 4.5:1 or better */}>
        {on ? 'ON' : 'OFF'}
      </button>
    );
  } else if (c.kind === 'select') {
    control = (
      <select aria-label={label} data-testid={`v113-row-${spec.key}`} value={String(rec[spec.key] ?? '')} onChange={e => v113WriteRow(spec, e.target.value, w)} className={`${cls.select} ${V116_UI.field} ${V116_UI.focus} shrink-0 max-w-[16rem]` /* V11.0 (SECTION 20BT): the shared look */}>
        {c.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    );
  } else if (c.kind === 'number') {
    const n = Number(rec[spec.key]);
    control = (
      <input type="number" aria-label={label} data-testid={`v113-row-${spec.key}`} min={c.min} max={c.max} step={c.step} value={Number.isFinite(n) ? n : c.min}
        onChange={e => v113WriteRow(spec, Math.max(c.min, Math.min(c.max, Number(e.target.value) || c.fallback)), w)} className={`${cls.select} ${V116_UI.field} ${V116_UI.focus} w-28 shrink-0` /* V11.0 (SECTION 20BT): the shared look */} />
    );
  } else if (c.kind === 'explain') {
    const mode = String(rec.playerIntentExplainMode || 'high_impact');
    control = (
      <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={label} data-testid={`v113-row-${spec.key}`}>
        {V113_EXPLAIN_OPTIONS.map(o => (
          <button key={o.value} type="button" role="radio" aria-checked={mode === o.value} onClick={() => v113WriteRow(spec, o.value, w)}
            className={`${V116_UI.buttonSmall} border ${V116_UI.focus} ${mode === o.value ? `${cls.button} text-white` : `${cls.border} ${cls.buttonSecondary}`}` /* V11.0 (SECTION 20BT): the shared look */}>{o.label}</button>
        ))}
      </div>
    );
  } else {
    const ready = !c.needs || rec[c.needs] === true;
    control = (
      <button type="button" disabled={!ready} onClick={() => w.open(c.patch)} data-testid={`v113-row-${spec.key}`}
        title={ready ? undefined : `Switch on ${v113SettingLabel(c.needs || '')} first.`} className={`${V116_UI.button} shrink-0 ${V116_UI.focus} ${cls.buttonSecondary} ${V116_UI.disabled}` /* V11.0 (SECTION 20BT): the shared look */}>{c.button}</button>
    );
  }
  return (
    <div id={`settings-field-${spec.key}`} data-setting-key={spec.key} className="flex items-center justify-between gap-3 flex-wrap">
      <div className="min-w-0">
        <div className={V116_UI.name}>{label}{inert ? <V99NoEffectChip settingKey={spec.key} /> : null}</div>{/* V11.0 (SECTION 20BT): the shared look */}
        <div className={`${V116_UI.body} opacity-80`}>{spec.description}</div>
      </div>
      {control}
    </div>
  );
}


// ---- The layered view's own blocks --------------------------------------------------------------------------------------------------------------
export function V113Block({ id, title, cls, note, children }: { id: string; title: string; cls: V113Classes; note?: string; children: React.ReactNode }): React.ReactElement {
  return (
    <div id={id} data-setting-key={id} className={`${cls.border} ${V116_UI.block}` /* V11.0 (SECTION 20BT): the shared look */} data-testid={`v113-block-${id}`}>
      <div>
        <h4 className={V116_UI.title /* V11.0 (SECTION 20BT): the shared look */}>{title}</h4>
        {note ? <div className={`${V116_UI.body} opacity-80 mt-1` /* V11.0 (SECTION 20BT) */}>{note}</div> : null}
      </div>
      {children}
    </div>
  );
}
/** A setting's value in words, for the read-only list. */
export function v113FormatValue(value: unknown): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'boolean') return value ? 'On' : 'Off';
  if (typeof value === 'number') return Number.isInteger(value) ? String(value) : String(Math.round(value * 1000) / 1000);
  if (typeof value === 'string') return value === '' ? '—' : value.replace(/_/g, ' ');
  if (Array.isArray(value)) return value.length === 0 ? 'none' : value.length <= 3 && value.every(v => typeof v === 'string') ? value.join(', ') : `${value.length} items`;
  if (typeof value === 'object') { const n = Object.keys(value as Record<string, unknown>).length; return n === 0 ? 'none' : `${n} fields`; }
  return String(value);
}
/** "Set by presets": the settings of a group that have no control of their own, read-only, with their current value. */
export function V113PresetOnlyList({ group, settings, showInactive, cls }: { group: V113GroupId; settings: GameSettingsState; showInactive: boolean; cls: V113Classes }): React.ReactElement | null {
  const rec = settings as unknown as Record<string, unknown>;
  const keys = v113PresetOnlyKeys().filter(key => v113GroupOfKey(key) === group && (showInactive || !v113Inactive(key)));
  if (keys.length === 0) return null;
  return (
    <V113Block id="v113.presetsOnly" title={V113_PSEUDO['v113.presetsOnly'].title} cls={cls}
      note="These settings have no control of their own: presets, imported settings and saves set them. Here is what each one holds now.">
      <dl className="space-y-1 text-sm" data-testid={`v113-presets-only-${group}`}>
        {keys.map(key => (
          <div key={key} id={`settings-field-${key}`} data-setting-key={key} className="flex items-baseline justify-between gap-3">
            <dt className="min-w-0">{v113SettingLabel(key)}<V99NoEffectChip settingKey={key} />{V110_SETTING_VERDICTS[key] === 'reset-only' ? <span className={'ml-2 text-[11px] opacity-80' /* V11.0 (SECTION 20BT): the shared look */}>(only a reset changes it)</span> : null}</dt>
            <dd className="font-mono text-xs opacity-90 shrink-0" data-testid={`v113-value-${key}`}>{v113FormatValue(rec[key])}</dd>
          </div>
        ))}
      </dl>
    </V113Block>
  );
}

// ---- ⭐ Essentials -------------------------------------------------------------------------------------------------------------------------
export interface V113Essential { id: string; title: string; keys: readonly string[]; help: string }
/** The 12 choices (Q6 as edited: Rival difficulty writes the match's difficulty; How much help folds the guided first match and the
 *  onboarding hints; Rival turn speed takes the freed slot). Look includes the theme (the profile record, not a settings key). */
export const V113_ESSENTIALS: readonly V113Essential[] = [
  { id: 'experience', title: 'Experience', keys: ['experienceMode'], help: 'Explorer: travel and challenges. Nation: the national economy. Full: everything.' },
  { id: 'how_to_win', title: 'How to win', keys: ['winCondition'], help: 'What decides the winner at the end.' },
  { id: 'game_length', title: 'Game length', keys: ['totalDays'], help: 'Days on the match calendar. The match ends when the last day would begin.' },
  { id: 'actions_per_day', title: 'Actions per day', keys: ['actionLimitsEnabled', 'playerActionsPerDay'], help: 'Each day you get a set number of actions, or as many as you like.' },
  { id: 'rival_difficulty', title: 'Rival difficulty', keys: ['(match) aiDifficulty'], help: 'How strong your rival plays. It is part of the match, so a running match keeps the difficulty it started with.' },
  { id: 'keep_safe', title: 'Keep my match safe', keys: ['matchRecoveryEnabled', 'warnBeforeUnloadEnabled'], help: 'An autosave you can resume, and a warning before the tab closes mid-match.' },
  { id: 'how_much_help', title: 'How much help', keys: ['guidedLearning', 'guidedFirstRunEnabled', 'playerIntentOnboardingEnabled'], help: 'Tips while you play, and the guided first match for new players.' },
  { id: 'rival_turn_speed', title: 'Rival turn speed', keys: ['rivalTurnPace'], help: "How quickly the rival's turn is shown. It never changes what the rival does." },
  { id: 'look', title: 'Look', keys: ['visualMode', '(profile) theme'], help: 'The enhanced or classic look, and the colour theme.' },
  { id: 'text_size', title: 'Text size', keys: ['accessibilitySettings.textScaleMultiplier'], help: 'Makes all the text bigger or smaller.' },
  { id: 'motion', title: 'Motion', keys: ['reducedMotion'], help: 'Follow your device, or force motion on or off.' },
  { id: 'sound', title: 'Sound', keys: ['soundEnabled', 'soundVolume'], help: 'Short sound effects and their volume.' },
];
export const V113_THEMES: readonly GameTheme[] = ['dark', 'light', 'retro', 'system'];
function v113SimpleDescriptor(key: string): SimpleSettingDescriptor | undefined { return SIMPLE_SETTINGS.find(row => row.key === key); }
export interface V113EssentialsProps {
  settings: GameSettingsState;
  difficulty: string;
  difficultyLocked: boolean;
  theme: string;
  learning: LearningMode;
  w: V113Writers;
  cls: V113Classes;
}
export function V113Choice({ e, cls, children }: { e: V113Essential; cls: V113Classes; children: React.ReactNode }): React.ReactElement {
  return (
    <div id={`v113-essential-${e.id}`} data-setting-key={`v113-essential-${e.id}`} className={`${cls.border} ${V116_UI.card}` /* V11.0 (SECTION 20BT): the shared look */} data-testid={`v113-essential-${e.id}`}>
      <div><div className={V116_UI.name}>{e.title}</div><div className={`${V116_UI.meta} opacity-80`}>{e.help}</div></div>
      {children}
    </div>
  );
}
function v113Toggle(label: string, on: boolean, onClick: () => void, cls: V113Classes, testId: string): React.ReactElement {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className={V116_UI.body /* V11.0 (SECTION 20BT): the shared look */}>{label}</span>
      <button type="button" aria-pressed={on} aria-label={`${label}: ${on ? 'on' : 'off'}`} onClick={onClick} data-testid={testId}
        className={`${V116_UI.toggle} ${V116_UI.focus} ${on ? v116OnClass(cls.success) : cls.buttonSecondary}` /* V11.0 (SECTION 20BT): the ON state reads 4.5:1 or better */}>{on ? 'ON' : 'OFF'}</button>
    </div>
  );
}
/** ⭐ Essentials: the 12 choices, each writing through the call the game already uses for it (the Simple view's handler, the difficulty
 *  action, the Learn tab's mode change, the theme switch, the Text size row). A locked rule says so and when a change applies. */
export function V113EssentialsPage(p: V113EssentialsProps): React.ReactElement {
  const rec = p.settings as unknown as Record<string, unknown>;
  const byId = (id: string) => V113_ESSENTIALS.find(e => e.id === id)!;
  const sel = (aria: string, value: string, options: ReadonlyArray<{ value: string; label: string }>, onChange: (v: string) => void, testId: string, disabled = false) => (
    <select aria-label={aria} value={value} disabled={disabled} onChange={ev => onChange(ev.target.value)} data-testid={testId} className={`${p.cls.select} ${V116_UI.field} w-full ${V116_UI.focus} disabled:opacity-60` /* V11.0 (SECTION 20BT): the shared look */}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
  const range = (key: string, value: number, fmt: (v: number) => string, disabled = false) => {
    const d = v113SimpleDescriptor(key);
    return (
      <label className="flex items-center gap-3 text-sm">
        <input type="range" aria-label={d ? d.label : key} min={d?.min ?? 0} max={d?.max ?? 100} step={d?.step ?? 1} value={value} disabled={disabled}
          onChange={ev => p.w.simple(key, Number(ev.target.value))} className={`flex-1 ${V116_UI.focus}` /* V11.0 (SECTION 20BT): the shared look */} data-testid={`v113-essential-input-${key}`} />
        <span className="w-28 text-right">{fmt(value)}</span>
      </label>
    );
  };
  const exp = v113SimpleDescriptor('experienceMode');
  const days = Number(rec.totalDays) || DEFAULT_GAME_SETTINGS.totalDays;
  const perDay = Number(rec.playerActionsPerDay) || DEFAULT_GAME_SETTINGS.playerActionsPerDay;
  const vol = sanitizeSoundVolume(rec.soundVolume);
  const lookOptions = v113SimpleDescriptor('visualMode')?.options || [{ value: 'enhanced', label: 'Enhanced' }, { value: 'classic', label: 'Classic' }];
  const motionOptions = v113SimpleDescriptor('reducedMotion')?.options || [{ value: 'system', label: 'Follow system' }, { value: 'on', label: 'Reduce' }, { value: 'off', label: 'Full motion' }];
  return (
    <V113Block id="v113.essentials" title="⭐ Essentials" cls={p.cls} note="The 12 choices most players want. Everything else is filed under the five groups above, and the search finds every setting.">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3" data-testid="v113-essentials">
        <V113Choice e={byId('experience')} cls={p.cls}>
          {sel('Experience', String(rec.experienceMode || 'full'), exp?.options || [], v => p.w.simple('experienceMode', v), 'v113-essential-input-experienceMode')}
        </V113Choice>
        <V113Choice e={byId('how_to_win')} cls={p.cls}>
          {sel('How to win', String(rec.winCondition || 'money'), WIN_METRIC_OPTIONS.map(o => ({ value: o, label: WIN_METRIC_LABELS[o] })), v => p.w.simple('winCondition', v), 'v113-essential-input-winCondition')}
          <V101RuleLockNote ruleKey="winCondition" settings={p.settings} />
        </V113Choice>
        <V113Choice e={byId('game_length')} cls={p.cls}>
          {range('totalDays', days, v => `${v} days`)}
          <div className="text-xs opacity-75">{v101GameLengthLabel(days)}</div>
          <V101RuleLockNote ruleKey="totalDays" settings={p.settings} />
        </V113Choice>
        <V113Choice e={byId('actions_per_day')} cls={p.cls}>
          {v113Toggle('Daily action limit', rec.actionLimitsEnabled === true, () => p.w.simple('actionLimitsEnabled', rec.actionLimitsEnabled !== true), p.cls, 'v113-essential-input-actionLimitsEnabled')}
          {range('playerActionsPerDay', perDay, v => `${v} a day`, rec.actionLimitsEnabled !== true)}
        </V113Choice>
        <V113Choice e={byId('rival_difficulty')} cls={p.cls}>
          {sel('Rival difficulty', p.difficulty, Object.keys(AI_DIFFICULTY_PROFILES).map(key => ({ value: key, label: String((AI_DIFFICULTY_PROFILES[key] as { name?: unknown }).name || key) })), v => p.w.difficulty(v), 'v113-essential-input-aiDifficulty', p.difficultyLocked)}
          {p.difficultyLocked ? <div className="text-xs opacity-80" role="note" data-testid="v113-difficulty-locked">🔒 {V101_RULE_LOCK_REASON}</div> : null}
        </V113Choice>
        <V113Choice e={byId('keep_safe')} cls={p.cls}>
          {v113Toggle(V99_FEATURE_TOGGLE_ROWS.find(r => r.key === 'matchRecoveryEnabled')?.label || 'Autosave & Resume', rec.matchRecoveryEnabled === true, () => p.w.simple('matchRecoveryEnabled', rec.matchRecoveryEnabled !== true), p.cls, 'v113-essential-input-matchRecoveryEnabled')}
          {v113Toggle(V99_FEATURE_TOGGLE_ROWS.find(r => r.key === 'warnBeforeUnloadEnabled')?.label || 'Warn before closing the tab mid-match', rec.warnBeforeUnloadEnabled === true, () => p.w.simple('warnBeforeUnloadEnabled', rec.warnBeforeUnloadEnabled !== true), p.cls, 'v113-essential-input-warnBeforeUnloadEnabled')}
        </V113Choice>
        <V113Choice e={byId('how_much_help')} cls={p.cls}>
          <div className="flex flex-wrap gap-1" role="radiogroup" aria-label="Tips while you play" data-testid="v113-essential-input-guidedLearning">
            {LEARNING_MODE_OPTIONS.map(o => (
              <button key={o.id} type="button" role="radio" aria-checked={p.learning === o.id} title={o.detail} onClick={() => p.w.learningMode(o.id)}
                className={`${V116_UI.buttonSmall} border ${V116_UI.focus} ${p.learning === o.id ? `${p.cls.button} text-white` : `${p.cls.border} ${p.cls.buttonSecondary}`}` /* V11.0 (SECTION 20BT): the shared look */}>{o.label}</button>
            ))}
          </div>
          {v113Toggle('Guided first match', rec.guidedFirstRunEnabled !== false, () => p.w.simple('guidedFirstRunEnabled', rec.guidedFirstRunEnabled === false), p.cls, 'v113-essential-input-guidedFirstRunEnabled')}
        </V113Choice>
        <V113Choice e={byId('rival_turn_speed')} cls={p.cls}>
          {sel('Rival turn speed', String(rec.rivalTurnPace || 'normal'), RIVAL_TURN_PACE_OPTIONS.map(o => ({ value: o.id, label: `${o.label} — ${o.hint}` })), v => p.w.simple('rivalTurnPace', v), 'v113-essential-input-rivalTurnPace')}
        </V113Choice>
        <V113Choice e={byId('look')} cls={p.cls}>
          {sel('Look', resolveVisualMode(p.settings), lookOptions, v => p.w.simple('visualMode', v), 'v113-essential-input-visualMode')}
          <div className={`flex ${p.cls.border} border rounded overflow-hidden w-fit`} role="radiogroup" aria-label="Theme" data-testid="v113-essential-input-theme">
            {V113_THEMES.map(t => (
              <button key={t} type="button" role="radio" aria-checked={p.theme === t} onClick={() => p.w.theme(t)}
                className={`${V116_UI.segment} capitalize ${V116_UI.focus} ${p.theme === t ? `${p.cls.button} text-white` : p.cls.buttonSecondary}` /* V11.0 (SECTION 20BT): the shared look */}>{t}</button>
            ))}
          </div>
        </V113Choice>
        <V113Choice e={byId('text_size')} cls={p.cls}>
          <V101TextScaleControl value={(rec.accessibilitySettings as { textScaleMultiplier?: unknown } | undefined)?.textScaleMultiplier} buttonClassName={p.cls.buttonSecondary} onChange={next => p.w.textScale(next)} />
        </V113Choice>
        <V113Choice e={byId('motion')} cls={p.cls}>
          {sel('Motion', isReducedMotionPreference(rec.reducedMotion) ? String(rec.reducedMotion) : 'system', motionOptions, v => p.w.simple('reducedMotion', v), 'v113-essential-input-reducedMotion')}
        </V113Choice>
        <V113Choice e={byId('sound')} cls={p.cls}>
          {v113Toggle('Sound effects', rec.soundEnabled !== false, () => p.w.simple('soundEnabled', rec.soundEnabled === false), p.cls, 'v113-essential-input-soundEnabled')}
          {range('soundVolume', vol, v => `${Math.round(v * 100)}%`, rec.soundEnabled === false)}
        </V113Choice>
      </div>
      {v116EssentialsClassicRow(p.settings, p.w, p.cls)}{/* V11.0 (SECTION 20BU): the classic switch, after the 12 choices */}
    </V113Block>
  );
}

// ---- The group bar (in place of the 11 tabs) ----------------------------------------------------------------------------------------------------
export function V113GroupNav({ active, searching, showInactive, inactiveCount, onGroup, onShowInactive, onClassic, cls, extra }: {
  active: V113GroupId; searching: boolean; showInactive: boolean; inactiveCount: number;
  onGroup: (g: V113GroupId) => void; onShowInactive: (on: boolean) => void; onClassic: () => void; cls: V113Classes;
  extra?: React.ReactNode; // V11.0 (SECTION 20BP): the What's in the game button (absent or null: the bar draws exactly as before)
}): React.ReactElement {
  const counts = v113GroupKeyCounts();
  return (
    <div className={`px-3 py-2 border-b ${cls.border} ${searching ? 'opacity-70' : ''} flex items-center gap-2 flex-wrap shrink-0` /* V11.0 (SECTION 20BT): the shared look */} role="tablist" aria-label="Settings groups" data-testid="v113-group-nav">
      {V113_GROUPS.map(g => (
        <button key={g.id} type="button" role="tab" aria-selected={!searching && active === g.id} title={g.goal} onClick={() => onGroup(g.id)} data-testid={`v113-group-${g.id}`}
          className={`${V116_UI.tab} ${V116_UI.focus} ${!searching && active === g.id ? `${cls.button} text-white font-bold` : cls.buttonSecondary}` /* V11.0 (SECTION 20BT): the shared look */}>
          {g.icon} {g.label} <span className="font-normal">{counts[g.id]}</span>{/* V11.0 (SECTION 20BT): the ON state and its count read 4.5:1 or better in every theme */}
        </button>
      ))}
      {extra ? extra : null /* V11.0 (SECTION 20BP) */}
      <label className="ml-auto flex items-center gap-1.5 text-xs whitespace-nowrap shrink-0" title="Settings that have no effect in this version">
        <input type="checkbox" checked={showInactive} onChange={e => onShowInactive(e.target.checked)} className={V116_UI.focus} data-testid="v113-show-inactive" />{/* V11.0 (SECTION 20BT): the shared look */}
        Show inactive ({inactiveCount})
      </label>
      <button type="button" onClick={onClassic} className={`${V116_UI.buttonSmall} whitespace-nowrap shrink-0 ${V116_UI.focus} ${cls.buttonSecondary}` /* V11.0 (SECTION 20BT): the shared look */} data-testid="v113-classic-layout" title="Back to the 11 classic tabs">Classic tabs</button>
    </div>
  );
}


// ---- The Learn tab's mode change, shared ------------------------------------------------------------------------------------------------------------
/** What choosing a Guided Learning mode writes (the INTELLIGENCE › Learn buttons and Essentials › How much help call this one function). */
export function v113LearningModeSettings(prev: GameSettingsState, mode: LearningMode, turn: number): GameSettingsState {
  if (mode === 'off') return { ...prev, playerIntentOnboardingEnabled: false };
  const cur = sanitizeLearningState(prev.guidedLearning);
  const learning = cur.skipGuidance || cur.welcome === 'pending' ? applyLearningEvent(cur, { kind: 'welcome', welcome: 'started', turn }) : cur;
  return { ...prev, playerIntentOnboardingEnabled: true, smartSettingsProfile: { ...(prev.smartSettingsProfile || {}), guidance: mode } as unknown as GameSettingsState['smartSettingsProfile'], guidedLearning: learning };
}

// ---- The controller: what the Settings hub draws in the layered view --------------------------------------------------------------------------
export interface V113Deps {
  settings: GameSettingsState;
  ui: { readonly v113Group?: unknown; readonly v113GroupTab?: unknown; readonly v113ShowInactive?: unknown; readonly settingsActiveTab?: unknown };
  teamMode: boolean;
  difficulty: string;
  difficultyLocked: boolean;
  learning: LearningMode;
  theme: string;
  w: V113Writers;
  cls: V113Classes;
  updateUiState: (patch: Record<string, unknown>) => void;
  askAgainPrefs: Readonly<Partial<Record<string, boolean>>> | null | undefined;
  disabledClassName: string;
  /** V11.0 (SECTION 20BP): drawn in the group bar (What's in the game's button while it is on). */
  navExtra?: React.ReactNode;
}
export interface V113Layers {
  on: boolean;
  group: V113GroupId;
  /** The hub for one draw (null with the switch off: the hub draws exactly as before). */
  hub: (searchMatchedIds: ReadonlySet<string> | null) => V113Hub | null;
  nav: (searching: boolean) => React.ReactElement;
  head: (hub: V113Hub) => React.ReactNode;
  tail: (hub: V113Hub) => React.ReactNode;
}
export function v113SettingsLayers(d: V113Deps): V113Layers {
  const on = v113LayersOn(d.settings);
  const group = v113ActiveGroup(d.ui);
  const showInactive = d.ui.v113ShowInactive === true;
  const teamsOpen = v113TeamsOpen(d.settings, d.teamMode);
  const tab = typeof d.ui.settingsActiveTab === 'string' ? d.ui.settingsActiveTab : 'home';
  const rowsNode = (rows: V113RowSpec[]): React.ReactNode => (rows.length === 0 ? null : (
    <div className="space-y-4">{rows.map(spec => <V113Row key={spec.key} spec={spec} settings={d.settings} w={d.w} cls={d.cls} />)}</div>
  ));
  const block = (id: V113PseudoId, hub: V113Hub): React.ReactNode => {
    if (!hub.view.pseudoVisible(id)) return null;
    if (id === 'v113.essentials') return <V113EssentialsPage key={id} settings={d.settings} difficulty={d.difficulty} difficultyLocked={d.difficultyLocked} theme={d.theme} learning={d.learning} w={d.w} cls={d.cls} />;
    if (id === 'v113.presetsOnly') return <V113PresetOnlyList key={id} group={group} settings={d.settings} showInactive={showInactive} cls={d.cls} />;
    if (id === 'v113.askAgain') {
      return (
        <V113Block key={id} id={id} title={V113_PSEUDO[id].title} cls={d.cls} note={'Questions you answered with “Don’t ask me again” can be turned back on here.'}>
          <V99AskAgainRow prefs={d.askAgainPrefs} onReset={d.w.resetAskAgain} buttonClassName={d.cls.buttonSecondary} disabledClassName={d.disabledClassName} />
        </V113Block>
      );
    }
    if (id === 'v113.teamsGate') {
      const hidden = Object.entries(V113_HOME_KEYS).filter(([home]) => v113GroupOfHome(home) === 'teams' && !V113_TEAMS_SOLO_SECTIONS.includes(home)).reduce((n, [, keys]) => n + keys.length, 0) - 1;
      const masterOn = d.settings.teamCompetitiveAiEnabled === true;
      return (
        <V113Block key={id} id={id} title={V113_PSEUDO[id].title} cls={d.cls}
          note={`${hidden} team settings appear while a Team Mode match is running or this switch is on. Auto Mode, Human Player Automation and Priority Resolution work in any match and are below.`}>
          <div id={`settings-field-${V113_TEAMS_MASTER_KEY}`} data-setting-key={V113_TEAMS_MASTER_KEY} className="flex items-center justify-between gap-3">
            <div><div className="font-semibold">Enable Competitive AI</div><div className="text-sm opacity-75">Coordinated, harder Team Mode AI opponents and teammates.</div></div>
            <button type="button" aria-pressed={masterOn} data-testid="v113-teams-master" onClick={() => d.w.tracked('Team Brain', prev => ({ ...prev, teamCompetitiveAiEnabled: !prev.teamCompetitiveAiEnabled }))}
              className={`${V116_UI.toggle} ${V116_UI.focus} ${masterOn ? v116OnClass(d.cls.success) : d.cls.buttonSecondary}` /* V11.0 (SECTION 20BT): the ON state reads 4.5:1 or better */}>{masterOn ? 'ON' : 'OFF'}</button>
          </div>
        </V113Block>
      );
    }
    const rows = v113RowsFor(id).filter(spec => hub.view.keyVisible(spec.key, id));
    if (rows.length === 0) return null;
    return <V113Block key={id} id={id} title={V113_PSEUDO[id].title} cls={d.cls}>{rowsNode(rows)}</V113Block>;
  };
  const blocksAt = (place: 'head' | 'tail', hub: V113Hub): React.ReactNode[] =>
    (Object.keys(V113_PSEUDO) as V113PseudoId[]).filter(id => V113_PSEUDO[id].place === place).map(id => block(id, hub)).filter(node => node !== null);
  return {
    on,
    group,
    hub: (searchMatchedIds) => {
      if (!on) return null;
      const view = v113BuildView({ group, showInactive, teamsOpen, searchMatchedIds });
      return v113CreateHub(view,
        home => rowsNode(v113RowsFor(home).filter(spec => view.keyVisible(spec.key, home))),
        blockId => { const meta = V113_MOVED_BLOCKS[blockId]; return <div className={`${V116_UI.kicker} opacity-80 mb-2` /* V11.0 (SECTION 20BT): the shared look */}>{meta.title} · moved here from {meta.from}</div>; });
    },
    nav: (searching) => (
      <V113GroupNav active={group} searching={searching} showInactive={showInactive} inactiveCount={v113InactiveKeys().length} cls={d.cls} extra={d.navExtra} /* V11.0 (SECTION 20BP) */
        onGroup={g => d.updateUiState({ v113Group: g, v113GroupTab: tab })}
        onShowInactive={value => d.updateUiState({ v113ShowInactive: value })}
        onClassic={() => { d.w.set('settingsLayersEnabled', false, V113_LABEL, 'Interface → Settings Layout'); d.updateUiState({ settingsActiveTab: V113_GROUP_TAB[group] }); }} />
    ),
    head: hub => <>{blocksAt('head', hub)}</>,
    tail: hub => <>{blocksAt('tail', hub)}</>,
  };
}

/** The body of Settings › Interface & Accessibility › 🗂️ Settings Layout (the switch's own row; the classic view shows it too). */
export function V113LayoutSettingsBody({ on, onToggle, onClassName, offClassName }: { on: boolean; onToggle: () => void; onClassName: string; offClassName: string }): React.ReactElement {
  return (
    <div className="space-y-3 text-xs" data-testid="v113-layout-settings">
      <div id="settings-field-settingsLayersEnabled" data-setting-key="settingsLayersEnabled" className="flex items-center justify-between gap-3">
        <div>
          <div className="font-semibold text-sm">{V113_LABEL}</div>
          <div className="opacity-75">{V113_DESCRIPTION} (On by default)</div>{/* V11.0 (SECTION 20BU): on by default (UX-6) */}
        </div>
        <button type="button" id="v113-setting-settingsLayersEnabled" data-testid="v113-setting-settingsLayersEnabled" aria-pressed={on} aria-label={`${V113_LABEL}: ${on ? 'on' : 'off'}`}
          onClick={onToggle} className={`px-4 py-2 rounded font-semibold shrink-0 ${on ? onClassName : offClassName}`}>{on ? 'ON' : 'OFF'}</button>
      </div>
    </div>
  );
}


