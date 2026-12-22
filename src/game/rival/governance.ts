// <imports> written by `npm run imports`: do not edit this block
import { type GuardianAiSettings, type GuardianRiskCategory } from '../saves/save-load-replay';
import {
  createDefaultGameActivityLedgerState, createGameActivityLedgerEvent, type GameActivityLedgerEvent, type GameActivityLedgerEventCategory,
  type GameActivityLedgerSeverity, type GameActivityLedgerState, type GuardianConfirmationToken, type GuardianDetectedRisk,
  type GuardianEvaluationContext, type GuardianEvaluationResult, type GuardianFailureMode, type GuardianFalsePositiveFeedback, type GuardianReplayEvent,
  type GuardianWarningDeduplicationRecord,
} from './decision-systems';
// </imports>
// ============================================================================
// SECTION 10: GOVERNANCE, APPROVALS, AND OVERSIGHT
// ============================================================================
export function computeGuardianRiskDeduplicationKey(
  riskCategory: GuardianRiskCategory,
  actionType: string,
  actorId: string
): string {
  return `${actorId}:${actionType}:${riskCategory}`;
}

export function shouldSuppressGuardianWarning(
  dedupKey: string,
  state: Record<string, unknown> | undefined | null,
  settings: GuardianAiSettings,
  currentTurn: number,
  currentTimestamp: number = Date.now()
): boolean {
  if (!state || !state.guardianWarningHistory || !settings.deduplication) return false;
  const historyMap = state.guardianWarningHistory as Record<string, GuardianWarningDeduplicationRecord>;
  const record = historyMap[dedupKey];
  if (!record) return false;

  const turnsPassed = currentTurn - record.turn;
  const secondsPassed = (currentTimestamp - record.timestamp) / 1000;

  const cooldownTurns = settings.deduplication.cooldownTurns ?? 1;
  const cooldownSeconds = settings.deduplication.cooldownSeconds ?? 30;

  if (turnsPassed < cooldownTurns && secondsPassed < cooldownSeconds) {
    return true;
  }

  return false;
}

// ----------------------------------------------------------------------------
// 3. False-Positive Feedback Loop Helpers (Req #30)
// ----------------------------------------------------------------------------

export function recordGuardianFalsePositiveFeedback(
  state: Record<string, unknown>,
  category: GuardianRiskCategory,
  actionType: string,
  timestamp: number = Date.now()
): Record<string, unknown> {
  const logs = Array.isArray(state.guardianFalsePositiveFeedbackLogs)
    ? [...(state.guardianFalsePositiveFeedbackLogs as readonly GuardianFalsePositiveFeedback[])]
    : [];
  const key = `${category}:${actionType}`;
  const idx = logs.findIndex((item) => `${item.category}:${item.actionType}` === key);

  if (idx >= 0) {
    logs[idx] = {
      ...logs[idx],
      count: logs[idx].count + 1,
      lastFeedbackTimestamp: timestamp,
    };
  } else {
    logs.push({
      feedbackId: `fp_${key}_${timestamp}`,
      category,
      actionType,
      count: 1,
      lastFeedbackTimestamp: timestamp,
    });
  }

  return {
    ...state,
    guardianFalsePositiveFeedbackLogs: logs,
  };
}

export function getGuardianFalsePositiveSensitivityAdjustment(
  state: Record<string, unknown> | undefined | null,
  category: GuardianRiskCategory,
  actionType: string
): number {
  if (!state || !Array.isArray(state.guardianFalsePositiveFeedbackLogs)) return 1.0;
  const logs = state.guardianFalsePositiveFeedbackLogs as readonly GuardianFalsePositiveFeedback[];
  const entry = logs.find((item) => item.category === category && item.actionType === actionType);
  if (!entry) return 1.0;

  if (entry.count >= 5) return 0.0;
  if (entry.count >= 3) return 0.3;
  if (entry.count >= 1) return 0.6;
  return 1.0;
}

// ----------------------------------------------------------------------------
// 8. Deep-Linked Notifications Integration Helper (Req #36)
// ----------------------------------------------------------------------------


// ----------------------------------------------------------------------------
// 9. Activity Ledger Integration Helper (Req #37)
// ----------------------------------------------------------------------------

