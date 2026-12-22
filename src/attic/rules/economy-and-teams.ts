// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.

const checkLoanEvent = (player: any, settings: GameSettingsState): typeof LOAN_EVENTS[0] | null => {
  if (!settings.loanEventsEnabled) return null;

  for (const event of LOAN_EVENTS) {
    if (event.triggerCondition(player)) {
      // Random chance to trigger (30% when conditions met)
      if (drawGameplayRandom('RandomEvents') < 0.3) {
        return event;
      }
    }
  }
  return null;
};


function getEffectiveInvestmentCost(cost: number, actor?: any): number {
  if (typeof cost !== 'number' || cost <= 0) return 0;
  let finalCost = cost;
  if (actor?.masteryUnlocks?.includes("Negotiator")) {
    finalCost = Math.floor(finalCost * 0.8);
  }
  if (actor?.costReductionPct || actor?.priceInflationPct) {
    const costRed = actor?.costReductionPct ?? 0;
    const priceInf = actor?.priceInflationPct ?? 0;
    const modifierMult = Math.max(0, 1 - costRed + priceInf);
    finalCost = Math.max(0, Math.round(finalCost * modifierMult));
  }
  return finalCost;
}

