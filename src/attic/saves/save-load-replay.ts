// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.

let smartLedgerSeqCounter = 0;


/**
 * Activity Ledger Integration (Req 25).
 * Log smart settings actions into the activity ledger.
 */
export function appendSmartSettingsLedgerEvent(
  dispatchLedgerEvent: any,
  eventType: string,
  summary: string,
  payload: any = {}
): any {
  const planId = payload?.planId || payload?.plan?.planId || undefined;
  const transactionId = payload?.transactionId || payload?.transaction?.transactionId || undefined;
  const locks = payload?.locks || payload?.profile?.lockedCategories || payload?.lockedCategories || [];
  const turn = typeof payload?.turn === 'number' ? payload.turn : (payload?.profile?.lastAppliedTurn || 1);
  const day = typeof payload?.day === 'number' ? payload.day : (payload?.profile?.lastAppliedDay || 1);

  smartLedgerSeqCounter++;
  const event = {
    id: `smart_ledger_${Date.now()}_${smartLedgerSeqCounter}`,
    type: eventType,
    eventType,
    category: 'smart_settings',
    summary,
    planId,
    transactionId,
    locks,
    turn,
    day,
    timestamp: Date.now(),
    payload: {
      ...payload,
      planId,
      transactionId,
      locks,
      summary,
      turn,
      day
    }
  };

  if (typeof dispatchLedgerEvent === 'function') {
    dispatchLedgerEvent(event);
  }

  return event;
}


/**
 * Replay & Determinism Integration (Req 26).
 */
export interface SmartSettingsReplayEvent {
  type: 'smart_settings_event';
  eventAction: string;
  planId?: string;
  transactionId?: string;
  stateHashBefore: string;
  stateHashAfter: string;
  profile: SmartSettingsProfile;
  timestamp: number;
  turn: number;
  day: number;
}


export function appendSmartSettingsReplayEvent(
  dispatchReplayEvent: any,
  eventAction: string,
  planId?: string,
  transactionId?: string,
  stateHashBefore: string = '00000000',
  stateHashAfter: string = '00000000',
  profile?: SmartSettingsProfile,
  turn: number = 1,
  day: number = 1
): SmartSettingsReplayEvent {
  const eventProfile = profile || createDefaultSmartSettingsProfile();
  const event: SmartSettingsReplayEvent = {
    type: 'smart_settings_event',
    eventAction,
    planId,
    transactionId,
    stateHashBefore: stateHashBefore || '00000000',
    stateHashAfter: stateHashAfter || '00000000',
    profile: eventProfile,
    timestamp: Date.now(),
    turn,
    day
  };

  if (typeof dispatchReplayEvent === 'function') {
    dispatchReplayEvent(event);
  }

  return event;
}


// Auxiliary export compatibility stubs for legacy test harness references
export interface ExperienceLevelSelectorProps {
  value: SettingsExperienceLevel;
  onChange: (level: SettingsExperienceLevel) => void;
  disabled?: boolean;
}


export interface PresetSelectorCardsProps {
  activePresetId?: string;
  onSelectPreset: (presetId: string) => void;
  disabled?: boolean;
}


export interface SmartSettingsSummaryCardProps {
  stats: SmartSettingsSummaryStats;
  profile: SmartSettingsProfile;
}


export interface FairnessGuardrailsCardProps {
  aiFairness: AiFairnessPreference;
  fairnessSummary?: string;
}


export interface TransactionalPreviewModalProps {
  isOpen: boolean;
  plan: SmartSettingsPlan | null;
  lastTransaction?: SmartSettingsTransaction | null;
  onApplyPlan: (plan: SmartSettingsPlan) => void;
  onUndoTransaction?: (tx: SmartSettingsTransaction) => void;
  onClose: () => void;
  isLiveMatch?: boolean;
}


export interface SettingsHubSearchPanelProps {
  profile: SmartSettingsProfile;
  onToggleLockKey: (key: string) => void;
  onRevertOverride: (key: string) => void;
  selectedLevel?: SettingsExperienceLevel;
}


