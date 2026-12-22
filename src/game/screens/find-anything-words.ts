// <imports> written by `npm run imports`: do not edit this block
import { KEYBOARD_SHORTCUTS } from '../data/regions-challenges-goods';
import { SETTINGS_HUB_FIELD_META } from '../data/default-settings';
import { SMART_CONTROLLABLE_SETTINGS_REGISTRY } from '../core/helpers';
import { SETTINGS_HUB_SECTION_INDEX } from '../assistants/guardian';
import { type SettingsHubTabId } from '../assistants/strategy-planner';
import { SIMPLE_SETTINGS } from './first-run';
import { V110_FIND_LABEL, v110FindAnythingOn } from '../data/foundations-v110';
import { V110_SETTING_LABELS, type V110FindEntry, type V110FindKind, type V110FindRoute, v110KeyWords, v110Normalize, v110RouteWhere } from './find-anything';
import {
  isV113PseudoId, V113_DISSOLVED_SECTIONS, V113_ESSENTIALS, V113_LABEL, V113_SECTION_GROUP, type V113GroupId, v113GroupMeta, v113GroupOfHome, v113HomeOf,
  v113HomeTitle, v113Inactive, v113LayersOn,
} from './settings-layers';
import { V114_SETTING_LABELS } from './whats-in-the-game';
import { V115_LABEL } from './docked-panel';
// </imports>
// ============================================================================
// SECTION 20BO: V11.0 FIND ANYTHING FIXES — WORD STARTS, EVERYDAY WORDS, ONE LABEL TABLE, CTRL+K IN HELP (UX-3)
// ============================================================================
// a. A word of the query matches only at the start of a word (of the title, the key in words, where it lives, its keywords); a
//    squashed key ("findanythingenabled") matches only from its start. "tent" no longer finds persisTENT, "rain" no longer bRAIN.
// b. Everyday words: easy / hard / difficulty → Rival difficulty; speed / fast / slow → Rival turn speed; music / mute → Sound;
//    restart / new game / new match / exit → Leave match and Main menu; theme / dark mode → Look; days → Game length;
//    hint → How much help. The 12 Essentials are results of their own.
// c. One label table (v113SettingLabel) for the layered rows and Find Anything: the game's own labels, and labels written for the
//    329 settings that had none (V113_SETTING_LABELS).
// d. The Help window lists Ctrl/⌘+K while Find Anything is on.
// With the layered Settings on, a setting's result opens its new home. Off, every result opens where it did after UX-2.
// ============================================================================

