// <imports> written by `npm run imports`: do not edit this block
import { applyPersistencePolicyToSettings, loadPersistencePolicy } from '../rival/memory';
import { DEFAULT_ACTION_POINT_COSTS, DEFAULT_AI_EVALUATION_FACTORS_V63, DEFAULT_WIN_CONDITION_TIEBREAKERS, GRAND_TOUR_FINAL_REGION, OVERRIDE_BASE_COST, REGIONS } from './regions-challenges-goods';
import { type CoPilotExplainMode, type NegotiationCenterState, type NegotiationStats, type RegionControlStats } from './types';
import {
  type AccessibilitySettings, type AiEvaluationFactorSetting, type ContextualAutoHideSettings, type DiagnosticsSettings,
  type FloatingUIConflictControlSettings, type FloatingWidgetDockSettings, type GrandTourActorProgress, type GrandTourState, type LayoutPresetSettings,
  type ModalSizeSettings, type NotificationLaneSettings, type NotificationSettings, type SafeAreaPreviewSettings, type UiRescueSettings,
  type UnifiedInterfaceLauncherSettings,
} from '../core/helpers';
import { type GameSettingsState, type GuardianAiSettings } from '../saves/save-load-replay';
import { createDefaultManualPriorityWeights } from '../rules/actions-and-reducer';
import { type CommandCenterSettings, type CoPilotSettings, normalizeAutoModeIntensity, type StrategyPlannerSettings } from '../rival/decision-systems';
import { type DeferredTransactionItem } from '../screens/automation-and-advanced';
import { type SettingsHubFieldMeta } from '../assistants/guardian';
import { normalizePermissionMode } from '../assistants/command-center';
import { type SmartSettingsProfile } from '../assistants/strategy-planner';
import { sanitizePriorityMatrix } from '../screens/shared-parts';
import {
  type ActorAutoModePolicy, type AutoModeCategory, type AutoModeGlobalSettings, type AutoModeIntensity, type AutoModePermission,
  createDefaultAutoModeCategoryToggles, createDefaultAutoModeNumericalLimits, sanitizeActorAutoModePolicy, type TeamAutoModePolicy,
} from '../assistants/team-oversight';
import { type ExperienceMode } from '../advice/experience-modes';
import { type ReducedMotionPreference, type VisualMode } from '../screens/map-motion-sound';
import { type RivalTurnPace } from './foundations-v99';
import { type GuardCare } from '../play/atlas-guard';
// </imports>
// ============================================================================
// SECTION 4: DEFAULT SETTINGS AND CONFIGURATION
// ============================================================================
export const DEFAULT_FLOATING_UI_PRIORITY_MATRIX: Record<string, number> = {
  "1": 1, "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9, "10": 10, "11": 11
};