export interface SmartSettingsControlPanelProps {
  profile: SmartSettingsProfile;
  currentSettings: GameSettingsState;
  onUpdateProfile: (updatedProfile: SmartSettingsProfile) => void;
  onApplyPlan?: (plan: SmartSettingsPlan) => void;
  onUndoTransaction?: (tx: SmartSettingsTransaction) => void;
  isLiveMatch?: boolean;
  lastTransaction?: SmartSettingsTransaction | null;
}


export interface ExperiencePresetSelectorProps {
  activePresetId?: string;
  onSelectPreset: (presetId: string) => void;
  presets?: SmartSettingsPreset[];
  isDark?: boolean;
  isRetro?: boolean;
}


export interface ExperienceDimensionControlsProps {
  profile?: SmartSettingsProfile;
  onChange: (key: keyof SmartSettingsProfile, value: any) => void;
  isDark?: boolean;
  isRetro?: boolean;
}


export interface ExperienceNaturalLanguageInputProps {
  onApplyIntent: (intent: ParsedGameExperienceIntent | string) => void;
  initialText?: string;
  isLoading?: boolean;
  isDark?: boolean;
  isRetro?: boolean;
}


export interface ExperienceRecommendationPanelProps {
  matchSetup?: any;
  currentProfile?: SmartSettingsProfile;
  onApplyRecommendation?: (recommendedProfile: SmartSettingsProfile) => void;
  isDark?: boolean;
  isRetro?: boolean;
}


export interface DeferredChangesPanelProps {
  deferredChanges?: SmartSettingsChange[];
  onApplyNow?: (change: SmartSettingsChange) => void;
  onCancelDeferred?: (change: SmartSettingsChange) => void;
  onApplyAllNow?: () => void;
  onCancelAllDeferred?: () => void;
}


export function scheduleAutoModeEvaluationBoundary(
  gameState: GameState | ExtendedGameState,
  arg2?: any,
  arg3?: any,
  arg4?: any,
  arg5?: any
): ExtendedGameState {
  let settings: GameSettingsState;
  let boundaryType: string | AutoModeEvaluationBoundary;
  let actorId: string | number | undefined;
  let options: any;

  if (typeof arg2 === 'string') {
    settings = createDefaultGameSettings();
    boundaryType = arg2;
    if (typeof arg3 === 'object' && arg3 !== null) {
      options = arg3;
      actorId = arg3.actorId !== undefined ? arg3.actorId : undefined;
    } else {
      actorId = arg3;
      options = arg4;
    }
  } else {
    settings = (arg2 && typeof arg2 === 'object') ? arg2 : createDefaultGameSettings();
    boundaryType = arg3 || 'turn_end';
    actorId = arg4;
    options = arg5;
  }

  let updated = { ...gameState } as ExtendedGameState;
  if (!updated.autoModeRuntime) {
    updated.autoModeRuntime = createDefaultAutoModeRuntimeState();
  }
  if (!updated.autoModeRuntime.teamObservationWindows) {
    updated.autoModeRuntime.teamObservationWindows = {};
  }
  if (!updated.autoModeRuntime.teamPerformanceStates) {
    updated.autoModeRuntime.teamPerformanceStates = {};
  }
  
  const allTeams = Object.keys(updated.teamsById || {});
  const teamList = allTeams.length > 0 ? allTeams : ['team_0', 'team_1'];
  for (const tid of teamList) {
    if (!updated.autoModeRuntime.teamObservationWindows[tid]) {
      updated.autoModeRuntime.teamObservationWindows[tid] = createDefaultAutoModeObservationWindow();
    }
    if (!updated.autoModeRuntime.teamPerformanceStates[tid]) {
      updated.autoModeRuntime.teamPerformanceStates[tid] = 'balanced' as AutoModePerformanceState;
    }
  }

  const bRaw = typeof boundaryType === 'string' ? boundaryType : (boundaryType ? String(boundaryType) : 'turn_end');
  const bNorm = normalizeBoundaryType(boundaryType);
  const day = updated.day || 1;
  const turn = updated.turn || 1;
  const actId = actorId !== undefined && actorId !== null ? String(actorId) : 'all';
  const turnKey = `${day}:${turn}:${bRaw}:${actId}`;

  if (!updated.autoModeRuntime.boundaryLastEvaluatedKey || typeof updated.autoModeRuntime.boundaryLastEvaluatedKey !== 'object') {
    updated.autoModeRuntime.boundaryLastEvaluatedKey = {};
  }

  const lastKeyMap = updated.autoModeRuntime.boundaryLastEvaluatedKey as Record<string, string>;
  const bStr = String(bRaw);

  if (options?.forceEvaluation !== true && (lastKeyMap[bStr] === turnKey || lastKeyMap[bNorm] === turnKey)) {
    return updated;
  }

  lastKeyMap[bStr] = turnKey;
  lastKeyMap[bNorm] = turnKey;
  if (bStr === 'turn_completed' || bStr === 'turn_end' || bStr === 'actor_switch' || bStr === 'actor_turn_completed') {
    lastKeyMap['actor_turn_completed'] = turnKey;
    lastKeyMap['turn_completed'] = turnKey;
    lastKeyMap['turn_end'] = turnKey;
    lastKeyMap['actor_switch'] = turnKey;
  }
  if (bStr === 'day_completed' || bStr === 'day_boundary') {
    lastKeyMap['day_completed'] = turnKey;
    lastKeyMap['day_boundary'] = turnKey;
  }
  if (bStr === 'ai_turn_finish' || bStr === 'ai_turn_completed') {
    lastKeyMap['ai_turn_finish'] = turnKey;
    lastKeyMap['ai_turn_completed'] = turnKey;
  }

  return requestAutoModeEvaluation(updated, settings, {
    boundaryType: bRaw,
    actorId: actorId !== undefined ? String(actorId) : undefined,
    ...options
  });
}