/** Labels for the settings that had none of their own (329: their title was the key turned into words). Written for players; "AI", never "Ai". */
export const V113_SETTING_LABELS: Readonly<Record<string, string>> = {
  opponentGenomeId: "Tuned champion opponent",
  actionPointConsumptionSettings: "Action point costs",
  survivalMechanicsEnabled: "Survival mechanics (territories)",
  dailySupplyConsumptionRate: "Daily supply use (territories)",
  forcedRetreatEnabled: "Forced retreat (territories)",
  aiMaxActionsPerTurn: "Rival's actions per turn (maximum)",
  allowActionOverride: "Allow action overrides",
  overrideCost: "Override base cost",
  doubleOrNothingEnabled: "Double-or-nothing wagers",
  investmentsEnabled: "Regional investments",
  equipmentShopEnabled: "Equipment shop (gear with lasting bonuses)",
  sabotageEnabled: "Sabotage actions",
  aiUsesMarketModifiers: "AI follows market price swings",
  aiWinConditionSpendingEnabled: "AI spends toward the win condition",
  aiRegionsMajorityRushEnabled: "AI region majority rush",
  teammatePerformanceSyncEnabled: "AI teammates share how they perform",
  overseerAutoResolveThreshold: "Overseer settles conflicts on its own above",
  aiDeterministicSeed: "AI random seed",
  worldRngSeed: "World random seed",
  aiReplayMaxEvents: "Replay recording: maximum events",
  aiReplayPolicy: "Replay reconstruction policy",
  replaySmartCheckpointsEnabled: "Smart checkpoints in replays",
  replayTurningPointDetectionEnabled: "Find turning points in replays",
  replayDeterministicValidationEnabled: "Check that replays reproduce exactly",
  replayWhatIfBranchingEnabled: "What-if branches in replays",
  replayDeveloperDiagnosticsEnabled: "Developer diagnostics in replays",
  replayAutoOpenAtMatchEnd: "Open the Replay Studio at match end",
  replayDetailLevel: "How much detail replays keep",
  aiEngineVersion: "Rival AI engine version",
  aiPersonalityVariance: "How much the rival's personality varies",
  aiGrandTourPriority: "How much the rival chases the Grand Tour",
  aiMarketModifierAwareness: "How closely the rival watches market modifiers",
  aiSpecialAbilityPriority: "How often the rival uses special abilities",
  aiWinConditionSpendingStrength: "How hard the rival spends toward the goal",
  aiRegionRushIntensity: "How hard the rival rushes for regions",
  aiSabotagePriority: "How much the rival favours sabotage",
  aiInvestmentPriority: "How much the rival favours investments",
  aiEquipmentPurchasePriority: "How much the rival favours buying equipment",
  aiNegotiationParticipationWeight: "How willing the rival is to negotiate",
  aiNegotiationValuationWeight: "How the rival values negotiation offers",
  teammatePerformanceSyncStrength: "How strongly AI teammates share how they perform",
  aiStrategyLabEnabled: "Use the AI Strategy Lab",
  aiStrategyLabScope: "AI Strategy Lab applies to",
  playerTeammateAiPreset: "Your AI teammate preset",
  opponentAiPreset: "Rival AI preset",
  aiEvaluationFactors: "What the rival weighs when it decides",
  adaptiveAiPatternMemoryStrength: "How long adaptive AI remembers your patterns",
  adaptiveAiRubberBandingStrength: "How strongly adaptive AI catches up",
  advancedLoansAccessMode: "Who can use advanced loans",
  loanEventsEnabled: "Random loan events",
  earlyRepaymentEnabled: "Early loan repayment",
  loanRefinancingEnabled: "Allow loan refinancing",
  defaultPenaltyMultiplier: "Loan default penalty multiplier",
  interestAccrualRate: "Loan interest accrual rate",
  maxSimultaneousLoans: "Maximum loans at once",
  loanTierUnlockSpeedMultiplier: "Loan tier unlock speed",
  aiLoanRiskWeight: "How much loan risk worries the rival",
  aiLoanRepaymentPriority: "How quickly the rival repays loans",
  aiLoanRefinancingWeight: "How readily the rival refinances loans",
  aiLoanEmergencyOnly: "AI takes emergency loans only",
  adaptiveAiNetWorthThreshold: "Adaptive AI net-worth trigger",
  adaptiveAiLevelDifference: "Adaptive AI level-gap trigger",
  adaptiveAiChallengeDifference: "Adaptive AI challenge-gap trigger",
  adaptiveAiConsecutiveDays: "Adaptive AI days in a row before it reacts",
  adaptiveAiMaxDifficulty: "Adaptive AI difficulty ceiling",
  adaptiveAiAggressionMultiplier: "Adaptive AI: extra aggression",
  adaptiveAiPatternLearning: "Adaptive AI learns your patterns",
  adaptiveAiRubberBanding: "Adaptive AI catch-up (rubber-banding)",
  adaptiveAiAffectedModes: "Adaptive AI: game modes it affects",
  adaptiveAiTeamComebackStrength: "How hard an AI team fights back when behind",
  adaptiveAiTriggerSensitivity: "How soon adaptive AI kicks in",
  adaptiveAiSupportFocus: "Adaptive AI: focus on helping teammates",
  adaptiveAiEconomyRecoveryBias: "Adaptive AI: lean toward rebuilding its economy",
  adaptiveAiDisruptionBias: "Adaptive AI: lean toward disrupting you",
  adaptiveAiShowDecisionTransparency: "Adaptive AI: link to decision transparency",
  adaptiveAiShowActiveModifiers: "Show which adaptive AI boosts are active",
  opponentModelDecayRate: "How fast old reads of your moves fade",
  opponentModelWeight: "Opponent model scoring weight",
  opponentThreatWeightsEnabled: "Opponent threat weights per win condition",
  rivalDossierPanelEnabled: "Rival intelligence dossier panel",
  settingPriorityMode: "Priority Resolution mode",
  maxConcurrentHighInfluenceSettings: "Maximum high-influence settings at once",
  conflictResolutionStrength: "How firmly priority conflicts are resolved",
  deprioritizeLowImpactSettings: "Deprioritise low-impact settings",
  priorityTransparencyEnabled: "Explain how priority conflicts were resolved",
  manualPriorityWeights: "Manual major-system weights",
  decisionTransparencyViewMode: "Decision Transparency: view",
  decisionTransparencyMaxHistoryRetained: "Decision transparency history kept",
  decisionTransparencyTimelineLength: "Decision Transparency: decisions kept on the timeline",
  decisionTransparencySamplingDensity: "Decision Transparency: how many decisions are sampled",
  decisionTransparencyPanelDensity: "Decision Transparency: panel spacing",
  decisionTransparencyDefaultGroupView: "Decision Transparency: grouping shown first",
  decisionTransparencyMaxVisibleAiCards: "Decision transparency: AI cards shown",
  decisionTransparencyPerAiTimelineDensity: "Decision Transparency: spacing of each AI's timeline",
  decisionTransparencyPerAiTimelineLength: "Decision Transparency: length of each AI's timeline",
  scenarioEngineV73Enabled: "Scenario engine (V7.3)",
  customScenarioBuilderEnabled: "Scenario builder (your own scenarios)",
  dynamicCrisisChainsEnabled: "Crisis chains",
  campaignEngineEnabled: "Campaign chapters",
  narrativeEngineEnabled: "Story decisions (Narrative Engine)",
  publicStabilityEnabled: "Public stability meter",
  nationalEventsEnabled: "Country-wide events",
  careerProgressionEnabled: "Career levels and unlocks",
  achievementsEnabled: "Achievements and badges",
  aiRivalryEnabled: "AI rivalry and diplomacy",
  winConditionTieBreakers: "Tie-breaker order",
  allowCashOut: "Allow cashing out region positions",
  playerIntentOnboardingEnabled: "Onboarding hints",
  playerIntentOnboardingDismissed: "Dismissed onboarding cards (kept by the game)",
  guidedLearning: "Guided Learning progress",
  v93ContentEnabled: "Dynamic situations (contracts, decisions, events, crises)",
  autoModeDiagnosticsDrawerOpen: "Diagnostics drawer stays open",
  infrastructureEnabled: "Infrastructure (master switch)",
  deferredTransactions: "Changes waiting for the next match",
  aiDifficulty: "Rival difficulty (settings copy, unused)",
  gameActivityLedgerPreserveBookmarks: "Activity Ledger: keep bookmarks when pruning",
  gameActivityLedgerPreserveRootCausal: "Activity Ledger: keep root causes when pruning",
  rivalTurnPace: "Rival turn speed",
  classicStickyToasts: "Classic sticky notifications",
  v93StartingPackage: "Starting package",
  v93RegionalOpening: "Regional opening",
  v93ContentThemes: "Content themes",
  v93ContractAbundance: "Contract abundance",
  v93CrisisIntensity: "Crisis intensity",
  v93RareEventFrequency: "Rare event frequency",
  v93RecentRare: "Recent rare events (kept by the game)",
  playerIntentExplainRoutineActions: "Explain every Co-Pilot action",
  playerIntentExplainMode: "Explanations of Co-Pilot moves",
  teamModeAiDifficultyPreset: "Team Mode difficulty",
  friendlyTeamAiPreset: "Friendly teammate AI",
  enemyTeamAiPreset: "Enemy team AI",
  teamAiOverridePolicy: "Enemy team override policy",
  friendlyAiOverridePolicy: "Friendly teammate override policy",
  teamAiOverrideMaxPerActorPerDay: "Overrides per player per day (maximum)",
  teamAiOverrideMaxPerTeamPerDay: "Overrides per team per day (maximum)",
  teamAiOverrideBaseCostMultiplier: "Override cost multiplier",
  teamAiOverrideMinimumDecisionScore: "Override minimum decision score",
  teamAiOverrideMinimumCashReserve: "Override minimum cash reserve",
  teamActionBankEnabled: "Shared action bank",
  teamActionBankBonusActionsPerDay: "Action bank bonus actions per day",
  teamActionBankDistributionMode: "Action bank distribution",
  teamActionBankReserveActions: "Action bank reserve (kept unless urgent)",
  teamActionBankMaxDrawsPerActorPerDay: "Action bank draws per player per day (maximum)",
  teamActionBankTransparencyEnabled: "Action bank transparency",
  teamAiMaxLentActionsPerActorPerDay: "Actions lent per player per day (maximum)",
  teamAiMaxReceivedActionsPerActorPerDay: "Actions received per player per day (maximum)",
  teamAiActionLendingMinimumValueGain: "Action lending minimum value gain",
  teamAiActionLendingRequiresCommittedPlan: "Action lending needs a committed plan",
  teamAiActionLendingTransparencyEnabled: "Action lending transparency",
  teamAiPlanCommitmentEnabled: "Team plans",
  teamAiPlanCommitmentStrength: "Team plan commitment strength",
  teamAiPlanReevaluationFrequency: "Team plan re-evaluation (days)",
  teamAiPlanInterruptionSensitivity: "Team plan interruption sensitivity",
  teamAiPlanTransparencyEnabled: "Team plan transparency",
  friendlyAiRespectPlayerReservations: "Friendly AI respects your reservations",
  friendlyAiMayRequestReservedResource: "Friendly AI may ask for a reserved resource",
  teamAiThreatTargetingEnabled: "Threat targeting",
  teamAiThreatTargetingStrength: "Threat targeting strength",
  teamAiThreatReevaluationFrequency: "Threat re-evaluation (turns)",
  teamAiThreatFocusDuration: "Threat focus duration (turns)",
  teamAiMayTargetFriendlyAiTeammate: "Threat targeting may target a friendly AI teammate",
  teamAiEndgameAccelerationEnabled: "Endgame acceleration",
  teamAiEndgameStartPercent: "Endgame acceleration starts at (share of the match)",
  teamAiEndgameOverrideBias: "Endgame override bias",
  teamAiEndgameCashConversionStrength: "Endgame cash conversion strength",
  teamAiEmergencyActionsEnabled: "Emergency actions",
  teamAiEmergencyActionCooldownDays: "Emergency action cooldown (days)",
  teamAiEmergencyActionsPerGame: "Emergency action uses per match",
  teamAiEmergencyActionStrength: "Emergency action strength",
  teamAiEmergencyActionsForFriendlyTeam: "Emergency actions for the friendly team",
  teamAiEmergencyActionsForEnemyTeam: "Emergency actions for the enemy team",
  teamInitiativeEnabled: "Team initiative points",
  teamInitiativeMaximum: "Most initiative a team can hold",
  teamInitiativeGainMultiplier: "How fast teams gain initiative",
  teamInitiativeDecayEnabled: "Unused initiative fades",
  teamInitiativeVisibleToPlayer: "Show team initiative",
  teamComboBonusesEnabled: "Bonuses for team combo moves",
  teamComboBonusStrength: "Combo bonus strength",
  teamComboWindowActions: "Combo window (actions)",
  teamAiReservationTransparencyEnabled: "Reservation transparency",
  teamAiThreatTargetingTransparencyEnabled: "Threat targeting transparency",
  teamAiEndgameAccelerationTransparencyEnabled: "Endgame acceleration transparency",
  teamAiEmergencyActionsTransparencyEnabled: "Emergency action transparency",
  teamInitiativeTransparencyEnabled: "Show team initiative details",
  teamComboBonusesTransparencyEnabled: "Combo bonus transparency",
  automaticCashLockingEnabled: "Automatic cash locking (vault)",
  vaultProtectionMode: "Cash vault protection mode",
  vaultMilestoneSizeMultiplier: "Vault milestone size",
  vaultMinimumWorkingCash: "Cash kept outside the vault",
  vaultCountProtectedCashTowardVictory: "Vault cash counts toward victory",
  vaultTransparencyEnabled: "Show cash vault details",
  teamOsEnemyEnabled: "Team OS for the enemy team",
  teamOsFullInspectionEnabled: "Team OS full inspection (debug)",
  economyRecoveryTarget: "Economy governor recovery target",
  economyMinimumChallengeProbability: "Economy governor minimum challenge odds",
  economyEndgameCashConversionEnabled: "Economy governor endgame cash conversion",
  economyGovernorTransparencyEnabled: "Show Economy Governor decisions",
  teamAiGovernorRestrictionDetectionEnabled: "Governor restriction detection",
  teamAiGovernorRestrictionTransparencyEnabled: "Governor restriction transparency",
  teamAiProductiveRecoveryLadderEnabled: "Productive recovery ladder",
  teamAiGovernorAutomaticExceptionsEnabled: "Governor automatic exceptions",
  teamAiGovernorExceptionConsecutiveTurnsThreshold: "Governor exception: restricted turns in a row",
  teamAiGovernorExceptionMaxReserveBreach: "Governor exception: maximum reserve breach",
  teamAiGovernorExceptionMinProbability: "Governor exception: minimum success odds",
  teamAiGovernorExceptionMinEvRatio: "Governor exception: minimum expected-value ratio",
  teamAiGovernorExceptionMaxCost: "Governor exception: maximum cost",
  teammatePerformanceSync2Enabled: "Teammate performance sync 2.0",
  teammatePerformanceSync2Strength: "Performance sync 2.0 strength",
  teammatePerformanceSync2StrategyLearningEnabled: "Performance sync 2.0 strategy learning",
  teammatePerformanceSync2ChallengeExpertiseEnabled: "Performance sync 2.0 challenge expertise",
  teammatePerformanceSync2ChallengeExpertiseMaxBonus: "Challenge expertise maximum bonus",
  guaranteedRecoveryProtocolEnabled: "Guaranteed recovery for a struggling AI teammate",
  guaranteedRecoveryMinimumChallengeProbability: "Guaranteed recovery minimum challenge odds",
  teammatePerformanceSync2TransparencyEnabled: "Performance sync 2.0 transparency",
  teammatePerformanceSyncAssistScope: "Performance sync assist scope",
  governorCategoryPolicy: "Economy Governor: spending by category",
  teamDifficultyOverrides: "Per-team difficulty overrides",
  teammatePerformanceSyncMomentumEnabled: "Performance sync momentum",
  teammatePerformanceSyncExpertiseDecayEnabled: "Performance sync expertise decay",
  teammatePerformanceSyncExpertiseDecayRate: "Expertise decay rate",
  parallelAiPlanningSabotageCoordinationEnabled: "Parallel planning: coordinate sabotage",
  parallelAiPlanningTransparencyEnabled: "Parallel planning transparency",
  teamAiActionSequencesEnabled: "Teammate action sequences",
  aiActionApprovalEnabled: "Approve AI teammates' actions",
  actionRequirementsEnabled: "Requirements before actions run",
  actionRequirementGroups: "Action requirement rules",
  actionRequirementsTransparencyEnabled: "Action requirement transparency",
  aiActionApprovalMode: "Which AI actions need approval",
  aiActionApprovalSelectedTypes: "AI actions that need approval",
  aiActionApprovalHighRiskThresholds: "High-risk thresholds for approval",
  aiActionApprovalTeammateOverrides: "Approval rules per teammate",
  aiActionApprovalRejectionOutcome: "When you reject an AI action",
  aiActionApprovalTransparencyEnabled: "Explain AI action approvals",
  aiActionApprovalAutoRulesEnabled: "Automatic approval rules",
  aiActionApprovalAutoRules: "Automatic approval rule values",
  teamAiActionSequencesTransparencyEnabled: "Action sequence transparency",
  teamAiSequenceInterruptsEnabled: "Action sequences can be interrupted",
  teamAiPhaseSequenceSwitchingEnabled: "Action sequences switch with the match phase",
  notificationSettings: "Notification size and layout",
  notificationClearShortcut: "Clear-notifications shortcut",
  teamTreasuryEnabledForFriendlyTeam: "Team treasury for the friendly team",
  teamTreasuryEnabledForEnemyTeam: "Team treasury for the enemy team",
  teamTreasuryShowInUi: "Show the team treasury",
  teamTreasuryShowTransactions: "Show treasury transactions",
  teamTreasuryAllowManualContributions: "Allow manual treasury contributions",
  teamTreasuryAllowProtectedCashContribution: "Allow contributing vault-protected cash",
  teamAiTreasuryContributionEnabled: "AI teammates contribute to the treasury",
  treasuryAutomaticContributionEnabled: "Automatic treasury contributions",
  treasuryAutomaticContributionPolicy: "Automatic contribution shares",
  teamTreasuryMaxAutoContributionPerActorPerDay: "Automatic contribution per player per day (maximum)",
  teamTreasuryMinPersonalCashRemaining: "Minimum personal cash left after contributing",
  teamTreasuryMinContributionAmount: "Minimum contribution amount",
  teamTreasuryContributionCooldownDays: "Contribution cooldown (days)",
  teamTreasuryDisableContributionDuringRecovery: "No contributions during recovery",
  teamTreasuryReserve: "Team treasury: cash held in reserve",
  teamTreasuryDynamicReserveEnabled: "Dynamic treasury reserve",
  teamTreasuryAllowHumanFundingRequests: "You can request treasury funding",
  teamTreasuryAllowAiFundingRequests: "AI teammates can request treasury funding",
  teamTreasuryAllowRequestsAtZeroCash: "Funding requests allowed at zero cash",
  teamTreasuryEmergencyOperatingTarget: "Treasury emergency operating target",
  teamTreasuryMaxWithdrawalPerRequest: "Treasury withdrawal per request (maximum)",
  teamTreasuryMaxWithdrawalPerActorPerDay: "Treasury withdrawal per player per day (maximum)",
  teamTreasuryRequireApprovalForFriendlyAiWithdrawals: "Approve friendly AI withdrawals",
  teamTreasuryAllowPartialApproval: "Allow partial approval of requests",
  teamTreasuryRequireIntendedAction: "Requests must name the intended action",
  teamTreasuryReturnUnusedRestrictedFunds: "Return unused restricted funds",
  teamTreasuryRequestCooldownDays: "Funding request cooldown (days)",
  teamAiTreasuryRequestsEnabled: "AI teammates make treasury requests",
  countTeamTreasuryTowardVictory: "Treasury counts toward victory",
  teamAiStrategicCommandMaxSpendingPercent: "Strategic command maximum spending",
  teamAiStrategicCommandTreasuryAllocationCap: "Strategic command treasury allocation cap",
  teamAiStrategicCommandOverrideBias: "Strategic command override bias",
  teamAiStrategicCommandEnabledForFriendlyTeam: "Strategic command for the friendly team",
  teamAiStrategicCommandEnabledForEnemyTeam: "Strategic command for the enemy team",
  teamAiStrategicCommandInterventionsEnabled: "Strategic command interventions",
  teamAiAdaptiveOverseerEnabled: "Adaptive team AI overseer",
  teamAiAdaptiveOverseerAuthorityMode: "Overseer authority mode",
  teamAiOverseerShowStatusCard: "Show the overseer status card",
  teamAiOverseerTransparencyEnabled: "Overseer transparency",
  teamAiOverseerDashboardEnabled: "Overseer dashboard",
  teamAiSafeModeEnabled: "Safe mode auto-trigger",
  teamAiSafeModeRestrictedActorThreshold: "Safe mode: restricted players threshold",
  teamAiStrategicCommandPersonality: "Strategic command personality",
  teamAiAdaptiveOverseerPersonality: "Overseer personality",
  teamAiAdaptiveOverseerComebackEnterPercent: "Overseer comeback mode: enter at",
  teamAiAdaptiveOverseerComebackExitPercent: "Overseer comeback mode: exit at",
  teamAiAdaptiveOverseerProtectLeadEnterPercent: "Overseer protect-the-lead: enter at",
  teamAiAdaptiveOverseerProtectLeadExitPercent: "Overseer protect-the-lead: exit at",
  teamAiAdaptiveOverseerRecoveryRestrictedTurnsThreshold: "Overseer recovery mode: restricted turns",
  teamAiAdaptiveOverseerMinimumStrategyDurationDays: "Overseer minimum strategy duration (days)",
  overseerWinConditionCounterStrategyEnabled: "Overseer win-condition counter-strategies",
  teamAiAuditorSystemEnabled: "AI operations auditor",
  teamAiAuditorModeForFriendlyTeam: "Auditor mode for the friendly team",
  teamAiAuditorModeForEnemyTeam: "Auditor mode for the enemy team",
  teamAiAuditorShowStatusCard: "Show the auditor status card",
  teamAiAuditorDashboardEnabled: "Auditor dashboard",
  teamAiAuditorAutomaticRecoveryMinConfidence: "Auditor automatic recovery minimum confidence",
  teamAiAuditorAutomaticRecoveryMaxPerDay: "Auditor automatic recoveries per day (maximum)",
  teamAiAuditorSafeModeEnabled: "Auditor safe mode",
  teamAiAuditorSafeModeEscalatedIncidentThreshold: "Auditor safe mode: escalated incidents threshold",
  aiAlgorithmBuilderEnabled: "Build your own AI algorithm",
  aiAlgorithmBuilderDefaultEditorMode: "AI algorithm builder editor mode",
  aiEffectivenessBlunderThresholdRoi: "AI effectiveness: return below which a move is a blunder",
  aiTacticalIntelligence: "Rival's tactical intelligence",
  aiEconomicCheats: "AI economic advantages",
  projectedOutcomeEnabled: "Show projected outcomes",
  projectedOutcomeMode: "How outcomes are projected",
  deterministicMode: "Adaptive AI: deterministic mode",
  humanGovernanceVetoEnabled: "You can veto team decisions",
  teamGovernanceModeOverrides: "Governance mode per team",
  governanceMemberVoteWeight: "Weight of each member's vote",
  governanceVoteThreshold: "Governance vote approval threshold",
  governanceConsensusThreshold: "Votes needed for team consensus",
  governanceVetoUsesPerMatch: "Governance vetoes per match",
  governanceWeightSettings: "Governance weights (leader, consensus, risk)",
  defaultGuardianOpeningStyle: "Guardian opens as",
  showGuardianFloatingButton: "Guardian floating button",
  enableGuardianSidePanelAccess: "Guardian side panel access",
  hideGuardianFloatingButtonWhileCenterOpen: "Hide the Guardian button while its centre is open",
  hideGuardianFloatingButtonWhileAnotherBlockingModalOpen: "Hide the Guardian button behind other windows",
  guardianFloatingPosition: "Guardian button position",
  allowGuardianFloatingButtonDragging: "Allow dragging the Guardian button",
  rememberGuardianFloatingPosition: "Remember the Guardian button position",
  coPilotSettings: "Co-Pilot options",
  guardianAiSettings: "Guardian AI options",
  commandCenterSettings: "AI Command Center settings",
  strategyPlannerSettings: "Strategy Planner options",
  smartSettingsProfile: "Smart settings profile (kept by the game)",
  presetSettings: "Interface layout preset options"
};

