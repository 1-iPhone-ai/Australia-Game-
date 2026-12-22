// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.

export const PUBLIC_COMMITMENT_TYPES: readonly PublicCommitmentType[] = [
  'capital',
  'recurring',
  'maintenance',
  'emergency',
  'recovery',
  'contingent'
] as const;


export const FISCAL_SUSTAINABILITY_RANK: Record<FiscalSustainabilityBand, number> = {
  very_strong: 0,
  strong: 1,
  stable: 2,
  vulnerable: 3,
  unsustainable: 4
};


export function buildPublicFinanceBackgroundAlerts(
  state: NationalPublicFinanceState | null | undefined
): Array<{ id: string; severity: 'info' | 'warning' | 'critical'; title: string; detail: string }> {
  if (!state) return [];
  const alerts: Array<{ id: string; severity: 'info' | 'warning' | 'critical'; title: string; detail: string }> = [];
  const fp = state.fiscalPosition;

  if (fp.pressure === 'critical' || fp.pressure === 'strained') {
    alerts.push({
      id: 'pf_bg_headroom',
      severity: fp.pressure === 'critical' ? 'critical' : 'warning',
      title: `National Fiscal Capacity ${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]}`,
      detail: `Fiscal headroom is ${fp.headroomBand.toUpperCase()} (${Math.round(fp.fiscalHeadroom)} pts); starting another major commitment now risks underfunding reserves or existing priorities.`
    });
  }
  if (
    state.expenditureProfile.maintenanceBand === 'very_high' ||
    state.expenditureProfile.maintenanceBand === 'unsustainable'
  ) {
    alerts.push({
      id: 'pf_bg_maintenance',
      severity: state.expenditureProfile.maintenanceBand === 'unsustainable' ? 'critical' : 'warning',
      title: `Infrastructure Maintenance Burden ${MAINTENANCE_BURDEN_LABEL[state.expenditureProfile.maintenanceBand]}`,
      detail: `Completed networks require ${fp.maintenanceLoad} pts of recurring upkeep (${state.expenditureProfile.maintenanceShare}% of commitments).`
    });
  }
  if (fp.emergencyLoad + fp.recoveryLoad >= 8) {
    alerts.push({
      id: 'pf_bg_recovery',
      severity: 'warning',
      title: 'Recovery Commitments Consuming Headroom',
      detail: `Temporary crisis and recovery programs absorb ${fp.emergencyLoad + fp.recoveryLoad} pts until recovery stabilizes.`
    });
  }
  if (state.fundingConflicts.length > 0) {
    const top = state.fundingConflicts[0];
    alerts.push({
      id: 'pf_bg_conflict',
      severity: top.severity === 'major' ? 'critical' : 'warning',
      title: `Priority Funding Conflict: ${top.commitmentATitle} vs ${top.commitmentBTitle}`,
      detail: top.explanation
    });
  }
  return alerts.slice(0, 4);
}


export function publicFinanceToWorldEvent(entry: FiscalHistoryEntry): {
  id: string;
  turn: number;
  category: string;
  severity: 'meaningful' | 'major' | 'critical';
  title: string;
  summary: string;
  regionIds: string[];
  sourceSystem: string;
} {
  const severity: 'meaningful' | 'major' | 'critical' =
    entry.significance === 'critical'
      ? 'critical'
      : entry.significance === 'major'
      ? 'major'
      : 'meaningful';
  return {
    id: entry.id,
    turn: entry.turn,
    category: 'governance',
    severity,
    title: entry.text,
    summary: `${entry.text} (Fiscal Capacity: ${FISCAL_PRESSURE_PLAY_LABEL[entry.pressure]}, Sustainability: ${FISCAL_SUSTAINABILITY_PLAY_LABEL[entry.sustainability]}).`,
    regionIds: entry.regionIds.length ? entry.regionIds : ['ACT'],
    sourceSystem: 'public_finance_v10_12'
  };
}