export const SETTINGS_HUB_FIELD_META: Record<string, SettingsHubFieldMeta> = {
  allowSettingsCategoryCollapse: {
    key: 'allowSettingsCategoryCollapse', tab: 'interfaceAcc', label: 'Allow Settings Category Collapse',
    description: 'Allow collapsing sections/categories in the Settings Hub.',
    tags: ['UX', 'Interface'], chips: ['On by default']
  },
  startSettingsCategoryCollapsed: {
    key: 'startSettingsCategoryCollapsed', tab: 'interfaceAcc', label: 'Start Settings Category Collapsed',
    description: 'Start with settings sections collapsed by default.',
    tags: ['UX', 'Interface'], chips: ['Off by default']
  },
  settingsCategoryNavigationMode: {
    key: 'settingsCategoryNavigationMode', tab: 'interfaceAcc', label: 'Settings Category Navigation Mode',
    description: 'Navigation mode style for settings categories (full, compact, dropdown, etc.).',
    tags: ['UX', 'Interface'], chips: ['Full']
  },
  rememberCategoryNavigationState: {
    key: 'rememberCategoryNavigationState', tab: 'interfaceAcc', label: 'Remember Category Navigation State',
    description: 'Remember category collapsed/expanded states across sessions.',
    tags: ['UX', 'Interface'], chips: ['Off by default']
  },
  rememberCategoryNavigationMode: {
    key: 'rememberCategoryNavigationMode', tab: 'interfaceAcc', label: 'Remember Category Navigation Mode',
    description: 'Remember chosen navigation mode style across sessions.',
    tags: ['UX', 'Interface'], chips: ['Off by default']
  },
  autoCollapseCategoriesOnNarrow: {
    key: 'autoCollapseCategoriesOnNarrow', tab: 'interfaceAcc', label: 'Auto Collapse Categories On Narrow Screen',
    description: 'Automatically collapse settings categories on narrow/mobile viewports.',
    tags: ['UX', 'Interface'], chips: ['Off by default']
  },
  conflictControlEnabled: {
    key: 'conflictControlEnabled', tab: 'interfaceAcc', label: 'Floating UI Conflict Control',
    description: 'Master toggle to prevent overlapping floating controls and windows.',
    tags: ['UX', 'Floating UI'], chips: ['On by default']
  },
  conflictAllowRelocation: {
    key: 'conflictAllowRelocation', tab: 'interfaceAcc', label: 'Allow Widget Relocation',
    description: 'Relocate lower priority floating controls when screen space collides with higher priority UI.',
    tags: ['UX', 'Floating UI'], chips: ['On by default']
  },
  conflictReturnToPreferred: {
    key: 'conflictReturnToPreferred', tab: 'interfaceAcc', label: 'Return to Preferred Coords',
    description: 'Automatically restore floating controls to their preferred coordinates once higher priority windows close.',
    tags: ['UX', 'Floating UI'], chips: ['On by default']
  },
  conflictShowExplanations: {
    key: 'conflictShowExplanations', tab: 'interfaceAcc', label: 'Show Conflict Explanations',
    description: 'Display explanation badges on displaced floating widgets.',
    tags: ['UX', 'Floating UI'], chips: ['Off by default']
  },
  floatingUiPriorityMatrix: {
    key: 'floatingUiPriorityMatrix', tab: 'interfaceAcc', label: '11-Tier Priority Matrix',
    description: 'Priority ordering for UI surfaces and floating widgets.',
    tags: ['UX', 'Floating UI'], chips: ['Matrix']
  },
  autoModeEnabled: { key: 'autoModeEnabled', tab: 'automation', label: 'Auto Mode Enabled', description: 'Master toggle for auto mode system.', tags: ['AI', 'Automation'] },
  permissionMode: { key: 'permissionMode', tab: 'automation', label: 'Permission Mode', description: 'Global default permission mode.', tags: ['AI', 'Automation'] },
  allowStrategyChanges: { key: 'allowStrategyChanges', tab: 'automation', label: 'Allow Strategy Changes', description: 'Permit strategic adjustments.', tags: ['AI', 'Automation'] },
  allowEconomyChanges: { key: 'allowEconomyChanges', tab: 'automation', label: 'Allow Economy Changes', description: 'Permit economic adjustments.', tags: ['AI', 'Automation'] },
  allowActionManagementChanges: { key: 'allowActionManagementChanges', tab: 'automation', label: 'Allow Action Management Changes', description: 'Permit action adjustments.', tags: ['AI', 'Automation'] },
  allowNumericalModifiers: { key: 'allowNumericalModifiers', tab: 'automation', label: 'Allow Numerical Modifiers', description: 'Permit numerical modifier packages.', tags: ['AI', 'Automation'] },
  preserveReplayDeterminism: { key: 'preserveReplayDeterminism', tab: 'automation', label: 'Preserve Replay Determinism', description: 'Enforce deterministic PRNG sequences.', tags: ['AI', 'Automation'] },
  autoModeSettings: {
    key: 'autoModeSettings',
    tab: 'automation',
    label: 'Auto Mode (Adaptive Match Manager)',
    description: 'Master configuration for dynamic game catch-up, AI performance monitoring, auto-adjustments, and policy matrices.',
    tags: ['AI', 'Automation']
  },
  aiRegionalContractPriority: {
    key: 'aiRegionalContractPriority',
    tab: 'competition',
    label: 'AI Regional Contract Priority',
    description: 'Weight multiplier for AI evaluation of regional contract acceptance and cancellation.',
    tags: ['AI', 'Contracts']
  },
  aiInfrastructurePriority: {
    key: 'aiInfrastructurePriority',
    tab: 'gameplay',
    label: 'AI Infrastructure Investment Priority',
    description: 'Weight multiplier for AI capital contribution toward state infrastructure projects.',
    tags: ['AI', 'Infrastructure']
  },
  aiRelicEquipPriority: {
    key: 'aiRelicEquipPriority',
    tab: 'competition',
    label: 'AI Relic Equip Priority',
    description: 'Weight multiplier for AI equipping and swapping relics from inventory.',
    tags: ['AI', 'Expeditions']
  },
  aiCrisisMitigationPriority: {
    key: 'aiCrisisMitigationPriority',
    tab: 'gameplay',
    label: 'AI Crisis Mitigation Priority',
    description: 'Weight multiplier for AI choices in dynamic national crisis resolution.',
    tags: ['AI', 'Gameplay']
  },

  regionalContractsEnabled: {
    key: 'regionalContractsEnabled', tab: 'competition', label: 'Regional Contracts System',
    description: 'Enables regional contracts and supply network orders.',
    tags: ['Economy', 'Contracts'], chips: ['Contracts']
  },
  stateInfrastructureEnabled: {
    key: 'stateInfrastructureEnabled', tab: 'competition', label: 'State Infrastructure Projects',
    description: 'Enables funding state infrastructure projects and development tiers.',
    tags: ['Economy', 'Infrastructure'], chips: ['Infrastructure']
  },
  expeditionsRelicsEnabled: {
    key: 'expeditionsRelicsEnabled', tab: 'competition', label: 'Expeditions & Relics',
    description: 'Enables offshore expeditions and equipable ancient relics.',
    tags: ['Travel', 'Expeditions'], chips: ['Expeditions']
  },
  expeditionModeEnabled: {
    key: 'expeditionModeEnabled', tab: 'competition', label: 'Expedition Mode',
    description: 'Enables standalone and mid-match expedition campaign modes.',
    tags: ['Travel', 'Expeditions'], chips: ['Expeditions']
  },
  dynamicCrisesEnabled: {
    key: 'dynamicCrisesEnabled', tab: 'gameplay', label: 'Dynamic Crises',
    description: 'Enables multi-turn escalating crisis events and stability management.',
    tags: ['Scenario', 'Gameplay'], chips: ['Crisis']
  },
  campaignModeEnabled: {
    key: 'campaignModeEnabled', tab: 'gameplay', label: 'Campaign Mode',
    description: 'Shows the first chapter of a story campaign and tracks its objectives; the later chapters do not open in this version.',
    tags: ['Scenario', 'Campaign'], chips: ['Campaign']
  },
  whatIfTimelinesEnabled: {
    key: 'whatIfTimelinesEnabled', tab: 'replayDiag', label: 'What-If Timelines',
    description: 'Enables alternate timeline branching and replay analysis.',
    tags: ['Replay', 'Advanced'], chips: ['Timelines']
  },
  aiStrategyLabExtremeModeEnabled: {
    key: 'aiStrategyLabExtremeModeEnabled', tab: 'aiTeams', label: 'Extreme Mode',
    description: 'Allows AI Strategy Lab sliders to move far outside normal balance ranges.',
    warning: 'Extreme values can make AI opponents unbeatable or trivially easy — test before using in a real match.',
    tags: ['AI', 'Advanced', 'Experimental'], advancedOnly: true, chips: ['Extreme', 'Experimental']
  },
  aiStrategyLabSafeRangesEnabled: {
    key: 'aiStrategyLabSafeRangesEnabled', tab: 'aiTeams', label: 'Safe Ranges',
    description: 'Keeps AI tuning inside balanced limits tested for fair gameplay.',
    tags: ['AI'], chips: ['Safe']
  },
  teamBrainV63Enabled: {
    key: 'teamBrainV63Enabled', tab: 'aiTeams', label: 'Team Brain',
    description: 'Improves Team Mode coordination, support behavior, comeback logic, and opponent pressure.',
    warning: 'Has no effect outside Team Mode.',
    tags: ['Team Mode', 'AI'], chips: ['Team Mode only', 'AI only']
  },
  teamCompetitiveAiEnabled: {
    key: 'teamCompetitiveAiEnabled', tab: 'aiTeams', label: 'Competitive AI',
    description: 'Master switch for Team Mode Competitive AI systems (controls AI Action Overrides, Shared Action Bank, Action Lending, Team Plans, Reservations, Threat Targeting, Endgame Acceleration, Emergency Actions, Team Initiative, and Combo Bonuses).',
    warning: 'Has no effect outside Team Mode.',
    tags: ['Team Mode', 'AI'], chips: ['Team Mode only', 'AI only']
  },
  teamAiActionOverridesEnabled: {
    key: 'teamAiActionOverridesEnabled', tab: 'aiTeams', label: 'AI Action Overrides',
    description: 'Lets Competitive AI actors buy extra actions the same way human players and Classic AI already can, under new eligibility safeguards.',
    warning: 'Has no effect unless Competitive AI is also enabled.',
    tags: ['Team Mode', 'AI'], chips: ['Team Mode only', 'AI only']
  },
  teamAiActionLendingEnabled: {
    key: 'teamAiActionLendingEnabled', tab: 'aiTeams', label: 'Action Lending',
    description: 'Lets a Competitive AI actor hand one of their own unused actions to a teammate who has a clearly better use for it.',
    warning: 'Has no effect unless Competitive AI is also enabled.',
    tags: ['Team Mode', 'AI'], chips: ['Team Mode only', 'AI only']
  },
  decisionTransparencyEnabled: {
    key: 'decisionTransparencyEnabled', tab: 'replayDiag', label: 'Decision Transparency',
    description: 'Shows why AI made decisions, including scoring and setting contributions.',
    tags: ['UX', 'Advanced'], advancedOnly: false, chips: ['UX only', 'Advanced']
  },
  gameActivityLedgerEnabled: {
    key: 'gameActivityLedgerEnabled', tab: 'replayDiag', label: 'Game Activity Ledger',
    description: 'An optional, append-only history of match activity — decisions, actions, approvals, Treasury requests, setting changes, and Auditor incidents — genuinely separate from Decision Transparency and the AI Operations Auditor. Records match activity including decisions, actions, approvals, Treasury requests, and Auditor incidents.',
    tags: ['Advanced'], advancedOnly: false, chips: ['Off by default', 'Advanced']
  },
  aiPipelineInspectorEnabled: {
    key: 'aiPipelineInspectorEnabled', tab: 'replayDiag', label: 'AI Action Pipeline Inspector',
    description: 'A purely observational trace of one AI decision through the 11-stage pipeline (Algorithm, Strategy, Sequence, Requirements, Cash Vault, Economy Governor, Treasury, Overseer, Approval, Execution, Auditor). Never alters a decision — records the stage schema and a post-execution money/inventory/region/win-metric before-after snapshot and provides stage-by-stage decision inspection.',
    tags: ['Advanced', 'AI'], advancedOnly: false, chips: ['Off by default', 'Advanced']
  },
  diag2OverlayEnabled: {
    key: 'diag2OverlayEnabled', tab: 'replayDiag', label: 'DIAG-2 Overlay',
    description: 'Shows the on-screen DIAG-2 telemetry panel and writes Co-Pilot/turn events to the browser console. Off by default — enable only when debugging.',
    tags: ['Advanced', 'UX'], advancedOnly: false, chips: ['Off by default', 'Advanced']
  },
  coPilotStartPhaseOverlayEnabled: {
    key: 'coPilotStartPhaseOverlayEnabled', tab: 'replayDiag', label: 'Co-Pilot Start Box',
    description: 'Shows the top-left [Co-Pilot Start] phase box used to debug takeover hangs. Off by default — enable only when debugging.',
    tags: ['Advanced', 'UX', 'Co-Pilot'], advancedOnly: false, chips: ['Off by default', 'Advanced']
  },
  postMatchDebriefEnabled: {
    key: 'postMatchDebriefEnabled', tab: 'replayDiag', label: 'Post-Match Debrief Analytics',
    description: 'Generates a comprehensive 5-card post-match debrief report upon match conclusion detailing swing points, blunders, opponent reads, governance compliance, and regional standing.',
    tags: ['Advanced', 'UX'], advancedOnly: false, chips: ['On by default', 'Advanced']
  },
  scenarioModeEnabled: {
    key: 'scenarioModeEnabled', tab: 'gameplay', label: 'Scenario Mode',
    description: 'Enables custom scenario preset challenges with locked seeds, fixed starting cash, and objective tracking.',
    tags: ['Scenario', 'Gameplay'], advancedOnly: false, chips: ['Off by default']
  },
  selectedScenarioId: {
    key: 'selectedScenarioId', tab: 'gameplay', label: 'Selected Scenario ID',
    description: 'Identifier of the currently selected active scenario preset.',
    tags: ['Scenario', 'Gameplay'], advancedOnly: false, chips: ['Scenario']
  },
  humanAutomationEnabled: {
    key: 'humanAutomationEnabled', tab: 'automation', label: 'Human Player Automation',
    description: 'Lets the human player author rules that automatically perform an action on their own turn when a chosen trigger and condition are met — deliberately separate from AI Teammate Action Sequences. Allows configuration of automated actions.',
    tags: ['Advanced'], advancedOnly: false, chips: ['Off by default', 'Advanced']
  },
  humanAutomationTransparencyEnabled: {
    key: 'humanAutomationTransparencyEnabled', tab: 'automation', label: 'Human Automation Transparency',
    description: 'Notification whenever a human automation runs.',
    tags: ['Advanced', 'UX'], advancedOnly: false, chips: ['Advanced']
  },
  automationSequenceLaunchEnabled: {
    key: 'automationSequenceLaunchEnabled', tab: 'automation', label: 'Automation Sequence Launch',
    description: 'Enables launching teammate action sequences from human automation rules.',
    tags: ['Advanced', 'Automation'], advancedOnly: false, chips: ['Off by default', 'Advanced']
  },
  automationSlotProgressionEnabled: {
    key: 'automationSlotProgressionEnabled', tab: 'automation', label: 'Automation Slot Progression',
    description: 'Scales maximum automation rule slots based on player level (4 to 20).',
    tags: ['Advanced', 'Automation'], advancedOnly: false, chips: ['Off by default', 'Advanced']
  },
  automationRunHistoryEnabled: {
    key: 'automationRunHistoryEnabled', tab: 'automation', label: 'Automation Run History',
    description: 'Logs detailed execution history for each automation rule.',
    tags: ['Advanced', 'Automation'], advancedOnly: false, chips: ['Off by default', 'Advanced']
  },
  automationExtendedTriggersEnabled: {
    key: 'automationExtendedTriggersEnabled', tab: 'automation', label: 'Automation Extended Triggers',
    description: 'Unlocks day, turn, challenge, and level-based automation trigger conditions.',
    tags: ['Advanced', 'Automation'], advancedOnly: false, chips: ['Off by default', 'Advanced']
  },
  automationExtendedActionsEnabled: {
    key: 'automationExtendedActionsEnabled', tab: 'automation', label: 'Automation Extended Actions',
    description: 'Unlocks end turn, wait, cashout region, and loan automation actions.',
    tags: ['Advanced', 'Automation'], advancedOnly: false, chips: ['Off by default', 'Advanced']
  },
  automationConflictWarningsEnabled: {
    key: 'automationConflictWarningsEnabled', tab: 'automation', label: 'Automation Conflict Warnings',
    description: 'Detects and highlights priority collisions and trigger/action overlaps between rules.',
    tags: ['Advanced', 'Automation'], advancedOnly: false, chips: ['Off by default', 'Advanced']
  },
  automationDailyDigestEnabled: {
    key: 'automationDailyDigestEnabled', tab: 'automation', label: 'Automation Daily Digest',
    description: 'Issues a summary notification of automation activity at the end of each day.',
    tags: ['Advanced', 'Automation'], advancedOnly: false, chips: ['Off by default', 'Advanced']
  },
  regionalStandingEnabled: {
    key: 'regionalStandingEnabled', tab: 'competition', label: 'Regional Standing System',
    description: 'Enables actor standing per region, status tiers (Hostile, Neutral, Friendly, Honored), asymmetric decay, and active benefit/penalty multipliers.',
    tags: ['Team Mode', 'Economy'], chips: ['Off by default', 'Region']
  },
  regionalStandingDecayRate: {
    key: 'regionalStandingDecayRate', tab: 'competition', label: 'Standing Decay Rate',
    description: 'Turn/day decay multiplier for standing values toward neutral baseline (0).',
    tags: ['Team Mode', 'Economy']
  },
  aiStandingWeight: {
    key: 'aiStandingWeight', tab: 'competition', label: 'AI Standing Weight',
    description: 'Decision scoring weight multiplier for AI regional standing evaluations.',
    tags: ['AI', 'Team Mode']
  },
  aiStandingPriority: {
    key: 'aiStandingPriority', tab: 'competition', label: 'AI Standing Action Priority',
    description: 'AI standing action priority weight multiplier.',
    tags: ['AI', 'Team Mode']
  },
  externalTerritoriesEnabled: {
    key: 'externalTerritoriesEnabled',
    tab: 'competition',
    label: 'External Territories System',
    description: 'Master toggle for 8 offshore places across 3 operational tiers (Lord Howe Island, Norfolk Island, Christmas Island, Cocos Islands, Coral Sea Islands, Ashmore & Cartier Islands, Australian Antarctic Territory, Heard & McDonald Islands).',
    tags: ['Team Mode', 'Travel', 'Economy'],
    chips: ['Off by default', 'Travel']
  },
  territoryEquipmentGateEnabled: {
    key: 'territoryEquipmentGateEnabled',
    tab: 'competition',
    label: 'Territory Equipment Gate',
    description: 'Requires specialized equipment (expedition permits, vessel passes, survival kits) to reach high-tier external territories.',
    warning: 'Requires External Territories System to be enabled.',
    tags: ['Team Mode', 'Travel'],
    chips: ['Equipment', 'External Territories']
  },
  territoryTravelMode: {
    key: 'territoryTravelMode',
    tab: 'competition',
    label: 'Territory Travel Mode',
    description: 'Select between standard multi-turn transit or committed stay requirements (fixed stay duration in external territories before returning).',
    warning: 'Requires External Territories System to be enabled.',
    tags: ['Team Mode', 'Travel'],
    chips: ['Travel', 'External Territories']
  },
  multiTurnJourneyEnabled: {
    key: 'multiTurnJourneyEnabled',
    tab: 'competition',
    label: 'Multi-Turn Journeys',
    description: 'Imposes 1-to-3 turn travel transit delays for distant offshore, remote island, and polar territories.',
    warning: 'Requires External Territories System to be enabled.',
    tags: ['Team Mode', 'Travel'],
    chips: ['Multi-Turn']
  },
  automationImportExportEnabled: {
    key: 'automationImportExportEnabled', tab: 'automation', label: 'Automation Import/Export',
    description: 'Enables importing and exporting human automation rules as validated JSON files.',
    tags: ['Advanced', 'Automation'], advancedOnly: false, chips: ['Off by default', 'Advanced']
  },
  advancedLoansEnabled: {
    key: 'advancedLoansEnabled', tab: 'economy', label: 'Advanced Loans',
    description: 'Four-tiered loan system with credit scores, refinancing, and loan events.',
    tags: ['Economy', 'Loans']
  },
  adaptiveAiEnabled: {
    key: 'adaptiveAiEnabled', tab: 'aiTeams', label: 'Adaptive AI ("Comeback Mode")',
    description: 'In Team Mode, an AI team that falls behind takes bigger risks. The one-on-one rival announces the change and plays the same moves.',
    tags: ['AI', 'Advanced']
  },
  aiWinConditionAdaptationV2Enabled: {
    key: 'aiWinConditionAdaptationV2Enabled', tab: 'aiTeams', label: 'AI Win-Condition Adaptation V2',
    description: 'Enables semantic win metric profile scoring and dynamic risk posture modulations for AI decision making.',
    tags: ['AI', 'Advanced']
  },
  totalDays: { key: 'totalDays', tab: 'quickSetup', label: 'Game Length', description: 'The match calendar. A Game Length of N gives N-1 played days: the match ends when day N would begin (30 = 29 days played; the header shows FINAL DAY on the last one).' /* V10.1 (SECTION 20BD): says what happens */, tags: ['Economy'] },
  winCondition: { key: 'winCondition', tab: 'quickSetup', label: 'Win Condition', description: 'The metric used to decide the winner.', tags: ['Economy'] },
  actionLimitsEnabled: { key: 'actionLimitsEnabled', tab: 'quickSetup', label: 'Action Limits', description: 'Restrict how many actions each side can take per turn.', tags: ['Advanced'] },
  uxAssistPackEnabled: { key: 'uxAssistPackEnabled', tab: 'quickSetup', label: 'UX Assist Pack', description: 'Master switch for optional usability helpers.', tags: ['UX'] },
  teamModeAiSystemProfile: { key: 'teamModeAiSystemProfile', tab: 'quickSetup', label: 'Team Mode AI Profile', description: 'Overall AI behavior profile used in Team Mode.', tags: ['Team Mode', 'AI'] },
  teamBrainModeV63: { key: 'teamBrainModeV63', tab: 'quickSetup', label: 'Team Brain Mode', description: 'Preset that tunes Team Brain coordination style.', tags: ['Team Mode', 'AI'] },
  enableAiCalibrationLearning: { key: 'enableAiCalibrationLearning', tab: 'aiTeams', label: 'AI Calibration Learning', description: 'Allows AI decision weight multipliers to adjust dynamically based on outcome feedback.', tags: ['AI', 'Advanced'] },
  aiCalibrationLearningRate: { key: 'aiCalibrationLearningRate', tab: 'aiTeams', label: 'Learning Rate', description: 'Step size multiplier for online AI weight adjustments.', tags: ['AI', 'Advanced'] },
  enableCounterfactualEvaluation: { key: 'enableCounterfactualEvaluation', tab: 'aiTeams', label: 'Counterfactual Evaluation', description: 'Evaluates simulated alternative opponent actions during decision planning.', tags: ['AI', 'Advanced'] },
  enablePersistentOpponentModels: { key: 'enablePersistentOpponentModels', tab: 'aiTeams', label: 'Persistent Opponent Models', description: 'Track opponent tendencies across turns to anticipate strategies.', tags: ['AI', 'Advanced'] },
  aiMemoryEnabled: { key: 'aiMemoryEnabled', tab: 'aiTeams', label: 'AI Memory', description: 'AI opponents and teammates remember committed match events and use them as a bounded decision modifier.', tags: ['AI', 'Advanced'], chips: ['On by default'] },
  aiMemoryInfluenceStrength: { key: 'aiMemoryInfluenceStrength', tab: 'aiTeams', label: 'Memory Influence Strength', description: 'How strongly remembered events can adjust AI scores. Memory never overrides legal actions, survival, or current team orders.', tags: ['AI', 'Advanced'] },
  aiMemoryInspectionEnabled: { key: 'aiMemoryInspectionEnabled', tab: 'aiTeams', label: 'Show AI Memory Inspection', description: 'Show recent memories, relationship scores, and learned tendencies for a selected AI.', tags: ['AI', 'Advanced'], chips: ['On by default'] },
  aiMemoryFullInspectionEnabled: { key: 'aiMemoryFullInspectionEnabled', tab: 'aiTeams', label: 'Full Memory Inspection (Debug)', description: 'Debug override that shows private rival memory. Off by default; teammate-safe summaries are used otherwise.', tags: ['AI', 'Advanced', 'Debug'], chips: ['Off by default'] },
  aiStrategicLearningEnabled: { key: 'aiStrategicLearningEnabled', tab: 'aiTeams', label: 'Strategic Learning', description: 'AI learns observable player tendencies and uses confidence-weighted predictions as a bounded scoring modifier.', tags: ['AI', 'Advanced'], chips: ['On by default'] },
  aiStrategicLearningStrength: { key: 'aiStrategicLearningStrength', tab: 'aiTeams', label: 'Strategic Learning Strength', description: 'How strongly learned opponent models can adjust AI scores. Learning never overrides legality, survival, or current team orders.', tags: ['AI', 'Advanced'] },
  aiPersistentMemoryEnabled: { key: 'aiPersistentMemoryEnabled', tab: 'aiTeams', label: 'Persistent AI Memory', description: 'Optional local profiles that seed a new match with capped priors from completed games. Off until you confirm and the browser storage check succeeds. Never overrides legality, survival, or current team orders. Does not enable autosave.', tags: ['AI', 'Advanced'], chips: ['Off by default'] },
  aiPersistentLearningEnabled: { key: 'aiPersistentLearningEnabled', tab: 'aiTeams', label: 'Write Persistent Profiles', description: 'When on, completed matches (or player-approved abandoned matches) update local persistent profiles. Existing profiles still apply if Persistent AI Memory is on.', tags: ['AI', 'Advanced'], chips: ['On by default'] },
  aiPersistentIdentityMode: { key: 'aiPersistentIdentityMode', tab: 'aiTeams', label: 'Persistent Identity', description: 'Fresh starts a new anonymous identity each match. Recurring uses character name and personality so the same rival can remember you.', tags: ['AI', 'Advanced'] },
  aiPersistentAskOnAbandon: { key: 'aiPersistentAskOnAbandon', tab: 'aiTeams', label: 'Ask Before Saving Abandoned Matches', description: 'If you start a new match while one is still in progress, ask whether to save that match to persistent AI memory. No silent writes.', tags: ['AI', 'Advanced'], chips: ['On by default'] },
  aiPersistentAivsAiEnabled: { key: 'aiPersistentAivsAiEnabled', tab: 'aiTeams', label: 'Persist AI-vs-AI Matches', description: 'Allow AI-vs-AI simulation matches to read and write persistent profiles. Off by default.', tags: ['AI', 'Advanced'], chips: ['Off by default'] },
  aiCommunicationEnabled: { key: 'aiCommunicationEnabled', tab: 'aiTeams', label: 'AI Communication', description: 'Deterministic, evidence-backed answers and team-plan collaboration through Ask-the-Game. No LLM. On by default.', tags: ['AI', 'Advanced'], chips: ['On by default'] },
  aiCommunicationProactiveEnabled: { key: 'aiCommunicationProactiveEnabled', tab: 'aiTeams', label: 'Proactive Intelligence', description: 'Allow grounded warnings, checked after each action you commit, when a rival nears victory or a region is contested.' /* V10.1 (SECTION 20BH): it runs after every committed action, not at day boundaries; the plan-blocked warning does not exist */, tags: ['AI', 'Advanced'], chips: ['On by default'] },
  aiCommunicationProactiveFrequency: { key: 'aiCommunicationProactiveFrequency', tab: 'aiTeams', label: 'Proactive Frequency', description: 'How often a speaker may emit a consolidated warning. Default is at most one warning per speaker every two turns.', tags: ['AI', 'Advanced'] },
  aiCommunicationAutonomyLevel: { key: 'aiCommunicationAutonomyLevel', tab: 'aiTeams', label: 'Communication Autonomy', description: 'Advisory recommends only. Assisted requires approval. Delegated still requires an executing Co-Pilot mode and never widens spending, hostile, loan, treasury, or end-turn permissions.', tags: ['AI', 'Advanced', 'Co-Pilot'] },
  planSwitchingCost: { key: 'planSwitchingCost', tab: 'aiTeams', label: 'Plan Switching Cost', description: 'Utility penalty for changing active multi-turn plans prematurely.', tags: ['AI', 'Advanced'] },
  teamGovernanceMode: { key: 'teamGovernanceMode', tab: 'oversight', label: 'Team Governance Mode', description: 'Governance structure for team decisions (Leader Decides, Democratic, Majority, Autonomous).', tags: ['Team Mode', 'AI'] },
  directiveBudgetEnabled: {
    key: 'directiveBudgetEnabled', tab: 'aiTeams', label: 'Directive Budget Enabled',
    description: 'Enforces a per-turn budget limit on teammate directives issued by the player.',
    tags: ['AI', 'Team Mode']
  },
  directivesPerTurn: {
    key: 'directivesPerTurn', tab: 'aiTeams', label: 'Directives Per Turn',
    description: 'Maximum number of standard teammate directives allowed per turn when directive budget is enabled.',
    tags: ['AI', 'Team Mode']
  },
  directiveEscalationCost: {
    key: 'directiveEscalationCost', tab: 'aiTeams', label: 'Directive Escalation Cost',
    description: 'Additional directive budget slots consumed when escalating a directive to Priority tier.',
    tags: ['AI', 'Team Mode']
  },
  showGuardianInQuickActions: {
    key: 'showGuardianInQuickActions', tab: 'aiTeams', label: 'Show Guardian AI Safety in Quick Actions',
    description: 'Display Guardian AI Safety shortcut inside Quick Actions toolbar.',
    tags: ['AI', 'Co-Pilot', 'UX']
  }
};


