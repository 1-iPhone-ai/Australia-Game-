// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.

export function recordGuardianWarningFired(
  dedupKey: string,
  state: Record<string, unknown>,
  turn: number,
  timestamp: number = Date.now()
): Record<string, unknown> {
  const existingHistory = { ...((state.guardianWarningHistory || {}) as Record<string, GuardianWarningDeduplicationRecord>) };
  existingHistory[dedupKey] = {
    riskKey: dedupKey,
    turn,
    timestamp,
  };

  const keys = Object.keys(existingHistory);
  const maxHistory = 100;
  if (keys.length > maxHistory) {
    const entries = Object.values(existingHistory).sort((a, b) => a.timestamp - b.timestamp);
    const toRemove = entries.slice(0, keys.length - maxHistory);
    for (const entry of toRemove) {
      delete existingHistory[entry.riskKey];
    }
  }

  return {
    ...state,
    guardianWarningHistory: existingHistory,
  };
}

export function dispatchGuardianNotification(
  state: Record<string, unknown> | undefined | null,
  addNotificationFn?: (notif: Notification) => void,
  risk?: GuardianDetectedRisk,
  evaluationResult?: GuardianEvaluationResult,
  deepLink?: GuardianNotificationDeepLink
): Notification {
  const notifId = `notif_g_${risk?.id || evaluationResult?.evaluationId || Date.now()}`;
  const day = typeof state?.day === 'number' ? state.day : 1;
  const notification: Notification = {
    id: notifId,
    type: 'warning',
    notificationType: 'warning' as NotificationType,
    message: risk ? `[Guardian AI] ${risk.title}: ${risk.description}` : (evaluationResult?.summary || 'Guardian AI Safety Notice'),
    timestamp: Date.now(),
    day,
    read: false,
    persistent: risk?.severity === 'critical',
    guardianRiskId: risk?.id,
    guardianEvaluationId: evaluationResult?.evaluationId,
    ledgerEventId: `evt_${notifId}`,
    ...(deepLink ? (deepLink as unknown as Record<string, unknown>) : {}),
  };

  if (addNotificationFn) {
    addNotificationFn(notification);
  }

  return notification;
}


export function verifyGuardianReplayEventDeterminism(
  recordedEvent: GuardianReplayEvent,
  replayedEvent: GuardianReplayEvent
): { deterministic: boolean; discrepancies: readonly string[] } {
  const discrepancies: string[] = [];

  if (recordedEvent.evaluationId !== replayedEvent.evaluationId) {
    discrepancies.push(`evaluationId mismatch: recorded '${recordedEvent.evaluationId}', replayed '${replayedEvent.evaluationId}'`);
  }
  if (recordedEvent.actorId !== replayedEvent.actorId) {
    discrepancies.push(`actorId mismatch: recorded '${recordedEvent.actorId}', replayed '${replayedEvent.actorId}'`);
  }
  if (recordedEvent.actionType !== replayedEvent.actionType) {
    discrepancies.push(`actionType mismatch: recorded '${recordedEvent.actionType}', replayed '${replayedEvent.actionType}'`);
  }
  if (recordedEvent.day !== replayedEvent.day) {
    discrepancies.push(`day mismatch: recorded '${recordedEvent.day}', replayed '${replayedEvent.day}'`);
  }
  if (recordedEvent.turn !== replayedEvent.turn) {
    discrepancies.push(`turn mismatch: recorded '${recordedEvent.turn}', replayed '${replayedEvent.turn}'`);
  }
  if (recordedEvent.highestSeverity !== replayedEvent.highestSeverity) {
    discrepancies.push(`highestSeverity mismatch: recorded '${recordedEvent.highestSeverity}', replayed '${replayedEvent.highestSeverity}'`);
  }
  if (recordedEvent.decisionTaken !== replayedEvent.decisionTaken) {
    discrepancies.push(`decisionTaken mismatch: recorded '${recordedEvent.decisionTaken}', replayed '${replayedEvent.decisionTaken}'`);
  }
  if (recordedEvent.stateHashBefore !== replayedEvent.stateHashBefore) {
    discrepancies.push(`stateHashBefore mismatch: recorded '${recordedEvent.stateHashBefore}', replayed '${replayedEvent.stateHashBefore}'`);
  }
  if (recordedEvent.stateHashAfter !== replayedEvent.stateHashAfter) {
    discrepancies.push(`stateHashAfter mismatch: recorded '${recordedEvent.stateHashAfter}', replayed '${replayedEvent.stateHashAfter}'`);
  }

  const recCats = (recordedEvent.detectedRiskCategories || []).slice().sort().join(',');
  const repCats = (replayedEvent.detectedRiskCategories || []).slice().sort().join(',');
  if (recCats !== repCats) {
    discrepancies.push(`detectedRiskCategories mismatch: recorded [${recCats}], replayed [${repCats}]`);
  }

  return {
    deterministic: discrepancies.length === 0,
    discrepancies,
  };
}


export function clearConsumedGuardianTokens(): void {
  CONSUMED_GUARDIAN_TOKENS.clear();
}

