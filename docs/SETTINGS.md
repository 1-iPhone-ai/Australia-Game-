# Every setting of the game

Written by `node tools/settings-table.mjs` from the running game (606 names in `DEFAULT_GAME_SETTINGS`). Do not edit by hand.

A save keeps every one of these names. Loading reads them all, whatever became of their place on the screen, so a save made by any version loads and its match goes on by the rules it began with.

## 1. In the settings window and the setup (36)

Each of them is proven to change something by `tests/live/a19-settings-work.test.mjs` or by the tests of the Co-Pilot and the Guardian.

| Group | Name | Kept as | As the game comes | Can change |
| --- | --- | --- | --- | --- |
| Match | Buy more actions | `allowActionOverride` | true | chosen before a match, fixed while it runs |
| Match | Length | `totalDays` | 30 | chosen before a match, fixed while it runs |
| Match | Your actions a day | `playerActionsPerDay` | 3 | chosen before a match, fixed while it runs |
| Match | The rival’s actions a day | `aiActionsPerDay` | 3 | chosen before a match, fixed while it runs |
| Match | Bigger stakes | `dynamicWagerEnabled` | false | chosen before a match, fixed while it runs |
| Match | Double or nothing | `doubleOrNothingEnabled` | false | chosen before a match, fixed while it runs |
| Match | Businesses | `investmentsEnabled` | false | chosen before a match, fixed while it runs |
| Match | Equipment | `equipmentShopEnabled` | false | chosen before a match, fixed while it runs |
| Match | Sabotage | `sabotageEnabled` | false | chosen before a match, fixed while it runs |
| Match | The bank | `advancedLoansEnabled` | false | chosen before a match, fixed while it runs |
| Match | Regional contracts | `regionalContractsEnabled` | false | chosen before a match, fixed while it runs |
| Match | What counts | `winCondition` | money | chosen before a match, fixed while it runs |
| Match | Take stakes back | `allowCashOut` | false | chosen before a match, fixed while it runs |
| Match | Regions by agreement | `negotiationMode` | false | chosen before a match, fixed while it runs |
| Match | The nation around you | `experienceMode` | explorer | chosen before a match, fixed while it runs |
| Match | Campaign | `rivalryCampaignEnabled` | false | at any time |
| Match | Contested Australia | `contestedRules` | false | chosen before a match, fixed while it runs |
| Match | Help for whoever is behind | `smartSettingsProfile.aiFairness` | smarter_decisions_only | chosen before a match, fixed while it runs |
| Rival | It teases you | `adaptiveAiTauntsEnabled` | false | at any time |
| Rival | It comments on the match | `opponentPersonalityEnabled` | false | at any time |
| Rival | The rival’s turn | `rivalTurnPace` | normal | at any time |
| Help | Cash the Co-Pilot keeps | `coPilotSettings.spendingCaps.minimumCashReserve` | 250 | at any time |
| Help | Its largest payment | `coPilotSettings.spendingCaps.maximumSpendPerAction` | 2500 | at any time |
| Help | Guardian | `guardianAiSettings.enabled` | false | at any time |
| Help | What it warns about | `guardianAiSettings.protectionLevel` | major_mistakes | at any time |
| Display | Text size | `accessibilitySettings.textScaleMultiplier` | 1 | at any time |
| Display | Strong keyboard frame | `accessibilitySettings.highContrastFocusRings` | true | at any time |
| Display | Movement | `reducedMotion` | system | at any time |
| Display | The Atlas | `atlasPlayScreen` | true | at any time |
| Display | Colours of the older pages | `theme` (kept beside the settings) | dark | at any time |
| Sound | Sound | `soundEnabled` | true | at any time |
| Sound | Volume | `soundVolume` | 0.4 | at any time |
| Saves | Autosave | `matchRecoveryEnabled` | true | at any time |
| Saves | Past matches | `matchJournalEnabled` | false | at any time |
| Saves | Ask before the page closes | `warnBeforeUnloadEnabled` | false | at any time |
| Saves | Match of the day with set rules | `dailyFixedRulesEnabled` | false | at any time |

## 2. Only on the older settings page (538)

Reached through Settings, "All older settings". They belong to the older play page, to team matches and to the systems of "Nation" and "Everything". They go together with the older page (planned for V12.1); until then nothing about them changes.

