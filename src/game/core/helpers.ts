// <imports> written by `npm run imports`: do not edit this block
import { ALL_CHALLENGE_DIFFICULTIES, GRAND_TOUR_FINAL_CHALLENGE, GRAND_TOUR_FINAL_REGION, REGIONS, WIN_METRIC_PROFILES } from '../data/regions-challenges-goods';
import {
  type AiFairnessPreference, type AiIntelligencePreference, type AssistanceLevel, type AutomationPreference, deriveDomainSeed, type DirectiveStrength,
  type EconomySpendCategory, type EmergencyReasonTag, type ExperienceStyle, type GameComplexityPreference, type GameModeSelection,
  type GamePacePreference, type GuidancePreference, mulberry32Next, type RandomnessPreference, RNG_STREAM_NAMES, RNG_STREAMS_WHEN_USED,
  type RngAuditPolicy, type RngAuditSnapshot, type RngScopeDomain, type RngStreamState, type SmartSettingsCategory, type TeamCoordinationPreference,
  type UnscopedRngIncident, type WinMetric, xoshiro256starstarNext,
} from '../data/types';
import {
  createDefaultAccessibilitySettings, createDefaultAutoHideSettings, createDefaultConflictControlSettings, createDefaultDiagnosticsSettings,
  createDefaultDockSettings, createDefaultGameSettings, createDefaultGrandTourProgress, createDefaultGrandTourState, createDefaultLauncherSettings,
  createDefaultModalSizeSettings, createDefaultNotificationLaneSettings, createDefaultPresetSettings, createDefaultSafeAreaPreviewSettings,
  createDefaultSmartSettingsProfile, createDefaultUiRescueSettings, DEFAULT_FLOATING_UI_PRIORITY_MATRIX, DEFAULT_GAME_SETTINGS,
  V115_CONTESTED_DESCRIPTION, V115_CONTESTED_LABEL,
} from '../data/default-settings';
import { type GameSettingsState, type ReplayEventCategory, type ReplayFile, type SettingsCategoryNavigationMode } from '../saves/save-load-replay';
import { type ActorState } from '../rules/actions-and-reducer';
import {
  COPILOT_AUTHORITY_MODES, type CoPilotAuthorityMode, type CoPilotUiConceptualMode, type ExtendedGameState, type GameState,
  mapTechnicalSettingsToConceptualMode, sanitizeAutoModeGlobalSettings, sanitizeCommandCenterSettings, sanitizeGuardianAiSettings,
} from '../rival/decision-systems';
import { type AIAction, type TeamAiContext, type WinConditionContext } from '../advice/ask-the-game';
import { type AiAlgorithmConfig, evaluateAiCommandCenterGamePhaseVisibility, sanitizeCoPilotSettings } from '../assistants/guardian';
import { sanitizeStrategyPlannerSettings } from '../assistants/command-center';
import {
  type ClauseASTNode, type ParsedGameExperienceIntent, type SmartControllableSettingDefinition, type SmartSettingsChange, type SmartSettingsConflict,
  type SmartSettingsPlan, type SmartSettingsPreset, type SmartSettingsProfile, type SmartSettingsRule, type SmartSettingsTranslationContext,
  type TeamOverseerState,
} from '../assistants/strategy-planner';
import { sanitizePriorityMatrix } from '../screens/shared-parts';
import {
  type ActorAutoModePolicy, type AiOperationsAuditorState, type AutoModeGlobalSettings, type AutoModePermission, type PhaseSequenceAssignment,
  type TeamAutoModePolicy, type TeammateSequence,
} from '../assistants/team-oversight';
import { coerceExperienceMode, LEGACY_EXPERIENCE_MODE } from '../advice/experience-modes';
import { isReducedMotionPreference, isVisualMode, sanitizeSoundVolume } from '../screens/map-motion-sound';
import { sanitizeMatchShapeSetting } from '../rules/match-shape';
import { coerceRivalTurnPace } from '../data/foundations-v99';
import { v99EnforceSettingTypes } from '../saves/session-safety';
import { challengePointsFor } from '../rules/content-and-daily';
import { v101AppendBoundedRngDraw } from './engine-integrity';
import { v110SurfaceRegistryAdditions } from '../data/foundations-v110';
import { v114SurfaceRegistryAdditions } from '../screens/whats-in-the-game';
import { v115SurfaceRegistryAdditions } from '../screens/docked-panel';
import { isGuardCare } from '../play/atlas-guard';
// </imports>
// ============================================================================
// SECTION 5: CORE HELPERS AND UTILITIES
// ============================================================================


export const AI_STRATEGY_LAB_PRESETS_V63: Record<AiStrategyLabPreset, Partial<Record<AiEvaluationFactorId, number>>> = {
  classic: {
    profit: 1,
    risk: 1,
    cash_safety: 1,
    travel: 1,
    challenge: 1,
    resource: 1,
    support: 1,
    coordination: 1,
    shared_cash: 1,
    role_obedience: 1,
    comeback: 1,
    sabotage: 1,
    long_term: 1,
    region_control: 1
  },
  balanced: {
    profit: 1.1,
    risk: 1,
    cash_safety: 1.1,
    travel: 1,
    challenge: 1.1,
    resource: 1,
    support: 1,
    coordination: 1,
    shared_cash: 1,
    role_obedience: 1,
    comeback: 1,
    sabotage: 1,
    long_term: 1,
    region_control: 1
  },
  smarter_teammate: {
    profit: 1.1,
    risk: 1.1,
    cash_safety: 1.2,
    travel: 0.9,
    challenge: 1,
    resource: 1.1,
    support: 1.6,
    coordination: 1.4,
    shared_cash: 1.3,
    role_obedience: 1.2,
    comeback: 1,
    sabotage: 0.5,
    long_term: 0.9,
    region_control: 1
  },
  aggressive_opponent: {
    profit: 1.25,
    risk: 0.65,
    cash_safety: 0.8,
    travel: 1.2,
    challenge: 1.4,
    resource: 1,
    support: 0.9,
    coordination: 1.1,
    shared_cash: 0.8,
    role_obedience: 1,
    comeback: 1.5,
    sabotage: 1.4,
    long_term: 0.8,
    region_control: 1.2
  },
  safe_saver: {
    profit: 1.1,
    risk: 1.5,
    cash_safety: 1.6,
    travel: 0.7,
    challenge: 0.8,
    resource: 1,
    support: 1,
    coordination: 1,
    shared_cash: 1.4,
    role_obedience: 1,
    comeback: 0.8,
    sabotage: 0.5,
    long_term: 1.1,
    region_control: 0.9
  },
  resource_trader: {
    profit: 1.2,
    risk: 1,
    cash_safety: 1,
    travel: 1,
    challenge: 0.8,
    resource: 1.7,
    support: 1,
    coordination: 1.1,
    shared_cash: 1,
    role_obedience: 1,
    comeback: 1,
    sabotage: 0.6,
    long_term: 1,
    region_control: 0.8
  },
  challenge_hunter: {
    profit: 1.1,
    risk: 0.8,
    cash_safety: 0.9,
    travel: 1.1,
    challenge: 1.7,
    resource: 0.8,
    support: 0.9,
    coordination: 1,
    shared_cash: 0.9,
    role_obedience: 1,
    comeback: 1.2,
    sabotage: 0.7,
    long_term: 0.7,
    region_control: 1
  },
  chaos_mode: {
    profit: 1.1,
    risk: 0.45,
    cash_safety: 0.6,
    travel: 1.4,
    challenge: 1.4,
    resource: 1,
    support: 0.8,
    coordination: 0.7,
    shared_cash: 0.6,
    role_obedience: 0.6,
    comeback: 1.6,
    sabotage: 1.8,
    long_term: 0.5,
    region_control: 1.3
  }
};

// V10.1 (SECTION 20BJ): `v101Points` (true in a V10.1 match: isV101Match) scores every challenge by challengePointsFor — the 32
// legacy ones as before, and also the authored, follow-up, generated and territory challenges, which each paid 1 point here. Off = as before.
export const computeActorChallengeScore = (actor: { challengesCompleted?: unknown } | null | undefined, v101Points: boolean = false): number => {
  if (!actor) return 0;
  const names: string[] = Array.isArray(actor.challengesCompleted)
    ? (actor.challengesCompleted as string[])
    : [];
  if (v101Points) return names.reduce((sum, name) => sum + challengePointsFor(name), 0);
  return names.reduce((sum, name) => sum + (ALL_CHALLENGE_DIFFICULTIES[name] || 1), 0);
};

export const computeTeamChallengeScore = (teamId: string, teamActorsList?: ReadonlyArray<{ challengesCompleted?: unknown }>, v101Points: boolean = false): number => {
  const actors = Array.isArray(teamActorsList) ? teamActorsList : [];
  return actors.reduce((sum, actor) => sum + computeActorChallengeScore(actor, v101Points), 0);
};

type WinGoalKind = 'money' | 'net_worth' | 'regions' | 'challenges';

export interface WinMetricProfile {
  id: WinMetric;
  goalKind: WinGoalKind;
  preferredRole: TeamAiRole;
  favouredActions: string[];
  endgameBonusActions: string[];
  focusDomain: 'economy' | 'region_control' | 'investments' | 'challenges';
  roleDistribution: Record<TeamAiRole, number>;
  favouredDirectives: string[];
  treasuryAdvancesMetric: boolean;
  standingImportance: number;
  phaseEmphasis: Record<GamePhase, number>;
  riskPosture: {
    varianceAppetite: number;
    lossAversion: number;
  };
  label: string;
  shortLabel: string;
  icon: string;
  description: string;
  formatValue: (value: number) => string;
  formatCoachValue: (value: number) => string;
  getDisplayLabel: (options?: { isTeam?: boolean; sideLabel?: string }) => string;
  getGoalText: (teamMode?: boolean) => string;
  getValue: (params: {
    side: 'player' | 'opponent';
    teamMode: boolean;
    playerControlledRegions: number;
    aiControlledRegions: number;
    player: any;
    aiPlayer: any;
    computeTeamMoney: (teamId: string) => number;
    computeTeamNetWorth: (teamId: string) => number;
    computeNetWorth: (actor: any) => number;
    getTeamActors: (teamId: string) => any[];
    teamsById: Record<string, any>;
    vaultExclusionActive: boolean;
    treasuryInclusionActive: boolean;
    v101Points?: boolean; // V10.1 (SECTION 20BJ): score challenges by challengePointsFor (a V10.1 match)
  }) => number;
  lowCashThreshold: number;
  aiActionScoreBaseline: number;
  aiActionPriority: number;
  weights: {
    economyDomain: number;
    regionControlDomain: number;
    investmentsDomain: number;
    craftingScoreMultiplier: number;
    craftingAssetBonus: boolean;
    survivalCashBonus: number;
    spendingFocusName: string;
  };
  opponentThreatWeights: {
    moneyThreatWeight: number;
    regionThreatWeight: number;
    challengeThreatWeight: number;
    netWorthThreatWeight: number;
  };
  negotiation: {
    acceptThreshold: number;
    needsRegionAcceptBonus: number;
    maxPendingProposals: number;
    baseCashMultiplier: number;
    tradeCancelRatio: number;
  };
  describeBehavior: (decisionType?: string) => string;
  getCoachRecommendation: (delta: number, context?: WinConditionContext) => string;
}

export const WIN_METRIC_OPTIONS: WinMetric[] = ['money', 'netWorth', 'regions', 'challenges'];
export const WIN_METRIC_LABELS: Record<WinMetric, string> = Object.fromEntries(
  WIN_METRIC_OPTIONS.map(metric => [metric, WIN_METRIC_PROFILES[metric].label])
) as Record<WinMetric, string>;
export const WIN_METRIC_SHORT_LABELS: Record<WinMetric, string> = Object.fromEntries(
  WIN_METRIC_OPTIONS.map(metric => [metric, WIN_METRIC_PROFILES[metric].shortLabel])
) as Record<WinMetric, string>;
export type GamePhase = 'early' | 'mid' | 'late';

export function getGamePhase(currentDay: number, totalDays: number): GamePhase {
  const progress = currentDay / Math.max(1, totalDays);
  if (progress <= 0.33) return 'early';
  if (progress <= 0.70) return 'mid';
  return 'late';
}

export type RiskPosture = 'conservative' | 'balanced' | 'aggressive' | 'desperate';

export function getDynamicRiskPosture(
  actor: ActorState,
  team: TeamState | null,
  opponentTeam: TeamState | null,
  context: Partial<TeamAiContext>
): RiskPosture {
  const currentDay = context.day || 1;
  const totalDays = context.totalDays || 30;
  const phase = getGamePhase(currentDay, totalDays);
  const opponentLead = context.opponentLead || 0;
  const actorMoney = actor.money || 0;

  const profile = context.settings?.aiWinConditionAdaptationV2Enabled && context.winCondition
    ? WIN_METRIC_PROFILES[context.winCondition]
    : null;
  const varianceAppetite = profile?.riskPosture?.varianceAppetite ?? 1.0;
  const lossAversion = profile?.riskPosture?.lossAversion ?? 1.0;

  let effectiveLead = opponentLead;
  if (profile) {
    effectiveLead = opponentLead / Math.max(0.5, varianceAppetite);
  }

  if (phase === 'late' && (effectiveLead > 300 || actorMoney < 200)) return 'desperate';
  if (effectiveLead > (100 * lossAversion) || (phase === 'late' && effectiveLead >= 0)) return 'aggressive';
  if (phase === 'early' && effectiveLead <= 0 && lossAversion >= 1.0) return 'conservative';
  if (effectiveLead < -300) return 'conservative';

  return 'balanced';
}


export const getGrandTourProgress = (state: GrandTourState | undefined | null, actorId: string): GrandTourActorProgress => {
  const progress = state?.progressByActorId?.[actorId];
  if (!progress) return createDefaultGrandTourProgress();
  const requiredRegions = state?.requiredRegions?.length ? state.requiredRegions : Object.keys(REGIONS);
  const stamps = Array.isArray(progress.stamps)
    ? Array.from(new Set(progress.stamps.filter(regionCode => requiredRegions.includes(regionCode))))
    : [];
  return {
    stamps,
    finalUnlocked: Boolean(progress.finalUnlocked) || requiredRegions.every(regionCode => stamps.includes(regionCode)),
    finalCompleted: Boolean(progress.finalCompleted)
  };
};

export const normalizeGrandTourState = (value: unknown): GrandTourState => {
  const defaults = createDefaultGrandTourState();
  if (!value || typeof value !== 'object') return defaults;
  const source = value as Partial<GrandTourState>;
  const requiredRegions = Array.isArray(source.requiredRegions)
    ? Array.from(new Set(source.requiredRegions.filter(regionCode => typeof regionCode === 'string' && REGIONS[regionCode])))
    : defaults.requiredRegions;
  const normalizedRequiredRegions = requiredRegions.length > 0 ? requiredRegions : defaults.requiredRegions;
  const progressByActorId = typeof source.progressByActorId === 'object' && source.progressByActorId !== null
    ? Object.entries(source.progressByActorId).reduce<Record<string, GrandTourActorProgress>>((acc, [actorId, progress]) => {
        if (typeof actorId !== 'string') return acc;
        const rawProgress = progress as Partial<GrandTourActorProgress>;
        const stamps = Array.isArray(rawProgress?.stamps)
          ? Array.from(new Set(rawProgress.stamps.filter(regionCode => typeof regionCode === 'string' && normalizedRequiredRegions.includes(regionCode))))
          : [];
        acc[actorId] = {
          stamps,
          finalUnlocked: Boolean(rawProgress?.finalUnlocked) || normalizedRequiredRegions.every(regionCode => stamps.includes(regionCode)),
          finalCompleted: Boolean(rawProgress?.finalCompleted)
        };
        return acc;
      }, {})
    : {};
  return {
    progressByActorId,
    winnerActorId: typeof source.winnerActorId === 'string' ? source.winnerActorId : null,
    finalChallengeRegion: GRAND_TOUR_FINAL_REGION as 'ACT',
    requiredRegions: normalizedRequiredRegions
  };
};

export const updateGrandTourProgressForChallenge = (
  state: GrandTourState | undefined | null,
  actorId: string,
  regionCode: string,
  challengeName: string
): GrandTourState => {
  const normalized = normalizeGrandTourState(state);
  if (!REGIONS[regionCode] || !actorId) return normalized;
  const current = getGrandTourProgress(normalized, actorId);
  const nextStamps = current.stamps.includes(regionCode) ? current.stamps : [...current.stamps, regionCode];
  const finalUnlocked = normalized.requiredRegions.every(requiredRegion => nextStamps.includes(requiredRegion));
  const completingFinale = regionCode === normalized.finalChallengeRegion
    && challengeName === GRAND_TOUR_FINAL_CHALLENGE.name
    && finalUnlocked;
  const nextProgress: GrandTourActorProgress = {
    stamps: nextStamps,
    finalUnlocked,
    finalCompleted: current.finalCompleted || completingFinale
  };
  return {
    ...normalized,
    progressByActorId: {
      ...normalized.progressByActorId,
      [actorId]: nextProgress
    },
    winnerActorId: normalized.winnerActorId || (nextProgress.finalCompleted ? actorId : null)
  };
};

export function sanitizeGameSettings(input: unknown): GameSettingsState {
  if (!input || typeof input !== 'object' || input === null) {
    return createDefaultGameSettings();
  }
  const src = input as Record<string, unknown>;
  const defaults = createDefaultGameSettings();
  const navModeOptions: SettingsCategoryNavigationMode[] = [
    'full', 'full_categories', 'collapsed_active', 'compact', 'compact_categories',
    'current_only', 'current_category_only', 'dropdown', 'category_dropdown', 'hidden', 'hidden_navigation'
  ];
  const navMode = typeof src.settingsCategoryNavigationMode === 'string' && navModeOptions.includes(src.settingsCategoryNavigationMode as any)
    ? (src.settingsCategoryNavigationMode as SettingsCategoryNavigationMode)
    : defaults.settingsCategoryNavigationMode;
  const sanitizedConflictControl = sanitizeConflictControlSettings(src.conflictControlSettings || {
    enabled: typeof src.conflictControlEnabled === 'boolean' ? src.conflictControlEnabled : true,
    allowRelocation: typeof src.conflictAllowRelocation === 'boolean' ? src.conflictAllowRelocation : true,
    returnToPreferred: typeof src.conflictReturnToPreferred === 'boolean' ? src.conflictReturnToPreferred : true,
    showConflictExplanations: typeof src.conflictShowExplanations === 'boolean' ? src.conflictShowExplanations : false,
    customPriorityOrder: sanitizePriorityMatrix(src.floatingUiPriorityMatrix as Record<string, number>)
  });

  // V9.9 (SECTION 20AT): the result then goes through a generic type pass — every key that has a default must hold a
  // value of the default's kind (boolean / finite number / string / array / plain object), otherwise it reads as the
  // default. Valid values pass through untouched, so nothing shifts for settings that were already well-formed.
  return v99EnforceSettingTypes({
    ...defaults,
    ...(src as Partial<GameSettingsState>),
    allowSettingsCategoryCollapse: typeof src.allowSettingsCategoryCollapse === 'boolean' ? src.allowSettingsCategoryCollapse : defaults.allowSettingsCategoryCollapse,
    startSettingsCategoryCollapsed: typeof src.startSettingsCategoryCollapsed === 'boolean' ? src.startSettingsCategoryCollapsed : defaults.startSettingsCategoryCollapsed,
    settingsCategoryNavigationMode: navMode,
    // V9.6 (SECTION 20AG): a settings blob without the key is pre-V9.6 content → 'full'.
    experienceMode: coerceExperienceMode(src.experienceMode, LEGACY_EXPERIENCE_MODE),
    // V9.6 (SECTION 20AJ): presentation preferences fall back to their defaults when malformed.
    visualMode: isVisualMode(src.visualMode) ? src.visualMode : defaults.visualMode,
    soundEnabled: typeof src.soundEnabled === 'boolean' ? src.soundEnabled : defaults.soundEnabled,
    soundVolume: src.soundVolume === undefined ? defaults.soundVolume : sanitizeSoundVolume(src.soundVolume),
    reducedMotion: isReducedMotionPreference(src.reducedMotion) ? src.reducedMotion : defaults.reducedMotion,
    // V9.6 (SECTION 20AL): match-shape tunables are clamped to their ranges (defaults when malformed or absent).
    matchShapeEnabled: typeof src.matchShapeEnabled === 'boolean' ? src.matchShapeEnabled : defaults.matchShapeEnabled,
    matchObjectiveWeight: sanitizeMatchShapeSetting(src.matchObjectiveWeight, defaults.matchObjectiveWeight, 0, 3),
    comebackStrength: sanitizeMatchShapeSetting(src.comebackStrength, defaults.comebackStrength, 0, 2),
    comebackFullGap: sanitizeMatchShapeSetting(src.comebackFullGap, defaults.comebackFullGap, 0.1, 0.95),
    finalStretchPct: sanitizeMatchShapeSetting(src.finalStretchPct, defaults.finalStretchPct, 5, 50),
    // V9.6 (SECTION 20AN): a settings blob without the key keeps the default (ON).
    guidedFirstRunEnabled: typeof src.guidedFirstRunEnabled === 'boolean' ? src.guidedFirstRunEnabled : defaults.guidedFirstRunEnabled,
    // V9.7 (SECTION 20AO): only a real boolean turns canonical routing on.
    canonicalActionRoutingV97: typeof src.canonicalActionRoutingV97 === 'boolean' ? src.canonicalActionRoutingV97 : defaults.canonicalActionRoutingV97,
    // V9.8 (SECTION 20AP): only a real boolean turns campaign mode on.
    rivalryCampaignEnabled: typeof src.rivalryCampaignEnabled === 'boolean' ? src.rivalryCampaignEnabled : defaults.rivalryCampaignEnabled,
    // V9.9 (SECTION 20AQ): only a real boolean switches a V9.9 feature or a "classic" presentation on; an unknown pace is 'normal'.
    matchRecoveryEnabled: typeof src.matchRecoveryEnabled === 'boolean' ? src.matchRecoveryEnabled : defaults.matchRecoveryEnabled,
    matchJournalEnabled: typeof src.matchJournalEnabled === 'boolean' ? src.matchJournalEnabled : defaults.matchJournalEnabled,
    turnDigestEnabled: typeof src.turnDigestEnabled === 'boolean' ? src.turnDigestEnabled : defaults.turnDigestEnabled,
    rivalTurnPace: coerceRivalTurnPace(src.rivalTurnPace, 'normal'),
    classicStickyToasts: typeof src.classicStickyToasts === 'boolean' ? src.classicStickyToasts : defaults.classicStickyToasts,
    classicPlayScreenLayout: typeof src.classicPlayScreenLayout === 'boolean' ? src.classicPlayScreenLayout : defaults.classicPlayScreenLayout,
    warnBeforeUnloadEnabled: typeof src.warnBeforeUnloadEnabled === 'boolean' ? src.warnBeforeUnloadEnabled : defaults.warnBeforeUnloadEnabled, // V9.9 (SECTION 20AT, W4A)
    // V10.0 (SECTIONS 20AY/20AZ): only a real boolean switches Rival Races or the classic rival on.
    rivalRacesEnabled: typeof src.rivalRacesEnabled === 'boolean' ? src.rivalRacesEnabled : defaults.rivalRacesEnabled,
    classicRivalV99: typeof src.classicRivalV99 === 'boolean' ? src.classicRivalV99 : defaults.classicRivalV99,
    // V10.1 (SECTION 20BA): only a real boolean switches a V10.1 feature or the classic rules on.
    rivalRecapEnabled: typeof src.rivalRecapEnabled === 'boolean' ? src.rivalRecapEnabled : defaults.rivalRecapEnabled,
    dailyFixedRulesEnabled: typeof src.dailyFixedRulesEnabled === 'boolean' ? src.dailyFixedRulesEnabled : defaults.dailyFixedRulesEnabled,
    classicRulesV100: typeof src.classicRulesV100 === 'boolean' ? src.classicRulesV100 : defaults.classicRulesV100,
    findAnythingEnabled: typeof src.findAnythingEnabled === 'boolean' ? src.findAnythingEnabled : defaults.findAnythingEnabled, // V11.0 (SECTION 20BL): only a real boolean switches it on
    settingsLayersEnabled: typeof src.settingsLayersEnabled === 'boolean' ? src.settingsLayersEnabled : defaults.settingsLayersEnabled, // V11.0 (SECTION 20BN): only a real boolean switches it on
    whatsInTheGameEnabled: typeof src.whatsInTheGameEnabled === 'boolean' ? src.whatsInTheGameEnabled : defaults.whatsInTheGameEnabled, // V11.0 (SECTION 20BP): only a real boolean switches it on
    dockedPanelEnabled: typeof src.dockedPanelEnabled === 'boolean' ? src.dockedPanelEnabled : defaults.dockedPanelEnabled, // V11.0 (SECTION 20BR): only a real boolean switches it on
    classicLayoutV101: typeof src.classicLayoutV101 === 'boolean' ? src.classicLayoutV101 : defaults.classicLayoutV101, // V11.0 (SECTION 20BU): only a real boolean switches it on
    atlasPlayScreen: typeof src.atlasPlayScreen === 'boolean' ? src.atlasPlayScreen : defaults.atlasPlayScreen,
    moveCheck: isGuardCare(src.moveCheck) ? src.moveCheck : defaults.moveCheck,
    contestedRules: typeof src.contestedRules === 'boolean' ? src.contestedRules : defaults.contestedRules,
    rememberCategoryNavigationState: typeof src.rememberCategoryNavigationState === 'boolean' ? src.rememberCategoryNavigationState : defaults.rememberCategoryNavigationState,
    rememberCategoryNavigationMode: typeof src.rememberCategoryNavigationMode === 'boolean' ? src.rememberCategoryNavigationMode : defaults.rememberCategoryNavigationMode,
    autoCollapseCategoriesOnNarrow: typeof src.autoCollapseCategoriesOnNarrow === 'boolean' ? src.autoCollapseCategoriesOnNarrow : defaults.autoCollapseCategoriesOnNarrow,
    conflictControlSettings: sanitizedConflictControl,
    conflictControlEnabled: sanitizedConflictControl.enabled,
    conflictAllowRelocation: sanitizedConflictControl.allowRelocation,
    conflictReturnToPreferred: sanitizedConflictControl.returnToPreferred,
    conflictShowExplanations: sanitizedConflictControl.showConflictExplanations,
    floatingUiPriorityMatrix: { ...(sanitizedConflictControl.customPriorityOrder || DEFAULT_FLOATING_UI_PRIORITY_MATRIX) },
    autoModeSettings: sanitizeAutoModeGlobalSettings(src.autoModeSettings),
    coPilotSettings: (() => {
      const cp = sanitizeCoPilotSettings(src.coPilotSettings);
      if (typeof src.coPilotEnabled === 'boolean') cp.coPilotEnabled = src.coPilotEnabled;
      if (typeof src.coPilotAuthorityMode === 'string' && COPILOT_AUTHORITY_MODES.includes(src.coPilotAuthorityMode as any)) cp.authorityMode = src.coPilotAuthorityMode as CoPilotAuthorityMode;
      return cp;
    })(),
    smartSettingsProfile: (() => {
      const sp = sanitizeSmartSettingsProfile(src.smartSettingsProfile);
      const cp = sanitizeCoPilotSettings(src.coPilotSettings);
      const effEnabled = typeof src.coPilotEnabled === 'boolean' ? src.coPilotEnabled : cp.coPilotEnabled;
      const effMode = typeof src.coPilotAuthorityMode === 'string' && COPILOT_AUTHORITY_MODES.includes(src.coPilotAuthorityMode as any) ? (src.coPilotAuthorityMode as CoPilotAuthorityMode) : cp.authorityMode;
      sp.coPilotMode = mapTechnicalSettingsToConceptualMode(effEnabled, effMode);
      return sp;
    })(),
    guardianAiSettings: sanitizeGuardianAiSettings(src.guardianAiSettings),
    commandCenterSettings: sanitizeCommandCenterSettings(src.commandCenterSettings),
    strategyPlannerSettings: sanitizeStrategyPlannerSettings(src.strategyPlannerSettings),
    launcherSettings: sanitizeLauncherSettings(src.launcherSettings),
    dockSettings: sanitizeDockSettings(src.dockSettings),
    presetSettings: sanitizePresetSettings(src.presetSettings),
    autoHideSettings: sanitizeAutoHideSettings(src.autoHideSettings),
    notificationLaneSettings: sanitizeNotificationLaneSettings(src.notificationLaneSettings),
    modalSizeSettings: sanitizeModalSizeSettings(src.modalSizeSettings),
    uiRescueSettings: sanitizeRescueSettings(src.uiRescueSettings || src.rescueSettings),
    rescueSettings: sanitizeRescueSettings(src.rescueSettings || src.uiRescueSettings),
    safeAreaPreviewSettings: sanitizeSafeAreaPreviewSettings(src.safeAreaPreviewSettings),
    accessibilitySettings: sanitizeAccessibilitySettings(src.accessibilitySettings),
    diagnosticsSettings: sanitizeDiagnosticsSettings(src.diagnosticsSettings),
    diag2OverlayEnabled: src.diag2OverlayEnabled === true,
    coPilotStartPhaseOverlayEnabled: src.coPilotStartPhaseOverlayEnabled === true,
    keepQuickActionsReopenHandleWhenClosed: typeof src.keepQuickActionsReopenHandleWhenClosed === 'boolean' ? src.keepQuickActionsReopenHandleWhenClosed : true,
    fullyHideQuickActionsWhenClosed: typeof src.fullyHideQuickActionsWhenClosed === 'boolean' ? src.fullyHideQuickActionsWhenClosed : false,
  }, defaults);
}

export function updateGameSetting<K extends keyof GameSettingsState>(
  prev: GameSettingsState,
  key: K,
  value: GameSettingsState[K]
): GameSettingsState {
  return { ...prev, [key]: value };
}

export function resetGuardianInterfacePosition(settings: GameSettingsState): GameSettingsState {
  return {
    ...settings,
    guardianFloatingPosition: { x: 20, y: 20 }
  };
}

export function resetGuardianInterfaceLayout(settings: GameSettingsState): GameSettingsState {
  return {
    ...settings,
    defaultGuardianOpeningStyle: 'center',
    showGuardianFloatingButton: false,
    showGuardianInQuickActions: false,
    enableGuardianSidePanelAccess: false,
    hideGuardianFloatingButtonWhileCenterOpen: true,
    hideGuardianFloatingButtonWhileAnotherBlockingModalOpen: true,
    guardianFloatingPosition: { x: 20, y: 20 },
    allowGuardianFloatingButtonDragging: false,
    rememberGuardianFloatingPosition: false
  };
}

export function resetStartScreenProtectionSettings(settings?: GameSettingsState): GameSettingsState {
  const base = settings || DEFAULT_GAME_SETTINGS;
  return {
    ...base,
    startScreenConflictProtection: true,
    showFloatingControlsOnStartScreen: false,
    startScreenFloatingLayout: 'hidden',
    restoreEligibleFloatingControlsAfterMatchStarts: true,
    hideGameplaySidePanelsOnStartScreen: true,
  };
}

export function evaluateStartScreenFloatingControlsVisibility(
  gameState: { gameMode?: string } | any,
  uiState: { showCampaignSelect?: boolean } | any,
  gameSettings: GameSettingsState
): { isStartScreenActive: boolean; shouldShowFloatingControls: boolean; isDockedSafeArea: boolean } {
  const isStartScreenActive = gameState?.gameMode === 'menu' || gameState?.gameMode === 'start_screen' || Boolean(uiState?.showCampaignSelect) || Boolean(uiState?.showStartScreen) || gameState?.gameStarted === false;
  const startScreenConflictProtection = gameSettings.startScreenConflictProtection ?? true;
  const showFloatingControlsOnStartScreen = gameSettings.showFloatingControlsOnStartScreen ?? false;
  const startScreenFloatingLayout = gameSettings.startScreenFloatingLayout ?? 'hidden';
  const restoreEligibleFloatingControlsAfterMatchStarts = gameSettings.restoreEligibleFloatingControlsAfterMatchStarts ?? true;

  const shouldShowFloatingControls = isStartScreenActive
    ? (startScreenConflictProtection
        ? (showFloatingControlsOnStartScreen && startScreenFloatingLayout !== 'hidden')
        : true)
    : (restoreEligibleFloatingControlsAfterMatchStarts
        ? true
        : (showFloatingControlsOnStartScreen && startScreenFloatingLayout !== 'hidden'));

  const isDockedSafeArea = isStartScreenActive && startScreenConflictProtection && showFloatingControlsOnStartScreen && startScreenFloatingLayout === 'docked_safe_area';

  return { isStartScreenActive, shouldShowFloatingControls, isDockedSafeArea };
}


