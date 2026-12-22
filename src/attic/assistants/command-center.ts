// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.

/**
 * Executes 10-Point Action Validation Pass for Co-Pilot takeover actions.
 */
export const validateCoPilotActionSafeguards = validateTakeoverActionWith10PointPass;


export function formatPackageDescription(pkg: AutoModeAdjustmentPackage | Partial<AutoModeAdjustmentPackage>): string {
  if (!pkg) return '';
  const desc = pkg.description || pkg.packageName || '';
  const payload = pkg.payloadChanges || {};
  const formattedParts: string[] = [];

  if (payload.costReductionPct !== undefined) {
    formattedParts.push(`Cost Reduction: ${formatPercentage(payload.costReductionPct, true)}`);
  }
  if (payload.incomeSubsidyPct !== undefined) {
    formattedParts.push(`Income Subsidy: ${formatPercentage(payload.incomeSubsidyPct, true)}`);
  }
  if (payload.taxReliefPct !== undefined) {
    formattedParts.push(`Tax Relief: ${formatPercentage(payload.taxReliefPct, true)}`);
  }
  if (payload.priceInflationPct !== undefined) {
    formattedParts.push(`Price Inflation: ${formatPercentage(payload.priceInflationPct, true)}`);
  }
  if (payload.handicapPenaltyPct !== undefined) {
    formattedParts.push(`Handicap Penalty: ${formatPercentage(payload.handicapPenaltyPct, true)}`);
  }
  if (payload.rewardBoostPct !== undefined) {
    formattedParts.push(`Reward Boost: ${formatPercentage(payload.rewardBoostPct, true)}`);
  }
  if (payload.diceFavorabilityBonus !== undefined) {
    formattedParts.push(`Dice Favorability: ${formatPercentage(payload.diceFavorabilityBonus, true)}`);
  }
  if (payload.luckMitigationMinFloor !== undefined) {
    formattedParts.push(`RNG Floor: ${formatPercentage(payload.luckMitigationMinFloor, false)}`);
  }

  if (formattedParts.length > 0) {
    return `${desc} (${formattedParts.join(', ')})`;
  }
  return desc;
}


export function rankToPermissionMode(rank: number): AutoModePermission {
  switch (rank) {
    case 0:
      return 'locked';
    case 1:
      return 'observe';
    case 2:
      return 'recommend';
    case 3:
      return 'assist_only';
    case 4:
      return 'full_adaptive';
    default:
      return 'recommend';
  }
}


export function getAllActorIds(gameState?: ExtendedGameState | GameState | any): (string | number)[] {
  if (!gameState) return [0, 1, 2, 3, 4];
  if (gameState.actorsById && Object.keys(gameState.actorsById).length > 0) {
    const keys = Object.keys(gameState.actorsById);
    const numericKeys = keys.filter(k => !isNaN(Number(k)));
    return numericKeys.length > 0 ? numericKeys : keys;
  }
  const ids: (string | number)[] = [];
  if (gameState.player) ids.push(gameState.player.id ?? 0);
  if (gameState.aiPlayer) ids.push(gameState.aiPlayer.id ?? 1);
  return ids.length > 0 ? ids : [0, 1, 2, 3, 4];
}


/**
 * Unified package status query helper. Looks up package record in activePackages,
 * appliedPackageHistory, or rollbackHistory and returns its current status.
 */
export function getAutoModePackageStatus(
  gameState: GameState | ExtendedGameState,
  packageIdOrRecordId: string
): any {
  const extState = gameState as ExtendedGameState;
  const runtime = extState?.autoModeRuntime;
  if (!runtime) return undefined;

  const record = (runtime.rollbackHistory || []).find(r => r.id === packageIdOrRecordId || r.packageId === packageIdOrRecordId) ||
                 (runtime.activePackages || []).find(r => r.id === packageIdOrRecordId || r.packageId === packageIdOrRecordId) ||
                 (runtime.appliedPackageHistory || []).find(r => r.id === packageIdOrRecordId || r.packageId === packageIdOrRecordId);

  return (record?.status || record?.reversibilityState) as unknown as AutoModeObservationWindow;
}