export const createDefaultGuardianAiSettings = (): GuardianAiSettings => ({
  enabled: false,
  protectionLevel: 'major_mistakes',
  responseMode: 'adaptive',
  evaluators: {
    bankruptcy: true,
    liquidity: true,
    debt: true,
    cashReserve: true,
    actionTokens: true,
    turnEnd: true,
    contract: true,
    infrastructure: true,
    expedition: true,
    travel: true,
    inventory: true,
    resources: true,
    equipment: true,
    teamEconomy: true,
    teamGovernance: true,
    regionalStanding: true,
    objective: true,
    victoryPath: true,
    irreversibleAction: true,
    opportunityCost: true,
    sequenceIntegrity: true,
    ruleConflict: true,
  },
  thresholds: {
    bankruptcyMarginCash: 1000,
    liquidityTurnsReserve: 2,
    debtToEquityRatioLimit: 2.5,
    lowActionTokenThreshold: 1,
    highValueContractRatio: 0.5,
    minimumEvaluationConfidence: 0.6,
  },
  ignoredCategories: [],
  sessionOverrides: {
    allowIgnoreOnce: true,
    allowIgnoreTurn: true,
    allowTrustActionType: true,
    maxActiveOverridesPerMatch: 10,
  },
  deduplication: {
    cooldownTurns: 1,
    cooldownSeconds: 30,
  },
  recordReplayEvents: true,
  logToActivityLedger: true,
  strictDeterminism: true,
});