export class GameplayRngRegistry {
  public activeRngScope: RngScopeDomain | null = null;
  public scopeStack: RngScopeDomain[] = [];
  public masterSeed: number = 1337;
  public isDeterministic: boolean = true;
  public strictAuditMode: boolean = true;
  public auditPolicy: RngAuditPolicy = 'strict';
  public isReplayCertified: boolean = true;
  public streams: Record<RngScopeDomain, RngStreamState>;
  public incidentLog: UnscopedRngIncident[] = [];
  private ledgerDispatcher?: (event: any) => void;
  private auditorDispatcher?: (event: any) => void;

  constructor(initialMasterSeed: number = 1337) {
    this.masterSeed = initialMasterSeed;
    this.streams = {} as Record<RngScopeDomain, RngStreamState>;
    this.initStreams(initialMasterSeed);
  }

  public initStreams(masterSeed: number) {
    this.masterSeed = masterSeed;
    for (const domain of RNG_STREAM_NAMES) {
      const streamSeed = deriveDomainSeed(masterSeed, domain);
      this.streams[domain] = {
        domain,
        streamSeed,
        drawCount: 0,
        rollingHash: 0,
        currentState: streamSeed,
        xoshiroState: [
          streamSeed,
          (streamSeed ^ 0x9E3779B9) >>> 0,
          Math.imul(streamSeed, 31) >>> 0,
          Math.imul(streamSeed, 17) >>> 0
        ]
      };
    }
  }

  public setAuditPolicy(policy: RngAuditPolicy) {
    this.auditPolicy = policy;
    this.strictAuditMode = (policy === 'strict');
  }

  public markReplayUncertified(reason?: string) {
    this.isReplayCertified = false;
  }

  public exportStreamStates(): Record<string, RngStreamState> {
    const exported: Record<string, RngStreamState> = {};
    for (const domain of RNG_STREAM_NAMES) {
      const s = this.streams[domain];
      // V9.8 (SECTION 20AP): an untouched Campaign stream (V11.3: or RivalLuck stream) is not exported, so a registry that never ran a campaign
      // exports exactly what V9.7 exported (saves, replay files, branch nodes). Once drawn it is exported like every other.
      if (RNG_STREAMS_WHEN_USED.includes(domain) && s && s.drawCount === 0) continue;
      if (s) {
        const item: RngStreamState = {
          domain: s.domain,
          streamSeed: s.streamSeed,
          drawCount: s.drawCount,
          rollingHash: s.rollingHash,
          currentState: s.currentState,
          state: s.currentState,
          xoshiroState: s.xoshiroState ? [...s.xoshiroState] as [number, number, number, number] : undefined
        };
        exported[domain] = item;
        exported[domain.toLowerCase()] = item;
      }
    }
    if (exported['world']) {
      exported['map'] = exported['world'];
      exported['player'] = exported['world'];
    }
    if (exported['aireasoning']) {
      exported['ai'] = exported['aireasoning'];
    }
    if (exported['randomevents']) {
      exported['event'] = exported['randomevents'];
    }
    return exported;
  }

  public importStreamStates(saved: Record<string, RngStreamState>) {
    if (!saved || typeof saved !== 'object') return;
    for (const domain of RNG_STREAM_NAMES) {
      let src = saved[domain] || saved[domain.toLowerCase()];
      if (!src) {
        if (domain === 'World') src = saved['map'] || saved['player'];
        else if (domain === 'AIReasoning') src = saved['ai'];
        else if (domain === 'RandomEvents') src = saved['event'];
      }
      if (src) {
        const st = (src.currentState !== undefined) ? src.currentState : (src.state !== undefined ? src.state : src.streamSeed);
        this.streams[domain] = {
          domain,
          streamSeed: src.streamSeed,
          drawCount: src.drawCount,
          rollingHash: src.rollingHash,
          currentState: st,
          state: st,
          xoshiroState: src.xoshiroState ? [...src.xoshiroState] as [number, number, number, number] : undefined
        };
      } else if (RNG_STREAMS_WHEN_USED.includes(domain)) {
        // V9.8 (SECTION 20AP): exports leave an untouched stream of this kind out, so absent means untouched.
        const seed = deriveDomainSeed(this.masterSeed, domain);
        this.streams[domain] = { domain, streamSeed: seed, drawCount: 0, rollingHash: 0, currentState: seed, xoshiroState: [seed, (seed ^ 0x9E3779B9) >>> 0, Math.imul(seed, 31) >>> 0, Math.imul(seed, 17) >>> 0] };
      }
    }
  }

  public reseedMaster(seed: number) {
    this.initStreams(seed);
  }

  public serializeState(): Record<string, RngStreamState> {
    return this.exportStreamStates();
  }

  public deserializeState(saved: Record<string, RngStreamState>) {
    this.importStreamStates(saved);
  }

  public registerDispatchers(ledger?: (event: any) => void, auditor?: (event: any) => void) {
    this.ledgerDispatcher = ledger;
    this.auditorDispatcher = auditor;
  }

  public draw(domain?: RngScopeDomain): number {
    const currentScope = this.activeRngScope;
    const requestedDomain = currentScope || domain;

    if (this.activeRngScope === null && !domain) {
      this.markReplayUncertified('Unscoped RNG draw attempted without activeRngScope or explicit domain.');
      this.logUnscopedIncident(domain);
      if (this.auditPolicy === 'strict' || this.strictAuditMode) {
        throw new Error(`Critical RNG Audit Error: RNG draw attempted with no domain specified and activeRngScope is null! Fallback to World is strictly prohibited in strict mode.`);
      }
    }

    if (!requestedDomain) {
      this.markReplayUncertified('RNG draw attempted with undefined stream domain.');
      this.logUnscopedIncident(undefined);
      throw new Error(`Critical RNG Error: RNG draw attempted with no domain specified or active RNG scope! Fallback to World is strictly prohibited.`);
    }

    let targetDomain: RngScopeDomain | undefined = requestedDomain;
    if (!this.streams[targetDomain]) {
      const lower = String(requestedDomain).toLowerCase();
      const match = RNG_STREAM_NAMES.find(s => s.toLowerCase() === lower);
      if (match) {
        targetDomain = match;
      } else if (lower === 'ai') {
        targetDomain = 'AIReasoning';
      } else if (lower === 'event' || lower === 'events') {
        targetDomain = 'RandomEvents';
      } else if (lower === 'map' || lower === 'player' || lower === 'auditor' || lower === 'general') {
        targetDomain = 'World';
      }
    }

    if (!targetDomain || !this.streams[targetDomain]) {
      this.markReplayUncertified(`Requested RNG stream '${requestedDomain}' is not initialized.`);
      this.logUnscopedIncident(requestedDomain);
      throw new Error(`Critical RNG Error: Requested stream '${requestedDomain}' is invalid or not initialized! Fallback to World is strictly prohibited.`);
    }

    const stream = this.streams[targetDomain];
    let val: number;

    if (!this.isDeterministic) {
      val = NATIVE_MATH_RANDOM();
    } else {
      const stepM32 = mulberry32Next(stream.currentState);
      stream.currentState = stepM32.nextState;

      if (!stream.xoshiroState) {
        stream.xoshiroState = [
          stream.streamSeed,
          (stream.streamSeed ^ 0x9E3779B9) >>> 0,
          Math.imul(stream.streamSeed, 31) >>> 0,
          Math.imul(stream.streamSeed, 17) >>> 0
        ];
      }
      const stepX256 = xoshiro256starstarNext(stream.xoshiroState);
      stream.xoshiroState = stepX256.nextState;

      val = (stepM32.value + stepX256.value) % 1.0;
    }

    stream.drawCount++;
    stream.rollingHash = (Math.imul(stream.rollingHash, 31) + Math.floor(val * 0xFFFFFFFF)) >>> 0;
    return val;
  }

  public logUnscopedIncident(requestedDomain?: RngScopeDomain) {
    this.markReplayUncertified('Unscoped RNG Incident logged.');
    const incidentId = nextDecisionId(globalDeterministicCounters, 'rng_incident');
    const incident: UnscopedRngIncident = {
      id: incidentId,
      timestamp: Date.now(),
      requestedDomain,
      activeScope: this.activeRngScope,
      stack: new Error().stack
    };
    this.incidentLog.push(incident);
    if (this.incidentLog.length > 100) this.incidentLog.shift();

    console.warn(`[RNG Scope Guard Critical Incident] Gameplay random draw attempted while activeRngScope is null! Requested domain: ${requestedDomain || 'none'}.`);

    const rootEvent = incidentId;
    const parentEvent = incidentId;
    const correlationChain = [incidentId];
    const correlationChainId = incidentId;

    if (this.ledgerDispatcher) {
      this.ledgerDispatcher({
        type: 'rng_unscoped_draw_incident',
        id: incidentId,
        timestamp: incident.timestamp,
        requestedDomain,
        activeScope: null,
        message: 'Un-scoped RNG draw attempt detected (activeRngScope was null).',
        rootEvent,
        parentEvent,
        correlationChain,
        correlationChainId
      });
    }

    if (this.auditorDispatcher) {
      this.auditorDispatcher({
        type: 'RNG_UNSCOPED_DRAW_ALERT',
        id: incidentId,
        timestamp: incident.timestamp,
        requestedDomain,
        activeScope: null,
        rootEvent,
        parentEvent,
        correlationChain,
        correlationChainId
      });
    }
  }

  public withScope<T>(domain: RngScopeDomain, callback: () => T): T {
    const previousScope = this.activeRngScope;
    this.scopeStack.push(domain);
    this.activeRngScope = domain;

    try {
      const result = callback();
      if (
        result !== null &&
        typeof result === 'object' &&
        typeof (result as unknown as PromiseLike<unknown>).then === 'function'
      ) {
        throw new Error('Deterministic RNG scopes must be synchronous.');
      }
      return result;
    } finally {
      this.scopeStack.pop();
      this.activeRngScope = this.scopeStack.length > 0 ? this.scopeStack[this.scopeStack.length - 1] : previousScope;
    }
  }

  public getAuditSnapshot(): RngAuditSnapshot {
    const streamsSnapshot: Record<string, { streamSeed: number; drawCount: number; rollingHash: number; currentState: number }> = {};
    let totalDraws = 0;
    for (const domainKey in this.streams) {
      const s = this.streams[domainKey as RngScopeDomain];
      if (s) {
        streamsSnapshot[domainKey] = {
          streamSeed: s.streamSeed,
          drawCount: s.drawCount,
          rollingHash: s.rollingHash,
          currentState: s.currentState
        };
        totalDraws += s.drawCount;
      }
    }
    return {
      activeScope: this.activeRngScope,
      totalDrawCount: totalDraws,
      streams: streamsSnapshot
    };
  }

  public drawString(domain?: RngScopeDomain, length: number = 6): string {
    let str = '';
    while (str.length < length) {
      const floatVal = this.draw(domain);
      const piece = floatVal.toString(36).slice(2);
      str += piece;
    }
    return str.slice(0, length);
  }
}

export const globalRngRegistry = new GameplayRngRegistry(1337);

// Add Gameplay Execution Context
export interface GameplayExecutionContext {
  active?: boolean;
  operation?: string;
  actionAttemptId?: string;
  actorId?: string;
  teamId?: string;
  day?: number;
  turn?: number;
}

class GameplayContextManager {
  private currentContext: GameplayExecutionContext = { active: false };

  public getContext(): GameplayExecutionContext {
    return { ...this.currentContext };
  }

  public runWithContext<T>(ctx: GameplayExecutionContext | undefined, callback: () => T): T {
    const prev = this.currentContext;
    this.currentContext = { ...(ctx || {}), active: true };
    try {
      return callback();
    } finally {
      this.currentContext = prev;
    }
  }
}

const gameplayContextManager = new GameplayContextManager();

export function withGameplayExecutionContext<T>(ctx: GameplayExecutionContext | undefined, callback: () => T): T {
  return gameplayContextManager.runWithContext(ctx, callback);
}

const NATIVE_MATH_RANDOM = Math.random.bind(Math);

export function cosmeticRandom(): number {
  return NATIVE_MATH_RANDOM();
}

export class RngAuditError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RngAuditError';
  }
}

function isCosmeticHostRandom(): boolean {
  try {
    const stack = new Error().stack || '';
    return /cdn\.tailwindcss\.com|tailwindcss|__vite_client|vite\/client/i.test(stack);
  } catch {
    return false;
  }
}

class GameplayRandomRouter {
  public random(): number {
    if (isCosmeticHostRandom()) {
      return NATIVE_MATH_RANDOM();
    }
    const scope = globalRngRegistry.activeRngScope;
    const context = gameplayContextManager.getContext();

    if (scope) {
      return globalRngRegistry.draw(scope);
    }
    if (context.active) {
      globalRngRegistry.markReplayUncertified('Unscoped random draw attempted during active gameplay context.');
      globalRngRegistry.logUnscopedIncident(undefined);
      throw new RngAuditError('Critical RNG Audit Error: Unscoped random draw detected inside active gameplay execution context! Wrap in withRngScope() or call drawGameplayRandom(domain).');
    }
    if (globalRngRegistry.auditPolicy === 'strict' || globalRngRegistry.strictAuditMode) {
      globalRngRegistry.markReplayUncertified('Unscoped random draw attempted in strict audit mode outside active context.');
      globalRngRegistry.logUnscopedIncident(undefined);
      throw new RngAuditError('Critical RNG Audit Error: Native Math.random() or unscoped draw attempted in strict mode!');
    }
    return NATIVE_MATH_RANDOM();
  }
}

const gameplayRandomRouter = new GameplayRandomRouter();

if (typeof window !== 'undefined' || typeof globalThis !== 'undefined') {
  const g = typeof window !== 'undefined' ? (window as unknown as Record<string, any>) : (globalThis as unknown as Record<string, any>);
  g.Math.random = () => {
    return gameplayRandomRouter.random();
  };
}

export function drawGameplayRandomChoice<T>(domain: RngScopeDomain, array: readonly T[]): T {
  if (!array || array.length === 0) return (array ? array[0] : undefined) as T;
  const index = Math.floor(globalRngRegistry.draw(domain) * array.length);
  return array[Math.min(index, array.length - 1)];
}

export type RandomnessMode = 'deterministic' | 'hybrid' | 'legacy_random' | 'recorded_chaos';

export interface RecordedRandomDraw {
  timestamp: number;
  step: number;
  scope: string;
  seed?: number | string;
  state?: unknown;
  value: number;
  stream?: string;
  context?: string;
  id?: string;
  mode?: string;
  system?: string;
  actorId?: string;
  teamId?: string;
  day?: number;
  turn?: number;
  seq?: number;
  source?: string;
}

export const pendingReplayRandomDraws: RecordedRandomDraw[] = [];
export const pendingReplayDirectorEvents: Array<{ category: ReplayEventCategory; summary: string; payload: Record<string, unknown> }> = [];

export function flushPendingReplaySideChannels(
  recording: ReplayFile,
  day: number,
  turn: number,
  maxEvents: number,
  detailLevel?: string
): void {
  if (pendingReplayRandomDraws.length > 0) {
    const draws = pendingReplayRandomDraws.splice(0, pendingReplayRandomDraws.length);
    recording.randomDraws = [...(recording.randomDraws || []), ...draws];
    const emitDrawEvents = (detailLevel || 'standard') !== 'standard' || draws.some(d => d.mode === 'recorded_chaos' || d.mode === 'hybrid');
    if (emitDrawEvents) {
      draws.forEach((draw, i) => {
        if (recording.events.length >= maxEvents) return;
        const seq = (recording.events[recording.events.length - 1]?.sequence ?? -1) + 1;
        recording.events.push({
          id: `rngdraw_${seq}_${i}`,
          sequence: seq,
          category: 'rng_draw',
          day: draw.day ?? day,
          turn: draw.turn ?? turn,
          actorId: draw.actorId || null,
          teamId: draw.teamId || null,
          summary: `RNG ${draw.stream || draw.scope} = ${draw.value}`,
          payload: { ...draw },
          timestamp: draw.timestamp || Date.now()
        });
      });
    }
  }
  if (pendingReplayDirectorEvents.length > 0) {
    const queued = pendingReplayDirectorEvents.splice(0, pendingReplayDirectorEvents.length);
    queued.forEach((item, i) => {
      if (recording.events.length >= maxEvents) return;
      const seq = (recording.events[recording.events.length - 1]?.sequence ?? -1) + 1;
      recording.events.push({
        id: `director_${seq}_${i}`,
        sequence: seq,
        category: item.category,
        day,
        turn,
        actorId: typeof item.payload.targetActorId === 'string' ? item.payload.targetActorId : null,
        teamId: null,
        summary: item.summary,
        payload: item.payload,
        timestamp: Date.now()
      });
    });
  }
}

export interface DrawGameRandomOptions {
  domain?: RngScopeDomain;
  mode?: RandomnessMode;
  recordedQueue?: number[];
  recordedValues?: number[];
  fallbackToLegacy?: boolean;
}

export function drawGameplayRandom(domain?: RngScopeDomain): number {
  return globalRngRegistry.draw(domain);
}

export function drawGameRandom(
  domainOrOptionsOrState?: RngScopeDomain | DrawGameRandomOptions | GameState | ExtendedGameState | any,
  modeOrScope?: RandomnessMode | string,
  recordedValuesOrMode?: number[] | RandomnessMode,
  recordedValues?: number[]
): number {
  let domain: RngScopeDomain | undefined = undefined;
  let selectedMode: RandomnessMode = 'deterministic';
  let queue: number[] | undefined = undefined;
  let gameStateRef: ExtendedGameState | undefined = undefined;

  if (domainOrOptionsOrState && typeof domainOrOptionsOrState === 'object') {
    if (!('domain' in domainOrOptionsOrState) || 'turn' in domainOrOptionsOrState || 'day' in domainOrOptionsOrState || 'autoModeRuntime' in domainOrOptionsOrState || 'deterministicCounters' in domainOrOptionsOrState) {
      gameStateRef = domainOrOptionsOrState as ExtendedGameState;
      if (typeof modeOrScope === 'string') {
        if (modeOrScope === 'deterministic' || modeOrScope === 'legacy_random' || modeOrScope === 'recorded_chaos' || modeOrScope === 'hybrid') {
          selectedMode = modeOrScope as RandomnessMode;
        } else {
          domain = modeOrScope as RngScopeDomain;
        }
      }
      if (typeof recordedValuesOrMode === 'string') selectedMode = recordedValuesOrMode as RandomnessMode;
      if (Array.isArray(recordedValues)) queue = recordedValues;
    } else {
      domain = (domainOrOptionsOrState as DrawGameRandomOptions).domain;
      if ((domainOrOptionsOrState as DrawGameRandomOptions).mode) selectedMode = (domainOrOptionsOrState as DrawGameRandomOptions).mode!;
      queue = (domainOrOptionsOrState as DrawGameRandomOptions).recordedQueue || (domainOrOptionsOrState as DrawGameRandomOptions).recordedValues || (Array.isArray(recordedValuesOrMode) ? recordedValuesOrMode : recordedValues);
    }
  } else if (typeof domainOrOptionsOrState === 'string') {
    domain = domainOrOptionsOrState as RngScopeDomain;
    if (typeof modeOrScope === 'string') selectedMode = modeOrScope as RandomnessMode;
    if (Array.isArray(recordedValuesOrMode)) queue = recordedValuesOrMode as number[];
  }

  let resultVal: number;
  switch (selectedMode) {
    case 'legacy_random':
      resultVal = Math.random();
      break;

    case 'recorded_chaos':
      if (queue && queue.length > 0) {
        const nextVal = queue.shift();
        if (typeof nextVal === 'number' && !isNaN(nextVal)) {
          resultVal = nextVal;
          break;
        }
      }
      if (gameStateRef?.autoModeRuntime) {
        gameStateRef.autoModeRuntime.recordedChaosDivergence = true;
      }
      const allowFallback = Boolean(
        (domainOrOptionsOrState && typeof domainOrOptionsOrState === 'object' && (domainOrOptionsOrState as Record<string, any>).allowFallback) ||
        (typeof recordedValuesOrMode === 'object' && (recordedValuesOrMode as Record<string, any>)?.allowFallback) ||
        (typeof recordedValues === 'object' && (recordedValues as Record<string, any>)?.allowFallback)
      );
      if (allowFallback) {
        resultVal = drawGameplayRandom(domain);
        break;
      }
      const domainName = String(domain || 'World');
      throw new Error(`[Recorded Chaos Error] Random draw queue exhausted for domain '${domainName}'. Queue is empty.`);

    case 'hybrid':
      try {
        resultVal = drawGameplayRandom(domain);
      } catch {
        // V9.5: hybrid mode may fall back, but never silently claim a certified deterministic replay.
        globalRngRegistry.markReplayUncertified(`Hybrid RNG fallback to Math.random for ${String(domain || 'World')}`);
        resultVal = Math.random();
      }
      break;

    case 'deterministic':
    default:
      resultVal = drawGameplayRandom(domain);
      break;
  }

  const streamState = domain && typeof getRngStreamState === 'function' ? getRngStreamState(domain) : undefined;
  const drawRecord: RecordedRandomDraw = {
    timestamp: Date.now(),
    step: gameStateRef?.turn ?? gameStateRef?.day ?? 1,
    scope: String(domain || 'default'),
    seed: streamState ? (streamState.seed ?? streamState.streamSeed) : undefined,
    state: streamState ? String(streamState.step ?? streamState.drawCount) : undefined,
    value: resultVal,
    stream: String(domain || 'default'),
    context: String(domain || 'default'),
    mode: selectedMode,
    system: String(domain || 'default'),
    day: gameStateRef?.day ?? 1,
    turn: gameStateRef?.turn ?? 1
  };
  if (selectedMode === 'recorded_chaos' || selectedMode === 'hybrid') {
    pendingReplayRandomDraws.push(drawRecord);
  }
  const activeReplay = gameStateRef?.autoModeRuntime?.replayEvents?.[gameStateRef.autoModeRuntime.replayEvents.length - 1];
  if (activeReplay) {
    // V10.1 (SECTION 20BK): the per-event draw log is bounded (it grew without limit and is saved with the match: long Auto Mode and
    // Co-Pilot sessions inflated saves) and a frozen event or list is left alone instead of throwing inside a draw.
    v101AppendBoundedRngDraw(activeReplay, drawRecord);
  }

  return resultVal;
}


export function withRngScope<T>(domain: RngScopeDomain, callback: () => T): T {
  return globalRngRegistry.withScope(domain, callback);
}

export function getRngStreamState(domain: RngScopeDomain): RngStreamState {
  let targetDomain: RngScopeDomain | undefined = domain;
  if (!globalRngRegistry.streams[targetDomain]) {
    const lower = String(domain).toLowerCase();
    targetDomain = (Object.keys(globalRngRegistry.streams) as RngScopeDomain[]).find(
      d => d.toLowerCase() === lower
    );
  }
  return globalRngRegistry.streams[targetDomain || domain] || {
    domain,
    streamSeed: 1337,
    drawCount: 0,
    rollingHash: 0,
    currentState: 1337
  };
}

export function captureRngState(domain?: RngScopeDomain): any {
  if (domain) {
    return getRngStreamState(domain);
  }
  return serializeRngRegistry();
}

export function restoreRngState(domainOrSnapshot: any, state?: Partial<RngStreamState>): void {
  if (typeof domainOrSnapshot === 'string') {
    if (globalRngRegistry.streams[domainOrSnapshot as RngScopeDomain]) {
      globalRngRegistry.streams[domainOrSnapshot as RngScopeDomain] = {
        ...globalRngRegistry.streams[domainOrSnapshot as RngScopeDomain],
        ...state
      };
    }
  } else if (domainOrSnapshot && typeof domainOrSnapshot === 'object') {
    deserializeRngRegistry(domainOrSnapshot);
  }
}

export function serializeRngRegistry(): Record<string, RngStreamState> {
  return globalRngRegistry.exportStreamStates();
}

export function deserializeRngRegistry(states: Record<string, RngStreamState>): void {
  globalRngRegistry.importStreamStates(states);
}

// Phase F: Deterministic Counters and ID Generation
export interface DeterministicCounters {
  actionAttempt: number;
  replayActionsExecuted?: number;
  ledgerEvent: number;
  replayEvent: number;
  checkpoint: number;
  branch: number;
  approval: number;
  treasuryRequest: number;
  decision: number;
  correlation: number;
}
export function createInitialDeterministicCounters(): DeterministicCounters {
  return {
    actionAttempt: 0,
    replayActionsExecuted: 0,
    ledgerEvent: 0,
    replayEvent: 0,
    checkpoint: 0,
    branch: 0,
    approval: 0,
    treasuryRequest: 0,
    decision: 0,
    correlation: 0
  };
}
export const globalDeterministicCounters: DeterministicCounters = createInitialDeterministicCounters();

export function resetGlobalDeterministicCounters(): void {
  const fresh = createInitialDeterministicCounters();
  Object.assign(globalDeterministicCounters, fresh);
}

export function setGlobalDeterministicCounters(saved?: DeterministicCounters): void {
  if (saved) {
    Object.assign(globalDeterministicCounters, saved);
  } else {
    resetGlobalDeterministicCounters();
  }
}

export function incrementDeterministicCounter(counterName: keyof DeterministicCounters, delta: number = 1): void {
  if (counterName in globalDeterministicCounters) {
    (globalDeterministicCounters as unknown as Record<string, number>)[counterName] = ((globalDeterministicCounters as unknown as Record<string, number>)[counterName] || 0) + delta;
  }
}
export function nextActionAttemptId(counters: DeterministicCounters = globalDeterministicCounters, matchId: string = 'match'): string {
  counters.actionAttempt += 1;
  return `${matchId}:action:${counters.actionAttempt}`;
}

export function nextLedgerEventId(counters: DeterministicCounters = globalDeterministicCounters, matchId: string = 'match'): string {
  counters.ledgerEvent += 1;
  return `${matchId}:glevt:${counters.ledgerEvent}`;
}

export function nextDeterministicId(
  prefixOrCountersOrState: string | DeterministicCounters | GameState | ExtendedGameState = 'det',
  countersOrPrefixOrState: DeterministicCounters | string | GameState | ExtendedGameState = globalDeterministicCounters
): string {
  let counters = globalDeterministicCounters;
  let prefix = 'det';

  if (typeof prefixOrCountersOrState === 'string') {
    prefix = prefixOrCountersOrState;
    if (countersOrPrefixOrState && typeof countersOrPrefixOrState === 'object') {
      if ('deterministicCounters' in countersOrPrefixOrState || 'turn' in countersOrPrefixOrState || 'day' in countersOrPrefixOrState) {
        const stateObj = countersOrPrefixOrState as { deterministicCounters?: DeterministicCounters };
        if (!stateObj.deterministicCounters) {
          stateObj.deterministicCounters = createInitialDeterministicCounters();
        }
        counters = stateObj.deterministicCounters;
      } else {
        counters = countersOrPrefixOrState as DeterministicCounters;
      }
    }
  } else if (prefixOrCountersOrState && typeof prefixOrCountersOrState === 'object') {
    if ('deterministicCounters' in prefixOrCountersOrState || 'turn' in prefixOrCountersOrState || 'day' in prefixOrCountersOrState) {
      const stateObj = prefixOrCountersOrState as { deterministicCounters?: DeterministicCounters };
      if (!stateObj.deterministicCounters) {
        stateObj.deterministicCounters = createInitialDeterministicCounters();
      }
      counters = stateObj.deterministicCounters;
      if (typeof countersOrPrefixOrState === 'string') {
        prefix = countersOrPrefixOrState;
      }
    } else {
      counters = prefixOrCountersOrState as DeterministicCounters;
      if (typeof countersOrPrefixOrState === 'string') {
        prefix = countersOrPrefixOrState;
      }
    }
  }

  counters.replayEvent = (counters.replayEvent || 0) + 1;
  return `${prefix}:${counters.replayEvent}`;
}

export function nextCheckpointId(counters: DeterministicCounters = globalDeterministicCounters, matchId: string = 'match'): string {
  counters.checkpoint += 1;
  return `${matchId}:chk:${counters.checkpoint}`;
}

export function nextBranchId(counters: DeterministicCounters = globalDeterministicCounters, matchId: string = 'match'): string {
  counters.branch += 1;
  return `${matchId}:branch:${counters.branch}`;
}

export function nextDecisionId(counters: DeterministicCounters = globalDeterministicCounters, matchId: string = 'match'): string {
  counters.decision += 1;
  return `${matchId}:decision:${counters.decision}`;
}

export function nextCorrelationId(counters: DeterministicCounters = globalDeterministicCounters, matchId: string = 'match'): string {
  counters.correlation += 1;
  return `${matchId}:corr:${counters.correlation}`;
}
export function setRngMasterSeed(seed: number, isDeterministic: boolean = true) {
  globalRngRegistry.isDeterministic = isDeterministic;
  globalRngRegistry.setAuditPolicy(isDeterministic ? 'strict' : 'monitor');
  globalRngRegistry.initStreams(seed);
  resetGlobalDeterministicCounters();
}


// RP1: 'random' (default) keeps every gameplay-affecting Math.random() call on the human/world
// side exactly as it is today; 'deterministic' routes those same calls through a seeded LCG
// (worldRandom, mirroring aiRandom's own algorithm) so a match becomes reproducible for the
// later AI Replay/Deterministic Simulation System phases.
export type WorldRngMode = 'random' | 'deterministic';
export type TeamModeAiSystemProfile =
  | 'classic'
  | 'cooperative'
  | 'competitive'
  | 'role_based'
  | 'support_heavy'
  | 'region_control'
  | 'economy_engine'
  | 'chaos_team';
export type TeamAiRole =
  | 'earner'
  | 'explorer'
  | 'crafter'
  | 'support'
  | 'controller'
  | 'saboteur'
  | 'recovery';
export type TeamBrainModeV63 =
  | 'classic'
  | 'classic_plus'
  | 'smart_team'
  | 'competitive_team'
  | 'expert_team';
export type TeamStrategyModeV63 =
  | 'earn'
  | 'recovery'
  | 'attack'
  | 'defense'
  | 'challenge'
  | 'resource'
  | 'control'
  | 'support';
export type AiPersonalityV63 =
  | 'balanced'
  | 'aggressive'
  | 'saver'
  | 'investor'
  | 'resource_trader'
  | 'challenge_hunter'
  | 'saboteur'
  | 'support_teammate';
export type TeamMessageType =
  | 'reserve_region'
  | 'focus_resource'
  | 'request_help'
  | 'request_cash'
  | 'request_cover'
  | 'warn_risk'
  | 'combo_setup'
  | 'avoid_my_target'
  | 'protect_me'
  | 'gather_resource'
  | 'follow_my_lead'
  | 'play_independently'
  | string;

export type TeamMessageCategory = TeamMessageType;

export const DIRECTIVE_CONFLICT_GROUPS: TeamMessageCategory[][] = [
  ['play_independently'],
  ['follow_my_lead', 'request_cover', 'request_help', 'protect_me', 'combo_setup']
];

export type TeamMessageStatus = 'active' | 'acknowledged' | 'accepted' | 'rejected' | 'expired' | 'completed' | 'revoked';

export type TeamReservationTargetKind = 'region' | 'resource' | 'recipe' | 'challenge' | 'contract' | 'expedition' | 'project' | 'crisis' | 'relic';
export type TeamReservationStatus = 'active' | 'overridden' | 'expired' | 'released';
export interface TeamMessagePayload {
  region?: string;
  resource?: string;
  recipeId?: string;
  challengeName?: string;
  targetActorId?: string;
  amount?: number;
  note?: string;
  focus?: string;
}

export interface ActorAiPlan {
  summary: string;
  target?: string;
  targetType?: TeamReservationTargetKind | 'support' | 'economy';
  reason: string;
  confidence: number;
  priority: number;
  expectedValue?: number;
  requestedSupport?: string;
  directiveStatus?: string;
  decisionSummary?: AiDecisionCompactSummary;
  teamAiRole?: TeamAiRole;
  teamAiRoleReason?: string;
  teamObjective?: string;
  updatedTurn: number;
}

export interface SupportRequest {
  id: string;
  type: 'cash' | 'resource' | 'cover' | 'help';
  reason: string;
  priority: number;
  status: 'open' | 'resolved' | 'ignored' | 'expired';
  createdTurn: number;
  expiresTurn: number;
  requestMode: 'local' | 'remote';
  targetActorId?: string;
  region?: string;
  resource?: string;
  amount?: number;
  fulfilledByActorId?: string;
}

export interface ActorContributionStats {
  moneyEarned: number;
  regionsInvested: number;
  challengesCompleted: number;
  craftedValue: number;
  supportGiven: number;
  supportReceived: number;
  cashTransferred: number;
  resourcesTransferred: number;
  actionsLent: number;
  actionsReceived: number;
  comboBonusValue: number;
}