export function dispatchGuardianLedgerEvent(
  state: Record<string, unknown>,
  eventType: string,
  evaluationResult: GuardianEvaluationResult,
  action?: Record<string, unknown>,
  token?: GuardianConfirmationToken
): Record<string, unknown> {
  if (!state) return state;

  const severity: GameActivityLedgerSeverity =
    evaluationResult.highestSeverity === 'critical'
      ? 'critical'
      : evaluationResult.highestSeverity === 'serious'
      ? 'warning'
      : 'info';

  const summary = `[Guardian AI] Event '${eventType}' for actor '${evaluationResult.actorId}': ${evaluationResult.summary}`;

  const ledgerEvent = createGameActivityLedgerEvent(
    'guardian_event' as GameActivityLedgerEventCategory,
    summary,
    {
      actorId: evaluationResult.actorId,
      eventType: `GUARDIAN_${eventType.toUpperCase()}`,
      severity,
      payload: {
        eventType,
        evaluationId: evaluationResult.evaluationId,
        actorId: evaluationResult.actorId,
        actionType: evaluationResult.actionType,
        highestSeverity: evaluationResult.highestSeverity,
        risksCount: evaluationResult.risks.length,
        allowedToProceed: evaluationResult.allowedToProceed,
        confirmationRequired: evaluationResult.confirmationRequired,
        tokenId: token?.id,
        action,
        failureMode: evaluationResult.failureMode,
      },
    }
  );

  const targetState = state as unknown as { gameActivityLedger?: GameActivityLedgerState; eventLogs?: GameActivityLedgerEvent[] };
  if (!targetState.gameActivityLedger) {
    targetState.gameActivityLedger = createDefaultGameActivityLedgerState();
  }
  if (!Array.isArray(targetState.gameActivityLedger.events)) {
    targetState.gameActivityLedger.events = [];
  }
  targetState.gameActivityLedger.events.unshift(ledgerEvent);
  if (targetState.gameActivityLedger.events.length > 500) {
    targetState.gameActivityLedger.events.pop();
  }
  targetState.eventLogs = targetState.gameActivityLedger.events;

  return state;
}

// ----------------------------------------------------------------------------
// 10. Replay Integration Helpers (Req #38)
// ----------------------------------------------------------------------------

export function recordGuardianReplayEvent(
  state: Record<string, unknown>,
  event: GuardianReplayEvent
): Record<string, unknown> {
  if (!state) return state;
  const existing = Array.isArray(state.guardianReplayEvents)
    ? [...(state.guardianReplayEvents as readonly GuardianReplayEvent[])]
    : [];
  existing.push(event);
  if (existing.length > 500) {
    existing.shift();
  }
  return {
    ...state,
    guardianReplayEvents: existing,
  };
}

// ----------------------------------------------------------------------------
// 11. Failure Safety GuardianFailureMode Helper (Req #42)
// ----------------------------------------------------------------------------

export function safeExecuteGuardianEvaluator(
  evaluatorFn: () => readonly GuardianDetectedRisk[],
  context: GuardianEvaluationContext,
  evaluatorId: string,
  fallbackBehavior: 'allow_with_warning' | 'allow_silent' | 'block_safety' = 'allow_with_warning'
): { risks: readonly GuardianDetectedRisk[]; failureMode?: GuardianFailureMode } {
  try {
    const risks = evaluatorFn();
    return { risks };
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    const errorName = err instanceof Error ? err.name : 'GuardianEvaluatorError';
    const evaluatorName = evaluatorId;
    const failureMode: GuardianFailureMode = {
      failed: true,
      errorName,
      errorMessage,
      fallbackBehavior,
      timestamp: Date.now(),
      evaluatorId,
      evaluatorName,
    };

    console.warn(`[Guardian AI Safety Boundary] Evaluator '${evaluatorId}' failed safely: ${errorMessage}`);

    let fallbackRisks: GuardianDetectedRisk[] = [];
    if (fallbackBehavior === 'block_safety') {
      fallbackRisks = [{
        id: `risk_fallback_${evaluatorName}_${Date.now()}`,
        category: 'rule_conflict',
        severity: 'critical',
        title: `Guardian AI Evaluator Error (${evaluatorName})`,
        description: `Evaluator '${evaluatorName}' threw an exception: ${errorMessage}. Action blocked under block_safety mode.`,
        evidence: [errorMessage],
        assumptions: [],
        probability: 1.0,
        estimatedImpact: 1.0,
        confidence: 1.0,
        reversible: true,
        immediate: true,
        triggeredSettingKeys: [],
        systemIds: ['guardian_ai'],
      }];
    } else if (fallbackBehavior === 'allow_with_warning') {
      fallbackRisks = [{
        id: `risk_fallback_${evaluatorName}_${Date.now()}`,
        category: 'system_error',
        severity: 'caution',
        title: `Guardian AI Evaluator Warning (${evaluatorName})`,
        description: `Evaluator '${evaluatorName}' threw an exception: ${errorMessage}. Action permitted with warning.`,
        evidence: [errorMessage],
        assumptions: [],
        probability: 0.5,
        estimatedImpact: 0.5,
        confidence: 0.5,
        reversible: true,
        immediate: true,
        triggeredSettingKeys: [],
        systemIds: ['guardian_ai'],
      }];
    }

    return { risks: fallbackRisks, failureMode };
  }
}