export const createDefaultCommandCenterSettings = (): CommandCenterSettings => ({
  enabled: true,
  hideWidgetOnStartScreen: true,
  showInPlayerStatusHeader: false,
  showCompactFloatingWidget: false,
  allowDragging: false,
  rememberPosition: false,
  allowMinimization: true,
  rememberMinimizedState: false,
  hideFloatingWidgetWhileModalIsOpen: true,
  defaultTab: 'overview',
  defaultModalSize: 'standard',
  dockMode: 'free',
  defaultViewMode: 'simple',
  autoRefreshIntervalMs: 5000,
  alertThresholds: {
    minLiquidityReserve: 1000,
    maxDebtRatio: 2.5,
    highRiskThreshold: 0.7,
  },
  showOnTurnStart: true,
  compactWidgetDefault: false,
});

export const cloneAiEvaluationFactorsV63 = (
  factors: AiEvaluationFactorSetting[] = DEFAULT_AI_EVALUATION_FACTORS_V63
): AiEvaluationFactorSetting[] => factors.map(factor => ({
  ...factor,
  appliesTo: [...factor.appliesTo]
}));

export const createDefaultNotificationSettings = (): NotificationSettings => ({
  size: 'small',
  customSize: 100,
  position: 'top-right',
  animation: 'slide',
  animationSpeed: 0.5,
  autoDismiss: {
    ai_travel: 5,
    ai_sabotage: 5,
    ai_trade: 5,
    ai_challenge: 5,
    resource_buy: 5,
    resource_sell: 5,
    crafting: 5,
    market: 5,
    control_gain: 5,
    control_lost: 5,
    deposit: 5,
    cashout: 5,
    proposal_received: 5,
    proposal_accepted: 5,
    proposal_declined: 5,
    proposal_completed: 5,
    counter_proposal: 5,
    task_completion: 5,
    challenge_result: 8,
    level_up: 10,
    system: 10,
    copilot: 5
  },
  typeFilters: {
    ai_travel: true,
    ai_sabotage: true,
    ai_trade: true,
    ai_challenge: true,
    resource_buy: true,
    resource_sell: true,
    crafting: true,
    market: true,
    control_gain: true,
    control_lost: true,
    deposit: true,
    cashout: true,
    proposal_received: true,
    proposal_accepted: true,
    proposal_declined: true,
    proposal_completed: true,
    counter_proposal: true,
    task_completion: true,
    challenge_result: true,
    level_up: true,
    system: true,
    copilot: true
  },
  opacity: 100,
  maxVisible: 3,
  stackOrder: 'newest-first',
  borderStyle: 'thin',
  shadow: 'subtle'
});

export function createDefaultRegionControlStats(): RegionControlStats { return ({
  totalControlled: {},
  totalInvested: {},
  controlHistory: []
}); }

export function createDefaultNegotiationCenterState(): NegotiationCenterState { return ({
  isOpen: false,
  activeTab: 'active' as const,
  pendingProposalsCount: 0,
  draftProposal: {},
  filters: {},
  sortOptions: {
    activeSort: 'time',
    historySortBy: 'date',
    sortDirection: 'desc'
  }
}); }

export function createDefaultNegotiationStats(): NegotiationStats { return ({
  totalSent: 0,
  totalReceived: 0,
  accepted: 0,
  declined: 0,
  completed: 0,
  cancelled: 0,
  totalCashSpent: 0,
  totalResourcesSpent: {},
  byOpponent: {}
}); }

export const createDefaultNegotiationOptions = (): GameSettingsState['negotiationOptions'] => ({
  autoAcceptCashUnder: 0,
  autoAcceptResourceValueUnder: 0,
  autoAcceptQuestDifficulty: 'Any',
  autoDeclineIfLackingResources: true,
  alwaysAutoAcceptFrom: [],
  requireManualHybrid: true,
  requireManualCustom: true,
  suggestCounterOffers: true,
  fairPriceCalculator: true,
  probabilityEstimator: true,
  strategyTips: true,
  autoCompleteReadyTasks: false,
  proposalExpirationTurns: 3,
  confirmExpensiveTasks: true,
  confirmCancelProposal: true
});

export const createDefaultGrandTourProgress = (): GrandTourActorProgress => ({
  stamps: [],
  finalUnlocked: false,
  finalCompleted: false
});

export function createDefaultGrandTourState(): GrandTourState { return ({
  progressByActorId: {},
  winnerActorId: null,
  finalChallengeRegion: GRAND_TOUR_FINAL_REGION as 'ACT',
  requiredRegions: Object.keys(REGIONS)
}); }