export type TeammatePerformanceActionType = 'challenge' | 'craft' | 'economy' | 'support' | 'control';

export interface TeammatePerformanceSample {
  turn: number;
  actionType: TeammatePerformanceActionType;
  impact: number;
}

// V6.8 Phase D: Teammate Performance Sync 2.0's realized-value tracking — a parallel structure to
// TeammatePerformanceSample above, storing actual net-worth-delta outcomes rather than hand-tuned
// heuristic impact scores. Never mutates or replaces TeammatePerformanceSample/
// recentPerformanceByActor, which Sync 1.0 still needs unchanged.
export interface RealizedValueSample {
  turn: number;
  category: TeammatePerformanceActionType; // reuses Sync 1.0's exact 5-category taxonomy
  netWorthDelta: number;
}

export interface TeamGoal {
  id: string;
  kind: 'money' | 'netWorth' | 'regions' | 'support' | 'crafting' | 'control' | 'sabotage' | 'recovery';
  description: string;
  priority: number;
  status: 'active' | 'completed' | 'expired';
  ownerActorId?: string;
  targetRegion?: string;
  targetResource?: string;
  reason?: string;
}

export interface TeamMessage {
  id: string;
  fromActorId: string;
  teamId: string;
  type: TeamMessageType;
  payload: TeamMessagePayload;
  strength: DirectiveStrength;
  priority: number;
  createdTurn: number;
  expiresTurn: number;
  status: TeamMessageStatus;
  overrideReason?: string;
  responseNote?: string;
  evaluatedByActorId?: string;
  acceptedTurn?: number;
  completedTurn?: number;
}

export interface TeamReservation {
  id: string;
  teamId: string;
  actorId: string;
  targetKind: TeamReservationTargetKind;
  targetId: string;
  priority: number;
  createdTurn: number;
  expiresTurn: number;
  status: TeamReservationStatus;
  reason: string;
  sourceMessageId?: string;
}

// V6.7 Phase 3a: Authoritative action accounting. Every bonus action grant (Phase 2a override,
// 2b bank draw, 2c lending credit, and later Phase 3 Emergency/Initiative grants) mints one of
// these, tagged with its source, so it can be revalidated immediately before execution rather
// than trusted purely at grant time. The base per-turn action budget itself is NOT tokenized —
// only bonus grants are (see mintActionToken) — a full retrofit of the base budget is deferred
// to Phase 3d's Decision Transparency integration pass.
export type ActionTokenSource = 'normal' | 'shared_bank' | 'lent' | 'override' | 'initiative' | 'emergency' | 'sequence' | 'treasury';
export type ActionTokenStatus = 'granted' | 'consumed' | 'invalidated';
export interface ActionToken {
  id: string;
  teamId: string;
  actorId: string;
  source: ActionTokenSource;
  grantedTurn: number;
  status: ActionTokenStatus;
  consumedTurn?: number;
  consumedActionType?: AIAction['type'];
  planId?: string;
  invalidatedReason?: string;
  // V6.9.1 bugfix: captured at mint time for 'override'-sourced tokens only. redeemActionToken's
  // own daily-cap re-check compares the actor's CURRENT overridesUsedToday against this baseline
  // (not the live cap) so a token never invalidates itself because ITS OWN purchase already
  // incremented the counter — only a genuinely later, additional override should trip this check.
  overridesUsedTodayAtMint?: number;
}

// V6.7 Phase 3a: Persistent multi-actor Team Plans. Unlike TeamGoal/chooseTeamObjective (a pure,
// stateless function re-deriving one ephemeral goal every call), a TeamPlan is a persisted,
// multi-step structure that survives across turns/actors on TeamState. Generation wraps
// chooseTeamObjective's existing output rather than replacing it — chooseTeamObjective itself is
// left untouched.
export type TeamPlanType =
  | 'resource_chain' | 'crafting_chain' | 'region_control_push' | 'challenge_push'
  | 'economic_recovery' | 'teammate_support' | 'sabotage_followup' | 'investment_setup'
  | 'endgame_conversion' | 'block_opponent_win';
export type TeamPlanStatus = 'proposed' | 'active' | 'blocked' | 'completed' | 'abandoned';
// Closed list — no catch-all "other" reason, so a detection gap surfaces as a missing case
// rather than silent overuse of a generic reason (the spec's own over-interruption safeguard).
export type TeamPlanInterruptionReason =
  | 'action_illegal' | 'resource_unavailable' | 'opponent_immediate_win_threat'
  | 'actor_financial_danger' | 'expected_value_collapsed'
  | 'completion_impossible' | 'stronger_opportunity';

export interface TeamPlanStep {
  id: string;
  order: number;
  assignedActorId: string;
  actionType: AIAction['type'];
  dependsOnStepIds: string[];
  requiredCash: number;
  requiredResources: Record<string, number>;
  targetKind?: TeamReservationTargetKind;
  targetId?: string;
  status: 'pending' | 'in_progress' | 'done' | 'skipped' | 'failed';
  fallbackActionType?: AIAction['type'];
  overridePermitted: boolean;
  actionTokenSource: ActionTokenSource;
}

export interface TeamPlan {
  id: string;
  type: TeamPlanType;
  teamId: string;
  objective: string;
  priority: number;
  status: TeamPlanStatus;
  createdDay: number;
  expiresDay: number;
  assignedActorIds: string[];
  steps: TeamPlanStep[];
  reservedCash: number;
  reservedResources: Record<string, number>;
  expectedValue: number;
  interruptionThreshold: number;
  failureReason?: TeamPlanInterruptionReason;
}

export interface TeamSupportLedger {
  cashByActor: Record<string, number>;
  resourcesByActor: Record<string, number>;
  lowCashTurnsByActor: Record<string, number>;
  underfundedTurnsByActor: Record<string, number>;
  carryingTurnsByActor: Record<string, number>;
  lastCashTransferTurnByPair: Record<string, number>;
  lastResourceTransferTurnByPair: Record<string, number>;
  lastRemoteAidTurnByPair: Record<string, number>;
  lastSupportReasonByActor: Record<string, string>;
  // V6.7 Phase 2c: Action Lending pairwise cooldown, reusing the same
  // TEAM_SUPPORT_REPEAT_COOLDOWN/TEAM_SUPPORT_RETURN_COOLDOWN cadence as cash/resource transfers.
  lastActionLendTurnByPair: Record<string, number>;
}

// V6.7 Phase 2b: Shared Team Action Bank runtime state. A shared, mutable, depletable pool
// of bonus actions repopulated once per day (see advanceDay's team-rebuild block). Lives on
// TeamState (runtime, not settings) since it must reflect depletion across multiple actors'
// turns within the same day — unlike Phase 2a's override caps, there's no pre-existing
// per-actor field this could be derived from at check-time.
export interface TeamActionBankState {
  balance: number;
  drawsUsedTodayByActor: Record<string, number>;
  lastDrawDay: number;
}

export type TeamLiquidityState = 'BROKE' | 'UNDERFUNDED' | 'HEALTHY' | 'RICH' | 'CARRYING';
export type AiRoleMode = 'normal' | 'money_focus' | 'support_focus' | 'control_focus' | 'recovery';
export type AiRoleModeSource = 'none' | 'directive' | 'team_balance' | 'win_condition' | 'recovery' | 'adaptive';

export interface TeamLiquidityActorAnalysis {
  actorId: string;
  money: number;
  netWorth: number;
  teamTotalMoney: number;
  teamAverageMoney: number;
  moneyShare: number;
  averageGap: number;
  liquidityState: TeamLiquidityState;
  isRecoveryEligible: boolean;
  isSupportPriority: boolean;
}

export interface TeamLiquidityAnalysis {
  teamId: string;
  actors: TeamLiquidityActorAnalysis[];
  byActorId: Record<string, TeamLiquidityActorAnalysis>;
  teamTotalMoney: number;
  teamAverageMoney: number;
  imbalanceScore: number;
  balancingActive: boolean;
  richestActorId: string | null;
  poorestActorId: string | null;
}

export interface TeamDifficultyBehavior {
  overrideScoreDelta: number;
  overrideConfidenceDelta: number;
  comebackMultiplier: number;
  supportUrgency: number;
  bestChoiceChance: number;
}

export interface TeamBrainContextV63 {
  actor: ActorState;
  actorRole?: TeamAiRole;
  actorPersonality: AiPersonalityV63;
  teamStrategyMode: TeamStrategyModeV63;
  teamBehind: boolean;
  teamAhead: boolean;
  teamNeedsCash: boolean;
  teamNeedsSupport: boolean;
  teammateNeedsHelp: boolean;
  opponentIsAhead: boolean;
  cashPressure: number;
  comebackPressure: number;
  defensePressure: number;
  supportPressure: number;
}

export type AdvancedLoansAccessMode = 'player_only' | 'ai_only' | 'both';
export type AdaptiveAiAffectedMode = 'ai' | 'grand_tour' | 'team_human_ai_vs_ai_ai' | 'team_ai_vs_ai';
export type PriorityMode = 'balanced' | 'adaptive' | 'manual';
export type PriorityDomain =
  | 'adaptive_ai'
  | 'directives'
  | 'economy'
  | 'support'
  | 'region_control'
  | 'sabotage'
  | 'market_modifiers'
  | 'equipment'
  | 'investments'
  | 'negotiation'
  | 'special_abilities'
  | 'survival'
  | 'loans'
  | 'tour'
  | 'finale'
  | 'expeditions'
  | 'relics'
  | 'contracts'
  | 'infrastructure'
  | 'crises'
  | 'memory';
export type AiGoalDomain = PriorityDomain | 'cash_flow' | 'stamp_collection' | 'rival_pressure';

export interface GrandTourActorProgress {
  stamps: string[];
  finalUnlocked: boolean;
  finalCompleted: boolean;
}

export interface GrandTourState {
  progressByActorId: Record<string, GrandTourActorProgress>;
  winnerActorId: string | null;
  finalChallengeRegion: 'ACT';
  requiredRegions: string[];
}


export type AiDecisionCandidate = AIAction & {
  score: number;
  plan?: ActorAiPlan;
};
export type DecisionTransparencyVisibilityScope = 'standard' | 'human_ai' | 'ai_ai' | 'all_modes';
export type DecisionTransparencyViewMode = 'simple' | 'advanced';
export type DecisionTransparencyPanelDensity = 'compact' | 'comfortable';
export type DecisionTransparencyGroupView = 'all_active' | 'my_team' | 'opponents' | 'adaptive_only' | 'focused_actor';
export type ActorRelationshipLabel = 'your_teammate' | 'your_opponent' | 'ai_team_teammate' | 'ai_team_opponent' | 'neutral';
export type AiStrategyLabScope =
  | 'standard_only'
  | 'team_only'
  | 'standard_and_team';
export type AiStrategyLabPreset =
  | 'classic'
  | 'balanced'
  | 'smarter_teammate'
  | 'aggressive_opponent'
  | 'safe_saver'
  | 'resource_trader'
  | 'challenge_hunter'
  | 'chaos_mode';
export type AiEvaluationFactorId =
  | 'profit'
  | 'risk'
  | 'cash_safety'
  | 'travel'
  | 'challenge'
  | 'resource'
  | 'support'
  | 'coordination'
  | 'shared_cash'
  | 'role_obedience'
  | 'comeback'
  | 'sabotage'
  | 'long_term'
  | 'region_control';
export type AiStrategyLabModeKind = 'standard' | 'team';
export type ActorVisibilityGroup = 'my_team' | 'opponents' | 'neutral';
export type SettingVisibilityStatus = 'active_low_impact' | 'deprioritized' | 'enabled_no_direct_hook' | 'disabled' | 'ignored';
export type SettingScopeTag =
  | 'all_modes'
  | 'human_vs_ai'
  | 'human_ai'
  | 'ai_ai'
  | 'team_modes'
  | 'competitive_modes'
  | 'player_only'
  | 'ai_only'
  | 'both'
  | 'ui_only';
type SettingAffectsKind = 'player' | 'ai' | 'both' | 'ui';
type SettingEffectKind =
  | 'passive'
  | 'strategic'
  | 'economic'
  | 'interpretability'
  | 'ui'
  | 'aggression'
  | 'support'
  | 'defense'
  | 'randomness';
export type SettingInfluenceLevel = 'Low' | 'Medium' | 'High';

export interface SettingDescriptor {
  id: string;
  label: string;
  description: string;
  scopeTags: SettingScopeTag[];
  affects: SettingAffectsKind;
  effectKind: SettingEffectKind;
  influence: SettingInfluenceLevel;
}

export interface DecisionContribution {
  settingId: string;
  label: string;
  domain: PriorityDomain;
  weightDelta: number;
  reason: string;
  prioritized: boolean;
  strengthLabel: 'Low' | 'Medium' | 'High';
}

export interface PriorityResolutionEntry {
  domain: PriorityDomain;
  before: number;
  after: number;
  reason: string;
  prioritized: boolean;
}

export interface ActorAdaptiveModifierEntry {
  key: string;
  label: string;
  percent: number;
  reason: string;
}

export interface ActorAdaptiveEffectState {
  actorId: string;
  teamId: string;
  isAdaptiveAffected: boolean;
  adaptiveSourceTeamPhase: TeamAdaptiveState['phase'];
  adaptiveReasonSummary: string;
  lastAdaptiveUpdateTurn: number;
  appliedAdaptiveModifiers: ActorAdaptiveModifierEntry[];
  adaptiveWeightSummary: Record<string, number>;
}

export interface TeamAdaptiveSourceSnapshot {
  teamId: string;
  teamName: string;
  phase: TeamAdaptiveState['phase'];
  daysTriggered: number;
  triggeredBy: string[];
  teamNetWorthGap: number;
  teamRegionGap: number;
  activeModifiers: string[];
  summary: string;
}

export interface DecisionMetricsSnapshot {
  aggression: number;
  economyFocus: number;
  objectivePriority: number;
  riskTolerance: number;
  directiveInfluence: number;
  supportFocus: number;
  comebackPressure: number;
  adaptiveIntensity: number;
}

export interface DecisionScoreStage {
  id: string;
  label: string;
  score: number;
  delta: number;
  reason: string;
}

export interface DecisionSettingVisibilityState {
  settingId: string;
  label: string;
  status: SettingVisibilityStatus;
  summary: string;
  magnitude: number;
}

export interface DecisionTimelinePoint {
  turnOrDayIndex: number;
  sequence: number;
  chosenAction: string;
  decisionMetrics: DecisionMetricsSnapshot;
  prioritizedDomains: PriorityDomain[];
  deprioritizedDomains: PriorityDomain[];
  adaptiveIntensity: number;
  timestamp: number;
}

export interface ActorDecisionOverview {
  actorName: string;
  teamName: string;
  relationshipLabel: ActorRelationshipLabel;
  roleLabel: string;
  roleModeLabel: string;
  economyStateLabel: string;
  supportBalanceLabel: string;
  modeLabel: string;
  turnLabel: string;
  chosenAction: string;
  explanation: string;
  compactDecisionLine?: string;
  topReasons: string[];
  topSettingLabels: string[];
  prioritizedDomains: PriorityDomain[];
  deprioritizedDomains: PriorityDomain[];
  activeModifierLabels: string[];
  adaptiveStatusLabel: string;
}

export interface AiDecisionCompactSummary {
  isTeamModeSummary: boolean;
  decisionLine: string;
  chosenActionLine: string;
  topReasonLine: string;
  winConditionLine: string;
  economyLine: string;
  roleModeLine: string;
  supportLine: string;
  directiveLine: string;
  syncLine: string;
  adaptiveLine: string;
  confidenceLine: string;
  modifiersLine: string;
}

export interface AiDecisionCandidateTrace {
  type: string;
  description: string;
  rawScore: number;
  adjustedScore: number;
  factorWeights: Record<string, number>;
  settingContributions: DecisionContribution[];
  reason: string;
  relationshipLabel?: ActorRelationshipLabel;
  teamName?: string;
  actorOverview?: ActorDecisionOverview;
  decisionMetrics?: DecisionMetricsSnapshot;
  adaptiveSourceSnapshot?: TeamAdaptiveSourceSnapshot | null;
  actorAdaptiveEffectState?: ActorAdaptiveEffectState;
  scoreStages?: DecisionScoreStage[];
  inactiveSettingStates?: DecisionSettingVisibilityState[];
  rejectedReasonSummary?: string[];
  timelinePoint?: DecisionTimelinePoint;
  aiStrategyLabScorePreview?: AiStrategyLabScorePreview | null;
  data?: any;
}

export interface AiDecisionTrace {
  // PI1: the AI Action Pipeline Inspector's join key — generated once per built trace so a
  // PipelineTraceRecord (below) can be cross-referenced back to the exact decision that produced it.
  // Optional for save/load compatibility with traces recorded before this field existed.
  decisionId?: string;
  actorId: string;
  teamId: string;
  mode: GameModeSelection | string | null | undefined;
  turnOrDayIndex: number;
  sequence: number;
  chosenAction: string;
  explanation: string;
  activeModifiers: string[];
  prioritizedDomains: PriorityDomain[];
  deprioritizedDomains: PriorityDomain[];
  reasons: string[];
  memoryReasons?: string[];
  memoryInfluence?: number;
  factorWeights: Record<string, number>;
  settingContributions: DecisionContribution[];
  candidates: AiDecisionCandidateTrace[];
  alternativeActions: string[];
  priorityFlow: PriorityResolutionEntry[];
  relationshipLabel?: ActorRelationshipLabel;
  teamName?: string;
  actorOverview?: ActorDecisionOverview;
  decisionMetrics?: DecisionMetricsSnapshot;
  adaptiveSourceSnapshot?: TeamAdaptiveSourceSnapshot | null;
  actorAdaptiveEffectState?: ActorAdaptiveEffectState;
  scoreStages?: DecisionScoreStage[];
  inactiveSettingStates?: DecisionSettingVisibilityState[];
  rejectedReasonSummary?: string[];
  timelinePoint?: DecisionTimelinePoint;
  compactSummary?: AiDecisionCompactSummary;
  aiStrategyLabScorePreview?: AiStrategyLabScorePreview | null;
  timestamp: number;
}

export interface AiEvaluationFactorSetting {
  id: AiEvaluationFactorId;
  label: string;
  enabled: boolean;
  weight: number;
  appliesTo: AiStrategyLabModeKind[];
  description: string;
  higherEffect: string;
  lowerEffect: string;
}

export interface AiStrategyLabScorePreview {
  before: Array<{
    action: string;
    score: number;
  }>;
  after: Array<{
    action: string;
    score: number;
  }>;
}

export interface ActorInterpretabilityState {
  actorId: string;
  teamId: string;
  summary: string;
  currentTrace: AiDecisionTrace | null;
  lastUpdatedTurn: number;
  overview?: ActorDecisionOverview | null;
  actorAdaptiveEffectState?: ActorAdaptiveEffectState | null;
  adaptiveSourceSnapshot?: TeamAdaptiveSourceSnapshot | null;
  lastVisibleDecisionSnapshot?: DecisionTimelinePoint | null;
  visibilityGroup?: ActorVisibilityGroup;
  lastTrace?: AiDecisionTrace | null;
}

export interface DecisionState {
  sequence: number;
  lastByActor: Record<string, ActorInterpretabilityState>;
  historyByActor: Record<string, AiDecisionTrace[]>;
}

export interface TeamAdaptiveState {
  phase: 'normal' | 'phase1_aggressive' | 'phase2_desperate' | 'phase3_allIn';
  daysTriggered: number;
  dominanceDays: number;
  teamNetWorthGap: number;
  teamRegionGap: number;
  triggeredBy: string[];
  activeModifiers: string[];
}

export interface TeamScoreBreakdown {
  money: number;
  netWorth: number;
  controlledRegions: number;
  challengeValue: number;
  craftedValue: number;
  investmentsValue: number;
  strategicAdvantage: number;
  total: number;
}

// V6.7 Phase 3b: Threat Targeting runtime state. Team-level (not per-actor) since one enemy team
// picks one target that all its actors' decisions can reference — analogous to activeTeamPlan.
export interface TeamThreatTargetState {
  targetActorId: string;
  selectedTurn: number;
  score: number;
  reasonSummary: string;
}

// V6.7 Phase 3c: Emergency Actions / Team Initiative / Combo Bonuses runtime state. All team-level
// (never per-actor), following the same precedent as activeTeamPlan/activeThreatTarget/actionTokens
// — cross-actor coordination state belongs on TeamState.
export interface TeamEmergencyActionUsage {
  actionId: string;
  usesRemaining: number;
  lastUsedDay: number;
}

export interface TeamEmergencyState {
  declared: boolean;
  reasonTag: EmergencyReasonTag | null;
  declaredDay: number;
  reasonSummary: string;
  usageByActionId: Record<string, TeamEmergencyActionUsage>;
}

export interface TeamInitiativeState {
  value: number;
  gainedToday: number;
  lastGainDay: number;
}

export interface TeamComboActionEntry {
  actorId: string;
  actionType: AIAction['type'];
  region?: string;
  planId?: string;
  turn: number;
  comboConsumed: boolean;
}

export interface TeamComboTrackingState {
  comboCountToday: number;
  comboCountDay: number;
  sequence?: any;
}

export interface TeamState {
  id: string;
  name: string;
  money?: number;
  netWorth?: number;
  treasuryBalance?: number;
  vaultProtectedCash?: number;
  controlledRegions?: string[];
  leaderId?: string;
  autoModePolicy?: TeamAutoModePolicy | ActorAutoModePolicy;
  governanceMode?: string;
  actorIds: string[];
  messageLog: TeamMessage[];
  activeReservations: TeamReservation[];
  teamGoals: TeamGoal[];
  scoreBreakdown: TeamScoreBreakdown;
  contributionByActor: Record<string, ActorContributionStats>;
  recentPerformanceByActor: Record<string, TeammatePerformanceSample[]>;
  // V6.8 Phase D: Teammate Performance Sync 2.0's realized-value samples — a parallel structure
  // to recentPerformanceByActor above, never merged with or replacing it.
  realizedPerformanceByActor: Record<string, RealizedValueSample[]>;
  supportLedger: TeamSupportLedger;
  adaptiveState: TeamAdaptiveState;
  teamActionBank: TeamActionBankState;
  actionTokens: ActionToken[];
  activeTeamPlan: TeamPlan | null;
  teamPlanHistory: TeamPlan[];
  activeThreatTarget: TeamThreatTargetState | null;
  activeEmergency: TeamEmergencyState | null;
  teamInitiative: TeamInitiativeState;
  comboTracking: TeamComboTrackingState;
  color: string;
  // V6.9 Phase F4: the player-authored Sequence library for this team.
  sequences: TeammateSequence[];
  // V6.9 Phase F5: per-actor economic-phase -> sequence bindings for automatic switching.
  phaseSequenceAssignments: PhaseSequenceAssignment[];
  // Team Treasury Phase T1: shared per-team cash pool, kept entirely separate from every actor's
  // own money/protectedCash. Never duplicated onto ActorState — this is the one authoritative
  // treasury balance for this team.
  treasury: TeamTreasuryState;
  // Team Treasury Phase T4: bounded, scoped Governor exceptions (never a permanent Governor
  // settings change — every grant is a reversible, expiring record). Capped .slice(-30).
  governorExceptions: TeamGovernorException[];
  // Team AI Overseer System Phase O1: runtime state for both Overseer modules (directives, policy
  // overlays, current strategy mode, Safe Mode). Inert — no code path populates this until O2/O5.
  overseer: TeamOverseerState;
  // AI Operations Auditor Phase AA1: genuinely separate per-team state from `overseer` above —
  // observes, never replaces, the existing AI systems. Inert until AA2+ wires real detection.
  auditor: AiOperationsAuditorState;
  // AI Thinking/Algorithm Builder Phase AB1: the player-authored custom-algorithm library for this
  // team, mirroring `sequences`' own precedent (a per-team array of independently-activatable
  // player structures). Always [] this phase — no CRUD exists yet (AB6), no stage editors exist
  // yet (AB2-AB4), so nothing anywhere can construct a real entry.
  algorithmConfigs: AiAlgorithmConfig[];
  // PI1: the AI Action Pipeline Inspector's own per-team, capped history — genuinely separate from
  // decisionState.historyByActor (which only ever keeps the LATEST/a capped recent trace per actor,
  // and has no cross-system field), the Game Activity Ledger (which records facts, never a
  // stage-by-stage pipeline breakdown), and the AI Operations Auditor (which detects problems, not
  // decision flow). Inert (never populated) until aiPipelineInspectorEnabled is on.
  pipelineTraces: PipelineTraceRecord[];
}

// PI1: the 11-stage pipeline the AI Action Pipeline Inspector traces one decision through, in
// order — matches the user's own spec exactly: Algorithm -> Strategy -> Sequence -> Requirements
// -> Cash Vault -> Economy Governor -> Treasury -> Overseer -> Approval -> Execution -> Auditor.
export type PipelineStageId =
  | 'algorithm' | 'strategy' | 'sequence' | 'requirements' | 'cash_vault' | 'economy_governor'
  | 'treasury' | 'overseer' | 'approval' | 'execution' | 'auditor';
export const PIPELINE_STAGE_ORDER: PipelineStageId[] = [
  'algorithm', 'strategy', 'sequence', 'requirements', 'cash_vault', 'economy_governor',
  'treasury', 'overseer', 'approval', 'execution', 'auditor'
];
export const PIPELINE_STAGE_LABELS: Record<PipelineStageId, string> = {
  algorithm: 'Algorithm', strategy: 'Strategic Command', sequence: 'Sequence', requirements: 'Requirements',
  cash_vault: 'Cash Vault', economy_governor: 'Economy Governor', treasury: 'Treasury', overseer: 'Overseer',
  approval: 'Approval', execution: 'Execution', auditor: 'Auditor'
};
// PI1: a stage's outcome for this one decision — 'inactive' means the stage's own system was off/
// not applicable for this decision (never fabricated as 'passed'), 'skipped' means the system was
// on but this decision never reached it (e.g. rejected earlier in the chain).
export type PipelineStageStatus = 'passed' | 'modified' | 'blocked' | 'skipped' | 'inactive';
export interface PipelineStageRecord {
  stageId: PipelineStageId;
  status: PipelineStageStatus;
  summary: string;
  // PI1: cross-references back into the already-shipped per-system record this stage's outcome
  // came from (a TeamGovernorException id, an ApprovalRequest id, an AiOperationsIncident id, a
  // TreasuryFundingRequest id, etc.) — reuses whatever id that system already mints, never a new one.
  relatedId?: string;
  timestamp: number;
}
// PI1: post-execution state-delta capture, per the roadmap's own explicit scope — money/inventory-
// count/region/win-condition-metric before vs. after this one decision's execution. Optional/absent
// until the 'execution' stage actually runs (a decision that never executes has no delta to report).
export interface PostExecutionStateDelta {
  moneyBefore: number;
  moneyAfter: number;
  inventoryCountBefore: number;
  inventoryCountAfter: number;
  regionBefore: string;
  regionAfter: string;
  winMetricBefore: number;
  winMetricAfter: number;
}
export interface PipelineTraceRecord {
  decisionId: string;
  actorId: string;
  teamId: string;
  day: number;
  turn: number;
  // PI1: reuses the Game Activity Ledger's own correlationChainId convention (GL4/GL9) rather than
  // inventing a second correlation mechanism — the same id a settings_change/decision/approval/
  // treasury Ledger event for this same decision would carry, when one exists.
  correlationChainId?: string;
  stages: PipelineStageRecord[];
  stateDelta?: PostExecutionStateDelta;
  timestamp: number;
}

// Team Treasury Phase T1: transaction types. approved_funding_request/partial_funding_approval/
// emergency_zero_cash_support/refund/unused_funds_return are declared now for schema stability but
// no code path produces them until Phase T2 — this phase only ever writes manual_contribution/
// automatic_contribution/excess_cash_contribution.
export type TreasuryTransactionType =
  | 'manual_contribution' | 'automatic_contribution' | 'excess_cash_contribution'
  | 'manual_withdrawal' | 'approved_funding_request' | 'partial_funding_approval'
  | 'emergency_zero_cash_support' | 'refund' | 'unused_funds_return';

export interface TreasuryTransaction {
  id: string;
  day: number;
  turn: number;
  teamId: string;
  actorId: string | null;
  type: TreasuryTransactionType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  reason: string;
  relatedActionType?: AIAction['type'];
  fundingRequestId?: string;
  automatic: boolean;
}

// Team Treasury Phase T1: a closed set of automatic contribution income sources, computed and
// applied in the same call that already credits the underlying income — never a separate re-scan
// that could double-apply the same percentage to the same event.
export interface TreasuryAutomaticContributionPolicy {
  enabled: boolean;
  percentageOfChallengeWinnings: number;
  percentageOfResourceSaleRevenue: number;
  percentageOfInvestmentIncome: number;
  percentageOfOtherPositiveIncome: number;
  percentageOfExcessAboveReserve: number;
  fixedDailyContribution: number;
  endgameContributionMultiplier: number;
}

// Team Treasury Phase T2: a request against the shared treasury. Always reachable at exactly
// $0 — never gated on the requester already having money.
export type TreasuryFundingRequestType = 'emergency_cash' | 'fund_specific_action' | 'custom';
export type TreasuryFundingRequestStatus = 'pending' | 'approved' | 'partially_approved' | 'rejected' | 'cancelled' | 'expired' | 'fulfilled';

export interface TreasuryFundingRequest {
  id: string;
  requestingActorId: string;
  requestingTeamId: string;
  requestType: TreasuryFundingRequestType;
  requestedAmount: number;
  approvedAmount: number | null;
  intendedActionType?: AIAction['type'];
  intendedActionCost?: number;
  expectedBenefit?: number;
  reason: string;
  status: TreasuryFundingRequestStatus;
  createdDay: number;
  createdTurn: number;
  resolvedDay?: number;
  fulfilledAmountSpent?: number;
  unusedAmountReturned?: number;
}

export interface TeamTreasuryState {
  treasuryBalance?: number;
  netWorth?: number;
  teamId: string;
  balance: number;
  totalContributed: number;
  totalWithdrawn: number;
  reserve: number;
  transactions: TreasuryTransaction[];
  // Phase T2 populates this; kept in sync at every funding-request status transition rather than
  // recomputed on each read (matching actionTokens' own maintained-not-derived style).
  pendingFundingRequestIds: string[];
  // Phase T2: capped .slice(-60), matching every other Treasury history array.
  fundingRequests: TreasuryFundingRequest[];
  contributionTotalsByActor: Record<string, number>;
  withdrawalTotalsByActor: Record<string, number>;
  lastContributionDay: Record<string, number>;
  lastWithdrawalDay: Record<string, number>;
}

// Team Treasury Phase T4: a bounded, scoped Governor exception, mirroring TreasuryFundingRequest's
// own shape/lifecycle precedent. Never mutates GameSettingsState — every grant is fully reversible
// by letting it expire per its own scope.
export type GovernorExceptionScope = 'single_action' | 'current_turn' | 'until_recovery_target' | 'temporary_reserve_reduction';
export type GovernorExceptionStatus = 'pending' | 'approved' | 'rejected' | 'expired' | 'consumed';

export interface TeamGovernorException {
  id: string;
  actorId: string;
  teamId: string;
  scope: GovernorExceptionScope;
  allowedCategories: EconomySpendCategory[];
  maxReserveBreach: number;
  reserveReductionAmount?: number;
  expiresDay?: number;
  status: GovernorExceptionStatus;
  reason: string;
  createdDay: number;
  resolvedDay?: number;
}

export interface TeamAutoplayState {
  enabled: boolean;
  paused: boolean;
  speed: 0.5 | 1 | 2 | 4;
}

// Notification settings system (V5.0)
export type NotificationType =
  | 'ai_travel' | 'ai_sabotage' | 'ai_trade' | 'ai_challenge'
  | 'resource_buy' | 'resource_sell' | 'crafting' | 'market'
  | 'control_gain' | 'control_lost' | 'deposit' | 'cashout'
  | 'proposal_received' | 'proposal_accepted' | 'proposal_declined'
  | 'proposal_completed' | 'counter_proposal' | 'task_completion'
  | 'challenge_result' | 'level_up' | 'system'
  | 'copilot'; // V11.1: the Co-Pilot's own moves (they were sent with this type, which no list had, so every one was filtered out)

export type NotificationClearShortcut = 'ctrl+shift+c' | 'ctrl+alt+c' | 'disabled';