const V113_ACRONYMS: ReadonlyArray<[RegExp, string]> = [[/\bAi\b/g, 'AI'], [/\bUi\b/g, 'UI'], [/\bUx\b/g, 'UX'], [/\bRng\b/g, 'RNG'], [/\bRoi\b/g, 'ROI'], [/\bOs\b/g, 'OS'], [/\bId\b/g, 'ID'], [/\bAp\b/g, 'AP'], [/\bEv\b/g, 'EV']];
/** "Ai pipeline" → "AI pipeline" (whole words only). */
export function v113FixAcronyms(text: string): string { return V113_ACRONYMS.reduce((s, [re, rep]) => s.replace(re, rep), String(text || '')); }
/** The one label of a setting, shared by the layered rows and Find Anything: a written label, else the label the game already gives it. */
export function v113SettingLabel(key: string): string {
  if (key === 'findAnythingEnabled') return V110_FIND_LABEL;
  if (key === 'settingsLayersEnabled') return V113_LABEL;
  if (key === 'dockedPanelEnabled') return V115_LABEL; // V11.0 (SECTION 20BR)
  const ux4 = V114_SETTING_LABELS[key]; // V11.0 (SECTION 20BP): UX-4's entries come first (the twins, the two key-titled settings, the new switch, the eight feature names)
  if (ux4) return ux4;
  const own = V113_SETTING_LABELS[key];
  if (own) return own;
  const given = SIMPLE_SETTINGS.find(row => row.key === key)?.label || SETTINGS_HUB_FIELD_META[key]?.label
    || SMART_CONTROLLABLE_SETTINGS_REGISTRY.find(row => row.key === key)?.label || V110_SETTING_LABELS[key];
  if (given) return v113FixAcronyms(given.replace(/\s+/g, ' ').trim());
  const words = v110KeyWords(key).replace(/ enabled$/, '');
  return v113FixAcronyms(words ? words.charAt(0).toUpperCase() + words.slice(1) : key);
}

