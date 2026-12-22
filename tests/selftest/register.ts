// <imports> written by `npm run imports`: do not edit this block
import { registerSelfTests } from '../../src/game/core/self-tests-door';
import {
  runAiMemoryPhase1SelfTests, runAiMemoryPhase2SelfTests, runAiMemoryPhase3SelfTests, runAiMemoryPhase4SelfTests, runAiMemoryPhase5SelfTests,
  runAiMemoryPhase61SelfTests, runAiMemoryPhase6SelfTests,
} from './rival/memory';
import { runStrategyPlannerDevTests, runStrategyPlannerM5DevTests, runStrategyPlannerM6DevTests } from './saves/save-load-replay';
import { runAiTuningLabSelfTests } from './advice/ask-the-game';
import { runAutoModeDevSelfTests, runCoPilotDevSelfTests, runPlayerIntentLayerSelfTests, runReplayStudioSelfTests } from './assistants/guardian';
import { runStrategyPlannerM3DevTests, runStrategyPlannerM4DevTests } from './assistants/command-center';
import { runGlobalUISurfaceManagerDevTests } from './assistants/strategy-planner';
import { runV9ExperienceSelfTests } from './screens/play-experience';
import { runGameIntelligence21AsyncSelfTests, runGameIntelligence21SelfTests, runGameIntelligence2AsyncSelfTests, runGameIntelligence2SelfTests } from './advice/game-intelligence-2';
import { runTeamIntelligence2SelfTests, runTeamOsScenarioSelfTests } from './advice/team-intelligence';
import { runGameIntelligence3SelfTests } from './advice/game-intelligence-3';
import { runBackgroundAISelfTests } from './advice/background-ai';
import { runSettingsIntelligence2SelfTests } from './advice/settings-intelligence';
import { runDiplomacyNegotiation2SelfTests } from './world/diplomacy';
import { runStrategicWorldReactionSelfTests } from './world/world-reactions';
import { runLivingRegions2SelfTests } from './world/living-regions';
import { runRegionalFactions2SelfTests } from './world/factions';
import { runV9GameplayCohesionSelfTests } from './advice/cohesion';
import { runStrategicDepthBalanceSelfTests } from './lab/balance-lab';
import { runV9GuidedLearningSelfTests } from './screens/guided-learning';
import { runV93ContentReplayabilitySelfTests } from './rules/scenarios-and-dilemmas';
import { runV94GameFeelPolishSelfTests } from './screens/feedback-and-polish';
import { runV95ReleaseCheck, runV95ReleaseReadinessSelfTests } from './saves/stability-and-release-checks';
import { runV96HumanVsAiFidelitySelfTests } from './rival/turn-controller';
import { runV100NationalSystemsSelfTests } from './world/national-systems';
import { runV101IndustriesSupplyChainsSelfTests } from './world/industries';
import { runV102StrategicInfrastructureNetworksSelfTests } from './world/infrastructure';
import { runV103NationalMegaprojectSelfTests } from './world/megaprojects';
import { runV104NationalDevelopmentSelfTests } from './world/development-strategy';
import { runV105InnovationCapabilitiesSelfTests } from './world/innovation';
import { runV106ResilienceSystemicRiskSelfTests } from './world/resilience';
import { runV107DynamicNationalPrioritiesSelfTests } from './world/national-priorities';
import { runV108RegionalCompetitionSelfTests } from './world/economic-geography';
import { runV109StrategicCapitalSelfTests } from './world/strategic-capital';
import { runV1010WorkforceHumanCapitalSelfTests } from './world/workforce-checks';
import { runV1011AdaptiveGovernanceSelfTests } from './world/state-capacity-screens';
import { runV1012PublicFinanceSelfTests } from './world/public-finance';
import { runV1013HouseholdsLivingStandardsSelfTests } from './world/households';
import { runV96ExperienceModesSelfTests } from './advice/experience-modes';
import { runV96ChallengeDecisionSelfTests } from './rules/challenge-decisions';
import { runV96ChallengeContentSelfTests } from './rules/challenge-expansion';
import { runV96MapMotionSoundSelfTests } from './screens/map-motion-sound';
import { runV96OpponentMindSelfTests } from './rival/opponent-mind';
import { runV96MatchShapeSelfTests } from './rules/match-shape';
import { runV96PerformanceSelfTests } from './core/state-slices';
import { runV96GuidedFirstRunSelfTests } from './screens/first-run';
import { runV97CorrectnessSweepSelfTests } from './core/type-hardening';
import { runV98CampaignStateSelfTests } from './saves/campaign';
import { runV99FoundationsSelfTests } from './data/foundations-v99';
import { runV99TrustworthyAdviceSelfTests } from './advice/trustworthy-advice';
import { runV99MatchFlowSelfTests } from './rival/match-flow';
import { runV99SessionSafetySelfTests } from './saves/session-safety';
import { runV99PlayScreenRulesSelfTests } from './screens/play-screen-v99';
import { runV99MatchRecoverySelfTests } from './saves/match-recovery';
import { runV99MatchJournalSelfTests } from './screens/match-journal';
import { runV99TurnDigestSelfTests } from './screens/turn-digest';
import { runV100FoundationsSelfTests, runV100RivalRacesSelfTests } from './rules/rival-races';
import { runV101FoundationsSelfTests } from './data/foundations-v101';
import { runV101EconomySelfTests } from './rules/pay-and-challenge-balance';
import { runV101RivalSelfTests } from './rival/parity-and-recap';
import { runV101MatchRulesSelfTests } from './rules/match-rules-and-endings';
import { runV101FirstRunSelfTests } from './saves/first-run-and-save-safety';
import { runV101PlayScreenSelfTests } from './screens/play-screen-v101';
import { runV101SettingsSelfTests } from './screens/settings-truth';
import { runV101AdviceSelfTests } from './advice/advice-you-can-trust';
import { runV101WorldSelfTests } from './world/world-layer-honesty';
import { runV101ContentSelfTests } from './rules/content-and-daily';
import { runV101EngineSelfTests } from './core/engine-integrity';
import { runV110FindAnythingSelfTests } from './screens/find-anything';
import { runV113SettingsLayersSelfTests } from './screens/find-anything-words';
import { runV114WhatsInTheGameSelfTests } from './screens/whats-in-the-game-map';
import { runV115DockedPanelSelfTests } from './screens/docked-panel-map';
import { runV116SwitchOverSelfTests } from './screens/switch-over-checks';
// </imports>
// Hands the self-tests to the developer screens (src/game/core/self-tests-door.ts).
registerSelfTests({
  runAiMemoryPhase1SelfTests,
  runAiMemoryPhase2SelfTests,
  runAiMemoryPhase3SelfTests,
  runAiMemoryPhase4SelfTests,
  runAiMemoryPhase5SelfTests,
  runAiMemoryPhase61SelfTests,
  runAiMemoryPhase6SelfTests,
  runAiTuningLabSelfTests,
  runAutoModeDevSelfTests,
  runBackgroundAISelfTests,
  runCoPilotDevSelfTests,
  runDiplomacyNegotiation2SelfTests,
  runGameIntelligence21AsyncSelfTests,
  runGameIntelligence21SelfTests,
  runGameIntelligence2AsyncSelfTests,
  runGameIntelligence2SelfTests,
  runGameIntelligence3SelfTests,
  runGlobalUISurfaceManagerDevTests,
  runLivingRegions2SelfTests,
  runPlayerIntentLayerSelfTests,
  runRegionalFactions2SelfTests,
  runReplayStudioSelfTests,
  runSettingsIntelligence2SelfTests,
  runStrategicDepthBalanceSelfTests,
  runStrategicWorldReactionSelfTests,
  runStrategyPlannerDevTests,
  runStrategyPlannerM3DevTests,
  runStrategyPlannerM4DevTests,
  runStrategyPlannerM5DevTests,
  runStrategyPlannerM6DevTests,
  runTeamIntelligence2SelfTests,
  runTeamOsScenarioSelfTests,
  runV100FoundationsSelfTests,
  runV100NationalSystemsSelfTests,
  runV100RivalRacesSelfTests,
  runV1010WorkforceHumanCapitalSelfTests,
  runV1011AdaptiveGovernanceSelfTests,
  runV1012PublicFinanceSelfTests,
  runV1013HouseholdsLivingStandardsSelfTests,
  runV101AdviceSelfTests,
  runV101ContentSelfTests,
  runV101EconomySelfTests,
  runV101EngineSelfTests,
  runV101FirstRunSelfTests,
  runV101FoundationsSelfTests,
  runV101IndustriesSupplyChainsSelfTests,
  runV101MatchRulesSelfTests,
  runV101PlayScreenSelfTests,
  runV101RivalSelfTests,
  runV101SettingsSelfTests,
  runV101WorldSelfTests,
  runV102StrategicInfrastructureNetworksSelfTests,
  runV103NationalMegaprojectSelfTests,
  runV104NationalDevelopmentSelfTests,
  runV105InnovationCapabilitiesSelfTests,
  runV106ResilienceSystemicRiskSelfTests,
  runV107DynamicNationalPrioritiesSelfTests,
  runV108RegionalCompetitionSelfTests,
  runV109StrategicCapitalSelfTests,
  runV110FindAnythingSelfTests,
  runV113SettingsLayersSelfTests,
  runV114WhatsInTheGameSelfTests,
  runV115DockedPanelSelfTests,
  runV116SwitchOverSelfTests,
  runV93ContentReplayabilitySelfTests,
  runV94GameFeelPolishSelfTests,
  runV95ReleaseCheck,
  runV95ReleaseReadinessSelfTests,
  runV96ChallengeContentSelfTests,
  runV96ChallengeDecisionSelfTests,
  runV96ExperienceModesSelfTests,
  runV96GuidedFirstRunSelfTests,
  runV96HumanVsAiFidelitySelfTests,
  runV96MapMotionSoundSelfTests,
  runV96MatchShapeSelfTests,
  runV96OpponentMindSelfTests,
  runV96PerformanceSelfTests,
  runV97CorrectnessSweepSelfTests,
  runV98CampaignStateSelfTests,
  runV99FoundationsSelfTests,
  runV99MatchFlowSelfTests,
  runV99MatchJournalSelfTests,
  runV99MatchRecoverySelfTests,
  runV99PlayScreenRulesSelfTests,
  runV99SessionSafetySelfTests,
  runV99TrustworthyAdviceSelfTests,
  runV99TurnDigestSelfTests,
  runV9ExperienceSelfTests,
  runV9GameplayCohesionSelfTests,
  runV9GuidedLearningSelfTests,
});