export const DEFAULT_GAME_SETTINGS: GameSettingsState = {
  allowSettingsCategoryCollapse: true,
  startSettingsCategoryCollapsed: false,
  settingsCategoryNavigationMode: 'full' as const,
  rememberCategoryNavigationState: false,
  rememberCategoryNavigationMode: false,
  autoCollapseCategoriesOnNarrow: false,
  keepQuickActionsReopenHandleWhenClosed: true,
  fullyHideQuickActionsWhenClosed: false,
  uiRescueSettings: createDefaultUiRescueSettings(),
  rescueSettings: createDefaultRescueSettings(),
  safeAreaPreviewSettings: createDefaultSafeAreaPreviewSettings(),
  accessibilitySettings: createDefaultAccessibilitySettings(),
  diagnosticsSettings: createDefaultDiagnosticsSettings(),
  aiCommandCenterUiEnabled: false,
  askGameAiUiEnabled: false,
  aiTuningLabUiEnabled: false,
  opponentGenomeId: null as string | null,
  startScreenConflictProtection: true,
  showFloatingControlsOnStartScreen: false,
  startScreenFloatingLayout: 'hidden' as const,
  restoreEligibleFloatingControlsAfterMatchStarts: true,
  hideGameplaySidePanelsOnStartScreen: true,
  actionPointConsumptionSettings: {
    costScope: 'shared',
    actionCosts: { ...DEFAULT_ACTION_POINT_COSTS },
    aiActionCosts: { ...DEFAULT_ACTION_POINT_COSTS },
    activePresetId: 'default'
  },
  autoModeEnabled: false,
  permissionMode: 'recommend',
  allowStrategyChanges: true,
  allowEconomyChanges: true,
  allowActionManagementChanges: true,
  allowNumericalModifiers: false,
  preserveReplayDeterminism: true,
  randomnessMode: 'deterministic',
  survivalMechanicsEnabled: true,
  dailySupplyConsumptionRate: 10,
  forcedRetreatEnabled: true,
  actionLimitsEnabled: true,
  maxActionsPerTurn: 3,
  aiMaxActionsPerTurn: 3,
  allowActionOverride: true,
  overrideCost: OVERRIDE_BASE_COST,
  totalDays: 30,
  playerActionsPerDay: 3,
  aiActionsPerDay: 3,
  showDayTransition: false,
  // Challenge features (disabled by default for classic gameplay)
  dynamicWagerEnabled: false,
  doubleOrNothingEnabled: false,
  // Gameplay expansions (disabled by default)
  investmentsEnabled: false,
  equipmentShopEnabled: false,
  sabotageEnabled: false,
  // AI options (disabled by default)
  aiUsesMarketModifiers: false,
  aiSpecialAbilitiesEnabled: false,
  aiAffectsEconomy: false,
  aiWinConditionSpendingEnabled: false,
  aiWinConditionAdaptationV2Enabled: false,
  aiRegionsMajorityRushEnabled: false,
  teammatePerformanceSyncEnabled: true,
  directiveStrength: 'standard',
  directiveBudgetEnabled: true,
  directivesPerTurn: 3,
  directiveEscalationCost: 1,
  overseerAutoResolveThreshold: 70,
  deterministicRngActive: false,
  teamAiTacticalLookaheadDepth: 2,
  teamAiCandidateEvaluationWidth: 5,
  aiDeterministic: false,
  aiDeterministicSeed: 1337,
  worldRngMode: 'random',
  worldRngSeed: 1337,
  aiReplayRecordingEnabled: false,
  aiReplayMaxEvents: 10000,
  aiReplayPolicy: 'strict',
  replaySmartCheckpointsEnabled: true,
  replayTurningPointDetectionEnabled: true,
  replayDeterministicValidationEnabled: true,
  replayWhatIfBranchingEnabled: true,
  replayDeveloperDiagnosticsEnabled: false,
  replayAutoOpenAtMatchEnd: false,
  replayDetailLevel: 'standard',
  aiEngineVersion: 'strategic_director_v1',
  aiFairnessLevel: 0.75,
  aiPersonalityVariance: 0.25,
  aiPlanningDepth: 2,
  aiGrandTourPriority: 1.0,
  aiMarketModifierAwareness: 1.0,
  aiSpecialAbilityPriority: 1.0,
  aiEconomyInteractionWeight: 1.0,
  aiWinConditionSpendingStrength: 1.0,
  aiRegionRushIntensity: 1.0,
  aiSabotagePriority: 1.0,
  aiInvestmentPriority: 1.0,
  aiEquipmentPurchasePriority: 1.0,
  aiRegionalContractPriority: 1.0,
  aiInfrastructurePriority: 1.0,
  aiRelicEquipPriority: 1.0,
  aiCrisisMitigationPriority: 1.0,
  aiNegotiationParticipationWeight: 1.0,
  aiNegotiationValuationWeight: 1.0,
  teammatePerformanceSyncStrength: 1.0,
  aiStrategyLabEnabled: false,
  aiStrategyLabScope: 'standard_and_team',
  aiStrategyLabPreset: 'classic',
  aiStrategyLabSafeRangesEnabled: false,
  aiStrategyLabExtremeModeEnabled: false,
  aiStrategyLabSeparateProfilesEnabled: false,
  aiStrategyLabScorePreviewEnabled: false,
  aiStrategyLabWarningsEnabled: true,
  aiStrategyLabDesignerNotesEnabled: true,
  playerTeammateAiPreset: 'smarter_teammate',
  opponentAiPreset: 'aggressive_opponent',
  aiEvaluationFactors: cloneAiEvaluationFactorsV63(),
  adaptiveAiPatternMemoryStrength: 1.0,
  aiMemoryEnabled: true,
  aiMemoryInfluenceStrength: 1.0,
  aiMemoryInspectionEnabled: true,
  aiMemoryFullInspectionEnabled: false,
  aiStrategicLearningEnabled: true,
  aiStrategicLearningStrength: 1.0,
  aiPersistentMemoryEnabled: false,
  aiPersistentLearningEnabled: true,
  aiPersistentIdentityMode: 'fresh' as const,
  aiPersistentAskOnAbandon: true,
  aiPersistentAivsAiEnabled: false,
  aiCommunicationEnabled: true,
  aiCommunicationProactiveEnabled: true,
  aiCommunicationProactiveFrequency: 'normal' as const,
  aiCommunicationAutonomyLevel: 'advisory' as const,
  adaptiveAiRubberBandingStrength: 1.0,
  // Advanced Loan System (disabled by default)
  advancedLoansEnabled: false,
  advancedLoansAccessMode: 'player_only',
  creditScoreEnabled: false,
  loanEventsEnabled: false,
  earlyRepaymentEnabled: false,
  loanRefinancingEnabled: false,
  defaultPenaltyMultiplier: 1.0,
  interestAccrualRate: 1.0,
  maxSimultaneousLoans: 3,
  loanTierUnlockSpeedMultiplier: 1.0,
  aiLoanRiskWeight: 1.0,
  aiLoanRepaymentPriority: 1.0,
  aiLoanRefinancingWeight: 1.0,
  aiLoanEmergencyOnly: false,
  // Adaptive AI System (disabled by default)
  adaptiveAiEnabled: false,
  adaptiveAiNetWorthThreshold: 2.5,
  adaptiveAiLevelDifference: 5,
  adaptiveAiChallengeDifference: 10,
  adaptiveAiConsecutiveDays: 3,
  adaptiveAiMaxDifficulty: 'expert',
  adaptiveAiAggressionMultiplier: 1.0,
  adaptiveAiPatternLearning: false,
  adaptiveAiRubberBanding: false,
  adaptiveAiTauntsEnabled: false,
  adaptiveAiAffectedModes: ['ai', 'grand_tour', 'team_human_ai_vs_ai_ai', 'team_ai_vs_ai'],
  adaptiveAiTeamComebackStrength: 1.0,
  adaptiveAiTriggerSensitivity: 1.0,
  adaptiveAiSupportFocus: 0.5,
  adaptiveAiRiskBias: 1.0,
  adaptiveAiEconomyRecoveryBias: 1.0,
  adaptiveAiDisruptionBias: 0.8,
  adaptiveAiShowDecisionTransparency: false,
  adaptiveAiShowActiveModifiers: true,
  // Regional Standing System (disabled by default)
  regionalStandingEnabled: false,
  regionalStandingDecayRate: 1.0,
  aiStandingWeight: 1.0,
  aiStandingPriority: 1.0,
  // Phase 10: External Territories System defaults
  externalTerritoriesEnabled: false,
  territoryEquipmentGateEnabled: false,
  territoryTravelMode: 'transit',
  multiTurnJourneyEnabled: false,
  opponentModelDecayRate: 0.05, // SH2:
  opponentModelWeight: 15, // SH2:
  opponentThreatWeightsEnabled: false,
  rivalDossierPanelEnabled: false,
  settingPriorityMode: 'balanced',
  maxConcurrentHighInfluenceSettings: 4,
  conflictResolutionStrength: 1.0,
  deprioritizeLowImpactSettings: true,
  priorityTransparencyEnabled: true,
  manualPriorityWeights: createDefaultManualPriorityWeights(),
  decisionTransparencyEnabled: false,
  decisionTransparencyVisibilityScope: 'all_modes',
  decisionTransparencyViewMode: 'simple',
  decisionTransparencyRealtimeBreakdown: true,
  decisionTransparencyTimeline: true,
  decisionTransparencySettingContributions: true,
  decisionTransparencyReasonExplanations: true,
  decisionTransparencyAlternativeActions: true,
  decisionTransparencyPriorityFlow: true,
  decisionTransparencyMaxHistoryRetained: 30,
  decisionTransparencyDetailLevel: 0.6,
  decisionTransparencyExplanationDepth: 0.65,
  decisionTransparencyTimelineLength: 15,
  decisionTransparencySamplingDensity: 1,
  decisionTransparencyPanelDensity: 'comfortable',
  decisionTransparencyMultiAiOverviewEnabled: true,
  decisionTransparencyShowPerAiMiniCards: true,
  decisionTransparencyShowAdaptiveActorBreakdown: true,
  decisionTransparencyShowTeamAdaptiveSource: true,
  decisionTransparencyShowActorAppliedEffects: true,
  decisionTransparencyDefaultGroupView: 'all_active',
  decisionTransparencyShowOnlyActiveAis: true,
  decisionTransparencyShowUnaffectedAis: true,
  decisionTransparencyMaxVisibleAiCards: 4,
  decisionTransparencyPerAiTimelineDensity: 1,
  decisionTransparencyPerAiTimelineLength: 15,
  gameActivityLedgerEnabled: false,
  gameActivityLedgerDetailLevel: 'standard',
  gameActivityLedgerIncludeInSaveFile: false,
  gameActivityLedgerMaxEvents: 500, // GL11: matches GAME_ACTIVITY_LEDGER_MAX_EVENTS_CEILING; a literal here (not a reference) since DEFAULT_GAME_SETTINGS is declared before that constant to avoid a TDZ error
  gameActivityLedgerRetentionPolicy: 'keep_recent',
  gameActivityLedgerRecordingPaused: false,
  aiPipelineInspectorEnabled: false,
  diag2OverlayEnabled: false,
  coPilotStartPhaseOverlayEnabled: false,
  postMatchDebriefEnabled: true,
  // Phase 12: Scenario Mode System Defaults
  scenarioModeEnabled: false,
  selectedScenarioId: 'outback_siege',
  // Phase 1-3 Master Switches (all defaulting to false)
  scenarioEngineV73Enabled: false,
  customScenarioBuilderEnabled: false,
  regionalContractsEnabled: false,
  stateInfrastructureEnabled: false,
  expeditionsRelicsEnabled: false,
  expeditionModeEnabled: false,
  dynamicCrisesEnabled: false,
  dynamicCrisisChainsEnabled: false,
  campaignModeEnabled: false,
  campaignEngineEnabled: false,
  fogOfWarEnabled: false,
  whatIfTimelinesEnabled: false,
  narrativeEngineEnabled: false,
  publicStabilityEnabled: false,
  nationalEventsEnabled: false,
  // Phase 7 Master Feature Switches (all defaulting to false)
  careerProgressionEnabled: false,
  achievementsEnabled: false,
  aiRivalryEnabled: false,
  // V5.0 settings
  winCondition: 'money',
  winConditionTieBreakers: [...DEFAULT_WIN_CONDITION_TIEBREAKERS],
  allowCashOut: false,
  negotiationMode: false,
  negotiationOptions: createDefaultNegotiationOptions(),
  // V6.2 UX Assist + Team Intelligence settings (off by default)
  uxAssistPackEnabled: false,
  simplifiedActionBarEnabled: false,
  disabledActionFeedbackEnabled: false,
  interactiveMapEnabled: false,
  winConditionCoachEnabled: false,
  settingsPresetsEnabled: false,
  groupedInventoryCardsEnabled: false,
  playerIntentOnboardingEnabled: true,
  playerIntentOnboardingDismissed: [] as string[],
  /** V9.2 Guided Learning progression (UI/player preference state — never AI memory). null = fresh. */
  guidedLearning: null as any,
  // V9.3 content & replayability (all optional/defaulted — old saves and custom scenarios need none of these)
  v93ContentEnabled: true,
  nationalSystemsEnabled: true,
  industriesEnabled: true,
  infraNetworksEnabled: true,
  megaprojectsEnabled: true,
  nationalDevelopmentEnabled: true,
  innovationEnabled: true,
  systemicRiskEnabled: true,
  nationalPrioritiesEnabled: true,
  economicGeographyEnabled: true,
  workforceHumanCapitalEnabled: true,
  stateCapacityEnabled: true,
  publicFinanceEnabled: true,
  householdsEnabled: true,
  /** V9.6 Experience mode — fresh matches start focused on the explorer game; saves without the key load as 'full' (SECTION 20AG). */
  experienceMode: 'explorer' as ExperienceMode,
  /** V9.6 Challenge Decision System (SECTION 20AH) — off by default. */
  challengeApproachesEnabled: false,
  /** V9.6 Challenge Content Expansion and generator (SECTION 20AI) — off by default. */
  expandedChallengeContentEnabled: false,
  proceduralChallengesEnabled: false,
  /** V9.6 Map, Motion & Sound (SECTION 20AJ) — the new look and sound are the default; Classic look restores V9.5. */
  visualMode: 'enhanced' as VisualMode,
  soundEnabled: true,
  soundVolume: 0.4,
  reducedMotion: 'system' as ReducedMotionPreference,
  /** V9.6 A Visible Opponent Mind (SECTION 20AK) — off by default. */
  opponentPersonalityEnabled: false,
  /** V9.6 Match Shape (SECTION 20AL) — off by default; the tunables below only matter when it is on. */
  matchShapeEnabled: false,
  matchObjectiveWeight: 1,
  comebackStrength: 1,
  comebackFullGap: 0.5,
  finalStretchPct: 20,
  /** V9.6 Guided First Run (SECTION 20AN) — ON by default; switched off after the tutorial is finished or skipped. */
  guidedFirstRunEnabled: true,
  /** V9.7 Canonical action routing (SECTION 20AO) — off by default so V9.6 replays reproduce exactly. */
  canonicalActionRoutingV97: false,
  /** V9.7 (SECTION 20AO): keys the main component already read with no default, declared with the value those reads
   *  already assumed (absent meant: drawer closed, infrastructure not excluded, nothing deferred). */
  autoModeDiagnosticsDrawerOpen: false,
  infrastructureEnabled: true,
  deferredTransactions: [] as DeferredTransactionItem[],
  aiDifficulty: '',
  gameActivityLedgerPreserveBookmarks: true,
  gameActivityLedgerPreserveRootCausal: true,
  /** V9.8 Campaign Mode (SECTION 20AP) — off by default. */
  rivalryCampaignEnabled: false,
  /** V9.9 (SECTION 20AQ): the three new features are off by default; the pace and the two "classic" switches default to the V9.9 behaviour. */
  matchRecoveryEnabled: true, // V11.3: on (off until V11.2). The profile store keeps only what differs from the default, so every profile that never touched the switch gets it.
  matchJournalEnabled: false,
  turnDigestEnabled: false,
  rivalTurnPace: 'normal' as RivalTurnPace,
  classicStickyToasts: false,
  classicPlayScreenLayout: false,
  /** V9.9 (SECTION 20AT, W4A): the browser's "leave site?" question before a reload mid-match — off by default. */
  warnBeforeUnloadEnabled: false,
  /** V10.0 (SECTION 20AZ): Rival Races — a new feature, off by default (match rule). */
  rivalRacesEnabled: false,
  /** V10.0 (SECTION 20AY): on = the rival plays exactly as in V9.9 (match rule; off = the V10.0 rival in a V10.0 match). */
  classicRivalV99: false,
  /** V10.1 (SECTION 20BA): Rival Recap — a card after the rival's turn saying what it did and why. New feature, off by default (profile). */
  rivalRecapEnabled: false,
  /** V10.1 (SECTION 20BA): Daily Challenge with fixed rules — a new feature, off by default (match rule). */
  dailyFixedRulesEnabled: false,
  /** V10.1 (SECTION 20BA): on = a new match plays by the V10.0 rules (match rule; off = the V10.1 rules in a V10.1 match). */
  classicRulesV100: false,
  /** V11.0 (SECTION 20BL): Find Anything — one search box over actions, screens, settings, shortcuts and LAB cards (profile). V11.0 (SECTION 20BU): on by default (UX-6; was off). */
  findAnythingEnabled: true,
  /** V11.0 (SECTION 20BN): the layered Settings — ⭐ Essentials and five goal groups in place of the 11 tabs (profile). V11.0 (SECTION 20BU): on by default (UX-6; was off). */
  settingsLayersEnabled: true,
  /** V11.0 (SECTION 20BP): What's in the game — one page with a card for every optional feature and its real switch (profile). V11.0 (SECTION 20BU): on by default (UX-6; was off). */
  whatsInTheGameEnabled: true,
  /** V11.0 (SECTION 20BR): the side panel — Market, Challenges, Travel, Workshop and Investments as tabs beside the map (profile). V11.0 (SECTION 20BU): on by default (UX-6; was off). */
  dockedPanelEnabled: true,
  /** V11.0 (SECTION 20BU): the classic layout — on = the four switches above read as off (their values are kept) and the game looks and works as V10.1 did. New, off by default (profile). */
  classicLayoutV101: false,
  /** V11.3: the Atlas, the play screen with the map in the middle (profile). V12.0: on by default; off brings back the start and play pages of earlier versions, until V12.1. */
  atlasPlayScreen: true,
  /** V12.0: the safety check of the map — when it asks before a move: never, in real danger, or before every cost that is easy to miss (profile). */
  moveCheck: 'quiet' as GuardCare,
  /** V11.5: true = a new match against the AI is played by the contested rules, a trial (match rule). Off = Classic. */
  contestedRules: false,
  v93StartingPackage: 'standard',
  v93RegionalOpening: 'auto',
  v93ContentThemes: [] as string[],
  v93ContractAbundance: 'normal',
  v93CrisisIntensity: 'normal',
  v93RareEventFrequency: 'normal',
  v93RecentRare: [] as string[],
  playerIntentExplainRoutineActions: false,
  playerIntentExplainMode: 'high_impact' as CoPilotExplainMode,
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
  teamCompetitiveAiEnabled: false,
  teamModeAiDifficultyPreset: 'classic_v66',
  friendlyTeamAiPreset: 'supportive',
  enemyTeamAiPreset: 'competitive',
  teamAiActionOverridesEnabled: false,
  teamAiOverridePolicy: 'strategic',
  friendlyAiOverridePolicy: 'ask_first',
  teamAiOverrideMaxPerActorPerDay: 1,
  teamAiOverrideMaxPerTeamPerDay: 2,
  teamAiOverrideBaseCostMultiplier: 1.0,
  teamAiOverrideMinimumDecisionScore: 140,
  teamAiOverrideMinimumCashReserve: 600,
  teamAiOverrideEscalatingCostEnabled: true,
  teamAiOverrideFatigueEnabled: true,
  teamAiOverrideTransparencyEnabled: true,
  teamActionBankEnabled: false,
  teamActionBankBonusActionsPerDay: 2,
  teamActionBankDistributionMode: 'role_based',
  teamActionBankReserveActions: 1,
  teamActionBankMaxDrawsPerActorPerDay: 1,
  teamActionBankTransparencyEnabled: true,
  teamAiActionLendingEnabled: false,
  teamAiMaxLentActionsPerActorPerDay: 1,
  teamAiMaxReceivedActionsPerActorPerDay: 1,
  teamAiActionLendingMinimumValueGain: 25,
  teamAiActionLendingRequiresCommittedPlan: true,
  teamAiActionLendingTransparencyEnabled: true,
  teamAiPlanCommitmentEnabled: false,
  teamAiPlanCommitmentStrength: 60,
  teamAiPlanMaximumDurationDays: 5,
  teamAiPlanReevaluationFrequency: 1,
  teamAiPlanInterruptionSensitivity: 50,
  teamAiPlanTransparencyEnabled: true,
  teamAiReservationStrictness: 'balanced',
  friendlyAiRespectPlayerReservations: true,
  friendlyAiMayRequestReservedResource: true,
  teamAiThreatTargetingEnabled: false,
  teamAiThreatTargetingStrength: 60,
  teamAiThreatReevaluationFrequency: 3,
  teamAiThreatFocusDuration: 2,
  teamAiMayTargetFriendlyAiTeammate: false,
  teamAiEndgameAccelerationEnabled: false,
  teamAiEndgameStartPercent: 0.8,
  teamAiEndgameAggressionMultiplier: 1.5,
  teamAiEndgameOverrideBias: 0.15,
  teamAiEndgameCashConversionStrength: 50,
  teamAiEmergencyActionsEnabled: false,
  teamAiEmergencyActionCooldownDays: 3,
  teamAiEmergencyActionsPerGame: 3,
  teamAiEmergencyActionStrength: 50,
  teamAiEmergencyActionsForFriendlyTeam: true,
  teamAiEmergencyActionsForEnemyTeam: true,
  teamInitiativeEnabled: false,
  teamInitiativeMaximum: 100,
  teamInitiativeGainMultiplier: 1.0,
  teamInitiativeDecayEnabled: false,
  teamInitiativeVisibleToPlayer: true,
  teamComboBonusesEnabled: false,
  teamComboBonusStrength: 20,
  teamComboWindowActions: 3,
  teamAiReservationTransparencyEnabled: true,
  teamAiThreatTargetingTransparencyEnabled: true,
  teamAiEndgameAccelerationTransparencyEnabled: true,
  teamAiEmergencyActionsTransparencyEnabled: true,
  teamInitiativeTransparencyEnabled: true,
  teamComboBonusesTransparencyEnabled: true,
  teamCashVaultEnabled: false,
  automaticCashLockingEnabled: false,
  vaultProtectionMode: 'spending_reserve',
  vaultLockPercentage: 50,
  vaultMilestoneSizeMultiplier: 1.0,
  vaultMinimumWorkingCash: 500,
  vaultCountProtectedCashTowardVictory: true,
  vaultTransparencyEnabled: true,
  teamEconomyGovernorEnabled: false,
  // Team Intelligence 2.0: Team Operating System (planning layer only; never executes actions).
  teamIntelligenceOsEnabled: true,
  teamOsAuthorityLevel: 'advisor',
  // Enemy / AI-run teams use the same Team OS (planning quality from difficulty, never extra information).
  teamOsEnemyEnabled: true,
  // Full Inspection: show the enemy Team Strategy in LAB (debug only).
  teamOsFullInspectionEnabled: false,
  economyCashFloor: 800,
  economyRecoveryTarget: 5000,
  economyMinimumChallengeProbability: 0.65,
  economyRecoverySpendingCap: 0.10,
  economyReserveStrength: 'balanced',
  economyEndgameCashConversionEnabled: true,
  economySpendingApprovalStrictness: 'balanced',
  economyGovernorTransparencyEnabled: true,
  teamAiGovernorRestrictionDetectionEnabled: false,
  teamAiGovernorRestrictionTransparencyEnabled: true,
  teamAiProductiveRecoveryLadderEnabled: false,
  teamAiGovernorAutomaticExceptionsEnabled: false,
  teamAiGovernorExceptionConsecutiveTurnsThreshold: 3,
  teamAiGovernorExceptionMaxReserveBreach: 300,
  teamAiGovernorExceptionMinProbability: 0.6,
  teamAiGovernorExceptionMinEvRatio: 1.2,
  teamAiGovernorExceptionMaxCost: 500,
  teammatePerformanceSync2Enabled: false,
  teammatePerformanceSync2Strength: 1.0,
  teammatePerformanceSync2StrategyLearningEnabled: true,
  teammatePerformanceSync2ChallengeExpertiseEnabled: true,
  teammatePerformanceSync2ChallengeExpertiseMaxBonus: 0.08,
  guaranteedRecoveryProtocolEnabled: false,
  guaranteedRecoveryMinimumChallengeProbability: 0.55,
  teammatePerformanceSync2TransparencyEnabled: true,
  // Phase 5 defaults (Defaults OFF)
  teammatePerformanceSyncAssistScope: 'off',
  governorCategoryPolicy: 'off',
  teamDifficultyOverrides: {},
  teammatePerformanceSyncMomentumEnabled: false,
  teammatePerformanceSyncExpertiseDecayEnabled: false,
  teammatePerformanceSyncExpertiseDecayRate: 0.05,
  parallelAiPlanningEnabled: false,
  parallelAiPlanningCoordinationStrictness: 'balanced',
  parallelAiPlanningSabotageCoordinationEnabled: true,
  parallelAiPlanningTransparencyEnabled: true,
  teamAiActionSequencesEnabled: false,
  aiActionApprovalEnabled: false,
  actionRequirementsEnabled: false,
  actionRequirementGroups: [],
  actionRequirementsTransparencyEnabled: true,
  aiActionApprovalMode: 'approve_every_action',
  aiActionApprovalSelectedTypes: [],
  aiActionApprovalHighRiskThresholds: { wagerMin: 200, costMin: 300, percentCashAtRiskMin: 0.25 },
  aiActionApprovalTeammateOverrides: [],
  aiActionApprovalRejectionOutcome: 'propose_again',
  aiActionApprovalTransparencyEnabled: true,
  aiActionApprovalAutoRulesEnabled: false,
  aiActionApprovalAutoRules: {
    autoApproveWagerBelow: { enabled: false, threshold: 0 },
    autoApproveLeavesMinReserve: { enabled: false },
    autoApproveSuccessProbabilityAbove: { enabled: false, threshold: 0.9 },
    autoApproveTravelCostBelow: { enabled: false, threshold: 0 },
    autoApproveSupportBelow: { enabled: false, threshold: 0 },
    autoRejectLoans: { enabled: false },
    autoRejectSabotage: { enabled: false },
    autoRejectRecoverySpending: { enabled: false }
  },
  teamAiActionSequencesTransparencyEnabled: true,
  teamAiSequenceInterruptsEnabled: false,
  teamAiPhaseSequenceSwitchingEnabled: false,
  notificationSettings: createDefaultNotificationSettings(),
  notificationClearShortcut: 'ctrl+shift+c',
  teamTreasuryEnabled: false,
  teamTreasuryEnabledForFriendlyTeam: false,
  teamTreasuryEnabledForEnemyTeam: false,
  teamTreasuryShowInUi: true,
  teamTreasuryShowTransactions: true,
  teamTreasuryAllowManualContributions: true,
  teamTreasuryAllowProtectedCashContribution: false,
  teamAiTreasuryContributionEnabled: false,
  treasuryAutomaticContributionEnabled: false,
  treasuryAutomaticContributionPolicy: {
    enabled: false,
    percentageOfChallengeWinnings: 0,
    percentageOfResourceSaleRevenue: 0,
    percentageOfInvestmentIncome: 0,
    percentageOfOtherPositiveIncome: 0,
    percentageOfExcessAboveReserve: 0,
    fixedDailyContribution: 0,
    endgameContributionMultiplier: 1
  },
  teamTreasuryMaxAutoContributionPerActorPerDay: 500,
  teamTreasuryMinPersonalCashRemaining: 100,
  teamTreasuryMinContributionAmount: 10,
  teamTreasuryContributionCooldownDays: 0,
  teamTreasuryDisableContributionDuringRecovery: true,
  teamTreasuryReserve: 500,
  teamTreasuryDynamicReserveEnabled: false,
  teamTreasuryAllowHumanFundingRequests: false,
  teamTreasuryAllowAiFundingRequests: false,
  teamTreasuryAllowRequestsAtZeroCash: true,
  teamTreasuryEmergencyOperatingTarget: 250,
  teamTreasuryMaxWithdrawalPerRequest: 1000,
  teamTreasuryMaxWithdrawalPerActorPerDay: 1500,
  teamTreasuryRequireApprovalForFriendlyAiWithdrawals: true,
  teamTreasuryAllowPartialApproval: true,
  teamTreasuryRequireIntendedAction: false,
  teamTreasuryReturnUnusedRestrictedFunds: true,
  teamTreasuryRequestCooldownDays: 0,
  teamAiTreasuryRequestsEnabled: false,
  countTeamTreasuryTowardVictory: true,
  teamAiOverseerSystemEnabled: false,
  teamAiStrategicCommandEnabled: false,
  teamAiStrategicCommandAuthorityMode: 'shadow',
  teamAiStrategicCommandDirectiveDurationDays: 3,
  teamAiStrategicCommandDirectiveScoreBias: 15,
  teamAiStrategicCommandMaxSpendingPercent: 50,
  teamAiStrategicCommandTreasuryAllocationCap: 500,
  teamAiStrategicCommandOverrideBias: 0.15,
  teamAiStrategicCommandEnabledForFriendlyTeam: true,
  teamAiStrategicCommandEnabledForEnemyTeam: true,
  teamAiStrategicCommandInterventionsEnabled: true,
  teamAiAdaptiveOverseerEnabled: false,
  teamAiAdaptiveOverseerAuthorityMode: 'shadow',
  teamAiOverseerShowStatusCard: true,
  teamAiOverseerTransparencyEnabled: true,
  teamAiOverseerDashboardEnabled: false,
  teamAiSafeModeEnabled: false,
  teamAiSafeModeRestrictedActorThreshold: 2,
  teamAiStrategicCommandPersonality: 'balanced',
  teamAiAdaptiveOverseerPersonality: 'balanced',
  teamAiAdaptiveOverseerComebackEnterPercent: 20,
  teamAiAdaptiveOverseerComebackExitPercent: 10,
  teamAiAdaptiveOverseerProtectLeadEnterPercent: 20,
  teamAiAdaptiveOverseerProtectLeadExitPercent: 10,
  teamAiAdaptiveOverseerRecoveryRestrictedTurnsThreshold: 3,
  teamAiAdaptiveOverseerMinimumStrategyDurationDays: 2,
  overseerWinConditionCounterStrategyEnabled: false,
  teamAiAuditorSystemEnabled: false,
  teamAiAuditorModeForFriendlyTeam: 'off',
  teamAiAuditorModeForEnemyTeam: 'off',
  teamAiAuditorShowStatusCard: false,
  teamAiAuditorDashboardEnabled: false,
  teamAiAuditorAutomaticRecoveryMinConfidence: 0.5,
  teamAiAuditorAutomaticRecoveryMaxPerDay: 3,
  teamAiAuditorSafeModeEnabled: false,
  teamAiAuditorSafeModeEscalatedIncidentThreshold: 2,
  aiAlgorithmForFriendlyTeam: 'classic_layered',
  aiAlgorithmForEnemyTeam: 'classic_layered',
  aiAlgorithmForOpponent: 'classic_layered',
  aiThinkingDepth: 'balanced',
  aiAlgorithmBuilderEnabled: false,
  aiAlgorithmBuilderDefaultEditorMode: 'basic',
  humanAutomationEnabled: false,
  humanAutomationTransparencyEnabled: true,
  automationSequenceLaunchEnabled: false,
  automationSlotProgressionEnabled: false,
  automationRunHistoryEnabled: false,
  automationExtendedTriggersEnabled: false,
  automationExtendedActionsEnabled: false,
  automationConflictWarningsEnabled: false,
  automationDailyDigestEnabled: false,
  automationImportExportEnabled: false,
  replayComparisonEnabled: false,
  replayComparisonToleranceThreshold: 0.1,
  replayComparisonIgnoreMinorTiming: true,
  aiEffectivenessScorecardEnabled: false,
  aiEffectivenessBlunderThresholdRoi: -50,
  aiEffectivenessTrackCompliance: true,
  balanceLabEnabled: false,
  balanceLabAutoStressTracking: true,
  balanceLabSandboxMode: false,
  ledgerDiagnosticsEnabled: false,
  ledgerPruneRetentionLimit: 1000,
  ledgerAutoPruneEnabled: false,
  ledgerExportCompressionEnabled: false,
  // Milestone 4: AI Learning & Governance defaults
  enableAiCalibrationLearning: false,
  aiCalibrationLearningRate: 0.05,
  enableCounterfactualEvaluation: false,
  enablePersistentOpponentModels: false,
  planSwitchingCost: 15.0,
  teamGovernanceMode: 'LEADER_DECIDES',
  aiTacticalIntelligence: {
    lookaheadDepth: 2,
    candidateEvaluationWidth: 10,
    planningBreadth: 'standard',
    useCounterfactuals: false,
    useOpponentModeling: false
  },
  aiEconomicCheats: {
    bonusStartingCash: 0,
    yieldBoostMultiplier: 1.0,
    costDiscountMultiplier: 1.0,
    extraActionPointsPerTurn: 0
  },
  teamOverviewDensity: 'comfortable',
  // Phase 7: Projected Outcome Defaults (Defaults OFF)
  projectedOutcomeEnabled: false,
  projectedOutcomeHorizon: 5,
  projectedOutcomeMode: 'auto',
  deterministicMode: false,
  governanceControlSurfaceEnabled: false,
  humanGovernanceVetoEnabled: false,
  teamGovernanceModeOverrides: {},
  governanceLeaderVoteWeight: 2.0,
  governanceMemberVoteWeight: 1.0,
  governanceVoteThreshold: 0.5,
  governanceConsensusThreshold: 1.0,
  governanceVetoUsesPerMatch: 3,
  governanceWeightSettings: {
    leaderWeight: 2.0,
    consensusWeight: 0.5,
    riskWeight: 1.0,
    economicWeight: 1.0,
    memberWeight: 1.0
  },
  defaultGuardianOpeningStyle: 'center',
  showGuardianFloatingButton: false,
  showGuardianInQuickActions: false,
  enableGuardianSidePanelAccess: false,
  hideGuardianFloatingButtonWhileCenterOpen: true,
  hideGuardianFloatingButtonWhileAnotherBlockingModalOpen: true,
  guardianFloatingPosition: { x: 20, y: 20 },
  allowGuardianFloatingButtonDragging: false,
  rememberGuardianFloatingPosition: false,
  autoModeSettings: createDefaultAutoModeGlobalSettings(),
  coPilotSettings: createDefaultCoPilotSettings(),
  guardianAiSettings: createDefaultGuardianAiSettings(),
  commandCenterSettings: createDefaultCommandCenterSettings(),
  strategyPlannerSettings: createDefaultStrategyPlannerSettings(),
  smartSettingsProfile: createDefaultSmartSettingsProfile(),
  conflictControlSettings: createDefaultConflictControlSettings(),
  conflictControlEnabled: true,
  conflictAllowRelocation: true,
  conflictReturnToPreferred: true,
  conflictShowExplanations: false,
  floatingUiPriorityMatrix: { ...DEFAULT_FLOATING_UI_PRIORITY_MATRIX },
  launcherSettings: createDefaultLauncherSettings(),
  dockSettings: createDefaultDockSettings(),
  presetSettings: createDefaultPresetSettings(),
  autoHideSettings: createDefaultAutoHideSettings(),
  notificationLaneSettings: createDefaultNotificationLaneSettings(),
  modalSizeSettings: createDefaultModalSizeSettings(),
};