| Section | Kept as | Name | As the game comes |
| --- | --- | --- | --- |
| Accessibility, Focus Trapping & Motion | `diagnosticsSettings` | Diagnostics Settings | a group of values |
| Action Lending | `teamAiActionLendingEnabled` | Action Lending | false |
| Action Lending | `teamAiMaxLentActionsPerActorPerDay` | Actions lent per player per day (maximum) | 1 |
| Action Lending | `teamAiMaxReceivedActionsPerActorPerDay` | Actions received per player per day (maximum) | 1 |
| Action Lending | `teamAiActionLendingMinimumValueGain` | Action lending minimum value gain | 25 |
| Action Lending | `teamAiActionLendingRequiresCommittedPlan` | Action lending needs a committed plan | true |
| Action Lending | `teamAiActionLendingTransparencyEnabled` | Action lending transparency | true |
| Action Limits | `actionPointConsumptionSettings` | Action point costs | a group of values |
| Action Limits | `maxActionsPerTurn` | Max Actions Per Turn | 3 |
| Action Limits | `aiMaxActionsPerTurn` | Rival's actions per turn (maximum) | 3 |
| Action Override | `overrideCost` | Override base cost | 500 |
| Action Requirements | `actionRequirementsEnabled` | Requirements before actions run | false |
| Action Requirements | `actionRequirementGroups` | Action requirement rules | [] |
| Action Requirements | `actionRequirementsTransparencyEnabled` | Action requirement transparency | true |
| Adaptive AI | `adaptiveAiPatternMemoryStrength` | How long adaptive AI remembers your patterns | 1 |
| Adaptive AI | `adaptiveAiRubberBandingStrength` | How strongly adaptive AI catches up | 1 |
| Adaptive AI | `adaptiveAiEnabled` | Adaptive AI ("Comeback Mode") | false |
| Adaptive AI | `adaptiveAiNetWorthThreshold` | Adaptive AI net-worth trigger | 2.5 |
| Adaptive AI | `adaptiveAiLevelDifference` | Adaptive AI level-gap trigger | 5 |
| Adaptive AI | `adaptiveAiChallengeDifference` | Adaptive AI challenge-gap trigger | 10 |
| Adaptive AI | `adaptiveAiConsecutiveDays` | Adaptive AI days in a row before it reacts | 3 |
| Adaptive AI | `adaptiveAiAggressionMultiplier` | Adaptive AI: extra aggression | 1 |
| Adaptive AI | `adaptiveAiPatternLearning` | Adaptive AI learns your patterns | false |
| Adaptive AI | `adaptiveAiRubberBanding` | Adaptive AI catch-up (rubber-banding) | false |
| Adaptive AI | `adaptiveAiAffectedModes` | Adaptive AI: game modes it affects | a group of values |
| Adaptive AI | `adaptiveAiTeamComebackStrength` | How hard an AI team fights back when behind | 1 |
| Adaptive AI | `adaptiveAiTriggerSensitivity` | How soon adaptive AI kicks in | 1 |
| Adaptive AI | `adaptiveAiSupportFocus` | Adaptive AI: focus on helping teammates | 0.5 |
| Adaptive AI | `adaptiveAiRiskBias` | Adaptive AI Risk Appetite | 1 |
| Adaptive AI | `adaptiveAiEconomyRecoveryBias` | Adaptive AI: lean toward rebuilding its economy | 1 |
| Adaptive AI | `adaptiveAiDisruptionBias` | Adaptive AI: lean toward disrupting you | 0.8 |
| Adaptive AI | `adaptiveAiShowDecisionTransparency` | Adaptive AI: link to decision transparency | false |
| Adaptive AI | `adaptiveAiShowActiveModifiers` | Show which adaptive AI boosts are active | true |
| Adaptive AI | `opponentModelDecayRate` | How fast old reads of your moves fade | 0.05 |
| Adaptive AI | `opponentModelWeight` | Opponent model scoring weight | 15 |
| Adaptive AI | `opponentThreatWeightsEnabled` | Opponent threat weights per win condition | false |
| Adaptive AI | `rivalDossierPanelEnabled` | Rival intelligence dossier panel | false |
| Adaptive AI | `enableAiCalibrationLearning` | AI Calibration Learning | false |
| Adaptive AI | `enableCounterfactualEvaluation` | Counterfactual Evaluation | false |
| Adaptive AI | `enablePersistentOpponentModels` | Persistent Opponent Models | false |
| Adaptive AI | `projectedOutcomeHorizon` | Projected Outcome Horizon | 5 |
| Adaptive AI | `projectedOutcomeMode` | How outcomes are projected | auto |
| Adaptive AI | `deterministicMode` | Adaptive AI: deterministic mode | false |
| Advanced Loans | `advancedLoansAccessMode` | Who can use advanced loans | player_only |
| Advanced Loans | `creditScoreEnabled` | Credit Score Engine | false |
| Advanced Loans | `earlyRepaymentEnabled` | Early loan repayment | false |
| Advanced Loans | `loanRefinancingEnabled` | Allow loan refinancing | false |
| Advanced Loans | `defaultPenaltyMultiplier` | Loan default penalty multiplier | 1 |
| Advanced Loans | `interestAccrualRate` | Loan interest accrual rate | 1 |
| Advanced Loans | `maxSimultaneousLoans` | Maximum loans at once | 3 |
| Advanced Loans | `loanTierUnlockSpeedMultiplier` | Loan tier unlock speed | 1 |
| Advanced Loans | `aiLoanRiskWeight` | How much loan risk worries the rival | 1 |
| Advanced Loans | `aiLoanRepaymentPriority` | How quickly the rival repays loans | 1 |
| Advanced Loans | `aiLoanRefinancingWeight` | How readily the rival refinances loans | 1 |
| Advanced Loans | `aiLoanEmergencyOnly` | AI takes emergency loans only | false |
| advancedSystems.balanceLab | `balanceLabEnabled` | Balance Lab | false |
| advancedSystems.balanceLab | `balanceLabAutoStressTracking` | Balance Lab Auto Stress Tracking | true |
| advancedSystems.balanceLab | `balanceLabSandboxMode` | Balance Lab Sandbox Mode | false |
| AI Action Approval | `aiActionApprovalEnabled` | Approve AI teammates' actions | false |
| AI Action Approval | `aiActionApprovalMode` | Which AI actions need approval | approve_every_action |
| AI Action Approval | `aiActionApprovalSelectedTypes` | AI actions that need approval | [] |
| AI Action Approval | `aiActionApprovalHighRiskThresholds` | High-risk thresholds for approval | a group of values |
| AI Action Approval | `aiActionApprovalTeammateOverrides` | Approval rules per teammate | [] |
| AI Action Approval | `aiActionApprovalRejectionOutcome` | When you reject an AI action | propose_again |
| AI Action Approval | `aiActionApprovalTransparencyEnabled` | Explain AI action approvals | true |
| AI Action Approval | `aiActionApprovalAutoRulesEnabled` | Automatic approval rules | false |
| AI Action Approval | `aiActionApprovalAutoRules` | Automatic approval rule values | a group of values |
| AI Action Overrides | `teamAiActionOverridesEnabled` | AI Action Overrides | false |
| AI Action Overrides | `teamAiOverridePolicy` | Enemy team override policy | strategic |
| AI Action Overrides | `friendlyAiOverridePolicy` | Friendly teammate override policy | ask_first |
| AI Action Overrides | `teamAiOverrideMaxPerActorPerDay` | Overrides per player per day (maximum) | 1 |
| AI Action Overrides | `teamAiOverrideMaxPerTeamPerDay` | Overrides per team per day (maximum) | 2 |
| AI Action Overrides | `teamAiOverrideBaseCostMultiplier` | Override cost multiplier | 1 |
| AI Action Overrides | `teamAiOverrideMinimumDecisionScore` | Override minimum decision score | 140 |
| AI Action Overrides | `teamAiOverrideMinimumCashReserve` | Override minimum cash reserve | 600 |
| AI Action Overrides | `teamAiOverrideEscalatingCostEnabled` | Escalating Cost | true |
| AI Action Overrides | `teamAiOverrideFatigueEnabled` | Override Fatigue | true |
| AI Action Overrides | `teamAiOverrideTransparencyEnabled` | Show in Transparency | true |
| AI Action Pipeline Inspector | `aiPipelineInspectorEnabled` | AI Action Pipeline Inspector | false |
| AI Assistant Surfaces | `aiCommandCenterUiEnabled` | AI Command Center UI | false |
| AI Assistant Surfaces | `askGameAiUiEnabled` | Ask the Game AI UI | false |
| AI Assistant Surfaces | `aiTuningLabUiEnabled` | AI Tuning Lab UI | false |
| AI Communication | `aiCommunicationEnabled` | AI Communication | true |
| AI Communication | `aiCommunicationProactiveEnabled` | Proactive Intelligence | true |
| AI Communication | `aiCommunicationProactiveFrequency` | Proactive Frequency | normal |
| AI Communication | `aiCommunicationAutonomyLevel` | Communication Autonomy | advisory |
| AI Difficulty | `aiUsesMarketModifiers` | AI follows market price swings | false |
| AI Difficulty | `aiSpecialAbilitiesEnabled` | Rival special abilities | false |
| AI Difficulty | `aiAffectsEconomy` | AI Market & Economy Impact | false |
| AI Difficulty | `aiWinConditionSpendingEnabled` | AI spends toward the win condition | false |
| AI Difficulty | `aiWinConditionAdaptationV2Enabled` | AI Win-Condition Adaptation V2 | false |
| AI Difficulty | `aiRegionsMajorityRushEnabled` | AI region majority rush | false |
| AI Difficulty | `teammatePerformanceSyncEnabled` | AI teammates share how they perform | true |
| AI Difficulty | `directiveStrength` | AI Directive Strength | standard |
| AI Difficulty | `aiReplayPolicy` | Replay reconstruction policy | strict |
| AI Difficulty | `aiEngineVersion` | Rival AI engine version | strategic_director_v1 |
| AI Difficulty | `aiFairnessLevel` | AI Fairness Level Multiplier | 0.75 |
| AI Difficulty | `aiPlanningDepth` | AI Planning Depth | 2 |
| AI Difficulty | `aiGrandTourPriority` | How much the rival chases the Grand Tour | 1 |
| AI Difficulty | `aiMarketModifierAwareness` | How closely the rival watches market modifiers | 1 |
| AI Difficulty | `aiSpecialAbilityPriority` | How often the rival uses special abilities | 1 |
| AI Difficulty | `aiEconomyInteractionWeight` | AI Economy Interaction Weight | 1 |
| AI Difficulty | `aiWinConditionSpendingStrength` | How hard the rival spends toward the goal | 1 |
| AI Difficulty | `aiRegionRushIntensity` | How hard the rival rushes for regions | 1 |
| AI Difficulty | `aiNegotiationParticipationWeight` | How willing the rival is to negotiate | 1 |
| AI Difficulty | `aiNegotiationValuationWeight` | How the rival values negotiation offers | 1 |
| AI Difficulty | `teammatePerformanceSyncStrength` | How strongly AI teammates share how they perform | 1 |
| AI Difficulty | `aiEffectivenessScorecardEnabled` | AI Effectiveness Scorecard | false |
| AI Difficulty | `aiEffectivenessBlunderThresholdRoi` | AI effectiveness: return below which a move is a blunder | -50 |
| AI Difficulty | `aiEffectivenessTrackCompliance` | AI Effectiveness Track Compliance | true |
| AI Difficulty | `aiEconomicCheats` | AI economic advantages | a group of values |
| AI Memory | `aiMemoryEnabled` | AI Memory | true |
| AI Memory | `aiMemoryInfluenceStrength` | Memory Influence Strength | 1 |
| AI Memory | `aiMemoryInspectionEnabled` | Show AI Memory Inspection | true |
| AI Memory | `aiMemoryFullInspectionEnabled` | Full Memory Inspection (Debug) | false |
| AI Memory | `aiStrategicLearningEnabled` | Strategic Learning | true |
| AI Memory | `aiStrategicLearningStrength` | Strategic Learning Strength | 1 |
| AI Memory & Persistence | `aiPersistentMemoryEnabled` | Persistent AI Memory | false |
| AI Memory & Persistence | `aiPersistentLearningEnabled` | Write Persistent Profiles | true |
| AI Memory & Persistence | `aiPersistentIdentityMode` | Persistent Identity | fresh |
| AI Memory & Persistence | `aiPersistentAskOnAbandon` | Ask Before Saving Abandoned Matches | true |
| AI Operations Auditor | `teamAiAuditorSystemEnabled` | AI operations auditor | false |
| AI Operations Auditor | `teamAiAuditorModeForFriendlyTeam` | Auditor mode for the friendly team | off |
| AI Operations Auditor | `teamAiAuditorModeForEnemyTeam` | Auditor mode for the enemy team | off |
| AI Operations Auditor | `teamAiAuditorShowStatusCard` | Show the auditor status card | false |
| AI Operations Auditor | `teamAiAuditorDashboardEnabled` | Auditor dashboard | false |
| AI Operations Auditor | `teamAiAuditorAutomaticRecoveryMinConfidence` | Auditor automatic recovery minimum confidence | 0.5 |
| AI Operations Auditor | `teamAiAuditorAutomaticRecoveryMaxPerDay` | Auditor automatic recoveries per day (maximum) | 3 |
| AI Operations Auditor | `teamAiAuditorSafeModeEnabled` | Auditor safe mode | false |
| AI Operations Auditor | `teamAiAuditorSafeModeEscalatedIncidentThreshold` | Auditor safe mode: escalated incidents threshold | 2 |
| AI Thinking & Algorithm | `opponentGenomeId` | Tuned champion opponent | null |
| AI Thinking & Algorithm | `teamAiTacticalLookaheadDepth` | Team AI Tactical Lookahead Depth | 2 |
| AI Thinking & Algorithm | `teamAiCandidateEvaluationWidth` | Team AI Candidate Evaluation Width | 5 |
| AI Thinking & Algorithm | `aiAlgorithmForFriendlyTeam` | Friendly Team AI Algorithm | classic_layered |
| AI Thinking & Algorithm | `aiAlgorithmForEnemyTeam` | Enemy Team AI Algorithm | classic_layered |
| AI Thinking & Algorithm | `aiAlgorithmForOpponent` | Opponent AI Algorithm | classic_layered |
| AI Thinking & Algorithm | `aiThinkingDepth` | AI Thinking Depth Tier | balanced |
| AI Thinking & Algorithm | `planSwitchingCost` | Plan Switching Cost | 15 |
| AI Thinking/Algorithm Builder | `aiAlgorithmBuilderEnabled` | Build your own AI algorithm | false |
| AI Thinking/Algorithm Builder | `aiAlgorithmBuilderDefaultEditorMode` | AI algorithm builder editor mode | basic |
| Appearance | `teamOverviewDensity` | Team Overview Density | comfortable |
| Auto Mode Advanced Policies & Limits | `preserveReplayDeterminism` | Preserve Replay Determinism | true |
| Auto Mode Settings (Adaptive Match Manager) | `autoModeEnabled` | Auto Mode Master Switch | false |
| Auto Mode Settings (Adaptive Match Manager) | `permissionMode` | Permission Mode | recommend |
| Auto Mode Settings (Adaptive Match Manager) | `allowStrategyChanges` | Allow Strategy Changes | true |
| Auto Mode Settings (Adaptive Match Manager) | `allowEconomyChanges` | Allow Economy Changes | true |
| Auto Mode Settings (Adaptive Match Manager) | `allowActionManagementChanges` | Allow Action Management Changes | true |
| Auto Mode Settings (Adaptive Match Manager) | `allowNumericalModifiers` | Allow Numerical Modifiers | false |
| Auto Mode Settings (Adaptive Match Manager) | `autoModeSettings` | Auto Mode (Adaptive Match Manager) | a group of values |
| Category Navigation & Section Collapse | `allowSettingsCategoryCollapse` | Allow Settings Category Collapse | true |
| Category Navigation & Section Collapse | `startSettingsCategoryCollapsed` | Start Settings Category Collapsed | false |
| Category Navigation & Section Collapse | `settingsCategoryNavigationMode` | Settings Category Navigation Mode | full |
| Category Navigation & Section Collapse | `rememberCategoryNavigationState` | Remember Category Navigation State | false |
| Category Navigation & Section Collapse | `autoCollapseCategoriesOnNarrow` | Auto Collapse Categories On Narrow Screen | false |
| Challenge Rules | `challengeApproachesEnabled` | Challenge approaches | false |
| Challenge Rules | `expandedChallengeContentEnabled` | More challenges | false |
| Challenge Rules | `proceduralChallengesEnabled` | Procedural Challenges | false |
| Co-Pilot Start Box | `coPilotStartPhaseOverlayEnabled` | Co-Pilot Start Box | false |
| Combo Bonuses | `teamComboBonusesEnabled` | Bonuses for team combo moves | false |
| Combo Bonuses | `teamComboBonusStrength` | Combo bonus strength | 20 |
| Combo Bonuses | `teamComboWindowActions` | Combo window (actions) | 3 |
| Combo Bonuses | `teamComboBonusesTransparencyEnabled` | Combo bonus transparency | true |
| Competitive AI | `teamModeAiSystemsEnabled` | Team Mode AI Systems Master Switch | false |
| Competitive AI | `teamModeAiSystemProfile` | Team Mode AI Profile | classic |
| Competitive AI | `teamCompetitiveAiEnabled` | Competitive AI | false |
| Competitive AI | `teamModeAiDifficultyPreset` | Team Mode difficulty | classic_v66 |
| Competitive AI | `enemyTeamAiPreset` | Enemy team AI | competitive |
| Competitive AI | `teamDifficultyOverrides` | Per-team difficulty overrides | {} |
| Core Gameplay | `showDayTransition` | Day summary screen | false |
| Decision Transparency | `decisionTransparencyEnabled` | Decision Transparency | false |
| Decision Transparency | `decisionTransparencyVisibilityScope` | Decision Transparency Scope | all_modes |
| Decision Transparency | `decisionTransparencyViewMode` | Decision Transparency: view | simple |
| Decision Transparency | `decisionTransparencyRealtimeBreakdown` | Show Real-Time Decision Breakdown | true |
| Decision Transparency | `decisionTransparencyTimeline` | Show Decision Timeline | true |
| Decision Transparency | `decisionTransparencySettingContributions` | Show Per-Setting Contributions | true |
| Decision Transparency | `decisionTransparencyReasonExplanations` | Show Reason Explanations | true |
| Decision Transparency | `decisionTransparencyAlternativeActions` | Show Alternative Actions | true |
| Decision Transparency | `decisionTransparencyPriorityFlow` | Show Priority Flow | true |
| Decision Transparency | `decisionTransparencyMaxHistoryRetained` | Decision transparency history kept | 30 |
| Decision Transparency | `decisionTransparencyDetailLevel` | Decision Transparency Detail Level | 0.6 |
| Decision Transparency | `decisionTransparencyTimelineLength` | Decision Transparency: decisions kept on the timeline | 15 |
| Decision Transparency | `decisionTransparencyMultiAiOverviewEnabled` | Multi-AI Overview | true |
| Decision Transparency | `decisionTransparencyShowPerAiMiniCards` | Show Per-AI Mini Cards | true |
| Decision Transparency | `decisionTransparencyShowAdaptiveActorBreakdown` | Show Adaptive AI Actor Breakdown | true |
| Decision Transparency | `decisionTransparencyShowTeamAdaptiveSource` | Show Team Adaptive Source | true |
| Decision Transparency | `decisionTransparencyShowActorAppliedEffects` | Show Actor Applied Effects | true |
| Decision Transparency | `decisionTransparencyDefaultGroupView` | Decision Transparency: grouping shown first | all_active |
| Decision Transparency | `decisionTransparencyShowOnlyActiveAis` | Show Only Active AIs | true |
| Decision Transparency | `decisionTransparencyShowUnaffectedAis` | Show Unaffected AIs | true |
| Decision Transparency | `decisionTransparencyMaxVisibleAiCards` | Decision transparency: AI cards shown | 4 |
| Decision Transparency | `decisionTransparencyPerAiTimelineDensity` | Decision Transparency: spacing of each AI's timeline | 1 |
| Decision Transparency | `decisionTransparencyPerAiTimelineLength` | Decision Transparency: length of each AI's timeline | 15 |
| DIAG-2 Overlay | `diag2OverlayEnabled` | DIAG-2 Overlay | false |
| Emergency Actions | `teamAiEmergencyActionsEnabled` | Emergency actions | false |
| Emergency Actions | `teamAiEmergencyActionCooldownDays` | Emergency action cooldown (days) | 3 |
| Emergency Actions | `teamAiEmergencyActionsPerGame` | Emergency action uses per match | 3 |
| Emergency Actions | `teamAiEmergencyActionStrength` | Emergency action strength | 50 |
| Emergency Actions | `teamAiEmergencyActionsForFriendlyTeam` | Emergency actions for the friendly team | true |
| Emergency Actions | `teamAiEmergencyActionsForEnemyTeam` | Emergency actions for the enemy team | true |
| Emergency Actions | `teamAiEmergencyActionsTransparencyEnabled` | Emergency action transparency | true |
| Endgame Acceleration | `teamAiEndgameAccelerationEnabled` | Endgame acceleration | false |
| Endgame Acceleration | `teamAiEndgameStartPercent` | Endgame acceleration starts at (share of the match) | 0.8 |
| Endgame Acceleration | `teamAiEndgameAggressionMultiplier` | Team AI Endgame Aggression | 1.5 |
| Endgame Acceleration | `teamAiEndgameOverrideBias` | Endgame override bias | 0.15 |
| Endgame Acceleration | `teamAiEndgameCashConversionStrength` | Endgame cash conversion strength | 50 |
| Endgame Acceleration | `teamAiEndgameAccelerationTransparencyEnabled` | Endgame acceleration transparency | true |
| External Territories & Expeditions | `dailySupplyConsumptionRate` | Daily supply use (territories) | 10 |
| External Territories & Expeditions | `aiRelicEquipPriority` | AI Relic Equip Priority | 1 |
| External Territories & Expeditions | `externalTerritoriesEnabled` | External Territories System | false |
| External Territories & Expeditions | `territoryEquipmentGateEnabled` | Territory Equipment Gate | false |
| External Territories & Expeditions | `territoryTravelMode` | Territory Travel Mode | transit |
| External Territories & Expeditions | `multiTurnJourneyEnabled` | Multi-Turn Journeys | false |
| External Territories & Expeditions | `expeditionsRelicsEnabled` | Expeditions & Relics | false |
| External Territories & Expeditions | `expeditionModeEnabled` | Expedition Mode | false |
| Find Anything | `findAnythingEnabled` | Find Anything | true |
| Floating UI Conflict Control & Priority Matrix | `conflictControlSettings` | Floating UI Conflict Control Options | a group of values |
| Floating UI Conflict Control & Priority Matrix | `conflictControlEnabled` | Floating UI Conflict Control | true |
| Floating UI Conflict Control & Priority Matrix | `conflictAllowRelocation` | Allow Widget Relocation | true |
| Floating UI Conflict Control & Priority Matrix | `conflictReturnToPreferred` | Return to Preferred Coords | true |
| Floating UI Conflict Control & Priority Matrix | `conflictShowExplanations` | Show Conflict Explanations | false |
| Floating UI Conflict Control & Priority Matrix | `floatingUiPriorityMatrix` | 11-Tier Priority Matrix | a group of values |
| Game Activity Ledger | `gameActivityLedgerEnabled` | Game Activity Ledger | false |
| Game Activity Ledger | `gameActivityLedgerDetailLevel` | Activity Ledger Detail Level | standard |
| Game Activity Ledger | `gameActivityLedgerIncludeInSaveFile` | Include in Save File | false |
| Game Activity Ledger | `gameActivityLedgerMaxEvents` | Max Recorded Events | 500 |
| Game Activity Ledger | `gameActivityLedgerRetentionPolicy` | Retention Policy | keep_recent |
| Game Activity Ledger | `gameActivityLedgerRecordingPaused` | Recording Pause | false |
| Game Activity Ledger | `gameActivityLedgerPreserveBookmarks` | Activity Ledger: keep bookmarks when pruning | true |
| Game Activity Ledger | `gameActivityLedgerPreserveRootCausal` | Activity Ledger: keep root causes when pruning | true |
| Game Activity Ledger | `ledgerDiagnosticsEnabled` | Ledger Diagnostics | false |
| Game Activity Ledger | `ledgerPruneRetentionLimit` | Prune Retention Limit | 1000 |
| Game Activity Ledger | `ledgerAutoPruneEnabled` | Auto-Prune Ledger | false |
| Game Activity Ledger | `ledgerExportCompressionEnabled` | Export Compression | false |
| Gameplay Expansions | `aiSabotagePriority` | How much the rival favours sabotage | 1 |
| Gameplay Expansions | `aiInvestmentPriority` | How much the rival favours investments | 1 |
| Gameplay Expansions | `aiEquipmentPurchasePriority` | How much the rival favours buying equipment | 1 |
| Gameplay Expansions | `aiInfrastructurePriority` | AI Infrastructure Investment Priority | 1 |
| Gameplay Expansions | `aiCrisisMitigationPriority` | AI Crisis Mitigation Priority | 1 |
| Human Co-Pilot AI & Takeover Controls | `playerIntentExplainRoutineActions` | Explain every Co-Pilot action | false |
| Human Co-Pilot AI & Takeover Controls | `playerIntentExplainMode` | Explanations of Co-Pilot moves | high_impact |
| Human Co-Pilot AI & Takeover Controls | `defaultGuardianOpeningStyle` | Guardian opens as | center |
| Human Co-Pilot AI & Takeover Controls | `showGuardianFloatingButton` | Guardian floating button | false |
| Human Co-Pilot AI & Takeover Controls | `showGuardianInQuickActions` | Show Guardian AI Safety in Quick Actions | false |
| Human Co-Pilot AI & Takeover Controls | `enableGuardianSidePanelAccess` | Guardian side panel access | false |
| Human Co-Pilot AI & Takeover Controls | `hideGuardianFloatingButtonWhileCenterOpen` | Hide the Guardian button while its centre is open | true |
| Human Co-Pilot AI & Takeover Controls | `hideGuardianFloatingButtonWhileAnotherBlockingModalOpen` | Hide the Guardian button behind other windows | true |
| Human Co-Pilot AI & Takeover Controls | `guardianFloatingPosition` | Guardian button position | {"x":20,"y":20} |
| Human Co-Pilot AI & Takeover Controls | `allowGuardianFloatingButtonDragging` | Allow dragging the Guardian button | false |
| Human Co-Pilot AI & Takeover Controls | `rememberGuardianFloatingPosition` | Remember the Guardian button position | false |
| Human Co-Pilot AI & Takeover Controls | `commandCenterSettings` | AI Command Center settings | a group of values |
| Human Co-Pilot AI & Takeover Controls | `strategyPlannerSettings` | Strategy Planner options | a group of values |
| Human Player Automation | `humanAutomationEnabled` | Human Player Automation | false |
| Human Player Automation | `humanAutomationTransparencyEnabled` | Human Automation Transparency | true |
| Human Player Automation | `automationSequenceLaunchEnabled` | Automation Sequence Launch | false |
| Human Player Automation | `automationSlotProgressionEnabled` | Automation Slot Progression | false |
| Human Player Automation | `automationRunHistoryEnabled` | Automation Run History | false |
| Human Player Automation | `automationExtendedTriggersEnabled` | Automation Extended Triggers | false |
| Human Player Automation | `automationExtendedActionsEnabled` | Automation Extended Actions | false |
| Human Player Automation | `automationConflictWarningsEnabled` | Automation Conflict Warnings | false |
| Human Player Automation | `automationDailyDigestEnabled` | Automation Daily Digest | false |
| Human Player Automation | `automationImportExportEnabled` | Automation Import/Export | false |
| Interface Layout Presets | `presetSettings` | Interface layout preset options | a group of values |
| Match Shape | `matchShapeEnabled` | Secret objectives & Final Stretch | false |
| Match Shape | `matchObjectiveWeight` | Objective Weight | 1 |
| Match Shape | `comebackStrength` | Comeback Strength | 1 |
| Match Shape | `comebackFullGap` | Comeback Full-Strength Gap | 0.5 |
| Match Shape | `finalStretchPct` | Final Stretch Length | 20 |
| Match Variety | `v93ContentEnabled` | Dynamic situations (contracts, decisions, events, crises) | true |
| Match Variety | `nationalSystemsEnabled` | National Systems & Networks | true |
| Match Variety | `industriesEnabled` | Industries & Supply Chains | true |
| Match Variety | `infraNetworksEnabled` | Strategic Infrastructure Networks | true |
| Match Variety | `megaprojectsEnabled` | National Megaprojects | true |
| Match Variety | `nationalDevelopmentEnabled` | National Development Strategy | true |
| Match Variety | `innovationEnabled` | Innovation & Emerging Capabilities | true |
| Match Variety | `systemicRiskEnabled` | Resilience & Systemic Risk | true |
| Match Variety | `nationalPrioritiesEnabled` | Dynamic National Priorities | true |
| Match Variety | `economicGeographyEnabled` | Regional Competition & Economic Geography | true |
| Match Variety | `workforceHumanCapitalEnabled` | Workforce, Skills & Human Capital | true |
| Match Variety | `stateCapacityEnabled` | Adaptive Governance & State Capacity | true |
| Match Variety | `publicFinanceEnabled` | Public Finance & Fiscal Capacity | true |
| Match Variety | `householdsEnabled` | Households & Living Standards | true |
| Match Variety | `v93StartingPackage` | Starting package | standard |
| Match Variety | `v93RegionalOpening` | Regional opening | auto |
| Match Variety | `v93ContentThemes` | Content themes | [] |
| Match Variety | `v93ContractAbundance` | Contract abundance | normal |
| Match Variety | `v93CrisisIntensity` | Crisis intensity | normal |
| Match Variety | `v93RareEventFrequency` | Rare event frequency | normal |
| Modal Size Modes & Contextual Auto-Hide | `autoHideSettings` | Contextual Auto-Hide | a group of values |
| Modal Size Modes & Contextual Auto-Hide | `modalSizeSettings` | Restore Default UI Scale | a group of values |
| Negotiations & Cash Transfers | `negotiationOptions` | Suggest Counter-Offers | a group of values |
| Notifications | `notificationSettings` | Notification size and layout | a group of values |
| Notifications | `notificationClearShortcut` | Clear-notifications shortcut | ctrl+shift+c |
| Parallel Planning | `parallelAiPlanningEnabled` | Parallel AI Planning | false |
| Parallel Planning | `parallelAiPlanningCoordinationStrictness` | Parallel Planning Coordination Strictness | balanced |
| Parallel Planning | `parallelAiPlanningSabotageCoordinationEnabled` | Parallel planning: coordinate sabotage | true |
| Parallel Planning | `parallelAiPlanningTransparencyEnabled` | Parallel planning transparency | true |
| Post-Match Debrief Analytics | `postMatchDebriefEnabled` | Post-Match Debrief Analytics | true |
| Priority Resolution | `settingPriorityMode` | Priority Resolution mode | balanced |
| Priority Resolution | `maxConcurrentHighInfluenceSettings` | Maximum high-influence settings at once | 4 |
| Priority Resolution | `conflictResolutionStrength` | How firmly priority conflicts are resolved | 1 |
| Priority Resolution | `deprioritizeLowImpactSettings` | Deprioritise low-impact settings | true |
| Priority Resolution | `manualPriorityWeights` | Manual major-system weights | a group of values |
| Quick Actions Visibility & Close Behavior | `keepQuickActionsReopenHandleWhenClosed` | Keep Reopen Button When Closed | true |
| Quick Actions Visibility & Close Behavior | `fullyHideQuickActionsWhenClosed` | Fully Hide Quick Actions When Closed | false |
| Ratcheting Cash Vault | `teamCashVaultEnabled` | Team Cash Vault | false |
| Ratcheting Cash Vault | `automaticCashLockingEnabled` | Automatic cash locking (vault) | false |
| Ratcheting Cash Vault | `vaultLockPercentage` | Protected Cash | 50 |
| Ratcheting Cash Vault | `vaultMilestoneSizeMultiplier` | Vault milestone size | 1 |
| Ratcheting Cash Vault | `vaultMinimumWorkingCash` | Cash kept outside the vault | 500 |
| Ratcheting Cash Vault | `vaultCountProtectedCashTowardVictory` | Vault cash counts toward victory | true |
| Ratcheting Cash Vault | `vaultTransparencyEnabled` | Show cash vault details | true |
| Regional Standing & Reputation | `aiRegionalContractPriority` | AI Regional Contract Priority | 1 |
| Regional Standing & Reputation | `regionalStandingEnabled` | Regional Standing System | false |
| Regional Standing & Reputation | `regionalStandingDecayRate` | Standing Decay Rate | 1 |
| Regional Standing & Reputation | `aiStandingWeight` | AI Standing Weight | 1 |
| Regional Standing & Reputation | `aiStandingPriority` | AI Standing Action Priority | 1 |
| Regional Standing & Reputation | `stateInfrastructureEnabled` | State Infrastructure Projects | false |
| Regional Standing & Reputation | `infrastructureEnabled` | Infrastructure (master switch) | true |
| Replay Safety & Compatibility | `randomnessMode` | Randomness Mode | deterministic |
| Replay Safety & Compatibility | `aiDeterministic` | AI Deterministic PRNG | false |
| Replay Safety & Compatibility | `aiDeterministicSeed` | AI random seed | 1337 |
| Replay Safety & Compatibility | `worldRngMode` | World RNG Mode | random |
| Replay Safety & Compatibility | `worldRngSeed` | World random seed | 1337 |
| Replay Safety & Compatibility | `aiReplayRecordingEnabled` | AI Match Replay Recording | false |
| Replay Safety & Compatibility | `aiReplayMaxEvents` | Replay recording: maximum events | 10000 |
| Replay Safety & Compatibility | `replaySmartCheckpointsEnabled` | Smart checkpoints in replays | true |
| Replay Safety & Compatibility | `replayDeterministicValidationEnabled` | Check that replays reproduce exactly | true |
| Replay Safety & Compatibility | `replayAutoOpenAtMatchEnd` | Open the Replay Studio at match end | false |
| Replay Safety & Compatibility | `replayDetailLevel` | How much detail replays keep | standard |
| Replay Safety & Compatibility | `whatIfTimelinesEnabled` | What-If Timelines | false |
| Replay Safety & Compatibility | `canonicalActionRoutingV97` | Canonical Action Routing (V9.7) | false |
| Replay Safety & Compatibility | `replayComparisonEnabled` | Replay Comparison & Diffing | false |
| Replay Safety & Compatibility | `replayComparisonToleranceThreshold` | Replay Comparison Tolerance Threshold | 0.1 |
| Replay Safety & Compatibility | `replayComparisonIgnoreMinorTiming` | Ignore Minor Timing Drift | true |
| Reservations | `teamAiReservationStrictness` | Team AI Resource Reservation Strictness | balanced |
| Reservations | `friendlyAiRespectPlayerReservations` | Friendly AI respects your reservations | true |
| Reservations | `friendlyAiMayRequestReservedResource` | Friendly AI may ask for a reserved resource | true |
| Reservations | `teamAiReservationTransparencyEnabled` | Reservation transparency | true |
| Safe-Area Preview & Widget Diagnostics | `safeAreaPreviewSettings` | Safe-Area Preview | a group of values |
| Scenario Mode & Presets | `scenarioModeEnabled` | Scenario Mode | false |
| Scenario Mode & Presets | `selectedScenarioId` | Selected Scenario ID | outback_siege |
| Scenario Mode & Presets | `dynamicCrisesEnabled` | Dynamic Crises | false |
| Scenario Mode & Presets | `dynamicCrisisChainsEnabled` | Crisis chains | false |
| Scenario Mode & Presets | `campaignModeEnabled` | Campaign Mode | false |
| Scenario Mode & Presets | `campaignEngineEnabled` | Campaign chapters | false |
| Scenario Mode & Presets | `fogOfWarEnabled` | Fog of War | false |
| Scenario Mode & Presets | `narrativeEngineEnabled` | Story decisions (Narrative Engine) | false |
| Scenario Mode & Presets | `publicStabilityEnabled` | Public stability meter | false |
| Scenario Mode & Presets | `careerProgressionEnabled` | Career levels and unlocks | false |
| Scenario Mode & Presets | `achievementsEnabled` | Achievements and badges | false |
| Scenario Mode & Presets | `aiRivalryEnabled` | AI rivalry and diplomacy | false |
| Settings Layout | `settingsLayersEnabled` | Essentials and goal groups | true |
| Shared Action Bank | `teamActionBankEnabled` | Shared action bank | false |
| Shared Action Bank | `teamActionBankBonusActionsPerDay` | Action bank bonus actions per day | 2 |
| Shared Action Bank | `teamActionBankDistributionMode` | Action bank distribution | role_based |
| Shared Action Bank | `teamActionBankReserveActions` | Action bank reserve (kept unless urgent) | 1 |
| Shared Action Bank | `teamActionBankMaxDrawsPerActorPerDay` | Action bank draws per player per day (maximum) | 1 |
| Shared Action Bank | `teamActionBankTransparencyEnabled` | Action bank transparency | true |
| Side panel | `dockedPanelEnabled` | Side panel | true |
| Start-Screen Protection | `startScreenConflictProtection` | Start-Screen Conflict Protection | true |
| Start-Screen Protection | `showFloatingControlsOnStartScreen` | Show Floating Controls on Start Screen | false |
| Start-Screen Protection | `startScreenFloatingLayout` | Start Screen Floating Layout | hidden |
| Start-Screen Protection | `restoreEligibleFloatingControlsAfterMatchStarts` | Restore Floating Controls After Match Starts | true |
| Start-Screen Protection | `hideGameplaySidePanelsOnStartScreen` | Hide Gameplay Side Panels on Start Screen | true |
| Strategy Lab Presets | `aiStrategyLabEnabled` | Use the AI Strategy Lab | false |
| Strategy Lab Presets | `aiStrategyLabScope` | AI Strategy Lab applies to | standard_and_team |
| Strategy Lab Presets | `aiStrategyLabPreset` | AI Strategy Lab Preset | classic |
| Strategy Lab Presets | `aiStrategyLabScorePreviewEnabled` | Before vs After Score Preview | false |
| Strategy Lab Presets | `aiStrategyLabWarningsEnabled` | Strategy Warnings | true |
| Strategy Lab Presets | `aiStrategyLabDesignerNotesEnabled` | Designer Notes | true |
| Strategy Lab Presets | `playerTeammateAiPreset` | Your AI teammate preset | smarter_teammate |
| Strategy Lab Presets | `opponentAiPreset` | Rival AI preset | aggressive_opponent |
| Strategy Lab Sliders | `aiStrategyLabSafeRangesEnabled` | Safe Ranges | false |
| Strategy Lab Sliders | `aiStrategyLabExtremeModeEnabled` | Extreme Mode | false |
| Strategy Lab Sliders | `aiStrategyLabSeparateProfilesEnabled` | Separate Teammate and Opponent Profiles | false |
| Strategy Lab Sliders | `aiEvaluationFactors` | What the rival weighs when it decides | a group of values |
| Team AI Overseer System | `directiveBudgetEnabled` | Directive Budget Limit | true |
| Team AI Overseer System | `directivesPerTurn` | Directives Per Turn | 3 |
| Team AI Overseer System | `directiveEscalationCost` | Directive Escalation Cost | 1 |
| Team AI Overseer System | `overseerAutoResolveThreshold` | Overseer settles conflicts on its own above | 70 |
| Team AI Overseer System | `teamAiOverseerSystemEnabled` | Overseer system | false |
| Team AI Overseer System | `teamAiStrategicCommandEnabled` | Team AI Strategic Command System | false |
| Team AI Overseer System | `teamAiStrategicCommandAuthorityMode` | Strategic Command Authority Mode | shadow |
| Team AI Overseer System | `teamAiStrategicCommandDirectiveDurationDays` | Strategic Command Directive Duration (Days) | 3 |
| Team AI Overseer System | `teamAiStrategicCommandDirectiveScoreBias` | Strategic Command Directive Score Bias | 15 |
| Team AI Overseer System | `teamAiStrategicCommandMaxSpendingPercent` | Strategic command maximum spending | 50 |
| Team AI Overseer System | `teamAiStrategicCommandTreasuryAllocationCap` | Strategic command treasury allocation cap | 500 |
| Team AI Overseer System | `teamAiStrategicCommandOverrideBias` | Strategic command override bias | 0.15 |
| Team AI Overseer System | `teamAiStrategicCommandEnabledForFriendlyTeam` | Strategic command for the friendly team | true |
| Team AI Overseer System | `teamAiStrategicCommandEnabledForEnemyTeam` | Strategic command for the enemy team | true |
| Team AI Overseer System | `teamAiStrategicCommandInterventionsEnabled` | Strategic command interventions | true |
| Team AI Overseer System | `teamAiAdaptiveOverseerEnabled` | Adaptive team AI overseer | false |
| Team AI Overseer System | `teamAiAdaptiveOverseerAuthorityMode` | Overseer authority mode | shadow |
| Team AI Overseer System | `teamAiOverseerShowStatusCard` | Show the overseer status card | true |
| Team AI Overseer System | `teamAiOverseerTransparencyEnabled` | Overseer transparency | true |
| Team AI Overseer System | `teamAiOverseerDashboardEnabled` | Overseer dashboard | false |
| Team AI Overseer System | `teamAiSafeModeEnabled` | Safe mode auto-trigger | false |
| Team AI Overseer System | `teamAiSafeModeRestrictedActorThreshold` | Safe mode: restricted players threshold | 2 |
| Team AI Overseer System | `teamAiStrategicCommandPersonality` | Strategic command personality | balanced |
| Team AI Overseer System | `teamAiAdaptiveOverseerPersonality` | Overseer personality | balanced |
| Team AI Overseer System | `teamAiAdaptiveOverseerComebackEnterPercent` | Overseer comeback mode: enter at | 20 |
| Team AI Overseer System | `teamAiAdaptiveOverseerComebackExitPercent` | Overseer comeback mode: exit at | 10 |
| Team AI Overseer System | `teamAiAdaptiveOverseerProtectLeadEnterPercent` | Overseer protect-the-lead: enter at | 20 |
| Team AI Overseer System | `teamAiAdaptiveOverseerProtectLeadExitPercent` | Overseer protect-the-lead: exit at | 10 |
| Team AI Overseer System | `teamAiAdaptiveOverseerRecoveryRestrictedTurnsThreshold` | Overseer recovery mode: restricted turns | 3 |
| Team AI Overseer System | `teamAiAdaptiveOverseerMinimumStrategyDurationDays` | Overseer minimum strategy duration (days) | 2 |
| Team AI Overseer System | `overseerWinConditionCounterStrategyEnabled` | Overseer win-condition counter-strategies | false |
| Team AI Overseer System | `teamGovernanceMode` | Team Governance Mode | LEADER_DECIDES |
| Team Brain | `teamBrainV63Enabled` | Team Brain | false |
| Team Brain | `teamBrainModeV63` | Team Brain Mode | classic |
| Team Brain | `teamBrainStrategyModesEnabled` | Strategy Modes | false |
| Team Brain | `teamBrainPersonalitiesEnabled` | AI Personalities | false |
| Team Brain | `teamBrainTeammateSupportEnabled` | Teammate Support Logic | false |
| Team Brain | `teamBrainOpponentPressureEnabled` | Opponent Pressure Logic | false |
| Team Brain | `teamBrainComebackLogicEnabled` | Comeback Logic | false |
| Team Brain | `teamBrainRecoveryLogicEnabled` | Recovery Logic | false |
| Team Brain | `teamBrainTravelDisciplineEnabled` | Travel Discipline | false |
| Team Brain | `teamBrainResourceLogicEnabled` | Resource Logic | false |
| Team Brain | `teamBrainExplanationEnabled` | Team Brain Explanations | false |
| Team Brain | `teamBrainTeammateSupportBias` | Team Brain Teammate Support Bias | 1 |
| Team Brain | `teamBrainOpponentPressureBias` | Opponent Pressure Bias | 1 |
| Team Brain | `teamBrainTravelDiscipline` | Travel Discipline Strength | 1 |
| Team Brain | `teamBrainRiskScaling` | Risk Scaling | 1 |
| Team Economy Governor | `teamEconomyGovernorEnabled` | Team Economy Governor Master Switch | false |
| Team Economy Governor | `economyCashFloor` | Economy Cash Floor | 800 |
| Team Economy Governor | `economyRecoveryTarget` | Economy governor recovery target | 5000 |
| Team Economy Governor | `economyMinimumChallengeProbability` | Economy governor minimum challenge odds | 0.65 |
| Team Economy Governor | `economyReserveStrength` | Economy Reserve Strength | balanced |
| Team Economy Governor | `economyEndgameCashConversionEnabled` | Economy governor endgame cash conversion | true |
| Team Economy Governor | `economySpendingApprovalStrictness` | Economy Spending Approval Strictness | balanced |
| Team Economy Governor | `economyGovernorTransparencyEnabled` | Show Economy Governor decisions | true |
| Team Economy Governor | `teamAiGovernorRestrictionDetectionEnabled` | Governor restriction detection | false |
| Team Economy Governor | `teamAiGovernorRestrictionTransparencyEnabled` | Governor restriction transparency | true |
| Team Economy Governor | `teamAiProductiveRecoveryLadderEnabled` | Productive recovery ladder | false |
| Team Economy Governor | `teamAiGovernorAutomaticExceptionsEnabled` | Governor automatic exceptions | false |
| Team Economy Governor | `teamAiGovernorExceptionConsecutiveTurnsThreshold` | Governor exception: restricted turns in a row | 3 |
| Team Economy Governor | `teamAiGovernorExceptionMaxReserveBreach` | Governor exception: maximum reserve breach | 300 |
| Team Economy Governor | `teamAiGovernorExceptionMinProbability` | Governor exception: minimum success odds | 0.6 |
| Team Economy Governor | `teamAiGovernorExceptionMinEvRatio` | Governor exception: minimum expected-value ratio | 1.2 |
| Team Economy Governor | `teamAiGovernorExceptionMaxCost` | Governor exception: maximum cost | 500 |
| Team Economy Governor | `governorCategoryPolicy` | Economy Governor: spending by category | off |
| Team Governance Control Surface | `governanceControlSurfaceEnabled` | Governance Live Control Surface | false |
| Team Governance Control Surface | `teamGovernanceModeOverrides` | Governance mode per team | {} |
| Team Governance Control Surface | `governanceLeaderVoteWeight` | Governance Leader Vote Weight | 2 |
| Team Governance Control Surface | `governanceMemberVoteWeight` | Weight of each member's vote | 1 |
| Team Governance Control Surface | `governanceVoteThreshold` | Governance vote approval threshold | 0.5 |
| Team Governance Control Surface | `governanceConsensusThreshold` | Votes needed for team consensus | 1 |
| Team Governance Control Surface | `governanceWeightSettings` | Governance weights (leader, consensus, risk) | a group of values |
| Team Initiative | `teamInitiativeEnabled` | Team initiative points | false |
| Team Initiative | `teamInitiativeMaximum` | Most initiative a team can hold | 100 |
| Team Initiative | `teamInitiativeGainMultiplier` | How fast teams gain initiative | 1 |
| Team Initiative | `teamInitiativeDecayEnabled` | Unused initiative fades | false |
| Team Initiative | `teamInitiativeVisibleToPlayer` | Show team initiative | true |
| Team Initiative | `teamInitiativeTransparencyEnabled` | Show team initiative details | true |
| Team Plans | `teamAiPlanCommitmentEnabled` | Team plans | false |
| Team Plans | `teamAiPlanCommitmentStrength` | Team plan commitment strength | 60 |
| Team Plans | `teamAiPlanMaximumDurationDays` | Team AI Maximum Plan Duration (Days) | 5 |
| Team Plans | `teamAiPlanReevaluationFrequency` | Team plan re-evaluation (days) | 1 |
| Team Plans | `teamAiPlanInterruptionSensitivity` | Team plan interruption sensitivity | 50 |
| Team Plans | `teamAiPlanTransparencyEnabled` | Team plan transparency | true |
| Team Treasury | `teamTreasuryEnabled` | Team Treasury | false |
| Team Treasury | `teamTreasuryEnabledForFriendlyTeam` | Team treasury for the friendly team | false |
| Team Treasury | `teamTreasuryEnabledForEnemyTeam` | Team treasury for the enemy team | false |
| Team Treasury | `teamTreasuryShowInUi` | Show the team treasury | true |
| Team Treasury | `teamTreasuryShowTransactions` | Show treasury transactions | true |
| Team Treasury | `teamTreasuryAllowManualContributions` | Allow manual treasury contributions | true |
| Team Treasury | `teamTreasuryAllowProtectedCashContribution` | Allow contributing vault-protected cash | false |
| Team Treasury | `teamAiTreasuryContributionEnabled` | AI teammates contribute to the treasury | false |
| Team Treasury | `treasuryAutomaticContributionEnabled` | Automatic treasury contributions | false |
| Team Treasury | `treasuryAutomaticContributionPolicy` | Automatic contribution shares | a group of values |
| Team Treasury | `teamTreasuryMaxAutoContributionPerActorPerDay` | Automatic contribution per player per day (maximum) | 500 |
| Team Treasury | `teamTreasuryMinPersonalCashRemaining` | Minimum personal cash left after contributing | 100 |
| Team Treasury | `teamTreasuryMinContributionAmount` | Minimum contribution amount | 10 |
| Team Treasury | `teamTreasuryContributionCooldownDays` | Contribution cooldown (days) | 0 |
| Team Treasury | `teamTreasuryDisableContributionDuringRecovery` | No contributions during recovery | true |
| Team Treasury | `teamTreasuryReserve` | Team treasury: cash held in reserve | 500 |
| Team Treasury | `teamTreasuryDynamicReserveEnabled` | Dynamic treasury reserve | false |
| Team Treasury | `teamTreasuryAllowHumanFundingRequests` | You can request treasury funding | false |
| Team Treasury | `teamTreasuryAllowRequestsAtZeroCash` | Funding requests allowed at zero cash | true |
| Team Treasury | `teamTreasuryEmergencyOperatingTarget` | Treasury emergency operating target | 250 |
| Team Treasury | `teamTreasuryMaxWithdrawalPerRequest` | Treasury withdrawal per request (maximum) | 1000 |
| Team Treasury | `teamTreasuryMaxWithdrawalPerActorPerDay` | Treasury withdrawal per player per day (maximum) | 1500 |
| Team Treasury | `teamTreasuryRequireApprovalForFriendlyAiWithdrawals` | Approve friendly AI withdrawals | true |
| Team Treasury | `teamTreasuryRequireIntendedAction` | Requests must name the intended action | false |
| Team Treasury | `teamTreasuryReturnUnusedRestrictedFunds` | Return unused restricted funds | true |
| Team Treasury | `teamTreasuryRequestCooldownDays` | Funding request cooldown (days) | 0 |
| Team Treasury | `teamAiTreasuryRequestsEnabled` | AI teammates make treasury requests | false |
| Team Treasury | `countTeamTreasuryTowardVictory` | Treasury counts toward victory | true |
| Teammate Action Sequences | `teamAiActionSequencesEnabled` | Teammate action sequences | false |
| Teammate Action Sequences | `teamAiActionSequencesTransparencyEnabled` | Action sequence transparency | true |
| Teammate Action Sequences | `teamAiSequenceInterruptsEnabled` | Action sequences can be interrupted | false |
| Teammate Action Sequences | `teamAiPhaseSequenceSwitchingEnabled` | Action sequences switch with the match phase | false |
| Teammate Performance Sync 2.0 | `teammatePerformanceSync2Enabled` | Teammate performance sync 2.0 | false |
| Teammate Performance Sync 2.0 | `teammatePerformanceSync2Strength` | Performance sync 2.0 strength | 1 |
| Teammate Performance Sync 2.0 | `teammatePerformanceSync2StrategyLearningEnabled` | Performance sync 2.0 strategy learning | true |
| Teammate Performance Sync 2.0 | `teammatePerformanceSync2ChallengeExpertiseEnabled` | Performance sync 2.0 challenge expertise | true |
| Teammate Performance Sync 2.0 | `teammatePerformanceSync2ChallengeExpertiseMaxBonus` | Challenge expertise maximum bonus | 0.08 |
| Teammate Performance Sync 2.0 | `guaranteedRecoveryProtocolEnabled` | Guaranteed recovery for a struggling AI teammate | false |
| Teammate Performance Sync 2.0 | `guaranteedRecoveryMinimumChallengeProbability` | Guaranteed recovery minimum challenge odds | 0.55 |
| Teammate Performance Sync 2.0 | `teammatePerformanceSync2TransparencyEnabled` | Performance sync 2.0 transparency | true |
| Teammate Performance Sync 2.0 | `teammatePerformanceSyncAssistScope` | Performance sync assist scope | off |
| Teammate Performance Sync 2.0 | `teammatePerformanceSyncMomentumEnabled` | Performance sync momentum | false |
| Teammate Performance Sync 2.0 | `teammatePerformanceSyncExpertiseDecayEnabled` | Performance sync expertise decay | false |
| Teammate Performance Sync 2.0 | `teammatePerformanceSyncExpertiseDecayRate` | Expertise decay rate | 0.05 |
| Threat Targeting | `teamAiThreatTargetingEnabled` | Threat targeting | false |
| Threat Targeting | `teamAiThreatTargetingStrength` | Threat targeting strength | 60 |
| Threat Targeting | `teamAiThreatReevaluationFrequency` | Threat re-evaluation (turns) | 3 |
| Threat Targeting | `teamAiThreatFocusDuration` | Threat focus duration (turns) | 2 |
| Threat Targeting | `teamAiMayTargetFriendlyAiTeammate` | Threat targeting may target a friendly AI teammate | false |
| Threat Targeting | `teamAiThreatTargetingTransparencyEnabled` | Threat targeting transparency | true |
| UI Rescue Mode & Emergency Controls | `uiRescueSettings` | UI Rescue Settings | a group of values |
| UI Rescue Mode & Emergency Controls | `rescueSettings` | Rescue Settings | a group of values |
| Unified Launcher & Dock | `launcherSettings` | Unified Launcher | a group of values |
| Unified Launcher & Dock | `dockSettings` | Widget Dock | a group of values |
| UX Assist Features | `uxAssistPackEnabled` | UX Assist Pack | false |
| UX Assist Features | `simplifiedActionBarEnabled` | Simplified Action Bar | false |
| UX Assist Features | `disabledActionFeedbackEnabled` | Disabled Button Feedback | false |
| UX Assist Features | `interactiveMapEnabled` | Interactive Map | false |
| UX Assist Features | `winConditionCoachEnabled` | Win-Condition Coach | false |
| UX Assist Features | `settingsPresetsEnabled` | Settings Presets | false |
| UX Assist Features | `groupedInventoryCardsEnabled` | Grouped Inventory Cards | false |
| v113.classicLook | `classicStickyToasts` | Classic sticky notifications | false |
| v113.classicLook | `classicPlayScreenLayout` | Classic play-screen layout | false |
| v113.classicRival | `classicRivalV99` | Classic rival (V9.9) | false |
| v113.classicRules | `classicRulesV100` | Classic rules (V10.0) | false |
| v113.essentials | `actionLimitsEnabled` | Daily action limit | true |
| v113.essentials | `playerIntentOnboardingEnabled` | Onboarding hints | true |
| v113.essentials | `visualMode` | Look | enhanced |
| v113.essentials | `classicLayoutV101` | Classic layout (V10.1) | false |
| v113.rivalExtras | `rivalRacesEnabled` | Rival Races | false |
| v113.rivalExtras | `rivalRecapEnabled` | Rival Recap | false |
| v113.teamOs | `teamIntelligenceOsEnabled` | Team Intelligence 2.0 | true |
| v113.teamOs | `teamOsAuthorityLevel` | Team OS Authority | advisor |
| v113.teamOs | `teamOsEnemyEnabled` | Team OS for the enemy team | true |
| v113.teamOs | `teamOsFullInspectionEnabled` | Team OS full inspection (debug) | false |
| v113.turnSummaries | `turnDigestEnabled` | Turn Digest | false |
| What's in the game | `whatsInTheGameEnabled` | What's in the game | true |
| Win Condition & Cash-Out | `winConditionTieBreakers` | Tie-breaker order | ["netWorth","money","regions","challenges"] |

