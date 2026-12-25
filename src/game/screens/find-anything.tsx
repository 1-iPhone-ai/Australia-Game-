// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useCallback } from '../core/use-callback';
import { DEFAULT_GAME_SETTINGS, SETTINGS_HUB_FIELD_META } from '../data/default-settings';
import { SMART_CONTROLLABLE_SETTINGS_REGISTRY } from '../core/helpers';
import { type GameSettingsState } from '../saves/save-load-replay';
import { SETTINGS_HUB_SECTION_INDEX } from '../assistants/guardian';
import { SETTINGS_HUB_TAB_LABELS, type SettingsHubTabId } from '../assistants/strategy-planner';
import { globalUISurfaceManager } from './shared-parts';
import { type ExperienceLayer, LAB_GROUP_META, type LabEntry, type V9SelfTestResult } from './play-experience';
import { SIMPLE_SETTINGS } from './first-run';
import { V99_INERT_SETTINGS } from './play-screen-v99';
import { v101DialogProps, v101DialogTitleId, v101ScrollBehavior } from './play-screen-v101';
import { V101_INERT_SETTINGS } from './settings-truth';
import { V110_FIND_DESCRIPTION, V110_FIND_LABEL, v110FindAnythingOn } from '../data/foundations-v110';
import { V113_SYNONYM_BOOST, v113EssentialEntries, v113LayeredEntry, v113ScoreEntry, v113SettingLabel, v113SynonymTargets } from './find-anything-words';
import { v114IndexFor, v114IsPagePhrase, v114SynonymTargets } from './whats-in-the-game';
import { v115IndexFor, v115SynonymTargets } from './docked-panel';
import { V116_UI } from './one-look';
import { v116SynonymTargets } from './switch-over';
import { type AtlasFindCommands, type AtlasFindView } from '../../atlas/find';
import { askPrepare } from '../ask/ask-reader';
import { type FindSpot, findStatus } from '../windows/find-page';
// </imports>
// ============================================================================
// SECTION 20BM: V11.0 FIND ANYTHING — ONE SEARCH BOX OVER ACTIONS, SCREENS, SETTINGS, SHORTCUTS AND LAB CARDS
// ============================================================================
// Package UX-2. Off by default (findAnythingEnabled, SECTION 20BL). With it on, a 🔎 Find button in the play screen's header
// and Ctrl/⌘+K open one dialog; type, and the results list every match from:
//   actions and screens  V110_FIND_PLACES: each window, panel and play action, with the call its own button makes;
//   settings             every key of DEFAULT_GAME_SETTINGS (all 600), by its label or its key, routed to the section whose
//                        control really changes it (V110_SETTING_ROUTES), with a note when it has no control of its own;
//   settings sections    every section of SETTINGS_HUB_SECTION_INDEX and the Balance Lab;
//   shortcuts            the 17 shortcut groups of the map (§10);
//   LAB cards            the 48 LAB cards, opened through the card's own onOpen;
//   Ask                  any text as a question for the game ("Ask the game"), answered on the Intelligence tab.
// A result opens the real thing through the same path its button uses (the router never opens a window by any other way),
// and says why when it cannot open now (no match, not your turn, a switch is off: it then offers that switch).
// Ranking is deterministic: a score from where the words matched, then the kind, then the entry's place in the index.
// Nothing here reads the clock, draws a random number or touches the match: it only reads settings and the interface state.
// The data block below is generated from V11.0_UX_MAP.md (UX-1); v110fa walks every id in it.
// ============================================================================

export type V110FindKind = 'action' | 'screen' | 'setting' | 'section' | 'shortcut' | 'lab' | 'ask' | 'essential' | 'feature'; // V11.0 (SECTION 20BO): + the 12 Essentials. V11.0 (SECTION 20BP): + the 101 feature cards
export type V110FindLayer = 'play' | 'intelligence' | 'lab';
/** The game's own handlers a result may call (the AustraliaGame component hands the real ones to useV110FindAnything). */
export type V110FindCall = 'endTurn' | 'saveGame' | 'clearNotifications' | 'uiRescue' | 'toggleMap' | 'openNegotiations' | 'openTuningLab'
  | 'openPipelineInspector' | 'openReplayStudio' | 'openLeaveMatch' | 'openPresetManager' | 'openImportExport' | 'openAskDrawer' | 'openDiagnosticsDrawer';
/** How a result opens. 'ui' sets the interface flags the window's own button sets; 'settings' goes through navigateToSettings (and may press a button
 *  inside Settings, e.g. the Game Experience view); 'layer' switches PLAY / INTELLIGENCE / LAB and scrolls to a section; 'call' runs a game handler;
 *  'lab' runs the LAB card's own onOpen; 'ask' asks the game; 'none' opens nothing (the result only explains). */
export type V110FindRoute =
  | { kind: 'ui'; patch: Readonly<Record<string, boolean | string>> }
  | { kind: 'settings'; tab: SettingsHubTabId; section?: string; field?: string; press?: string }
  | { kind: 'layer'; layer: V110FindLayer; anchor?: string; ask?: string; patch?: Readonly<Record<string, boolean>> } // V11.1: patch = the part of the tab to open
  | { kind: 'call'; call: V110FindCall }
  | { kind: 'lab'; cardId: string }
  | { kind: 'ask'; query: string }
  | { kind: 'none' };
/** Facts about the match a play-screen button checks before it is enabled. */
export type V110FindFact = 'shopRegion' | 'competitiveMode' | 'loansForPlayer' | 'allChallengesCompleted' | 'teamMode';
/** When a result can open: everything listed must hold. */
export interface V110FindNeeds {
  match?: boolean;
  menu?: boolean;
  humanTurn?: boolean;
  /** Switches that must all be on (a dotted path reaches into an object setting, e.g. 'dockSettings.enabled'). */
  on?: readonly string[];
  /** Switches of which at least one must be on. */
  anyOn?: readonly string[];
  facts?: readonly V110FindFact[];
  /** The play-screen button the guided first match may still be hiding (isFirstRunActionVisible). */
  firstRunAction?: string;
}
export interface V110FindEntry {
  id: string;
  kind: V110FindKind;
  title: string;
  /** Where it lives, in the words of the screen ("Settings › Gameplay & Rules › 🎲 Match Variety"). */
  where: string;
  route: V110FindRoute;
  /** Lower-case search text: synonyms, keys, section words. */
  keywords: string;
  /** Said in the result: a setting with no control of its own, a control behind another switch, an event-only window. */
  note?: string;
  needs?: V110FindNeeds;
  settingKey?: string;
  sectionId?: string;
  surfaceId?: string;
  shortcutId?: string;
  labCardId?: string;
  /** The entry's place in the index (the last tie-break of the ranking). */
  order: number;
}
/** One row of the hand-written places and shortcuts tables. */
export interface V110FindPlace {
  id: string;
  kind: 'action' | 'screen' | 'shortcut';
  title: string;
  where: string;
  route: V110FindRoute;
  keywords?: string;
  note?: string;
  needs?: V110FindNeeds;
  surfaceId?: string;
  shortcutId?: string;
}

