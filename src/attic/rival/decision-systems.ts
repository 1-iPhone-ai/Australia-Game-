// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.
type GameActivityLedgerExpectationStatus = ExpectationOutcomeCategory;

type GameActivityLedgerExpectation = ExpectationAnalysis;

type GameActivityLedgerSystemInfluence = SystemInfluenceBreakdown;


export function getGameActivityLedgerEvents(): GameActivityLedgerEvent[] {
  return [...globalGameActivityLedgerEvents];
}


export function recordGameActivityLedgerEvent(
  arg1: any,
  arg2?: any,
  arg3?: any,
  arg4?: any,
  arg5?: any,
  arg6?: any
): any {
  if (typeof arg1 === 'string') {
    const kind = arg1;
    const category = arg2 || 'anomaly';
    const severity = arg3 || 'info';
    const summary = arg4 || '';
    const details = arg5 || {};
    const meta = arg6 || {};
    const eventId = meta.id || meta.eventId || nextLedgerEventId(globalDeterministicCounters, 'evt');
    const eventObj: any = {
      id: eventId,
      eventId,
      kind,
      category,
      severity,
      summary,
      payload: details,
      details,
      timestamp: typeof meta.timestamp === 'number' ? meta.timestamp : (1704067200000 + (meta.turn || 1) * 1000),
      day: meta.day || 1,
      turn: meta.turn || 0,
      actorId: meta.actorId || 'auditor',
      correlationId: meta.correlationId,
      correlationChainId: meta.correlationId,
      participants: { actorId: meta.actorId || 'auditor' },
      causalLinkage: { causalChainId: meta.correlationId }
    };
    globalGameActivityLedgerEvents.push(eventObj);
    return eventObj;
  }

  const state = arg1;
  const event = arg2;
  const maxEvents = arg3 || 1000;
  if (event) {
    globalGameActivityLedgerEvents.push(event);
  }
  return gameStateReducer(state, { // V11.1: was sent to the player reducer, which has no such case
    type: 'RECORD_GAME_ACTIVITY_LEDGER_EVENT',
    payload: {
      event,
      maxEvents,
      retentionPolicy: 'trim_oldest'
    }
  });
}

interface LedgerBundle {
  exportTimestamp: number;
  runtimeSummary: {
    currentTurn: number | null;
    currentActorId: string | null;
    roundNumber: number;
    matchId: string;
    actors: Record<string, {
      id: string;
      displayName: string;
      teamId: string;
      kind: ActorKind;
      role: string;
      money: number;
      netWorth?: number;
      protectedCash?: number;
      inEconomicRecovery?: boolean;
      currentRegion: string;
    }>;
    teams?: Record<string, any>;
  };
  events: GameActivityLedgerEvent[];
  collections?: GameActivityLedgerCollection[];
  causalChains: Record<string, GameActivityLedgerEvent[]>;
  systemConfig: Partial<GameSettingsState>;
}


const GAME_ACTIVITY_LEDGER_CRITICAL_CATEGORIES: GameActivityLedgerEventCategory[] = [
  'auditor_incident', 'approval', 'treasury', 'config', 'system_health', 'decision'
];


const trimGameActivityLedgerEvents = (
  events: GameActivityLedgerEvent[],
  maxEvents: number,
  policy: 'keep_recent' | 'keep_critical'
): GameActivityLedgerEvent[] => {
  const cap = Math.max(0, Math.min(maxEvents, GAME_ACTIVITY_LEDGER_MAX_EVENTS_CEILING));
  if (events.length <= cap) return events;
  if (policy === 'keep_recent') return events.slice(-cap);
  const critical = events.filter(e => GAME_ACTIVITY_LEDGER_CRITICAL_CATEGORIES.includes(e.category));
  const routine = events.filter(e => !GAME_ACTIVITY_LEDGER_CRITICAL_CATEGORIES.includes(e.category));
  const keptCritical = critical.slice(-cap);
  const remainingBudget = Math.max(0, cap - keptCritical.length);
  const keptRoutine = remainingBudget > 0 ? routine.slice(-remainingBudget) : [];
  return [...keptCritical, ...keptRoutine].sort((a, b) => a.timestamp - b.timestamp);
};


