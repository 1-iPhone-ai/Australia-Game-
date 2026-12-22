// <imports> written by `npm run imports`: do not edit this block
// </imports>
//   whatsInTheGameEnabled  boolean, false  NEW (UX-4), profile setting. Off = the game as V11.0 delivered it after UX-3.
export type V114BooleanSettingKey = 'whatsInTheGameEnabled';

export const V114_SETTING_KEYS: readonly V114BooleanSettingKey[] = ['whatsInTheGameEnabled'];

/** The V11.0 suites added by UX-4. */
export const V114_SUITE_IDS: readonly string[] = ['v114wg'];

export function isV114SettingKeyName(key: unknown): boolean {
  return typeof key === 'string' && (V114_SETTING_KEYS as readonly string[]).includes(key);
}

/** The two pairs that shared one label before UX-4 (each pair now has two). */
export const V114_TWINS: ReadonlyArray<readonly [string, string]> = [['teamBrainTravelDisciplineEnabled', 'teamBrainTravelDiscipline'], ['conflictControlEnabled', 'conflictControlSettings']];

/** The two settings whose title was still the key in words ("Auto Mode Enabled", "Directive Budget Enabled"). */
export const V114_KEY_TITLED: readonly string[] = ['autoModeEnabled', 'directiveBudgetEnabled'];