// ---- a. Word starts --------------------------------------------------------------------------------------------------------------------------
interface V113EntryText { title: string; key: string; keyWords: string; where: string; all: string }
const V113_ENTRY_TEXT = new WeakMap<V110FindEntry, V113EntryText>();
function v113EntryText(entry: V110FindEntry): V113EntryText {
  const cached = V113_ENTRY_TEXT.get(entry);
  if (cached) return cached;
  const title = v110Normalize(entry.title);
  const key = entry.settingKey ? entry.settingKey.toLowerCase() : '';
  const keyWords = entry.settingKey ? v110KeyWords(entry.settingKey) : '';
  const where = v110Normalize(entry.where);
  const text: V113EntryText = { title, key, keyWords, where, all: ` ${title} ${keyWords} ${where} ${entry.keywords} ` };
  V113_ENTRY_TEXT.set(entry, text);
  return text;
}
/** True when `token` starts a word of `text`. */
export function v113WordStart(text: string, token: string): boolean { return text.startsWith(token) || text.includes(` ${token}`); }
/** The score of one entry: 0 unless every word of the query starts a word of the entry, or the query is the start of its key. */
export function v113ScoreEntry(entry: V110FindEntry, q: string, tokens: readonly string[], compact: string): number {
  if (!q) return 0;
  const t = v113EntryText(entry);
  const keyHit = Boolean(t.key) && compact.length >= 3 && t.key.startsWith(compact);
  const wordsHit = tokens.every(token => t.all.includes(` ${token}`));
  if (!keyHit && !wordsHit) return 0;
  let score = 1;
  if (t.key && (compact === t.key || q === t.keyWords)) score += 1000;
  else if (keyHit && !tokens.every(token => v113WordStart(t.title, token))) score += 30; // the key counts when the words of the title do not already
  if (t.title === q) score += 900;
  else if (t.title.startsWith(q)) score += 500;
  else if (t.title.includes(` ${q}`)) score += 200;
  tokens.forEach(token => {
    if (v113WordStart(t.title, token)) score += 80;
    else if (t.keyWords && v113WordStart(t.keyWords, token)) score += 30;
    if (v113WordStart(entry.keywords, token)) score += 15;
    if (v113WordStart(t.where, token)) score += 3;
  });
  return score;
}