export const dismissAutoModeProposal = handleDismissProposal;

export const snoozeAutoModeProposal = handleSnoozeProposal;


export const rollbackAdjustmentRecord: typeof rollbackAdjustmentPackage = rollbackAdjustmentPackage;

export const tickAdjustmentDurations: typeof tickAutoModeAdjustmentDurations = tickAutoModeAdjustmentDurations;

export const getEffectiveActorPolicy = resolveEffectiveActorPolicy;

export function generateAutoModePackagesForActor(
  gameState: ExtendedGameState,
  settings: GameSettingsState,
  actorId: string,
  state: AutoModePerformanceState,
  policy: ActorAutoModePolicy
): AutoModeAdjustmentPackage[] {
  return generateAdjustmentPackages(gameState, settings, actorId, state, resolveEffectiveActorPolicy(settings, undefined, policy));
}

export function validateAutoModeActionAgainstPolicy(policy: EffectiveActorPolicy | ActorAutoModePolicy, category: AutoModeCategory): boolean {
  const disabled = policy.disabledCategories || [];
  if (disabled.includes(category)) return false;
  const toggles: Partial<Record<AutoModeCategory, boolean>> = policy.categoryToggles || {};
  return toggles[category] ?? true;
}

export function resolveEffectiveHysteresisThresholds(settings?: GameSettingsState): AutoModeHysteresisThresholds {
  return settings?.autoModeSettings?.hysteresisThresholds || {
    strugglingMax: 15,
    criticalBehindMax: 25,
    farBehindMax: 40,
    slightlyBehindMax: 48,
    balancedMax: 52,
    slightlyAheadMax: 60,
    farAheadMax: 75,
    dominantMin: 76
  };
}

export function calculateEconomicPositionScore(state: GameState, settings: GameSettingsState, actorId: string): number {
  const comps = evaluateCompetitivePositionScore(state, settings, actorId).components;
  return comps.economy ?? comps.economicPower ?? 50;
}

export function calculateTerritorialPositionScore(state: GameState, settings: GameSettingsState, actorId: string): number {
  const comps = evaluateCompetitivePositionScore(state, settings, actorId).components;
  return comps.regionalControl ?? comps.territoryControl ?? 50;
}

export function calculateMilitaryPositionScore(state: GameState, settings: GameSettingsState, actorId: string): number {
  const comps = evaluateCompetitivePositionScore(state, settings, actorId).components;
  return comps.momentum ?? comps.militaryDominance ?? 50;
}

export function calculateCardTechPositionScore(state: GameState, settings: GameSettingsState, actorId: string): number {
  const comps = evaluateCompetitivePositionScore(state, settings, actorId).components;
  return comps.progression ?? comps.techDevelopment ?? 50;
}


export const resetAutoModeRuntime = cleanResetAutoModeRuntime;

export const cleanDisableAutoModeRuntime = cleanResetAutoModeRuntime;


// Exported aliases & helpers for Phase 1-3
export const validateCustomScenarioConfig = validateCustomScenario;

export const PRESET_STORY_DECISIONS = PRESET_CAMPAIGN_CHAPTERS.flatMap(c => c.storyDecisions);


export function evaluateTurnMasterSwitches(gameState: GameStateSnapshot, settings?: GameSettingsState): GameStateSnapshot {
  let nextState: GameStateSnapshot = gameState;
  const currentSettings = settings || (gameState as ExtendedGameState).gameSettings;
  if (currentSettings?.dynamicCrisisChainsEnabled) {
    nextState = evaluateTurnCrisisChains(nextState, currentSettings);
  }
  if (currentSettings?.narrativeEngineEnabled) {
    nextState = evaluateNarrativeDecisions(nextState);
  }
  if (currentSettings?.campaignEngineEnabled) {
    nextState = evaluateCampaignChapterProgression(nextState);
  }
  return nextState;
}