// ---- The UX-1 map, as data (generated from V11.0_UX_MAP.md by the UX-2 audit scripts; v110fa walks every id below) ------------------------
/** Labels the settings' own controls show, for keys no registry labels (read from the controls' { key, label } rows and settingLabel arguments). Others fall back to the field metadata, the smart registry, the Simple view or the key in words. */
export const V110_SETTING_LABELS: Readonly<Record<string, string>> = {
  allowSettingsCategoryCollapse: "Allow Settings Category Collapse",
  startSettingsCategoryCollapsed: "Start Settings Category Collapsed",
  settingsCategoryNavigationMode: "Settings Category Navigation Mode",
  rememberCategoryNavigationState: "Remember Category Navigation State",
  rememberCategoryNavigationMode: "Remember Category Navigation Mode",
  autoCollapseCategoriesOnNarrow: "Auto Collapse Categories On Narrow Screen",
  keepQuickActionsReopenHandleWhenClosed: "Keep Reopen Button When Closed",
  fullyHideQuickActionsWhenClosed: "Fully Hide Quick Actions When Closed",
  uiRescueSettings: "UI Rescue Settings",
  rescueSettings: "Rescue Settings",
  safeAreaPreviewSettings: "Safe-Area Preview",
  accessibilitySettings: "Accessibility Settings",
  diagnosticsSettings: "Diagnostics Settings",
  aiCommandCenterUiEnabled: "AI Command Center UI",
  startScreenConflictProtection: "Start-Screen Conflict Protection",
  showFloatingControlsOnStartScreen: "Show Floating Controls on Start Screen",
  startScreenFloatingLayout: "Start Screen Floating Layout",
  restoreEligibleFloatingControlsAfterMatchStarts: "Restore Floating Controls After Match Starts",
  hideGameplaySidePanelsOnStartScreen: "Hide Gameplay Side Panels on Start Screen",
  aiWinConditionAdaptationV2Enabled: "AI Win-Condition Adaptation V2",
  directiveStrength: "AI Directive Strength",
  directiveBudgetEnabled: "Directive Budget",
  directivesPerTurn: "Directives Per Turn",
  directiveEscalationCost: "Directive Escalation Cost",
  aiRelicEquipPriority: "AI Relic Equip Priority",
  aiCrisisMitigationPriority: "AI Crisis Mitigation Priority",
  aiStrategyLabSafeRangesEnabled: "Safe Ranges",
  aiStrategyLabExtremeModeEnabled: "Extreme Mode",
  aiStrategyLabSeparateProfilesEnabled: "Separate Teammate and Opponent Profiles",
  aiStrategyLabScorePreviewEnabled: "Before vs After Score Preview",
  aiStrategyLabWarningsEnabled: "Strategy Warnings",
  aiStrategyLabDesignerNotesEnabled: "Designer Notes",
  aiMemoryEnabled: "AI Memory",
  aiMemoryInfluenceStrength: "Memory Influence Strength",
  aiMemoryInspectionEnabled: "Show AI Memory Inspection",
  aiMemoryFullInspectionEnabled: "Full Memory Inspection (Debug)",
  aiStrategicLearningEnabled: "Strategic Learning",
  aiStrategicLearningStrength: "Strategic Learning Strength",
  aiPersistentMemoryEnabled: "Persistent AI Memory",
  aiPersistentLearningEnabled: "Write Persistent Profiles",
  aiPersistentIdentityMode: "Persistent Identity",
  aiPersistentAskOnAbandon: "Ask Before Saving Abandoned Matches",
  aiPersistentAivsAiEnabled: "Persist AI-vs-AI Matches",
  aiCommunicationEnabled: "AI Communication",
  aiCommunicationProactiveEnabled: "Proactive Intelligence",
  aiCommunicationProactiveFrequency: "Proactive Frequency",
  aiCommunicationAutonomyLevel: "Communication Autonomy",
  creditScoreEnabled: "Credit Score Engine",
  adaptiveAiEnabled: "Adaptive AI (\"Comeback Mode\")",
  adaptiveAiRiskBias: "Adaptive AI Risk Appetite",
  regionalStandingEnabled: "Regional Standing System",
  regionalStandingDecayRate: "Standing Decay Rate",
  aiStandingWeight: "AI Standing Weight",
  aiStandingPriority: "AI Standing Action Priority",
  externalTerritoriesEnabled: "External Territories System",
  territoryEquipmentGateEnabled: "Territory Equipment Gate",
  territoryTravelMode: "Territory Travel Mode",
  multiTurnJourneyEnabled: "Multi-Turn Journeys",
  decisionTransparencyRealtimeBreakdown: "Show Real-Time Decision Breakdown",
  decisionTransparencyTimeline: "Show Decision Timeline",
  decisionTransparencySettingContributions: "Show Per-Setting Contributions",
  decisionTransparencyReasonExplanations: "Show Reason Explanations",
  decisionTransparencyAlternativeActions: "Show Alternative Actions",
  decisionTransparencyPriorityFlow: "Show Priority Flow",
  decisionTransparencyMultiAiOverviewEnabled: "Multi-AI Overview",
  decisionTransparencyShowPerAiMiniCards: "Show Per-AI Mini Cards",
  decisionTransparencyShowAdaptiveActorBreakdown: "Show Adaptive AI Actor Breakdown",
  decisionTransparencyShowTeamAdaptiveSource: "Show Team Adaptive Source",
  decisionTransparencyShowActorAppliedEffects: "Show Actor Applied Effects",
  decisionTransparencyShowOnlyActiveAis: "Show Only Active AIs",
  decisionTransparencyShowUnaffectedAis: "Show Unaffected AIs",
  gameActivityLedgerEnabled: "Master Ledger",
  gameActivityLedgerIncludeInSaveFile: "Include in Save File",
  gameActivityLedgerMaxEvents: "Max Recorded Events",
  gameActivityLedgerRetentionPolicy: "Retention Policy",
  gameActivityLedgerRecordingPaused: "Recording Pause",
  aiPipelineInspectorEnabled: "AI Action Pipeline Inspector",
  diag2OverlayEnabled: "DIAG-2 Overlay",
  coPilotStartPhaseOverlayEnabled: "Co-Pilot Start Box",
  postMatchDebriefEnabled: "Post-Match Debrief Analytics",
  scenarioModeEnabled: "Scenario Mode",
  selectedScenarioId: "Selected Scenario ID",
  dynamicCrisesEnabled: "Dynamic Crises",
  campaignModeEnabled: "Campaign Mode",
  whatIfTimelinesEnabled: "What-If Timelines",
  negotiationMode: "Negotiation Mode",
  negotiationOptions: "Suggest Counter-Offers",
  uxAssistPackEnabled: "UX Assist Pack",
  simplifiedActionBarEnabled: "Simplified Action Bar",
  disabledActionFeedbackEnabled: "Disabled Button Feedback",
  interactiveMapEnabled: "Interactive Map",
  winConditionCoachEnabled: "Win-Condition Coach",
  settingsPresetsEnabled: "Settings Presets",
  groupedInventoryCardsEnabled: "Grouped Inventory Cards",
  nationalSystemsEnabled: "National Systems & Networks",
  industriesEnabled: "Industries & Supply Chains",
  infraNetworksEnabled: "Strategic Infrastructure Networks",
  megaprojectsEnabled: "National Megaprojects",
  nationalDevelopmentEnabled: "National Development Strategy",
  innovationEnabled: "Innovation & Emerging Capabilities",
  systemicRiskEnabled: "Resilience & Systemic Risk",
  nationalPrioritiesEnabled: "Dynamic National Priorities",
  economicGeographyEnabled: "Regional Competition & Economic Geography",
  workforceHumanCapitalEnabled: "Workforce, Skills & Human Capital",
  stateCapacityEnabled: "Adaptive Governance & State Capacity",
  publicFinanceEnabled: "Public Finance & Fiscal Capacity",
  householdsEnabled: "Households & Living Standards",
  teamModeAiSystemProfile: "Team Mode AI System Profile",
  teamBrainV63Enabled: "Team Brain",
  teamBrainModeV63: "Team Brain Mode",
  teamBrainStrategyModesEnabled: "Strategy Modes",
  teamBrainPersonalitiesEnabled: "AI Personalities",
  teamBrainTeammateSupportEnabled: "Teammate Support Logic",
  teamBrainOpponentPressureEnabled: "Opponent Pressure Logic",
  teamBrainComebackLogicEnabled: "Comeback Logic",
  teamBrainRecoveryLogicEnabled: "Recovery Logic",
  teamBrainTravelDisciplineEnabled: "Travel Discipline",
  teamBrainResourceLogicEnabled: "Resource Logic",
  teamBrainExplanationEnabled: "Team Brain Explanations",
  teamBrainOpponentPressureBias: "Opponent Pressure Bias",
  teamBrainTravelDiscipline: "Travel Discipline",
  teamBrainRiskScaling: "Risk Scaling",
  teamCompetitiveAiEnabled: "Competitive AI",
  teamAiActionOverridesEnabled: "AI Action Overrides",
  teamAiOverrideEscalatingCostEnabled: "Escalating Cost",
  teamAiOverrideFatigueEnabled: "Override Fatigue",
  teamAiOverrideTransparencyEnabled: "Show in Transparency",
  teamAiActionLendingEnabled: "Action Lending",
  teamAiEndgameAggressionMultiplier: "Team AI Endgame Aggression",
  teamCashVaultEnabled: "Team Cash Vault",
  vaultLockPercentage: "Protected Cash",
  teamIntelligenceOsEnabled: "Team Intelligence 2.0",
  teamOsAuthorityLevel: "Team OS Authority",
  economyRecoverySpendingCap: "Recovery Spending Limit",
  parallelAiPlanningEnabled: "Parallel AI Planning",
  teamTreasuryEnabled: "Team Treasury",
  teamAiOverseerSystemEnabled: "Overseer system",
  humanAutomationTransparencyEnabled: "Human Automation Transparency",
  automationSequenceLaunchEnabled: "Automation Sequence Launch",
  automationSlotProgressionEnabled: "Automation Slot Progression",
  automationRunHistoryEnabled: "Automation Run History",
  automationExtendedTriggersEnabled: "Automation Extended Triggers",
  automationExtendedActionsEnabled: "Automation Extended Actions",
  automationConflictWarningsEnabled: "Automation Conflict Warnings",
  automationDailyDigestEnabled: "Automation Daily Digest",
  automationImportExportEnabled: "Automation Import/Export",
  replayComparisonToleranceThreshold: "Replay Comparison Tolerance Threshold",
  replayComparisonIgnoreMinorTiming: "Ignore Minor Timing Drift",
  aiEffectivenessScorecardEnabled: "AI Effectiveness Scorecard",
  aiEffectivenessTrackCompliance: "AI Effectiveness Track Compliance",
  balanceLabEnabled: "Balance Lab",
  balanceLabAutoStressTracking: "Balance Lab Auto Stress Tracking",
  balanceLabSandboxMode: "Balance Lab Sandbox Mode",
  ledgerDiagnosticsEnabled: "Ledger Diagnostics",
  ledgerPruneRetentionLimit: "Prune Retention Limit",
  ledgerAutoPruneEnabled: "Auto-Prune Ledger",
  ledgerExportCompressionEnabled: "Export Compression",
  enableAiCalibrationLearning: "AI Calibration Learning",
  aiCalibrationLearningRate: "Learning Rate",
  enableCounterfactualEvaluation: "Counterfactual Evaluation",
  enablePersistentOpponentModels: "Persistent Opponent Models",
  planSwitchingCost: "Plan Switching Cost",
  teamOverviewDensity: "Team Overview Density",
  showGuardianInQuickActions: "Show Guardian AI Safety in Quick Actions",
  autoModeSettings: "Auto Mode (Adaptive Match Manager)",
  conflictControlSettings: "Floating UI Conflict Control",
  conflictControlEnabled: "Conflict Control",
  conflictAllowRelocation: "Conflict Allow Relocation",
  conflictReturnToPreferred: "Conflict Return to Preferred",
  conflictShowExplanations: "Conflict Show Explanations",
  floatingUiPriorityMatrix: "Priority Matrix",
  launcherSettings: "Unified Launcher",
  dockSettings: "Widget Dock",
  autoHideSettings: "Contextual Auto-Hide",
  notificationLaneSettings: "Notification Lane Anchor",
  modalSizeSettings: "Restore Default UI Scale"
};
/** Where a setting's control really is, when that is not the first section the hub index lists for it (map §11.4 and the 30 unindexed keys, §11.5). */
export const V110_SETTING_ROUTES: Readonly<Record<string, V110FindRoute>> = {
  directiveBudgetEnabled: { kind: 'settings', tab: 'oversight', section: 'teamModeAi.overseer' },
  directivesPerTurn: { kind: 'settings', tab: 'oversight', section: 'teamModeAi.overseer' },
  directiveEscalationCost: { kind: 'settings', tab: 'oversight', section: 'teamModeAi.overseer' },
  aiEffectivenessScorecardEnabled: { kind: 'ui', patch: { showGameActivityLedgerDashboard: true } },
  aiEffectivenessTrackCompliance: { kind: 'ui', patch: { showGameActivityLedgerDashboard: true } },
  commandCenterSettings: { kind: 'ui', patch: { showAiCommandCenterModal: true } },
  defaultGuardianOpeningStyle: { kind: 'ui', patch: { showGuardianAiCenter: true } },
  showGuardianFloatingButton: { kind: 'ui', patch: { showGuardianAiCenter: true } },
  enableGuardianSidePanelAccess: { kind: 'ui', patch: { showGuardianAiCenter: true } },
  hideGuardianFloatingButtonWhileCenterOpen: { kind: 'ui', patch: { showGuardianAiCenter: true } },
  hideGuardianFloatingButtonWhileAnotherBlockingModalOpen: { kind: 'ui', patch: { showGuardianAiCenter: true } },
  allowGuardianFloatingButtonDragging: { kind: 'ui', patch: { showGuardianAiCenter: true } },
  rememberGuardianFloatingPosition: { kind: 'ui', patch: { showGuardianAiCenter: true } },
  teamDifficultyOverrides: { kind: 'settings', tab: 'aiTeams', section: 'teamModeAi.competitiveAi' },
  overseerWinConditionCounterStrategyEnabled: { kind: 'settings', tab: 'aiTeams', section: 'ai.adaptive' },
  ledgerDiagnosticsEnabled: { kind: 'settings', tab: 'aiTeams', section: 'ai.settings' },
  ledgerPruneRetentionLimit: { kind: 'ui', patch: { showGameActivityLedgerDashboard: true } },
  ledgerAutoPruneEnabled: { kind: 'ui', patch: { showGameActivityLedgerDashboard: true } },
  ledgerExportCompressionEnabled: { kind: 'ui', patch: { showGameActivityLedgerDashboard: true } },
  preserveReplayDeterminism: { kind: 'settings', tab: 'automation', section: 'autoMode.advanced' },
  opponentGenomeId: { kind: 'settings', tab: 'aiTeams', section: 'teamModeAi.aiThinkingAlgorithm' },
  replaySmartCheckpointsEnabled: { kind: 'settings', tab: 'aiTeams', section: 'ai.settings' },
  replayTurningPointDetectionEnabled: { kind: 'settings', tab: 'aiTeams', section: 'ai.settings' },
  replayDeterministicValidationEnabled: { kind: 'settings', tab: 'aiTeams', section: 'ai.settings' },
  replayWhatIfBranchingEnabled: { kind: 'settings', tab: 'aiTeams', section: 'ai.settings' },
  replayDeveloperDiagnosticsEnabled: { kind: 'settings', tab: 'aiTeams', section: 'ai.settings' },
  replayAutoOpenAtMatchEnd: { kind: 'settings', tab: 'aiTeams', section: 'ai.settings' },
  replayDetailLevel: { kind: 'settings', tab: 'aiTeams', section: 'ai.settings' },
  playerIntentOnboardingEnabled: { kind: 'layer', layer: 'intelligence', anchor: '#v9-intel-learn' },
  playerIntentExplainRoutineActions: { kind: 'layer', layer: 'intelligence', anchor: '#v9-control-heading' },
  playerIntentExplainMode: { kind: 'layer', layer: 'intelligence', anchor: '#v9-control-heading' },
  guidedLearning: { kind: 'layer', layer: 'intelligence', anchor: '#v9-intel-learn' },
  nationalSystemsEnabled: { kind: 'settings', tab: 'gameplay', section: 'gameplay.matchVariety' },
  industriesEnabled: { kind: 'settings', tab: 'gameplay', section: 'gameplay.matchVariety' },
  infraNetworksEnabled: { kind: 'settings', tab: 'gameplay', section: 'gameplay.matchVariety' },
  megaprojectsEnabled: { kind: 'settings', tab: 'gameplay', section: 'gameplay.matchVariety' },
  nationalDevelopmentEnabled: { kind: 'settings', tab: 'gameplay', section: 'gameplay.matchVariety' },
  innovationEnabled: { kind: 'settings', tab: 'gameplay', section: 'gameplay.matchVariety' },
  systemicRiskEnabled: { kind: 'settings', tab: 'gameplay', section: 'gameplay.matchVariety' },
  nationalPrioritiesEnabled: { kind: 'settings', tab: 'gameplay', section: 'gameplay.matchVariety' },
  economicGeographyEnabled: { kind: 'settings', tab: 'gameplay', section: 'gameplay.matchVariety' },
  workforceHumanCapitalEnabled: { kind: 'settings', tab: 'gameplay', section: 'gameplay.matchVariety' },
  stateCapacityEnabled: { kind: 'settings', tab: 'gameplay', section: 'gameplay.matchVariety' },
  publicFinanceEnabled: { kind: 'settings', tab: 'gameplay', section: 'gameplay.matchVariety' },
  householdsEnabled: { kind: 'settings', tab: 'gameplay', section: 'gameplay.matchVariety' },
  teamIntelligenceOsEnabled: { kind: 'layer', layer: 'lab', anchor: '[data-testid="team-os-inspector"]' },
  teamOsAuthorityLevel: { kind: 'layer', layer: 'lab', anchor: '[data-testid="team-os-inspector"]' },
  teamOsEnemyEnabled: { kind: 'layer', layer: 'lab', anchor: '[data-testid="team-os-inspector"]' },
  teamOsFullInspectionEnabled: { kind: 'layer', layer: 'lab', anchor: '[data-testid="team-os-inspector"]' },
  // V11.0 (SECTION 20BQ): the Balance Lab's settings open its own section (Strategy Lab Presets, where the index files them, has no control for them)
  balanceLabEnabled: { kind: 'settings', tab: 'replayDiag', section: 'advancedSystems.balanceLab' },
  balanceLabSandboxMode: { kind: 'settings', tab: 'replayDiag', section: 'advancedSystems.balanceLab' },
  balanceLabAutoStressTracking: { kind: 'settings', tab: 'replayDiag', section: 'advancedSystems.balanceLab' }
};
/** Settings with no control of their own (map §11.3): 'no-control' (presets, imports and saves only), 'reset-only' (only a reset button touches it) or 'internal' (state, not a choice). */
export const V110_SETTING_VERDICTS: Readonly<Record<string, 'no-control' | 'reset-only' | 'internal'>> = {
  notificationLaneSettings: 'no-control', // V11.1
  rescueSettings: 'reset-only',
  rememberCategoryNavigationMode: 'no-control',
  autoCollapseCategoriesOnNarrow: 'no-control',
  aiSabotagePriority: 'no-control',
  aiInvestmentPriority: 'no-control',
  aiEquipmentPurchasePriority: 'no-control',
  aiInfrastructurePriority: 'no-control',
  aiCrisisMitigationPriority: 'no-control',
  v93ContentThemes: 'no-control',
  v93RecentRare: 'internal',
  aiDifficulty: 'internal',
  aiFairnessLevel: 'no-control',
  aiPersonalityVariance: 'no-control',
  aiPlanningDepth: 'no-control',
  aiEngineVersion: 'no-control',
  aiGrandTourPriority: 'no-control',
  aiMarketModifierAwareness: 'no-control',
  aiSpecialAbilityPriority: 'no-control',
  aiEconomyInteractionWeight: 'no-control',
  aiNegotiationParticipationWeight: 'reset-only',
  aiNegotiationValuationWeight: 'reset-only',
  teammatePerformanceSyncStrength: 'no-control',
  aiEffectivenessBlunderThresholdRoi: 'no-control',
  aiEconomicCheats: 'no-control',
  strategyPlannerSettings: 'no-control',
  guardianFloatingPosition: 'no-control',
  teamTreasuryAllowAiFundingRequests: 'reset-only',
  teamAiOverseerDashboardEnabled: 'reset-only',
  teamGovernanceMode: 'no-control',
  overseerAutoResolveThreshold: 'no-control',
  planSwitchingCost: 'no-control',
  aiTacticalIntelligence: 'no-control',
  teamAiTacticalLookaheadDepth: 'no-control',
  teamAiCandidateEvaluationWidth: 'no-control',
  defaultPenaltyMultiplier: 'no-control',
  loanTierUnlockSpeedMultiplier: 'no-control',
  decisionTransparencySamplingDensity: 'no-control',
  decisionTransparencyPanelDensity: 'no-control',
  gameActivityLedgerPreserveBookmarks: 'no-control',
  gameActivityLedgerPreserveRootCausal: 'no-control',
  randomnessMode: 'no-control',
  allowStrategyChanges: 'no-control',
  allowEconomyChanges: 'no-control',
  allowActionManagementChanges: 'no-control',
  smartSettingsProfile: 'internal',
  autoModeDiagnosticsDrawerOpen: 'internal',
  deferredTransactions: 'internal',
  infrastructureEnabled: 'no-control',
  aiRegionalContractPriority: 'no-control',
  expeditionModeEnabled: 'no-control',
  survivalMechanicsEnabled: 'no-control',
  dailySupplyConsumptionRate: 'no-control',
  forcedRetreatEnabled: 'no-control',
  aiRelicEquipPriority: 'no-control',
  playerIntentOnboardingDismissed: 'internal',
  deterministicRngActive: 'internal'
};
/** Settings whose control appears only when another switch is on (map §7 "shown when … on"): the result says which switch to turn on first. */
export const V110_SETTING_PARENTS: Readonly<Record<string, readonly string[]>> = {
  creditScoreEnabled: ['advancedLoansEnabled'],
  loanEventsEnabled: ['advancedLoansEnabled'],
  earlyRepaymentEnabled: ['advancedLoansEnabled'],
  interestAccrualRate: ['advancedLoansEnabled'],
  maxSimultaneousLoans: ['advancedLoansEnabled'],
  advancedLoansAccessMode: ['advancedLoansEnabled'],
  aiLoanRiskWeight: ['advancedLoansEnabled'],
  aiLoanRepaymentPriority: ['advancedLoansEnabled'],
  aiLoanRefinancingWeight: ['advancedLoansEnabled'],
  aiLoanEmergencyOnly: ['advancedLoansEnabled'],
  regionalStandingDecayRate: ['regionalStandingEnabled'],
  aiStandingWeight: ['regionalStandingEnabled'],
  aiStandingPriority: ['regionalStandingEnabled'],
  territoryEquipmentGateEnabled: ['externalTerritoriesEnabled'],
  multiTurnJourneyEnabled: ['externalTerritoriesEnabled'],
  territoryTravelMode: ['externalTerritoriesEnabled'],
  negotiationOptions: ['negotiationMode'],
  aiWinConditionSpendingStrength: ['aiWinConditionSpendingEnabled'],
  aiRegionRushIntensity: ['aiRegionsMajorityRushEnabled'],
  playerTeammateAiPreset: ['aiStrategyLabEnabled', 'aiStrategyLabSeparateProfilesEnabled'],
  opponentAiPreset: ['aiStrategyLabEnabled', 'aiStrategyLabSeparateProfilesEnabled'],
  teamAiActionOverridesEnabled: ['teamCompetitiveAiEnabled'],
  teamAiOverridePolicy: ['teamCompetitiveAiEnabled', 'teamAiActionOverridesEnabled'],
  friendlyAiOverridePolicy: ['teamCompetitiveAiEnabled', 'teamAiActionOverridesEnabled'],
  teamAiOverrideMaxPerActorPerDay: ['teamCompetitiveAiEnabled', 'teamAiActionOverridesEnabled'],
  teamAiOverrideMaxPerTeamPerDay: ['teamCompetitiveAiEnabled', 'teamAiActionOverridesEnabled'],
  teamAiOverrideBaseCostMultiplier: ['teamCompetitiveAiEnabled', 'teamAiActionOverridesEnabled'],
  teamAiOverrideMinimumDecisionScore: ['teamCompetitiveAiEnabled', 'teamAiActionOverridesEnabled'],
  teamAiOverrideMinimumCashReserve: ['teamCompetitiveAiEnabled', 'teamAiActionOverridesEnabled'],
  teamActionBankEnabled: ['teamCompetitiveAiEnabled'],
  teamActionBankBonusActionsPerDay: ['teamCompetitiveAiEnabled', 'teamActionBankEnabled'],
  teamActionBankDistributionMode: ['teamCompetitiveAiEnabled', 'teamActionBankEnabled'],
  teamActionBankReserveActions: ['teamCompetitiveAiEnabled', 'teamActionBankEnabled'],
  teamActionBankMaxDrawsPerActorPerDay: ['teamCompetitiveAiEnabled', 'teamActionBankEnabled'],
  teamActionBankTransparencyEnabled: ['teamCompetitiveAiEnabled', 'teamActionBankEnabled'],
  teamAiActionLendingEnabled: ['teamCompetitiveAiEnabled'],
  teamAiMaxLentActionsPerActorPerDay: ['teamCompetitiveAiEnabled', 'teamAiActionLendingEnabled'],
  teamAiMaxReceivedActionsPerActorPerDay: ['teamCompetitiveAiEnabled', 'teamAiActionLendingEnabled'],
  teamAiActionLendingMinimumValueGain: ['teamCompetitiveAiEnabled', 'teamAiActionLendingEnabled'],
  teamAiActionLendingRequiresCommittedPlan: ['teamCompetitiveAiEnabled', 'teamAiActionLendingEnabled'],
  teamAiActionLendingTransparencyEnabled: ['teamCompetitiveAiEnabled', 'teamAiActionLendingEnabled'],
  teamAiPlanCommitmentEnabled: ['teamCompetitiveAiEnabled'],
  teamAiPlanCommitmentStrength: ['teamCompetitiveAiEnabled', 'teamAiPlanCommitmentEnabled'],
  teamAiPlanMaximumDurationDays: ['teamCompetitiveAiEnabled', 'teamAiPlanCommitmentEnabled'],
  teamAiPlanReevaluationFrequency: ['teamCompetitiveAiEnabled', 'teamAiPlanCommitmentEnabled'],
  teamAiPlanInterruptionSensitivity: ['teamCompetitiveAiEnabled', 'teamAiPlanCommitmentEnabled'],
  teamAiPlanTransparencyEnabled: ['teamCompetitiveAiEnabled', 'teamAiPlanCommitmentEnabled'],
  teamAiReservationStrictness: ['teamCompetitiveAiEnabled'],
  friendlyAiRespectPlayerReservations: ['teamCompetitiveAiEnabled'],
  friendlyAiMayRequestReservedResource: ['teamCompetitiveAiEnabled'],
  teamAiReservationTransparencyEnabled: ['teamCompetitiveAiEnabled'],
  teamAiThreatTargetingEnabled: ['teamCompetitiveAiEnabled'],
  teamAiThreatTargetingStrength: ['teamCompetitiveAiEnabled', 'teamAiThreatTargetingEnabled'],
  teamAiThreatReevaluationFrequency: ['teamCompetitiveAiEnabled', 'teamAiThreatTargetingEnabled'],
  teamAiThreatFocusDuration: ['teamCompetitiveAiEnabled', 'teamAiThreatTargetingEnabled'],
  teamAiMayTargetFriendlyAiTeammate: ['teamCompetitiveAiEnabled', 'teamAiThreatTargetingEnabled'],
  teamAiThreatTargetingTransparencyEnabled: ['teamCompetitiveAiEnabled', 'teamAiThreatTargetingEnabled'],
  teamAiEndgameAccelerationEnabled: ['teamCompetitiveAiEnabled'],
  teamAiEndgameStartPercent: ['teamCompetitiveAiEnabled', 'teamAiEndgameAccelerationEnabled'],
  teamAiEndgameAggressionMultiplier: ['teamCompetitiveAiEnabled', 'teamAiEndgameAccelerationEnabled'],
  teamAiEndgameOverrideBias: ['teamCompetitiveAiEnabled', 'teamAiEndgameAccelerationEnabled'],
  teamAiEndgameCashConversionStrength: ['teamCompetitiveAiEnabled', 'teamAiEndgameAccelerationEnabled'],
  teamAiEndgameAccelerationTransparencyEnabled: ['teamCompetitiveAiEnabled', 'teamAiEndgameAccelerationEnabled'],
  teamAiEmergencyActionsEnabled: ['teamCompetitiveAiEnabled'],
  teamAiEmergencyActionCooldownDays: ['teamCompetitiveAiEnabled', 'teamAiEmergencyActionsEnabled'],
  teamAiEmergencyActionsPerGame: ['teamCompetitiveAiEnabled', 'teamAiEmergencyActionsEnabled'],
  teamAiEmergencyActionStrength: ['teamCompetitiveAiEnabled', 'teamAiEmergencyActionsEnabled'],
  teamAiEmergencyActionsForFriendlyTeam: ['teamCompetitiveAiEnabled', 'teamAiEmergencyActionsEnabled'],
  teamAiEmergencyActionsForEnemyTeam: ['teamCompetitiveAiEnabled', 'teamAiEmergencyActionsEnabled'],
  teamAiEmergencyActionsTransparencyEnabled: ['teamCompetitiveAiEnabled', 'teamAiEmergencyActionsEnabled'],
  teamInitiativeEnabled: ['teamCompetitiveAiEnabled'],
  teamInitiativeMaximum: ['teamCompetitiveAiEnabled', 'teamInitiativeEnabled'],
  teamInitiativeGainMultiplier: ['teamCompetitiveAiEnabled', 'teamInitiativeEnabled'],
  teamInitiativeDecayEnabled: ['teamCompetitiveAiEnabled', 'teamInitiativeEnabled'],
  teamInitiativeVisibleToPlayer: ['teamCompetitiveAiEnabled', 'teamInitiativeEnabled'],
  teamInitiativeTransparencyEnabled: ['teamCompetitiveAiEnabled', 'teamInitiativeEnabled'],
  teamComboBonusesEnabled: ['teamCompetitiveAiEnabled'],
  teamComboBonusStrength: ['teamCompetitiveAiEnabled', 'teamComboBonusesEnabled'],
  teamComboWindowActions: ['teamCompetitiveAiEnabled', 'teamComboBonusesEnabled'],
  teamComboBonusesTransparencyEnabled: ['teamCompetitiveAiEnabled', 'teamComboBonusesEnabled'],
  teamCashVaultEnabled: ['teamCompetitiveAiEnabled'],
  automaticCashLockingEnabled: ['teamCompetitiveAiEnabled', 'teamCashVaultEnabled'],
  vaultProtectionMode: ['teamCompetitiveAiEnabled', 'teamCashVaultEnabled'],
  vaultLockPercentage: ['teamCompetitiveAiEnabled', 'teamCashVaultEnabled'],
  vaultMilestoneSizeMultiplier: ['teamCompetitiveAiEnabled', 'teamCashVaultEnabled'],
  vaultMinimumWorkingCash: ['teamCompetitiveAiEnabled', 'teamCashVaultEnabled'],
  vaultCountProtectedCashTowardVictory: ['teamCompetitiveAiEnabled', 'teamCashVaultEnabled'],
  vaultTransparencyEnabled: ['teamCompetitiveAiEnabled', 'teamCashVaultEnabled'],
  teammatePerformanceSync2Enabled: ['teamCompetitiveAiEnabled'],
  teammatePerformanceSync2Strength: ['teamCompetitiveAiEnabled', 'teammatePerformanceSync2Enabled'],
  teammatePerformanceSync2StrategyLearningEnabled: ['teamCompetitiveAiEnabled', 'teammatePerformanceSync2Enabled'],
  teammatePerformanceSync2ChallengeExpertiseEnabled: ['teamCompetitiveAiEnabled', 'teammatePerformanceSync2Enabled'],
  teammatePerformanceSync2ChallengeExpertiseMaxBonus: ['teamCompetitiveAiEnabled', 'teammatePerformanceSync2Enabled', 'teammatePerformanceSync2ChallengeExpertiseEnabled'],
  guaranteedRecoveryProtocolEnabled: ['teamCompetitiveAiEnabled', 'teammatePerformanceSync2Enabled'],
  guaranteedRecoveryMinimumChallengeProbability: ['teamCompetitiveAiEnabled', 'teammatePerformanceSync2Enabled', 'guaranteedRecoveryProtocolEnabled'],
  teammatePerformanceSync2TransparencyEnabled: ['teamCompetitiveAiEnabled', 'teammatePerformanceSync2Enabled'],
  teammatePerformanceSyncAssistScope: ['teamCompetitiveAiEnabled', 'teammatePerformanceSync2Enabled'],
  teammatePerformanceSyncMomentumEnabled: ['teamCompetitiveAiEnabled', 'teammatePerformanceSync2Enabled'],
  teammatePerformanceSyncExpertiseDecayEnabled: ['teamCompetitiveAiEnabled', 'teammatePerformanceSync2Enabled'],
  teammatePerformanceSyncExpertiseDecayRate: ['teamCompetitiveAiEnabled', 'teammatePerformanceSync2Enabled', 'teammatePerformanceSyncExpertiseDecayEnabled'],
  parallelAiPlanningEnabled: ['teamCompetitiveAiEnabled'],
  parallelAiPlanningCoordinationStrictness: ['teamCompetitiveAiEnabled', 'parallelAiPlanningEnabled'],
  parallelAiPlanningSabotageCoordinationEnabled: ['teamCompetitiveAiEnabled', 'parallelAiPlanningEnabled'],
  parallelAiPlanningTransparencyEnabled: ['teamCompetitiveAiEnabled', 'parallelAiPlanningEnabled'],
  teamAiActionSequencesEnabled: ['teamCompetitiveAiEnabled'],
  teamAiActionSequencesTransparencyEnabled: ['teamCompetitiveAiEnabled', 'teamAiActionSequencesEnabled'],
  teamAiSequenceInterruptsEnabled: ['teamCompetitiveAiEnabled', 'teamAiActionSequencesEnabled'],
  teamAiPhaseSequenceSwitchingEnabled: ['teamCompetitiveAiEnabled', 'teamAiActionSequencesEnabled'],
  aiAlgorithmBuilderDefaultEditorMode: ['aiAlgorithmBuilderEnabled'],
  adaptiveAiPatternLearning: ['adaptiveAiEnabled'],
  adaptiveAiRubberBanding: ['adaptiveAiEnabled'],
  adaptiveAiTauntsEnabled: ['adaptiveAiEnabled'],
  adaptiveAiAggressionMultiplier: ['adaptiveAiEnabled'],
  enablePersistentOpponentModels: ['adaptiveAiEnabled'],
  enableAiCalibrationLearning: ['adaptiveAiEnabled'],
  opponentModelDecayRate: ['adaptiveAiEnabled', 'enablePersistentOpponentModels'],
  opponentModelWeight: ['adaptiveAiEnabled', 'enablePersistentOpponentModels'],
  opponentThreatWeightsEnabled: ['adaptiveAiEnabled'],
  rivalDossierPanelEnabled: ['adaptiveAiEnabled'],
  adaptiveAiPatternMemoryStrength: ['adaptiveAiEnabled'],
  adaptiveAiRubberBandingStrength: ['adaptiveAiEnabled'],
  adaptiveAiConsecutiveDays: ['adaptiveAiEnabled'],
  adaptiveAiAffectedModes: ['adaptiveAiEnabled'],
  adaptiveAiTeamComebackStrength: ['adaptiveAiEnabled'],
  adaptiveAiTriggerSensitivity: ['adaptiveAiEnabled'],
  adaptiveAiSupportFocus: ['adaptiveAiEnabled'],
  adaptiveAiRiskBias: ['adaptiveAiEnabled'],
  adaptiveAiEconomyRecoveryBias: ['adaptiveAiEnabled'],
  adaptiveAiDisruptionBias: ['adaptiveAiEnabled'],
  adaptiveAiShowDecisionTransparency: ['adaptiveAiEnabled'],
  adaptiveAiShowActiveModifiers: ['adaptiveAiEnabled'],
  projectedOutcomeHorizon: ['projectedOutcomeEnabled'],
  projectedOutcomeMode: ['projectedOutcomeEnabled'],
  aiActionApprovalEnabled: ['teamCompetitiveAiEnabled'],
  aiActionApprovalMode: ['teamCompetitiveAiEnabled', 'aiActionApprovalEnabled'],
  aiActionApprovalSelectedTypes: ['teamCompetitiveAiEnabled', 'aiActionApprovalEnabled'],
  aiActionApprovalHighRiskThresholds: ['teamCompetitiveAiEnabled', 'aiActionApprovalEnabled'],
  aiActionApprovalTeammateOverrides: ['teamCompetitiveAiEnabled', 'aiActionApprovalEnabled'],
  aiActionApprovalRejectionOutcome: ['teamCompetitiveAiEnabled', 'aiActionApprovalEnabled'],
  aiActionApprovalTransparencyEnabled: ['teamCompetitiveAiEnabled', 'aiActionApprovalEnabled'],
  aiActionApprovalAutoRulesEnabled: ['teamCompetitiveAiEnabled', 'aiActionApprovalEnabled'],
  aiActionApprovalAutoRules: ['teamCompetitiveAiEnabled', 'aiActionApprovalEnabled', 'aiActionApprovalAutoRulesEnabled'],
  actionRequirementsEnabled: ['teamCompetitiveAiEnabled'],
  actionRequirementGroups: ['teamCompetitiveAiEnabled', 'actionRequirementsEnabled'],
  actionRequirementsTransparencyEnabled: ['teamCompetitiveAiEnabled', 'actionRequirementsEnabled'],
  humanAutomationTransparencyEnabled: ['humanAutomationEnabled'],
  automationSequenceLaunchEnabled: ['humanAutomationEnabled'],
  automationSlotProgressionEnabled: ['humanAutomationEnabled'],
  automationRunHistoryEnabled: ['humanAutomationEnabled'],
  automationExtendedTriggersEnabled: ['humanAutomationEnabled'],
  automationExtendedActionsEnabled: ['humanAutomationEnabled'],
  automationConflictWarningsEnabled: ['humanAutomationEnabled'],
  automationDailyDigestEnabled: ['humanAutomationEnabled'],
  automationImportExportEnabled: ['humanAutomationEnabled'],
  teamEconomyGovernorEnabled: ['teamCompetitiveAiEnabled'],
  economyCashFloor: ['teamCompetitiveAiEnabled', 'teamEconomyGovernorEnabled'],
  economyRecoveryTarget: ['teamCompetitiveAiEnabled', 'teamEconomyGovernorEnabled'],
  economyMinimumChallengeProbability: ['teamCompetitiveAiEnabled', 'teamEconomyGovernorEnabled'],
  economyRecoverySpendingCap: ['teamCompetitiveAiEnabled', 'teamEconomyGovernorEnabled'],
  economyReserveStrength: ['teamCompetitiveAiEnabled', 'teamEconomyGovernorEnabled'],
  economyEndgameCashConversionEnabled: ['teamCompetitiveAiEnabled', 'teamEconomyGovernorEnabled'],
  economySpendingApprovalStrictness: ['teamCompetitiveAiEnabled', 'teamEconomyGovernorEnabled'],
  economyGovernorTransparencyEnabled: ['teamCompetitiveAiEnabled', 'teamEconomyGovernorEnabled'],
  teamAiGovernorRestrictionDetectionEnabled: ['teamCompetitiveAiEnabled', 'teamEconomyGovernorEnabled'],
  teamAiGovernorRestrictionTransparencyEnabled: ['teamCompetitiveAiEnabled', 'teamEconomyGovernorEnabled'],
  teamAiProductiveRecoveryLadderEnabled: ['teamCompetitiveAiEnabled', 'teamEconomyGovernorEnabled'],
  teamAiGovernorAutomaticExceptionsEnabled: ['teamCompetitiveAiEnabled', 'teamEconomyGovernorEnabled', 'teamAiProductiveRecoveryLadderEnabled'],
  teamAiGovernorExceptionConsecutiveTurnsThreshold: ['teamCompetitiveAiEnabled', 'teamEconomyGovernorEnabled', 'teamAiProductiveRecoveryLadderEnabled', 'teamAiGovernorAutomaticExceptionsEnabled'],
  teamAiGovernorExceptionMaxReserveBreach: ['teamCompetitiveAiEnabled', 'teamEconomyGovernorEnabled', 'teamAiProductiveRecoveryLadderEnabled', 'teamAiGovernorAutomaticExceptionsEnabled'],
  teamAiGovernorExceptionMinProbability: ['teamCompetitiveAiEnabled', 'teamEconomyGovernorEnabled', 'teamAiProductiveRecoveryLadderEnabled', 'teamAiGovernorAutomaticExceptionsEnabled'],
  teamAiGovernorExceptionMinEvRatio: ['teamCompetitiveAiEnabled', 'teamEconomyGovernorEnabled', 'teamAiProductiveRecoveryLadderEnabled', 'teamAiGovernorAutomaticExceptionsEnabled'],
  teamAiGovernorExceptionMaxCost: ['teamCompetitiveAiEnabled', 'teamEconomyGovernorEnabled', 'teamAiProductiveRecoveryLadderEnabled', 'teamAiGovernorAutomaticExceptionsEnabled'],
  governorCategoryPolicy: ['teamCompetitiveAiEnabled', 'teamEconomyGovernorEnabled'],
  teamTreasuryEnabled: ['teamCompetitiveAiEnabled'],
  teamTreasuryEnabledForFriendlyTeam: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryEnabledForEnemyTeam: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryShowInUi: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryShowTransactions: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryAllowManualContributions: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryAllowProtectedCashContribution: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamAiTreasuryContributionEnabled: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  treasuryAutomaticContributionEnabled: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  treasuryAutomaticContributionPolicy: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryMaxAutoContributionPerActorPerDay: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryMinPersonalCashRemaining: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryMinContributionAmount: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryContributionCooldownDays: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryDisableContributionDuringRecovery: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryReserve: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryDynamicReserveEnabled: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryAllowHumanFundingRequests: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryAllowRequestsAtZeroCash: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryEmergencyOperatingTarget: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryMaxWithdrawalPerRequest: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryMaxWithdrawalPerActorPerDay: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryRequireApprovalForFriendlyAiWithdrawals: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryAllowPartialApproval: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryRequireIntendedAction: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryReturnUnusedRestrictedFunds: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamTreasuryRequestCooldownDays: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamAiTreasuryRequestsEnabled: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  countTeamTreasuryTowardVictory: ['teamCompetitiveAiEnabled', 'teamTreasuryEnabled'],
  teamAiOverseerSystemEnabled: ['teamCompetitiveAiEnabled'],
  teamAiStrategicCommandEnabled: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled'],
  teamAiStrategicCommandAuthorityMode: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled', 'teamAiStrategicCommandEnabled'],
  teamAiStrategicCommandDirectiveDurationDays: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled', 'teamAiStrategicCommandEnabled'],
  teamAiStrategicCommandDirectiveScoreBias: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled', 'teamAiStrategicCommandEnabled'],
  teamAiStrategicCommandMaxSpendingPercent: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled', 'teamAiStrategicCommandEnabled'],
  teamAiStrategicCommandTreasuryAllocationCap: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled', 'teamAiStrategicCommandEnabled'],
  teamAiStrategicCommandOverrideBias: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled', 'teamAiStrategicCommandEnabled'],
  teamAiStrategicCommandEnabledForFriendlyTeam: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled', 'teamAiStrategicCommandEnabled'],
  teamAiStrategicCommandEnabledForEnemyTeam: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled', 'teamAiStrategicCommandEnabled'],
  teamAiStrategicCommandInterventionsEnabled: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled', 'teamAiStrategicCommandEnabled'],
  teamAiAdaptiveOverseerEnabled: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled'],
  teamAiAdaptiveOverseerAuthorityMode: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled', 'teamAiAdaptiveOverseerEnabled'],
  teamAiOverseerShowStatusCard: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled'],
  teamAiOverseerTransparencyEnabled: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled'],
  teamAiSafeModeEnabled: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled'],
  teamAiSafeModeRestrictedActorThreshold: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled', 'teamAiSafeModeEnabled'],
  teamAiStrategicCommandPersonality: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled', 'teamAiStrategicCommandEnabled'],
  teamAiAdaptiveOverseerPersonality: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled', 'teamAiAdaptiveOverseerEnabled'],
  teamAiAdaptiveOverseerComebackEnterPercent: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled', 'teamAiAdaptiveOverseerEnabled'],
  teamAiAdaptiveOverseerComebackExitPercent: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled', 'teamAiAdaptiveOverseerEnabled'],
  teamAiAdaptiveOverseerProtectLeadEnterPercent: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled', 'teamAiAdaptiveOverseerEnabled'],
  teamAiAdaptiveOverseerProtectLeadExitPercent: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled', 'teamAiAdaptiveOverseerEnabled'],
  teamAiAdaptiveOverseerRecoveryRestrictedTurnsThreshold: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled', 'teamAiAdaptiveOverseerEnabled'],
  teamAiAdaptiveOverseerMinimumStrategyDurationDays: ['teamCompetitiveAiEnabled', 'teamAiOverseerSystemEnabled', 'teamAiAdaptiveOverseerEnabled'],
  humanGovernanceVetoEnabled: ['governanceControlSurfaceEnabled'],
  teamGovernanceModeOverrides: ['governanceControlSurfaceEnabled'],
  governanceWeightSettings: ['governanceControlSurfaceEnabled'],
  governanceLeaderVoteWeight: ['governanceControlSurfaceEnabled'],
  governanceMemberVoteWeight: ['governanceControlSurfaceEnabled'],
  governanceVoteThreshold: ['governanceControlSurfaceEnabled'],
  governanceConsensusThreshold: ['governanceControlSurfaceEnabled'],
  governanceVetoUsesPerMatch: ['governanceControlSurfaceEnabled'],
  teamAiAuditorSystemEnabled: ['teamCompetitiveAiEnabled'],
  teamAiAuditorModeForFriendlyTeam: ['teamCompetitiveAiEnabled', 'teamAiAuditorSystemEnabled'],
  teamAiAuditorModeForEnemyTeam: ['teamCompetitiveAiEnabled', 'teamAiAuditorSystemEnabled'],
  teamAiAuditorShowStatusCard: ['teamCompetitiveAiEnabled', 'teamAiAuditorSystemEnabled'],
  teamAiAuditorDashboardEnabled: ['teamCompetitiveAiEnabled', 'teamAiAuditorSystemEnabled'],
  teamAiAuditorAutomaticRecoveryMinConfidence: ['teamCompetitiveAiEnabled', 'teamAiAuditorSystemEnabled'],
  teamAiAuditorAutomaticRecoveryMaxPerDay: ['teamCompetitiveAiEnabled', 'teamAiAuditorSystemEnabled'],
  teamAiAuditorSafeModeEnabled: ['teamCompetitiveAiEnabled', 'teamAiAuditorSystemEnabled'],
  teamAiAuditorSafeModeEscalatedIncidentThreshold: ['teamCompetitiveAiEnabled', 'teamAiAuditorSystemEnabled', 'teamAiAuditorSafeModeEnabled'],
  decisionTransparencyVisibilityScope: ['decisionTransparencyEnabled'],
  decisionTransparencyViewMode: ['decisionTransparencyEnabled'],
  decisionTransparencyMaxHistoryRetained: ['decisionTransparencyEnabled'],
  decisionTransparencyDetailLevel: ['decisionTransparencyEnabled'],
  decisionTransparencyExplanationDepth: ['decisionTransparencyEnabled'],
  decisionTransparencyTimelineLength: ['decisionTransparencyEnabled'],
  decisionTransparencyDefaultGroupView: ['decisionTransparencyEnabled'],
  decisionTransparencyMaxVisibleAiCards: ['decisionTransparencyEnabled'],
  decisionTransparencyPerAiTimelineDensity: ['decisionTransparencyEnabled'],
  decisionTransparencyPerAiTimelineLength: ['decisionTransparencyEnabled'],
  gameActivityLedgerDetailLevel: ['gameActivityLedgerEnabled'],
  gameActivityLedgerIncludeInSaveFile: ['gameActivityLedgerEnabled'],
  gameActivityLedgerMaxEvents: ['gameActivityLedgerEnabled'],
  gameActivityLedgerRetentionPolicy: ['gameActivityLedgerEnabled'],
  gameActivityLedgerRecordingPaused: ['gameActivityLedgerEnabled'],
  opponentGenomeId: ['aiTuningLabUiEnabled']
};
/** The 48 LAB cards (map §3) with the titles the LAB shows. */
export const V110_LAB_CARDS: ReadonlyArray<{ id: string; title: string; group: string }> = [
  { id: "ai_difficulty", title: "AI Difficulty & Engine", group: "ai_engine" },
  { id: "ai_algorithms", title: "AI Thinking & Algorithms", group: "ai_engine" },
  { id: "ai_builder", title: "AI Algorithm Builder", group: "ai_engine" },
  { id: "ai_strategy_lab", title: "AI Strategy Lab & Tuning Sliders", group: "ai_engine" },
  { id: "ai_adaptive", title: "Adaptive AI & Determinism", group: "ai_engine" },
  { id: "team_brain", title: "Team Brain", group: "team" },
  { id: "team_strategic_command", title: "Strategic Command & Overseer", group: "team" },
  { id: "team_governor", title: "Economy Governor", group: "team" },
  { id: "team_treasury", title: "Team Treasury", group: "team" },
  { id: "team_governance", title: "Team Governance", group: "team" },
  { id: "team_auditor", title: "AI Operations Auditor", group: "team" },
  { id: "team_sequences", title: "Teammate Action Sequences", group: "team" },
  { id: "team_plans", title: "Team Plans", group: "team" },
  { id: "copilot_advanced", title: "Co-Pilot Advanced Permissions", group: "assistants" },
  { id: "ai_assistant_surfaces", title: "Assistant Surfaces", group: "assistants" },
  { id: "ai_communication", title: "AI Communication", group: "assistants" },
  { id: "auto_mode", title: "Auto Mode", group: "automation" },
  { id: "auto_mode_advanced", title: "Auto Mode Policies & Limits", group: "automation" },
  { id: "action_approval", title: "AI Action Approval", group: "automation" },
  { id: "action_requirements", title: "Action Requirements", group: "automation" },
  { id: "rules_core", title: "Core Gameplay", group: "rules" },
  { id: "rules_action_limits", title: "Action Limits & Action Points", group: "rules" },
  { id: "rules_priority", title: "Priority Resolution", group: "rules" },
  { id: "memory_ai", title: "AI Memory", group: "memory" },
  { id: "memory_persistent", title: "Persistent AI Memory", group: "memory" },
  { id: "replay_settings", title: "Replay & Analytics", group: "replay_diag" },
  { id: "ledger_settings", title: "Ledger Configuration", group: "replay_diag" },
  { id: "decision_transparency", title: "Decision Transparency", group: "replay_diag" },
  { id: "diag2", title: "DIAG-2 Overlay & Telemetry", group: "replay_diag" },
  { id: "settings_home", title: "Full Settings Hub", group: "settings" },
  { id: "settings_quick", title: "Quick Setup & Presets", group: "settings" },
  { id: "settings_interface", title: "Interface & Accessibility", group: "settings" },
  { id: "settings_mechanics", title: "Mechanics Directory", group: "settings" },
  { id: "ai_command_center", title: "AI Command Center", group: "ai_engine" },
  { id: "team_overseer_dashboard", title: "Overseer Dashboard", group: "team" },
  { id: "team_auditor_dashboard", title: "Auditor Dashboard", group: "team" },
  { id: "guardian_center", title: "Guardian AI Center", group: "assistants" },
  { id: "copilot_console", title: "Co-Pilot Console", group: "assistants" },
  { id: "human_automation", title: "Human Player Automation", group: "automation" },
  { id: "live_control_center", title: "Live Control Center", group: "automation" },
  { id: "rules_determinism", title: "Determinism Audit", group: "rules" },
  { id: "rules_whatif", title: "What-If Timelines", group: "rules" },
  { id: "rules_balance", title: "Balance Sandbox", group: "rules" },
  { id: "ledger_dashboard", title: "Game Activity Ledger", group: "replay_diag" },
  { id: "auto_mode_diagnostics", title: "Diagnostics Drawer", group: "replay_diag" },
  { id: "save_migration", title: "Save Migration", group: "replay_diag" },
  { id: "ai_tuning_lab", title: "AI Tuning Lab", group: "ai_engine" },
  { id: "ai_pipeline", title: "AI Action Pipeline Inspector", group: "ai_engine" }
];

