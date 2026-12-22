// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.

/**
 * Requirement #21: Action Sequence Evaluator
 */
export function evaluateActionSequenceRisk(
  sequence: readonly string[],
  payloads: readonly Record<string, unknown>[],
  context: GuardianEvaluationContext
): readonly GuardianDetectedRisk[] {
  const risks: GuardianDetectedRisk[] = [];
  if (!sequence || sequence.length <= 1) return risks;

  let currentCash = context.currentCash;
  let currentAP = context.currentActionTokens;

  for (let i = 0; i < sequence.length; i++) {
    const act = sequence[i].toLowerCase();
    const payload = payloads[i] || {};
    const cost = typeof payload.cost === 'number' ? payload.cost : 0;
    const apCost = typeof payload.apCost === 'number' ? payload.apCost : 1;

    if (currentCash < cost) {
      risks.push({
        id: `risk_seq_cash_${context.actorId}_step_${i + 1}`,
        category: 'sequence_integrity',
        severity: 'critical',
        title: `Sequence Step ${i + 1} Cash Breach`,
        description: `Step ${i + 1} ('${sequence[i]}') costs ${cost}, but prior actions reduced available cash to ${Math.round(currentCash)}.`,
        evidence: [
          `Step ${i + 1}: '${sequence[i]}'`,
          `Required cash: ${cost}`,
          `Simulated cash: ${Math.round(currentCash)}`,
        ],
        assumptions: ['Sequence actions execute synchronously in specified order.'],
        probability: 0.95,
        estimatedImpact: cost,
        confidence: 0.95,
        reversible: false,
        immediate: false,
        triggeredSettingKeys: ['evaluators.sequenceIntegrity'],
        systemIds: ['action_tokens', 'economy'],
      });
      break;
    }

    if (currentAP < apCost) {
      risks.push({
        id: `risk_seq_ap_${context.actorId}_step_${i + 1}`,
        category: 'sequence_integrity',
        severity: 'critical',
        title: `Sequence Step ${i + 1} Action Point Depletion`,
        description: `Step ${i + 1} ('${sequence[i]}') requires ${apCost} AP, but prior steps exhausted available Action Points (${currentAP} AP remaining).`,
        evidence: [
          `Step ${i + 1}: '${sequence[i]}'`,
          `Required AP: ${apCost}`,
          `Simulated AP remaining: ${currentAP}`,
        ],
        assumptions: ['Sequence execution stops when AP reaches 0.'],
        probability: 0.95,
        estimatedImpact: 500,
        confidence: 0.95,
        reversible: false,
        immediate: false,
        triggeredSettingKeys: ['evaluators.sequenceIntegrity'],
        systemIds: ['action_tokens'],
      });
      break;
    }

    currentCash -= cost;
    currentAP -= apCost;
  }

  return risks;
}