export function calculateNationalPublicStability(
  stabilityState: PublicStabilityState,
  crisisChainState?: CrisisChainState
): number {
  const regions = Object.values(stabilityState.regionalStability || {});
  if (regions.length === 0) return stabilityState.nationalStability;

  const avgRegional = regions.reduce((sum, val) => sum + val, 0) / regions.length;
  const activeCrises = crisisChainState?.activeCrisisChains?.filter((c: CrisisChain) => c.status === 'active')?.length || 0;
  const penalty = activeCrises * 5;

  return Math.min(100, Math.max(0, Math.round(avgRegional - penalty)));
}

export function calculateEffectiveStandingGain(
  baseStandingDelta: number,
  actor: any,
  regionId: string,
  gameState: any
): number {
  if (baseStandingDelta <= 0) return baseStandingDelta;
  let multiplier = 1.0;

  if (actor?.equippedRelics) {
    Object.values(actor.equippedRelics).forEach((relic: any) => {
      if (relic && Array.isArray(relic.passiveEffects)) {
        relic.passiveEffects.forEach((eff: RelicPassiveEffect) => {
          if (eff.statKey === 'standing_gain_multiplier') {
            multiplier += eff.modifierValue;
          }
        });
      }
    });
  }

  if (gameState?.infrastructureProjects) {
    Object.values(gameState.infrastructureProjects).forEach((proj: any) => {
      if ((proj.status === 'active' || proj.status === 'upgraded') && (proj.regionId === regionId || proj.providedBonuses?.some((b: any) => b.targetScope === 'national'))) {
        proj.providedBonuses?.forEach((eff: InfrastructureBonusEffect) => {
          if (eff.type === 'standing_multiplier') {
            multiplier += eff.magnitude;
          }
        });
      }
    });
  }

  return Math.round(baseStandingDelta * multiplier);
}


export function getEffectiveTradeAndTravelDiscounts(
  actor: any,
  regionId: string,
  gameState: any
): { travelDiscount: number; tradeDiscount: number } {
  let travelDiscount = 0;
  let tradeDiscount = 0;

  if (actor?.equippedRelics) {
    Object.values(actor.equippedRelics).forEach((relic: any) => {
      relic?.passiveEffects?.forEach((eff: RelicPassiveEffect) => {
        if (eff.statKey === 'travel_cost_discount') travelDiscount += eff.modifierValue;
      });
    });
  }

  if (gameState?.infrastructureProjects) {
    Object.values(gameState.infrastructureProjects).forEach((proj: any) => {
      if (proj.status === 'active' || proj.status === 'upgraded') {
        proj.providedBonuses?.forEach((eff: InfrastructureBonusEffect) => {
          if (eff.type === 'travel_cost_reduction') travelDiscount += eff.magnitude;
          if (eff.type === 'trade_discount') tradeDiscount += eff.magnitude;
        });
      }
    });
  }

  return {
    travelDiscount: Math.min(0.75, travelDiscount),
    tradeDiscount: Math.min(0.50, tradeDiscount)
  };
}


/**
 * Candidate Comparison Matrix
 * Compares two strategy plans, generating score differences, profit deltas,
 * turn deltas, risk deltas, trade-off analysis, and strategic recommendation.
 */