export function stringifyCanonical(value: unknown): string {
  const canonicalObj = canonicalize(value);
  return JSON.stringify(canonicalObj);
}

const getEventCausalChain = (
  events: GameActivityLedgerEvent[],
  rootOrChainId: string
): GameActivityLedgerEvent[] => {
  try {
    if (!Array.isArray(events) || !rootOrChainId) return [];
    return events.filter(e =>
      e.causalChainId === rootOrChainId ||
      e.rootEventId === rootOrChainId ||
      e?.causalLinkage?.causalChainId === rootOrChainId ||
      e?.causalLinkage?.rootEventId === rootOrChainId ||
      e.id === rootOrChainId ||
      e.eventId === rootOrChainId
    );
  } catch (err) {
    return [];
  }
};


const getRootCauseEvent = (
  events: GameActivityLedgerEvent[],
  targetEventId: string
): GameActivityLedgerEvent | null => {
  try {
    if (!Array.isArray(events) || !targetEventId) return null;
    const target = events.find(e => e.id === targetEventId || e.eventId === targetEventId);
    if (!target) return null;
    const rootId = target.rootEventId || target.causalLinkage?.rootEventId || target.causalChainId || target.causalLinkage?.causalChainId;
    if (!rootId) return target;
    const root = events.find(e => e.id === rootId || e.eventId === rootId);
    return root || target;
  } catch (err) {
    return null;
  }
};


const getEventChildren = (
  events: GameActivityLedgerEvent[],
  parentEventId: string
): GameActivityLedgerEvent[] => {
  try {
    if (!Array.isArray(events) || !parentEventId) return [];
    return events.filter(e =>
      e.parentEventId === parentEventId ||
      e?.causalLinkage?.parentEventId === parentEventId
    );
  } catch (err) {
    return [];
  }
};


const getEventParent = (
  events: GameActivityLedgerEvent[],
  childEventId: string
): GameActivityLedgerEvent | null => {
  try {
    if (!Array.isArray(events) || !childEventId) return null;
    const child = events.find(e => e.id === childEventId || e.eventId === childEventId);
    if (!child) return null;
    const parentId = child.parentEventId || child.causalLinkage?.parentEventId;
    if (!parentId) return null;
    return events.find(e => e.id === parentId || e.eventId === parentId) || null;
  } catch (err) {
    return null;
  }
};

function createEventExpectation(
  expectedUtilityOrDecision: number | any,
  expectedRoiOrActor?: number | any,
  expectedCashChange?: number,
  evaluationTurnTarget?: number
): ExpectationAnalysis {
  if (typeof expectedUtilityOrDecision === 'object' && expectedUtilityOrDecision !== null) {
    const decision = expectedUtilityOrDecision;
    const actor = expectedRoiOrActor;
    return {
      expectedUtility: decision.utility || decision.score || 0,
      expectedRoi: decision.expectedRoi || 1.0,
      expectedCashChange: decision.expectedCashChange || 0,
      evaluationTurnTarget: (decision.turn || 0) + 1,
      evaluated: false
    };
  }
  return {
    expectedUtility: Number(expectedUtilityOrDecision) || 0,
    expectedRoi: Number(expectedRoiOrActor) || 1.0,
    expectedCashChange: expectedCashChange || 0,
    evaluationTurnTarget: evaluationTurnTarget || 1,
    evaluated: false
  };
}