export interface NotificationSettings {
  size: 'nano' | 'small' | 'medium' | 'large' | 'custom';
  customSize?: number;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center';
  animation: 'slide' | 'fade' | 'none';
  animationSpeed: number;
  autoDismiss: Record<NotificationType, number>;
  typeFilters: Record<NotificationType, boolean>;
  opacity: number;
  maxVisible: number;
  shadow: 'none' | 'subtle' | 'prominent';
  stackOrder?: 'newest-first' | 'oldest-first' | string;
  borderStyle?: string;
}

// MILESTONE 1 (R1): CENTRAL AUTHORITATIVE GLOBAL UI SURFACE MANAGER SYSTEM

export const UI_Z_INDEX_TIER_1_BASE = 10;
export const UI_Z_INDEX_TIER_2_HUD = 100;
export const UI_Z_INDEX_TIER_3_FLOATING_WIDGETS = 200;
export const UI_Z_INDEX_TIER_4_QUICK_ACTIONS_NOTIFICATIONS = 300;
export const UI_Z_INDEX_TIER_5_SIDE_PANELS_DRAWERS = 400;
export const UI_Z_INDEX_TIER_6_SETTINGS_CENTERS = 500;
export const UI_Z_INDEX_TIER_7_BLOCKING_APPROVALS_WARNINGS = 600;
export const UI_Z_INDEX_TIER_8_RESCUE_EMERGENCY = 700;

export type UISurfaceTier = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export const UI_Z_INDEX_TIERS: Record<UISurfaceTier, number> = {
  1: UI_Z_INDEX_TIER_1_BASE,
  2: UI_Z_INDEX_TIER_2_HUD,
  3: UI_Z_INDEX_TIER_3_FLOATING_WIDGETS,
  4: UI_Z_INDEX_TIER_4_QUICK_ACTIONS_NOTIFICATIONS,
  5: UI_Z_INDEX_TIER_5_SIDE_PANELS_DRAWERS,
  6: UI_Z_INDEX_TIER_6_SETTINGS_CENTERS,
  7: UI_Z_INDEX_TIER_7_BLOCKING_APPROVALS_WARNINGS,
  8: UI_Z_INDEX_TIER_8_RESCUE_EMERGENCY
};

export type UISurfaceCategory = 'modal' | 'drawer' | 'panel' | 'widget' | 'overlay' | 'toast' | 'launcher';
export type UIScreenZone = 'fullscreen' | 'center-modal' | 'side-drawer' | 'bottom-right' | 'bottom-left' | 'top-bar' | 'toast-lane';

export interface UISurfaceDefinition {
  id: string;
  name: string;
  tier: UISurfaceTier;
  priorityTier?: UISurfaceTier;
  isBlocking: boolean;
  hasBackdrop: boolean;
  category: UISurfaceCategory;
  reservedZone?: UIScreenZone;
  allowEscapeClose?: boolean;
  /** V11.0 (SECTION 20BL, Q4): 'not used in V10.1' on an id nothing opens or draws; the id is kept. */
  note?: string;
}

export function isInputFocused(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') return false;
  if (typeof Element !== 'undefined' && !(target instanceof Element)) {
    return false;
  }
  const element = target as any;
  const tagName = element.tagName ? String(element.tagName).toLowerCase() : '';
  if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
    return true;
  }
  if (element.isContentEditable || element.getAttribute?.('contenteditable') === 'true' || element.getAttribute?.('role') === 'textbox') {
    return true;
  }
  if (typeof element.closest === 'function' && element.closest('[contenteditable="true"], [role="textbox"]')) {
    return true;
  }
  return false;
}