// ---- Actions and screens: each with the call its own button makes (map §4 and §5) ------------------------------------------------
const v110Ui = (patch: Readonly<Record<string, boolean | string>>): V110FindRoute => ({ kind: 'ui', patch });
const v110Call = (call: V110FindCall): V110FindRoute => ({ kind: 'call', call });
const v110Intel = (anchor: string, ask?: string): V110FindRoute => (ask ? { kind: 'layer', layer: 'intelligence', anchor, ask } : { kind: 'layer', layer: 'intelligence', anchor });
const V110_IN_MATCH: V110FindNeeds = { match: true };
const v110OnYourTurn = (firstRunAction: string, extra: Omit<V110FindNeeds, 'match' | 'humanTurn' | 'firstRunAction'> = {}): V110FindNeeds => ({ match: true, humanTurn: true, firstRunAction, ...extra });
/** A place whose route is "go to this setting's control" (the index fills the route in from the setting's own entry). */
export const V110_FIND_PLACE_SETTING_ROUTES: Readonly<Record<string, string>> = {
  'screen:floating_widget_dock': 'dockSettings',
  'screen:unified_interface_launcher': 'launcherSettings',
  'screen:ai_command_center_widget': 'aiCommandCenterUiEnabled',
  'screen:guardian_floating_button': 'showGuardianFloatingButton',
  'screen:notification_toasts': 'notificationClearShortcut',
  'screen:day_transition_overlay': 'showDayTransition',
  'screen:narrative_decision_modal': 'narrativeEngineEnabled',
  'screen:approval_dialog': 'autoModeEnabled',
  'screen:safe_area_overlay': 'safeAreaPreviewSettings',
  'screen:diag2_overlay': 'diag2OverlayEnabled',
  'shortcut:tab-trap': 'accessibilitySettings',
};
export const V110_FIND_PLACES: readonly V110FindPlace[] = [
  // Play actions
  { id: 'action:end_turn', kind: 'action', title: 'End turn', where: 'Play screen › End Turn (Space)', route: v110Call('endTurn'), keywords: 'end day next day finish done pass space', needs: v110OnYourTurn('endTurn') },
  { id: 'action:save_game', kind: 'action', title: 'Save the match now', where: 'Ctrl/⌘+S (Save / Load has the slots)', route: v110Call('saveGame'), keywords: 'quick save store keep progress ctrl s', needs: V110_IN_MATCH },
  { id: 'action:leave_match', kind: 'action', title: 'Leave match', where: 'More › 🚪 Leave match', route: v110Call('openLeaveMatch'), keywords: 'quit exit main menu stop give up', needs: V110_IN_MATCH, surfaceId: 'leave_match_dialog', note: 'It asks first: save and leave, leave, or stay.' },
  { id: 'action:clear_notifications', kind: 'action', title: 'Clear notifications', where: 'Ctrl+Shift+C', route: v110Call('clearNotifications'), keywords: 'dismiss toasts messages alerts' },
  { id: 'action:ui_rescue', kind: 'action', title: 'Rescue the screen (close stuck windows)', where: 'Shift+Escape', route: v110Call('uiRescue'), keywords: 'stuck frozen broken reset layout panic emergency unstick' },
  { id: 'action:toggle_map', kind: 'action', title: 'Map (show or hide)', where: 'Play screen › Map (G)', route: v110Call('toggleMap'), keywords: 'map regions australia states g', needs: V110_IN_MATCH },
  { id: 'action:text_size', kind: 'action', title: 'Text size', where: 'Settings › Interface & Accessibility › ♿ Accessibility (A− / A+)', route: { kind: 'settings', tab: 'interfaceAcc', section: 'interface.accessibility', field: 'v101-text-scale-label' }, keywords: 'text size font bigger larger smaller zoom scale readable accessibility settings text scale multiplier' },
  { id: 'action:ask_drawer', kind: 'action', title: 'Ask the Game AI drawer', where: 'Floating ✨ Ask Game AI button', route: v110Call('openAskDrawer'), keywords: 'ask chat question assistant drawer conversation', needs: { on: ['askGameAiUiEnabled'] }, surfaceId: 'ask_game_ai' },
  // The play screen
  { id: 'screen:layer_play', kind: 'screen', title: 'PLAY', where: 'Header › PLAY tab', route: { kind: 'layer', layer: 'play', anchor: '[data-testid="v9-header"]' }, keywords: 'play board game screen main card', needs: V110_IN_MATCH, surfaceId: 'base_game' },
  { id: 'screen:game_hud', kind: 'screen', title: 'Header and status bar', where: 'Top of the play screen', route: { kind: 'layer', layer: 'play', anchor: '[data-testid="v9-header"]' }, keywords: 'hud status cash day turn header', needs: V110_IN_MATCH, surfaceId: 'game_hud', note: 'Always at the top of the play screen.' },
  { id: 'screen:quick_actions', kind: 'screen', title: 'Quick actions bar', where: 'Play screen, above the play card', route: { kind: 'layer', layer: 'play', anchor: '[data-testid="v99-quick-bar"]', patch: { quickActionsOpen: true } }, keywords: 'quick bar chips shortcuts dock', needs: V110_IN_MATCH, surfaceId: 'quick_actions', note: '✕ hides it; a small handle brings it back.' },
  { id: 'screen:quick_actions_reopen_handle', kind: 'screen', title: 'Bring back the quick actions bar', where: 'Play screen, after ✕ Hide quick actions', route: { kind: 'layer', layer: 'play', anchor: '[data-testid="v99-quick-bar"]', patch: { quickActionsOpen: true } }, keywords: 'quick bar handle restore show', needs: V110_IN_MATCH, surfaceId: 'quick_actions_reopen_handle', note: 'The handle appears where the bar was.' },
  { id: 'screen:quick_actions_customizer', kind: 'screen', title: 'Customize quick actions', where: 'Quick bar ⋯ › ⚙️ Customize', route: v110Ui({ showQuickActionsCustomizer: true }), keywords: 'quick bar order pin chips', needs: V110_IN_MATCH, surfaceId: 'quick_actions_customizer' },
  { id: 'screen:notification_toasts', kind: 'screen', title: 'Notification toasts', where: 'Top right of the screen', route: { kind: 'none' }, keywords: 'toast popup message alert', surfaceId: 'notification_toasts', note: 'Toasts appear by themselves; History keeps every one.' },
  { id: 'screen:notification_drawer', kind: 'screen', title: 'Notification history', where: 'More › 📜 History (H)', route: v110Ui({ showNotifications: true }), keywords: 'history log messages notifications alerts h', needs: V110_IN_MATCH, surfaceId: 'notification_drawer' },
  { id: 'screen:intel_ask', kind: 'screen', title: 'Ask (Intelligence)', where: '🧠 INTELLIGENCE › Ask', route: v110Intel('#v9-intel-ask'), keywords: 'ask question game intelligence advice', needs: V110_IN_MATCH, surfaceId: 'intelligence_tabs' },
  { id: 'screen:intel_learn', kind: 'screen', title: 'Learn (Intelligence)', where: '🧠 INTELLIGENCE › Learn', route: v110Intel('#v9-intel-learn'), keywords: 'learn tips guided learning tutorial lessons', needs: V110_IN_MATCH, surfaceId: 'intelligence_tabs' },
  { id: 'screen:intel_situations', kind: 'screen', title: 'Situations (Intelligence)', where: '🧠 INTELLIGENCE › Situations', route: v110Intel('#v9-intel-situations'), keywords: 'situations events cards', needs: V110_IN_MATCH, surfaceId: 'intelligence_tabs' },
  { id: 'screen:intel_strategy', kind: 'screen', title: 'Strategy (Intelligence)', where: '🧠 INTELLIGENCE › Strategy', route: v110Intel('#v9-intel-strategy'), keywords: 'strategy plan mission goal', needs: V110_IN_MATCH, surfaceId: 'intelligence_tabs' },
  { id: 'screen:intel_situation', kind: 'screen', title: 'Situation (Intelligence)', where: '🧠 INTELLIGENCE › Situation', route: v110Intel('#v9-intel-situation'), keywords: 'situation overview summary standing', needs: V110_IN_MATCH, surfaceId: 'intelligence_tabs' },
  { id: 'screen:intel_world', kind: 'screen', title: 'World (Intelligence)', where: '🧠 INTELLIGENCE › World', route: v110Intel('#v9-intel-world'), keywords: 'world regions momentum factions', needs: V110_IN_MATCH, surfaceId: 'intelligence_tabs' },
  { id: 'screen:intel_team', kind: 'screen', title: 'Team (Intelligence)', where: '🧠 INTELLIGENCE › Team', route: v110Intel('#v9-intel-team', 'What is my teammate doing?'), keywords: 'team teammate allies', needs: V110_IN_MATCH, surfaceId: 'intelligence_tabs' },
  { id: 'screen:intel_rivals', kind: 'screen', title: 'Rivals (Intelligence)', where: '🧠 INTELLIGENCE › Rivals', route: v110Intel('#v9-intel-rivals', 'What is the opponent threatening?'), keywords: 'rival opponent enemy threat', needs: V110_IN_MATCH, surfaceId: 'intelligence_tabs' },
  { id: 'screen:intel_diplomacy', kind: 'screen', title: 'Diplomacy (Intelligence)', where: '🧠 INTELLIGENCE › Diplomacy', route: { kind: 'layer', layer: 'intelligence', ask: 'What agreements do I have?' }, keywords: 'diplomacy agreements deals treaties', needs: V110_IN_MATCH, surfaceId: 'intelligence_tabs' },
  { id: 'screen:intel_whatif', kind: 'screen', title: 'What-If (Intelligence)', where: '🧠 INTELLIGENCE › What-If', route: { kind: 'layer', layer: 'intelligence', ask: 'What if I end my turn now?' }, keywords: 'what if simulate preview end turn', needs: V110_IN_MATCH, surfaceId: 'intelligence_tabs' },
  { id: 'screen:layer_intelligence', kind: 'screen', title: 'INTELLIGENCE', where: 'Header › 🧠 INTELLIGENCE tab', route: { kind: 'layer', layer: 'intelligence' }, keywords: 'intelligence advice brain analysis', needs: V110_IN_MATCH },
  { id: 'screen:layer_lab', kind: 'screen', title: 'LAB', where: 'Header › 🧪 LAB tab', route: { kind: 'layer', layer: 'lab' }, keywords: 'lab inspectors self tests technical deep configuration', needs: V110_IN_MATCH, surfaceId: 'lab_inspectors' },
  { id: 'screen:intent_all_actions', kind: 'screen', title: 'All actions (play card)', where: 'Play card › View All Actions', route: { kind: 'layer', layer: 'play', anchor: '#v9-all-actions-bar', patch: { showIntentAllActions: true, simplifiedMoreOpen: true } }, keywords: 'all actions list every move options', needs: V110_IN_MATCH, surfaceId: 'intent_panels' },
  { id: 'screen:intent_change_goal', kind: 'screen', title: 'Change goal', where: 'Play card › Change Goal', route: { kind: 'layer', layer: 'intelligence', anchor: '#v9-intel-plan', patch: { showIntentChangeGoal: true, showIntentPath: false } }, keywords: 'goal intent objective change', needs: V110_IN_MATCH, surfaceId: 'intent_panels' },
  { id: 'screen:intent_goal_planner', kind: 'screen', title: 'Goal planner', where: '🧠 INTELLIGENCE › Plan › How do I get there?', route: { kind: 'layer', layer: 'intelligence', anchor: '#v9-intel-plan', patch: { showIntentChangeGoal: true, showIntentPath: true } }, keywords: 'goal planner plan steps', needs: V110_IN_MATCH, surfaceId: 'intent_panels' },
  { id: 'screen:intent_path', kind: 'screen', title: 'Path to your goal', where: 'Play card › View Plan', route: { kind: 'layer', layer: 'intelligence', anchor: '#v9-intel-plan', patch: { showIntentPath: true, showIntentChangeGoal: false } }, keywords: 'path route steps goal', needs: V110_IN_MATCH, surfaceId: 'intent_panels' },
  { id: 'screen:intent_why_these', kind: 'screen', title: 'Why these actions', where: '🧠 INTELLIGENCE › All ranked actions · with reasons', route: { kind: 'layer', layer: 'intelligence', anchor: '#v9-intel-ranked' }, keywords: 'why explain reasons recommendation', needs: V110_IN_MATCH, surfaceId: 'intent_panels' },
  // The six action windows and Loans (docked in UX-5)
  { id: 'screen:travel_modal', kind: 'screen', title: 'Travel', where: 'Play screen › ✈️ Travel (T)', route: v110Ui({ showTravelModal: true }), keywords: 'travel fly move go region explore trip t', needs: v110OnYourTurn('travel'), surfaceId: 'travel_modal' },
  { id: 'screen:challenges_modal', kind: 'screen', title: 'Challenges', where: 'Play screen › 🎯 Challenges (C)', route: v110Ui({ showChallenges: true }), keywords: 'challenges bet wager compete c', needs: v110OnYourTurn('challenges'), surfaceId: 'challenges_modal' },
  { id: 'screen:market_modal', kind: 'screen', title: 'Market (sell)', where: 'Play screen › 💰 Market (R)', route: v110Ui({ showMarket: true }), keywords: 'market sell inventory resources trade r', needs: v110OnYourTurn('market'), surfaceId: 'market_modal' },
  { id: 'screen:resource_market_modal', kind: 'screen', title: 'Resource Market (buy)', where: 'Play screen › 🛍️ Resource Market (M)', route: v110Ui({ showResourceMarket: true }), keywords: 'resource market buy purchase stock m', needs: v110OnYourTurn('resourceMarket'), surfaceId: 'resource_market_modal' },
  { id: 'screen:workshop_modal', kind: 'screen', title: 'Workshop', where: 'Play screen › 🔨 Workshop (W)', route: v110Ui({ showWorkshop: true }), keywords: 'workshop craft crafting make build w', needs: v110OnYourTurn('workshop'), surfaceId: 'workshop_modal' },
  { id: 'screen:shop_modal', kind: 'screen', title: 'Shop', where: 'Play screen › 🛒 Shop (in shop regions)', route: v110Ui({ showShop: true }), keywords: 'shop equipment gear buy items', needs: v110OnYourTurn('shop', { on: ['equipmentShopEnabled'], facts: ['shopRegion'] }), surfaceId: 'shop_modal' },
  { id: 'screen:investments_modal', kind: 'screen', title: 'Investments', where: 'Play screen › 🏦 Investments', route: v110Ui({ showInvestments: true }), keywords: 'investments invest stocks returns', needs: v110OnYourTurn('investments', { on: ['investmentsEnabled'] }), surfaceId: 'investments_modal' },
  { id: 'screen:sabotage_modal', kind: 'screen', title: 'Sabotage', where: 'Play screen › Sabotage (against a rival)', route: v110Ui({ showSabotage: true }), keywords: 'sabotage attack hinder rival', needs: v110OnYourTurn('sabotage', { on: ['sabotageEnabled'], facts: ['competitiveMode'] }), surfaceId: 'sabotage_modal' },
  { id: 'screen:advanced_loans_modal', kind: 'screen', title: 'Loans', where: 'More › 🏦 Loans (bank loans)', route: v110Ui({ showAdvancedLoans: true }), keywords: 'loans bank borrow debt credit repay', needs: v110OnYourTurn('loans', { on: ['advancedLoansEnabled'], facts: ['loansForPlayer'] }), surfaceId: 'advanced_loans_modal' },
  { id: 'screen:progress_dashboard', kind: 'screen', title: 'Progress', where: 'Play screen › 📊 Progress (P)', route: v110Ui({ showProgress: true }), keywords: 'progress stats records score standing p', needs: { match: true, firstRunAction: 'progress' }, surfaceId: 'progress_dashboard' },
  { id: 'screen:negotiation_center', kind: 'screen', title: 'Negotiations', where: 'More › 🤝 Negotiations (N)', route: v110Call('openNegotiations'), keywords: 'negotiations deals offers trade diplomacy n', needs: { match: true, firstRunAction: 'negotiations' }, surfaceId: 'negotiation_center' },
  { id: 'screen:regional_contracts_modal', kind: 'screen', title: 'Contracts', where: 'Play screen › 📜 Contracts', route: v110Ui({ showRegionalContractsModal: true }), keywords: 'contracts jobs regional deliveries', needs: v110OnYourTurn('contracts'), surfaceId: 'regional_contracts_modal' },
  // Windows of the play screen
  { id: 'screen:help_shortcuts_modal', kind: 'screen', title: 'How to play & keyboard shortcuts', where: 'More › ❓ Help (?)', route: v110Ui({ showHelp: true }), keywords: 'help rules how to play keys shortcuts tutorial manual guide', surfaceId: 'help_shortcuts_modal' },
  { id: 'screen:save_load_modal', kind: 'screen', title: 'Save / Load', where: 'Play screen › 💾 Save / Load', route: v110Ui({ showSaveLoadModal: true }), keywords: 'save load file slots export import backup restore', surfaceId: 'save_load_modal' },
  { id: 'screen:load_preview_modal', kind: 'screen', title: 'Load preview', where: 'Save / Load › choose a file', route: v110Ui({ showSaveLoadModal: true }), keywords: 'load preview file open save', surfaceId: 'load_preview_modal', note: 'Shows what a save holds before it replaces the match; choose a file in Save / Load.' },
  { id: 'screen:replay_viewer', kind: 'screen', title: 'Replay Studio', where: 'Save / Load › Open Replay Studio', route: v110Call('openReplayStudio'), keywords: 'replay watch rewind studio playback recording', surfaceId: 'replay_viewer' },
  { id: 'screen:settings_hub', kind: 'screen', title: 'Settings', where: 'More › ⚙️ Settings', route: { kind: 'settings', tab: 'home' }, keywords: 'settings options preferences configuration setup', surfaceId: 'settings_hub' },
  { id: 'screen:settings_simple_view', kind: 'screen', title: 'Settings › ✨ Simple', where: 'More › ⚙️ Settings', route: { kind: 'settings', tab: 'home' }, keywords: 'simple settings basic choices', surfaceId: 'settings_simple_view' },
  { id: 'screen:settings_experience_view', kind: 'screen', title: 'Settings › 🎮 Game Experience', where: 'More › ⚙️ Settings › 🎮 Game Experience', route: { kind: 'settings', tab: 'home', press: '[data-testid="settings-view-experience"]' }, keywords: 'game experience profile plans preview', surfaceId: 'settings_experience_view' },
  { id: 'screen:major_transition_confirmation_modal', kind: 'screen', title: 'Apply a Game Experience plan', where: 'Settings › 🎮 Game Experience › apply a plan', route: { kind: 'settings', tab: 'home', press: '[data-testid="settings-view-experience"]' }, keywords: 'plan apply confirm major change', surfaceId: 'major_transition_confirmation_modal', note: 'The confirmation appears when a plan you apply changes the match a lot.' },
  { id: 'screen:settings_preset_manager', kind: 'screen', title: 'Settings presets', where: 'Settings › Presets › Manage', route: v110Call('openPresetManager'), keywords: 'presets save load profile manager', surfaceId: 'settings_preset_manager' },
  { id: 'screen:settings_import_export', kind: 'screen', title: 'Import / export settings', where: 'Settings › Import / Export', route: v110Call('openImportExport'), keywords: 'import export settings file backup share', surfaceId: 'settings_import_export' },
  { id: 'screen:settings_view_filters', kind: 'screen', title: 'Settings filters', where: 'Settings › ⚙️ Advanced Settings › Filters', route: v110Ui({ showSettings: true, settingsActiveTab: 'gameplay', showSettingsViewFiltersPanel: true }), keywords: 'filters changed only availability feature state', surfaceId: 'settings_view_filters' },
  { id: 'screen:dependency_auto_fix_modal', kind: 'screen', title: 'Dependency auto-fix', where: 'Settings › ⚙️ Advanced Settings › ⚡ Auto-Fix All', route: { kind: 'settings', tab: 'gameplay' }, keywords: 'dependency auto fix requires needs switch', surfaceId: 'dependency_auto_fix_modal', note: 'Offered by the banner Settings shows when a switch needs another one that is off.' },
  { id: 'screen:guardian_ai_center', kind: 'screen', title: 'Guardian AI Center', where: '🧪 LAB › Guardian AI Center', route: v110Ui({ showGuardianAiCenter: true }), keywords: 'guardian safety protection thresholds overrides audit', needs: V110_IN_MATCH, surfaceId: 'guardian_ai_center' },
  { id: 'screen:guardian_status_panel', kind: 'screen', title: 'Guardian status panel', where: 'Play screen › 🛡️ Guardian', route: v110Ui({ showGuardianStatusPanel: true }), keywords: 'guardian status side panel protection', needs: { match: true, on: ['enableGuardianSidePanelAccess'] }, surfaceId: 'guardian_status_panel' },
  { id: 'screen:guardian_floating_button', kind: 'screen', title: 'Guardian floating button', where: 'Guardian AI Center › floating button', route: { kind: 'none' }, keywords: 'guardian floating button shield', surfaceId: 'guardian_floating_button', note: 'Off by default: the Guardian AI Center switches it on.' },
  { id: 'screen:ai_command_center_modal', kind: 'screen', title: 'AI Command Center', where: '🧪 LAB › AI Command Center (Alt+C)', route: v110Ui({ showAiCommandCenterModal: true }), keywords: 'ai command center dashboard alt c', needs: { match: true, on: ['aiCommandCenterUiEnabled'] }, surfaceId: 'ai_command_center_modal' },
  { id: 'screen:ai_command_center_widget', kind: 'screen', title: 'AI Command Center widget', where: 'Floating widget, bottom right', route: { kind: 'none' }, keywords: 'ai command center compact widget floating', surfaceId: 'ai_command_center_widget', note: 'Off by default: switch on the AI Command Center (Interface & Accessibility).' },
  { id: 'screen:floating_widget_dock', kind: 'screen', title: 'Floating Widget Dock', where: 'Bottom right of the play screen', route: { kind: 'none' }, keywords: 'dock widgets floating tools', surfaceId: 'floating_widget_dock', note: 'Off by default: switch it on under 🚀 Unified Launcher & Dock.' },
  { id: 'screen:unified_interface_launcher', kind: 'screen', title: 'Unified Launcher', where: 'Play screen launcher button', route: { kind: 'none' }, keywords: 'launcher tools menu shortcuts', surfaceId: 'unified_interface_launcher', note: 'Off by default: switch it on under 🚀 Unified Launcher & Dock.' },
  { id: 'screen:strategy_planner', kind: 'screen', title: 'Strategy Planner', where: '🚀 Launcher › 🎯 Strategy Planner', route: v110Ui({ showStrategyPlannerModal: true }), keywords: 'strategy planner plan turns goals alt s', needs: V110_IN_MATCH, surfaceId: 'strategy_planner', note: 'The Launcher and the Widget Dock open it too.' },
  { id: 'screen:activity_ledger', kind: 'screen', title: 'Activity Ledger', where: '🧪 LAB › Game Activity Ledger', route: v110Ui({ showGameActivityLedgerDashboard: true }), keywords: 'activity ledger log history events audit', needs: V110_IN_MATCH, surfaceId: 'activity_ledger' },
  { id: 'screen:developer_diagnostics', kind: 'screen', title: 'Developer tools', where: 'Header › 🧪 LAB tab', route: { kind: 'layer', layer: 'lab' }, keywords: 'developer diagnostics debug dashboard', needs: V110_IN_MATCH, surfaceId: 'developer_diagnostics' },
  { id: 'screen:diagnostics_drawer', kind: 'screen', title: 'Diagnostics drawer', where: '🧪 LAB › Diagnostics Drawer (Ctrl+Alt+D)', route: v110Call('openDiagnosticsDrawer'), keywords: 'diagnostics drawer auto mode co-pilot debug ctrl alt d', needs: V110_IN_MATCH, surfaceId: 'diagnostics_drawer' },
  { id: 'screen:overseer_dashboard', kind: 'screen', title: 'Team AI Overseer dashboard', where: '🧪 LAB › Overseer Dashboard', route: v110Ui({ showOverseerDashboard: true }), keywords: 'overseer team ai directives interventions', needs: V110_IN_MATCH, surfaceId: 'overseer_dashboard' },
  { id: 'screen:auditor_dashboard', kind: 'screen', title: 'AI Operations Auditor dashboard', where: '🧪 LAB › Auditor Dashboard', route: v110Ui({ showAuditorDashboard: true }), keywords: 'auditor incidents findings audit', needs: V110_IN_MATCH, surfaceId: 'auditor_dashboard' },
  { id: 'screen:human_automation_dashboard', kind: 'screen', title: 'Human Automation dashboard', where: '🧪 LAB › Human Player Automation', route: v110Ui({ showHumanAutomationDashboard: true }), keywords: 'human automation rules scripts automate', needs: V110_IN_MATCH, surfaceId: 'human_automation_dashboard' },
  { id: 'screen:live_control_center', kind: 'screen', title: 'Live Control Center', where: '🧪 LAB › Live Control Center', route: v110Ui({ showLiveControlCenter: true }), keywords: 'live control center systems toggles switches', needs: V110_IN_MATCH, surfaceId: 'live_control_center' },
  { id: 'screen:copilot_console', kind: 'screen', title: 'Co-Pilot console', where: '🧪 LAB › Co-Pilot Console', route: v110Ui({ showCoPilotModal: true }), keywords: 'co-pilot copilot console assistant', needs: V110_IN_MATCH, surfaceId: 'copilot_console' },
  { id: 'screen:copilot_recommendations', kind: 'screen', title: 'Co-Pilot recommendations', where: 'Co-Pilot panel › 📋 View Recommendations', route: v110Ui({ showCoPilotRecommendationsModal: true }), keywords: 'co-pilot copilot recommendations suggestions', needs: V110_IN_MATCH, surfaceId: 'copilot_recommendations' },
  { id: 'screen:copilot_proposal', kind: 'screen', title: 'Co-Pilot proposal', where: 'Control bar › Review approval', route: { kind: 'none' }, keywords: 'co-pilot copilot proposal approve approval', surfaceId: 'copilot_proposal', note: 'Appears when the Co-Pilot asks before it acts; answer it in that window.' },
  { id: 'screen:auto_mode_activity_panel', kind: 'screen', title: 'Auto Mode activity', where: 'Auto Mode', route: v110Ui({ showAutoModeActivityPanel: true }), keywords: 'auto mode activity real time ledger', needs: { match: true, on: ['autoModeEnabled'] }, surfaceId: 'auto_mode_activity_panel', note: 'V10.1 had no button for this window; Find Anything opens it.' },
  { id: 'screen:approval_dialog', kind: 'screen', title: 'Auto Mode approvals', where: 'Appears when Auto Mode asks before acting', route: { kind: 'none' }, keywords: 'approval approve auto mode proposal', surfaceId: 'approval_dialog', note: 'Appears by itself when Auto Mode asks before it acts.' },
  { id: 'screen:ai_tuning_lab', kind: 'screen', title: 'AI Tuning Lab', where: '🧪 LAB › AI Tuning Lab', route: v110Call('openTuningLab'), keywords: 'ai tuning lab genomes evolve compare opponent', needs: { match: true, on: ['aiTuningLabUiEnabled'] }, surfaceId: 'ai_tuning_lab' },
  { id: 'screen:ai_pipeline_inspector', kind: 'screen', title: 'AI Action Pipeline Inspector', where: '🧪 LAB › AI Action Pipeline Inspector', route: v110Call('openPipelineInspector'), keywords: 'ai pipeline inspector validation decisions', needs: { match: true, on: ['aiPipelineInspectorEnabled'] }, surfaceId: 'ai_pipeline_inspector' },
  { id: 'screen:infrastructure_projects_modal', kind: 'screen', title: 'Infrastructure projects', where: 'Map footer › 🏗️ Infra', route: v110Ui({ showInfrastructureProjectsModal: true }), keywords: 'infrastructure projects build fund', needs: { match: true, on: ['stateInfrastructureEnabled'] }, surfaceId: 'infrastructure_projects_modal' },
  { id: 'screen:expeditions_relics_modal', kind: 'screen', title: 'Expeditions & relics', where: 'Map footer › 🏺 Expeditions', route: v110Ui({ showExpeditionsRelicsModal: true }), keywords: 'expeditions relics artifacts explore', needs: { match: true, on: ['expeditionsRelicsEnabled'] }, surfaceId: 'expeditions_relics_modal' },
  { id: 'screen:what_if_timelines_modal', kind: 'screen', title: 'What-If timelines', where: '🧪 LAB › What-If Timelines', route: v110Ui({ showWhatIfTimelinesModal: true }), keywords: 'what if timelines branches simulate', needs: V110_IN_MATCH, surfaceId: 'what_if_timelines_modal' },
  { id: 'screen:crisis_management_modal', kind: 'screen', title: 'Crisis management', where: 'Map footer › 🚨 Crisis', route: v110Ui({ showCrisisManagementModal: true }), keywords: 'crisis crises emergency chains', needs: { match: true, anyOn: ['dynamicCrisesEnabled', 'dynamicCrisisChainsEnabled'] }, surfaceId: 'crisis_management_modal' },
  { id: 'screen:campaign_progression_modal', kind: 'screen', title: 'Campaign progression', where: 'Map footer › 📜 Campaign', route: v110Ui({ showCampaignProgressionModal: true }), keywords: 'campaign chapters progression story', needs: { match: true, on: ['campaignModeEnabled'] }, surfaceId: 'campaign_progression_modal' },
  { id: 'screen:fog_of_war_intel_modal', kind: 'screen', title: 'Fog of war intel', where: 'Map footer › 🛰️ Intel', route: v110Ui({ showFogOfWarIntelModal: true }), keywords: 'fog of war intel scouting hidden', needs: { match: true, on: ['fogOfWarEnabled'] }, surfaceId: 'fog_of_war_intel_modal' },
  { id: 'screen:scenario_builder_modal', kind: 'screen', title: 'Scenario builder', where: 'Play screen › 🛠️ Scenarios', route: v110Ui({ showScenarioBuilderModal: true }), keywords: 'scenario builder custom create', needs: V110_IN_MATCH, surfaceId: 'scenario_builder_modal' },
  { id: 'screen:career_progression_modal', kind: 'screen', title: 'Career', where: 'Play screen › 👑 Career', route: v110Ui({ showCareerProgressionModal: true }), keywords: 'career progression level rank', needs: V110_IN_MATCH, surfaceId: 'career_progression_modal' },
  { id: 'screen:ai_rivalry_modal', kind: 'screen', title: 'Diplomacy', where: 'Play screen › 🤝 Diplomacy', route: v110Ui({ showAiRivalryModal: true }), keywords: 'diplomacy rivalry relations rival ai', needs: V110_IN_MATCH, surfaceId: 'ai_rivalry_modal' },
  { id: 'screen:ai_stats', kind: 'screen', title: 'Match standing', where: 'Play screen › 📊 Match standing ▸', route: v110Ui({ showAiStats: true }), keywords: 'standing score ai stats rival comparison who is winning', needs: V110_IN_MATCH, surfaceId: 'ai_stats' },
  { id: 'screen:determinism_audit_modal', kind: 'screen', title: 'Determinism audit', where: '🧪 LAB › Determinism Audit', route: v110Ui({ showDeterminismAuditModal: true }), keywords: 'determinism audit replay check seed', needs: V110_IN_MATCH, surfaceId: 'determinism_audit_modal' },
  { id: 'screen:save_migration_modal', kind: 'screen', title: 'Save migration', where: '🧪 LAB › Save Migration', route: v110Ui({ showSaveMigrationModal: true }), keywords: 'save migration upgrade version old save', needs: V110_IN_MATCH, surfaceId: 'save_migration_modal' },
  { id: 'screen:end_game_modes', kind: 'screen', title: 'End-Game Modes', where: 'Quick bar › End-Game Modes 🏆', route: v110Ui({ showEndGameModes: true }), keywords: 'end game modes sandbox battle royale', needs: { match: true, facts: ['allChallengesCompleted'] }, surfaceId: 'end_game_modes' },
  { id: 'screen:campaign_select_modal', kind: 'screen', title: 'Scenario picker', where: 'Main menu › 📜 Scenario Mode', route: v110Ui({ showCampaignSelect: true }), keywords: 'scenario mode picker difficulty campaign select', needs: { menu: true }, surfaceId: 'campaign_select_modal' },
  { id: 'screen:main_menu', kind: 'screen', title: 'Main menu', where: 'More › 🚪 Leave match', route: v110Call('openLeaveMatch'), keywords: 'main menu home start new match theme dark light retro character name experience mode', needs: V110_IN_MATCH, surfaceId: 'main_menu', note: 'From a match the way back is Leave match; it asks first.' },
  { id: 'screen:game_over_screen', kind: 'screen', title: 'Result screen', where: 'After the last day', route: { kind: 'none' }, keywords: 'result game over winner end screen', surfaceId: 'game_over_screen', note: 'Shown by itself when the last day ends.' },
  { id: 'screen:confirmation_dialog', kind: 'screen', title: 'Action confirmations', where: 'Before travel, selling, a challenge or ending the day', route: { kind: 'none' }, keywords: 'confirm confirmation are you sure don\'t ask again', surfaceId: 'confirmation_dialog', note: 'Appears by itself before an action, unless you ticked "Don\'t ask again".' },
  { id: 'screen:diplomatic_breach_prompt', kind: 'screen', title: 'Diplomatic breach', where: 'Appears when a deal is broken', route: { kind: 'none' }, keywords: 'breach broken deal diplomacy betrayal', surfaceId: 'diplomatic_breach_prompt', note: 'Appears by itself when a deal is broken.' },
  { id: 'screen:narrative_decision_modal', kind: 'screen', title: 'Story decisions', where: 'Appears during a match', route: { kind: 'none' }, keywords: 'story narrative decision choice event', surfaceId: 'narrative_decision_modal', note: 'Appears by itself when the story has a decision for you (Narrative Engine on).' },
  { id: 'screen:day_transition_overlay', kind: 'screen', title: 'Day transition', where: 'After End Turn', route: { kind: 'none' }, keywords: 'day transition overlay new day animation', surfaceId: 'day_transition_overlay', note: 'Appears after End Turn when Day Transition is on.' },
  { id: 'screen:safe_area_overlay', kind: 'screen', title: 'Safe-area preview', where: 'Interface & Accessibility', route: { kind: 'none' }, keywords: 'safe area preview overlay notch widgets', surfaceId: 'safe_area_overlay' },
  { id: 'screen:diag2_overlay', kind: 'screen', title: 'DIAG-2 overlay', where: 'Replay & Diagnostics', route: { kind: 'none' }, keywords: 'diag2 diagnostics overlay telemetry', surfaceId: 'diag2_overlay' },
];

