// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.

export interface GameAssistantAdjustment {
  whatChanged: string;
  why: string;
  changedBy: string;
  duration: string;
  settingKey?: string;
  previousValue?: string;
  nextValue?: string;
}


export interface SettingsHubSearchItem {
  key: string;
  category: SmartSettingsCategory | string;
  label: string;
  description: string;
  tab: SettingsHubTabId | string;
  sectionId: string;
  tags: string[];
  keywords: string;
  minLevel?: SettingsExperienceLevel;
  isSmartManaged: boolean;
  isLocked?: boolean;
  isOverridden?: boolean;
  isSection?: boolean;
  fieldKeys?: string[];
  currentValue?: any;
  isChanged?: boolean;
  hasDependencyWarning?: boolean;
  hasConflict?: boolean;
  title?: string;
  sectionTitle?: string;
}


export interface ActionPointPolicyEntry {
  id: ActionPointActionId;
  label: string;
  description: string;
  category: ActionPointCategory;
  defaultCost: ActionPointCost;
  cost: ActionPointCost;
  consumeOn: 'attempt' | 'commit';
  allowOverride: boolean;
  appliesToHuman: boolean;
  appliesToAi: boolean;
}


export interface PendingActionPointRequest {
  requestId: string;
  actorId: string;
  teamId?: string;
  actionId: ActionPointActionId;
  source: string;
  configuredCost: number;
  remainingPoints: number;
  missingPoints: number;
  overrideCost: number;
  day: number;
  turn: number;
  payload: any;
}


export function resolveActionPointActor(actorOrId: any, state: any): any {
  if (!actorOrId) return state?.player;
  if (typeof actorOrId === 'string') {
    if (actorOrId === 'player' || actorOrId === state?.player?.id) return state?.player;
    if (actorOrId === 'ai' || actorOrId === state?.aiPlayer?.id) return state?.aiPlayer;
    if (state?.actors && state.actors[actorOrId]) return state.actors[actorOrId];
    return state?.player;
  }
  return actorOrId;
}


export function createPendingActionPointRequest(
  actor: any,
  actionId: ActionPointActionId,
  payload: any,
  settings: any,
  day: number = 1,
  turn: number = 1,
  source: string = 'gameplay'
): PendingActionPointRequest {
  const isAi = Boolean(actor?.isAi || actor?.kind === 'ai');
  const cost = getActionPointCost(actionId, settings, isAi);
  const remaining = getRemainingActionPoints(actor, settings);
  const missing = Math.max(0, cost - remaining);
  const overrideCost = calculateActionPointOverrideCost(actor, settings, actor?.overridesUsedToday || 0);

  return {
    requestId: `ap_req_${Date.now()}_${nextQueryNumber().toString(36)}`,
    actorId: actor?.id || 'player',
    teamId: actor?.teamId,
    actionId,
    source,
    configuredCost: cost,
    remainingPoints: remaining,
    missingPoints: missing,
    overrideCost,
    day,
    turn,
    payload
  };
}


// unknown eliminated
export type FlexibleGameState = ExtendedGameState;

export type FlexibleProfile = any;

export type GlobalExtendedGameState = any;

export type GlobalExtendedActorState = any;


export interface RegionData {
  id?: string;
  name: string;
  color?: string;
  challenges?: any[];
  position?: { x: number; y: number };
  description?: string;
  funFact?: string;
  isExternalTerritory?: boolean;
  [key: string]: any;
}


export interface ExpeditionBeatChoiceRequirements {
  minSupplies?: number;
  minMoney?: number;
  allowedConditions?: ActorConditionState[];
  requiredEquipment?: string[];
  requiredRelicIds?: string[];
  minStanding?: number;
  minLevel?: number;
  minStat?: { stat: 'strength' | 'charisma' | 'luck' | 'intelligence'; value: number };
  requiredRiskChoices?: ExpeditionRiskChoice[];
}