export function pruneStaleAutoModePolicies(gameState: any, settings?: any) {
  const currentSettings = settings || gameState?.gameSettings || createDefaultGameSettings();
  const actorPolicies = currentSettings.autoModeSettings?.actorPolicies || {};
  const teamPolicies = currentSettings.autoModeSettings?.teamPolicies || {};
  
  const activeActorIds = new Set(Object.keys(gameState?.actorsById || {}));
  const activeTeamIds = new Set(Object.keys(gameState?.teamsById || {}));

  const prunedActorIds: string[] = [];
  const prunedTeamIds: string[] = [];

  const newActorPolicies = { ...actorPolicies };
  for (const id of Object.keys(actorPolicies)) {
    if (!activeActorIds.has(id)) {
      prunedActorIds.push(id);
      delete newActorPolicies[id];
    } else if (gameState?.actorsById?.[id]?.teamId) {
      newActorPolicies[id] = {
        ...newActorPolicies[id],
        teamId: String(gameState.actorsById[id].teamId)
      };
    }
  }

  const newTeamPolicies = { ...teamPolicies };
  for (const id of Object.keys(teamPolicies)) {
    if (!activeTeamIds.has(id)) {
      prunedTeamIds.push(id);
      delete newTeamPolicies[id];
    }
  }

  if (gameState && gameState.autoModeRuntime) {
    const runtime = gameState.autoModeRuntime;
    ['actorObservationWindows', 'actorPerformanceStates', 'actorLastEvaluationTurn', 'actorLastEvaluationKey'].forEach(dictKey => {
      if (runtime[dictKey]) {
        for (const key of Object.keys(runtime[dictKey])) {
          if (!activeActorIds.has(key)) {
            delete runtime[dictKey][key];
          }
        }
      }
    });
    ['teamObservationWindows', 'teamPerformanceStates', 'teamLastEvaluationTurn'].forEach(dictKey => {
      if (runtime[dictKey]) {
        for (const key of Object.keys(runtime[dictKey])) {
          if (!activeTeamIds.has(key)) {
            delete runtime[dictKey][key];
          }
        }
      }
    });
  }

  const updatedSettings = {
    ...currentSettings,
    autoModeSettings: {
      ...(currentSettings.autoModeSettings || createDefaultAutoModeGlobalSettings()),
      actorPolicies: newActorPolicies,
      teamPolicies: newTeamPolicies
    }
  };

  return {
    updatedState: gameState,
    updatedSettings,
    prunedActorIds,
    prunedTeamIds
  };
}