// ---- The 17 shortcut groups of the map (§10) --------------------------------------------------------------------------------------
export const V110_FIND_SHORTCUTS: readonly V110FindPlace[] = [
  { id: 'shortcut:space', kind: 'shortcut', shortcutId: 'space', title: 'Space: end your turn', where: 'Play screen, no window open', route: v110Call('endTurn'), keywords: 'space bar key end turn', needs: v110OnYourTurn('endTurn') },
  { id: 'shortcut:c-t-r-m-w', kind: 'shortcut', shortcutId: 'c-t-r-m-w', title: 'C T R M W: Challenges, Travel, Market, Resource Market, Workshop', where: 'Play screen', route: v110Ui({ showHelp: true }), keywords: 'keys letters c t r m w hotkeys' },
  { id: 'shortcut:g', kind: 'shortcut', shortcutId: 'g', title: 'G: show or hide the map', where: 'Play screen', route: v110Call('toggleMap'), keywords: 'g key map', needs: V110_IN_MATCH },
  { id: 'shortcut:n-h-p', kind: 'shortcut', shortcutId: 'n-h-p', title: 'N H P: Negotiations, History, Progress', where: 'Play screen', route: v110Ui({ showHelp: true }), keywords: 'keys letters n h p hotkeys' },
  { id: 'shortcut:question', kind: 'shortcut', shortcutId: 'question', title: '?: how to play & keyboard shortcuts', where: 'Play screen and main menu', route: v110Ui({ showHelp: true }), keywords: 'question mark help key' },
  { id: 'shortcut:escape', kind: 'shortcut', shortcutId: 'escape', title: 'Escape: close the window on top', where: 'Everywhere', route: v110Ui({ showHelp: true }), keywords: 'esc escape close back key', note: 'In a text field with text, the first press leaves the field; the next closes the window.' },
  { id: 'shortcut:shift-escape', kind: 'shortcut', shortcutId: 'shift-escape', title: 'Shift+Escape: rescue the screen', where: 'Everywhere', route: v110Call('uiRescue'), keywords: 'shift escape rescue stuck reset key' },
  { id: 'shortcut:ctrl-s', kind: 'shortcut', shortcutId: 'ctrl-s', title: 'Ctrl+S (⌘+S): save the match', where: 'Play screen', route: v110Call('saveGame'), keywords: 'ctrl s cmd s save key', needs: V110_IN_MATCH },
  { id: 'shortcut:ctrl-shift-c', kind: 'shortcut', shortcutId: 'ctrl-shift-c', title: 'Ctrl+Shift+C: clear notifications', where: 'Play screen', route: v110Call('clearNotifications'), keywords: 'ctrl shift c clear notifications key', note: 'Settings › Notifications can make it Ctrl+Alt+C.' },
  { id: 'shortcut:alt-c', kind: 'shortcut', shortcutId: 'alt-c', title: 'Alt+C: AI Command Center', where: 'Play screen', route: v110Ui({ showAiCommandCenterModal: true }), keywords: 'alt c command center key', needs: { match: true, on: ['aiCommandCenterUiEnabled'] } },
  { id: 'shortcut:ctrl-k', kind: 'shortcut', shortcutId: 'ctrl-k', title: 'Ctrl/⌘+K: Find Anything', where: 'Everywhere', route: { kind: 'none' }, keywords: 'ctrl k cmd k find search palette key', note: 'Opens this box while Find Anything is on. With it off, Ctrl/⌘+K opens the Ask drawer when that is switched on.' },
  { id: 'shortcut:ctrl-alt-d', kind: 'shortcut', shortcutId: 'ctrl-alt-d', title: 'Ctrl+Alt+D: diagnostics drawer', where: 'Everywhere', route: v110Ui({ showAutoModeDiagnosticsDrawer: true }), keywords: 'ctrl alt d diagnostics drawer key' },
  { id: 'shortcut:slash-ctrl-f', kind: 'shortcut', shortcutId: 'slash-ctrl-f', title: '/ or Ctrl/⌘+F: search inside Settings', where: 'Settings', route: { kind: 'settings', tab: 'home' }, keywords: 'slash ctrl f search settings key', note: 'Inside Settings these keys jump to its own search box.' },
  { id: 'shortcut:replay-keys', kind: 'shortcut', shortcutId: 'replay-keys', title: '← → Home End: step through a replay', where: 'Replay Studio', route: v110Call('openReplayStudio'), keywords: 'arrows home end replay step keys' },
  { id: 'shortcut:layer-arrows', kind: 'shortcut', shortcutId: 'layer-arrows', title: '← →: move between PLAY, INTELLIGENCE and LAB', where: 'Header tabs', route: { kind: 'none' }, keywords: 'arrows tabs layers keys', note: 'Click one of the three header tabs (or Tab to it), then press ← or →.' },
  { id: 'shortcut:tab-trap', kind: 'shortcut', shortcutId: 'tab-trap', title: 'Tab: stays inside the open window', where: 'Any window', route: { kind: 'none' }, keywords: 'tab focus trap keyboard', note: 'Focus Trapping (Accessibility) switches it.' },
  { id: 'shortcut:alt-s', kind: 'shortcut', shortcutId: 'alt-s', title: 'Alt+S: Strategy Planner', where: 'Play screen', route: v110Ui({ showStrategyPlannerModal: true }), keywords: 'alt s strategy planner key', needs: V110_IN_MATCH },
];