export function compareStrategyPlans(
  planA: StrategyPlan,
  planB: StrategyPlan,
  candidateSetId: string = ''
): StrategyPlanComparison {
  const scoreDiff = Math.round((planA.score.totalScore - planB.score.totalScore) * 100) / 100;
  const profitDiff = (planA.totalEstimatedProfit ?? 0) - (planB.totalEstimatedProfit ?? 0);
  const turnDiff = (planA.totalExpectedTurns ?? 1) - (planB.totalExpectedTurns ?? 1);

  const avgRiskA = planA.score.breakdown.riskScore ? (100 - planA.score.breakdown.riskScore) / 100 : 0.2;
  const avgRiskB = planB.score.breakdown.riskScore ? (100 - planB.score.breakdown.riskScore) / 100 : 0.2;
  const riskDiff = Math.round((avgRiskA - avgRiskB) * 100) / 100;

  const tradeOffs: string[] = [];

  if (scoreDiff > 0) {
    tradeOffs.push(`Plan A (${planA.title}) has a higher composite score by +${scoreDiff} points.`);
  } else if (scoreDiff < 0) {
    tradeOffs.push(`Plan B (${planB.title}) has a higher composite score by +${Math.abs(scoreDiff)} points.`);
  } else {
    tradeOffs.push(`Plan A and Plan B have identical composite scores (${planA.score.totalScore}).`);
  }

  if (profitDiff > 0) {
    tradeOffs.push(`Plan A generates $${profitDiff} more profit than Plan B.`);
  } else if (profitDiff < 0) {
    tradeOffs.push(`Plan B generates $${Math.abs(profitDiff)} more profit than Plan A.`);
  } else {
    tradeOffs.push(`Both plans offer identical estimated profit ($${planA.totalEstimatedProfit}).`);
  }

  if (turnDiff < 0) {
    tradeOffs.push(`Plan A is faster by ${Math.abs(turnDiff)} turn(s).`);
  } else if (turnDiff > 0) {
    tradeOffs.push(`Plan B is faster by ${turnDiff} turn(s).`);
  } else {
    tradeOffs.push(`Both plans require the same duration (${planA.totalExpectedTurns} turns).`);
  }

  if (riskDiff < 0) {
    tradeOffs.push(`Plan A carries lower risk profile than Plan B.`);
  } else if (riskDiff > 0) {
    tradeOffs.push(`Plan B carries lower risk profile than Plan A.`);
  } else {
    tradeOffs.push(`Both plans carry comparable risk profiles.`);
  }

  let recommendation = '';
  if (scoreDiff > 5) {
    recommendation = `Strongly recommend Plan A ('${planA.title}') due to superior multi-dimensional performance (+${scoreDiff} total score diff).`;
  } else if (scoreDiff < -5) {
    recommendation = `Strongly recommend Plan B ('${planB.title}') due to superior multi-dimensional performance (+${Math.abs(scoreDiff)} total score diff).`;
  } else if (profitDiff > 200 && turnDiff <= 0) {
    recommendation = `Recommend Plan A ('${planA.title}') for higher profitability ($${profitDiff} extra profit) without turn delay.`;
  } else if (profitDiff < -200 && turnDiff >= 0) {
    recommendation = `Recommend Plan B ('${planB.title}') for higher profitability ($${Math.abs(profitDiff)} extra profit) without turn delay.`;
  } else if (planA.score.riskScore > planB.score.riskScore + 15) {
    recommendation = `Recommend Plan A ('${planA.title}') for significantly better risk containment.`;
  } else if (planB.score.riskScore > planA.score.riskScore + 15) {
    recommendation = `Recommend Plan B ('${planB.title}') for significantly better risk containment.`;
  } else {
    recommendation = scoreDiff >= 0
      ? `Slightly prefer Plan A ('${planA.title}') based on overall balanced score (${planA.score.totalScore} vs ${planB.score.totalScore}).`
      : `Slightly prefer Plan B ('${planB.title}') based on overall balanced score (${planB.score.totalScore} vs ${planA.score.totalScore}).`;
  }

  return {
    candidateSetId,
    planIdA: planA.id,
    planIdB: planB.id,
    scoreDifference: scoreDiff,
    profitDifference: profitDiff,
    turnDifference: turnDiff,
    riskDifference: riskDiff,
    recommendation,
    tradeOffs,
  };
}


export const generateStrategyCandidatePlans = generateCandidatePlans;


export type StrategyPlannerEventType =
  | 'plan_created'
  | 'plan_activated'
  | 'action_executed'
  | 'deviation_detected'
  | 'replan_proposed'
  | 'replan_accepted'
  | 'plan_completed';


/**
 * Votes on a pending team strategy proposal and updates approval/rejection status.
 */