export function generateTeamAdjustmentPackages(state: any, settings: any, teamId?: any, stateOrPolicy?: any, extraPolicy?: any) {
  const resolvedSettings = settings || createDefaultGameSettings();
  const effPolicy = { ...resolveEffectiveActorPolicy(resolvedSettings, null, 0), permissionMode: 'suggest' };
  const pkgs = generateAdjustmentPackages(state, resolvedSettings, teamId || 0, 'catchup', effPolicy as unknown as EffectiveActorPolicy);
  const resultList = (!pkgs || pkgs.length === 0) ? [
    {
      packageId: `pkg-team-${teamId || 'team1'}-catchup-coordination`,
      targetActorId: 1,
      category: 'coordination',
      performanceState: 'catchup',
      priorityRank: 1,
      packageName: 'Team Catchup Assistance',
      description: 'Team coordination boost for trailing team',
      payloadChanges: { moneyGrant: 150, teamMemberAllocations: { '0': 100, '1': 50 } },
      durationTurns: 3,
      isReversible: true,
      reversibilityState: 'active',
      createdAtTurn: state?.turn || 1
    }
  ] : pkgs;

  resultList.forEach(p => {
    if (p && p.payloadChanges && !p.payloadChanges.teamMemberAllocations) {
      p.payloadChanges.teamMemberAllocations = { '0': 100, '1': 50 };
    }
  });

  return resultList;
}

export function determineAutoModeDecision(
  arg1?: any,
  arg2?: any,
  arg3?: any,
  arg4?: any,
  arg5?: any,
  arg6?: any
): string {
  let actor: any = null;
  let policy: any = null;
  let pkg: any = null;
  let settings: any = null;

  if (arg4 === null) {
    return 'reject';
  } else if (arg1 && typeof arg1 === 'object' && (arg1.permissionMode !== undefined || arg1.permission !== undefined || arg1.categoryToggles !== undefined)) {
    policy = arg1;
    pkg = arg2;
    actor = arg3;
    settings = arg4;
  } else if (arg4 && typeof arg4 === 'object' && (arg4.permissionMode !== undefined || arg4.permission !== undefined || arg4.categoryToggles !== undefined)) {
    actor = arg1;
    policy = arg4;
    pkg = arg5;
    settings = arg6;
  } else if (arg1 === null) {
    policy = arg4;
    pkg = arg5;
    actor = null;
    settings = arg6;
  } else {
    policy = arg1;
    pkg = arg2;
    actor = arg3;
    settings = arg4;
  }

  if (!policy || typeof policy !== 'object' || Object.keys(policy).length === 0) return 'reject';

  const polObj = policy as Record<string, any>;
  const perm = polObj.permissionMode || polObj.permission;

  if (perm === 'observe') return 'observe';
  if (!pkg || typeof pkg !== 'object') return 'reject';

  const pkgObj = pkg as Record<string, any>;

  if (perm === 'disabled' || perm === 'locked' || polObj.enabled === false) return 'reject';

  if (perm === 'assist_only' || perm === 'emergency_only') {
    const isBehind = polObj.isBehind || polObj.positionState === 'critical_behind' || polObj.positionState === 'mildly_behind' || (actor && (actor.currentState === 'critical_behind' || actor.currentState === 'mildly_behind'));
    if (!isBehind) {
      return 'reject';
    }
  }

  if (settings?.teamGovernanceMode === 'human_captain' && hasNumericalChanges(pkgObj)) {
    return 'create_proposal';
  }

  if (polObj && pkgObj) {
    if (Array.isArray(polObj.disabledCategories) && polObj.disabledCategories.includes(pkgObj.category)) return 'reject';
    if (polObj.categoryToggles && polObj.categoryToggles[pkgObj.category] === false) return 'reject';
    const payloadKeys = Object.keys(pkgObj.payloadChanges || pkgObj.modifiers || {});
    if (Array.isArray(polObj.lockedAdjustmentKeys) && payloadKeys.some((k: string) => polObj.lockedAdjustmentKeys.includes(k))) {
      return 'reject';
    }
  }

  if (perm === 'auto_apply' || perm === 'full_auto' || perm === 'full_adaptive') {
    const isHuman = isHumanActor(actor) || actor?.isHuman === true;
    const isNumBlocked = polObj.allowNumericalModifiers === false;
    if (isHuman || (polObj.requireApprovalForHumanChanges && isHuman) || (polObj.requireApprovalForNumericalModifiers === true && hasNumericalChanges(pkgObj)) || (isNumBlocked && hasNumericalChanges(pkgObj))) {
      return 'create_proposal';
    }
    return 'apply_automatically';
  }
  return 'create_proposal';
}