// ---- Building the index -----------------------------------------------------------------------------------------------------------
/** Lower case, ⌘ as cmd, every other mark a space (so ctrl+s, Ctrl/⌘+S and ctrl s all read the same), one space between words. */
export function v110Normalize(text: string): string {
  return String(text || '').toLowerCase().replace(/⌘/g, ' cmd ').replace(/[^a-z0-9?]+/g, ' ').replace(/\s+/g, ' ').trim();
}
/** A camelCase key in words: 'aiPipelineInspectorEnabled' -> 'ai pipeline inspector enabled'. */
export function v110KeyWords(key: string): string {
  return v110Normalize(String(key || '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2'));
}
/** A readable label for a key nothing labels: 'aiPipelineInspectorEnabled' -> 'Ai pipeline inspector'. */
function v110KeyAsLabel(key: string): string {
  const words = v110KeyWords(key).replace(/ enabled$/, '').replace(/^v\d+ /, '');
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : key;
}
/** Every label the game gives a setting (field metadata, the Co-Pilot catalog, the Simple view, the control itself), most player-facing first. */
export function v110SettingLabels(key: string): string[] {
  const out: string[] = [];
  const add = (label: unknown) => { const text = typeof label === 'string' ? label.replace(/\s+/g, ' ').trim() : ''; if (text && !out.includes(text)) out.push(text); };
  add(v113SettingLabel(key)); // V11.0 (SECTION 20BO): the one label table comes first (the layered rows use it too)
  add(SIMPLE_SETTINGS.find(row => row.key === key)?.label);
  add(SETTINGS_HUB_FIELD_META[key]?.label);
  add(SMART_CONTROLLABLE_SETTINGS_REGISTRY.find(row => row.key === key)?.label);
  add(V110_SETTING_LABELS[key]);
  if (key === 'findAnythingEnabled') add(V110_FIND_LABEL);
  if (out.length === 0) add(v110KeyAsLabel(key));
  return out;
}
/** True when a setting (a dotted path reaches into an object setting) is a real true. */
export function v110SettingOn(settings: Readonly<Record<string, unknown>> | null | undefined, path: string): boolean {
  let value: unknown = settings || {};
  for (const part of path.split('.')) value = value && typeof value === 'object' ? (value as Record<string, unknown>)[part] : undefined;
  return value === true;
}

