// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.

export const V109_VALUE_LABEL: Record<CapitalValueBand, string> = {
  very_low: 'VERY LOW',
  low: 'LOW',
  moderate: 'MODERATE',
  high: 'HIGH',
  very_high: 'VERY HIGH'
};


export function buildStrategicCapitalInputs(raw: {
  turn: number;
  actorId?: string;
  cash: number;
  apRemaining?: number | null;
  standardLoans?: any[];
  advancedLoans?: any[];
  explicitReserve?: number | null;
  projects?: any;
  contracts?: any;
  regionDeposits?: Record<string, Record<string, number>>;
  lr?: LivingRegionsState | null;
  national?: NationalSystemsState | null;
  industries?: IndustriesSupplyChainsState | null;
  networks?: StrategicInfrastructureState | null;
  megaprojects?: MegaprojectsPersisted | null;
  development?: NationalDevelopmentProfile | null;
  innovation?: InnovationCapabilitiesState | null;
  systemic?: NationalSystemicRiskState | null;
  priorities?: NationalPrioritiesState | null;
  geography?: EconomicGeographyState | null;
  workforce?: any;
  strategy?: { label?: string; reserve?: number | null; horizon?: 'short' | 'medium' | 'long' } | null;
  team?: { treasuryBalance?: number; requests?: Array<{ id: string; role: string; label: string; amount: number; regionId: string | null }> } | null;
  fogOfWar?: boolean;
}): StrategicCapitalInputs {
  const actorId = String(raw.actorId || 'player');
  const projRaw = raw.projects;
  const projList: any[] = Array.isArray(projRaw)
    ? projRaw
    : projRaw && typeof projRaw === 'object'
    ? Object.values(projRaw)
    : [];

  let maintenancePerTurn = 0;
  const infrastructureProjects: StrategicCapitalInputs['infrastructureProjects'] = [];
  for (const p of projList) {
    if (!p || typeof p.id !== 'string') continue;
    const st = String(p.status || 'available').toLowerCase();
    const completed = st === 'completed' || st === 'operational' || st === 'active';
    const paused = st === 'paused' || st === 'suspended' || st === 'stalled';
    const cost = Math.max(0, Number(p.cost ?? p.totalCost ?? 35000) || 35000);
    const contribs = p.contributions && typeof p.contributions === 'object' ? p.contributions : {};
    const actorContrib = Math.max(0, Number(contribs[actorId] ?? p.actorContribution ?? p.investedCash ?? 0) || 0);
    const totalContrib = Object.values(contribs).reduce((s: number, v: any) => s + (Number(v) || 0), 0);
    const investedCash = Math.min(cost, Math.max(actorContrib, Number(p.fundedAmount ?? p.investedCash ?? totalContrib) || 0));
    const maint = Math.max(0, Number(p.maintenanceCost ?? p.maintenance ?? 0) || 0);
    if (completed && maint > 0) maintenancePerTurn += maint;
    infrastructureProjects.push({
      id: String(p.id),
      name: String(p.title || p.name || p.id),
      regionId: String(p.regionId || p.region || 'NSW'),
      category: p.category || v109CategoryForProject(String(p.projectType || ''), String(p.title || p.name || '')),
      cost,
      investedCash,
      completed,
      paused,
      enablesIds: Array.isArray(p.enablesIds) ? p.enablesIds.map(String) : [],
      dependencies: Array.isArray(p.prerequisites || p.dependencies) ? (p.prerequisites || p.dependencies).map(String) : []
    });
  }

  const megaprojects: StrategicCapitalInputs['megaprojects'] = [];
  if (raw.megaprojects && typeof raw.megaprojects === 'object' && !Array.isArray(raw.megaprojects)) {
    for (const prog of Object.values(raw.megaprojects.programs || {})) {
      if (!prog) continue;
      const def = MEGAPROJECT_DEF_BY_KIND[prog.kind];
      const stg = prog.stages?.[prog.currentStageIndex];
      const nextStageCost = stg ? Math.max(15000, Number((stg as any).requiredCapital ?? (stg as any).cost ?? 55000) - Number((stg as any).progressCapital ?? (stg as any).fundedAmount ?? 0)) : 55000;
      const totalCost = (prog.stages || []).reduce((s, stItem: any) => s + (Number(stItem?.requiredCapital ?? stItem?.cost ?? 45000) || 45000), 0) || 120000;
      const myCap = Number(prog.contributorTotals?.[actorId]?.capital || 0);
      megaprojects.push({
        id: prog.kind,
        name: def?.title || prog.kind,
        regionId: (def as any)?.anchorRegions?.[0] || (def as any)?.primaryRegions?.[0] || 'NSW',
        totalCost,
        investedCash: myCap,
        nextStageCost,
        currentStageIndex: prog.currentStageIndex || 0,
        totalStages: prog.stages?.length || 3,
        completed: prog.status === 'completed',
        paused: prog.status === 'suspended' || prog.status === 'stalled',
        cancelled: Boolean(prog.abandoned),
        abandoned: Boolean(prog.abandoned),
        dependencies: [],
        unlocks: [def?.title || prog.kind]
      });
    }
  }

  const conRaw = raw.contracts;
  const conList: any[] = Array.isArray(conRaw)
    ? conRaw
    : conRaw && typeof conRaw === 'object'
    ? Object.values(conRaw)
    : [];
  const regionalContracts: StrategicCapitalInputs['regionalContracts'] = conList
    .filter(c => c && typeof c.id === 'string')
    .map(c => ({
      id: String(c.id),
      name: String(c.title || c.name || c.id),
      regionId: String(c.regionId || c.region || 'NSW'),
      category: String(c.category || c.contractType || 'contract'),
      cost: Math.max(0, Number(c.cost ?? c.requiredCapital ?? 15000) || 15000),
      reward: Math.max(0, Number(c.reward ?? c.payout ?? 25000) || 25000),
      turnsLeft: Math.max(1, Number(c.turnsRemaining ?? c.turnsLeft ?? 3) || 3),
      completed: String(c.status || '').toLowerCase() === 'completed'
    }));

  const loans: StrategicCapitalInputs['loans'] = [];
  let debtTotal = 0;
  let debtServicePerTurn = 0;
  for (const [idx, l] of (Array.isArray(raw.standardLoans) ? raw.standardLoans : []).entries()) {
    if (!l) continue;
    const amt = Math.max(0, Number(l.amount ?? l.principalRemaining ?? 0) || 0);
    const rate = Number.isFinite(Number(l.interestRate)) ? Number(l.interestRate) : 0.25;
    const svc = Math.round(amt * rate);
    debtTotal += amt + (Number(l.accrued) || 0);
    debtServicePerTurn += svc;
    loans.push({
      id: String(l.id || `loan_${idx}`),
      label: `Standard Loan #${idx + 1}`,
      principal: amt,
      remainingAmount: amt + (Number(l.accrued) || 0),
      perTurnService: svc,
      interestRate: rate,
      turnsRemaining: 3,
      isOverdue: false
    });
  }
  for (const [idx, l] of (Array.isArray(raw.advancedLoans) ? raw.advancedLoans : []).entries()) {
    if (!l) continue;
    const amt = Math.max(0, Number(l.amount ?? l.principalRemaining ?? 0) || 0);
    const rate = Number.isFinite(Number(l.actualInterestRate ?? l.interestRate)) ? Number(l.actualInterestRate ?? l.interestRate) : 0.12;
    const svc = Math.round(amt * rate);
    debtTotal += amt + (Number(l.accruedInterest) || 0);
    debtServicePerTurn += svc;
    loans.push({
      id: String(l.id || `adv_loan_${idx}`),
      label: `Facility #${idx + 1}`,
      principal: amt,
      remainingAmount: amt + (Number(l.accruedInterest) || 0),
      perTurnService: svc,
      interestRate: rate,
      turnsRemaining: Math.max(1, Number(l.turnsRemaining ?? 4) || 4),
      isOverdue: false
    });
  }

  const regionalInvestments: Record<string, number> = {};
  for (const [reg, byActor] of Object.entries(raw.regionDeposits || {})) {
    const v = Math.round(Number(byActor?.[actorId] || 0));
    if (v > 0) regionalInvestments[reg] = v;
  }

  const innovationAdapted = raw.innovation
    ? {
        ...raw.innovation,
        domains: Object.values(raw.innovation.capabilities || {}).map((c: any) => ({
          id: c.id,
          name: (CAPABILITY_DEF_BY_ID as any)[c.id]?.label || c.id,
          state: c.maturity === 'unavailable' ? 'none' : 'accelerating',
          readinessScore: Number(c.readinessScore || 50),
          unlocks: [(CAPABILITY_DEF_BY_ID as any)[c.id]?.label || c.id]
        }))
      }
    : null;

  const sysBand = (raw.systemic as any)?.overallResilienceBand ?? (raw.systemic as any)?.resiliencePosture ?? (raw.systemic as any)?.condition;
  const resilienceAdapted = raw.systemic
    ? {
        systemicRisk: {
          overallExposure:
            sysBand === 'critical'
              ? 82
              : sysBand === 'high_risk' || sysBand === 'fragile'
              ? 66
              : sysBand === 'strained'
              ? 48
              : 24
        },
        bottlenecks: (raw.national?.bottlenecks || []).map((b: any, idx: number) => ({
          id: `bot_${idx}_${b.regionId}`,
          label: `${b.regionId} ${b.network} bottleneck`,
          regionId: b.regionId,
          severityScore: b.severity === 'critical' ? 85 : b.severity === 'high' ? 68 : 45
        }))
      }
    : null;

  const prioritiesAdapted = raw.priorities
    ? {
        priorities: (raw.priorities.active || []).map((p: any) => ({
          id: p.definitionId,
          title: p.label,
          domain: p.category || 'infrastructure',
          urgencyScore: p.urgency === 'critical' ? 88 : p.urgency === 'urgent' ? 74 : p.urgency === 'important' ? 58 : 40,
          targetRegions: p.relevantRegionIds || []
        }))
      }
    : null;

  const geographyAdapted = raw.geography
    ? {
        competitiveness: Object.values(raw.geography.regions || {}).map((r: any) => ({
          regionId: r.regionId,
          overallAttractiveness: v108AttrOverall(r.attractiveness)
        })),
        specializations: Object.values(raw.geography.regions || {}).map((r: any) => ({
          regionId: r.regionId,
          primaryRole: r.role?.primary || 'Balanced'
        })),
        allocations: raw.geography.competitions || []
      }
    : null;

  return {
    turn: Math.max(1, Number(raw.turn) || 1),
    actorId,
    cash: Math.max(0, Number(raw.cash) || 0),
    maintenancePerTurn,
    debtTotal,
    debtServicePerTurn,
    apCurrent: raw.apRemaining ?? 3,
    apMax: 5,
    gi3ReserveTarget: raw.explicitReserve ?? raw.strategy?.reserve ?? null,
    gi3Horizon: raw.strategy?.horizon ?? 'medium',
    gi3Posture: raw.strategy?.label ?? 'balanced',
    teamTreasuryBalance: raw.team?.treasuryBalance ?? null,
    teamRequests: raw.team?.requests ?? [],
    loans,
    infrastructureProjects,
    megaprojects,
    regionalContracts,
    ownedAssets: [],
    regionalInvestments,
    nationalSystems: raw.national,
    supplyChains: raw.industries,
    infrastructureNetworks: raw.networks,
    developmentStrategy: raw.development,
    innovation: innovationAdapted,
    resilience: resilienceAdapted,
    priorities: prioritiesAdapted,
    geography: geographyAdapted,
    ...(raw.workforce ? { workforce: raw.workforce } : {}),
    fogOfWar: Boolean(raw.fogOfWar)
  };
}