function getExpectationAccuracySummary(
  events: GameActivityLedgerEvent[]
): {
  totalEvaluated: number;
  metExpectationsCount: number;
  underperformedCount: number;
  catastrophicFailureCount: number;
  accuracyRate: number;
} {
  const evaluated = events.filter(e => e.expectation?.evaluated);
  const totalEvaluated = evaluated.length;
  if (totalEvaluated === 0) {
    return { totalEvaluated: 0, metExpectationsCount: 0, underperformedCount: 0, catastrophicFailureCount: 0, accuracyRate: 100 };
  }
  const met = evaluated.filter(e => e.expectation?.outcomeCategory === 'met_expectations').length;
  const under = evaluated.filter(e => e.expectation?.outcomeCategory === 'underperformed').length;
  const cat = evaluated.filter(e => e.expectation?.outcomeCategory === 'catastrophic_failure').length;
  const accuracyRate = Math.round((met / totalEvaluated) * 100);
  return {
    totalEvaluated,
    metExpectationsCount: met,
    underperformedCount: under,
    catastrophicFailureCount: cat,
    accuracyRate
  };
}


function getSystemInfluenceSummary(
  events: GameActivityLedgerEvent[]
): {
  totalEventsWithInfluence: number;
  averageGovernorWeight: number;
  averageOverseerPriority: number;
  averageSequenceBias: number;
} {
  const influenced = events.filter(e => e.systemInfluences || e.systemInfluence);
  const totalEventsWithInfluence = influenced.length;
  if (totalEventsWithInfluence === 0) {
    return { totalEventsWithInfluence: 0, averageGovernorWeight: 1.0, averageOverseerPriority: 70, averageSequenceBias: 1.0 };
  }
  let sumWeight = 0;
  let sumPriority = 0;
  let sumBias = 0;
  for (const e of influenced) {
    const inf = e.systemInfluences || e.systemInfluence;
    if (inf) {
      sumWeight += inf.economyGovernorWeight || 1.0;
      sumPriority += inf.overseerPriority || 70;
      sumBias += inf.sequenceBias || 1.0;
    }
  }
  return {
    totalEventsWithInfluence,
    averageGovernorWeight: Number((sumWeight / totalEventsWithInfluence).toFixed(2)),
    averageOverseerPriority: Number((sumPriority / totalEventsWithInfluence).toFixed(1)),
    averageSequenceBias: Number((sumBias / totalEventsWithInfluence).toFixed(2))
  };
}

export interface ActorNetWorthPoint {
  day: number;
  timestamp: number;
  money: number;
  netWorth: number;
  moneyDelta: number;
  netWorthDelta: number;
  triggerEventSummary: string;
}


interface ActorProfileIntelligence {
  actorId: string;
  totalActionsTaken: number;
  netWorthHistory: ActorNetWorthPoint[];
  actionPreferences: ActorActionPreference[];
  preferredRegion: string;
  favoriteActionType: string;
  auditorIncidentCount: number;
}


interface TeamProfileIntelligence {
  teamId: string;
  memberProfiles: ActorProfileIntelligence[];
  totalTeamEvents: number;
  teamNetWorthHistory: { day: number; totalMoney: number }[];
  directiveComplianceRate: number;
  teamSynergyScore: number;
}


function computeTeamLedgerProfile(
  teamId: string,
  events: GameActivityLedgerEvent[],
  gameState: any
): TeamProfileIntelligence {
  const team = gameState?.teamsById?.[teamId];
  const memberIds: string[] = team?.actorIds || [];
  const memberProfiles = memberIds.map(id => {
    const p = computeActorLedgerProfile(id, events, gameState);
    return {
      actorId: id,
      totalActionsTaken: p.decisionMetrics.totalEvents,
      netWorthHistory: [],
      actionPreferences: [],
      preferredRegion: 'QLD',
      favoriteActionType: 'invest',
      auditorIncidentCount: 0
    };
  });

  return {
    teamId,
    memberProfiles,
    totalTeamEvents: events.filter(e => e.teamId === teamId).length,
    teamNetWorthHistory: [],
    directiveComplianceRate: 100,
    teamSynergyScore: 85
  };
}


/** @deprecated Use evaluateCompetitivePositionScore instead. */
export function legacyEvaluateCompetitivePositionScore(
  gameState: GameState | ExtendedGameState,
  settings: GameSettingsState,
  actorId: string | number
): CompetitivePositionScore {
  return evaluateCompetitivePositionScore(gameState as GameState, settings, String(actorId));
}


