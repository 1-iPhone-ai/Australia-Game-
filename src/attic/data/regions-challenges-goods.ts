// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.

export function isDiag2RuntimeEnabled(): boolean {
  return diag2RuntimeEnabled;
}


export function getBuiltinRelicItems(): Record<string, RelicRewardItem> {
  const map: Record<string, RelicRewardItem> = {};
  for (const r of PRESET_RELIC_ITEMS) {
    map[r.id] = JSON.parse(JSON.stringify(r));
  }
  return map;
}

const AI_RNG_MULTIPLIER = 48271;


// Special loan events (random triggers)
const LOAN_EVENTS = [
  {
    id: "loan_shark",
    name: "Loan Shark",
    amount: 800,
    interestRate: 0.50,
    term: 3,
    triggerCondition: (player: any) => player.money < 300,
    description: "Desperate times call for desperate measures"
  },
  {
    id: "government_relief",
    name: "Government Relief",
    amount: 600,
    interestRate: 0,
    term: 5,
    triggerCondition: (player: any) => (player.loans?.length || 0) >= 2,
    description: "Government aid for those in financial distress"
  },
  {
    id: "investor_backing",
    name: "Investor Backing",
    amount: 1500,
    interestRate: 0.10,
    term: 7,
    bonusResources: 3,
    triggerCondition: (player: any) => {
      const netWorth = player.money + (player.inventory?.length || 0) * 50;
      return netWorth > 3000;
    },
    description: "Investor impressed by your success"
  }
];