function evaluateStrategicCapitalGuardian(context: any): Array<{
  ruleId: string;
  ruleName: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  passed: boolean;
  message: string;
  recommendation: string;
  autoFixAvailable: boolean;
}> {
  const scState: StrategicCapitalState | null | undefined = context?.strategicCapital ?? context?.gameState?.strategicCapitalState;
  if (!scState) return [];
  const warn = strategicCapitalGuardianWarning(scState);
  if (!warn || !warn.triggered) return [];
  return [
    {
      ruleId: 'v109_strategic_capital_overextension',
      ruleName: 'Strategic Capital Overextension & Crowd-Out',
      severity: warn.severity === 'critical' ? 'CRITICAL' : warn.severity === 'warning' ? 'HIGH' : 'MEDIUM',
      passed: false,
      message: `${warn.headline}: ${warn.reasons.join(' ')}`,
      recommendation: 'Preserve liquidity buffer, complete high-leverage unfinished commitments, or sequence prerequisites before major capital lock-in.',
      autoFixAvailable: false
    }
  ];
}

/** PLAY surface compact card: Strategic Capital & Competing Opportunities */
export const StrategicCapitalPlayCard: React.FC<{
  state: StrategicCapitalState | null;
  theme: any;
  onOpenCenter: () => void;
  onAsk: (q: string) => void;
}> = ({ state, theme, onOpenCenter, onAsk }) => {
  const [previewOppId, setPreviewOppId] = useState<string | null>(null);
  if (!state) return null;
  const pos = state.capitalPositions[state.primaryActorId];
  if (!pos) return null;

  const topOpps = state.opportunities.slice(0, 3);
  const topConflict = state.allocationConflicts[0] || null;
  const topCrowdOut = state.crowdOuts[0] || null;
  const preview = previewOppId ? buildMajorInvestmentCapitalPreview(state, previewOppId) : null;

  const flexBadgeColor =
    pos.flexibility === 'very_high' || pos.flexibility === 'high'
      ? 'bg-emerald-900/60 text-emerald-200 border-emerald-600/60'
      : pos.flexibility === 'moderate'
      ? 'bg-amber-900/60 text-amber-200 border-amber-600/60'
      : 'bg-rose-900/60 text-rose-200 border-rose-600/60';

  return (
    <section
      aria-label="Strategic Capital Allocation"
      className={`${theme?.card || 'bg-slate-900/90'} border border-amber-700/70 rounded-lg px-3 py-2 text-xs flex flex-col gap-1.5`}
      data-testid="sc-play-card"
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="font-semibold text-amber-300 flex items-center gap-1.5">
          <span>💰 STRATEGIC CAPITAL</span>
          <span className={`px-1.5 py-0.5 rounded border text-[10px] ${flexBadgeColor}`}>
            Flexibility: {V109_FLEXIBILITY_LABEL[pos.flexibility]}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onAsk('What should I fund next?')}
            className="px-2 py-0.5 rounded bg-amber-900/60 hover:bg-amber-800/80 text-amber-200 border border-amber-700/60 text-[11px]"
          >
            Ask: Next Dollar?
          </button>
          <button
            type="button"
            onClick={onOpenCenter}
            className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 text-[11px]"
          >
            Compare Capital Choices
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5 text-[11px] bg-slate-950/60 rounded p-1.5 border border-slate-800">
        <div>
          <div className="text-slate-400">Cash</div>
          <div className="font-semibold text-slate-100">{v109Money(pos.cash)}</div>
        </div>
        <div>
          <div className="text-slate-400">Committed + Due</div>
          <div className="font-semibold text-amber-300">{v109Money(pos.committedCapital + pos.nearTermObligations)}</div>
        </div>
        <div>
          <div className="text-slate-400">Discretionary</div>
          <div className="font-semibold text-emerald-300">{v109Money(pos.discretionaryCapital)}</div>
        </div>
      </div>

      {topOpps.length > 0 && (
        <div className="flex flex-col gap-1">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Top Competing Opportunities</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
            {topOpps.map(opp => {
              const isSelected = previewOppId === opp.id;
              return (
                <button
                  key={opp.id}
                  type="button"
                  onClick={() => setPreviewOppId(isSelected ? null : opp.id)}
                  className={`text-left px-2 py-1 rounded border transition ${
                    isSelected
                      ? 'bg-amber-950/70 border-amber-500 text-amber-100'
                      : 'bg-slate-900/70 border-slate-700/70 hover:border-amber-600/60 text-slate-200'
                  }`}
                >
                  <div className="font-medium truncate">{opp.label}</div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span className="text-amber-300 font-semibold">{v109Money(opp.remainingCost)}</span>
                    <span>Strat {opp.strategicValue} · Enab {opp.enablingValue}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {preview && (
        <div className="bg-slate-950/80 border border-amber-600/60 rounded p-2 text-[11px] flex flex-col gap-1" data-testid="sc-preview-card">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-amber-200">Capital Preview: {preview.label} ({v109Money(preview.cost)})</span>
            <button
              type="button"
              onClick={() => setPreviewOppId(null)}
              className="text-slate-400 hover:text-slate-200 text-[10px]"
            >
              Close
            </button>
          </div>
          <div className="text-slate-300">
            Discretionary: <span className="text-emerald-300">{v109Money(preview.discretionaryBefore)}</span> →{' '}
            <span className={preview.discretionaryAfter < 0 ? 'text-rose-400 font-semibold' : 'text-amber-300'}>
              {v109Money(preview.discretionaryAfter)}
            </span>{' '}
            · Flexibility: {V109_FLEXIBILITY_LABEL[preview.flexibilityBefore]} → {V109_FLEXIBILITY_LABEL[preview.flexibilityAfter]}
          </div>
          {preview.crowdedOutLabels.length > 0 && (
            <div className="text-rose-300">
              Crowds Out: {preview.crowdedOutLabels.join(', ')}
            </div>
          )}
          <div className="text-sky-300">{preview.sequenceImpact}</div>
        </div>
      )}

      {!preview && (topConflict || topCrowdOut) && (
        <div className="text-[11px] text-slate-300 bg-slate-950/40 rounded px-2 py-1 border border-slate-800/80">
          <span className="text-amber-300 font-medium">Tradeoff: </span>
          {topConflict ? topConflict.tradeoffSummary : topCrowdOut?.summary}
        </div>
      )}
    </section>
  );
};


/** INTELLIGENCE surface center: 11-view Strategic Capital & Investment Climate Center */
export const StrategicCapitalCenter: React.FC<{
  state: StrategicCapitalState | null;
  theme: any;
  onAsk?: (q: string) => void;
}> = ({ state, theme, onAsk }) => {
  const [tab, setTab] = useState<
    | 'position'
    | 'opportunities'
    | 'crowd_out'
    | 'sequences'
    | 'portfolio'
    | 'climate'
    | 'competition'
    | 'stranded'
    | 'conflicts'
    | 'financing'
    | 'history'
  >('position');
  const [selectedOppId, setSelectedOppId] = useState<string>('');

  if (!state) {
    return <div className="p-3 text-xs text-slate-400">Strategic Capital telemetry unavailable.</div>;
  }

  const pos = state.capitalPositions[state.primaryActorId];
  const port = state.portfolios[state.primaryActorId];
  const activeOppId = selectedOppId || state.opportunities[0]?.id || '';
  const financing = activeOppId ? compareCapitalFinancingOptions(state, activeOppId) : null;

  const tabs: Array<{ id: typeof tab; label: string }> = [
    { id: 'position', label: '1. Capital Position' },
    { id: 'opportunities', label: '2. Opportunities' },
    { id: 'crowd_out', label: '3. Crowd-Out' },
    { id: 'sequences', label: '4. Sequences' },
    { id: 'portfolio', label: '5. Portfolio' },
    { id: 'climate', label: '6. Climate' },
    { id: 'competition', label: '7. Regional Capital' },
    { id: 'stranded', label: '8. Stranded Capital' },
    { id: 'conflicts', label: '9. Conflicts' },
    { id: 'financing', label: '10. Cash vs Debt' },
    { id: 'history', label: '11. History' }
  ];

  return (
    <div className={`${theme?.card || 'bg-slate-900'} border border-amber-700/60 rounded-lg p-3 text-xs flex flex-col gap-3`} data-testid="sc-intelligence-center">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h3 className="text-sm font-bold text-amber-300">V10.9 Strategic Capital Allocation & Investment Climate</h3>
          <p className="text-[11px] text-slate-400">
            What deserves the next dollar — and what are you NOT funding because you chose this instead?
          </p>
        </div>
        {onAsk && (
          <div className="flex items-center gap-1 flex-wrap">
            <button
              type="button"
              onClick={() => onAsk('What should I fund next?')}
              className="px-2 py-1 rounded bg-amber-900/60 hover:bg-amber-800 text-amber-200 border border-amber-700/60 text-[11px]"
            >
              What should I fund next?
            </button>
            <button
              type="button"
              onClick={() => onAsk('What am I not funding if I choose this instead?')}
              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 text-[11px]"
            >
              What am I crowding out?
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-1 border-b border-slate-800 pb-2">
        {tabs.map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-2 py-1 rounded text-[11px] font-medium transition ${
              tab === t.id
                ? 'bg-amber-600 text-slate-950'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'position' && pos && (
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="bg-slate-950/70 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">Headline Cash</div>
              <div className="text-sm font-bold text-slate-100">{v109Money(pos.cash)}</div>
            </div>
            <div className="bg-slate-950/70 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">Committed Capital</div>
              <div className="text-sm font-bold text-amber-300">{v109Money(pos.committedCapital)}</div>
            </div>
            <div className="bg-slate-950/70 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">Near-Term Obligations</div>
              <div className="text-sm font-bold text-rose-300">{v109Money(pos.nearTermObligations)}</div>
            </div>
            <div className="bg-slate-950/70 p-2 rounded border border-slate-800">
              <div className="text-slate-400 text-[10px]">Discretionary Capital</div>
              <div className="text-sm font-bold text-emerald-300">{v109Money(pos.discretionaryCapital)}</div>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
            <div className="bg-slate-950/50 p-2 rounded border border-slate-800/80">
              <div className="text-slate-400">Liquidity Buffer</div>
              <div className="font-semibold text-sky-300">{v109Money(pos.liquidityBuffer)}</div>
            </div>
            <div className="bg-slate-950/50 p-2 rounded border border-slate-800/80">
              <div className="text-slate-400">Flexibility Band</div>
              <div className="font-semibold text-amber-200">{V109_FLEXIBILITY_LABEL[pos.flexibility]}</div>
            </div>
            <div className="bg-slate-950/50 p-2 rounded border border-slate-800/80">
              <div className="text-slate-400">Capital Pressure</div>
              <div className="font-semibold text-rose-200">{V109_PRESSURE_LABEL[pos.capitalPressure]}</div>
            </div>
            <div className="bg-slate-950/50 p-2 rounded border border-slate-800/80">
              <div className="text-slate-400">Debt Pressure</div>
              <div className="font-semibold">{pos.debtPressure}/100</div>
            </div>
            <div className="bg-slate-950/50 p-2 rounded border border-slate-800/80">
              <div className="text-slate-400">Maintenance Exposure</div>
              <div className="font-semibold">{pos.maintenanceExposure}/100</div>
            </div>
          </div>
          <div className="bg-slate-950/60 p-2 rounded border border-slate-800">
            <div className="font-semibold text-slate-300 mb-1">Active Commitments Ledger ({state.commitments.length})</div>
            <div className="flex flex-col gap-1">
              {state.commitments.map(c => (
                <div key={c.id} className="flex items-center justify-between text-[11px] border-b border-slate-800/60 pb-1">
                  <span>
                    <span className="text-amber-300 font-medium">[{c.sourceType.toUpperCase()}]</span> {c.label}
                  </span>
                  <span className="text-slate-300">
                    Committed {v109Money(c.amount)} · Remaining <span className="text-amber-200 font-semibold">{v109Money(c.remainingAmount)}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'opportunities' && (
        <div className="flex flex-col gap-2">
          <div className="text-[11px] text-slate-300">
            Ranked by Strategic, Immediate, Enabling, and Resilience value (no fake ROI percentages).
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="border-b border-slate-700 text-slate-400">
                  <th className="py-1 pr-2">Opportunity</th>
                  <th className="py-1 pr-2">Region</th>
                  <th className="py-1 pr-2">Cost</th>
                  <th className="py-1 pr-2">Immediate</th>
                  <th className="py-1 pr-2">Strategic</th>
                  <th className="py-1 pr-2">Enabling</th>
                  <th className="py-1 pr-2">Resilience</th>
                  <th className="py-1 pr-2">Crowd-Out</th>
                </tr>
              </thead>
              <tbody>
                {state.opportunities.map(opp => (
                  <tr key={opp.id} className="border-b border-slate-800/70 hover:bg-slate-800/40">
                    <td className="py-1.5 pr-2 font-medium text-amber-200">{opp.label}</td>
                    <td className="py-1.5 pr-2">{opp.regionId || 'National'}</td>
                    <td className="py-1.5 pr-2 font-semibold">{v109Money(opp.remainingCost)}</td>
                    <td className="py-1.5 pr-2">{V109_VALUE_LABEL[v109ValBand(opp.immediateValue)]} ({opp.immediateValue})</td>
                    <td className="py-1.5 pr-2">{V109_VALUE_LABEL[v109ValBand(opp.strategicValue)]} ({opp.strategicValue})</td>
                    <td className="py-1.5 pr-2">{V109_VALUE_LABEL[v109ValBand(opp.enablingValue)]} ({opp.enablingValue})</td>
                    <td className="py-1.5 pr-2">{V109_VALUE_LABEL[v109ValBand(opp.resilienceValue)]} ({opp.resilienceValue})</td>
                    <td className="py-1.5 pr-2 text-rose-300">{opp.crowdOutRisk}/100</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'crowd_out' && (
        <div className="flex flex-col gap-2">
          {state.crowdOuts.map(co => (
            <div key={co.chosenOpportunityId} className="bg-slate-950/70 p-2.5 rounded border border-slate-800 flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-amber-200">If You Fund: {co.chosenLabel}</span>
                <span className="text-[11px] px-1.5 py-0.5 rounded bg-rose-950/70 border border-rose-700/60 text-rose-200">
                  Crowd-Out Severity: {co.crowdOutSeverity}/100
                </span>
              </div>
              <div className="text-slate-300">{co.summary}</div>
              <div className="text-[11px] text-slate-400">
                Post-Choice Discretionary: <span className="text-emerald-300">{v109Money(co.postChoiceDiscretionaryCapital)}</span> ·
                Post-Choice Flexibility: <span className="text-amber-300">{V109_FLEXIBILITY_LABEL[co.postChoiceFlexibility]}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'sequences' && (
        <div className="flex flex-col gap-2">
          {state.sequences.length === 0 ? (
            <div className="text-slate-400">No multi-step sequences currently active.</div>
          ) : (
            state.sequences.map(seq => (
              <div key={seq.id} className="bg-slate-950/70 p-2.5 rounded border border-slate-800 flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-amber-200">{seq.name}</span>
                  <span className="text-[11px] text-emerald-300">
                    Total Known Cost: {v109Money(seq.totalKnownCost)} ({seq.hasHardDependency ? 'Hard Prerequisite' : 'Soft Synergy'})
                  </span>
                </div>
                <div className="text-slate-300">{seq.strategicPurpose}</div>
                <div className="flex flex-col gap-1 pl-2 border-l-2 border-amber-600/60">
                  {seq.steps.map(st => (
                    <div key={st.opportunityId} className="text-[11px]">
                      <span className="font-semibold text-amber-300">Step {st.order}: {st.label}</span> ({v109Money(st.cost)}) — {st.reason}
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'portfolio' && port && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between bg-slate-950/70 p-2 rounded border border-slate-800">
            <div>
              <span className="text-slate-400">Portfolio Posture: </span>
              <span className="font-bold text-amber-300 uppercase">{port.posture.replace(/_/g, ' ')}</span>
            </div>
            <div>
              <span className="text-slate-400">Concentration Risk: </span>
              <span className="font-bold text-rose-300">{port.concentrationRisk}/100</span>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            {Object.entries(port.byCategory).map(([cat, share]) => (
              <div key={cat} className="bg-slate-950/50 p-2 rounded border border-slate-800">
                <div className="text-slate-400 capitalize">{cat}</div>
                <div className="font-semibold text-slate-100">{share}%</div>
              </div>
            ))}
          </div>
          <div className="bg-slate-950/60 p-2 rounded border border-slate-800">
            <div className="font-semibold text-slate-300 mb-1">Regional Capital Share</div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(port.byRegion).map(([reg, sh]) => (
                <span key={reg} className="px-2 py-0.5 rounded bg-slate-800 text-amber-200 border border-slate-700">
                  {reg}: {sh}%
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'climate' && (
        <div className="flex flex-col gap-2">
          <div className="bg-slate-950/70 p-2.5 rounded border border-slate-800">
            <div className="text-sm font-bold text-amber-300 uppercase">
              Climate: {state.investmentClimate.overallClimate.replace(/_/g, ' ')}
            </div>
            <div className="text-slate-300 mt-0.5">
              Dominant Capital Theme: <span className="font-semibold text-emerald-300">{state.investmentClimate.dominantCapitalTheme}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
            <div className="bg-slate-950/50 p-2 rounded border border-slate-800">
              <div className="text-slate-400">Infra Demand</div>
              <div className="font-semibold">{state.investmentClimate.infrastructureDemand}/100</div>
            </div>
            <div className="bg-slate-950/50 p-2 rounded border border-slate-800">
              <div className="text-slate-400">Resilience Urgency</div>
              <div className="font-semibold">{state.investmentClimate.resilienceUrgency}/100</div>
            </div>
            <div className="bg-slate-950/50 p-2 rounded border border-slate-800">
              <div className="text-slate-400">Innovation Opp</div>
              <div className="font-semibold">{state.investmentClimate.innovationOpportunity}/100</div>
            </div>
            <div className="bg-slate-950/50 p-2 rounded border border-slate-800">
              <div className="text-slate-400">Regional Competition</div>
              <div className="font-semibold">{state.investmentClimate.regionalCompetitionIntensity}/100</div>
            </div>
            <div className="bg-slate-950/50 p-2 rounded border border-slate-800">
              <div className="text-slate-400">Debt Env Pressure</div>
              <div className="font-semibold">{state.investmentClimate.debtEnvironmentPressure}/100</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'competition' && (
        <div className="flex flex-col gap-2">
          {state.capitalCompetition.map(cc => (
            <div key={cc.regionId} className="bg-slate-950/70 p-2 rounded border border-slate-800 flex items-center justify-between flex-wrap gap-2">
              <div>
                <span className="font-bold text-amber-300">{cc.regionId}</span>{' '}
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-700">
                  {cc.capitalRole.replace(/_/g, ' ')}
                </span>
              </div>
              <div className="text-[11px] text-slate-300 flex gap-3">
                <span>Readiness: {cc.capitalReadiness}/100</span>
                <span>Strategic Return: {cc.strategicReturnPotential}/100</span>
                <span>Underinvestment Urgency: {cc.underinvestmentUrgency}/100</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'stranded' && (
        <div className="flex flex-col gap-2">
          {state.strandedCapital.length === 0 ? (
            <div className="text-slate-400">No unfinished or stranded capital exposures.</div>
          ) : (
            state.strandedCapital.map(st => (
              <div key={st.id} className="bg-slate-950/70 p-2.5 rounded border border-rose-800/60 flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-rose-200">{st.label} ({st.regionId || 'National'})</span>
                  <span className="text-[11px] text-amber-300">
                    Completion Leverage: {st.completionLeverage.toUpperCase()} · Stranding Risk: {st.strandingRisk}/100
                  </span>
                </div>
                <div className="text-slate-300">
                  Sunk Capital: <span className="font-semibold text-amber-200">{v109Money(st.sunkCapital)}</span> ·
                  Remaining to Complete: <span className="font-semibold text-emerald-300">{v109Money(st.remainingCapitalToComplete)}</span>
                </div>
                <div className="text-[11px] text-slate-400">{st.delayedBenefitSummary}</div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'conflicts' && (
        <div className="flex flex-col gap-2">
          {state.allocationConflicts.map(cf => (
            <div key={cf.id} className="bg-slate-950/70 p-2.5 rounded border border-slate-800 flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-amber-300 uppercase">{cf.conflictType.replace(/_/g, ' ')}</span>
                <span className="text-rose-300">Severity: {cf.severity}/100</span>
              </div>
              <div className="text-slate-200">{cf.tradeoffSummary}</div>
              <div className="text-[11px] text-emerald-300">{cf.recommendedResolutionSummary}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'financing' && financing && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Opportunity:</span>
            <select
              value={activeOppId}
              onChange={e => setSelectedOppId(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs"
            >
              {state.opportunities.map(o => (
                <option key={o.id} value={o.id}>
                  {o.label} ({v109Money(o.remainingCost)})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {financing.options.map(opt => (
              <div
                key={opt.mode}
                className={`p-2.5 rounded border flex flex-col gap-1 ${
                  financing.recommendedMode === opt.mode
                    ? 'bg-amber-950/40 border-amber-500'
                    : 'bg-slate-950/70 border-slate-800'
                }`}
              >
                <div className="font-semibold text-amber-200 flex items-center justify-between">
                  <span>{opt.label}</span>
                  {financing.recommendedMode === opt.mode && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-600 text-slate-950 font-bold">RECOMMENDED</span>
                  )}
                </div>
                <div className="text-[11px] text-slate-300">
                  Post-Cash: {v109Money(opt.postCash)} · Post-Discretionary: {v109Money(opt.postDiscretionaryCapital)}
                </div>
                <div className="text-[11px] text-slate-400">
                  Debt Pressure: {opt.postDebtPressure}/100 · Flexibility: {V109_FLEXIBILITY_LABEL[opt.postFlexibility]}
                </div>
                <div className="text-[11px] text-slate-300 mt-1">{opt.tradeoffSummary}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="flex flex-col gap-2">
          {state.memory.history.length === 0 ? (
            <div className="text-slate-400">No historical commitments recorded yet.</div>
          ) : (
            state.memory.history.map(h => (
              <div key={h.id} className="bg-slate-950/70 p-2 rounded border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-amber-300 font-medium">Turn {h.turn}:</span> {h.label} ({h.regionId || 'National'})
                </div>
                <div className="text-slate-300">
                  {v109Money(h.amount)} · <span className="uppercase text-[10px] text-emerald-300">{h.outcome}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};


/** LAB surface 17-view Strategic Capital Inspector & Simulator */
export const StrategicCapitalInspector: React.FC<{
  state: StrategicCapitalState | null;
  inputs?: StrategicCapitalInputs | null;
  persisted?: StrategicCapitalPersisted | null;
  onUpdatePersisted?: (next: StrategicCapitalPersisted) => void;
  theme?: any;
}> = ({ state, inputs, persisted, onUpdatePersisted, theme }) => {
  const [view, setView] = useState<string>('1_position');
  const [whatIfIds, setWhatIfIds] = useState<string[]>([]);
  const [aiPersonality, setAiPersonality] = useState<'expansionist' | 'technocrat' | 'populist' | 'economist' | 'infrastructure_builder' | 'balanced'>('balanced');
  const [selfTestReport, setSelfTestReport] = useState<ReturnType<typeof runV109StrategicCapitalSelfTests> | null>(null);

  const effectiveInputs = inputs || createStrategicCapitalFixture();
  const effectiveState = state || computeStrategicCapital(effectiveInputs, persisted).state;
  const pos = effectiveState.capitalPositions[effectiveState.primaryActorId];
  const port = effectiveState.portfolios[effectiveState.primaryActorId];

  const views = [
    { id: '1_position', label: '1. Capital Position' },
    { id: '2_discretionary', label: '2. Discretionary Breakdown' },
    { id: '3_commitments', label: '3. Commitment Ledger' },
    { id: '4_opportunities', label: '4. Opportunity Table' },
    { id: '5_dimensions', label: '5. Value Dimensions' },
    { id: '6_crowd_out', label: '6. Crowd-Out Matrix' },
    { id: '7_sequences', label: '7. Sequence Graph' },
    { id: '8_portfolio', label: '8. Portfolio Composition' },
    { id: '9_climate', label: '9. Investment Climate' },
    { id: '10_regional', label: '10. Regional Competition' },
    { id: '11_stranded', label: '11. Stranded Capital' },
    { id: '12_conflicts', label: '12. Allocation Conflicts' },
    { id: '13_frontier', label: '13. Capital Frontier' },
    { id: '14_financing', label: '14. Debt vs Cash' },
    { id: '15_rival', label: '15. Rival AI Posture' },
    { id: '16_whatif', label: '16. What-If Simulator' },
    { id: '17_provenance', label: '17. Evidence & Self-Tests' }
  ];

  const toggleWhatIf = (id: string) => {
    setWhatIfIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id].slice(0, 4)));
  };

  const whatIfResult = simulateStrategicCapitalWhatIf(
    effectiveInputs,
    whatIfIds.length > 0 ? whatIfIds : effectiveState.opportunities.slice(0, 2).map(o => o.id)
  );
  const aiEval = strategicCapitalAiEvaluate(effectiveState, aiPersonality);

  return (
    <div className={`${theme?.card || 'bg-slate-900'} border border-amber-600/70 rounded-lg p-3 text-xs flex flex-col gap-3`} data-testid="sc-lab-inspector">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h3 className="text-sm font-bold text-amber-300">LAB INSPECTOR — V10.9 Strategic Capital Allocation (17 Views)</h3>
          <p className="text-[11px] text-slate-400">
            Deterministic inspection, reserve floor tuning, multi-opportunity comparison, and 45-test verification.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {onUpdatePersisted && persisted && (
            <label className="flex items-center gap-1 text-[11px] text-slate-300">
              <span>Reserve Floor:</span>
              <input
                type="number"
                step={5000}
                min={0}
                value={persisted.reserveFloorOverride ?? pos.reserveTarget}
                onChange={e =>
                  onUpdatePersisted({
                    ...persisted,
                    reserveFloorOverride: Math.max(0, Number(e.target.value) || 0)
                  })
                }
                className="w-24 bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-amber-200"
              />
            </label>
          )}
          <button
            type="button"
            onClick={() => setSelfTestReport(/* V10.1 (SECTION 20BK): isolated from the live match */ runIsolatedSuite(() => runV109StrategicCapitalSelfTests()))}
            className="px-2 py-1 rounded bg-emerald-800 hover:bg-emerald-700 text-emerald-100 font-semibold text-[11px]"
          >
            Run 45 V10.9 Self-Tests
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 border-b border-slate-800 pb-2">
        {views.map(v => (
          <button
            key={v.id}
            type="button"
            onClick={() => setView(v.id)}
            className={`px-2 py-0.5 rounded text-[10px] font-medium ${
              view === v.id ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      {view === '1_position' && (
        <pre className="bg-slate-950 p-2 rounded border border-slate-800 overflow-x-auto text-[11px] text-slate-200">
          {JSON.stringify(pos, null, 2)}
        </pre>
      )}

      {view === '2_discretionary' && (
        <div className="bg-slate-950 p-3 rounded border border-slate-800 flex flex-col gap-1 text-[11px]">
          <div>Headline Cash: <span className="font-bold text-slate-100">{v109Money(pos.cash)}</span></div>
          <div>− Committed Capital (Active Projects/Megaprojects): <span className="text-amber-300">{v109Money(pos.committedCapital)}</span></div>
          <div>− Near-Term Obligations (Maintenance + Debt Service + Contracts): <span className="text-rose-300">{v109Money(pos.nearTermObligations)}</span></div>
          <div>− Strategic Reserve Target: <span className="text-sky-300">{v109Money(pos.reserveTarget)}</span></div>
          <div className="border-t border-slate-700 pt-1 mt-1 font-bold text-emerald-300">
            = Discretionary Capital: {v109Money(pos.discretionaryCapital)} (Liquidity Buffer: {v109Money(pos.liquidityBuffer)})
          </div>
        </div>
      )}

      {view === '3_commitments' && (
        <pre className="bg-slate-950 p-2 rounded border border-slate-800 overflow-x-auto text-[11px] text-slate-200">
          {JSON.stringify(effectiveState.commitments, null, 2)}
        </pre>
      )}

      {view === '4_opportunities' && (
        <pre className="bg-slate-950 p-2 rounded border border-slate-800 overflow-x-auto text-[11px] text-slate-200">
          {JSON.stringify(effectiveState.opportunities, null, 2)}
        </pre>
      )}

      {view === '5_dimensions' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {effectiveState.opportunities.slice(0, 4).map(opp => (
            <div key={opp.id} className="bg-slate-950 p-2 rounded border border-slate-800">
              <div className="font-bold text-amber-300">{opp.label} ({v109Money(opp.remainingCost)})</div>
              <div className="grid grid-cols-2 gap-1 mt-1 text-[11px] text-slate-300">
                <span>Immediate: {opp.immediateValue}/100</span>
                <span>Strategic: {opp.strategicValue}/100</span>
                <span>Enabling: {opp.enablingValue}/100</span>
                <span>Resilience: {opp.resilienceValue}/100</span>
                <span>Optionality: {opp.optionalityValue}/100</span>
                <span>Priority Align: {opp.nationalPriorityAlignment}/100</span>
                <span>Strategy Align: {opp.strategyAlignment}/100</span>
                <span>Geography Align: {opp.geographicAlignment}/100</span>
                <span>Liquidity Impact: {opp.liquidityImpact}/100</span>
                <span>Crowd-Out Risk: {opp.crowdOutRisk}/100</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {view === '6_crowd_out' && (
        <pre className="bg-slate-950 p-2 rounded border border-slate-800 overflow-x-auto text-[11px] text-slate-200">
          {JSON.stringify(effectiveState.crowdOuts, null, 2)}
        </pre>
      )}

      {view === '7_sequences' && (
        <pre className="bg-slate-950 p-2 rounded border border-slate-800 overflow-x-auto text-[11px] text-slate-200">
          {JSON.stringify(effectiveState.sequences, null, 2)}
        </pre>
      )}

      {view === '8_portfolio' && (
        <pre className="bg-slate-950 p-2 rounded border border-slate-800 overflow-x-auto text-[11px] text-slate-200">
          {JSON.stringify(port, null, 2)}
        </pre>
      )}

      {view === '9_climate' && (
        <pre className="bg-slate-950 p-2 rounded border border-slate-800 overflow-x-auto text-[11px] text-slate-200">
          {JSON.stringify(effectiveState.investmentClimate, null, 2)}
        </pre>
      )}

      {view === '10_regional' && (
        <pre className="bg-slate-950 p-2 rounded border border-slate-800 overflow-x-auto text-[11px] text-slate-200">
          {JSON.stringify(effectiveState.capitalCompetition, null, 2)}
        </pre>
      )}

      {view === '11_stranded' && (
        <pre className="bg-slate-950 p-2 rounded border border-slate-800 overflow-x-auto text-[11px] text-slate-200">
          {JSON.stringify(effectiveState.strandedCapital, null, 2)}
        </pre>
      )}

      {view === '12_conflicts' && (
        <pre className="bg-slate-950 p-2 rounded border border-slate-800 overflow-x-auto text-[11px] text-slate-200">
          {JSON.stringify(effectiveState.allocationConflicts, null, 2)}
        </pre>
      )}

      {view === '13_frontier' && (
        <pre className="bg-slate-950 p-2 rounded border border-slate-800 overflow-x-auto text-[11px] text-slate-200">
          {JSON.stringify(effectiveState.frontier, null, 2)}
        </pre>
      )}

      {view === '14_financing' && (
        <pre className="bg-slate-950 p-2 rounded border border-slate-800 overflow-x-auto text-[11px] text-slate-200">
          {JSON.stringify(
            effectiveState.opportunities[0]
              ? compareCapitalFinancingOptions(effectiveState, effectiveState.opportunities[0].id)
              : null,
            null,
            2
          )}
        </pre>
      )}

      {view === '15_rival' && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">AI Personality:</span>
            {(['expansionist', 'technocrat', 'populist', 'economist', 'infrastructure_builder', 'balanced'] as const).map(p => (
              <button
                key={p}
                type="button"
                onClick={() => setAiPersonality(p)}
                className={`px-2 py-0.5 rounded text-[10px] ${
                  aiPersonality === p ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <pre className="bg-slate-950 p-2 rounded border border-slate-800 overflow-x-auto text-[11px] text-slate-200">
            {JSON.stringify(aiEval, null, 2)}
          </pre>
        </div>
      )}

      {view === '16_whatif' && (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-1">
            {effectiveState.opportunities.map(opp => (
              <button
                key={opp.id}
                type="button"
                onClick={() => toggleWhatIf(opp.id)}
                className={`px-2 py-1 rounded text-[11px] border ${
                  whatIfIds.includes(opp.id)
                    ? 'bg-amber-600 text-slate-950 border-amber-400 font-semibold'
                    : 'bg-slate-800 text-slate-200 border-slate-700'
                }`}
              >
                {opp.label} ({v109Money(opp.remainingCost)})
              </button>
            ))}
          </div>
          <pre className="bg-slate-950 p-2 rounded border border-slate-800 overflow-x-auto text-[11px] text-slate-200">
            {JSON.stringify(
              {
                totalSelectedCost: whatIfResult.totalSelectedCost,
                feasibleFromCash: whatIfResult.feasibleFromCash,
                feasibleFromDiscretionary: whatIfResult.feasibleFromDiscretionary,
                discretionaryBefore: whatIfResult.beforePosition.discretionaryCapital,
                discretionaryAfter: whatIfResult.afterPosition.discretionaryCapital,
                flexibilityBefore: whatIfResult.beforePosition.flexibility,
                flexibilityAfter: whatIfResult.afterPosition.flexibility,
                crowdedOut: whatIfResult.crowdedOutOpportunities.map(o => o.label),
                unlocks: whatIfResult.unlockedCapabilitiesAndEffects
              },
              null,
              2
            )}
          </pre>
        </div>
      )}

      {view === '17_provenance' && (
        <div className="flex flex-col gap-2">
          {selfTestReport && (
            <div className="bg-slate-950 p-2 rounded border border-emerald-700/70">
              <div className="font-bold text-emerald-300">
                Self-Tests: {selfTestReport.passed}/{selfTestReport.total} Passed ({selfTestReport.failed} Failed)
              </div>
            </div>
          )}
          <pre className="bg-slate-950 p-2 rounded border border-slate-800 overflow-x-auto text-[11px] text-slate-200">
            {JSON.stringify(
              {
                validation: validateStrategicCapitalState(effectiveState),
                positionEvidence: pos.evidence,
                climateEvidence: effectiveState.investmentClimate.evidence,
                derivedEvents: effectiveState.memory.derivedEvents
              },
              null,
              2
            )}
          </pre>
        </div>
      )}
    </div>
  );
};