export function voteStrategyTeamProposal(
  proposalId: string,
  voterActorId: string,
  vote: 'yes' | 'no' | 'abstain',
  state: any
): { proposal: StrategyTeamProposal; newState: any } {
  if (!proposalId || !voterActorId || !state) {
    throw new Error('Invalid arguments to voteStrategyTeamProposal');
  }

  let newState: any;
  try {
    newState = JSON.parse(JSON.stringify(state));
  } catch {
    newState = { ...state };
  }

  const plannerState: StrategyPlannerState = sanitizeStrategyPlannerState(
    newState.strategyPlannerState || newState.gameSettings?.strategyPlannerState
  );

  const proposalList = plannerState.teamProposals || [];
  const proposal = proposalList.find(p => p.id === proposalId || p.proposalId === proposalId);

  if (!proposal) {
    throw new Error(`Proposal '${proposalId}' not found`);
  }

  proposal.votes[voterActorId] = vote;

  const teamId = proposal.teamId;
  const teamMembers = newState.playerTeam?.members || newState.players?.filter((p: any) => p.teamId === teamId || !p.teamId) || [{ id: proposal.proposerActorId }];
  const memberCount = Math.max(1, teamMembers.length);

  const yesVotes = Object.values(proposal.votes).filter(v => v === 'yes').length;
  const noVotes = Object.values(proposal.votes).filter(v => v === 'no').length;

  proposal.votesFor = yesVotes;
  proposal.votesAgainst = noVotes;

  const mode = (proposal.governanceMode || 'LEADER_DECIDES').toUpperCase();

  if (mode.includes('CONSENSUS')) {
    if (noVotes > 0) {
      proposal.status = 'rejected';
    } else if (yesVotes >= memberCount) {
      proposal.status = 'approved';
    }
  } else if (mode.includes('LEADER') || mode.includes('CAPTAIN')) {
    const leaderId = newState.playerTeam?.leaderId || proposal.proposerActorId;
    if (proposal.votes[leaderId] === 'yes') {
      proposal.status = 'approved';
    } else if (proposal.votes[leaderId] === 'no') {
      proposal.status = 'rejected';
    }
  } else {
    if (yesVotes > memberCount / 2) {
      proposal.status = 'approved';
    } else if (noVotes >= memberCount / 2) {
      proposal.status = 'rejected';
    }
  }

  if (proposal.status === 'approved') {
    const activePlan: StrategyPlan = {
      ...JSON.parse(JSON.stringify(proposal.plan)),
      status: 'active',
    };
    plannerState.activePlan = activePlan;
    plannerState.activeObjective = activePlan.objective;
    plannerState.teamAssignments = proposal.teamAssignments;

    dispatchStrategyPlannerLedgerEvent(
      'replan_accepted',
      {
        proposalId,
        voterActorId,
        yesVotes,
        noVotes,
        title: proposal.plan.title,
        planId: proposal.plan.id,
      },
      newState
    );

    recordStrategyPlannerReplayEvent('replan_accepted', { proposalId, voterActorId, yesVotes, noVotes, planId: proposal.plan.id }, newState);
  }

  newState.strategyPlannerState = plannerState;
  if (newState.gameSettings) {
    newState.gameSettings.strategyPlannerState = plannerState;
  }

  return { proposal, newState };
}


export function executeStrategyPlannerCoPilotTurn(
  state: any,
  options?: { mode?: CoPilotAuthorityMode; autoApproveCheckpoint?: boolean }
): {
  executedSteps: number;
  pausedAtCheckpoint: boolean;
  checkpointReason?: string;
  executionResults?: CoPilotActionExecutionResult[];
  newState: any;
} {
  let currentState = state;
  let executedSteps = 0;
  const executionResults: CoPilotActionExecutionResult[] = [];

  while (true) {
    const res = executeStrategyPlannerCoPilotStep(currentState, options);
    currentState = res.newState;
    if (res.executionResult) {
      executionResults.push(res.executionResult);
    }

    if (res.pausedAtCheckpoint) {
      return {
        executedSteps,
        pausedAtCheckpoint: true,
        checkpointReason: res.checkpointReason,
        executionResults,
        newState: currentState,
      };
    }

    if (!res.executed) {
      break;
    }

    executedSteps++;
  }

  return {
    executedSteps,
    pausedAtCheckpoint: false,
    executionResults,
    newState: currentState,
  };
}