export const createDefaultGameSettings = (): GameSettingsState => (
  applyPersistencePolicyToSettings(JSON.parse(JSON.stringify(DEFAULT_GAME_SETTINGS)), loadPersistencePolicy())
);

export function createDefaultLauncherSettings(): UnifiedInterfaceLauncherSettings {
  return {
    enabled: false,
    position: { x: 20, y: 120 },
    allowDragging: false,
    rememberPosition: false,
    showUnreadBadge: true,
    autoCollapse: true
  };
}

export function createDefaultDockSettings(): FloatingWidgetDockSettings {
  return {
    enabled: false,
    positionMode: 'bottom_horizontal',
    autoCollapseTimerMs: 3000,
    allowDrag: false,
    dockOpacity: 1.0,
    activeWidgets: ['ask_game', 'guardian', 'ai_command', 'strategy_planner', 'quick_actions']
  };
}

export function createDefaultPresetSettings(): LayoutPresetSettings {
  return {
    activePreset: 'Current/Custom',
    lastSelectedPreset: 'Current/Custom'
  };
}

export function createDefaultAutoHideSettings(): ContextualAutoHideSettings {
  return {
    contextualFloatingUiVisibility: true,
    alwaysShowEnabledWidgets: false,
    autoHideStrategyPlannerNoPlan: true,
    autoHideGuardianDisabled: true,
    autoHideAiCommandNoContext: false,
    autoHideAskGameDuringApproval: true,
    autoHideGameplayWidgetsDuringSaveLoad: true,
    autoHideQuickActionsDuringModal: true,
    autoHideDevWidgetsOutsideDevLayout: true
  };
}