// =========================================
// CONFIRMATION TOKEN ENGINE
// =========================================

function normalizeValue(
  val: unknown,
  seenAncestors: Set<object>
): unknown {
  if (val === undefined || typeof val === 'function' || typeof val === 'symbol') {
    return undefined;
  }
  if (val === null || typeof val !== 'object') {
    return val;
  }
  if (seenAncestors.has(val as object)) {
    return '[Circular]';
  }
  seenAncestors.add(val as object);
  try {
    if (Array.isArray(val)) {
      return val.map(item => {
        const norm = normalizeValue(item, seenAncestors);
        return norm === undefined ? null : norm;
      });
    }
    const obj = val as Record<string, unknown>;
    const keys = Object.keys(obj).sort();
    const normalized: Record<string, unknown> = {};
    for (const k of keys) {
      const v = obj[k];
      const normV = normalizeValue(v, seenAncestors);
      if (normV !== undefined) {
        normalized[k] = normV;
      }
    }
    return normalized;
  } finally {
    seenAncestors.delete(val as object);
  }
}

export function normalizePayloadString(
  payload: Record<string, unknown> | undefined,
  seenAncestorsParam?: WeakSet<object> | Set<object>
): string {
  if (!payload || typeof payload !== 'object' || payload === null) return '{}';
  const seenAncestors = new Set<object>();
  try {
    const normalized = normalizeValue(payload, seenAncestors);
    if (typeof normalized === 'string') return normalized;
    return JSON.stringify(normalized ?? {});
  } catch {
    return '{}';
  }
}


export function computeDeterministicHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function hashNormalizedPayload(payload: Record<string, unknown> | undefined): string {
  return computeDeterministicHash(normalizePayloadString(payload));
}

export function computeStateHash(state: {
  day: number;
  turn: number;
  actorId?: string;
  currentCash?: number;
  currentActionTokens?: number;
}): string {
  const summary = `${state.day}_${state.turn}_${state.actorId ?? 'anon'}_${state.currentCash ?? 0}_${state.currentActionTokens ?? 0}`;
  return computeDeterministicHash(summary);
}

export function createGuardianConfirmationToken(params: {
  evaluationId: string;
  actorId: string;
  actionType: string;
  payload: Record<string, unknown> | undefined;
  state: { day: number; turn: number; actorId?: string; currentCash?: number; currentActionTokens?: number };
  createdTurn: number;
  ttlTurns?: number;
}): GuardianConfirmationToken {
  const normalizedPayloadHash = hashNormalizedPayload(params.payload);
  const stateHash = computeStateHash(params.state);
  const ttl = params.ttlTurns ?? 1;
  const tokenId = `gct_${params.evaluationId}_${params.createdTurn}_${computeDeterministicHash(params.actorId + params.actionType)}`;

  return {
    id: tokenId,
    evaluationId: params.evaluationId,
    actorId: params.actorId,
    actionType: params.actionType,
    normalizedPayloadHash,
    stateHash,
    createdTurn: params.createdTurn,
    expiresTurn: params.createdTurn + ttl,
    consumed: false,
  };
}

export interface GuardianTokenValidationResult {
  readonly valid: boolean;
  readonly code?: 'MISSING_TOKEN' | 'ALREADY_CONSUMED' | 'ACTOR_MISMATCH' | 'ACTION_MISMATCH' | 'PAYLOAD_HASH_MISMATCH' | 'STATE_DRIFT' | 'EXPIRED';
  readonly reason?: string;
}

export const CONSUMED_GUARDIAN_TOKENS = new Set<string>();