export const UI_SURFACE_REGISTRY: Record<string, UISurfaceDefinition> = {
  base_game: { id: 'base_game', name: 'Base Game View', tier: 1, isBlocking: false, hasBackdrop: false, category: 'panel', reservedZone: 'fullscreen' },
  game_hud: { id: 'game_hud', name: 'HUD & Navigation Header', tier: 2, isBlocking: false, hasBackdrop: false, category: 'panel', reservedZone: 'top-bar' },

  floating_widget_dock: { id: 'floating_widget_dock', name: 'Floating Widget Dock', tier: 3, isBlocking: false, hasBackdrop: false, category: 'widget', reservedZone: 'bottom-right' },
  guardian_floating_button: { id: 'guardian_floating_button', name: 'Guardian Floating Button', tier: 3, isBlocking: false, hasBackdrop: false, category: 'widget', reservedZone: 'bottom-right' },
  ai_command_center_widget: { id: 'ai_command_center_widget', name: 'AI Command Center Compact Widget', tier: 3, priorityTier: 3, isBlocking: false, hasBackdrop: false, category: 'widget', reservedZone: 'bottom-right' },

  quick_actions: { id: 'quick_actions', name: 'Quick Actions Dock', tier: 4, isBlocking: false, hasBackdrop: false, category: 'panel', reservedZone: 'bottom-left' },
  quick_actions_reopen_handle: {
    id: 'quick_actions_reopen_handle',
    name: 'Quick Actions Reopen Handle',
    tier: 4,
    isBlocking: false,
    hasBackdrop: false,
    category: 'widget',
    reservedZone: 'bottom-left'
  },
  notification_toasts: { id: 'notification_toasts', name: 'Notification Toast Lane', tier: 4, isBlocking: false, hasBackdrop: false, category: 'toast', reservedZone: 'toast-lane' },
  unified_interface_launcher: { id: 'unified_interface_launcher', name: 'Unified Interface Launcher', tier: 4, isBlocking: false, hasBackdrop: false, category: 'launcher' },

  guardian_status_panel: { id: 'guardian_status_panel', name: 'Guardian AI Status Panel', tier: 5, isBlocking: false, hasBackdrop: false, category: 'drawer', reservedZone: 'side-drawer', allowEscapeClose: true },
  guardian_side_panel: { id: 'guardian_side_panel', name: 'Guardian Side Panel', tier: 5, isBlocking: false, hasBackdrop: false, category: 'drawer', reservedZone: 'side-drawer', allowEscapeClose: true, note: 'not used in V10.1' }, // V11.0 (SECTION 20BL, Q4): nothing in V10.1 opens or draws it; the id is kept
  notification_drawer: { id: 'notification_drawer', name: 'Notification Drawer', tier: 5, isBlocking: false, hasBackdrop: false, category: 'drawer', reservedZone: 'side-drawer', allowEscapeClose: true },
  developer_diagnostics_drawer: { id: 'developer_diagnostics_drawer', name: 'Developer Diagnostics Drawer', tier: 5, isBlocking: false, hasBackdrop: false, category: 'drawer', reservedZone: 'side-drawer', allowEscapeClose: true, note: 'not used in V10.1' }, // V11.0 (SECTION 20BL, Q4): nothing in V10.1 opens or draws it; the id is kept

  settings_hub: { id: 'settings_hub', name: 'Settings Hub', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  major_transition_confirmation_modal: { id: 'major_transition_confirmation_modal', name: 'Major Transition Confirmation Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  quick_actions_customizer: { id: 'quick_actions_customizer', name: 'Customize Quick Actions Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  guardian_ai_center: { id: 'guardian_ai_center', name: 'Guardian AI Center', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  ai_command_center_modal: { id: 'ai_command_center_modal', name: 'AI Command Center Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  ask_game_ai: { id: 'ask_game_ai', name: 'Ask the Game AI / Help', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  strategy_planner: { id: 'strategy_planner', name: 'Strategy Planner', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  negotiation_center: { id: 'negotiation_center', name: 'Negotiation Center', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  save_load_modal: { id: 'save_load_modal', name: 'Save / Load Interface', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  replay_viewer: { id: 'replay_viewer', name: 'Replay Viewer', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  activity_ledger: { id: 'activity_ledger', name: 'Game Activity Ledger Dashboard', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  developer_diagnostics: { id: 'developer_diagnostics', name: 'Developer Diagnostics Dashboard', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  overseer_dashboard: { id: 'overseer_dashboard', name: 'Team AI Overseer Dashboard', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  auditor_dashboard: { id: 'auditor_dashboard', name: 'AI Operations Auditor Dashboard', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  human_automation_dashboard: { id: 'human_automation_dashboard', name: 'Human Automation Dashboard', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  regional_contracts_modal: { id: 'regional_contracts_modal', name: 'Regional Contracts Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  infrastructure_projects_modal: { id: 'infrastructure_projects_modal', name: 'Infrastructure Projects Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  expeditions_relics_modal: { id: 'expeditions_relics_modal', name: 'Expeditions & Relics Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  what_if_timelines_modal: { id: 'what_if_timelines_modal', name: 'What-If Timelines Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  crisis_management_modal: { id: 'crisis_management_modal', name: 'Crisis Management Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  campaign_progression_modal: { id: 'campaign_progression_modal', name: 'Campaign Progression Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  fog_of_war_intel_modal: { id: 'fog_of_war_intel_modal', name: 'Fog of War Intel Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  scenario_builder_modal: { id: 'scenario_builder_modal', name: 'Scenario Builder Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  career_progression_modal: { id: 'career_progression_modal', name: 'Career Progression Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  ai_rivalry_modal: { id: 'ai_rivalry_modal', name: 'AI Rivalry Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  travel_modal: { id: 'travel_modal', name: 'Travel Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  challenges_modal: { id: 'challenges_modal', name: 'Challenges Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  market_modal: { id: 'market_modal', name: 'Market Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  resource_market_modal: { id: 'resource_market_modal', name: 'Resource Market Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  shop_modal: { id: 'shop_modal', name: 'Shop Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  investments_modal: { id: 'investments_modal', name: 'Investments Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  sabotage_modal: { id: 'sabotage_modal', name: 'Sabotage Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  stats_modal: { id: 'stats_modal', name: 'Stats Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true, note: 'not used in V10.1' }, // V11.0 (SECTION 20BL, Q4): nothing in V10.1 opens or draws it; the id is kept
  workshop_modal: { id: 'workshop_modal', name: 'Workshop Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  // Rendered as a full-page route (min-h-screen), NOT an overlay. Marking it
  // blocking made openSurface() lock body scroll on a page that needs to
  // scroll, stranding the difficulty options below the fold.
  campaign_select_modal: { id: 'campaign_select_modal', name: 'Campaign Select Screen', tier: 6, isBlocking: false, hasBackdrop: false, category: 'panel', reservedZone: 'fullscreen', allowEscapeClose: true },
  end_game_modes: { id: 'end_game_modes', name: 'End Game Modes Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  ai_stats: { id: 'ai_stats', name: 'AI Stats Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  determinism_audit_modal: { id: 'determinism_audit_modal', name: 'Determinism Audit Modal', tier: 6, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },

  // V10.1 (SECTION 20BJ): the Narrative Engine's story-decision popup (it was an unregistered full-screen lock: no Escape, no rescue, shortcuts still acting behind it).
  narrative_decision_modal: { id: 'narrative_decision_modal', name: 'Story Decision', tier: 7, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  approval_dialog: { id: 'approval_dialog', name: 'Approval Dialog', tier: 7, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  treasury_requests_dialog: { id: 'treasury_requests_dialog', name: 'Treasury Requests Dialog', tier: 7, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true, note: 'not used in V10.1' }, // V11.0 (SECTION 20BL, Q4): nothing in V10.1 opens or draws it; the id is kept
  governor_exception_dialog: { id: 'governor_exception_dialog', name: 'Governor Exception Dialog', tier: 7, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true, note: 'not used in V10.1' }, // V11.0 (SECTION 20BL, Q4): nothing in V10.1 opens or draws it; the id is kept
  guardian_warning_modal: { id: 'guardian_warning_modal', name: 'Guardian Critical Warning Modal', tier: 7, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: false, note: 'not used in V10.1' }, // V11.0 (SECTION 20BL, Q4): nothing in V10.1 opens or draws it; the id is kept
  save_migration_modal: { id: 'save_migration_modal', name: 'Save Migration Modal', tier: 7, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  dependency_auto_fix_modal: { id: 'dependency_auto_fix_modal', name: 'Dependency Auto-Fix Modal', tier: 7, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true },
  day_transition_overlay: { id: 'day_transition_overlay', name: 'Day Transition Overlay', tier: 7, isBlocking: true, hasBackdrop: true, category: 'overlay', reservedZone: 'fullscreen', allowEscapeClose: true },
  double_or_nothing_modal: { id: 'double_or_nothing_modal', name: 'Double or Nothing Modal', tier: 7, isBlocking: true, hasBackdrop: true, category: 'modal', reservedZone: 'center-modal', allowEscapeClose: true, note: 'not used in V10.1' }, // V11.0 (SECTION 20BL, Q4): nothing in V10.1 opens or draws it; the id is kept

  rescue_emergency_overlay: { id: 'rescue_emergency_overlay', name: 'Rescue Interface / Emergency Overlay', tier: 8, isBlocking: true, hasBackdrop: true, category: 'overlay', reservedZone: 'fullscreen', allowEscapeClose: false, note: 'not used in V10.1' }, // V11.0 (SECTION 20BL, Q4): nothing in V10.1 opens or draws it; the id is kept
  ...v110SurfaceRegistryAdditions(), // V11.0 (SECTION 20BL, Q4): the 27 windows V10.1 drew without an id, and Find Anything
  ...v114SurfaceRegistryAdditions(), // V11.0 (SECTION 20BP): the What's in the game window
  ...v115SurfaceRegistryAdditions() // V11.0 (SECTION 20BR): the side panel (docked_panel)
};

export interface SurfaceHistoryEntry {
  surfaceId: string;
  action: 'open' | 'close' | 'suspend' | 'resume' | 'relocate' | 'suppress';
  timestamp: number;
  metadata?: Record<string, unknown>;
}


// MILESTONE 5 (R6): UNIFIED LAUNCHER, DOCK, PRESETS, AUTO-HIDE & SIZE MODES

// --- 1. Unified Interface Launcher Settings ---
export interface UnifiedInterfaceLauncherSettings {
  enabled: boolean;
  position: { x: number; y: number };
  allowDragging: boolean;
  rememberPosition: boolean;
  showUnreadBadge: boolean;
  autoCollapse: boolean;
}

export function sanitizeLauncherSettings(input: unknown): UnifiedInterfaceLauncherSettings {
  const defaults = createDefaultLauncherSettings();
  if (!input || typeof input !== 'object' || input === null) return defaults;
  const src = input as Record<string, unknown>;
  const rawPos = typeof src.position === 'object' && src.position !== null ? src.position as Record<string, unknown> : {};
  return {
    enabled: typeof src.enabled === 'boolean' ? src.enabled : defaults.enabled,
    position: {
      x: typeof rawPos.x === 'number' && !isNaN(rawPos.x) ? rawPos.x : defaults.position.x,
      y: typeof rawPos.y === 'number' && !isNaN(rawPos.y) ? rawPos.y : defaults.position.y
    },
    allowDragging: typeof src.allowDragging === 'boolean' ? src.allowDragging : defaults.allowDragging,
    rememberPosition: typeof src.rememberPosition === 'boolean' ? src.rememberPosition : defaults.rememberPosition,
    showUnreadBadge: typeof src.showUnreadBadge === 'boolean' ? src.showUnreadBadge : defaults.showUnreadBadge,
    autoCollapse: typeof src.autoCollapse === 'boolean' ? src.autoCollapse : defaults.autoCollapse
  };
}

// --- 2. Floating Widget Dock Settings ---
export type FloatingWidgetDockPositionMode =
  | 'free'
  | 'snap_to_edge'
  | 'left_vertical'
  | 'right_vertical'
  | 'top_horizontal'
  | 'bottom_horizontal'
  | 'single_button_stack'
  | 'auto_collapsing_dock';

export interface FloatingWidgetDockSettings {
  enabled: boolean;
  positionMode: FloatingWidgetDockPositionMode;
  autoCollapseTimerMs: number;
  allowDrag: boolean;
  dockOpacity: number;
  activeWidgets: string[];
}

export function sanitizeDockSettings(input: unknown): FloatingWidgetDockSettings {
  const defaults = createDefaultDockSettings();
  if (!input || typeof input !== 'object' || input === null) return defaults;
  const src = input as Record<string, unknown>;
  const validModes: FloatingWidgetDockPositionMode[] = [
    'free', 'snap_to_edge', 'left_vertical', 'right_vertical',
    'top_horizontal', 'bottom_horizontal', 'single_button_stack', 'auto_collapsing_dock'
  ];
  const posMode = typeof src.positionMode === 'string' && validModes.includes(src.positionMode as any)
    ? (src.positionMode as FloatingWidgetDockPositionMode)
    : defaults.positionMode;
  return {
    enabled: typeof src.enabled === 'boolean' ? src.enabled : defaults.enabled,
    positionMode: posMode,
    autoCollapseTimerMs: typeof src.autoCollapseTimerMs === 'number' && src.autoCollapseTimerMs >= 0 ? src.autoCollapseTimerMs : defaults.autoCollapseTimerMs,
    allowDrag: typeof src.allowDrag === 'boolean' ? src.allowDrag : defaults.allowDrag,
    dockOpacity: typeof src.dockOpacity === 'number' && src.dockOpacity >= 0.1 && src.dockOpacity <= 1 ? src.dockOpacity : defaults.dockOpacity,
    activeWidgets: Array.isArray(src.activeWidgets) ? src.activeWidgets.filter(w => typeof w === 'string') : defaults.activeWidgets
  };
}

// --- 3. Interface Layout Presets Settings ---
export type InterfaceLayoutPreset = 'Clean' | 'Assisted' | 'Advanced' | 'Developer' | 'Current/Custom';

export interface LayoutPresetSettings {
  activePreset: InterfaceLayoutPreset;
  lastSelectedPreset?: InterfaceLayoutPreset;
}

export function sanitizePresetSettings(input: unknown): LayoutPresetSettings {
  const defaults = createDefaultPresetSettings();
  if (!input || typeof input !== 'object' || input === null) return defaults;
  const src = input as Record<string, unknown>;
  const validPresets: InterfaceLayoutPreset[] = ['Clean', 'Assisted', 'Advanced', 'Developer', 'Current/Custom'];
  const activePreset = typeof src.activePreset === 'string' && validPresets.includes(src.activePreset as any)
    ? (src.activePreset as InterfaceLayoutPreset)
    : defaults.activePreset;
  return {
    activePreset,
    lastSelectedPreset: typeof src.lastSelectedPreset === 'string' && validPresets.includes(src.lastSelectedPreset as any)
      ? (src.lastSelectedPreset as InterfaceLayoutPreset)
      : activePreset
  };
}

export function applyLayoutPreset(
  preset: InterfaceLayoutPreset,
  currentSettings: GameSettingsState
): GameSettingsState {
  const next = { ...currentSettings };
  const updatedPresetSettings: LayoutPresetSettings = {
    ...sanitizePresetSettings(next.presetSettings),
    activePreset: preset,
    lastSelectedPreset: preset
  };
  next.presetSettings = updatedPresetSettings;

  if (preset === 'Clean') {
    next.launcherSettings = { ...sanitizeLauncherSettings(next.launcherSettings), enabled: false, autoCollapse: true };
    next.dockSettings = { ...sanitizeDockSettings(next.dockSettings), enabled: true, positionMode: 'auto_collapsing_dock', dockOpacity: 0.8 };
    next.autoHideSettings = { ...sanitizeAutoHideSettings(next.autoHideSettings), contextualFloatingUiVisibility: true, alwaysShowEnabledWidgets: false };
    next.notificationLaneSettings = { ...sanitizeNotificationLaneSettings(next.notificationLaneSettings), anchor: 'top_right', autoCollapseRoutine: true };
  } else if (preset === 'Assisted') {
    next.launcherSettings = { ...sanitizeLauncherSettings(next.launcherSettings), enabled: false, autoCollapse: true };
    next.dockSettings = { ...sanitizeDockSettings(next.dockSettings), enabled: true, positionMode: 'bottom_horizontal', activeWidgets: ['ask_game', 'guardian', 'strategy_planner'] };
    next.autoHideSettings = { ...sanitizeAutoHideSettings(next.autoHideSettings), contextualFloatingUiVisibility: true, alwaysShowEnabledWidgets: false };
    next.modalSizeSettings = { ...sanitizeModalSizeSettings(next.modalSizeSettings), globalSizeMode: 'standard' };
  } else if (preset === 'Advanced') {
    next.launcherSettings = { ...sanitizeLauncherSettings(next.launcherSettings), enabled: true, autoCollapse: false };
    next.dockSettings = { ...sanitizeDockSettings(next.dockSettings), enabled: true, positionMode: 'bottom_horizontal', activeWidgets: ['ask_game', 'guardian', 'ai_command', 'strategy_planner', 'quick_actions'] };
    next.autoHideSettings = { ...sanitizeAutoHideSettings(next.autoHideSettings), contextualFloatingUiVisibility: true, alwaysShowEnabledWidgets: true };
    next.modalSizeSettings = { ...sanitizeModalSizeSettings(next.modalSizeSettings), globalSizeMode: 'wide' };
  } else if (preset === 'Developer') {
    next.launcherSettings = { ...sanitizeLauncherSettings(next.launcherSettings), enabled: true, autoCollapse: false };
    next.dockSettings = { ...sanitizeDockSettings(next.dockSettings), enabled: true, positionMode: 'left_vertical', activeWidgets: ['ask_game', 'guardian', 'ai_command', 'strategy_planner', 'quick_actions', 'dev_diagnostics'] };
    next.autoHideSettings = { ...sanitizeAutoHideSettings(next.autoHideSettings), contextualFloatingUiVisibility: false, alwaysShowEnabledWidgets: true, autoHideDevWidgetsOutsideDevLayout: false };
    next.modalSizeSettings = { ...sanitizeModalSizeSettings(next.modalSizeSettings), globalSizeMode: 'wide' };
  }
  return next;
}

// --- 4. Contextual Auto-Hide Settings ---
export interface ContextualAutoHideSettings {
  contextualFloatingUiVisibility: boolean;
  alwaysShowEnabledWidgets: boolean;
  autoHideStrategyPlannerNoPlan: boolean;
  autoHideGuardianDisabled: boolean;
  autoHideAiCommandNoContext: boolean;
  autoHideAskGameDuringApproval: boolean;
  autoHideGameplayWidgetsDuringSaveLoad: boolean;
  autoHideQuickActionsDuringModal: boolean;
  autoHideDevWidgetsOutsideDevLayout: boolean;
}

export function sanitizeAutoHideSettings(input: unknown): ContextualAutoHideSettings {
  const defaults = createDefaultAutoHideSettings();
  if (!input || typeof input !== 'object' || input === null) return defaults;
  const src = input as Record<string, unknown>;
  return {
    contextualFloatingUiVisibility: typeof src.contextualFloatingUiVisibility === 'boolean' ? src.contextualFloatingUiVisibility : defaults.contextualFloatingUiVisibility,
    alwaysShowEnabledWidgets: typeof src.alwaysShowEnabledWidgets === 'boolean' ? src.alwaysShowEnabledWidgets : defaults.alwaysShowEnabledWidgets,
    autoHideStrategyPlannerNoPlan: typeof src.autoHideStrategyPlannerNoPlan === 'boolean' ? src.autoHideStrategyPlannerNoPlan : defaults.autoHideStrategyPlannerNoPlan,
    autoHideGuardianDisabled: typeof src.autoHideGuardianDisabled === 'boolean' ? src.autoHideGuardianDisabled : defaults.autoHideGuardianDisabled,
    autoHideAiCommandNoContext: typeof src.autoHideAiCommandNoContext === 'boolean' ? src.autoHideAiCommandNoContext : defaults.autoHideAiCommandNoContext,
    autoHideAskGameDuringApproval: typeof src.autoHideAskGameDuringApproval === 'boolean' ? src.autoHideAskGameDuringApproval : defaults.autoHideAskGameDuringApproval,
    autoHideGameplayWidgetsDuringSaveLoad: typeof src.autoHideGameplayWidgetsDuringSaveLoad === 'boolean' ? src.autoHideGameplayWidgetsDuringSaveLoad : defaults.autoHideGameplayWidgetsDuringSaveLoad,
    autoHideQuickActionsDuringModal: typeof src.autoHideQuickActionsDuringModal === 'boolean' ? src.autoHideQuickActionsDuringModal : defaults.autoHideQuickActionsDuringModal,
    autoHideDevWidgetsOutsideDevLayout: typeof src.autoHideDevWidgetsOutsideDevLayout === 'boolean' ? src.autoHideDevWidgetsOutsideDevLayout : defaults.autoHideDevWidgetsOutsideDevLayout
  };
}

// --- 5. Notification Lane Settings ---
export type NotificationLaneAnchor = 'top_right' | 'top_center' | 'bottom_right' | 'bottom_center' | 'dedicated_rail';

export interface NotificationLaneSettings {
  anchor: NotificationLaneAnchor;
  maxVisibleToasts: number;
  autoCollapseRoutine: boolean;
  avoidCoveringModals: boolean;
}

export function sanitizeNotificationLaneSettings(input: unknown): NotificationLaneSettings {
  const defaults = createDefaultNotificationLaneSettings();
  if (!input || typeof input !== 'object' || input === null) return defaults;
  const src = input as Record<string, unknown>;
  const validAnchors: NotificationLaneAnchor[] = ['top_right', 'top_center', 'bottom_right', 'bottom_center', 'dedicated_rail'];
  return {
    anchor: typeof src.anchor === 'string' && validAnchors.includes(src.anchor as any) ? (src.anchor as NotificationLaneAnchor) : defaults.anchor,
    maxVisibleToasts: typeof src.maxVisibleToasts === 'number' && src.maxVisibleToasts > 0 ? src.maxVisibleToasts : defaults.maxVisibleToasts,
    autoCollapseRoutine: typeof src.autoCollapseRoutine === 'boolean' ? src.autoCollapseRoutine : defaults.autoCollapseRoutine,
    avoidCoveringModals: typeof src.avoidCoveringModals === 'boolean' ? src.avoidCoveringModals : defaults.avoidCoveringModals
  };
}

// --- 6. Consistent Modal Size Settings ---
export type ModalSizeMode = 'compact' | 'standard' | 'wide' | 'fullscreen';

export interface ModalSizeSettings {
  globalSizeMode: ModalSizeMode;
  surfaceSizeOverrides: Record<string, ModalSizeMode>;
}

export function sanitizeModalSizeSettings(input: unknown): ModalSizeSettings {
  const defaults = createDefaultModalSizeSettings();
  if (!input || typeof input !== 'object' || input === null) return defaults;
  const src = input as Record<string, unknown>;
  const validSizes: ModalSizeMode[] = ['compact', 'standard', 'wide', 'fullscreen'];
  const globalSizeMode = typeof src.globalSizeMode === 'string' && validSizes.includes(src.globalSizeMode as any)
    ? (src.globalSizeMode as ModalSizeMode)
    : defaults.globalSizeMode;
  const surfaceSizeOverrides: Record<string, ModalSizeMode> = {};
  if (typeof src.surfaceSizeOverrides === 'object' && src.surfaceSizeOverrides !== null) {
    Object.entries(src.surfaceSizeOverrides as Record<string, unknown>).forEach(([k, v]) => {
      if (typeof v === 'string' && validSizes.includes(v as any)) {
        surfaceSizeOverrides[k] = v as ModalSizeMode;
      }
    });
  }
  return {
    globalSizeMode,
    surfaceSizeOverrides
  };
}

// MILESTONE 6 (R7): UI RESCUE MODE, SAFE-AREA PREVIEW, ACCESSIBILITY & DIAGNOSTICS

export type RescueHotkeyCombo = 'shift+escape' | 'ctrl+shift+r' | 'alt+shift+escape';

export interface UiRescueSettings {
  enableEscapeKeyClosing: boolean;
  enableShiftEscapeRescueHotkey: boolean;
  preserveApprovalModalsDuringRescue: boolean;
  restoreDefaultScaleOnRescue: boolean;
  resetDockOnRescue: boolean;
  rescueHotkeyCombo?: RescueHotkeyCombo;
  autoResetOffscreenWidgetsOnResize?: boolean;
  notifyOnRescueExecution?: boolean;
  // Aliases for backwards compatibility:
  escapeKeyRescueEnabled?: boolean;
  emergencyRescueHotkeyEnabled?: boolean;
}

export function sanitizeRescueSettings(input: unknown): UiRescueSettings {
  const defaults = createDefaultUiRescueSettings();
  if (!input || typeof input !== 'object' || input === null) return defaults;
  const src = input as Record<string, unknown>;
  const validCombos: RescueHotkeyCombo[] = ['shift+escape', 'ctrl+shift+r', 'alt+shift+escape'];
  const enableEscapeKeyClosing = typeof src.enableEscapeKeyClosing === 'boolean'
    ? src.enableEscapeKeyClosing
    : (typeof src.escapeKeyRescueEnabled === 'boolean' ? src.escapeKeyRescueEnabled : defaults.enableEscapeKeyClosing);
  const enableShiftEscapeRescueHotkey = typeof src.enableShiftEscapeRescueHotkey === 'boolean'
    ? src.enableShiftEscapeRescueHotkey
    : (typeof src.emergencyRescueHotkeyEnabled === 'boolean' ? src.emergencyRescueHotkeyEnabled : defaults.enableShiftEscapeRescueHotkey);

  return {
    enableEscapeKeyClosing,
    enableShiftEscapeRescueHotkey,
    preserveApprovalModalsDuringRescue: typeof src.preserveApprovalModalsDuringRescue === 'boolean' ? src.preserveApprovalModalsDuringRescue : defaults.preserveApprovalModalsDuringRescue,
    restoreDefaultScaleOnRescue: typeof src.restoreDefaultScaleOnRescue === 'boolean' ? src.restoreDefaultScaleOnRescue : defaults.restoreDefaultScaleOnRescue,
    resetDockOnRescue: typeof src.resetDockOnRescue === 'boolean' ? src.resetDockOnRescue : defaults.resetDockOnRescue,
    rescueHotkeyCombo: typeof src.rescueHotkeyCombo === 'string' && validCombos.includes(src.rescueHotkeyCombo as any)
      ? (src.rescueHotkeyCombo as RescueHotkeyCombo)
      : defaults.rescueHotkeyCombo,
    autoResetOffscreenWidgetsOnResize: typeof src.autoResetOffscreenWidgetsOnResize === 'boolean' ? src.autoResetOffscreenWidgetsOnResize : defaults.autoResetOffscreenWidgetsOnResize,
    notifyOnRescueExecution: typeof src.notifyOnRescueExecution === 'boolean' ? src.notifyOnRescueExecution : defaults.notifyOnRescueExecution,
    escapeKeyRescueEnabled: enableEscapeKeyClosing,
    emergencyRescueHotkeyEnabled: enableShiftEscapeRescueHotkey,
  };
}

export interface SafeAreaPreviewSettings {
  enabled: boolean;
  showReservedZones: boolean;
  showNotificationLanes: boolean;
  showPanelReservations: boolean;
  showStartScreenRegions: boolean;
  showWidgetPositions: boolean;
  showModalBoundaries: boolean;
  showSafeAreas: boolean;
  showCollisionHighlights: boolean;
  previewResolution: 'current' | '1080p' | '1440p' | '768p';
  enableSafeAreaPreviewOverlay?: boolean;
  previewDisplayMode?: 'all_zones' | 'collisions_only' | 'active_lanes';
  showReservedAnchorZones?: boolean;
  showPriorityTierLabels?: boolean;
  highlightActiveDisplacements?: boolean;
}

export function sanitizeSafeAreaPreviewSettings(input: unknown): SafeAreaPreviewSettings {
  const defaults = createDefaultSafeAreaPreviewSettings();
  if (!input || typeof input !== 'object' || input === null) return defaults;
  const src = input as Record<string, unknown>;
  const validResolutions = ['current', '1080p', '1440p', '768p'];
  const validDisplayModes = ['all_zones', 'collisions_only', 'active_lanes'];

  return {
    enabled: typeof src.enabled === 'boolean' ? src.enabled : defaults.enabled,
    showReservedZones: typeof src.showReservedZones === 'boolean' ? src.showReservedZones : defaults.showReservedZones,
    showNotificationLanes: typeof src.showNotificationLanes === 'boolean' ? src.showNotificationLanes : defaults.showNotificationLanes,
    showPanelReservations: typeof src.showPanelReservations === 'boolean' ? src.showPanelReservations : defaults.showPanelReservations,
    showStartScreenRegions: typeof src.showStartScreenRegions === 'boolean' ? src.showStartScreenRegions : defaults.showStartScreenRegions,
    showWidgetPositions: typeof src.showWidgetPositions === 'boolean' ? src.showWidgetPositions : defaults.showWidgetPositions,
    showModalBoundaries: typeof src.showModalBoundaries === 'boolean' ? src.showModalBoundaries : defaults.showModalBoundaries,
    showSafeAreas: typeof src.showSafeAreas === 'boolean' ? src.showSafeAreas : defaults.showSafeAreas,
    showCollisionHighlights: typeof src.showCollisionHighlights === 'boolean' ? src.showCollisionHighlights : defaults.showCollisionHighlights,
    previewResolution: typeof src.previewResolution === 'string' && validResolutions.includes(src.previewResolution)
      ? (src.previewResolution as any)
      : defaults.previewResolution,
    enableSafeAreaPreviewOverlay: typeof src.enableSafeAreaPreviewOverlay === 'boolean'
      ? src.enableSafeAreaPreviewOverlay
      : (typeof src.enabled === 'boolean' ? src.enabled : defaults.enableSafeAreaPreviewOverlay),
    previewDisplayMode: typeof src.previewDisplayMode === 'string' && validDisplayModes.includes(src.previewDisplayMode)
      ? (src.previewDisplayMode as any)
      : defaults.previewDisplayMode,
    showReservedAnchorZones: typeof src.showReservedAnchorZones === 'boolean' ? src.showReservedAnchorZones : defaults.showReservedAnchorZones,
    showPriorityTierLabels: typeof src.showPriorityTierLabels === 'boolean' ? src.showPriorityTierLabels : defaults.showPriorityTierLabels,
    highlightActiveDisplacements: typeof src.highlightActiveDisplacements === 'boolean' ? src.highlightActiveDisplacements : defaults.highlightActiveDisplacements,
  };
}

export type DiagnosticsLogLevel = 'error' | 'warn' | 'info' | 'debug' | 'verbose';
export type DiagnosticsDockPosition = 'bottom_right' | 'bottom_left' | 'top_right' | 'top_left';

export interface DiagnosticsSettings {
  enabled: boolean;
  showDevDiagnosticsWidget: boolean;
  logLevel: DiagnosticsLogLevel;
  maxStoredLogs: number;
  enablePerfMetrics: boolean;
  dockPosition: DiagnosticsDockPosition;
  autoOpenOnRuntimeError: boolean;
  exportDiagnosticsHotkey: string;
}

export function sanitizeDiagnosticsSettings(input: unknown): DiagnosticsSettings {
  const defaults = createDefaultDiagnosticsSettings();
  if (!input || typeof input !== 'object' || input === null) return defaults;
  const src = input as Record<string, unknown>;
  const validLogLevels: DiagnosticsLogLevel[] = ['error', 'warn', 'info', 'debug', 'verbose'];
  const validDockPositions: DiagnosticsDockPosition[] = ['bottom_right', 'bottom_left', 'top_right', 'top_left'];

  return {
    enabled: typeof src.enabled === 'boolean' ? src.enabled : defaults.enabled,
    showDevDiagnosticsWidget: typeof src.showDevDiagnosticsWidget === 'boolean' ? src.showDevDiagnosticsWidget : defaults.showDevDiagnosticsWidget,
    logLevel: typeof src.logLevel === 'string' && validLogLevels.includes(src.logLevel as any)
      ? (src.logLevel as DiagnosticsLogLevel)
      : defaults.logLevel,
    maxStoredLogs: typeof src.maxStoredLogs === 'number' && src.maxStoredLogs > 0 && src.maxStoredLogs <= 5000
      ? src.maxStoredLogs
      : defaults.maxStoredLogs,
    enablePerfMetrics: typeof src.enablePerfMetrics === 'boolean' ? src.enablePerfMetrics : defaults.enablePerfMetrics,
    dockPosition: typeof src.dockPosition === 'string' && validDockPositions.includes(src.dockPosition as any)
      ? (src.dockPosition as DiagnosticsDockPosition)
      : defaults.dockPosition,
    autoOpenOnRuntimeError: typeof src.autoOpenOnRuntimeError === 'boolean' ? src.autoOpenOnRuntimeError : defaults.autoOpenOnRuntimeError,
    exportDiagnosticsHotkey: typeof src.exportDiagnosticsHotkey === 'string' && src.exportDiagnosticsHotkey.length > 0
      ? src.exportDiagnosticsHotkey
      : defaults.exportDiagnosticsHotkey,
  };
}

export type FocusRingStyle = 'emerald' | 'cyan' | 'amber' | 'white';
export type ScreenReaderAnnounceVerbosity = 'off' | 'minimal' | 'polite' | 'assertive';

export interface AccessibilitySettings {
  highContrastFocusRings: boolean;
  focusRingStyle: FocusRingStyle;
  reducedMotion: boolean;
  reduceMotion?: boolean;
  screenReaderAnnouncements: boolean;
  announceVerbosity: ScreenReaderAnnounceVerbosity;
  keyboardNavigationHints: boolean;
  trapFocusInModals: boolean;
  restoreFocusOnClose: boolean;
  cycleFocusWithTab: boolean;
  arrowKeyNavigationEnabled: boolean;
  textScaleMultiplier: number;
}

export function sanitizeAccessibilitySettings(input: unknown): AccessibilitySettings {
  const defaults = createDefaultAccessibilitySettings();
  if (!input || typeof input !== 'object' || input === null) return defaults;
  const src = input as Record<string, unknown>;
  const validRingStyles: FocusRingStyle[] = ['emerald', 'cyan', 'amber', 'white'];
  const validAnnounceVerbosities: ScreenReaderAnnounceVerbosity[] = ['off', 'minimal', 'polite', 'assertive'];

  return {
    highContrastFocusRings: typeof src.highContrastFocusRings === 'boolean' ? src.highContrastFocusRings : defaults.highContrastFocusRings,
    focusRingStyle: typeof src.focusRingStyle === 'string' && validRingStyles.includes(src.focusRingStyle as any)
      ? (src.focusRingStyle as FocusRingStyle)
      : defaults.focusRingStyle,
    reducedMotion: typeof src.reducedMotion === 'boolean' ? src.reducedMotion : (typeof src.reduceMotion === 'boolean' ? src.reduceMotion : defaults.reducedMotion),
    screenReaderAnnouncements: typeof src.screenReaderAnnouncements === 'boolean' ? src.screenReaderAnnouncements : defaults.screenReaderAnnouncements,
    announceVerbosity: typeof src.announceVerbosity === 'string' && validAnnounceVerbosities.includes(src.announceVerbosity as any)
      ? (src.announceVerbosity as ScreenReaderAnnounceVerbosity)
      : defaults.announceVerbosity,
    keyboardNavigationHints: typeof src.keyboardNavigationHints === 'boolean' ? src.keyboardNavigationHints : defaults.keyboardNavigationHints,
    trapFocusInModals: typeof src.trapFocusInModals === 'boolean' ? src.trapFocusInModals : defaults.trapFocusInModals,
    restoreFocusOnClose: typeof src.restoreFocusOnClose === 'boolean' ? src.restoreFocusOnClose : defaults.restoreFocusOnClose,
    cycleFocusWithTab: typeof src.cycleFocusWithTab === 'boolean' ? src.cycleFocusWithTab : defaults.cycleFocusWithTab,
    arrowKeyNavigationEnabled: typeof src.arrowKeyNavigationEnabled === 'boolean' ? src.arrowKeyNavigationEnabled : defaults.arrowKeyNavigationEnabled,
    textScaleMultiplier: typeof src.textScaleMultiplier === 'number' && !isNaN(src.textScaleMultiplier) && src.textScaleMultiplier >= 0.8 && src.textScaleMultiplier <= 1.5
      ? src.textScaleMultiplier
      : defaults.textScaleMultiplier,
  };
}

// --- 7. Standardized Game Phase & Contextual Hiding Engine ---
export type StandardizedGamePhase =
  | 'main_menu'
  | 'setup'
  | 'human_turn'
  | 'ai_turn'
  | 'approval_waiting'
  | 'paused'
  | 'save_load'
  | 'replay'
  | 'post_match';

export function resolveCurrentGamePhase(
  gameState: any,
  uiState: any,
  surfaceManagerState: GlobalUISurfaceManagerState
): StandardizedGamePhase {
  if (uiState?.showStartScreen || gameState?.gameMode === 'start_screen' || gameState?.gameMode === 'menu' || gameState?.gameStarted === false) {
    return uiState?.showCampaignSelect ? 'setup' : 'main_menu';
  }
  if (surfaceManagerState?.activeBlockingModal === 'save_load_modal' || uiState?.showSaveLoadModal) {
    return 'save_load';
  }
  if (surfaceManagerState?.activeBlockingModal === 'replay_viewer' || uiState?.showReplayViewer) {
    return 'replay';
  }
  if (surfaceManagerState?.activeBlockingModal === 'approval_dialog' || uiState?.isApprovalWaiting) {
    return 'approval_waiting';
  }
  if (uiState?.isPaused || gameState?.isPaused) {
    return 'paused';
  }
  if (gameState?.isGameOver || uiState?.showEndGameModal) {
    return 'post_match';
  }
  if (gameState?.isAiTurn || gameState?.currentActorId?.startsWith('ai_')) {
    return 'ai_turn';
  }
  return 'human_turn';
}

export function shouldShowWidgetContextually(
  widgetId: string,
  phase: StandardizedGamePhase,
  gameState: any,
  gameSettings: GameSettingsState,
  surfaceManagerState: GlobalUISurfaceManagerState,
  activeLayoutPreset: InterfaceLayoutPreset = 'Current/Custom'
): boolean {
  // Absolute Exemption: Critical Emergency Warnings & Rescue Overlays NEVER hidden
  if (widgetId === 'rescue_emergency_overlay' || widgetId === 'guardian_warning_modal' || widgetId === 'critical_notifications') {
    return true;
  }

  // Tier 6+ Safe-Area Suppression: when any Tier 6+ blocking modal is active, contextually suppress non-critical floating widgets
  if (surfaceManagerState?.activeBlockingModal !== null && surfaceManagerState?.activeBlockingModal !== undefined) {
    return false;
  }
  if (surfaceManagerState?.isBackgroundBlocked || (surfaceManagerState?.suppressedFloatingWidgets && surfaceManagerState.suppressedFloatingWidgets.includes(widgetId))) {
    return false;
  }

  const autoHide = sanitizeAutoHideSettings(gameSettings?.autoHideSettings);

  if (autoHide.alwaysShowEnabledWidgets) {
    return true;
  }

  if (!autoHide.contextualFloatingUiVisibility) {
    return true;
  }

  if (phase === 'main_menu' || phase === 'setup') {
    const startScreenProtection = gameSettings?.startScreenConflictProtection ?? true;
    const hidePanels = gameSettings?.hideGameplaySidePanelsOnStartScreen ?? true;
    const userOverride = Boolean(gameSettings?.showFloatingControlsOnStartScreen);
    if ((startScreenProtection || hidePanels) && !userOverride) {
      if (widgetId === 'quick_actions' || widgetId === 'quick_actions_reopen_handle' || widgetId === 'ai_command_center_widget' || widgetId === 'strategy_planner_widget' || widgetId === 'guardian_floating_button' || widgetId === 'ask_game_floating_button') {
        return false;
      }
    }
  }

  if (phase === 'save_load') {
    if (autoHide.autoHideGameplayWidgetsDuringSaveLoad && (widgetId === 'quick_actions' || widgetId === 'quick_actions_reopen_handle' || widgetId === 'strategy_planner_widget' || widgetId === 'ai_command_center_widget')) {
      return false;
    }
  }

  if (phase === 'approval_waiting') {
    if (autoHide.autoHideAskGameDuringApproval && (widgetId === 'ask_game_floating_button' || widgetId === 'ask_game_ai')) {
      return false;
    }
  }

  if (surfaceManagerState.activeBlockingModal !== null && autoHide.autoHideQuickActionsDuringModal && (widgetId === 'quick_actions' || widgetId === 'quick_actions_reopen_handle')) {
    return false;
  }

  if (widgetId === 'strategy_planner_widget' || widgetId === 'strategy_planner') {
    if (autoHide.autoHideStrategyPlannerNoPlan) {
      const activePlan = gameState?.activeStrategyPlan;
      if (!activePlan || (Array.isArray(activePlan.steps) && activePlan.steps.length === 0)) {
        return false;
      }
    }
  }

  if (widgetId === 'guardian_floating_button' || widgetId === 'guardian_status_panel') {
    if (autoHide.autoHideGuardianDisabled) {
      const guardianEnabled = gameSettings?.guardianAiSettings?.enabled ?? true;
      if (!guardianEnabled) {
        return false;
      }
    }
  }

  if (widgetId === 'ai_command_center_widget' || widgetId === 'ai_command_center_modal') {
    const evalRes = evaluateAiCommandCenterGamePhaseVisibility(phase, gameState, gameSettings, surfaceManagerState);
    if (!evalRes.shouldShow) {
      return false;
    }
  }

  if (widgetId === 'developer_diagnostics_widget') {
    if (autoHide.autoHideDevWidgetsOutsideDevLayout && activeLayoutPreset !== 'Developer') {
      return false;
    }
  }

  return true;
}

export interface UnifiedInterfaceLauncherProps {
  settings: UnifiedInterfaceLauncherSettings;
  unreadCount?: number;
  onOpenAskGame?: () => void;
  onOpenGuardian?: () => void;
  onOpenAiCommand?: () => void;
  onOpenStrategyPlanner?: () => void;
  onOpenNotifications?: () => void;
  onOpenQuickActions?: () => void;
  onOpenTools?: () => void;
}

export interface FloatingWidgetDockProps {
  settings: FloatingWidgetDockSettings;
  onOpenAskGame?: () => void;
  onOpenGuardian?: () => void;
  onOpenAiCommand?: () => void;
  onOpenStrategyPlanner?: () => void;
  onOpenQuickActions?: () => void;
  onOpenDevDiagnostics?: () => void;
}

declare var uiState: any;

export interface FloatingUIConflictControlSettings {
  enabled: boolean;                 // Master toggle (default: true)
  allowRelocation: boolean;         // Relocate lower priority widgets (default: true)
  returnToPreferred: boolean;       // Return to preferred coords when clear (default: true)
  showConflictExplanations: boolean;// Display "ℹ️ Moved" info badges (default: false)
  customPriorityOrder?: Record<string, number>; // Custom tier overrides [1..11]
}

export interface PriorityTierDefinition {
  tier: number; // 1..11
  name: string;
  category: string;
  collisionRank: number;
  canonicalZIndex?: number;
  relocationRule: string;
  defaultSurfaces: string[];
}

export function sanitizeConflictControlSettings(input: unknown): FloatingUIConflictControlSettings {
  const defaults = createDefaultConflictControlSettings();
  if (!input || typeof input !== 'object') return defaults;
  const src = input as Record<string, unknown>;
  return {
    enabled: typeof src.enabled === 'boolean' ? src.enabled : defaults.enabled,
    allowRelocation: typeof src.allowRelocation === 'boolean' ? src.allowRelocation : defaults.allowRelocation,
    returnToPreferred: typeof src.returnToPreferred === 'boolean' ? src.returnToPreferred : defaults.returnToPreferred,
    showConflictExplanations: typeof src.showConflictExplanations === 'boolean' ? src.showConflictExplanations : defaults.showConflictExplanations,
    customPriorityOrder: sanitizePriorityMatrix(src.customPriorityOrder as Record<string, number>)
  };
}

export function clampToViewport(
  pos: { x: number; y: number },
  dim: { width: number; height: number } = { width: 280, height: 180 },
  viewport?: { width: number; height: number },
  margin: number = 16
): { x: number; y: number } {
  const vpWidth = viewport?.width || (typeof window !== 'undefined' ? window.innerWidth : 1920);
  const vpHeight = viewport?.height || (typeof window !== 'undefined' ? window.innerHeight : 1080);

  const minX = margin;
  const minY = margin;
  const maxX = Math.max(minX, vpWidth - dim.width - margin);
  const maxY = Math.max(minY, vpHeight - dim.height - margin);

  const clampedX = Math.min(Math.max(pos.x, minX), maxX);
  const clampedY = Math.min(Math.max(pos.y, minY), maxY);

  return { x: clampedX, y: clampedY };
}

export function checkAABBOverlap(
  rectA: { x: number; y: number; width: number; height: number },
  rectB: { x: number; y: number; width: number; height: number },
  margin: number = 16
): boolean {
  return (
    rectA.x < rectB.x + rectB.width + margin &&
    rectA.x + rectA.width + margin > rectB.x &&
    rectA.y < rectB.y + rectB.height + margin &&
    rectA.y + rectA.height + margin > rectB.y
  );
}

export interface SpatialSurfaceBounds {
  id: string;
  tier: number; // 1..11
  x: number;
  y: number;
  width: number;
  height: number;
  preferredPos: { x: number; y: number };
  isRelocated?: boolean;
  relocatedPos?: { x: number; y: number };
  displacedBy?: string;
  displacementReason?: string;
  isMinimized?: boolean;
  isHidden?: boolean;
}

// MILESTONE 4 (R5): FLOATING UI CONFLICT CONTROL & 11-TIER PRIORITY MATRIX
export interface GlobalUISurfaceManagerState {
  activeBlockingModal: string | null;
  activeSidePanel: string | null;
  activeDrawer: string | null;
  modalStack: string[];
  backdropOwner: string | null;
  hasBackdrop: boolean;
  isBackgroundBlocked: boolean;
  keyboardFocusOwner: string | null;
  floatingWidgetsVisible: boolean;
  reservedScreenZones: Record<string, string>;
  focusRestorationMap: Record<string, HTMLElement | null>;
  previousFocusedElement: HTMLElement | null;
  surfaceHistory: SurfaceHistoryEntry[];
  relocatedFloatingWidgets: Record<string, string>;
  suppressedFloatingWidgets: string[];
  conflictControlSettings: FloatingUIConflictControlSettings;
  surfaceBounds: Record<string, SpatialSurfaceBounds>;
  displacedWidgets: Record<string, {
    surfaceId: string;
    originalPos: { x: number; y: number };
    relocatedPos: { x: number; y: number };
    displacedBy: string;
    displacedByTier: number;
    reason: string;
    canReturn: boolean;
  }>;
  collisionAlerts: Record<string, boolean>;
}


export function sanitizeSmartSettingsProfile(input: unknown): SmartSettingsProfile {
  const defaults = createDefaultSmartSettingsProfile();
  if (!input || typeof input !== 'object') return defaults;
  const p = input as Partial<SmartSettingsProfile>;
  return {
    enabled: typeof p.enabled === 'boolean' ? p.enabled : defaults.enabled,
    interfaceLevel: ['simple', 'guided', 'advanced', 'expert'].includes(p.interfaceLevel as string) ? p.interfaceLevel! : defaults.interfaceLevel,
    experienceStyle: ['relaxed', 'balanced', 'competitive', 'strategic', 'hardcore', 'chaotic', 'custom'].includes(p.experienceStyle as string) ? p.experienceStyle! : defaults.experienceStyle,
    gamePace: ['fast', 'normal', 'long_strategic'].includes(p.gamePace as string) ? p.gamePace! : defaults.gamePace,
    aiIntelligence: ['casual', 'capable', 'advanced', 'expert', 'maximum'].includes(p.aiIntelligence as string) ? p.aiIntelligence! : defaults.aiIntelligence,
    aiFairness: ['strictly_equal', 'smarter_decisions_only', 'limited_adaptation', 'fully_adaptive'].includes(p.aiFairness as string) ? p.aiFairness! : defaults.aiFairness,
    complexity: ['simple', 'guided', 'detailed', 'full_simulation'].includes(p.complexity as string) ? p.complexity! : defaults.complexity,
    automation: ['manual', 'recommendations', 'assisted', 'mostly_automatic'].includes(p.automation as string) ? p.automation! : defaults.automation,
    randomness: ['predictable', 'balanced', 'unpredictable', 'chaotic'].includes(p.randomness as string) ? p.randomness! : defaults.randomness,
    teamCoordination: ['independent', 'cooperative', 'highly_coordinated', 'central_command', 'synergistic', 'competitive_allies', 'shared_resources'].includes(p.teamCoordination as string) ? p.teamCoordination! : defaults.teamCoordination,
    guidance: ['minimal', 'important_only', 'guided', 'teaching'].includes(p.guidance as string) ? p.guidance! : defaults.guidance,
    assistanceLevel: ['off', 'guide', 'assist', 'copilot', 'autonomous'].includes(p.assistanceLevel as string) ? (p.assistanceLevel as AssistanceLevel) : defaults.assistanceLevel,
    coPilotMode: ['off', 'advisor', 'active_assistant', 'takeover_requested', 'autonomous_takeover'].includes(p.coPilotMode as string) ? (p.coPilotMode as CoPilotUiConceptualMode) : (defaults.coPilotMode || 'advisor'),
    lockedCategories: Array.isArray(p.lockedCategories) ? [...p.lockedCategories] : [...defaults.lockedCategories],
    lockedSettingKeys: Array.isArray(p.lockedSettingKeys) ? [...p.lockedSettingKeys] : [...defaults.lockedSettingKeys],
    activePresetId: typeof p.activePresetId === 'string' ? p.activePresetId : undefined,
    derivedFromNaturalLanguage: typeof p.derivedFromNaturalLanguage === 'boolean' ? p.derivedFromNaturalLanguage : undefined,
    originalIntentText: typeof p.originalIntentText === 'string' ? p.originalIntentText : undefined,
    lastAppliedPlanId: typeof p.lastAppliedPlanId === 'string' ? p.lastAppliedPlanId : undefined,
    lastAppliedTurn: typeof p.lastAppliedTurn === 'number' ? p.lastAppliedTurn : undefined,
    lastAppliedDay: typeof p.lastAppliedDay === 'number' ? p.lastAppliedDay : undefined,
    customOverridesDetected: typeof p.customOverridesDetected === 'boolean' ? p.customOverridesDetected : defaults.customOverridesDetected
  };
}

export const SMART_CONTROLLABLE_SETTINGS_REGISTRY: SmartControllableSettingDefinition[] = [
  {
    key: 'askGameAiUiEnabled',
    category: 'interface',
    label: 'Ask the Game AI UI',
    description: 'Master toggle for Ask the Game AI interactive assistant drawer and buttons.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'aiTuningLabUiEnabled',
    category: 'interface',
    label: 'AI Tuning Lab UI',
    description: 'Master toggle for the AI Tuning Lab screen. Off by default.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  // Guardian AI Safety Settings (Req #35)
  {
    key: 'guardianAiEnabled',
    category: 'ai',
    label: 'Guardian AI Safety Assistant',
    description: 'Master toggle for Guardian AI mistake prevention and safety warnings.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'rivalryCampaignEnabled',
    category: 'human_controls',
    label: 'The Long Rivalry (Campaign)',
    description: 'An eight-chapter campaign against one rival who remembers every chapter. Adds New Campaign and Continue Campaign to the main menu.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: false,
    affectsFairness: false,
  },
  // V9.9 (SECTION 20AQ): three new features (off by default), the rival turn pace and two "classic presentation" switches.
  // Labels and descriptions are the ones the hub shows (V99_FEATURE_TOGGLE_ROWS / V99_CLASSIC_TOGGLE_ROWS; pinned by v99fx_12).
  {
    key: 'matchRecoveryEnabled',
    category: 'human_controls',
    label: 'Autosave & Resume',
    description: 'Keeps a recovery copy of the match in this browser at each turn and offers Resume match on the main menu.',
    valueType: 'boolean',
    defaultValue: true, // V11.3
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'matchJournalEnabled',
    category: 'human_controls',
    label: 'Match Journal & Daily Seed',
    description: 'Remembers finished matches on this device (results, personal bests, scenario ticks), adds Rematch to the end screen, lets you replay a seed and offers a daily seed.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'turnDigestEnabled',
    category: 'interface',
    label: 'Turn Digest',
    description: 'One "Since your last turn" card summarising what the rival did and what changed, instead of a pile of toasts.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'rivalTurnPace',
    category: 'interface',
    label: 'Rival turn pace',
    description: "How quickly the rival's turn is shown. Normal is the original timing; Fast shortens the pauses; Instant skips them. Never changes what the rival does.",
    valueType: 'string',
    allowedValues: ['normal', 'fast', 'instant'],
    defaultValue: 'normal',
    validate: (v: unknown) => v === 'normal' || v === 'fast' || v === 'instant',
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'classicStickyToasts',
    category: 'interface',
    label: 'Classic sticky toasts',
    description: 'On = routine notifications stay on screen until dismissed, as before V9.9.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'classicPlayScreenLayout',
    category: 'interface',
    label: 'Classic play-screen layout',
    description: 'On = the floating turn pill and floating quick-actions bar as before V9.9.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'warnBeforeUnloadEnabled',
    category: 'human_controls',
    label: 'Warn before closing the tab mid-match',
    description: 'The browser asks before a reload or a closed tab throws away what you played since the last save. It stays quiet while Autosave & Resume holds a current copy.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  // V10.0 (SECTIONS 20AY/20AZ): Rival Races (new, off by default) and the classic-rival switch. Labels and descriptions are
  // the ones the hub shows (V100_FEATURE_TOGGLE_ROWS / V100_CLASSIC_TOGGLE_ROWS; pinned by v100fx).
  {
    key: 'rivalRacesEnabled',
    category: 'fairness',
    label: 'Rival Races',
    description: 'Every few days a public race opens — first to win a challenge in a named state, take control of a region, set foot somewhere new, win a run of challenges or earn a sum. The winner takes the prize, and the rival races too. AI Opponent mode.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: true,
  },
  {
    key: 'classicRivalV99',
    category: 'rival_ai',
    label: 'Classic rival (V9.9)',
    description: 'On = the rival plays as it did in V9.9: it often picks one of its lesser moves at random, a mistake costs it a whole action, and it gets no win-streak bonus. Matches started before V10.0 always keep that rival.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: true,
  },
  // V10.1 (SECTION 20BA): Rival Recap and the fixed-rules Daily Challenge (new, off by default) and the classic-rules switch. Labels and
  // descriptions are the ones the hub shows (V101_FEATURE_TOGGLE_ROWS / V101_CLASSIC_TOGGLE_ROWS; pinned by v101fx).
  {
    key: 'rivalRecapEnabled',
    category: 'rival_ai',
    label: 'Rival Recap',
    description: "After the rival's turn a card lists what it did and why, in plain words, with the cash each move made or lost. Nothing about how the rival plays changes.",
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'dailyFixedRulesEnabled',
    category: 'fairness',
    label: 'Daily Challenge (fixed rules)',
    description: "Today's Daily Seed match always runs on the same character, length, win goal and rival, so \"best today\" compares like with like. Needs the Match Journal.",
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: false,
    affectsFairness: true,
  },
  {
    key: 'classicRulesV100',
    category: 'fairness',
    label: 'Classic rules (V10.0)',
    description: "On = a new match plays by the V10.0 rules: the Resource Market, challenge payouts, the rival's costs and mid-match rule changes work as they did in V10.0. Matches started before V10.1 always keep their rules, and a match in progress keeps the rules it started with whatever you set here.",
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: false,
    affectsFairness: true,
  },
  // V11.0 (SECTION 20BL): Find Anything (new, off by default, profile). The label is the one its settings row shows (V110_FIND_LABEL; pinned by v110fa).
  {
    key: 'findAnythingEnabled',
    category: 'interface',
    label: 'Find Anything',
    description: 'One search box for every action, screen, setting, keyboard shortcut and LAB card (the 🔎 Find button and Ctrl/⌘+K). Nothing about how a match plays changes.',
    valueType: 'boolean',
    defaultValue: true, // V11.0 (SECTION 20BU): on by default (UX-6)
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  // V11.0 (SECTION 20BN): the layered Settings (new, off by default, profile). The label is the one its settings row shows (V113_LABEL; pinned by v113sl).
  {
    key: 'settingsLayersEnabled',
    category: 'interface',
    label: 'Essentials and goal groups',
    description: 'Settings opens on Essentials, the 12 choices most players want, with everything else filed under five goals instead of 11 tabs. Every setting keeps its key, default and value. Nothing about how a match plays changes.',
    valueType: 'boolean',
    defaultValue: true, // V11.0 (SECTION 20BU): on by default (UX-6)
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  // V11.0 (SECTION 20BP): What's in the game (new, off by default, profile). The label is the one its settings row shows (V114_LABEL; pinned by v114wg).
  {
    key: 'whatsInTheGameEnabled',
    category: 'interface',
    label: "What's in the game",
    description: 'One page with a card for every optional feature: what it does, whether it is on, its switch and what it needs. A switch on a card is the same switch as in Settings. Nothing about how a match plays changes.',
    valueType: 'boolean',
    defaultValue: true, // V11.0 (SECTION 20BU): on by default (UX-6)
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  // V11.0 (SECTION 20BR): the side panel (new, off by default, profile). The label is the one its settings row shows (V115_LABEL; pinned by v115dp).
  {
    key: 'dockedPanelEnabled',
    category: 'interface',
    label: 'Side panel',
    description: 'Market, Challenges, Travel, Workshop and Investments open as tabs in one panel beside the map instead of windows over it, on screens at least 1024 px wide. Nothing about how a match plays changes.',
    valueType: 'boolean',
    defaultValue: true, // V11.0 (SECTION 20BU): on by default (UX-6)
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  // V11.0 (SECTION 20BU): the classic layout (new, off by default, profile). The label is the one its row shows (V116_CLASSIC_LABEL; pinned by v116so).
  {
    key: 'classicLayoutV101',
    category: 'interface',
    label: 'Classic layout (V10.1)',
    description: "On = the game looks and works as V10.1 did: no Find Anything, Settings opens on the Simple view and its 11 tabs, no What's in the game page and no side panel. Those four switches keep your choices and bring them back when you turn this off. Nothing about how a match plays changes.",
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  // V11.3: the Atlas (profile). V12.0: on by default.
  {
    key: 'atlasPlayScreen',
    category: 'interface',
    label: 'Atlas play screen',
    description: 'Play on one large map with a single panel beside it. Off brings back the start and play pages of earlier versions, until V12.1. Nothing about how a match plays changes.',
    valueType: 'boolean',
    defaultValue: true,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  // V12.0: the safety check of the map (profile).
  {
    key: 'moveCheck',
    category: 'interface',
    label: 'Questions before risky moves',
    description: 'On the map: asks once before a move that could cost you the match, with the numbers and a safer move. It never stops you. Careful also asks before smaller costs that are easy to miss.',
    valueType: 'string',
    allowedValues: ['off', 'quiet', 'careful'],
    defaultValue: 'quiet',
    validate: (v: unknown) => isGuardCare(v),
    isLiveSafe: true,
    affectsFairness: false,
  },
  // V11.5: the contested rules (a trial, off by default, chosen beside Classic when a match against the AI is set up).
  {
    key: 'contestedRules',
    category: 'fairness',
    label: V115_CONTESTED_LABEL,
    description: V115_CONTESTED_DESCRIPTION,
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: false,
    affectsFairness: true,
  },
  {
    key: 'canonicalActionRoutingV97',
    category: 'replay',
    label: 'Canonical Action Routing (V9.7)',
    description: 'Infrastructure, expedition and crisis actions reach their full handlers (project starts, expedition targets, crisis chains). Off keeps V9.6 routing, so V9.6 replays reproduce exactly.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: false,
    affectsFairness: false,
  },
  {
    key: 'guidedFirstRunEnabled',
    category: 'human_controls',
    label: 'Guided First Match',
    description: 'On first launch, start a guided match (one goal, three actions, new tools unlocked one at a time). Switched off after finishing or skipping; switching it off yourself is permanent for this browser.',
    valueType: 'boolean',
    defaultValue: true,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'matchShapeEnabled',
    category: 'fairness',
    label: 'Match Shape',
    description: 'Secret objectives (2 per actor, worth points at the end), a scaled underdog boost for the trailing side, and a Final Stretch with high-stakes challenges and a national event.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: false,
    affectsFairness: true,
  },
  {
    key: 'matchObjectiveWeight',
    category: 'fairness',
    label: 'Objective Weight',
    description: 'How many objective units each completed secret objective adds to the final win-metric score (0–3).',
    valueType: 'number',
    minValue: 0,
    maxValue: 3,
    defaultValue: 1,
    validate: (v: unknown) => typeof v === 'number' && v >= 0 && v <= 3,
    isLiveSafe: false,
    affectsFairness: true,
  },
  {
    key: 'comebackStrength',
    category: 'fairness',
    label: 'Comeback Strength',
    description: 'Multiplier on the underdog boost (cheaper travel, a free challenge reroll per turn, lighter loan interest). 0 turns it off.',
    valueType: 'number',
    minValue: 0,
    maxValue: 2,
    defaultValue: 1,
    validate: (v: unknown) => typeof v === 'number' && v >= 0 && v <= 2,
    isLiveSafe: false,
    affectsFairness: true,
  },
  {
    key: 'comebackFullGap',
    category: 'fairness',
    label: 'Comeback Full-Strength Gap',
    description: 'Relative gap on the win metric at which the underdog boost reaches full strength; smaller gaps get a proportional boost.',
    valueType: 'number',
    minValue: 0.1,
    maxValue: 0.95,
    defaultValue: 0.5,
    validate: (v: unknown) => typeof v === 'number' && v >= 0.1 && v <= 0.95,
    isLiveSafe: false,
    affectsFairness: true,
  },
  {
    key: 'finalStretchPct',
    category: 'fairness',
    label: 'Final Stretch Length',
    description: 'The Final Stretch covers this percentage of the match at the end (5–50%).',
    valueType: 'number',
    minValue: 5,
    maxValue: 50,
    defaultValue: 20,
    validate: (v: unknown) => typeof v === 'number' && v >= 5 && v <= 50,
    isLiveSafe: false,
    affectsFairness: true,
  },
  {
    key: 'opponentPersonalityEnabled',
    category: 'rival_ai',
    label: 'Opponent Personality',
    description: 'The rival speaks from its memory (grievances, trust, rivalry, gratitude, plans) and shows its mind in an Opponent panel; taunts, offers and threats use the same voice.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'visualMode',
    category: 'interface',
    label: 'Visual Mode',
    description: 'Enhanced shows the SVG map of Australia, animated tokens and game-feel effects; Classic restores the V9.5 look.',
    valueType: 'string',
    allowedValues: ['enhanced', 'classic'],
    defaultValue: 'enhanced',
    validate: (v: unknown) => v === 'enhanced' || v === 'classic',
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'soundEnabled',
    category: 'interface',
    label: 'Sound Effects',
    description: 'Synthesised sound effects for challenges, cash, travel, turns and events.',
    valueType: 'boolean',
    defaultValue: true,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'soundVolume',
    category: 'interface',
    label: 'Sound Volume',
    description: 'Master volume for sound effects (0–1).',
    valueType: 'number',
    minValue: 0,
    maxValue: 1,
    defaultValue: 0.4,
    validate: (v: unknown) => typeof v === 'number' && v >= 0 && v <= 1,
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'reducedMotion',
    category: 'interface',
    label: 'Reduced Motion',
    description: 'System follows your OS setting; On removes animations; Off keeps them.',
    valueType: 'string',
    allowedValues: ['system', 'on', 'off'],
    defaultValue: 'system',
    validate: (v: unknown) => v === 'system' || v === 'on' || v === 'off',
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'expandedChallengeContentEnabled',
    category: 'difficulty',
    label: 'Expanded Challenge Content',
    description: '132 more hand-written challenges across the eight regions, shown on a rotating 4-slot board you can scout.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'proceduralChallengesEnabled',
    category: 'difficulty',
    label: 'Procedural Challenges',
    description: 'Deterministic template-generated challenges fill a region\'s board once its hand-written ones are used up.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'challengeApproachesEnabled',
    category: 'difficulty',
    label: 'Challenge Approaches',
    description: 'Every challenge offers 2–3 approaches with their own stat, odds, reward, failure cost and side effects; adds regional reputation and challenge chains.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: unknown) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'experienceMode',
    category: 'interface',
    label: 'Experience Mode',
    description: 'Explorer hides the national-economy systems and skips their processing; Nation foregrounds them; Full is the classic V9.5 arrangement.',
    valueType: 'string',
    allowedValues: ['explorer', 'nation', 'full'],
    defaultValue: 'explorer',
    validate: (v: unknown) => v === 'explorer' || v === 'nation' || v === 'full',
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'guardianAiProtectionLevel',
    category: 'ai',
    label: 'Guardian Protection Level',
    description: 'Sensitivity level for Guardian AI risk detection.',
    valueType: 'string',
    allowedValues: ['off', 'critical_only', 'major_mistakes', 'strategic_caution', 'maximum_protection'],
    defaultValue: 'major_mistakes',
    validate: (v: any) => ['off', 'critical_only', 'major_mistakes', 'strategic_caution', 'maximum_protection'].includes(v),
    isLiveSafe: true,
    affectsFairness: false,
  },
  {
    key: 'guardianAiResponseMode',
    category: 'ai',
    label: 'Guardian Response Mode',
    description: 'Mode of response when risks are detected by Guardian AI.',
    valueType: 'string',
    allowedValues: ['notify_only', 'warn_before_action', 'require_confirmation', 'adaptive'],
    defaultValue: 'adaptive',
    validate: (v: any) => ['notify_only', 'warn_before_action', 'require_confirmation', 'adaptive'].includes(v),
    isLiveSafe: true,
    affectsFairness: false,
  },
  // 1. AI Reasoning Depth & Lookahead
  {
    key: 'aiPlanningDepth',
    category: 'ai',
    label: 'AI Planning Depth',
    description: 'Depth of forward planning steps for AI decision making.',
    valueType: 'number',
    minValue: 1,
    maxValue: 5,
    defaultValue: 2,
    validate: (v: any) => typeof v === 'number' && v >= 1 && v <= 5,
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'aiThinkingDepth',
    category: 'ai',
    label: 'AI Thinking Depth Tier',
    description: 'Thinking depth speed/quality tier (fast, balanced, deep).',
    valueType: 'string',
    allowedValues: ['fast', 'balanced', 'deep'],
    defaultValue: 'balanced',
    validate: (v: any) => ['fast', 'balanced', 'deep'].includes(v),
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'teamAiTacticalLookaheadDepth',
    category: 'ai',
    label: 'Team AI Tactical Lookahead Depth',
    description: 'Lookahead horizon for team AI tactical planning.',
    valueType: 'number',
    minValue: 1,
    maxValue: 5,
    defaultValue: 2,
    validate: (v: any) => typeof v === 'number' && v >= 1 && v <= 5,
    isLiveSafe: true,
    affectsFairness: false
  },

  // 2. AI Candidate Count
  {
    key: 'teamAiCandidateEvaluationWidth',
    category: 'ai',
    label: 'Team AI Candidate Evaluation Width',
    description: 'Number of candidate actions evaluated per turn by team AI.',
    valueType: 'number',
    minValue: 1,
    maxValue: 15,
    defaultValue: 5,
    validate: (v: any) => typeof v === 'number' && v >= 1 && v <= 15,
    isLiveSafe: true,
    affectsFairness: false
  },

  // 3. Planning Horizon
  {
    key: 'teamAiPlanMaximumDurationDays',
    category: 'ai',
    label: 'Team AI Maximum Plan Duration (Days)',
    description: 'Maximum duration in days for committed team AI plans.',
    valueType: 'number',
    minValue: 1,
    maxValue: 10,
    defaultValue: 3,
    validate: (v: any) => typeof v === 'number' && v >= 1 && v <= 10,
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'projectedOutcomeHorizon',
    category: 'ai',
    label: 'Projected Outcome Horizon',
    description: 'Lookahead horizon (in turns) for match win projection calculation.',
    valueType: 'number',
    minValue: 1,
    maxValue: 10,
    defaultValue: 5,
    validate: (v: any) => typeof v === 'number' && v >= 1 && v <= 10,
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'teamAiStrategicCommandDirectiveDurationDays',
    category: 'ai',
    label: 'Strategic Command Directive Duration (Days)',
    description: 'Duration in days before short-term Overseer directives expire.',
    valueType: 'number',
    minValue: 1,
    maxValue: 10,
    defaultValue: 3,
    validate: (v: any) => typeof v === 'number' && v >= 1 && v <= 10,
    isLiveSafe: true,
    affectsFairness: false
  },

  // 4. Strategy Selection / Policy
  {
    key: 'aiAlgorithmForFriendlyTeam',
    category: 'ai',
    label: 'Friendly Team AI Algorithm',
    description: 'Primary decision engine algorithm used for friendly team AI actors.',
    valueType: 'string',
    allowedValues: ['classic_layered', 'mcts_light', 'utility_matrix', 'heuristic_v2'],
    defaultValue: 'classic_layered',
    validate: (v: any) => ['classic_layered', 'mcts_light', 'utility_matrix', 'heuristic_v2'].includes(v),
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'aiAlgorithmForEnemyTeam',
    category: 'ai',
    label: 'Enemy Team AI Algorithm',
    description: 'Primary decision engine algorithm used for enemy team AI actors.',
    valueType: 'string',
    allowedValues: ['classic_layered', 'mcts_light', 'utility_matrix', 'heuristic_v2'],
    defaultValue: 'classic_layered',
    validate: (v: any) => ['classic_layered', 'mcts_light', 'utility_matrix', 'heuristic_v2'].includes(v),
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'aiAlgorithmForOpponent',
    category: 'ai',
    label: 'Opponent AI Algorithm',
    description: 'Primary decision engine algorithm used for rival/opponent AI actors.',
    valueType: 'string',
    allowedValues: ['classic_layered', 'mcts_light', 'utility_matrix', 'heuristic_v2'],
    defaultValue: 'classic_layered',
    validate: (v: any) => ['classic_layered', 'mcts_light', 'utility_matrix', 'heuristic_v2'].includes(v),
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'aiStrategyLabPreset',
    category: 'ai',
    label: 'AI Strategy Lab Preset',
    description: 'Preset evaluation factor profile for AI decision tuning.',
    valueType: 'string',
    allowedValues: ['balanced', 'aggressive', 'defensive', 'economic', 'custom'],
    defaultValue: 'balanced',
    validate: (v: any) => ['balanced', 'aggressive', 'defensive', 'economic', 'custom'].includes(v),
    isLiveSafe: true,
    affectsFairness: false
  },

  // 5. Team Coordination
  {
    key: 'teamModeAiSystemsEnabled',
    category: 'teams',
    label: 'Team Mode AI Systems Master Switch',
    description: 'Enables specialized team-mode AI algorithms and coordination.',
    valueType: 'boolean',
    defaultValue: true,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'teamBrainTeammateSupportBias',
    category: 'teams',
    label: 'Team Brain Teammate Support Bias',
    description: 'Weight modifier for actions that assist/support team members.',
    valueType: 'number',
    minValue: 0.0,
    maxValue: 3.0,
    defaultValue: 1.0,
    validate: (v: any) => typeof v === 'number' && v >= 0 && v <= 3,
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'parallelAiPlanningCoordinationStrictness',
    category: 'teams',
    label: 'Parallel Planning Coordination Strictness',
    description: 'Strictness level for multi-actor parallel plan conflict resolution.',
    valueType: 'string',
    allowedValues: ['low', 'balanced', 'high', 'strict'],
    defaultValue: 'balanced',
    validate: (v: any) => ['low', 'balanced', 'high', 'strict'].includes(v),
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'teamAiReservationStrictness',
    category: 'teams',
    label: 'Team AI Resource Reservation Strictness',
    description: 'Strictness of resource reservations among teammates.',
    valueType: 'string',
    allowedValues: ['low', 'balanced', 'high', 'strict'],
    defaultValue: 'balanced',
    validate: (v: any) => ['low', 'balanced', 'high', 'strict'].includes(v),
    isLiveSafe: true,
    affectsFairness: false
  },

  // 6. Strategic Command AI
  {
    key: 'teamAiStrategicCommandEnabled',
    category: 'teams',
    label: 'Team AI Strategic Command System',
    description: 'Enables top-down team directive generation and strategic oversight.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'teamAiStrategicCommandAuthorityMode',
    category: 'teams',
    label: 'Strategic Command Authority Mode',
    description: 'Authority mode for Overseer directives (off, advisory, authoritative, strict).',
    valueType: 'string',
    allowedValues: ['off', 'advisory', 'authoritative', 'strict'],
    defaultValue: 'off',
    validate: (v: any) => ['off', 'advisory', 'authoritative', 'strict'].includes(v),
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'teamAiStrategicCommandDirectiveScoreBias',
    category: 'teams',
    label: 'Strategic Command Directive Score Bias',
    description: 'Additive score bonus applied to actions matching active directives.',
    valueType: 'number',
    minValue: 0,
    maxValue: 50,
    defaultValue: 15.0,
    validate: (v: any) => typeof v === 'number' && v >= 0 && v <= 50,
    isLiveSafe: true,
    affectsFairness: false
  },

  // 7. Team Economy Governor
  {
    key: 'teamEconomyGovernorEnabled',
    category: 'economy',
    label: 'Team Economy Governor Master Switch',
    description: 'Enables team cash floor protection and emergency spending approval.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'economyReserveStrength',
    category: 'economy',
    label: 'Economy Reserve Strength',
    description: 'Target cash reserve buffer strictness (low, balanced, high, maximum).',
    valueType: 'string',
    allowedValues: ['low', 'balanced', 'high', 'maximum'],
    defaultValue: 'balanced',
    validate: (v: any) => ['low', 'balanced', 'high', 'maximum'].includes(v),
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'economySpendingApprovalStrictness',
    category: 'economy',
    label: 'Economy Spending Approval Strictness',
    description: 'Strictness of economic governor checks on large purchases.',
    valueType: 'string',
    allowedValues: ['relaxed', 'balanced', 'strict'],
    defaultValue: 'balanced',
    validate: (v: any) => ['relaxed', 'balanced', 'strict'].includes(v),
    isLiveSafe: true,
    affectsFairness: false
  },

  // 8. Auto Mode Permissions & Adjustments
  {
    key: 'autoModeEnabled',
    category: 'automation',
    label: 'Auto Mode (Adaptive Match Manager) Master Switch',
    description: 'Enables live match adaptation and dynamic setting recommendations.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'permissionMode',
    category: 'automation',
    label: 'Auto Mode Permission Mode',
    description: 'Permission tier for Auto Mode adjustments (read_only, recommendation_only, assisted, autonomous).',
    valueType: 'string',
    allowedValues: ['read_only', 'recommendation_only', 'assisted', 'autonomous'],
    defaultValue: 'recommendation_only',
    validate: (v: any) => ['read_only', 'recommendation_only', 'assisted', 'autonomous'].includes(v),
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'allowStrategyChanges',
    category: 'automation',
    label: 'Auto Mode Allow Strategy Changes',
    description: 'Allows Auto Mode to adjust AI strategy and decision weights.',
    valueType: 'boolean',
    defaultValue: true,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'allowEconomyChanges',
    category: 'automation',
    label: 'Auto Mode Allow Economy Changes',
    description: 'Allows Auto Mode to adjust economic thresholds and loan parameters.',
    valueType: 'boolean',
    defaultValue: true,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'allowActionManagementChanges',
    category: 'automation',
    label: 'Auto Mode Allow Action Management Changes',
    description: 'Allows Auto Mode to adjust action limits and turn execution parameters.',
    valueType: 'boolean',
    defaultValue: true,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'allowNumericalModifiers',
    category: 'fairness',
    label: 'Auto Mode Allow Numerical Handicaps',
    description: 'Allows Auto Mode to grant raw cash or stat handicaps (affects fairness).',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: true
  },

  // 9. Numerical Modifiers & Fairness Handicap
  {
    key: 'aiFairnessLevel',
    category: 'fairness',
    label: 'AI Fairness Level Multiplier',
    description: 'Multiplier for AI decision efficiency vs raw numerical handicaps (1.0 = equal). V10.1 (SECTION 20BC): in a one-on-one match it only rescales how the rival rates its own moves; it does not change the rival\'s income, costs or odds.',
    valueType: 'number',
    minValue: 0.5,
    maxValue: 2.0,
    defaultValue: 1.0,
    validate: (v: any) => typeof v === 'number' && v >= 0.5 && v <= 2.0,
    isLiveSafe: true,
    affectsFairness: true
  },

  // 10. Randomness Mode & Determinism
  {
    key: 'randomnessMode',
    category: 'randomness',
    label: 'Randomness Mode',
    description: 'Controls match randomness style (predictable, balanced, unpredictable, chaotic).',
    valueType: 'string',
    allowedValues: ['predictable', 'balanced', 'unpredictable', 'chaotic'],
    defaultValue: 'balanced',
    validate: (v: any) => ['predictable', 'balanced', 'unpredictable', 'chaotic'].includes(v),
    isLiveSafe: false,
    affectsFairness: false
  },
  {
    key: 'worldRngMode',
    category: 'randomness',
    label: 'World RNG Mode',
    description: 'How a match gets its world seed: "random" starts every match on a new seed, "deterministic" replays the configured World Seed. Both are fully seeded.', // V9.9 (SECTION 20AU): wording
    valueType: 'string',
    allowedValues: ['random', 'deterministic'],
    defaultValue: 'random',
    validate: (v: any) => ['random', 'deterministic'].includes(v),
    isLiveSafe: false,
    affectsFairness: false
  },
  {
    key: 'aiDeterministic',
    category: 'randomness',
    label: 'AI Deterministic PRNG',
    description: 'Gates AI decision PRNG to a fixed seed for reproducible simulation.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: false,
    affectsFairness: false
  },
  {
    key: 'deterministicRngActive',
    category: 'randomness',
    label: 'Global Deterministic RNG Active',
    description: 'Global master switch for match-wide deterministic RNG seed pipeline.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: false,
    affectsFairness: false
  },

  // 11. Turn Limits & Pace
  {
    key: 'totalDays',
    category: 'turn_structure',
    label: 'Total Match Days',
    description: 'Maximum number of calendar days in a standard match.',
    valueType: 'number',
    minValue: 5,
    maxValue: 100,
    defaultValue: 30,
    validate: (v: any) => typeof v === 'number' && v >= 5 && v <= 100,
    isLiveSafe: false,
    affectsFairness: false
  },
  {
    key: 'playerActionsPerDay',
    category: 'turn_structure',
    label: 'Player Actions Per Day',
    description: 'Number of action points allocated to human players each day.',
    valueType: 'number',
    minValue: 1,
    maxValue: 10,
    defaultValue: 3,
    validate: (v: any) => typeof v === 'number' && v >= 1 && v <= 10,
    isLiveSafe: false,
    affectsFairness: false
  },
  {
    key: 'aiActionsPerDay',
    category: 'turn_structure',
    label: 'AI Actions Per Day',
    description: 'Number of action points allocated to AI players each day.',
    valueType: 'number',
    minValue: 1,
    maxValue: 10,
    defaultValue: 3,
    validate: (v: any) => typeof v === 'number' && v >= 1 && v <= 10,
    isLiveSafe: false,
    affectsFairness: false
  },
  {
    key: 'maxActionsPerTurn',
    category: 'turn_structure',
    label: 'Max Actions Per Turn',
    description: 'Maximum action points allowed per turn sub-step.',
    valueType: 'number',
    minValue: 1,
    maxValue: 10,
    defaultValue: 3,
    validate: (v: any) => typeof v === 'number' && v >= 1 && v <= 10,
    isLiveSafe: false,
    affectsFairness: false
  },
  {
    key: 'actionLimitsEnabled',
    category: 'turn_structure',
    label: 'Action Limits Enabled',
    description: 'Enables daily/turn action point caps and enforcement.',
    valueType: 'boolean',
    defaultValue: true,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: false,
    affectsFairness: false
  },

  // 12. Automation Permissions
  {
    key: 'humanAutomationEnabled',
    category: 'human_controls',
    label: 'Human Player Automation & Action Rules',
    description: 'Enables custom human macros, automated triggers, and script rules.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false
  },

  // 13. Governance Behavior
  {
    key: 'teamGovernanceMode',
    category: 'governance',
    label: 'Team Governance Mode',
    description: 'Team decision-making model (democratic, autocratic, consensus, meritocratic).',
    valueType: 'string',
    allowedValues: ['democratic', 'autocratic', 'consensus', 'meritocratic'],
    defaultValue: 'democratic',
    validate: (v: any) => ['democratic', 'autocratic', 'consensus', 'meritocratic'].includes(v),
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'governanceControlSurfaceEnabled',
    category: 'governance',
    label: 'Governance Live Control Surface',
    description: 'Enables live voting, law proposal surfaces, and veto controls.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'governanceLeaderVoteWeight',
    category: 'governance',
    label: 'Governance Leader Vote Weight',
    description: 'Vote weight multiplier for team leaders in democratic/consensus votes.',
    valueType: 'number',
    minValue: 1.0,
    maxValue: 5.0,
    defaultValue: 2.0,
    validate: (v: any) => typeof v === 'number' && v >= 1 && v <= 5,
    isLiveSafe: true,
    affectsFairness: false
  },

  // 14. Replay Compatibility
  {
    key: 'aiReplayRecordingEnabled',
    category: 'replay',
    label: 'AI Match Replay Recording',
    description: 'Records versioned, checksummed replay streams for post-match inspection.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'preserveReplayDeterminism',
    category: 'replay',
    label: 'Preserve Replay Determinism',
    description: 'Ensures live adjustments do not invalidate replay seed checksums.',
    valueType: 'boolean',
    defaultValue: true,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: false,
    affectsFairness: false
  },
  {
    key: 'replayComparisonEnabled',
    category: 'replay',
    label: 'Replay Comparison & Diffing',
    description: 'Enables side-by-side replay stream comparison and divergence tracking.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false
  },

  // 15. Economy Difficulty & Loans
  {
    key: 'aiAffectsEconomy',
    category: 'economy',
    label: 'AI Market & Economy Impact',
    description: 'Allows AI transactions to affect global supply/demand market prices. V10.1 (SECTION 20BC): in team modes it also gives Hard AI actors $250 and Expert AI actors $500 extra starting cash, small yield and cost bonuses by difficulty, and any extra actions you configured; the one-on-one rival only moves prices.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'aiEconomyInteractionWeight',
    category: 'economy',
    label: 'AI Economy Interaction Weight',
    description: 'Weight modifier for AI market and investment decisions.',
    valueType: 'number',
    minValue: 0.1,
    maxValue: 3.0,
    defaultValue: 1.0,
    validate: (v: any) => typeof v === 'number' && v >= 0.1 && v <= 3.0,
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'economyCashFloor',
    category: 'economy',
    label: 'Economy Cash Floor',
    description: 'Minimum emergency cash threshold before AI enters debt recovery.',
    valueType: 'number',
    minValue: 0,
    maxValue: 10000,
    defaultValue: 200,
    validate: (v: any) => typeof v === 'number' && v >= 0 && v <= 10000,
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'advancedLoansEnabled',
    category: 'economy',
    label: 'Advanced Loans System',
    description: 'Enables credit scores, interest accrual, refinancing, and loan tiers.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: false,
    affectsFairness: false
  },

  // 16. Expedition Complexity
  {
    key: 'expeditionsRelicsEnabled',
    category: 'expeditions',
    label: 'Expeditions & Ancient Relics',
    description: 'Enables regional expedition mapping, relic items, and relic equipment.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'expeditionModeEnabled',
    category: 'expeditions',
    label: 'External Expedition Travel Mode',
    description: 'Enables offshore territory expeditions and transit journeys.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false
  },

  // 17. Contract Complexity
  {
    key: 'regionalContractsEnabled',
    category: 'contracts',
    label: 'Regional Contracts System',
    description: 'Enables regional contracts board, delivery quotas, and bounty payouts.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'aiRegionalContractPriority',
    category: 'contracts',
    label: 'AI Regional Contract Priority Weight',
    description: 'Priority multiplier for AI actors bidding on or fulfilling contracts.',
    valueType: 'number',
    minValue: 0.0,
    maxValue: 3.0,
    defaultValue: 1.0,
    validate: (v: any) => typeof v === 'number' && v >= 0 && v <= 3,
    isLiveSafe: true,
    affectsFairness: false
  },

  // 18. Infrastructure Complexity
  {
    key: 'stateInfrastructureEnabled',
    category: 'infrastructure',
    label: 'State Infrastructure System',
    description: 'Enables state infrastructure investment projects and regional bonuses.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'aiInfrastructurePriority',
    category: 'infrastructure',
    label: 'AI Infrastructure Investment Priority',
    description: 'Priority multiplier for AI actors funding infrastructure projects.',
    valueType: 'number',
    minValue: 0.0,
    maxValue: 3.0,
    defaultValue: 1.0,
    validate: (v: any) => typeof v === 'number' && v >= 0 && v <= 3,
    isLiveSafe: true,
    affectsFairness: false
  },

  // 19. Information Visibility & Fog of War
  {
    key: 'fogOfWarEnabled',
    category: 'difficulty',
    label: 'Fog of War',
    description: 'The INTELLIGENCE tab predicts the rival only from what you could have seen; the PLAY screen hides nothing. V10.1 (SECTION 20BC): the one-on-one rival still reads your cash and net worth when it chooses its moves.',
    valueType: 'boolean',
    defaultValue: false,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: false,
    affectsFairness: false
  },
  {
    key: 'decisionTransparencyEnabled',
    category: 'interface',
    label: 'AI Decision Transparency Overlay',
    description: 'Displays real-time AI reasoning cards and score factor breakdowns.',
    valueType: 'boolean',
    defaultValue: true,
    validate: (v: any) => typeof v === 'boolean',
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'decisionTransparencyVisibilityScope',
    category: 'interface',
    label: 'Decision Transparency Scope',
    description: 'Scope of AI decision traces shown to player (all, player_only, team_only).',
    valueType: 'string',
    allowedValues: ['all', 'player_only', 'team_only'],
    defaultValue: 'all',
    validate: (v: any) => ['all', 'player_only', 'team_only'].includes(v),
    isLiveSafe: true,
    affectsFairness: false
  },

  // 20. Explanation & Diagnostic Detail Level
  {
    key: 'decisionTransparencyDetailLevel',
    category: 'interface',
    label: 'Decision Transparency Detail Level',
    description: 'Detail level tier for decision transparency cards (1=simple, 2=detailed, 3=full).',
    valueType: 'number',
    minValue: 1,
    maxValue: 3,
    defaultValue: 2,
    validate: (v: any) => typeof v === 'number' && v >= 1 && v <= 3,
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'decisionTransparencyExplanationDepth',
    category: 'interface',
    label: 'Decision Explanation Depth',
    description: 'Depth tier of natural language rationale explanations.',
    valueType: 'number',
    minValue: 1,
    maxValue: 3,
    defaultValue: 2,
    validate: (v: any) => typeof v === 'number' && v >= 1 && v <= 3,
    isLiveSafe: true,
    affectsFairness: false
  },
  {
    key: 'gameActivityLedgerDetailLevel',
    category: 'interface',
    label: 'Activity Ledger Detail Level',
    description: 'Detail tier for match Activity Ledger event payloads (standard, detailed, developer).',
    valueType: 'string',
    allowedValues: ['standard', 'detailed', 'developer'],
    defaultValue: 'standard',
    validate: (v: any) => ['standard', 'detailed', 'developer'].includes(v),
    isLiveSafe: true,
    affectsFairness: false
  }
];

// =========================================
// GAME EXPERIENCE DIRECTOR (MILESTONE 2 RULES & TRANSLATION ENGINE)
// =========================================

let smartSettingsPlanIdCounter = 0;

export const SMART_SETTINGS_RULES: SmartSettingsRule[] = [
  // 1. AI Intelligence Dimension
  {
    dimension: 'aiIntelligence',
    preferenceValue: 'casual',
    targetSettings: {
      aiPlanningDepth: 1,
      aiThinkingDepth: 'fast',
      teamAiTacticalLookaheadDepth: 1,
      teamAiCandidateEvaluationWidth: 2,
      teamAiPlanMaximumDurationDays: 1,
      projectedOutcomeHorizon: 2
    },
    description: 'Casual AI: shallow lookahead, minimal candidate evaluation width, fast thinking.'
  },
  {
    dimension: 'aiIntelligence',
    preferenceValue: 'capable',
    targetSettings: {
      aiPlanningDepth: 2,
      aiThinkingDepth: 'balanced',
      teamAiTacticalLookaheadDepth: 2,
      teamAiCandidateEvaluationWidth: 5,
      teamAiPlanMaximumDurationDays: 3,
      projectedOutcomeHorizon: 5
    },
    description: 'Capable AI: balanced planning depth and standard evaluation width.'
  },
  {
    dimension: 'aiIntelligence',
    preferenceValue: 'advanced',
    targetSettings: {
      aiPlanningDepth: 3,
      aiThinkingDepth: 'balanced',
      teamAiTacticalLookaheadDepth: 3,
      teamAiCandidateEvaluationWidth: 8,
      teamAiPlanMaximumDurationDays: 5,
      projectedOutcomeHorizon: 7
    },
    description: 'Advanced AI: deeper forward search and broader candidate evaluation.'
  },
  {
    dimension: 'aiIntelligence',
    preferenceValue: 'expert',
    targetSettings: {
      aiPlanningDepth: 4,
      aiThinkingDepth: 'deep',
      teamAiTacticalLookaheadDepth: 4,
      teamAiCandidateEvaluationWidth: 12,
      teamAiPlanMaximumDurationDays: 7,
      projectedOutcomeHorizon: 9
    },
    description: 'Expert AI: deep planning depth and wide multi-turn decision horizon.'
  },
  {
    dimension: 'aiIntelligence',
    preferenceValue: 'maximum',
    targetSettings: {
      aiPlanningDepth: 5,
      aiThinkingDepth: 'deep',
      teamAiTacticalLookaheadDepth: 5,
      teamAiCandidateEvaluationWidth: 15,
      teamAiPlanMaximumDurationDays: 10,
      projectedOutcomeHorizon: 10
    },
    description: 'Maximum AI: peak algorithmic lookahead width and search depth.'
  },

  // 2. AI Fairness Dimension (Req 11 Fairness Guardrails)
  {
    dimension: 'aiFairness',
    preferenceValue: 'strictly_equal',
    targetSettings: {
      allowNumericalModifiers: false,
      aiFairnessLevel: 1.0
    },
    description: 'Strictly Equal: 100% equal numerical rules; zero numerical handicaps or resource cheats.'
  },
  {
    dimension: 'aiFairness',
    preferenceValue: 'smarter_decisions_only',
    targetSettings: {
      allowNumericalModifiers: false,
      aiFairnessLevel: 1.0
    },
    description: 'Smarter Decisions Only: AI difficulty increases exclusively through deeper lookahead/planning width, zero numerical cheats.'
  },
  {
    dimension: 'aiFairness',
    preferenceValue: 'limited_adaptation',
    targetSettings: {
      allowNumericalModifiers: false,
      aiFairnessLevel: 1.1
    },
    description: 'Limited Adaptation: Slight algorithmic weighting adaptation; numerical modifiers remain disabled.'
  },
  {
    dimension: 'aiFairness',
    preferenceValue: 'fully_adaptive',
    targetSettings: {
      allowNumericalModifiers: true,
      aiFairnessLevel: 1.25
    },
    description: 'Fully Adaptive: Dynamic match handicapping with numerical adjustments enabled.'
  },

  // 3. Game Pace Preference
  {
    dimension: 'gamePace',
    preferenceValue: 'fast',
    targetSettings: {
      totalDays: 15,
      playerActionsPerDay: 5,
      aiActionsPerDay: 5
    },
    description: 'Fast Pace: 15 match days with high daily action count.'
  },
  {
    dimension: 'gamePace',
    preferenceValue: 'normal',
    targetSettings: {
      totalDays: 30,
      playerActionsPerDay: 3,
      aiActionsPerDay: 3
    },
    description: 'Normal Pace: Standard 30 match days with 3 actions per day.'
  },
  {
    dimension: 'gamePace',
    preferenceValue: 'long_strategic',
    targetSettings: {
      totalDays: 60,
      playerActionsPerDay: 2,
      aiActionsPerDay: 2
    },
    description: 'Long Strategic Pace: 60 match days for deep campaign strategy.'
  },

  // 4. Complexity Preference
  {
    dimension: 'complexity',
    preferenceValue: 'simple',
    targetSettings: {
      teamModeAiSystemsEnabled: false,
      teamAiStrategicCommandEnabled: false,
      teamEconomyGovernorEnabled: false,
      governanceControlSurfaceEnabled: false
    },
    description: 'Simple Complexity: Streamlined mechanics without heavy governance or team AI overlays.'
  },
  {
    dimension: 'complexity',
    preferenceValue: 'guided',
    targetSettings: {
      teamModeAiSystemsEnabled: true,
      teamAiStrategicCommandEnabled: false,
      teamEconomyGovernorEnabled: false,
      governanceControlSurfaceEnabled: false
    },
    description: 'Guided Complexity: Core team mode AI enabled with helpful interface guidance.'
  },
  {
    dimension: 'complexity',
    preferenceValue: 'detailed',
    targetSettings: {
      teamModeAiSystemsEnabled: true,
      teamAiStrategicCommandEnabled: true,
      teamEconomyGovernorEnabled: true,
      governanceControlSurfaceEnabled: false
    },
    description: 'Detailed Complexity: Full team AI, Strategic Command, and Economy Governor systems active.'
  },
  {
    dimension: 'complexity',
    preferenceValue: 'full_simulation',
    targetSettings: {
      teamModeAiSystemsEnabled: true,
      teamAiStrategicCommandEnabled: true,
      teamEconomyGovernorEnabled: true,
      governanceControlSurfaceEnabled: true
    },
    description: 'Full Simulation: Every background engine, governance surface, and AI subsystem active.'
  },

  // 5. Automation Preference
  {
    dimension: 'automation',
    preferenceValue: 'manual',
    targetSettings: {
      autoModeEnabled: false,
      permissionMode: 'disabled',
      humanAutomationEnabled: false
    },
    description: 'Manual Control: All automation engines paused; total direct control.'
  },
  {
    dimension: 'automation',
    preferenceValue: 'recommendations',
    targetSettings: {
      autoModeEnabled: true,
      permissionMode: 'recommend_only',
      humanAutomationEnabled: false
    },
    description: 'Recommendations: Auto Mode active in recommendation-only mode.'
  },
  {
    dimension: 'automation',
    preferenceValue: 'assisted',
    targetSettings: {
      autoModeEnabled: true,
      permissionMode: 'assist_only',
      humanAutomationEnabled: true
    },
    description: 'Assisted Automation: Auto Mode assists with non-critical adjustments and macros.'
  },
  {
    dimension: 'automation',
    preferenceValue: 'mostly_automatic',
    targetSettings: {
      autoModeEnabled: true,
      permissionMode: 'full_auto',
      humanAutomationEnabled: true
    },
    description: 'Mostly Automatic: High-level autonomous management active.'
  },

  // Co-Pilot Conceptual Mode Translation Rules (Requirement R1)
  {
    dimension: 'coPilotMode',
    preferenceValue: 'off',
    targetSettings: { coPilotEnabled: false, coPilotAuthorityMode: 'off' },
    description: 'Co-Pilot Off: Manual play with no AI guidance.'
  },
  {
    dimension: 'coPilotMode',
    preferenceValue: 'advisor',
    targetSettings: { coPilotEnabled: true, coPilotAuthorityMode: 'recommendations' },
    description: 'Advisor Mode: AI decision recommendations without auto execution.'
  },
  {
    dimension: 'coPilotMode',
    preferenceValue: 'active_assistant',
    targetSettings: { coPilotEnabled: true, coPilotAuthorityMode: 'ask_before_acting' },
    description: 'Active Assistant: AI prepares actions requiring confirmation.'
  },
  {
    dimension: 'coPilotMode',
    preferenceValue: 'takeover_requested',
    targetSettings: { coPilotEnabled: true, coPilotAuthorityMode: 'automatic_rescue' },
    description: 'On Request Takeover: Automatic blunder rescue and 1-click takeover.'
  },
  {
    dimension: 'coPilotMode',
    preferenceValue: 'autonomous_takeover',
    targetSettings: { coPilotEnabled: true, coPilotAuthorityMode: 'full_co_pilot' },
    description: 'Autonomous Takeover: Full Co-Pilot execution.'
  },

  // 6. Randomness Preference
  {
    dimension: 'randomness',
    preferenceValue: 'predictable',
    targetSettings: {
      randomnessMode: 'predictable',
      worldRngMode: 'deterministic',
      aiDeterministic: true,
      deterministicRngActive: true
    },
    description: 'Predictable: Seeded deterministic RNG with minimal random variance.'
  },
  {
    dimension: 'randomness',
    preferenceValue: 'balanced',
    targetSettings: {
      randomnessMode: 'balanced',
      worldRngMode: 'random',
      aiDeterministic: false,
      deterministicRngActive: false
    },
    description: 'Balanced: Standard balanced match RNG.'
  },
  {
    dimension: 'randomness',
    preferenceValue: 'unpredictable',
    targetSettings: {
      randomnessMode: 'unpredictable',
      worldRngMode: 'random',
      aiDeterministic: false,
      deterministicRngActive: false
    },
    description: 'Unpredictable: High event variance and dynamic outcomes.'
  },
  {
    dimension: 'randomness',
    preferenceValue: 'chaotic',
    targetSettings: {
      randomnessMode: 'chaotic',
      worldRngMode: 'random',
      aiDeterministic: false,
      deterministicRngActive: false
    },
    description: 'Chaotic: Maximum RNG variance and high-volatility events.'
  },

  // 7. Team Coordination Preference
  {
    dimension: 'teamCoordination',
    preferenceValue: 'independent',
    targetSettings: {
      teamBrainTeammateSupportBias: 0.5,
      parallelAiPlanningCoordinationStrictness: 'low',
      teamAiReservationStrictness: 'low',
      teamAiStrategicCommandAuthorityMode: 'off'
    },
    description: 'Independent: AI actors operate mostly autonomously with low team coordination strictness.'
  },
  {
    dimension: 'teamCoordination',
    preferenceValue: 'cooperative',
    targetSettings: {
      teamBrainTeammateSupportBias: 1.0,
      parallelAiPlanningCoordinationStrictness: 'balanced',
      teamAiReservationStrictness: 'balanced',
      teamAiStrategicCommandAuthorityMode: 'off'
    },
    description: 'Cooperative: Balanced teammate support and resource sharing.'
  },
  {
    dimension: 'teamCoordination',
    preferenceValue: 'highly_coordinated',
    targetSettings: {
      teamBrainTeammateSupportBias: 1.8,
      parallelAiPlanningCoordinationStrictness: 'high',
      teamAiReservationStrictness: 'high',
      teamAiStrategicCommandAuthorityMode: 'advisory'
    },
    description: 'Highly Coordinated: Strong teammate support bias and advisory strategic directives.'
  },
  {
    dimension: 'teamCoordination',
    preferenceValue: 'central_command',
    targetSettings: {
      teamBrainTeammateSupportBias: 2.5,
      parallelAiPlanningCoordinationStrictness: 'strict',
      teamAiReservationStrictness: 'strict',
      teamAiStrategicCommandAuthorityMode: 'authoritative'
    },
    description: 'Central Command: Authoritative team command with strict resource reservation.'
  },

  // 8. Guidance Preference (Req #35 Guardian AI Mappings)
  {
    dimension: 'guidance',
    preferenceValue: 'minimal',
    targetSettings: {
      decisionTransparencyVisibilityScope: 'player_only',
      decisionTransparencyDetailLevel: 1,
      decisionTransparencyExplanationDepth: 1,
      gameActivityLedgerDetailLevel: 'standard',
      guardianAiProtectionLevel: 'critical_only',
      guardianAiResponseMode: 'warn_before_action',
      askGameAiUiEnabled: false
    },
    description: 'Minimal Guidance: Clean interface with basic status reporting.'
  },
  {
    dimension: 'guidance',
    preferenceValue: 'important_only',
    targetSettings: {
      decisionTransparencyVisibilityScope: 'player_only',
      decisionTransparencyDetailLevel: 2,
      decisionTransparencyExplanationDepth: 2,
      gameActivityLedgerDetailLevel: 'standard',
      guardianAiProtectionLevel: 'major_mistakes',
      guardianAiResponseMode: 'warn_before_action',
      askGameAiUiEnabled: true
    },
    description: 'Important Only: Essential warnings and key decision updates.'
  },
  {
    dimension: 'guidance',
    preferenceValue: 'guided',
    targetSettings: {
      decisionTransparencyVisibilityScope: 'all',
      decisionTransparencyDetailLevel: 2,
      decisionTransparencyExplanationDepth: 2,
      gameActivityLedgerDetailLevel: 'detailed',
      guardianAiProtectionLevel: 'major_mistakes',
      guardianAiResponseMode: 'adaptive',
      askGameAiUiEnabled: true
    },
    description: 'Guided: Standard explanatory tooltips and decision cards active.'
  },
  {
    dimension: 'guidance',
    preferenceValue: 'teaching',
    targetSettings: {
      decisionTransparencyVisibilityScope: 'all',
      decisionTransparencyDetailLevel: 3,
      decisionTransparencyExplanationDepth: 3,
      gameActivityLedgerDetailLevel: 'developer',
      guardianAiProtectionLevel: 'maximum_protection',
      guardianAiResponseMode: 'require_confirmation',
      askGameAiUiEnabled: true
    },
    description: 'Teaching Mode: Comprehensive explanatory tooltips and step-by-step logic cards.'
  }
];


export function evaluateAutoModeBoundaries(
  profile: SmartSettingsProfile,
  currentSettings?: GameSettingsState
): Partial<AutoModeGlobalSettings> {
  const explicitPermMode = (profile as any)?.autoModePermissionMode || (profile as any)?.permissionMode;
  const explicitEnabled = (profile as any)?.autoModeEnabled;

  const targetAutoModeEnabled = explicitEnabled !== undefined
    ? Boolean(explicitEnabled)
    : profile?.automation !== 'manual';

  const permModeRaw: AutoModePermission = (explicitPermMode && targetAutoModeEnabled)
    ? (explicitPermMode as AutoModePermission)
    : (!targetAutoModeEnabled || profile?.automation === 'manual')
    ? 'disabled'
    : profile?.automation === 'recommendations' ? 'recommend_only'
    : profile?.automation === 'assisted' ? 'assist_only'
    : profile?.automation === 'mostly_automatic' ? 'auto_apply_non_intrusive'
    : 'full_adaptive';
  const validBoundaryPerms: AutoModePermission[] = ['locked', 'observe', 'recommend', 'assist_only', 'challenge_only', 'full_adaptive', 'disabled', 'recommend_only', 'auto_apply_non_intrusive', 'full_auto'];
  const permMode: AutoModePermission = validBoundaryPerms.includes(permModeRaw) ? permModeRaw : (targetAutoModeEnabled ? 'recommend_only' : 'disabled');

  return {
    autoModeEnabled: targetAutoModeEnabled,
    permissionMode: permMode,
    allowNumericalModifiers: profile?.aiFairness === 'fully_adaptive',
    allowStrategyChanges: true,
    allowEconomyChanges: profile?.complexity !== 'simple',
    allowActionManagementChanges: profile?.complexity !== 'simple',
    allowDifficultyAdjustments: profile?.aiFairness === 'fully_adaptive'
  };
}

/**
 * Rules Engine Translation: generateSmartSettingsPlan
 * Translates a high-level SmartSettingsProfile into concrete technical GameSettingsState modifications.
 * Enforces locks, Fairness Guardrails (Req 11), live-match safety, and autoMode boundaries.
 */
export function generateSmartSettingsPlan(
  profileOrContextOrText: string | SmartSettingsProfile | SmartSettingsTranslationContext,
  currentSettingsArg?: GameSettingsState,
  isLiveMatchArg?: boolean
): SmartSettingsPlan {
  let profile: SmartSettingsProfile;
  let currentSettings: GameSettingsState;
  let isLiveMatch: boolean;
  let parsedIntent: ParsedGameExperienceIntent | undefined;

  if (typeof profileOrContextOrText === 'string') {
    parsedIntent = parseMultiClauseExperienceIntent(profileOrContextOrText);
    currentSettings = currentSettingsArg || DEFAULT_GAME_SETTINGS;
    isLiveMatch = Boolean(isLiveMatchArg);

    profile = {
      enabled: true,
      interfaceLevel: 'guided',
      experienceStyle: parsedIntent.detectedStyle || 'custom',
      gamePace: parsedIntent.detectedPace || 'normal',
      aiIntelligence: parsedIntent.detectedIntelligence || 'capable',
      aiFairness: parsedIntent.detectedFairness || 'smarter_decisions_only',
      complexity: parsedIntent.detectedComplexity || 'guided',
      automation: parsedIntent.detectedAutomation || 'recommendations',
      randomness: parsedIntent.detectedRandomness || 'balanced',
      teamCoordination: parsedIntent.detectedTeamCoordination || 'cooperative',
      guidance: parsedIntent.detectedGuidance || 'guided',
      lockedCategories: currentSettings.smartSettingsProfile?.lockedCategories || [],
      lockedSettingKeys: currentSettings.smartSettingsProfile?.lockedSettingKeys || [],
      activePresetId: 'custom',
      derivedFromNaturalLanguage: true,
      originalIntentText: profileOrContextOrText,
      customOverridesDetected: true
    };
  } else if (profileOrContextOrText && typeof profileOrContextOrText === 'object' && 'profile' in profileOrContextOrText && 'currentSettings' in profileOrContextOrText) {
    const ctx = profileOrContextOrText as SmartSettingsTranslationContext;
    profile = ctx.profile;
    currentSettings = ctx.currentSettings;
    isLiveMatch = Boolean(ctx.isLiveMatch);
  } else {
    profile = profileOrContextOrText as SmartSettingsProfile;
    currentSettings = currentSettingsArg || DEFAULT_GAME_SETTINGS;
    isLiveMatch = Boolean(isLiveMatchArg);
  }

  const changes: SmartSettingsChange[] = [];
  const conflicts: SmartSettingsConflict[] = [];

  const lockedCategoriesSet = new Set<SmartSettingsCategory>(profile?.lockedCategories || []);
  const lockedKeysSet = new Set<string>(profile?.lockedSettingKeys || []);
  const protectedDimensionsSet = new Set<string>(parsedIntent?.protectedDimensions || []);
  for (const protDim of Array.from(protectedDimensionsSet)) {
    conflicts.push({
      settingKey: protDim,
      reason: `Dimension '${protDim}' is protected by user constraint.`,
      winningPriority: 'Explicit Protection Constraint',
      losingPriority: `Override Request (${protDim})`,
      resolutionAction: 'Preserved current setting value'
    });
  }

  const dimensionsToTranslate: { key: keyof SmartSettingsProfile; dimName: SmartSettingsRule['dimension'] }[] = [
    { key: 'aiIntelligence', dimName: 'aiIntelligence' },
    { key: 'aiFairness', dimName: 'aiFairness' },
    { key: 'gamePace', dimName: 'gamePace' },
    { key: 'complexity', dimName: 'complexity' },
    { key: 'automation', dimName: 'automation' },
    { key: 'coPilotMode', dimName: 'coPilotMode' },
    { key: 'randomness', dimName: 'randomness' },
    { key: 'teamCoordination', dimName: 'teamCoordination' },
    { key: 'guidance', dimName: 'guidance' }
  ];

  for (const dimInfo of dimensionsToTranslate) {
    if (dimInfo.key === 'coPilotMode') {
      const currentEffAuthMode = currentSettings.coPilotSettings?.authorityMode ?? currentSettings.coPilotAuthorityMode ?? 'off';
      const currentEffEnabled = currentSettings.coPilotSettings?.coPilotEnabled ?? currentSettings.coPilotEnabled ?? (currentEffAuthMode !== 'off');
      const currentConceptual = mapTechnicalSettingsToConceptualMode(currentEffEnabled, currentEffAuthMode);
      const currentAuthConceptual = mapTechnicalSettingsToConceptualMode(true, currentEffAuthMode);
      if (profile.coPilotMode === currentConceptual || (currentEffAuthMode !== 'off' && profile.coPilotMode === currentAuthConceptual)) {
        continue;
      }
    }
    if (protectedDimensionsSet.has(dimInfo.dimName)) {
      conflicts.push({
        settingKey: dimInfo.dimName,
        reason: `Dimension '${dimInfo.dimName}' is protected by user constraint.`,
        winningPriority: 'Explicit Protection Constraint',
        losingPriority: `Profile Preference (${dimInfo.dimName})`,
        resolutionAction: 'Preserved current setting value'
      });
      continue;
    }

    const prefValue = profile[dimInfo.key] as string | undefined;
    if (!prefValue) continue;

    const rule = SMART_SETTINGS_RULES.find(r => r.dimension === dimInfo.dimName && r.preferenceValue === prefValue);
    if (!rule) continue;

    for (const [settingKey, rawTargetVal] of Object.entries(rule.targetSettings)) {
      let proposedValue = rawTargetVal;
      const regEntry = SMART_CONTROLLABLE_SETTINGS_REGISTRY.find(s => s.key === settingKey);
      const category = regEntry?.category || 'ai';

      if (lockedKeysSet.has(settingKey)) {
        conflicts.push({
          settingKey,
          reason: `Setting '${settingKey}' is locked by explicit setting lock.`,
          winningPriority: 'Explicit Setting Lock',
          losingPriority: `Profile Preference (${dimInfo.dimName}:${prefValue})`,
          resolutionAction: 'Preserved current locked setting value'
        });
        continue;
      }
      if (lockedCategoriesSet.has(category)) {
        conflicts.push({
          settingKey,
          reason: `Setting '${settingKey}' (category '${category}') is locked by explicit category lock.`,
          winningPriority: 'Explicit Category Lock',
          losingPriority: `Profile Preference (${dimInfo.dimName}:${prefValue})`,
          resolutionAction: 'Preserved current locked setting value'
        });
        continue;
      }

      if (profile.aiFairness === 'strictly_equal' || profile.aiFairness === 'smarter_decisions_only') {
        if (settingKey === 'allowNumericalModifiers' && proposedValue === true) {
          proposedValue = false;
          conflicts.push({
            settingKey: 'allowNumericalModifiers',
            reason: `Numerical handicaps disabled under ${profile.aiFairness} fairness policy. AI decision depth increased without numerical cheats.`,
            winningPriority: 'Fairness Guardrail',
            losingPriority: 'Numerical Modifier Request',
            resolutionAction: 'Enforced allowNumericalModifiers = false'
          });
        }
        if (settingKey === 'aiFairnessLevel' && typeof proposedValue === 'number' && proposedValue !== 1.0) {
          proposedValue = 1.0;
        }
      }

      let safetyStatus: 'safe' | 'unsafe_deferred' = 'safe';
      if (isLiveMatch && regEntry && regEntry.isLiveSafe === false) {
        safetyStatus = 'unsafe_deferred';
      }

      const previousValue = (currentSettings as Record<string, unknown>)[settingKey];
      if (previousValue !== proposedValue) {
        changes.push({
          settingKey,
          category,
          previousValue,
          proposedValue,
          sourcePreference: `${dimInfo.dimName}:${prefValue}`,
          safetyStatus
        });
      }
    }
  }

  if (profile.askGameAiUiEnabled !== undefined && !changes.some(c => c.settingKey === 'askGameAiUiEnabled')) {
    const regEntry = SMART_CONTROLLABLE_SETTINGS_REGISTRY.find(s => s.key === 'askGameAiUiEnabled');
    const previousValue = currentSettings.askGameAiUiEnabled ?? false;
    if (previousValue !== profile.askGameAiUiEnabled) {
      changes.push({
        settingKey: 'askGameAiUiEnabled',
        category: regEntry?.category || 'interface',
        previousValue,
        proposedValue: profile.askGameAiUiEnabled,
        sourcePreference: 'profile:askGameAiUiEnabled',
        safetyStatus: 'safe'
      });
    }
  }

  if (parsedIntent && parsedIntent.targetDimensions) {
    for (const [settingKey, proposedVal] of Object.entries(parsedIntent.targetDimensions)) {
      if (changes.some(c => c.settingKey === settingKey)) continue;
      const regEntry = SMART_CONTROLLABLE_SETTINGS_REGISTRY.find(s => s.key === settingKey);
      const category = regEntry?.category || 'ai';

      if (lockedKeysSet.has(settingKey) || lockedCategoriesSet.has(category)) {
        conflicts.push({
          settingKey,
          reason: `Setting '${settingKey}' is locked by explicit lock.`,
          winningPriority: 'Explicit Lock',
          losingPriority: 'Intent Target Setting',
          resolutionAction: 'Preserved current locked setting value'
        });
        continue;
      }

      let safetyStatus: 'safe' | 'unsafe_deferred' = 'safe';
      if (isLiveMatch && regEntry && regEntry.isLiveSafe === false) {
        safetyStatus = 'unsafe_deferred';
      }

      const previousValue = (currentSettings as Record<string, unknown>)[settingKey];
      if (previousValue !== proposedVal) {
        changes.push({
          settingKey,
          category,
          previousValue,
          proposedValue: proposedVal,
          sourcePreference: 'intentTargetDimension',
          safetyStatus
        });
      }
    }
  }

  const autoModeBoundaries = evaluateAutoModeBoundaries(profile, currentSettings);
  const targetAutoModeEnabled = autoModeBoundaries.autoModeEnabled!;
  const permMode = autoModeBoundaries.permissionMode!;

  const hasAutoModeEnabledChange = changes.some(c => c.settingKey === 'autoModeEnabled');
  if (!hasAutoModeEnabledChange) {
    const regEntry = SMART_CONTROLLABLE_SETTINGS_REGISTRY.find(s => s.key === 'autoModeEnabled');
    const autoCategory = regEntry?.category || 'automation';
    if (lockedKeysSet.has('autoModeEnabled') || lockedCategoriesSet.has(autoCategory)) {
      if (!conflicts.some(c => c.settingKey === 'autoModeEnabled')) {
        conflicts.push({
          settingKey: 'autoModeEnabled',
          reason: `Setting 'autoModeEnabled' (category '${autoCategory}') is locked by explicit lock.`,
          winningPriority: 'Explicit Lock',
          losingPriority: 'Fallback Auto Mode Setting',
          resolutionAction: 'Preserved current locked setting value'
        });
      }
    } else {
      if (currentSettings.autoModeEnabled !== targetAutoModeEnabled) {
        changes.push({
          settingKey: 'autoModeEnabled',
          category: autoCategory,
          previousValue: currentSettings.autoModeEnabled,
          proposedValue: targetAutoModeEnabled,
          sourcePreference: `automation:${profile.automation}`,
          safetyStatus: 'safe'
        });
      }
    }
  }

  const hasPermissionModeChange = changes.some(c => c.settingKey === 'permissionMode');
  if (!hasPermissionModeChange) {
    const previousPerm = (currentSettings as any).autoModeSettings?.permissionMode || (currentSettings as any).permissionMode;
    if (previousPerm !== permMode) {
      changes.push({
        settingKey: 'permissionMode',
        category: 'automation',
        previousValue: previousPerm,
        proposedValue: permMode,
        sourcePreference: `automation:${profile.automation}`,
        safetyStatus: 'safe'
      });
    }
  }

  let fairnessSummary = '';
  if (profile.aiFairness === 'strictly_equal') {
    fairnessSummary = 'Fairness Guardrail: Strictly Equal. All players operate under identical numerical rules with zero AI cheats.';
  } else if (profile.aiFairness === 'smarter_decisions_only') {
    fairnessSummary = 'Fairness Guardrail: Smarter Decisions Only. AI difficulty scaled purely through search depth and planning lookahead without numerical handicaps.';
  } else if (profile.aiFairness === 'limited_adaptation') {
    fairnessSummary = 'Fairness Guardrail: Limited Adaptation. Minor tactical adjustments allowed, numerical modifiers restricted.';
  } else {
    fairnessSummary = 'Fairness Guardrail: Fully Adaptive. Full dynamic match handicap adjustments enabled.';
  }

  const summary = `Smart Settings Plan generated for style '${profile.experienceStyle}' (${profile.gamePace} pace, ${profile.aiIntelligence} AI, ${profile.aiFairness} fairness). ${changes.length} change(s) proposed, ${conflicts.length} conflict(s) resolved.`;

  smartSettingsPlanIdCounter += 1;
  const planId = `plan_${Date.now()}_${smartSettingsPlanIdCounter}`;

  const updatedSettings: GameSettingsState = { ...currentSettings };
  for (const c of changes) {
    if (c.safetyStatus === 'safe') {
      (updatedSettings as any)[c.settingKey] = c.proposedValue;
    }
  }
  updatedSettings.smartSettingsProfile = { ...profile };

  return {
    planId,
    timestamp: Date.now(),
    profile: { ...profile },
    changes,
    conflicts,
    autoModeBoundaries,
    fairnessSummary,
    summary,
    targetDimensions: parsedIntent?.targetDimensions,
    changedKeys: changes.map(c => c.settingKey),
    updatedSettings,
    confidence: parsedIntent?.confidence ?? 0.85,
    protectedDimensions: parsedIntent?.protectedDimensions || Array.from(protectedDimensionsSet),
    clauseBreakdown: parsedIntent?.clauseBreakdown,
    undoableBaseline: { ...(currentSettings as any), _undoStack: undefined }
  };
}

// =========================================
// GAME EXPERIENCE DIRECTOR (PRESETS - Req 16)
// =========================================

export const SMART_SETTINGS_PRESETS: SmartSettingsPreset[] = [
  {
    id: 'new_player_guided',
    label: 'New Player Guided',
    description: 'Gentle introduction with maximum guidance, relaxed pace, and simple mechanics.',
    profile: {
      enabled: true,
      interfaceLevel: 'guided',
      experienceStyle: 'relaxed',
      gamePace: 'fast',
      aiIntelligence: 'casual',
      aiFairness: 'smarter_decisions_only',
      complexity: 'simple',
      automation: 'assisted',
      randomness: 'balanced',
      teamCoordination: 'independent',
      guidance: 'teaching',
      askGameAiUiEnabled: true,
      lockedCategories: [],
      lockedSettingKeys: [],
      activePresetId: 'new_player_guided',
      customOverridesDetected: false
    },
    recommendedFor: 'First-time players looking to learn the game mechanics with strong tutorial support.'
  },
  {
    id: 'relaxed_adventure',
    label: 'Relaxed Adventure',
    description: 'Laid-back play style with low pressure, capable AI, and automated assistance.',
    profile: {
      enabled: true,
      interfaceLevel: 'simple',
      experienceStyle: 'relaxed',
      gamePace: 'normal',
      aiIntelligence: 'capable',
      aiFairness: 'strictly_equal',
      complexity: 'guided',
      automation: 'recommendations',
      randomness: 'predictable',
      teamCoordination: 'cooperative',
      guidance: 'guided',
      askGameAiUiEnabled: true,
      lockedCategories: [],
      lockedSettingKeys: [],
      activePresetId: 'relaxed_adventure',
      customOverridesDetected: false
    },
    recommendedFor: 'Casual gamers wanting a stress-free campaign experience.'
  },
  {
    id: 'balanced_default',
    label: 'Balanced Default',
    description: 'Standard match settings providing an even challenge, balanced pace, and fair AI.',
    profile: {
      enabled: true,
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
      askGameAiUiEnabled: true,
      lockedCategories: [],
      lockedSettingKeys: [],
      activePresetId: 'balanced_default',
      customOverridesDetected: false
    },
    recommendedFor: 'Standard turn-based strategy experience.'
  },
  {
    id: 'competitive_fair',
    label: 'Competitive Fair',
    description: 'Strictly equal rules with no numerical handicaps. Advanced AI decision depth only.',
    profile: {
      enabled: true,
      interfaceLevel: 'advanced',
      experienceStyle: 'competitive',
      gamePace: 'normal',
      aiIntelligence: 'advanced',
      aiFairness: 'strictly_equal',
      complexity: 'detailed',
      automation: 'recommendations',
      randomness: 'predictable',
      teamCoordination: 'highly_coordinated',
      guidance: 'important_only',
      askGameAiUiEnabled: true,
      lockedCategories: [],
      lockedSettingKeys: [],
      activePresetId: 'competitive_fair',
      customOverridesDetected: false
    },
    recommendedFor: 'Competitive players seeking a pure skill match without cheats.'
  },
  {
    id: 'deep_strategy',
    label: 'Deep Strategy',
    description: 'Long strategic match with expert AI planning, detailed economic controls, and tight team coordination.',
    profile: {
      enabled: true,
      interfaceLevel: 'advanced',
      experienceStyle: 'strategic',
      gamePace: 'long_strategic',
      aiIntelligence: 'expert',
      aiFairness: 'smarter_decisions_only',
      complexity: 'detailed',
      automation: 'recommendations',
      randomness: 'predictable',
      teamCoordination: 'highly_coordinated',
      guidance: 'minimal',
      askGameAiUiEnabled: false,
      lockedCategories: [],
      lockedSettingKeys: [],
      activePresetId: 'deep_strategy',
      customOverridesDetected: false
    },
    recommendedFor: 'Strategy veterans who enjoy deep turn planning and complex team mechanics.'
  },
  {
    id: 'hardcore_simulation',
    label: 'Hardcore Simulation',
    description: 'Full simulation complexity, maximum AI lookahead depth, minimal guidance, and strict governance.',
    profile: {
      enabled: true,
      interfaceLevel: 'expert',
      experienceStyle: 'hardcore',
      gamePace: 'long_strategic',
      aiIntelligence: 'maximum',
      aiFairness: 'smarter_decisions_only',
      complexity: 'full_simulation',
      automation: 'manual',
      randomness: 'predictable',
      teamCoordination: 'central_command',
      guidance: 'minimal',
      askGameAiUiEnabled: false,
      lockedCategories: [],
      lockedSettingKeys: [],
      activePresetId: 'hardcore_simulation',
      customOverridesDetected: false
    },
    recommendedFor: 'Hardcore sim enthusiasts wanting absolute realism and unyielding challenge.'
  },
  {
    id: 'chaotic_sandbox',
    label: 'Chaotic Sandbox',
    description: 'Wild, unpredictable gameplay with chaotic randomness, adaptive AI, and high automation.',
    profile: {
      enabled: true,
      interfaceLevel: 'simple',
      experienceStyle: 'chaotic',
      gamePace: 'fast',
      aiIntelligence: 'capable',
      aiFairness: 'fully_adaptive',
      complexity: 'guided',
      automation: 'mostly_automatic',
      randomness: 'chaotic',
      teamCoordination: 'independent',
      guidance: 'minimal',
      askGameAiUiEnabled: true,
      lockedCategories: [],
      lockedSettingKeys: [],
      activePresetId: 'chaotic_sandbox',
      customOverridesDetected: false
    },
    recommendedFor: 'Players wanting unpredictable sandbox chaos and fun experimental matches.'
  },
  {
    id: 'team_tactician',
    label: 'Team Tactician',
    description: 'Focused on squad synergy, highly coordinated AI teammates, and strategic command directives.',
    profile: {
      enabled: true,
      interfaceLevel: 'advanced',
      experienceStyle: 'strategic',
      gamePace: 'normal',
      aiIntelligence: 'advanced',
      aiFairness: 'smarter_decisions_only',
      complexity: 'detailed',
      automation: 'recommendations',
      randomness: 'balanced',
      teamCoordination: 'highly_coordinated',
      guidance: 'important_only',
      askGameAiUiEnabled: true,
      lockedCategories: [],
      lockedSettingKeys: [],
      activePresetId: 'team_tactician',
      customOverridesDetected: false
    },
    recommendedFor: 'Co-op or team match leaders who focus on joint operations.'
  },
  {
    id: 'ai_showdown',
    label: 'AI Showdown',
    description: 'Maximum AI intelligence vs AI intelligence in full simulation mode for algorithmic testing.',
    profile: {
      enabled: true,
      interfaceLevel: 'expert',
      experienceStyle: 'competitive',
      gamePace: 'normal',
      aiIntelligence: 'maximum',
      aiFairness: 'strictly_equal',
      complexity: 'full_simulation',
      automation: 'mostly_automatic',
      randomness: 'predictable',
      teamCoordination: 'central_command',
      guidance: 'minimal',
      askGameAiUiEnabled: false,
      lockedCategories: [],
      lockedSettingKeys: [],
      activePresetId: 'ai_showdown',
      customOverridesDetected: false
    },
    recommendedFor: 'Spectator & benchmark testing of AI team behavior.'
  },
  {
    id: 'custom',
    label: 'Custom Configuration',
    description: 'User-configured custom profile with individual dimension overrides.',
    profile: {
      enabled: true,
      interfaceLevel: 'guided',
      experienceStyle: 'custom',
      gamePace: 'normal',
      aiIntelligence: 'capable',
      aiFairness: 'smarter_decisions_only',
      complexity: 'guided',
      automation: 'recommendations',
      randomness: 'balanced',
      teamCoordination: 'cooperative',
      guidance: 'guided',
      askGameAiUiEnabled: true,
      lockedCategories: [],
      lockedSettingKeys: [],
      activePresetId: 'custom',
      customOverridesDetected: true
    },
    recommendedFor: 'Players customizing specific settings manually.'
  }
];

export const QUICK_SETTINGS_PRESETS: Record<string, SmartSettingsPreset> = {
  relaxed_explorer: {
    id: 'relaxed_explorer',
    label: 'Relaxed Explorer',
    description: 'Slower pace, teaching AI, high guidance, full blunder protection.',
    profile: {
      enabled: true,
      interfaceLevel: 'guided',
      experienceStyle: 'relaxed',
      gamePace: 'normal',
      aiIntelligence: 'casual',
      aiFairness: 'smarter_decisions_only',
      complexity: 'simple',
      automation: 'assisted',
      randomness: 'balanced',
      teamCoordination: 'independent',
      guidance: 'teaching',
      askGameAiUiEnabled: true,
      lockedCategories: [],
      lockedSettingKeys: [],
      activePresetId: 'relaxed_explorer',
      customOverridesDetected: false
    },
    recommendedFor: 'Casual players wanting a relaxed learning experience.'
  },
  balanced_strategy: {
    id: 'balanced_strategy',
    label: 'Balanced Strategy',
    description: 'Standard speed, capable AI, smart recommendations & guardrails.',
    profile: {
      enabled: true,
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
      askGameAiUiEnabled: true,
      lockedCategories: [],
      lockedSettingKeys: [],
      activePresetId: 'balanced_strategy',
      customOverridesDetected: false
    },
    recommendedFor: 'Standard strategy players wanting balanced gameplay.'
  },
  competitive_match: {
    id: 'competitive_match',
    label: 'Competitive Match',
    description: 'Normal pace, expert AI, zero cheats, minimal automation.',
    profile: {
      enabled: true,
      interfaceLevel: 'advanced',
      experienceStyle: 'competitive',
      gamePace: 'normal',
      aiIntelligence: 'expert',
      aiFairness: 'strictly_equal',
      complexity: 'detailed',
      automation: 'recommendations',
      randomness: 'predictable',
      teamCoordination: 'highly_coordinated',
      guidance: 'important_only',
      askGameAiUiEnabled: true,
      lockedCategories: [],
      lockedSettingKeys: [],
      activePresetId: 'competitive_match',
      customOverridesDetected: false
    },
    recommendedFor: 'Competitive players seeking a fair and challenging match.'
  },
  hands_free_auto: {
    id: 'hands_free_auto',
    label: 'Hands-Free Auto',
    description: 'Full auto-play, AI takeover allowed, strong blunder guardian.',
    profile: {
      enabled: true,
      interfaceLevel: 'simple',
      experienceStyle: 'relaxed',
      gamePace: 'fast',
      aiIntelligence: 'capable',
      aiFairness: 'smarter_decisions_only',
      complexity: 'simple',
      automation: 'mostly_automatic',
      randomness: 'balanced',
      teamCoordination: 'independent',
      guidance: 'teaching',
      askGameAiUiEnabled: true,
      lockedCategories: [],
      lockedSettingKeys: [],
      activePresetId: 'hands_free_auto',
      customOverridesDetected: false
    },
    recommendedFor: 'Spectators or players desiring automated assistance.'
  }
};

export function getPresetById(presetId: string): SmartSettingsPreset | undefined {
  const primary = SMART_SETTINGS_PRESETS.find(p => p.id === presetId);
  if (primary) return primary;
  if (QUICK_SETTINGS_PRESETS[presetId]) return QUICK_SETTINGS_PRESETS[presetId];
  return undefined;
}

// =========================================
// GAME EXPERIENCE DIRECTOR (NATURAL LANGUAGE PARSER & RECOMMENDATIONS - Req 17 & 18)
// =========================================

export function parseMultiClauseExperienceIntent(text: string): ParsedGameExperienceIntent {
  if (!text || !text.trim()) {
    return {
      text: text || '',
      confidence: 0.0,
      reasoning: 'Empty intent text.',
      clauseBreakdown: [],
      protectedDimensions: [],
      conflicts: [],
      targetDimensions: {},
      magnitudeModifiers: {}
    };
  }

  const normText = text.replace(/['’]/g, "'");
  const rawLower = normText.toLowerCase().trim();
  let baseConfidence = 0.7;
  const reasoningParts: string[] = [];
  const protectedDimensionsSet = new Set<string>();
  const conflicts: (string | SmartSettingsConflict)[] = [];
  const targetDimensions: Record<string, any> = {};
  const magnitudeModifiers: Record<string, { delta: number; multiplier: number; modifierKeyword?: string }> = {};

  // Global Protection Directive Extraction across entire input string
  const globalProtectionPhrases = [
    { phrase: /(?:without changing|don't touch|do not change|keep intact|preserve|leave alone|excluding|except for)[^,;.]*?(?:ask game ai|ask the game ai|game ai assistant|question ai)/i, dim: 'askGameAiUiEnabled' },
    { phrase: /(?:without changing|don't touch|do not change|keep intact|preserve|leave alone|excluding|except for)[^,;.]*?(?:economy|economic|cash|money|reserves)/i, dim: 'economicPace' },
    { phrase: /(?:without changing|don't touch|do not change|keep intact|preserve|leave alone|excluding|except for)[^,;.]*?(?:turn timer|match pace|game pace|timer|pace)/i, dim: 'gamePace' },
    { phrase: /(?:without changing|don't touch|do not change|keep intact|preserve|leave alone|excluding|except for)[^,;.]*?(?:loan|loans|credit|banking)/i, dim: 'advancedLoans' },
    { phrase: /(?:without changing|don't touch|do not change|keep intact|preserve|leave alone|excluding|except for)[^,;.]*?(?:fog of war|vision|map visibility)/i, dim: 'fogOfWar' },
    { phrase: /(?:without changing|don't touch|do not change|keep intact|preserve|leave alone|excluding|except for)[^,;.]*?(?:ai difficulty|ai intelligence|bot smarts|ai smarts)/i, dim: 'aiIntelligence' },
    { phrase: /(?:without changing|don't touch|do not change|keep intact|preserve|leave alone|excluding|except for)[^,;.]*?(?:governance|voting|democracy)/i, dim: 'teamGovernance' },
    { phrase: /(?:without changing|don't touch|do not change|keep intact|preserve|leave alone|excluding|except for)[^,;.]*?(?:ai fairness|fairness|cheats)/i, dim: 'aiFairness' },
    { phrase: /(?:without changing|don't touch|do not change|keep intact|preserve|leave alone|excluding|except for)[^,;.]*?(?:randomness|rng)/i, dim: 'randomness' },
    { phrase: /(?:without changing|don't touch|do not change|keep intact|preserve|leave alone|excluding|except for)[^,;.]*?(?:relics|expeditions)/i, dim: 'expeditions' },
    { phrase: /(?:without changing|don't touch|do not change|keep intact|preserve|leave alone|excluding|except for)[^,;.]*?(?:co-pilot|copilot|ai assistant|co pilot)/i, dim: 'coPilotMode' },
    { phrase: /(?:without changing|don't touch|do not change|keep intact|preserve|leave alone|excluding|except for)[^,;.]*?(?:guardian|safety assistant|blunder prevention|protection level)/i, dim: 'guardianSafety' },
    { phrase: /(?:without changing|don't touch|do not change|keep intact|preserve|leave alone|excluding|except for)[^,;.]*?(?:auto mode|automation|permission mode)/i, dim: 'autoMode' },
    { phrase: /(?:without changing|don't touch|do not change|keep intact|preserve|leave alone|excluding|except for)[^,;.]*?(?:rival ai|rival|playstyle|opponent intelligence)/i, dim: 'rivalPlaystyle' }
  ];

  for (const prot of globalProtectionPhrases) {
    if (prot.phrase.test(rawLower)) {
      protectedDimensionsSet.add(prot.dim);
      reasoningParts.push(`Protected dimension '${prot.dim}' via explicit user constraint.`);
    }
  }

  // STAGE 1: Preprocessing & Clause Segmentation with Delimiter Tokenization
  const protectionCheckRegex = /(?:without changing|don't touch|do not change|keep intact|preserve|leave alone|excluding|except for)/i;
  const contrastCheckRegex = /(?:but|however|except|although|yet|nevertheless)/i;
  const additiveCheckRegex = /(?:and|also|plus|along with|in addition to|as well as)/i;

  const delimRegex = /(\b(?:but|however|except|although|yet|nevertheless|without changing|don't touch|do not change|keep intact|preserve|leave alone|excluding|except for|and|also|plus|along with|in addition to|as well as)\b|;)/gi;

  const segments: { rawText: string; delim: string }[] = [];
  let currentPos = 0;
  let currentDelim = '';
  let m: RegExpExecArray | null;

  while ((m = delimRegex.exec(normText)) !== null) {
    const chunk = normText.substring(currentPos, m.index).trim();
    if (chunk) {
      segments.push({ rawText: chunk, delim: currentDelim });
      currentDelim = m[0];
    } else {
      currentDelim = currentDelim ? `${currentDelim} ${m[0]}` : m[0];
    }
    currentPos = m.index + m[0].length;
  }
  const tail = normText.substring(currentPos).trim();
  if (tail || segments.length === 0) {
    segments.push({ rawText: tail || normText.trim(), delim: currentDelim });
  }

  const clauseNodes: ClauseASTNode[] = [];

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const clLower = seg.rawText.toLowerCase();
    const fullCheck = `${seg.delim} ${seg.rawText}`.toLowerCase();

    let conjunctionType: ClauseASTNode['conjunctionType'] = 'none';
    let isOverride = false;
    let precedenceScore = 1;

    if (protectionCheckRegex.test(fullCheck)) {
      conjunctionType = 'protection';
      precedenceScore = 99;
    } else if (contrastCheckRegex.test(fullCheck)) {
      conjunctionType = 'contrast';
      isOverride = true;
      precedenceScore = 2;
    } else if (additiveCheckRegex.test(fullCheck) || seg.delim.includes(';')) {
      conjunctionType = 'additive';
      precedenceScore = 1;
    }

    // Protection Check per clause
    for (const prot of globalProtectionPhrases) {
      if (prot.phrase.test(fullCheck)) {
        protectedDimensionsSet.add(prot.dim);
      }
    }

    // Magnitude modifier extraction (Negative/Lower/Reduced checked BEFORE positive)
    let delta = 0;
    let multiplier = 1.0;
    let modKw: string | undefined;

    if (/(?:minimum|min|bare minimum|nearly zero|lowest|off|disabled|none|zero)/i.test(clLower)) {
      delta = -3; multiplier = 0.25; modKw = 'minimum';
    } else if (/(?:significantly lower|drastically lower|heavily reduced|substantially lower|much lower|drastically decrease|significantly decrease)/i.test(clLower)) {
      delta = -2; multiplier = 0.60; modKw = 'low';
    } else if (/(?:slightly lower|a bit less|mildly reduced|somewhat lower|slightly decrease|mildly decrease|reduced|decrease|lower)/i.test(clLower)) {
      delta = -1; multiplier = 0.80; modKw = 'moderate_low';
    } else if (/(?:maximum|max|extreme|insane|ultra|highest|godlike)/i.test(clLower)) {
      delta = 3; multiplier = 1.75; modKw = 'maximum';
    } else if (/(?:significantly|drastically|heavily|substantially|much more|way higher|hardcore|expert)/i.test(clLower)) {
      delta = 2; multiplier = 1.40; modKw = 'high';
    } else if (/(?:slightly higher|a bit more|mildly increased|moderately|slightly|mildly|a bit)/i.test(clLower)) {
      delta = 1; multiplier = 1.20; modKw = 'moderate_high';
    }

    if (modKw) {
      magnitudeModifiers[seg.rawText] = { delta, multiplier, modifierKeyword: modKw };
    }

    const extractedDimsInClause: ClauseASTNode['extractedDimensions'] = [];

    clauseNodes.push({
      clauseIndex: i + 1,
      rawText: seg.rawText,
      normalizedText: clLower,
      conjunctionType,
      isOverride,
      precedenceScore,
      extractedDimensions: extractedDimsInClause,
      protectedDimensions: Array.from(protectedDimensionsSet)
    });
  }

  // STAGE 3 & 4: Dimension & Precedence Extraction across 24 Dimensions
  let detectedStyle: ExperienceStyle | undefined;
  let detectedPace: GamePacePreference | undefined;
  let detectedIntelligence: AiIntelligencePreference | undefined;
  let detectedFairness: AiFairnessPreference | undefined;
  let detectedComplexity: GameComplexityPreference | undefined;
  let detectedAutomation: AutomationPreference | undefined;
  let detectedRandomness: RandomnessPreference | undefined;
  let detectedTeamCoordination: TeamCoordinationPreference | undefined;
  let detectedGuidance: GuidancePreference | undefined;

  function setDetectedDim<T extends string>(
    dimName: string,
    val: T,
    assigner: (v: T) => void,
    clauseIdx: number,
    label: string
  ) {
    if (protectedDimensionsSet.has(dimName)) {
      conflicts.push(`Dimension '${dimName}' override to '${String(val)}' blocked by explicit protection constraint.`);
      reasoningParts.push(`Blocked override of protected dimension '${dimName}'.`);
      return;
    }
    assigner(val);
    baseConfidence += 0.05;
    reasoningParts.push(`Detected ${label} (${String(val)}).`);
    if (clauseNodes[clauseIdx]) {
      clauseNodes[clauseIdx].extractedDimensions.push({ dimension: dimName, value: String(val) });
    }
  }

  for (let i = 0; i < clauseNodes.length; i++) {
    const node = clauseNodes[i];
    const clLower = node.normalizedText;

    // 1. AI Intelligence
    if (/\b(?:dumb|easy ai|simple ai|casual ai|casual)\b/i.test(clLower)) {
      setDetectedDim('aiIntelligence', 'casual', v => { detectedIntelligence = v; targetDimensions.aiPlanningDepth = 1; }, i, 'casual AI');
    } else if (/\b(?:mastermind|godlike|unbeatable|max ai|maximum ai|maximum)\b/i.test(clLower)) {
      setDetectedDim('aiIntelligence', 'maximum', v => { detectedIntelligence = v; targetDimensions.aiPlanningDepth = 5; }, i, 'maximum AI');
    } else if (/\b(?:expert|hard ai|pro ai)\b/i.test(clLower)) {
      setDetectedDim('aiIntelligence', 'expert', v => { detectedIntelligence = v; targetDimensions.aiPlanningDepth = 4; }, i, 'expert AI');
    } else if (/\b(?:smart|clever|advanced ai|advanced)\b/i.test(clLower)) {
      setDetectedDim('aiIntelligence', 'advanced', v => { detectedIntelligence = v; targetDimensions.aiPlanningDepth = 3; }, i, 'advanced AI');
    } else if (/\b(?:capable|standard ai|balanced ai)\b/i.test(clLower)) {
      setDetectedDim('aiIntelligence', 'capable', v => { detectedIntelligence = v; targetDimensions.aiPlanningDepth = 2; }, i, 'capable AI');
    }

    // 2. Game Pace
    if (/\b(?:fast|quick|blitz|rapid|short)\b/i.test(clLower)) {
      setDetectedDim('gamePace', 'fast', v => { detectedPace = v; targetDimensions.totalDays = 15; targetDimensions.playerActionsPerDay = 5; }, i, 'fast pace');
    } else if (/\b(?:long|epic|marathon|slow|strategic pace)\b/i.test(clLower)) {
      setDetectedDim('gamePace', 'long_strategic', v => { detectedPace = v; targetDimensions.totalDays = 60; targetDimensions.playerActionsPerDay = 2; }, i, 'long strategic pace');
    } else if (/\b(?:normal pace|standard pace|normal)\b/i.test(clLower)) {
      setDetectedDim('gamePace', 'normal', v => { detectedPace = v; targetDimensions.totalDays = 30; targetDimensions.playerActionsPerDay = 3; }, i, 'normal pace');
    }

    // 3. AI Fairness (including zero cheats / no cheat / strictly equal)
    if (/\b(?:no cheat|no cheats|zero cheat|zero cheats|strictly equal|pure skill|fair play|strictly_equal)\b/i.test(clLower)) {
      setDetectedDim('aiFairness', 'strictly_equal', v => { detectedFairness = v; targetDimensions.allowNumericalModifiers = false; targetDimensions.aiFairnessLevel = 1.0; }, i, 'strictly equal fairness');
    } else if (/\b(?:smart decision|smarter decision|lookahead only|no numerical cheat|smarter_decisions_only)\b/i.test(clLower)) {
      setDetectedDim('aiFairness', 'smarter_decisions_only', v => { detectedFairness = v; targetDimensions.allowNumericalModifiers = false; targetDimensions.aiFairnessLevel = 1.0; }, i, 'smarter decisions only fairness');
    } else if (/\b(?:adaptive|catch up|handicap|rubberband|fully_adaptive)\b/i.test(clLower)) {
      setDetectedDim('aiFairness', 'fully_adaptive', v => { detectedFairness = v; targetDimensions.allowNumericalModifiers = true; targetDimensions.aiFairnessLevel = 1.25; }, i, 'fully adaptive fairness');
    }

    // 4. Experience Style
    if (/\b(?:chill|relax|relaxed|peaceful)\b/i.test(clLower)) {
      setDetectedDim('experienceStyle', 'relaxed', v => detectedStyle = v, i, 'relaxed style');
    } else if (/\b(?:hardcore|brutal|unforgiving)\b/i.test(clLower)) {
      setDetectedDim('experienceStyle', 'hardcore', v => detectedStyle = v, i, 'hardcore style');
    } else if (/\b(?:compete|competitive|ranked)\b/i.test(clLower)) {
      setDetectedDim('experienceStyle', 'competitive', v => detectedStyle = v, i, 'competitive style');
    } else if (/\b(?:strategy|strategic|deep|tactical)\b/i.test(clLower)) {
      setDetectedDim('experienceStyle', 'strategic', v => detectedStyle = v, i, 'strategic style');
    } else if (/\b(?:chaos|chaotic|sandbox|wild)\b/i.test(clLower)) {
      setDetectedDim('experienceStyle', 'chaotic', v => detectedStyle = v, i, 'chaotic style');
    }

    // 5. Complexity
    if (/\b(?:simple|basic|beginner|streamlined)\b/i.test(clLower)) {
      setDetectedDim('complexity', 'simple', v => detectedComplexity = v, i, 'simple complexity');
    } else if (/\b(?:simulation|full sim|complex|in-depth)\b/i.test(clLower)) {
      setDetectedDim('complexity', 'full_simulation', v => detectedComplexity = v, i, 'full simulation complexity');
    }

    // 6. Automation
    if (/(?:manual|no auto|direct control|don't automate|do not automate|no automation|zero automation|keep all gameplay manual)/i.test(clLower)) {
      setDetectedDim('automation', 'manual', v => detectedAutomation = v, i, 'manual automation');
    } else if (/\b(?:autopilot|auto|automatic)\b/i.test(clLower)) {
      setDetectedDim('automation', 'mostly_automatic', v => detectedAutomation = v, i, 'mostly automatic automation');
    }

    // 7. Randomness
    if (/\b(?:predictable|deterministic|no rng|seeded)\b/i.test(clLower)) {
      setDetectedDim('randomness', 'predictable', v => { detectedRandomness = v; targetDimensions.randomnessMode = 'predictable'; targetDimensions.aiDeterministic = true; }, i, 'predictable randomness');
    } else if (/\b(?:random|unpredictable|chaotic rng)\b/i.test(clLower)) {
      setDetectedDim('randomness', 'unpredictable', v => { detectedRandomness = v; targetDimensions.randomnessMode = 'unpredictable'; }, i, 'unpredictable randomness');
    }

    // 8. Guidance
    if (/\b(?:tutorial|teaching|learn|help|guide|teaching mode)\b/i.test(clLower)) {
      setDetectedDim('guidance', 'teaching', v => detectedGuidance = v, i, 'teaching guidance');
    } else if (/\b(?:no tips|minimal ui|no guidance)\b/i.test(clLower)) {
      setDetectedDim('guidance', 'minimal', v => detectedGuidance = v, i, 'minimal guidance');
    }

    // 9. Team Coordination
    if (/\b(?:independent|solo|no team|isolated)\b/i.test(clLower)) {
      setDetectedDim('teamCoordination', 'independent', v => detectedTeamCoordination = v, i, 'independent team coordination');
    } else if (/\b(?:coop|cooperative|work together|team player|assist)\b/i.test(clLower)) {
      setDetectedDim('teamCoordination', 'cooperative', v => detectedTeamCoordination = v, i, 'cooperative team coordination');
    } else if (/\b(?:synergy|synergistic|combo|boost team|squad synergy|shared treasury|central command)\b/i.test(clLower)) {
      setDetectedDim('teamCoordination', 'synergistic', v => detectedTeamCoordination = v, i, 'synergistic team coordination');
    }

    // 10. AI Aggression
    if (/(?:ruthless|hostile|aggressive ai|bot attack|heavy aggression)/i.test(clLower)) {
      if (!protectedDimensionsSet.has('aiAggression')) {
        targetDimensions.adaptiveAiAggressionMultiplier = 1.8;
        targetDimensions.aiStrategyLabPreset = 'aggressive';
      }
    } else if (/(?:peaceful|passive bots|passive ai)/i.test(clLower)) {
      if (!protectedDimensionsSet.has('aiAggression')) {
        targetDimensions.adaptiveAiAggressionMultiplier = 0.5;
        targetDimensions.aiStrategyLabPreset = 'defensive';
      }
    }

    // 11. Resource Scarcity & Economy Pace
    if (/(?:resource scarcity|scarce resources|tight economy|high scarcity|financial scarcity)/i.test(clLower)) {
      if (!protectedDimensionsSet.has('economicPace')) {
        targetDimensions.economyReserveStrength = 'high';
        targetDimensions.economySpendingApprovalStrictness = 'strict';
      }
    } else if (/(?:abundant resources|easy money|wealthy economy)/i.test(clLower)) {
      if (!protectedDimensionsSet.has('economicPace')) {
        targetDimensions.economyReserveStrength = 'low';
        targetDimensions.economySpendingApprovalStrictness = 'relaxed';
      }
    }

    // 12a. Ask the Game AI Surface & Assistant (Req R4)
    if (/(?:ask the game ai|ask game ai|game ai questions|question ai|ask ai|ai assistant surface|ask the ai|ai i can ask questions)/i.test(clLower)) {
      if (!protectedDimensionsSet.has('askGameAiUiEnabled')) {
        const isAskAiOff = /\b(?:turn off ask|disable ask|hide ask|no ask|ask game ai off|ask ai off|off|disable)\b/i.test(clLower) && !/\b(?:turn on|enable|show|with ask|want ask|can ask)\b/i.test(clLower);
        targetDimensions.askGameAiUiEnabled = !isAskAiOff;
        reasoningParts.push(`Ask the Game AI UI set to ${!isAskAiOff ? 'ON' : 'OFF'}.`);
      }
    }

    // 12. Guardian Safety Assistant & Granular Protection Level
    if (/(?:guardian ai|blunder prevention|safety assistant|mistake protection|guardian protection|guardian)/i.test(clLower)) {
      if (!protectedDimensionsSet.has('guardianSafety')) {
        if (/\b(?:guardian off|disable guardian|turn off guardian|no guardian|guardian disabled|disable guardian ai|turn off guardian ai|no guardian ai|guardian ai off)\b/i.test(clLower)) {
          targetDimensions.guardianAiEnabled = false;
          targetDimensions.guardianAiProtectionLevel = 'off';
        } else if (/\b(?:critical only|critical blunders only|minimal guardian|low protection)\b/i.test(clLower)) {
          targetDimensions.guardianAiEnabled = true;
          targetDimensions.guardianAiProtectionLevel = 'critical_only';
        } else if (/\b(?:major mistakes|moderate guardian|medium protection)\b/i.test(clLower)) {
          targetDimensions.guardianAiEnabled = true;
          targetDimensions.guardianAiProtectionLevel = 'major_mistakes';
        } else if (/\b(?:strategic caution|strategic guardian|cautious protection)\b/i.test(clLower)) {
          targetDimensions.guardianAiEnabled = true;
          targetDimensions.guardianAiProtectionLevel = 'strategic_caution';
        } else if (/\b(?:maximum protection|max guardian|full protection|maximum guardian)\b/i.test(clLower)) {
          targetDimensions.guardianAiEnabled = true;
          targetDimensions.guardianAiProtectionLevel = 'maximum_protection';
        } else {
          targetDimensions.guardianAiEnabled = true;
          targetDimensions.guardianAiProtectionLevel = 'maximum_protection';
        }

        if (/\b(?:advisory|notify only|notify)\b/i.test(clLower)) {
          targetDimensions.guardianAiResponseMode = 'notify_only';
        } else if (/\b(?:warn before action|warn|warning dialog)\b/i.test(clLower)) {
          targetDimensions.guardianAiResponseMode = 'warn_before_action';
        } else if (/\b(?:require confirmation|auto block|confirm)\b/i.test(clLower)) {
          targetDimensions.guardianAiResponseMode = 'require_confirmation';
        } else if (/\b(?:adaptive)\b/i.test(clLower)) {
          targetDimensions.guardianAiResponseMode = 'adaptive';
        }
      }
    }

    // 12b. Co-Pilot AI Authority Mode
    if (/(?:co-pilot|copilot|ai assistant|co pilot|assistant)/i.test(clLower)) {
      if (!protectedDimensionsSet.has('coPilotMode')) {
        const isCoPilotOff = /\b(?:co-pilot off|copilot off|co pilot off|assistant off|disable co-pilot|disable copilot|disable co pilot|disable assistant|turn off co-pilot|turn off copilot|turn off co pilot|turn off assistant|no co-pilot|no copilot|no co pilot|no assistant|co-pilot disabled|copilot disabled|assistant disabled)\b/i.test(clLower);
        targetDimensions.coPilotEnabled = !isCoPilotOff;

        if (isCoPilotOff) {
          targetDimensions.coPilotAuthorityMode = 'off';
        } else if (/\b(?:full co-pilot|full copilot|full co pilot|full assistant|active co-pilot|active copilot|active co pilot|active assistant|maximum co-pilot|maximum copilot|maximum co pilot|maximum assistant|autonomous co-pilot|autonomous copilot|autonomous assistant)(?:\s+(?:co-pilot|copilot|co pilot|assistant))?\b/i.test(clLower)) {
          targetDimensions.coPilotAuthorityMode = 'full_co_pilot';
        } else if (/\b(?:automatic rescue|auto rescue|rescue mode|auto save blunder|emergency rescue)\b/i.test(clLower)) {
          targetDimensions.coPilotAuthorityMode = 'automatic_rescue';
        } else if (/\b(?:ask before acting|co-pilot ask|copilot ask|co pilot ask|ask permission|confirm action|assistant ask)\b/i.test(clLower)) {
          targetDimensions.coPilotAuthorityMode = 'ask_before_acting';
        } else if (/\b(?:co-pilot recommendations|copilot recommendations|co pilot recommendations|recommend only|suggest mode|assistant recommendations|assistant co-pilot|assistant copilot|assistant co pilot)\b/i.test(clLower)) {
          targetDimensions.coPilotAuthorityMode = 'recommendations';
        } else if (/\b(?:co-pilot warnings|copilot warnings|co pilot warnings|warn only|warning mode|assistant warnings)\b/i.test(clLower)) {
          targetDimensions.coPilotAuthorityMode = 'warnings';
        } else if (/\b(?:monitor only|co-pilot monitor|copilot monitor|co pilot monitor|silent monitor|passive monitor|assistant monitor)\b/i.test(clLower)) {
          targetDimensions.coPilotAuthorityMode = 'monitor_only';
        } else {
          targetDimensions.coPilotAuthorityMode = targetDimensions.coPilotAuthorityMode || 'ask_before_acting';
        }
      }
    }

    // 12c. Auto Mode Permission & Intensity
    if (/(?:auto mode|automation permission|auto permission|autopilot permission|automation)/i.test(clLower)) {
      if (!protectedDimensionsSet.has('autoMode')) {
        const isAutoOff = /\b(?:disable auto mode|turn off auto mode|auto mode off|no auto mode|auto mode disabled|disable automation|turn off automation|automation off|no automation|automation disabled)\b/i.test(clLower);
        targetDimensions.autoModeEnabled = !isAutoOff;

        if (isAutoOff) {
          targetDimensions.permissionMode = 'read_only';
          targetDimensions.autoModePermission = 'read_only';
        } else if (/\b(?:read only|monitoring only|read_only)\b/i.test(clLower)) {
          targetDimensions.autoModePermission = 'read_only';
          targetDimensions.permissionMode = 'read_only';
        } else if (/\b(?:recommend only|suggest only|recommend_only)\b/i.test(clLower)) {
          targetDimensions.autoModePermission = 'recommend_only';
          targetDimensions.permissionMode = 'recommend_only';
        } else if (/\b(?:assist only|assisted|assist_only)\b/i.test(clLower)) {
          targetDimensions.autoModePermission = 'assist_only';
          targetDimensions.permissionMode = 'assist_only';
        } else if (/\b(?:full auto|full automation|complete auto|full_auto)\b/i.test(clLower)) {
          targetDimensions.autoModePermission = 'full_auto';
          targetDimensions.permissionMode = 'full_auto';
        }
      }
    }

    // 12d. Rival AI Playstyle
    if (/(?:play ruthlessly|ruthless rival|aggressive rival|cautious rival|defensive rival|balanced rival|rival playstyle)/i.test(clLower)) {
      if (!protectedDimensionsSet.has('rivalPlaystyle')) {
        if (/(?:ruthlessly|ruthless rival|aggressive rival)/i.test(clLower)) {
          targetDimensions.rivalPlaystyle = 'aggressive';
          targetDimensions.adaptiveAiAggressionMultiplier = 1.8;
        } else if (/(?:cautious rival|defensive rival|cautious)/i.test(clLower)) {
          targetDimensions.rivalPlaystyle = 'cautious';
          targetDimensions.adaptiveAiAggressionMultiplier = 0.5;
        } else if (/(?:balanced rival|balanced playstyle)/i.test(clLower)) {
          targetDimensions.rivalPlaystyle = 'balanced';
          targetDimensions.adaptiveAiAggressionMultiplier = 1.0;
        }
      }
    }

    // 13. Fog of War & Vision
    if (/(?:fog of war|hidden enemies|reconnaissance)/i.test(clLower)) {
      if (!protectedDimensionsSet.has('fogOfWar')) {
        targetDimensions.fogOfWarEnabled = !/(?:no fog|disable fog|off)/i.test(clLower);
      }
    }

    // 14. AI Decision Transparency
    if (/(?:decision transparency|explain ai|thought inspector|score breakdown)/i.test(clLower)) {
      targetDimensions.decisionTransparencyEnabled = true;
      targetDimensions.decisionTransparencyVisibilityScope = 'all';
    }

    // 15. Credit & Loan System
    if (/(?:loans|credit score|debt financing|banking system)/i.test(clLower)) {
      if (!protectedDimensionsSet.has('advancedLoans')) {
        targetDimensions.advancedLoansEnabled = !/(?:no loans|disable loans|off)/i.test(clLower);
      }
    }

    // 16. Expeditions & Relics
    if (/(?:expeditions|ancient relics|relic items|archaeology)/i.test(clLower)) {
      targetDimensions.expeditionsRelicsEnabled = true;
    }

    // 17. Regional Contracts
    if (/(?:contracts|regional bounties|trade contracts)/i.test(clLower)) {
      targetDimensions.regionalContractsEnabled = true;
    }

    // 18. State Infrastructure
    if (/(?:infrastructure|state investments|public works)/i.test(clLower)) {
      targetDimensions.stateInfrastructureEnabled = true;
    }

    // 19. Team Governance
    if (/(?:democracy|autocracy|team governance|voting model)/i.test(clLower)) {
      if (!protectedDimensionsSet.has('teamGovernance')) {
        targetDimensions.teamGovernanceMode = /autocracy/i.test(clLower) ? 'autocratic' : 'democratic';
      }
    }

    // 20. Replay Stream & Audit
    if (/(?:replay recording|match replay|stream audit)/i.test(clLower)) {
      targetDimensions.aiReplayRecordingEnabled = true;
    }

    // 21. Action Limits
    if (/(?:action limits|daily action caps|turn action cap)/i.test(clLower)) {
      targetDimensions.actionLimitsEnabled = true;
    }

    // 22. Event & Crisis Frequency
    if (/(?:events|crisis frequency|disasters|outback hazards)/i.test(clLower)) {
      targetDimensions.adaptiveAiTriggerSensitivity = 1.8;
    }

    // 23. Adaptive Rubberbanding
    if (/(?:rubberbanding|catch up mechanic|comeback boost)/i.test(clLower)) {
      targetDimensions.adaptiveAiRubberBanding = true;
    }

    // 24. Survival Mechanics & Wager Rules
    if (/(?:survival mechanics|supply consumption|outback attrition)/i.test(clLower)) {
      targetDimensions.survivalMechanicsEnabled = true;
    }
    if (/(?:wagers|dynamic wagers|double or nothing|high stakes)/i.test(clLower)) {
      targetDimensions.dynamicWagerEnabled = true;
    }
  }

  const confidence = Number(Math.min(1.0, baseConfidence).toFixed(2));
  const reasoning = reasoningParts.length > 0 ? reasoningParts.join(' ') : 'Parsed natural language intent text using 5-stage multi-clause pipeline.';

  return {
    text,
    confidence,
    detectedStyle,
    detectedPace,
    detectedIntelligence,
    detectedFairness,
    detectedComplexity,
    detectedAutomation,
    detectedRandomness,
    detectedTeamCoordination,
    detectedGuidance,
    reasoning,
    clauseBreakdown: clauseNodes,
    protectedDimensions: Array.from(protectedDimensionsSet),
    conflicts,
    targetDimensions,
    magnitudeModifiers
  };
}

// =========================================
// GAME EXPERIENCE DIRECTOR (MILESTONE 3: TRANSACTION ENGINE, LOCKS, CONFLICT RESOLUTION & LIVE SAFETY)
// =========================================

/**
 * Lock category in Smart Settings profile.
 */