// ---- b. Everyday words --------------------------------------------------------------------------------------------------------------------------
export const V113_FIND_SYNONYMS: ReadonlyArray<{ words: readonly string[]; targets: readonly string[] }> = [
  { words: ['easy', 'easier', 'hard', 'harder', 'hardest', 'difficulty', 'difficult', 'tougher'], targets: ['essential:rival_difficulty'] },
  { words: ['speed', 'fast', 'faster', 'slow', 'slower'], targets: ['essential:rival_turn_speed'] },
  { words: ['music', 'mute', 'unmute', 'audio', 'volume'], targets: ['essential:sound'] },
  { words: ['restart', 'new game', 'new match', 'exit', 'quit', 'start over'], targets: ['action:leave_match', 'screen:main_menu'] },
  { words: ['theme', 'dark mode', 'light mode', 'dark', 'colours', 'colors'], targets: ['essential:look'] },
  { words: ['days', 'how long', 'match length'], targets: ['essential:game_length'] },
  { words: ['hint', 'hints', 'tips', 'tutorial'], targets: ['essential:how_much_help'] },
];
/** The results an everyday word stands for. A word counts when the query is it, holds it as a whole word, or (4 letters or more) is its start. */
export function v113SynonymTargets(query: string): string[] {
  const q = v110Normalize(query);
  if (!q) return [];
  const out: string[] = [];
  const padded = ` ${q} `;
  V113_FIND_SYNONYMS.forEach(s => {
    if (s.words.some(w => padded.includes(` ${w} `) || (q.length >= 4 && w.startsWith(q)))) s.targets.forEach(t => { if (!out.includes(t)) out.push(t); });
  });
  return out;
}
export const V113_SYNONYM_BOOST = 850;