/** The map's 101 cards (§7 "card:"), each with the switch keys it covers (generated from V11.0_UX_MAP.md; v114wg walks it). */
export const V114_MAP_CARDS: ReadonlyArray<readonly [string, readonly string[]]> = [
  ["Challenge approaches", ["challengeApproachesEnabled"]], ["More challenges", ["expandedChallengeContentEnabled"]], ["Procedural challenges", ["proceduralChallengesEnabled"]],
  ["Dynamic wagers", ["dynamicWagerEnabled"]], ["Double or Nothing", ["doubleOrNothingEnabled"]], ["Equipment Shop", ["equipmentShopEnabled"]],
  ["Regional Investments", ["investmentsEnabled"]], ["Sabotage", ["sabotageEnabled"]], ["Bank loans", ["advancedLoansEnabled"]],
  ["Negotiations", ["negotiationMode"]], ["Regional contracts", ["regionalContractsEnabled"]], ["State infrastructure", ["stateInfrastructureEnabled", "infrastructureEnabled"]],
  ["Expeditions & relics", ["expeditionsRelicsEnabled", "expeditionModeEnabled"]], ["External territories", ["externalTerritoriesEnabled"]], ["Regional standing", ["regionalStandingEnabled"]],
  ["Fog of war", ["fogOfWarEnabled"]], ["What-If timelines", ["whatIfTimelinesEnabled"]], ["Crises", ["dynamicCrisesEnabled", "dynamicCrisisChainsEnabled"]],
  ["Campaign mode", ["campaignModeEnabled", "campaignEngineEnabled"]], ["Career progression", ["careerProgressionEnabled"]], ["AI rivalry", ["aiRivalryEnabled"]],
  ["Story decisions (Narrative Engine)", ["narrativeEngineEnabled"]], ["Scenario mode", ["scenarioModeEnabled"]], ["Dynamic situations", ["v93ContentEnabled"]],
  ["Secret objectives & Final Stretch", ["matchShapeEnabled"]], ["The Long Rivalry (campaign)", ["rivalryCampaignEnabled"]], ["Rival Races", ["rivalRacesEnabled"]],
  ["Daily Challenge (fixed rules)", ["dailyFixedRulesEnabled"]], ["National Systems & Networks", ["nationalSystemsEnabled"]], ["Industries & Supply Chains", ["industriesEnabled"]],
  ["Strategic Infrastructure Networks", ["infraNetworksEnabled"]], ["National Megaprojects", ["megaprojectsEnabled"]], ["National Development Strategy", ["nationalDevelopmentEnabled"]],
  ["Innovation & Emerging Capabilities", ["innovationEnabled"]], ["Resilience & Systemic Risk", ["systemicRiskEnabled"]], ["Dynamic National Priorities", ["nationalPrioritiesEnabled"]],
  ["Regional Competition & Economic Geography", ["economicGeographyEnabled"]], ["Workforce, Skills & Human Capital", ["workforceHumanCapitalEnabled"]], ["Adaptive Governance & State Capacity", ["stateCapacityEnabled"]],
  ["Public Finance & National Budget", ["publicFinanceEnabled"]], ["Households & Living Standards", ["householdsEnabled"]], ["Rival personality", ["opponentPersonalityEnabled"]],
  ["Rival taunts", ["adaptiveAiTauntsEnabled"]], ["Rival special abilities", ["aiSpecialAbilitiesEnabled"]], ["Rival Recap", ["rivalRecapEnabled"]],
  ["Adaptive AI", ["adaptiveAiEnabled"]], ["AI memory", ["aiMemoryEnabled"]], ["Persistent AI memory", ["aiPersistentMemoryEnabled"]],
  ["AI Strategy Lab", ["aiStrategyLabEnabled"]], ["AI Algorithm Builder", ["aiAlgorithmBuilderEnabled"]], ["Autosave & Resume", ["matchRecoveryEnabled"]],
  ["Leave-site warning", ["warnBeforeUnloadEnabled"]], ["Match Journal & Daily Seed", ["matchJournalEnabled"]], ["Turn Digest", ["turnDigestEnabled"]],
  ["Day summary screen", ["showDayTransition"]], ["Replay recording", ["aiReplayRecordingEnabled"]], ["Activity Ledger", ["gameActivityLedgerEnabled"]],
  ["Decision transparency", ["decisionTransparencyEnabled"]], ["Post-match debrief", ["postMatchDebriefEnabled"]], ["Guardian AI", ["showGuardianFloatingButton", "enableGuardianSidePanelAccess"]],
  ["AI Command Center", ["aiCommandCenterUiEnabled"]], ["Ask the Game AI drawer", ["askGameAiUiEnabled"]], ["AI Tuning Lab", ["aiTuningLabUiEnabled"]],
  ["Human automation", ["humanAutomationEnabled"]], ["Auto Mode", ["autoModeEnabled"]], ["UX Assist Pack", ["uxAssistPackEnabled"]],
  ["Interactive map", ["interactiveMapEnabled"]], ["Win-condition coach", ["winConditionCoachEnabled"]], ["Settings presets", ["settingsPresetsEnabled"]],
  ["AI Action Pipeline Inspector", ["aiPipelineInspectorEnabled"]], ["DIAG-2 overlay", ["diag2OverlayEnabled"]], ["Balance Lab", ["balanceLabEnabled"]],
  ["Classic rules (V10.0)", ["classicRulesV100"]], ["Classic rival (V9.9)", ["classicRivalV99"]], ["Classic sticky toasts", ["classicStickyToasts"]],
  ["Classic play-screen layout", ["classicPlayScreenLayout"]], ["Team Mode AI systems", ["teamModeAiSystemsEnabled"]], ["Team Competitive AI", ["teamCompetitiveAiEnabled"]],
  ["Team Brain", ["teamBrainV63Enabled"]], ["Team Intelligence OS", ["teamIntelligenceOsEnabled", "teamOsEnemyEnabled"]], ["Team Economy Governor", ["teamEconomyGovernorEnabled"]],
  ["Team Treasury", ["teamTreasuryEnabled"]], ["Team AI Overseer", ["teamAiOverseerSystemEnabled", "teamAiOverseerDashboardEnabled"]], ["AI Operations Auditor", ["teamAiAuditorSystemEnabled", "teamAiAuditorDashboardEnabled"]],
  ["Governance control surface", ["governanceControlSurfaceEnabled"]], ["Strategic command", ["teamAiStrategicCommandEnabled"]], ["Shared action bank", ["teamActionBankEnabled"]],
  ["Action lending", ["teamAiActionLendingEnabled"]], ["AI action overrides", ["teamAiActionOverridesEnabled"]], ["Teammate action sequences", ["teamAiActionSequencesEnabled"]],
  ["Plan commitment", ["teamAiPlanCommitmentEnabled"]], ["Threat targeting", ["teamAiThreatTargetingEnabled"]], ["Endgame acceleration", ["teamAiEndgameAccelerationEnabled"]],
  ["Emergency actions", ["teamAiEmergencyActionsEnabled"]], ["Team initiative", ["teamInitiativeEnabled"]], ["Combo bonuses", ["teamComboBonusesEnabled"]],
  ["Ratcheting cash vault", ["teamCashVaultEnabled"]], ["Teammate performance sync 2.0", ["teammatePerformanceSync2Enabled"]], ["Parallel planning", ["parallelAiPlanningEnabled"]],
  ["AI action approval", ["aiActionApprovalEnabled"]], ["Action requirements", ["actionRequirementsEnabled"]]
];