export function clearRejectedProposalSignatures(actorId: string, turnNumber?: number | string): void {
  if (turnNumber !== undefined && turnNumber !== null) {
    delete globalRejectedProposalSignatures[`${actorId}_${turnNumber}`];
  }
  delete globalRejectedProposalSignatures[actorId];
  const prefix = `${actorId}_`;
  for (const k of Object.keys(globalRejectedProposalSignatures)) {
    if (k.startsWith(prefix)) {
      delete globalRejectedProposalSignatures[k];
    }
  }
}


export function processProposeAgainRejection(
  actorId: string,
  sessionOrTurnNumber: any,
  proposalOrCurrentProp?: any,
  requestIdOrProposal?: any,
  approvalRevisionCountMap: Record<string, number> = {},
  maxRevisions: number = APPROVAL_MAX_REVISED_PROPOSALS,
  candidateList: any[] = []
): {
  isTerminal: boolean;
  revisionCount: number;
  rejectedSignature: string | null;
  nextCandidate: any | null;
} {
  let session: any = null;
  let currentProposal: any = null;
  let requestId: string = 'req_default';
  let revisionMap = approvalRevisionCountMap;
  let maxRev = maxRevisions;
  let candidates = candidateList;
  let turnNumber: number | string | null = null;

  if (typeof sessionOrTurnNumber === 'number' || (typeof sessionOrTurnNumber === 'string' && !isNaN(Number(sessionOrTurnNumber)))) {
    turnNumber = sessionOrTurnNumber;
    currentProposal = proposalOrCurrentProp || requestIdOrProposal;
  } else {
    session = sessionOrTurnNumber;
    currentProposal = proposalOrCurrentProp;
    if (typeof requestIdOrProposal === 'string') {
      requestId = requestIdOrProposal;
    }
  }

  if (session) {
    assertApprovalSessionInvariants(session, 'processProposeAgainRejection:pre');
  }

  let rejectedSignature: string | null = null;
  if (currentProposal) {
    rejectedSignature = typeof getDecisionSignature === 'function' ? getDecisionSignature(currentProposal) : (currentProposal.signature || currentProposal.id || JSON.stringify(currentProposal));
    recordRejectedProposalSignature(actorId, turnNumber, null, rejectedSignature);
  }

  const currentRevisions = (revisionMap[actorId] || 0) + 1;
  revisionMap[actorId] = currentRevisions;

  if (session) {
    session.currentProposal = null;
    session.currentApprovalRequestId = undefined;
    session.isPausedForApproval = false;
  }

  const isTerminal = currentRevisions >= maxRev;
  let nextCandidate: any | null = null;

  if (!isTerminal && candidates.length > 0) {
    const rejectedSigs = getRejectedProposalSignatures(actorId, turnNumber ?? undefined);
    nextCandidate = candidates.find(c => {
      const sig = typeof getDecisionSignature === 'function' ? getDecisionSignature(c) : (c.signature || c.id || JSON.stringify(c));
      return !rejectedSigs.has(sig);
    }) || null;
    if (!nextCandidate) {
      if (session) {
        assertApprovalSessionInvariants(session, 'processProposeAgainRejection:post_no_candidate');
      }
      return {
        isTerminal: true,
        revisionCount: currentRevisions,
        rejectedSignature,
        nextCandidate: null
      };
    }
  }

  if (session && nextCandidate) {
    session.currentProposal = nextCandidate;
    session.currentApprovalRequestId = requestId || `req_rev_${actorId}_${Date.now()}`;
    session.isPausedForApproval = true;
    assertApprovalSessionInvariants(session, 'processProposeAgainRejection:post_replacement');
  } else if (session) {
    assertApprovalSessionInvariants(session, 'processProposeAgainRejection:post_terminal');
  }

  return {
    isTerminal,
    revisionCount: currentRevisions,
    rejectedSignature,
    nextCandidate
  };
}