export function getExpeditionRunState(gameState: Partial<GameStateSnapshot> | any): ExpeditionRunState {
  if (!gameState) return createDefaultExpeditionRunState();
  const activeDict = gameState.activeExpeditions || {};
  const activeList: ExpeditionLog[] = Array.isArray(activeDict) ? activeDict : Object.values(activeDict);
  const activeRun = activeList.find(e => e && (e.status === 'exploring' || e.status === 'in_transit' || e.status === 'preparing')) || activeList[0] || null;
  return {
    active: Boolean(activeRun),
    mode: activeRun?.mode || 'standalone_solo',
    activeRun,
    history: activeList.filter(e => e && (e.status === 'completed' || e.status === 'aborted' || e.status === 'failed')),
    currentLeg: (activeRun?.currentLeg || 1) as 1 | 2 | 3,
    supplies: activeRun?.supplies ?? 100,
    hazardRisk: activeRun?.hazardRisk ?? 0,
    condition: activeRun?.condition || 'healthy',
    pendingBeat: activeRun?.pendingBeat || null,
  };
}


export function canSelectExpeditionChoice(
  choice: ExpeditionBeatChoice,
  actor: ActorState,
  exp: ExpeditionLog,
  gameState: CanonicalGameState
): { allowed: boolean; reason?: string } {
  const result = checkExpeditionBeatChoiceRequirements(gameState, actor.id || 'player', exp.id, choice);
  return {
    allowed: result.satisfied,
    reason: result.unmetReasons.join(' ')
  };
}


// Reducer Action Payloads
export type Phase4GameActionType =
  | 'accept_regional_contract'
  | 'progress_contract_objective'
  | 'deliver_contract_objectives'
  | 'complete_regional_contract'
  | 'cancel_regional_contract'
  | 'expire_regional_contracts'
  | 'start_infrastructure_project'
  | 'contribute_infrastructure_labor'
  | 'complete_infrastructure_project'
  | 'upgrade_regional_dev_level'
  | 'apply_regional_bonus';


export interface AcceptRegionalContractPayload {
  contractId: string;
}


export interface ProgressContractObjectivePayload {
  contractId: string;
  objectiveId: string;
  progressDelta: number;
}


export interface CompleteRegionalContractPayload {
  contractId: string;
}


export interface CancelRegionalContractPayload {
  contractId: string;
}


export interface StartInfrastructureProjectPayload {
  projectId: string;
  regionId: string;
}


export interface ContributeInfrastructureLaborPayload {
  projectId: string;
  capitalAmount?: number;
}


export interface UpgradeRegionalDevLevelPayload {
  regionId: string;
}


export type Phase5GameActionType =
  | 'start_expedition'
  | 'set_expedition_risk'
  | 'resolve_expedition_node'
  | 'advance_expedition_day'
  | 'equip_relic'
  | 'use_relic_ability'
  | 'abort_expedition'
  | 'start_narrative_story_leg'
  | 'advance_story_choice'
  | 'resolve_story_outcome'
  | 'resolve_expedition_beat_choice'
  | 'resolve_expedition_beat';


export interface LaunchExpeditionPayload {
  targetId: string;
  riskChoice: ExpeditionRiskChoice;
}


export interface SetExpeditionRiskPayload {
  expeditionLogId: string;
  newRiskChoice: ExpeditionRiskChoice;
}


export interface EquipRelicItemPayload {
  relicId: string;
  slot: RelicSlot;
}


export interface UseRelicAbilityPayload {
  relicId: string;
  targetRegionId?: string;
}


export type Phase6GameActionType =
  | 'create_replay_branch'
  | 'switch_active_timeline'
  | 'simulate_alternative_action'
  | 'compute_branch_delta'
  | 'prune_replay_branch'
  | 'merge_timeline_outcomes';


export interface CreateReplayBranchPayload {
  parentNodeId?: string;
  label: string;
  triggerReason: BranchTriggerReason;
}


export interface SwitchActiveTimelinePayload {
  timelineId: string;
  targetNodeId: string;
}


export interface SimulateAlternativeActionPayload {
  nodeId: string;
  alternativeAction: GameAction;
}