export function validateGuardianConfirmationToken(params: {
  token: GuardianConfirmationToken | null | undefined;
  currentActorId: string;
  currentActionType: string;
  currentPayload: Record<string, unknown> | undefined;
  currentState: { day: number; turn: number; actorId?: string; currentCash?: number; currentActionTokens?: number };
  currentTurn: number;
}): GuardianTokenValidationResult {
  const { token, currentActorId, currentActionType, currentPayload, currentState, currentTurn } = params;

  if (!token) {
    return { valid: false, code: 'MISSING_TOKEN', reason: 'No confirmation token provided for action execution.' };
  }

  if (token.consumed || (token.id && CONSUMED_GUARDIAN_TOKENS.has(token.id))) {
    return { valid: false, code: 'ALREADY_CONSUMED', reason: 'Confirmation token has already been consumed.' };
  }

  if (token.actorId !== currentActorId) {
    return { valid: false, code: 'ACTOR_MISMATCH', reason: `Actor mismatch: token issued for ${token.actorId}, requested by ${currentActorId}.` };
  }

  if (token.actionType !== currentActionType) {
    return { valid: false, code: 'ACTION_MISMATCH', reason: `Action type mismatch: token issued for ${token.actionType}, requested ${currentActionType}.` };
  }

  const currentPayloadHash = hashNormalizedPayload(currentPayload);
  if (token.normalizedPayloadHash !== currentPayloadHash) {
    return { valid: false, code: 'PAYLOAD_HASH_MISMATCH', reason: 'Payload modified after warning confirmation.' };
  }

  const currentStateHash = computeStateHash(currentState);
  if (token.stateHash !== currentStateHash) {
    return { valid: false, code: 'STATE_DRIFT', reason: 'Game state drift detected since token issuance.' };
  }

  if (currentTurn < token.createdTurn) {
    return { valid: false, code: 'EXPIRED', reason: `Confirmation token created on future turn ${token.createdTurn} (current: ${currentTurn}).` };
  }

  if (currentTurn > token.expiresTurn) {
    return { valid: false, code: 'EXPIRED', reason: `Confirmation token expired on turn ${token.expiresTurn} (current: ${currentTurn}).` };
  }

  return { valid: true };
}

export function consumeGuardianConfirmationToken(token: GuardianConfirmationToken): GuardianConfirmationToken {
  if (token) {
    (token as any).consumed = true;
    if (token.id) {
      CONSUMED_GUARDIAN_TOKENS.add(token.id);
    }
  }
  return token;
}

// GUARDIAN AI MILESTONE 2: DOMAIN RISK EVALUATORS & PIPELINE ENGINE

// ----------------------------------------------------------------------------
// LRU MEMOIZATION CACHE
// ----------------------------------------------------------------------------

export interface GuardianEvaluationCacheEntry {
  readonly cacheKey: string;
  readonly turn: number;
  readonly result: GuardianEvaluationResult;
}

export const GUARDIAN_EVALUATION_CACHE = new Map<string, GuardianEvaluationCacheEntry>();
export const GUARDIAN_CACHE_MAX_SIZE = 128;

// ----------------------------------------------------------------------------
// DEFENSIVE STATE EXTRACTOR HELPERS (ZERO BROAD ANY)
// ----------------------------------------------------------------------------

export function extractActorState(context: GuardianEvaluationContext): Record<string, unknown> | null {
  const gs = context.gameState as Record<string, unknown>;
  if (!gs || typeof gs !== 'object') return null;

  const actorMap = gs.actorsById as Record<string, Record<string, unknown>> | undefined;
  if (actorMap && actorMap[context.actorId]) {
    return actorMap[context.actorId];
  }

  if (context.actorId === 'player' && gs.player && typeof gs.player === 'object') {
    return gs.player as Record<string, unknown>;
  }

  if (context.actorId === 'ai' && gs.aiPlayer && typeof gs.aiPlayer === 'object') {
    return gs.aiPlayer as Record<string, unknown>;
  }

  if (gs.player && typeof gs.player === 'object') {
    return gs.player as Record<string, unknown>;
  }

  return null;
}