## 3. Without any effect (30)

The new window leaves them out. **What an old save says about them is read and changes nothing, as it did before.** Inside `accessibilitySettings`, `focusRingStyle`, `screenReaderAnnouncements`, `announceVerbosity`, `keyboardNavigationHints`, `restoreFocusOnClose`, `cycleFocusWithTab` and `arrowKeyNavigationEnabled` do nothing either: every window keeps the focus and gives it back, the arrow keys work on the map and results are read out, without a switch.

| Kept as | Name | As the game comes | Why nothing happens |
| --- | --- | --- | --- |
| `rememberCategoryNavigationMode` | Remember Category Navigation Mode | false | The navigation style is already kept with your other preferences, so this extra switch changes nothing. Kept so saved games keep their value. |
| `survivalMechanicsEnabled` | Survival mechanics (territories) | true | Nothing in the game reads this switch (typing "enable survival mechanics" only sets it). Kept so saved games keep their value. |
| `forcedRetreatEnabled` | Forced retreat (territories) | true | Nothing reads this switch in this version; expedition risk follows its own setting. |
| `deterministicRngActive` | Global Deterministic RNG Active | false | nothing reads it |
| `replayTurningPointDetectionEnabled` | Find turning points in replays | true | Replays find turning points whether this is on or off in this version. |
| `replayWhatIfBranchingEnabled` | What-if branches in replays | true | Replays offer branching whether this is on or off in this version. |
| `replayDeveloperDiagnosticsEnabled` | Developer diagnostics in replays | false | Replays show the same diagnostics whether this is on or off in this version. |
| `aiPersonalityVariance` | How much the rival's personality varies | 0.25 | The rival does not read this value in this version. Kept so saved games keep their value. |
| `aiPersistentAivsAiEnabled` | Persist AI-vs-AI Matches | false | AI-vs-AI matches do not consult this switch in this version. |
| `loanEventsEnabled` | Random loan events | false | no loan event was ever built |
| `adaptiveAiMaxDifficulty` | Adaptive AI difficulty ceiling | expert | The adaptive AI does not read this ceiling in this version. Kept so saved games keep their value. |
| `priorityTransparencyEnabled` | Explain how priority conflicts were resolved | true | No panel reads this switch in this version. |
| `decisionTransparencyExplanationDepth` | Decision Explanation Depth | 0.65 | The explanations do not change with this value in this version. |
| `decisionTransparencySamplingDensity` | Decision Transparency: how many decisions are sampled | 1 | The panel samples the same decisions at any value in this version. |
| `decisionTransparencyPanelDensity` | Decision Transparency: panel spacing | comfortable | The panel looks the same at either density in this version. |
| `scenarioEngineV73Enabled` | Scenario engine (V7.3) | false | Scenarios run the same whether this is on or off. The switch is kept so saved games and scenario presets keep their value. |
| `customScenarioBuilderEnabled` | Scenario builder (your own scenarios) | false | This version has no scenario builder screen. The switch is kept so saved games keep their value. |
| `nationalEventsEnabled` | Country-wide events | false | Nothing reads this switch — world events follow their own settings. Kept so saved games keep their value. |
| `v93RecentRare` | Recent rare events (kept by the game) | [] | a list of rare events that nothing fills or reads |
| `friendlyTeamAiPreset` | Friendly teammate AI | supportive | stored with the team set-up, nothing asks for it |
| `vaultProtectionMode` | Cash vault protection mode | spending_reserve | its choice is shown, nothing asks for it |
| `economyRecoverySpendingCap` | Recovery Spending Limit | 0.1 | its slider is shown, nothing asks for it |
| `teamTreasuryAllowAiFundingRequests` | AI teammates can request treasury funding | false | No team treasury code reads this switch in this version. Kept so saved games keep their value. |
| `teamTreasuryAllowPartialApproval` | Allow partial approval of requests | true | its switch is shown, nothing asks for it |
| `aiCalibrationLearningRate` | Learning Rate | 0.05 | Nothing reads this learning rate in this version. Kept so saved games keep their value. |
| `aiTacticalIntelligence` | Rival's tactical intelligence | a group of values | kept in the file only |
| `projectedOutcomeEnabled` | Show projected outcomes | false | It only shows or hides the options below; the projection itself does not check this switch. |
| `humanGovernanceVetoEnabled` | You can veto team decisions | false | its switch is shown, nothing asks for it |
| `governanceVetoUsesPerMatch` | Governance vetoes per match | 3 | No veto counter reads this value in this version. |
| `notificationLaneSettings` | Notification Lane Anchor | a group of values | It placed a second message lane that no message ever used; messages follow the notification position. Kept so saved games keep their value. |

## 4. Kept by the game itself (6)

No choice of the player's: what the game remembers from one match to the next.

| Kept as | What it is | As the game comes |
| --- | --- | --- |
| `playerIntentOnboardingDismissed` | Dismissed onboarding cards (kept by the game) | [] |
| `guidedLearning` | Guided Learning progress | null |
| `guidedFirstRunEnabled` | Guided first match | true |
| `autoModeDiagnosticsDrawerOpen` | Diagnostics drawer stays open | false |
| `deferredTransactions` | Changes waiting for the next match | [] |
| `aiDifficulty` | Rival difficulty (settings copy, unused) | (empty) |