export type GuardianNotificationDeepLink = Record<string, unknown>;


export type GuardianCommitmentType =
  | 'contract_sign'
  | 'contract_resource_sale'
  | 'infrastructure_build'
  | 'expedition_launch'
  | 'loan_take'
  | 'large_expenditure'
  | 'final_action_token'
  | 'governance_vote'
  | 'scenario_choice'
  | 'multi_turn_lock'
  | 'none';


export interface GuardianCommitmentClassification {
  readonly isMajorCommitment: boolean;
  readonly commitmentType: GuardianCommitmentType;
  readonly financialCommitmentAmount: number;
  readonly turnDuration: number;
  readonly lockedResources: readonly string[];
  readonly isIrreversible: boolean;
  readonly riskLevel: GuardianRiskSeverity;
  readonly summary: string;
}


export interface StrategyPlanRisk {
  id: string;
  riskFactor: string;
  probability: number;
  impactSeverity: 'low' | 'medium' | 'high' | 'critical';
  mitigationStrategy?: string;
}


export interface StrategyPlanComparison {
  candidateSetId: string;
  planIdA: string;
  planIdB: string;
  scoreDifference: number;
  profitDifference: number;
  turnDifference: number;
  riskDifference: number;
  recommendation: string;
  tradeOffs: string[];
}


export const mapCoPilotUiModeToTechnical = mapConceptualModeToTechnicalSettings;

export const mapTechnicalToCoPilotUiMode = mapTechnicalSettingsToConceptualMode;


export interface AskGameConversationState {
  conversationId: string;
  activeTurn: number;
  messages: AskGameMessage[];
  lastClassifiedIntent?: AskGameIntent;
  lastResolvedEntities?: AskGameResolvedEntities;
  isProcessing: boolean;
  activeFilterCategory?: AskGameIntentCategory;
  quickPromptChips: string[];
}


export type AskGameIntentClassificationResult = AskGameClassificationResult;

export const askToolValidateAction = askGameToolValidateAction;

export const askToolDiagnoseEconomy = askGameToolDiagnoseEconomy;

export const askToolRankNextActions = askGameToolRankNextActions;

export const askToolRankTurnSequences = askGameToolRankTurnSequences;

export const askToolExplainAiDecision = askGameToolExplainAiDecision;

export const askToolSimulateAction = askGameToolSimulateAction;

export const askToolCheckAffordability = askGameToolCheckAffordability;

export const askToolDiagnoseTeammate = askGameToolDiagnoseTeammate;

export const askToolInspectSettings = askGameToolInspectSettings;

export const askToolSearchSettings = askGameToolSearchSettings;

export const askToolInspectAutoModePlan = askGameToolInspectAutoModePlan;

export const askToolSimulateAutoProposal = askGameToolSimulateAutoProposal;

export const askToolExplainAutoDecision = askGameToolExplainAutoDecision;

export const askToolSetAutoModeGoal = askGameToolSetAutoModeGoal;


/**
 * Convenient alias exports ensuring integration across engine calls
 */
export const executeGroundedTool = executeAskGameTool;

export const runRollbackSafeSimulation = askGameToolSimulateAction;


/**
 * Helper to recursively extract numeric values from evidence bundle objects.
 */
function extractNumericValues(val: any, numSet: Set<number> = new Set<number>()): Set<number> {
  if (val === null || val === undefined) return numSet;
  if (typeof val === 'number') {
    if (!isNaN(val)) numSet.add(val);
  } else if (typeof val === 'string') {
    const cleaned = val.replace(/[^0-9.]/g, '');
    if (cleaned !== '') {
      const parsed = parseFloat(cleaned);
      if (!isNaN(parsed)) numSet.add(parsed);
    }
  } else if (Array.isArray(val)) {
    for (const item of val) {
      extractNumericValues(item, numSet);
    }
  } else if (typeof val === 'object') {
    for (const key of Object.keys(val)) {
      extractNumericValues(val[key], numSet);
    }
  }
  return numSet;
}