/** The section of the settings hub a section id names, with the rendered-only Balance Lab (it has no index entry). */
type V110SectionRow = { id: string; tab: SettingsHubTabId; title: string; fieldKeys: readonly string[]; keywords?: string; tags?: readonly string[] };
export const V110_BALANCE_LAB_SECTION: V110SectionRow = { id: 'advancedSystems.balanceLab', tab: 'replayDiag', title: '⚖️ Balance Lab', fieldKeys: [], keywords: 'balance lab simulate tune economy matchups' };
function v110SectionRows(): V110SectionRow[] {
  return [...SETTINGS_HUB_SECTION_INDEX.map(s => ({ id: s.id, tab: s.tab, title: s.title, fieldKeys: s.fieldKeys as readonly string[], keywords: s.keywords, tags: s.tags as readonly string[] })), V110_BALANCE_LAB_SECTION];
}
function v110SectionWhere(section: V110SectionRow): string {
  return `Settings › ${SETTINGS_HUB_TAB_LABELS[section.tab] || section.tab} › ${section.title}`;
}
/** Where a route lands, in the words of the screen. */
export function v110RouteWhere(route: V110FindRoute, sections: readonly V110SectionRow[] = v110SectionRows()): string {
  switch (route.kind) {
    case 'settings': {
      const section = route.section ? sections.find(s => s.id === route.section) : undefined;
      return section ? v110SectionWhere(section) : `Settings › ${SETTINGS_HUB_TAB_LABELS[route.tab] || route.tab}`;
    }
    case 'ui': {
      const flag = Object.keys(route.patch).find(k => k.startsWith('show') && route.patch[k] === true) || '';
      const place = V110_FIND_PLACES.find(p => p.route.kind === 'ui' && p.route.patch[flag] === true && Object.keys(p.route.patch).length === 1);
      return place ? `${place.title} window` : 'A window of the play screen';
    }
    case 'layer': return route.layer === 'lab' ? '🧪 LAB' : route.layer === 'intelligence' ? '🧠 INTELLIGENCE' : 'PLAY';
    case 'lab': return '🧪 LAB';
    case 'ask': return '🧠 INTELLIGENCE › Ask';
    case 'call': return 'Play screen';
    default: return 'Not shown on any screen';
  }
}

/** Notes a setting's result carries: no control of its own, only a reset, internal state, behind another switch, no effect in this version. */
export function v110SettingNote(key: string, homeTitle: string | null): string | undefined {
  const notes: string[] = [];
  const verdict = V110_SETTING_VERDICTS[key];
  if (key === 'aiDifficulty') notes.push('Not a switch: the rival\'s difficulty is part of the match. Change it under AI Difficulty, or pick it when you start a match.');
  else if (key === 'deterministicRngActive') notes.push('No control of its own: only presets set it, and nothing in this version reads it.');
  else if (verdict === 'no-control') notes.push('No control of its own: presets, imported settings and saves set it.');
  else if (verdict === 'reset-only') notes.push(`No control of its own: only the reset button${homeTitle ? ` in ${homeTitle}` : ''} changes it.`);
  else if (verdict === 'internal') notes.push('Kept by the game, not a choice: it has no control.');
  const parents = V110_SETTING_PARENTS[key];
  if (parents && parents.length) notes.push(`Shown when ${parents.map(p => v110SettingLabels(p)[0]).join(' and ')} ${parents.length > 1 ? 'are' : 'is'} on.`);
  const inert = [...V99_INERT_SETTINGS, ...V101_INERT_SETTINGS].find(row => row.key === key);
  if (inert) notes.push(`No effect in this version: ${inert.reason}`);
  return notes.length ? notes.join(' ') : undefined;
}