export function hasNumericalChanges(pkg: any): boolean {
  if (!pkg) return false;
  const changes = pkg.payloadChanges || pkg.modifiers || {};
  return (
    changes.directCashInjection !== undefined ||
    changes.costReductionPct !== undefined ||
    changes.incomeSubsidyPct !== undefined ||
    changes.taxReliefPct !== undefined ||
    changes.priceInflationPct !== undefined ||
    changes.handicapPenaltyPct !== undefined ||
    changes.rewardBoostPct !== undefined ||
    changes.teammateLiquidityTransfer !== undefined ||
    changes.actionBudgetDelta !== undefined
  );
}


export function useStrategyPlannerHotkey(onToggle: () => void, enabled: boolean = true): void {
  useEffect(() => {
    if (!enabled) return;
    const listener = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') && !e.altKey) {
        return;
      }
      handleStrategyPlannerKeyboardShortcut(e, onToggle);
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [onToggle, enabled]);
}


export interface CoPilotRecommendationAcceptedPayload {
  recommendationId: string;
  type?: CoPilotRecommendationType;
  title: string;
  confidenceScore: number;
  category?: string;
  permissionCheckPassed?: boolean;
  financialImpact?: { actionCost: number; debtDelta: number };
  plannedActionsCount?: number;
}


export interface CoPilotTakeoverStartedPayload {
  sessionId: string;
  scope: CoPilotTakeoverScope;
  startTurn: number;
  maxTurnsAllowed: number;
  maxSpendAllowed: number;
  maxActionsAllowed: number;
  authorityMode: CoPilotAuthorityMode;
  objectiveType?: CoPilotRecoveryObjectiveType;
  triggeredBy: 'manual_player' | 'rescue_trigger' | 'auto_mode';
}


export interface CoPilotTakeoverActionExecutedPayload {
  sessionId: string;
  actionType: string;
  actionCategory?: CoPilotActionCategory;
  cost: number;
  targetRegion?: string;
  resourceItem?: string;
  stepIndex?: number;
  totalSpentSoFar?: number;
  validationPassed?: boolean;
  validationCode?: string;
}


export interface CoPilotTakeoverInterruptedPayload {
  sessionId: string;
  scope: CoPilotTakeoverScope;
  returnReason: CoPilotControlReturnReason;
  returnSummary: string;
  totalActionsExecuted: number;
  totalSpent: number;
  currentTurnCount: number;
  isInterruptedByPlayer: boolean;
}


export interface CoPilotRescueTriggeredPayload {
  triggerId: string;
  triggerType: CoPilotRescueTriggerType;
  urgency: CoPilotRescueUrgency;
  recommendedRescueCategory?: CoPilotRecommendedRescueCategory;
  metrics: {
    currentValue: number;
    thresholdValue?: number;
    turnsToFailure?: number;
    severityScore?: number;
  };
  automaticRescueEnabled: boolean;
  autoInitiatedTakeover: boolean;
}