export interface ComputeBranchDeltaPayload {
  timelineAId: string;
  timelineBId: string;
}


// Phase 8: UI Components
export interface CustomScenarioBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveScenario: (scenarioConfig: any) => void;
  initialConfig?: any;
  existingScenarios?: any[];
}


export interface DebriefTimelineGraphData {
  turnNumbers: number[];
  playerMetrics: Record<string, number[]>;
  aiMetrics: Record<string, Record<string, number[]>>;
  milestoneEvents: {
    turn: number;
    label: string;
    category: 'combat' | 'economy' | 'governance' | 'achievement';
  }[];
}


export interface CrisisResolutionReportData {
  crisisId: string;
  crisisTitle: string;
  resolutionTurn: number;
  chosenOption: string;
  actorId: string;
  impactSummary: Record<string, number>;
  stabilityDelta: number;
}


export function isActorOnExpedition(actor: any): boolean {
  if (!actor) return false;
  if (isExternalTerritory(actor.currentRegion)) return true;
  if (actor.activeJourney && (isExternalTerritory(actor.activeJourney.destinationRegion) || isExternalTerritory(actor.activeJourney.originRegion))) return true;
  if ((actor.committedStayTurnsLeft ?? 0) > 0) return true;
  return false;
}


const updatePlayerPattern = (pattern: PlayerPattern, action: string, data: any): PlayerPattern => {
  const newPattern = { ...pattern };

  switch (action) {
    case 'sell':
      const resource = data.resource;
      newPattern.favoriteResources = {
        ...newPattern.favoriteResources,
        [resource]: (newPattern.favoriteResources[resource] || 0) + 1
      };
      break;

    case 'challenge':
      const challengeType = data.type;
      newPattern.preferredChallengeTypes = {
        ...newPattern.preferredChallengeTypes,
        [challengeType]: (newPattern.preferredChallengeTypes[challengeType] || 0) + 1
      };

      // Update average wager
      const currentAvg = newPattern.averageChallengeWager;
      const totalChallenges = Object.values(newPattern.preferredChallengeTypes).reduce((a: number, b: number) => a + b, 0);
      newPattern.averageChallengeWager = ((currentAvg * (totalChallenges - 1)) + data.wager) / totalChallenges;
      break;

    case 'travel':
      newPattern.recentTravel = [data.region, ...newPattern.recentTravel].slice(0, 10);
      break;

    case 'craft':
      newPattern.craftingFrequency += 1;
      break;
  }

  // Update risk profile based on average wager and challenge frequency
  if (newPattern.averageChallengeWager > 300) {
    newPattern.riskProfile = 'aggressive';
  } else if (newPattern.averageChallengeWager > 150) {
    newPattern.riskProfile = 'moderate';
  } else {
    newPattern.riskProfile = 'conservative';
  }

  return newPattern;
};

export function createDefaultScenarioV73State() {
  return {
    activeScenarioConfig: null as ScenarioDefinition | CustomScenarioConfig | null,
    scenarioOutcome: null as ScenarioOutcome | null,
    objectivesProgress: {} as Record<string, ScenarioObjectiveProgress>,
    selectedScenarioId: null as string | null
  };
}


export function canonicalStateFromCheckpoint(checkpoint: any): CanonicalGameState {
  if (checkpoint?.fullStateSnapshot) {
    return canonicalStateFromSave(checkpoint.fullStateSnapshot);
  }
  const day = checkpoint?.day || 1;
  const turn = checkpoint?.turn || 1;
  const canonical = canonicalStateFromLiveRuntime({
    day,
    turn,
    turnCounter: turn,
    match: { matchId: checkpoint?.id || 'checkpoint_match', day, turn }
  });
  if (checkpoint?.expectedState?.moneyByTeam) {
    for (const tId in checkpoint.expectedState.moneyByTeam) {
      if (canonical.teamsById[tId]) {
        canonical.teamsById[tId].treasury.balance = checkpoint.expectedState.moneyByTeam[tId];
      }
    }
  }
  return canonical;
}