export function classifyGuardianCommitment(
  actionType: string,
  actionPayload: Record<string, unknown> | undefined,
  context: GuardianEvaluationContext
): GuardianCommitmentClassification {
  const normAction = (actionType || '').toLowerCase().trim();
  const payload = actionPayload || {};
  const currentCash = context.currentCash;

  let isMajorCommitment = false;
  let commitmentType: GuardianCommitmentType = 'none';
  let financialCommitmentAmount = 0;
  let turnDuration = 1;
  let lockedResources: readonly string[] = [];
  let isIrreversible = false;
  let riskLevel: GuardianRiskSeverity = 'informational';
  let summary = 'Standard routine action without major commitment.';

  if (['contract_accept', 'accept_regional_contract', 'accept_contract', 'contract_sign'].includes(normAction)) {
    isMajorCommitment = true;
    commitmentType = 'contract_sign';
    financialCommitmentAmount = typeof payload.deposit === 'number' ? payload.deposit : 0;
    turnDuration = typeof payload.durationTurns === 'number' ? payload.durationTurns : 5;
    if (Array.isArray(payload.requiredResources)) {
      lockedResources = payload.requiredResources.filter((r): r is string => typeof r === 'string');
    }
    isIrreversible = true;
    riskLevel = 'serious';
    summary = 'Accepting a regional contract binds resources and subjects actor to default penalties upon failure.';
  } else if (['sell_resources', 'sell'].includes(normAction)) {
    const resName = typeof payload.resource === 'string' ? payload.resource : typeof payload.resourceType === 'string' ? payload.resourceType : '';
    if (resName && context.activeContracts.length > 0) {
      isMajorCommitment = true;
      commitmentType = 'contract_resource_sale';
      lockedResources = [resName];
      riskLevel = 'critical';
      summary = `Selling '${resName}' risks breaching active contract fulfillment requirements.`;
    }
  } else if (['infrastructure_project', 'start_infrastructure_project', 'startinfrastructure', 'upgrade_regional_dev_level', 'infrastructure_build'].includes(normAction)) {
    isMajorCommitment = true;
    commitmentType = 'infrastructure_build';
    financialCommitmentAmount = typeof payload.cost === 'number' ? payload.cost : typeof payload.investmentAmount === 'number' ? payload.investmentAmount : 3000;
    isIrreversible = true;
    riskLevel = 'serious';
    summary = 'Constructing regional infrastructure commits major cash and increases recurring upkeep.';
  } else if (['expedition_begin', 'launch_expedition', 'launchexpedition', 'expedition_launch'].includes(normAction)) {
    isMajorCommitment = true;
    commitmentType = 'expedition_launch';
    financialCommitmentAmount = typeof payload.prepCost === 'number' ? payload.prepCost : 3000;
    turnDuration = typeof payload.durationTurns === 'number' ? payload.durationTurns : 3;
    isIrreversible = true;
    riskLevel = 'critical';
    summary = 'Launching an expedition locks supplies, health, and multi-turn movement trajectory.';
  } else if (['take_advanced_loan', 'loan', 'loan_take', 'borrow'].includes(normAction)) {
    isMajorCommitment = true;
    commitmentType = 'loan_take';
    financialCommitmentAmount = typeof payload.amount === 'number' ? payload.amount : 5000;
    riskLevel = 'serious';
    summary = 'Taking a loan increases immediate debt liabilities and recurring daily interest.';
  } else if (normAction === 'travel' && (typeof payload.travelDays === 'number' && payload.travelDays > 1 || context.currentActionTokens === 1)) {
    isMajorCommitment = true;
    commitmentType = 'multi_turn_lock';
    turnDuration = typeof payload.travelDays === 'number' ? payload.travelDays : 2;
    riskLevel = 'caution';
    summary = 'Multi-turn travel locks actor location and prevents region-bound operations.';
  } else if (typeof payload.cost === 'number' && payload.cost > 2000 || typeof payload.amount === 'number' && payload.amount > Math.max(1000, currentCash * 0.3)) {
    isMajorCommitment = true;
    commitmentType = 'large_expenditure';
    financialCommitmentAmount = typeof payload.cost === 'number' ? payload.cost : Number(payload.amount);
    riskLevel = 'caution';
    summary = 'Large cash expenditure significantly draws down liquid cash reserves.';
  } else if (normAction === 'end_turn' || context.currentActionTokens === 1) {
    isMajorCommitment = context.currentActionTokens === 1;
    commitmentType = 'final_action_token';
    riskLevel = 'caution';
    summary = 'Final action point of the turn; no remaining AP after execution.';
  } else if (['vote', 'propose_law', 'governance_approval', 'governance_vote'].includes(normAction)) {
    isMajorCommitment = true;
    commitmentType = 'governance_vote';
    riskLevel = 'caution';
    summary = 'Governance action commits team stance on legislation.';
  } else if (normAction === 'scenario_choice') {
    isMajorCommitment = true;
    commitmentType = 'scenario_choice';
    isIrreversible = true;
    riskLevel = 'serious';
    summary = 'Scenario choice permanently alters narrative branches and strategic posture.';
  }

  return {
    isMajorCommitment,
    commitmentType,
    financialCommitmentAmount,
    turnDuration,
    lockedResources,
    isIrreversible,
    riskLevel,
    summary,
  };
}