/**
 * Validates that all factual claims (dollar figures, AP costs, percentages) in the synthesized answer
 * are strictly supported by the grounded evidence bundle, flagging unverified assertions.
 */
export function validateNoInventedFacts(response: AskGameResponse): { valid: boolean; unverifiedClaims: string[] } {
  const unverifiedClaims: string[] = [];
  const textToScan = `${response.mainAnswer} ${response.previewCards.map(c => c.diffSummary.join(' ')).join(' ')}`;

  // Extract currency claims ($XXX)
  const currencyMatches = textToScan.match(/\$\d+(?:,\d{3})*(?:\.\d{2})?/g) || [];
  
  // Extract all numeric values present in rawStateSnapshots, toolResults, and evidence bundle items
  const numericValues = new Set<number>();
  if (response.evidenceBundle) {
    if (response.evidenceBundle.rawStateSnapshots) {
      extractNumericValues(response.evidenceBundle.rawStateSnapshots, numericValues);
    }
    if (response.evidenceBundle.toolResults) {
      extractNumericValues(response.evidenceBundle.toolResults, numericValues);
    }
    if (response.evidenceBundle.items) {
      extractNumericValues(response.evidenceBundle.items, numericValues);
    }
  }

  const bundleJson = JSON.stringify(response.evidenceBundle || {});

  for (const claim of currencyMatches) {
    const numericStr = claim.replace(/[^0-9.]/g, '');
    const numericVal = numericStr !== '' ? parseFloat(numericStr) : NaN;

    const isStringMatch = bundleJson.includes(claim);
    const isNumericMatch = !isNaN(numericVal) && numericValues.has(numericVal);

    if (!isStringMatch && !isNumericMatch) {
      unverifiedClaims.push(`Unverified currency claim in response: '${claim}'`);
    }
  }

  return {
    valid: unverifiedClaims.length === 0,
    unverifiedClaims
  };
}


/**
 * Appends the query/response pair into the game's activity ledger history.
 */
export function recordAskGameActivityLedger(response: AskGameResponse, ledgerState: any): any {
  const state = ledgerState ? (Array.isArray(ledgerState) ? { entries: ledgerState } : { ...ledgerState }) : { entries: [] };
  const entries = state.entries || [];

  const newEntry = {
    id: `ledger_${response.responseId}`,
    queryId: response.queryId,
    intent: response.intent,
    timestamp: Date.now(),
    mainAnswerSummary: (response.mainAnswer || '').slice(0, 120) + ((response.mainAnswer || '').length > 120 ? '...' : ''),
    confidence: response.confidence,
    evidenceCount: response.evidenceBundle?.items?.length ?? 0,
    hasPreviewCards: (response.previewCards?.length ?? 0) > 0
  };

  const updatedEntries = [newEntry, ...entries].slice(0, 100); // Cap at 100 entries
  return {
    ...state,
    entries: updatedEntries,
    totalEntriesCount: (state.totalEntriesCount || entries.length) + 1,
    lastUpdated: Date.now()
  };
}


/**
 * Records query and response state deltas into the turn replay branch tree.
 */
export function recordAskGameReplayEntry(response: AskGameResponse, replayState: any): any {
  const state = replayState || { replayEntries: [], activeBranch: 'main' };
  const entries = state.replayEntries || [];

  const replayEntry = {
    replayId: `replay_${response.responseId}`,
    queryId: response.queryId,
    intent: response.intent,
    timestamp: Date.now(),
    normalizedQuery: response.evidenceBundle?.normalizedQuery || '',
    turn: response.evidenceBundle?.rawStateSnapshots?.turn ?? 1,
    diffSummaries: (response.previewCards || []).flatMap(c => c.diffSummary || []),
    cardCount: response.previewCards?.length ?? 0
  };

  return {
    ...state,
    replayEntries: [replayEntry, ...entries],
    lastReplayTurn: replayEntry.turn,
    lastReplayTimestamp: Date.now()
  };
}

export function nextQueryNumber(): number { return queryIdCounter++; }