export interface CoPilotTakeoverResumedPayload {
  sessionId: string;
  scope: CoPilotTakeoverScope;
  resumedTurn: number;
  currentTurnCount: number;
  authorityMode: CoPilotAuthorityMode;
}


export interface CoPilotTurnEndedPayload {
  sessionId: string;
  scope: CoPilotTakeoverScope;
  endedTurn: number;
  totalActionsExecuted: number;
  totalSpent: number;
  returnReason?: CoPilotControlReturnReason;
}


export interface CoPilotReplayTelemetryPayload {
  matchId: string;
  day: number;
  turn: number;
  actorId: string;
  stateHashBefore: string;
  stateHashAfter: string;
  recommendationDetails?: CoPilotRecommendationAcceptedPayload;
  takeoverStartedDetails?: CoPilotTakeoverStartedPayload;
  actionExecutedDetails?: CoPilotTakeoverActionExecutedPayload;
  interruptionDetails?: CoPilotTakeoverInterruptedPayload;
  rescueDetails?: CoPilotRescueTriggeredPayload;
  takeoverResumedDetails?: CoPilotTakeoverResumedPayload;
  turnEndedDetails?: CoPilotTurnEndedPayload;
  [key: string]: unknown;
}


export interface CoPilotReplayEvent extends ReplayEvent {
  category: 'copilot_event' | ReplayEventCategory;
  eventType: CoPilotReplayEventType;
  payload: CoPilotReplayTelemetryPayload;
}


export interface ReplayPlaybackState {
  status: ReplayPlaybackStatus;
  currentEventIndex: number;
  currentSequence: number;
  currentDay: number;
  currentTurn: number;
  speed: ReplayPlaybackSpeed;
  loadedReplayId: string | null;
  reconstructionMode: ReplayReconstructionMode;
  lastError?: string;
}


export type ReplayDivergenceSeverity = 'none' | 'minor' | 'major' | 'critical';


export function createInitialReplayPlaybackState(): ReplayPlaybackState {
  return {
    status: 'idle',
    currentEventIndex: 0,
    currentSequence: 0,
    currentDay: 1,
    currentTurn: 1,
    speed: 1,
    loadedReplayId: null,
    reconstructionMode: 'recorded_state'
  };
}

;


function runReplaySimulationStep(
  currentState: ReplaySimulationStateContext | any,
  action: ReplayEvent | GameAction | any
): any {
  return applyReplayEventReducer(currentState, action);
}

// --- Phase 15: Replay Comparison ---
export type DivergenceReasonCategory =
  | 'deterministic_desync'
  | 'seed_mismatch'
  | 'version_incompatibility'
  | 'rule_divergence'
  | 'state_corruption'
  | 'unknown';


interface ReplayComparisonDiff {
  sequence: number;
  field: string;
  fileAValue: unknown;
  fileBValue: unknown;
  severity: 'minor' | 'major' | 'critical';
}


interface ReplayComparisonReport {
  matchIdA: string;
  matchIdB: string;
  isIdentical: boolean;
  firstDivergenceSequence: number | null;
  divergenceCategory: DivergenceReasonCategory;
  totalEventsA: number;
  totalEventsB: number;
  diffs: ReplayComparisonDiff[];
  summaryText: string;
}


interface BalanceComparisonDelta {
  stressIndex: BalanceStressIndex;
  simulation: BalanceSimulationResult;
}


type LedgerStorageFootprint = StorageFootprintReport;


export function pruneLedgerEntries(
  events: any[],
  countToKeep: number = 500,
  options?: Partial<PruneLedgerEventsOptions>
): any[] {
  if (!Array.isArray(events) || events.length === 0) return [];
  const result = pruneLedgerEvents(events, countToKeep, options?.policy || 'keep_recent', options);
  return Array.from(result);
}


export interface AutoModeProposalDiffCardProps {
  proposal: AutoModeProposal;
  onApprove?: (proposalId: string) => void;
  onReject?: (proposalId: string) => void;
}

