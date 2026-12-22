// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.

// Replanning stage: a pure yes/no over whether to discard an in-progress multi-step plan and
// build fresh this turn — the actual continuation/discard mechanics reuse AE9's own
// aiPlannerActivePlanRef machinery once this is wired into a real execution engine; this function
// only answers the policy question.
const shouldReplanAiAlgorithm = (config: AiAlgorithmReplanningConfig | null): boolean => {
  return Boolean(config?.replanEveryTurn);
};

function extractNumericField(obj: unknown, path: string | string[], fallback: number = 0): number {
  if (!obj || (typeof obj !== 'object' && typeof obj !== 'function')) return fallback;
  const keys = Array.isArray(path) ? path : path.split('.');
  let current: any = obj;
  for (const k of keys) {
    if (current && typeof current === 'object' && k in current) {
      current = current[k];
    } else {
      return fallback;
    }
  }
  const num = Number(current);
  return isNaN(num) ? fallback : num;
}


export const AutoModeProposalDiffCard: React.FC<AutoModeProposalDiffCardProps> = React.memo(({
  proposal,
  onApprove,
  onReject
}) => {
  if (!proposal) {
    return null;
  }
  const pkg = proposal.proposedPackage || {
    packageName: proposal.title,
    description: proposal.description,
    payloadChanges: (proposal.payload as AutoModePayloadChanges) || {}
  };
  const payload = pkg.payloadChanges || {};
  const prev = proposal.previousValues || {};

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg p-5 shadow-xl text-slate-100 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <span className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">{proposal.category} Adjustment</span>
          <h3 className="text-lg font-bold text-white">{proposal.title || pkg.packageName || `Proposal #${proposal.id}`}</h3>
        </div>
        <div className="flex items-center space-x-2">
          <span className={`px-2.5 py-1 text-xs rounded-full font-medium border uppercase ${
            proposal.status === 'approved' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
            proposal.status === 'rejected' ? 'bg-red-500/20 text-red-300 border-red-500/30' :
            'bg-amber-500/20 text-amber-300 border-amber-500/30'
          }`}>
            {proposal.status}
          </span>
          {proposal.performanceState && (
            <span className="px-2.5 py-1 text-xs rounded-full font-medium bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              {proposal.performanceState}
            </span>
          )}
        </div>
      </div>

      <div className="bg-slate-800/80 border-l-4 border-emerald-500 p-3 rounded-r text-sm text-slate-200">
        <p className="font-semibold text-emerald-400 text-xs uppercase mb-1">AI Rationale</p>
        <p className="italic">{proposal.rationale || proposal.description || pkg.description || 'No rationale provided.'}</p>
      </div>

      <div className="space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Proposed Adjustments (Before → After)</h4>
        <div className="grid grid-cols-1 gap-2">
          {payload.aiStrategyPreset && (
            <div className="flex items-center justify-between bg-slate-800/50 p-2.5 rounded text-sm">
              <span className="text-slate-300 font-medium">AI Strategy Posture</span>
              <div className="flex items-center space-x-2">
                <span className="line-through text-slate-500">{String(prev.aiStrategyPreset || 'balanced')}</span>
                <span className="text-slate-400">→</span>
                <span className="font-bold text-emerald-400">{payload.aiStrategyPreset}</span>
              </div>
            </div>
          )}

          {payload.directCashInjection !== undefined && (
            <div className="flex items-center justify-between bg-slate-800/50 p-2.5 rounded text-sm">
              <span className="text-slate-300 font-medium">Direct Cash Injection</span>
              <div className="flex items-center space-x-2">
                <span className="line-through text-slate-500">${Number(prev.money || 0).toLocaleString('en-AU')}</span>
                <span className="text-slate-400">→</span>
                <span className="font-bold text-emerald-400">
                  ${(Number(prev.money || 0) + payload.directCashInjection).toLocaleString('en-AU')} (+${payload.directCashInjection.toLocaleString('en-AU')})
                </span>
              </div>
            </div>
          )}

          {payload.actionBudgetDelta !== undefined && (
            <div className="flex items-center justify-between bg-slate-800/50 p-2.5 rounded text-sm">
              <span className="text-slate-300 font-medium">Action Budget Delta</span>
              <div className="flex items-center space-x-2">
                <span className="line-through text-slate-500">{Number(prev.maxActionsPerTurn || 3)} actions</span>
                <span className="text-slate-400">→</span>
                <span className="font-bold text-emerald-400">
                  {Number(prev.maxActionsPerTurn || 3) + payload.actionBudgetDelta} actions ({payload.actionBudgetDelta >= 0 ? `+${payload.actionBudgetDelta}` : payload.actionBudgetDelta})
                </span>
              </div>
            </div>
          )}

          {payload.costReductionPct !== undefined && (
            <div className="flex items-center justify-between bg-slate-800/50 p-2.5 rounded text-sm">
              <span className="text-slate-300 font-medium">Purchase Cost Reduction</span>
              <div className="flex items-center space-x-2">
                <span className="line-through text-slate-500">{Math.round(Number(prev.costReductionPct || 0) * 100)}%</span>
                <span className="text-slate-400">→</span>
                <span className="font-bold text-emerald-400">
                  {Math.round((Number(prev.costReductionPct || 0) + payload.costReductionPct) * 100)}% (+{Math.round(payload.costReductionPct * 100)}%)
                </span>
              </div>
            </div>
          )}

          {payload.incomeSubsidyPct !== undefined && (
            <div className="flex items-center justify-between bg-slate-800/50 p-2.5 rounded text-sm">
              <span className="text-slate-300 font-medium">Income Subsidy</span>
              <div className="flex items-center space-x-2">
                <span className="line-through text-slate-500">{Math.round(Number(prev.incomeSubsidyPct || 0) * 100)}%</span>
                <span className="text-slate-400">→</span>
                <span className="font-bold text-emerald-400">
                  +{Math.round(payload.incomeSubsidyPct * 100)}%
                </span>
              </div>
            </div>
          )}

          {payload.taxReliefPct !== undefined && (
            <div className="flex items-center justify-between bg-slate-800/50 p-2.5 rounded text-sm">
              <span className="text-slate-300 font-medium">Tax Relief</span>
              <div className="flex items-center space-x-2">
                <span className="line-through text-slate-500">{Math.round(Number(prev.taxReliefPct || 0) * 100)}%</span>
                <span className="text-slate-400">→</span>
                <span className="font-bold text-emerald-400">
                  -{Math.round(payload.taxReliefPct * 100)}% Tax
                </span>
              </div>
            </div>
          )}

          {payload.priceInflationPct !== undefined && (
            <div className="flex items-center justify-between bg-slate-800/50 p-2.5 rounded text-sm">
              <span className="text-slate-300 font-medium">Price Inflation (Penalty)</span>
              <div className="flex items-center space-x-2">
                <span className="line-through text-slate-500">{Math.round(Number(prev.priceInflationPct || 0) * 100)}%</span>
                <span className="text-slate-400">→</span>
                <span className="font-bold text-amber-400">
                  +{Math.round(payload.priceInflationPct * 100)}% Cost
                </span>
              </div>
            </div>
          )}

          {payload.handicapPenaltyPct !== undefined && (
            <div className="flex items-center justify-between bg-slate-800/50 p-2.5 rounded text-sm">
              <span className="text-slate-300 font-medium">Handicap Yield Penalty</span>
              <div className="flex items-center space-x-2">
                <span className="line-through text-slate-500">{Math.round(Number(prev.handicapPenaltyPct || 0) * 100)}%</span>
                <span className="text-slate-400">→</span>
                <span className="font-bold text-amber-400">
                  -{Math.round(payload.handicapPenaltyPct * 100)}% Yield
                </span>
              </div>
            </div>
          )}

          {payload.rewardBoostPct !== undefined && (
            <div className="flex items-center justify-between bg-slate-800/50 p-2.5 rounded text-sm">
              <span className="text-slate-300 font-medium">Contract Reward Boost</span>
              <div className="flex items-center space-x-2">
                <span className="line-through text-slate-500">{Math.round(Number(prev.rewardBoostPct || 0) * 100)}%</span>
                <span className="text-slate-400">→</span>
                <span className="font-bold text-emerald-400">
                  +{Math.round(payload.rewardBoostPct * 100)}% Rewards
                </span>
              </div>
            </div>
          )}

          {payload.diceFavorabilityBonus !== undefined && (
            <div className="flex items-center justify-between bg-slate-800/50 p-2.5 rounded text-sm">
              <span className="text-slate-300 font-medium">Dice Favorability Bonus</span>
              <div className="flex items-center space-x-2">
                <span className="line-through text-slate-500">{Math.round(Number(prev.diceFavorabilityBonus || 0) * 100)}%</span>
                <span className="text-slate-400">→</span>
                <span className="font-bold text-emerald-400">
                  +{Math.round(payload.diceFavorabilityBonus * 100)}% Success Chance
                </span>
              </div>
            </div>
          )}

          {payload.luckMitigationMinFloor !== undefined && (
            <div className="flex items-center justify-between bg-slate-800/50 p-2.5 rounded text-sm">
              <span className="text-slate-300 font-medium">RNG Protection Floor</span>
              <div className="flex items-center space-x-2">
                <span className="line-through text-slate-500">{Math.round(Number(prev.luckMitigationMinFloor || 0) * 100)}%</span>
                <span className="text-slate-400">→</span>
                <span className="font-bold text-emerald-400">{Math.round(payload.luckMitigationMinFloor * 100)}% Floor</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {proposal.status === 'pending' && (onApprove || onReject) && (
        <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
          {onReject && (
            <button
              type="button"
              aria-label={`Reject proposal ${proposal.title || pkg.packageName || proposal.id}`}
              onClick={() => onReject(proposal.id)}
              className="px-4 py-2 text-sm font-semibold rounded-md text-red-400 bg-red-950/40 border border-red-800 hover:bg-red-900/60 transition-colors"
            >
              Reject Proposal
            </button>
          )}
          {onApprove && (
            <button
              type="button"
              aria-label={`Approve and apply proposal ${proposal.title || pkg.packageName || proposal.id}`}
              onClick={() => onApprove(proposal.id)}
              className="px-4 py-2 text-sm font-semibold rounded-md text-slate-950 bg-emerald-400 hover:bg-emerald-300 shadow-md transition-colors"
            >
              Approve & Apply
            </button>
          )}
        </div>
      )}
    </div>
  );
});

export interface BatchSimConfig {
  matchCount: number;
  maxTurnsPerMatch: number;
  initialSettings: GameSettingsState;
  seedOffset: number;
  parallelMode?: boolean;
}


export interface EconomicGrowthCurve {
  turn: number;
  avgPlayerMoney: number;
  avgAiMoney: number;
  avgTreasuryMoney: number;
  avgTreasury?: number;
  avgNetWorth?: number;
  minNetWorth?: number;
  maxNetWorth?: number;
}


interface SingleMatchSimResult {
  matchId: string | number;
  seed: number;
  winner: 'team_player' | 'team_opponent' | 'tie';
  winnerId: string | null;
  winnerTeamId: string | null;
  turns: number;
  durationTurns: number;
  durationDays: number;
  finalPlayerMoney: number;
  finalAiMoney: number;
  finalTreasuryMoney: number;
  eventsCount: number;
  turnHashes: string[];
  finalStateHash: string;
  ledgerIntegrityHash: string;
  economicTrajectory: Array<{ turn: number; treasury: number; netWorth: number }>;
  actionCounts: Record<string, number>;
  challenges: { attempted: number; won: number; lost: number; totalWager: number };
  auditorIncidents: Record<string, number>;
}


export interface BatchSimOptions {
  seedStart?: number;
  maxTurnsPerMatch?: number;
  chunkSize?: number;
  onProgress?: (completed: number, total: number) => void;
}


export interface BatchSimResult {
  config: BatchSimConfig;
  totalMatches: number;
  completedMatches: number;
  failedMatches: number;
  totalMatchesRun: number;
  playerWinRate: number;
  aiWinRate: number;
  drawRate: number;
  avgTurnsPerMatch: number;
  winRates: {
    teamPlayerWins: number;
    teamOpponentWins: number;
    ties: number;
    teamPlayerWinRate: number;
    teamOpponentWinRate: number;
  };
  turnStats: {
    minTurns: number;
    maxTurns: number;
    avgTurns: number;
    medianTurns: number;
    stdDevTurns: number;
  };
  growthCurves: EconomicGrowthCurve[];
  matchResults: SingleMatchSimResult[];
  results?: SingleMatchSimResult[];
  executionTimeMs: number;
  simulationErrors?: unknown[];
  economicGrowth?: unknown;
}


export interface AbTestConfig {
  matchCount: number;
  baselineConfig: GameSettingsState;
  candidateConfig: GameSettingsState;
  seed: number;
  gameMode?: GameModeSelection;
  maxTurnsPerMatch?: number;
  onProgress?: (completedPairedMatches: number, total: number) => void;
}


export interface MetricShift {
  baselineValue: number;
  candidateValue: number;
  absoluteDelta: number;
  percentageChange: number;
  statisticallySignificant: boolean;
}


export interface AbTestResult {
  config: AbTestConfig;
  totalPairedMatches: number;
  seed: number;
  executionTimeMs: number;
  winRateShift: {
    baselineTeamPlayerWinRate: number;
    candidateTeamPlayerWinRate: number;
    winRateDelta: number;
    shiftSummary: string;
  };
  economicDivergence: {
    baselineAvgPlayerMoney: number;
    candidateAvgPlayerMoney: number;
    moneyDelta: number;
  };
  metricShifts: Record<string, MetricShift>;
  conclusion: string;
}


export function executeSingleHeadlessMatch(
  matchIdInput: number | string,
  configOrSettings?: unknown,
  seedInput?: number,
  gameMode?: string,
  maxTurns?: number
): SingleMatchSimResult {
  const seed = seedInput ?? (typeof matchIdInput === 'number' && matchIdInput > 100 ? matchIdInput : 1000);
  const matchId = matchIdInput;
  const simMaxTurns = maxTurns ?? 50;

  setRngMasterSeed(seed, true);
  const simCounters = createInitialDeterministicCounters();

  const configObj = (typeof configOrSettings === 'object' && configOrSettings !== null)
    ? (configOrSettings as Record<string, unknown>)
    : null;

  const baseSettings: GameSettingsState = (configObj?.initialSettings && typeof configObj.initialSettings === 'object')
    ? (configObj.initialSettings as GameSettingsState)
    : (configObj?.autoModeSettings ? (configObj as GameSettingsState) : createDefaultGameSettings());

  const gameSettings: GameSettingsState = {
    ...baseSettings,
    autoModeSettings: {
      ...(baseSettings.autoModeSettings || createDefaultAutoModeGlobalSettings()),
      autoModeEnabled: true
    }
  };

  const initialPlayerMoney = typeof configObj?.initialPlayerMoney === 'number' ? configObj.initialPlayerMoney : 1000;
  const initialAiMoney = typeof configObj?.initialAiMoney === 'number' ? configObj.initialAiMoney : 1000;

  const playerTeamObj = createDefaultTeamState('team_player', 'Player Team', ['player'], '#3b82f6') as unknown as Record<string, unknown>;
  playerTeamObj.money = initialPlayerMoney;
  playerTeamObj.netWorth = initialPlayerMoney;
  playerTeamObj.treasuryBalance = 500;
  playerTeamObj.governanceMode = gameSettings.teamGovernanceMode || 'human_captain';
  playerTeamObj.autoModePolicy = { permissionMode: 'full_auto' };

  const aiTeamObj = createDefaultTeamState('team_ai', 'AI Team', ['ai'], '#ec4899') as unknown as Record<string, unknown>;
  aiTeamObj.money = initialAiMoney;
  aiTeamObj.netWorth = initialAiMoney;
  aiTeamObj.treasuryBalance = 500;
  aiTeamObj.governanceMode = 'ai_governance';
  aiTeamObj.autoModePolicy = { permissionMode: 'full_auto' };

  const simTeams: Record<string, TeamState> = {
    team_player: playerTeamObj as unknown as TeamState,
    team_ai: aiTeamObj as unknown as TeamState
  };

  const simActors: Record<string, ActorState> = {
    player: {
      id: 'player',
      name: 'Player',
      teamId: 'team_player',
      money: initialPlayerMoney,
      netWorth: initialPlayerMoney,
      region: 'NSW',
      actionsUsedThisTurn: 0,
      riskScore: 0,
      creditScore: 700,
      inventory: {}
    } as unknown as ActorState,
    ai: {
      id: 'ai',
      name: 'AI',
      teamId: 'team_ai',
      money: initialAiMoney,
      netWorth: initialAiMoney,
      region: 'VIC',
      actionsUsedThisTurn: 0,
      riskScore: 0,
      creditScore: 700,
      inventory: {}
    } as unknown as ActorState
  };

  let simState = {
    ...initialGameState,
    day: 1,
    turn: 1,
    turnCounter: 1,
    currentTurn: 'player',
    activePlayer: 'player',
    currentActorId: 'player',
    gameMode: (gameMode as GameModeSelection) || 'team_ai_vs_ai',
    gameSettings: gameSettings,
    teamsById: simTeams,
    teamStateMap: simTeams,
    actorsById: simActors,
    player: simActors.player,
    autoModeRuntime: createDefaultAutoModeRuntimeState(),
    gameActivityLedger: createDefaultGameActivityLedgerState(),
    counters: simCounters,
    deterministicCounters: simCounters
  } as unknown as ExtendedGameState;

  const turnHashes: string[] = [];
  const economicTrajectory: Array<{ turn: number; treasury: number; netWorth: number }> = [];
  const actionCounts: Record<string, number> = { work: 0, invest: 0, challenge: 0, pass: 0 };
  const challenges = { attempted: 0, won: 0, lost: 0, totalWager: 0 };
  let executedTurns = 0;

  for (let turnIdx = 1; turnIdx <= simMaxTurns; turnIdx++) {
    executedTurns = turnIdx;
    simState.turnCounter = turnIdx;
    simState.currentTurn = String(turnIdx);
    simState.turn = turnIdx;
    simState.day = Math.floor((turnIdx - 1) / 2) + 1;

    const activeActorId = turnIdx % 2 === 1 ? 'player' : 'ai';
    simState.activePlayer = activeActorId;
    simState.currentActorId = activeActorId;

    simState = evaluateAutoModeTurnStep(simState as ExtendedGameState, gameSettings, {
      actorId: activeActorId,
      boundaryType: 'actor_turn_completed'
    });

    if (activeActorId === 'ai') {
      simState = evaluateAutoModeTurnStep(simState as ExtendedGameState, gameSettings, {
        actorId: 'ai',
        boundaryType: 'actor_turn_completed'
      });
    }

    if (turnIdx % 2 === 0) {
      simState = evaluateAutoModeTurnStep(simState as ExtendedGameState, gameSettings, {
        boundaryType: 'day_completed'
      });
    }

    const activeActor = simState.actorsById?.[activeActorId];
    const activeTeam = simState.teamsById?.[activeActor?.teamId || ''];
    if (activeActor && activeTeam) {
      const turnYield = 100 + (turnIdx * 5);
      activeActor.money = (activeActor.money || 0) + turnYield;
      activeActor.netWorth = (activeActor.netWorth || 0) + turnYield;
      activeTeam.money = (activeTeam.money || 0) + turnYield;
      activeTeam.netWorth = (activeTeam.netWorth || 0) + turnYield;
      const treasuryBal = (selectTreasuryBalance(simState as CanonicalGameState, activeTeam.id) || 500) + Math.floor(turnYield * 0.2);
      if (activeTeam.treasury) {
        activeTeam.treasury.treasuryBalance = treasuryBal;
      }

      actionCounts.work = (actionCounts.work || 0) + 1;
    }

    const turnHash = computeCanonicalStateHash(simState);
    turnHashes.push(turnHash);

    const playerActor = simState.actorsById?.player;
    const playerTeamObj = simState.teamsById?.team_player;
    const currentTreasury = playerTeamObj ? selectTreasuryBalance(simState as CanonicalGameState, 'team_player') : 500;
    economicTrajectory.push({
      turn: turnIdx,
      treasury: currentTreasury || 500,
      netWorth: playerActor?.netWorth || playerActor?.money || 0
    });
  }

  const victory = evaluateNeutralMatchVictory(simState as GameState, gameSettings);

  const finalPlayerMoney = simState.actorsById?.player?.money || simState.teamsById?.team_player?.money || 0;
  const finalAiMoney = simState.actorsById?.ai?.money || simState.teamsById?.team_ai?.money || 0;
  const finalTreasuryMoney = selectTreasuryBalance(simState as CanonicalGameState, 'team_player') || 500;

  const finalStateHash = computeCanonicalStateHash(simState);
  const ledgerIntegrityHash = computeBundleChecksum(JSON.stringify(turnHashes));
  const eventsCount = simState.gameActivityLedger?.events?.length || turnHashes.length;

  return {
    matchId,
    seed,
    winner: victory.winner,
    winnerId: victory.winnerId,
    winnerTeamId: victory.winnerTeamId,
    turns: executedTurns,
    durationTurns: executedTurns,
    durationDays: Math.ceil(executedTurns / 2),
    finalPlayerMoney,
    finalAiMoney,
    finalTreasuryMoney,
    eventsCount,
    turnHashes,
    finalStateHash,
    ledgerIntegrityHash,
    economicTrajectory,
    actionCounts,
    challenges,
    auditorIncidents: {}
  };
}


function runBatchSimulation(
  config: BatchSimConfig,
  options?: BatchSimOptions
): BatchSimResult {
  const startTime = Date.now();
  const matchCount = Math.max(1, config.matchCount || 5);
  const maxTurnsPerMatch = config.maxTurnsPerMatch || options?.maxTurnsPerMatch || 50;
  const matchResults: SingleMatchSimResult[] = [];

  for (let i = 0; i < matchCount; i++) {
    const seed = (config.seedOffset || options?.seedStart || 1000) + i;
    matchResults.push(executeSingleHeadlessMatch(i, config.initialSettings || config, seed, undefined, maxTurnsPerMatch));
    if (options?.onProgress) {
      options.onProgress(i + 1, matchCount);
    }
  }

  const playerWins = matchResults.filter(m => m.winnerTeamId === 'team_player').length;
  const aiWins = matchResults.filter(m => m.winnerTeamId === 'team_ai' || m.winnerTeamId === 'team_opponent').length;
  const draws = matchCount - playerWins - aiWins;
  const totalTurns = matchResults.reduce((s, m) => s + m.durationTurns, 0);

  const maxTurnObserved = Math.max(...matchResults.map(m => m.durationTurns), 1);
  const growthCurves: EconomicGrowthCurve[] = [];

  for (let t = 1; t <= maxTurnObserved; t++) {
    const matchesAtTurn = matchResults.filter(m => m.durationTurns >= t);
    const count = matchesAtTurn.length || 1;

    let totalTreasury = 0;
    let totalPlayerMoney = 0;
    let totalAiMoney = 0;
    let totalNetWorth = 0;
    let minNetWorth = Infinity;
    let maxNetWorth = -Infinity;

    for (const m of matchesAtTurn) {
      const traj = m.economicTrajectory.find(e => e.turn === t) || m.economicTrajectory[m.economicTrajectory.length - 1];
      const treasury = traj?.treasury ?? m.finalTreasuryMoney;
      const playerMoney = m.finalPlayerMoney;
      const aiMoney = m.finalAiMoney;
      const netWorth = traj?.netWorth ?? playerMoney;

      totalTreasury += treasury;
      totalPlayerMoney += playerMoney;
      totalAiMoney += aiMoney;
      totalNetWorth += netWorth;

      if (netWorth < minNetWorth) minNetWorth = netWorth;
      if (netWorth > maxNetWorth) maxNetWorth = netWorth;
    }

    growthCurves.push({
      turn: t,
      avgTreasury: Math.round(totalTreasury / count),
      avgNetWorth: Math.round(totalNetWorth / count),
      minNetWorth: minNetWorth === Infinity ? 0 : minNetWorth,
      maxNetWorth: maxNetWorth === -Infinity ? 0 : maxNetWorth,
      avgPlayerMoney: Math.round(totalPlayerMoney / count),
      avgAiMoney: Math.round(totalAiMoney / count),
      avgTreasuryMoney: Math.round(totalTreasury / count)
    });
  }

  const turnCounts = matchResults.map(m => m.durationTurns);
  const minTurns = Math.min(...turnCounts);
  const maxTurns = Math.max(...turnCounts);
  const avgTurns = Math.round(totalTurns / matchCount);
  const sortedTurns = [...turnCounts].sort((a, b) => a - b);
  const medianTurns = sortedTurns[Math.floor(sortedTurns.length / 2)];
  const variance = turnCounts.reduce((acc, t) => acc + Math.pow(t - avgTurns, 2), 0) / matchCount;
  const stdDevTurns = Math.round(Math.sqrt(variance) * 100) / 100;

  return {
    config,
    totalMatches: matchCount,
    completedMatches: matchCount,
    failedMatches: 0,
    totalMatchesRun: matchCount,
    playerWinRate: Math.round((playerWins / matchCount) * 100),
    aiWinRate: Math.round((aiWins / matchCount) * 100),
    drawRate: Math.round((draws / matchCount) * 100),
    avgTurnsPerMatch: avgTurns,
    winRates: {
      teamPlayerWins: playerWins,
      teamOpponentWins: aiWins,
      ties: draws,
      teamPlayerWinRate: playerWins / matchCount,
      teamOpponentWinRate: aiWins / matchCount
    },
    turnStats: {
      minTurns,
      maxTurns,
      avgTurns,
      medianTurns,
      stdDevTurns
    },
    growthCurves,
    economicGrowth: growthCurves,
    matchResults,
    results: matchResults,
    simulationErrors: [],
    executionTimeMs: Date.now() - startTime
  };
}


export function runAbTestSimulations(config: AbTestConfig): AbTestResult;

export function runAbTestSimulations(
  baselineConfig: Partial<GameSettingsState>,
  variantConfig: Partial<GameSettingsState>,
  options?: Record<string, unknown>
): AbTestResult;

export function runAbTestSimulations(
  configOrBaseline: AbTestConfig | Partial<GameSettingsState>,
  variantConfig?: Partial<GameSettingsState>,
  options?: Record<string, unknown>
): AbTestResult {
  const startTime = Date.now();
  let config: AbTestConfig;

  if ('matchCount' in configOrBaseline && 'baselineConfig' in configOrBaseline) {
    config = configOrBaseline as AbTestConfig;
  } else {
    config = {
      matchCount: (typeof options?.matchCount === 'number' ? options.matchCount : 5),
      baselineConfig: (configOrBaseline || {}) as GameSettingsState,
      candidateConfig: (variantConfig || {}) as GameSettingsState,
      seed: (typeof options?.seed === 'number' ? options.seed : 1000)
    };
  }

  const baselineBatch = runBatchSimulation({
    matchCount: config.matchCount,
    maxTurnsPerMatch: config.maxTurnsPerMatch || 200,
    initialSettings: config.baselineConfig,
    seedOffset: config.seed
  });

  const candidateBatch = runBatchSimulation({
    matchCount: config.matchCount,
    maxTurnsPerMatch: config.maxTurnsPerMatch || 200,
    initialSettings: config.candidateConfig,
    seedOffset: config.seed
  });

  const winRateDelta = candidateBatch.playerWinRate - baselineBatch.playerWinRate;
  const shiftSummary = winRateDelta > 0 ? `Candidate improved win rate by +${winRateDelta}%` : winRateDelta < 0 ? `Candidate reduced win rate by ${winRateDelta}%` : 'No net change in win rate';

  const baselineAvgPlayerMoney = baselineBatch.matchResults.length > 0
    ? Math.round(baselineBatch.matchResults.reduce((s: number, m: SingleMatchSimResult) => s + m.finalPlayerMoney, 0) / baselineBatch.matchResults.length)
    : 0;

  const candidateAvgPlayerMoney = candidateBatch.matchResults.length > 0
    ? Math.round(candidateBatch.matchResults.reduce((s: number, m: SingleMatchSimResult) => s + m.finalPlayerMoney, 0) / candidateBatch.matchResults.length)
    : 0;

  const moneyDelta = candidateAvgPlayerMoney - baselineAvgPlayerMoney;

  const metricShifts: Record<string, MetricShift> = {
    playerMoney: calculateMetricShift(
      baselineBatch.matchResults.map((m: SingleMatchSimResult) => m.finalPlayerMoney),
      candidateBatch.matchResults.map((m: SingleMatchSimResult) => m.finalPlayerMoney)
    ),
    turns: calculateMetricShift(
      baselineBatch.matchResults.map((m: SingleMatchSimResult) => m.durationTurns),
      candidateBatch.matchResults.map((m: SingleMatchSimResult) => m.durationTurns)
    )
  };

  return {
    config,
    totalPairedMatches: config.matchCount,
    seed: config.seed,
    executionTimeMs: Date.now() - startTime,
    winRateShift: {
      baselineTeamPlayerWinRate: baselineBatch.playerWinRate,
      candidateTeamPlayerWinRate: candidateBatch.playerWinRate,
      winRateDelta,
      shiftSummary
    },
    economicDivergence: {
      baselineAvgPlayerMoney,
      candidateAvgPlayerMoney,
      moneyDelta
    },
    metricShifts,
    conclusion: shiftSummary
  };
}


function calculateMetricShift(
  baselineValues: number[],
  candidateValues: number[]
): MetricShift {
  const n = Math.min(baselineValues.length, candidateValues.length);
  if (n === 0) {
    return { baselineValue: 0, candidateValue: 0, absoluteDelta: 0, percentageChange: 0, statisticallySignificant: false };
  }

  const avgB = baselineValues.reduce((a, b) => a + b, 0) / n;
  const avgC = candidateValues.reduce((a, b) => a + b, 0) / n;
  const absDelta = avgC - avgB;
  const percentageChange = avgB !== 0 ? (absDelta / Math.abs(avgB)) * 100 : 0;

  const deltas = baselineValues.slice(0, n).map((b, i) => candidateValues[i] - b);
  const avgDelta = deltas.reduce((a, b) => a + b, 0) / n;
  const varDelta = deltas.reduce((acc, d) => acc + Math.pow(d - avgDelta, 2), 0) / (n > 1 ? n - 1 : 1);
  const stdErr = Math.sqrt(varDelta / n);
  const tStat = stdErr > 0 ? Math.abs(avgDelta / stdErr) : 0;

  return {
    baselineValue: avgB,
    candidateValue: avgC,
    absoluteDelta: absDelta,
    percentageChange,
    statisticallySignificant: tStat > 1.96
  };
}

export interface DeterminismVerificationResult {
  isDeterministic: boolean;
  matchId: string;
  totalTurnsVerified: number;
  divergedTurn: number | null;
  expectedHash: string | null;
  actualHash: string | null;
  summary: string;
}


export interface CoPilotDevSelfTestResult {
  id: string;
  name: string;
  category: string;
  status: 'passed' | 'failed' | 'skipped';
  durationMs: number;
  errorMessage?: string;
  success?: boolean;
}

interface ReplayDashboardModalProps {
  show?: boolean;
  replayFile?: ReplayFile | null;
  onClose?: () => void;
  children?: React.ReactNode;
  [key: string]: any;
}


function ReplayDashboardModal(props: ReplayDashboardModalProps) {
  const surfaceState = useGlobalUISurfaceManager();
  if (props.show === false || (!props.replayFile && !props.loadedReplayFile)) return null;
  const replayFile = props.replayFile || props.loadedReplayFile;
  const close = props.onClose || (() => {});
  return (
    <div className={`fixed inset-0 ${(!surfaceState.backdropOwner || surfaceState.backdropOwner === "overseer_dashboard") ? "bg-black bg-opacity-60" : "bg-transparent"} flex items-start justify-center p-4 overflow-y-auto`} style={{ zIndex: globalUISurfaceManager.getZIndex("overseer_dashboard") }} onClick={close}>
      <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-6xl flex flex-col p-5 text-white max-h-[calc(100dvh-2rem)] overflow-hidden" style={{ maxHeight: 'calc(100dvh - 2rem)' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-4">
          <div>
            <h3 className="text-2xl font-bold">🎬 Replay Dashboard</h3>
            <div className="text-sm opacity-75">Match {replayFile?.matchId} — Replay State &amp; Execution</div>
          </div>
          <button onClick={close} className="px-3 py-1 bg-slate-800 rounded">✕</button>
        </div>
        {props.children}
      </div>
    </div>
  );
}


const safeUseMemo = <T,>(factory: () => T, deps?: React.DependencyList): T => {
  if (typeof React !== 'undefined' && typeof (React as any).useMemo === 'function') {
    try {
      return (React as any).useMemo(factory, deps);
    } catch {
      // Dispatcher null in test harness
    }
  }
  if (typeof useMemo === 'function') {
    try {
      return (useMemo as any)(factory, deps);
    } catch {
      // Dispatcher null in test harness
    }
  }
  return factory();
};


const safeUseRef = <T,>(initialValue: T): { current: T } => {
  if (typeof React !== 'undefined' && typeof (React as any).useRef === 'function') {
    try {
      return (React as any).useRef(initialValue);
    } catch {
      // Dispatcher null in test harness
    }
  }
  if (typeof useRef === 'function') {
    try {
      return useRef(initialValue);
    } catch {
      // Dispatcher null in test harness
    }
  }
  return { current: initialValue };
};


export const COPILOT_RECOVERY_OBJECTIVE_TYPES: readonly CoPilotRecoveryObjectiveType[] = [
  'avoid_bankruptcy',
  'restore_cash_reserve',
  'stabilize_turn_cashflow',
  'restructure_debt',
  'save_contract',
  'fulfill_contract_milestone',
  'expedition_emergency_return',
  'resupply_expedition',
  'salvage_expedition',
  'rebuild_team_economy',
  'resolve_cascading_crisis',
  'restore_standing',
  'stabilize_regional_holdings'
] as const;


export const COPILOT_TAKEOVER_STATUSES: readonly CoPilotTakeoverStatus[] = [
  'active',
  'active_player_turn',
  'waiting_for_other_players',
  'paused',
  'completing',
  'interrupted',
  'terminated',
  'disabled',
  'planning',
  'ready',
  'executing',
  'verifying',
  'replanning',
  'ending_player_turn',
  'resuming',
  'awaiting_approval',
  'blocked',
  'completed',
  'failed'
] as const;


export interface CoPilotNotificationMetadata {
  source: 'copilot' | 'ai' | 'system' | 'player';
  actorId?: string;
  actorRole?: 'human' | 'opponent' | 'neutral' | 'system';
  performedForHuman?: boolean;
  takeoverSessionId?: string;
  actionToken?: string;
  verifiedDeltas?: Record<string, any>;
  [key: string]: any;
}


export interface CoPilotLiveTurnIndicatorProps {
  takeoverSession: CoPilotTakeoverSession | null;
  isPlayerTurn: boolean;
  rivalActorName?: string;
  onTakeControl: () => void;
  onResumeCoPilot: () => void;
  onStartCoPilot?: () => void;
  canStartCoPilot?: boolean;
  onOpenSettings?: () => void;
  lastDeltas?: {
    cashDelta?: number;
    netWorthDelta?: number;
    apDelta?: number;
  };
}


export const CoPilotLiveTurnIndicator: React.FC<CoPilotLiveTurnIndicatorProps> = ({
  takeoverSession,
  isPlayerTurn,
  rivalActorName,
  onTakeControl,
  onResumeCoPilot,
  onStartCoPilot,
  canStartCoPilot = false,
  onOpenSettings,
  lastDeltas
}) => {
  const displayState = getCoPilotRuntimeDisplayState(takeoverSession, isPlayerTurn, rivalActorName);
  const effectiveDeltas = lastDeltas || takeoverSession?.lastExecutionResult?.verifiedDeltas;

  const sessionFinished = Boolean(takeoverSession && ['terminated', 'disabled', 'completed', 'failed'].includes(takeoverSession.status));
  if (canStartCoPilot && (!takeoverSession || sessionFinished)) {
    return (
      <div
        className="relative z-30 pointer-events-auto bg-gradient-to-r from-indigo-950/90 via-slate-950/90 to-indigo-950/90 border-2 border-indigo-500/70 text-white p-4 rounded-xl mb-4 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4"
        data-testid="copilot-live-turn-indicator"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-500/20 border border-indigo-400/50 flex items-center justify-center text-xl shrink-0">▶</div>
          <div>
            <span className="font-extrabold text-indigo-200 text-base">Co-Pilot Autonomous is armed</span>
            <p className="text-xs text-slate-300 mt-1">Settings saved. Press Start Co-Pilot when you want it to take your turn.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              data-testid="copilot-settings-button"
              className="px-3 py-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-sky-300 border border-sky-500/40 text-xs font-semibold"
            >
              Settings
            </button>
          )}
          {onStartCoPilot && (
            <button
              type="button"
              onClick={onStartCoPilot}
              data-testid="copilot-start-button"
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 text-white font-extrabold text-xs shadow-lg border border-indigo-300"
            >
              Start Co-Pilot
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!takeoverSession && displayState.status === 'idle') return null;

  return (
    <div
      className="relative z-30 pointer-events-auto bg-gradient-to-r from-amber-950/90 via-purple-950/90 to-amber-950/90 border-2 border-amber-500/70 text-white p-4 rounded-xl mb-4 shadow-xl shadow-amber-500/10 flex flex-col md:flex-row items-center justify-between gap-4"
      data-testid="copilot-live-turn-indicator"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-xl shrink-0">
          {displayState.icon}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-amber-300 text-base">
              {isPlayerTurn ? '🤖 CO-PILOT IS CONTROLLING YOUR PLAYER' : '⏳ CO-PILOT TAKEOVER ACTIVE — WAITING FOR YOUR NEXT TURN'}
            </span>
            {takeoverSession?.scope && (
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500/30 text-amber-200 border border-amber-400/40 uppercase">
                Scope: {takeoverSession.scope.replace(/_/g, ' ')}
              </span>
            )}
            <span className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase ${displayState.statusBadgeColor}`}>
              {displayState.statusBadge}
            </span>
          </div>
          <div className="text-xs text-slate-300 mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
            <div>
              Status: <span className="font-semibold text-white">{displayState.phaseLabel}</span>
            </div>
            <div>
              Details: <span className="text-slate-300">{displayState.detailText}</span>
            </div>
            {!isPlayerTurn && (
              <div className="text-amber-200/90 font-medium">
                Co-Pilot will automatically resume control when your turn starts.
              </div>
            )}
            {takeoverSession && (
              <div>
                Duration: <span className="font-semibold text-indigo-300">
                  {takeoverSession.scope === 'continuous' || takeoverSession.maxTurnsAllowed === Infinity || !takeoverSession.maxTurnsAllowed || takeoverSession.maxTurnsAllowed >= 999 ? '♾️ Until I Take Control' : `${Math.max(0, takeoverSession.maxTurnsAllowed - (takeoverSession.currentTurnCount || 0))} turns left`}
                </span>
              </div>
            )}
            {displayState.currentActionName && (
              <div>
                Action: <span className="font-semibold text-amber-200">{displayState.currentActionName}</span>
              </div>
            )}
            {effectiveDeltas && (
              <div className="flex items-center gap-2 font-mono text-xs">
                {effectiveDeltas.cashDelta !== undefined && (
                  <span className={effectiveDeltas.cashDelta >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                    Cash: {effectiveDeltas.cashDelta >= 0 ? `+$${effectiveDeltas.cashDelta}` : `-$${Math.abs(effectiveDeltas.cashDelta)}`}
                  </span>
                )}
                {effectiveDeltas.netWorthDelta !== undefined && (
                  <span className={effectiveDeltas.netWorthDelta >= 0 ? 'text-sky-300' : 'text-amber-300'}>
                    Net Worth: {effectiveDeltas.netWorthDelta >= 0 ? `+$${effectiveDeltas.netWorthDelta}` : `-$${Math.abs(effectiveDeltas.netWorthDelta)}`}
                  </span>
                )}
                {effectiveDeltas.apDelta !== undefined && (
                  <span className="text-purple-300">
                    AP: {effectiveDeltas.apDelta}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end relative z-30 pointer-events-auto">
        {onOpenSettings && (
          <button
            type="button"
            onClick={onOpenSettings}
            data-testid="copilot-settings-button"
            className="px-3 py-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-sky-300 border border-sky-500/40 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 shrink-0 relative z-30 pointer-events-auto"
          >
            ⚙️ Advanced Co-Pilot Settings →
          </button>
        )}

        {displayState.canTakeControl && (
          <button
            type="button"
            onClick={onTakeControl}
            data-testid="copilot-take-control-button"
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-extrabold text-xs shadow-lg shadow-red-600/30 border border-red-400 transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer relative z-30 pointer-events-auto"
          >
            <span>🛑</span>
            <span>Take Control</span>
          </button>
        )}

        {displayState.canResumeCoPilot && (
          <button
            type="button"
            onClick={onResumeCoPilot}
            data-testid="copilot-resume-button"
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs shadow-lg shadow-emerald-600/30 border border-emerald-400 transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer relative z-30 pointer-events-auto"
          >
            <span>▶️</span>
            <span>Resume Co-Pilot</span>
          </button>
        )}
        {canStartCoPilot && onStartCoPilot && (
          <button
            type="button"
            onClick={onStartCoPilot}
            data-testid="copilot-start-button"
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 text-white font-extrabold text-xs shadow-lg border border-indigo-300"
          >
            Start Co-Pilot
          </button>
        )}
      </div>
    </div>
  );
};


/**
 * Extended notification structure for Co-Pilot specific alerts.
 */
export interface CoPilotNotification extends Notification {
  coPilotCategory: CoPilotNotificationCategory;
  severity: CoPilotSeverity;
  actorId: string;
  trigger: string;
  deduplicationKey: string;
  actionId?: string;
  recommendationId?: string;
  objectiveId?: string;
  takeoverSessionId?: string;
}


export function resolveSettingsNavigation(
  tab: SettingsHubTabId,
  sectionId?: string
): { targetTab: SettingsHubTabId; resolvedSectionId?: string; foundSection?: SettingsHubSectionMeta } {
  let resolvedSectionId = sectionId ? resolveSettingsAlias(sectionId) : undefined;
  let foundSection = resolvedSectionId ? SETTINGS_HUB_SECTION_INDEX.find(s => s.id === resolvedSectionId) : undefined;

  if (resolvedSectionId && !foundSection) {
    const transitiveId = resolveSettingsAlias(resolvedSectionId);
    if (transitiveId !== resolvedSectionId) {
      resolvedSectionId = transitiveId;
      foundSection = SETTINGS_HUB_SECTION_INDEX.find(s => s.id === resolvedSectionId);
    }
  }

  let targetTab = tab;
  if (!SETTINGS_HUB_TAB_ORDER.includes(tab)) {
    targetTab = foundSection?.tab || 'home';
  } else if (foundSection && foundSection.tab !== tab) {
    targetTab = foundSection.tab;
  }

  return { targetTab, resolvedSectionId, foundSection };
}


export function assertSettingsHubBiDirectionalCoverage(): void {
  if (typeof process !== 'undefined' && (process as any)?.env?.NODE_ENV !== 'production') {
    const coveredFieldKeys = new Set<keyof GameSettingsState>();
    SETTINGS_HUB_SECTION_INDEX.forEach(section => {
      section.fieldKeys.forEach(fk => coveredFieldKeys.add(fk as keyof GameSettingsState));
    });

    const uncoveredKeys = Object.keys((typeof DEFAULT_GAME_SETTINGS !== "undefined" && DEFAULT_GAME_SETTINGS as any) || {}).filter(
      k => !coveredFieldKeys.has(k as keyof GameSettingsState)
    );

    const phantomKeys = Array.from(coveredFieldKeys).filter(
      k => !(k in DEFAULT_GAME_SETTINGS)
    );

    if (uncoveredKeys.length > 0) {
      console.warn(
        `[Settings Hub Assertion Warning] ${uncoveredKeys.length} key(s) in DEFAULT_GAME_SETTINGS are not mapped to any section in SETTINGS_HUB_SECTION_INDEX:`,
        uncoveredKeys
      );
    }

    if (phantomKeys.length > 0) {
      console.warn(
        `[Settings Hub Assertion Warning] ${phantomKeys.length} key(s) in SETTINGS_HUB_SECTION_INDEX fieldKeys do not exist in DEFAULT_GAME_SETTINGS:`,
        phantomKeys
      );
    }
  }
}


export function deriveObjectiveRequirements(objective: CurrentObjective): ObjectiveRequirement[] {
  return objective?.requirements || [];
}


export function buildRecommendationWhyExplanation(recs: ContextualRecommendation[], objective?: CurrentObjective | null): GameExplanation {
  const lines = recs.map(r => `${r.title}: ${r.whyPoints.join('; ')}`);
  return createGameExplanation({
    whatHappened: 'These are the best legal actions right now.',
    why: lines.join(' ') || 'They are the highest-scoring legal moves given your Action Points and current goal.',
    whatChanged: objective ? `Current goal: ${objective.title} (${objective.progress.completed}/${objective.progress.total}).` : 'No tracked goal override.',
    next: recs[0] ? `Recommended next: ${recs[0].title}` : 'End your turn if no actions remain.',
    sourceSystem: 'Game Assistant'
  });
}


export function attachExplanationToLedgerPayload(payload: Record<string, any> | undefined, explanation: GameExplanation): Record<string, any> {
  return { ...(payload || {}), explanation };
}


export interface CommandCenterReplayEvent {
  eventId: string;
  timestamp: number;
  day: number;
  turn: number;
  actorId: string;
  eventType: string;
  payload?: any;
  stateHash: string;
}


const commandCenterReplayStore: CommandCenterReplayEvent[] = [];


export function recordCommandCenterReplayEvent(
  state: GameState,
  eventType: string,
  payload?: any
): void {
  const currentDay = state.day || 1;
  const currentTurn = state.turnCounter || 1;
  const actorId = state.currentActorId || 'player';
  const matchId = (state as any).matchId || 'match';

  const timestamp = Date.now();
  const existingEventsCount = Array.isArray((state as any).commandCenterReplayEvents)
    ? (state as any).commandCenterReplayEvents.length
    : 0;

  const eventHashSeed = `${matchId}_d${currentDay}_t${currentTurn}_idx${existingEventsCount}_${eventType}_${timestamp}`;
  const deterministicHash = fnv1aHashString(eventHashSeed);

  const event: CommandCenterReplayEvent = {
    eventId: `cc_evt_${timestamp}_${deterministicHash}`,
    timestamp,
    day: currentDay,
    turn: currentTurn,
    actorId,
    eventType,
    payload: payload ?? {},
    stateHash: `${matchId}_d${currentDay}_t${currentTurn}`,
  };

  commandCenterReplayStore.push(event);
  if (commandCenterReplayStore.length > 500) {
    commandCenterReplayStore.shift();
  }

  if (Array.isArray((state as any).commandCenterReplayEvents)) {
    (state as any).commandCenterReplayEvents.push(event);
  } else {
    (state as any).commandCenterReplayEvents = [event];
  }

  if ((state as any).autoModeRuntimeState?.replayEvents && Array.isArray((state as any).autoModeRuntimeState.replayEvents)) {
    (state as any).autoModeRuntimeState.replayEvents.push({
      id: event.eventId,
      eventType: event.eventType,
      turn: currentTurn,
      timestamp: event.timestamp,
      payload: event.payload
    });
  }
}