/** The route of a setting's control: where V110_SETTING_ROUTES says its control really is, else its first section in the hub index (with the field highlighted). */
export function v110SettingRoute(key: string, sections: readonly V110SectionRow[] = v110SectionRows()): V110FindRoute {
  const override = V110_SETTING_ROUTES[key];
  if (override) return override.kind === 'settings' && !override.field ? { ...override, field: key } : override;
  const home = sections.find(s => s.fieldKeys.includes(key));
  return home ? { kind: 'settings', tab: home.tab, section: home.id, field: key } : { kind: 'none' };
}

export interface V110FindIndexInput {
  settingKeys: readonly string[];
  sections: readonly V110SectionRow[];
  places: readonly V110FindPlace[];
  shortcuts: readonly V110FindPlace[];
  labCards: ReadonlyArray<{ id: string; title: string; group: string }>;
}
export function v110DefaultIndexInput(): V110FindIndexInput {
  return { settingKeys: Object.keys(DEFAULT_GAME_SETTINGS), sections: v110SectionRows(), places: V110_FIND_PLACES, shortcuts: V110_FIND_SHORTCUTS, labCards: V110_LAB_CARDS };
}

/** Builds the whole index: places, shortcuts, LAB cards, settings sections, then every setting. Pure and deterministic. */
export function buildV110FindIndex(input: V110FindIndexInput = v110DefaultIndexInput()): V110FindEntry[] {
  const out: V110FindEntry[] = [];
  const push = (entry: Omit<V110FindEntry, 'order'>) => { out.push({ ...entry, order: out.length }); };
  const placeEntry = (place: V110FindPlace) => {
    const settingKey = V110_FIND_PLACE_SETTING_ROUTES[place.id];
    const route = settingKey ? v110SettingRoute(settingKey, input.sections) : place.route;
    const where = settingKey && route.kind === 'settings' ? v110RouteWhere(route, input.sections) : place.where;
    push({
      id: place.id, kind: place.kind, title: place.title, where, route,
      keywords: v110Normalize(`${place.keywords || ''} ${place.surfaceId ? v110KeyWords(place.surfaceId) : ''} ${settingKey ? v110SettingLabels(settingKey).join(' ') : ''}`),
      ...(place.note ? { note: place.note } : {}), ...(place.needs ? { needs: place.needs } : {}),
      ...(place.surfaceId ? { surfaceId: place.surfaceId } : {}), ...(place.shortcutId ? { shortcutId: place.shortcutId } : {}),
    });
  };
  input.places.forEach(placeEntry);
  input.shortcuts.forEach(placeEntry);
  input.labCards.forEach(card => {
    const group = (LAB_GROUP_META as Record<string, { title: string } | undefined>)[card.group];
    push({ id: `lab:${card.id}`, kind: 'lab', title: card.title, where: `🧪 LAB › ${group ? group.title : card.group}`, route: { kind: 'lab', cardId: card.id }, keywords: v110Normalize(`lab card ${card.id.replace(/_/g, ' ')} ${group ? group.title : ''}`), labCardId: card.id, needs: V110_IN_MATCH });
  });
  input.sections.forEach(section => {
    push({ id: `section:${section.id}`, kind: 'section', title: section.title, where: `Settings › ${SETTINGS_HUB_TAB_LABELS[section.tab] || section.tab}`, route: { kind: 'settings', tab: section.tab, section: section.id },
      keywords: v110Normalize(`${section.keywords || ''} ${(section.tags || []).join(' ')} ${section.id.replace(/[._]/g, ' ')} section`), sectionId: section.id });
  });
  input.settingKeys.forEach(key => {
    const labels = v110SettingLabels(key);
    const route = v110SettingRoute(key, input.sections);
    const home = route.kind === 'settings' && route.section ? input.sections.find(s => s.id === route.section) || null : null;
    const others = input.sections.filter(s => s.fieldKeys.includes(key) && s !== home);
    const where = route.kind === 'none' ? 'Not shown in Settings' : v110RouteWhere(route, input.sections);
    const note = v110SettingNote(key, home ? home.title : null) || (route.kind === 'none' ? 'Not shown in Settings.' : undefined);
    const needs: V110FindNeeds | undefined = route.kind === 'ui' || route.kind === 'layer' ? V110_IN_MATCH : undefined;
    push({
      id: `setting:${key}`, kind: 'setting', title: labels[0], where, route,
      keywords: v110Normalize(`${labels.join(' ')} ${key} ${v110KeyWords(key)} ${home ? home.title : ''} ${others.map(s => s.title).join(' ')} setting`),
      settingKey: key, ...(note ? { note } : {}), ...(needs ? { needs } : {}), ...(home ? { sectionId: home.id } : {}),
    });
  });
  v113EssentialEntries(out.length).forEach(entry => out.push(entry)); // V11.0 (SECTION 20BO): the 12 Essentials, last in the index
  return out;
}

let v110IndexCache: V110FindEntry[] | null = null;
/** The index over the live registries (built once, on first use; the registries never change at run time). */
export function v110FindIndex(): V110FindEntry[] {
  if (!v110IndexCache) v110IndexCache = buildV110FindIndex();
  return v110IndexCache;
}

// ---- Ranking ----------------------------------------------------------------------------------------------------------------------
export const V110_FIND_MAX_RESULTS = 40;
const V110_KIND_ORDER: Readonly<Record<V110FindKind, number>> = { ask: 0, action: 1, screen: 2, essential: 3, feature: 3.5, shortcut: 4, lab: 5, section: 6, setting: 7 }; // V11.0 (SECTION 20BO): + essential. V11.0 (SECTION 20BP): + feature (between them; every other kind keeps its order)
const V110_KIND_BONUS: Readonly<Record<V110FindKind, number>> = { ask: 0, action: 60, screen: 55, essential: 25, feature: 12 /* V11.0 (SECTION 20BP) */, shortcut: 20, lab: 10, section: 8, setting: 0 }; // a window or action wins an equal match with a setting; an Essentials choice wins one with its settings
/** What the box shows before you type: the everyday actions and windows. */
export const V110_FIND_SUGGESTED: readonly string[] = ['action:end_turn', 'screen:travel_modal', 'screen:challenges_modal', 'screen:market_modal', 'screen:resource_market_modal',
  'screen:workshop_modal', 'screen:save_load_modal', 'screen:settings_hub', 'screen:help_shortcuts_modal', 'screen:progress_dashboard'];
export interface V110FindHit { entry: V110FindEntry; score: number }

interface V110PreparedQuery { q: string; tokens: string[]; compact: string }
export function v110PrepareQuery(query: string): V110PreparedQuery {
  const q = v110Normalize(query);
  return { q, tokens: q.split(' ').filter(Boolean), compact: q.replace(/ /g, '') };
}
export function v110ScorePrepared(entry: V110FindEntry, pq: V110PreparedQuery): number {
  // V11.0 (SECTION 20BO): every word of the query must start a word of the entry, and a squashed key matches only from its start
  // (it used to match anywhere inside, so "tent" found persisTENT and inTENT). The scoring itself moved to v113ScoreEntry.
  const score = v113ScoreEntry(entry, pq.q, pq.tokens, pq.compact);
  return score > 0 ? score + V110_KIND_BONUS[entry.kind] : 0;
}

/** True when the text reads like a question for the game (Ask ranks first then). */
export function v110LooksLikeQuestion(query: string): boolean {
  const q = String(query || '').trim().toLowerCase();
  return q.endsWith('?') || /^(how|what|why|should|can|could|when|where|who|which|is|are|do|does|will|would|am i|tell me)\b/.test(q);
}
/** The Ask result for a query: "Ask the game" answers it on the Intelligence tab. */
export function v110AskEntry(query: string): V110FindEntry {
  const text = String(query || '').trim();
  return { id: 'ask', kind: 'ask', title: `Ask the game: “${text}”`, where: '🧠 INTELLIGENCE › Ask', route: { kind: 'ask', query: text }, keywords: '', needs: V110_IN_MATCH, order: -1 };
}

/** The ranked results for a query. Empty query: the suggested actions and windows. Any text of two letters or more also offers "Ask the game". */
export function v110FindSearch(index: readonly V110FindEntry[], query: string, limit: number = V110_FIND_MAX_RESULTS): V110FindHit[] {
  const text = String(query || '').trim();
  if (!v110Normalize(text)) {
    return V110_FIND_SUGGESTED.map(id => index.find(entry => entry.id === id)).filter((entry): entry is V110FindEntry => Boolean(entry)).map(entry => ({ entry, score: 0 })).slice(0, limit);
  }
  const hits: V110FindHit[] = [];
  const pq = v110PrepareQuery(text);
  const everyday = [...v113SynonymTargets(text), ...v114SynonymTargets(text, index), ...v115SynonymTargets(text, index) /* V11.0 (SECTION 20BR): + "side panel" */, ...v116SynonymTargets(text, index) /* V11.0 (SECTION 20BU): + the classic switch, and "dock" finds the side panel too */]; /* V11.0 (SECTION 20BP): + "features", "what's in the game" */ // V11.0 (SECTION 20BO): everyday words ("harder", "mute", "restart") lift the place they mean
  index.forEach(entry => { const score = v110ScorePrepared(entry, pq) + (everyday.includes(entry.id) ? V113_SYNONYM_BOOST : 0); if (score > 0) hits.push({ entry, score }); });
  hits.sort((a, b) => (b.score - a.score) || (V110_KIND_ORDER[a.entry.kind] - V110_KIND_ORDER[b.entry.kind]) || (a.entry.order - b.entry.order));
  const ranked = hits.slice(0, Math.max(0, limit - 1));
  if (text.length >= 2) {
    const ask = { entry: v110AskEntry(text), score: 0 };
    return v110LooksLikeQuestion(text) && !v114IsPagePhrase(text) ? [ask, ...ranked] : [...ranked, ask]; // V11.0 (SECTION 20BP): "what's in the game" names the page; it is not a question
  }
  return ranked;
}

// ---- Can it open now? --------------------------------------------------------------------------------------------------------------
export interface V110FindContext {
  gameMode: string;
  humanTurn: boolean;
  settings: Readonly<Record<string, unknown>>;
  facts?: Readonly<Partial<Record<V110FindFact, boolean>>>;
  /** isFirstRunActionVisible for the guided first match (a button it still hides is not offered either). */
  firstRunVisible?: (actionId: string) => boolean;
  /** V11.5: the match is on the Atlas now ('contested': by rules of its own, which only the Atlas knows). */
  atlas?: 'on' | 'contested';
  /** The live LAB card's availability (its own available / unavailableReason). */
  lab?: (cardId: string) => { available: boolean; reason: string } | null;
}
export interface V110FindAvailability { available: boolean; reason: string; fallback: V110FindRoute | null; fallbackLabel: string }
export const V110_FIND_REASONS = {
  match: 'Start or load a match first.',
  menu: 'On the main menu only.',
  humanTurn: 'Wait for your turn.',
  settingsHost: 'Settings open from the main menu or a match.',
  firstRun: 'The guided first match shows this later.',
  atlas: 'On the old play page: Menu › Old play page.',
  contested: 'Not in a contested match, which is played on the Atlas.',
  none: 'Nothing to open.',
} as const;
const V110_FACT_REASONS: Readonly<Record<V110FindFact, string>> = {
  shopRegion: 'There is no shop in this region.',
  competitiveMode: 'Only in a match against a rival.',
  loansForPlayer: 'Bank loans are set to the AI only.',
  allChallengesCompleted: 'Appears once every challenge is done.',
  teamMode: 'Team Mode matches only.',
};
/** V11.5: what a contested match offers beside the Atlas. Every other window shows a match, or changes it, by the older rules. */
const V115_CONTESTED_WINDOWS: readonly string[] = ['showNotifications', 'showProgress', 'showHelp', 'showSaveLoadModal', 'showSettings', 'settingsActiveTab', 'showSettingsViewFiltersPanel', 'showCoPilotModal', 'showShop', 'showSabotage', 'showAutoModeDiagnosticsDrawer'];
const V115_OLD_CALLS: readonly V110FindCall[] = ['toggleMap', 'openNegotiations', 'openTuningLab', 'openPipelineInspector', 'openReplayStudio', 'openAskDrawer'];
const v115FitsContested = (route: V110FindRoute): boolean => (route.kind === 'ui' ? Object.keys(route.patch).every(flag => V115_CONTESTED_WINDOWS.includes(flag)) : route.kind === 'call' ? !V115_OLD_CALLS.includes(route.call) : route.kind !== 'lab' && route.kind !== 'layer');
/** Whether a result can open now, and if not why (and, for a switch that is off, a route to that switch). */
export function v110FindAvailability(entry: V110FindEntry, ctx: V110FindContext): V110FindAvailability {
  const no = (reason: string, fallback: V110FindRoute | null = null, fallbackLabel: string = ''): V110FindAvailability => ({ available: false, reason, fallback, fallbackLabel });
  const needs = entry.needs || {};
  if (entry.route.kind === 'none') return no(entry.note || V110_FIND_REASONS.none);
  if (needs.menu && ctx.gameMode !== 'menu') return no(V110_FIND_REASONS.menu);
  const matchOnly = needs.match || entry.route.kind === 'layer' || entry.route.kind === 'ask' || entry.route.kind === 'lab';
  if (matchOnly && ctx.gameMode !== 'game') return no(V110_FIND_REASONS.match);
  if (entry.route.kind === 'settings' && ctx.gameMode !== 'game' && ctx.gameMode !== 'menu') return no(V110_FIND_REASONS.settingsHost);
  if (ctx.atlas === 'contested' && !v115FitsContested(entry.route)) return no(V110_FIND_REASONS.contested);
  if (ctx.atlas === 'on' && entry.route.kind === 'layer') return no(V110_FIND_REASONS.atlas);
  for (const path of needs.on || []) {
    if (!v110SettingOn(ctx.settings, path)) {
      const key = path.split('.')[0];
      const label = v110SettingLabels(key)[0];
      return no(`Off: switch on ${label} first.`, v110SettingRoute(key), label);
    }
  }
  if (needs.anyOn && needs.anyOn.length && !needs.anyOn.some(path => v110SettingOn(ctx.settings, path))) {
    const key = needs.anyOn[0].split('.')[0];
    const label = v110SettingLabels(key)[0];
    return no(`Off: switch on ${needs.anyOn.map(p => v110SettingLabels(p.split('.')[0])[0]).join(' or ')} first.`, v110SettingRoute(key), label);
  }
  for (const fact of needs.facts || []) if (!(ctx.facts && ctx.facts[fact] === true)) return no(V110_FACT_REASONS[fact]);
  if (needs.humanTurn && !ctx.humanTurn) return no(V110_FIND_REASONS.humanTurn);
  if (needs.firstRunAction && ctx.firstRunVisible && !ctx.firstRunVisible(needs.firstRunAction)) return no(V110_FIND_REASONS.firstRun);
  if (entry.route.kind === 'lab' && ctx.lab) {
    const card = ctx.lab(entry.route.cardId);
    if (card && !card.available) return no(card.reason || V110_FIND_REASONS.none);
  }
  return { available: true, reason: '', fallback: null, fallbackLabel: '' };
}

export interface V110FindResult { entry: V110FindEntry; score: number; availability: V110FindAvailability }
/** Search and availability together: what the dialog lists. */
export function v110FindResults(index: readonly V110FindEntry[], query: string, ctx: V110FindContext, limit: number = V110_FIND_MAX_RESULTS): V110FindResult[] {
  return v110FindSearch(v115IndexFor(v114IndexFor(index, ctx.settings), ctx.settings) /* V11.0 (SECTION 20BR): + the side panel's own result while it is on (off: the very same index) */, query, limit).map(hit => { // V11.0 (SECTION 20BP): with What's in the game on, the page and its 101 cards are results too (off: the very same index)
    const entry = v113LayeredEntry(hit.entry, ctx.settings); // V11.0 (SECTION 20BO): with the layered Settings on, a setting opens its new home
    return { ...hit, entry, availability: v110FindAvailability(entry, ctx) };
  });
}

// ---- Opening a result: the same calls the buttons make -----------------------------------------------------------------------------
export interface V110FindRouter {
  updateUiState: (patch: Record<string, unknown>) => void;
  navigateToSettings: (tab: SettingsHubTabId, sectionId?: string, options?: { fieldKey?: string }) => void;
  setExperienceLayer: (layer: ExperienceLayer) => void;
  calls: Readonly<Record<V110FindCall, () => void>>;
  labEntries: () => readonly LabEntry[];
  ask: (query: string) => void;
  notify: (message: string) => void;
  /** Runs after the next paint (the page needs to draw the window or layer first). */
  afterPaint: (fn: () => void) => void;
  /** Scrolls to the element and returns true when it is on the page. */
  scrollTo: (selector: string) => boolean;
  /** Presses the button and returns true when it is on the page. */
  press: (selector: string) => boolean;
}
/** Closes Find Anything and opens the route through the game's own handler. Returns what it did (for the live region and the tests). */
export function v110RunRoute(route: V110FindRoute, router: V110FindRouter): string {
  switch (route.kind) {
    case 'ui':
      router.updateUiState({ ...route.patch, showFindAnything: false });
      return 'opened';
    case 'settings':
      router.updateUiState({ showFindAnything: false });
      router.navigateToSettings(route.tab, route.section, route.field ? { fieldKey: route.field } : undefined);
      if (route.press) { const selector = route.press; router.afterPaint(() => { if (!router.press(selector)) router.afterPaint(() => { router.press(selector); }); }); }
      return 'settings';
    case 'layer': {
      router.updateUiState({ ...route.patch, showFindAnything: false });
      router.setExperienceLayer(route.layer);
      const { anchor, ask } = route;
      if (anchor || ask) router.afterPaint(() => { if (anchor && router.scrollTo(anchor)) return; if (ask) router.ask(ask); });
      return 'layer';
    }
    case 'call':
      router.updateUiState({ showFindAnything: false });
      router.calls[route.call]();
      return 'called';
    case 'lab': {
      router.updateUiState({ showFindAnything: false });
      const card = router.labEntries().find(entry => entry.id === route.cardId);
      if (!card) { router.notify('That LAB card is not in this version.'); return 'missing'; }
      if (card.available === false) { router.notify(card.unavailableReason || 'Not available yet.'); return 'unavailable'; }
      card.onOpen();
      return 'lab';
    }
    case 'ask':
      router.updateUiState({ showFindAnything: false });
      router.ask(route.query);
      return 'asked';
    default:
      return 'nothing';
  }
}