export function extractActorDebt(actor: Record<string, unknown> | null): {
  simpleLoansDebt: number;
  advLoansDebt: number;
  totalDebt: number;
  dailyLoanInterest: number;
} {
  if (!actor) {
    return { simpleLoansDebt: 0, advLoansDebt: 0, totalDebt: 0, dailyLoanInterest: 0 };
  }

  const loans = Array.isArray(actor.loans) ? actor.loans : [];
  const advLoans = Array.isArray(actor.advancedLoans) ? actor.advancedLoans : [];

  let simpleLoansDebt = 0;
  loans.forEach((l: unknown) => {
    if (l && typeof l === 'object') {
      const loanObj = l as Record<string, unknown>;
      const amount = typeof loanObj.amount === 'number' ? loanObj.amount : 0;
      const accrued = typeof loanObj.accrued === 'number' ? loanObj.accrued : 0;
      simpleLoansDebt += amount + accrued;
    }
  });

  let advLoansDebt = 0;
  advLoans.forEach((l: unknown) => {
    if (l && typeof l === 'object') {
      const loanObj = l as Record<string, unknown>;
      const amount = typeof loanObj.amount === 'number' ? loanObj.amount : 0;
      const accruedInterest = typeof loanObj.accruedInterest === 'number' ? loanObj.accruedInterest : 0;
      advLoansDebt += amount + accruedInterest;
    }
  });

  const totalDebt = simpleLoansDebt + advLoansDebt;
  const dailyLoanInterest = simpleLoansDebt * 0.05 + advLoansDebt * 0.08;

  return { simpleLoansDebt, advLoansDebt, totalDebt, dailyLoanInterest };
}

export function extractActorSupplies(actor: Record<string, unknown> | null): {
  currentSupplies: number;
  maxSupplies: number;
  ratio: number;
} {
  if (!actor) return { currentSupplies: 100, maxSupplies: 100, ratio: 1.0 };
  const currentSupplies = typeof actor.currentSupplies === 'number' ? actor.currentSupplies : 100;
  const maxSupplies = typeof actor.maxSupplies === 'number' ? actor.maxSupplies : 100;
  const ratio = maxSupplies > 0 ? currentSupplies / maxSupplies : 1.0;
  return { currentSupplies, maxSupplies, ratio };
}

export function extractActorCondition(actor: Record<string, unknown> | null): 'healthy' | 'strained' | 'critical' {
  if (!actor) return 'healthy';
  const cond = typeof actor.condition === 'string' ? actor.condition : 'healthy';
  if (cond === 'critical') return 'critical';
  if (cond === 'strained') return 'strained';
  return 'healthy';
}

export function extractActorInventory(actor: Record<string, unknown> | null): readonly string[] {
  if (!actor || !Array.isArray(actor.inventory)) return [];
  return actor.inventory.filter((item): item is string => typeof item === 'string');
}

export function extractActorEquipment(actor: Record<string, unknown> | null): readonly string[] {
  if (!actor || !Array.isArray(actor.equipment)) return [];
  return actor.equipment.filter((item): item is string => typeof item === 'string');
}

// ----------------------------------------------------------------------------
// 1. MAJOR COMMITMENT CLASSIFIER (Req #13)
// ----------------------------------------------------------------------------


// ----------------------------------------------------------------------------
// 2. DOMAIN RISK EVALUATORS (Reqs #14–#22, #31)
// ----------------------------------------------------------------------------

/**
 * Requirement #14: Bankruptcy & Liquidity Evaluator
 */