// ---- The 12 Essentials as results ---------------------------------------------------------------------------------------------------------------
/** Where each Essentials choice is in the classic Settings (Find Anything opens it there while the layered view is off). */
export const V113_ESSENTIAL_CLASSIC_ROUTES: Readonly<Record<string, V110FindRoute>> = {
  experience: { kind: 'settings', tab: 'home' },
  how_to_win: { kind: 'settings', tab: 'quickSetup', section: 'quickSetup.core', field: 'winCondition' },
  game_length: { kind: 'settings', tab: 'quickSetup', section: 'quickSetup.core', field: 'totalDays' },
  actions_per_day: { kind: 'settings', tab: 'gameplay', section: 'gameplay.actionLimits', field: 'actionLimitsEnabled' },
  rival_difficulty: { kind: 'settings', tab: 'quickSetup', section: 'quickSetup.core', field: 'aiDifficulty' },
  keep_safe: { kind: 'settings', tab: 'gameplay', section: 'gameplay.v99', field: 'matchRecoveryEnabled' },
  how_much_help: { kind: 'layer', layer: 'intelligence', anchor: '#v9-intel-learn' },
  rival_turn_speed: { kind: 'settings', tab: 'gameplay', section: 'gameplay.v99', field: 'rivalTurnPace' },
  look: { kind: 'settings', tab: 'interfaceAcc', section: 'interface.appearance' },
  text_size: { kind: 'settings', tab: 'interfaceAcc', section: 'interface.accessibility', field: 'v101-text-scale-label' },
  motion: { kind: 'settings', tab: 'interfaceAcc', section: 'interface.mapSound', field: 'reducedMotion' },
  sound: { kind: 'settings', tab: 'interfaceAcc', section: 'interface.mapSound', field: 'soundEnabled' },
};
/** One result per Essentials choice (they are listed after every other entry; their order is fixed). */
export function v113EssentialEntries(firstOrder: number): V110FindEntry[] {
  return V113_ESSENTIALS.map((e, i) => {
    const route = V113_ESSENTIAL_CLASSIC_ROUTES[e.id];
    const keys = e.keys.filter(k => !k.startsWith('(') && !k.includes('.'));
    return {
      id: `essential:${e.id}`, kind: 'essential' as V110FindKind, title: e.title, where: v110RouteWhere(route),
      route, keywords: v110Normalize(`${e.title} essentials ${e.help} ${keys.map(k => `${v113SettingLabel(k)} ${v110KeyWords(k)}`).join(' ')}`),
      ...(route.kind === 'layer' ? { needs: { match: true } } : {}), order: firstOrder + i,
    };
  });
}