// ---- The keys --------------------------------------------------------------------------------------------------------------------------
/** Ctrl/⌘+K (no Shift, no Alt): the key that opens Find Anything. */
export function v110IsFindKey(e: { key: string; ctrlKey?: boolean; metaKey?: boolean; shiftKey?: boolean; altKey?: boolean }): boolean {
  return (e.ctrlKey === true || e.metaKey === true) && e.shiftKey !== true && e.altKey !== true && String(e.key || '').toLowerCase() === 'k';
}
/** Q5: the old Ctrl/⌘+K (the Ask drawer) works only while Find Anything is off; with Find Anything on, Ask is one of its results. */
export function v110AskDrawerKeyActive(settings: { readonly askGameAiUiEnabled?: unknown; readonly findAnythingEnabled?: unknown } | null | undefined): boolean {
  return Boolean(settings?.askGameAiUiEnabled ?? false) && !v110FindAnythingOn(settings);
}
/** Moving through the list: ↑ ↓ wrap around, Page Up / Page Down jump five and stop at the ends. Any other key leaves it. */
export function v110FindKeyStep(key: string, active: number, count: number): number {
  if (count <= 0) return 0;
  const at = Math.min(Math.max(0, active), count - 1);
  if (key === 'ArrowDown') return (at + 1) % count;
  if (key === 'ArrowUp') return (at - 1 + count) % count;
  if (key === 'PageDown') return Math.min(count - 1, at + 5);
  if (key === 'PageUp') return Math.max(0, at - 5);
  return at;
}
/** What the live region says about the list. */
export function v110FindStatus(results: readonly V110FindResult[], query: string): string {
  if (!String(query || '').trim()) return `${results.length} suggestions. Type to search.`;
  const found = results.filter(r => r.entry.kind !== 'ask').length;
  return found === 0 ? 'Nothing matches. Ask the game, or try fewer letters.' : `${found} result${found === 1 ? '' : 's'}.`;
}

// ---- The dialog ----------------------------------------------------------------------------------------------------------------------
export const V110_FIND_KIND_LABELS: Readonly<Record<V110FindKind, string>> = { essential: 'Essentials', feature: 'Feature' /* V11.0 (SECTION 20BP) */, action: 'Action', screen: 'Screen', setting: 'Setting', section: 'Settings section', shortcut: 'Shortcut', lab: 'LAB card', ask: 'Ask' }; // V11.0 (SECTION 20BO): + Essentials
export const V110_FIND_LISTBOX_ID = 'v110-find-listbox';
export const v110FindOptionId = (index: number): string => `v110-find-opt-${index}`;
/** The theme classes the dialog uses (resolveThemeStyles provides them). */
export interface V110FindTheme { card: string; border: string; input: string; buttonSecondary: string; shadow: string; text?: string; textMuted?: string; badgeWarning?: string }
export interface V110FindViewProps {
  query: string;
  results: readonly V110FindResult[];
  activeIndex: number;
  status: string;
  theme: V110FindTheme;
  zIndex: number;
  /** v101DialogProps('find_anything', trapFocus): role, aria-modal, labelled-by, focus in on open and back on close. */
  dialogProps: React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>;
  onQuery: (query: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  onPick: (index: number) => void;
  onHover: (index: number) => void;
  onClose: () => void;
}
/**
 * Find Anything's dialog: a combobox over a listbox, drawn from plain elements only (no hooks, no child components), so it can be
 * checked without a renderer. The input owns the keyboard (↑ ↓ Enter Esc); a click picks; a result that cannot open says why.
 */
export function V110FindAnythingView(p: V110FindViewProps): React.ReactElement {
  const active = p.results.length > 0 ? Math.min(Math.max(0, p.activeIndex), p.results.length - 1) : -1;
  return (
    <div className="fixed inset-0 flex items-start justify-center p-4 pt-[8vh] bg-black/60" style={{ zIndex: p.zIndex }} data-testid="v110-find-backdrop"
      onMouseDown={e => { if (e.target === e.currentTarget) p.onClose(); }}>
      <div {...p.dialogProps} onKeyDown={p.onKeyDown} className={`${p.theme.card} ${p.theme.text || ''} ${p.theme.border} border rounded-xl w-full max-w-xl ${p.theme.shadow} flex flex-col max-h-[80dvh] overflow-hidden`} data-testid="v110-find">
        <div className={`flex items-center justify-between gap-3 ${V116_UI.head}`} >{/* V11.0 (SECTION 20BT): the shared look */}
          <h2 id={v101DialogTitleId('find_anything')} className={V116_UI.title}>🔎 Find Anything</h2>
          <button type="button" onClick={p.onClose} aria-label="Close Find Anything" className={`${p.theme.buttonSecondary} ${V116_UI.icon} ${V116_UI.focus}`} data-testid="v110-find-close">✕</button>
        </div>
        <div className={V116_UI.band}>{/* V11.0 (SECTION 20BT): the shared look */}
          <input
            type="text"
            role="combobox"
            aria-expanded={p.results.length > 0}
            aria-controls={V110_FIND_LISTBOX_ID}
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? v110FindOptionId(active) : undefined}
            aria-label="Find an action, screen, setting, shortcut or LAB card"
            placeholder="Type an action, a window, a setting, a key…"
            autoFocus
            autoComplete="off"
            spellCheck={false}
            value={p.query}
            onChange={e => p.onQuery(e.target.value)}
            className={`${p.theme.input} w-full ${V116_UI.field} ${V116_UI.focus}` /* V11.0 (SECTION 20BT): the shared look */}
            data-testid="v110-find-input"
            onFocus={askPrepare}
          />
        </div>
        <div role="status" aria-live="polite" className="sr-only" data-testid="v110-find-status">{p.status}</div>
        <ul role="listbox" id={V110_FIND_LISTBOX_ID} aria-label="Results" className="overflow-y-auto px-2 pb-2 space-y-0.5" data-testid="v110-find-results">
          {p.results.map((r, i) => (
            <li
              key={r.entry.id}
              id={v110FindOptionId(i)}
              role="option"
              aria-selected={i === active}
              aria-disabled={r.availability.available ? undefined : true}
              onMouseDown={e => e.preventDefault()}
              onMouseMove={() => { if (i !== active) p.onHover(i); }}
              onClick={() => p.onPick(i)}
              className={`${V116_UI.option} cursor-pointer ${i === active ? V116_UI.selected : ''} ${r.availability.available ? '' : 'opacity-75'}` /* V11.0 (SECTION 20BT): the shared look */}
              data-testid={`v110-find-result-${r.entry.id}`}
            >
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className={`${V116_UI.kicker} opacity-80 shrink-0` /* V11.0 (SECTION 20BT): the shared look */}>{V110_FIND_KIND_LABELS[r.entry.kind]}</span>
                <span className={V116_UI.name}>{r.entry.title}</span>
              </div>
              <div className={`${V116_UI.meta} ${p.theme.textMuted || 'opacity-80'}` /* V11.0 (SECTION 20BT): the shared look */}>{r.entry.where}{r.entry.settingKey ? <span className={'font-mono' /* V11.0 (SECTION 20BT): the ON state reads 4.5:1 or better */}> · {r.entry.settingKey}</span> : null}</div>
              {r.entry.note && <div className={`${V116_UI.meta} opacity-90` /* V11.0 (SECTION 20BT): the shared look */}>{r.entry.note}</div>}
              {!r.availability.available && r.availability.reason !== r.entry.note && (
                <div className={`${V116_UI.meta} font-semibold` /* V11.0 (SECTION 20BT): the shared look */} data-testid={`v110-find-reason-${r.entry.id}`}>
                  {r.availability.reason}{r.availability.fallback ? ' Enter opens that switch.' : ''}
                </div>
              )}
            </li>
          ))}
          {p.results.length === 0 && <li role="presentation" className={`${V116_UI.option} ${V116_UI.meta} opacity-80` /* V11.0 (SECTION 20BT): the shared look */}>Nothing matches. Try fewer letters.</li>}
        </ul>
        <div className={V116_UI.foot} >{/* V11.0 (SECTION 20BT): the shared look */}↑ ↓ move · Enter opens · Esc closes</div>
      </div>
    </div>
  );
}

/** The header's 🔎 Find button (drawn only while Find Anything is on). */
export function V110FindButton({ onOpen, className }: { onOpen: () => void; className: string }): React.ReactElement {
  return (
    <button type="button" onClick={onOpen} className={`${className} ${V116_UI.focus}` /* V11.0 (SECTION 20BT): the shared look */} aria-label="Find Anything (Ctrl+K)" aria-keyshortcuts="Control+K Meta+K" title="Find Anything (Ctrl/⌘+K)" data-testid="v110-find-button">
      🔎 Find
    </button>
  );
}

/** The body of Settings › Interface & Accessibility › 🔎 Find Anything. Stateless; the caller writes through its tracked setter. */
export function V110FindSettingsBody({ on, onToggle, onClassName, offClassName }: { on: boolean; onToggle: () => void; onClassName: string; offClassName: string }): React.ReactElement {
  return (
    <div className="space-y-3 text-xs" data-testid="v110-find-settings">
      <div id="settings-field-findAnythingEnabled" data-setting-key="findAnythingEnabled" className="flex items-center justify-between gap-3">
        <div>
          <div className="font-semibold text-sm">{V110_FIND_LABEL}</div>
          <div className="opacity-75">{V110_FIND_DESCRIPTION} (On by default)</div>{/* V11.0 (SECTION 20BU): on by default (UX-6) */}
        </div>
        <button type="button" id="v110-setting-findAnythingEnabled" data-testid="v110-setting-findAnythingEnabled" aria-pressed={on} aria-label={`${V110_FIND_LABEL}: ${on ? 'on' : 'off'}`}
          onClick={onToggle} className={`px-4 py-2 rounded font-semibold shrink-0 ${on ? onClassName : offClassName}`}>
          {on ? 'ON' : 'OFF'}
        </button>
      </div>
    </div>
  );
}

// ---- Wiring it into the game ------------------------------------------------------------------------------------------------------------
export interface V110FindAnythingProps {
  settings: GameSettingsState;
  /** The interface flag that keeps the dialog open (uiState.showFindAnything). */
  open: boolean;
  context: V110FindContext;
  router: Omit<V110FindRouter, 'afterPaint' | 'scrollTo' | 'press'>;
  theme: V110FindTheme;
  trapFocus: boolean;
  /** A decision is waiting (a confirmation, Leave match?): Ctrl/⌘+K does not open over it. */
  blocked: boolean;
  /** V12.0: the search of the map, with results and a window of its own. */
  look?: V120FindLook;
}
/** What the map's search finds, what a result does, and how the window is drawn. */
export interface V120FindLook {
  search: (query: string) => readonly FindSpot[];
  open: (spot: FindSpot) => void;
  draw: (view: AtlasFindView, on: AtlasFindCommands) => React.ReactElement;
}
export interface V110FindAnythingHandle { on: boolean; open: (words?: unknown) => void; node: React.ReactElement | null }

export function v110AfterPaint(fn: () => void): void {
  try {
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') window.requestAnimationFrame(() => { setTimeout(fn, 0); });
    else setTimeout(fn, 0);
  } catch { /* a page that cannot schedule just skips the scroll */ }
}
export function v110ScrollTo(selector: string): boolean {
  try {
    const el = typeof document !== 'undefined' ? document.querySelector(selector) : null;
    if (!el) return false;
    el.scrollIntoView({ behavior: v101ScrollBehavior(), block: 'start' });
    return true;
  } catch { return false; }
}
export function v110Press(selector: string): boolean {
  try {
    const el = typeof document !== 'undefined' ? document.querySelector(selector) : null;
    if (!(el instanceof HTMLElement)) return false;
    el.click();
    return true;
  } catch { return false; }
}

/**
 * Find Anything for the AustraliaGame component: the dialog (while `open`), Ctrl/⌘+K, and the router built from the game's own
 * handlers. Off (findAnythingEnabled not true): no key listener, no dialog, nothing rendered.
 */
export function useV110FindAnything(props: V110FindAnythingProps): V110FindAnythingHandle {
  const on = v110FindAnythingOn(props.settings);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const latest = useRef(props);
  latest.current = props;
  const visible = on && props.open;

  const setOpen = useCallback((next: boolean) => {
    if (next) { setQuery(''); setActiveIndex(0); }
    latest.current.router.updateUiState({ showFindAnything: next });
  }, []);
  /** `words` = what to look for already, when somebody typed it elsewhere. */
  const openFinder = useCallback((words?: unknown) => {
    const p = latest.current;
    if (!v110FindAnythingOn(p.settings)) return;
    if (p.blocked) { p.router.notify('Answer the open question first, then press Ctrl/⌘+K again.'); return; }
    setOpen(true);
    if (typeof words === 'string') setQuery(words);
  }, [setOpen]);

  useEffect(() => {
    if (!on) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (!v110IsFindKey(e)) return;
      e.preventDefault();
      if (latest.current.open) setOpen(false); else openFinder();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [on, openFinder, setOpen]);

  const { look } = props;
  const results = useMemo(() => (visible && !look ? v110FindResults(v110FindIndex(), query, props.context) : []), [visible, !look, query, props.context]);

  if (!visible) return { on, open: openFinder, node: null };
  if (look) {
    const spots = look.search(query), active = Math.max(0, Math.min(activeIndex, spots.length - 1)), open = (i: number): void => { const spot = spots[i]; if (spot && !spot.blocked) look.open(spot); };
    const keys = (e: React.KeyboardEvent<HTMLElement>): void => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp'].includes(e.key)) { e.preventDefault(); setActiveIndex(v110FindKeyStep(e.key, active, spots.length)); }
      else if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) open(active); }
    };
    return { on, open: openFinder, node: look.draw({ query, hint: 'A place, a good, a setting, a question', rows: spots, active, status: findStatus(spots, query) }, { ask: q => { setQuery(q); setActiveIndex(0); }, mark: setActiveIndex, open, keys, close: () => setOpen(false) }) };
  }

  const router: V110FindRouter = { ...props.router, afterPaint: v110AfterPaint, scrollTo: v110ScrollTo, press: v110Press };
  const pick = (index: number) => {
    const result = results[index];
    if (!result) return;
    if (result.availability.available) { v110RunRoute(result.entry.route, router); return; }
    if (result.availability.fallback) { v110RunRoute(result.availability.fallback, router); return; }
    props.router.notify(result.availability.reason);
  };
  const dialogProps = v101DialogProps('find_anything', props.trapFocus);
  const trap = dialogProps.onKeyDown;
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); setOpen(false); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'PageDown' || e.key === 'PageUp') {
      e.preventDefault(); e.stopPropagation();
      setActiveIndex(v110FindKeyStep(e.key, activeIndex, results.length));
      return;
    }
    if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); pick(Math.min(activeIndex, results.length - 1)); return; }
    if (trap) trap(e);
  };
  const node = (
    <V110FindAnythingView
      query={query}
      results={results}
      activeIndex={activeIndex}
      status={v110FindStatus(results, query)}
      theme={props.theme}
      zIndex={globalUISurfaceManager.getZIndex('find_anything') + 5}
      dialogProps={{ ...dialogProps, onKeyDown: undefined }}
      onQuery={q => { setQuery(q); setActiveIndex(0); }}
      onKeyDown={onKeyDown}
      onPick={pick}
      onHover={setActiveIndex}
      onClose={() => setOpen(false)}
    />
  );
  return { on, open: openFinder, node };
}

// ---- Q8: the LAB reports a skipped check as skipped ------------------------------------------------------------------------------------
/** True for a row that did not run its check: it says so (skipped: true, a 'skipped' status, or a detail that starts with SKIPPED). */
export function v110RowSkipped(row: { skipped?: unknown; status?: unknown; detail?: unknown } | null | undefined): boolean {
  if (!row) return false;
  return row.skipped === true || row.status === 'skipped' || row.status === 'SKIPPED' || /^\s*SKIPPED\b/.test(String(row.detail ?? ''));
}
/** The row the LAB shows when its async suites were not started (a rival turn was running): skipped, not passed. */
export function v110LabAsyncSkipRow(): V9SelfTestResult {
  return { id: 'gi-async:skipped', name: 'Game Intelligence async suites', passed: false, skipped: true, detail: 'SKIPPED: a turn is running; they would rewind the live match\'s random draws. Press Run again between turns.' };
}
/** The LAB marks the source-scan checks that recorded a skip (v101SkipSourceScan: the component text is unreadable in this build) as skipped too. */
export function v110MarkSourceScanSkips(rows: readonly V9SelfTestResult[], skips: readonly string[]): V9SelfTestResult[] {
  if (skips.length === 0) return [...rows];
  return rows.map(row => (skips.some(id => row.id === id || row.id.startsWith(`${id}_`)) ? { ...row, passed: false, skipped: true, detail: row.detail || 'SKIPPED: the component text is not readable in this build, so the source scan did not run.' } : row));
}
/** The LAB's totals: a skipped row is counted as skipped, never as a pass. */
export function v110LabTotals(rows: readonly V9SelfTestResult[]): { total: number; passed: number; skipped: number; failed: number } {
  let passed = 0; let skipped = 0; let failed = 0;
  rows.forEach(row => { if (row.skipped === true) skipped += 1; else if (row.passed) passed += 1; else failed += 1; });
  return { total: rows.length, passed, skipped, failed };
}

// ---- Suite v110fa ------------------------------------------------------------------------------------------------------------------------