export function evaluateBankruptcyLiquidityRisk(
  context: GuardianEvaluationContext
): readonly GuardianDetectedRisk[] {
  const risks: GuardianDetectedRisk[] = [];
  const actor = extractActorState(context);
  const currentCash = context.currentCash;
  const debtInfo = extractActorDebt(actor);

  const payload = context.actionPayload || {};
  let actionCost = 0;
  if (typeof payload.cost === 'number') actionCost = payload.cost;
  else if (typeof payload.amount === 'number' && context.actionType !== 'take_advanced_loan' && context.actionType !== 'loan') {
    actionCost = payload.amount;
  } else if (typeof payload.price === 'number') actionCost = payload.price;

  const postActionCash = currentCash - actionCost;

  // 1-turn mandatory obligations
  const dailyMaintenance = typeof actor?.maintenanceCost === 'number' ? actor.maintenanceCost : (typeof actor?.dailyMaintenance === 'number' ? actor.dailyMaintenance : 0);
  const mandatoryObligations1Turn = dailyMaintenance + debtInfo.dailyLoanInterest;

  // Rule 1: Imminent Bankruptcy Risk
  if (actionCost > 0 && postActionCash < mandatoryObligations1Turn) {
    risks.push({
      id: `risk_bankruptcy_${context.actorId}_t${context.turn}_${context.actionType}`,
      category: 'bankruptcy',
      severity: 'critical',
      title: 'Imminent Bankruptcy Threat',
      description: 'Executing this action reduces liquid cash reserves below mandatory 1-turn maintenance and debt interest servicing requirements.',
      evidence: [
        `Current cash: ${Math.round(currentCash)}`,
        `Action cost: ${Math.round(actionCost)}`,
        `Post-action cash: ${Math.round(postActionCash)}`,
        `1-turn mandatory obligations: ${Math.round(mandatoryObligations1Turn)} (Upkeep: ${dailyMaintenance}, Debt Interest: ${Math.round(debtInfo.dailyLoanInterest)})`,
      ],
      assumptions: ['Turn end will deduct mandatory daily maintenance and debt interest.'],
      probability: 0.95,
      estimatedImpact: mandatoryObligations1Turn - postActionCash,
      confidence: 0.95,
      reversible: false,
      immediate: true,
      triggeredSettingKeys: ['evaluators.bankruptcy'],
      systemIds: ['economy', 'banking'],
    });
  }

  // Rule 2: Severe Liquidity Margin Breach (2-turn reserve)
  const mandatoryObligations2Turn = mandatoryObligations1Turn * 2;
  if (postActionCash >= mandatoryObligations1Turn && postActionCash < mandatoryObligations2Turn) {
    risks.push({
      id: `risk_liquidity_${context.actorId}_t${context.turn}_${context.actionType}`,
      category: 'liquidity',
      severity: 'serious',
      title: 'Liquidity Reserve Deficit',
      description: 'Post-action cash provides less than 2 turns of mandatory operating expenses, leaving zero buffer against unexpected events.',
      evidence: [
        `Post-action cash: ${Math.round(postActionCash)}`,
        `2-turn reserve threshold: ${Math.round(mandatoryObligations2Turn)}`,
      ],
      assumptions: ['Operating expenses remain constant over the next 2 turns.'],
      probability: 0.75,
      estimatedImpact: mandatoryObligations2Turn - postActionCash,
      confidence: 0.85,
      reversible: true,
      immediate: false,
      triggeredSettingKeys: ['evaluators.liquidity'],
      systemIds: ['economy'],
    });
  }

  // Rule 3: Excessive Debt Burden on New Borrowing
  if (['take_advanced_loan', 'loan', 'borrow'].includes(context.actionType.toLowerCase())) {
    const borrowAmount = typeof payload.amount === 'number' ? payload.amount : 5000;
    const postBorrowDebt = debtInfo.totalDebt + borrowAmount;
    const netWorth = typeof actor?.netWorth === 'number' ? actor.netWorth : Math.max(1000, currentCash);
    const debtRatio = postBorrowDebt / Math.max(1, netWorth);

    const limit = context.settings.thresholds?.debtToEquityRatioLimit ?? 2.5;
    if (debtRatio > limit) {
      risks.push({
        id: `risk_debt_${context.actorId}_t${context.turn}`,
        category: 'debt',
        severity: 'serious',
        title: 'Excessive Debt-to-Equity Ratio',
        description: `Taking this loan increases total debt (${Math.round(postBorrowDebt)}) to ${debtRatio.toFixed(2)}x net worth, exceeding safe limit (${limit}x).`,
        evidence: [
          `Post-borrow total debt: ${Math.round(postBorrowDebt)}`,
          `Net worth: ${Math.round(netWorth)}`,
          `Debt ratio: ${debtRatio.toFixed(2)}x (Threshold: ${limit}x)`,
        ],
        assumptions: ['Interest rate remains fixed.'],
        probability: 0.80,
        estimatedImpact: borrowAmount * 0.08 * 5,
        confidence: 0.90,
        reversible: false,
        immediate: false,
        triggeredSettingKeys: ['evaluators.debt', 'thresholds.debtToEquityRatioLimit'],
        systemIds: ['banking'],
      });
    }
  }

  // Rule 4: Protected Cash Reserve Breach
  const protectedCash = typeof actor?.protectedCash === 'number' ? actor.protectedCash : 0;
  if (protectedCash > 0 && postActionCash < protectedCash) {
    risks.push({
      id: `risk_cash_reserve_${context.actorId}_t${context.turn}`,
      category: 'cash_reserve',
      severity: 'caution',
      title: 'Protected Cash Reserve Intrusion',
      description: `Action spends cash designated as protected reserve (${protectedCash}).`,
      evidence: [
        `Post-action cash: ${Math.round(postActionCash)}`,
        `Protected cash limit: ${protectedCash}`,
      ],
      assumptions: ['Protected cash was set for emergency contingency.'],
      probability: 0.60,
      estimatedImpact: protectedCash - postActionCash,
      confidence: 0.80,
      reversible: true,
      immediate: true,
      triggeredSettingKeys: ['evaluators.cashReserve'],
      systemIds: ['economy'],
    });
  }

  return risks;
}

/**
 * Requirement #15: Contract Protection Evaluator
 */