// ---- With the layered Settings on, a setting opens its new home -------------------------------------------------------------------------------
/** The classic tab nearest each group (where "Classic tabs" lands, and the tab a layered result opens on when its home is not a hub section). */
export const V113_GROUP_TAB: Readonly<Record<V113GroupId, SettingsHubTabId>> = { essentials: 'home', match: 'gameplay', rival: 'aiTeams', teams: 'aiTeams', help: 'interfaceAcc', tools: 'replayDiag' };
/** The result as the layered view shows it (unchanged while the layered view is off, and for internal state). */
export function v113LayeredEntry(entry: V110FindEntry, settings: { readonly settingsLayersEnabled?: unknown } | null | undefined): V110FindEntry {
  if (!v113LayersOn(settings)) return entry;
  if (entry.kind === 'essential') {
    const id = entry.id.replace(/^essential:/, '');
    return { ...entry, where: 'Settings › ⭐ Essentials', route: { kind: 'settings', tab: 'home', field: `v113-essential-${id}` }, needs: undefined };
  }
  if (entry.kind === 'setting' && entry.settingKey) {
    const key = entry.settingKey;
    const home = v113HomeOf(key);
    const group = v113GroupOfHome(home);
    if (!home || !group || home === 'v113.internal') return entry;
    const meta = v113GroupMeta(group);
    const section = isV113PseudoId(home) ? undefined : home;
    const tab = section ? (SETTINGS_HUB_SECTION_INDEX.find(s => s.id === section)?.tab || V113_GROUP_TAB[group]) : V113_GROUP_TAB[group];
    const where = `Settings › ${meta.icon} ${meta.label}${home === 'v113.essentials' ? '' : ` › ${v113HomeTitle(home)}`}${v113Inactive(key) ? ' (Show inactive)' : ''}`;
    const route: V110FindRoute = home === 'v113.essentials'
      ? { kind: 'settings', tab: 'home', field: key }
      : section ? { kind: 'settings', tab, section, field: key } : { kind: 'settings', tab, field: key };
    return { ...entry, where, route, needs: undefined };
  }
  if (entry.kind === 'section' && entry.sectionId) {
    const id = entry.sectionId;
    if (V113_DISSOLVED_SECTIONS.includes(id)) return { ...entry, where: 'Settings › each of its settings now has its own home' };
    const group = V113_SECTION_GROUP[id];
    return group ? { ...entry, where: `Settings › ${v113GroupMeta(group).icon} ${v113GroupMeta(group).label}` } : entry;
  }
  return entry;
}

// ---- d. Ctrl/⌘+K in the Help window -------------------------------------------------------------------------------------------------------------
/** The key the Help window shows for Find Anything (the window prints keys in capitals: CTRL/⌘+K). */
export const V113_FIND_HELP_KEY = 'ctrl/⌘+k';
/** The shortcut list the Help window shows: the classic list, plus Ctrl/⌘+K while Find Anything is on. */
export function v113HelpShortcuts(settings: { readonly findAnythingEnabled?: unknown } | null | undefined): typeof KEYBOARD_SHORTCUTS {
  if (!v110FindAnythingOn(settings)) return KEYBOARD_SHORTCUTS;
  const withFind = { ...KEYBOARD_SHORTCUTS, [V113_FIND_HELP_KEY]: { action: 'findAnything', label: V110_FIND_LABEL, description: 'One search box for every action, screen, setting, shortcut and LAB card' } };
  return withFind;
}


// ---- Suite v113sl ------------------------------------------------------------------------------------------------------------------------