export function createDefaultNotificationLaneSettings(): NotificationLaneSettings {
  return {
    anchor: 'top_right',
    maxVisibleToasts: 4,
    autoCollapseRoutine: true,
    avoidCoveringModals: true
  };
}

export function createDefaultModalSizeSettings(): ModalSizeSettings {
  return {
    globalSizeMode: 'standard',
    surfaceSizeOverrides: {}
  };
}

export function createDefaultUiRescueSettings(): UiRescueSettings {
  return {
    enableEscapeKeyClosing: true,
    enableShiftEscapeRescueHotkey: true,
    preserveApprovalModalsDuringRescue: true,
    restoreDefaultScaleOnRescue: true,
    resetDockOnRescue: false,
    rescueHotkeyCombo: 'shift+escape',
    autoResetOffscreenWidgetsOnResize: true,
    notifyOnRescueExecution: true,
    escapeKeyRescueEnabled: true,
    emergencyRescueHotkeyEnabled: true,
  };
}

export function createDefaultRescueSettings(): UiRescueSettings {
  return createDefaultUiRescueSettings();
}

export function createDefaultSafeAreaPreviewSettings(): SafeAreaPreviewSettings {
  return {
    enabled: false,
    showReservedZones: true,
    showNotificationLanes: true,
    showPanelReservations: true,
    showStartScreenRegions: true,
    showWidgetPositions: true,
    showModalBoundaries: true,
    showSafeAreas: true,
    showCollisionHighlights: true,
    previewResolution: 'current',
    enableSafeAreaPreviewOverlay: true,
    previewDisplayMode: 'all_zones',
    showReservedAnchorZones: true,
    showPriorityTierLabels: true,
    highlightActiveDisplacements: true,
  };
}

export function createDefaultDiagnosticsSettings(): DiagnosticsSettings {
  return {
    enabled: false,
    showDevDiagnosticsWidget: false,
    logLevel: 'info',
    maxStoredLogs: 500,
    enablePerfMetrics: true,
    dockPosition: 'bottom_right',
    autoOpenOnRuntimeError: true,
    exportDiagnosticsHotkey: 'ctrl+alt+d',
  };
}

export function createDefaultAccessibilitySettings(): AccessibilitySettings {
  return {
    highContrastFocusRings: true,
    focusRingStyle: 'emerald',
    reducedMotion: false,
    screenReaderAnnouncements: true,
    announceVerbosity: 'polite',
    keyboardNavigationHints: true,
    trapFocusInModals: true,
    restoreFocusOnClose: true,
    cycleFocusWithTab: true,
    arrowKeyNavigationEnabled: true,
    textScaleMultiplier: 1.0,
  };
}

export function createDefaultConflictControlSettings(): FloatingUIConflictControlSettings {
  return {
    enabled: true,
    allowRelocation: true,
    returnToPreferred: true,
    showConflictExplanations: false,
    customPriorityOrder: sanitizePriorityMatrix()
  };
}

export function createDefaultCoPilotSettings(): CoPilotSettings {
  return {
    _fromSanitize: false,
    coPilotEnabled: false,
    authorityMode: 'off',
    automaticRescueEnabled: false,
    defaultTakeoverScope: 'continuous',
    limitByActionsEnabled: false,
    actionLimitCount: 5,
    limitByPlayerDaysEnabled: false,
    playerDayLimitCount: 3,
    stopOnObjectiveCompleteEnabled: false,
    countEndTurnTowardActionLimit: false,
    spendingCaps: {
      maximumSpendPerAction: 2500,
      maximumSpendPerTurn: 10000,
      maximumDebtIncrease: 15000,
      minimumCashReserve: 250, // CPFIX1: Lowered default minimumCashReserve from 1000 to 250 so starting $1000 balance has spendable capital
    },
    permissionToggles: {
      allowLoans: true,
      allowContractAcceptance: true,
      allowExpeditionStart: true,
      allowTravel: true,
      allowAssetPurchase: true,
      allowInfrastructureBuild: true,
      allowRivalActions: true,
      allowInvestmentTrading: true,
      allowEmergencyBorrowing: true,
      allowTeamFundTransfers: true,
      allowGovernanceVoting: true,
      allowSpecialAbilities: true,
      allowAutomatedRescue: true,
    },
    categoryToggles: {
      travel: true,
      economy: true,
      resource_trading: true,
      investments: true,
      loans_and_credit: true,
      contracts: true,
      infrastructure: true,
      equipment_and_assets: true,
      expeditions: true,
      rival_interactions: true,
      team_governance: true,
      emergency_rescue: true,
      special_abilities: true,
    },
    maxActionsPerTurn: 3,
    minimumConfidenceThreshold: 0.70,
    requireConfirmationForHighSpend: true,
    highSpendThreshold: 5000,
    notificationSeverityThreshold: 'info',
    autoDismissNonCriticalNotifications: false,
    autoDismissDelayMs: 6000,
    showWaitingForOtherPlayersShell: false,
  };
}

/**
 * Sanitizes untrusted/loaded Co-Pilot settings against defaults.
 */
export function createDefaultStrategyPlannerSettings(): StrategyPlannerSettings {
  return {
    _fromSanitize: false,
    plannerEnabled: true,
    autoReplanOnDeviation: true,
    maxPlanningHorizons: 15,
    maxCandidatePlans: 5,
    defaultStyle: 'balanced',
    defaultObjectiveType: 'net_worth_target',
    allowLoansInPlans: true,
    maxRiskThreshold: 0.8,
    minCashReserveTarget: 5000,
    evaluationWeightProfit: 0.35,
    evaluationWeightRisk: 0.25,
    evaluationWeightSpeed: 0.20,
    evaluationWeightCooperation: 0.20,
    autoExecuteNextAction: false,
    requireApprovalForDeviations: true,
  };
}

export function createDefaultSmartSettingsProfile(): SmartSettingsProfile {
  return {
    enabled: false,
    interfaceLevel: 'guided',
    experienceStyle: 'balanced',
    gamePace: 'normal',
    aiIntelligence: 'capable',
    aiFairness: 'smarter_decisions_only',
    complexity: 'guided',
    automation: 'recommendations',
    randomness: 'balanced',
    teamCoordination: 'cooperative',
    guidance: 'guided',
    assistanceLevel: undefined,
    coPilotMode: 'advisor',
    lockedCategories: [],
    lockedSettingKeys: [],
    customOverridesDetected: false
  };
}

// =========================================
// GAME EXPERIENCE DIRECTOR (MILESTONE 2 TYPES & INTERFACES)
// =========================================

export function createDefaultAutoModeGlobalSettings(): AutoModeGlobalSettings {
  return {
    minimumConfidenceThreshold: 0.70,
    enabled: false,
    autoModeEnabled: false,
    primaryGoal: 'balanced_strategy',
    intensity: 'balanced',
    permission: 'recommend',
    permissionMode: 'recommend',
    transparency: 'detailed',
    transparencyMode: 'detailed',

    observationWindowTurns: 3,
    observationWindow: 3,
    adjustmentCooldownTurns: 4,
    cooldownTurns: 4,
    minimumConfidence: 0.70,
    minConfidenceThreshold: 0.70,
    maximumChangesPerEvaluation: 3,
    maxChangesPerEvaluation: 3,

    allowStrategyChanges: true,
    allowEconomyChanges: true,
    allowActionManagementChanges: true,
    allowOpportunityGeneration: true,
    allowNumericalModifiers: false,
    allowDifficultyAdjustments: true,
    allowHumanAutopilot: false,

    requireApprovalForHumanChanges: true,
    requireApprovalForNumericalModifiers: true,
    preserveReplayDeterminism: true,
    autoModeAllowedInAlgorithmComparison: false,
    autoModeOnboardingComplete: false,

    recommendationNotificationLevel: 'critical_only',
    categoryToggles: createDefaultAutoModeCategoryToggles(),
    numericalLimits: createDefaultAutoModeNumericalLimits(),
    actorPolicies: {},
    teamPolicies: {}
  };
}

export function createDefaultTeamAutoModePolicy(targetTeamId: string, teamName: string = ''): TeamAutoModePolicy {
  return {
    teamId: targetTeamId,
    teamName: teamName || targetTeamId,
    enabled: true,
    permission: 'full_adaptive',
    permissionMode: 'full_adaptive',

    memberPolicies: {},
    allowTeamWideAdjustments: true,
    allowGovernanceAdjustments: true,
    allowTreasuryAdjustments: true,
    allowActionAllocationAdjustments: true,

    overrideGlobalSettings: false,
    intensity: 'balanced',
    disabledCategories: [],
    lockedSettingKeys: []
  };
}

export function sanitizeTeamAutoModePolicy(input: unknown): TeamAutoModePolicy {
  const validPermissions: AutoModePermission[] = ['locked', 'observe', 'recommend', 'assist_only', 'challenge_only', 'full_adaptive', 'disabled', 'recommend_only', 'auto_apply_non_intrusive', 'full_auto'];
  const validCategories: AutoModeCategory[] = [
    'pricing', 'capacity', 'route_expansion', 'borrowing', 'debt_repayment',
    'marketing', 'alliance', 'tax_relief', 'subsidy', 'dividend',
    'research', 'economic', 'governance', 'infrastructure', 'emergency',
    'progression', 'regional', 'expedition', 'equipment', 'risk_management',
    'cost_reduction', 'reward_boost', 'dice_favorability', 'income_subsidy',
    'ai_aggression', 'price_inflation', 'handicap_penalty', 'economy_stimulus',
    'opportunity', 'action_boost', 'strategy_shift'
  ];
  const validIntensities: AutoModeIntensity[] = ['gentle', 'balanced', 'responsive', 'director', 'subtle', 'standard', 'aggressive', 'dynamic'];

  if (!input || typeof input !== 'object') {
    return createDefaultTeamAutoModePolicy('default');
  }
  const src = input as Record<string, unknown>;
  const teamId = typeof src.teamId === 'string' ? src.teamId : 'default';

  const disabledCategories = Array.isArray(src.disabledCategories)
    ? (src.disabledCategories.filter((cat): cat is AutoModeCategory => typeof cat === 'string' && (validCategories as string[]).includes(cat)))
    : [];

  const allowedAdjustmentCategories = Array.isArray(src.allowedAdjustmentCategories)
    ? (src.allowedAdjustmentCategories.filter((cat): cat is AutoModeCategory => typeof cat === 'string' && (validCategories as string[]).includes(cat)))
    : undefined;

  const permissionRaw = normalizePermissionMode(
    typeof src.permissionMode === 'string' && (validPermissions as string[]).includes(src.permissionMode)
      ? src.permissionMode
      : (typeof src.permission === 'string' && (validPermissions as string[]).includes(src.permission)
        ? src.permission
        : 'full_adaptive')
  );

  const intensityRaw = normalizeAutoModeIntensity(
    typeof src.intensity === 'string' && (validIntensities as string[]).includes(src.intensity)
      ? src.intensity
      : 'balanced'
  );

  const memberPoliciesSrc = (src.memberPolicies && typeof src.memberPolicies === 'object')
    ? (src.memberPolicies as Record<string, unknown>)
    : undefined;

  let memberPolicies: Record<string, ActorAutoModePolicy> | undefined = undefined;
  if (memberPoliciesSrc) {
    memberPolicies = {};
    for (const [mKey, mVal] of Object.entries(memberPoliciesSrc)) {
      if (mVal && typeof mVal === 'object') {
        memberPolicies[mKey] = sanitizeActorAutoModePolicy(mVal);
      }
    }
  }

  return {
    ...src,
    teamId,
    teamName: typeof src.teamName === 'string' ? src.teamName : undefined,
    enabled: typeof src.enabled === 'boolean' ? src.enabled : true,
    permission: permissionRaw,
    permissionMode: permissionRaw,
    disabledCategories,
    ...(allowedAdjustmentCategories !== undefined ? { allowedAdjustmentCategories } : {}),
    intensity: intensityRaw,
    ...(memberPolicies !== undefined ? { memberPolicies } : {}),
  } as TeamAutoModePolicy;
}

// Up here, because lists that are made while the game loads name them (Settings, Find Anything, What's in the game).
/** The contested rules where they are switched on: the settings row, its section, Find Anything and the feature page. */
export const V115_CONTESTED_LABEL = 'Contested Australia (trial)';
export const V115_CONTESTED_TITLE = '⚔️ Contested Australia (trial)';
export const V115_CONTESTED_DESCRIPTION = 'Your next match against the AI is played on one map for both of you: sites either side can take, regions that pay every night, stakes that rise. Off = Classic. A match in progress keeps the rules it started with.';
